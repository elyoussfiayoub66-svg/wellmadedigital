'use client';
import { Suspense, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { Canvas } from '@react-three/fiber';
import Final3D from './3d/Final3D';
import { ArrowUpRight } from 'lucide-react';

const emptySubscribe = () => () => {};

export default function FinalCTA() {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <section className="relative py-24 sm:py-32 md:py-40 bg-[#0E0E0F] text-[#F7F5F0] min-h-[70vh] sm:min-h-[85vh] flex flex-col items-center justify-center overflow-hidden">
      {/* Subtle abstract W line */}
      <div className="absolute inset-0 pointer-events-none opacity-45 z-0">
        {mounted && (
          <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 10] }}>
            <Suspense fallback={null}>
              <Final3D />
            </Suspense>
          </Canvas>
        )}
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1A1A1B]/80 border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-6 sm:mb-8">
          <span className="w-2 h-2 rounded-full bg-[#C2496B] animate-pulse" />
          <span>Ready When You Are</span>
        </div>

        <h2 className="text-4xl sm:text-6xl md:text-7xl lg:text-[7.5rem] font-medium tracking-tighter leading-[1.0] mb-6 sm:mb-8">
          LET&apos;S MAKE <br /> SOMETHING <br />{' '}
          <span className="text-[#C2496B]">WELL MADE.</span>
        </h2>

        <p className="text-base sm:text-xl md:text-2xl text-[#F7F5F0]/60 max-w-2xl mx-auto font-light mb-10 sm:mb-14">
          Have a project in mind? Let&apos;s talk about what you&apos;re building.
        </p>

        <Link
          href="/book"
          className="inline-flex items-center justify-center gap-2.5 px-9 sm:px-11 py-4 sm:py-5 rounded-full text-xs sm:text-sm uppercase tracking-widest font-bold text-[#F7F5F0] bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/15 hover:from-[#d15275] hover:to-[#C8A464] transition-all shadow-[0_0_32px_rgba(194,73,107,0.4)] group"
        >
          <span>Start a Project</span>
          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </Link>
      </div>
    </section>
  );
}
