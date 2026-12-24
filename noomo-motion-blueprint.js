/**
 * @file noomo-motion-blueprint.js
 * @description Reusable, design-system-agnostic GSAP 3 + ScrollTrigger + Lenis motion engine
 * extracted from live Chrome DevTools inspection of https://noomoagency.com/.
 *
 * ============================================================================
 * ANTIGRAVITY AGENT INTEGRATION GUIDE
 * ============================================================================
 * Attach this engine to ANY website WITHOUT editing that site's colors, fonts,
 * borders, shadows, spacing tokens, or layout CSS. It mutates ONLY GPU-composited
 * properties (`transform`, `opacity`, `clip-path`) and cleans up inline styles
 * on resize/destroy via `gsap.matchMedia()`.
 *
 * Quick Start (ES Module):
 *   import { initNoomoMotion } from './noomo-motion-blueprint.js';
 *   const motion = initNoomoMotion({ smooth: true, autoHidePreloader: true });
 *   // Call motion.refresh() after async DOM/CMS updates, or motion.destroy() on unmount.
 *
 * Recommended `data-motion` placement by section type (matching Noomo pacing):
 *   1. Preloader overlay        -> data-motion="preloader-curtain"
 *   2. Fixed/sticky header      -> data-motion="header-autohide"
 *                                  (optional inner wrapper: data-motion-part="header-inner")
 *   3. Hero section             -> data-motion="hero-reveal"
 *                                  (optional parallax/tilt layer: data-motion-part="hero-tilt")
 *                                  (optional subtitle: data-motion-part="hero-exit")
 *   4. Scroll cue / arrow       -> data-motion="scroll-cue"
 *                                  (optional: data-motion-part="cue-text", "cue-arrow")
 *   5. Display / statement h1-3 -> data-motion="split-line-mask"
 *                                  (optional: data-split-mode="lines" | "words")
 *   6. Pinned narrative / deck  -> data-motion="pin-story"
 *                                  (children: data-motion-step; optional data-motion-tag)
 *   7. Showcase / case card     -> data-motion="case-stage"
 *                                  (children: data-motion-media, data-motion-tag)
 *   8. Parallax media / graphic -> data-motion="scrub-parallax"
 *                                  (options: data-parallax-y, data-parallax-x,
 *                                            data-parallax-scale, data-parallax-rotate)
 *   9. Showreel / feature media -> data-motion="media-clip-reveal"
 *                                  (optional: data-motion-scrub="true"|"false")
 *  10. Testimonials arc row     -> data-motion="arc-cards"
 *                                  (children: data-motion-card)
 *  11. Awards / recognition     -> data-motion="award-stack"
 *                                  (children: data-motion-award, optional data-motion-badge)
 *  12. Card grids / features    -> data-motion="card-stagger"
 *                                  (children: data-motion-item; fallback: direct children)
 *  13. Divider rules            -> data-motion="hairline-draw"
 *                                  (optional: data-origin="center" | "left" | "right")
 *  14. List hover preview       -> data-motion="hover-follower"
 *                                  (child container: data-motion-follower with <img> slides)
 *  15. Accordion item / button  -> data-motion="accordion-item"
 *                                  (button: [data-motion-trigger], panel: [data-motion-panel])
 *  16. Primary CTA button       -> data-motion="magnetic-cta"
 *                                  (optional: data-magnetic-strength="0.28")
 *  17. Nav / editorial link     -> data-motion="underline-link"
 *                                  (optional child line element: data-motion-line)
 *  18. Ambient accent object    -> data-motion="idle-float"
 *                                  (optional: data-float-mode="bob" | "spin")
 *  19. Footer                   -> data-motion="footer-curtain"
 *                                  (optional children: data-motion-item, data-motion-part="footer-inner")
 *
 * Dependencies: `gsap` (>= 3.12), `gsap/ScrollTrigger`, `lenis` (>= 1.1).
 * Zero paid GSAP plugins required (custom ease & Bezier arc are pure JS).
 * ============================================================================
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/**
 * Exact cubic-bezier segment evaluator matching Noomo's CustomEase SVG path:
 * `M0,0 C0.282,0 0.364,0.53 0.446,0.676 0.522,0.812 0.606,1 1,1`
 * Pure JS — requires zero paid CustomEase plugin.
 */
const NOOMO_CURVE_SEGMENTS = [
  { p0: [0, 0], p1: [0.282, 0], p2: [0.364, 0.53], p3: [0.446, 0.676] },
  { p0: [0.446, 0.676], p1: [0.522, 0.812], p2: [0.606, 1], p3: [1, 1] },
];

function cubicCoord(t, p0, p1, p2, p3) {
  const mt = 1 - t;
  return (
    mt * mt * mt * p0 +
    3 * mt * mt * t * p1 +
    3 * mt * t * t * p2 +
    t * t * t * p3
  );
}

export function noomoCurtainEase(x) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const seg = x <= 0.446 ? NOOMO_CURVE_SEGMENTS[0] : NOOMO_CURVE_SEGMENTS[1];
  let lo = 0;
  let hi = 1;
  let t = 0.5;
  for (let i = 0; i < 14; i++) {
    t = (lo + hi) * 0.5;
    const cx = cubicCoord(t, seg.p0[0], seg.p1[0], seg.p2[0], seg.p3[0]);
    if (cx < x) lo = t;
    else hi = t;
  }
  return cubicCoord(t, seg.p0[1], seg.p1[1], seg.p2[1], seg.p3[1]);
}

/**
 * Exact quadratic Bezier point evaluator replicating Noomo's Testimonial arc:
 * `[{ x: 10, y: -4 }, { x: 3.2, y: -1 }, { x: -7, y: -4 }]`
 */
function quadBezier(t, p0, p1, p2) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

/**
 * Default timing & physics tokens extracted directly from live audit.
 */
