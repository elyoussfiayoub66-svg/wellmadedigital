import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendBrevoTransactionalEmail } from '@/lib/email-marketing/brevo';
import { renderTemplateWithFallbacks } from '@/lib/email-marketing/constants';

function getServiceSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

// Autonomous Sequence Processor — runs without browser open (via cron / scheduled trigger)
export async function POST() {
  try {
    const supabase = getServiceSupabase();
    const nowIso = new Date().toISOString();

    const { data: dueItems, error } = await supabase
      .from('email_sequences_queue')
      .select('*, prospects(*), email_campaigns(*), email_workflows(*)')
      .eq('status', 'pending')
      .lte('next_run_at', nowIso)
      .limit(25);

    if (error) throw error;
    if (!dueItems || dueItems.length === 0) {
      return NextResponse.json({ ok: true, processed: 0 });
    }

    let sentCount = 0;
    let stoppedCount = 0;
    let failedCount = 0;

    for (const item of dueItems) {
      const prospect = item.prospects;
      const campaign = item.email_campaigns;
      if (!prospect?.email) {
        await supabase
          .from('email_sequences_queue')
          .update({ status: 'stopped', stop_reason: 'missing_email' })
          .eq('id', item.id);
        stoppedCount++;
        continue;
      }

      // Check suppression list
      const { data: suppressed } = await supabase
        .from('email_suppression_list')
        .select('id, reason')
        .ilike('email', prospect.email)
        .maybeSingle();

      if (suppressed) {
        await supabase
          .from('email_sequences_queue')
          .update({ status: 'stopped', stop_reason: suppressed.reason })
          .eq('id', item.id);
        stoppedCount++;
        continue;
      }

      // Fetch template if campaign has one
      let subject = `Following up with ${prospect.business_name || 'your team'}`;
      let htmlContent = `<p>Hi {{first_name}},</p><p>Just following up regarding {{business_name}}.</p>`;

      if (campaign?.template_id) {
        const { data: tpl } = await supabase
          .from('email_templates')
          .select('subject, html_content')
          .eq('id', campaign.template_id)
          .maybeSingle();
        if (tpl) {
          subject = tpl.subject || subject;
          htmlContent = tpl.html_content || htmlContent;
        }
      }

      const renderedSubject = renderTemplateWithFallbacks(subject, prospect, campaign?.sender_name);
      const renderedHtml = renderTemplateWithFallbacks(htmlContent, prospect, campaign?.sender_name);

      const sendRes = await sendBrevoTransactionalEmail({
        senderName: campaign?.sender_name || 'PRIME CRM',
        senderEmail: campaign?.sender_email || 'noreply@primecrm.local',
        toEmail: prospect.email,
        toName: prospect.owner_name || prospect.business_name,
        subject: renderedSubject,
        htmlContent: renderedHtml,
        tags: [campaign?.id || 'sequence'],
      });

      if (sendRes.ok) {
        await supabase
          .from('email_sequences_queue')
          .update({ status: 'sent', updated_at: new Date().toISOString() })
          .eq('id', item.id);

        await supabase.from('email_events').insert({
          campaign_id: campaign?.id || null,
          workflow_id: item.workflow_id || null,
          template_id: campaign?.template_id || null,
          prospect_id: prospect.id,
          step_index: item.step_index,
          niche: prospect.niche || null,
          event_type: 'sent',
          provider_message_id: sendRes.messageId || null,
        });
        sentCount++;
      } else {
        const nextRetry = (item.retry_count || 0) + 1;
        await supabase
          .from('email_sequences_queue')
          .update({
            status: nextRetry >= 3 ? 'failed' : 'pending',
            retry_count: nextRetry,
            last_error: sendRes.error,
            next_run_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
          })
          .eq('id', item.id);
        failedCount++;
      }
    }

    return NextResponse.json({ ok: true, sentCount, stoppedCount, failedCount });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
