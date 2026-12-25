import assert from 'node:assert/strict';
import { test } from 'node:test';
import vault from '../data/vault.json' with { type: 'json' };
import { clock, dateOf, dayIndex, FIRST_DAY, secondsToMidnight } from './days.ts';
import { canHint, freeLetter, play, type Move } from './game.ts';
import { open, seal, slotFor } from './vault.ts';

const guess = (word: string): Move => ({ type: 'guess', word });
const hint = (letter: string): Move => ({ type: 'hint', letter });

test('the first repeated letter is free', () => {
  assert.equal(freeLetter('COFFEE'), 'F');
  assert.equal(freeLetter('BANANA'), 'A');
  assert.deepEqual([...play('COFFEE', []).known], ['F']);
});

test('a correct first guess wins with full marks', () => {
  const s = play('COFFEE', [guess('COFFEE')]);
  assert.equal(s.status, 'won');
  assert.equal(s.score, 100);
  assert.equal(s.misses, 0);
});

test('a miss costs 20 and uncovers the letters that are in the word', () => {
  const s = play('COFFEE', [guess('TOFFEE')]);
  assert.equal(s.score, 80);
  assert.deepEqual([...s.known].sort(), ['E', 'F', 'O']);
  assert.deepEqual([...s.absent], ['T']);
  assert.equal(s.status, 'playing');
});

test('uncovering the last letter wins, even on the fifth miss', () => {
  const useless = Array.from({ length: 4 }, () => guess('ZZFFZZ'));
  assert.equal(play('COFFEE', [guess('EOFFCE')]).status, 'won');
  assert.equal(play('COFFEE', [...useless, guess('EOFFCE')]).status, 'won');
});

test('five misses lose the game and later moves are ignored', () => {
  const s = play('COFFEE', Array.from({ length: 6 }, () => guess('ZZFFZZ')));
  assert.equal(s.status, 'lost');
  assert.equal(s.score, 0);
  assert.equal(s.misses, 5);
});

test('hints cost 30 and cannot spend the last points', () => {
  const s = play('COFFEE', [hint('C')]);
  assert.equal(s.score, 70);
  assert.ok(s.known.has('C'));
  assert.ok(canHint(s));
  assert.ok(!canHint(play('MISSISSIPPI', [hint('M'), guess('ZZZZZZZZZZZ'), guess('ZZZZZZZZZZZ')])));
});

test('days follow the local calendar', () => {
  const first = dateOf(0);
  assert.equal(dayIndex(first), 0);
  assert.equal(dayIndex(new Date(2026, 11, 25, 23, 59, 59)), 0);
  assert.equal(dayIndex(new Date(2026, 11, 26, 0, 0, 0)), 1);
  assert.equal(dayIndex(new Date(2027, 11, 25, 12)), 365);
  for (const day of [0, 80, 81, 300, 500]) assert.equal(dayIndex(dateOf(day)), day);
  assert.equal(secondsToMidnight(new Date(2027, 0, 1, 23, 59, 30)), 30);
  assert.equal(clock(92), '1:32');
  assert.equal(clock(3725), '1:02:05');
});

test('a sealed word only opens in its own slot', async () => {
  const entry = await seal('happy', 3);
  assert.equal(await open(entry, 3), 'HAPPY');
  await assert.rejects(open(entry, 4));
});

test('the vault holds two years of playable, unique words', async () => {
  assert.ok(vault.length >= 731);
  assert.equal(FIRST_DAY, '2026-12-25');
  const words = await Promise.all(vault.map(open));
  assert.equal(new Set(words).size, words.length);
  for (const word of words) {
    assert.match(word, /^[A-Z]{5,8}$/);
    assert.ok(new Set(word).size < word.length, `slot ${words.indexOf(word)} has no repeated letter`);
  }
  assert.equal(slotFor(vault.length, vault.length), 0);
  assert.equal(slotFor(-1, vault.length), vault.length - 1);
});
