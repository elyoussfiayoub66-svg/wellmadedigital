import Link from 'next/link';
import { ArrowUpRight, TrendingUp } from 'lucide-react';

export default function Work({ projects }) {
  const recentProjects = projects?.slice(0, 4) || [];

  return (
    <section
      id="work"
      className="relative bg-[#0E0E0F] py-20 sm:py-28 md:py-32 px-5 sm:px-8 md:px-12 border-b border-[#F7F5F0]/10"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 md:mb-20 gap-6 sm:gap-8">
          <div className="md:w-2/3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#C8A464]/10 border border-[#C8A464]/25 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-6">
              WHAT WE BUILD
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tighter text-[#F7F5F0] leading-[1.08] mb-4 sm:mb-6">
              We don&apos;t build features.
              <br />
              <span className="text-[#C2496B]">We build outcomes.</span>
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-[#F7F5F0]/60 font-light leading-relaxed max-w-2xl">
              Every system, dashboard, and website we deploy is measured by the hours of manual
              labor it eliminates and the direct revenue it generates.
            </p>
          </div>
          <Link
            href="/work"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A1A1B] border border-[#F7F5F0]/15 hover:border-[#C2496B] text-xs font-bold uppercase tracking-widest text-[#F7F5F0] transition-all shrink-0 self-start md:self-auto"
          >
            <span>View All Work</span>
            <ArrowUpRight className="w-4 h-4 text-[#C2496B]" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {recentProjects.map((project) => (
            <Link
              key={project.id}
              href={`/work/${project.id}`}
              className="group block relative overflow-hidden rounded-3xl bg-[#1A1A1B]/50 border border-[#F7F5F0]/10 hover:border-[#C2496B]/50 transition-all duration-300"
            >
              <div className="aspect-video w-full overflow-hidden relative">
                {project.image ? (
                  <img
                    src={project.image}
                    alt={project.name}
                    className="w-full h-full object-cover md:grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full bg-[#1A1A1B] flex items-center justify-center text-[#F7F5F0]/20">
                    No Image
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E0F] via-[#0E0E0F]/20 to-transparent opacity-85" />

                {project.category && (
                  <div className="absolute top-4 left-4">
                    <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full bg-[#0E0E0F]/80 backdrop-blur-md border border-[#F7F5F0]/15 text-[#F7F5F0]">
                      {project.category}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-6 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-medium text-[#F7F5F0] mb-2.5 group-hover:text-[#C2496B] transition-colors">
                  {project.name}
                </h3>
                <p className="text-[#F7F5F0]/60 font-light text-sm line-clamp-2">
                  {project.description}
                </p>
                <div className="mt-5 pt-5 border-t border-[#F7F5F0]/10 flex items-center justify-between text-xs font-bold text-[#C8A464] uppercase tracking-wider">
                  <span className="inline-flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Read Case Study
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#F7F5F0]/50 group-hover:text-[#C2496B] transition-colors" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
