# ASTRUM — Star Tornado Operating Guide

## Overview
Interactive 3D scroll-driven website ("ASTRUM") featuring a fixed full-screen WebGL star tornado that spins and pans along a vertical camera track as the user scrolls. Glowing beacon stars detach from the vortex at scroll triggers, fly toward the camera, and seamlessly morph into clickable HTML glassmorphism cards via 3D-to-2D screen projection.

## Tech Stack
- **Package Manager & Bundler:** `pnpm`, Vite
- **UI & Styling:** React, TypeScript (strict), Tailwind CSS v4
- **3D Engine:** Three.js (isolated OOP classes mounted via a single `<canvas>` ref)
- **Scroll Physics:** Lenis smooth scroll with normalized `[0, 1]` progress and damping

## Commands
- `pnpm dev` — Start Vite development server
- `pnpm typecheck` — Run `tsc --noEmit` strict TypeScript check
- `pnpm build` — Build production bundle
- `pnpm preview` — Preview production build locally

## Architecture Map
```text
src/
├── config/
│   └── tornado.config.ts     # All numeric constants, triggers, palette, camera bounds
├── data/
│   └── nodes.data.ts         # Hero beacon node definitions & content
├── engine/
│   ├── TornadoEngine.ts      # Scene, camera, renderer, RAF loop, resize, dispose
│   ├── VortexField.ts        # Procedural star texture, funnel geometry, spin update
│   ├── BeaconManager.ts      # Hero beacon sprites + reversible morph interpolation
│   └── CardProjector.ts      # Zero-GC NDC projection + direct DOM style mutation
├── scroll/
│   └── ScrollController.ts   # Lenis lifecycle, normalized scroll, damping
├── components/
│   ├── TornadoCanvas.tsx     # Thin React shell mounting TornadoEngine & card refs
│   ├── MorphCard.tsx         # Glassmorphism card presentation component
│   ├── NodeModal.tsx         # Accessible detail modal on CTA activation
│   └── StaticFallback.tsx    # Reduced-motion accessible vertical layout
├── types/
│   └── tornado.types.ts      # Shared interfaces for nodes, morph state, and config
└── App.tsx                   # Top bar, canvas shell, scroll prompt, modal state
```

## Workflow & Rules
All code must strictly follow the rules under `.agents/rules/`:
- [code-standards.md](.agents/rules/code-standards.md) — 200-line file cap, 20-line function/method cap, OOP separation, strict TypeScript, named exports.
- [tornado-webgl.md](.agents/rules/tornado-webgl.md) — Parametric funnel geometry, particle budgets, additive blending, React StrictMode-safe `dispose()`.
- [scroll-morph.md](.agents/rules/scroll-morph.md) — Lenis damping, 4 reversible morph phases, zero-GC NDC projection.
- [ui-and-a11y.md](.agents/rules/ui-and-a11y.md) — Glassmorphism specs, pointer-event gating, `prefers-reduced-motion` fallback, pre-completion QA checklist.
