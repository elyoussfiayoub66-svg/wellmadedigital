import { createClient } from '@supabase/supabase-js';

export const TARGET_CALENDAR_EMAIL = 'scaleup.eliteagency@gmail.com';
const FALLBACK_USER_ID = '84c58de0-775c-4e67-87a8-72b545e96a3c';
const SLOT_DURATION_MINUTES = 30;

const DEFAULT_AVAILABILITY = {
  monday: { active: true, start: '09:00', end: '17:00' },
  tuesday: { active: true, start: '09:00', end: '17:00' },
  wednesday: { active: true, start: '09:00', end: '17:00' },
  thursday: { active: true, start: '09:00', end: '17:00' },
  friday: { active: true, start: '09:00', end: '17:00' },
  saturday: { active: false, start: '09:00', end: '17:00' },
  sunday: { active: false, start: '09:00', end: '17:00' },
};

const DAYS_OF_WEEK = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

// Simple in-memory cache for email -> userId resolution (5 minutes)
const userIdCache = new Map();

export function getServerSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Supabase API keys are not configured correctly on the server.');
  }

  return createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Resolves a calendar owner's email (e.g. scaleup.eliteagency@gmail.com)
 * to their Supabase auth user ID.
 */
export async function resolveUserIdByEmail(email = TARGET_CALENDAR_EMAIL) {
  const normalizedEmail = email.trim().toLowerCase();
  const cached = userIdCache.get(normalizedEmail);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.userId;
  }

  const supabase = getServerSupabaseClient();

  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    let page = 1;
    const perPage = 200;

    while (page <= 10) {
      const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
      if (error) {
        console.error('Error listing users for email resolution:', error);
        break;
      }
      const users = data?.users || [];
      const match = users.find((u) => u.email?.toLowerCase() === normalizedEmail);
      if (match?.id) {
        userIdCache.set(normalizedEmail, {
          userId: match.id,
          expiresAt: Date.now() + 5 * 60 * 1000,
        });
        return match.id;
      }
      if (users.length < perPage) break;
      page += 1;
    }
  }

  if (normalizedEmail === TARGET_CALENDAR_EMAIL) {
    return FALLBACK_USER_ID;
  }

  return null;
}

function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string' || !timeStr.includes(':')) return null;
  const [h, m] = timeStr.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function formatMinutesToTime(totalMins) {
  const h = Math.floor(totalMins / 60)
    .toString()
    .padStart(2, '0');
  const m = (totalMins % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

export function isValidDateStr(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(dateStr);
}

export function isValidTimeStr(timeStr) {
  return /^\d{2}:\d{2}$/.test(timeStr);
}

/**
 * Fetches available 30-minute slots for a specific user (by email) on a given YYYY-MM-DD date.
 */
export async function getAvailableSlotsForEmail({
  email = TARGET_CALENDAR_EMAIL,
  dateStr,
}) {
  if (!dateStr || !isValidDateStr(dateStr)) {
    return { error: `Invalid date format: ${dateStr}`, status: 400, availableSlots: [] };
  }

  const targetUserId = await resolveUserIdByEmail(email);
  if (!targetUserId) {
    return { error: `Calendar user not found for ${email}`, status: 404, availableSlots: [] };
  }

  const supabase = getServerSupabaseClient();

  // Fetch user's profile to get custom availability settings
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('availability')
    .eq('id', targetUserId)
    .single();

  if (profileError) {
    console.error('Failed to fetch profile availability:', profileError);
    return { error: 'Failed to fetch availability profile', status: 500, availableSlots: [] };
  }

  const availabilityConfig = profile?.availability || DEFAULT_AVAILABILITY;
  const startDate = new Date(`${dateStr}T00:00:00.000Z`);
  const endDate = new Date(`${dateStr}T23:59:59.999Z`);

  const dayOfWeek = DAYS_OF_WEEK[startDate.getUTCDay()];
  const dayConfig = availabilityConfig[dayOfWeek];

  if (!dayConfig || !dayConfig.active) {
    return {
      date: dateStr,
      targetUserId,
      availableSlots: [],
    };
  }

  const startMins = parseTimeToMinutes(dayConfig.start || '09:00');
  const endMins = parseTimeToMinutes(dayConfig.end || '17:00');
  if (startMins === null || endMins === null || startMins >= endMins) {
    return { date: dateStr, targetUserId, availableSlots: [] };
  }

  let breakStartMins = -1;
  let breakEndMins = -1;
  if (dayConfig.hasBreak && dayConfig.breakStart && dayConfig.breakEnd) {
    const bs = parseTimeToMinutes(dayConfig.breakStart);
    const be = parseTimeToMinutes(dayConfig.breakEnd);
    if (bs !== null && be !== null && bs < be) {
      breakStartMins = bs;
      breakEndMins = be;
    }
  }

  const allPossibleSlots = [];
  for (let m = startMins; m + SLOT_DURATION_MINUTES <= endMins; m += SLOT_DURATION_MINUTES) {
    if (breakStartMins !== -1 && m >= breakStartMins && m < breakEndMins) {
      continue;
    }
    allPossibleSlots.push(formatMinutesToTime(m));
  }

  // Fetch appointments for this user on that day
  const { data: appointments, error: apptError } = await supabase
    .from('appointments')
    .select('scheduled_at, end_time, assignee_id, status')
    .eq('assignee_id', targetUserId)
    .gte('scheduled_at', startDate.toISOString())
    .lte('scheduled_at', endDate.toISOString());

  if (apptError) {
    console.error('Supabase appointments query error:', apptError);
    return { error: 'Database query failed', status: 500, availableSlots: [] };
  }

  // Filter out canceled appointments in JS (safe even if status is NULL)
  const activeAppointments = (appointments || []).filter(
    (app) => (app.status || '').toUpperCase() !== 'CANCELED'
  );

  const bookedIntervals = activeAppointments.map((app) => {
    const startMs = new Date(app.scheduled_at).getTime();
    const endMs = app.end_time
      ? new Date(app.end_time).getTime()
      : startMs + SLOT_DURATION_MINUTES * 60 * 1000;
    return { startMs, endMs };
  });

  const nowMs = Date.now();
  const freeSlots = allPossibleSlots.filter((slot) => {
    const slotStartMs = new Date(`${dateStr}T${slot}:00.000Z`).getTime();
    const slotEndMs = slotStartMs + SLOT_DURATION_MINUTES * 60 * 1000;

    // Must be in the future
    if (slotStartMs <= nowMs) {
      return false;
    }

    // Must not overlap with any active appointment for this user
    const hasOverlap = bookedIntervals.some(
      ({ startMs, endMs }) => slotStartMs < endMs && slotEndMs > startMs
    );

    return !hasOverlap;
  });

  return {
    date: dateStr,
    targetUserId,
    availableSlots: freeSlots,
  };
}
