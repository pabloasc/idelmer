import { clock } from './days';
import { play, type GameState, type Move } from './game';

export const SITE_NAME = 'www.idelmer.com';
export const SITE_URL = 'https://www.idelmer.com';

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function effort({ misses, hints }: GameState): string {
  const parts = [];
  if (misses) parts.push(count(misses, 'miss', 'misses'));
  if (hints) parts.push(count(hints, 'hint', 'hints'));
  return parts.join(', ') || 'First try';
}

/** The text that is copied or posted. It shows progress row by row without naming a letter. */
export function resultText(day: number, word: string, moves: readonly Move[], seconds: number): string {
  const end = play(word, moves);
  const rows = moves.map((move, i) => {
    const { known } = play(word, moves.slice(0, i + 1));
    const squares = [...word].map((letter) => (known.has(letter) ? '🟩' : '⬜')).join('');
    return move.type === 'hint' ? `${squares} 💡` : squares;
  });
  const headline =
    end.status === 'won' ? `Solved in ${clock(seconds)}. ${effort(end)}.` : `Stumped after ${clock(seconds)}.`;
  return [`Idelmer No. ${day + 1}`, headline, '', ...rows, '', SITE_URL].join('\n');
}
