import Navbar from '@/components/home/Navbar';
import Footer from '@/components/home/Footer';
import FinalCTA from '@/components/home/FinalCTA';
import Link from 'next/link';
import { ArrowUpRight, Workflow, Database, Globe } from 'lucide-react';

export const metadata = {
  title: 'Services | Custom CRM, Websites & Automation',
  description:
    'We build digital systems that eliminate manual work. Discover our Custom CRMs, Workflow Automations, and High-Performance Websites tailored for your business.',
};

const services = [
  {
    num: '01',
    icon: Workflow,
    title: 'Workflow Automations',
    benefit: 'Stop Doing Data Entry',
    metric: '0.2s Webhook Sync',
    barWidth: 'w-[94%]',
    description:
      'Every time a human copies and pastes data between two systems, you are losing money. We build automated bridges between your apps (Zapier, Make, custom APIs) so data flows instantly. When a lead comes in, they are immediately logged, assigned, and nurtured without anyone touching a keyboard.',
    outcomes: ['Instant Lead Response', 'Elimination of Human Error', 'Massive Time Savings'],
    href: '/solutions/workflows',
  },
  {
    num: '02',
    icon: Database,
    title: 'Custom CRMs',
    benefit: 'Own Your Business Logic',
    metric: '$0 / mo Seat Fees',
    barWidth: 'w-[98%]',
    description:
      'Generic CRMs force you to run your business their way. We build custom client management systems tailored exactly to how your sales and fulfillment teams actually work. You get the exact dashboards you need, built on ultra-fast databases (PostgreSQL/Supabase) that scale infinitely.',
    outcomes: ['No Monthly Seat Licenses', 'Perfect Fit for Your Process', 'Secure Data Ownership'],
    href: '/solutions/crm-automation',
  },
  {
    num: '03',
    icon: Globe,
    title: 'High-Performance Websites',
    benefit: 'Your 24/7 Sales Engine',
    metric: '99+ Core Vitals',
    barWidth: 'w-[96%]',
    description:
      "Your website shouldn't just look pretty—it should act as your best salesperson. We engineer lightning-fast Next.js web applications designed for conversion and structured for modern AI Answer Engines (AEO). Every page is built to capture demand and route it straight into your CRM.",
    outcomes: ['Sub-second Load Times', 'SEO & AEO Optimized', 'Higher Conversion Rates'],
    href: '/work',
  },
];

const faqs = [
  {
    q: 'Do you offer monthly maintenance?',
    a: 'We believe in building systems you own. While we offer SLAs for updates and feature additions, you are not trapped in a retainer just to keep the lights on.',
  },
  {
    q: 'What tech stack do you use?',
    a: 'We exclusively build using modern, enterprise-grade tools: Next.js, React, Supabase (PostgreSQL), and TailwindCSS. This ensures your systems are secure and ridiculously fast.',
  },
  {
    q: 'How long does a build take?',
    a: 'Most custom websites and automated pipelines take 4 to 8 weeks. Complex enterprise CRM architectures may take longer. We map the exact timeline during the discovery phase.',
  },
];

