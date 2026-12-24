import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NOOMO_TOKENS } from '../../noomo-motion-blueprint.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Exact WebGL Camera & OrbitControls Target keyframes extracted from
 * MOTION_BLUEPRINT.md Section 4 (Noomo Agency live audit).
 */
export const NOOMO_CAMERA_SEGMENTS = {
  joystick: {
    // Seg 1: 0 -> 200vmin (Hero -> Terminal Session) — diagonal pull-in
    camFrom: { x: 2.093, y: -4.505, z: 44.601 },
    camTo: { x: -2.484, y: 3.733, z: 30.641 },
    targetFrom: { x: 4.093, y: -7.005, z: 0.601 },
    targetTo: { x: 7.958, y: -0.55, z: 1.019 },
    rangeVmin: [0, 200],
    pointerMove: true,
    // Derived 2.5D GPU transform mapping (preserves exact directional feel)
    enter: { x: 56, y: 48, scale: 0.92, rotationX: 5, rotationY: -6 },
    rest: { x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0 },
  },
  middle: {
    // Seg 2: 205 -> 400vmin (Terminal -> Education Nodes) — pan right & climb
    camFrom: { x: -2.484, y: 3.733, z: 30.641 },
    camTo: { x: -1.475, y: 9.953, z: 18.201 },
    targetFrom: { x: 7.958, y: -0.55, z: 1.019 },
    targetTo: { x: 14.485, y: 5.069, z: -2.278 },
    rangeVmin: [205, 400],
    pointerMove: true,
    enter: { x: -64, y: 56, scale: 0.93, rotationX: 4, rotationY: 5 },
    rest: { x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0 },
  },
  space: {
    // Seg 3: 405 -> 600vmin (Education -> Projects) — sharp climb to top tier
    camFrom: { x: -1.475, y: 9.953, z: 18.201 },
    camTo: { x: 0.783, y: 14.749, z: 13.3 },
    targetFrom: { x: 14.485, y: 5.069, z: -2.278 },
    targetTo: { x: 15.777, y: 12.603, z: -0.428 },
    rangeVmin: [405, 600],
    pointerMove: true,
    enter: { x: 42, y: 74, scale: 0.92, rotationX: 6, rotationY: -3.5 },
    rest: { x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0 },
  },
  bunny: {
    // Seg 4: 605 -> 800vmin (Projects internal diorama push-in)
    camFrom: { x: 0.783, y: 14.749, z: 13.3 },
    camTo: { x: 4.024, y: 22.301, z: 7.031 },
    targetFrom: { x: 15.777, y: 12.603, z: -0.428 },
    targetTo: { x: 17.443, y: 20.712, z: 0.431 },
    rangeVmin: [605, 800],
    pointerMove: true,
    enter: { x: 32, y: 42, scale: 0.95, rotationX: 3.5, rotationY: -2.5 },
    rest: { x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0 },
  },
  seo: {
    // Seg 5: 805 -> 1000vmin (Projects -> Skills Cylinder approach; mouse camera off)
    camFrom: { x: 4.024, y: 22.301, z: 7.031 },
    camTo: { x: 23.346, y: 20.432, z: 2.102 },
    targetFrom: { x: 17.443, y: 20.712, z: 0.431 },
    targetTo: { x: 23.342, y: 20.293, z: 1.263 },
    rangeVmin: [805, 1000],
    pointerMove: false,
    enter: { x: 52, y: -16, scale: 0.96, rotationX: 0, rotationY: -4 },
    rest: { x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0 },
  },
  video: {
    // Seg 6: 1005 -> 1250vmin (Skills Cylinder lock-on)
    camFrom: { x: 23.346, y: 20.432, z: 2.102 },
    camTo: { x: 23.321, y: 15.607, z: 3.911 },
    targetFrom: { x: 23.342, y: 20.293, z: 1.263 },
    targetTo: { x: 23.301, y: 15.457, z: 1.984 },
    rangeVmin: [1005, 1250],
    pointerMove: false,
    enter: { x: 0, y: -24, scale: 0.96, rotationX: 0, rotationY: 0 },
    rest: { x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0 },
  },
  reviews: {
    // Seg 7: 1300 -> 1500vmin (Vertical micro-tilt -1.45 units)
    camFrom: { x: 23.321, y: 15.607, z: 3.911 },
    camTo: { x: 23.312, y: 14.16, z: 4.024 },
    targetFrom: { x: 23.301, y: 15.457, z: 1.984 },
    targetTo: { x: 23.292, y: 14.01, z: 2.097 },
    rangeVmin: [1300, 1500],
    pointerMove: false,
    enter: { x: 0, y: 28, scale: 0.97, rotationX: 3, rotationY: 0 },
    rest: { x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0 },
  },
  awards: {
    // Seg 8: 1600 -> 1800vmin (Logs vertical descent -2.72 units)
    camFrom: { x: 23.312, y: 14.16, z: 4.024 },
    camTo: { x: 23.292, y: 11.443, z: 4.236 },
    targetFrom: { x: 23.292, y: 14.01, z: 2.097 },
    targetTo: { x: 23.272, y: 11.293, z: 2.309 },
    rangeVmin: [1600, 1800],
    pointerMove: false,
    enter: { x: 0, y: 42, scale: 0.95, rotationX: 4, rotationY: 0 },
    rest: { x: 0, y: 0, scale: 1, rotationX: 0, rotationY: 0 },
  },
};

