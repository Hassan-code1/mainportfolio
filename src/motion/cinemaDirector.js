import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAPTER_WINDOWS, getActiveChapter } from './cinemaConfig';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => Math.max(0, Math.min(1, v));

const smoothstep = (t) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

/**
 * Places a scene along a smooth 3D cylindrical carousel arc (used for 03->04 Terminal entry).
 */
function applyCarouselArc(el, phase) {
  if (!el) return;
  const clamped = Math.max(-1, Math.min(1, phase));
  const absP = Math.abs(clamped);
  const angle = absP * Math.PI * 0.52;
  const dir = clamped < 0 ? -1 : 1;

  const yPct = Math.sin(angle) * 94 * dir;
  const zPx = -(1 - Math.cos(angle)) * 460;
  const xPct = Math.sin(absP * Math.PI * 0.5) * 6.5 * dir;

  const rotX = -clamped * 42;
  const rotY = -clamped * 10;
  const rotZ = -clamped * 1.6;
  const scale = 1 - absP * 0.2;
  const opacity = absP >= 0.995 ? 0 : Math.pow(1 - absP, 1.15);

  gsap.set(el, {
    xPercent: xPct,
    yPercent: yPct,
    z: zPx,
    rotationX: rotX,
    rotationY: rotY,
    rotationZ: rotZ,
    scale,
    autoAlpha: opacity,
    transformPerspective: 1400,
    transformOrigin: '50% 50%',
    force3D: true,
  });
}

/**
 * Single-Stage 3D Cinema Director (6 chapters, Logs removed).
 *
 *   01_IDENTITY (about)          -> linear -8deg / 0.78 / blur 4.5px / brightness 0.72 / alpha 0.72 lock behind Work
 *   02_WORK (projects)           -> rises linearly from below -> bottom-docked 3-project showcase -> clears to #050505 void
 *   03_SYSTEM_DEPENDENCIES       -> kept exact void -> full-screen 3D Cylinder
 *   04_TERMINAL_SESSION          -> kept exact 03->04 arc entry; linear -8deg / 0.78 / blur 4.5px lock behind Education
 *   05_EDUCATION_NODES           -> rises linearly from below over tilted Terminal; linear +6deg / 0.80 / blur 4px lock behind Contact
 *   06_CONTACT_NODE              -> rises linearly from below (transparent bg) over blurred Education (+6deg) & Terminal (-8deg)
 */
