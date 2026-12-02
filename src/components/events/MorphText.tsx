import type { TextTornadoEvent, TornadoEvent } from '../../types/tornado.types';

interface MorphTextProps {
  readonly event: TextTornadoEvent;
  readonly onSelect?: (event: TornadoEvent) => void;
}

function renderHeadline(headline: string, accentWord?: string) {
  if (!accentWord || !headline.includes(accentWord)) {
    return headline;
  }
  const [before, after] = headline.split(accentWord);
  return (
    <>
      {before}
      <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-violet-300 bg-clip-text text-transparent">
        {accentWord}
      </span>
      {after}
    </>
  );
}

function MorphTextCta({ event, onSelect }: { readonly event: TextTornadoEvent; readonly onSelect?: (event: TornadoEvent) => void }) {
  if (!event.ctaLabel || !onSelect) {
    return null;
  }
  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      className="mt-6 inline-flex items-center gap-2 rounded-full border border-sky-300/40 bg-sky-500/15 px-5 py-2 text-xs font-semibold tracking-[0.2em] text-sky-100 uppercase shadow-[0_0_24px_rgba(56,189,248,0.28)] backdrop-blur-sm transition-colors hover:bg-sky-400/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
    >
      <span>{event.ctaLabel}</span>
      <span aria-hidden="true">↑</span>
    </button>
  );
}

export function MorphText({ event, onSelect }: MorphTextProps) {
  return (
    <div className="w-[min(640px,90vw)] px-4 text-center [text-shadow:0_4px_24px_rgba(2,4,12,0.95)]">
      <p className="font-mono text-[11px] font-semibold tracking-[0.28em] text-sky-300/90 uppercase">
        {event.eyebrow}
      </p>
      <h2 className="mt-3 text-3xl font-light tracking-tight text-white sm:text-5xl">
        {renderHeadline(event.headline, event.accentWord)}
      </h2>
      <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-200/90 sm:text-base">
        {event.subtext}
      </p>
      <MorphTextCta event={event} onSelect={onSelect} />
    </div>
  );
}
