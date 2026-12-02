import type { HudRefs, TornadoEvent } from '../types/tornado.types';

export class HudUpdater {
  private readonly refs: HudRefs | undefined;
  private readonly events: readonly TornadoEvent[];
  private lastDepth = '';
  private lastSpin = '';
  private lastNode = '';
  private lastActiveIndex = -2;

  constructor(events: readonly TornadoEvent[], refs?: HudRefs) {
    this.events = events;
    this.refs = refs;
  }

  update(progress: number, cameraY: number, spinVelocity: number, activeWindow: number): void {
    if (!this.refs) {
      return;
    }
    this.updateProgressBar(progress);
    this.updateDepth(cameraY);
    this.updateSpin(spinVelocity);
    this.updateActiveNode(progress, activeWindow);
  }

  private updateProgressBar(progress: number): void {
    if (this.refs?.progressFill) {
      this.refs.progressFill.style.transform = `scaleY(${Math.max(0, Math.min(1, progress)).toFixed(4)})`;
    }
  }

  private updateDepth(cameraY: number): void {
    const text = `${cameraY >= 0 ? '+' : ''}${cameraY.toFixed(2)} LY`;
    if (this.refs?.depthValue && text !== this.lastDepth) {
      this.lastDepth = text;
      this.refs.depthValue.textContent = text;
    }
  }

  private updateSpin(spinVelocity: number): void {
    const text = `${Math.abs(spinVelocity).toFixed(2)} RAD/S`;
    if (this.refs?.spinValue && text !== this.lastSpin) {
      this.lastSpin = text;
      this.refs.spinValue.textContent = text;
    }
  }

  private updateActiveNode(progress: number, activeWindow: number): void {
    const activeIndex = this.findActiveIndex(progress, activeWindow);
    const text = activeIndex >= 0 ? this.events[activeIndex].stageLabel : 'VORTEX ENTRY';
    if (this.refs?.activeNodeValue && text !== this.lastNode) {
      this.lastNode = text;
      this.refs.activeNodeValue.textContent = text;
    }
    if (activeIndex !== this.lastActiveIndex) {
      this.lastActiveIndex = activeIndex;
      this.syncDots(activeIndex);
    }
  }

  private findActiveIndex(progress: number, activeWindow: number): number {
    let bestIndex = -1;
    let bestDistance = activeWindow;
    for (let i = 0; i < this.events.length; i++) {
      const dist = Math.abs(progress - this.events[i].trigger);
      if (dist <= bestDistance) {
        bestDistance = dist;
        bestIndex = i;
      }
    }
    return bestIndex;
  }

  private syncDots(activeIndex: number): void {
    const dots = this.refs?.stageDots ?? [];
    for (let i = 0; i < dots.length; i++) {
      const dot = dots[i];
      if (dot) {
        dot.setAttribute('data-active', i === activeIndex ? 'true' : 'false');
      }
    }
  }
}
