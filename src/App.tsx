import { useCallback, useEffect, useState } from 'react';
import { NodeModal } from './components/NodeModal';
import { TornadoCanvas } from './components/TornadoCanvas';
import { TORNADO_EVENTS } from './data/nodes.data';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import type { CardTornadoEvent, TornadoEvent } from './types/tornado.types';

const SCROLL_PROMPT_THRESHOLD_PX = 24;

function useHasScrolled(): boolean {
  const [hasScrolled, setHasScrolled] = useState(() => window.scrollY > SCROLL_PROMPT_THRESHOLD_PX);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > SCROLL_PROMPT_THRESHOLD_PX;
      setHasScrolled((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return hasScrolled;
}

function TopBar() {
  return (
    <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-6 py-4 pointer-events-none">
      <div className="flex shrink-0 items-center gap-2.5">
        <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_12px_#38bdf8]" />
        <span className="text-xs font-semibold tracking-[0.28em] text-white uppercase sm:text-sm sm:tracking-[0.35em]">
          ASTRUM
        </span>
      </div>
      <span className="whitespace-nowrap text-[10px] font-medium tracking-[0.16em] text-sky-300/80 uppercase sm:text-[11px] sm:tracking-[0.22em]">
        Deep-Field Vortex
      </span>
    </header>
  );
}

function ScrollIndicator({ hidden }: { readonly hidden: boolean }) {
  return (
    <div
      aria-hidden={hidden}
      className={`fixed inset-x-0 bottom-8 z-20 flex justify-center pointer-events-none transition-opacity duration-500 ${
        hidden ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-2 rounded-full border border-sky-300/25 bg-[#0c1224]/70 px-5 py-2 backdrop-blur-md">
        <span className="text-[11px] font-medium tracking-[0.24em] text-sky-200 uppercase">
          Scroll to Explore
        </span>
      </div>
    </div>
  );
}

export function App() {
  const [selectedCard, setSelectedCard] = useState<CardTornadoEvent | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const hasScrolled = useHasScrolled();
  const handleCloseModal = useCallback(() => setSelectedCard(null), []);
  const handleSelectEvent = useCallback((event: TornadoEvent) => {
    if (event.type === 'card') setSelectedCard(event);
    else window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <main className="relative min-h-screen bg-[#05070f] text-slate-100">
      <TopBar />
      <TornadoCanvas events={TORNADO_EVENTS} onSelectEvent={handleSelectEvent} />
      {!reducedMotion && <ScrollIndicator hidden={hasScrolled || selectedCard !== null} />}
      <NodeModal event={selectedCard} onClose={handleCloseModal} />
    </main>
  );
}
