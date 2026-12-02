import * as THREE from 'three';

const DUST_BLOBS: readonly (readonly [number, number, number])[] = [
  [0.41, 0.44, 0.36],
  [0.6, 0.43, 0.32],
  [0.46, 0.6, 0.34],
  [0.54, 0.52, 0.4],
];

const NEBULA_LOBES: readonly (readonly [number, number, number])[] = [
  [0.46, 0.48, 0.45],
  [0.58, 0.42, 0.36],
  [0.4, 0.56, 0.34],
];

export class TextureFactory {
  private readonly cache = new Map<string, THREE.CanvasTexture>();
  private readonly baseSize: number;

  constructor(baseSize: number) {
    this.baseSize = baseSize;
  }

  createStarTexture(): THREE.CanvasTexture {
    return this.getOrCreate('star', () => {
      const { canvas, ctx, size } = this.createCanvas(this.baseSize);
      if (ctx) {
        const half = size * 0.5;
        const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.25, 'rgba(205, 236, 255, 0.78)');
        grad.addColorStop(0.6, 'rgba(110, 180, 255, 0.18)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
      }
      return new THREE.CanvasTexture(canvas);
    });
  }

  createDustPuffTexture(): THREE.CanvasTexture {
    return this.getOrCreate('dust-puff', () => {
      const { canvas, ctx, size } = this.createCanvas(this.baseSize * 2);
      if (ctx) {
        for (const [fx, fy, fr] of DUST_BLOBS) {
          this.drawSoftDisc(ctx, size * fx, size * fy, size * fr, 0.45);
        }
      }
      return new THREE.CanvasTexture(canvas);
    });
  }

  createNebulaCloudTexture(innerHex: string, outerHex: string): THREE.CanvasTexture {
    return this.getOrCreate(`nebula:${innerHex}:${outerHex}`, () => {
      const { canvas, ctx, size } = this.createCanvas(this.baseSize * 2);
      if (ctx) {
        const inner = new THREE.Color(innerHex);
        const outer = new THREE.Color(outerHex);
        for (const [fx, fy, fr] of NEBULA_LOBES) {
          this.drawNebulaLobe(ctx, size * fx, size * fy, size * fr, inner, outer);
        }
      }
      return new THREE.CanvasTexture(canvas);
    });
  }

  dispose(): void {
    for (const texture of this.cache.values()) {
      texture.dispose();
    }
    this.cache.clear();
  }

  private getOrCreate(key: string, builder: () => THREE.CanvasTexture): THREE.CanvasTexture {
    const cached = this.cache.get(key);
    if (cached) {
      return cached;
    }
    const created = builder();
    this.cache.set(key, created);
    return created;
  }

  private createCanvas(size: number) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    return { canvas, ctx: canvas.getContext('2d'), size };
  }

  private drawSoftDisc(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    alpha: number,
  ): void {
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    grad.addColorStop(0.45, `rgba(210, 225, 245, ${alpha * 0.44})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawNebulaLobe(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    r: number,
    inner: THREE.Color,
    outer: THREE.Color,
  ): void {
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, this.rgbaString(inner, 0.72));
    grad.addColorStop(0.45, this.rgbaString(outer, 0.34));
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  private rgbaString(color: THREE.Color, alpha: number): string {
    const r = Math.round(color.r * 255);
    const g = Math.round(color.g * 255);
    const b = Math.round(color.b * 255);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}
