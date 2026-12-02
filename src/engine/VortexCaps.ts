import * as THREE from 'three';
import type { SceneLayer, TornadoConfig } from '../types/tornado.types';
import type { TextureFactory } from './TextureFactory';

export class VortexCaps implements SceneLayer {
  private readonly config: TornadoConfig;
  private readonly group = new THREE.Group();
  private readonly canopyDust: THREE.Points;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(config: TornadoConfig, textures: TextureFactory) {
    this.config = config;
    this.group.rotation.z = config.tornadoTiltZ;
    this.buildBottomMist(textures);
    this.buildCanopySwirl(textures);
    this.canopyDust = this.buildCanopyDust(textures);
    this.group.add(this.canopyDust);
  }

  getGroup(): THREE.Group {
    return this.group;
  }

  update(_progress: number, spin: number, elapsed: number): void {
    this.canopyDust.rotation.y = spin + elapsed * 0.04;
  }

  dispose(): void {
    for (const geo of this.geometries) {
      geo.dispose();
    }
    for (const mat of this.materials) {
      mat.dispose();
    }
  }

  private buildBottomMist(textures: TextureFactory): void {
    const { mistCount, mistYStart, mistYStep, mistScale, mistMinOpacity, mistMaxOpacity } =
      this.config.caps;
    const texA = textures.createNebulaCloudTexture('#1e1b4b', '#05070f');
    const texB = textures.createNebulaCloudTexture('#0f172a', '#05070f');
    for (let i = 0; i < mistCount; i++) {
      const t = i / Math.max(1, mistCount - 1);
      const opacity = mistMaxOpacity - t * (mistMaxOpacity - mistMinOpacity);
      const mat = this.createSpriteMat(i % 2 === 0 ? texA : texB, opacity, THREE.NormalBlending);
      const sprite = new THREE.Sprite(mat);
      const spreadX = (i % 2 === 0 ? 1 : -1) * (i * 1.5);
      sprite.position.set(spreadX, mistYStart + i * mistYStep, -1.2 - i * 0.8);
      sprite.scale.set(mistScale + i * 2.5, mistScale * 0.55, 1);
      this.group.add(sprite);
    }
  }

  private buildCanopySwirl(textures: TextureFactory): void {
    const { canopySwirlCount, canopyStartY, canopyMinOpacity, canopyMaxOpacity } = this.config.caps;
    const texA = textures.createNebulaCloudTexture('#0e7490', '#1e1b4b');
    const texB = textures.createNebulaCloudTexture('#312e81', '#0f172a');
    for (let i = 0; i < canopySwirlCount; i++) {
      const t = i / Math.max(1, canopySwirlCount - 1);
      const opacity = canopyMinOpacity + (1 - t) * (canopyMaxOpacity - canopyMinOpacity);
      const mat = this.createSpriteMat(i % 2 === 0 ? texA : texB, opacity, THREE.AdditiveBlending);
      const sprite = new THREE.Sprite(mat);
      const x = (i - (canopySwirlCount - 1) * 0.5) * 6.8;
      sprite.position.set(x, canopyStartY + (i % 3) * 1.3, -3.5 - (i % 2) * 3);
      sprite.scale.set(32 + (i % 3) * 6, 16 + (i % 2) * 4, 1);
      this.group.add(sprite);
    }
  }

  private buildCanopyDust(textures: TextureFactory): THREE.Points {
    const { canopyDustCount, canopyStartY, canopyMaxRadius, canopyDustOpacity } = this.config.caps;
    const pos = new Float32Array(canopyDustCount * 3);
    const col = new Float32Array(canopyDustCount * 3);
    const c1 = new THREE.Color(this.config.colors.secondary);
    const c2 = new THREE.Color(this.config.colors.accent);
    for (let i = 0; i < canopyDustCount; i++) {
      const r = 6 + Math.random() * (canopyMaxRadius - 6);
      const a = Math.random() * Math.PI * 2;
      const o = i * 3;
      pos[o] = Math.cos(a) * r; pos[o + 1] = canopyStartY - 0.5 + Math.random() * 4.5; pos[o + 2] = Math.sin(a) * r;
      const mix = i % 2 === 0 ? c1 : c2;
      col[o] = mix.r * 0.55; col[o + 1] = mix.g * 0.55; col[o + 2] = mix.b * 0.55;
    }
    return this.createPoints(pos, col, 2.5, textures.createDustPuffTexture(), canopyDustOpacity);
  }

  private createSpriteMat(
    map: THREE.Texture,
    opacity: number,
    blending: THREE.Blending,
  ): THREE.SpriteMaterial {
    const mat = new THREE.SpriteMaterial({
      map, opacity, transparent: true, depthWrite: false, blending, fog: false,
    });
    this.materials.push(mat);
    return mat;
  }

  private createPoints(
    pos: Float32Array,
    col: Float32Array,
    size: number,
    map: THREE.Texture,
    opacity: number,
  ): THREE.Points {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({
      size, map, vertexColors: true, transparent: true, opacity,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    });
    this.geometries.push(geo);
    this.materials.push(mat);
    return new THREE.Points(geo, mat);
  }
}
