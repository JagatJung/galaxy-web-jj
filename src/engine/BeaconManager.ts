import * as THREE from 'three';
import type { MorphState, TornadoConfig, TornadoEvent } from '../types/tornado.types';

interface MutableMorphState {
  readonly nodeIndex: number;
  readonly worldPos: THREE.Vector3;
  beaconOpacity: number;
  beaconScale: number;
  cardOpacity: number;
  cardScale: number;
}

export class BeaconManager {
  private readonly events: readonly TornadoEvent[];
  private readonly config: TornadoConfig;
  private readonly sprites: THREE.Sprite[] = [];
  private readonly states: MutableMorphState[] = [];
  private readonly zAxis = new THREE.Vector3(0, 0, 1);
  private readonly vortexPos = new THREE.Vector3();
  private readonly displayPos = new THREE.Vector3();
  private readonly exitPos = new THREE.Vector3();
  private readonly worldPos = new THREE.Vector3();

  constructor(events: readonly TornadoEvent[], texture: THREE.Texture, config: TornadoConfig) {
    this.events = events;
    this.config = config;
    for (let i = 0; i < events.length; i++) {
      this.sprites.push(this.createBeaconSprite(texture));
      this.states.push({
        nodeIndex: i,
        worldPos: new THREE.Vector3(),
        beaconOpacity: 1,
        beaconScale: 1,
        cardOpacity: 0,
        cardScale: config.entryMinScale,
      });
    }
  }

  getSprites(): readonly THREE.Sprite[] {
    return this.sprites;
  }

  update(
    progress: number,
    spin: number,
    cameraX: number,
    cameraY: number,
    cameraZ: number,
  ): readonly MorphState[] {
    this.displayPos.set(cameraX, cameraY, cameraZ - this.config.displayOffsetZ);
    this.exitPos.set(cameraX, cameraY, cameraZ + this.config.exitOffsetZ);
    for (let i = 0; i < this.events.length; i++) {
      this.updateNodeState(i, progress, spin);
      this.syncSprite(this.sprites[i], this.states[i]);
    }
    return this.states;
  }

  dispose(): void {
    for (const sprite of this.sprites) {
      sprite.material.dispose();
    }
    this.sprites.length = 0;
  }

  private createBeaconSprite(texture: THREE.Texture): THREE.Sprite {
    const tint = new THREE.Color(this.config.colors.secondary).lerp(
      new THREE.Color(0xffffff),
      0.45,
    );
    const material = new THREE.SpriteMaterial({
      map: texture,
      color: tint,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(this.config.beaconSize, this.config.beaconSize, 1);
    return sprite;
  }

  private updateNodeState(index: number, progress: number, spin: number): void {
    const item = this.events[index];
    const state = this.states[index];
    const delta = progress - item.trigger;
    const win = this.config.activeWindow;
    this.computeVortexPos(item, spin);
    if (delta < -win) {
      this.applyOrbitPhase(state);
    } else if (delta <= 0) {
      this.applyEntryPhase(state, delta);
    } else if (delta <= win) {
      this.applyExitPhase(state, delta);
    } else {
      this.applyPassedPhase(state);
    }
    state.worldPos.copy(this.worldPos);
  }

  private computeVortexPos(item: TornadoEvent, spin: number): void {
    const { yMin, yMax, baseRadius, maxSpread, flarePower, spiralTwist, tornadoTiltZ } =
      this.config;
    const t = (item.y - yMin) / (yMax - yMin);
    const radius = baseRadius + Math.pow(t, flarePower) * maxSpread;
    const angle = item.angle + t * spiralTwist - spin;
    this.vortexPos.set(Math.cos(angle) * radius, item.y, Math.sin(angle) * radius);
    this.vortexPos.applyAxisAngle(this.zAxis, tornadoTiltZ);
  }

  private applyOrbitPhase(state: MutableMorphState): void {
    this.worldPos.copy(this.vortexPos);
    state.beaconOpacity = 1;
    state.beaconScale = 1;
    state.cardOpacity = 0;
    state.cardScale = this.config.entryMinScale;
  }

  private applyEntryPhase(state: MutableMorphState, delta: number): void {
    const s = this.smoothstep(1 + delta / this.config.activeWindow);
    this.worldPos.lerpVectors(this.vortexPos, this.displayPos, s);
    state.beaconOpacity = 1 - s;
    state.beaconScale = 1 - s * 0.6;
    state.cardOpacity = s;
    state.cardScale = this.config.entryMinScale + (1 - this.config.entryMinScale) * s;
  }

  private applyExitPhase(state: MutableMorphState, delta: number): void {
    const s = this.smoothstep(delta / this.config.activeWindow);
    this.worldPos.lerpVectors(this.displayPos, this.exitPos, s);
    state.beaconOpacity = 0;
    state.beaconScale = 0.4;
    state.cardOpacity = 1 - s;
    state.cardScale = 1 + (this.config.exitScale - 1) * s;
  }

  private applyPassedPhase(state: MutableMorphState): void {
    this.worldPos.copy(this.exitPos);
    state.beaconOpacity = 0;
    state.beaconScale = 0.4;
    state.cardOpacity = 0;
    state.cardScale = this.config.exitScale;
  }

  private syncSprite(sprite: THREE.Sprite, state: MorphState): void {
    sprite.position.copy(state.worldPos);
    sprite.material.opacity = state.beaconOpacity;
    const scale = this.config.beaconSize * state.beaconScale;
    sprite.scale.set(scale, scale, 1);
    sprite.visible = state.beaconOpacity > 0.01;
  }

  private smoothstep(value: number): number {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  }
}
