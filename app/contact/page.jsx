'use client';

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/home/Navbar';
import Footer from '@/components/home/Footer';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';

export default function ContactPage() {
  const [status, setStatus] = useState('idle');

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus('submitting');
    setTimeout(() => setStatus('success'), 1000);
  };

  return (
    <div className="min-h-screen bg-[#0E0E0F] text-[#F7F5F0] font-sans flex flex-col overflow-x-hidden">
      <Navbar />

      <main className="relative flex-1 flex flex-col items-center justify-center pt-32 sm:pt-40 pb-20 sm:pb-28 px-5 sm:px-8 overflow-hidden">
        {/* Topographic Contour Wave Background */}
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
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-[#C2496B]/15 blur-[130px] rounded-full" />
        </div>

        <div className="max-w-xl w-full relative z-10">
          <div className="text-center mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1A1A1B]/85 border border-[#F7F5F0]/15 text-[10px] uppercase tracking-widest font-bold text-[#C8A464] mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C2496B] animate-pulse" />
              <span>CONTACT US</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-medium tracking-tighter text-[#F7F5F0] mb-4">
              Get in <span className="text-[#C2496B]">Touch</span>
            </h1>
            <p className="text-base sm:text-lg text-[#F7F5F0]/65 font-light">
              Have a general inquiry? Send us a message and we&apos;ll get back to you shortly.
              For project inquiries, please{' '}
              <Link
                href="/book"
                className="text-[#C2496B] underline underline-offset-4 font-medium hover:text-[#C8A464] transition-colors"
              >
                book a consultation
              </Link>
              .
            </p>
          </div>

          <div className="bg-gradient-to-br from-[#1A1A1B]/90 via-[#131315] to-[#0E0E0F] p-6 sm:p-10 border border-[#F7F5F0]/12 rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
            {status === 'success' ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-[#C2496B]/15 border border-[#C2496B]/30 text-[#C2496B] rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-medium text-[#F7F5F0] mb-2">Message Sent</h3>
                <p className="text-[#F7F5F0]/65 font-light">
                  Thank you for reaching out. We will get back to you within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest font-bold text-[#F7F5F0]/70">
                      First Name
                    </label>
                    <input
                      required
                      type="text"
                      className="w-full bg-[#0E0E0F]/80 border border-[#F7F5F0]/15 rounded-2xl px-4 py-3 text-[#F7F5F0] focus:outline-none focus:border-[#C2496B] transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs uppercase tracking-widest font-bold text-[#F7F5F0]/70">
                      Last Name
                    </label>
                    <input
                      required
                      type="text"
                      className="w-full bg-[#0E0E0F]/80 border border-[#F7F5F0]/15 rounded-2xl px-4 py-3 text-[#F7F5F0] focus:outline-none focus:border-[#C2496B] transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest font-bold text-[#F7F5F0]/70">
                    Work Email
                  </label>
                  <input
                    required
                    type="email"
                    className="w-full bg-[#0E0E0F]/80 border border-[#F7F5F0]/15 rounded-2xl px-4 py-3 text-[#F7F5F0] focus:outline-none focus:border-[#C2496B] transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest font-bold text-[#F7F5F0]/70">
                    Company
                  </label>
                  <input
                    required
                    type="text"
                    className="w-full bg-[#0E0E0F]/80 border border-[#F7F5F0]/15 rounded-2xl px-4 py-3 text-[#F7F5F0] focus:outline-none focus:border-[#C2496B] transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest font-bold text-[#F7F5F0]/70">
                    Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    className="w-full bg-[#0E0E0F]/80 border border-[#F7F5F0]/15 rounded-2xl px-4 py-3 text-[#F7F5F0] focus:outline-none focus:border-[#C2496B] transition-all resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#C2496B] to-[#9B2F4E] border border-[#F7F5F0]/15 hover:from-[#d15275] hover:to-[#C8A464] text-[#F7F5F0] font-bold text-xs uppercase tracking-widest py-4 rounded-full transition-all disabled:opacity-70 shadow-[0_0_24px_rgba(194,73,107,0.35)] cursor-pointer"
                >
                  <span>{status === 'submitting' ? 'Sending...' : 'Send Message'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
