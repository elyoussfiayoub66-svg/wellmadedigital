'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const steps = [
  {
    number: '01',
    badge: 'Phase 1',
    title: 'Deep Operational Audit',
    description:
      "We don't guess. We analyze your entire business flow—from lead capture to client retention—to find exactly where time and money are leaking.",
    pills: ['Flow Mapping', 'Leak Detection', 'ROI Forecast'],
  },
  {
    number: '02',
    badge: 'Phase 2',
    title: 'Custom Engineering',
    description:
      'We build and deploy bespoke CRM systems, automations, and digital architecture specifically designed to solve the bottlenecks found in Step 1.',
    pills: ['Bespoke CRM', 'API & WhatsApp Sync', 'Team Onboarding'],
  },
];

export default function Process() {
  return (
    <section className="relative bg-[#0E0E0F] text-[#F7F5F0] py-20 sm:py-28 md:py-32 px-5 sm:px-8 md:px-12 border-b border-[#F7F5F0]/10 overflow-hidden">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-16 relative z-10">
        <div className="lg:w-1/3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B]/85 border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B]" />
            <span>OUR PROCESS</span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tighter leading-[1.08] mb-5 sm:mb-6"
          >
            How we <span className="text-[#C2496B]">execute.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg text-[#F7F5F0]/60 font-light leading-relaxed mb-8 sm:mb-10"
          >
            We follow a rigorous, two-phase approach to guarantee every line of code we write
            actually impacts your bottom line.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <Link
              href="/process"
              className="inline-flex items-center gap-3 bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/15 hover:from-[#d15275] hover:to-[#C8A464] px-7 py-3.5 rounded-full text-xs uppercase tracking-widest font-bold text-[#F7F5F0] transition-all shadow-[0_0_24px_rgba(194,73,107,0.3)]"
            >
              <span>See Full Methodology</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>

        <div className="lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {steps.map((step, i) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 + 0.15 }}
              className="bg-gradient-to-br from-[#1A1A1B]/90 via-[#131315] to-[#0E0E0F] border border-[#F7F5F0]/12 p-7 sm:p-10 rounded-3xl relative overflow-hidden group hover:border-[#C2496B]/55 transition-all flex flex-col"
            >
              <div className="text-[96px] sm:text-[120px] font-bold text-[#F7F5F0]/[0.04] absolute -top-6 sm:-top-8 -right-2 pointer-events-none group-hover:text-[#C2496B]/10 transition-colors">
                {step.number}
              </div>
              <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-[#C2496B]/15 border border-[#C2496B]/30 text-[10px] font-bold uppercase tracking-widest text-[#C2496B] mb-5 relative z-10">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C8A464]" />
                {step.badge}
              </span>
              <h3 className="text-xl sm:text-2xl font-medium text-[#F7F5F0] mb-3.5 relative z-10">
                {step.title}
              </h3>
              <p className="text-[#F7F5F0]/65 font-light text-sm sm:text-base leading-relaxed relative z-10 mb-6 flex-1">
                {step.description}
              </p>
              <div className="flex flex-wrap gap-2 relative z-10 pt-4 border-t border-[#F7F5F0]/10">
                {step.pills.map((pill) => (
                  <span
                    key={pill}
                    className="px-3 py-1 rounded-full bg-[#0E0E0F]/70 border border-[#F7F5F0]/12 text-[11px] text-[#F7F5F0]/75"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
