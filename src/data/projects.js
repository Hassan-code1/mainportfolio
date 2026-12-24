export const PROJECT_FILTERS = ['ALL', 'GO', 'C++', 'BACKEND', 'SYSTEMS', 'FULLSTACK'];

/**
 * Single source of truth for all portfolio projects.
 * - `featured: true` marks the 3 best backend & systems projects shown on the home page.
 * - Drop 15-second preview clips in `public/videos/<slug>.mp4` and set `videoUrl: '/videos/<slug>.mp4'`
 *   to enable live hover video playback on `/projects`.
 */
export const PROJECTS = [
  {
    id: 1,
    slug: 'codzer',
    featured: true,
    name: 'Codzer (Distributed Code Execution Engine)',
    status: 'STABLE',
    latency: '<500ms',
    stack: ['Go', 'PostgreSQL', 'Docker', 'Redis', 'React', 'TypeScript'],
    tags: ['GO', 'BACKEND', 'SYSTEMS'],
    description:
      'Distributed online code execution platform evaluating C++ and Python submissions in isolated Docker sandboxes via fixed worker pools, buffered Go channels, and Moby Docker Go SDK with strict CPU/RAM limits.',
    highlights: [
      'Fixed worker pool consuming jobs through buffered Go channels for bounded concurrency',
      'Per-submission ephemeral Docker containers via Moby Go SDK with CPU, RAM & timeout enforcement',
      'PostgreSQL state persistence for submissions, verdicts, and execution metrics',
      'Decoupled React + TypeScript submission UI communicating over REST APIs',
    ],
    tree: ['Go (API / Workers)', 'Docker (Sandbox)', 'Redis (Queue) Buffered Channels', 'PostgreSQL (State)'],
    links: {
      repo: 'https://github.com/Hassan-code1/Codzer',
    },
    videoUrl: null,
    videoDuration: '15s',
    type: 'architectural',
  },
  {
    id: 2,
    slug: 'text-compressor',
    featured: true,
    name: 'Text Compression Web App & Load Balancer',
    status: 'LIVE',
    latency: 'O(n log n)',
    stack: ['React.js', 'Node.js', 'C++', 'Nginx', 'Docker'],
    tags: ['C++', 'SYSTEMS', 'BACKEND', 'FULLSTACK'],
    description:
      'High-performance text compression API and responsive web application using Node.js, Express, custom C++ bit-level Huffman algorithm, Dockerized Nginx load balancer, and GSAP binary tree visualizations.',
    highlights: [
      'Custom C++ bit-level Huffman encoding engine achieving ~45% payload reduction',
      'Dockerized Nginx reverse proxy load balancing traffic across backend API replicas',
      'Node.js + Express orchestration layer invoking native compression binaries',
      'Interactive GSAP binary tree visualizer illustrating frequency encoding steps',
    ],
    tree: ['Nginx (Load Balancer)', 'Node.js + Express (API)', 'C++ (Huffman Engine)', 'React + GSAP (Visualizer)'],
    links: {
      demo:
        import.meta.env.VITE_COMPRESSOR_FRONTEND ||
        'https://text-compressor-frontend.vercel.app',
      repos: [
        { label: 'FRONTEND', url: 'https://github.com/Hassan-code1/text_compressor_frontend' },
        { label: 'BACKEND', url: 'https://github.com/Hassan-code1/text_compressor_backend' },
        { label: 'LOAD_BALANCER', url: 'https://github.com/Hassan-code1/text_compressor_nginxAsLoadBalancer' },
      ],
    },
    videoUrl: null,
    videoDuration: '15s',
    type: 'metric',
  },
  {
    id: 3,
    slug: 'wvmodule',
    featured: true,
    name: 'WVModule (Waveguide Propagation & RF Lab)',
    status: 'LIVE',
    latency: '5.21ms',
    stack: ['Next.js 15', 'React 19', 'TypeScript', 'Tailwind CSS', 'Recharts', 'Zod'],
    tags: ['BACKEND', 'SYSTEMS', 'FULLSTACK'],
    description:
      'CST-inspired full-stack RF and microwave engineering workbench for rectangular metallic waveguides. Combines an exact TE/TM modal cutoff solver, custom Merge Sort & Binary Search filter engine, 3D/2D Maxwell E/H field visualizer, and 2-port S-parameter / Smith Chart lab.',
    highlights: [
      'Explicit top-down stable Merge Sort (O(N log N)) sorting 5,100 waveguide modes in 5.21 ms (47,150 comparisons) & single-pass O(N) clustering of 2,412 degenerate modes',
      'Stateless hardened POST /api/analyze API with Zod 4 validation, 4 KB streaming body cap (413), strict Content-Type checks (415), and bounded 10,000-IP rate limiter (60 req/min)',
      'Numerically safe 120-point 2-port ABCD sweep computing S11/S21, Zin, Gamma_in & VSWR with pole-free cos/sin formulations and analytical cutoff limits',
      'Interactive HiDPI Canvas 3D/2D Maxwell E/H field visualizer, custom SVG Smith Chart, client-side LRU cache, and 28 passing Vitest tests',
    ],
    tree: [
      'Next.js 15 (App Router + API)',
      'Custom Merge Sort & Binary Search',
      'Maxwell 3D/2D Field Engine (Canvas)',
      '2-Port ABCD / Smith Chart Lab (SVG)',
    ],
    links: {
      demo: 'https://wvmodule.hassansindhi.in',
      repo: 'https://github.com/Hassan-code1',
    },
    videoUrl: null,
    videoDuration: '15s',
    type: 'architectural',
  },
  {
    id: 4,
    slug: 'queue-cure',
    featured: false,
    name: "Queue Cure '26",
    status: 'STABLE',
    latency: '<1s',
    stack: ['TypeScript', 'React.js', 'Node.js', 'Express.js', 'PostgreSQL', 'Prisma', 'Socket.io'],
    tags: ['FULLSTACK', 'BACKEND', 'SYSTEMS'],
    description:
      'Real-time clinic queue management platform synchronizing receptionist dashboards and patient displays with sub-second latency, Inter-Call Delta dynamic wait prediction, and concurrency-safe Prisma transactions.',
    highlights: [
      'Sub-second bidirectional sync between receptionist consoles & waiting room displays via Socket.io',
      'Inter-Call Delta algorithm dynamically predicting patient wait times from live throughput',
      'Concurrency-safe PostgreSQL mutations wrapped in atomic Prisma $transaction blocks',
      'End-to-end TypeScript typing across client, API, and database schema',
    ],
    tree: ['React & TypeScript', 'Socket.io (Realtime)', 'Prisma $transactions', 'PostgreSQL (Clinic DB)'],
    links: {
      demo: 'https://queue-cure-eight.vercel.app/',
      repo: 'https://github.com/Hassan-code1/queuecure',
    },
    videoUrl: null,
    videoDuration: '15s',
    type: 'architectural',
  },
  {
    id: 6,
    slug: 'nexushub',
    featured: false,
    name: 'Workspace SaaS Engine (NexusHub)',
    status: 'BETA',
    latency: '45ms',
    stack: ['React', 'Node.js', 'PostgreSQL', 'Prisma'],
    tags: ['FULLSTACK', 'BACKEND'],
    description:
      'A collaborative workspace platform featuring real-time state synchronization and advanced role-based access control.',
    highlights: [
      'Multi-tenant workspace hierarchy with granular role-based access control (RBAC)',
      'Structured relational schema modeled in PostgreSQL with Prisma ORM',
      'Modular REST API designed for clean permission enforcement and state updates',
    ],
    tree: ['React (Client)', 'Node.js (API)', 'RBAC Middleware', 'PostgreSQL + Prisma'],
    links: {
      repo: 'https://github.com/Hassan-code1/NexusHub',
    },
    videoUrl: null,
    videoDuration: '15s',
    type: 'standard',
  },
  {
    id: 5,
    slug: 'daily-tasks',
    featured: false,
    name: 'Daily Tasks Scheduling Website',
    status: 'ARCHIVED',
    latency: '80ms',
    stack: ['React', 'Node.js', 'PostgreSQL'],
    tags: ['FULLSTACK'],
    description:
      'A task scheduling web application focused on organizing daily tasks and managing personal productivity workflows.',
    highlights: [
      'Full CRUD task lifecycle with status filtering and priority grouping',
      'Lightweight Node.js backend backed by relational PostgreSQL storage',
      'Responsive React interface built for fast daily planning',
    ],
    tree: ['React (UI)', 'Node.js (API)', 'PostgreSQL (DB)'],
    links: {
      repo: `${import.meta.env.VITE_GITHUB_URL || 'https://github.com/Hassan-code1'}/daily-tasks`,
    },
    videoUrl: null,
    videoDuration: '15s',
    type: 'architectural',
  },
  {
    id: 7,
    slug: 'amour-and-cafe',
    featured: false,
    name: 'Amour & Cafe (Ordering & Reservations)',
    status: 'STABLE',
    latency: 'ACID',
    stack: ['TypeScript', 'React 19', 'Express 5', 'Prisma', 'PostgreSQL', 'Supabase'],
    tags: ['FULLSTACK', 'BACKEND'],
    description:
      'Production-oriented monorepo (@cafe/shared, @cafe/api, @cafe/web) unifying editorial showcase, customizable menu ordering, slot-based table reservations, self-service tracking, and an RBAC staff/admin dashboard.',
    highlights: [
      'PostgreSQL advisory locking (pg_advisory_xact_lock) per (date, slotTime) prevents concurrent double-booking, returning 409 Conflict with alternative slots',
      'Server-authoritative integer-paise pricing, tax calculation, immutable OrderItem snapshots, and unique idempotencyKey constraints',
      'Defense-in-depth security: Argon2id hashing, revocable HTTP-only AdminSession cookies, Supabase JWT/JWKS staff checks, CSRF double-submit tokens, Helmet CSP & rate limiting',
      'Vite SSR build-time prerendering for 8 indexable public routes with route-specific meta tags, JSON-LD, sitemap.xml & robots.txt',
    ],
    tree: [
      'React 19 + Vite SSR Prerender (@cafe/web)',
      'Shared Zod Contracts (@cafe/shared)',
      'Express 5 REST API + Security Layer (@cafe/api)',
      'Supabase PostgreSQL + Advisory Locks',
    ],
    links: {
      repo: 'https://github.com/Hassan-code1/Amour-and-Cafe',
    },
    videoUrl: null,
    videoDuration: '15s',
    type: 'architectural',
  },
  {
    id: 8,
    slug: 'code-visualizer',
    featured: false,
    name: 'C++ Code Visualizer & Execution Tracer',
    status: 'BETA',
    latency: '10s cap',
    stack: ['C++', 'Python', 'GDB', 'Docker', 'Express 5', 'Next.js 16', 'CodeMirror 6'],
    tags: ['C++', 'SYSTEMS', 'BACKEND', 'FULLSTACK'],
    description:
      'Full-stack C++ execution visualizer and sandboxed tracing workbench combining a Python/GDB semantic tracer, Docker-isolated Express 5 API, and Next.js 16 workspace with live CodeMirror 6 editing and interactive STL data-structure canvas.',
    highlights: [
      'Hardened ephemeral non-root Docker sandbox (ubuntu:22.04) enforcing --network=none, --cap-drop=ALL (+SYS_PTRACE), 256MB RAM, 1.0 vCPU, 64 PIDs, ulimits & :ro bind mounts',
      'Python/GDB semantic tracer skips STL/libc internals, normalizes GCC pretty-printers, tracks scope deletions, and caps traces at 5,000 steps / 2MB JSON',
      'Deterministic TypeScript trace reducer (scrubTrace) supporting delta + snapshot state replay with instant forward/backward stepping',
      'Interactive pan-and-zoom canvas (0.2x–3.0x) visualizing 12+ C++ & STL structures (vectors, maps, sets, heaps, stacks, queues, pointers, trees, graphs)',
    ],
    tree: [
      'Next.js 16 + CodeMirror 6 Editor',
      'Express 5 Orchestration API (/execute)',
      'Docker Non-Root Sandbox (g++ -g -O0)',
      'Python / GDB Semantic Tracer',
    ],
    links: {
      repo: 'https://github.com/Hassan-code1',
    },
    videoUrl: null,
    videoDuration: '15s',
    type: 'architectural',
  },
];

export const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured).slice(0, 3);
