import * as THREE from 'three';
import type { SceneLayer, TornadoConfig } from '../types/tornado.types';

type ColorQuad = readonly [THREE.Color, THREE.Color, THREE.Color, THREE.Color];

export class VortexField implements SceneLayer {
  private readonly config: TornadoConfig;
  private readonly palette: ColorQuad;
  private readonly scratchColor = new THREE.Color();
  private readonly starTexture: THREE.CanvasTexture;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.PointsMaterial;
  private readonly points: THREE.Points;
  private readonly group = new THREE.Group();

  constructor(config: TornadoConfig, starCount: number, starTexture: THREE.CanvasTexture) {
    this.config = config;
    this.starTexture = starTexture;
    this.palette = [
      new THREE.Color(config.colors.primary),
      new THREE.Color(config.colors.secondary),
      new THREE.Color(config.colors.accent),
      new THREE.Color(config.colors.highlight),
    ];
    this.geometry = this.buildGeometry(starCount);
    this.material = this.createMaterial();
    this.points = new THREE.Points(this.geometry, this.material);
    this.group.rotation.z = config.tornadoTiltZ;
    this.group.add(this.points);
  }

  getGroup(): THREE.Group {
    return this.group;
  }

  update(_progress: number, spin: number): void {
    this.points.rotation.y = spin;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }

  private createMaterial(): THREE.PointsMaterial {
    return new THREE.PointsMaterial({
      size: this.config.starPointSize,
      map: this.starTexture,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
  }

  private buildGeometry(starCount: number): THREE.BufferGeometry {
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      this.writeParticle(i, positions, colors);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }

  private writeParticle(index: number, positions: Float32Array, colors: Float32Array): void {
    const { yMin, yMax, baseRadius, maxSpread, flarePower, spiralTwist, spiralArms, armJitter } =
      this.config;
    const y = yMin + Math.random() * (yMax - yMin);
    const t = (y - yMin) / (yMax - yMin);
    const armAngle = ((index % spiralArms) / spiralArms) * Math.PI * 2;
    const theta = armAngle + t * spiralTwist + (Math.random() - 0.5) * armJitter * (0.6 + t);
    const baseR = baseRadius + Math.pow(t, flarePower) * maxSpread;
    const radius = Math.max(0.12, baseR + (Math.random() - 0.5) * this.config.radialScatter);
    const offset = index * 3;
    positions[offset] = Math.cos(theta) * radius;
    positions[offset + 1] = y;
    positions[offset + 2] = Math.sin(theta) * radius;
    this.writeColor(offset, t, index, colors);
  }

  private writeColor(offset: number, t: number, index: number, colors: Float32Array): void {
    if (t < 0.5) {
      this.scratchColor.copy(this.palette[0]).lerp(this.palette[1], t * 2);
    } else {
      this.scratchColor.copy(this.palette[1]).lerp(this.palette[2], (t - 0.5) * 2);
    }
    if (index % 2 === 1 && Math.random() < this.config.whiteContrastChance) {
      this.scratchColor.lerp(this.palette[3], 0.7);
    }
    const fade = this.computeEdgeFade(t);
    colors[offset] = this.scratchColor.r * fade;
    colors[offset + 1] = this.scratchColor.g * fade;
    colors[offset + 2] = this.scratchColor.b * fade;
  }

  private computeEdgeFade(t: number): number {
    const low = this.smoothstep(t / this.config.bottomFadeFraction);
    const high = this.smoothstep((1 - t) / this.config.topFadeFraction);
    return low * high;
  }

  private smoothstep(value: number): number {
    const c = Math.max(0, Math.min(1, value));
    return c * c * (3 - 2 * c);
  }
}