/**
 * Computes normalized background grid depth drift from global scroll progress,
 * mirroring the 3D camera panning/climbing/zooming across the entire journey.
 */
function bindCameraBackdrop(root) {
  const backdrop = root.querySelector('[data-camera-backdrop]');
  if (!backdrop) return;

  const scrollTarget =
    root && root !== document && typeof root.getBoundingClientRect === 'function'
      ? root
      : document.body;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: scrollTarget,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
    },
  });

  // Normalized keyframe path matching the 8 camera segments (0 -> 100%)
  // Seg 1 (diagonal pull-in) -> Seg 2 (pan right & climb) -> Seg 3 (sharp climb)
  // -> Seg 4 (push in) -> Seg 5 (sweep right, disengage) -> Seg 6 (lock)
  // -> Seg 7 (micro-tilt) -> Seg 8 (descend) -> settle
  tl.fromTo(
    backdrop,
    { xPercent: 0, yPercent: 0, scale: 1 },
    { xPercent: -3.5, yPercent: -2.5, scale: 1.08, ease: 'power2.inOut', duration: 0.16 }
  )
    .to(backdrop, { xPercent: 2.5, yPercent: -6, scale: 1.14, ease: 'power2.inOut', duration: 0.14 })
    .to(backdrop, { xPercent: 1, yPercent: -10, scale: 1.2, ease: 'power2.inOut', duration: 0.16 })
    .to(backdrop, { xPercent: -2, yPercent: -14, scale: 1.24, ease: 'power2.inOut', duration: 0.12 })
    .to(backdrop, { xPercent: 4, yPercent: -12, scale: 1.12, ease: 'power2.inOut', duration: 0.14 })
    .to(backdrop, { xPercent: 0, yPercent: -8, scale: 1.06, ease: 'power2.inOut', duration: 0.14 })
    .to(backdrop, { xPercent: 0, yPercent: -4, scale: 1.02, ease: 'power2.inOut', duration: 0.14 });
}

/**
 * Initializes the Noomo-faithful 2.5D camera rig across sections tagged with
 * `data-camera-stage="<segmentKey>"`.
 *
 * Uses GPU-only transforms (`translate3d`, `rotateX/Y`, `scale`) and ALWAYS settles
 * flat (`0, 0, 1, 0, 0`) at the focal plateau so inputs, buttons, and hovers stay crisp.
 */
