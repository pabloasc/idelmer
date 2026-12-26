import type { Move } from './game';

/** Change this when the word of a day already played is replaced: old moves make no sense against a new word. */
const KEY = 'idelmer.daily.2';

export interface Saved {
  day: number;
  moves: Move[];
  seconds: number;
}

/** Today's game, if one was started. Storage can be blocked or corrupted; then the game starts fresh. */
export function load(day: number): Saved {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Saved | null;
    if (saved?.day === day && Array.isArray(saved.moves) && Number.isFinite(saved.seconds)) return saved;
  } catch {}
  return { day, moves: [], seconds: 0 };
}

export function save(game: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(game));
  } catch {}
}
