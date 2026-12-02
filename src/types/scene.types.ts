export interface SceneLayer {
  update(progress: number, spin: number, elapsed: number, cameraY: number): void;
  dispose(): void;
}

export interface CapsConfig {
  readonly mistCount: number;
  readonly mistYStart: number;
  readonly mistYStep: number;
  readonly mistScale: number;
  readonly mistMinOpacity: number;
  readonly mistMaxOpacity: number;
  readonly canopyStartY: number;
  readonly canopySwirlCount: number;
  readonly canopyDustCount: number;
  readonly canopyMaxRadius: number;
  readonly canopyMinOpacity: number;
  readonly canopyMaxOpacity: number;
  readonly canopyDustOpacity: number;
}

export interface CoreConfig {
  readonly desktopSparks: number;
  readonly mobileSparks: number;
  readonly minRadius: number;
  readonly maxRadius: number;
  readonly bandSpan: number;
  readonly minSpeed: number;
  readonly maxSpeed: number;
  readonly sparkSize: number;
  readonly edgeFadeFraction: number;
}
