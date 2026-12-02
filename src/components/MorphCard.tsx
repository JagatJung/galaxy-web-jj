import type { CardTornadoEvent, TornadoEvent } from '../types/tornado.types';

interface MorphCardProps {
  readonly event: CardTornadoEvent;
  readonly onSelect: (event: TornadoEvent) => void;
}

function MorphCardBody({ event, onSelect }: MorphCardProps) {
  return (
    <div className="p-5 text-left">
      <p className="text-[11px] font-semibold tracking-[0.22em] text-sky-300 uppercase">
        {event.stageLabel}
      </p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight text-white">{event.title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-200">{event.description}</p>
      <button
        type="button"
        onClick={() => onSelect(event)}
        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-sky-300/45 bg-sky-500/25 px-4 py-2 text-xs font-semibold tracking-wider text-sky-50 uppercase shadow-[0_0_20px_rgba(56,189,248,0.3)] transition-colors hover:bg-sky-400/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070c1a]"
      >
        <span>{event.ctaLabel}</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}

export function MorphCard({ event, onSelect }: MorphCardProps) {
  return (
    <article className="morph-card w-[min(380px,88vw)] overflow-hidden rounded-2xl border border-sky-400/40 bg-[rgba(7,12,26,0.9)] backdrop-blur-md">
      <div className="aspect-video w-full overflow-hidden bg-slate-950">
        <img src={event.imageUrl} alt={event.imageAlt} className="h-full w-full object-cover" />
      </div>
      <MorphCardBody event={event} onSelect={onSelect} />
    </article>
  );
}
