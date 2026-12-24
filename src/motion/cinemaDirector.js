import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAPTER_WINDOWS, getActiveChapter } from './cinemaConfig';
import { noomoCurtainEase } from '../../noomo-motion-blueprint.js';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => Math.max(0, Math.min(1, v));

/**
 * Places a scene along a smooth 3D cylindrical carousel arc with a subtle
 * diagonal parabolic sweep.
 *
 *   phase = -1 : high behind crest (entering from above)
 *   phase =  0 : dead-center, flat, full-scale (active focal lock)
 *   phase = +1 : low behind crest (exiting downward)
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
    transformOrigin: 'center center',
    force3D: true,
  });
}

/**
 * Terminal -> Camera Fly-Past into Blank Grid:
 *   1) From holdEnd -> arcEnd: continues following the exact 3D carousel arc
 *      downward just until the center opens up to reveal the blank grid.
 *   2) From arcEnd -> exitEnd: zooms IN (grows bigger toward camera, +Z) and
 *      fades out smoothly so it feels like the camera flies PAST Terminal
 *      straight into the grid background ahead.
 */
function applyTerminalFlyPast(el, arcU, zoomU) {
  if (!el) return;
  const aT = clamp01(arcU);
  const zT = clamp01(zoomU);

  // Stop the carousel arc at phase = 0.48 (exposes dead-center blank grid!)
  const phase = aT * 0.48;
  const angle = phase * Math.PI * 0.52;

  const baseYPct = Math.sin(angle) * 94;
  const baseZPx = -(1 - Math.cos(angle)) * 460;
  const baseXPct = Math.sin(phase * Math.PI * 0.5) * 6.5;
  const baseRotX = -phase * 42;
  const baseRotY = -phase * 10;
  const baseRotZ = -phase * 1.6;
  const baseScale = 1 - phase * 0.2;
  const baseAlpha = Math.pow(1 - phase, 1.15);

  // Once center grid is clear, fly PAST the camera (bigger + closer + fade out!)
  const flyEase = zT * zT * (3 - 2 * zT); // smoothstep for velvety acceleration
  const scale = baseScale + flyEase * 1.6; // ~0.90 -> 2.50 (zoom IN / bigger!)
  const zPx = baseZPx + flyEase * 680; // moves forward TOWARD camera
  const yPct = baseYPct + flyEase * 24; // sweeps past lower edge
  const opacity = zT >= 0.99 ? 0 : baseAlpha * Math.pow(1 - zT, 1.15);

  gsap.set(el, {
    xPercent: baseXPct * (1 - flyEase * 0.4),
    yPercent: yPct,
    z: zPx,
    rotationX: baseRotX * (1 - flyEase * 0.5),
    rotationY: baseRotY * (1 - flyEase * 0.5),
    rotationZ: baseRotZ * (1 - flyEase * 0.5),
    scale,
    autoAlpha: opacity,
    transformPerspective: 1400,
    transformOrigin: 'center center',
    force3D: true,
  });
}

/**
 * Pure fade-in for Education cards (no motion path).
 * Cards remain locked at their exact final resting position.
 */
function applyEduFadeIn(el, u) {
  if (!el) return;
  const t = clamp01(u);
  const opacity = t * t * (3 - 2 * t); // smoothstep fade
  gsap.set(el, {
    x: 0,
    y: 0,
    rotation: 0,
    scale: 1,
    autoAlpha: opacity,
    clearProps: 'transform',
  });
}

/**
 * Step 3 — Sequential project card rise FROM BELOW:
 *   0.00 -> 0.65: rises from below, fades in, scales slightly UP (0.90 -> 1.06)
 *   0.65 -> 1.00: settles smoothly into its exact final layout slot (1.06 -> 1.0)
 */
