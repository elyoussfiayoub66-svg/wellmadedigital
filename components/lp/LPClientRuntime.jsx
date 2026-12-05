'use client';

import { useEffect } from 'react';
import { getOrCreateVisitorId } from '@/lib/tracking/visitor';
import { trackPixelEvent } from '@/lib/tracking/pixels';
import { getUpcomingDaysGrid, computeTwoDayWindow } from '@/lib/booking/twoDayWindow';

function parseUserAgentInfo() {
  if (typeof navigator === 'undefined') return { device: 'Unknown', browser: 'Unknown', os: 'Unknown' };
  const ua = navigator.userAgent;
  const device = /Mobi|Android|iPhone|iPad/i.test(ua) ? 'Mobile' : 'Desktop';

  let browser = 'Other';
  if (ua.includes('Edg/')) browser = 'Edge';
  else if (ua.includes('Chrome/')) browser = 'Chrome';
  else if (ua.includes('Safari/') && !ua.includes('Chrome/')) browser = 'Safari';
  else if (ua.includes('Firefox/')) browser = 'Firefox';

  let os = 'Other';
  if (ua.includes('Windows')) os = 'Windows';
  else if (ua.includes('Mac OS')) os = 'macOS';
  else if (ua.includes('Android')) os = 'Android';
  else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS';
  else if (ua.includes('Linux')) os = 'Linux';

  return { device, browser, os };
}

