# Portfolio 3D Cinema Experience — Animation Roadmap

> **Goal:** Transform Hassan Khan's portfolio from a normal stacked scrolling website into a **true one-section-at-a-time full-viewport 3D stage experience** inspired directly by [`https://noomoagency.com/`](https://noomoagency.com/), keeping the exact dark cyber-minimalist terminal design system (`#050505`, `#0E0E11`, `#222222`, `#EDEDED`, `#6E737D`, `#00ADD8`, `#659AD2`, `#47A248`, `Inter` + `JetBrains Mono`).

This file tracks every step so progress can be continued cleanly across separate chats.

---

## Core Architecture (Single Fixed Stage)

On desktop (`> 1024px`, motion allowed):
- **`#cinema-track`**: Tall invisible scroll container (`height: 1150vh`) driving a **single master GSAP `ScrollTrigger` timeline** synced with **Lenis** (`duration: 1.5s`, exponential ease-out).
- **`#cinema-stage`**: `position: fixed; inset: 0; overflow: hidden;` holding all 7 chapters as stacked `position: absolute; inset: 0;` scenes with `perspective: 1400px`.
- **Strict Separation:** Only **one active chapter** owns the screen during each focal plateau (`autoAlpha: 1, pointerEvents: 'auto'`); all other chapters stay hidden (`autoAlpha: 0, pointerEvents: 'none'`). Zero accidental peeking or card overlap.
- **Navbar Jump Links:** `[01]–[07]` in `Navbar.jsx` and terminal navigation commands scroll directly to each chapter's exact focal stop (`CHAPTER_STOPS`) via Lenis.
- **Mobile / Tablet (`<= 1024px`) & `prefers-reduced-motion`:** Clean normal vertical flow fallback so touch devices stay fast and accessible.

### Master Timeline Map (`TOTAL_SCROLL_VH = 1150`)

| Step | Chapter | ID | Active Window | Focal Stop | Planned Transition |
| --- | --- | --- | --- | --- | --- |
| 1 | `01_IDENTITY` | `about` | `0.00 → 0.14` | `0.00` | Full-screen Hero → **website floor drops DOWNWARD** (`yPercent: 0 → 105`, slight scale/tilt) |
| 1 | `02_TERMINAL_SESSION` | `terminal` | `0.08 → 0.28` | `0.17` | Enters **FROM ABOVE** as Hero drops down → locks flat & interactive → exits **DOWNWARD** |
| 2 | `03_EDUCATION_NODES` | `education` | `0.23 → 0.42` | `0.33` | Terminal goes down → **title enters from ABOVE first** → **2 cards fly horizontally on a quadratic Bezier arc** & lock side by side |
| 3 | `04_ARCHITECTURE_NODES` | `projects` | `0.38 → 0.60` | `0.53` | **Title enters from BELOW** → Project 1 rises/scales/locks → Project 2 rises/scales/locks → Project 3 rises/scales/locks → **clears to blank `#050505` void** |
| 4 | `05_SYSTEM_DEPENDENCIES` | `skills` | `0.62 → 0.80` | `0.69` | Full-screen **3D Skill Cylinder** (`100vw × 100vh`) → title dead-center inside circular face → **title flies past camera POV** → alternating CW/CCW rings → **in-cylinder SkillStack card** |
| 5 | `06_LIVE_SERVER_LOGS` | `logs` | `0.78 → 0.92` | `0.86` | **Noomo Showreel style:** small rectangle rises **from BELOW** & expands to full screen → each log **fades in + zooms out (shrinks)** from center of its final slot |
| 6 | `07_CONTACT_NODE` | `contact` | `0.90 → 1.00` | `1.00` | **Theater curtain drops FROM ABOVE** (`clip-path` + vertical drop with `noomoCurtainEase`) keeping existing Contact UI intact |

---

## Step-by-Step Checklist

### [x] Step 1 — Single-Stage 3D Cinema Engine + Hero → Terminal 3D Carousel Arc
- **Status:** Completed, Polished & Verified (`1440×730` & `1440×900`, zero console errors)
- **Fixes Applied After Review:**
  - Increased top/bottom `CinemaScene` clearance (`pt-28 pb-24`) + tightened `Hero` / `SectionHeader` vertical spacing (`43.95px` gap below navbar at `1440×730`, `128.74px` at `1440×900`).
  - Removed dead scroll plateaus (`holdEnd: 0.008`) and double-easing (`ease: 'none'` driven by snappier Lenis `duration: 1.1`) so `1 → 2` and `2 → 1` respond immediately with zero stuck feel.
  - Upgraded `01_IDENTITY ↔ 02_TERMINAL_SESSION` to a continuous trigonometric **3D cylindrical carousel arc** (`applyCarouselArc`: circular `y` + `z` pullback + subtle `x` parabolic sweep + `rotationX/Y/Z` drum banking).