function applyProjectRise(el, u) {
  if (!el) return;
  const t = clamp01(u);
  if (t <= 0.001) {
    gsap.set(el, { y: 260, scale: 0.9, autoAlpha: 0, transformOrigin: 'center center', force3D: true });
    return;
  }
  if (t >= 0.999) {
    gsap.set(el, { y: 0, scale: 1, autoAlpha: 1, clearProps: 'transform' });
    return;
  }

  let yPx = 0;
  let scale = 1;
  let opacity = 1;

  if (t < 0.65) {
    const a = t / 0.65;
    const smooth = a * a * (3 - 2 * a);
    yPx = (1 - smooth) * 260 + smooth * 14;
    scale = 0.9 + smooth * 0.16; // 0.90 -> 1.06 subtle scale-up!
    opacity = Math.min(1, a * 1.45);
  } else {
    const b = (t - 0.65) / 0.35;
    const smooth = b * b * (3 - 2 * b);
    yPx = (1 - smooth) * 14; // 14 -> 0 exact final slot
    scale = 1.06 - smooth * 0.06; // 1.06 -> 1.00 settle
    opacity = 1;
  }

  gsap.set(el, {
    y: yPx,
    scale,
    autoAlpha: opacity,
    transformOrigin: 'center center',
    force3D: true,
  });
}

/**
 * Step 5 — Sequential log entry reveal (fade IN + zoom OUT):
 *   Starts oversized centered on its own final slot and shrinks cleanly into place.
 */
function applyLogZoomOut(el, u) {
  if (!el) return;
  const t = clamp01(u);
  if (t <= 0.001) {
    gsap.set(el, {
      scale: 1.32,
      autoAlpha: 0,
      transformOrigin: 'center center',
      force3D: true,
    });
    return;
  }
  if (t >= 0.999) {
    gsap.set(el, { scale: 1, autoAlpha: 1, clearProps: 'transform' });
    return;
  }
  const smooth = 1 - Math.pow(1 - t, 3); // crisp cubic ease-out settle
  const scale = 1.32 - smooth * 0.32; // 1.32 -> 1.00 zoom OUT!
  const opacity = Math.min(1, t * 1.45);
  gsap.set(el, {
    scale,
    autoAlpha: opacity,
    transformOrigin: 'center center',
    force3D: true,
  });
}

/**
 * Single-Stage 3D Cinema Director (Noomo-style).
 * Drives all 7 chapters inside a fixed `100vw x 100vh` `#cinema-stage`
 * from one master ScrollTrigger attached to `#cinema-track`.
 *
 *   - Step 1: 01_IDENTITY <-> 02_TERMINAL_SESSION (3D cylindrical carousel arc)
 *   - Step 2: 02_TERMINAL_SESSION -> blank grid zoom -> 03_EDUCATION_NODES
 *             (title fades in & zooms out in center, rises up, 2 cards sweep
 *              from left-bottom along a semicircle locus into horizontal rest)
 *   - Steps 3–6: clean isolated slots ready to upgrade (see ANIMATION_ROADMAP.md)
 */