export const NOOMO_TOKENS = {
  lenis: {
    duration: 1.5, // matches ScrollSmoother.smooth: 1.5
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1.0,
    syncTouch: false, // matches ScrollSmoother.smoothTouch: 0
    touchMultiplier: 1.0,
  },
  durations: {
    curtain: 1.2,
    header: 0.5,
    cueFade: 0.7,
    heroEnter: 0.4,
    heroDelay: 0.5,
    caseTags: 0.4,
    awardPop: 0.4,
    hairline: 0.6,
    reveal: 0.7,
    hoverFollower: 0.3,
    underline: 0.3,
    magnetic: 0.3,
    magneticReset: 0.5,
    slideInterval: 0.7,
    mobileReveal: 0.5,
  },
  staggers: {
    lines: 0.08,
    cards: 0.1,
    randomTags: { amount: 0, from: 'random' },
    footer: 0.08,
  },
  eases: {
    scrub: 'power2.inOut',
    reveal: 'power2.out',
    tags: 'power1.inOut',
    hairline: 'power1.out',
    follower: 'power1.out',
    float: 'sine.inOut',
    linear: 'none',
    curtain: noomoCurtainEase,
  },
  media: {
    isDesktop: '(min-width: 1025px)',
    isMobile: '(max-width: 1024px)',
    finePointer: '(hover: hover) and (pointer: fine)',
    reduceMotion: '(prefers-reduced-motion: reduce)',
  },
};

/**
 * Lightweight numeric attribute parser.
 */
function numAttr(el, name, fallback) {
  const raw = el.getAttribute(name);
  if (raw === null || raw === '') return fallback;
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * Self-contained vanilla JS text splitter (line or word mask wrapper).
 * Does NOT inject colors, fonts, or visual styles—only `overflow: hidden`
 * mask clipping and `display` layout needed for masked vertical reveals.
 *
 * @param {HTMLElement} el
 * @param {'lines'|'words'} [mode='lines']
 * @returns {{ lines: HTMLElement[], words: HTMLElement[], revert: () => void }}
 */
export function splitTextLines(el, mode = 'lines') {
  if (!el || el.dataset.noomoSplitOriginal !== undefined) {
    return { lines: [], words: [], revert: () => {} };
  }

  const originalHTML = el.innerHTML;
  const rawText = (el.textContent || '').replace(/\s+/g, ' ').trim();
  if (!rawText) {
    return { lines: [], words: [], revert: () => {} };
  }

  el.dataset.noomoSplitOriginal = originalHTML;
  el.textContent = '';

  const tokens = rawText.split(' ');
  const tempSpans = [];
  const frag = document.createDocumentFragment();

  tokens.forEach((word, idx) => {
    const span = document.createElement('span');
    span.textContent = word;
    span.style.display = 'inline-block';
    span.style.willChange = 'transform';
    frag.appendChild(span);
    tempSpans.push(span);
    if (idx < tokens.length - 1) {
      frag.appendChild(document.createTextNode(' '));
    }
  });
  el.appendChild(frag);

  const lines = [];
  const words = [];

  if (mode === 'words') {
    el.textContent = '';
    const wordFrag = document.createDocumentFragment();
    tokens.forEach((word, idx) => {
      const mask = document.createElement('span');
      mask.style.display = 'inline-block';
      mask.style.overflow = 'hidden';
      mask.style.verticalAlign = 'top';
      mask.setAttribute('data-noomo-mask', 'word');

      const inner = document.createElement('span');
      inner.textContent = word;
      inner.style.display = 'inline-block';
      inner.style.willChange = 'transform';
      inner.setAttribute('data-noomo-inner', 'word');

      mask.appendChild(inner);
      wordFrag.appendChild(mask);
      words.push(inner);

      if (idx < tokens.length - 1) {
        wordFrag.appendChild(document.createTextNode(' '));
      }
    });
    el.appendChild(wordFrag);
  } else {
    // Group word spans into visual lines using offsetTop delta tolerance
    const groups = [];
    let currentTop = null;
    let currentGroup = [];

    tempSpans.forEach((span) => {
      const top = Math.round(span.getBoundingClientRect().top);
      if (currentTop === null || Math.abs(top - currentTop) <= 4) {
        currentGroup.push(span.textContent);
        if (currentTop === null) currentTop = top;
      } else {
        groups.push(currentGroup.join(' '));
        currentGroup = [span.textContent];
        currentTop = top;
      }
    });
    if (currentGroup.length) groups.push(currentGroup.join(' '));

    el.textContent = '';
    const lineFrag = document.createDocumentFragment();
    groups.forEach((lineText) => {
      const mask = document.createElement('span');
      mask.style.display = 'block';
      mask.style.overflow = 'hidden';
      mask.setAttribute('data-noomo-mask', 'line');

      const inner = document.createElement('span');
      inner.textContent = lineText;
      inner.style.display = 'block';
      inner.style.willChange = 'transform';
      inner.setAttribute('data-noomo-inner', 'line');

      mask.appendChild(inner);
      lineFrag.appendChild(mask);
      lines.push(inner);
    });
    el.appendChild(lineFrag);
  }

  return {
    lines,
    words,
    revert: () => {
      if (el.dataset.noomoSplitOriginal !== undefined) {
        el.innerHTML = el.dataset.noomoSplitOriginal;
        delete el.dataset.noomoSplitOriginal;
      }
    },
  };
}

/**
 * Official Lenis + GSAP ScrollTrigger single-ticker bridge.
 */
export function createLenisBridge(options = {}) {
  const lenis = new Lenis({ ...NOOMO_TOKENS.lenis, ...options });
  const onScroll = () => ScrollTrigger.update();
  const onTick = (time) => lenis.raf(time * 1000);

  lenis.on('scroll', onScroll);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    destroy: () => {
      lenis.off('scroll', onScroll);
      gsap.ticker.remove(onTick);
      lenis.destroy();
    },
  };
}

/**
 * Initializes the complete Noomo motion blueprint across the provided root.
 *
 * @param {object} [options]
 * @param {Document|HTMLElement} [options.root=document] - Scope container
 * @param {boolean} [options.smooth=true] - Enable Lenis smooth scrolling on desktop
 * @param {object} [options.lenisOptions] - Custom Lenis overrides
 * @param {boolean} [options.autoHidePreloader=true] - Automatically wipe `[data-motion="preloader-curtain"]`
 * @param {number} [options.preloaderDelay=0.15] - Delay before preloader wipe (seconds)
 * @returns {{ refresh: () => void, destroy: () => void, hidePreloader: () => void, playCurtainClose: () => Promise<void>, playCurtainOpen: () => Promise<void>, lenis: Lenis|null }}
 */