export function initCameraRig(root = document) {
  const mm = gsap.matchMedia();
  const qAll = (selector) => Array.from(root.querySelectorAll(selector));

  mm.add(NOOMO_TOKENS.media, (context) => {
    const { isDesktop, isMobile, finePointer, reduceMotion } = context.conditions;
    const cleanups = [];

    if (reduceMotion) {
      qAll('[data-camera-stage]').forEach((el) => {
        gsap.set(el, { clearProps: 'transform,opacity,willChange' });
      });
      return () => cleanups.forEach((fn) => fn());
    }

    if (isDesktop) {
      bindCameraBackdrop(root);

      let pointerCameraEnabled = true;
      const pointerTarget = root.querySelector('[data-camera-backdrop]');
      let rotXTo = null;
      let rotYTo = null;

      if (pointerTarget && finePointer) {
        gsap.set(pointerTarget, { transformPerspective: 1400 });
        rotXTo = gsap.quickTo(pointerTarget, 'rotationX', { duration: 1.8, ease: 'power2.out' });
        rotYTo = gsap.quickTo(pointerTarget, 'rotationY', { duration: 1.8, ease: 'power2.out' });

        const onMove = (e) => {
          if (!pointerCameraEnabled) return;
          const nx = (e.clientX / window.innerWidth - 0.5) * 2;
          const ny = (e.clientY / window.innerHeight - 0.5) * 2;
          rotXTo(-ny * 1.4);
          rotYTo(nx * 1.8);
        };

        window.addEventListener('pointermove', onMove, { passive: true });
        cleanups.push(() => window.removeEventListener('pointermove', onMove));
      }

      qAll('[data-camera-stage]').forEach((stage) => {
        const key = stage.getAttribute('data-camera-stage');
        const seg = NOOMO_CAMERA_SEGMENTS[key];
        if (!seg) return;

        // Find inner camera frame if provided so outer section anchor positions stay untouched
        const frame = stage.querySelector('[data-camera-frame]') || stage;
        gsap.set(frame, {
          transformPerspective: 1200,
          transformOrigin: 'center center',
        });

        // Camera travel IN -> flat focal plateau -> subtle exit drift
        const enterTl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: 'top 98%',
            end: 'top 24%',
            scrub: true,
            invalidateOnRefresh: true,
            onEnter: () => {
              pointerCameraEnabled = seg.pointerMove;
              if (!seg.pointerMove && rotXTo && rotYTo) {
                rotXTo(0);
                rotYTo(0);
              }
            },
            onLeaveBack: () => {
              // Restore pointer camera when scrolling back above `seo`
              if (key === 'seo' || key === 'video' || key === 'reviews' || key === 'awards') {
                pointerCameraEnabled = true;
              }
            },
          },
        });

        enterTl.fromTo(
          frame,
          {
            x: seg.enter.x,
            y: seg.enter.y,
            scale: seg.enter.scale,
            rotationX: seg.enter.rotationX,
            rotationY: seg.enter.rotationY,
            opacity: 0.72,
          },
          {
            x: seg.rest.x,
            y: seg.rest.y,
            scale: seg.rest.scale,
            rotationX: seg.rest.rotationX,
            rotationY: seg.rest.rotationY,
            opacity: 1,
            ease: NOOMO_TOKENS.eases.scrub,
          }
        );

        // Subtle camera pull-past exit (skipped if section opts out, e.g. pinned cylinder or final contact)
        if (stage.getAttribute('data-camera-exit') !== 'false') {
          gsap.fromTo(
            frame,
            { y: 0, scale: 1, opacity: 1 },
            {
              y: -28,
              scale: 0.98,
              opacity: 0.92,
              ease: NOOMO_TOKENS.eases.scrub,
              immediateRender: false,
              scrollTrigger: {
                trigger: stage,
                start: 'bottom 28%',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
              },
            }
          );
        }
      });
    } else if (isMobile) {
      // Mobile/tablet fallback: clean lightweight opacity/y entrance (no heavy 3D scrubs)
      qAll('[data-camera-stage]').forEach((stage) => {
        const frame = stage.querySelector('[data-camera-frame]') || stage;
        gsap.fromTo(
          frame,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: NOOMO_TOKENS.durations.mobileReveal,
            ease: NOOMO_TOKENS.eases.reveal,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: stage,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  });

  return {
    destroy: () => mm.revert(),
  };
}

/**
 * Smoothly scrolls to a DOM section id using Lenis on desktop (so the camera rig glides
 * through every intermediate transition) or native scroll on mobile/reduced-motion.
 */
export function scrollToSection(id, lenis = null) {
  const el = document.getElementById(id);
  if (!el) return false;

  if (lenis && typeof lenis.scrollTo === 'function') {
    lenis.scrollTo(el, {
      offset: -84,
      duration: 1.4,
      easing: NOOMO_TOKENS.lenis.easing,
    });
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  return true;
}
