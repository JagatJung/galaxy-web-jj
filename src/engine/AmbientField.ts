import * as THREE from 'three';
import type { NebulaCloudSpec, SceneLayer, TornadoConfig } from '../types/tornado.types';
import type { TextureFactory } from './TextureFactory';

export class AmbientField implements SceneLayer {
  private readonly config: TornadoConfig;
  private readonly group = new THREE.Group();
  private readonly starTexture: THREE.CanvasTexture;
  private readonly cloudTexture: THREE.CanvasTexture;
  private readonly deepStars: THREE.Points;
  private readonly outerDrift: THREE.Points;
  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(config: TornadoConfig, textures: TextureFactory) {
    this.config = config;
    this.starTexture = textures.createStarTexture();
    this.cloudTexture = textures.createDustPuffTexture();
    this.deepStars = this.buildDeepStarfield();
    this.outerDrift = this.buildOuterDrift();
    this.group.add(this.deepStars, this.outerDrift);
    this.buildNebulaClouds();
  }

  getGroup(): THREE.Group {
    return this.group;
  }

  update(progress: number, _spin: number, elapsed: number): void {
    const spin = progress * this.config.totalSpinRadians;
    const { deepParallaxFactor, outerDriftSpinFactor, outerDriftSpeed } = this.config.ambient;
    this.deepStars.rotation.y = spin * deepParallaxFactor;
    this.outerDrift.rotation.y = spin * outerDriftSpinFactor + elapsed * outerDriftSpeed;
  }

  dispose(): void {
    for (const geo of this.geometries) {
      geo.dispose();
    }
    for (const mat of this.materials) {
      mat.dispose();
    }
  }

  private buildDeepStarfield(): THREE.Points {
    const { deepStarCount, deepStarSize } = this.config.ambient;
    const positions = new Float32Array(deepStarCount * 3);
    const colors = new Float32Array(deepStarCount * 3);
    const scratch = new THREE.Color();
    for (let i = 0; i < deepStarCount; i++) {
      this.writeDeepStar(i, positions, colors, scratch);
    }
    return this.createPoints(positions, colors, deepStarSize);
  }

  private writeDeepStar(
    index: number,
    positions: Float32Array,
    colors: Float32Array,
    scratch: THREE.Color,
  ): void {
    const { deepRangeX, deepRangeY, deepMinZ, deepMaxZ } = this.config.ambient;
    const offset = index * 3;
    positions[offset] = (Math.random() * 2 - 1) * deepRangeX;
    positions[offset + 1] = (Math.random() * 2 - 1) * deepRangeY;
    positions[offset + 2] = deepMinZ + Math.random() * (deepMaxZ - deepMinZ);
    const brightness = 0.35 + Math.random() * 0.65;
    scratch.setRGB(0.78 * brightness, 0.88 * brightness, brightness);
    colors[offset] = scratch.r;
    colors[offset + 1] = scratch.g;
    colors[offset + 2] = scratch.b;
  }

  private buildOuterDrift(): THREE.Points {
    const { outerDriftCount, outerDriftSize } = this.config.ambient;
    const positions = new Float32Array(outerDriftCount * 3);
    const colors = new Float32Array(outerDriftCount * 3);
    const palette = [
      new THREE.Color(this.config.colors.primary),
      new THREE.Color(this.config.colors.secondary),
      new THREE.Color(this.config.colors.accent),
    ];
    for (let i = 0; i < outerDriftCount; i++) {
      this.writeOuterDust(i, positions, colors, palette);
    }
    return this.createPoints(positions, colors, outerDriftSize);
  }

  private writeOuterDust(
    index: number,
    positions: Float32Array,
    colors: Float32Array,
    palette: readonly THREE.Color[],
  ): void {
    const { outerMinRadius, outerMaxRadius, outerHeightRange } = this.config.ambient;
    const radius = outerMinRadius + Math.random() * (outerMaxRadius - outerMinRadius);
    const angle = Math.random() * Math.PI * 2;
    const offset = index * 3;
    positions[offset] = Math.cos(angle) * radius;
    positions[offset + 1] = (Math.random() * 2 - 1) * outerHeightRange;
    positions[offset + 2] = Math.sin(angle) * radius;
    const color = palette[index % palette.length];
    const dim = 0.4 + Math.random() * 0.45;
    colors[offset] = color.r * dim;
    colors[offset + 1] = color.g * dim;
    colors[offset + 2] = color.b * dim;
  }

  private createPoints(positions: Float32Array, colors: Float32Array, pointSize: number): THREE.Points {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = this.createPointsMaterial(pointSize);
    this.geometries.push(geo);
    this.materials.push(mat);
    return new THREE.Points(geo, mat);
  }

  private createPointsMaterial(pointSize: number): THREE.PointsMaterial {
    return new THREE.PointsMaterial({
      size: pointSize,
      map: this.starTexture,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      fog: false,
    });
  }

  private buildNebulaClouds(): void {
    for (const spec of this.config.ambient.nebulaClouds) {
      const sprite = this.createNebulaSprite(spec);
      this.group.add(sprite);
    }
  }

  private createNebulaSprite(spec: NebulaCloudSpec): THREE.Sprite {
    const mat = new THREE.SpriteMaterial({
      map: this.cloudTexture,
      color: this.config.ambient.nebulaColors[spec.colorKey],
      opacity: spec.opacity,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    this.materials.push(mat);
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(spec.x, spec.y, spec.z);
    sprite.scale.set(spec.scale, spec.scale, 1);
    return sprite;
  }
}
