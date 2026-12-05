'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/home/Navbar';
import Footer from '@/components/home/Footer';
import { createClient } from '@/lib/supabase/client';
import * as meta from '@/lib/tracking/meta';
import { trackPixelEvent } from '@/lib/tracking/pixels';
import { getUpcomingDaysGrid, computeTwoDayWindow } from '@/lib/booking/twoDayWindow';
import {
  ArrowUpRight,
  ArrowLeft,
  Calendar,
  Clock,
  Star,
  ShieldCheck,
  MessageCircle,
  Search,
  MonitorPlay,
  Wrench,
  Rocket,
  CheckCircle2,
} from 'lucide-react';

const postBookingSteps = [
  {
    num: '01',
    icon: MessageCircle,
    badge: 'Instant Follow-up',
    title: 'WhatsApp Slot Confirmation',
    desc: 'Right after you book, our team sends a confirmation message directly on WhatsApp to lock in your time slot and share the meeting link.',
  },
  {
    num: '02',
    icon: Search,
    badge: 'Discovery',
    title: 'Understand Your Business',
    desc: 'During the meeting, we listen closely to how your business operates, how leads arrive, and where manual work slows your team down.',
  },
  {
    num: '03',
    icon: MonitorPlay,
    badge: 'Live Walkthrough',
    title: 'Display a Demo of Our Work',
    desc: 'We show you live examples of custom CRMs, client portals, and automated workflows we have already built for service businesses.',
  },
  {
    num: '04',
    icon: Wrench,
    badge: 'Architecture',
    title: 'Define Problems & Setup Solutions',
    desc: 'We pinpoint your exact bottlenecks and map out the custom CRM, booking engine, and automation architecture tailored to fix them.',
  },
  {
    num: '05',
    icon: Rocket,
    badge: 'Execution',
    title: 'The Work Begins',
    desc: 'Once the blueprint is approved, our engineers start building, integrating, and deploying your system with zero wasted time.',
  },
];

