import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createLenisBridge, NOOMO_TOKENS, noomoCurtainEase } from '../../noomo-motion-blueprint.js';
import { CHAPTER_STOPS, progressToScrollY } from '../motion/cinemaConfig';
import { initCinemaDirector } from '../motion/cinemaDirector';

gsap.registerPlugin(ScrollTrigger);

const MotionContext = createContext({
  cinemaMode: false,
  lenis: null,
  activeChapter: '01_IDENTITY',
  skillsProgressRef: { current: 0 },
  refresh: () => {},
  pauseScroll: () => {},
  resumeScroll: () => {},
  scrollTo: () => false,
  registerCinemaElements: () => {},
});

export function MotionProvider({ children }) {
  const [cinemaMode, setCinemaMode] = useState(false);
  const [activeChapter, setActiveChapter] = useState('01_IDENTITY');
  const [lenisInstance, setLenisInstance] = useState(null);

  const lenisBridgeRef = useRef(null);
  const directorRef = useRef(null);
  const skillsProgressRef = useRef(0);
  const cinemaElsRef = useRef({ trackEl: null, stageEl: null });

  // Detect desktop + motion preference
  useEffect(() => {
    const mqDesktop = window.matchMedia(NOOMO_TOKENS.media.isDesktop);
    const mqReduced = window.matchMedia(NOOMO_TOKENS.media.reduceMotion);
    const update = () => setCinemaMode(mqDesktop.matches && !mqReduced.matches);
    update();
    mqDesktop.addEventListener('change', update);
    mqReduced.addEventListener('change', update);
    return () => {
      mqDesktop.removeEventListener('change', update);
      mqReduced.removeEventListener('change', update);
    };
  }, []);

  // Preloader curtain wipe (exact Noomo sigmoid curve, 1.2s) — StrictMode safe
  useEffect(() => {
    const el = document.querySelector('[data-motion="preloader-curtain"]');
    if (!el) return;

    if (window.matchMedia(NOOMO_TOKENS.media.reduceMotion).matches) {
      gsap.set(el, { display: 'none', pointerEvents: 'none', autoAlpha: 0 });
      return;
    }

    let tween = null;
    const timer = setTimeout(() => {
      lenisBridgeRef.current?.lenis?.stop();
      tween = gsap.fromTo(
        el,
        { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' },
        {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
          duration: NOOMO_TOKENS.durations.curtain,
          ease: noomoCurtainEase,
          onComplete: () => {
            gsap.set(el, { pointerEvents: 'none', display: 'none' });
            lenisBridgeRef.current?.lenis?.start();
            ScrollTrigger.refresh();
          },
        }
      );
    }, 280);

    return () => {
      clearTimeout(timer);
      tween?.kill();
    };
  }, []);

  // Mount Lenis smooth scroll + CinemaDirector on desktop
  useEffect(() => {
    if (!cinemaMode) {
      setLenisInstance(null);
      return;
    }

    const bridge = createLenisBridge({
      duration: 1.1,
      wheelMultiplier: 1.1,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisBridgeRef.current = bridge;
    setLenisInstance(bridge.lenis);

    const mountDirector = () => {
      const { trackEl, stageEl } = cinemaElsRef.current;
      if (!trackEl || !stageEl) return;
      directorRef.current?.destroy();
      directorRef.current = initCinemaDirector({
        trackEl,
        stageEl,
        onActiveChapterChange: (label) => setActiveChapter(label),
        onSkillsProgress: (sp) => {
          skillsProgressRef.current = sp;
        },
      });
      ScrollTrigger.refresh();
    };

    const rafId = requestAnimationFrame(mountDirector);

    // Subtle magnetic CTA micro-interactions on desktop fine pointer
    const finePointer = window.matchMedia(NOOMO_TOKENS.media.finePointer).matches;
    const magCleanups = [];
    if (finePointer) {
      document.querySelectorAll('[data-motion="magnetic-cta"]').forEach((btn) => {
        const strength = Number.parseFloat(btn.getAttribute('data-magnetic-strength') || '0.25');
        const xTo = gsap.quickTo(btn, 'x', { duration: 0.3, ease: 'power2.out' });
        const yTo = gsap.quickTo(btn, 'y', { duration: 0.3, ease: 'power2.out' });
        const onMove = (e) => {
          const r = btn.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * strength);
          yTo((e.clientY - (r.top + r.height / 2)) * strength);
        };
        const onLeave = () => {
          gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: 'power2.out', clearProps: 'transform' });
        };
        btn.addEventListener('pointermove', onMove, { passive: true });
        btn.addEventListener('pointerleave', onLeave);
        magCleanups.push(() => {
          btn.removeEventListener('pointermove', onMove);
          btn.removeEventListener('pointerleave', onLeave);
        });
      });
    }

    // Directional underline links
    const ulCleanups = [];
    if (finePointer) {
      document.querySelectorAll('[data-motion="underline-link"]').forEach((link) => {
        const line = link.querySelector('[data-motion-line]');
        if (!line) return;
        gsap.set(line, { xPercent: -101 });
        const onEnter = () => gsap.fromTo(line, { xPercent: -101 }, { xPercent: 0, duration: 0.3, ease: 'power2.inOut', overwrite: 'auto' });
        const onLeave = () => gsap.to(line, { xPercent: 101, duration: 0.3, ease: 'power2.inOut', overwrite: 'auto' });
        link.addEventListener('pointerenter', onEnter);
        link.addEventListener('pointerleave', onLeave);
        ulCleanups.push(() => {
          link.removeEventListener('pointerenter', onEnter);
          link.removeEventListener('pointerleave', onLeave);
        });
      });
    }

    // Hairlines draw cleanly on mount inside cinema stage
    document.querySelectorAll('[data-motion="hairline-draw"]').forEach((line) => {
      gsap.set(line, { scaleX: 1, transformOrigin: 'center center' });
    });

    // Scroll cue bobbing arrow + fade out as user scrolls past Hero
    const cue = document.querySelector('[data-motion="scroll-cue"]');
    const cueArrow = cue?.querySelector('[data-motion-part="cue-arrow"]');
    let cueTween = null;
    if (cueArrow) {
      cueTween = gsap.to(cueArrow, { y: 8, duration: 1, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }
    const onCueScroll = () => {
      if (!cue) return;
      const p = window.scrollY / Math.max(1, window.innerHeight);
      cue.style.opacity = p > 0.7 ? '0' : String(Math.max(0, 1 - p * 1.4));
    };
    window.addEventListener('scroll', onCueScroll, { passive: true });
    onCueScroll();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onCueScroll);
      cueTween?.kill();
      magCleanups.forEach((fn) => fn());
      ulCleanups.forEach((fn) => fn());
      directorRef.current?.destroy();
      directorRef.current = null;
      bridge.destroy();
      lenisBridgeRef.current = null;
      setLenisInstance(null);
    };
  }, [cinemaMode]);

  const registerCinemaElements = useCallback((trackEl, stageEl) => {
    cinemaElsRef.current = { trackEl, stageEl };
  }, []);

  const refresh = useCallback(() => {
    requestAnimationFrame(() => {
      directorRef.current?.refresh?.();
      ScrollTrigger.refresh();
    });
  }, []);

  const pauseScroll = useCallback(() => {
    lenisBridgeRef.current?.lenis?.stop();
  }, []);

  const resumeScroll = useCallback(() => {
    lenisBridgeRef.current?.lenis?.start();
  }, []);

  const scrollTo = useCallback(
    (id) => {
      if (cinemaMode && Object.prototype.hasOwnProperty.call(CHAPTER_STOPS, id)) {
        const y = progressToScrollY(CHAPTER_STOPS[id]);
        if (lenisBridgeRef.current?.lenis) {
          lenisBridgeRef.current.lenis.scrollTo(y, {
            duration: 1.45,
            easing: NOOMO_TOKENS.lenis.easing,
          });
        } else {
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
        return true;
      }

      const el = document.getElementById(id);
      if (!el) return false;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return true;
    },
    [cinemaMode]
  );

  return (
    <MotionContext.Provider
      value={{
        cinemaMode,
        lenis: lenisInstance,
        activeChapter,
        skillsProgressRef,
        refresh,
        pauseScroll,
        resumeScroll,
        scrollTo,
        registerCinemaElements,
      }}
    >
      {children}
    </MotionContext.Provider>
  );
}

export function useMotion() {
  return useContext(MotionContext);
}