export function initCinemaDirector({
  trackEl,
  stageEl,
  onProgress,
  onActiveChapterChange,
  onSkillsProgress,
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
  const termScene = getScene('terminal');
  const eduScene = getScene('education');
  const eduTitle = eduScene?.querySelector('[data-edu-title]');
  const eduCard0 = eduScene?.querySelector('[data-edu-card="0"]');
  const eduCard1 = eduScene?.querySelector('[data-edu-card="1"]');
  const projScene = getScene('projects');
  const projTitle = projScene?.querySelector('[data-proj-title]');
  const projFilters = projScene?.querySelector('[data-proj-filters]');
  const skillsScene = getScene('skills');
  const logsScene = getScene('logs');
  const logsHeader = logsScene?.querySelector('[data-logs-header]');
  const logEntries = logsScene ? Array.from(logsScene.querySelectorAll('[data-log-entry]')) : [];
  const logsFooter = logsScene?.querySelector('[data-log-footer]');
  const contactScene = getScene('contact');
  const contactHeader = contactScene?.querySelector('[data-contact-header]');
  const contactCard = contactScene?.querySelector('[data-contact-card]');

  const allScenes = [
    heroScene,
    termScene,
    eduScene,
    projScene,
    skillsScene,
    logsScene,
    contactScene,
  ].filter(Boolean);

  gsap.set(stageEl, { perspective: 1400, transformStyle: 'preserve-3d' });
  allScenes.forEach((sc, idx) => {
    gsap.set(sc, {
      transformPerspective: 1400,
      transformOrigin: 'center center',
      // Contact curtain must sit ABOVE Logs so it drops cleanly OVER Section 06
      zIndex: sc === contactScene ? 30 : 20 - idx,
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

  // All 7 chapters are driven continuously inside updateChoreography(p)
  // for zero timeline drift, zero dead frames, and crisp 60fps scrolling.

  // Continuous scroll-driven choreography for Steps 1, 2 & 3
  const updateChoreography = (p) => {
    const aW = CHAPTER_WINDOWS.about;
    const tW = CHAPTER_WINDOWS.terminal;
    const eW = CHAPTER_WINDOWS.education;
    const pW = CHAPTER_WINDOWS.projects;
    const sW = CHAPTER_WINDOWS.skills;
    const lW = CHAPTER_WINDOWS.logs;
    const cW = CHAPTER_WINDOWS.contact;

    // ------------------------------------------------------------------
    // Backdrop grid zoom depth + fade to pure #050505 void before Skills
    // ------------------------------------------------------------------
    if (backdrop) {
      let bgScale = 1.0;
      let bgY = 0;
      let bgX = 0;
      let bgOpacity = 1;
      if (p < tW.holdEnd) {
        const u = clamp01(p / tW.holdEnd);
        bgScale = 1 + u * 0.1;
        bgY = u * 8;
        bgX = Math.sin(u * Math.PI) * -2;
      } else if (p < eW.card0Start) {
        // Camera flies straight FORWARD into the blank telemetry grid
        const u = clamp01((p - tW.holdEnd) / (eW.card0Start - tW.holdEnd));
        bgScale = 1.1 + u * 0.3; // 1.10 -> 1.40!
        bgY = 8 - u * 4;
      } else if (p < eW.exitEnd) {
        const u = clamp01((p - eW.card0Start) / (eW.exitEnd - eW.card0Start));
        bgScale = 1.4 - u * 0.24; // settles gracefully back to 1.16
        bgY = 4 - u * 4;
      } else if (p < pW.holdEnd) {
        const u = clamp01((p - eW.exitEnd) / (pW.holdEnd - eW.exitEnd));
        bgScale = 1.16 - u * 0.1;
        bgY = -u * 5;
      } else if (p < sW.enterStart) {
        // Fade grid cleanly to pure blank #050505 void before Skills cylinder!
        const u = clamp01((p - pW.holdEnd) / (pW.exitEnd - pW.holdEnd));
        bgScale = 1.06 - u * 0.04;
        bgY = -5 - u * 2;
        bgOpacity = 1 - u;
      } else if (p < sW.exitEnd - 0.02) {
        bgOpacity = 0;
      } else {
        const u = clamp01((p - (sW.exitEnd - 0.02)) / 0.04);
        bgOpacity = u;
        bgScale = 1.04;
        bgY = -6;
      }
      gsap.set(backdrop, { scale: bgScale, yPercent: bgY, xPercent: bgX, opacity: bgOpacity, force3D: true });
    }

    // ------------------------------------------------------------------
    // CHAPTER 01: IDENTITY (3D carousel arc downward)
    // ------------------------------------------------------------------
    const heroPhase = clamp01((p - aW.holdEnd) / (aW.exitEnd - aW.holdEnd));
    applyCarouselArc(heroScene, heroPhase);

    // ------------------------------------------------------------------
    // CHAPTER 02: TERMINAL_SESSION
    //   enter: 3D carousel arc from ABOVE
    //   hold:  locked flat & crisp for typing
    //   exit:  continues arc slightly until center grid is open, then
    //          zooms IN (grows bigger toward camera) & fades out
    // ------------------------------------------------------------------
    if (p < tW.enterStart) {
      applyCarouselArc(termScene, -1);
    } else if (p < tW.holdStart) {
      const u = clamp01((p - tW.enterStart) / (tW.holdStart - tW.enterStart));
      applyCarouselArc(termScene, -1 + u);
    } else if (p <= tW.holdEnd) {
      applyCarouselArc(termScene, 0);
    } else if (p < tW.exitEnd) {
      const arcU = clamp01((p - tW.holdEnd) / (tW.arcEnd - tW.holdEnd));
      const zoomU = clamp01((p - tW.arcEnd) / (tW.exitEnd - tW.arcEnd));
      applyTerminalFlyPast(termScene, arcU, zoomU);
    } else {
      applyTerminalFlyPast(termScene, 1, 1);
    }

    // ------------------------------------------------------------------
    // CHAPTER 03: EDUCATION_NODES
    //   1) Title fades IN + zooms OUT in dead center of blank grid
    //   2) Title rises smoothly UP into its final header position
    //   3) 2 cards sweep in from LEFT-BOTTOM on a semicircle locus to horizontal rest
    //   4) Clean zoom-back exit into Step 3 (Projects)
    // ------------------------------------------------------------------
    if (eduScene) {
      if (p < eW.enterStart || p > eW.exitEnd) {
        gsap.set(eduScene, { autoAlpha: 0, scale: 1, yPercent: 0 });
      } else {
        let sceneAlpha = 1;
        let sceneScale = 1;
        let sceneY = 0;

        if (p > eW.holdEnd) {
          const ex = clamp01((p - eW.holdEnd) / (eW.exitEnd - eW.holdEnd));
          sceneAlpha = 1 - ex;
          sceneScale = 1 - ex * 0.14;
          sceneY = -ex * 12;
        }

        gsap.set(eduScene, {
          autoAlpha: sceneAlpha,
          scale: sceneScale,
          yPercent: sceneY,
          xPercent: 0,
          rotationX: 0,
          rotationY: 0,
          rotationZ: 0,
          z: 0,
          force3D: true,
        });

        // Title: emerges from deep inside the blank grid (zoom IN: small -> bigger + fade IN) -> glides up-left to final header slot
        if (eduTitle) {
          const centerOffsetX = Math.min(window.innerWidth * 0.26, 360);
          if (p <= eW.titleZoomEnd) {
            const zU = clamp01((p - eW.enterStart) / (eW.titleZoomEnd - eW.enterStart));
            const smoothU = zU * zU * (3 - 2 * zU);
            const titleOpacity = Math.min(1, zU * 1.45);
            const titleScale = 0.35 + smoothU * 0.85; // 0.35 -> 1.20 (zoom IN / growing out of the grid!)
            const titleZ = (1 - smoothU) * -320;
            gsap.set(eduTitle, {
              x: centerOffsetX,
              y: 150,
              z: titleZ,
              scale: titleScale,
              autoAlpha: titleOpacity,
              transformPerspective: 1200,
              transformOrigin: 'left center',
              force3D: true,
            });
          } else {
            const rU = clamp01((p - eW.titleZoomEnd) / (eW.titleRiseEnd - eW.titleZoomEnd));
            const smoothR = rU * rU * (3 - 2 * rU);
            const titleX = (1 - smoothR) * centerOffsetX;
            const titleY = (1 - smoothR) * 150;
            const titleScale = 1.2 - smoothR * 0.2; // 1.20 -> 1.0 settled header size
            gsap.set(eduTitle, {
              x: titleX,
              y: titleY,
              z: 0,
              scale: titleScale,
              autoAlpha: 1,
              transformPerspective: 1200,
              transformOrigin: 'left center',
              force3D: true,
            });
          }
        }

        // Card 0 (IIIT Kota): pure fade-in AFTER title lands in its header position
        const c0U = clamp01((p - eW.card0Start) / (eW.card0End - eW.card0Start));
        applyEduFadeIn(eduCard0, c0U);

        // Card 1 (Maheshwari School): subtle staggered pure fade-in
        const c1U = clamp01((p - eW.card1Start) / (eW.card1End - eW.card1Start));
        applyEduFadeIn(eduCard1, c1U);
      }
    }

    // ------------------------------------------------------------------
    // CHAPTER 04: ARCHITECTURE_NODES / PROJECTS
    //   1) Title + filter bar enter FROM BELOW (opposite of Step 2!)
    //   2) Project 1 rises from below, scales slightly (1.06), locks in place
    //   3) After Project 1 locks, Project 2 rises/scales/locks
    //   4) After Project 2 locks, Project 3 rises/scales/locks
    //   5) Pagination settles cleanly, then EVERYTHING clears to blank #050505 void
    // ------------------------------------------------------------------
    if (projScene) {
      if (p < pW.enterStart || p > pW.exitEnd) {
        gsap.set(projScene, { autoAlpha: 0, scale: 1, yPercent: 0 });
      } else {
        let sceneAlpha = 1;
        let sceneScale = 1;
        let sceneY = 0;

        if (p > pW.holdEnd) {
          const ex = clamp01((p - pW.holdEnd) / (pW.exitEnd - pW.holdEnd));
          const smoothEx = ex * ex * (3 - 2 * ex);
          sceneAlpha = 1 - smoothEx;
          sceneScale = 1 - smoothEx * 0.08;
          sceneY = -smoothEx * 10;
        }

        gsap.set(projScene, {
          autoAlpha: sceneAlpha,
          scale: sceneScale,
          yPercent: sceneY,
          xPercent: 0,
          rotationX: 0,
          rotationY: 0,
          rotationZ: 0,
          z: 0,
          force3D: true,
        });

        // Title enters FROM BELOW (smooth deceleration into header position)
        if (projTitle) {
          const tU = clamp01((p - pW.enterStart) / (pW.titleEnd - pW.enterStart));
          const sU = tU * tU * (3 - 2 * tU);
          gsap.set(projTitle, {
            y: (1 - sU) * 340,
            scale: 0.94 + sU * 0.06,
            autoAlpha: Math.min(1, tU * 1.4),
            transformOrigin: 'left center',
            force3D: true,
          });
        }

        // Filter bar rises gently right after title
        if (projFilters) {
          const fU = clamp01((p - pW.filtersStart) / (pW.filtersEnd - pW.filtersStart));
          const sfU = fU * fU * (3 - 2 * fU);
          gsap.set(projFilters, {
            y: (1 - sfU) * 140,
            autoAlpha: sfU,
            force3D: true,
          });
        }

        // Re-query cards dynamically so filtering/pagination stays synced
        const projCards = projScene.querySelectorAll('[data-proj-card]');
        const cardRanges = [
          [pW.card0Start, pW.card0End],
          [pW.card1Start, pW.card1End],
          [pW.card2Start, pW.card2End],
        ];
        projCards.forEach((card, idx) => {
          const [cs, ce] = cardRanges[idx] || [pW.card2Start, pW.card2End];
          const cU = clamp01((p - cs) / (ce - cs));
          applyProjectRise(card, cU);
        });

        // Pagination fades in gently once cards are arriving
        const projPage = projScene.querySelector('[data-proj-pagination]');
        if (projPage) {
          const pgU = clamp01((p - pW.pageStart) / (pW.pageEnd - pW.pageStart));
          const spgU = pgU * pgU * (3 - 2 * pgU);
          gsap.set(projPage, {
            y: (1 - spgU) * 28,
            autoAlpha: spgU,
            force3D: true,
          });
        }
      }
    }

    // ------------------------------------------------------------------
    // CHAPTER 05: SYSTEM_DEPENDENCIES (Full-screen 3D Cylinder + POV Title + SkillStack)
    //   1) Emerges smoothly from blank #050505 void
    //   2) Locks full-bleed while SkillCylinder3D handles tilt, POV title rush,
    //      CW/CCW counter-rotating rings, and in-cylinder SkillStack card
    //   3) Smoothly fades & zooms forward out the far end into Logs
    // ------------------------------------------------------------------
    if (skillsScene) {
      if (p < sW.enterStart || p > sW.exitEnd) {
        gsap.set(skillsScene, { autoAlpha: 0, scale: 1 });
      } else if (p < sW.holdStart) {
        const u = clamp01((p - sW.enterStart) / (sW.holdStart - sW.enterStart));
        const smooth = u * u * (3 - 2 * u);
        gsap.set(skillsScene, {
          autoAlpha: smooth,
          scale: 0.94 + smooth * 0.06,
          force3D: true,
        });
      } else if (p <= sW.holdEnd) {
        gsap.set(skillsScene, {
          autoAlpha: 1,
          scale: 1,
          clearProps: 'transform',
        });
      } else {
        const u = clamp01((p - sW.holdEnd) / (sW.exitEnd - sW.holdEnd));
        const smooth = u * u * (3 - 2 * u);
        gsap.set(skillsScene, {
          autoAlpha: 1 - smooth,
          scale: 1 + smooth * 0.06,
          force3D: true,
        });
      }
    }

    // ------------------------------------------------------------------
    // CHAPTER 06: LIVE_SERVER_LOGS (Noomo Showreel reveal + zoom-out entries)
    //   1) Enters as a small rectangular viewport from BELOW, scaling & rising
    //      to take the complete viewport
    //   2) Each log entry appears sequentially with fade-in + zoom-out
    //      (oversized centered on its final slot -> shrinks cleanly into place)
    //   3) Footer cursor fades in, then subtly recedes as Contact curtain drops
    // ------------------------------------------------------------------
    if (logsScene) {
      if (p < lW.enterStart || p > lW.exitEnd) {
        gsap.set(logsScene, {
          autoAlpha: 0,
          scale: 0.38,
          yPercent: 44,
          borderRadius: 18,
          border: '1px solid rgba(0, 173, 216, 0.35)',
        });
      } else {
        if (p < lW.expandEnd) {
          const u = clamp01((p - lW.enterStart) / (lW.expandEnd - lW.enterStart));
          const smooth = u * u * (3 - 2 * u);
          const scale = 0.38 + smooth * 0.62; // 0.38 -> 1.00 full viewport!
          const yPct = (1 - smooth) * 44; // rises from BELOW
          const radius = (1 - smooth) * 18;
          const borderAlpha = (1 - smooth) * 0.45;
          gsap.set(logsScene, {
            autoAlpha: Math.min(1, u * 1.6),
            scale,
            yPercent: yPct,
            borderRadius: radius,
            border: `1px solid rgba(0, 173, 216, ${borderAlpha.toFixed(3)})`,
            transformOrigin: 'center center',
            force3D: true,
          });
        } else if (p <= lW.holdEnd) {
          gsap.set(logsScene, {
            autoAlpha: 1,
            scale: 1,
            yPercent: 0,
            borderRadius: 0,
            border: '1px solid rgba(0, 173, 216, 0)',
            clearProps: 'transform',
          });
        } else {
          const ex = clamp01((p - lW.holdEnd) / (lW.exitEnd - lW.holdEnd));
          const smoothEx = ex * ex * (3 - 2 * ex);
          gsap.set(logsScene, {
            autoAlpha: 1 - smoothEx * 0.65,
            scale: 1 - smoothEx * 0.05,
            yPercent: -smoothEx * 4,
            borderRadius: 0,
            border: '1px solid rgba(0, 173, 216, 0)',
            force3D: true,
          });
        }

        // Header eases in gently with the Showreel expansion
        if (logsHeader) {
          const hU = clamp01((p - (lW.enterStart + 0.008)) / (lW.expandEnd - lW.enterStart));
          const sH = hU * hU * (3 - 2 * hU);
          gsap.set(logsHeader, {
            autoAlpha: sH,
            y: (1 - sH) * 16,
            force3D: true,
          });
        }

        // Sequential fade-in + zoom-out for each log entry
        const totalEntries = logEntries.length || 1;
        const span = lW.entriesEnd - lW.entriesStart;
        const entryDur = Math.min(0.022, span * 0.34);
        const step = totalEntries > 1 ? (span - entryDur) / (totalEntries - 1) : 0;

        logEntries.forEach((entry, idx) => {
          const es = lW.entriesStart + idx * step;
          const eU = clamp01((p - es) / entryDur);
          applyLogZoomOut(entry, eU);
        });

        // STREAM_END cursor fades in once final entries settle
        if (logsFooter) {
          const fU = clamp01((p - (lW.entriesEnd - 0.01)) / 0.016);
          const sF = fU * fU * (3 - 2 * fU);
          gsap.set(logsFooter, { autoAlpha: sF, y: (1 - sF) * 6, force3D: true });
        }
      }
    }

    // ------------------------------------------------------------------
    // CHAPTER 07: CONTACT_NODE (Theater Curtain From Above — Noomo sigmoid)
    //   Drops cleanly OVER Logs using clip-path + subtle vertical drop
    //   driven by exact `noomoCurtainEase`.
    // ------------------------------------------------------------------
    if (contactScene) {
      if (p < cW.enterStart) {
        gsap.set(contactScene, {
          autoAlpha: 0,
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
          yPercent: -6,
        });
      } else {
        const rawU = clamp01((p - cW.enterStart) / (cW.holdStart - cW.enterStart));
        const eased = noomoCurtainEase(rawU);
        const revealPct = (eased * 100).toFixed(3);
        const dropY = (1 - eased) * -6;

        gsap.set(contactScene, {
          autoAlpha: 1,
          clipPath: `polygon(0% 0%, 100% 0%, 100% ${revealPct}%, 0% ${revealPct}%)`,
          yPercent: rawU >= 0.999 ? 0 : dropY,
          force3D: true,
        });

        if (contactHeader) {
          const hU = clamp01((rawU - 0.18) / 0.52);
          const sH = 1 - Math.pow(1 - hU, 3);
          gsap.set(contactHeader, {
            autoAlpha: sH,
            y: (1 - sH) * -18,
            force3D: true,
          });
        }

        if (contactCard) {
          const kU = clamp01((rawU - 0.28) / 0.62);
          const sK = 1 - Math.pow(1 - kU, 3);
          gsap.set(contactCard, {
            autoAlpha: 0.2 + sK * 0.8,
            y: (1 - sK) * -28,
            scale: 0.97 + sK * 0.03,
            force3D: true,
          });
        }
      }
    }

    // Strict pointer-events isolation (only centered active scene accepts clicks/hover)
    if (heroScene) heroScene.style.pointerEvents = heroPhase < 0.45 ? 'auto' : 'none';
    if (termScene) {
      const termActive = p >= tW.holdStart - 0.02 && p <= tW.holdEnd + 0.015;
      termScene.style.pointerEvents = termActive ? 'auto' : 'none';
    }
    if (eduScene) {
      const eduActive = p >= eW.card0End - 0.01 && p <= eW.holdEnd + 0.01;
      eduScene.style.pointerEvents = eduActive ? 'auto' : 'none';
    }
    if (projScene) {
      const projActive = p >= pW.card0End - 0.01 && p <= pW.holdEnd + 0.01;
      projScene.style.pointerEvents = projActive ? 'auto' : 'none';
    }
    if (skillsScene) {
      skillsScene.style.pointerEvents = p >= CHAPTER_WINDOWS.skills.enterStart + 0.01 && p <= CHAPTER_WINDOWS.skills.exitEnd - 0.01 ? 'auto' : 'none';
    }
    if (logsScene) {
      logsScene.style.pointerEvents = p >= lW.expandEnd - 0.01 && p <= lW.holdEnd + 0.015 ? 'auto' : 'none';
    }
    if (contactScene) {
      contactScene.style.pointerEvents = p >= CHAPTER_WINDOWS.contact.enterStart + 0.02 ? 'auto' : 'none';
    }
  };

  // Subtle Hero pointer tilt while Hero is on screen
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

  // Single master ScrollTrigger driving the entire cinema stage
  let lastChapterId = 'about';
  const st = ScrollTrigger.create({
    trigger: trackEl,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      const p = self.progress;
      updateChoreography(p);
      onProgress?.(p);

      const sW = CHAPTER_WINDOWS.skills;
      const skillsP = clamp01((p - sW.enterStart) / (sW.exitEnd - sW.enterStart));
      onSkillsProgress?.(skillsP);

      const active = getActiveChapter(p);
      if (active.id !== lastChapterId) {
        lastChapterId = active.id;
        onActiveChapterChange?.(active.label, active.id);
      }
    },
  });

  updateChoreography(st.progress);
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
