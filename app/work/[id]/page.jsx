import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/home/Navbar';
import Footer from '@/components/home/Footer';
import FinalCTA from '@/components/home/FinalCTA';
import { ArrowUpRight } from 'lucide-react';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const supabase = createClient();
  const { data } = await supabase
    .from('case_studies')
    .select('title, short_description, industry')
    .eq('id', id)
    .single();

  if (!data) return { title: 'Case Study | Wellmade Digital' };

  return {
    title: `${data.title} | Customer Acquisition Case Study | Wellmade Digital`,
    description: data.short_description,
  };
}

export default async function CaseStudyPage({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from('case_studies')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !project) {
    notFound();
  }

  let metrics = [];
  if (project.results && Array.isArray(project.results)) {
    metrics = project.results;
  } else {
    metrics = [
      { label: 'Lead Volume', value: '+142%' },
      { label: 'Conversion Rate', value: '4.8%' },
      { label: 'Cost Per Acquisition', value: '-35%' },
    ];
  }

  return (
    <main className="relative w-full bg-[#0E0E0F] antialiased font-sans selection:bg-[#C2496B] selection:text-[#F7F5F0] overflow-x-hidden text-[#F7F5F0]">
      <Navbar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: `${project.title} - Digital Growth Case Study`,
            description: project.short_description,
            author: {
              '@type': 'Organization',
              name: 'Wellmade Digital',
            },
          }),
        }}
      />

      {/* Hero */}
      <section className="relative pt-32 sm:pt-44 pb-16 sm:pb-20 px-5 sm:px-8 md:px-12 border-b border-[#F7F5F0]/10 overflow-hidden">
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
            <span>CASE STUDY / {project.industry || 'Customer Acquisition'}</span>
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-[5.25rem] font-medium tracking-tighter leading-[1.03] mb-6">
            {project.title}
          </h1>
          <p className="text-base sm:text-xl md:text-2xl text-[#F7F5F0]/65 max-w-3xl font-light leading-relaxed">
            {project.short_description}
          </p>
        </div>
      </section>

      {/* Metrics Bar */}
      <section className="py-10 sm:py-14 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto border-b border-[#F7F5F0]/10">
        <h2 className="sr-only">Business Outcomes</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-8">
          {metrics.map((metric, i) => (
            <div
              key={i}
              className="p-5 sm:p-6 rounded-3xl bg-[#1A1A1B]/50 border border-[#F7F5F0]/10 flex flex-col"
            >
              <span className="text-3xl sm:text-4xl md:text-5xl font-medium text-[#C2496B] mb-2">
                {metric.value}
              </span>
              <span className="text-[10px] uppercase tracking-widest font-bold text-[#F7F5F0]/55">
                {metric.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Main Content Layout */}
      <section className="py-16 sm:py-24 px-5 sm:px-8 md:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-8 flex flex-col gap-12 sm:gap-16">
            <div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tighter mb-5">
                What was wrong?
              </h2>
              <div className="text-[#F7F5F0]/80 font-light text-base sm:text-lg leading-relaxed prose prose-invert">
                {project.problem ? (
                  <p>{project.problem}</p>
                ) : (
                  <p>
                    The client lacked a predictable digital acquisition system, resulting in
                    inconsistent lead volume and high customer acquisition costs.
                  </p>
                )}
              </div>
            </div>

            <div className="relative w-full rounded-3xl overflow-hidden bg-[#1A1A1B] border border-[#F7F5F0]/12 shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
              <img
                src={project.image_url || '/assets/pic1.PNG'}
                alt={project.title}
                className="w-full h-auto"
              />
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tighter mb-5">
                What did Wellmade change?
              </h2>
              <div className="text-[#F7F5F0]/80 font-light text-base sm:text-lg leading-relaxed prose prose-invert">
                {project.solution ? (
                  <p>{project.solution}</p>
                ) : (
                  <p>
                    We completely overhauled their digital infrastructure, deploying a
                    high-converting Next.js website and mapping their sales process to a newly
                    configured CRM.
                  </p>
                )}
              </div>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tighter mb-5">
                The Implementation.
              </h2>
              <div className="text-[#F7F5F0]/80 font-light text-base sm:text-lg leading-relaxed prose prose-invert">
                <ul>
                  <li>Deployed targeted acquisition campaigns across Google Ads.</li>
                  <li>Engineered highly specific landing pages to capture search intent.</li>
                  <li>Automated speed-to-lead follow-ups via SMS and email.</li>
                  <li>Implemented end-to-end tracking to measure precise CAC.</li>
                </ul>
              </div>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tighter mb-5">
                What happened afterward?
              </h2>
              <div className="text-[#F7F5F0]/80 font-light text-base sm:text-lg leading-relaxed prose prose-invert">
                <p>
                  By shifting from a static, brochure-style website to an integrated growth engine,
                  the client established a predictable, scalable pipeline of qualified leads,
                  drastically reducing their reliance on referrals.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="sticky top-28 p-7 sm:p-8 bg-gradient-to-br from-[#1A1A1B]/90 via-[#131315] to-[#0E0E0F] border border-[#F7F5F0]/12 rounded-3xl">
              <h3 className="text-[10px] font-bold text-[#C8A464] uppercase tracking-widest mb-6">
                Services Deployed
              </h3>
              <ul className="flex flex-col gap-3.5 text-sm sm:text-base text-[#F7F5F0]/85">
                <li className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#C2496B]" />
                  Digital Strategy
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#C2496B]" />
                  Conversion Web Design
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#C2496B]" />
                  CRM Automation
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-2 h-2 rounded-full bg-[#C2496B]" />
                  Workflow Automation
                </li>
              </ul>

              <div className="mt-10">
                <Link
                  href="/book"
                  className="inline-flex items-center justify-center gap-2 w-full py-4 text-center bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/15 text-[#F7F5F0] text-xs uppercase tracking-widest font-bold rounded-full hover:from-[#d15275] hover:to-[#C8A464] transition-all shadow-[0_0_24px_rgba(194,73,107,0.35)]"
                >
                  <span>Build Your System</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FinalCTA />
      <Footer />
    </main>
  );
}
