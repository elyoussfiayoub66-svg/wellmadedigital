'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowUpRight, Database, Globe, Workflow } from 'lucide-react';

const services = [
  {
    id: 0,
    num: '01',
    icon: Database,
    tag: 'Core System',
    title: 'Custom CRM Development',
    description:
      'Stop wrestling with messy spreadsheets and generic software. We build bespoke client management systems tailored to your exact operations, saving you countless hours of administrative chaos.',
    features: [
      'Custom Sales Pipelines',
      'Client Portals & Dashboards',
      'Secure Data Architecture',
      'Zero Monthly License Fees',
    ],
    barColor: 'from-sky-400 to-[#C2496B]',
    barWidth: 'w-[92%]',
    metric: '100% Owned',
    image: '/assets/patient.png',
    link: '/solutions/crm-automation',
  },
  {
    id: 1,
    num: '02',
    icon: Globe,
    tag: 'Web Architecture',
    title: 'High-Performance Websites',
    description:
      "We don't just build websites. We engineer high-performance digital environments that position your brand at the absolute top of your market. Every pixel is designed to convert.",
    features: [
      'Conversion Rate Optimization',
      'Next.js Architecture',
      'Bespoke UI/UX',
      'SEO & Answer Engine Optimized',
    ],
    barColor: 'from-[#C2496B] to-[#C8A464]',
    barWidth: 'w-[96%]',
    metric: '99+ Speed',
    image: '/assets/pic1.PNG',
    link: '/work',
  },
  {
    id: 2,
    num: '03',
    icon: Workflow,
    tag: 'Automation',
    title: 'Workflow Automation',
    description:
      'Manual data entry burns money. We implement intelligent, automated workflows that connect your disparate tools, process data instantly, and eliminate human error.',
    features: [
      'Automated Data Entry',
      'API Integrations',
      'Zapier/Make Workflows',
      'Operational Cost Reduction',
    ],
    barColor: 'from-[#C8A464] to-[#C2496B]',
    barWidth: 'w-[90%]',
    metric: '0.2s Sync',
    image: '/assets/calendar_ui.png',
    link: '/solutions/workflows',
  },
];

export default function ServicesContent() {
  return (
    <section className="relative bg-[#0E0E0F] text-[#F7F5F0] py-20 sm:py-28 md:py-32 px-5 sm:px-8 md:px-12 border-b border-[#F7F5F0]/10 overflow-hidden">
      {/* Subtle Ambient Glow matching Hero */}
      <div className="absolute top-0 right-0 w-[420px] h-[420px] bg-[#C2496B]/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="mb-12 sm:mb-16 md:mb-20 md:w-2/3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B]/85 border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B]" />
            <span>WHAT WE DO</span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-6xl font-medium tracking-tighter leading-[1.06] mb-5 sm:mb-6"
          >
            Digital systems built to{' '}
            <span className="relative inline-block text-[#C2496B]">
              eliminate bottlenecks
              <svg
                viewBox="0 0 260 18"
                fill="none"
                className="absolute -bottom-1.5 left-0 w-full h-2.5 sm:h-3 text-[#C8A464]"
                preserveAspectRatio="none"
              >
                <path
                  d="M3 12C70 3 160 16 257 6"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            .
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg md:text-xl text-[#F7F5F0]/60 font-light leading-relaxed"
          >
            We replace manual chaos with automated precision. From custom databases to
            lightning-fast web architectures.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
          {services.map((svc, i) => {
            const Icon = svc.icon;
            return (
              <motion.div
                key={svc.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 + 0.15 }}
                className="group relative bg-gradient-to-br from-[#1A1A1B]/90 via-[#131315] to-[#0E0E0F] border border-[#F7F5F0]/12 rounded-3xl overflow-hidden hover:border-[#C2496B]/55 hover:-translate-y-1.5 transition-all duration-300 flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
              >
                {/* Strategic Top Visual Header Showcase */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0E0E0F] border-b border-[#F7F5F0]/10">
                  <img
                    src={svc.image}
                    alt={svc.title}
                    className="w-full h-full object-cover object-top opacity-85 group-hover:scale-105 group-hover:opacity-100 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#161618] via-[#0E0E0F]/30 to-transparent pointer-events-none" />
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-[#0E0E0F]/85 backdrop-blur-md border border-[#F7F5F0]/15 flex items-center justify-center text-[#C2496B] group-hover:bg-[#C2496B] group-hover:text-[#F7F5F0] transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#0E0E0F]/85 backdrop-blur-md border border-[#F7F5F0]/15 text-[10px] font-bold uppercase tracking-widest text-[#F7F5F0]/85">
                      {svc.num} / {svc.tag}
                    </span>
                  </div>
                </div>

                <div className="p-6 sm:p-8 flex flex-col flex-1">
                  <h3 className="text-xl sm:text-2xl font-medium tracking-tight mb-3 text-[#F7F5F0]">
                    {svc.title}
                  </h3>
                  <p className="text-[#F7F5F0]/65 font-light text-sm sm:text-base mb-6 leading-relaxed flex-1">
                    {svc.description}
                  </p>

                {/* Mini Telemetry Bar matching Hero cards */}
                <div className="mb-6 pb-5 border-b border-[#F7F5F0]/10">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-widest font-bold text-[#F7F5F0]/50 mb-2">
                    <span>Performance</span>
                    <span className="text-[#C8A464]">{svc.metric}</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#0E0E0F] overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${svc.barColor} ${svc.barWidth}`}
                    />
                  </div>
                </div>

                {/* Tactile Pill Features */}
                <div className="flex flex-wrap gap-2 mb-7">
                  {svc.features.map((feat, fi) => (
                    <span
                      key={fi}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs border ${
                        fi === 0
                          ? 'bg-[#C2496B]/20 border-[#C2496B]/40 text-[#F7F5F0] font-medium'
                          : 'bg-[#0E0E0F]/60 border-[#F7F5F0]/12 text-[#F7F5F0]/75'
                      }`}
                    >
                      {fi === 0 && <span className="w-1.5 h-1.5 rounded-full bg-[#C8A464]" />}
                      {feat}
                    </span>
                  ))}
                </div>

                <Link
                  href={svc.link}
                  className="inline-flex items-center justify-between w-full px-5 py-3 rounded-full bg-[#0E0E0F]/85 border border-[#F7F5F0]/15 group-hover:border-[#C2496B]/60 group-hover:bg-gradient-to-r group-hover:from-[#C2496B]/20 group-hover:to-[#9B2F4E]/20 text-xs font-bold uppercase tracking-widest text-[#F7F5F0] transition-all mt-auto"
                >
                  <span>Explore Service</span>
                  <ArrowUpRight className="w-4 h-4 text-[#C2496B]" />
                </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
