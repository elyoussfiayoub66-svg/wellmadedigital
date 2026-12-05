'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Navbar from '@/components/home/Navbar';
import Footer from '@/components/home/Footer';
import FinalCTA from '@/components/home/FinalCTA';
import { ArrowUpRight, CheckCircle2, ChevronDown, Sparkles } from 'lucide-react';

export default function CommercialPage({ content }) {
  const {
    title,
    subtitle,
    definition,
    problem,
    mechanism,
    deliverables,
    outcomes,
    process,
    faqs,
  } = content;

  const [openFaq, setOpenFaq] = useState(0);

  return (
    <main className="relative w-full bg-[#0E0E0F] antialiased font-sans selection:bg-[#C2496B] selection:text-[#F7F5F0] overflow-x-hidden text-[#F7F5F0]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 sm:pt-40 pb-16 sm:pb-24 px-5 sm:px-8 md:px-12 border-b border-[#F7F5F0]/10 overflow-hidden">
        {/* Topographic Contour Wave Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <svg
            className="w-full h-full opacity-[0.12]"
            viewBox="0 0 1440 600"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <path
              d="M-100 140C220 40 520 260 840 150C1160 40 1320 200 1540 120"
              stroke="#F7F5F0"
              strokeWidth="1"
            />
            <path
              d="M-100 220C240 120 540 340 860 230C1180 120 1340 280 1540 200"
              stroke="#C2496B"
              strokeWidth="1.2"
            />
            <path
              d="M-100 300C260 200 560 420 880 310C1200 200 1360 360 1540 280"
              stroke="#C8A464"
              strokeWidth="0.8"
            />
          </svg>
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[480px] sm:w-[700px] h-[280px] bg-[#C2496B]/18 blur-[130px] rounded-full" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B]/85 border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B] animate-pulse" />
            <span>ENGINEERED SOLUTION</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.25rem] font-medium tracking-tighter leading-[1.03] mb-6 max-w-5xl"
          >
            {title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-xl md:text-2xl text-[#F7F5F0]/65 max-w-3xl font-light leading-relaxed mb-8"
          >
            {subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap items-center gap-3.5"
          >
            <Link
              href="/book"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-xs uppercase tracking-widest font-bold text-[#F7F5F0] bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/15 hover:from-[#d15275] hover:to-[#C8A464] transition-all shadow-[0_0_28px_rgba(194,73,107,0.35)]"
            >
              <span>Book Operational Audit</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              href="/work"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs uppercase tracking-widest font-semibold text-[#F7F5F0] bg-[#1A1A1B]/80 border border-[#F7F5F0]/15 hover:border-[#C2496B]/50 transition-all"
            >
              <span>View Case Studies</span>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 1. Definition & 2. Problem */}
      <section className="py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 border-b border-[#F7F5F0]/10">
        <div className="rounded-3xl bg-gradient-to-br from-[#1A1A1B]/80 via-[#131315] to-[#0E0E0F] border border-[#F7F5F0]/12 p-7 sm:p-9">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C2496B]/15 border border-[#C2496B]/30 text-[10px] font-bold text-[#C2496B] uppercase tracking-widest mb-5">
            The Definition
          </span>
          <p className="text-base sm:text-lg md:text-xl font-light leading-relaxed text-[#F7F5F0]/85">
            {definition}
          </p>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-[#282016]/65 via-[#161412] to-[#0E0E0F] border border-[#C8A464]/30 p-7 sm:p-9">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8A464]/15 border border-[#C8A464]/30 text-[10px] font-bold text-[#C8A464] uppercase tracking-widest mb-5">
            The Problem
          </span>
          <p className="text-base sm:text-lg font-medium leading-relaxed text-[#F7F5F0]">
            {problem}
          </p>
        </div>
      </section>

      {/* 3. Mechanism & 4. Deliverables */}
      <section className="py-16 sm:py-24 px-5 sm:px-8 md:px-12 bg-[#121214]/70 border-b border-[#F7F5F0]/10">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B] border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-5">
              <Sparkles className="w-3 h-3 text-[#C2496B]" />
              <span>ARCHITECTURE</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tighter mb-4">
              How it <span className="text-[#C2496B]">works.</span>
            </h2>
            <p className="text-[#F7F5F0]/65 max-w-2xl text-base sm:text-lg font-light leading-relaxed">
              {mechanism}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
            {deliverables.map((item, i) => (
              <div
                key={i}
                className="group p-6 sm:p-8 bg-gradient-to-br from-[#1A1A1B]/90 via-[#131315] to-[#0E0E0F] border border-[#F7F5F0]/12 hover:border-[#C2496B]/50 rounded-3xl transition-all"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="px-3 py-1 rounded-full bg-[#C2496B]/15 border border-[#C2496B]/30 text-[10px] font-bold uppercase tracking-widest text-[#C2496B]">
                    Module 0{i + 1}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#C8A464]" />
                </div>
                <h3 className="text-lg sm:text-xl font-medium mb-3 text-[#F7F5F0]">
                  {item.title}
                </h3>
                <p className="text-[#F7F5F0]/60 text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Outcomes */}
      <section className="py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto border-b border-[#F7F5F0]/10">
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B] border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-5">
            MEASURABLE IMPACT
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tighter">
            Business <span className="text-[#C2496B]">Outcomes.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {outcomes.map((outcome, i) => (
            <div
              key={i}
              className="flex gap-5 items-start p-6 sm:p-7 rounded-3xl bg-[#1A1A1B]/45 border border-[#F7F5F0]/10 hover:border-[#C2496B]/40 transition-colors"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#C2496B]/15 border border-[#C2496B]/30 flex items-center justify-center shrink-0 text-[#C2496B]">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-medium mb-2 text-[#F7F5F0]">
                  {outcome.title}
                </h3>
                <p className="text-sm sm:text-base text-[#F7F5F0]/60 font-light leading-relaxed">
                  {outcome.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Process */}
      <section className="py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto border-b border-[#F7F5F0]/10">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tighter mb-10 sm:mb-12">
          Our <span className="text-[#C2496B]">Methodology.</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {process.map((step, i) => (
            <div
              key={i}
              className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#1A1A1B]/80 to-[#0E0E0F] border border-[#F7F5F0]/12"
            >
              <span className="inline-block px-3 py-1 rounded-full bg-[#C8A464]/15 border border-[#C8A464]/30 text-[10px] font-bold text-[#C8A464] tracking-widest uppercase mb-4">
                Phase {i + 1}
              </span>
              <h3 className="text-xl sm:text-2xl font-medium mb-2.5 text-[#F7F5F0]">
                {step.title}
              </h3>
              <p className="text-sm sm:text-base text-[#F7F5F0]/60 font-light leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. FAQs */}
      <section className="py-16 sm:py-24 px-5 sm:px-8 max-w-3xl mx-auto">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tighter mb-10 sm:mb-12 text-center">
          Frequently <span className="text-[#C2496B]">Asked.</span>
        </h2>
        <div className="space-y-3 sm:space-y-4">
          {faqs.map((faq, i) => {
            const isOpen = openFaq === i;
            return (
              <div
                key={i}
                className={`border rounded-2xl transition-all duration-200 overflow-hidden ${
                  isOpen
                    ? 'bg-[#1A1A1B]/80 border-[#C2496B]/40'
                    : 'bg-[#1A1A1B]/30 border-[#F7F5F0]/10 hover:border-[#F7F5F0]/20'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : i)}
                  className="w-full px-5 sm:px-6 py-4 sm:py-5 flex items-center justify-between text-left gap-4"
                >
                  <span className="text-base sm:text-lg font-medium text-[#F7F5F0]">
                    {faq.question}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isOpen ? 'bg-[#C2496B]/20 text-[#C2496B]' : 'bg-[#F7F5F0]/5 text-[#F7F5F0]/50'
                    }`}
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>
                <div
                  className={`px-5 sm:px-6 overflow-hidden transition-all duration-300 ${
                    isOpen ? 'max-h-60 pb-5 sm:pb-6 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <p className="text-sm sm:text-base text-[#F7F5F0]/65 font-light leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <FinalCTA />
      <Footer />
    </main>
  );
}
