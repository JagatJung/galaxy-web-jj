import { useEffect, useRef } from 'react';
import type { CardTornadoEvent } from '../types/tornado.types';

interface NodeModalProps {
  readonly event: CardTornadoEvent | null;
  readonly onClose: () => void;
}

function useEscapeClose(onClose: () => void): void {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);
}

function ModalTelemetry({ event }: { readonly event: CardTornadoEvent }) {
  return (
    <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-sky-300/20 bg-slate-950/60 p-4 sm:grid-cols-2">
      <div>
        <p className="text-[11px] tracking-widest text-sky-300/80 uppercase">
          {event.details.metricLabel}
        </p>
        <p className="mt-1 text-base font-semibold text-white">{event.details.metricValue}</p>
      </div>
      <div>
        <p className="text-[11px] tracking-widest text-sky-300/80 uppercase">Sector Lock</p>
        <p className="mt-1 text-sm font-medium text-slate-200">{event.details.coordinates}</p>
      </div>
      <p className="text-xs leading-relaxed text-slate-300 sm:col-span-2">
        {event.details.telemetry}
      </p>
    </div>
  );
}

function CloseModalButton({ event, onClose }: { readonly event: CardTornadoEvent; readonly onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    closeRef.current?.focus();
  }, [event]);

  return (
    <button
      ref={closeRef}
      type="button"
      onClick={onClose}
      aria-label="Close telemetry modal"
      className="rounded-lg border border-sky-300/30 bg-slate-900/80 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-sky-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
    >
      Close
    </button>
  );
}

function ModalHeader({ event, onClose }: { readonly event: CardTornadoEvent; readonly onClose: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-xs font-semibold tracking-[0.22em] text-sky-300 uppercase">
          {event.stageLabel}
        </p>
        <h2 id="astrum-modal-title" className="mt-1 text-2xl font-semibold text-white">
          {event.title} — {event.subtitle}
        </h2>
      </div>
      <CloseModalButton event={event} onClose={onClose} />
    </div>
  );
}

function ModalPanel({ event, onClose }: { readonly event: CardTornadoEvent; readonly onClose: () => void }) {
  useEscapeClose(onClose);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="astrum-modal-title"
      className="relative w-[min(560px,92vw)] overflow-hidden rounded-2xl border border-sky-300/40 bg-[#0b1224]/95 shadow-[0_24px_64px_rgba(0,0,0,0.85),0_0_40px_rgba(56,189,248,0.2)] backdrop-blur-xl"
    >
      <div className="aspect-video w-full overflow-hidden bg-slate-950">
        <img src={event.imageUrl} alt={event.imageAlt} className="h-full w-full object-cover" />
      </div>
      <div className="p-6 text-left">
        <ModalHeader event={event} onClose={onClose} />
        <p className="mt-3 text-sm leading-relaxed text-slate-200">{event.description}</p>
        <ModalTelemetry event={event} />
      </div>
    </div>
  );
}

export function NodeModal({ event, onClose }: NodeModalProps) {
  if (!event) {
    return null;
  }
  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#05070f]/75 p-4 backdrop-blur-sm"
    >
      <ModalPanel event={event} onClose={onClose} />
    </div>
  );
}
