import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

function normalizePhone(phone) {
  if (!phone) return '';
  let clean = phone.trim();
  let digits = clean.replace(/[^0-9]/g, '');
  if (!digits) return clean;
  if (digits.startsWith('00')) digits = digits.substring(2);
  if (digits.startsWith('0') && digits.length === 10) {
    digits = '212' + digits.substring(1);
  } else if ((digits.startsWith('6') || digits.startsWith('7') || digits.startsWith('5')) && digits.length === 9) {
    digits = '212' + digits;
  }
  return '+' + digits;
}

export async function POST(request) {
  try {
    const contentType = request.headers.get('content-type') || '';
    let payload = {};

    if (contentType.includes('application/json')) {
      payload = await request.json();
    } else {
      const fd = await request.formData();
      for (const [k, v] of fd.entries()) {
        payload[k] = v;
      }
    }

    const supabase = getSupabase();

    const fullName = payload.full_name || payload.name || '';
    const phone = normalizePhone(payload.phone || payload.tel || '');
    const email = payload.email || '';
    const businessName = payload.business_name || payload.agency_name || payload.company || '';
    const city = payload.city || '';
    const notes = payload.notes || payload.message || '';
    const meetingDate = payload.meeting_date || payload.meetingDate || '';
    const meetingTime = payload.meeting_time || payload.meetingTime || '';
    const lpSlug = payload.lp_slug || '';
    let landingPageId = payload.landing_page_id || null;
    let assignedTo = payload.assigned_to || null;
    const sessionId = payload.session_id || null;
    const visitorId = payload.visitor_id || null;

    // Resolve LP info if missing
    if ((!landingPageId || !assignedTo) && lpSlug) {
      const { data: lp } = await supabase
        .from('landing_pages')
        .select('id, assigned_user_id, title')
        .eq('slug', lpSlug)
        .maybeSingle();

      if (lp) {
        if (!landingPageId) landingPageId = lp.id;
        if (!assignedTo) assignedTo = lp.assigned_user_id;
      }
    }

    if (!fullName && !phone && !email) {
      return NextResponse.json({ success: false, error: 'Please fill in your contact details.' }, { status: 400 });
    }

    // Build extra form_data object excluding internal meta keys
    const metaKeys = new Set(['landing_page_id', 'lp_slug', 'session_id', 'visitor_id', 'assigned_to']);
    const formDataRecord = {};
    for (const [k, v] of Object.entries(payload)) {
      if (!metaKeys.has(k) && v !== undefined && v !== null && String(v).trim() !== '') {
        formDataRecord[k] = v;
      }
    }

    // Insert into leads
    const leadInsert = {
      full_name: fullName || 'Anonymous Lead',
      phone: phone || null,
      email: email || null,
      agency_name: businessName || null,
      city: city || null,
      status: 'NEW',
      landing_page_id: landingPageId,
      lp_slug: lpSlug || null,
      form_data: formDataRecord,
    };

    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .insert(leadInsert)
      .select()
      .single();

    if (leadError) {
      console.error('lp-booking lead insert error:', leadError);
      return NextResponse.json({ success: false, error: leadError.message }, { status: 500 });
    }

    // Create appointment if booking date + time were selected
    if (meetingDate && meetingTime) {
      const dateTimeStr = `${meetingDate}T${meetingTime}:00.000Z`;
      await supabase.from('appointments').insert({
        lead_id: lead.id,
        scheduled_at: dateTimeStr,
        status: 'SCHEDULED',
        notes: notes || `LP Booking (${lpSlug || 'Custom LP'})`,
        title: `LP Booking - ${businessName || fullName || phone}`,
        assignee_id: assignedTo || null,
      });

      if (assignedTo) {
        await supabase.from('notifications').insert({
          user_id: assignedTo,
          type: 'meeting',
          title: 'New LP Booking',
          content: `${fullName || phone} booked a meeting via /lp/${lpSlug} for ${meetingDate} at ${meetingTime}.`,
          link: '/dashboard/calendar',
        });
      }
    } else if (assignedTo) {
      await supabase.from('notifications').insert({
        user_id: assignedTo,
        type: 'lead',
        title: 'New LP Lead',
        content: `${fullName || phone || email} submitted a form on /lp/${lpSlug}.`,
        link: '/dashboard/leads',
      });
    }

    // Mark form session as SUBMITTED
    if (sessionId) {
      await supabase
        .from('lp_form_sessions')
        .upsert(
          {
            session_id: sessionId,
            landing_page_id: landingPageId,
            lp_slug: lpSlug || 'unknown',
            visitor_id: visitorId || 'unknown',
            lead_id: lead.id,
            status: 'SUBMITTED',
            partial_data: formDataRecord,
            fields_filled: Object.keys(formDataRecord),
            submitted_at: new Date().toISOString(),
            last_activity: new Date().toISOString(),
          },
          { onConflict: 'session_id' }
        );
    }

    return NextResponse.json({ success: true, leadId: lead.id });
  } catch (error) {
    console.error('lp-booking error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
