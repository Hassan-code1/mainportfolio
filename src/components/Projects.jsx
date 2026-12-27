import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { FEATURED_PROJECTS, PROJECTS } from '../data/projects';
import { useMotion } from '../context/MotionContext';
import textCompressorImg from './assets-comp/text-compressor.jpeg';
import codzerImg from './assets-comp/codzerHome.png';
import wvModuleImg from './assets-comp/wvmodule.png';

// Map slugs to bundled images; any project with `image` on its data object overrides this.
const PROJECT_IMAGES = {
  'text-compressor': textCompressorImg,
  'codzer' : codzerImg,
  'wvmodule': wvModuleImg
};

// Half-size square pixel wipe grid (right -> left narrow 3-4px band, zero scaling)
const PIXEL_COLS = 18;
const PIXEL_ROWS = 12;
const BAND_WIDTH_COLS = 3.5; // only 3-4 pixels horizontally active at once

const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Exact checkerboard CSS mask matching the 18x12 tile grid so alternating pixels
// genuinely reveal the incoming vs. outgoing project images underneath the glass blur.
const CHECKER_MASK_STYLE = {
  WebkitMaskImage:
    'linear-gradient(45deg, #000 25%, transparent 25%), linear-gradient(-45deg, #000 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #000 75%), linear-gradient(-45deg, transparent 75%, #000 75%)',
  maskImage:
    'linear-gradient(45deg, #000 25%, transparent 25%), linear-gradient(-45deg, #000 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #000 75%), linear-gradient(-45deg, transparent 75%, #000 75%)',
  WebkitMaskSize: `${(200 / PIXEL_COLS).toFixed(4)}% ${(200 / PIXEL_ROWS).toFixed(4)}%`,
  maskSize: `${(200 / PIXEL_COLS).toFixed(4)}% ${(200 / PIXEL_ROWS).toFixed(4)}%`,
  WebkitMaskPosition: `0 0, 0 ${(100 / PIXEL_ROWS).toFixed(4)}%, ${(100 / PIXEL_COLS).toFixed(4)}% -${(100 / PIXEL_ROWS).toFixed(4)}%, -${(100 / PIXEL_COLS).toFixed(4)}% 0`,
  maskPosition: `0 0, 0 ${(100 / PIXEL_ROWS).toFixed(4)}%, ${(100 / PIXEL_COLS).toFixed(4)}% -${(100 / PIXEL_ROWS).toFixed(4)}%, -${(100 / PIXEL_COLS).toFixed(4)}% 0`,
};

/**
 * Hero visual for each featured project inside the left frame.
 * Renders real screenshot when available, or a clean editorial/technical
 * graphic plate for projects without a static cover screenshot yet.
 */
