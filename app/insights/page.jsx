import Navbar from '@/components/home/Navbar';
import Footer from '@/components/home/Footer';
import FinalCTA from '@/components/home/FinalCTA';
import Link from 'next/link';
import { ArrowUpRight, BarChart3 } from 'lucide-react';

export const metadata = {
  title: 'Insights & Research | Wellmade Digital',
  description:
    'Foundational guides, original research, and data-driven insights on custom CRMs, workflow automations, and operational efficiency.',
};

export default function InsightsPage() {
  const guides = [
    {
      title: 'The 5-Minute Survival Rule',
      description:
        'Original research on how lead response time impacts conversion rates for service businesses.',
      category: 'Research',
      href: '/research/lead-response-benchmark',
    },
    {
      title: 'Speed-to-Lead Economics',
      description:
        'How automating your CRM follow-ups within 5 minutes can 21x your conversion rate.',
      category: 'Automation',
      href: '/solutions/workflows',
    },
    {
      title: 'Conversion-First Web Design',
      description:
        'Stop building digital brochures. Start engineering environments that convert traffic into qualified leads.',
      category: 'Conversion',
      href: '/services',
    },
  ];

  return (
    <main className="relative w-full bg-[#0E0E0F] antialiased font-sans selection:bg-[#C2496B] selection:text-[#F7F5F0] overflow-x-hidden text-[#F7F5F0]">
      <Navbar />

      <section className="relative pt-32 sm:pt-44 pb-16 sm:pb-24 px-5 sm:px-8 md:px-12 border-b border-[#F7F5F0]/10 overflow-hidden">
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

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B]/85 border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B] animate-pulse" />
            <span>INSIGHTS & RESEARCH</span>
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-medium tracking-tighter leading-[1.03] mb-6">
            The Growth <br />
            <span className="text-[#C2496B]">Library.</span>
          </h1>
          <p className="text-base sm:text-xl md:text-2xl text-[#F7F5F0]/65 max-w-3xl font-light leading-relaxed">
            Original research and tactical methodologies for service businesses looking to scale
            their customer acquisition.
          </p>
        </div>
      </section>

      <section className="py-20 sm:py-28 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-medium tracking-tighter mb-10 sm:mb-12">
          Foundational Guides
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {guides.map((guide, i) => (
            <Link
              key={i}
              href={guide.href}
              className="group flex flex-col p-7 sm:p-8 bg-gradient-to-br from-[#1A1A1B]/90 via-[#131315] to-[#0E0E0F] border border-[#F7F5F0]/12 rounded-3xl hover:border-[#C2496B]/55 hover:-translate-y-1 transition-all duration-300"
            >
              <span className="self-start px-3 py-1 rounded-full bg-[#C8A464]/15 border border-[#C8A464]/30 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-5">
                {guide.category}
              </span>
              <h3 className="text-xl sm:text-2xl font-medium mb-3 group-hover:text-[#C2496B] transition-colors">
                {guide.title}
              </h3>
              <p className="text-sm sm:text-base text-[#F7F5F0]/60 font-light leading-relaxed flex-1">
                {guide.description}
              </p>

              <div className="mt-7 pt-5 border-t border-[#F7F5F0]/10 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-[#F7F5F0]">
                <span>Read Guide</span>
                <ArrowUpRight className="w-4 h-4 text-[#C2496B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto border-t border-[#F7F5F0]/10">
        <div className="bg-gradient-to-br from-[#C2496B]/20 via-[#1A1A1B]/80 to-[#0E0E0F] border border-[#C2496B]/30 rounded-3xl p-7 sm:p-12 md:p-16 flex flex-col md:flex-row items-center gap-10">
          <div className="md:w-2/3">
            <span className="inline-block px-3 py-1 rounded-full bg-[#0E0E0F]/70 border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-4">
              2026 BENCHMARK
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tighter mb-4">
              Original Research.
            </h2>
            <p className="text-base sm:text-lg text-[#F7F5F0]/70 font-light max-w-lg mb-8">
              We are currently compiling the 2026 Service Business Digital Acquisition Benchmark.
              Reach out to receive the raw data when it is published.
            </p>
            <div className="flex flex-col sm:flex-row w-full max-w-md gap-3">
              <input
                type="email"
                placeholder="Email address"
                className="bg-[#0E0E0F]/85 border border-[#F7F5F0]/15 rounded-full px-5 py-3.5 w-full outline-none focus:border-[#C2496B] text-sm"
              />
              <Link
                href="/book"
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] text-[#F7F5F0] px-7 py-3.5 rounded-full text-xs uppercase tracking-widest font-bold hover:from-[#d15275] hover:to-[#C8A464] transition-all shrink-0"
              >
                <span>Notify Me</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
          <div className="md:w-1/3 text-center">
            <div className="w-28 h-28 sm:w-32 sm:h-32 mx-auto bg-[#C2496B]/15 rounded-3xl flex items-center justify-center border border-[#C2496B]/35">
              <BarChart3 className="w-12 h-12 text-[#C2496B]" />
            </div>
          </div>
        </div>
      </section>

      <FinalCTA />
      <Footer />
    </main>
  );
}
