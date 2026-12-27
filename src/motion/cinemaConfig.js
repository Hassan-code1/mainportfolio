/**
 * Single source of truth for the fixed 3D Cinema Stage scroll timeline.
 * Order (6 chapters — Logs removed):
 *   01_IDENTITY (about)
 *   02_WORK (projects)               <- 01->02 velizardelyanov.dev tilt lock + pixel wipe
 *   03_SYSTEM_DEPENDENCIES (skills)  <- kept 02->03 void->cylinder transition
 *   04_TERMINAL_SESSION (terminal)   <- kept 03->04 grid return + arc entry
 *   05_EDUCATION_NODES (education)   <- 04->05 velizardelyanov.dev tilt lock (-8deg)
 *   06_CONTACT_NODE (contact)        <- 05->06 velizardelyanov.dev footer mirror (+6deg)
 */
export const TOTAL_SCROLL_VH = 1220;

export const CHAPTERS = [
  { id: 'about', label: '01_IDENTITY', stop: 0.0 },
  { id: 'projects', label: '02_WORK', stop: 0.145 },
  { id: 'skills', label: '03_SYSTEM_DEPENDENCIES', stop: 0.52 },
  { id: 'terminal', label: '04_TERMINAL_SESSION', stop: 0.69 },
  { id: 'education', label: '05_EDUCATION_NODES', stop: 0.84 },
  { id: 'contact', label: '06_CONTACT_NODE', stop: 1.0 },
];

export const CHAPTER_STOPS = CHAPTERS.reduce((acc, ch) => {
  acc[ch.id] = ch.stop;
  return acc;
}, {});

export const CHAPTER_WINDOWS = {
  // 01 IDENTITY: linear 1:1 scrub from first pixel -> locks tilted/blurred behind Work until Skills void
  about: {
    start: 0.0,
    holdEnd: 0.004,
    tiltEnd: 0.11,
    bgHoldEnd: 0.39,
    fadeOutEnd: 0.43,
  },
  // 02 WORK / PROJECTS: rises linearly from below concurrently (finishing just after Hero locks) -> bottom-docked 3-project showcase -> clears to #050505 void
  projects: {
    enterStart: 0.004,
    enterEnd: 0.122,
    holdStart: 0.122,
    holdEnd: 0.39,
    exitEnd: 0.435,
    voidEnd: 0.45,
  },
  // 03 SYSTEM_DEPENDENCIES: exact existing void -> full-screen 3D Cylinder -> exit
  skills: {
    enterStart: 0.445,
    holdStart: 0.482,
    holdEnd: 0.595,
    exitEnd: 0.635,
  },
  // 04 TERMINAL_SESSION: kept existing 03->04 entry; recedes counter-clockwise (-8deg) & locks behind Education
  terminal: {
    enterStart: 0.614,
    holdStart: 0.672,
    holdEnd: 0.71,
    tiltEnd: 0.818,
  },
  // 05 EDUCATION_NODES: rises linearly from below over tilted Terminal; recedes clockwise (+6deg) & locks behind Contact
  education: {
    enterStart: 0.71,
    enterEnd: 0.832,
    holdStart: 0.832,
    holdEnd: 0.875,
    tiltEnd: 0.992,
  },
  // 06 CONTACT_NODE: slides linearly up from below over tilted Education & Terminal (transparent background!)
  contact: {
    enterStart: 0.875,
    enterEnd: 1.0,
    end: 1.0,
  },
};

export function getActiveChapter(progress) {
  if (progress < 0.09) return CHAPTERS[0];
  if (progress < 0.435) return CHAPTERS[1];
  if (progress < 0.625) return CHAPTERS[2];
  if (progress < 0.765) return CHAPTERS[3];
  if (progress < 0.925) return CHAPTERS[4];
  return CHAPTERS[5];
}

export function progressToScrollY(progress) {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return Math.max(0, Math.min(maxScroll, progress * maxScroll));
}
