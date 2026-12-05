import Navbar from '@/components/home/Navbar';
import Footer from '@/components/home/Footer';
import FinalCTA from '@/components/home/FinalCTA';

export const metadata = {
  title: 'Process | How We Work',
  description:
    'What happens after you contact us? Discover our 6-step engineering methodology: Discovery, Planning, Design, Build, Launch, and Improve.',
};

const processSteps = [
  {
    name: 'Discovery Meeting',
    tag: 'Audit',
    desc: "We don't pitch. We listen. In our first meeting, we dissect your current operational bottlenecks, review your software stack, and calculate exactly how much time and money manual tasks are costing you.",
  },
  {
    name: 'Planning & Architecture',
    tag: 'Blueprint',
    desc: 'If we determine we can help, we map out the entire data flow. We decide which databases to use (usually PostgreSQL), what APIs need to be connected, and outline the exact logic for your automated workflows.',
  },
  {
    name: 'UI/UX Design',
    tag: 'Interface',
    desc: 'We design the interfaces your team and your clients will actually use. We focus on obsessive minimalism—removing every unnecessary click so that adoption rates are 100%.',
  },
  {
    name: 'Engineering & Build',
    tag: 'Development',
    desc: 'Our engineers write the code. We build custom front-ends in Next.js, configure secure Supabase backends, and rig up Zapier/Make automations to connect your legacy tools.',
  },
  {
    name: 'Launch & Training',
    tag: 'Deployment',
    desc: "We deploy the system to your live domain. But we don't just hand over the keys—we actively train your team on how to use their new CRM or dashboard until they are entirely comfortable.",
  },
  {
    name: 'Iterate & Improve',
    tag: 'Scale',
    desc: 'A system is never truly finished. We monitor how your team uses the tools and make data-driven tweaks to ensure it scales perfectly as your business volume grows.',
  },
];

export default function ProcessPage() {
  return (
    <main className="relative w-full bg-[#0E0E0F] text-[#F7F5F0] antialiased font-sans selection:bg-[#C2496B] selection:text-[#F7F5F0] overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 sm:pt-44 pb-16 sm:pb-24 px-5 sm:px-8 md:px-12 border-b border-[#F7F5F0]/10 text-center overflow-hidden">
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

        <div className="max-w-4xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B]/85 border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B] animate-pulse" />
            <span>OUR METHODOLOGY</span>
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-medium tracking-tighter leading-[1.05] mb-6">
            What happens after you <span className="text-[#C2496B]">contact us?</span>
          </h1>
          <p className="text-base sm:text-xl text-[#F7F5F0]/65 font-light leading-relaxed max-w-2xl mx-auto">
            Building enterprise-grade systems requires extreme discipline. Here is our exact 6-step
            blueprint for taking your business from operational chaos to automated precision.
          </p>
        </div>
      </section>

      {/* The 6 Steps */}
      <section className="py-20 sm:py-28 px-5 sm:px-8 md:px-12 max-w-5xl mx-auto">
        <div className="space-y-8 sm:space-y-10">
          {processSteps.map((step, i) => (
            <div
              key={i}
              className="group rounded-3xl bg-gradient-to-br from-[#1A1A1B]/85 via-[#131315] to-[#0E0E0F] border border-[#F7F5F0]/12 hover:border-[#C2496B]/50 p-6 sm:p-10 transition-all flex flex-col md:flex-row gap-6 md:gap-12 items-start"
            >
              <div className="flex items-center gap-4 md:w-1/4 shrink-0">
                <div className="text-4xl sm:text-6xl font-bold leading-none tracking-tighter text-[#F7F5F0]/15 group-hover:text-[#C2496B]/60 transition-colors">
                  0{i + 1}
                </div>
                <span className="px-3 py-1 rounded-full bg-[#C2496B]/15 border border-[#C2496B]/30 text-[10px] font-bold uppercase tracking-widest text-[#C2496B]">
                  {step.tag}
                </span>
              </div>

              <div className="md:w-3/4">
                <h2 className="text-2xl sm:text-3xl font-medium tracking-tighter text-[#F7F5F0] mb-3">
                  {step.name}
                </h2>
                <p className="text-sm sm:text-lg text-[#F7F5F0]/65 font-light leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* What to Expect */}
      <section className="py-20 sm:py-28 px-5 sm:px-8 md:px-12 bg-[#121214]/70 border-y border-[#F7F5F0]/10">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B] border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-5">
            GUARANTEES
          </div>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-tighter mb-12 text-[#F7F5F0]">
            What you can <span className="text-[#C2496B]">expect.</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-left">
            <div className="p-7 sm:p-8 border border-[#F7F5F0]/12 rounded-3xl bg-[#0E0E0F]/80">
              <h3 className="text-xl font-medium mb-3 text-[#F7F5F0]">Radical Honesty</h3>
              <p className="text-[#F7F5F0]/60 font-light text-sm leading-relaxed">
                If we audit your business and realize you just need a $20 Zapier account instead of
                a custom $15k CRM, we will tell you.
              </p>
            </div>
            <div className="p-7 sm:p-8 border border-[#F7F5F0]/12 rounded-3xl bg-[#0E0E0F]/80">
              <h3 className="text-xl font-medium mb-3 text-[#F7F5F0]">Zero Jargon</h3>
              <p className="text-[#F7F5F0]/60 font-light text-sm leading-relaxed">
                We speak in terms of business impact. We don&apos;t hide behind confusing technical
                acronyms. We explain exactly what we are building and why.
              </p>
            </div>
            <div className="p-7 sm:p-8 border border-[#F7F5F0]/12 rounded-3xl bg-[#0E0E0F]/80">
              <h3 className="text-xl font-medium mb-3 text-[#F7F5F0]">Total Ownership</h3>
              <p className="text-[#F7F5F0]/60 font-light text-sm leading-relaxed">
                Once the build is complete and paid for, you own the IP. No holding your data
                hostage. No mandatory monthly maintenance fees.
              </p>
            </div>
          </div>
        </div>
      </section>

      <FinalCTA />
      <Footer />
    </main>
  );
}
