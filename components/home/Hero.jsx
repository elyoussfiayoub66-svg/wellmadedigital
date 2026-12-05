'use client';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import {
  ArrowUpRight,
  ArrowRight,
  Play,
  Database,
  Workflow,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Activity,
  Star,
  Sparkles,
} from 'lucide-react';

const showcaseCards = [
  {
    id: 'crm',
    tag: 'Custom CRM',
    subtitle: 'Pipeline Architecture',
    metricLabel: 'License Cost',
    metricValue: '$0 / mo',
    image: '/assets/patient.png',
    tilt: 'md:-rotate-6 md:translate-y-7',
    gradient:
      'from-[#18262E] via-[#13171B] to-[#0E0E0F] border-[#38BDF8]/25 hover:border-[#38BDF8]/60',
    accentBg: 'bg-sky-500/15 text-sky-300 border-sky-400/30',
    barColor: 'bg-gradient-to-r from-sky-400 to-[#C2496B]',
    barWidth: 'w-[86%]',
    icon: Database,
    pills: ['Lead Capture', 'Client Portals'],
    stat: '+42% Retention',
    href: '/solutions/crm-automation',
  },
  {
    id: 'workflow',
    tag: 'Workflow Engine',
    subtitle: 'WhatsApp & API Sync',
    metricLabel: 'Deployed',
    metricValue: '140+ Systems',
    image: '/assets/calendar_ui.png',
    tilt: 'md:z-20 md:-translate-y-3',
    gradient:
      'from-[#C2496B]/90 via-[#6E2238] to-[#141214] border-[#C2496B]/60 hover:border-[#C8A464]/70',
    accentBg: 'bg-[#0E0E0F]/55 text-[#F7F5F0] border-[#F7F5F0]/20',
    barColor: 'bg-gradient-to-r from-[#C8A464] to-[#C2496B]',
    barWidth: 'w-[96%]',
    icon: Workflow,
    pills: ['Auto-Booking', 'Instant SMS'],
    stat: 'LIVE SYNC',
    featured: true,
    href: '/solutions/workflows',
  },
  {
    id: 'portals',
    tag: 'Client Portals',
    subtitle: 'Full Asset Ownership',
    metricLabel: 'Uptime SLA',
    metricValue: '99.9% Fast',
    image: '/assets/booking.png',
    tilt: 'md:rotate-6 md:translate-y-7',
    gradient:
      'from-[#282016] via-[#171513] to-[#0E0E0F] border-[#C8A464]/30 hover:border-[#C8A464]/65',
    accentBg: 'bg-[#C8A464]/15 text-[#C8A464] border-[#C8A464]/30',
    barColor: 'bg-gradient-to-r from-[#C8A464] to-[#9B2F4E]',
    barWidth: 'w-[92%]',
    icon: ShieldCheck,
    pills: ['Next.js 16', 'Own Your Code'],
    stat: '100% Yours',
    href: '/work',
  },
];

