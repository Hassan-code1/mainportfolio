# Noomo Agency — Live Scroll Motion Blueprint (`MOTION_BLUEPRINT.md`)

A design-system-agnostic, production-verified motion choreography specification extracted directly from live inspection of [`https://noomoagency.com/`](https://noomoagency.com/) in Google Chrome via Chrome DevTools Protocol (`chrome-devtools-mcp`) plus verification against the site's loaded Nuxt 3 bundles and stylesheets.

Use this blueprint together with [`noomo-motion-blueprint.js`](./noomo-motion-blueprint.js) to apply Noomo's exact scroll pacing, easing curves, overlap timings, pinning/scrub ratios, and micro-interactions to **any** target website without altering the target site's colors, typography, layout, or assets.

---

## 1. Live Audit Environment & Telemetry

| Metric | Value |
| --- | --- |
| **Target URL** | `https://noomoagency.com/` (Nuxt 3 + Vue 3 SPA) |
| **Browser** | External Google Chrome 159 (via `chrome-devtools-mcp`) |
| **Measured Viewport** | `1536 × 730` CSS px (`devicePixelRatio: 1.25`, maximized window) |
| **Reference Viewport** | `1440 × 900` CSS px (exact pixel math included below via Noomo's unit formula) |
| **Responsive Unit Formula** | `pos(N) = Math.min(vw(N), vh(N))` (equivalent to `N * vmin`) |
| **Unit Multiplier** | `1vmin = 7.30px` (measured `1536×730`) · `1vmin = 9.00px` (reference `1440×900`) |
| **Total Scroll Height (Initial Live)** | `26,453px` (`36.24 × vh` at `730px` viewport height; `maxScroll = 25,723px`) |
| **200px Scroll Audit Samples** | `129` steps (`0` → `25,600px` in `200px` increments), `128` steps produced DOM deltas |
| **Active `ScrollTrigger` Instances** | `81` live instances (inspected via `window.smoother.scrollTrigger.constructor.getAll()`) |
| **Active CSS Animations (`document.getAnimations()`)** | `3` running (`scrollMove` pixel arrow bob, footer sprite `priteMove`, preloader/transition sprite) |
| **Animation & Scroll Stack** | **GSAP 3.14.2** + `ScrollSmoother` + `ScrollTrigger` + `ScrollToPlugin` + `MotionPathPlugin` + `CustomEase` + **Three.js r156** (DRACO GLTF/GLB + HDRI glass) |
| **Typography Loaded (Reference Only)** | `NeueRoman` (`NeueHaasDisplayRoman`), `NeueMachina` (`NeueMachina-Regular`) |

> **Audit Note on `home-news` Height:** During the initial navigation, `homeNews.b40c183e.css` encountered a transient `net::ERR_CONNECTION_RESET`. As a result, lazy-loaded article cover images in `.home-news` later expanded the bottom document height from `26,453px` → `31,344px` (`coverH: 1399–3163px`). Its exact CSS stylesheet rules were fetched and verified directly (`height: 18vw; width: calc(33.3333% - 10px)` on desktop, giving a normal rendered `.home-news` height of `~1,850–2,100px` at `1440px`). The scroll triggers for Sections `00`–`10` (`0vmin` → `2250vmin`) are unaffected because they are pinned to `body` and measured in `Math.min(vw(N), vh(N))`.

---

## 2. Global Scroll Physics & Layer Architecture

### 2.1 Smooth Scroll Engine Calibration

**Live Noomo Configuration** (`index.c514bc38.js` → `window.smoother`):
```js
ScrollSmoother.create({
  smooth: window.innerWidth > 1024 ? 1.5 : 0.2,
  smoothTouch: 0,
  normalizeScroll: true
});
```

- **Desktop (`> 1024px`)**: `smooth: 1.5` seconds lag catch-up, `smoothTouch: 0` (native touch inertia), `normalizeScroll: true` (unified wheel/touch/pin sync).
- **Mobile / Tablet (`<= 1024px`)**: `ScrollSmoother` is bypassed on non-desktop devices in favor of native `.index-page { overflow: auto; height: auto }` (fallback `smooth: 0.2` if mounted).
- **Portable Lenis Equivalent** (used in `noomo-motion-blueprint.js`):

| Parameter | Value | Why It Matches Noomo |
| --- | --- | --- |
| `duration` | `1.5` | Matches `ScrollSmoother.smooth: 1.5` glide settling time |
| `easing` | `(t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))` | Exponential ease-out curve with crisp start and silky tail |
| `lerp` | *(omit when using `duration`)* or `0.075` | Approximate per-frame damping equivalent at 60 Hz |
| `smoothWheel` | `true` | Smooth mouse wheel & trackpad inertia |
| `wheelMultiplier` | `1.0` | 1:1 natural scroll distance |
| `syncTouch` | `false` | Matches `smoothTouch: 0` (preserves native mobile momentum) |
| `touchMultiplier` | `1.0` | Native touch responsiveness |
| **GSAP Ticker Sync** | `lenis.on('scroll', ScrollTrigger.update)` + `gsap.ticker.add((t) => lenis.raf(t * 1000))` + `gsap.ticker.lagSmoothing(0)` | Single `rAF` heartbeat prevents scrub jitter or rubber-banding |
| **Reduced Motion Fallback** | `Lenis` disabled, native scroll restored | Honors `prefers-reduced-motion: reduce` |

### 2.2 Signature Easing Curves

| Role | Exact Noomo Curve | Equivalent / Usage |
| --- | --- | --- |
| **Preloader & Page Curtain** | SVG Path `M0,0 C0.282,0 0.364,0.53 0.446,0.676 0.522,0.812 0.606,1 1,1` | `1.2s` two-stage sigmoid ease (slow gather → brisk mid-sweep → soft settle). Implemented natively in `noomo-motion-blueprint.js` without requiring `CustomEase`. |
| **Camera / Hero / Case Scrubs** | `power2.inOut` (`cubic-bezier(0.45, 0, 0.55, 1)`) | Primary scroll-linked spatial easing across hero text, WebGL camera rigs, glass floats, and award pop-ins. |
| **Testimonials Rotation / Reveal** | `power2.out` (`cubic-bezier(0.33, 1, 0.68, 1)`) | Decelerating arrival for testimonial cards, DOM element fades (`showPageElements`), and magnetic resets. |
| **Case Tag Stagger Fade** | `power1.inOut` (`cubic-bezier(0.37, 0, 0.63, 1)`) | Short `0.4s` opacity reveals on case study tags, title, description, and CTA button. |
| **Hairline / Follower / Services** | `power1.out` (`cubic-bezier(0.25, 1, 0.5, 1)`) | `0.6s` horizontal hairline `scaleX(0 → 1)` draw; `0.3s` `quickTo` hover preview tracking. |
| **Ambient Idle Float** | `sine.inOut` (`cubic-bezier(0.37, 0, 0.63, 1)`) | Continuous `yoyo: true, repeat: -1` breathing (`2s–8s`) on floating 3D objects & testimonial cards. |
| **Continuous Linear Scrub / Spin** | `none` | `MotionPath` progress, awards tilt-to-flat-to-tilt scrubbing, `30s` orbital spins, showreel Y travel. |
| **Case Exit Warp** | `back.in(1.2)` | `1.5s` fling-out transition on project click (`x: +10, z: +8..+15`) before route curtain wipes. |
| **CSS Hover / Accordion** | `ease-in-out` (`0.3s`–`0.6s`) · `ease` (`0.35s`) | Nav underlines (`0.3s`), header slide (`0.5s`), button mask sweep (`0.6s`), accordion grid row (`0.35s`). |

### 2.3 Fixed + Smooth DOM Layer Stack

```mermaid
flowchart TB
  L1000["z-index: 1000 | .preloader (clip-path polygon wipe)"]
  L900["z-index: 900 | #transition (page curtain clip-path wipe)"]
  L10["z-index: 10 | header (fixed 96px, auto-hide .unactive)"]
  L5["z-index: 5 | .mobile-menu (<=1024px overlay drawer)"]
  L3["z-index: 3 | .bottom-fix (.scroll-down arrow + label)"]
  L2["z-index: 2 | #smooth-wrapper > #smooth-content + fixed overlays (.hero-text, .cases-texts, .testimonails-text, .proxy-parent)"]
  L0["z-index: 0 | #main-scene (Three.js r156 full-viewport canvas)"]

  L1000 --> L900 --> L10 --> L5 --> L3 --> L2 --> L0
```

**Why this matters for non-WebGL sites:** Noomo pins the viewport visually via `position: fixed` overlays driven by `ScrollTrigger` ranges (`0 → 2250vmin`), then transitions seamlessly into normal document flow (`#smooth-content`) starting at `home-services`. On a standard 2D website, `pin: true` + `pinSpacing: true` inside `data-motion="pin-story"` replicates this exact visual feel cleanly with zero fixed-position layout hazards.

---

## 3. Section-by-Section Scroll Choreography Table

All scroll ranges are written in Noomo's native responsive unit `vmin` (`Math.min(vw(N), vh(N))`), with exact computed pixel ranges shown for **both** the measured viewport (`1536×730`, `1vmin = 7.3px`) and the reference desktop viewport (`1440×900`, `1vmin = 9.0px`).

| Section | Semantic Role | Trigger Window (`vmin` · `1536×730` · `1440×900`) | Pin & Scrub | Exact Property Deltas (`from → to`) | Timing, Stagger & Ease | Layering & Overlap |
| --- | --- | --- | --- | --- | --- | --- |
| **00. Preloader** (`.preloader`) | `preloader-curtain` | On `bunnyLoad` (initial scene ready) | `pin: false`, `scrub: false` (event-driven) | `clipPath`: `polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)` → `polygon(0% 0%, 100% 0, 100% 0%, 0% 0%)`. Inner logo sprite: `translateY(0) → -77px → -154px` (`steps(2)`, `3s`, infinite). | `duration: 1.2s`, CustomEase `M0,0 C0.282,0 0.364,0.53 0.446,0.676 0.522,0.812 0.606,1 1,1`. Unpauses `ScrollSmoother` after `+700ms`. | Sits at `z:1000`. `#main-scene` fades `opacity: 0 → 1` (`0.5s`, `delay: 0.1s`). Hero copy starts `+500ms` after `bunnyLoad`. |
| **00b. Global Header** (`header`) | `header-autohide` | Window scroll delta (`50ms` debounce window) | `pin: false` (CSS `position: fixed; z:10`) | Scroll down (desktop or `Δy > 10px` mobile): `.unactive` added → `header .wrapper` `translateY(0 → -104%)`. Hovering header reveals `.back` (`backdrop-filter: blur(15px)`, `opacity: 0 → 1`) and overrides `translateY(0)`. | `transition: 0.5s ease-in-out` on both `.wrapper` and `.back`. | Verified live at `y=200px` (`translateY(-1.96px)`) through `y=1400px` (`-99.84px`). Scroll-up immediately removes `.unactive`. |
| **01. Hero Stage** (`.hero-text` + `startTitle.svg` + `O.glb` / `N.glb` + `BG2.glb`) | `hero-stage` | **Load**: `bunnyLoad` <br> **Scrub**: `0 → 100vmin` (`0→730px` · `0→900px`) <br> **3D/BG Scrub**: `0 → 200vmin` (`0→1460px` · `0→1800px`) <br> **Cue Fade 1**: `0 → 20vmin` (`0→146px` · `0→180px`) <br> **Cue Fade 2**: `180vmin` (`1314px` · `1620px`) | Fixed overlay + `scrub: true`, `pin: false` | **Load**: `.hero-text` `opacity: 0 → 1`. <br> **Scrub `.hero-text`**: `y: 0 → 250px` (mobile: `110vh`). <br> **3D `O.glb`**: `pos.y: -4.5 → -1.5`, idle `rot.y: 0 → 2π` (`20s`). <br> **3D `N.glb`**: `pos.y: -7.2 → -1.0`, idle `rot.y: 0 → 2π` (`25s`). <br> **3D `BG2.glb` backdrop**: `pos: (4,-25,-20) → (16,-16,-20)`, `rot.y: 0 → -0.87266 rad (-50°)`. <br> **Pointer**: `startTitle.svg` `rot.x = ((my-cy)/cy)/10`, `rot.y = -((mx-cx)/cx)/20`. <br> **Scroll Cue**: `.scroll-text` `opacity: 1 → 0, display: none` at `0–20vmin`; `.scroll-down` `opacity: 1 → 0, display: none` at `180vmin`. Arrow icon bobs `y: 0 → 10px` (`1s alternate infinite`). | Load: `0.4s`, `delay: 0.5s`. <br> Scrub: `power2.inOut` (`none` on mobile `.hero-text`). <br> Pointer tilt: `duration: 2s`. <br> Cue fade: `0.7s`, `power2.inOut`, `once: true`. | `.hero-text` exits during the **first half** (`0→100vmin`) of the camera fly-in to Case 1 (`0→200vmin`), overlapping the camera dive and `O`/`N` glass ascent. |
| **02. Case Study 01 — Noomo Labs (`IMMERSIVE`)** (`.orcad-text` + `Jellyfish.glb`) | `case-stage` | **Camera/Target**: `0 → 200vmin` (`0→1460px` · `0→1800px`) <br> **Text Overlay**: `140 → 240vmin` (`1022→1752px` · `1260→2160px`) | Fixed overlay, `scrub: true` (camera), `scrub: false` (overlay) `toggleActions: "play reverse play reverse"` | **Overlay container**: `pointerEvents: "none" → "auto"`. <br> **`.stag-tag` (5 nodes: year pill, tags, View Project CTA, title, desc)**: `opacity: 0 → 1`. <br> **Idle 3D**: `Clouds.glb` `rot.y: +2π` (`30s linear`), `HeartLocation.glb` `pos.y: +0.2` (`4s sine.inOut yoyo`), `Jellyfish.glb` GLTF clip loop. | Overlay tags: `duration: 0.4s`, `stagger: { amount: 0, from: "random" }`, `ease: "power1.inOut"`. <br> Camera: `power2.inOut`. | Text enters at **70%** (`140vmin`) of camera flight (`0→200vmin`) and reverses out at `240vmin`, creating a crisp overlap into Case 02's camera move (`205vmin`). |
| **03. Case Study 02 — Coinbase × GSW (`INTERACTIVE`)** (`.middle-text` + `CoinbaseBall2.glb`) | `case-stage` | **Camera/Target**: `205 → 400vmin` (`1496→2920px` · `1845→3600px`) <br> **Text Overlay**: `340 → 440vmin` (`2482→3212px` · `3060→3960px`) | Fixed overlay, `scrub: true` (camera), `scrub: false` (overlay) `play reverse play reverse` | **Overlay**: `pointerEvents: "none" → "auto"`, 5× `.stag-tag` `opacity: 0 → 1`. <br> **Idle 3D**: `CoinbaseBall2` `pos.y: 0.8 → 1.0` (`4s sine.inOut yoyo`), `rot.y: 0 → 2π` (`30s linear`). `Sun.glb` `pos.y: +0.3` (`8s sine.inOut yoyo`), `Bitcoin.glb` `rot.y: +2π` (`30s linear`). | Overlay tags: `duration: 0.4s`, `stagger: { amount: 0, from: "random" }` (default GSAP ease `power1.out`). <br> Camera: `power2.inOut`. | Enters at `69%` of camera move (`340vmin`), exits `440vmin`. `5vmin` pause gap between camera segments (`200→205vmin`) prevents velocity discontinuity. |
| **04. Case Study 03 — Salesforce 360 (`ENTERPRISE`)** (`.space-text` + `Cards2Anim.glb`) | `case-stage` | **Camera/Target**: `405 → 600vmin` (`2957→4380px` · `3645→5400px`) <br> **Text Overlay**: `540 → 640vmin` (`3942→4672px` · `4860→5760px`) | Fixed overlay, `scrub: true` (camera), `scrub: false` (overlay) `play reverse play reverse` | **Overlay**: `pointerEvents: "none" → "auto"`, 5× `.stag-tag` `opacity: 0 → 1`. <br> **Idle 3D**: `Cards2Anim.glb` GLTF mixer (`timeScale: 0.5`, loop). `Rocket.glb` `pos.y: +0.3` (`8s sine.inOut yoyo`), `Eye.glb` `rot.y: -2π` (`30s linear`). | Overlay tags: `duration: 0.4s`, `stagger: { amount: 0, from: "random" }`. <br> Camera: `power2.inOut`. | Identical rhythmic cadence: `+200vmin` camera leg, text reveals during final `60vmin` of travel and holds `40vmin` into the next glide. |
| **05. Case Study 04 — Vision by Dandy (`BESPOKE`)** (`.bunny-text` + `Dendy3.glb` + `Plug.glb` + `lightning.glb`) | `case-stage` | **Camera/Target**: `605 → 800vmin` (`4417→5840px` · `5445→7200px`) <br> **Text Overlay**: `740 → 840vmin` (`5402→6132px` · `6660→7560px`) <br> **Exit Accent Scrub**: `805 → 1000vmin` (`5877→7300px` · `7245→9000px`) | Fixed overlay, `scrub: true` (camera + accents), `scrub: false` (overlay) `play reverse play reverse` | **Overlay**: `pointerEvents: "none" → "auto"`, 5× `.stag-tag` `opacity: 0 → 1`. On `onLeave`: sets parent `.cases-texts { pointerEvents: "none" }`. <br> **3D Accent (`BespokeSvg.svg`)**: `pos: (3.77, 2.69, -6.09) → (0.87, 3.3, -6.09)`. <br> **3D Accent (`Plug.glb`)**: `pos.y: 1.4 → 1.9` + idle `rot.y: +2π` (`20s linear`). <br> **3D `lightning.glb`**: idle `pos.y: +0.2` (`4s sine.inOut yoyo`). <br> **GLTF Loop**: `Dendy3.glb` pauses `1000ms` between loop cycles. | Overlay tags: `duration: 0.4s`, `stagger: random`. <br> Camera & accents: `power2.inOut`. | `onLeave` at `840vmin` disables `.cases-texts` pointer events so the incoming SEO/Info block and Showreel stay fully clickable. |
| **06. Statement / Enterprise Info Block** (`.home-info-block` + `M.glb`) | `editorial-statement` | **Camera Transition**: `805 → 1000vmin` (`5877→7300px` · `7245→9000px`) <br> **3D `M.glb` Entry**: `900 → 1000vmin` (`6066*→7300px` · `8100→9000px`) <br> **3D `M.glb` Drift**: `1100 → 1200vmin` (`7414*→8760px` · `9900→10800px`) <br> **DOM Block**: `padding-top: 1020vh` (`top: 7442px` · `h: 1298px` live) | Normal flow block (`position: absolute; top: 0; padding-top: 1020vh`) + `scrub: true` on 3D `M` | **Camera**: leaves Case 04 and disables mouse-driven camera move (`setCameraMove(false)` on `onEnter`). <br> **3D `M.glb` Entry**: `pos: (40,14,0) → (24,17,-16)` (`power2.inOut`). <br> **3D `M.glb` Drift**: `pos.y: 17 → 15` (`none`). Visibility toggled `true` in `900→1250vmin`. Idle `pos: (+0.02, +0.5)` (`10s sine.inOut yoyo`), `rot.y: 2π` (`10s linear`). | Entry: `power2.inOut`. Drift: `none`. DOM copy scrolls smoothly at `1×` scroll rate under `ScrollSmoother` (`1.5s` lag). | `(*)` Note: In live `ScrollTrigger.getAll()` `M.glb` computed `startPx: 6066` & `7414` on initial hydration before final refresh. Text sits cleanly over `M.glb` glass sculpture. |
| **07. Showreel Video Stage** (`videoPlane` + `playWithMesh.glb` + `SoundOff.glb`) | `media-clip-reveal` / `scrub-3d-plane` | **Camera**: `1005 → 1250vmin` (`1200` if `w > 1600`) (`7337→9125px` · `9045→11250px`) <br> **Plane Rotation**: `1080 → 1260vmin` (`7884→9198px` · `9720→11340px`) <br> **Plane Z-Push**: `1120 → 1260vmin` (`8176→9198px` · `10080→11340px`) <br> **Play Button Z-Push**: `1110 → 1270vmin` (`8103→9271px` · `9990→11430px`) <br> **Audio Guard**: `1070 → 1450vmin` (`7811→10585px` · `9630→13050px`) | `scrub: true` (no DOM pin; canvas fills viewport) | **Shader Plane (`16:9`)**: `rot: (-15°, +40°, 0°) → (-4.45°, +0.59°, +0.05°)` (`power2.inOut`); `pos: (23.25, 15.15, -3) → (23.27, 15.3, 0)` (`power1.inOut`). <br> **Play/Mute Group**: `pos: (23.3, 15.25, -2) → (23.3, 15.4, 1)` (`power2.inOut`). Idle float `pos: (0.01, 0.05)` & `rot: (-20°,-8°) ↔ (+20°,+8°)` (`3s sine.inOut yoyo`). <br> **Click Unmute**: smooth scrolls to `1270vmin` (`1s power2.inOut`), `volume: 0 → 1`, Play `scale: 0.12 → 0`, SoundOff `scale: 0 → 0.08`, icon offset `(-0.7, -0.35)`. | Rotation/Button: `power2.inOut`. <br> Plane position: `power1.inOut`. <br> Click audio morph: `1s power1.inOut` (in) / `1s power2.inOut` (out). | Plane and play mesh become `visible: true` on `onEnter` (`1080vmin`). Scrolling past `1450vmin` or back above `1070vmin` automatically mutes audio (`H()`). |
| **08. Testimonials Arc** (`.testimonails-text` + `revTitle.svg` + 4× `netrixtest3.glb` via `.proxy-test*`) | `arc-cards` | **Camera**: `1300 → 1500vmin` (`9490→10950px` · `11700→13500px`) <br> **Title Group Rise**: `1380 → 1500vmin` (`10074→10950px` · `12420→13500px`) <br> **Card 1–4 Arc**: `1300→1750`, `1325→1775`, `1350→1800`, `1375→1825vmin` (`9490→13323px` · `11700→16425px`) <br> **Card 1–4 Rot Y**: `+20vmin` offset (`1320→1770` … `1395→1845vmin`) <br> **Card 1–4 Rot X/Z**: `+200vmin` offset (`1500→1850` … `1575→1925vmin`) | Fixed overlay + `scrub: true` + `MotionPath` DOM proxy pattern | **Group Rise**: `pos.y: 11 → 14.3` (`power2.out`). <br> **Quadratic Arc (`MotionPath`)**: `[{x: 10, y: -4}, {x: 3.2, y: -1}, {x: -7, y: -4}]`, `ease: "none"`. <br> **Rotation Y**: `120°/120°/130°/140° → 0.59°` (`0.0103 rad`, `power2.out`). <br> **Rotation X/Z**: `(-8°, +3°) → (-4.45°, +0.046°)` (`power2.out`). <br> **DOM Sync**: `.testimonails-text` `transform: translateY(projectedTopPx)` every tick (parks offscreen at `translateY(190vh)` when hidden). <br> **Idle Float**: card mesh `y: random([0.3, 0.4, 0.5])`, `duration: random([2.5, 2, 3])`, `sine.inOut`, `repeat: -1, yoyo: true`. | Arc stagger step: **`25vmin`** between each card. <br> `rotY` lags arc by `+20vmin`. <br> `rotXZ` levels out across final `350vmin`. | Showreel video overlaps exit (`1070–1450`) while Card 1 arcs onto screen at `1300vmin`. Each card glides in front of the projected `revTitle.svg` headline and right-hand copy. |
| **09. Awards Stack** (`.scene-awards` + `Webby`, `reddot`, `SFDesignweek`, `awwwards` + 29 glass `Like`/`heart`/`goblet` meshes) | `award-stack` | **Camera**: `1600 → 1800vmin` (`11680→13140px` · `14400→16200px`) <br> **Group Vertical Glide**: `1700 → 2100vmin` (`y: 6.5→18`), `2100 → 2200vmin` (`18→21`), `2200 → 2250vmin` (`21→23`) <br> **Award 1 (Webby)**: Pop `1810→1880`, Tilt `1750→1830` & `1840→1940vmin` <br> **Award 2 (Reddot)**: Pop `1880→1950`, Tilt `1810→1890` & `1900→2000vmin` <br> **Award 3 (SFDF)**: Pop `1950→2020`, Tilt `1890→1970` & `1980→2120vmin` <br> **Award 4 (Awwwards)**: Pop `2020→2110`, Tilt `1970→2050` & `2060→2200vmin` | `scrub: true` (stack glide + tilt) + `scrub: false` (trophy pop via `onEnter`/`onLeaveBack`) | **Trophy Pop**: `scale: 0 → 0.8 (Webby) / 0.35 (Reddot) / 0.4 (SFDF) / 0.35 (Awwwards)`. <br> **Label Opacity**: `0.6 → 1.0`. Reverses to `scale: 0, opacity: 0.6` on `onLeaveBack`. <br> **Double-Phase Tilt Scrub**: `rot: (-2°, +40°, -5°) → (0°, 0°, 0°)` as award enters center, then `(0°, 0°, 0°) → (+2°, -40°, +5°)` as it exits upward! <br> **Idle**: Webby & Reddot `rot.y: 0 → 2π` (`10s linear`). SFDF & Awwwards `pos.y: +0.2`, `rot.y: +0.08` (`5s sine.inOut yoyo`). <br> **DOM Intro**: `.scene-awards` `padding-top: 1770vh` ("Digital made human"). | Pop tween: `duration: 0.4s`, `ease: "power2.inOut"`. <br> Group glide & tilt scrubs: `ease: "none"`. <br> Stagger between awards: `70–80vmin`. | Note the **two-phase perspective flip**: each item rotates flat (`0°`) right at its focal band, then flips oppositely (`-40°`) on exit, giving the stack a kinetic carousel feel. |
| **10. Capabilities / Services List** (`.home-services`) | `interactive-list-reveal` | `padding-top: 380vh` (starts `13,277px`, headline `16,049px` live). <br> 7× `.service-line` triggers: `start: "top 90%"`, `once: true` (`15,832px → 16,251px` live) | `pin: false`, `scrub: false`, `once: true` | **Hairlines (7× `.service-line`)**: `scaleX: 0 → 1` from `transform-origin: center`. <br> **Accordion Panel (CSS)**: `grid-template-rows: 0fr → 1fr`, `visibility: hidden → visible`. Arrow icon `rotate(0 → 45deg)`. Sibling `.service-item:not(.is-active)` dims to `#7e7f8f`. <br> **Hover Slideshow Follower**: `.slide-wrapper` (`160×170px`, 19 images) `autoAlpha: 0 → 1`, `scale: 0.8 → 1`. Cursor follow via `quickTo(x/y)`. Image cycle `opacity: 0 → 1` (`0.01s`, stagger `0.7s`). | Hairline draw: `0.6s`, `power1.out`. <br> Accordion: `0.35s ease` (`0.3s ease` arrow/color), calls `ScrollTrigger.refresh()` on `transitionend`. <br> Follower: `0.3s`, `power1.out` (`0.001s` under reduced motion). | First normal-flow interactive section after the 3D scene ends. Refreshing `ScrollTrigger` after accordion height change keeps Insights & Footer triggers locked. |
| **11. Editorial Insights Feed** (`.home-news`) | `editorial-list-reveal` | 6× `.anim-line` (`1` header bottom + `5` article rows): `start: "top 90%"`, `once: true` | `pin: false`, `scrub: false`, `once: true` | Adds `.view-line` class: divider animates `left: 50% → 0; opacity: 0 → 1` (CSS `0.6s ease-out`; portable equivalent: `scaleX: 0 → 1`, `power1.out`). | `0.6s ease-out`, `once: true`. | Hover reveals blurred cover, centered `READ` scrim overlay (`opacity: 0 → 1`, `0.4s ease-in-out`), and directional corner arrow slide (`hoverLine`, `0.3s ease-in-out`). |
| **12. Contact Form** (`.home-contact-form`) | `editorial-cta-form` | Normal flow (`top: 25,097px` live pre-img expansion; `h: 837px`) | `pin: false`, `scrub: false` | Static arrival under `ScrollSmoother` (`1.5s` glide). **Submit Success Swap**: `.done-trigger` `opacity: 1 → 0, y: 0 → 20` (`0.3s`, `stagger: 0.05s`) → onComplete `.form-send-suc` `opacity: 0 → 1, pointerEvents: "all"` (`0.3s`). Reset reverses cleanly. | `0.3s`, `stagger: 0.05s`. Radio pills `0.2s ease-in-out`. Submit button mask `0.6s ease-in-out`. | No extra scroll-jacking here — calm breathing room lets form inputs feel stable and immediately usable. |
| **13. Footer** (`.home-footer`) | `footer-curtain` | Bottom of document (`margin-top: 160px`, `h: 358px`, `z-index: 2`) | `pin: false`, `scrub: false` | 4-column link grid + `.mobile-copy` bar. Right-side `.animation-icons img` runs sprite step loop `translateX(0 → -100%)` (`10s steps(8) infinite`). Links carry directional bottom underline (`hoverLineFooter` / `hoverLineFooter2`). | Sprite: `10s steps(8) infinite`. Link underlines: `0.3s ease-in-out`. | Portable blueprint adds an optional subtle `footer-curtain` column stagger (`y: 24 → 0, opacity: 0 → 1, 0.7s, stagger: 0.08s`) matching Noomo's `showPageElements`. |

---

## 4. Complete WebGL Camera & OrbitControls Target Keyframes

Extracted verbatim from `sceneCamera` (`Lo`) and `sceneControl` (`Do`) in `index.c514bc38.js`. Every segment uses `scrub: true`, `ease: "power2.inOut"`, `invalidateOnRefresh: true`, and `Math.min(vw(N), vh(N))`.

| # | Segment Name | Scroll Range (`vmin`) | Camera `from → to` (`x, y, z`) | Target `from → to` (`x, y, z`) | Callbacks / Mobile Note |
| --- | --- | --- | --- | --- | --- |
| 1 | `joystick` (Case 01) | `0 → 200` | `(2.093, -4.505, 44.601)` → `(-2.484, 3.733, 30.641)` | `(4.093, -7.005, 0.601)` → `(7.958, -0.55, 1.019)` | Pulls inward diagonally from hero |
| 2 | `middle` (Case 02) | `205 → 400` | `(-2.484, 3.733, 30.641)` → `(-1.475, 9.953, 18.201)` | `(7.958, -0.55, 1.019)` → `(14.485, 5.069, -2.278)` | Pans right & climbs |
| 3 | `space` (Case 03) | `405 → 600` | `(-1.475, 9.953, 18.201)` → `(0.783, 14.749, 13.300)` | `(14.485, 5.069, -2.278)` → `(15.777, 12.603, -0.428)` | Climbs sharply toward top tier |
| 4 | `bunny` (Case 04) | `605 → 800` | `(0.783, 14.749, 13.300)` → `(4.024, 22.301, 7.031)` | `(15.777, 12.603, -0.428)` → `(17.443, 20.712, 0.431)` | Final project diorama |
| 5 | `seo` (Info Block) | `805 → 1000` | `(4.024, 22.301, 7.031)` → `(23.346, 20.432, 2.102)` | `(17.443, 20.712, 0.431)` → `(23.342, 20.293, 1.263)` | `onEnter: setCameraMove(false)` · `onLeaveBack: setCameraMove(true)` |
| 6 | `video` (Showreel) | `1005 → 1250` (`1200` if `w > 1600`) | `(23.346, 20.432, 2.102)` → `(23.321, 15.607, 3.911)` | `(23.342, 20.293, 1.263)` → `(23.301, 15.457, 1.984)` | Locks straight onto 16:9 shader plane |
| 7 | `reviews` (Testimonials) | `1300 → 1500` | `(23.321, 15.607, 3.911)` → `(23.312, 14.160, 4.024)` | `(23.301, 15.457, 1.984)` → `(23.292, 14.010, 2.097)` | Vertical micro-tilt `-1.45` units |
| 8 | `awards` (Awards Stack) | `1600 → 1800` | `(23.312, 14.160, 4.024)` → `(23.292, 11.443, 4.236)` | `(23.292, 14.010, 2.097)` → `(23.272, 11.293, 2.309)` | Vertical descent `-2.72` units |

---

## 5. Hover, Pointer & Route Micro-Interactions

| Element | Trigger | Exact Motion Spec | Duration & Ease |
| --- | --- | --- | --- |
| **Header Logo** (`.for-logo`) | `:hover` | Crossfades `.logo:first-child` (`opacity: 1→0`) and `.logo:nth-child(2)` (`0→1`). | Immediate swap |
| **Header Nav & Footer Links** | `:hover` / mouseleave | Directional `::before` `1px` underline sweeps `translateX(-100%) → 0%` on enter (`hoverLine`, `forwards`) and `0% → 100%` on exit (`hoverLine2`). | `0.3s ease-in-out` |
| **Header Bar** (`header.unactive`) | `:hover` (`>= 1024px`) | Reveals blurred backdrop `.back` (`opacity: 0 → 1`) and pulls `.wrapper` to `translateY(0)`. | `0.5s ease-in-out` |
| **Hero 3D Title** (`startTitle.svg`) | `mousemove` | Subtle damped pitch/yaw toward pointer (`rot.x: p/10`, `rot.y: -P/20` rad). | `2s` default ease (`power1.out`) |
| **CTA Pill Buttons** (`.view-project-link`, `.submit`) | `:hover` / `:focus` | Inverted `.hover-mask` layer sweeps via CSS image mask (`mask-position: 350% 0 → 0 0`, `mask-size: 140% 100%`). `.view-project-link` base background fades `1 → 0` after `0.1s` delay. | `0.6s ease-in-out` (mask) · `0.3s ease-in-out 0.1s` (base) |
| **Services Row** (`.service-item`) | `:hover` / click | On active row click: arrow rotates `0 → 45deg`, panel expands `grid-template-rows: 0fr → 1fr`, inactive siblings dim to `#7e7f8f`. | `0.35s ease` (grid) · `0.3s ease` (arrow/color) |
| **Services Preview Follower** (`.slide-wrapper`) | `mouseenter` / `mousemove` / `mouseleave` | Desktop fine-pointer only. Scales `0.8 → 1`, `autoAlpha: 0 → 1`. Follows cursor (`x - 80, y - 85`) via `gsap.quickTo`. Cycles 19 preview images at `0.7s` intervals (`0.01s` cross-cut). | `0.3s power1.out` (`0.001s` reduced motion) |
| **Insights Row** (`.home-news .item`) | `:hover` | `.cover-blur` and `.back` (`READ` + eye icon) fade `opacity: 0 → 1`. `.hover-icon img` slides in via `hoverLine` (`translateX(-100%) → 0`) and exits right (`0 → 100%`). | `0.4s ease-in-out` (cover) · `0.3s ease-in-out` (arrow) |
| **Video Play/Mute Mesh** | `mousemove` / `click` | Raycast adds `body.cursor-active` (`cursor: pointer`). Clicking smoothly scrolls to `1270vmin` and cross-morphs Play ↔ SoundOff scale & audio volume. | `1s power1.inOut` / `power2.inOut` |
| **SPA Page Transition** (`#transition`) | Route change | Enter: `clip-path: polygon(0 100%, 100% 100%, 100% 100%, 0 100%) → full screen`. Exit: `full screen → polygon(0 0, 100% 0, 100% 0, 0 0)`. Letters append every `300ms`. | `1.2s`, CustomEase `M0,0 C0.282,0 ... 1,1` |
| **Mobile Menu Drawer** (`.mobile-menu`) | Burger toggle | Open: container `opacity: 0 → 1` (`0.4s`), links `x: -10 → 0, opacity: 0 → 1` (`0.3s`, `stagger: 0.05s`, `delay: 0.2s`). Close reverses with `0.2s` container delay. | `0.3s–0.4s` |

---

## 6. Verified Live `200px`-Step Scroll Audit Key Transitions

Sampled live across `y = 0 → 25,600px` (`vh = 730px`, `1vmin = 7.3px`, `129` total steps, `128` changed steps):

- **`y = 200px` (`0.27vh`)**: `header` gains `.unactive`; `header .wrapper` begins hiding (`translateY(-1.96px)`); `.hero-text` begins descending (`translateY(20.56px)`); `.scroll-text` starts fading (`opacity: 0.9915`).
- **`y = 400–800px` (`0.55–1.10vh`)**: `.hero-text` accelerates via `power2.inOut`: `157.6px` (`400`) → `244.4px` (`600`) → settled `250px` (`800`).
- **`y = 1,200–2,400px` (`1.64–3.29vh`)**: Case 01 `.orcad-text` turns `pointerEvents: "auto"`, 5× `.stag-tag` fade `0.22 → 0.54 → 0.79 → 0.52 → 0.07 → 0`. `.scroll-down` fades out (`0.995 → 0`, `display: none`).
- **`y = 2,600–3,800px` (`3.56–5.21vh`)**: Case 02 `.middle-text` active (`0.29 → 0.55 → 0.76 → 0.89 → 0.73 → 0.47 → 0`).
- **`y = 4,000–5,200px` (`5.48–7.12vh`)**: Case 03 `.space-text` active (`0.35 → 0.65 → 0.84 → 0.95 → 0.84 → 0.68 → 0`).
- **`y = 5,600–6,800px` (`7.67–9.32vh`)**: Case 04 `.bunny-text` active (`0.30 → 0.55 → … → 0`, then parent `.cases-texts` disables pointer events).
- **`y = 9,150px` (`12.53vh`)**: Showreel shader plane fully centered (`cam: 23.32, 15.61, 3.91`, `target: 23.30, 15.46, 1.98`, `t49.progress: 0.953`).
- **`y = 9,800–13,400px` (`13.42–18.36vh`)**: `.proxy-test` through `.proxy-test-4` smoothly trace the exact quadratic Bezier arc `(10, -4) → (3.2, -1) → (-7, -4)` with `200px`-staggered offsets; `.testimonails-text` tracks projected headline from `translateY(988.9px)` → `62.3px` → `-763.8px`.
- **`y = 13,500px` (`18.49vh`)**: Awards Stack Webby 3D spring popped (`opacity: 1`), Reddot approaching (`opacity: 0.6`).
- **`y = 16,000–18,000px` (`21.92–24.66vh`)**: `.home-services .service-line[0..6]` scale sequentially `scaleX(0.52 → 0.67 → 0.79 → 0.88 → 0.94 → 0.98 → 1.0)`.
- **`y = 16,800–22,600px` (`23.01–30.96vh`)**: `.home-news .anim-line[0..5]` receive `.view-line` at `start: "top 90%"` (`once: true`).

---

## 7. Responsive (`<= 1024px`) & Reduced-Motion Fallbacks

| Archetype | Desktop (`> 1024px`, fine pointer) | Mobile / Tablet (`<= 1024px`) | `prefers-reduced-motion: reduce` |
| --- | --- | --- | --- |
| **Smooth Scroll** | Lenis (`duration: 1.5`, `syncTouch: false`) | Native scroll (`Lenis` off; matches Noomo disabling `ScrollSmoother` on mobile) | Native scroll |
| **Hero** | Staged fade + pointer tilt + `y: 250px` scrub | Simple fade reveal, no pointer tilt, no heavy scrub | Instant `opacity: 1` |
| **Case Studies / Pin Story** | Pinned multi-step showcase + scrubbed parallax + random-stagger tags | Unpinned vertical stack, simple `opacity`/`y` reveals (`once: true`) | Instant visible state |
| **Testimonials Arc** | Scrubbed quadratic Bezier arc + tilt leveling + idle float | Normal horizontal swipe or stacked card stagger (`mobile-rev` Swiper pattern) | Instant visible state |
| **Awards Stack** | Stepped tilt flip + reversible badge pop | Simple stacked reveal (`once: true`) | Instant visible state |
| **Services Hover Follower** | `quickTo` cursor follower + `0.7s` image cycling | Disabled (`display: none`) | Disabled (`duration: 0.001s` if triggered) |
| **Hairlines & Accordion** | `scaleX(0 → 1)` (`0.6s power1.out`), animated grid rows | Same lightweight hairline draw, instant tap toggle | `scaleX(1)` immediately, transitions disabled |
| **Magnetic CTAs** | `quickTo` magnetic pull capped at `0.28×` delta | Disabled | Disabled |

---

## 8. 2D Blueprint Mapping (`noomo-motion-blueprint.js`)

Use this mapping when tagging any target HTML website with `data-motion` attributes (no CSS color, font, border, or layout overrides required):

| Noomo Section | `data-motion` Attribute on Target Site | Notes |
| --- | --- | --- |
| Preloader Overlay | `data-motion="preloader-curtain"` | Auto-wipes on `load` (or call `controller.hidePreloader()`). |
| Site Header | `data-motion="header-autohide"` | Optional inner child `data-motion-part="header-inner"`. |
| Scroll Indicator | `data-motion="scroll-cue"` | Optional `[data-motion-part="cue-text"]` & `[data-motion-part="cue-arrow"]`. |
| Hero Section | `data-motion="hero-reveal"` | Add `data-motion="split-line-mask"` on `<h1>`, `data-motion-part="hero-tilt"` on featured visual. |
| Pinned Story / Case Reel | `data-motion="pin-story"` or `data-motion="case-stage"` | Child slides `[data-motion-step]`, metadata `[data-motion-tag]`, media `[data-motion-media]`. |
| Section Statement Heading | `data-motion="split-line-mask"` | Pure vanilla line splitter (zero paid plugins), auto-resplits on resize. |
| Parallax Image / Visual | `data-motion="scrub-parallax"` | Configure with `data-parallax-y`, `data-parallax-x`, `data-parallax-scale`, `data-parallax-rotate`. |
| Showreel / Feature Media | `data-motion="media-clip-reveal"` | GPU `clip-path: inset(...)` reveal + inner image subtle scale settle. |
| Testimonials / Card Arc | `data-motion="arc-cards"` | Child cards `[data-motion-card]` travel along Noomo's exact quadratic Bezier arc. |
| Awards / Milestone Stack | `data-motion="award-stack"` | Child rows `[data-motion-award]` tilt-level + pop `[data-motion-badge]`. |
| Service List Dividers | `data-motion="hairline-draw"` | Animates `scaleX(0 → 1)` keeping the target site's own line color/thickness. |
| Service List Hover Preview | `data-motion="hover-follower"` | Child container `[data-motion-follower]` holding `<img>` stack. |
| Interactive Accordion | `data-motion="accordion-item"` | Calls `ScrollTrigger.refresh()` automatically after CSS grid expand/collapse. |
| Insights / Card Grid | `data-motion="card-stagger"` | Child items `[data-motion-item]` stagger in (`0.7s`, `stagger: 0.1s`, `power2.out`). |
| Primary CTA Button | `data-motion="magnetic-cta"` | Subtle fine-pointer pull (`data-magnetic-strength="0.28"`). |
| Editorial / Nav Link | `data-motion="underline-link"` | Slides optional `[data-motion-line]` child (`-100% → 0% → 100%`, `0.3s`). |
| Floating Accent Object | `data-motion="idle-float"` | Supports `data-float-mode="bob"` (`sine.inOut`) or `"spin"` (`linear`). |
| Footer | `data-motion="footer-curtain"` | Gentle column stagger (`[data-motion-item]`) + optional scrubbed settle. |
