# WebGL & Star Tornado Engine Rules

## Parametric Funnel Geometry

- Position particles in cylindrical coordinates over vertical height $y \in [-5, 5]$:
  - Normalize height: `t = (y - yMin) / (yMax - yMin)`
  - Exponential radius flare: `r = baseRadius + Math.pow(t, flarePower) * maxSpread`
  - Add spiral twist proportional to height plus controlled radial scatter so the funnel feels organic, not rigid.
- Color gradient: interpolate stars smoothly across deep space blue (`#3b82f6`), cyan (`#38bdf8`), and electric violet (`#c084fc`).

## Visual Polish & Performance Budgets

- **Particle Count:** `3500` on desktop (`>= 768px`), `1200` on mobile viewports.
- **Pixel Ratio:** Clamp renderer pixel ratio with `Math.min(window.devicePixelRatio, 2)`.
- **Star Texture:** Generate a procedural soft radial-glow `CanvasTexture` in memory (no external sprite requests) or use a custom `ShaderMaterial` with distance-attenuated `gl_PointSize`.
- **Blending & Depth:** Enable `transparent: true`, `depthWrite: false`, and `THREE.AdditiveBlending` on all star materials. Add `THREE.FogExp2` matching the background color (`#05070f`) so distant particles dissolve smoothly into space.
- **Camera Track:** Pair funnel rotation (`y`-axis spin) with subtle vertical camera travel and `camera.lookAt` tracking so the user feels pulled upward/downward along the vortex.

## Lifecycle & Memory Safety (React StrictMode)

- Every engine class MUST implement a `dispose()` method.
- `TornadoEngine.dispose()` must:
  1. Cancel the active `requestAnimationFrame` ID.
  2. Remove all `resize` and media-query listeners.
  3. Dispose every `BufferGeometry`, `Material`, `Texture`, and call `renderer.dispose()`.
- Never create duplicate WebGL contexts when React StrictMode mounts/unmounts twice in development.
