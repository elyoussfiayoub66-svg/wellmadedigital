'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import LanguageSwitcher from './LanguageSwitcher';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ArrowUpRight,
  Workflow,
  Database,
  Sparkles,
  Building2,
  Stethoscope,
  Plane,
  Car,
  Scissors,
  Hotel,
  Layers,
  X,
} from 'lucide-react';

const solutionsItems = [
  {
    name: 'Custom CRM Systems',
    desc: 'Bespoke pipelines, client portals & zero-bloat dashboards.',
    href: '/solutions/crm-automation',
    icon: Database,
    badge: 'Core',
  },
  {
    name: 'Workflow Automations',
    desc: 'Automated WhatsApp, SMS, email & API integrations.',
    href: '/solutions/workflows',
    icon: Workflow,
    badge: 'Live Sync',
  },
  {
    name: 'High-Performance Web',
    desc: 'Next.js architectures engineered for conversion.',
    href: '/services',
    icon: Layers,
    badge: 'Next.js',
  },
];

const industriesItems = [
  { name: 'Dental Clinics', href: '/industries/dental-clinics', icon: Stethoscope },
  { name: 'Aesthetic Clinics', href: '/industries/aesthetic-clinics', icon: Sparkles },
  { name: 'Beauty Salons', href: '/industries/beauty-salons', icon: Scissors },
  { name: 'Spas & Wellness', href: '/industries/spas', icon: Building2 },
  { name: 'Travel Agencies', href: '/industries/travel-agencies', icon: Plane },
  { name: 'Hotels & Resorts', href: '/industries/hotels', icon: Hotel },
  { name: 'Rental Car Agencies', href: '/industries/rental-car-agencies', icon: Car },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [mobileAccordion, setMobileAccordion] = useState(null);
  const navRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <header
        ref={navRef}
        className={`fixed top-0 left-0 w-full z-[100] transition-all duration-500 ${
          scrolled ? 'pt-3 px-3 sm:px-6 md:px-10' : 'pt-4 sm:pt-6 px-4 sm:px-6 md:px-12'
        }`}
      >
        <div
          className={`max-w-7xl mx-auto flex items-center justify-between transition-all duration-500 rounded-full ${
            scrolled || mobileMenuOpen
              ? 'px-4 sm:px-6 py-2.5 bg-[#141416]/85 backdrop-blur-xl border border-[#F7F5F0]/10 shadow-[0_12px_40px_rgba(0,0,0,0.6)]'
              : 'px-2 sm:px-4 py-2 bg-transparent border border-transparent'
          }`}
        >
          {/* Left: Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 z-50 relative shrink-0"
            onClick={() => {
              setMobileMenuOpen(false);
              setActiveDropdown(null);
            }}
          >
            <img
              src="/assets/logo.png?v=2"
              alt="Wellmade Digital Logo"
              className="h-10 sm:h-12 md:h-14 w-auto object-contain transition-all duration-300"
            />
          </Link>

          {/* Center: Floating Glass Pill Nav (Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#1A1A1B]/75 border border-[#F7F5F0]/10 backdrop-blur-md"
          >
            {/* Solutions Dropdown Trigger */}
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown('solutions')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setActiveDropdown(activeDropdown === 'solutions' ? null : 'solutions')
                }
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] uppercase tracking-widest font-semibold transition-all ${
                  activeDropdown === 'solutions'
                    ? 'bg-[#F7F5F0]/10 text-[#F7F5F0]'
                    : 'text-[#F7F5F0]/70 hover:text-[#F7F5F0]'
                }`}
              >
                <span>Solutions</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeDropdown === 'solutions' ? 'rotate-180 text-[#C2496B]' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {activeDropdown === 'solutions' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="absolute left-0 top-full pt-3 w-[360px]"
                  >
                    <div className="rounded-2xl bg-[#141416]/95 backdrop-blur-2xl border border-[#F7F5F0]/12 p-3 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
                      <div className="px-3 py-1.5 text-[10px] uppercase tracking-widest font-bold text-[#C8A464]">
                        Engineering Systems
                      </div>
                      <div className="flex flex-col gap-1 mt-1">
                        {solutionsItems.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.name}
                              href={item.href}
                              onClick={() => setActiveDropdown(null)}
                              className="group flex items-start gap-3.5 p-3 rounded-xl hover:bg-[#F7F5F0]/[0.06] transition-colors"
                            >
                              <div className="w-9 h-9 rounded-lg bg-[#C2496B]/15 border border-[#C2496B]/25 flex items-center justify-center text-[#C2496B] shrink-0 group-hover:bg-[#C2496B] group-hover:text-white transition-colors">
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium text-[#F7F5F0] group-hover:text-[#C2496B] transition-colors">
                                    {item.name}
                                  </span>
                                  <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded-full bg-[#F7F5F0]/10 text-[#F7F5F0]/70">
                                    {item.badge}
                                  </span>
                                </div>
                                <p className="text-xs text-[#F7F5F0]/55 mt-0.5 line-clamp-2">
                                  {item.desc}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Industries Dropdown Trigger */}
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown('industries')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button
                type="button"
                onClick={() =>
                  setActiveDropdown(activeDropdown === 'industries' ? null : 'industries')
                }
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] uppercase tracking-widest font-semibold transition-all ${
                  activeDropdown === 'industries'
                    ? 'bg-[#F7F5F0]/10 text-[#F7F5F0]'
                    : 'text-[#F7F5F0]/70 hover:text-[#F7F5F0]'
                }`}
              >
                <span>Industries</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeDropdown === 'industries' ? 'rotate-180 text-[#C2496B]' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {activeDropdown === 'industries' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[440px]"
                  >
                    <div className="rounded-2xl bg-[#141416]/95 backdrop-blur-2xl border border-[#F7F5F0]/12 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
                      <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-[#F7F5F0]/10">
                        <span className="text-[10px] uppercase tracking-widest font-bold text-[#C8A464]">
                          Specialized Verticals
                        </span>
                        <Link
                          href="/industries"
                          onClick={() => setActiveDropdown(null)}
                          className="text-[10px] uppercase tracking-widest font-bold text-[#C2496B] hover:text-[#F7F5F0] transition-colors flex items-center gap-1"
                        >
                          View All <ArrowUpRight className="w-3 h-3" />
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {industriesItems.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.name}
                              href={item.href}
                              onClick={() => setActiveDropdown(null)}
                              className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[#F7F5F0]/[0.06] transition-colors"
                            >
                              <Icon className="w-4 h-4 text-[#C2496B] shrink-0 group-hover:scale-110 transition-transform" />
                              <span className="text-xs font-medium text-[#F7F5F0]/85 group-hover:text-[#F7F5F0] truncate">
                                {item.name}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/services"
              className="px-4 py-2 rounded-full text-[11px] uppercase tracking-widest font-semibold text-[#F7F5F0]/70 hover:text-[#F7F5F0] hover:bg-[#F7F5F0]/5 transition-all"
            >
              Services
            </Link>
            <Link
              href="/process"
              className="px-4 py-2 rounded-full text-[11px] uppercase tracking-widest font-semibold text-[#F7F5F0]/70 hover:text-[#F7F5F0] hover:bg-[#F7F5F0]/5 transition-all"
            >
              Process
            </Link>
            <Link
              href="/work"
              className="px-4 py-2 rounded-full text-[11px] uppercase tracking-widest font-semibold text-[#F7F5F0]/70 hover:text-[#F7F5F0] hover:bg-[#F7F5F0]/5 transition-all"
            >
              Work
            </Link>
          </nav>

          {/* Right: Language + Glowing Pill CTA + Mobile Toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3 z-50 relative">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>

            <Link
              href="/book"
              className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[11px] uppercase tracking-widest font-bold text-[#F7F5F0] bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/15 hover:from-[#d15275] hover:to-[#C8A464] transition-all shadow-[0_0_24px_rgba(194,73,107,0.4)] group"
            >
              <span>Start a Project</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full bg-[#1A1A1B]/80 border border-[#F7F5F0]/15 text-[#F7F5F0] focus:outline-none active:scale-95 transition-transform"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 text-[#F7F5F0]" />
              ) : (
                <div className="flex flex-col gap-1.5 w-4">
                  <span className="block w-full h-[1.5px] bg-[#F7F5F0] rounded-full" />
                  <span className="block w-3/4 h-[1.5px] bg-[#C2496B] rounded-full ml-auto" />
                  <span className="block w-full h-[1.5px] bg-[#F7F5F0] rounded-full" />
                </div>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Advanced Full-Screen Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: '-6%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '-6%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[90] bg-[#0E0E0F]/98 backdrop-blur-2xl flex flex-col pt-24 pb-8 px-6 overflow-y-auto lg:hidden"
          >
            {/* Ambient Glow */}
            <div className="fixed top-1/4 -right-20 w-72 h-72 bg-[#C2496B]/15 blur-[110px] rounded-full pointer-events-none" />
            <div className="fixed bottom-10 -left-20 w-64 h-64 bg-[#C8A464]/10 blur-[100px] rounded-full pointer-events-none" />

            {/* Top Utility Row inside mobile drawer */}
            <div className="flex items-center justify-between pb-5 mb-5 border-b border-[#F7F5F0]/10 relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1A1B] border border-[#F7F5F0]/10">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] uppercase tracking-widest font-bold text-[#F7F5F0]/80">
                  Booking Q2 Projects
                </span>
              </div>
              <LanguageSwitcher />
            </div>

            {/* Accordion & Direct Nav Links */}
            <div className="flex flex-col gap-2 relative z-10 flex-1">
              {/* Solutions Accordion */}
              <div className="rounded-2xl bg-[#1A1A1B]/50 border border-[#F7F5F0]/10 overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setMobileAccordion(mobileAccordion === 'solutions' ? null : 'solutions')
                  }
                  className="w-full flex items-center justify-between px-5 py-4 text-left"
                >
                  <span className="text-xl font-medium tracking-tight text-[#F7F5F0]">
                    Solutions
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#C2496B] transition-transform duration-200 ${
                      mobileAccordion === 'solutions' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {mobileAccordion === 'solutions' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-[#F7F5F0]/10"
                    >
                      <div className="p-3 flex flex-col gap-1.5">
                        {solutionsItems.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.name}
                              href={item.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex items-center gap-3 p-3 rounded-xl bg-[#0E0E0F]/60 active:bg-[#C2496B]/15"
                            >
                              <Icon className="w-4 h-4 text-[#C2496B] shrink-0" />
                              <div>
                                <div className="text-sm font-medium text-[#F7F5F0]">
                                  {item.name}
                                </div>
                                <div className="text-xs text-[#F7F5F0]/50">{item.desc}</div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Industries Accordion */}
              <div className="rounded-2xl bg-[#1A1A1B]/50 border border-[#F7F5F0]/10 overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    setMobileAccordion(mobileAccordion === 'industries' ? null : 'industries')
                  }
                  className="w-full flex items-center justify-between px-5 py-4 text-left"
                >
                  <span className="text-xl font-medium tracking-tight text-[#F7F5F0]">
                    Industries
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#C2496B] transition-transform duration-200 ${
                      mobileAccordion === 'industries' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {mobileAccordion === 'industries' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-[#F7F5F0]/10"
                    >
                      <div className="p-3 grid grid-cols-1 gap-1.5">
                        {industriesItems.map((item) => {
                          const Icon = item.icon;
                          return (
                            <Link
                              key={item.name}
                              href={item.href}
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-[#0E0E0F]/60 active:bg-[#C2496B]/15"
                            >
                              <Icon className="w-4 h-4 text-[#C2496B] shrink-0" />
                              <span className="text-sm font-medium text-[#F7F5F0]/90">
                                {item.name}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Direct Links */}
              {[
                { name: 'Services', href: '/services' },
                { name: 'Process', href: '/process' },
                { name: 'Case Studies', href: '/work' },
                { name: 'Insights & Research', href: '/insights' },
              ].map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-5 py-4 rounded-2xl bg-[#1A1A1B]/30 border border-[#F7F5F0]/10 text-xl font-medium tracking-tight text-[#F7F5F0] active:border-[#C2496B]/50 transition-colors"
                >
                  <span>{link.name}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#F7F5F0]/40" />
                </Link>
              ))}
            </div>

            {/* Bottom Sticky CTA */}
            <div className="mt-6 pt-5 border-t border-[#F7F5F0]/10 relative z-10 flex flex-col gap-3">
              <Link
                href="/book"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-4 px-6 rounded-full font-bold uppercase tracking-widest text-xs text-[#F7F5F0] bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/15 flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(194,73,107,0.4)]"
              >
                <span>Start a Project</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <a
                href="mailto:wellmadedigital.ma@gmail.com"
                className="text-center text-xs text-[#F7F5F0]/50 hover:text-[#F7F5F0] py-1"
              >
                wellmadedigital.ma@gmail.com
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
