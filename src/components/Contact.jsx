import React, { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useMotion } from '../context/MotionContext';

const FOOTER_LINKS = [
  { label: 'HOME', id: 'about' },
  { label: 'WORK', id: 'projects' },
  { label: 'STACK', id: 'skills' },
  { label: 'TERMINAL', id: 'terminal' },
  { label: 'EDUCATION', id: 'education' },
];

function formatISTTime() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return new Date().toTimeString().slice(0, 8);
  }
}

function CornerSquares() {
  const cls = 'absolute w-2 h-2 bg-[#00ADD8] pointer-events-none z-20';
  return (
    <>
      <span className={`${cls} -top-1 -left-1`} aria-hidden="true" />
      <span className={`${cls} -top-1 -right-1`} aria-hidden="true" />
      <span className={`${cls} -bottom-1 -left-1`} aria-hidden="true" />
      <span className={`${cls} -bottom-1 -right-1`} aria-hidden="true" />
    </>
  );
}

const Contact = () => {
  const { scrollTo, cinemaMode } = useMotion();
  const [clock, setClock] = useState(() => formatISTTime());

  useEffect(() => {
    const id = setInterval(() => setClock(formatISTTime()), 1000);
    return () => clearInterval(id);
  }, []);

  const email = import.meta.env.VITE_EMAIL || 'hk747p@gmail.com';
  const github = import.meta.env.VITE_GITHUB_URL || 'https://github.com/Hassan-code1';
  const linkedin = import.meta.env.VITE_LINKEDIN_URL || 'https://www.linkedin.com/in/hassansindhi/';
  const resume =
    import.meta.env.VITE_RESUME_URL ||
    'https://drive.google.com/drive/folders/1AM7hbKpgnRILRU9rrylsw-efN-24JPTe?usp=sharing';

  const contactItems = [
    { label: 'EMAIL', href: `mailto:${email}` },
    { label: 'GITHUB', href: github, external: true },
    { label: 'LINKEDIN', href: linkedin, external: true },
    { label: 'RESUME', href: resume, external: true },
  ];

  return (
    <section
      id="contact"
      className={`relative w-full flex flex-col items-center justify-center bg-transparent ${
        cinemaMode ? 'h-full px-4 sm:px-6 pt-[62px] sm:pt-[72px] pb-[118px] sm:pb-[136px]' : 'py-8'
      }`}
    >
      {/* Centered high-contrast card (matches velizardelyanov.dev footer layout) */}
      <div className="relative z-10 w-full max-w-[380px] sm:max-w-[420px] bg-[#EDEDED] text-[#050505] border border-[#050505]/20 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        <CornerSquares />

        {/* Panel 1: Intro */}
        <div className="p-3.5 sm:p-5 md:p-6">
          <div className="font-mono text-[10px] tracking-[0.2em] text-[#050505]/55 mb-1">
            [06] // CONTACT_NODE
          </div>
          <h2 className="font-sans font-bold tracking-tight text-2xl sm:text-3xl md:text-[2.15rem] leading-[1.05] text-[#050505]">
            Let&apos;s build
            <br />
            something
            <br />
            together!
          </h2>
          <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#050505]/70 mt-3">
            BACKEND &amp; SYSTEMS ENGINEER.
          </p>
        </div>

        {/* Panel 2: Links */}
        <div className="p-3.5 sm:p-5 md:p-6 border-t border-[#050505]/25 flex flex-col gap-1.5 sm:gap-2.5">
          <h3 className="font-sans font-bold text-base text-[#050505]">Links</h3>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[11px] font-medium tracking-wider">
            {FOOTER_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className="text-[#050505]/80 hover:text-[#007B9E] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Panel 3: Contact */}
        <div className="p-3.5 sm:p-5 md:p-6 border-t border-[#050505]/25 flex flex-col gap-1.5 sm:gap-2.5">
          <h3 className="font-sans font-bold text-base text-[#050505]">Contact</h3>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[11px] font-medium tracking-wider">
            {contactItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                className="inline-flex items-center gap-0.5 text-[#050505]/85 hover:text-[#007B9E] transition-colors cursor-pointer"
              >
                <span>{item.label}</span>
                <ArrowUpRight size={11} />
              </a>
            ))}
          </div>
        </div>

        {/* Panel 4: Location + Live Clock */}
        <div className="p-3.5 sm:p-5 md:p-6 border-t border-[#050505]/25 flex flex-col gap-1 sm:gap-1.5">
          <h3 className="font-sans font-bold text-base text-[#050505]">Location</h3>
          <div className="flex items-center justify-between gap-3 font-mono text-[11px] tracking-wider text-[#050505]/75">
            <span>JODHPUR / KOTA, INDIA</span>
            <span className="tabular-nums text-[#050505] font-semibold">
              {clock} (IST)
            </span>
          </div>
        </div>
      </div>

      {/* Bottom-docked availability marquee strip (sits cleanly above ActionDock in cinema mode) */}
      <div
        className={`w-full overflow-hidden border-y border-[#222222] bg-[#050505]/70 backdrop-blur-[2px] py-1 sm:py-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.16em] sm:tracking-[0.18em] uppercase ${
          cinemaMode ? 'absolute left-0 right-0 bottom-[84px] sm:bottom-[104px]' : 'mt-10'
        }`}
      >
        <div className="work-ticker-track">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="inline-flex items-center gap-3 pr-5 whitespace-nowrap text-[#EDEDED]/85">
              <span className="w-1.5 h-1.5 bg-[#00ADD8] inline-block" aria-hidden="true" />
              <span>
                AVAILABILITY: <strong className="text-[#00ADD8]">OPEN FOR OPPORTUNITIES</strong>
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Contact;
