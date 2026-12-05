import Navbar from '@/components/home/Navbar';
import Footer from '@/components/home/Footer';
import FinalCTA from '@/components/home/FinalCTA';
import FeaturedWork from '@/components/work/FeaturedWork';
import SelectedProjects from '@/components/work/SelectedProjects';
import WorkArchive from '@/components/work/WorkArchive';

import { getProjects } from '@/lib/data/fetchWork';

export const metadata = {
  title: 'Work | Case Studies & Deployments',
  description:
    'Explore the custom CRMs and automated workflows we have engineered for service-based businesses.',
};

export const dynamic = 'force-dynamic';

export default async function WorkPage() {
  const projects = await getProjects();

  const featured = projects.length > 0 ? projects[0] : null;
  const selected = projects.length > 1 ? projects.slice(1, 4) : [];
  const archive = projects;

  return (
    <main className="relative w-full bg-[#0E0E0F] text-[#F7F5F0] antialiased font-sans selection:bg-[#C2496B] selection:text-[#F7F5F0] overflow-x-hidden">
      <Navbar />

      {/* Main Headline & Intro */}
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

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B]/85 border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B] animate-pulse" />
            <span>CASE STUDIES</span>
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-medium tracking-tighter leading-[1.05] mb-6">
            Proof of <span className="text-[#C2496B]">performance.</span>
          </h1>
          <p className="text-base sm:text-xl text-[#F7F5F0]/65 font-light leading-relaxed max-w-2xl mx-auto">
            We don&apos;t measure success by how pretty a website is. We measure it by hours saved,
            manual tasks eliminated, and revenue generated. Explore our recent deployments below.
          </p>
        </div>
      </section>

      {featured && <FeaturedWork project={featured} />}
      {selected.length > 0 && <SelectedProjects projects={selected} />}

      {projects.length === 0 && (
        <section className="py-32 text-center text-[#F7F5F0]/50 font-light border-b border-[#F7F5F0]/10">
          <p>No published case studies available yet.</p>
        </section>
      )}

      {archive.length > 0 && <WorkArchive projects={archive} />}

      <FinalCTA />
      <Footer />
    </main>
  );
}
