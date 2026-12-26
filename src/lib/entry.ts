/**
 * The letters being typed into the blank squares.
 *
 * Letters belong to patterns, not squares: filling one square fills every
 * square with the same pattern. People can still type the word straight
 * through, because a letter that is already in place is simply stepped over.
 */
export interface Entry {
  /** Typed letters, by the first square that has the pattern. */
  letters: Readonly<Record<number, string>>;
  /** The square typing has reached. */
  at: number;
  /** Whether the player picked that square, rather than arriving by typing. */
  picked: boolean;
}

export interface Squares {
  /** For each square, the first square with the same pattern. */
  groups: readonly number[];
  /** Squares whose letter isn't known yet. */
  blanks: readonly number[];
}

export const EMPTY_ENTRY: Entry = { letters: {}, at: 0, picked: false };

export const letterAt = (entry: Entry, { groups }: Squares, square: number): string | undefined =>
  entry.letters[groups[square]];

export const missing = (entry: Entry, squares: Squares): number[] =>
  squares.blanks.filter((square) => !letterAt(entry, squares, square));

/** The square the next letter goes into, or -1 when they are all full. */
export function currentSquare(entry: Entry, squares: Squares): number {
  if (entry.picked && squares.blanks.includes(entry.at)) return entry.at;
  const empty = missing(entry, squares);
  return empty.find((square) => square >= entry.at) ?? empty[0] ?? -1;
}

/** Types a letter. Returns null if another pattern already has that letter. */
export function typeLetter(entry: Entry, squares: Squares, letter: string): Entry | null {
  const { groups, blanks } = squares;
  const after = (square: number) => blanks.find((other) => other > square) ?? groups.length;

  const reached = blanks.find((square) => square >= entry.at);
  if (!entry.picked && reached !== undefined && letterAt(entry, squares, reached) === letter) {
    return { ...entry, at: after(reached) };
  }

  const target = currentSquare(entry, squares);
  if (target === -1) return entry;
  const clash = Object.entries(entry.letters).some(
    ([group, other]) => other === letter && Number(group) !== groups[target],
  );
  if (clash) return null;
  return { letters: { ...entry.letters, [groups[target]]: letter }, at: after(target), picked: false };
}

export function eraseLetter(entry: Entry, squares: Squares): Entry {
  const full = squares.blanks.filter((square) => letterAt(entry, squares, square));
  const target =
    entry.picked && full.includes(entry.at) ? entry.at : (full.findLast((square) => square < entry.at) ?? full.at(-1));
  if (target === undefined) return entry;
  const group = squares.groups[target];
  const letters = { ...entry.letters };
  delete letters[group];
  return { letters, at: group, picked: false };
}

export function step(entry: Entry, squares: Squares, by: 1 | -1): Entry {
  const current = currentSquare(entry, squares);
  const from = current === -1 ? squares.groups.length : current;
  const target =
    by === 1 ? squares.blanks.find((square) => square > from) : squares.blanks.findLast((square) => square < from);
  return target === undefined ? entry : { ...entry, at: target, picked: true };
}
