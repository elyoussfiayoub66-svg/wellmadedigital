/**
 * Utilities for restricting booking date selection to only the first 2 upcoming
 * days that have available slots, while displaying an 8-day calendar grid
 * (matching a 4x2 layout where unavailable days and days beyond the 2-day
 * window are disabled).
 */

export function formatDateYMD(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns `count` upcoming UTC days starting from today (default 8 for a 4x2 grid).
 */
export function getUpcomingDaysGrid(count = 8) {
  const days = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + i));
    const ymd = formatDateYMD(d);
    const weekday = d
      .toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })
      .toUpperCase();
    const dayNum = d.toLocaleDateString('en-US', { day: 'numeric', timeZone: 'UTC' });
    const month = d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
    days.push({
      ymd,
      weekday,
      dayNum,
      month,
      isToday: i === 0,
      isTomorrow: i === 1,
    });
  }
  return days;
}

/**
 * Given a list of upcoming day objects and a map of `{ [ymd]: string[] }` slots,
 * returns:
 * - `allowedDates`: Set of the first `maxAvailableDays` (default 2) dates that have > 0 slots
 * - `firstAvailableDate`: the first date string in `allowedDates` (or null)
 */
export function computeTwoDayWindow(days, slotsByDate, maxAvailableDays = 2) {
  const allowedDates = new Set();
  let firstAvailableDate = null;

  for (const day of days) {
    const slots = slotsByDate[day.ymd];
    if (Array.isArray(slots) && slots.length > 0) {
      if (!firstAvailableDate) {
        firstAvailableDate = day.ymd;
      }
      allowedDates.add(day.ymd);
      if (allowedDates.size >= maxAvailableDays) {
        break;
      }
    }
  }

  return { allowedDates, firstAvailableDate };
}