function ProjectHeroVisual({ project, index }) {
  if (!project) return null;
  const imgSrc = project.image || PROJECT_IMAGES[project.slug] || null;

  if (imgSrc) {
    return (
      <div className="relative w-full h-full bg-[#0A0A0C] overflow-hidden">
        <img
          src={imgSrc}
          alt={project.name}
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/70 via-transparent to-[#050505]/20 pointer-events-none" />
      </div>
    );
  }

  if (project.slug === 'codzer') {
    return (
      <div className="relative w-full h-full bg-[#EAEAE6] text-[#111111] overflow-hidden flex flex-col justify-between p-6 md:p-8 select-none">
        <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase text-[#444]">
          <span>CODZER // GO ENGINE</span>
          <span className="px-2 py-0.5 border border-[#111]/30 rounded-full">SANDBOX: DOCKER</span>
        </div>

        <div className="my-auto flex flex-col gap-3">
          <div className="font-sans font-bold tracking-tight leading-[0.95] text-4xl sm:text-5xl xl:text-6xl text-[#0A0A0C]">
            <span className="text-[#007B9E]">ISOLATED</span>
            <br />
            EXECUTION
            <br />
            AT SCALE
          </div>
          <div className="grid grid-cols-3 gap-2 max-w-md pt-2 font-mono text-[10px]">
            <div className="border border-[#111]/20 bg-white/70 px-2.5 py-2">
              <div className="text-[#666]">LATENCY</div>
              <div className="text-[#0A0A0C] font-bold text-sm">{project.latency}</div>
            </div>
            <div className="border border-[#111]/20 bg-white/70 px-2.5 py-2">
              <div className="text-[#666]">RUNTIME</div>
              <div className="text-[#0A0A0C] font-bold text-sm">Go + Moby</div>
            </div>
            <div className="border border-[#111]/20 bg-white/70 px-2.5 py-2">
              <div className="text-[#666]">QUEUE</div>
              <div className="text-[#007B9E] font-bold text-sm">Channels</div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#444] border-t border-[#111]/15 pt-3 pr-20">
          <span>WORKERS → DOCKER → POSTGRES</span>
          <span className="text-[#0A0A0C] font-bold">NODE_0{index + 1}</span>
        </div>
      </div>
    );
  }

  // WVModule (Waveguide Propagation & RF Lab)
  return (
    <div className="relative w-full h-full bg-[#090C12] text-[#EDEDED] overflow-hidden flex flex-col justify-between p-6 md:p-8 select-none">
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 65% 48%, rgba(0,173,216,0.35), transparent 52%), linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 34px 34px, 34px 34px',
        }}
      />

      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#6E737D]">
        <span>WVMODULE // RF LAB</span>
        <span className="text-[#00ADD8]">TE / TM SOLVER</span>
      </div>

      <div className="relative z-10 my-auto flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="font-sans font-bold tracking-tight leading-[0.96] text-3xl sm:text-4xl xl:text-5xl">
            WAVEGUIDE
            <br />
            <span className="text-[#00ADD8]">MAXWELL</span>
            <br />
            WORKBENCH
          </div>
          <div className="font-mono text-[11px] text-[#659AD2] pt-1">
            5,100 MODES · 5.21 ms · O(N log N)
          </div>
        </div>

        <svg
          viewBox="0 0 180 180"
          className="hidden sm:block w-36 h-36 xl:w-44 xl:h-44 shrink-0 opacity-90"
          aria-hidden="true"
        >
          <circle cx="90" cy="90" r="80" fill="none" stroke="rgba(0,173,216,0.45)" strokeWidth="1.2" />
          <circle cx="115" cy="90" r="55" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          <circle cx="135" cy="90" r="35" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
          <line x1="10" y1="90" x2="170" y2="90" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
          <path
            d="M 28 110 C 60 35, 130 35, 152 92 C 138 140, 82 145, 62 108"
            fill="none"
            stroke="#00ADD8"
            strokeWidth="2.2"
          />
          <circle cx="62" cy="108" r="4" fill="#EDEDED" />
          <circle cx="152" cy="92" r="3.5" fill="#47A248" />
        </svg>
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-[#6E737D] border-t border-[#222222] pt-3 pr-20">
        <span>2-PORT ABCD · S11 / S21 · VSWR</span>
        <span className="text-[#EDEDED]">NODE_0{index + 1}</span>
      </div>
    </div>
  );
}

/**
 * Corner square handles matching the crisp architectural wireframe aesthetic.
 */
function CornerHandles() {
  const cls = 'absolute w-2 h-2 bg-[#EDEDED] pointer-events-none z-30';
  return (
    <>
      <span className={`${cls} -top-1 -left-1`} aria-hidden="true" />
      <span className={`${cls} -top-1 -right-1`} aria-hidden="true" />
      <span className={`${cls} -bottom-1 -left-1`} aria-hidden="true" />
      <span className={`${cls} -bottom-1 -right-1`} aria-hidden="true" />
    </>
  );
}

