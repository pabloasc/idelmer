export const START_SCORE = 100;
export const MISS_COST = 20;
export const HINT_COST = 30;

export type Move = { type: 'guess'; word: string } | { type: 'hint'; letter: string };

export interface GameState {
  status: 'playing' | 'won' | 'lost';
  score: number;
  misses: number;
  hints: number;
  /** Letters of the word shown on the board. */
  known: Set<string>;
  /** Guessed letters that are not in the word. */
  absent: Set<string>;
  /** Wrong guesses, oldest first. */
  tried: string[];
}

/** The letter given away at the start: the first one that appears more than once. */
export function freeLetter(word: string): string {
  return [...word].find((letter, i) => word.indexOf(letter, i + 1) !== -1) ?? word[0];
}

/**
 * Works out the whole game from the word and the moves made so far.
 *
 * A wrong guess costs points but uncovers every guessed letter that is in the
 * word. The game is won when the word is guessed or every letter is showing,
 * and lost when the score reaches zero.
 */
export function play(word: string, moves: readonly Move[]): GameState {
  const letters = new Set(word);
  const state: GameState = {
    status: 'playing',
    score: START_SCORE,
    misses: 0,
    hints: 0,
    known: new Set([freeLetter(word)]),
    absent: new Set(),
    tried: [],
  };

  for (const move of moves) {
    if (state.status !== 'playing') break;

    if (move.type === 'hint') {
      state.hints += 1;
      state.score = Math.max(0, state.score - HINT_COST);
      if (letters.has(move.letter)) state.known.add(move.letter);
    } else if (move.word === word) {
      letters.forEach((letter) => state.known.add(letter));
    } else {
      state.misses += 1;
      state.score = Math.max(0, state.score - MISS_COST);
      state.tried.push(move.word);
      for (const letter of move.word) (letters.has(letter) ? state.known : state.absent).add(letter);
    }

    if (state.known.size === letters.size) state.status = 'won';
    else if (state.score === 0) state.status = 'lost';
  }

  return state;
}

/** A hint may not spend the player's last points. */
export function canHint(state: GameState): boolean {
  return state.status === 'playing' && state.score > HINT_COST;
}

export function pickHint(word: string, known: ReadonlySet<string>): string {
  const hidden = [...new Set(word)].filter((letter) => !known.has(letter));
  return hidden[Math.floor(Math.random() * hidden.length)];
}
