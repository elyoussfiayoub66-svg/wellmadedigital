'use client';
import Link from 'next/link';
import { ArrowUpRight, ArrowUp, Mail, Sparkles } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';

const footerColumns = [
  {
    title: 'Solutions',
    links: [
      { label: 'CRM Systems', href: '/solutions/crm-automation' },
      { label: 'Workflow Automations', href: '/solutions/workflows' },
      { label: 'Services', href: '/services' },
      { label: 'Our Process', href: '/process' },
      { label: 'Case Studies', href: '/work' },
    ],
  },
  {
    title: 'Clinics & Care',
    links: [
      { label: 'Dental Clinics', href: '/industries/dental-clinics' },
      { label: 'Aesthetic Clinics', href: '/industries/aesthetic-clinics' },
      { label: 'Beauty Salons', href: '/industries/beauty-salons' },
      { label: 'Spas & Wellness', href: '/industries/spas' },
    ],
  },
  {
    title: 'Hospitality & Fleet',
    links: [
      { label: 'Travel Agencies', href: '/industries/travel-agencies' },
      { label: 'Hotels & Resorts', href: '/industries/hotels' },
      { label: 'Rental Car Agencies', href: '/industries/rental-car-agencies' },
      { label: 'All Industries', href: '/industries' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Insights & Research', href: '/insights' },
      { label: 'Start a Project', href: '/book' },
      { label: 'Contact Us', href: '/contact' },
      { label: 'Privacy Policy', href: '/privacy-policy' },
    ],
  },
];

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#0E0E0F] text-[#F7F5F0] px-5 sm:px-8 md:px-12 pt-16 sm:pt-24 pb-10 border-t border-[#F7F5F0]/10 overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[540px] h-[220px] bg-[#C2496B]/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Top Glassmorphic Action Banner */}
        <div className="rounded-3xl bg-gradient-to-br from-[#1A1A1B]/90 via-[#141416] to-[#0E0E0F] border border-[#F7F5F0]/12 p-6 sm:p-10 mb-14 sm:mb-16 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E0E0F]/80 border border-[#F7F5F0]/10 mb-4">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#F7F5F0]/80">
                All Systems Operational • Booking Q2
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-medium tracking-tight text-[#F7F5F0] mb-2">
              Ready to eliminate operational chaos?
            </h3>
            <p className="text-sm sm:text-base text-[#F7F5F0]/60 font-light">
              Book a deep operational audit or reach out directly to architect your custom CRM and
              automation pipeline.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <Link
              href="/book"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-xs uppercase tracking-widest font-bold text-[#F7F5F0] bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/15 hover:from-[#d15275] hover:to-[#C8A464] transition-all shadow-[0_0_24px_rgba(194,73,107,0.35)]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Book Audit</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <a
              href="mailto:wellmadedigital.ma@gmail.com"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-xs uppercase tracking-widest font-bold text-[#F7F5F0] bg-[#0E0E0F] border border-[#F7F5F0]/15 hover:border-[#C2496B]/50 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#C2496B]" />
              <span>wellmadedigital.ma@gmail.com</span>
            </a>
          </div>
        </div>

        {/* Main Multi-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 pb-14 border-b border-[#F7F5F0]/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 flex flex-col items-start">
            <Link href="/" className="mb-5 inline-block">
              <img
                src="/assets/logo.png?v=2"
                alt="Wellmade Digital Logo"
                className="h-14 sm:h-16 w-auto object-contain"
              />
            </Link>
            <p className="text-sm font-serif italic text-[#C8A464] mb-3">
              Digital systems built for growth.
            </p>
            <p className="text-xs sm:text-sm text-[#F7F5F0]/55 font-light leading-relaxed max-w-sm mb-6">
              We engineer bespoke CRM systems, automated workflows, and high-performance web
              platforms for service-based businesses.
            </p>
            <div className="flex items-center gap-3">
              <LanguageSwitcher />
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#F7F5F0]/40">
                EN / FR / AR
              </span>
            </div>
          </div>

          {/* Navigation Columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8 sm:gap-6">
            {footerColumns.map((col) => (
              <div key={col.title} className="flex flex-col gap-3.5">
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#C2496B]">
                  {col.title}
                </span>
                <ul className="flex flex-col gap-2.5">
                  {col.links.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-xs sm:text-sm text-[#F7F5F0]/65 hover:text-[#F7F5F0] transition-colors inline-flex items-center gap-1 group"
                      >
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Utility Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F7F5F0]/45">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2">
            <span>© 2026 Wellmade Digital. All rights reserved.</span>
            <span className="hidden sm:inline text-[#F7F5F0]/20">•</span>
            <Link href="/privacy-policy" className="hover:text-[#F7F5F0] transition-colors">
              Privacy Policy
            </Link>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A1A1B] border border-[#F7F5F0]/10 hover:border-[#C2496B]/50 text-[10px] uppercase tracking-widest font-bold text-[#F7F5F0]/80 hover:text-[#F7F5F0] transition-all cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5 text-[#C2496B]" />
          </button>
        </div>
      </div>
    </footer>
  );
}