function generateSessionId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return 'lps_' + crypto.randomUUID();
  }
  return 'lps_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function LPClientRuntime({ landingPageId, slug }) {
  useEffect(() => {
    if (!slug) return;

    const visitorId = getOrCreateVisitorId() || 'vid_anon_' + Date.now();
    const sessionId = generateSessionId();
    const { device, browser, os } = parseUserAgentInfo();
    const params = new URLSearchParams(window.location.search);

    const utm = {
      utm_source: params.get('utm_source'),
      utm_medium: params.get('utm_medium'),
      utm_campaign: params.get('utm_campaign'),
      utm_content: params.get('utm_content'),
      utm_term: params.get('utm_term'),
      fbclid: params.get('fbclid'),
    };

    const startTime = Date.now();
    let viewId = null;
    let maxScrollPct = 0;
    let isSubmitted = false;
    let partialData = {};
    let fieldsFilled = [];
    let lastFieldFocused = null;
    let progressTimer = null;

    // 1. Record LP View
    fetch('/api/lp-track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'view',
        landing_page_id: landingPageId,
        lp_slug: slug,
        visitor_id: visitorId,
        session_id: sessionId,
        device,
        browser,
        os,
        referrer: document.referrer || null,
        user_agent: navigator.userAgent,
        ...utm,
      }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d?.viewId) viewId = d.viewId;
      })
      .catch(() => {});

    // 2. Scroll tracking
    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        maxScrollPct = 100;
        return;
      }
      const pct = Math.min(100, Math.round((window.scrollY / docHeight) * 100));
      if (pct > maxScrollPct) maxScrollPct = pct;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Periodic view update
    const viewInterval = setInterval(() => {
      if (!viewId) return;
      const duration = Math.round((Date.now() - startTime) / 1000);
      fetch('/api/lp-track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'view_update',
          view_id: viewId,
          duration_seconds: duration,
          max_scroll_pct: maxScrollPct,
        }),
      }).catch(() => {});
    }, 15000);

    // 3. Collect form state helper
    const collectFormValues = (formEl) => {
      const data = {};
      const filled = [];
      const elements = formEl.querySelectorAll('input, textarea, select');
      elements.forEach((el) => {
        const name = el.name || el.id;
        if (!name || el.type === 'submit' || el.type === 'button') return;
        const val = el.type === 'checkbox' ? (el.checked ? 'Yes' : '') : el.value;
        if (val && String(val).trim() !== '') {
          data[name] = String(val).trim();
          filled.push(name);
        }
      });
      return { data, filled };
    };

    const sendFormProgress = () => {
      if (isSubmitted || fieldsFilled.length === 0) return;
      fetch('/api/lp-track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'form_progress',
          session_id: sessionId,
          landing_page_id: landingPageId,
          lp_slug: slug,
          visitor_id: visitorId,
          partial_data: partialData,
          fields_filled: fieldsFilled,
          last_field_focused: lastFieldFocused,
          device,
          referrer: document.referrer || null,
          utm_source: utm.utm_source,
          utm_medium: utm.utm_medium,
          utm_campaign: utm.utm_campaign,
        }),
      }).catch(() => {});
    };

    // 4. Attach form listeners (tracking + booking calendar + submit)
    const container = document.querySelector('.grapesjs-page') || document;
    const forms = Array.from(container.querySelectorAll('form'));

    const cleanupFns = [];

    forms.forEach((form) => {
      const onFieldEvent = (e) => {
        const target = e.target;
        if (target && (target.name || target.id)) {
          lastFieldFocused = target.name || target.id;
        }
        const { data, filled } = collectFormValues(form);
        partialData = { ...partialData, ...data };
        fieldsFilled = Array.from(new Set([...fieldsFilled, ...filled]));

        if (progressTimer) clearTimeout(progressTimer);
        progressTimer = setTimeout(sendFormProgress, 500);
      };

      form.addEventListener('input', onFieldEvent);
      form.addEventListener('change', onFieldEvent);
      form.addEventListener('focusin', onFieldEvent);

      // Live Calendar Date -> Availability Slots (2-Day Window Grid + Legacy Date Input fallback)
      const daysGrid = form.querySelector('.lp-days-grid');
      const dateInput = form.querySelector('.lp-date-input, input[name="meeting_date"]');
      const timeSelect = form.querySelector('.lp-time-select, select[name="meeting_time"]');
      const slotsGrid = form.querySelector('.lp-time-slots-grid');
      const timeHiddenInput = form.querySelector('.lp-time-input, input[name="meeting_time"]');
      const slotStatus = form.querySelector('.lp-slot-status');

      if (dateInput && (slotsGrid || timeSelect)) {
        const renderSlotButtons = (slots) => {
          if (!slotsGrid) return;
          if (timeHiddenInput) timeHiddenInput.value = '';
          if (slots.length === 0) {
            if (slotStatus) slotStatus.textContent = 'No slots available';
            slotsGrid.innerHTML =
              '<div style="grid-column:1/-1; padding:12px; text-align:center; font-size:12px; color:#6B6A67; background:#1A1A1B; border-radius:10px; border:1px dashed #2A2A2B;">No available slots for this date. Try another day.</div>';
            return;
          }

          if (slotStatus) slotStatus.textContent = `${slots.length} slots available`;
          slotsGrid.innerHTML = '';
          slots.forEach((slot) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'lp-slot-btn';
            btn.dataset.slot = slot;
            btn.textContent = slot;
            btn.style.cssText =
              'padding:11px 8px; border-radius:10px; border:1px solid #2A2A2B; background:#1A1A1B; color:#F7F5F0; font-size:13px; font-weight:700; cursor:pointer; text-align:center; transition:all 0.15s;';

            btn.addEventListener('click', () => {
              slotsGrid.querySelectorAll('.lp-slot-btn').forEach((b) => {
                b.style.background = '#1A1A1B';
                b.style.borderColor = '#2A2A2B';
                b.style.color = '#F7F5F0';
                b.style.boxShadow = 'none';
              });
              btn.style.background = '#C2496B';
              btn.style.borderColor = '#C2496B';
              btn.style.color = '#FFFFFF';
              btn.style.boxShadow = '0 4px 16px rgba(194,73,107,0.4)';

              if (timeHiddenInput) {
                timeHiddenInput.value = slot;
                timeHiddenInput.dispatchEvent(new Event('input', { bubbles: true }));
                timeHiddenInput.dispatchEvent(new Event('change', { bubbles: true }));
              }
            });
            slotsGrid.appendChild(btn);
          });
        };

        if (daysGrid) {
          // 8-day grid restricted to the first 2 days with available slots
          const upcomingDays = getUpcomingDaysGrid(8);
          let isCancelled = false;
          cleanupFns.push(() => {
            isCancelled = true;
          });

          if (slotStatus) slotStatus.textContent = 'Checking availability...';
          if (slotsGrid) {
            slotsGrid.innerHTML =
              '<div style="grid-column:1/-1; padding:12px; text-align:center; font-size:12px; color:#C9C7C2;">Loading available slots...</div>';
          }

          (async () => {
            const slotsByDate = {};
            await Promise.all(
              upcomingDays.map(async (day) => {
                try {
                  const res = await fetch(`/api/availability?date=${encodeURIComponent(day.ymd)}`, {
                    cache: 'no-store',
                  });
                  const json = await res.json();
                  slotsByDate[day.ymd] = Array.isArray(json.availableSlots)
                    ? [...json.availableSlots].sort()
                    : [];
                } catch {
                  slotsByDate[day.ymd] = [];
                }
              })
            );

            if (isCancelled) return;

            const { allowedDates, firstAvailableDate } = computeTwoDayWindow(
              upcomingDays,
              slotsByDate,
              2
            );

            const selectDay = (ymd) => {
              dateInput.value = ymd || '';
              daysGrid.querySelectorAll('.lp-day-btn').forEach((btn) => {
                const btnAllowed = btn.dataset.allowed === 'true';
                const isSel = btn.dataset.ymd === ymd && btnAllowed;
                btn.style.borderColor = isSel
                  ? '#C2496B'
                  : btnAllowed
                  ? '#2A2A2B'
                  : 'rgba(42,42,43,0.5)';
                btn.style.background = isSel
                  ? 'rgba(194,73,107,0.15)'
                  : btnAllowed
                  ? '#1A1A1B'
                  : 'rgba(14,14,15,0.4)';
                btn.style.color = isSel
                  ? '#C2496B'
                  : btnAllowed
                  ? '#F7F5F0'
                  : 'rgba(107,106,103,0.45)';
              });
              renderSlotButtons(ymd ? slotsByDate[ymd] || [] : []);
            };

            daysGrid.innerHTML = '';
            upcomingDays.forEach((day) => {
              const isAllowed = allowedDates.has(day.ymd);
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = 'lp-day-btn';
              btn.dataset.ymd = day.ymd;
              btn.dataset.allowed = isAllowed ? 'true' : 'false';
              btn.disabled = !isAllowed;
              btn.style.cssText = `display:flex; flex-direction:column; align-items:center; justify-content:center; padding:10px 6px; border-radius:12px; border:1px solid ${
                isAllowed ? '#2A2A2B' : 'rgba(42,42,43,0.5)'
              }; background:${
                isAllowed ? '#1A1A1B' : 'rgba(14,14,15,0.4)'
              }; color:${
                isAllowed ? '#F7F5F0' : 'rgba(107,106,103,0.45)'
              }; opacity:${isAllowed ? '1' : '0.45'}; cursor:${
                isAllowed ? 'pointer' : 'not-allowed'
              }; transition:all 0.15s;`;
              btn.innerHTML = `
                <span style="font-size:10px; font-weight:700; letter-spacing:0.06em;">${day.weekday}</span>
                <span style="font-size:16px; font-weight:800; line-height:1.2; margin:2px 0;">${day.dayNum}</span>
                <span style="font-size:11px; opacity:0.8;">${day.month}</span>
              `;
              if (isAllowed) {
                btn.addEventListener('click', () => selectDay(day.ymd));
              }
              daysGrid.appendChild(btn);
            });

            if (firstAvailableDate) {
              selectDay(firstAvailableDate);
            } else {
              if (slotStatus) slotStatus.textContent = 'No slots available';
              if (slotsGrid) {
                slotsGrid.innerHTML =
                  '<div style="grid-column:1/-1; padding:12px; text-align:center; font-size:12px; color:#6B6A67; background:#1A1A1B; border-radius:10px; border:1px dashed #2A2A2B;">No available slots in the next few days.</div>';
              }
            }
          })();
        } else {
          // Legacy <input type="date"> fallback
          const todayStr = new Date().toISOString().split('T')[0];
          if (!dateInput.getAttribute('min')) dateInput.setAttribute('min', todayStr);

          if (slotsGrid && !dateInput.value) {
            slotsGrid.innerHTML =
              '<div style="grid-column:1/-1; padding:12px; text-align:center; font-size:12px; color:#6B6A67; background:#1A1A1B; border-radius:10px; border:1px dashed #2A2A2B;">Pick a date above to view available time slots</div>';
          }

          const onDateChange = async () => {
            const dateVal = dateInput.value;
            if (!dateVal) {
              if (timeSelect) timeSelect.innerHTML = '<option value="">Select a date first...</option>';
              if (slotsGrid) {
                if (slotStatus) slotStatus.textContent = 'Select a date above';
                slotsGrid.innerHTML =
                  '<div style="grid-column:1/-1; padding:12px; text-align:center; font-size:12px; color:#6B6A67; background:#1A1A1B; border-radius:10px; border:1px dashed #2A2A2B;">Pick a date above to view available time slots</div>';
              }
              return;
            }

            if (timeSelect) timeSelect.innerHTML = '<option value="">Loading available slots...</option>';
            if (slotsGrid) {
              if (slotStatus) slotStatus.textContent = 'Loading...';
              slotsGrid.innerHTML =
                '<div style="grid-column:1/-1; padding:12px; text-align:center; font-size:12px; color:#C9C7C2;">Loading available slots...</div>';
            }

            try {
              const res = await fetch(`/api/availability?date=${encodeURIComponent(dateVal)}`);
              const json = await res.json();
              const slots = (json.availableSlots || []).sort();

              if (slotsGrid) {
                renderSlotButtons(slots);
              }
              if (timeSelect) {
                if (slots.length === 0) {
                  timeSelect.innerHTML = '<option value="">No slots available on this date</option>';
                } else {
                  timeSelect.innerHTML =
                    '<option value="">Choose a time slot...</option>' +
                    slots.map((s) => `<option value="${s}">${s}</option>`).join('');
                }
              }
            } catch {
              if (timeSelect) timeSelect.innerHTML = '<option value="">Could not load slots</option>';
              if (slotsGrid) {
                if (slotStatus) slotStatus.textContent = 'Error loading slots';
                slotsGrid.innerHTML =
                  '<div style="grid-column:1/-1; padding:12px; text-align:center; font-size:12px; color:#F87171;">Could not load slots. Please try again.</div>';
              }
            }
          };

          dateInput.addEventListener('change', onDateChange);
          cleanupFns.push(() => dateInput.removeEventListener('change', onDateChange));
        }
      }

      // Intercept Form Submission
      const onSubmit = async (e) => {
        e.preventDefault();
        const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
        const feedbackEl = form.querySelector('.lp-booking-feedback');
        const originalBtnText = submitBtn ? submitBtn.textContent : '';

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Submitting...';
        }
        if (feedbackEl) {
          feedbackEl.style.display = 'none';
        }

        const { data } = collectFormValues(form);
        const assignedTo = form.getAttribute('data-assigned-to') || '';
        const redirectUrl = form.getAttribute('data-redirect-url') || '/thank-you';

        try {
          const res = await fetch('/api/lp-booking', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...data,
              landing_page_id: landingPageId,
              lp_slug: slug,
              session_id: sessionId,
              visitor_id: visitorId,
              assigned_to: assignedTo || undefined,
            }),
          });

          const json = await res.json();
          if (!res.ok || !json.success) {
            throw new Error(json.error || 'Submission failed');
          }

          isSubmitted = true;

          // Fire configured Meta & TikTok pixel events from /dashboard/pixels
          trackPixelEvent('submit_information', {
            content_name: slug,
            content_category: 'Landing Page',
            lp_id: landingPageId,
          });

          if (data.meeting_date && data.meeting_time) {
            trackPixelEvent('book_meetings', {
              content_name: slug,
              content_category: 'LP Booking',
              lp_id: landingPageId,
            });
          }

          // Also fire server-side Meta CAPI (non-blocking)
          fetch('/api/meta/capi', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              eventName: data.meeting_date && data.meeting_time ? 'Schedule' : 'Lead',
              eventId: sessionId,
              eventData: { content_name: slug, lp_id: landingPageId },
              userData: {
                email: data.email || undefined,
                phone: data.phone || undefined,
                external_id: visitorId,
                action_source: 'website',
              },
            }),
          }).catch(() => {});

          if (redirectUrl) {
            window.location.href = redirectUrl;
          } else if (feedbackEl) {
            feedbackEl.textContent = 'Thank you! Your request has been confirmed.';
            feedbackEl.style.color = '#4ADE80';
            feedbackEl.style.display = 'block';
            form.reset();
          }
        } catch (err) {
          if (feedbackEl) {
            feedbackEl.textContent = err.message || 'Something went wrong. Please try again.';
            feedbackEl.style.color = '#F87171';
            feedbackEl.style.display = 'block';
          } else {
            alert(err.message || 'Submission failed');
          }
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        }
      };

      form.addEventListener('submit', onSubmit);
      cleanupFns.push(() => {
        form.removeEventListener('input', onFieldEvent);
        form.removeEventListener('change', onFieldEvent);
        form.removeEventListener('focusin', onFieldEvent);
        form.removeEventListener('submit', onSubmit);
      });
    });

    // 5. Beacon on pagehide / visibilitychange for unsubmitted forms & duration
    const sendBeaconOnExit = () => {
      const duration = Math.round((Date.now() - startTime) / 1000);
      if (viewId && navigator.sendBeacon) {
        navigator.sendBeacon(
          '/api/lp-track',
          JSON.stringify({
            type: 'view_update',
            view_id: viewId,
            duration_seconds: duration,
            max_scroll_pct: maxScrollPct,
          })
        );
      }
      if (!isSubmitted && fieldsFilled.length > 0 && navigator.sendBeacon) {
        navigator.sendBeacon(
          '/api/lp-track',
          JSON.stringify({
            type: 'form_abandon',
            session_id: sessionId,
            partial_data: partialData,
            fields_filled: fieldsFilled,
            last_field_focused: lastFieldFocused,
          })
        );
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        sendBeaconOnExit();
      }
    };

    window.addEventListener('pagehide', sendBeaconOnExit);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearInterval(viewInterval);
      if (progressTimer) clearTimeout(progressTimer);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pagehide', sendBeaconOnExit);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      cleanupFns.forEach((fn) => fn());
    };
  }, [landingPageId, slug]);

  return null;
}