const Projects = ({ onOpenProjects }) => {
  const { cinemaMode, projectsProgressRef } = useMotion();
  // Active details index (switches smoothly at midpoint of each wipe)
  const [activeIndex, setActiveIndex] = useState(0);

  const activeIndexRef = useRef(0);
  // Statically mounted layer refs (all 3 projects stay mounted -> ZERO flash race condition!)
  const layerRefs = useRef([]);
  const checkerLayerRefs = useRef([]);
  const tileRefs = useRef([]);
  const detailRef = useRef(null);
  const rightPanelRef = useRef(null);
  const headPanelRef = useRef(null);
  const tickerBandRef = useRef(null);
  const manualAnimRef = useRef(null);

  const count = FEATURED_PROJECTS.length; // 3 featured projects max
  const activeProject = FEATURED_PROJECTS[activeIndex] || FEATURED_PROJECTS[0];

  const handleOpenAll = (e) => {
    if (onOpenProjects) {
      e.preventDefault();
      onOpenProjects();
    }
  };

  /**
   * Synchronously updates all 3 statically mounted project layers and the
   * narrow 3-4 column glassmorphic pixel band sweeping RIGHT -> LEFT.
   * Because every project stays mounted in the DOM and is controlled directly
   * via style mutations (no async React setState swap), image 1 can NEVER
   * flash back on screen when transitioning into image 2 or image 3.
   */
  const applyGlassPixelBand = (fromIdx, toIdx, u, isTransitioning) => {
    const layers = layerRefs.current;
    const checkerLayers = checkerLayerRefs.current;
    const tiles = tileRefs.current;

    const showOnly = (idx) => {
      for (let i = 0; i < layers.length; i++) {
        const el = layers[i];
        if (!el) continue;
        if (i === idx) {
          el.style.zIndex = '2';
          el.style.opacity = '1';
          el.style.visibility = 'visible';
          el.style.clipPath = 'inset(0% 0% 0% 0%)';
        } else {
          el.style.zIndex = '0';
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          el.style.clipPath = 'inset(0% 0% 0% 100%)';
        }
      }
      for (let i = 0; i < checkerLayers.length; i++) {
        const el = checkerLayers[i];
        if (!el) continue;
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
        el.style.clipPath = 'inset(0% 0% 0% 100%)';
      }
      for (let i = 0; i < tiles.length; i++) {
        const el = tiles[i];
        if (!el) continue;
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
      }
    };

    if (!isTransitioning || fromIdx === toIdx) {
      showOnly(toIdx);
      return;
    }

    if (u <= 0.001) {
      showOnly(fromIdx);
      return;
    }

    if (u >= 0.999) {
      showOnly(toIdx);
      return;
    }

    // Move a fixed-width band (3.5 columns wide) cleanly from right edge (col 18) to left edge (col 0)
    const halfBandCols = BAND_WIDTH_COLS / 2;
    const centerCol = PIXEL_COLS + halfBandCols - u * (PIXEL_COLS + BAND_WIDTH_COLS);
    const bandLeftPct = clamp01((centerCol - halfBandCols) / PIXEL_COLS) * 100;
    const bandRightPct = clamp01((centerCol + halfBandCols) / PIXEL_COLS) * 100;
    const bandRightInset = Math.max(0, 100 - bandRightPct);

    // Position the 3 project layers synchronously
    for (let i = 0; i < layers.length; i++) {
      const el = layers[i];
      if (!el) continue;
      if (i === fromIdx) {
        el.style.zIndex = '1';
        el.style.opacity = '1';
        el.style.visibility = 'visible';
        el.style.clipPath = 'inset(0% 0% 0% 0%)';
      } else if (i === toIdx) {
        el.style.zIndex = '2';
        el.style.opacity = '1';
        el.style.visibility = 'visible';
        el.style.clipPath = `inset(0% 0% 0% ${bandRightPct.toFixed(3)}%)`;
      } else {
        el.style.zIndex = '0';
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
        el.style.clipPath = 'inset(0% 0% 0% 100%)';
      }
    }

    // Checkerboard alternating layer lives strictly INSIDE the 3-4 column moving band
    for (let i = 0; i < checkerLayers.length; i++) {
      const el = checkerLayers[i];
      if (!el) continue;
      if (i === toIdx) {
        el.style.opacity = '1';
        el.style.visibility = 'visible';
        el.style.clipPath = `inset(0% ${bandRightInset.toFixed(3)}% 0% ${bandLeftPct.toFixed(3)}%)`;
      } else {
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
        el.style.clipPath = 'inset(0% 0% 0% 100%)';
      }
    }

    // Glassmorphic blurred pixel divs: hide outside active band so GPU only blurs ~42 tiles!
    for (let i = 0; i < tiles.length; i++) {
      const el = tiles[i];
      if (!el) continue;

      const col = i % PIXEL_COLS;
      const colCenter = col + 0.5;
      const dist = Math.abs(colCenter - centerCol);

      if (dist > halfBandCols) {
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
      } else {
        el.style.visibility = 'visible';
        const edge = 1 - Math.max(0, (dist - (halfBandCols - 0.65)) / 0.65);
        el.style.opacity = clamp01(edge).toFixed(3);
      }
    }
  };

  // Scroll-driven showcase sequence (cinema mode across ALL screen sizes)
  useEffect(() => {
    if (!cinemaMode) {
      applyGlassPixelBand(0, 0, 0, false);
      return;
    }

    let rafId = 0;
    let lastP = -1;
    const tick = () => {
      const p = projectsProgressRef?.current ?? 0;

      if (Math.abs(p - lastP) > 0.0001) {
        lastP = p;

        //   0.00 -> 0.20 : Project 1 hold
        //   0.20 -> 0.44 : Right->Left glass pixel band 0 -> 1
        //   0.44 -> 0.60 : Project 2 hold
        //   0.60 -> 0.84 : Right->Left glass pixel band 1 -> 2
        //   0.84 -> 1.00 : Project 3 hold
        let fromIdx = 0;
        let toIdx = 0;
        let waveU = 0;
        let isTrans = false;
        let targetDetailIdx = 0;
        let detailAlpha = 1;
        let detailY = 0;

        if (p < 0.2) {
          fromIdx = 0;
          toIdx = 0;
          targetDetailIdx = 0;
        } else if (p < 0.44) {
          fromIdx = 0;
          toIdx = 1;
          waveU = clamp01((p - 0.2) / 0.24);
          isTrans = true;
          targetDetailIdx = waveU < 0.5 ? 0 : 1;
          const d = Math.abs(waveU - 0.5) * 2;
          detailAlpha = 0.25 + d * 0.75;
          detailY = waveU < 0.5 ? (1 - d) * -8 : (1 - d) * 8;
        } else if (p < 0.6) {
          fromIdx = 1;
          toIdx = 1;
          targetDetailIdx = 1;
        } else if (p < 0.84) {
          fromIdx = 1;
          toIdx = 2;
          waveU = clamp01((p - 0.6) / 0.24);
          isTrans = true;
          targetDetailIdx = waveU < 0.5 ? 1 : 2;
          const d = Math.abs(waveU - 0.5) * 2;
          detailAlpha = 0.25 + d * 0.75;
          detailY = waveU < 0.5 ? (1 - d) * -8 : (1 - d) * 8;
        } else {
          fromIdx = 2;
          toIdx = 2;
          targetDetailIdx = 2;
        }

        if (targetDetailIdx !== activeIndexRef.current && targetDetailIdx < count) {
          activeIndexRef.current = targetDetailIdx;
          setActiveIndex(targetDetailIdx);
        }

        applyGlassPixelBand(fromIdx, toIdx, waveU, isTrans);

        if (detailRef.current) {
          detailRef.current.style.opacity = detailAlpha.toFixed(3);
          detailRef.current.style.transform = `translate3d(0, ${detailY.toFixed(1)}px, 0)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [cinemaMode, projectsProgressRef, count]);

  // Interactive switcher fallback (runs the same synchronous glass pixel band)
  const triggerManualSwitch = (nextIdx) => {
    if (nextIdx === activeIndexRef.current || nextIdx < 0 || nextIdx >= count) return;
    if (manualAnimRef.current) cancelAnimationFrame(manualAnimRef.current);

    const prevIdx = activeIndexRef.current;
    const start = performance.now();
    const duration = 680;
    let swappedDetail = false;

    const step = (now) => {
      const u = clamp01((now - start) / duration);
      if (!swappedDetail && u >= 0.5) {
        swappedDetail = true;
        activeIndexRef.current = nextIdx;
        setActiveIndex(nextIdx);
      }
      applyGlassPixelBand(prevIdx, nextIdx, u, true);
      if (u < 1) {
        manualAnimRef.current = requestAnimationFrame(step);
      } else {
        applyGlassPixelBand(nextIdx, nextIdx, 1, false);
        manualAnimRef.current = null;
      }
    };
    manualAnimRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      if (manualAnimRef.current) cancelAnimationFrame(manualAnimRef.current);
    };
  }, []);

  // Cursor-following marquee matching velizardelyanov.dev:
  // - Rests flush at the bottom of the upper head panel (translateY = 0)
  // - Smoothly tracks cursor Y ONLY upward inside the head panel with power3.out damping
  // - Moving down into the description panel or leaving the details div glides smoothly back to 0
  useEffect(() => {
    const panel = rightPanelRef.current;
    const head = headPanelRef.current;
    const band = tickerBandRef.current;
    if (!panel || !head || !band) return;

    const canTrack =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canTrack) return;

    const yTo = gsap.quickTo(band, 'y', { duration: 0.55, ease: 'power3.out' });

    const onPointerMove = (e) => {
      const headRect = head.getBoundingClientRect();
      const bandHeight = band.offsetHeight;
      const maxUp = Math.max(0, headRect.height - bandHeight);
      const restCenterY = headRect.bottom - bandHeight / 2;

      const delta = e.clientY - restCenterY;
      const clampedY = Math.max(-maxUp, Math.min(0, delta));

      yTo(clampedY);
    };

    const onPointerLeave = () => {
      yTo(0);
    };

    panel.addEventListener('pointermove', onPointerMove, { passive: true });
    panel.addEventListener('pointerleave', onPointerLeave);

    return () => {
      panel.removeEventListener('pointermove', onPointerMove);
      panel.removeEventListener('pointerleave', onPointerLeave);
      gsap.set(band, { y: 0 });
    };
  }, []);

  // Build clickable link items for the scrolling marquee band
  const projectLinks = [];
  if (activeProject.links?.demo) {
    projectLinks.push({ label: 'LIVE DEMO', url: activeProject.links.demo });
  }
  if (activeProject.links?.repos?.length) {
    activeProject.links.repos.forEach((r) => {
      projectLinks.push({ label: r.label, url: r.url });
    });
  } else if (activeProject.links?.repo) {
    projectLinks.push({ label: 'REPOSITORY', url: activeProject.links.repo });
  }
  if (projectLinks.length === 0) {
    projectLinks.push({ label: 'VIEW WORK', url: '/projects', internal: true });
  }
  // Repeat enough times for a seamless continuous marquee loop
  const repeatCount = Math.max(4, Math.ceil(12 / projectLinks.length));
  const tickerItems = Array.from({ length: repeatCount }).flatMap(() => projectLinks);

  const indexLabel = `${String(activeIndex + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;

  return (
    <section id="projects" className="w-full flex flex-col">
      <div data-cinema-inner className="w-full flex flex-col gap-3">
        {/* TOP HEADER ROW: Bold "Work" heading + extra button pointing to /projects */}
        <div className="flex flex-wrap items-end justify-between gap-3 w-full">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-xs md:text-sm text-[#6E737D] tracking-widest">
              [02]
            </span>
            <h2 className="font-sans font-bold tracking-tight text-4xl sm:text-5xl lg:text-[3.2rem] text-[#EDEDED] leading-none">
              Work
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {!cinemaMode && (
              <div className="flex items-center gap-1 font-mono text-[11px]">
                {FEATURED_PROJECTS.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => triggerManualSwitch(idx)}
                    className={`px-2 py-1 border transition-colors cursor-pointer ${
                      idx === activeIndex
                        ? 'border-[#00ADD8] text-[#00ADD8] bg-[#0E0E11]'
                        : 'border-[#222222] text-[#6E737D] hover:text-[#EDEDED]'
                    }`}
                  >
                    0{idx + 1}
                  </button>
                ))}
              </div>
            )}

            <a
              href="/projects"
              onClick={handleOpenAll}
              className="inline-flex items-center gap-2 font-mono text-[11px] sm:text-xs px-4 py-2 border border-[#00ADD8] bg-[#050505]/90 text-[#00ADD8] hover:bg-[#00ADD8] hover:text-[#050505] hover:shadow-[0_0_16px_rgba(0,173,216,0.3)] transition-all cursor-pointer group"
            >
              <span>[ ALL PROJECTS ({PROJECTS.length}) ]</span>
              <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </div>

        {/* TWO-PANEL SHOWCASE (50/50 split docked in lower viewport; transparent right panel lets blurred Identity show through) */}
        <div className="relative w-full grid grid-cols-1 lg:grid-cols-2 lg:h-[min(44vh,420px)] border border-[#EDEDED]/55 bg-transparent">
          {/* LEFT PANEL: Statically mounted dual visuals + right->left glassmorphic alternating pixel band */}
          <div className="relative w-full h-[min(28dvh,210px)] sm:h-[min(34dvh,270px)] lg:h-full overflow-hidden border-b lg:border-b-0 lg:border-r border-[#EDEDED]/55">
            {/* Statically mounted project layers (z-0..2, zero React swap race condition!) */}
            {FEATURED_PROJECTS.map((proj, idx) => (
              <div
                key={proj.id}
                ref={(el) => {
                  layerRefs.current[idx] = el;
                }}
                className="absolute inset-0 will-change-[clip-path]"
                style={{
                  zIndex: idx === 0 ? 2 : 0,
                  opacity: idx === 0 ? 1 : 0,
                  visibility: idx === 0 ? 'visible' : 'hidden',
                  clipPath: idx === 0 ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 0% 100%)',
                }}
              >
                <ProjectHeroVisual project={proj} index={idx} />
              </div>
            ))}

            {/* Statically mounted checkerboard alternating layers (z-15) */}
            {FEATURED_PROJECTS.map((proj, idx) => (
              <div
                key={`checker-${proj.id}`}
                ref={(el) => {
                  checkerLayerRefs.current[idx] = el;
                }}
                className="absolute inset-0 z-[15] pointer-events-none will-change-[clip-path]"
                style={{
                  ...CHECKER_MASK_STYLE,
                  opacity: 0,
                  visibility: 'hidden',
                  clipPath: 'inset(0% 0% 0% 100%)',
                }}
                aria-hidden="true"
              >
                <ProjectHeroVisual project={proj} index={idx} />
              </div>
            ))}

            {/* Glassmorphic Blurred Pixel Overlay (z-20): Fixed 18x12 full-size squares, hidden outside active band */}
            <div
              className="absolute inset-0 z-20 pointer-events-none grid"
              style={{
                gridTemplateColumns: `repeat(${PIXEL_COLS}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${PIXEL_ROWS}, minmax(0, 1fr))`,
              }}
              aria-hidden="true"
            >
              {Array.from({ length: PIXEL_COLS * PIXEL_ROWS }).map((_, idx) => {
                const row = Math.floor(idx / PIXEL_COLS);
                const col = idx % PIXEL_COLS;
                const isIncomingTile = (row + col) % 2 === 0;
                return (
                  <div
                    key={idx}
                    ref={(el) => {
                      tileRefs.current[idx] = el;
                    }}
                    style={{
                      opacity: 0,
                      visibility: 'hidden',
                      backdropFilter: 'blur(9px)',
                      WebkitBackdropFilter: 'blur(9px)',
                      backgroundColor: isIncomingTile
                        ? 'rgba(237, 237, 237, 0.06)'
                        : 'rgba(5, 5, 5, 0.16)',
                      border: '1px solid rgba(255, 255, 255, 0.06)',
                    }}
                    className="w-full h-full"
                  />
                );
              })}
            </div>

            {/* Bottom-right index counter badge matching reference */}
            <div className="absolute bottom-3 right-3 z-30 bg-[#050505]/90 border border-[#222222] px-2.5 py-1 font-mono text-[11px] text-[#EDEDED] tracking-wider tabular-nums">
              {indexLabel}
            </div>

            <CornerHandles />
          </div>

          {/* RIGHT PANEL: Transparent (matching velizardelyanov.dev) so tilted blurred Identity clearly shows behind */}
          <div
            ref={rightPanelRef}
            className="relative w-full lg:h-full overflow-hidden flex flex-col justify-between bg-[#050505]/25"
          >
            <div ref={detailRef} className="flex-1 min-h-0 flex flex-col justify-between will-change-transform">
              {/* Upper Head Panel: Title, subtitle, metadata, index + bottom-docked marquee that tracks cursor upward */}
              <div ref={headPanelRef} className="relative flex-1 min-h-0 flex flex-col justify-between">
                <div className="px-3.5 py-2.5 sm:px-5 sm:py-4 md:px-6 md:py-5 flex flex-col gap-1 sm:gap-1.5">
                  <div className="flex items-start justify-between gap-3 sm:gap-4">
                    <div className="min-w-0">
                      <h3 className="font-sans font-bold text-lg sm:text-xl md:text-2xl xl:text-[1.65rem] text-[#EDEDED] tracking-tight leading-tight line-clamp-1">
                        {activeProject.name.split(' (')[0]}
                      </h3>
                      <div className="font-mono text-[9px] sm:text-[10px] md:text-[11px] text-[#EDEDED]/80 uppercase tracking-wider mt-0.5 sm:mt-1 truncate">
                        {activeProject.tags?.slice(0, 3).join(' · ') || 'SYSTEMS ENGINEERING'}
                      </div>
                      <div className="font-mono text-[9px] sm:text-[10px] md:text-[11px] text-[#6E737D] mt-0.5">
                        <span className="text-[#47A248]">{activeProject.status}</span>
                        {' / '}
                        <span className="text-[#659AD2]">{activeProject.latency}</span>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] sm:text-[11px] text-[#00ADD8] shrink-0 tabular-nums pt-0.5">
                      {indexLabel}
                    </span>
                  </div>
                </div>

                {/* Scrolling Ticker Band: clickable links, continuous motion, color-flip hover */}
                <div
                  ref={tickerBandRef}
                  className="group/marquee relative z-20 w-full shrink-0 overflow-hidden bg-[#EDEDED] hover:bg-[#00ADD8] text-[#050505] py-1.5 border-y border-[#EDEDED]/50 transition-colors duration-200 will-change-transform"
                >
                  <div className="work-ticker-track font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.16em] uppercase">
                    {tickerItems.map((link, i) => (
                      <a
                        key={`${link.label}-${i}`}
                        href={link.url}
                        target={link.internal ? undefined : '_blank'}
                        rel={link.internal ? undefined : 'noopener noreferrer'}
                        onClick={link.internal ? handleOpenAll : undefined}
                        className="inline-flex items-center gap-2 pr-4 whitespace-nowrap hover:opacity-75 transition-opacity cursor-pointer"
                      >
                        <span
                          className="w-1.5 h-1.5 bg-[#00ADD8] group-hover/marquee:bg-[#050505] inline-block shrink-0 transition-colors duration-200"
                          aria-hidden="true"
                        />
                        <span>{link.label}</span>
                        <ArrowUpRight size={11} className="shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Details: Description, tech stack pills & step indicator (links live in ticker above) */}
              <div className="px-3.5 py-2.5 sm:px-5 sm:py-4 md:px-6 md:py-5 flex flex-col gap-2 sm:gap-3">
                <p className="font-mono text-[10px] sm:text-[11px] md:text-xs text-[#EDEDED]/85 uppercase leading-relaxed line-clamp-2 sm:line-clamp-3 lg:line-clamp-4">
                  {activeProject.description}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#222222]/80">
                  <div className="flex flex-wrap gap-1.5">
                    {activeProject.stack.slice(0, 6).map((tech) => (
                      <span
                        key={tech}
                        className="px-1.5 py-0.5 font-mono text-[10px] border border-[#222222] bg-[#0E0E11]/90 text-[#EDEDED]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {FEATURED_PROJECTS.map((p, idx) => (
                      <span
                        key={p.id}
                        className={`h-1 transition-all duration-300 ${
                          idx === activeIndex ? 'w-5 bg-[#00ADD8]' : 'w-2 bg-[#222222]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <CornerHandles />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Projects;
