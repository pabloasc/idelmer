import { useId } from 'react';
import { CELL, PATTERN_ALPHA, type Pattern } from '@/lib/patterns';

/** A pattern that fills its box, four cells wide. */
export function PatternFill({ pattern }: { pattern: Pattern }) {
  const id = useId();
  const paint = pattern.stroke
    ? { fill: 'none', stroke: 'currentColor', strokeWidth: pattern.stroke }
    : { fill: 'currentColor' };

  return (
    <svg className="pattern" viewBox={`0 0 ${CELL * 4} ${CELL * 5}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <pattern id={id} width={CELL} height={CELL} patternUnits="userSpaceOnUse">
        <path d={pattern.path} {...paint} />
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} opacity={PATTERN_ALPHA} />
    </svg>
  );
}

interface Props {
  pattern: Pattern;
  letter?: React.ReactNode;
  given?: boolean;
  /** Crossed out: a guessed letter that isn't in the word. */
  wrong?: boolean;
}

/** A patterned square with an optional letter. */
export function Tile({ pattern, letter, given, wrong }: Props) {
  return (
    <span
      className="tile"
      style={{ '--tint': pattern.tint } as React.CSSProperties}
      data-given={given || undefined}
      data-wrong={wrong || undefined}
      aria-hidden
    >
      <PatternFill pattern={pattern} />
      {letter && <span className="tile-letter">{letter}</span>}
    </span>
  );
}
