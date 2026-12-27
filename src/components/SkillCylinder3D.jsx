import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import CppLogo from './assets-comp/c++-logo.png';
import GoLogo from './assets-comp/golang-mascot.png';
import NodeLogo from './assets-comp/node-logo.png';
import ExpressLogo from './assets-comp/express-logo.png';
import JsLogo from './assets-comp/js-logo.png';
import PythonLogo from './assets-comp/python-logo.png';
import SqlLogo from './assets-comp/sql-logo.png';
import MongoLogo from './assets-comp/mongo-logo.png';
import DockerLogo from './assets-comp/docker.png';
import GitLogo from './assets-comp/git-logo.png';
import GithubLogo from './assets-comp/github-logo.png';
import ReactLogo from './assets-comp/react-logo.png';
import TailwindLogo from './assets-comp/tailwind-logo.png';
import HtmlLogo from './assets-comp/html-logo.png';
import CssLogo from './assets-comp/css-logo.png';
import CLogo from './assets-comp/c-logo.png';

gsap.registerPlugin(ScrollTrigger);

const SKILL_LOGOS = {
  'C++': CppLogo,
  Go: GoLogo,
  'Node.js': NodeLogo,
  'Express.js': ExpressLogo,
  JavaScript: JsLogo,
  Python: PythonLogo,
  PostgreSQL: SqlLogo,
  SQL: SqlLogo,
  MongoDB: MongoLogo,
  Docker: DockerLogo,
  Git: GitLogo,
  GitHub: GithubLogo,
  React: ReactLogo,
  'Tailwind CSS': TailwindLogo,
  HTML: HtmlLogo,
  CSS: CssLogo,
  C: CLogo,
};

const SKILL_GLYPHS = {
  TypeScript: { text: 'TS', color: '#659AD2' },
  Prisma: { text: '△', color: '#EDEDED' },
  Redis: { text: 'RD', color: '#00ADD8' },
  Nginx: { text: 'NG', color: '#47A248' },
  'Socket.io': { text: 'IO', color: '#EDEDED' },
  Linux: { text: '$_', color: '#47A248' },
  GSAP: { text: 'GS', color: '#47A248' },
  'Framer Motion': { text: 'FM', color: '#659AD2' },
  'Next.js': { text: 'N↗', color: '#EDEDED' },
  'Three.js': { text: '3D', color: '#00ADD8' },
};

const CYLINDER_RADIUS = 4.9;
const CYLINDER_LENGTH = 18.0;
const HALF_LENGTH = CYLINDER_LENGTH / 2;
const SLOTS_PER_RING = 8;
const RING_Y_POSITIONS = [5.4, 1.8, -1.8, -5.4];

function drawTileCanvas(canvas, skill, img, accentColor, isHovered = false) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  // Dark surface panel matching #0E0E11
  ctx.fillStyle = isHovered ? '#16161A' : '#0E0E11';
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal scanline feel
  ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
  for (let y = 0; y < h; y += 6) {
    ctx.fillRect(0, y, w, 1);
  }

  // Border matching #222222 / #00ADD8 on hover
  ctx.strokeStyle = isHovered ? '#00ADD8' : '#222222';
  ctx.lineWidth = isHovered ? 4 : 2;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  // Corner brackets matching portfolio design language
  ctx.strokeStyle = isHovered ? '#00ADD8' : accentColor;
  ctx.lineWidth = 3;
  const b = 18;
  // Top-left
  ctx.beginPath();
  ctx.moveTo(2, b);
  ctx.lineTo(2, 2);
  ctx.lineTo(b, 2);
  ctx.stroke();
  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(w - b, h - 2);
  ctx.lineTo(w - 2, h - 2);
  ctx.lineTo(w - 2, h - b);
  ctx.stroke();

  // Logo or mono glyph
  if (img && img.complete && img.naturalWidth > 0) {
    const maxW = w * 0.44;
    const maxH = h * 0.44;
    const aspect = img.naturalWidth / img.naturalHeight;
    let dw = maxW;
    let dh = maxW / aspect;
    if (dh > maxH) {
      dh = maxH;
      dw = maxH * aspect;
    }
    const dx = (w - dw) / 2;
    const dy = h * 0.41 - dh / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  } else {
    const glyph = SKILL_GLYPHS[skill.name] || {
      text: skill.name.slice(0, 2).toUpperCase(),
      color: accentColor,
    };
    ctx.fillStyle = glyph.color;
    ctx.font = '700 62px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph.text, w / 2, h * 0.41);
  }

  // Divider hairline
  ctx.strokeStyle = '#222222';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(28, h - 62);
  ctx.lineTo(w - 28, h - 62);
  ctx.stroke();

  // Skill label
  ctx.fillStyle = isHovered ? '#00ADD8' : '#EDEDED';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(skill.name.toUpperCase(), w / 2, h - 32);
}

