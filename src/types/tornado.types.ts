import type * as THREE from 'three';
import type { CapsConfig, CoreConfig, SceneLayer } from './scene.types';

export type { SceneLayer };

export interface NodeDetails {
  readonly metricLabel: string;
  readonly metricValue: string;
  readonly coordinates: string;
  readonly telemetry: string;
}

interface TornadoEventBase {
  readonly id: string;
  readonly trigger: number;
  readonly y: number;
  readonly angle: number;
  readonly stageLabel: string;
}

export interface TextTornadoEvent extends TornadoEventBase {
  readonly type: 'text';
  readonly eyebrow: string;
  readonly headline: string;
  readonly subtext: string;
  readonly accentWord?: string;
  readonly ctaLabel?: string;
}

export interface CardTornadoEvent extends TornadoEventBase {
  readonly type: 'card';
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly imageUrl: string;
  readonly imageAlt: string;
  readonly ctaLabel: string;
  readonly details: NodeDetails;
}

export interface MetricTornadoEvent extends TornadoEventBase {
  readonly type: 'metric';
  readonly value: string;
  readonly unit: string;
  readonly label: string;
  readonly caption: string;
}

export type TornadoEvent = TextTornadoEvent | CardTornadoEvent | MetricTornadoEvent;

export interface TornadoColors {
  readonly primary: string;
  readonly secondary: string;
  readonly accent: string;
  readonly highlight: string;
}

export type NebulaColorKey = 'indigo' | 'cyan' | 'violet';

export interface NebulaCloudSpec {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly scale: number;
  readonly opacity: number;
  readonly colorKey: NebulaColorKey;
}

export interface AmbientConfig {
  readonly deepStarCount: number;
  readonly deepRangeX: number;
  readonly deepRangeY: number;
  readonly deepMinZ: number;
  readonly deepMaxZ: number;
  readonly deepParallaxFactor: number;
  readonly deepStarSize: number;
  readonly outerDriftCount: number;
  readonly outerMinRadius: number;
  readonly outerMaxRadius: number;
  readonly outerHeightRange: number;
  readonly outerDriftSpinFactor: number;
  readonly outerDriftSpeed: number;
  readonly outerDriftSize: number;
  readonly nebulaColors: Record<NebulaColorKey, string>;
  readonly nebulaClouds: readonly NebulaCloudSpec[];
}

export interface DustConfig {
  readonly desktopWisps: number;
  readonly mobileWisps: number;
  readonly desktopMotes: number;
  readonly mobileMotes: number;
  readonly wispSize: number;
  readonly wispOpacity: number;
  readonly wispDriftSpeed: number;
  readonly moteSize: number;
  readonly moteOpacity: number;
  readonly moteSpinMultiplier: number;
  readonly moteDriftSpeed: number;
  readonly moteSpreadOffset: number;
  readonly textureSize: number;
  readonly wispColors: readonly [string, string, string];
}

export interface TornadoConfig {
  readonly desktopStars: number;
  readonly mobileStars: number;
  readonly mobileBreakpoint: number;
  readonly yMin: number;
  readonly yMax: number;
  readonly baseRadius: number;
  readonly maxSpread: number;
  readonly flarePower: number;
  readonly spiralTwist: number;
  readonly spiralArms: number;
  readonly armJitter: number;
  readonly radialScatter: number;
  readonly bottomFadeFraction: number;
  readonly topFadeFraction: number;
  readonly tornadoTiltZ: number;
  readonly starPointSize: number;
  readonly beaconSize: number;
  readonly whiteContrastChance: number;
  readonly colors: TornadoColors;
  readonly backgroundColor: number;
  readonly fogDensity: number;
  readonly dampingFactor: number;
  readonly activeWindow: number;
  readonly pointerThreshold: number;
  readonly totalSpinRadians: number;
  readonly cameraFov: number;
  readonly cameraNear: number;
  readonly cameraFar: number;
  readonly cameraStartY: number;
  readonly cameraEndY: number;
  readonly cameraBaseZ: number;
  readonly cameraLookOffsetY: number;
  readonly mouseParallaxLimit: number;
  readonly mouseParallaxLerp: number;
  readonly displayOffsetZ: number;
  readonly exitOffsetZ: number;
  readonly exitScale: number;
  readonly entryMinScale: number;
  readonly maxPixelRatio: number;
  readonly runwayHeightVh: number;
  readonly textureSize: number;
  readonly ambient: AmbientConfig;
  readonly dust: DustConfig;
  readonly caps: CapsConfig;
  readonly core: CoreConfig;
}

export interface MorphState {
  readonly nodeIndex: number;
  readonly worldPos: THREE.Vector3;
  readonly beaconOpacity: number;
  readonly beaconScale: number;
  readonly cardOpacity: number;
  readonly cardScale: number;
}

export interface HudRefs {
  readonly progressFill: HTMLElement | null;
  readonly depthValue: HTMLElement | null;
  readonly spinValue: HTMLElement | null;
  readonly activeNodeValue: HTMLElement | null;
  readonly stageDots: readonly (HTMLElement | null)[];
}

export interface EngineOptions {
  readonly canvas: HTMLCanvasElement;
  readonly events: readonly TornadoEvent[];
  readonly cardElements: readonly HTMLElement[];
  readonly config: TornadoConfig;
  readonly hudRefs?: HudRefs;
}
