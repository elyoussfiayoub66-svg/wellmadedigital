'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  User,
  Phone,
  Building2,
} from 'lucide-react';
import { submitTravelAgencyBooking } from '@/app/actions/travel-agencies';
import * as meta from '@/lib/tracking/meta';
import { trackPixelEvent } from '@/lib/tracking/pixels';
import { getUpcomingDaysGrid, computeTwoDayWindow } from '@/lib/booking/twoDayWindow';

const TARGET_EMAIL = 'scaleup.eliteagency@gmail.com';

export default function TravelDemoBookingForm() {
  const router = useRouter();
  const upcomingDays = useMemo(() => getUpcomingDaysGrid(8), []);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    businessName: '',
    meetingDate: '',
    meetingTime: '',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success'
  const [slotsByDate, setSlotsByDate] = useState({});
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [slotsError, setSlotsError] = useState('');

  const { allowedDates } = useMemo(
    () => computeTwoDayWindow(upcomingDays, slotsByDate, 2),
    [upcomingDays, slotsByDate]
  );

  const availableSlots = useMemo(
    () => (formData.meetingDate ? slotsByDate[formData.meetingDate] || [] : []),
    [formData.meetingDate, slotsByDate]
  );

  const fetchWindowSlots = useCallback(async ({ showLoading = true } = {}) => {
    if (showLoading) {
      setLoadingSlots(true);
      setSlotsError('');
    }

    try {
      const nextSlotsByDate = {};
      let firstError = '';

      await Promise.all(
        upcomingDays.map(async (day) => {
          try {
            const res = await fetch(
              `/api/availability?date=${encodeURIComponent(day.ymd)}&email=${encodeURIComponent(TARGET_EMAIL)}`,
              { cache: 'no-store' }
            );
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.error || 'Could not load calendar slots.');
            }
            nextSlotsByDate[day.ymd] = Array.isArray(data.availableSlots)
              ? [...data.availableSlots].sort()
              : [];
          } catch (err) {
            if (!firstError) firstError = err.message || 'Failed to load available slots.';
            nextSlotsByDate[day.ymd] = [];
          }
        })
      );

      const { allowedDates: nextAllowed, firstAvailableDate } = computeTwoDayWindow(
        upcomingDays,
        nextSlotsByDate,
        2
      );

      if (firstError && nextAllowed.size === 0) {
        setSlotsError(firstError);
      } else {
        setSlotsError('');
      }

      setSlotsByDate(nextSlotsByDate);
      setFormData((prev) => {
        const validCurrent = prev.meetingDate && nextAllowed.has(prev.meetingDate);
        const targetDate = validCurrent ? prev.meetingDate : firstAvailableDate || '';
        const targetSlots = targetDate ? nextSlotsByDate[targetDate] || [] : [];
        return {
          ...prev,
          meetingDate: targetDate,
          meetingTime: targetSlots.includes(prev.meetingTime) ? prev.meetingTime : '',
        };
      });
    } catch (err) {
      console.error('Error fetching slots:', err);
      setSlotsByDate({});
      setSlotsError(err.message || 'Failed to load available slots.');
    } finally {
      setLoadingSlots(false);
    }
  }, [upcomingDays]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      await fetchWindowSlots({ showLoading: false });
    };
    if (active) {
      load();
    }
    return () => {
      active = false;
    };
  }, [fetchWindowSlots]);

  const updateField = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) setSubmitError('');
  };

  const validateForm = () => {
    const errors = {};
    if (formData.name.trim().length < 2) {
      errors.name = 'Please enter your full name.';
    }
    const phoneDigits = formData.phone.replace(/[^0-9]/g, '');
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      errors.phone = 'Enter a valid phone / WhatsApp number.';
    }
    if (formData.businessName.trim().length < 2) {
      errors.businessName = 'Please enter your travel agency name.';
    }
    if (!formData.meetingDate || !allowedDates.has(formData.meetingDate)) {
      errors.meetingDate = 'Please select one of the available days.';
    }
    if (!formData.meetingTime) {
      errors.meetingTime = 'Please select an available time slot.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'submitting' || status === 'success') return;

    setSubmitError('');
    if (!validateForm()) return;

    setStatus('submitting');

    try {
      const result = await submitTravelAgencyBooking({
        name: formData.name,
        phone: formData.phone,
        businessName: formData.businessName,
        meetingDate: formData.meetingDate,
        meetingTime: formData.meetingTime,
      });

      if (!result.success) {
        if (result.code === 'SLOT_TAKEN') {
          await fetchWindowSlots();
        }
        setSubmitError(result.error || 'Could not complete your booking. Please try again.');
        setStatus('idle');
        return;
      }

      setStatus('success');

      // Non-blocking client-side tracking
      try {
        meta.event('Lead', { content_name: 'Travel Agency Free Demo' });
        meta.event('Schedule', { content_name: 'Travel Agency Demo Scheduled' });
        meta.event('Demo_Booked');
        trackPixelEvent('submit_information', { content_name: 'Travel Agency Free Demo' });
        trackPixelEvent('book_meetings', { content_name: 'Travel Agency Demo Scheduled' });
      } catch {}

      router.push('/thank-you');
    } catch (err) {
      console.error('Booking submission error:', err);
      setSubmitError('Network error while booking. Please try again.');
      setStatus('idle');
    }
  };

  if (status === 'success') {
    return (
      <div className="rounded-2xl border border-[#C8A464]/30 bg-[#1A1A1B] p-8 text-center shadow-2xl">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#C8A464]/40 bg-[#C8A464]/15">
          <CheckCircle2 className="h-7 w-7 text-[#C8A464]" />
        </div>
        <h3 className="text-2xl font-semibold tracking-tight text-[#F7F5F0]">
          Free Demo Confirmed!
        </h3>
        <p className="mt-2 text-sm text-[#C9C7C2]">
          We&apos;ve reserved <span className="font-semibold text-[#F7F5F0]">{formData.meetingDate}</span> at{' '}
          <span className="font-semibold text-[#F7F5F0]">{formData.meetingTime} UTC</span> for{' '}
          <span className="font-semibold text-[#F7F5F0]">{formData.businessName}</span>.
        </p>
        <p className="mt-4 text-xs text-[#6B6A67]">Redirecting you to confirmation...</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-[#2A2A2B] bg-[#1A1A1B]/90 p-6 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.6)] backdrop-blur-xl"
    >
      <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#2A2A2B] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#C8A464]">
            <Calendar className="h-3.5 w-3.5" /> Live Calendar Availability
          </span>
          <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-[#F7F5F0]">
            Book Your Free 15-Min Demo
          </h3>
        </div>
        <span className="shrink-0 rounded-full border border-[#C2496B]/30 bg-[#C2496B]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#C2496B]">
          100% Free
        </span>
      </div>

      {submitError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="space-y-4">
        {/* Name */}
        <div>
          <label htmlFor="demo-name" className="mb-1.5 block text-xs font-medium text-[#C9C7C2]">
            Your Full Name <span className="text-[#C2496B]">*</span>
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6A67]" />
            <input
              id="demo-name"
              type="text"
              autoComplete="name"
              placeholder="e.g. Karim Bennani"
              value={formData.name}
              onChange={(e) => updateField('name', e.target.value)}
              className={`w-full rounded-xl border bg-[#0E0E0F] py-3 pl-10 pr-4 text-sm text-[#F7F5F0] placeholder-[#6B6A67] outline-none transition-colors ${
                fieldErrors.name
                  ? 'border-red-500/60 focus:border-red-400'
                  : 'border-[#2A2A2B] focus:border-[#C2496B]'
              }`}
            />
          </div>
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-red-400">{fieldErrors.name}</p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label htmlFor="demo-phone" className="mb-1.5 block text-xs font-medium text-[#C9C7C2]">
            Phone / WhatsApp Number <span className="text-[#C2496B]">*</span>
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6A67]" />
            <input
              id="demo-phone"
              type="tel"
              autoComplete="tel"
              placeholder="e.g. +212 6 12 34 56 78"
              value={formData.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className={`w-full rounded-xl border bg-[#0E0E0F] py-3 pl-10 pr-4 text-sm text-[#F7F5F0] placeholder-[#6B6A67] outline-none transition-colors ${
                fieldErrors.phone
                  ? 'border-red-500/60 focus:border-red-400'
                  : 'border-[#2A2A2B] focus:border-[#C2496B]'
              }`}
            />
          </div>
          {fieldErrors.phone && (
            <p className="mt-1 text-xs text-red-400">{fieldErrors.phone}</p>
          )}
        </div>

        {/* Business Name */}
        <div>
          <label htmlFor="demo-business" className="mb-1.5 block text-xs font-medium text-[#C9C7C2]">
            Travel Agency Name <span className="text-[#C2496B]">*</span>
          </label>
          <div className="relative">
            <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6A67]" />
            <input
              id="demo-business"
              type="text"
              autoComplete="organization"
              placeholder="e.g. Atlas Horizon Travel"
              value={formData.businessName}
              onChange={(e) => updateField('businessName', e.target.value)}
              className={`w-full rounded-xl border bg-[#0E0E0F] py-3 pl-10 pr-4 text-sm text-[#F7F5F0] placeholder-[#6B6A67] outline-none transition-colors ${
                fieldErrors.businessName
                  ? 'border-red-500/60 focus:border-red-400'
                  : 'border-[#2A2A2B] focus:border-[#C2496B]'
              }`}
            />
          </div>
          {fieldErrors.businessName && (
            <p className="mt-1 text-xs text-red-400">{fieldErrors.businessName}</p>
          )}
        </div>

        {/* Date Picker */}
        <div className="pt-1">
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs font-medium text-[#C9C7C2]">
              Choose a Day <span className="text-[#C2496B]">*</span>
            </label>
            <span className="text-[11px] text-[#6B6A67]">
              Next 2 available days only
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {upcomingDays.map((day) => {
              const isAllowed = allowedDates.has(day.ymd);
              const isSelected = formData.meetingDate === day.ymd && isAllowed;
              return (
                <button
                  key={day.ymd}
                  type="button"
                  disabled={!isAllowed || loadingSlots}
                  onClick={() => {
                    if (!isAllowed) return;
                    updateField('meetingDate', day.ymd);
                    updateField('meetingTime', '');
                  }}
                  className={`flex flex-col items-center justify-center rounded-xl border px-1.5 py-2.5 text-center transition-all ${
                    isSelected
                      ? 'border-[#C2496B] bg-[#C2496B]/15 text-[#F7F5F0] shadow-[0_0_0_1px_rgba(194,73,107,0.45)] cursor-pointer'
                      : isAllowed
                      ? 'border-[#2A2A2B] bg-[#0E0E0F] text-[#F7F5F0] hover:border-[#C2496B]/60 cursor-pointer'
                      : 'border-[#2A2A2B]/50 bg-[#0E0E0F]/40 text-[#6B6A67]/40 opacity-45 cursor-not-allowed'
                  }`}
                >
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider ${
                      isSelected ? 'text-[#C2496B]' : isAllowed ? 'text-[#C9C7C2]' : 'text-[#6B6A67]/50'
                    }`}
                  >
                    {day.weekday}
                  </span>
                  <span
                    className={`mt-0.5 text-base font-bold leading-tight ${
                      isSelected ? 'text-[#C2496B]' : isAllowed ? 'text-[#F7F5F0]' : 'text-[#6B6A67]/50'
                    }`}
                  >
                    {day.dayNum}
                  </span>
                  <span
                    className={`text-[11px] ${
                      isSelected ? 'text-[#C2496B]/90' : isAllowed ? 'text-[#6B6A67]' : 'text-[#6B6A67]/40'
                    }`}
                  >
                    {day.month}
                  </span>
                </button>
              );
            })}
          </div>
          {fieldErrors.meetingDate && (
            <p className="mt-1 text-xs text-red-400">{fieldErrors.meetingDate}</p>
          )}
        </div>

        {/* Available Time Slots */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-medium text-[#C9C7C2]">
              <Clock className="h-3.5 w-3.5 text-[#C2496B]" />
              Available Slots (UTC) <span className="text-[#C2496B]">*</span>
            </span>
            <button
              type="button"
              onClick={() => fetchWindowSlots()}
              disabled={loadingSlots}
              className="inline-flex items-center gap-1 text-[11px] text-[#C9C7C2] hover:text-[#F7F5F0] disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${loadingSlots ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {loadingSlots ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-10 animate-pulse rounded-xl border border-[#2A2A2B] bg-[#0E0E0F]"
                />
              ))}
            </div>
          ) : slotsError ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-center">
              <p className="text-xs text-red-200">{slotsError}</p>
              <button
                type="button"
                onClick={() => fetchWindowSlots()}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#2A2A2B] px-3 py-1.5 text-xs font-medium text-[#F7F5F0] hover:bg-[#3a3a3c]"
              >
                <RefreshCw className="h-3 w-3" /> Try Again
              </button>
            </div>
          ) : availableSlots.length === 0 ? (
            <div className="rounded-xl border border-[#2A2A2B] bg-[#0E0E0F] p-4 text-center">
              <p className="text-xs text-[#C9C7C2]">
                No available slots left for <span className="font-medium text-[#F7F5F0]">{formData.meetingDate}</span>.
              </p>
              <p className="mt-1 text-[11px] text-[#6B6A67]">
                Please pick another date above to see open times.
              </p>
            </div>
          ) : (
            <div className="grid max-h-48 grid-cols-3 gap-2 overflow-y-auto pr-1 custom-scrollbar sm:grid-cols-4">
              {availableSlots.map((slot) => {
                const isSelected = formData.meetingTime === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => updateField('meetingTime', slot)}
                    className={`rounded-xl border py-2.5 text-xs font-semibold transition-all ${
                      isSelected
                        ? 'border-[#C2496B] bg-[#C2496B] text-white shadow-[0_4px_16px_rgba(194,73,107,0.4)]'
                        : 'border-[#2A2A2B] bg-[#0E0E0F] text-[#F7F5F0] hover:border-[#C2496B]/60'
                    }`}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          )}

          {fieldErrors.meetingTime && (
            <p className="mt-1.5 text-xs text-red-400">{fieldErrors.meetingTime}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={status === 'submitting' || loadingSlots}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C2496B] px-6 py-4 text-sm font-semibold tracking-wide text-white shadow-[0_8px_28px_rgba(194,73,107,0.35)] transition-all hover:bg-[#a83c5c] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === 'submitting' ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Confirming Your Demo...
          </>
        ) : (
          <>
            Confirm Free Demo
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>

      <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#6B6A67]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#C8A464]" />
        <span>No credit card required · Instant calendar confirmation</span>
      </div>
    </form>
  );
}
