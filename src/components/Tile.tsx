import { useId } from 'react';
import { CELL, PATTERN_ALPHA, type Pattern } from '@/lib/patterns';

/** A patterned square, four cells wide and five tall, with an optional letter. */
export function Tile({ pattern, letter, given }: { pattern: Pattern; letter?: React.ReactNode; given?: boolean }) {
  const id = useId();
  const paint = pattern.stroke
    ? { fill: 'none', stroke: 'currentColor', strokeWidth: pattern.stroke }
    : { fill: 'currentColor' };

  return (
    <span
      className="tile"
      style={{ '--tint': pattern.tint } as React.CSSProperties}
      data-given={given || undefined}
      aria-hidden
    >
      <svg viewBox={`0 0 ${CELL * 4} ${CELL * 5}`}>
        <pattern id={id} width={CELL} height={CELL} patternUnits="userSpaceOnUse">
          <path d={pattern.path} {...paint} />
        </pattern>
        <rect width="100%" height="100%" fill={`url(#${id})`} opacity={PATTERN_ALPHA} />
      </svg>
      {letter && <span className="tile-letter">{letter}</span>}
    </span>
  );
}
