/**
 * Single source of truth for the fixed 3D Cinema Stage scroll timeline.
 * All chapters occupy normalized ranges within TOTAL_SCROLL_VH (0 -> 1).
 */
export const TOTAL_SCROLL_VH = 1150;

export const CHAPTERS = [
  { id: 'about', label: '01_IDENTITY', stop: 0.0 },
  { id: 'terminal', label: '02_TERMINAL_SESSION', stop: 0.165 },
  { id: 'education', label: '03_EDUCATION_NODES', stop: 0.38 },
  { id: 'projects', label: '04_ARCHITECTURE_NODES', stop: 0.58 },
  { id: 'skills', label: '05_SYSTEM_DEPENDENCIES', stop: 0.72 },
  { id: 'logs', label: '06_LIVE_SERVER_LOGS', stop: 0.896 },
  { id: 'contact', label: '07_CONTACT_NODE', stop: 1.0 },
];

export const CHAPTER_STOPS = CHAPTERS.reduce((acc, ch) => {
  acc[ch.id] = ch.stop;
  return acc;
}, {});

export const CHAPTER_WINDOWS = {
  // Very short initial breath so scrolling reacts immediately (no stuck feeling!)
  about: { start: 0.0, holdEnd: 0.008, exitEnd: 0.15 },
  // Overlaps smoothly with Hero exiting down along the same 3D carousel drum
  terminal: { enterStart: 0.008, holdStart: 0.15, holdEnd: 0.185, arcEnd: 0.215, exitEnd: 0.262 },
  // Step 2: Grid opens -> Terminal flies PAST camera (zoom IN & fade) -> Title zooms IN from deep grid & rises -> 2 cards pure fade-in after title lands
  education: {
    enterStart: 0.242,
    titleZoomEnd: 0.288,
    titleRiseEnd: 0.322,
    card0Start: 0.326,
    card0End: 0.356,
    card1Start: 0.340,
    card1End: 0.370,
    holdStart: 0.370,
    holdEnd: 0.398,
    exitEnd: 0.432,
  },
  // Step 3: Title enters FROM BELOW -> Card 0 rises/scales/locks -> Card 1 -> Card 2 -> clears to blank #050505 void
  projects: {
    enterStart: 0.422,
    titleEnd: 0.456,
    filtersStart: 0.440,
    filtersEnd: 0.466,
    card0Start: 0.458,
    card0End: 0.496,
    card1Start: 0.496,
    card1End: 0.532,
    card2Start: 0.532,
    card2End: 0.568,
    pageStart: 0.558,
    pageEnd: 0.576,
    holdStart: 0.570,
    holdEnd: 0.592,
    exitEnd: 0.620,
    voidEnd: 0.635,
  },
  skills: { enterStart: 0.632, holdStart: 0.665, holdEnd: 0.775, exitEnd: 0.812 },
  logs: {
    enterStart: 0.792,
    expandEnd: 0.830,
    entriesStart: 0.824,
    entriesEnd: 0.896,
    holdStart: 0.892,
    holdEnd: 0.916,
    exitEnd: 0.945,
  },
  contact: { enterStart: 0.916, holdStart: 0.965, end: 1.0 },
};

export function getActiveChapter(progress) {
  if (progress < 0.115) return CHAPTERS[0];
  if (progress < 0.24) return CHAPTERS[1];
  if (progress < 0.422) return CHAPTERS[2];
  if (progress < 0.628) return CHAPTERS[3];
  if (progress < 0.80) return CHAPTERS[4];
  if (progress < 0.925) return CHAPTERS[5];
  return CHAPTERS[6];
}

export function progressToScrollY(progress) {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return Math.max(0, Math.min(maxScroll, progress * maxScroll));
}
