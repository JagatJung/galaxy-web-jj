import * as THREE from 'three';
import { ScrollController } from '../scroll/ScrollController';
import type { EngineOptions, SceneLayer, TornadoConfig } from '../types/tornado.types';
import { AmbientField } from './AmbientField';
import { BeaconManager } from './BeaconManager';
import { CardProjector } from './CardProjector';
import { HudUpdater } from './HudUpdater';
import { InfiniteCore } from './InfiniteCore';
import { TextureFactory } from './TextureFactory';
import { VortexCaps } from './VortexCaps';
import { VortexDust } from './VortexDust';
import { VortexField } from './VortexField';

export class TornadoEngine {
  private readonly config: TornadoConfig;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scrollController: ScrollController;
  private readonly textures: TextureFactory;
  private readonly layers: SceneLayer[] = [];
  private readonly beaconManager: BeaconManager;
  private readonly cardProjector: CardProjector;
  private readonly hudUpdater: HudUpdater;
  private rafId: number | null = null;
  private disposed = false;
  private startTimeMs = 0;
  private lastFrameMs = 0;
  private lastProgress = 0;
  private targetParallaxX = 0;
  private targetParallaxY = 0;
  private currentParallaxX = 0;
  private currentParallaxY = 0;

  constructor(options: EngineOptions) {
    this.config = options.config;
    this.scene = this.createScene();
    this.camera = this.createCamera();
    this.renderer = this.createRenderer(options.canvas);
    this.scrollController = new ScrollController(this.config.dampingFactor);
    this.textures = new TextureFactory(this.config.textureSize);
    this.buildLayers();
    const starTex = this.textures.createStarTexture();
    this.beaconManager = new BeaconManager(options.events, starTex, this.config);
    this.cardProjector = new CardProjector(options.cardElements, this.config.pointerThreshold);
    this.hudUpdater = new HudUpdater(options.events, options.hudRefs);
    this.attachBeacons();
  }

  start(): void {
    if (this.disposed) {
      return;
    }
    this.scrollController.start();
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    this.handleResize();
    this.startTimeMs = performance.now();
    this.lastFrameMs = this.startTimeMs;
    this.rafId = requestAnimationFrame(this.tick);
  }

  scrollToProgress(progress: number): void {
    this.scrollController.scrollToProgress(progress);
  }

  dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    this.scrollController.dispose();
    for (const layer of this.layers) {
      layer.dispose();
    }
    this.beaconManager.dispose();
    this.textures.dispose();
    this.renderer.dispose();
  }

  private buildLayers(): void {
    const isMobile = window.innerWidth < this.config.mobileBreakpoint;
    const stars = isMobile ? this.config.mobileStars : this.config.desktopStars;
    const starTex = this.textures.createStarTexture();
    const dustTex = this.textures.createDustPuffTexture();
    const ambient = new AmbientField(this.config, this.textures);
    const caps = new VortexCaps(this.config, this.textures);
    const dust = new VortexDust(this.config, isMobile, dustTex);
    const field = new VortexField(this.config, stars, starTex);
    const core = new InfiniteCore(this.config, isMobile, starTex);
    this.layers.push(ambient, caps, dust, field, core);
    this.scene.add(
      ambient.getGroup(), caps.getGroup(), dust.getGroup(), field.getGroup(), core.getGroup(),
    );
  }

  private createScene(): THREE.Scene {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(this.config.backgroundColor);
    scene.fog = new THREE.FogExp2(this.config.backgroundColor, this.config.fogDensity);
    return scene;
  }

  private createCamera(): THREE.PerspectiveCamera {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    return new THREE.PerspectiveCamera(
      this.config.cameraFov, aspect, this.config.cameraNear, this.config.cameraFar,
    );
  }

  private createRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setClearColor(this.config.backgroundColor, 1);
    return renderer;
  }

  private attachBeacons(): void {
    for (const sprite of this.beaconManager.getSprites()) {
      this.scene.add(sprite);
    }
  }

  private readonly handleResize = (): void => {
    const width = window.innerWidth;
    const height = Math.max(1, window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.config.maxPixelRatio));
    this.renderer.setSize(width, height, false);
    this.cardProjector.setViewport(width, height);
    this.scrollController.resize();
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    const normX = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const normY = -((event.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    const limit = this.config.mouseParallaxLimit;
    this.targetParallaxX = Math.max(-limit, Math.min(limit, normX * limit));
    this.targetParallaxY = Math.max(-limit, Math.min(limit, normY * limit));
  };

  private readonly tick = (timeMs: number): void => {
    if (this.disposed) {
      return;
    }
    this.renderFrame(timeMs);
    this.rafId = requestAnimationFrame(this.tick);
  };

  private renderFrame(timeMs: number): void {
    const dt = Math.max(0.001, (timeMs - this.lastFrameMs) * 0.001);
    const elapsed = (timeMs - this.startTimeMs) * 0.001;
    this.lastFrameMs = timeMs;
    this.scrollController.update(timeMs);
    const progress = this.scrollController.getProgress();
    const spinVelocity = ((progress - this.lastProgress) * this.config.totalSpinRadians) / dt;
    this.lastProgress = progress;
    this.updateCameraAndScene(progress, elapsed, spinVelocity);
  }

  private updateCameraAndScene(progress: number, elapsed: number, spinVelocity: number): void {
    const { cameraStartY, cameraEndY, cameraBaseZ, mouseParallaxLerp, totalSpinRadians } = this.config;
    this.currentParallaxX += (this.targetParallaxX - this.currentParallaxX) * mouseParallaxLerp;
    this.currentParallaxY += (this.targetParallaxY - this.currentParallaxY) * mouseParallaxLerp;
    const baseY = cameraStartY + (cameraEndY - cameraStartY) * progress;
    const camX = this.currentParallaxX;
    const camY = baseY + this.currentParallaxY;
    this.camera.position.set(camX, camY, cameraBaseZ);
    this.camera.lookAt(camX * 0.35, camY + this.config.cameraLookOffsetY, 0);
    const spin = progress * totalSpinRadians;
    for (const layer of this.layers) {
      layer.update(progress, spin, elapsed, baseY);
    }
    const states = this.beaconManager.update(progress, spin, camX, camY, cameraBaseZ);
    this.cardProjector.update(states, this.camera);
    this.hudUpdater.update(progress, baseY, spinVelocity, this.config.activeWindow);
    this.renderer.render(this.scene, this.camera);
  }
}
