import React from 'react';
import SectionHeader from './SectionHeader';

const IDENTITY_FACTS = [
  { key: 'ROLE', value: 'Backend & Systems Developer', color: 'text-[#EDEDED]' },
  { key: 'EDU', value: 'B.Tech @ IIIT Kota (2024 → 2028)', color: 'text-[#659AD2]' },
  { key: 'CORE', value: 'Go · C++ · PostgreSQL · Docker · Node.js', color: 'text-[#00ADD8]' },
  { key: 'FOCUS', value: 'Distributed Systems & Clean APIs', color: 'text-[#47A248]' },
];

const Hero = () => {
  return (
    <section
      id="about"
      data-motion="hero-reveal"
      className="relative w-full flex flex-col items-start justify-center"
    >
      <div data-cinema-inner className="w-full flex flex-col items-start justify-center">
      <SectionHeader id="01" title="IDENTITY" />

      <div className="relative w-full grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 md:gap-8 lg:gap-12 items-center mt-0.5">
        {/* MAIN FOCUS: Who I Am & What I Do */}
        <div className="sm:col-span-8 flex flex-col relative z-10 w-full min-w-0">
          <div className="inline-flex items-center gap-2 font-mono text-[#00ADD8] tracking-[0.16em] sm:tracking-[0.2em] text-[10px] sm:text-xs mb-1.5 sm:mb-2 uppercase">
            <span className="w-1.5 h-1.5 bg-[#47A248] animate-pulse" />
            <span>{'>'} IDENTITY // HASSAN KHAN</span>
          </div>

          <h1
            data-motion="split-line-mask"
            className="text-[clamp(1.55rem,3.4vw,3.15rem)] font-bold tracking-tight text-[#EDEDED] mb-2 sm:mb-3 lg:mb-4 leading-[1.12] sm:leading-[1.15] pb-0.5 font-sans"
          >
            Hassan Khan — Backend & Systems Engineer
          </h1>

          <p className="text-[#6E737D] max-w-2xl mb-2.5 sm:mb-3 lg:mb-4 text-xs sm:text-[13px] lg:text-[15px] leading-relaxed font-sans line-clamp-3 sm:line-clamp-4 lg:line-clamp-none">
            I design and engineer reliable backend services, containerized code execution engines, and real-time distributed applications. Currently pursuing B.Tech at IIIT Kota, focused on performance, concurrency, and clean system architecture.
          </p>

          {/* Compact Identity Readout Card */}
          <div className="grid grid-cols-2 gap-px bg-[#222222] border border-[#222222] mb-3 sm:mb-3.5 lg:mb-4 max-w-2xl font-mono text-[10px] sm:text-[11px] lg:text-xs relative">
            {IDENTITY_FACTS.map((fact) => (
              <div
                key={fact.key}
                className="bg-[#0E0E11] px-2.5 py-2 sm:px-3 sm:py-2 lg:px-4 lg:py-2.5 flex flex-col gap-0.5"
              >
                <span className="text-[#6E737D] text-[9px] sm:text-[10px] tracking-widest">{fact.key}</span>
                <span className={`${fact.color} leading-snug`}>{fact.value}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 sm:gap-2 md:gap-3 lg:gap-4">
            {/* Primary CTA */}
            <a
              data-motion="magnetic-cta"
              data-magnetic-strength="0.28"
              href={import.meta.env.VITE_RESUME_URL || 'https://drive.google.com/drive/folders/1AM7hbKpgnRILRU9rrylsw-efN-24JPTe?usp=sharing'}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1.5 sm:px-3 sm:py-2 md:px-4 lg:px-5 lg:py-2.5 border border-[#00ADD8]/60 bg-[#0E0E11] text-[#EDEDED] font-mono text-[10px] sm:text-[11px] lg:text-sm flex items-center gap-1.5 group cursor-pointer interactive-node transition-colors hover:border-[#00ADD8] hover:text-[#00ADD8] hover:shadow-[0_0_12px_rgba(0,173,216,0.22)] active:scale-95 whitespace-nowrap"
            >
              [ VIEW RESUME ↗ ]
            </a>

            {/* Secondary CTAs */}
            <a
              data-motion="magnetic-cta"
              data-magnetic-strength="0.18"
              href={import.meta.env.VITE_GITHUB_URL || 'https://github.com/Hassan-code1'}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1.5 sm:px-3 sm:py-2 md:px-4 lg:px-5 lg:py-2.5 border border-[#222222] bg-transparent text-[#6E737D] font-mono text-[10px] sm:text-[11px] lg:text-sm flex items-center gap-1.5 group cursor-pointer transition-colors hover:border-[#00ADD8] hover:text-[#00ADD8] hover:shadow-[0_0_10px_rgba(0,173,216,0.1)] active:scale-95 whitespace-nowrap"
            >
              [ GITHUB ↗ ]
            </a>
            <a
              data-motion="magnetic-cta"
              data-magnetic-strength="0.18"
              href={import.meta.env.VITE_LINKEDIN_URL || 'https://www.linkedin.com/in/hassansindhi/'}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1.5 sm:px-3 sm:py-2 md:px-4 lg:px-5 lg:py-2.5 border border-[#222222] bg-transparent text-[#6E737D] font-mono text-[10px] sm:text-[11px] lg:text-sm flex items-center gap-1.5 group cursor-pointer transition-colors hover:border-[#00ADD8] hover:text-[#00ADD8] hover:shadow-[0_0_10px_rgba(0,173,216,0.1)] active:scale-95 whitespace-nowrap"
            >
              [ LINKEDIN ↗ ]
            </a>
          </div>
        </div>

        {/* SUPPORTING VISUAL: Portrait Photo */}
        <div
          data-motion-part="hero-tilt"
          className="hidden sm:flex sm:col-span-4 w-full aspect-[4/5] max-h-[min(56dvh,400px)] items-center justify-center border border-[#222222] bg-[#0E0E11] relative overflow-hidden group"
        >
          <img
            src="/HeroPortrait.png"
            alt="Hassan Khan portrait"
            loading="eager"
            fetchPriority="high"
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {/* Subtle dark cyber-minimalist vignette so portrait blends with #050505 */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/70 via-transparent to-[#050505]/20 pointer-events-none" />
          <div className="absolute top-3 left-3 font-mono text-[10px] text-[#EDEDED]/90 bg-[#050505]/65 backdrop-blur-sm border border-[#222222] px-2 py-0.5 tracking-widest z-10 pointer-events-none">
            NODE // HASSAN_KHAN
          </div>
          <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-[#00ADD8] pointer-events-none z-10" />
          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-[#00ADD8] pointer-events-none z-10" />
        </div>
      </div>
      </div>
    </section>
  );
};

export default Hero;
