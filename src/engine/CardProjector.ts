import * as THREE from 'three';
import type { MorphState } from '../types/tornado.types';

export class CardProjector {
  private readonly projected = new THREE.Vector3();
  private readonly cardElements: readonly HTMLElement[];
  private readonly pointerThreshold: number;
  private viewportWidth = 1;
  private viewportHeight = 1;

  constructor(cardElements: readonly HTMLElement[], pointerThreshold: number) {
    this.cardElements = cardElements;
    this.pointerThreshold = pointerThreshold;
  }

  setViewport(width: number, height: number): void {
    this.viewportWidth = Math.max(1, width);
    this.viewportHeight = Math.max(1, height);
  }

  update(states: readonly MorphState[], camera: THREE.Camera): void {
    for (const state of states) {
      const element = this.cardElements[state.nodeIndex];
      if (element) {
        this.projectCard(element, state, camera);
      }
    }
  }

  private projectCard(element: HTMLElement, state: MorphState, camera: THREE.Camera): void {
    if (state.cardOpacity <= 0.01) {
      this.hideCard(element);
      return;
    }
    this.projected.copy(state.worldPos).project(camera);
    if (this.projected.z > 1) {
      this.hideCard(element);
      return;
    }
    const sx = (this.projected.x * 0.5 + 0.5) * this.viewportWidth;
    const sy = (-this.projected.y * 0.5 + 0.5) * this.viewportHeight;
    this.applyVisibleStyle(element, state, sx, sy);
  }

  private hideCard(element: HTMLElement): void {
    element.style.opacity = '0';
    element.style.pointerEvents = 'none';
    element.style.visibility = 'hidden';
    element.setAttribute('aria-hidden', 'true');
  }

  private applyVisibleStyle(
    element: HTMLElement,
    state: MorphState,
    sx: number,
    sy: number,
  ): void {
    const interactive = state.cardOpacity > this.pointerThreshold;
    element.style.visibility = 'visible';
    element.style.opacity = state.cardOpacity.toFixed(4);
    element.style.transform = `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) translate(-50%, -50%) scale(${state.cardScale.toFixed(4)})`;
    element.style.pointerEvents = interactive ? 'auto' : 'none';
    element.setAttribute('aria-hidden', interactive ? 'false' : 'true');
  }
}
