import Navbar from '@/components/home/Navbar';
import Footer from '@/components/home/Footer';
import Link from 'next/link';
import {
  CheckCircle2,
  ArrowUpRight,
  MessageCircle,
  Search,
  MonitorPlay,
  Wrench,
  Rocket,
} from 'lucide-react';

export const metadata = {
  title: 'Thank You | Wellmade Digital',
  description: 'Your booking has been received.',
};

const nextSteps = [
  { icon: MessageCircle, title: '1. WhatsApp Confirmation', desc: 'We confirm your slot on WhatsApp.' },
  { icon: Search, title: '2. Understand Business', desc: 'We map your workflow & leaks.' },
  { icon: MonitorPlay, title: '3. Live Demo', desc: 'We showcase our custom CRMs.' },
  { icon: Wrench, title: '4. Setup Solutions', desc: 'We define problems & architecture.' },
  { icon: Rocket, title: '5. Work Begins', desc: 'Engineering & deployment starts.' },
];

export default function ThankYouPage() {
  return (
    <main className="relative w-full bg-[#0E0E0F] text-[#F7F5F0] min-h-screen flex flex-col antialiased font-sans selection:bg-[#C2496B] selection:text-[#F7F5F0] overflow-x-hidden">
      <Navbar />

      <div className="flex-1 flex flex-col items-center justify-center pt-32 sm:pt-40 pb-20 px-5 sm:px-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <svg
            className="w-full h-full opacity-[0.1]"
            viewBox="0 0 1440 700"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <path
              d="M-100 180C220 60 520 340 840 200C1160 60 1320 260 1540 160"
              stroke="#F7F5F0"
              strokeWidth="1"
            />
            <path
              d="M-100 280C260 160 560 440 880 300C1200 160 1360 360 1540 260"
              stroke="#C2496B"
              strokeWidth="1.2"
            />
          </svg>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] bg-[#C2496B]/15 blur-[130px] rounded-full" />
        </div>

        <div className="relative z-10 max-w-3xl w-full mx-auto border border-[#F7F5F0]/12 bg-gradient-to-br from-[#1A1A1B]/90 via-[#131315] to-[#0E0E0F] p-8 sm:p-14 rounded-3xl backdrop-blur-xl shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#C2496B]/15 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-[#C2496B]/30">
            <CheckCircle2 className="w-9 h-9 text-[#C2496B]" />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0E0E0F]/80 border border-[#F7F5F0]/12 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>BOOKING RECEIVED</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-medium tracking-tighter mb-4 text-[#F7F5F0]">
            Meeting <span className="text-[#C2496B]">Requested.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#F7F5F0]/70 font-light leading-relaxed mb-8 max-w-xl mx-auto">
            Thank you for booking! We will confirm your time slot directly on{' '}
            <strong className="text-[#F7F5F0] font-medium">WhatsApp</strong> and prepare a live
            demo tailored to your business.
          </p>

          {/* 5-Step Mini Roadmap */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-left mb-10">
            {nextSteps.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.title}
                  className="p-3.5 rounded-2xl bg-[#0E0E0F]/70 border border-[#F7F5F0]/10"
                >
                  <Icon className="w-4 h-4 text-[#C2496B] mb-2" />
                  <div className="text-xs font-semibold text-[#F7F5F0] mb-1">{s.title}</div>
                  <div className="text-[11px] text-[#F7F5F0]/55 leading-snug">{s.desc}</div>
                </div>
              );
            })}
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/15 hover:from-[#d15275] hover:to-[#C8A464] text-[#F7F5F0] px-8 py-4 rounded-full font-bold text-xs tracking-widest uppercase transition-all shadow-[0_0_24px_rgba(194,73,107,0.35)]"
          >
            <span>Return to Homepage</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <Footer />
    </main>
  );
}
