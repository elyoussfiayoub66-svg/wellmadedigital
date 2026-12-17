import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getServiceSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function classifyReply(text = '') {
  const lower = text.toLowerCase();
  if (/unsubscribe|remove me|stop emailing|opt out/i.test(lower)) return 'unsubscribe';
  if (/out of office|auto-reply|automatic reply|vacation/i.test(lower)) return 'out_of_office';
  if (/interested|let's talk|book|schedule|call|yes|sounds good|send more/i.test(lower)) return 'positive';
  if (/not interested|no thanks|no thank you|busy|wrong person/i.test(lower)) return 'negative';
  return 'neutral';
}

export async function POST(req) {
  try {
    const body = await req.json();
    const fromEmail = (body.fromEmail || body.from || '').toLowerCase().trim();
    const toEmail = (body.toEmail || body.to || '').toLowerCase().trim();
    const subject = body.subject || '';
    const bodyText = body.bodyText || body.text || '';
    const bodyHtml = body.bodyHtml || body.html || '';
    const gmailThreadId = body.gmailThreadId || null;

    if (!fromEmail) {
      return NextResponse.json({ ok: false, error: 'fromEmail is required' }, { status: 400 });
    }

    const supabase = getServiceSupabase();

    const { data: prospect } = await supabase
      .from('prospects')
      .select('id, niche, business_name')
      .ilike('email', fromEmail)
      .maybeSingle();

    const classification = classifyReply(`${subject} ${bodyText}`);

    const { data: msg, error } = await supabase
      .from('email_inbox_messages')
      .insert({
        prospect_id: prospect?.id || null,
        gmail_thread_id: gmailThreadId,
        direction: 'inbound',
        from_email: fromEmail,
        to_email: toEmail || 'inbox@primecrm.local',
        subject,
        body_text: bodyText,
        body_html: bodyHtml,
        classification,
        is_read: false,
        received_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    // Genuine reply stops active sequences (except out-of-office)
    if (prospect?.id && classification !== 'out_of_office') {
      await supabase
        .from('email_sequences_queue')
        .update({
          status: 'stopped',
          stop_reason: classification === 'unsubscribe' ? 'unsubscribed' : 'reply_received',
          updated_at: new Date().toISOString(),
        })
        .eq('prospect_id', prospect.id)
        .eq('status', 'pending');

      await supabase.from('email_events').insert({
        prospect_id: prospect.id,
        niche: prospect.niche || null,
        event_type: classification === 'positive' ? 'positive_reply' : 'replied',
        metadata: { fromEmail, subject, classification },
      });

      if (classification === 'unsubscribe') {
        await supabase.from('email_suppression_list').upsert(
          { email: fromEmail, reason: 'unsubscribed', source: 'inbound_reply' },
          { onConflict: 'email' }
        );
      }
    }

    return NextResponse.json({ ok: true, message: msg, classification });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
