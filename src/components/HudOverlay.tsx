import type { MutableRefObject } from 'react';
import type { TornadoEvent } from '../types/tornado.types';

export interface HudOverlayRefs {
  readonly progressFillRef: MutableRefObject<HTMLDivElement | null>;
  readonly depthRef: MutableRefObject<HTMLSpanElement | null>;
  readonly spinRef: MutableRefObject<HTMLSpanElement | null>;
  readonly activeNodeRef: MutableRefObject<HTMLSpanElement | null>;
  readonly onDotRef: (index: number, el: HTMLButtonElement | null) => void;
}

interface HudOverlayProps {
  readonly events: readonly TornadoEvent[];
  readonly refs: HudOverlayRefs;
  readonly onSeek: (progress: number) => void;
}

interface TelemetryRowProps {
  readonly label: string;
  readonly valueRef: MutableRefObject<HTMLSpanElement | null>;
  readonly fallback: string;
}

function TelemetryRow({ label, valueRef, fallback }: TelemetryRowProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] tracking-[0.22em] text-sky-300/60">{label}</span>
      <span ref={valueRef} className="text-xs font-medium tracking-wider text-slate-200/80">
        {fallback}
      </span>
    </div>
  );
}

function LeftTelemetryRail({ refs }: { readonly refs: HudOverlayRefs }) {
  return (
    <aside
      aria-label="Vortex Telemetry"
      className="fixed top-1/2 left-6 z-20 hidden -translate-y-1/2 flex-col gap-5 font-mono pointer-events-none select-none md:flex"
    >
      <TelemetryRow label="DEPTH" valueRef={refs.depthRef} fallback="-3.80 LY" />
      <TelemetryRow label="SPIN VELOCITY" valueRef={refs.spinRef} fallback="0.00 RAD/S" />
      <TelemetryRow label="ACTIVE NODE" valueRef={refs.activeNodeRef} fallback="VORTEX ENTRY" />
    </aside>
  );
}

interface StageMarkerProps {
  readonly event: TornadoEvent;
  readonly index: number;
  readonly cardIndex: number;
  readonly onDotRef: (index: number, el: HTMLButtonElement | null) => void;
  readonly onSeek: (progress: number) => void;
}

const CARD_DOT_CLASS =
  'h-2.5 w-2.5 rounded-full border border-sky-300/70 bg-slate-900 transition-all duration-300 group-hover:scale-125 group-data-[active=true]:scale-125 group-data-[active=true]:border-sky-200 group-data-[active=true]:bg-sky-300 group-data-[active=true]:shadow-[0_0_12px_#38bdf8]';

const MOMENT_TICK_CLASS =
  'h-0.5 w-2.5 rounded-full bg-slate-500/70 transition-all duration-300 group-hover:w-3.5 group-hover:bg-sky-300 group-data-[active=true]:w-4 group-data-[active=true]:bg-sky-300 group-data-[active=true]:shadow-[0_0_10px_#38bdf8]';

function StageMarker({ event, index, cardIndex, onDotRef, onSeek }: StageMarkerProps) {
  const isCard = event.type === 'card';
  const btnCls =
    'group absolute right-0 flex -translate-y-1/2 items-center gap-2.5 pointer-events-auto focus-visible:outline-none';
  return (
    <button
      type="button"
      ref={(el) => onDotRef(index, el)}
      data-active="false"
      onClick={() => onSeek(event.trigger)}
      aria-label={`Jump to ${event.stageLabel}`}
      title={event.stageLabel}
      style={{ top: `${event.trigger * 100}%` }}
      className={btnCls}
    >
      {isCard && <span className="font-mono text-[10px] tracking-widest text-slate-400/85 group-hover:text-sky-200">{String(cardIndex).padStart(2, '0')}</span>}
      <span className={isCard ? CARD_DOT_CLASS : MOMENT_TICK_CLASS} />
    </button>
  );
}

function renderScrubberMarkers(events: readonly TornadoEvent[], refs: HudOverlayRefs, onSeek: (p: number) => void) {
  let cardCount = 0;
  return events.map((event, index) => {
    const cardIndex = event.type === 'card' ? ++cardCount : 0;
    return (
      <StageMarker
        key={event.id}
        event={event}
        index={index}
        cardIndex={cardIndex}
        onDotRef={refs.onDotRef}
        onSeek={onSeek}
      />
    );
  });
}

function RightProgressRail({ events, refs, onSeek }: HudOverlayProps) {
  const fillClass =
    'absolute top-0 right-1 bottom-0 w-px origin-top bg-gradient-to-b from-sky-400 to-violet-400 shadow-[0_0_8px_#38bdf8]';
  return (
    <nav
      aria-label="Scroll stage navigation"
      className="fixed top-1/2 right-6 z-20 hidden h-72 -translate-y-1/2 items-center pointer-events-none md:flex"
    >
      <div className="relative h-full w-12">
        <div className="absolute top-0 right-1 bottom-0 w-px bg-sky-300/20" />
        <div ref={refs.progressFillRef} style={{ transform: 'scaleY(0)' }} className={fillClass} />
        {renderScrubberMarkers(events, refs, onSeek)}
      </div>
    </nav>
  );
}

export function HudOverlay({ events, refs, onSeek }: HudOverlayProps) {
  return (
    <>
      <LeftTelemetryRail refs={refs} />
      <RightProgressRail events={events} refs={refs} onSeek={onSeek} />
    </>
  );
}
