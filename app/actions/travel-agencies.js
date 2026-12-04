'use server';

import {
  getAvailableSlotsForEmail,
  getServerSupabaseClient,
  isValidDateStr,
  isValidTimeStr,
  TARGET_CALENDAR_EMAIL,
} from '@/lib/booking/calendar';

function normalizePhone(rawPhone) {
  const trimmed = (rawPhone || '').trim();
  if (!trimmed) return { normalized: '', digitsCount: 0 };

  let digits = trimmed.replace(/[^0-9]/g, '');
  if (digits.startsWith('00')) {
    digits = digits.substring(2);
  }
  if (digits.startsWith('0') && digits.length === 10) {
    digits = '212' + digits.substring(1);
  } else if (
    (digits.startsWith('6') || digits.startsWith('7') || digits.startsWith('5')) &&
    digits.length === 9
  ) {
    digits = '212' + digits;
  }

  return {
    normalized: digits ? `+${digits}` : trimmed,
    digitsCount: digits.length,
  };
}

export async function submitTravelAgencyBooking({
  name,
  phone,
  businessName,
  meetingDate,
  meetingTime,
}) {
  try {
    const cleanName = (name || '').trim();
    const cleanBusinessName = (businessName || '').trim();
    const cleanDate = (meetingDate || '').trim();
    const cleanTime = (meetingTime || '').trim();
    const { normalized: cleanPhone, digitsCount } = normalizePhone(phone);

    // 1. Strict Input Validation
    if (cleanName.length < 2) {
      return { success: false, code: 'VALIDATION_ERROR', error: 'Please enter your full name.' };
    }
    if (digitsCount < 8 || digitsCount > 15) {
      return {
        success: false,
        code: 'VALIDATION_ERROR',
        error: 'Please enter a valid phone number (with country code or local format).',
      };
    }
    if (cleanBusinessName.length < 2) {
      return {
        success: false,
        code: 'VALIDATION_ERROR',
        error: 'Please enter your travel agency name.',
      };
    }
    if (!isValidDateStr(cleanDate) || !isValidTimeStr(cleanTime)) {
      return {
        success: false,
        code: 'VALIDATION_ERROR',
        error: 'Please select a valid date and time slot.',
      };
    }

    // 2. Re-verify real-time slot availability strictly for scaleup.eliteagency@gmail.com
    const availability = await getAvailableSlotsForEmail({
      email: TARGET_CALENDAR_EMAIL,
      dateStr: cleanDate,
    });

    if (availability.error || !availability.targetUserId) {
      return {
        success: false,
        code: 'CALENDAR_ERROR',
        error: 'Unable to verify calendar availability right now. Please try again.',
      };
    }

    if (!availability.availableSlots.includes(cleanTime)) {
      return {
        success: false,
        code: 'SLOT_TAKEN',
        error: 'This time slot was just booked or is no longer available. Please select another slot.',
      };
    }

    const targetUserId = availability.targetUserId;
    const supabase = getServerSupabaseClient();

    // 3. Insert Lead
    const { data: lead, error: leadError } = await supabase
      .from('leads')
      .insert({
        full_name: cleanName,
        phone: cleanPhone,
        agency_name: cleanBusinessName,
        business_type: 'Travel Agency',
        status: 'NEW',
      })
      .select()
      .single();

    if (leadError || !lead) {
      console.error('Travel Agency Lead insertion error:', leadError);
      return {
        success: false,
        code: 'DB_ERROR',
        error: 'Could not save your details. Please try again.',
      };
    }

    // 4. Insert Appointment assigned strictly to scaleup.eliteagency@gmail.com
    const scheduledAt = `${cleanDate}T${cleanTime}:00.000Z`;
    const { data: appointment, error: apptError } = await supabase
      .from('appointments')
      .insert({
        lead_id: lead.id,
        scheduled_at: scheduledAt,
        status: 'SCHEDULED',
        title: `Free Demo - Travel Agency: ${cleanBusinessName}`,
        assignee_id: targetUserId,
      })
      .select()
      .single();

    if (apptError || !appointment) {
      console.error('Travel Agency Appointment insertion error:', apptError);
      // Roll back the lead if appointment failed so DB stays clean
      await supabase.from('leads').delete().eq('id', lead.id);
      return {
        success: false,
        code: 'DB_ERROR',
        error: 'Failed to schedule your demo slot. Please try again.',
      };
    }

    // 5. Non-blocking side effects (Meta CAPI, internal notification, WhatsApp worker)
    try {
      const { sendCapiEvent } = await import('@/lib/meta-capi');
      await sendCapiEvent('Lead', lead);
    } catch (capiErr) {
      console.error('Travel Agency CAPI error (non-blocking):', capiErr);
    }

    try {
      await supabase.from('notifications').insert({
        user_id: targetUserId,
        type: 'meeting',
        title: 'New Travel Agency Demo Booked',
        description: `${cleanName} (${cleanBusinessName}) booked a free demo on ${cleanDate} at ${cleanTime} UTC. Phone: ${cleanPhone}`,
        action_url: '/dashboard/calendar',
        metadata: {
          lead_id: lead.id,
          appointment_id: appointment.id,
          scheduled_at: scheduledAt,
          phone: cleanPhone,
          business_name: cleanBusinessName,
        },
      });
    } catch (notifErr) {
      console.error('Notification insert error (non-blocking):', notifErr);
    }

    const workerUrl = process.env.NEXT_PUBLIC_WHATSAPP_WORKER_URL;
    if (workerUrl) {
      fetch(`${workerUrl}/api/webhook/lead`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead }),
      }).catch((err) => console.error('Worker webhook trigger error:', err));
    }

    return {
      success: true,
      leadId: lead.id,
      appointmentId: appointment.id,
      scheduledAt,
      meetingDate: cleanDate,
      meetingTime: cleanTime,
    };
  } catch (error) {
    console.error('Unexpected error in submitTravelAgencyBooking:', error);
    return {
      success: false,
      code: 'SERVER_ERROR',
      error: 'An unexpected error occurred. Please try again.',
    };
  }
}