/**
 * Evenly distributes a category's skills across SLOTS_PER_RING slots
 * so every cylinder ring is identically spaced around the full 360° locus.
 */
function buildRingSkills(skills) {
  const filled = [];
  for (let i = 0; i < SLOTS_PER_RING; i++) {
    filled.push(skills[i % skills.length]);
  }
  return filled;
}

const LAYER_COLORS = ['#00ADD8', '#659AD2', '#47A248', '#00ADD8'];

const SkillCylinder3D = ({
  dependencies,
  onHoverSkill,
  onPlayGame,
  externalProgressRef = null,
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const povTitleRef = useRef(null);
  const gameCardRef = useRef(null);
  const isCinema = Boolean(externalProgressRef);
  const [phaseLabel, setPhaseLabel] = useState('ALIGNING_AXIS // VERTICAL → HORIZONTAL');
  const [depthPct, setDepthPct] = useState(0);
  const [activeLayer, setActiveLayer] = useState('CORE_LAYER');

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x050505, 0);

    // Scene & fog (fades far end of tunnel smoothly into #050505)
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.068);

    // Camera (widen FOV slightly on portrait/narrow screens so cylinder stays framed identically)
    const getResponsiveFov = (w, h) => {
      const aspect = w / Math.max(1, h);
      if (aspect < 0.65) return 78;
      if (aspect < 0.85) return 72;
      if (aspect < 1.1) return 64;
      return 58;
    };
    const camera = new THREE.PerspectiveCamera(getResponsiveFov(width, height), width / height, 0.1, 80);
    camera.position.set(0, 6.2, 16.5);
    camera.lookAt(0, 0, 0);

    // Master cylinder group: starts VERTICAL (rotation.x = 0) and tilts to HORIZONTAL (Math.PI / 2)
    const cylinderGroup = new THREE.Group();
    scene.add(cylinderGroup);

    const disposables = [];
    const registerGeo = (g) => {
      disposables.push(() => g.dispose());
      return g;
    };
    const registerMat = (m) => {
      disposables.push(() => m.dispose());
      return m;
    };
    const registerTex = (t) => {
      disposables.push(() => t.dispose());
      return t;
    };

    // Subtle dark outer wall shell (inward facing)
    const shellGeo = registerGeo(
      new THREE.CylinderGeometry(CYLINDER_RADIUS + 0.18, CYLINDER_RADIUS + 0.18, CYLINDER_LENGTH, 48, 1, true)
    );
    const shellMat = registerMat(
      new THREE.MeshBasicMaterial({
        color: 0x0a0a0d,
        side: THREE.BackSide,
        transparent: true,
        opacity: 0.92,
      })
    );
    cylinderGroup.add(new THREE.Mesh(shellGeo, shellMat));

    // Subtle longitudinal architectural ribs along cylinder wall
    const ribCount = 16;
    const ribPoints = [];
    for (let i = 0; i < ribCount; i++) {
      const theta = (i / ribCount) * Math.PI * 2;
      const x = Math.cos(theta) * (CYLINDER_RADIUS + 0.06);
      const z = Math.sin(theta) * (CYLINDER_RADIUS + 0.06);
      ribPoints.push(new THREE.Vector3(x, -HALF_LENGTH, z));
      ribPoints.push(new THREE.Vector3(x, HALF_LENGTH, z));
    }
    const ribsGeo = registerGeo(new THREE.BufferGeometry().setFromPoints(ribPoints));
    const ribsMat = registerMat(
      new THREE.LineBasicMaterial({
        color: 0x222222,
        transparent: true,
        opacity: 0.85,
      })
    );
    cylinderGroup.add(new THREE.LineSegments(ribsGeo, ribsMat));

    // Circular rim rings (bright teal entrance/exit + subtle intermediate guides)
    const rimPositions = [
      { y: HALF_LENGTH, color: 0x00add8, opacity: 0.9, tube: 0.055 },
      { y: HALF_LENGTH - 0.6, color: 0x00add8, opacity: 0.35, tube: 0.025 },
      { y: 3.6, color: 0x222222, opacity: 0.9, tube: 0.02 },
      { y: 0, color: 0x659ad2, opacity: 0.45, tube: 0.025 },
      { y: -3.6, color: 0x222222, opacity: 0.9, tube: 0.02 },
      { y: -HALF_LENGTH + 0.6, color: 0x00add8, opacity: 0.35, tube: 0.025 },
      { y: -HALF_LENGTH, color: 0x00add8, opacity: 0.9, tube: 0.055 },
    ];
    rimPositions.forEach((rim) => {
      const geo = registerGeo(new THREE.TorusGeometry(CYLINDER_RADIUS + 0.04, rim.tube, 10, 96));
      const mat = registerMat(
        new THREE.MeshBasicMaterial({
          color: rim.color,
          transparent: true,
          opacity: rim.opacity,
        })
      );
      const torus = new THREE.Mesh(geo, mat);
      torus.rotation.x = Math.PI / 2;
      torus.position.y = rim.y;
      cylinderGroup.add(torus);
    });

    // Build 4 counter-rotating rings of skill logo cards inside the cylinder wall
    const ringGroups = [];
    const interactiveMeshes = [];
    const tileGeo = registerGeo(new THREE.PlaneGeometry(2.65, 1.98));

    dependencies.forEach((group, rowIdx) => {
      const ringGroup = new THREE.Group();
      const rowY = RING_Y_POSITIONS[rowIdx] ?? 0;
      const accentColor = LAYER_COLORS[rowIdx % LAYER_COLORS.length];
      ringGroup.position.y = rowY;
      cylinderGroup.add(ringGroup);

      const slots = buildRingSkills(group.skills);
      slots.forEach((skill, slotIdx) => {
        const theta = (slotIdx / SLOTS_PER_RING) * Math.PI * 2;
        const innerR = CYLINDER_RADIUS - 0.14;

        const tileCanvas = document.createElement('canvas');
        tileCanvas.width = 320;
        tileCanvas.height = 240;
        drawTileCanvas(tileCanvas, skill, null, accentColor, false);

        const texture = registerTex(new THREE.CanvasTexture(tileCanvas));
        texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
        texture.colorSpace = THREE.SRGBColorSpace;

        const mat = registerMat(
          new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            opacity: 0.96,
            side: THREE.FrontSide,
          })
        );

        const mesh = new THREE.Mesh(tileGeo, mat);
        mesh.position.set(Math.cos(theta) * innerR, 0, Math.sin(theta) * innerR);
        // Face directly inward toward the cylinder's central axis
        mesh.lookAt(0, 0, 0);

        mesh.userData = {
          skill,
          canvas: tileCanvas,
          texture,
          accentColor,
          img: null,
          rowIdx,
        };

        ringGroup.add(mesh);
        interactiveMeshes.push(mesh);

        // Load real logo image asynchronously and repaint canvas texture
        const logoSrc = SKILL_LOGOS[skill.name];
        if (logoSrc) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            if (!disposed) {
              mesh.userData.img = img;
              drawTileCanvas(tileCanvas, skill, img, accentColor, hoveredMesh === mesh);
              texture.needsUpdate = true;
              renderScene();
            }
          };
          img.src = logoSrc;
        }
      });

      // Alternate direction: odd rows CW (-1), even rows CCW (+1)
      ringGroups.push({
        group: ringGroup,
        direction: rowIdx % 2 === 0 ? -1 : 1,
        baseOffset: (rowIdx * Math.PI) / SLOTS_PER_RING,
      });
    });

    // Raycaster for hovering skill tiles inside the tunnel
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);
    let hoveredMesh = null;
    let disposed = false;

    const renderScene = () => {
      if (disposed) return;
      renderer.render(scene, camera);
    };

    const updateFromProgress = (p) => {
      // Smoothly update cylinder & camera across the 4 phases:
      // 0.00 -> 0.28 : Vertical -> Horizontal tilt, top circular face turns toward camera
      // 0.28 -> 0.42 : Camera aligns & enters opening
      // 0.42 -> 0.88 : Slow fly-through inside cylinder + alternating CW/CCW ring rotation
      // 0.88 -> 1.00 : Complete zoom out through far end into next section

      const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
      const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

      const tiltP = easeInOut(clamp(p / 0.3));
      const enterP = easeInOut(clamp((p - 0.24) / 0.2));
      const tunnelP = clamp((p - 0.34) / 0.54);
      const exitP = easeInOut(clamp((p - 0.86) / 0.14));

      // Rotate cylinder from vertical (0) to horizontal (+90 deg, top face toward +Z camera)
      cylinderGroup.rotation.x = tiltP * (Math.PI / 2);
      // Slight architectural roll on approach, then locked dead-straight inside
      cylinderGroup.rotation.z = (1 - tiltP) * 0.14;
      cylinderGroup.position.y = (1 - tiltP) * -1.1;

      // Camera journey from outside above -> front rim -> inside all 4 rings -> out far rim
      const camZStart = 18.2;
      const camZEntry = HALF_LENGTH + 2.2;
      const camZDeep = -HALF_LENGTH + 1.6;
      const camZExit = -HALF_LENGTH - 5.2;

      let camZ = camZStart;
      if (p <= 0.34) {
        camZ = THREE.MathUtils.lerp(camZStart, camZEntry, tiltP * 0.65 + enterP * 0.35);
      } else if (p <= 0.86) {
        camZ = THREE.MathUtils.lerp(camZEntry, camZDeep, tunnelP);
      } else {
        camZ = THREE.MathUtils.lerp(camZDeep, camZExit, exitP);
      }

      const camY = THREE.MathUtils.lerp(7.2, 0, tiltP);
      camera.position.set(0, camY, camZ);
      camera.lookAt(0, (1 - tiltP) * -0.4, camZ - 12);

      // Rotate rings along the circular locus of the cylinder walls (alternating CW / CCW)
      const spinProgress = clamp((p - 0.18) / 0.76);
      ringGroups.forEach(({ group, direction, baseOffset }) => {
        group.rotation.y = baseOffset + direction * spinProgress * Math.PI * 1.65;
      });

      // Dynamic fade on final exit handoff to next section (06_LIVE_SERVER_LOGS)
      const canvasOpacity = p > 0.9 ? 1 - (p - 0.9) / 0.1 : 1;
      canvas.style.opacity = String(clamp(canvasOpacity, 0, 1));

      // Step 4: POV Title mounted dead-center inside cylinder opening -> rushes PAST camera POV
      if (povTitleRef.current) {
        let tScale = 1;
        let tOpacity = 1;
        let tY = 0;

        if (p < 0.12) {
          // Emerge crisply from void right inside the circular mouth
          const u = easeInOut(clamp(p / 0.12));
          tScale = 0.82 + u * 0.18;
          tOpacity = u;
          tY = (1 - u) * 18;
        } else if (p < 0.24) {
          // Hold poised dead-center while cylinder aligns toward camera
          const u = clamp((p - 0.12) / 0.12);
          tScale = 1.0 + u * 0.18;
          tOpacity = 1;
          tY = 0;
        } else if (p < 0.44) {
          // Scale huge & rush PAST camera POV as camera enters the tube
          const u = clamp((p - 0.24) / 0.2);
          const rush = u * u * u; // accelerating fly-past feel
          tScale = 1.18 + rush * 5.2; // 1.18 -> 6.38!
          tOpacity = 1 - Math.pow(u, 1.45);
          tY = -rush * 14;
        } else {
          tScale = 6.38;
          tOpacity = 0;
          tY = -14;
        }

        povTitleRef.current.style.opacity = String(clamp(tOpacity, 0, 1));
        povTitleRef.current.style.transform = `translate3d(0, ${tY}px, 0) scale(${tScale.toFixed(4)})`;
      }

      // Step 4: Floating in-cylinder SkillStack card inside the tunnel space
      if (gameCardRef.current) {
        let gScale = 0.55;
        let gOpacity = 0;
        let gY = 24;
        let interactive = false;

        if (p < 0.54) {
          gScale = 0.55;
          gOpacity = 0;
          gY = 28;
        } else if (p < 0.68) {
          const u = easeInOut(clamp((p - 0.54) / 0.14));
          gScale = 0.55 + u * 0.45;
          gOpacity = u;
          gY = (1 - u) * 28;
          interactive = u > 0.5;
        } else if (p < 0.86) {
          // Gently breathes forward while locked inside the spinning rings
          const u = clamp((p - 0.68) / 0.18);
          gScale = 1.0 + u * 0.04;
          gOpacity = 1;
          gY = 0;
          interactive = true;
        } else {
          // Fly past cleanly as cylinder exits into Logs
          const u = easeInOut(clamp((p - 0.86) / 0.12));
          gScale = 1.04 + u * 0.35;
          gOpacity = 1 - u;
          gY = -u * 18;
          interactive = u < 0.25;
        }

        gameCardRef.current.style.opacity = String(clamp(gOpacity, 0, 1));
        gameCardRef.current.style.transform = `translate3d(0, ${gY}px, 0) scale(${gScale.toFixed(4)})`;
        gameCardRef.current.style.pointerEvents = interactive ? 'auto' : 'none';
      }

      // Subtle telemetry HUD readout updates
      const nextDepth = Math.round(clamp((p - 0.28) / 0.62) * 100);
      setDepthPct((prev) => (prev !== nextDepth ? nextDepth : prev));

      if (p < 0.28) {
        setPhaseLabel((prev) =>
          prev !== 'ALIGNING_AXIS // VERTICAL → HORIZONTAL' ? 'ALIGNING_AXIS // VERTICAL → HORIZONTAL' : prev
        );
      } else if (p < 0.88) {
        setPhaseLabel((prev) =>
          prev !== 'TRAVERSING_TUNNEL // CW ↔ CCW RINGS' ? 'TRAVERSING_TUNNEL // CW ↔ CCW RINGS' : prev
        );
      } else {
        setPhaseLabel((prev) =>
          prev !== 'EXIT_SEQUENCE // HANDOFF → LOGS' ? 'EXIT_SEQUENCE // HANDOFF → LOGS' : prev
        );
      }

      const layerIdx = Math.min(3, Math.floor(clamp((p - 0.34) / 0.54) * 4));
      const layerName = `${dependencies[layerIdx]?.category || 'CORE'}_LAYER`;
      setActiveLayer((prev) => (prev !== layerName ? layerName : prev));

      renderScene();
    };

    // Initial frame: upright vertical cylinder
    updateFromProgress(externalProgressRef ? externalProgressRef.current : 0);

    // Either read normalized 0->1 progress from CinemaDirector (no nested pin!)
    // OR pin standalone via GSAP ScrollTrigger on non-cinema layouts.
    const state = { progress: 0 };
    let st = null;
    let rafHandle = null;

    if (externalProgressRef) {
      const tick = () => {
        if (disposed) return;
        const nextP = externalProgressRef.current;
        if (Math.abs(nextP - state.progress) > 0.0002) {
          state.progress = nextP;
          updateFromProgress(nextP);
        }
        rafHandle = requestAnimationFrame(tick);
      };
      rafHandle = requestAnimationFrame(tick);
    } else {
      st = ScrollTrigger.create({
        trigger: container,
        start: 'top top',
        end: '+=320%',
        pin: true,
        pinSpacing: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          state.progress = self.progress;
          updateFromProgress(self.progress);
        },
      });
    }

    // Pointer raycast hover
    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      const hitMesh = hits.length > 0 && hits[0].distance < 16 ? hits[0].object : null;

      if (hitMesh !== hoveredMesh) {
        if (hoveredMesh) {
          const ud = hoveredMesh.userData;
          drawTileCanvas(ud.canvas, ud.skill, ud.img, ud.accentColor, false);
          ud.texture.needsUpdate = true;
        }
        hoveredMesh = hitMesh;
        if (hoveredMesh) {
          const ud = hoveredMesh.userData;
          drawTileCanvas(ud.canvas, ud.skill, ud.img, ud.accentColor, true);
          ud.texture.needsUpdate = true;
          onHoverSkill?.(ud.skill);
        } else {
          onHoverSkill?.(null);
        }
        renderScene();
      }
    };

    const onPointerLeave = () => {
      if (hoveredMesh) {
        const ud = hoveredMesh.userData;
        drawTileCanvas(ud.canvas, ud.skill, ud.img, ud.accentColor, false);
        ud.texture.needsUpdate = true;
        hoveredMesh = null;
        onHoverSkill?.(null);
        renderScene();
      }
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave);

    // Resize handling
    const onResize = () => {
      if (disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.fov = getResponsiveFov(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(w, h, false);
      updateFromProgress(state.progress);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      disposed = true;
      if (rafHandle) cancelAnimationFrame(rafHandle);
      st?.kill();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      onHoverSkill?.(null);
      disposables.forEach((fn) => fn());
      renderer.dispose();
    };
  }, [dependencies, onHoverSkill, externalProgressRef]);

  return (
    <div className="w-full h-full">
    <div
      ref={containerRef}
      className={`relative w-full h-full flex flex-col justify-between overflow-hidden bg-[#050505] ${
        isCinema ? 'border-0' : 'border border-[#222222]'
      }`}
    >
      {/* WebGL Cylinder Canvas (full 100vw × 100vh seamless #050505 depth) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full cursor-crosshair transition-opacity duration-150"
        aria-label="Interactive 3D skill dependencies cylinder tunnel"
      />

      {/* Non-cinema subtle corner brackets only */}
      {!isCinema && (
        <>
          <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-[#00ADD8]/70 pointer-events-none z-20" />
          <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-[#00ADD8]/70 pointer-events-none z-20" />
          <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-[#00ADD8]/70 pointer-events-none z-20" />
          <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#00ADD8]/70 pointer-events-none z-20" />
        </>
      )}

      {/* DEAD-CENTER POV TITLE (inside cylinder circular opening, rushes past camera on scroll) */}
      {isCinema && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none overflow-hidden"
        >
          <div
            ref={povTitleRef}
            className="flex flex-col items-center text-center will-change-transform origin-center select-none px-4"
            style={{ opacity: 0, transform: 'translate3d(0, 18px, 0) scale(0.82)' }}
          >
            <span className="font-mono text-[10px] sm:text-xs md:text-sm tracking-[0.28em] sm:tracking-[0.35em] text-[#00ADD8] mb-2">
              [03] // SYSTEM_LAYER
            </span>
            <h2 className="font-mono font-bold text-[#EDEDED] text-xl sm:text-3xl md:text-5xl xl:text-6xl tracking-[0.1em] sm:tracking-[0.14em] uppercase drop-shadow-[0_0_28px_rgba(0,173,216,0.35)]">
              SYSTEM_DEPENDENCIES
            </h2>
            <div className="mt-3 flex items-center gap-3 font-mono text-[9px] sm:text-[10px] tracking-[0.22em] sm:tracking-[0.28em] text-[#6E737D]">
              <span className="w-6 sm:w-8 h-px bg-[#00ADD8]/60" />
              <span>SCROLL_TO_ENTER</span>
              <span className="w-6 sm:w-8 h-px bg-[#00ADD8]/60" />
            </div>
          </div>
        </div>
      )}

      {/* IN-CYLINDER FLOATING SKILLSTACK CARD */}
      {isCinema && onPlayGame && (
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
          <div
            ref={gameCardRef}
            className="will-change-transform origin-center max-w-md w-[90%] bg-[#0E0E11]/85 backdrop-blur-md border border-[#00ADD8]/60 shadow-[0_0_40px_rgba(0,173,216,0.16)] p-4 sm:p-6 flex flex-col gap-3 sm:gap-4 relative"
            style={{ opacity: 0, transform: 'translate3d(0, 28px, 0) scale(0.55)', pointerEvents: 'none' }}
          >
            {/* Inner subtle corner ticks */}
            <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-[#00ADD8]" />
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-[#00ADD8]" />

            <div className="flex items-center justify-between font-mono text-[10px] tracking-widest border-b border-[#222222] pb-2.5">
              <span className="text-[#00ADD8] flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-[#00ADD8] animate-pulse" />
                TUNNEL_MODULE // INTERACTIVE
              </span>
              <span className="text-[#47A248]">READY</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <h3 className="font-mono font-bold text-lg text-[#EDEDED] tracking-wider">
                SKILLSTACK_ENGINE
              </h3>
              <p className="text-xs text-[#6E737D] leading-relaxed font-mono">
                Drop &amp; stack architecture blocks inside a 2D physics sandbox powered by Matter.js.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 font-mono text-[10px] text-[#6E737D]">
              {dependencies.map((g) => (
                <span
                  key={g.category}
                  className="px-2 py-0.5 border border-[#222222] bg-[#050505]/80 text-[#EDEDED]"
                >
                  {g.category} ({g.skills.length})
                </span>
              ))}
            </div>

            <button
              onClick={onPlayGame}
              className="w-full py-3 border border-[#00ADD8] bg-[#050505]/90 text-[#00ADD8] font-mono text-xs tracking-widest hover:bg-[#00ADD8] hover:text-[#050505] hover:shadow-[0_0_20px_rgba(0,173,216,0.4)] transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              [ PLAY SKILLSTACK <span className="group-hover:translate-x-1 transition-transform">→</span> ]
            </button>
          </div>
        </div>
      )}

      {/* Top HUD Overlay */}
      <div
        className={`relative z-10 pointer-events-none flex items-center justify-between gap-2 px-3.5 sm:px-6 ${
          isCinema ? 'pt-[64px] sm:pt-[72px]' : 'pt-20 md:pt-24'
        } pb-5 sm:pb-6 bg-gradient-to-b from-[#050505]/85 via-[#050505]/35 to-transparent font-mono text-[9px] sm:text-[10px] md:text-xs tracking-wider sm:tracking-widest`}
      >
        <div className="flex items-center gap-2 sm:gap-3 text-[#EDEDED] min-w-0">
          <span className="w-1.5 h-1.5 bg-[#00ADD8] animate-pulse shrink-0" />
          <span className="text-[#6E737D]">[03]</span>
          <span className="truncate">SYSTEM_DEPENDENCIES</span>
          <span className="hidden sm:inline text-[#222222]">|</span>
          <span className="hidden sm:inline text-[#00ADD8]">{activeLayer}</span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 text-[#6E737D] shrink-0">
          <span className="hidden md:inline">{phaseLabel}</span>
          <span className="px-1.5 sm:px-2 py-0.5 border border-[#222222] bg-[#0E0E11]/90 text-[#00ADD8] whitespace-nowrap">
            DEPTH: {String(depthPct).padStart(3, '0')}%
          </span>
        </div>
      </div>

      {/* Bottom HUD Depth Bar & Legend */}
      <div className="relative z-10 pointer-events-none flex flex-col gap-2 px-3.5 sm:px-6 pt-6 sm:pt-8 pb-[84px] sm:pb-24 bg-gradient-to-t from-[#050505]/85 via-[#050505]/35 to-transparent font-mono text-[9px] sm:text-[10px] tracking-wider sm:tracking-widest text-[#6E737D]">
        <div className="flex items-center justify-between">
          <span>
            RING_MOTION: <span className="text-[#EDEDED]">ALTERNATING CW ↻ / CCW ↺</span>
          </span>
          <span className="hidden sm:inline">HOVER_TILE → INSPECT_NODE</span>
        </div>
        <div className="w-full h-px bg-[#222222] relative overflow-hidden">
          <div
            className="h-full bg-[#00ADD8] transition-[width] duration-75"
            style={{ width: `${depthPct}%` }}
          />
        </div>
      </div>
    </div>
    </div>
  );
};

export default SkillCylinder3D;