export default function BookingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [status, setStatus] = useState('idle');

  const upcomingDays = useMemo(() => getUpcomingDaysGrid(8), []);

  const [teamMembers, setTeamMembers] = useState([]);
  const [slotsByDate, setSlotsByDate] = useState({});
  const [memberAvailabilityByDate, setMemberAvailabilityByDate] = useState({});
  const [loadingSlots, setLoadingSlots] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    businessName: '',
    businessType: '',
    website: '',
    problem: '',
    currentProcess: '',
    desiredOutcome: '',
    budget: '',
    assigneeId: '',
    meetingDate: '',
    meetingTime: '',
    notes: '',
  });

  useEffect(() => {
    async function loadTeam() {
      const supabase = createClient();
      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, created_at')
        .eq('account_status', 'active');

      if (data) {
        const membersWithRates = data.map((m) => ({
          ...m,
          closing_rate:
            m.closing_rate !== undefined && m.closing_rate !== null
              ? m.closing_rate
              : Math.floor(Math.random() * 100),
        }));
        setTeamMembers(membersWithRates);
      }
    }
    loadTeam();
  }, []);

  const [debugErrors, setDebugErrors] = useState([]);

  useEffect(() => {
    let cancelled = false;

    async function fetchUpcomingWindowSlots() {
      if (teamMembers.length === 0) {
        setSlotsByDate({});
        setMemberAvailabilityByDate({});
        return;
      }
      setLoadingSlots(true);
      setDebugErrors([]);

      try {
        const nextSlotsByDate = {};
        const nextMemberAvailByDate = {};
        const errs = [];

        await Promise.all(
          upcomingDays.map(async (day) => {
            const daySlots = new Set();
            const dayMemberMap = {};

            await Promise.all(
              teamMembers.map(async (member) => {
                try {
                  const res = await fetch(
                    `/api/availability?date=${day.ymd}&assignee_id=${member.id}`,
                    { cache: 'no-store' }
                  );
                  if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data.availableSlots)) {
                      data.availableSlots.forEach((slot) => {
                        daySlots.add(slot);
                        if (!dayMemberMap[slot]) dayMemberMap[slot] = [];
                        dayMemberMap[slot].push(member.id);
                      });
                    }
                  } else {
                    const text = await res.text();
                    errs.push(`Member ${member.id} (${day.ymd}) API not ok: ${res.status} ${text}`);
                  }
                } catch (e) {
                  errs.push(`Member ${member.id} (${day.ymd}) network error: ${e.message}`);
                }
              })
            );

            nextSlotsByDate[day.ymd] = Array.from(daySlots).sort();
            nextMemberAvailByDate[day.ymd] = dayMemberMap;
          })
        );

        if (cancelled) return;

        setSlotsByDate(nextSlotsByDate);
        setMemberAvailabilityByDate(nextMemberAvailByDate);
        setDebugErrors(errs);

        const { allowedDates, firstAvailableDate } = computeTwoDayWindow(
          upcomingDays,
          nextSlotsByDate,
          2
        );

        setFormData((prev) => {
          const validCurrent = prev.meetingDate && allowedDates.has(prev.meetingDate);
          const targetDate = validCurrent ? prev.meetingDate : firstAvailableDate || '';
          const targetSlots = targetDate ? nextSlotsByDate[targetDate] || [] : [];
          return {
            ...prev,
            meetingDate: targetDate,
            meetingTime: targetSlots.includes(prev.meetingTime) ? prev.meetingTime : '',
          };
        });
      } catch (err) {
        if (!cancelled) {
          console.error('Fetch error:', err);
          setDebugErrors([err.message]);
        }
      } finally {
        if (!cancelled) {
          setLoadingSlots(false);
        }
      }
    }

    fetchUpcomingWindowSlots();
    return () => {
      cancelled = true;
    };
  }, [teamMembers, upcomingDays]);

  const { allowedDates } = useMemo(
    () => computeTwoDayWindow(upcomingDays, slotsByDate, 2),
    [upcomingDays, slotsByDate]
  );

  const availableSlots = useMemo(
    () => (formData.meetingDate ? slotsByDate[formData.meetingDate] || [] : []),
    [formData.meetingDate, slotsByDate]
  );

  const memberAvailability = useMemo(
    () => (formData.meetingDate ? memberAvailabilityByDate[formData.meetingDate] || {} : {}),
    [formData.meetingDate, memberAvailabilityByDate]
  );

  const updateForm = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleNext = () => setStep((s) => s + 1);
  const handleBack = () => setStep((s) => s - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.meetingDate || !allowedDates.has(formData.meetingDate)) {
      alert('Please select one of the available days.');
      return;
    }
    if (!formData.meetingTime) {
      alert('Please select a time slot.');
      return;
    }

    setStatus('submitting');

    try {
      const supabase = createClient();

      const { data: settings } = await supabase
        .from('crm_settings')
        .select('meeting_distribution_mode')
        .limit(1)
        .maybeSingle();

      let selectedAssigneeId = null;

      if (!settings || settings.meeting_distribution_mode === 'auto') {
        const availableMemberIds = memberAvailability[formData.meetingTime] || [];
        if (availableMemberIds.length === 0)
          throw new Error('No team members available for this slot.');

        const availableMembers = teamMembers
          .filter((m) => availableMemberIds.includes(m.id))
          .sort((a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0));

        selectedAssigneeId = availableMembers[0].id;
      }

      const { data: leadData, error: leadError } = await supabase
        .from('leads')
        .insert([
          {
            full_name: formData.name,
            email: formData.email,
            phone: formData.phone,
            agency_name: formData.businessName,
            business_type: formData.businessType,
            website: formData.website,
            main_problem: formData.problem,
            current_booking_method: formData.currentProcess,
            desired_outcome: formData.desiredOutcome,
            buying_timeline: formData.budget,
            status: 'NEW',
          },
        ])
        .select()
        .single();

      if (leadError) throw leadError;

      const scheduledAt = new Date(
        `${formData.meetingDate}T${formData.meetingTime}:00.000Z`
      ).toISOString();

      const { error: apptError } = await supabase.from('appointments').insert([
        {
          lead_id: leadData.id,
          assignee_id: selectedAssigneeId,
          scheduled_at: scheduledAt,
          notes: formData.notes,
          status: 'SCHEDULED',
        },
      ]);

      if (apptError) throw apptError;

      meta.event('Lead', { content_name: 'Consultation Booking' });
      meta.event('Schedule', { content_name: 'Consultation Scheduled' });
      meta.event('Demo_Booked');
      trackPixelEvent('submit_information', { content_name: 'Consultation Booking' });
      trackPixelEvent('book_meetings', { content_name: 'Consultation Scheduled' });

      try {
        await fetch('/api/meta/capi', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventName: 'Lead',
            userData: {
              email: formData.email,
              phone: formData.phone,
            },
            eventData: {
              content_name: 'Consultation Booking',
            },
          }),
        });
      } catch (capiError) {
        console.error('CAPI Error:', capiError);
      }

      router.push('/thank-you');
    } catch (err) {
      console.error(err);
      alert(
        'Failed to submit booking. Error: ' + (err.message || err.details || JSON.stringify(err))
      );
      setStatus('idle');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0E0E0F] text-[#F7F5F0] font-sans selection:bg-[#C2496B] selection:text-[#F7F5F0] relative overflow-x-hidden">
      <Navbar />

      <main className="relative flex-1 pt-32 sm:pt-40 pb-20 sm:pb-28 px-5 sm:px-8 md:px-12 overflow-hidden">
        {/* Topographic Contour Wave Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <svg
            className="w-full h-full opacity-[0.11]"
            viewBox="0 0 1440 800"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <path
              d="M-100 180C220 60 520 340 840 200C1160 60 1320 260 1540 160"
              stroke="#F7F5F0"
              strokeWidth="1"
            />
            <path
              d="M-100 280C260 160 560 440 880 300C1200 160 1360 360 1540 260"
              stroke="#C2496B"
              strokeWidth="1.2"
            />
            <path
              d="M-100 380C280 260 580 540 900 400C1220 260 1380 460 1540 360"
              stroke="#C8A464"
              strokeWidth="0.8"
            />
          </svg>
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[340px] bg-[#C2496B]/18 blur-[135px] rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Page Header */}
          <div className="mb-12 sm:mb-16 text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#1A1A1B]/85 border border-[#F7F5F0]/15 text-[10px] font-bold tracking-widest uppercase text-[#C8A464] mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B] animate-pulse" />
              <span>Operational Audit • Step {step} of 2</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tighter mb-4 text-[#F7F5F0]">
              {step === 1 ? (
                <>
                  Book Your <span className="text-[#C2496B]">System Audit.</span>
                </>
              ) : (
                <>
                  Schedule <span className="text-[#C2496B]">Consultation.</span>
                </>
              )}
            </h1>
            <p className="text-base sm:text-lg text-[#F7F5F0]/65 font-light max-w-xl mx-auto">
              {step === 1
                ? 'Share your business details so we can prepare a tailored live demo for your call.'
                : 'Pick your preferred date and time—we will confirm your slot via WhatsApp.'}
            </p>

            {/* Step Progress Bar */}
            <div className="max-w-xs mx-auto mt-6 h-1.5 rounded-full bg-[#1A1A1B] overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r from-[#C2496B] to-[#C8A464] transition-all duration-500 ${
                  step === 1 ? 'w-1/2' : 'w-full'
                }`}
              />
            </div>
          </div>

          {/* 2-Column Executive Layout: Form (Left) + Post-Booking Process Roadmap (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: Interactive Booking Form */}
            <div className="lg:col-span-7">
              <div className="bg-gradient-to-br from-[#1A1A1B]/95 via-[#131315] to-[#0E0E0F] border border-[#F7F5F0]/12 backdrop-blur-xl rounded-3xl p-6 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
                {/* Live Session Summary Pill Bar */}
                {(formData.businessName || formData.meetingDate || formData.meetingTime) && (
                  <div className="flex flex-wrap items-center gap-2 pb-5 mb-6 border-b border-[#F7F5F0]/10">
                    {formData.businessName && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C2496B]/15 border border-[#C2496B]/35 text-xs text-[#F7F5F0]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#C2496B]" />
                        {formData.businessName}
                      </span>
                    )}
                    {formData.meetingDate && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0E0E0F]/80 border border-[#F7F5F0]/15 text-xs text-[#F7F5F0]/85">
                        <Calendar className="w-3.5 h-3.5 text-[#C8A464]" />
                        {formData.meetingDate}
                      </span>
                    )}
                    {formData.meetingTime && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-xs text-emerald-200 font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        {formData.meetingTime}
                      </span>
                    )}
                  </div>
                )}

                <form
                  onSubmit={
                    step === 2
                      ? handleSubmit
                      : (e) => {
                          e.preventDefault();
                          handleNext();
                        }
                  }
                  className="space-y-6"
                >
                  {step === 1 && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-[11px] uppercase tracking-widest font-bold text-[#F7F5F0]/60">
                            Full Name
                          </label>
                          <input
                            required
                            type="text"
                            value={formData.name}
                            onChange={(e) => updateForm('name', e.target.value)}
                            className="w-full bg-[#0E0E0F]/85 border border-[#F7F5F0]/12 rounded-2xl px-4 py-3.5 text-[#F7F5F0] focus:outline-none focus:border-[#C2496B] transition-all placeholder-[#F7F5F0]/25"
                            placeholder="John Doe"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] uppercase tracking-widest font-bold text-[#F7F5F0]/60">
                            Email Address
                          </label>
                          <input
                            required
                            type="email"
                            value={formData.email}
                            onChange={(e) => updateForm('email', e.target.value)}
                            className="w-full bg-[#0E0E0F]/85 border border-[#F7F5F0]/12 rounded-2xl px-4 py-3.5 text-[#F7F5F0] focus:outline-none focus:border-[#C2496B] transition-all placeholder-[#F7F5F0]/25"
                            placeholder="john@company.com"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-[11px] uppercase tracking-widest font-bold text-[#F7F5F0]/60">
                            WhatsApp / Phone
                          </label>
                          <input
                            required
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => updateForm('phone', e.target.value)}
                            className="w-full bg-[#0E0E0F]/85 border border-[#F7F5F0]/12 rounded-2xl px-4 py-3.5 text-[#F7F5F0] focus:outline-none focus:border-[#C2496B] transition-all placeholder-[#F7F5F0]/25"
                            placeholder="+212 600 000 000"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] uppercase tracking-widest font-bold text-[#F7F5F0]/60">
                            Business Name
                          </label>
                          <input
                            required
                            type="text"
                            value={formData.businessName}
                            onChange={(e) => updateForm('businessName', e.target.value)}
                            className="w-full bg-[#0E0E0F]/85 border border-[#F7F5F0]/12 rounded-2xl px-4 py-3.5 text-[#F7F5F0] focus:outline-none focus:border-[#C2496B] transition-all placeholder-[#F7F5F0]/25"
                            placeholder="Acme Clinic"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-[11px] uppercase tracking-widest font-bold text-[#F7F5F0]/60">
                            Industry
                          </label>
                          <input
                            required
                            type="text"
                            value={formData.businessType}
                            onChange={(e) => updateForm('businessType', e.target.value)}
                            className="w-full bg-[#0E0E0F]/85 border border-[#F7F5F0]/12 rounded-2xl px-4 py-3.5 text-[#F7F5F0] focus:outline-none focus:border-[#C2496B] transition-all placeholder-[#F7F5F0]/25"
                            placeholder="e.g. Dental Clinic, Travel Agency"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[11px] uppercase tracking-widest font-bold text-[#F7F5F0]/60">
                            Website (Optional)
                          </label>
                          <input
                            type="text"
                            value={formData.website}
                            onChange={(e) => updateForm('website', e.target.value)}
                            className="w-full bg-[#0E0E0F]/85 border border-[#F7F5F0]/12 rounded-2xl px-4 py-3.5 text-[#F7F5F0] focus:outline-none focus:border-[#C2496B] transition-all placeholder-[#F7F5F0]/25"
                            placeholder="https://"
                          />
                        </div>
                      </div>

                      {/* WhatsApp Confirmation Notice */}
                      <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/25">
                        <MessageCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-[#F7F5F0]/80 leading-relaxed">
                          Please enter your active <strong className="text-[#F7F5F0]">WhatsApp</strong>{' '}
                          number—we confirm every booked slot directly via WhatsApp before the call.
                        </p>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <label className="inline-flex items-center gap-2 text-[11px] uppercase tracking-widest font-bold text-[#F7F5F0]/60">
                            <Calendar className="w-3.5 h-3.5 text-[#C2496B]" />
                            <span>Choose a Day</span>
                          </label>
                          <span className="text-[11px] text-[#F7F5F0]/45">
                            Next 2 available days only
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-2.5">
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
                                  updateForm('meetingDate', day.ymd);
                                  updateForm('meetingTime', '');
                                }}
                                className={`flex flex-col items-center justify-center rounded-xl border px-2 py-3 text-center transition-all ${
                                  isSelected
                                    ? 'border-[#C2496B] bg-[#C2496B]/15 text-[#F7F5F0] shadow-[0_0_0_1px_rgba(194,73,107,0.45)] cursor-pointer'
                                    : isAllowed
                                    ? 'border-[#F7F5F0]/15 bg-[#0E0E0F]/85 text-[#F7F5F0] hover:border-[#C2496B]/60 cursor-pointer'
                                    : 'border-[#F7F5F0]/5 bg-[#0E0E0F]/40 text-[#F7F5F0]/25 opacity-45 cursor-not-allowed'
                                }`}
                              >
                                <span
                                  className={`text-[10px] font-semibold uppercase tracking-wider ${
                                    isSelected
                                      ? 'text-[#C2496B]'
                                      : isAllowed
                                      ? 'text-[#F7F5F0]/60'
                                      : 'text-[#F7F5F0]/30'
                                  }`}
                                >
                                  {day.weekday}
                                </span>
                                <span
                                  className={`mt-0.5 text-lg font-bold leading-tight ${
                                    isSelected
                                      ? 'text-[#C2496B]'
                                      : isAllowed
                                      ? 'text-[#F7F5F0]'
                                      : 'text-[#F7F5F0]/35'
                                  }`}
                                >
                                  {day.dayNum}
                                </span>
                                <span
                                  className={`text-[11px] ${
                                    isSelected
                                      ? 'text-[#C2496B]/90'
                                      : isAllowed
                                      ? 'text-[#F7F5F0]/55'
                                      : 'text-[#F7F5F0]/25'
                                  }`}
                                >
                                  {day.month}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {formData.meetingDate && (
                        <div className="space-y-3">
                          <label className="inline-flex items-center gap-2 text-[11px] uppercase tracking-widest font-bold text-[#F7F5F0]/60">
                            <Clock className="w-3.5 h-3.5 text-[#C8A464]" />
                            <span>Available Times</span>
                          </label>
                          {loadingSlots ? (
                            <div className="text-sm text-[#F7F5F0]/55 py-4 animate-pulse">
                              Checking system availability...
                            </div>
                          ) : availableSlots.length === 0 ? (
                            <div className="text-sm text-red-400 py-4">
                              No available slots on this date. Please choose another.
                              {debugErrors.length > 0 && (
                                <span className="sr-only">{debugErrors.join(', ')}</span>
                              )}
                            </div>
                          ) : (
                            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3 mt-2">
                              {availableSlots.map((slot) => (
                                <button
                                  key={slot}
                                  type="button"
                                  onClick={() => updateForm('meetingTime', slot)}
                                  className={`py-3 px-3 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                                    formData.meetingTime === slot
                                      ? 'bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] text-[#F7F5F0] border border-[#F7F5F0]/20 shadow-[0_0_20px_rgba(194,73,107,0.45)]'
                                      : 'bg-[#0E0E0F]/85 text-[#F7F5F0]/75 hover:border-[#C2496B] hover:text-[#F7F5F0] border border-[#F7F5F0]/12'
                                  }`}
                                >
                                  {slot}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="space-y-3">
                        <label className="text-[11px] uppercase tracking-widest font-bold text-[#F7F5F0]/60">
                          Main Bottleneck or Notes <span className="font-normal">(Optional)</span>
                        </label>
                        <textarea
                          rows={3}
                          value={formData.notes}
                          onChange={(e) => updateForm('notes', e.target.value)}
                          placeholder="Tell us what you want to automate or fix..."
                          className="w-full bg-[#0E0E0F]/85 border border-[#F7F5F0]/12 rounded-2xl px-4 py-3.5 text-[#F7F5F0] focus:outline-none focus:border-[#C2496B] transition-all resize-none placeholder-[#F7F5F0]/25"
                        />
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-6 mt-6 border-t border-[#F7F5F0]/10">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={handleBack}
                        disabled={status === 'submitting'}
                        className="inline-flex items-center gap-2 text-[#F7F5F0]/60 text-xs tracking-widest uppercase font-bold hover:text-[#F7F5F0] transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-[#F7F5F0]/55">
                        <ShieldCheck className="w-4 h-4 text-[#C8A464]" />
                        <span>100% Free Operational Audit</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/15 hover:from-[#d15275] hover:to-[#C8A464] text-[#F7F5F0] text-xs tracking-widest uppercase font-bold px-8 py-4 rounded-full transition-all disabled:opacity-50 shadow-[0_0_24px_rgba(194,73,107,0.35)] cursor-pointer"
                    >
                      <span>
                        {status === 'submitting'
                          ? 'Processing...'
                          : step === 2
                            ? 'Complete Booking'
                            : 'Continue to Schedule'}
                      </span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>

              {/* Trust & Direct Email Strip */}
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F7F5F0]/55 px-2">
                <div className="inline-flex items-center gap-2">
                  <Star className="w-3.5 h-3.5 text-[#C8A464] fill-[#C8A464]" />
                  <span>4.9/5 Client Rating • 140+ Systems Deployed</span>
                </div>
                <a
                  href="mailto:wellmadedigital.ma@gmail.com"
                  className="hover:text-[#F7F5F0] transition-colors underline underline-offset-4"
                >
                  wellmadedigital.ma@gmail.com
                </a>
              </div>
            </div>

            {/* Right: Advanced 5-Step Post-Booking Process Roadmap */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-gradient-to-br from-[#1A1A1B]/85 via-[#131315] to-[#0E0E0F] border border-[#F7F5F0]/12 p-6 sm:p-8">
                <div className="flex items-center justify-between pb-5 mb-6 border-b border-[#F7F5F0]/10">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest font-bold text-[#C8A464] block mb-1">
                      THE ROADMAP
                    </span>
                    <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-[#F7F5F0]">
                      What happens after you book?
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#C2496B]/15 border border-[#C2496B]/30 text-[10px] font-bold uppercase tracking-widest text-[#C2496B] shrink-0">
                    5 Steps
                  </span>
                </div>

                <div className="relative space-y-5">
                  {/* Vertical Connector Line */}
                  <div className="absolute left-[19px] top-4 bottom-4 w-[1px] bg-gradient-to-b from-[#C2496B]/60 via-[#C8A464]/40 to-emerald-400/50 pointer-events-none" />

                  {postBookingSteps.map((item) => {
                    const StepIcon = item.icon;
                    return (
                      <div key={item.num} className="relative flex items-start gap-4 group">
                        <div className="w-10 h-10 rounded-2xl bg-[#0E0E0F] border border-[#F7F5F0]/15 group-hover:border-[#C2496B]/60 flex items-center justify-center text-[#C2496B] shrink-0 relative z-10 transition-colors">
                          <StepIcon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 pb-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-[#F7F5F0]/40">{item.num}</span>
                            <h3 className="text-sm sm:text-base font-medium text-[#F7F5F0]">
                              {item.title}
                            </h3>
                            <span className="px-2 py-0.5 rounded-full bg-[#F7F5F0]/5 border border-[#F7F5F0]/10 text-[9px] uppercase tracking-wider font-bold text-[#C8A464]">
                              {item.badge}
                            </span>
                          </div>
                          <p className="text-xs text-[#F7F5F0]/60 font-light leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
