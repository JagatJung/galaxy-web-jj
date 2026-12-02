# Star Tornado — Agent Operating Guide

## Project Overview
Interactive, scroll-driven 3D website featuring a fixed full-screen WebGL star tornado that rotates and advances along a vertical camera track as the user scrolls. Specific "beacon" stars detach from the spinning vortex at scroll trigger points, fly toward the camera, and seamlessly morph into crisp, interactive HTML glassmorphism cards via 3D-to-2D screen projection.

## Tech Stack
- **Package Manager & Bundler:** `pnpm`, Vite
- **Frontend:** React, TypeScript (strict), Tailwind CSS
- **3D Engine:** Three.js (isolated class-based OOP engine, mounted via a single `<canvas>` ref)
- **Scroll Physics:** Lenis (smooth scroll) + normalized scroll progress (`0.0` → `1.0`)

## Repository Architecture
```text
src/
├── config/
│   └── tornado.config.ts     # All numeric constants, breakpoints, trigger windows
├── data/
│   └── nodes.data.ts         # Content items (title, subtitle, image, body, CTA, trigger)
├── engine/
│   ├── TornadoEngine.ts      # Orchestrator: scene, camera, renderer, RAF loop, resize, dispose
│   ├── VortexField.ts        # Parametric star funnel geometry, textures/shaders, spin update
│   ├── BeaconManager.ts      # Hero 3D star sprites + detachment interpolation math
│   └── CardProjector.ts      # 3D-to-2D NDC screen projection + direct DOM transform updates
├── scroll/
│   └── ScrollController.ts   # Lenis lifecycle, normalized progress, damping/lerp
├── components/
│   ├── TornadoCanvas.tsx     # Thin React shell mounting TornadoEngine & card refs
│   ├── MorphCard.tsx         # Glassmorphism card presentation component
│   └── StaticFallback.tsx    # Reduced-motion accessible vertical layout
└── types/
    └── tornado.types.ts      # Shared interfaces for nodes, state, and engine configs