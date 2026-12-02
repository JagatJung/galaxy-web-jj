import type { CapsConfig, CoreConfig } from "../types/scene.types";

export const CAPS_CONFIG: CapsConfig = {
  mistCount: 5,
  mistYStart: -16.5,
  mistYStep: -1.1,
  mistScale: 20,
  mistMinOpacity: 0.06,
  mistMaxOpacity: 0.11,
  canopyStartY: 22.8,
  canopySwirlCount: 6,
  canopyDustCount: 280,
  canopyMaxRadius: 30,
  canopyMinOpacity: 0.05,
  canopyMaxOpacity: 0.09,
  canopyDustOpacity: 0.08,
};

export const CORE_CONFIG: CoreConfig = {
  desktopSparks: 550,
  mobileSparks: 200,
  minRadius: 0.2,
  maxRadius: 1.75,
  bandSpan: 34,
  minSpeed: 0.65,
  maxSpeed: 1.85,
  sparkSize: 0.16,
  edgeFadeFraction: 0.18,
};
