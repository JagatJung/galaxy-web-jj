# UI Design, Interaction & Accessibility Rules

## Glassmorphism Card System

- Container layer: `fixed inset-0 z-10 overflow-hidden pointer-events-none`.
- Card visuals:
  - Translucent deep-space fill (`rgba(12, 18, 36, 0.82)`), `backdrop-filter: blur(12px)`.
  - Fine luminous border (`1px solid rgba(140, 180, 255, 0.35)`) and layered outer glow shadow.
  - Structure: high-res cover image (`aspect-video`, `object-cover`), tracking stage label (`01. NEBULA CORE`), crisp heading, concise description, and interactive CTA button.
  - Responsive width: `min(380px, 88vw)`.

## Pointer-Event & Layering Discipline

- Keep `pointer-events: none` on cards while hidden, entering, or exiting.
- Switch a card to `pointer-events: auto` ONLY when `cardOpacity > 0.75` so buttons and links work reliably in the focus window without blocking scroll gestures or invisible overlaps.
- Add `will-change: transform, opacity` on `.morph-card` to keep animations on the compositor thread.

## Accessibility & Reduced Motion

- Query `window.matchMedia('(prefers-reduced-motion: reduce)')` on mount and listen for changes.
- When reduced motion is enabled:
  - Do not start the tornado spin loop or 3D-to-2D flying transforms.
  - Render `<StaticFallback />` presenting all node cards in a clean, centered vertical Tailwind grid with subtle static starfield styling.
- Ensure every image has descriptive `alt` text and CTA buttons maintain keyboard focus rings and WCAG AA contrast.

## Pre-Completion QA Checklist

Before declaring a task finished, verify in the live browser preview:

- [ ] Tornado rotates smoothly at 60 FPS with zero frame hitching on scroll.
- [ ] Every card aligns tightly with its detaching beacon star during entry.
- [ ] Scrolling up reverses all animations cleanly without stuck opacity or ghost hitboxes.
- [ ] Resizing the browser window recalculates camera aspect ratio and projection coordinates accurately.
- [ ] `pnpm typecheck` and `pnpm build` pass with zero errors.
