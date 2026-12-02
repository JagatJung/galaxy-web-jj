import { forwardRef } from 'react';
import type { TornadoEvent } from '../types/tornado.types';
import { MorphMetric } from './events/MorphMetric';
import { MorphText } from './events/MorphText';
import { MorphCard } from './MorphCard';

interface MorphNodeProps {
  readonly event: TornadoEvent;
  readonly onSelect: (event: TornadoEvent) => void;
}

const HIDDEN_STYLE = { opacity: 0, pointerEvents: 'none', visibility: 'hidden' } as const;

function renderEventContent(event: TornadoEvent, onSelect: (event: TornadoEvent) => void) {
  if (event.type === 'card') {
    return <MorphCard event={event} onSelect={onSelect} />;
  }
  if (event.type === 'metric') {
    return <MorphMetric event={event} />;
  }
  return <MorphText event={event} onSelect={onSelect} />;
}

export const MorphNode = forwardRef<HTMLDivElement, MorphNodeProps>(function MorphNode(
  { event, onSelect },
  ref,
) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={HIDDEN_STYLE}
      className="morph-node absolute top-0 left-0 will-change-[transform,opacity]"
    >
      {renderEventContent(event, onSelect)}
    </div>
  );
});