- **Scope:**
  - Create `src/motion/cinemaConfig.js` (master `TOTAL_SCROLL_VH`, `CHAPTER_STOPS`, `CHAPTER_WINDOWS`, helper scroll function).
  - Create `src/motion/cinemaDirector.js` (master fixed-stage GSAP timeline synced with Lenis; full custom choreography for `01_IDENTITY` → `02_TERMINAL_SESSION`, clean isolated temporary slides for `03`–`07` so nothing is ever lost or overlapping).
  - Update `src/context/MotionContext.jsx` to drive `cinemaDirector` and map `scrollTo(id)` + active chapter callbacks to exact `CHAPTER_STOPS`.
  - Update `src/App.jsx` to render `#cinema-track` + fixed `#cinema-stage` on desktop (`> 1024px`) with clean normal-flow fallback on mobile/reduced-motion.
  - Update `src/components/Navbar.jsx` to reflect the live active chapter from scroll progress (instead of `IntersectionObserver`, which doesn't work on fixed stacked scenes!).
  - Polish `Hero.jsx` & `Terminal.jsx` to fill their full-screen stage centered cleanly with zero clipping or peeking.
- **How to Verify:**
  - Load at `1440×900`. Only `01_IDENTITY` is visible — zero trace of Terminal below.
  - Scroll down: Hero visibly drops **downward** in 3D perspective while `02_TERMINAL_SESSION` descends **from above** to fill the screen cleanly.
  - Terminal stays flat & interactive (`help`, typing, scrolling inside output) at `0.17`.
  - Navbar updates `MOD:` automatically and clicking `[01]`–`[07]` glides straight to each scene.

### [x] Step 2 — Terminal → Blank Grid Zoom → Education Semicircle Arc (`02` → `03`)
- **Status:** Completed & Verified (`1440×900`, zero console errors)
- **Implemented:**
  - Terminal continues its 3D carousel arc downward (`0.185 → 0.215`) until the center grid opens up, then executes `applyTerminalFlyPast` (`0.215 → 0.262`): **zooms IN (grows bigger toward camera, `scale: ~0.90 → 2.50`, `z: +680px`) & fades out** as the telemetry grid zooms forward (`1.10 → 1.40`).
  - `[03] EDUCATION_NODES` title emerges from deep inside the blank grid via **fade IN + zoom IN** (`scale: 0.35 → 1.20`, `z: -320px → 0`), then glides cleanly up-left to its final header slot (`1.20 → 1.0`).
  - Both Education cards (`NODE_01` IIIT Kota & `NODE_02` Shri. Maheshwari) stay fixed in their final horizontal positions and perform a clean staggered **pure fade-in** (`applyEduFadeIn`, no motion path) strictly **after** the title reaches its header slot.
- **Files:** `src/motion/cinemaConfig.js`, `src/motion/cinemaDirector.js`, `src/components/Education.jsx`.

### [x] Step 3 — Education → Projects Sequential Rise + Blank Void (`03` → `04` → void)
- **Status:** Completed & Verified (`1440×900`, zero console errors)
- **Implemented:**
  - `[04] ARCHITECTURE_NODES` title + filter bar enter **from BELOW** (opposite direction of Step 2!).
  - Project cards rise sequentially via `applyProjectRise`: Project 1 rises from below, scales slightly (`0.90 → 1.06 → 1.00`), and locks flat before Project 2 enters, then Project 3, then pagination fades in.
  - Dynamically re-queries `[data-proj-card]` so clicking filters (`GO`, `ALL`, etc.) & pagination stays synced.
  - Tightened `Projects.jsx` vertical density so header clears `<nav>` by **`66.69px`** and pagination clears `ActionDock` by **`15.47px`**.
  - Exiting Projects clears both cards and the background telemetry grid cleanly to a **pure blank `#050505` void** (`~62.5%`) before Step 4's full-screen 3D Skills Cylinder.
- **Files:** `src/motion/cinemaConfig.js`, `src/motion/cinemaDirector.js`, `src/components/Projects.jsx`.

### [x] Step 4 — Blank Void → Full-Screen 3D Skills Cylinder + POV Title + In-Cylinder SkillStack (`05`)
- **Status:** Completed & Build Verified (`npm.cmd run build` passed, zero errors)
- **Implemented:**
  - Expanded `SkillCylinder3D` to full `100vw × 100vh` seamless `#050505` depth (zero outer box border & corner brackets in cinema mode) and moved top telemetry readout cleanly below the fixed navbar (`pt-[72px]`).
  - Added dead-center `[05] // SYSTEM_LAYER` / `SYSTEM_DEPENDENCIES` POV title inside the circular cylinder opening that emerges from the void (`0.00 → 0.12`), holds poised (`0.12 → 0.24`), and **scales huge (`1.18 → 6.38`) & rushes past camera POV** (`0.24 → 0.44`) as the camera enters the tube.
  - Added alternating CW/CCW counter-rotating logo ring progression (`0.18 → 0.94`).
  - Added floating interactive **in-cylinder `SKILLSTACK_ENGINE.exe` card** (`[ PLAY SKILLSTACK → ]`) emerging inside the tunnel space (`0.54 → 0.86`, `pointer-events` enabled only while visible so tile hover raycasting stays unobstructed) and moved hover tooltip cleanly above `ActionDock` (`bottom-28`).
  - Moved `skillsScene` from paused timeline into `updateChoreography(p)` in `cinemaDirector.js` for seamless fade/scale transitions from the blank `#050505` void into Logs.
- **Files:** `src/motion/cinemaConfig.js`, `src/motion/cinemaDirector.js`, `src/components/Skills.jsx`, `src/components/SkillCylinder3D.jsx`.

### [x] Step 5 — Showreel-Style Logs Reveal + Zoom-Out Log Entries (`05` → `06`)
- **Status:** Completed & Build Verified (`npm.cmd run build` passed, zero errors)
- **Implemented:**
  - Moved `logsScene` out of the paused timeline into continuous `updateChoreography(p)` in `cinemaDirector.js`.
  - **Noomo Showreel reveal (`0.792 → 0.830`):** starts as a compact rectangular frame (`scale: 0.38`, `borderRadius: 18px`, subtle cyan frame border) rising from below (`yPercent: 44 → 0`) and expands smoothly to fill the full viewport with `bg-[#050505]`.
  - **Sequential `fade in + zoom out` log entries (`0.824 → 0.896`):** each of the 8 `[data-log-entry]` items starts oversized (`scale: 1.32 → 1.00`, `autoAlpha: 0 → 1`) centered on its own final slot and shrinks cleanly into place via `applyLogZoomOut`, followed by the `STREAM_END` cursor fading in.
  - Tightened `Logs.jsx` vertical density (`gap-2`, `py-2`, compact header margin) so all 8 entries + header + footer clear both the fixed Navbar and `ActionDock`.
  - Updated `[06] LOGS` navbar focal stop to `0.896` and shifted `contact.enterStart` to `0.916`.
- **Files:** `src/App.jsx`, `src/motion/cinemaConfig.js`, `src/motion/cinemaDirector.js`, `src/components/Logs.jsx`.

### [x] Step 6 — Contact Theater Curtain From Above (`06` → `07`)
- **Status:** Completed, Live-Browser Verified & Build Verified (`1440×760`, zero console errors)
- **Implemented:**
  - Moved `contactScene` out of the paused GSAP timeline into continuous `updateChoreography(p)` in `cinemaDirector.js` and removed the redundant timeline overhead entirely.
  - Raised `contactScene` `zIndex` to **`30`** (above `logsScene`'s `15`) so the theater curtain drops cleanly **over** `06_LIVE_SERVER_LOGS`.
  - Applied `clipPath: polygon(0% 0%, 100% 0%, 100% N%, 0% N%)` + vertical drop (`yPercent: -6 → 0`) using exact `noomoCurtainEase`, with staggered settles for `[data-contact-header]` and `[data-contact-card]`.
  - Fixed Section 4 (`04_ARCHITECTURE_NODES`) vertical density so at `1440×760` it clears `<nav>` by **`+39.01px`** and clears `ActionDock` by **`+25.79px`**.
  - Synced active chapter highlight (`text-[#00ADD8]`) in `Navbar.jsx` with scroll progress so `[01]–[07]` always match `MOD:`.
- **Files:** `src/motion/cinemaDirector.js`, `src/components/Contact.jsx`, `src/components/Projects.jsx`, `src/components/Navbar.jsx`, `src/App.jsx`.

### [ ] Step 7 — Full-Journey Polish, Mobile/Reduced-Motion Check & Final Verification
- **Scope:**
  - Audit every handoff for overlap, timing, blank gaps, and crisp `60fps` performance.
  - Verify `Navbar` links, Terminal commands, Project filters/pagination, SkillStack modal, Hover tooltips, mobile `<= 1024px` stacked flow, `prefers-reduced-motion`, zero console errors, and `npm run build`.

---

## How to Continue in a New Chat
Tell the agent: *"Read `ANIMATION_ROADMAP.md` and implement Step `<N>`."*
