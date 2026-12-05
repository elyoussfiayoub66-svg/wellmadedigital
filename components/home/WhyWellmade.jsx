'use client';
import { motion } from 'framer-motion';
import { Cpu, KeyRound, Sparkles, LineChart } from 'lucide-react';

const reasons = [
  {
    num: '01',
    icon: Cpu,
    pill: 'Architecture',
    title: 'Engineering First',
    description:
      'We are not marketers building websites. We are engineers building systems. Performance, security, and scalability are baked into everything.',
  },
  {
    num: '02',
    icon: KeyRound,
    pill: 'Ownership',
    title: 'Zero Retainer Bloat',
    description:
      "We build assets that you own. We don't charge endless monthly retainers for simple maintenance. We empower you to run your own tech.",
  },
  {
    num: '03',
    icon: Sparkles,
    pill: 'Adoption',
    title: 'Obsessive UX',
    description:
      'A system is only as good as its adoption rate. We design interfaces that are so intuitive, your team will actually want to use them.',
  },
  {
    num: '04',
    icon: LineChart,
    pill: 'Impact',
    title: 'Measurable ROI',
    description:
      "Before writing a single line of code, we calculate exactly how much time or money the system will save you. If it doesn't make sense, we don't build it.",
  },
];

export default function WhyWellmade() {
  return (
    <section className="relative bg-[#0E0E0F] text-[#F7F5F0] py-20 sm:py-28 md:py-32 px-5 sm:px-8 md:px-12 border-b border-[#F7F5F0]/10 overflow-hidden">
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-12 sm:mb-16 md:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B]/85 border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B]" />
            <span>WHY CHOOSE US</span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tighter leading-[1.08] max-w-3xl mx-auto"
          >
            We operate differently than{' '}
            <span className="text-[#C2496B]">traditional agencies.</span>
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {reasons.map((reason, i) => {
            const Icon = reason.icon;
            return (
              <motion.div
                key={reason.num}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group bg-gradient-to-br from-[#1A1A1B]/90 via-[#131315] to-[#0E0E0F] border border-[#F7F5F0]/12 p-6 sm:p-7 rounded-3xl hover:border-[#C2496B]/55 hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-[#C2496B]/15 border border-[#C2496B]/30 flex items-center justify-center text-[#C2496B] group-hover:bg-[#C2496B] group-hover:text-[#F7F5F0] transition-colors">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#0E0E0F]/70 border border-[#F7F5F0]/12 text-[10px] font-bold uppercase tracking-widest text-[#F7F5F0]/60">
                    {reason.num} • {reason.pill}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-medium text-[#F7F5F0] mb-3">
                  {reason.title}
                </h3>
                <p className="text-[#F7F5F0]/60 font-light text-sm leading-relaxed">
                  {reason.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
