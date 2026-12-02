# Code Standards & Modular Architecture

## Hard Structural Limits

- **File Cap:** Strictly **200 lines max** per source file (excluding data files). Split logic into focused helper classes or modules before crossing this limit.
- **Function Cap:** Keep every function and class method under **20 lines** with a single clear responsibility.
- **Zero Magic Numbers:** Extract all particle counts, funnel exponents, scroll trigger offsets, colors, and animation durations into `src/config/tornado.config.ts`.

## OOP & State Separation

- **Class-Based Engine:** Implement all stateful 3D, particle, projection, and scroll logic as clean TypeScript classes inside `src/engine/` and `src/scroll/`.
- **Thin React Components:** Components in `src/components/` handle layout, accessibility markup, and ref wiring only. They instantiate `TornadoEngine` inside a single `useEffect` and invoke `engine.dispose()` on unmount.
- **No Per-Frame React State:** Never store scroll progress, screen coordinates, scale, or opacity in React `useState`. Update card styles directly through `HTMLElement.style`.

## TypeScript Strictness

- `strict: true`, `noImplicitAny: true`, and `noUnusedLocals: true` must pass with zero errors.
- Avoid `any` and non-null assertions (`!`) unless guarded by an explicit runtime check.
- Define explicit interfaces in `src/types/tornado.types.ts` for all node configurations and engine dependencies.

## Naming & Exports

- Use PascalCase for classes and React components (`VortexField.ts`, `MorphCard.tsx`).
- Use camelCase for utilities, configs, and methods (`createStarTexture`, `projectToScreen`).
- Prefer named exports everywhere to keep refactoring deterministic.
