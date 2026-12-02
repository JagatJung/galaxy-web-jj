# Scroll Choreography & Star-to-Card Morphing Rules

## Scroll Tracking & Smoothing

- Drive scroll input through `Lenis` wrapped inside `ScrollController`.
- Compute normalized scroll progress `targetProgress` clamped strictly to `[0, 1]` using a tall invisible scroll runway (e.g., `500vh`).
- Dampen progress every frame (`current += (target - current) * dampingFactor`) so the tornado carries smooth rotational inertia.

## Detachment & Morph Phases

Each hero node defines a `trigger` point (e.g., `0.22`, `0.52`, `0.82`) and an `activeWindow` (e.g., `0.17`). Given `delta = currentProgress - node.trigger`:

1. **Orbiting (`delta < -activeWindow`):** Node rides its natural cylindrical orbit inside the spinning funnel; card opacity is `0`.
2. **Detaching & Focus (`-activeWindow <= delta <= 0`):**
   - Interpolate 3D position from orbiting vortex coordinate to a display anchor directly in front of the camera using `smoothstep`.
   - Cross-fade: dim and shrink the 3D beacon star while scaling the projected HTML card from `0.1` to `1.0` and fading opacity to `1.0`.
3. **Exit (`0 < delta <= activeWindow`):**
   - Interpolate from display anchor past the camera plane (`scale: 1.0 → 1.45`, `opacity: 1.0 → 0`).
4. **Reversibility:** All calculations must be purely a function of `currentProgress`. Scrolling upward must seamlessly pull exited cards back into focus and re-absorb them into the tornado.

## Zero-GC Projection Rules

- Pre-allocate reusable `THREE.Vector3` scratch instances (`vortexPos`, `displayPos`, `exitPos`, `worldPos`, `projected`) as private class properties. Never call `new THREE.Vector3()` inside the animation loop.
- Convert 3D `worldPos` to 2D viewport pixels via `projected.copy(worldPos).project(camera)`:
  - If `projected.z > 1` (behind camera) or `cardOpacity <= 0.01`, hide the card (`opacity: 0`, `pointer-events: none`) and skip transform updates.
  - Otherwise apply GPU-composited transforms only: `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%) scale(${scale})`.
