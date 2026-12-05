'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

const industries = [
  { name: 'Dental Clinics', slug: 'dental-clinics', metric: 'Patient CRM', image: '/industries/medical.jpg' },
  { name: 'Aesthetic Clinics', slug: 'aesthetic-clinics', metric: 'Follow-ups', image: '/industries/aesthetics.jpg' },
  { name: 'Beauty Salons', slug: 'beauty-salons', metric: 'Booking Sync', image: '/industries/salon.jpg' },
  { name: 'Travel Agencies', slug: 'travel-agencies', metric: 'Itinerary Ops', image: '/industries/travel.jpg' },
  { name: 'Hotels', slug: 'hotels', metric: 'Guest Portals', image: '/industries/hotels.jpg' },
  { name: 'Spas', slug: 'spas', metric: 'Retention', image: '/industries/spa.jpg' },
  { name: 'Rental Car Agencies', slug: 'rental-car-agencies', metric: 'Fleet CRM', image: '/industries/rental.jpg' },
];

export default function TargetIndustries() {
  return (
    <section className="relative bg-[#0E0E0F] text-[#F7F5F0] py-20 sm:py-28 md:py-32 px-5 sm:px-8 md:px-12 border-b border-[#F7F5F0]/10 overflow-hidden">
      <div className="absolute -bottom-24 -left-24 w-[380px] h-[380px] bg-[#C8A464]/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-16 items-start lg:items-center relative z-10">
        <div className="w-full lg:w-1/2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B]/85 border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B]" />
            <span>WHO WE HELP</span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tighter leading-[1.08] mb-5 sm:mb-6"
          >
            Engineered for <br />
            <span className="text-[#C2496B]">service-based businesses.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg md:text-xl text-[#F7F5F0]/60 font-light leading-relaxed mb-8 sm:mb-10"
          >
            We don&apos;t build generic solutions. We construct highly specialized operational
            pipelines, booking engines, and CRM architectures for industries that rely on client
            retention and seamless scheduling.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <Link
              href="/industries"
              className="inline-flex items-center gap-3 bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/15 hover:from-[#d15275] hover:to-[#C8A464] px-7 py-3.5 rounded-full text-xs uppercase tracking-widest font-bold text-[#F7F5F0] transition-all shadow-[0_0_24px_rgba(194,73,107,0.3)]"
            >
              <span>View All Industries</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>

        <div className="w-full lg:w-1/2">
          <div className="rounded-3xl bg-gradient-to-br from-[#1A1A1B]/80 via-[#131315] to-[#0E0E0F] border border-[#F7F5F0]/12 p-5 sm:p-7">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#F7F5F0]/10">
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#F7F5F0]/55">
                Specialized Verticals
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-bold text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />7 Active
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {industries.map((ind, i) => (
                <motion.div
                  key={ind.slug}
                  initial={{ opacity: 0, scale: 0.96 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={`/industries/${ind.slug}`}
                    className="group flex items-center gap-3 p-2.5 pr-4 rounded-2xl bg-[#0E0E0F]/80 border border-[#F7F5F0]/12 hover:bg-gradient-to-r hover:from-[#C2496B]/25 hover:to-[#9B2F4E]/20 hover:border-[#C2496B]/60 text-[#F7F5F0] transition-all"
                  >
                    <img
                      src={ind.image}
                      alt={ind.name}
                      className="w-10 h-10 rounded-xl object-cover border border-[#F7F5F0]/15 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs sm:text-sm font-medium truncate">{ind.name}</div>
                      <div className="text-[10px] uppercase tracking-wider text-[#C8A464]">
                        {ind.metric}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#F7F5F0]/45 group-hover:text-[#C2496B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0" />
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
