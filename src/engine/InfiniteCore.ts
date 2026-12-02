import * as THREE from 'three';
import type { SceneLayer, TornadoConfig } from '../types/tornado.types';

export class InfiniteCore implements SceneLayer {
  private readonly config: TornadoConfig;
  private readonly count: number;
  private readonly group = new THREE.Group();
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.PointsMaterial;
  private readonly posAttr: THREE.BufferAttribute;
  private readonly colAttr: THREE.BufferAttribute;
  private readonly baseColors: Float32Array;
  private readonly radii: Float32Array;
  private readonly angles: Float32Array;
  private readonly yOffsets: Float32Array;
  private readonly speeds: Float32Array;

  constructor(config: TornadoConfig, isMobile: boolean, starTexture: THREE.CanvasTexture) {
    this.config = config;
    this.count = isMobile ? config.core.mobileSparks : config.core.desktopSparks;
    this.baseColors = new Float32Array(this.count * 3);
    this.radii = new Float32Array(this.count);
    this.angles = new Float32Array(this.count);
    this.yOffsets = new Float32Array(this.count);
    this.speeds = new Float32Array(this.count);
    this.posAttr = new THREE.BufferAttribute(new Float32Array(this.count * 3), 3);
    this.colAttr = new THREE.BufferAttribute(new Float32Array(this.count * 3), 3);
    this.geometry = this.createGeometry();
    this.material = this.createMaterial(starTexture);
    this.populateSparks();
    this.group.rotation.z = config.tornadoTiltZ;
    this.group.add(new THREE.Points(this.geometry, this.material));
  }

  getGroup(): THREE.Group {
    return this.group;
  }

  update(_progress: number, spin: number, elapsed: number, cameraY: number): void {
    for (let i = 0; i < this.count; i++) {
      this.updateSpark(i, spin, elapsed, cameraY);
    }
    this.posAttr.needsUpdate = true;
    this.colAttr.needsUpdate = true;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }

  private createGeometry(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', this.posAttr);
    geo.setAttribute('color', this.colAttr);
    return geo;
  }

  private createMaterial(starTexture: THREE.CanvasTexture): THREE.PointsMaterial {
    return new THREE.PointsMaterial({
      size: this.config.core.sparkSize,
      map: starTexture,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      fog: false,
    });
  }

  private populateSparks(): void {
    const { minRadius, maxRadius, bandSpan, minSpeed, maxSpeed } = this.config.core;
    const c1 = new THREE.Color(this.config.colors.secondary);
    const c2 = new THREE.Color(this.config.colors.highlight);
    const scratch = new THREE.Color();
    for (let i = 0; i < this.count; i++) {
      this.radii[i] = minRadius + Math.random() * (maxRadius - minRadius);
      this.angles[i] = Math.random() * Math.PI * 2;
      this.yOffsets[i] = Math.random() * bandSpan;
      this.speeds[i] = minSpeed + Math.random() * (maxSpeed - minSpeed);
      scratch.copy(c1).lerp(c2, Math.random());
      const o = i * 3;
      this.baseColors[o] = scratch.r;
      this.baseColors[o + 1] = scratch.g;
      this.baseColors[o + 2] = scratch.b;
    }
  }

  private updateSpark(i: number, spin: number, elapsed: number, camY: number): void {
    const { bandSpan, edgeFadeFraction } = this.config.core;
    const halfSpan = bandSpan * 0.5;
    const raw = this.yOffsets[i] + elapsed * this.speeds[i] - camY + halfSpan;
    const wrapped = ((raw % bandSpan) + bandSpan) % bandSpan - halfSpan;
    const yWorld = camY + wrapped;
    const u = (wrapped + halfSpan) / bandSpan;
    const fade = this.smoothstep(u / edgeFadeFraction) * this.smoothstep((1 - u) / edgeFadeFraction);
    const theta = this.angles[i] + yWorld * 0.45 - spin * 1.1 - elapsed * 0.35;
    const o = i * 3;
    this.posAttr.array[o] = Math.cos(theta) * this.radii[i];
    this.posAttr.array[o + 1] = yWorld;
    this.posAttr.array[o + 2] = Math.sin(theta) * this.radii[i];
    this.colAttr.array[o] = this.baseColors[o] * fade;
    this.colAttr.array[o + 1] = this.baseColors[o + 1] * fade;
    this.colAttr.array[o + 2] = this.baseColors[o + 2] * fade;
  }

  private smoothstep(value: number): number {
    const c = Math.max(0, Math.min(1, value));
    return c * c * (3 - 2 * c);
  }
}