const capabilityCluster = [
  { label: 'Custom CRM', style: 'bg-[#C2496B]/25 border-[#C2496B]/50 text-[#F7F5F0] -rotate-3' },
  { label: 'WhatsApp Sync', style: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200 rotate-2' },
  { label: 'Booking Engine', style: 'bg-[#C8A464]/20 border-[#C8A464]/45 text-[#F7F5F0] -rotate-2' },
  { label: 'Client Portals', style: 'bg-sky-500/15 border-sky-400/35 text-sky-200 rotate-1' },
  { label: 'API Bridges', style: 'bg-[#1A1A1B] border-[#F7F5F0]/20 text-[#F7F5F0]/85 -rotate-1' },
  { label: 'Next.js 16', style: 'bg-violet-500/15 border-violet-400/35 text-violet-200 rotate-2' },
];

const valueSteps = [
  {
    icon: Activity,
    title: '01. Deep Operational Audit',
    desc: 'We pinpoint every bottleneck leaking time and revenue.',
  },
  {
    icon: Zap,
    title: '02. Custom Engineering',
    desc: 'Bespoke CRM, booking flows & automated integrations.',
  },
  {
    icon: CheckCircle2,
    title: '03. Own Your Infrastructure',
    desc: 'Zero monthly SaaS bloat. Built once, owned forever.',
  },
];

export default function Hero() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const yParallax = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const opacityHero = useTransform(scrollYProgress, [0, 0.85], [1, 0.2]);

  return (
    <section
      ref={containerRef}
      className="relative min-h-screen bg-[#0E0E0F] overflow-hidden flex flex-col justify-between pt-28 sm:pt-32 md:pt-36 pb-10 sm:pb-14 border-b border-[#F7F5F0]/10"
    >
      {/* Topographic Contour Wave SVG Background + Subtle CRM Backdrop */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <img
          src="/assets/hero-crm.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover opacity-[0.06] mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E0E0F] via-[#0E0E0F]/60 to-[#0E0E0F]" />
        <svg
          className="w-full h-full opacity-[0.14]"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M-100 180C220 60 520 340 840 200C1160 60 1320 260 1540 160"
            stroke="#F7F5F0"
            strokeWidth="1"
          />
          <path
            d="M-100 240C240 120 540 390 860 250C1180 110 1340 310 1540 210"
            stroke="#F7F5F0"
            strokeWidth="1"
          />
          <path
            d="M-100 300C260 180 560 440 880 300C1200 160 1360 360 1540 260"
            stroke="#C2496B"
            strokeWidth="1.2"
          />
          <path
            d="M-100 360C280 240 580 490 900 350C1220 210 1380 410 1540 310"
            stroke="#C8A464"
            strokeWidth="0.8"
          />
          <path
            d="M-100 420C300 300 600 540 920 400C1240 260 1400 460 1540 360"
            stroke="#F7F5F0"
            strokeWidth="0.6"
          />
        </svg>

        {/* Ambient Radial Glows (Dark-Native Only) */}
        <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[520px] sm:w-[780px] h-[360px] bg-[#C2496B]/20 blur-[135px] rounded-full" />
        <div className="absolute bottom-20 right-0 w-[360px] h-[360px] bg-[#C8A464]/12 blur-[125px] rounded-full" />
      </div>

      {/* Main Content */}
      <motion.div
        style={{ y: yParallax, opacity: opacityHero }}
        className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12 flex-1 flex flex-col justify-center"
      >
        <div className="flex flex-col items-center text-center relative">
          {/* Rotating Circular Stamp on Desktop/Tablet (Ref 3) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="hidden lg:flex absolute left-4 xl:left-10 top-4 w-24 h-24 items-center justify-center pointer-events-none"
          >
            <svg
              viewBox="0 0 120 120"
              className="w-full h-full animate-[spin_18s_linear_infinite]"
            >
              <defs>
                <path
                  id="circleStampPath"
                  d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                />
              </defs>
              <text
                fill="#F7F5F0"
                fillOpacity="0.55"
                fontSize="9.5"
                fontWeight="600"
                letterSpacing="2.4"
              >
                <textPath href="#circleStampPath">
                  CUSTOM CRM • WORKFLOWS • ZERO CHAOS •
                </textPath>
              </text>
            </svg>
            <div className="absolute w-2.5 h-2.5 rounded-full bg-[#C2496B] shadow-[0_0_12px_#C2496B]" />
          </motion.div>

          {/* Status Pill */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-[#F7F5F0]/15 bg-[#1A1A1B]/85 backdrop-blur-md text-[11px] font-bold uppercase tracking-widest text-[#F7F5F0]/85 mb-6 sm:mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-[#C2496B] animate-pulse" />
            <span>Systems Engineering Agency</span>
          </motion.div>

          {/* Headline with Inline Pill Graphics (Ref 2) + Squiggle Underline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.25rem] font-medium tracking-tighter text-[#F7F5F0] leading-[1.06] max-w-5xl mb-6"
          >
            <span className="inline-flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-4 gap-y-2">
              <span>Eliminate</span>
              {/* Inline Arrow Pill Graphic (Inspired by Ref 2) */}
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/20 align-middle shadow-[0_0_20px_rgba(194,73,107,0.35)]">
                <span className="w-3.5 h-3.5 rounded-full bg-emerald-400" />
                <ArrowRight className="w-5 h-5 text-[#F7F5F0]" />
              </span>
              <span>Operational</span>
            </span>
            <br />
            <span className="inline-flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-4 gap-y-2 mt-1">
              {/* Inline Node Capsule Graphic (Inspired by Ref 2) */}
              <span className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A1A1B] border border-[#C8A464]/50 align-middle">
                <span className="w-3 h-3 rounded-full border-2 border-[#C8A464]" />
                <span className="w-7 h-0.5 rounded-full bg-[#C2496B]" />
              </span>
              <span className="relative inline-block text-[#C2496B]">
                Chaos
                <svg
                  viewBox="0 0 220 22"
                  fill="none"
                  className="absolute -bottom-2 left-0 w-full h-3 sm:h-4 text-[#C8A464]"
                  preserveAspectRatio="none"
                >
                  <motion.path
                    d="M4 14C55 4 125 20 216 7"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, delay: 0.5, ease: 'easeOut' }}
                  />
                </svg>
              </span>
              <span className="text-[#F7F5F0]">.</span>
            </span>
          </motion.h1>

          {/* Concise Subtitle */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="text-base sm:text-lg md:text-xl text-[#F7F5F0]/65 max-w-2xl font-light leading-relaxed mb-8 sm:mb-10 px-2"
          >
            We engineer custom CRM systems, high-performance websites, and automated workflows that
            save time, cut SaaS costs, and organize your entire business.
          </motion.p>

          {/* Dual Pill CTAs (Dark-Native Rose/Gold Gradient, No White) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-5 w-full sm:w-auto mb-12 sm:mb-16"
          >
            <Link
              href="/book"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full font-bold text-xs uppercase tracking-widest text-[#F7F5F0] bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/15 hover:from-[#d15275] hover:to-[#C8A464] transition-all shadow-[0_0_32px_rgba(194,73,107,0.42)] group"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>

            <Link
              href="/work"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full font-semibold text-xs uppercase tracking-widest text-[#F7F5F0] bg-[#1A1A1B]/80 border border-[#F7F5F0]/20 hover:border-[#C2496B]/60 hover:bg-[#1A1A1B] transition-all"
            >
              <Play className="w-3.5 h-3.5 text-[#C2496B] fill-[#C2496B]" />
              <span>Explore Our Work</span>
            </Link>
          </motion.div>
        </div>

        {/* Fanned 3D System Cards (Ref 1 + Ref 3) */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.45 }}
          className="relative w-full max-w-5xl mx-auto"
        >
          <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-5 md:gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-6 md:pb-10 -mx-5 px-5 md:mx-0 md:px-0 custom-scrollbar">
            {showcaseCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className={`snap-center shrink-0 w-[84vw] sm:w-[62vw] md:w-auto relative rounded-3xl bg-gradient-to-br ${card.gradient} border p-6 sm:p-7 backdrop-blur-xl transition-all duration-500 hover:z-30 hover:rotate-0 hover:-translate-y-3 shadow-[0_24px_60px_rgba(0,0,0,0.7)] ${card.tilt}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div>
                      <span className="text-lg sm:text-xl font-semibold tracking-tight text-[#F7F5F0] block">
                        {card.tag}
                      </span>
                      <span className="text-xs text-[#F7F5F0]/60">{card.subtitle}</span>
                    </div>
                    <div
                      className={`px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 shrink-0 ${card.accentBg}`}
                    >
                      {card.featured && (
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      )}
                      <span>{card.stat}</span>
                    </div>
                  </div>

                  <div className="pb-5 mb-5 border-b border-[#F7F5F0]/10">
                    <div className="flex items-baseline justify-between mb-2.5">
                      <span className="text-[11px] uppercase tracking-widest text-[#F7F5F0]/55 font-semibold">
                        {card.metricLabel}
                      </span>
                      <span className="text-xl sm:text-2xl font-bold tracking-tight text-[#F7F5F0]">
                        {card.metricValue}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#0E0E0F]/70 overflow-hidden">
                      <div className={`h-full rounded-full ${card.barColor} ${card.barWidth}`} />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    {card.pills.map((pill, pIdx) => (
                      <span
                        key={pill}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border ${
                          pIdx === 0
                            ? 'bg-[#C2496B]/25 text-[#F7F5F0] border-[#C2496B]/50 font-semibold'
                            : 'bg-[#0E0E0F]/60 text-[#F7F5F0]/80 border-[#F7F5F0]/15'
                        }`}
                      >
                        {pIdx === 0 && <span className="w-1.5 h-1.5 rounded-full bg-[#C8A464]" />}
                        {pill}
                      </span>
                    ))}
                  </div>

                  {/* Integrated Edge-to-Edge Product Mockup (Inspired by Ref 1 Cards) */}
                  <div className="relative -mx-6 sm:-mx-7 -mb-6 sm:-mb-7 mt-4 pt-3 px-4 pb-4 bg-gradient-to-t from-[#0A0A0B] via-[#0E0E0F]/80 to-transparent">
                    <div className="relative rounded-2xl overflow-hidden border border-[#F7F5F0]/15 bg-[#0E0E0F] shadow-2xl">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-[#141416] border-b border-[#F7F5F0]/10">
                        <div className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B]/70" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C8A464]/70" />
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/70" />
                        </div>
                        <Link
                          href={card.href}
                          className="inline-flex items-center gap-1 text-[9px] uppercase tracking-widest font-bold text-[#F7F5F0]/75 hover:text-[#C2496B] transition-colors"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="w-3 h-3 text-[#C2496B]" />
                        </Link>
                      </div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden">
                        <img
                          src={card.image}
                          alt={card.tag}
                          className="w-full h-full object-cover object-top opacity-95 group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E0F]/70 via-transparent to-transparent pointer-events-none" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex md:hidden items-center justify-center gap-1.5 mt-1 mb-4">
            <span className="text-[10px] uppercase tracking-widest text-[#F7F5F0]/40 font-semibold">
              Swipe to explore systems →
            </span>
          </div>
        </motion.div>

        {/* Ref 2 Inspired: Tilted Pill-Tag Cluster + Looping Arrow + Trust Rating Pill */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55 }}
          className="mt-6 sm:mt-8 pt-6 border-t border-[#F7F5F0]/10 flex flex-col lg:flex-row items-center justify-between gap-8"
        >
          {/* Tilted Capability Pill Cluster */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 max-w-lg">
            <Sparkles className="w-4 h-4 text-[#C8A464] shrink-0 hidden sm:block" />
            {capabilityCluster.map((item) => (
              <span
                key={item.label}
                className={`px-3.5 py-1.5 rounded-full border text-xs font-medium transition-transform hover:rotate-0 hover:scale-105 ${item.style}`}
              >
                {item.label}
              </span>
            ))}
          </div>

          {/* Looping Hand-Drawn Arrow + Rating Pill (Ref 2) */}
          <div className="flex items-center gap-4">
            <svg
              viewBox="0 0 80 38"
              fill="none"
              className="hidden sm:block w-16 h-8 text-[#C8A464]/75 shrink-0"
            >
              <path
                d="M4 12C24 2 44 30 34 32C24 34 24 14 48 16C62 17 70 22 75 26M75 26L68 20M75 26L67 29"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <div className="inline-flex items-center gap-4 px-5 py-3 rounded-full bg-[#1A1A1B]/90 border border-[#F7F5F0]/15 shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
              <div className="flex items-center gap-1.5">
                <span className="text-lg sm:text-xl font-bold text-[#F7F5F0]">4.9/5</span>
                <Star className="w-4 h-4 text-[#C8A464] fill-[#C8A464]" />
              </div>
              <div className="h-5 w-[1px] bg-[#F7F5F0]/15" />
              <div className="text-left">
                <div className="text-[10px] uppercase tracking-widest font-bold text-[#C8A464]">
                  Client Rating
                </div>
                <div className="text-xs text-[#F7F5F0]/70">140+ Systems Deployed</div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Bottom 3-Step Value Bar */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 md:px-12 mt-6 sm:mt-8 pt-6 border-t border-[#F7F5F0]/10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-8">
          {valueSteps.map((step) => {
            const StepIcon = step.icon;
            return (
              <div key={step.title} className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#1A1A1B] border border-[#F7F5F0]/10 flex items-center justify-center text-[#C2496B] shrink-0">
                  <StepIcon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-[#F7F5F0]">
                    {step.title}
                  </div>
                  <p className="text-xs text-[#F7F5F0]/55 mt-0.5 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
