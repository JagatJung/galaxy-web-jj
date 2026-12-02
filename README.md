# ASTRUM — Deep-Field Star Tornado

An interactive 3D scroll-driven web experience exploring real facts about our universe through a full-screen WebGL star tornado. As you scroll, the camera ascends along a spinning cosmic vortex while glowing beacon stars detach, fly toward the viewport, and morph into glassmorphism cards and telemetry milestones via 3D-to-2D screen projection.

---

## Features

- **Procedural WebGL Star Vortex:** 6,800+ desktop / 2,200+ mobile stars arranged in exponential spiral arms with additive blending, exponential fog, dust wisps, an infinite core spark stream, and ambient deep-field nebulae.
- **Scroll-Synchronized Choreography:** Powered by **Lenis** smooth scrolling with normalized `[0, 1]` progress and rotational damping (`2600vh` runway).
- **Reversible 3D-to-2D Card Morphing:** Beacon stars seamlessly detach from the vortex, fly toward the camera, and project into interactive HTML glassmorphism cards—and smoothly re-absorb into the tornado when scrolling back up.
- **Curated Universe Facts:** 10 cosmic milestones spanning the Big Bang, the Cosmic Microwave Background, the Orion Nebula (M42), Observable Universe scale, Neutron Star density, Milky Way galactic orbit, Dark Energy, the Hubble Constant, M87\* Black Hole, and the Cosmic Web.
- **Interactive HUD & Detail Modals:** Live depth (`LY`), angular velocity (`RAD/S`), stage navigation dots, and accessible detail modals on card inspection.
- **Reduced-Motion Fallback:** Automatically switches to a clean vertical layout (`StaticFallback`) when `prefers-reduced-motion: reduce` is enabled.

---

## Tech Stack

- **Framework:** React 19 + TypeScript (strict)
- **Bundler:** Vite 8 + `pnpm`
- **3D Engine:** Three.js (isolated OOP layers mounted via a single `<canvas>` ref)
- **Smooth Scroll:** Lenis
- **Styling:** Tailwind CSS v4
- **Linting:** Oxlint

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **pnpm** 9+

### Installation & Development

```bash
# Install dependencies
pnpm install

# Start the Vite development server
pnpm dev
```

### Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start Vite development server |
| `pnpm typecheck` | Run strict TypeScript type checking (`tsc --noEmit`) |
| `pnpm lint` | Run Oxlint across the project |
| `pnpm build` | Type-check and build production bundle into `dist/` |
| `pnpm preview` | Preview the production build locally |

---

## Project Architecture

```text
src/
├── config/
│   ├── tornado.config.ts     # Vortex geometry, particle budgets, camera track, scroll runway
│   └── deepspace.config.ts   # Top/bottom mist caps & infinite core spark settings
├── data/
│   └── nodes.data.ts         # 10 universe fact milestones, coordinates, and modal details
├── engine/
│   ├── TornadoEngine.ts      # Scene, camera, renderer, RAF loop, resize, and dispose lifecycle
│   ├── VortexField.ts        # Parametric spiral star funnel geometry & spin
│   ├── VortexDust.ts         # Volumetric dust wisps & orbiting motes
│   ├── VortexCaps.ts         # Lower mist & upper canopy swirl layers
│   ├── InfiniteCore.ts       # Continuous upward-flowing core sparks
│   ├── AmbientField.ts       # Deep background starfield, outer drift & nebula clouds
│   ├── BeaconManager.ts      # Beacon sprites & 4-phase reversible morph interpolation
│   ├── CardProjector.ts      # Zero-GC NDC projection & direct DOM transform updates
│   ├── HudUpdater.ts         # Real-time HUD depth, spin & active stage updates
│   └── TextureFactory.ts     # Procedural CanvasTexture generation (stars & dust puffs)
├── scroll/
│   └── ScrollController.ts   # Lenis lifecycle, normalized [0, 1] progress & damping
├── components/
│   ├── TornadoCanvas.tsx     # Thin React shell mounting TornadoEngine & node refs
│   ├── MorphNode.tsx         # Card / metric / text morph node renderer
│   ├── HudOverlay.tsx        # Scroll progress rail, depth/spin telemetry & stage dots
│   ├── NodeModal.tsx         # Accessible detail modal on card CTA activation
│   └── StaticFallback.tsx    # Reduced-motion accessible vertical layout
├── hooks/
│   └── usePrefersReducedMotion.ts
├── types/
│   ├── tornado.types.ts      # Shared interfaces for events, morph state, and config
│   └── scene.types.ts        # Layer, ambient, dust, caps, and core config types
└── App.tsx                   # Top bar, canvas shell, scroll prompt & modal state
```

---

## Deploying to Vercel

This repository includes a pre-configured [vercel.json](./vercel.json) tailored for Vite + `pnpm` with SPA rewrites and immutable asset caching for `/assets/*` and `/images/*`.

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository.
3. Vercel automatically detects `vercel.json` (`pnpm install --frozen-lockfile`, `pnpm build`, output `dist`).
4. Click **Deploy**.

### Option 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI globally (if not installed)
pnpm add -g vercel

# Deploy to production
vercel --prod
```
