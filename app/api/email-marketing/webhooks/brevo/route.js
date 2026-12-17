import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getServiceSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

const BREVO_EVENT_MAP = {
  delivered: 'delivered',
  opened: 'opened',
  unique_opened: 'opened',
  click: 'clicked',
  soft_bounce: 'bounced',
  hard_bounce: 'hard_bounce',
  unsubscribed: 'unsubscribed',
  spam: 'unsubscribed',
  blocked: 'bounced',
};

export async function POST(req) {
  try {
    const payload = await req.json();
    const events = Array.isArray(payload) ? payload : [payload];
    const supabase = getServiceSupabase();

    for (const ev of events) {
      const mappedType = BREVO_EVENT_MAP[ev.event];
      const email = ev.email?.toLowerCase()?.trim();
      if (!mappedType || !email) continue;

      const { data: prospect } = await supabase
        .from('prospects')
        .select('id, niche')
        .ilike('email', email)
        .maybeSingle();

      await supabase.from('email_events').insert({
        prospect_id: prospect?.id || null,
        niche: prospect?.niche || null,
        event_type: mappedType,
        provider_message_id: ev['message-id'] || ev.messageId || null,
        metadata: ev,
      });

      if (mappedType === 'hard_bounce' || mappedType === 'unsubscribed') {
        await supabase.from('email_suppression_list').upsert(
          {
            email,
            reason: mappedType === 'hard_bounce' ? 'hard_bounce' : 'unsubscribed',
            source: 'brevo_webhook',
          },
          { onConflict: 'email' }
        );

        if (prospect?.id) {
          await supabase
            .from('email_sequences_queue')
            .update({
              status: 'stopped',
              stop_reason: mappedType,
              updated_at: new Date().toISOString(),
            })
            .eq('prospect_id', prospect.id)
            .eq('status', 'pending');
        }
      }
    }

    return NextResponse.json({ ok: true, processed: events.length });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
