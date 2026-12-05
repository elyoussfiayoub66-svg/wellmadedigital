import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

export async function POST(request) {
  try {
    const raw = await request.text();
    if (!raw) return NextResponse.json({ ok: false }, { status: 400 });

    const body = JSON.parse(raw);
    const { type } = body;
    const supabase = getSupabase();

    if (type === 'view') {
      const {
        landing_page_id,
        lp_slug,
        visitor_id,
        session_id,
        device,
        browser,
        os,
        referrer,
        utm_source,
        utm_medium,
        utm_campaign,
        utm_content,
        utm_term,
        fbclid,
        user_agent,
      } = body;

      if (!lp_slug || !visitor_id) {
        return NextResponse.json({ ok: false, error: 'Missing lp_slug or visitor_id' }, { status: 400 });
      }

      const { data, error } = await supabase
        .from('lp_views')
        .insert({
          landing_page_id: landing_page_id || null,
          lp_slug,
          visitor_id,
          session_id: session_id || null,
          device: device || null,
          browser: browser || null,
          os: os || null,
          referrer: referrer || null,
          utm_source: utm_source || null,
          utm_medium: utm_medium || null,
          utm_campaign: utm_campaign || null,
          utm_content: utm_content || null,
          utm_term: utm_term || null,
          fbclid: fbclid || null,
          user_agent: user_agent || null,
        })
        .select('id')
        .single();

      if (error) {
        console.error('lp_views insert error:', error.message);
        return NextResponse.json({ ok: false, error: error.message }, { status: 200 });
      }

      return NextResponse.json({ ok: true, viewId: data?.id });
    }

    if (type === 'view_update') {
      const { view_id, duration_seconds, max_scroll_pct } = body;
      if (!view_id) return NextResponse.json({ ok: false }, { status: 400 });

      await supabase
        .from('lp_views')
        .update({
          duration_seconds: Math.max(0, Math.round(duration_seconds || 0)),
          max_scroll_pct: Math.min(100, Math.max(0, Math.round(max_scroll_pct || 0))),
        })
        .eq('id', view_id);

      return NextResponse.json({ ok: true });
    }

    if (type === 'form_progress') {
      const {
        session_id,
        landing_page_id,
        lp_slug,
        visitor_id,
        partial_data,
        fields_filled,
        last_field_focused,
        device,
        referrer,
        utm_source,
        utm_medium,
        utm_campaign,
      } = body;

      if (!session_id || !lp_slug || !visitor_id) {
        return NextResponse.json({ ok: false, error: 'Missing session fields' }, { status: 400 });
      }

      // Check if already submitted so we never overwrite SUBMITTED
      const { data: existing } = await supabase
        .from('lp_form_sessions')
        .select('status')
        .eq('session_id', session_id)
        .maybeSingle();

      if (existing?.status === 'SUBMITTED') {
        return NextResponse.json({ ok: true, skipped: 'already_submitted' });
      }

      const { error } = await supabase
        .from('lp_form_sessions')
        .upsert(
          {
            session_id,
            landing_page_id: landing_page_id || null,
            lp_slug,
            visitor_id,
            status: existing?.status === 'ABANDONED' ? 'STARTED' : (existing?.status || 'STARTED'),
            partial_data: partial_data || {},
            fields_filled: Array.isArray(fields_filled) ? fields_filled : [],
            last_field_focused: last_field_focused || null,
            device: device || null,
            referrer: referrer || null,
            utm_source: utm_source || null,
            utm_medium: utm_medium || null,
            utm_campaign: utm_campaign || null,
            last_activity: new Date().toISOString(),
          },
          { onConflict: 'session_id' }
        );

      if (error) {
        console.error('lp_form_sessions upsert error:', error.message);
      }

      return NextResponse.json({ ok: true });
    }

    if (type === 'form_abandon') {
      const { session_id, partial_data, fields_filled, last_field_focused } = body;
      if (!session_id) return NextResponse.json({ ok: false }, { status: 400 });

      const { data: existing } = await supabase
        .from('lp_form_sessions')
        .select('status, partial_data')
        .eq('session_id', session_id)
        .maybeSingle();

      if (existing && existing.status !== 'SUBMITTED') {
        await supabase
          .from('lp_form_sessions')
          .update({
            status: 'ABANDONED',
            partial_data: partial_data || existing.partial_data || {},
            fields_filled: Array.isArray(fields_filled) ? fields_filled : undefined,
            last_field_focused: last_field_focused || undefined,
            abandoned_at: new Date().toISOString(),
            last_activity: new Date().toISOString(),
          })
          .eq('session_id', session_id);
      }

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false, error: 'Unknown event type' }, { status: 400 });
  } catch (error) {
    console.error('lp-track error:', error);
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }
}