export default function ServicesPage() {
  return (
    <main className="relative w-full bg-[#0E0E0F] text-[#F7F5F0] antialiased font-sans selection:bg-[#C2496B] selection:text-[#F7F5F0] overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 sm:pt-40 pb-16 sm:pb-24 px-5 sm:px-8 md:px-12 overflow-hidden border-b border-[#F7F5F0]/10">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <svg
            className="w-full h-full opacity-[0.12]"
            viewBox="0 0 1440 600"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <path
              d="M-100 160C220 60 520 280 840 160C1160 40 1320 220 1540 130"
              stroke="#F7F5F0"
              strokeWidth="1"
            />
            <path
              d="M-100 240C240 140 540 360 860 240C1180 120 1340 300 1540 210"
              stroke="#C2496B"
              strokeWidth="1.2"
            />
          </svg>
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[280px] bg-[#C2496B]/18 blur-[130px] rounded-full" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B]/85 border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B] animate-pulse" />
            <span>SERVICES & CAPABILITIES</span>
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-medium tracking-tighter leading-[1.04] mb-6">
            Digital architecture that{' '}
            <span className="text-[#C2496B]">scales businesses.</span>
          </h1>
          <p className="text-base sm:text-xl text-[#F7F5F0]/65 font-light leading-relaxed max-w-2xl mx-auto">
            We don&apos;t sell generic services. We engineer bespoke operational
            systems—automations, CRMs, and websites—that directly impact your bottom line by
            eliminating manual chaos.
          </p>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 sm:py-28 px-5 sm:px-8 md:px-12">
        <div className="max-w-7xl mx-auto space-y-16 sm:space-y-24">
          {services.map((svc, i) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.num}
                className={`flex flex-col ${
                  i % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
                } gap-10 lg:gap-16 items-center`}
              >
                <div className="w-full lg:w-1/2">
                  <div className="relative w-full bg-gradient-to-br from-[#1A1A1B]/95 via-[#131315] to-[#0E0E0F] rounded-3xl border border-[#F7F5F0]/12 p-7 sm:p-10 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
                    <div className="flex items-center justify-between mb-8">
                      <div className="w-12 h-12 rounded-2xl bg-[#C2496B]/15 border border-[#C2496B]/30 flex items-center justify-center text-[#C2496B]">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="px-3.5 py-1.5 rounded-full bg-[#0E0E0F]/80 border border-[#F7F5F0]/12 text-[10px] font-bold uppercase tracking-widest text-[#C8A464]">
                        System {svc.num}
                      </span>
                    </div>

                    <div className="mb-6">
                      <div className="flex items-center justify-between text-xs text-[#F7F5F0]/55 mb-2">
                        <span className="uppercase tracking-widest font-semibold">
                          Operational Benchmark
                        </span>
                        <span className="font-bold text-[#F7F5F0]">{svc.metric}</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#0E0E0F] overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r from-[#C2496B] to-[#C8A464] ${svc.barWidth}`}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {svc.outcomes.map((outcome) => (
                        <span
                          key={outcome}
                          className="px-3.5 py-1.5 rounded-full bg-[#0E0E0F]/75 border border-[#F7F5F0]/12 text-xs text-[#F7F5F0]/85"
                        >
                          {outcome}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="w-full lg:w-1/2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C8A464]/10 border border-[#C8A464]/25 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-4">
                    {svc.benefit}
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-medium tracking-tighter mb-5 text-[#F7F5F0]">
                    {svc.title}
                  </h2>
                  <p className="text-base sm:text-lg text-[#F7F5F0]/65 font-light leading-relaxed mb-8">
                    {svc.description}
                  </p>
                  <Link
                    href={svc.href}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#1A1A1B] border border-[#F7F5F0]/15 hover:border-[#C2496B] text-xs font-bold uppercase tracking-widest text-[#F7F5F0] transition-all"
                  >
                    <span>Explore Architecture</span>
                    <ArrowUpRight className="w-4 h-4 text-[#C2496B]" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Target Audience & Approach */}
      <section className="py-20 sm:py-28 px-5 sm:px-8 md:px-12 bg-[#121214]/70 border-y border-[#F7F5F0]/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
          <div className="rounded-3xl bg-[#1A1A1B]/50 border border-[#F7F5F0]/10 p-7 sm:p-10">
            <span className="inline-block px-3 py-1 rounded-full bg-[#C2496B]/15 border border-[#C2496B]/30 text-[10px] uppercase tracking-widest font-bold text-[#C2496B] mb-5">
              IDEAL FIT
            </span>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tighter mb-5 text-[#F7F5F0]">
              Who this is for.
            </h2>
            <p className="text-[#F7F5F0]/70 font-light leading-relaxed mb-4 text-sm sm:text-base">
              Our systems are strictly engineered for service-based businesses that rely heavily on
              scheduling, client data management, and operational fulfillment.
            </p>
            <p className="text-[#F7F5F0]/70 font-light leading-relaxed text-sm sm:text-base">
              If your team spends more than 10 hours a week doing manual data entry, answering
              routine emails, or tracking down leads in messy spreadsheets, our systems are built
              exactly for you. We partner with Clinics, Hotels, Agencies, and High-Ticket
              Consultancies.
            </p>
          </div>

          <div className="rounded-3xl bg-[#1A1A1B]/50 border border-[#F7F5F0]/10 p-7 sm:p-10">
            <span className="inline-block px-3 py-1 rounded-full bg-[#C8A464]/15 border border-[#C8A464]/30 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-5">
              METHODOLOGY
            </span>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tighter mb-5 text-[#F7F5F0]">
              Our approach.
            </h2>
            <p className="text-[#F7F5F0]/70 font-light leading-relaxed mb-4 text-sm sm:text-base">
              We operate under the philosophy of{' '}
              <strong className="text-[#F7F5F0]">&quot;Eliminate, Automate, Delegate.&quot;</strong>
            </p>
            <p className="text-[#F7F5F0]/70 font-light leading-relaxed text-sm sm:text-base">
              Before writing code, we map your entire operational structure. We eliminate redundant
              steps, automate what computers should do, and build interfaces so clean that
              delegation becomes effortless.
            </p>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 sm:py-28 px-5 sm:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tighter mb-4 text-[#F7F5F0]">
              Common <span className="text-[#C2496B]">Questions</span>
            </h2>
          </div>
          <div className="space-y-4">
            {faqs.map((f, i) => (
              <div
                key={i}
                className="rounded-2xl bg-[#1A1A1B]/45 border border-[#F7F5F0]/10 p-6 sm:p-7"
              >
                <h3 className="text-base sm:text-lg font-medium text-[#F7F5F0] mb-2.5">{f.q}</h3>
                <p className="text-sm sm:text-base text-[#F7F5F0]/60 font-light leading-relaxed">
                  {f.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCTA />
      <Footer />
    </main>
  );
}
