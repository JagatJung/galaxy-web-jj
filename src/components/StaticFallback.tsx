import type { TornadoEvent } from '../types/tornado.types';
import { MorphMetric } from './events/MorphMetric';
import { MorphText } from './events/MorphText';
import { MorphCard } from './MorphCard';

interface StaticFallbackProps {
  readonly events: readonly TornadoEvent[];
  readonly onSelectEvent: (event: TornadoEvent) => void;
}

function StaticEventItem({
  event,
  onSelect,
}: {
  readonly event: TornadoEvent;
  readonly onSelect: (event: TornadoEvent) => void;
}) {
  if (event.type === 'card') {
    return <MorphCard event={event} onSelect={onSelect} />;
  }
  if (event.type === 'metric') {
    return <MorphMetric event={event} />;
  }
  return <MorphText event={event} onSelect={onSelect} />;
}

export function StaticFallback({ events, onSelectEvent }: StaticFallbackProps) {
  return (
    <section
      aria-label="Astrum Cosmic Nodes"
      className="min-h-screen bg-[radial-gradient(ellipse_at_top,_rgba(56,189,248,0.16),_rgba(5,7,15,1)_65%)] px-6 pt-28 pb-20"
    >
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-10">
        {events.map((event) => (
          <StaticEventItem key={event.id} event={event} onSelect={onSelectEvent} />
        ))}
      </div>
    </section>
  );
}
