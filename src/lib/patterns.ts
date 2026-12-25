/**
 * The eight patterns. Each is a path inside a 15 x 15 cell, so the same
 * definition draws the squares on the page (SVG) and on the poster (canvas).
 */
export const CELL = 15;

export interface Pattern {
  name: string;
  path: string;
  /** Stroke width; patterns without one are filled. */
  stroke?: number;
  tint: string;
}

export const PATTERNS = {
  crosses: { name: 'crosses', path: 'M4 4 11 11M11 4 4 11', stroke: 2.6, tint: '#dcf7d9' },
  diamonds: { name: 'diamonds', path: 'M7.5 2 13 7.5 7.5 13 2 7.5Z', stroke: 1.9, tint: '#dff1f3' },
  grid: { name: 'a grid', path: 'M7.5 0V15M0 7.5H15', stroke: 2, tint: '#ffe3e6' },
  lines: { name: 'lines', path: 'M0 7.5H15', stroke: 3, tint: '#eeeefa' },
  squares: { name: 'squares', path: 'M3 3H12V12H3Z', stroke: 2, tint: '#fbd9c5' },
  waves: { name: 'waves', path: 'M-1 11 7.5 4 16 11', stroke: 2.8, tint: '#d3ebf8' },
  dots: { name: 'dots', path: 'M7.5 3.7a3.8 3.8 0 1 0 .01 0Z', tint: '#fbf0b8' },
  rings: { name: 'rings', path: 'M7.5 3a4.5 4.5 0 1 0 .01 0Z', stroke: 1.9, tint: '#efdcf3' },
} satisfies Record<string, Pattern>;

export const PATTERN_ALPHA = 0.26;

/** Small seeded generator, so every player sees the same squares on the same day. */
function random(seed: number) {
  let a = (seed + 1) * 0x9e3779b1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One pattern per square; squares hiding the same letter get the same pattern. */
export function patternsFor(word: string, day: number): Pattern[] {
  const next = random(day);
  const deck: Pattern[] = Object.values(PATTERNS);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  const letters = [...new Set(word)];
  return [...word].map((letter) => deck[letters.indexOf(letter) % deck.length]);
}

const P = PATTERNS;
/** The wordmark follows the game's own rule: both E's share a pattern. */
export const LOGO: readonly { letter: string; pattern: Pattern; free?: boolean }[] = [
  { letter: 'I', pattern: P.crosses },
  { letter: 'D', pattern: P.diamonds },
  { letter: 'E', pattern: P.grid, free: true },
  { letter: 'L', pattern: P.lines },
  { letter: 'M', pattern: P.squares },
  { letter: 'E', pattern: P.grid, free: true },
  { letter: 'R', pattern: P.waves },
];
