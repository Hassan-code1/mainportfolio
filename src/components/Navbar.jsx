import React, { useState, useEffect } from 'react';
import { useMotion } from '../context/MotionContext';

const navItems = [
  { id: 'about', label: 'IDENTITY', short: 'ABOUT' },
  { id: 'terminal', label: 'SESSION', short: 'TERM' },
  { id: 'education', label: 'NODES', short: 'EDU' },
  { id: 'projects', label: 'WORK', short: 'WORK' },
  { id: 'skills', label: 'DEPENDENCIES', short: 'STACK' },
  { id: 'logs', label: 'LOGS', short: 'LOGS' },
  { id: 'contact', label: 'CONTACT', short: 'PING' },
];

const BOOT_TIME = new Date('2026-09-04T00:00:00Z').getTime();

const Navbar = ({ onNavigateHome = null, isProjectsPage = false }) => {
  const { scrollTo: lenisScrollTo, activeChapter, cinemaMode } = useMotion();
  const [uptime, setUptime] = useState(() => Math.floor((Date.now() - BOOT_TIME) / 1000));
  const [localActiveSection, setLocalActiveSection] = useState('01_IDENTITY');
  const [isOpen, setIsOpen] = useState(false);

  const activeSection = cinemaMode ? activeChapter : localActiveSection;

  useEffect(() => {
    // Real uptime calculation
    const interval = setInterval(() => {
      setUptime(Math.floor((Date.now() - BOOT_TIME) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (cinemaMode) return;

    const sections = [
      { id: 'about', name: '01_IDENTITY' },
      { id: 'terminal', name: '02_TERMINAL_SESSION' },
      { id: 'education', name: '03_EDUCATION_NODES' },
      { id: 'projects', name: '04_ARCHITECTURE_NODES' },
      { id: 'skills', name: '05_SYSTEM_DEPENDENCIES' },
      { id: 'logs', name: '06_LIVE_SERVER_LOGS' },
      { id: 'contact', name: '07_CONTACT_NODE' },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const section = sections.find((s) => s.id === entry.target.id);
            if (section) setLocalActiveSection(section.name);
          }
        });
      },
      { threshold: 0.4 }
    );

    sections.forEach((section) => {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [cinemaMode]);

  const formatUptime = (seconds) => {
    const y = Math.floor(seconds / (86400 * 365));
    const d = Math.floor((seconds % (86400 * 365)) / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    
    if (y > 0) {
      return `${y}Y ${d}D ${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${d}D ${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const scrollTo = (id) => {
    if (isProjectsPage && onNavigateHome) {
      onNavigateHome(id);
      setIsOpen(false);
      return;
    }
    lenisScrollTo(id);
    setIsOpen(false);
  };

  return (
    <nav
      data-motion="header-autohide"
      className="fixed top-0 left-0 right-0 z-50 font-mono text-[10px] md:text-xs uppercase tracking-wider text-[#6E737D] pointer-events-none"
    >
      <div
        data-motion-part="header-inner"
        className="w-full bg-[#050505]/90 backdrop-blur-md border-b border-[#222222] px-6 py-3 pointer-events-auto relative"
      >
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
        
        {/* LEFT — SYS.ONLINE acts as Home / Identity link */}
        <button
          type="button"
          onClick={() => scrollTo('about')}
          aria-label="Go to Identity / Home section"
          className="flex items-center gap-2 shrink-0 cursor-pointer group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#00ADD8] rounded-sm"
        >
          <span className="w-2 h-2 bg-[#47A248] animate-pulse"></span>
          <span className="text-[#47A248] font-bold tracking-tight group-hover:text-[#00ADD8] transition-colors">
            SYS.ONLINE
          </span>
        </button>
        
        {/* CENTER (Extra-wide Desktop) */}
        <div className="hidden xl:flex items-center gap-4 border border-[#222222] px-3 py-1.5 bg-[#0E0E11] transition-colors shrink-0 whitespace-nowrap">
          <div className="flex items-center gap-1.5">
            <span className="text-[#00ADD8]">NODE:</span>
            <span className="text-[#EDEDED]">PORTFOLIO</span>
          </div>
          <div className="w-px h-3 bg-[#222222]"></div>
          <div className="flex items-center gap-1.5">
            <span className="text-[#6E737D]">UPTIME:</span>
            <span className="text-[#EDEDED] tabular-nums">{formatUptime(uptime)}</span>
          </div>
          <div className="w-px h-3 bg-[#222222]"></div>
          <div className="flex items-center gap-1.5 min-w-[155px]">
            <span className="text-[#6E737D]">MOD:</span>
            <span className="text-[#EDEDED] truncate">{activeSection}</span>
          </div>
        </div>

        {/* RIGHT (Desktop) */}
        <div className="hidden lg:flex items-center gap-3 xl:gap-4 shrink-0">
          {navItems.map((item, i) => {
            const isActive = activeSection.startsWith(String(i + 1).padStart(2, '0'));
            return (
            <button 
              key={item.id} 
              data-motion="underline-link"
              onClick={() => scrollTo(item.id)}
              className={`relative overflow-hidden py-1 transition-colors cursor-crosshair group whitespace-nowrap ${
                isActive ? 'text-[#00ADD8]' : 'text-[#6E737D] hover:text-[#00ADD8]'
              }`}
            >
              <span className={`${isActive ? 'opacity-100' : 'opacity-50'} mr-1 group-hover:opacity-100 transition-opacity`}>[{String(i + 1).padStart(2, '0')}]</span>
              {item.short}
              <span
                data-motion-line
                aria-hidden="true"
                className="block absolute left-0 right-0 bottom-0 h-px bg-[#00ADD8]"
              />
            </button>
            );
          })}
        </div>

        {/* MOBILE MENU TOGGLE */}
        <div className="lg:hidden">
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="text-[#EDEDED] border border-[#222222] px-3 py-1 hover:border-[#00ADD8] hover:text-[#00ADD8] transition-colors"
          >
            [ MENU ]
          </button>
        </div>
      </div>

      {/* MOBILE MENU DROPDOWN */}
      {isOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-[#0E0E11] border-b border-[#222222] flex flex-col p-4 gap-4 shadow-xl">
          <div className="flex flex-col gap-2 border-b border-[#222222] pb-4">
            <div className="flex justify-between"><span>NODE:</span><span className="text-[#EDEDED]">PORTFOLIO</span></div>
            <div className="flex justify-between"><span>UPTIME:</span><span className="text-[#EDEDED]">{formatUptime(uptime)}</span></div>
            <div className="flex justify-between"><span>MODULE:</span><span className="text-[#EDEDED] truncate max-w-[200px] text-right">{activeSection}</span></div>
          </div>
          <div className="flex flex-col gap-4 pt-2">
            {navItems.map((item, i) => (
              <button 
                key={item.id} 
                onClick={() => scrollTo(item.id)}
                className="text-left text-[#EDEDED] hover:text-[#00ADD8] transition-colors"
              >
                <span className="text-[#6E737D] mr-2">[{String(i + 1).padStart(2, '0')}]</span> {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
      </div>
    </nav>
  );
};

export default Navbar;
