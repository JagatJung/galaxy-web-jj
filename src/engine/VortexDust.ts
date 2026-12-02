import * as THREE from 'three';
import type { SceneLayer, TornadoConfig } from '../types/tornado.types';

export class VortexDust implements SceneLayer {
  private readonly config: TornadoConfig;
  private readonly palette: readonly THREE.Color[];
  private readonly group = new THREE.Group();
  private readonly dustTexture: THREE.CanvasTexture;
  private readonly wisps: THREE.Points;
  private readonly motes: THREE.Points;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(config: TornadoConfig, isMobile: boolean, dustTexture: THREE.CanvasTexture) {
    this.config = config;
    this.dustTexture = dustTexture;
    this.palette = config.dust.wispColors.map((hex) => new THREE.Color(hex));
    const wispCount = isMobile ? config.dust.mobileWisps : config.dust.desktopWisps;
    const moteCount = isMobile ? config.dust.mobileMotes : config.dust.desktopMotes;
    this.wisps = this.buildLayer(wispCount, true);
    this.motes = this.buildLayer(moteCount, false);
    this.group.rotation.z = config.tornadoTiltZ;
    this.group.add(this.wisps, this.motes);
  }

  getGroup(): THREE.Group {
    return this.group;
  }

  update(_progress: number, spin: number, elapsed: number): void {
    const { wispDriftSpeed, moteSpinMultiplier, moteDriftSpeed } = this.config.dust;
    this.wisps.rotation.y = spin + elapsed * wispDriftSpeed;
    this.motes.rotation.y = spin * moteSpinMultiplier + elapsed * moteDriftSpeed;
  }

  dispose(): void {
    for (const geo of this.geometries) {
      geo.dispose();
    }
    for (const mat of this.materials) {
      mat.dispose();
    }
  }

  private buildLayer(count: number, isWisp: boolean): THREE.Points {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      this.writeParticle(i, positions, colors, isWisp);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = this.createLayerMaterial(isWisp);
    this.geometries.push(geo);
    this.materials.push(mat);
    return new THREE.Points(geo, mat);
  }

  private createLayerMaterial(isWisp: boolean): THREE.PointsMaterial {
    const { wispSize, wispOpacity, moteSize, moteOpacity } = this.config.dust;
    return new THREE.PointsMaterial({
      size: isWisp ? wispSize : moteSize,
      map: this.dustTexture,
      vertexColors: true,
      transparent: true,
      opacity: isWisp ? wispOpacity : moteOpacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
  }

  private writeParticle(i: number, pos: Float32Array, col: Float32Array, isWisp: boolean): void {
    const { yMin, yMax, baseRadius, maxSpread, flarePower, spiralTwist, spiralArms } = this.config;
    const y = yMin + Math.random() * (yMax - yMin);
    const t = (y - yMin) / (yMax - yMin);
    const armAngle = ((i % spiralArms) / spiralArms) * Math.PI * 2;
    const spread = isWisp ? 0.65 : this.config.dust.moteSpreadOffset;
    const theta = armAngle + t * spiralTwist + (Math.random() - 0.5) * (isWisp ? 0.6 : 1.4);
    const radius = baseRadius + Math.pow(t, flarePower) * maxSpread + Math.random() * spread;
    const offset = i * 3;
    pos[offset] = Math.cos(theta) * radius;
    pos[offset + 1] = y;
    pos[offset + 2] = Math.sin(theta) * radius;
    this.writeTint(offset, i, t, col, isWisp);
  }

  private writeTint(
    offset: number,
    index: number,
    t: number,
    colors: Float32Array,
    isWisp: boolean,
  ): void {
    const c = this.palette[index % this.palette.length];
    const tone = (isWisp ? 0.8 + Math.random() * 0.45 : 0.45 + Math.random() * 0.55) * this.computeEdgeFade(t);
    colors[offset] = Math.min(1, c.r * tone);
    colors[offset + 1] = Math.min(1, c.g * tone);
    colors[offset + 2] = Math.min(1, c.b * tone);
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
