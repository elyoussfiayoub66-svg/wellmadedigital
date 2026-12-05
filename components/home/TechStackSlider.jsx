'use client';
import { motion } from 'framer-motion';

const technologies = [
  { name: 'React', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg' },
  { name: 'Next.js', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg' },
  { name: 'PostgreSQL', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg' },
  { name: 'Supabase', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg' },
  { name: 'Node.js', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg' },
  { name: 'Tailwind CSS', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg' },
  { name: 'Python', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg' },
  { name: 'GraphQL', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/graphql/graphql-plain.svg' },
  { name: 'AWS', logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/amazonwebservices/amazonwebservices-original-wordmark.svg' },
  { name: 'Vercel', logo: 'https://assets.vercel.com/image/upload/v1588805858/repositories/vercel/logo.png' }
];

export default function TechStackSlider() {
  return (
    <section className="py-8 sm:py-10 bg-[#0E0E0F] border-b border-[#F7F5F0]/10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 md:px-12 mb-5 sm:mb-6">
        <p className="text-[10px] uppercase tracking-widest font-bold text-[#F7F5F0]/50 text-center">
          Powered by Enterprise-Grade Technology
        </p>
      </div>

      <div className="relative flex overflow-hidden">
        {/* Gradient Masks for smooth fade on edges */}
        <div className="absolute top-0 left-0 w-12 sm:w-28 h-full bg-gradient-to-r from-[#0E0E0F] to-transparent z-10 pointer-events-none" />
        <div className="absolute top-0 right-0 w-12 sm:w-28 h-full bg-gradient-to-l from-[#0E0E0F] to-transparent z-10 pointer-events-none" />

        <motion.div
          className="flex whitespace-nowrap items-center gap-4 sm:gap-6 px-4"
          animate={{ x: ['0%', '-50%'] }}
          transition={{ repeat: Infinity, ease: 'linear', duration: 28 }}
        >
          {[...technologies, ...technologies, ...technologies].map((tech, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-4 sm:px-5 py-2.5 rounded-full bg-[#1A1A1B]/70 border border-[#F7F5F0]/10 opacity-75 hover:opacity-100 hover:border-[#C2496B]/40 transition-all shrink-0"
            >
              <img
                src={tech.logo}
                alt={tech.name}
                className="h-5 sm:h-6 w-auto object-contain grayscale hover:grayscale-0 transition-all"
              />
              <span className="text-xs sm:text-sm text-[#F7F5F0]/85 font-medium">
                {tech.name}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