export function initNoomoMotion(options = {}) {
  const {
    root = document,
    smooth = true,
    lenisOptions = {},
    autoHidePreloader = true,
    preloaderDelay = 0.15,
  } = options;

  const qAll = (selector) => Array.from(root.querySelectorAll(selector));
  const mm = gsap.matchMedia();
  const globalCleanups = [];
  let activeLenisBridge = null;
  let splitInstances = [];
  let resizeTimer = null;

  const clearSplits = () => {
    splitInstances.forEach((s) => s.revert());
    splitInstances = [];
  };

  /**
   * Programmatic Preloader Wipe (`polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)`)
   */
  const hidePreloader = () => {
    const el = root.querySelector('[data-motion="preloader-curtain"]');
    if (!el) return;
    if (window.matchMedia(NOOMO_TOKENS.media.reduceMotion).matches) {
      gsap.set(el, { display: 'none', pointerEvents: 'none', autoAlpha: 0 });
      return;
    }
    if (activeLenisBridge) activeLenisBridge.lenis.stop();
    gsap.fromTo(
      el,
      { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' },
      {
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
        duration: NOOMO_TOKENS.durations.curtain,
        ease: NOOMO_TOKENS.eases.curtain,
        onComplete: () => {
          gsap.set(el, { pointerEvents: 'none', display: 'none' });
          if (activeLenisBridge) activeLenisBridge.lenis.start();
          ScrollTrigger.refresh();
        },
      }
    );
  };

  /**
   * Programmatic SPA route transition curtain (close from bottom → open to top).
   */
  const playCurtainClose = () =>
    new Promise((resolve) => {
      const el = root.querySelector('[data-motion="route-curtain"]');
      if (!el || window.matchMedia(NOOMO_TOKENS.media.reduceMotion).matches) {
        resolve();
        return;
      }
      gsap.set(el, { pointerEvents: 'auto', display: 'block' });
      gsap.fromTo(
        el,
        { clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)' },
        {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
          duration: NOOMO_TOKENS.durations.curtain,
          ease: NOOMO_TOKENS.eases.curtain,
          onComplete: resolve,
        }
      );
    });

  const playCurtainOpen = () =>
    new Promise((resolve) => {
      const el = root.querySelector('[data-motion="route-curtain"]');
      if (!el || window.matchMedia(NOOMO_TOKENS.media.reduceMotion).matches) {
        resolve();
        return;
      }
      gsap.fromTo(
        el,
        { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)' },
        {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
          duration: NOOMO_TOKENS.durations.curtain,
          ease: NOOMO_TOKENS.eases.curtain,
          onComplete: () => {
            gsap.set(el, { pointerEvents: 'none' });
            resolve();
          },
        }
      );
    });

  /**
   * Shared: Header auto-hide on downward scroll (`header-autohide`).
   * Replicates `header.unactive .wrapper { transform: translateY(-104%); transition: 0.5s ease-in-out }`.
   */
  const bindHeaderAutoHide = (isReduced) => {
    const cleanups = [];
    qAll('[data-motion="header-autohide"]').forEach((header) => {
      const inner = header.querySelector('[data-motion-part="header-inner"]') || header;
      if (isReduced) {
        gsap.set(inner, { clearProps: 'transform' });
        return;
      }
      let lastY = window.scrollY;
      let delta = 0;
      let prevSampleY = null;
      let timer = null;
      let isHidden = false;

      const show = () => {
        if (!isHidden) return;
        isHidden = false;
        header.classList.remove('is-unactive');
        gsap.to(inner, {
          yPercent: 0,
          duration: NOOMO_TOKENS.durations.header,
          ease: NOOMO_TOKENS.eases.scrub,
          overwrite: 'auto',
        });
      };

      const hide = () => {
        if (isHidden) return;
        isHidden = true;
        header.classList.add('is-unactive');
        gsap.to(inner, {
          yPercent: -104,
          duration: NOOMO_TOKENS.durations.header,
          ease: NOOMO_TOKENS.eases.scrub,
          overwrite: 'auto',
        });
      };

      const onScroll = () => {
        const y = window.scrollY;
        if (prevSampleY !== null) delta = y - prevSampleY;
        prevSampleY = y;
        clearTimeout(timer);
        timer = setTimeout(() => {
          prevSampleY = null;
          delta = 0;
        }, 50);

        if (y <= 16 || y < lastY) show();
        else if (delta > 6 || y > 120) hide();
        lastY = y;
      };

      const onEnter = () => show();
      window.addEventListener('scroll', onScroll, { passive: true });
      header.addEventListener('pointerenter', onEnter);
      header.addEventListener('focusin', onEnter);

      cleanups.push(() => {
        clearTimeout(timer);
        window.removeEventListener('scroll', onScroll);
        header.removeEventListener('pointerenter', onEnter);
        header.removeEventListener('focusin', onEnter);
        header.classList.remove('is-unactive');
      });
    });
    return () => cleanups.forEach((fn) => fn());
  };

  /**
   * Shared: Accessible accordion height toggle refreshing ScrollTrigger on completion.
   */
  const bindAccordions = () => {
    const cleanups = [];
    qAll('[data-motion="accordion-item"]').forEach((item) => {
      const trigger = item.querySelector('[data-motion-trigger]');
      const panel = item.querySelector('[data-motion-panel]');
      if (!trigger || !panel) return;

      const onClick = () => {
        const expanded = trigger.getAttribute('aria-expanded') === 'true';
        const next = !expanded;
        trigger.setAttribute('aria-expanded', String(next));
        panel.setAttribute('aria-hidden', String(!next));
        item.classList.toggle('is-active', next);
        requestAnimationFrame(() => ScrollTrigger.refresh());
      };

      const onTransitionEnd = (e) => {
        if (e.target === panel && (e.propertyName === 'grid-template-rows' || e.propertyName === 'max-height' || e.propertyName === 'height')) {
          ScrollTrigger.refresh();
        }
      };

      trigger.addEventListener('click', onClick);
      panel.addEventListener('transitionend', onTransitionEnd);
      cleanups.push(() => {
        trigger.removeEventListener('click', onClick);
        panel.removeEventListener('transitionend', onTransitionEnd);
      });
    });
    return () => cleanups.forEach((fn) => fn());
  };

  /**
   * Shared: Masked line/word reveal (`split-line-mask`).
   * Pass `alreadyRevealed` on resize re-splits so headings already in/above viewport stay visible.
   */
  const bindSplitReveals = (isDesktop, isResize = false) => {
    const triggers = [];
    qAll('[data-motion="split-line-mask"]').forEach((el) => {
      const mode = el.getAttribute('data-split-mode') === 'words' ? 'words' : 'lines';
      const split = splitTextLines(el, mode);
      splitInstances.push(split);
      const targets = mode === 'words' ? split.words : split.lines;
      if (!targets.length) return;

      if (isResize && el.getBoundingClientRect().top < window.innerHeight * 0.92) {
        gsap.set(targets, { yPercent: 0, opacity: 1, clearProps: 'transform,willChange' });
        return;
      }

      const isHeroChild = !!el.closest('[data-motion="hero-reveal"]');
      const animVars = {
        yPercent: 0,
        opacity: 1,
        duration: isDesktop ? NOOMO_TOKENS.durations.reveal : NOOMO_TOKENS.durations.mobileReveal,
        stagger: NOOMO_TOKENS.staggers.lines,
        ease: NOOMO_TOKENS.eases.reveal,
        clearProps: 'transform,willChange',
      };

      if (isHeroChild) {
        const tween = gsap.fromTo(
          targets,
          { yPercent: 105, opacity: 0 },
          { ...animVars, delay: NOOMO_TOKENS.durations.heroDelay * 0.6 }
        );
        triggers.push(tween);
      } else {
        const tween = gsap.fromTo(
          targets,
          { yPercent: 105, opacity: 0 },
          {
            ...animVars,
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
        triggers.push(tween);
      }
    });
    return triggers;
  };

  /**
   * Main responsive & accessibility choreography block via `gsap.matchMedia()`.
   */
  mm.add(NOOMO_TOKENS.media, (context) => {
    const { isDesktop, isMobile, finePointer, reduceMotion } = context.conditions;
    const scopeCleanups = [];

    // ------------------------------------------------------------------
    // 1. Reduced-motion accessible fallback
    // ------------------------------------------------------------------
    if (reduceMotion) {
      scopeCleanups.push(bindHeaderAutoHide(true));
      scopeCleanups.push(bindAccordions());
      qAll('[data-motion]').forEach((el) => {
        const type = el.getAttribute('data-motion');
        if (type === 'preloader-curtain') {
          gsap.set(el, { display: 'none', autoAlpha: 0, pointerEvents: 'none' });
        } else if (type === 'hairline-draw') {
          gsap.set(el, { scaleX: 1, opacity: 1, clearProps: 'transform' });
        } else {
          gsap.set(el, { opacity: 1, visibility: 'visible', clearProps: 'transform,clipPath' });
        }
      });
      return () => scopeCleanups.forEach((fn) => fn());
    }

    // ------------------------------------------------------------------
    // 2. Smooth scroll engine (Desktop only, matches Noomo ScrollSmoother)
    // ------------------------------------------------------------------
    if (smooth && isDesktop) {
      activeLenisBridge = createLenisBridge(lenisOptions);
      scopeCleanups.push(() => {
        if (activeLenisBridge) {
          activeLenisBridge.destroy();
          activeLenisBridge = null;
        }
      });
    }

    scopeCleanups.push(bindHeaderAutoHide(false));
    scopeCleanups.push(bindAccordions());

    // ------------------------------------------------------------------
    // 3. Scroll Cue (`scroll-cue`)
    // ------------------------------------------------------------------
    qAll('[data-motion="scroll-cue"]').forEach((cue) => {
      const cueText = cue.querySelector('[data-motion-part="cue-text"]');
      const cueArrow = cue.querySelector('[data-motion-part="cue-arrow"]');

      if (cueArrow) {
        gsap.to(cueArrow, {
          y: 10,
          duration: 1,
          ease: NOOMO_TOKENS.eases.float,
          yoyo: true,
          repeat: -1,
        });
      }

      if (isDesktop) {
        if (cueText) {
          ScrollTrigger.create({
            trigger: document.body,
            start: 'top top',
            end: () => `${Math.min(window.innerWidth * 0.2, window.innerHeight * 0.2)} top`,
            once: true,
            onEnter: () =>
              gsap.to(cueText, {
                opacity: 0,
                duration: NOOMO_TOKENS.durations.cueFade,
                ease: NOOMO_TOKENS.eases.scrub,
                onComplete: () => gsap.set(cueText, { display: 'none' }),
              }),
          });
        }
        ScrollTrigger.create({
          trigger: document.body,
          start: () => `${Math.min(window.innerWidth * 1.8, window.innerHeight * 1.8)} top`,
          once: true,
          onEnter: () =>
            gsap.to(cue, {
              opacity: 0,
              duration: NOOMO_TOKENS.durations.cueFade,
              ease: NOOMO_TOKENS.eases.scrub,
              onComplete: () => gsap.set(cue, { display: 'none' }),
            }),
        });
      }
    });

    // ------------------------------------------------------------------
    // 4. Hero Stage (`hero-reveal`)
    // ------------------------------------------------------------------
    qAll('[data-motion="hero-reveal"]').forEach((hero) => {
      const tiltTarget = hero.querySelector('[data-motion-part="hero-tilt"]');
      const exitTarget = hero.querySelector('[data-motion-part="hero-exit"]') || hero;

      gsap.fromTo(
        hero,
        { opacity: 0 },
        {
          opacity: 1,
          duration: NOOMO_TOKENS.durations.heroEnter,
          delay: NOOMO_TOKENS.durations.heroDelay,
          ease: NOOMO_TOKENS.eases.reveal,
        }
      );

      if (isDesktop) {
        // Matches `.hero-text` scrub (`y: 0 -> 250px`, `0 -> 100vmin`, `power2.inOut`)
        gsap.to(exitTarget, {
          y: 250,
          ease: NOOMO_TOKENS.eases.scrub,
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: () => `+=${Math.min(window.innerWidth, window.innerHeight)}`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        // Subtle pointer tilt replicating `startTitle.svg` mousemove parallax
        if (tiltTarget && finePointer) {
          gsap.set(tiltTarget, { transformPerspective: 1000, transformStyle: 'preserve-3d' });
          const rotX = gsap.quickTo(tiltTarget, 'rotationX', { duration: 2, ease: 'power2.out' });
          const rotY = gsap.quickTo(tiltTarget, 'rotationY', { duration: 2, ease: 'power2.out' });

          const onMove = (e) => {
            const cx = window.innerWidth * 0.5;
            const cy = window.innerHeight * 0.5;
            const ny = (e.clientY - cy) / cy;
            const nx = -(e.clientX - cx) / cx;
            rotX((ny * 180) / Math.PI / 10);
            rotY((nx * 180) / Math.PI / 20);
          };

          window.addEventListener('pointermove', onMove, { passive: true });
          scopeCleanups.push(() => window.removeEventListener('pointermove', onMove));
        }
      }
    });

    // ------------------------------------------------------------------
    // 5. Masked Line/Word Headings (`split-line-mask`)
    // ------------------------------------------------------------------
    let splitTweens = bindSplitReveals(isDesktop, false);
    let prevSplitWidth = window.innerWidth;
    let splitResizeTimer = null;
    const onSplitResize = () => {
      clearTimeout(splitResizeTimer);
      splitResizeTimer = setTimeout(() => {
        const nextWidth = window.innerWidth;
        if (Math.abs(nextWidth - prevSplitWidth) > 12) {
          prevSplitWidth = nextWidth;
          splitTweens.forEach((tw) => {
            tw.scrollTrigger?.kill();
            tw.kill();
          });
          clearSplits();
          splitTweens = bindSplitReveals(nextWidth >= 1025, true);
        }
        ScrollTrigger.refresh();
      }, 180);
    };
    window.addEventListener('resize', onSplitResize, { passive: true });
    scopeCleanups.push(() => {
      clearTimeout(splitResizeTimer);
      window.removeEventListener('resize', onSplitResize);
      splitTweens.forEach((tw) => {
        tw.scrollTrigger?.kill();
        tw.kill();
      });
    });

    // ------------------------------------------------------------------
    // 6. Pinned Multi-Step Narrative (`pin-story`)
    // ------------------------------------------------------------------
    qAll('[data-motion="pin-story"]').forEach((section) => {
      const steps = Array.from(section.querySelectorAll('[data-motion-step]'));
      if (!steps.length) return;

      if (isMobile) {
        steps.forEach((step) => {
          gsap.fromTo(
            step,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: NOOMO_TOKENS.durations.mobileReveal,
              ease: NOOMO_TOKENS.eases.reveal,
              clearProps: 'transform',
              scrollTrigger: { trigger: step, start: 'top 85%', once: true },
            }
          );
        });
        return;
      }

      const stepDistance = numAttr(section, 'data-pin-step-vh', 120);
      const totalScroll = `${stepDistance * steps.length}vh`;

      steps.forEach((step, idx) => {
        gsap.set(step, {
          autoAlpha: idx === 0 ? 1 : 0,
          pointerEvents: idx === 0 ? 'auto' : 'none',
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: `+=${totalScroll}`,
          pin: true,
          pinSpacing: true,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      steps.forEach((step, idx) => {
        const media = step.querySelector('[data-motion-media]');
        const tags = step.querySelectorAll('[data-motion-tag]');
        const segStart = idx;

        if (idx > 0) {
          const prev = steps[idx - 1];
          tl.to(
            prev,
            {
              autoAlpha: 0,
              y: -36,
              pointerEvents: 'none',
              duration: 0.4,
              ease: NOOMO_TOKENS.eases.scrub,
            },
            segStart - 0.15
          ).fromTo(
            step,
            { autoAlpha: 0, y: 40, pointerEvents: 'none' },
            {
              autoAlpha: 1,
              y: 0,
              pointerEvents: 'auto',
              duration: 0.45,
              ease: NOOMO_TOKENS.eases.scrub,
            },
            segStart
          );
        }

        if (media) {
          tl.fromTo(
            media,
            { scale: 0.94, yPercent: 6 },
            { scale: 1.02, yPercent: -4, duration: 0.9, ease: NOOMO_TOKENS.eases.scrub },
            segStart
          );
        }

        if (tags.length) {
          tl.fromTo(
            tags,
            { opacity: 0 },
            {
              opacity: 1,
              duration: NOOMO_TOKENS.durations.caseTags,
              stagger: NOOMO_TOKENS.staggers.randomTags,
              ease: NOOMO_TOKENS.eases.tags,
            },
            segStart + 0.15
          );
        }
      });
    });

    // ------------------------------------------------------------------
    // 7. Showcase / Case Study Stage (`case-stage`)
    // ------------------------------------------------------------------
    qAll('[data-motion="case-stage"]').forEach((stage) => {
      const media = stage.querySelector('[data-motion-media]');
      const tags = stage.querySelectorAll('[data-motion-tag]');

      if (media) {
        gsap.fromTo(
          media,
          { scale: isDesktop ? 0.94 : 0.98, yPercent: isDesktop ? 8 : 3 },
          {
            scale: isDesktop ? 1.04 : 1,
            yPercent: isDesktop ? -8 : -3,
            ease: NOOMO_TOKENS.eases.scrub,
            scrollTrigger: {
              trigger: stage,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (tags.length) {
        gsap.fromTo(
          tags,
          { opacity: 0 },
          {
            opacity: 1,
            duration: NOOMO_TOKENS.durations.caseTags,
            stagger: isDesktop ? NOOMO_TOKENS.staggers.randomTags : 0.06,
            ease: NOOMO_TOKENS.eases.tags,
            scrollTrigger: {
              trigger: stage,
              start: 'top 72%',
              end: 'bottom 25%',
              toggleActions: isDesktop ? 'play reverse play reverse' : 'play none none none',
            },
          }
        );
      }
    });

    // ------------------------------------------------------------------
    // 8. Continuous Scrub Parallax (`scrub-parallax`)
    // ------------------------------------------------------------------
    qAll('[data-motion="scrub-parallax"]').forEach((el) => {
      const yDelta = numAttr(el, 'data-parallax-y', isDesktop ? -64 : -24);
      const xDelta = numAttr(el, 'data-parallax-x', 0);
      const scaleTo = numAttr(el, 'data-parallax-scale', 1);
      const rotTo = numAttr(el, 'data-parallax-rotate', 0);
      const scrubVal = el.getAttribute('data-scrub') === 'false' ? false : true;
      const easeName = el.getAttribute('data-ease') || NOOMO_TOKENS.eases.scrub;

      gsap.fromTo(
        el,
        { y: -yDelta * 0.5, x: -xDelta * 0.5, scale: 1, rotation: 0 },
        {
          y: yDelta * 0.5,
          x: xDelta * 0.5,
          scale: scaleTo,
          rotation: rotTo,
          ease: easeName,
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: scrubVal,
            invalidateOnRefresh: true,
          },
        }
      );
    });

    // ------------------------------------------------------------------
    // 9. Media Clip-Path Reveal (`media-clip-reveal`)
    //    Single shared ScrollTrigger timeline driving both clipPath & inner scale
    // ------------------------------------------------------------------
    qAll('[data-motion="media-clip-reveal"]').forEach((wrap) => {
      const media = wrap.querySelector('img, video, canvas, [data-motion-media]') || wrap.firstElementChild;
      const useScrub = wrap.getAttribute('data-motion-scrub') !== 'false' && isDesktop;

      const tl = gsap.timeline({
        scrollTrigger: useScrub
          ? {
              trigger: wrap,
              start: 'top 88%',
              end: 'top 25%',
              scrub: true,
              invalidateOnRefresh: true,
            }
          : {
              trigger: wrap,
              start: 'top 82%',
              once: true,
            },
      });

      tl.fromTo(
        wrap,
        { clipPath: 'inset(12% 4% 12% 4%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: useScrub ? 1 : 0.85,
          ease: NOOMO_TOKENS.eases.scrub,
        },
        0
      );

      if (media && media !== wrap) {
        tl.fromTo(
          media,
          { scale: 1.09 },
          {
            scale: 1,
            duration: 1,
            ease: NOOMO_TOKENS.eases.reveal,
          },
          0
        );
      }
    });

    // ------------------------------------------------------------------
    // 10. Testimonials Quadratic Arc (`arc-cards`)
    //     Pure JS translation of Noomo's MotionPath: [{x:10,y:-4},{x:3.2,y:-1},{x:-7,y:-4}]
    // ------------------------------------------------------------------
    qAll('[data-motion="arc-cards"]').forEach((section) => {
      const cards = Array.from(section.querySelectorAll('[data-motion-card]'));
      if (!cards.length) return;

      if (isMobile) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: NOOMO_TOKENS.durations.mobileReveal,
            stagger: NOOMO_TOKENS.staggers.cards,
            ease: NOOMO_TOKENS.eases.reveal,
            clearProps: 'transform',
            scrollTrigger: { trigger: section, start: 'top 82%', once: true },
          }
        );
        return;
      }

      const spanX = Math.min(window.innerWidth * 0.42, 620);
      const liftY = Math.min(window.innerHeight * 0.14, 120);
      const p0 = { x: spanX, y: liftY };
      const p1 = { x: 0, y: -liftY * 0.35 };
      const p2 = { x: -spanX, y: liftY };

      cards.forEach((card, idx) => {
        // Gentle idle float matching `random([2.5, 2, 3])`s `sine.inOut`
        gsap.to(card, {
          yPercent: idx % 2 === 0 ? -2.2 : 2.2,
          duration: 2 + (idx % 3) * 0.5,
          ease: NOOMO_TOKENS.eases.float,
          repeat: -1,
          yoyo: true,
        });

        const proxy = { t: 0 };
        const staggerOffset = idx * 0.08;
        const startPct = Math.max(0, 92 - staggerOffset * 100);
        const endPct = Math.max(0, 12 - staggerOffset * 100);
        const startRot = idx % 2 === 0 ? -5 : 5;

        gsap.set(card, {
          x: p0.x,
          y: p0.y,
          rotation: startRot,
          transformOrigin: 'center center',
        });

        gsap.to(proxy, {
          t: 1,
          ease: NOOMO_TOKENS.eases.linear,
          scrollTrigger: {
            trigger: section,
            start: `top ${startPct}%`,
            end: `bottom ${endPct}%`,
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: () => {
              const pt = quadBezier(proxy.t, p0, p1, p2);
              const rot = startRot * (1 - Math.min(1, proxy.t * 1.4));
              gsap.set(card, { x: pt.x, y: pt.y, rotation: rot });
            },
          },
        });
      });
    });

    // ------------------------------------------------------------------
    // 11. Awards / Recognition Stack (`award-stack`)
    //     Replicates Noomo's opacity 0.6 -> 1, two-phase tilt flip, & badge pop
    // ------------------------------------------------------------------
    qAll('[data-motion="award-stack"]').forEach((stack) => {
      const items = Array.from(stack.querySelectorAll('[data-motion-award]'));
      items.forEach((item) => {
        const badge = item.querySelector('[data-motion-badge]');

        if (isMobile) {
          gsap.fromTo(
            item,
            { opacity: 0.6, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: NOOMO_TOKENS.durations.mobileReveal,
              ease: NOOMO_TOKENS.eases.reveal,
              clearProps: 'transform',
              scrollTrigger: { trigger: item, start: 'top 86%', once: true },
            }
          );
          return;
        }

        gsap.set(item, { opacity: 0.6, transformPerspective: 900 });
        if (badge) gsap.set(badge, { scale: 0, opacity: 0 });

        // Double-phase scrubbed tilt: (-8deg -> 0deg -> +8deg)
        gsap.fromTo(
          item,
          { rotationX: -6, rotationY: 16, rotationZ: -2 },
          {
            rotationX: 0,
            rotationY: 0,
            rotationZ: 0,
            ease: NOOMO_TOKENS.eases.linear,
            scrollTrigger: {
              trigger: item,
              start: 'top 88%',
              end: 'top 48%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );

        gsap.to(item, {
          rotationX: 6,
          rotationY: -16,
          rotationZ: 2,
          ease: NOOMO_TOKENS.eases.linear,
          scrollTrigger: {
            trigger: item,
            start: 'top 42%',
            end: 'top 6%',
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        // Pop badge & brighten label on center focus, reverse cleanly on leaveBack
        ScrollTrigger.create({
          trigger: item,
          start: 'top 68%',
          end: 'top 25%',
          onEnter: () => {
            gsap.to(item, {
              opacity: 1,
              duration: NOOMO_TOKENS.durations.awardPop,
              ease: NOOMO_TOKENS.eases.scrub,
            });
            if (badge) {
              gsap.to(badge, {
                scale: 1,
                opacity: 1,
                duration: NOOMO_TOKENS.durations.awardPop,
                ease: NOOMO_TOKENS.eases.scrub,
              });
            }
          },
          onEnterBack: () => {
            gsap.to(item, {
              opacity: 1,
              duration: NOOMO_TOKENS.durations.awardPop,
              ease: NOOMO_TOKENS.eases.scrub,
            });
            if (badge) {
              gsap.to(badge, {
                scale: 1,
                opacity: 1,
                duration: NOOMO_TOKENS.durations.awardPop,
                ease: NOOMO_TOKENS.eases.scrub,
              });
            }
          },
          onLeaveBack: () => {
            gsap.to(item, {
              opacity: 0.6,
              duration: NOOMO_TOKENS.durations.awardPop,
              ease: NOOMO_TOKENS.eases.scrub,
            });
            if (badge) {
              gsap.to(badge, {
                scale: 0,
                opacity: 0,
                duration: NOOMO_TOKENS.durations.awardPop,
                ease: NOOMO_TOKENS.eases.scrub,
              });
            }
          },
        });
      });
    });

    // ------------------------------------------------------------------
    // 12. Staggered Card Grid (`card-stagger`)
    //     Matches `showPageElements`: opacity 0->1, y 28->0, 0.7s, stagger 0.1s
    // ------------------------------------------------------------------
    qAll('[data-motion="card-stagger"]').forEach((grid) => {
      const explicit = Array.from(grid.querySelectorAll('[data-motion-item]'));
      const cards = explicit.length ? explicit : Array.from(grid.children);
      if (!cards.length) return;

      gsap.fromTo(
        cards,
        { opacity: 0, y: isDesktop ? 28 : 18 },
        {
          opacity: 1,
          y: 0,
          duration: isDesktop ? NOOMO_TOKENS.durations.reveal : NOOMO_TOKENS.durations.mobileReveal,
          stagger: NOOMO_TOKENS.staggers.cards,
          ease: NOOMO_TOKENS.eases.reveal,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: grid,
            start: 'top 86%',
            once: true,
          },
        }
      );
    });

    // ------------------------------------------------------------------
    // 13. Hairline Divider Draw (`hairline-draw`)
    //     Exact match to `.service-line` (`scaleX: 0->1`, `0.6s`, `power1.out`, `top 90%`, `once`)
    // ------------------------------------------------------------------
    qAll('[data-motion="hairline-draw"]').forEach((line) => {
      const origin = line.getAttribute('data-origin') || 'center';
      gsap.set(line, { transformOrigin: `${origin} center` });
      gsap.fromTo(
        line,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: NOOMO_TOKENS.durations.hairline,
          ease: NOOMO_TOKENS.eases.hairline,
          scrollTrigger: {
            trigger: line,
            start: 'top 90%',
            once: true,
          },
        }
      );
    });

    // ------------------------------------------------------------------
    // 14. Cursor-Following Preview Stack (`hover-follower`)
    //     Exact match to `homeAwardsList` `.slide-wrapper` quickTo + 0.7s cycle
    // ------------------------------------------------------------------
    if (isDesktop && finePointer) {
      qAll('[data-motion="hover-follower"]').forEach((container) => {
        const follower = container.querySelector('[data-motion-follower]');
        if (!follower) return;

        const imgs = Array.from(follower.querySelectorAll('img'));
        gsap.set(follower, { autoAlpha: 0, scale: 0.8, pointerEvents: 'none' });

        const xTo = gsap.quickTo(follower, 'x', {
          duration: NOOMO_TOKENS.durations.hoverFollower,
          ease: NOOMO_TOKENS.eases.follower,
        });
        const yTo = gsap.quickTo(follower, 'y', {
          duration: NOOMO_TOKENS.durations.hoverFollower,
          ease: NOOMO_TOKENS.eases.follower,
        });

        const showTl = gsap
          .timeline({ paused: true })
          .to(follower, {
            autoAlpha: 1,
            scale: 1,
            duration: NOOMO_TOKENS.durations.hoverFollower,
            ease: NOOMO_TOKENS.eases.follower,
          });

        let cycleTl = null;
        if (imgs.length > 1) {
          cycleTl = gsap
            .timeline({ paused: true, repeat: -1 })
            .fromTo(
              imgs,
              { opacity: 0 },
              {
                opacity: 1,
                duration: 0.01,
                stagger: NOOMO_TOKENS.durations.slideInterval,
                ease: 'none',
              }
            )
            .to({}, { duration: NOOMO_TOKENS.durations.slideInterval });
        }

        const updatePos = (e) => {
          const rect = container.getBoundingClientRect();
          const halfW = follower.offsetWidth * 0.5 || 80;
          const halfH = follower.offsetHeight * 0.5 || 85;
          xTo(e.clientX - rect.left - halfW);
          yTo(e.clientY - rect.top - halfH);
        };

        const onEnter = (e) => {
          updatePos(e);
          showTl.play();
          cycleTl?.play();
        };
        const onLeave = () => {
          showTl.reverse();
          cycleTl?.pause();
        };

        container.addEventListener('pointerenter', onEnter);
        container.addEventListener('pointermove', updatePos, { passive: true });
        container.addEventListener('pointerleave', onLeave);

        scopeCleanups.push(() => {
          container.removeEventListener('pointerenter', onEnter);
          container.removeEventListener('pointermove', updatePos);
          container.removeEventListener('pointerleave', onLeave);
        });
      });
    }

    // ------------------------------------------------------------------
    // 15. Magnetic CTA Pull (`magnetic-cta`)
    // ------------------------------------------------------------------
    if (isDesktop && finePointer) {
      qAll('[data-motion="magnetic-cta"]').forEach((btn) => {
        const strength = numAttr(btn, 'data-magnetic-strength', 0.28);
        const xTo = gsap.quickTo(btn, 'x', {
          duration: NOOMO_TOKENS.durations.magnetic,
          ease: 'power2.out',
        });
        const yTo = gsap.quickTo(btn, 'y', {
          duration: NOOMO_TOKENS.durations.magnetic,
          ease: 'power2.out',
        });

        const onMove = (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = e.clientX - (rect.left + rect.width * 0.5);
          const dy = e.clientY - (rect.top + rect.height * 0.5);
          xTo(dx * strength);
          yTo(dy * strength);
        };

        const onLeave = () => {
          gsap.to(btn, {
            x: 0,
            y: 0,
            duration: NOOMO_TOKENS.durations.magneticReset,
            ease: 'power2.out',
            clearProps: 'transform',
          });
        };

        btn.addEventListener('pointermove', onMove, { passive: true });
        btn.addEventListener('pointerleave', onLeave);
        scopeCleanups.push(() => {
          btn.removeEventListener('pointermove', onMove);
          btn.removeEventListener('pointerleave', onLeave);
        });
      });
    }

    // ------------------------------------------------------------------
    // 16. Directional Underline Link (`underline-link`)
    //     Replicates `hoverLine` (-100% -> 0) & `hoverLine2` (0 -> 100%)
    // ------------------------------------------------------------------
    if (finePointer) {
      qAll('[data-motion="underline-link"]').forEach((link) => {
        const line = link.querySelector('[data-motion-line]');
        if (!line) return;
        gsap.set(line, { xPercent: -101 });

        const onEnter = () => {
          gsap.fromTo(
            line,
            { xPercent: -101 },
            {
              xPercent: 0,
              duration: NOOMO_TOKENS.durations.underline,
              ease: 'power2.inOut',
              overwrite: 'auto',
            }
          );
        };
        const onLeave = () => {
          gsap.to(line, {
            xPercent: 101,
            duration: NOOMO_TOKENS.durations.underline,
            ease: 'power2.inOut',
            overwrite: 'auto',
          });
        };

        link.addEventListener('pointerenter', onEnter);
        link.addEventListener('pointerleave', onLeave);
        scopeCleanups.push(() => {
          link.removeEventListener('pointerenter', onEnter);
          link.removeEventListener('pointerleave', onLeave);
        });
      });
    }

    // ------------------------------------------------------------------
    // 17. Ambient Idle Float / Spin (`idle-float`)
    // ------------------------------------------------------------------
    qAll('[data-motion="idle-float"]').forEach((el) => {
      const floatMode = el.getAttribute('data-float-mode') || 'bob';
      if (floatMode === 'spin') {
        gsap.to(el, {
          rotation: 360,
          duration: numAttr(el, 'data-float-duration', 25),
          ease: NOOMO_TOKENS.eases.linear,
          repeat: -1,
        });
      } else {
        gsap.to(el, {
          y: numAttr(el, 'data-float-distance', 10),
          duration: numAttr(el, 'data-float-duration', 4),
          ease: NOOMO_TOKENS.eases.float,
          yoyo: true,
          repeat: -1,
        });
      }
    });

    // ------------------------------------------------------------------
    // 18. Footer Curtain (`footer-curtain`)
    // ------------------------------------------------------------------
    qAll('[data-motion="footer-curtain"]').forEach((footer) => {
      const inner = footer.querySelector('[data-motion-part="footer-inner"]');
      const explicitCols = Array.from(footer.querySelectorAll('[data-motion-item]'));
      const cols = explicitCols.length ? explicitCols : Array.from(footer.children);

      if (inner && isDesktop) {
        gsap.fromTo(
          inner,
          { yPercent: -12 },
          {
            yPercent: 0,
            ease: NOOMO_TOKENS.eases.linear,
            scrollTrigger: {
              trigger: footer,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      if (cols.length) {
        gsap.fromTo(
          cols,
          { opacity: 0, y: isDesktop ? 24 : 14 },
          {
            opacity: 1,
            y: 0,
            duration: isDesktop ? NOOMO_TOKENS.durations.reveal : NOOMO_TOKENS.durations.mobileReveal,
            stagger: NOOMO_TOKENS.staggers.footer,
            ease: NOOMO_TOKENS.eases.reveal,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: footer,
              start: 'top 92%',
              once: true,
            },
          }
        );
      }
    });

    return () => {
      scopeCleanups.forEach((fn) => fn());
      clearSplits();
    };
  });

  // Keep ScrollTrigger refreshed cleanly under reduced-motion resizes too
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 200);
  };
  window.addEventListener('resize', onResize, { passive: true });
  globalCleanups.push(() => {
    clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
  });

  // Optional auto-dismiss for `[data-motion="preloader-curtain"]`
  if (autoHidePreloader && root.querySelector('[data-motion="preloader-curtain"]')) {
    const runWipe = () => setTimeout(hidePreloader, preloaderDelay * 1000);
    if (document.readyState === 'complete') runWipe();
    else {
      window.addEventListener('load', runWipe, { once: true });
      globalCleanups.push(() => window.removeEventListener('load', runWipe));
    }
  }

  return {
    get lenis() {
      return activeLenisBridge ? activeLenisBridge.lenis : null;
    },
    refresh: () => ScrollTrigger.refresh(),
    hidePreloader,
    playCurtainClose,
    playCurtainOpen,
    destroy: () => {
      globalCleanups.forEach((fn) => fn());
      mm.revert();
      clearSplits();
      if (activeLenisBridge) {
        activeLenisBridge.destroy();
        activeLenisBridge = null;
      }
    },
  };
}

export default initNoomoMotion;