export function initCinemaDirector({
  trackEl,
  stageEl,
  onProgress,
  onActiveChapterChange,
  onSkillsProgress,
  onProjectsProgress,
  onTerminalSettled,
}) {
  if (!trackEl || !stageEl) {
    return { destroy: () => {}, refresh: () => {} };
  }

  const getScene = (id) => stageEl.querySelector(`[data-cinema-scene="${id}"]`);
  const getInner = (id) => {
    const sc = getScene(id);
    if (!sc) return null;
    return sc.querySelector('[data-cinema-inner]') || sc;
  };
  const backdrop = document.querySelector('[data-camera-backdrop]');

  const heroScene = getScene('about');
  const heroInner = getInner('about');
  const projScene = getScene('projects');
  const skillsScene = getScene('skills');
  const termScene = getScene('terminal');
  const eduScene = getScene('education');
  const contactScene = getScene('contact');

  // Strict z-index layering matching velizardelyanov.dev:
  //   Hero (10) < Work (16) < Skills (18) < Terminal (19) < Education (20) < Contact (30)
  const sceneLayers = [
    [heroScene, 10],
    [projScene, 16],
    [skillsScene, 18],
    [termScene, 19],
    [eduScene, 20],
    [contactScene, 30],
  ];

  gsap.set(stageEl, { perspective: 1400, transformStyle: 'preserve-3d' });
  sceneLayers.forEach(([sc, zIndex]) => {
    if (!sc) return;
    gsap.set(sc, {
      transformPerspective: 1400,
      transformOrigin: '50% 50%',
      zIndex,
    });
  });

  // Hero gentle entrance on first frame
  if (heroInner) {
    gsap.fromTo(
      heroInner,
      { opacity: 0, y: 18, scale: 0.99 },
      { opacity: 1, y: 0, scale: 1, duration: 0.75, delay: 0.25, ease: 'power2.out', clearProps: 'transform' }
    );
  }

  let lastHeroBlur = -1;
  let lastTermBlur = -1;
  let lastEduBlur = -1;

  const updateChoreography = (p) => {
    const aW = CHAPTER_WINDOWS.about;
    const pW = CHAPTER_WINDOWS.projects;
    const sW = CHAPTER_WINDOWS.skills;
    const tW = CHAPTER_WINDOWS.terminal;
    const eW = CHAPTER_WINDOWS.education;
    const cW = CHAPTER_WINDOWS.contact;

    // ------------------------------------------------------------------
    // Backdrop telemetry grid
    // ------------------------------------------------------------------
    if (backdrop) {
      let bgScale = 1.0;
      let bgY = 0;
      let bgX = 0;
      let bgOpacity = 1;

      if (p < pW.holdEnd) {
        const u = clamp01(p / pW.holdEnd);
        bgScale = 1 + u * 0.08;
        bgY = u * -3;
        bgX = Math.sin(u * Math.PI) * -1.5;
      } else if (p < sW.enterStart) {
        // 02 -> 03: fade cleanly to pure #050505 void before Skills cylinder
        const u = clamp01((p - pW.holdEnd) / (sW.enterStart - pW.holdEnd));
        bgScale = 1.08 - u * 0.04;
        bgY = -3 - u * 2;
        bgOpacity = 1 - u;
      } else if (p < sW.exitEnd - 0.025) {
        bgOpacity = 0;
      } else if (p < tW.holdStart) {
        // 03 -> 04: bring telemetry grid back from deep zoom into Terminal
        const sm = smoothstep((p - (sW.exitEnd - 0.025)) / (tW.holdStart - (sW.exitEnd - 0.025)));
        bgOpacity = sm;
        bgScale = 1.28 - sm * 0.28;
        bgY = -5 + sm * 5;
      } else {
        // Subtle steady depth behind 04 Terminal -> 05 Education -> 06 Contact
        const u = clamp01((p - tW.holdStart) / (1 - tW.holdStart));
        bgOpacity = 1;
        bgScale = 1.0 + u * 0.08;
        bgY = -u * 3;
      }

      gsap.set(backdrop, { scale: bgScale, yPercent: bgY, xPercent: bgX, opacity: bgOpacity, force3D: true });
    }

    // ------------------------------------------------------------------
    // CHAPTER 01: IDENTITY (01 -> 02, matched to velizardelyanov.dev)
    // ------------------------------------------------------------------
    if (heroScene) {
      if (p >= aW.fadeOutEnd) {
        gsap.set(heroScene, { autoAlpha: 0 });
      } else {
        const t = clamp01((p - aW.holdEnd) / (aW.tiltEnd - aW.holdEnd));
        const rotZ = -t * 8;
        const scale = 1 - t * 0.22;
        const baseAlpha = 1 - t * 0.28;
        const blurPx = t * 4.5;
        const brightness = 1 - t * 0.28;

        let exitFade = 1;
        if (p > aW.bgHoldEnd) {
          exitFade = 1 - smoothstep((p - aW.bgHoldEnd) / (aW.fadeOutEnd - aW.bgHoldEnd));
        }

        const blurRounded = Math.round(blurPx * 4) / 4;
        const props = {
          rotationZ: rotZ,
          rotationX: 0,
          rotationY: 0,
          xPercent: 0,
          yPercent: 0,
          z: 0,
          scale,
          autoAlpha: baseAlpha * exitFade,
          transformOrigin: '50% 50%',
          force3D: true,
        };
        if (blurRounded !== lastHeroBlur) {
          lastHeroBlur = blurRounded;
          props.filter =
            blurRounded <= 0.05 && brightness >= 0.99
              ? 'none'
              : `blur(${blurRounded}px) brightness(${brightness.toFixed(2)})`;
        }
        gsap.set(heroScene, props);
      }
    }

    // ------------------------------------------------------------------
    // CHAPTER 02: WORK / PROJECTS
    // ------------------------------------------------------------------
    if (projScene) {
      if (p < pW.enterStart || p > pW.exitEnd) {
        gsap.set(projScene, { autoAlpha: 0, yPercent: p < pW.enterStart ? 100 : 0, scale: 1 });
      } else if (p < pW.enterEnd) {
        const u = clamp01((p - pW.enterStart) / (pW.enterEnd - pW.enterStart));
        gsap.set(projScene, {
          autoAlpha: 1,
          yPercent: (1 - u) * 100,
          scale: 1,
          transformOrigin: 'center bottom',
          force3D: true,
        });
      } else if (p <= pW.holdEnd) {
        gsap.set(projScene, {
          autoAlpha: 1,
          yPercent: 0,
          scale: 1,
          force3D: true,
        });
      } else {
        const ex = smoothstep((p - pW.holdEnd) / (pW.exitEnd - pW.holdEnd));
        gsap.set(projScene, {
          autoAlpha: 1 - ex,
          scale: 1 - ex * 0.08,
          yPercent: -ex * 10,
          force3D: true,
        });
      }
    }

    // ------------------------------------------------------------------
    // CHAPTER 03: SYSTEM_DEPENDENCIES (kept exact void -> 3D Cylinder)
    // ------------------------------------------------------------------
    if (skillsScene) {
      if (p < sW.enterStart || p > sW.exitEnd) {
        gsap.set(skillsScene, { autoAlpha: 0, scale: 1 });
      } else if (p < sW.holdStart) {
        const smooth = smoothstep((p - sW.enterStart) / (sW.holdStart - sW.enterStart));
        gsap.set(skillsScene, {
          autoAlpha: smooth,
          scale: 0.94 + smooth * 0.06,
          force3D: true,
        });
      } else if (p <= sW.holdEnd) {
        gsap.set(skillsScene, {
          autoAlpha: 1,
          scale: 1,
          force3D: true,
        });
      } else {
        const smooth = smoothstep((p - sW.holdEnd) / (sW.exitEnd - sW.holdEnd));
        gsap.set(skillsScene, {
          autoAlpha: 1 - smooth,
          scale: 1 + smooth * 0.06,
          force3D: true,
        });
      }
    }

    // ------------------------------------------------------------------
    // CHAPTER 04: TERMINAL_SESSION
    //   enter: kept exact 03->04 carousel arc from above as grid returns
    //   hold:  flat, crisp & interactive
    //   exit:  velizardelyanov.dev style -> linear -8deg / 0.78 / blur 4.5px /
    //          brightness 0.72 / alpha 0.72 lock permanently behind Education & Contact
    // ------------------------------------------------------------------
    if (termScene) {
      if (p < tW.enterStart) {
        lastTermBlur = -1;
        applyCarouselArc(termScene, -1);
        gsap.set(termScene, { filter: 'none' });
      } else if (p < tW.holdStart) {
        if (lastTermBlur !== 0) {
          lastTermBlur = 0;
          gsap.set(termScene, { filter: 'none' });
        }
        const u = clamp01((p - tW.enterStart) / (tW.holdStart - tW.enterStart));
        applyCarouselArc(termScene, -1 + u);
      } else if (p <= tW.holdEnd) {
        if (lastTermBlur !== 0) {
          lastTermBlur = 0;
          gsap.set(termScene, { filter: 'none' });
        }
        applyCarouselArc(termScene, 0);
      } else {
        const t = clamp01((p - tW.holdEnd) / (tW.tiltEnd - tW.holdEnd));
        const rotZ = -t * 8;
        const scale = 1 - t * 0.22; // 1.0 -> 0.78
        const baseAlpha = 1 - t * 0.28; // 1.0 -> 0.72 (softly further behind Contact too)
        const contactDim = p > cW.enterStart ? 1 - clamp01((p - cW.enterStart) / (cW.enterEnd - cW.enterStart)) * 0.45 : 1;
        const blurPx = t * 4.5;
        const brightness = 1 - t * 0.28;

        const blurRounded = Math.round(blurPx * 4) / 4;
        const props = {
          xPercent: 0,
          yPercent: 0,
          z: 0,
          rotationX: 0,
          rotationY: 0,
          rotationZ: rotZ,
          scale,
          autoAlpha: baseAlpha * contactDim,
          transformOrigin: '50% 50%',
          force3D: true,
        };
        if (blurRounded !== lastTermBlur) {
          lastTermBlur = blurRounded;
          props.filter =
            blurRounded <= 0.05 && brightness >= 0.99
              ? 'none'
              : `blur(${blurRounded}px) brightness(${brightness.toFixed(2)})`;
        }
        gsap.set(termScene, props);
      }
    }

    // ------------------------------------------------------------------
    // CHAPTER 05: EDUCATION_NODES
    //   enter: linear rise from below (yPercent: 100 -> 0) over tilted Terminal
    //   hold:  flat, crisp & interactive
    //   exit:  EXACT velizardelyanov.dev Footer mirror -> linear +6deg clockwise /
    //          scale 0.80 / blur 4px / brightness 0.78 / alpha 0.78 lock permanently behind Contact
    // ------------------------------------------------------------------
    if (eduScene) {
      if (p < eW.enterStart) {
        lastEduBlur = -1;
        gsap.set(eduScene, { autoAlpha: 0, yPercent: 100, scale: 1, rotationZ: 0, filter: 'none' });
      } else if (p < eW.enterEnd) {
        if (lastEduBlur !== 0) {
          lastEduBlur = 0;
          gsap.set(eduScene, { filter: 'none' });
        }
        const u = clamp01((p - eW.enterStart) / (eW.enterEnd - eW.enterStart));
        gsap.set(eduScene, {
          autoAlpha: 1,
          xPercent: 0,
          yPercent: (1 - u) * 100,
          z: 0,
          rotationX: 0,
          rotationY: 0,
          rotationZ: 0,
          scale: 1,
          transformOrigin: '50% 50%',
          force3D: true,
        });
      } else if (p <= eW.holdEnd) {
        if (lastEduBlur !== 0) {
          lastEduBlur = 0;
          gsap.set(eduScene, { filter: 'none' });
        }
        gsap.set(eduScene, {
          autoAlpha: 1,
          xPercent: 0,
          yPercent: 0,
          z: 0,
          rotationX: 0,
          rotationY: 0,
          rotationZ: 0,
          scale: 1,
          force3D: true,
        });
      } else {
        const t = clamp01((p - eW.holdEnd) / (eW.tiltEnd - eW.holdEnd));
        const rotZ = t * 6; // +6deg clockwise (exact mirror of velizardelyanov.dev!)
        const scale = 1 - t * 0.2; // 1.0 -> 0.80
        const alpha = 1 - t * 0.22; // 1.0 -> 0.78
        const blurPx = t * 4; // 0 -> 4px
        const brightness = 1 - t * 0.22; // 1.0 -> 0.78

        const blurRounded = Math.round(blurPx * 4) / 4;
        const props = {
          autoAlpha: alpha,
          xPercent: 0,
          yPercent: 0,
          z: 0,
          rotationX: 0,
          rotationY: 0,
          rotationZ: rotZ,
          scale,
          transformOrigin: '50% 50%',
          force3D: true,
        };
        if (blurRounded !== lastEduBlur) {
          lastEduBlur = blurRounded;
          props.filter =
            blurRounded <= 0.05 && brightness >= 0.99
              ? 'none'
              : `blur(${blurRounded}px) brightness(${brightness.toFixed(2)})`;
        }
        gsap.set(eduScene, props);
      }
    }

    // ------------------------------------------------------------------
    // CHAPTER 06: CONTACT_NODE (exact velizardelyanov.dev Footer entry)
    //   Linear slide up from below with transparent background so BOTH
    //   tilted/blurred Education (+6deg) and Terminal (-8deg) shine behind it!
    // ------------------------------------------------------------------
    if (contactScene) {
      if (p < cW.enterStart) {
        gsap.set(contactScene, { autoAlpha: 0, yPercent: 100, scale: 1 });
      } else {
        const u = clamp01((p - cW.enterStart) / (cW.enterEnd - cW.enterStart));
        gsap.set(contactScene, {
          autoAlpha: 1,
          yPercent: (1 - u) * 100,
          scale: 1,
          transformOrigin: 'center bottom',
          force3D: true,
        });
      }
    }

    // Strict pointer-events isolation
    if (heroScene) heroScene.style.pointerEvents = p < pW.enterStart + 0.025 ? 'auto' : 'none';
    if (projScene) {
      projScene.style.pointerEvents = p >= pW.enterEnd - 0.015 && p <= pW.holdEnd + 0.01 ? 'auto' : 'none';
    }
    if (skillsScene) {
      skillsScene.style.pointerEvents = p >= sW.enterStart + 0.01 && p <= sW.exitEnd - 0.01 ? 'auto' : 'none';
    }
    if (termScene) {
      termScene.style.pointerEvents = p >= tW.holdStart - 0.02 && p <= tW.holdEnd + 0.015 ? 'auto' : 'none';
    }
    if (eduScene) {
      eduScene.style.pointerEvents = p >= eW.enterEnd - 0.015 && p <= eW.holdEnd + 0.015 ? 'auto' : 'none';
    }
    if (contactScene) {
      contactScene.style.pointerEvents = p >= cW.enterStart + 0.03 ? 'auto' : 'none';
    }
  };

  // Subtle Hero pointer tilt while Hero is upright on screen
  const heroTilt = heroScene?.querySelector('[data-motion-part="hero-tilt"]');
  let onPointerMove = null;
  if (heroTilt && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    gsap.set(heroTilt, { transformPerspective: 1000 });
    const rxTo = gsap.quickTo(heroTilt, 'rotationX', { duration: 1.4, ease: 'power2.out' });
    const ryTo = gsap.quickTo(heroTilt, 'rotationY', { duration: 1.4, ease: 'power2.out' });
    onPointerMove = (e) => {
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      rxTo(-ny * 5);
      ryTo(nx * 6);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
  }

  let lastChapterId = 'about';
  let lastTermSettled = false;
  const emitTerminalSettled = (p) => {
    const tW = CHAPTER_WINDOWS.terminal;
    const isSettled = p >= tW.holdStart - 0.008 && p <= tW.holdEnd + 0.015;
    if (isSettled !== lastTermSettled) {
      lastTermSettled = isSettled;
      onTerminalSettled?.(isSettled);
    }
  };

  const st = ScrollTrigger.create({
    trigger: trackEl,
    start: 'top top',
    end: 'bottom bottom',
    scrub: 0.15,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      const p = self.progress;
      updateChoreography(p);
      onProgress?.(p);

      const pW = CHAPTER_WINDOWS.projects;
      const projP = clamp01((p - pW.holdStart) / (pW.holdEnd - pW.holdStart));
      onProjectsProgress?.(projP);

      const sW = CHAPTER_WINDOWS.skills;
      const skillsP = clamp01((p - sW.enterStart) / (sW.exitEnd - sW.enterStart));
      onSkillsProgress?.(skillsP);

      emitTerminalSettled(p);

      const active = getActiveChapter(p);
      if (active.id !== lastChapterId) {
        lastChapterId = active.id;
        onActiveChapterChange?.(active.label, active.id);
      }
    },
  });

  updateChoreography(st.progress);
  emitTerminalSettled(st.progress);
  onProgress?.(st.progress);

  return {
    sync: () => {
      updateChoreography(st.progress);
    },
    refresh: () => {
      ScrollTrigger.refresh();
      updateChoreography(st.progress);
    },
    destroy: () => {
      st.kill();
      if (onPointerMove) window.removeEventListener('pointermove', onPointerMove);
    },
  };
}
