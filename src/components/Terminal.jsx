import React, { useState, useRef, useEffect, useCallback, lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, X } from 'lucide-react';
import SectionHeader from './SectionHeader';
import { useMotion } from '../context/MotionContext';

const SkillStackGame = lazy(() => import('./SkillStackGame'));

const TUTOR_COMMANDS = ['help', 'about', 'projects', 'play skillstack'];

const Terminal = () => {
  const {
    scrollTo: lenisScrollTo,
    pauseScroll,
    resumeScroll,
    cinemaMode,
    terminalSettled,
  } = useMotion();
  const [showGame, setShowGame] = useState(false);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([
    { type: 'system', text: 'TERMINAL_SESSION initialized.' },
    { type: 'system', text: "Type 'help' to list available commands." }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [tutorDismissed, setTutorDismissed] = useState(false);
  const [showTutor, setShowTutor] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(false);

  const sectionRef = useRef(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, isProcessing]);

  // Fallback visibility detection when cinema mode is off (e.g., prefers-reduced-motion)
  useEffect(() => {
    if (cinemaMode || !sectionRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsSectionVisible(entry.isIntersecting && entry.intersectionRatio >= 0.55),
      { threshold: [0, 0.55, 0.85] }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [cinemaMode]);

  const isSettled = cinemaMode ? terminalSettled : isSectionVisible;

  // Reveal the input tutor smoothly right after the terminal settles
  useEffect(() => {
    if (!isSettled || tutorDismissed || showGame) {
      setShowTutor(false);
      return;
    }

    const timer = setTimeout(() => {
      setShowTutor(true);
    }, 220);

    return () => clearTimeout(timer);
  }, [isSettled, tutorDismissed, showGame]);

  const dismissTutor = useCallback(() => {
    setTutorDismissed(true);
    setShowTutor(false);
  }, []);

  const simulateFetch = useCallback(async (target, linkText, url) => {
    setIsProcessing(true);
    setHistory(prev => [...prev, { type: 'system', text: `[INFO] Resolving route to ${target}...` }]);
    
    await new Promise(resolve => setTimeout(resolve, 300));
    setHistory(prev => [...prev, { type: 'system', text: `[OK] Connection established.` }]);
    
    await new Promise(resolve => setTimeout(resolve, 300));
    setHistory(prev => [...prev, { 
      type: 'link', 
      text: `[ OPEN ${linkText} ]`,
      url: url
    }]);
    setIsProcessing(false);
    
    // Auto-open in new tab after a brief delay
    setTimeout(() => {
      window.open(url, '_blank');
    }, 500);
  }, []);

  useEffect(() => {
    if (showGame) pauseScroll();
    else resumeScroll();
  }, [showGame, pauseScroll, resumeScroll]);

  const scrollToSection = useCallback(async (id, name) => {
    setIsProcessing(true);
    setHistory(prev => [...prev, { type: 'system', text: `[INFO] Locating module: ${name}...` }]);
    
    await new Promise(resolve => setTimeout(resolve, 400));
    const found = lenisScrollTo(id);
    if (found) {
      setHistory(prev => [...prev, { type: 'system', text: `[OK] Navigated to ${name}.` }]);
    } else {
      setHistory(prev => [...prev, { type: 'system', text: `[ERR] Module ${name} not found in DOM.` }]);
    }
    setIsProcessing(false);
  }, [lenisScrollTo]);

  const executeCommand = useCallback(async (rawCmd) => {
    const cmd = rawCmd.trim();
    if (!cmd || isProcessing) return;

    dismissTutor();
    setInput('');
    setCommandHistory(prev => [...prev, cmd]);
    setHistoryIndex(-1);

    setHistory(prev => [...prev, { type: 'user', text: `root@hassan:~$ ${cmd}` }]);

    const normalizedCmd = cmd.toLowerCase();

    switch (normalizedCmd) {
      case 'help':
        setHistory(prev => [...prev,
          { type: 'system', text: 'AVAILABLE COMMANDS:' },
          { type: 'system', text: '  help            list commands' },
          { type: 'system', text: '  about           display profile' },
          { type: 'system', text: '  resume          open resume' },
          { type: 'system', text: '  github          open GitHub' },
          { type: 'system', text: '  linkedin        open LinkedIn' },
          { type: 'system', text: '  leetcode        open LeetCode' },
          { type: 'system', text: '  projects        inspect projects' },
          { type: 'system', text: '  skills          inspect dependency graph' },
          { type: 'system', text: '  education       inspect education' },
          { type: 'system', text: '  contact         open contact' },
          { type: 'system', text: '  clear           clear terminal' },
          { type: 'system', text: '  play skillstack launch game' }
        ]);
        break;
      case 'about':
        setHistory(prev => [...prev,
          { type: 'system', text: 'Hassan Khan | Backend & Systems Developer' },
          { type: 'system', text: 'Specializing in high-performance backends, distributed systems, and clean architecture.' }
        ]);
        break;
      case 'resume':
      case 'get resume':
        await simulateFetch('Resume', 'RESUME', import.meta.env.VITE_RESUME_URL);
        break;
      case 'github':
      case 'get github':
        await simulateFetch('GitHub', 'GITHUB', import.meta.env.VITE_GITHUB_URL);
        break;
      case 'linkedin':
      case 'get linkedin':
        await simulateFetch('LinkedIn', 'LINKEDIN', import.meta.env.VITE_LINKEDIN_URL);
        break;
      case 'leetcode':
      case 'get leetcode':
        await simulateFetch('LeetCode', 'LEETCODE', import.meta.env.VITE_LEETCODE_URL);
        break;
      case 'projects':
        await scrollToSection('projects', 'ARCHITECTURE_NODES');
        break;
      case 'skills':
        await scrollToSection('skills', 'SYSTEM_DEPENDENCIES');
        break;
      case 'education':
        await scrollToSection('education', 'EDUCATION_NODES');
        break;
      case 'contact':
        await scrollToSection('contact', 'CONTACT_NODE');
        break;
      case 'clear':
        setHistory([]);
        break;
      case 'play skillstack':
        setHistory(prev => [...prev, { type: 'system', text: 'Initiating Skill Stack sequence...' }]);
        setTimeout(() => setShowGame(true), 600);
        break;
      default:
        setHistory(prev => [...prev, { type: 'system', text: `[ERR] command not found: ${cmd}` }, { type: 'system', text: "Type 'help' to list available commands." }]);
    }
  }, [dismissTutor, isProcessing, scrollToSection, simulateFetch]);

  const handleTutorCommand = (cmd) => {
    dismissTutor();
    inputRef.current?.focus();
    executeCommand(cmd);
  };

  const handleKeyDown = async (e) => {
    if (e.key === 'Escape' && showTutor) {
      e.preventDefault();
      dismissTutor();
      return;
    }

    if (e.key === 'l' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      setHistory([]);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.key === 'Enter' && input.trim() && !isProcessing) {
      await executeCommand(input);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="terminal"
      className="w-full flex flex-col"
    >
      <div data-cinema-inner className="w-full flex flex-col h-[min(60dvh,560px)] sm:h-[min(66dvh,580px)] min-h-[290px] sm:min-h-[400px] max-h-[600px]">
      <SectionHeader id="04" title="TERMINAL_SESSION" />
      
      <div 
        className="flex-1 bg-[#0E0E11] border border-[#222222] p-3 md:p-4 font-mono text-[13px] md:text-sm flex flex-col relative group overflow-hidden cursor-text shadow-xl shadow-[#050505]/50"
        onClick={() => inputRef.current && inputRef.current.focus()}
      >
        {showGame && (
          <div className="absolute inset-0 z-20 bg-[#050505] flex flex-col">
            <button 
              onClick={() => setShowGame(false)}
              className="absolute top-2 right-2 z-50 px-2 py-1 border border-[#222222] text-[#6E737D] hover:text-[#DC2626] hover:border-[#DC2626] transition-colors bg-[#050505] text-[10px]"
            >
              [ EXIT_GAME ]
            </button>
            <div className="flex-1 w-full flex items-center justify-center p-4">
              <Suspense
                fallback={
                  <div className="font-mono text-xs text-[#6E737D]">
                    LOADING_SKILLSTACK_ENGINE...
                  </div>
                }
              >
                <SkillStackGame />
              </Suspense>
            </div>
          </div>
        )}

        {/* Subtle dimming overlay behind the tutor so the prompt bar becomes the clear focal point */}
        <AnimatePresence>
          {showTutor && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 z-10 bg-[#050505]/35 pointer-events-none"
              aria-hidden="true"
            />
          )}
        </AnimatePresence>

        <div data-motion-tag className="hidden sm:block absolute top-2 right-4 text-[10px] text-[#6E737D] opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity pointer-events-none">
          <span className="hidden md:inline">● ● ●</span> TERMINAL / SESSION
        </div>

        <div
          ref={scrollRef}
          onWheel={(e) => {
            const el = scrollRef.current;
            if (!el) return;
            const hasOverflow = el.scrollHeight > el.clientHeight + 1;
            if (!hasOverflow) return;
            const atTop = el.scrollTop <= 0;
            const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
            const scrollingUp = e.deltaY < 0;
            const scrollingDown = e.deltaY > 0;
            // Only keep wheel inside Terminal when there is real overflow in that direction;
            // otherwise let Lenis scroll the page freely (zero scroll freeze!).
            if ((scrollingUp && !atTop) || (scrollingDown && !atBottom)) {
              e.stopPropagation();
            }
          }}
          className="flex-1 overflow-x-hidden overflow-y-auto terminal-scrollbar mb-2 flex flex-col gap-1 pr-2"
        >
          {history.map((line, i) => (
            <div key={i} className="mb-1 break-words">
              {line.type === 'user' && <span className="text-[#EDEDED]">{line.text}</span>}
              {line.type === 'system' && <span className="text-[#6E737D] whitespace-pre-wrap">{line.text}</span>}
              {line.type === 'link' && (
                <a 
                  href={line.url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-block mt-2 px-4 py-2 border border-[#222222] bg-[#050505] text-[#00ADD8] hover:bg-[#00ADD8] hover:text-[#050505] transition-colors"
                >
                  {line.text}
                </a>
              )}
            </div>
          ))}
          {isProcessing && (
            <div className="text-[#47A248] animate-pulse">_</div>
          )}
        </div>
        
        <div
          data-motion-tag
          className={`relative z-20 flex gap-2 items-center text-[#EDEDED] mt-1 transition-all duration-300 ${
            showTutor
              ? 'border border-[#00ADD8]/70 bg-[#050505] px-2.5 -mx-1 py-2.5 shadow-[0_0_24px_rgba(0,173,216,0.2)]'
              : 'border-t border-[#222222] pt-3'
          }`}
        >
          {/* Floating Telemetry Input Tutor anchored directly above the prompt bar */}
          <AnimatePresence>
            {showTutor && (
              <motion.div
                role="dialog"
                aria-label="Terminal input guide"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-full left-0 mb-3 w-[min(100%,440px)] bg-[#0E0E11]/95 backdrop-blur-sm border border-[#222222] border-l-2 border-l-[#00ADD8] p-3 sm:p-3.5 shadow-[0_12px_36px_rgba(0,0,0,0.65)] cursor-default"
              >
                {/* Corner reticle ticks */}
                <span className="pointer-events-none absolute -top-px -right-px w-2.5 h-2.5 border-t border-r border-[#00ADD8]/70" />
                <span className="pointer-events-none absolute -bottom-px -right-px w-2.5 h-2.5 border-b border-r border-[#00ADD8]/70" />

                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 text-[10px] tracking-[0.18em] uppercase">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full bg-[#00ADD8] opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 bg-[#00ADD8]" />
                    </span>
                    <span className="text-[#00ADD8] font-semibold">[INPUT_GUIDE]</span>
                    <span className="text-[#6E737D] hidden sm:inline">TYPE_HERE</span>
                  </div>
                  <button
                    type="button"
                    onClick={dismissTutor}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-[#222222] text-[10px] text-[#6E737D] hover:text-[#EDEDED] hover:border-[#00ADD8]/60 transition-colors cursor-pointer"
                    aria-label="Dismiss terminal guide"
                  >
                    <span className="hidden sm:inline">ESC</span>
                    <X size={11} strokeWidth={2} />
                  </button>
                </div>

                <p className="text-[11px] sm:text-xs text-[#EDEDED]/90 leading-relaxed mb-2.5">
                  Click the prompt below and type a command, or select one to execute:
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  {TUTOR_COMMANDS.map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => handleTutorCommand(cmd)}
                      className="px-2 py-1 border border-[#222222] bg-[#050505] text-[11px] text-[#EDEDED] hover:border-[#00ADD8] hover:text-[#00ADD8] transition-colors cursor-pointer"
                    >
                      <span className="text-[#00ADD8] mr-1">$</span>
                      {cmd}
                    </button>
                  ))}
                </div>

                {/* Animated downward pointer aimed straight at the typing area after root@hassan:~$ */}
                <motion.div
                  aria-hidden="true"
                  animate={{ y: [0, 3, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute -bottom-[17px] left-[138px] sm:left-[150px] flex flex-col items-center text-[#00ADD8]"
                >
                  <ArrowDown size={14} strokeWidth={2} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {showTutor && (
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 bottom-0 w-[2px] bg-[#00ADD8] animate-pulse"
            />
          )}

          <span className="text-[#00ADD8] whitespace-nowrap">root@hassan:~$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onFocus={() => {
              if (showTutor) dismissTutor();
            }}
            onChange={(e) => {
              if (showTutor) dismissTutor();
              setInput(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            disabled={isProcessing}
            className="flex-1 bg-transparent border-none outline-none text-[16px] md:text-sm font-mono focus:ring-0 disabled:opacity-50 min-w-0 placeholder:text-[#6E737D]"
            autoComplete="off"
            spellCheck="false"
            autoCorrect="off"
            autoCapitalize="off"
            aria-label="Terminal Input"
            placeholder={
              isProcessing
                ? 'PROCESSING...'
                : showTutor
                  ? "type 'help' + Enter..."
                  : ''
            }
          />
        </div>
      </div>
      </div>
    </section>
  );
};

export default Terminal;
