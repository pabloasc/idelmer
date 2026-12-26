import assert from 'node:assert/strict';
import { test } from 'node:test';
import { currentSquare, EMPTY_ENTRY, eraseLetter, letterAt, missing, step, typeLetter, type Entry, type Squares } from './entry.ts';

function squaresFor(word: string, known: string): Squares {
  return {
    groups: [...word].map((letter) => word.indexOf(letter)),
    blanks: [...word].flatMap((letter, i) => (known.includes(letter) ? [] : [i])),
  };
}

/** Types like the game does: letters already on the board are ignored. */
function type(text: string, squares: Squares, known: string, entry: Entry = EMPTY_ENTRY): Entry {
  for (const letter of text) if (!known.includes(letter)) entry = typeLetter(entry, squares, letter) ?? entry;
  return entry;
}

const read = (entry: Entry, squares: Squares, word: string, known: string) =>
  [...word].map((letter, i) => (known.includes(letter) ? letter : (letterAt(entry, squares, i) ?? '_'))).join('');

test('typing the whole word or only the missing letters gives the same result', () => {
  for (const [word, known, ways] of [
    ['COFFEE', 'F', ['COFFEE', 'COEE', 'COE']],
    ['BANANA', 'A', ['BANANA', 'BNN', 'BN']],
    ['SUCCESS', 'S', ['SUCCESS', 'UCCE', 'UCE']],
    ['TOMORROW', 'O', ['TOMORROW', 'TMRRW', 'TMRW']],
    ['COCOA', 'C', ['COCOA', 'OOA', 'OA']],
    ['MURMUR', 'M', ['MURMUR', 'URUR', 'UR']],
  ] as const) {
    const squares = squaresFor(word, known);
    for (const way of ways) assert.equal(read(type(way, squares, known), squares, word, known), word, way);
  }
});

test('one letter fills every square with its pattern', () => {
  const squares = squaresFor('COFFEE', 'F');
  const entry = type('COE', squares, 'F');
  assert.deepEqual(missing(entry, squares), []);
  assert.equal(currentSquare(entry, squares), -1);
});

test('two patterns cannot hold the same letter', () => {
  const squares = squaresFor('COFFEE', 'F');
  assert.equal(typeLetter(type('TO', squares, 'F'), squares, 'T'), null);
});

test('backspace clears a letter from all its squares and goes back to the first', () => {
  const squares = squaresFor('BANANA', 'A');
  const entry = eraseLetter(type('BANANA', squares, 'A'), squares);
  assert.equal(read(entry, squares, 'BANANA', 'A'), 'BA_A_A');
  assert.equal(currentSquare(entry, squares), 2);
  assert.equal(read(eraseLetter(entry, squares), squares, 'BANANA', 'A'), '_A_A_A');
  assert.deepEqual(eraseLetter(EMPTY_ENTRY, squares), EMPTY_ENTRY);
});

test('a picked square can be overwritten', () => {
  const squares = squaresFor('COFFEE', 'F');
  const entry = typeLetter({ ...type('COE', squares, 'F'), at: 0, picked: true }, squares, 'T')!;
  assert.equal(read(entry, squares, 'COFFEE', 'F'), 'TOFFEE');
});

test('arrows move between blanks only', () => {
  const squares = squaresFor('COFFEE', 'F');
  const right = step(step(EMPTY_ENTRY, squares, 1), squares, 1);
  assert.equal(currentSquare(right, squares), 4);
  assert.equal(currentSquare(step(right, squares, -1), squares), 1);
});
