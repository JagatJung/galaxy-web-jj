import { useCallback, useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { TORNADO_CONFIG } from '../config/tornado.config';
import { TornadoEngine } from '../engine/TornadoEngine';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import type { HudRefs, TornadoEvent } from '../types/tornado.types';
import { HudOverlay, type HudOverlayRefs } from './HudOverlay';
import { MorphNode } from './MorphNode';
import { StaticFallback } from './StaticFallback';

interface TornadoCanvasProps {
  readonly events: readonly TornadoEvent[];
  readonly onSelectEvent: (event: TornadoEvent) => void;
}

interface NodeOverlayProps {
  readonly events: readonly TornadoEvent[];
  readonly nodeRefs: MutableRefObject<(HTMLElement | null)[]>;
  readonly onSelectEvent: (event: TornadoEvent) => void;
}

function collectNodeElements(refs: readonly (HTMLElement | null)[]): HTMLElement[] {
  return refs.filter((el): el is HTMLElement => el !== null);
}

function useHudBinding(): { overlayRefs: HudOverlayRefs; readEngineRefs: () => HudRefs } {
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const depthRef = useRef<HTMLSpanElement | null>(null);
  const spinRef = useRef<HTMLSpanElement | null>(null);
  const activeNodeRef = useRef<HTMLSpanElement | null>(null);
  const stageDotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onDotRef = useCallback((i: number, el: HTMLButtonElement | null) => {
    stageDotRefs.current[i] = el;
  }, []);
  const overlayRefs = useMemo(() => ({ progressFillRef, depthRef, spinRef, activeNodeRef, onDotRef }), [onDotRef]);
  const readEngineRefs = useCallback((): HudRefs => ({
    progressFill: progressFillRef.current, depthValue: depthRef.current,
    spinValue: spinRef.current, activeNodeValue: activeNodeRef.current, stageDots: stageDotRefs.current,
  }), []);
  return { overlayRefs, readEngineRefs };
}

function NodeOverlay({ events, nodeRefs, onSelectEvent }: NodeOverlayProps) {
  return (
    <div className="fixed inset-0 z-10 overflow-hidden pointer-events-none">
      {events.map((event, index) => (
        <MorphNode
          key={event.id}
          event={event}
          onSelect={onSelectEvent}
          ref={(el) => {
            nodeRefs.current[index] = el;
          }}
        />
      ))}
    </div>
  );
}

function createAndStartEngine(
  canvas: HTMLCanvasElement,
  events: readonly TornadoEvent[],
  nodeRefs: MutableRefObject<(HTMLElement | null)[]>,
  readEngineRefs: () => HudRefs,
): TornadoEngine {
  const engine = new TornadoEngine({
    canvas,
    events,
    cardElements: collectNodeElements(nodeRefs.current),
    config: TORNADO_CONFIG,
    hudRefs: readEngineRefs(),
  });
  engine.start();
  return engine;
}

function useWebGLEngine(
  canvasRef: MutableRefObject<HTMLCanvasElement | null>,
  nodeRefs: MutableRefObject<(HTMLElement | null)[]>,
  readEngineRefs: () => HudRefs,
  events: readonly TornadoEvent[],
): MutableRefObject<TornadoEngine | null> {
  const engineRef = useRef<TornadoEngine | null>(null);
  useEffect(() => {
    if (!canvasRef.current) return;
    const engine = createAndStartEngine(canvasRef.current, events, nodeRefs, readEngineRefs);
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [canvasRef, events, nodeRefs, readEngineRefs]);
  return engineRef;
}

function useStageActions(
  engineRef: MutableRefObject<TornadoEngine | null>,
  onSelectEvent: (event: TornadoEvent) => void,
) {
  const handleSeek = useCallback((p: number) => engineRef.current?.scrollToProgress(p), [engineRef]);
  const onAction = useCallback(
    (event: TornadoEvent) => {
      if (event.type === 'text') engineRef.current?.scrollToProgress(0);
      else onSelectEvent(event);
    },
    [engineRef, onSelectEvent],
  );
  return { handleSeek, onAction };
}

function WebGLStage({ events, onSelectEvent }: TornadoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nodeRefs = useRef<(HTMLElement | null)[]>([]);
  const { overlayRefs, readEngineRefs } = useHudBinding();
  const engineRef = useWebGLEngine(canvasRef, nodeRefs, readEngineRefs, events);
  const { handleSeek, onAction } = useStageActions(engineRef, onSelectEvent);

  return (
    <>
      <div style={{ height: `${TORNADO_CONFIG.runwayHeightVh}vh` }} aria-hidden="true" />
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full pointer-events-none" aria-hidden="true" />
      <NodeOverlay events={events} nodeRefs={nodeRefs} onSelectEvent={onAction} />
      <HudOverlay events={events} refs={overlayRefs} onSeek={handleSeek} />
    </>
  );
}

export function TornadoCanvas({ events, onSelectEvent }: TornadoCanvasProps) {
  const reducedMotion = usePrefersReducedMotion();
  if (reducedMotion) {
    return <StaticFallback events={events} onSelectEvent={onSelectEvent} />;
  }
  return <WebGLStage events={events} onSelectEvent={onSelectEvent} />;
}
