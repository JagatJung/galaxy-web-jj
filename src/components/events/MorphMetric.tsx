import type { MetricTornadoEvent } from '../../types/tornado.types';

interface MorphMetricProps {
  readonly event: MetricTornadoEvent;
}

export function MorphMetric({ event }: MorphMetricProps) {
  return (
    <div className="w-[min(420px,88vw)] rounded-2xl border border-sky-300/25 bg-slate-950/55 px-7 py-6 text-center shadow-[0_16px_48px_rgba(2,4,12,0.75),0_0_28px_rgba(56,189,248,0.14)] backdrop-blur-md">
      <p className="font-mono text-[10px] font-semibold tracking-[0.28em] text-sky-300/80 uppercase">
        {event.label}
      </p>
      <div className="mt-2 flex items-baseline justify-center gap-3">
        <span className="bg-gradient-to-r from-sky-200 via-cyan-300 to-violet-300 bg-clip-text text-5xl font-light tracking-tight text-transparent tabular-nums md:text-6xl">
          {event.value}
        </span>
        <span className="font-mono text-xs tracking-[0.2em] text-slate-300 uppercase">
          {event.unit}
        </span>
      </div>
      <div className="mx-auto my-3 h-px w-20 bg-gradient-to-r from-transparent via-sky-300/40 to-transparent" />
      <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">{event.caption}</p>
    </div>
  );
}
