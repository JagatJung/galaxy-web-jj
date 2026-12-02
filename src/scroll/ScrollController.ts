import Lenis from 'lenis';

export class ScrollController {
  private lenis: Lenis | null = null;
  private currentProgress = 0;
  private targetProgress = 0;
  private readonly dampingFactor: number;

  constructor(dampingFactor: number) {
    this.dampingFactor = dampingFactor;
  }

  start(): void {
    if (this.lenis) {
      return;
    }
    this.lenis = new Lenis({ smoothWheel: true, lerp: 0.1 });
    const initial = this.readNormalizedScroll();
    this.targetProgress = initial;
    this.currentProgress = initial;
  }

  update(timeMs: number): void {
    if (!this.lenis) {
      return;
    }
    this.lenis.raf(timeMs);
    this.targetProgress = this.readNormalizedScroll();
    const delta = this.targetProgress - this.currentProgress;
    this.currentProgress += delta * this.dampingFactor;
  }

  scrollToProgress(progress: number): void {
    if (!this.lenis || this.lenis.limit <= 0) {
      return;
    }
    const clamped = Math.max(0, Math.min(1, progress));
    this.lenis.scrollTo(clamped * this.lenis.limit, { duration: 1.1 });
  }

  resize(): void {
    this.lenis?.resize();
  }

  getProgress(): number {
    return this.currentProgress;
  }

  dispose(): void {
    this.lenis?.destroy();
    this.lenis = null;
  }

  private readNormalizedScroll(): number {
    if (!this.lenis || this.lenis.limit <= 0) {
      return 0;
    }
    const raw = this.lenis.scroll / this.lenis.limit;
    return Math.max(0, Math.min(1, raw));
  }
}
