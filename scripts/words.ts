/**
 * Moves the word schedule between readable and encrypted form.
 *
 *   npm run words:decrypt   src/data/vault.json -> scripts/words.txt
 *   npm run words:encrypt   scripts/words.txt   -> src/data/vault.json
 *
 * words.txt has one "YYYY-MM-DD word" per line, in date order, and is ignored
 * by git so that the answers are never committed in the clear.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dateOf } from '../src/lib/days.ts';
import { open, seal } from '../src/lib/vault.ts';

const plainFile = new URL('./words.txt', import.meta.url);
const vaultFile = new URL('../src/data/vault.json', import.meta.url);

const isoDate = (slot: number) => dateOf(slot).toLocaleDateString('en-CA');

async function encrypt() {
  const lines = readFileSync(plainFile, 'utf8').split('\n').filter((line) => line.trim());
  const seen = new Set<string>();
  const words = lines.map((line, slot) => {
    const [date, word = ''] = line.trim().toUpperCase().split(/\s+/);
    const fail = (why: string) => new Error(`words.txt line ${slot + 1} (${line.trim()}): ${why}`);
    if (date !== isoDate(slot)) throw fail(`expected the date ${isoDate(slot)}`);
    if (!/^[A-Z]{5,8}$/.test(word)) throw fail('words must be 5 to 8 letters, A to Z');
    if (new Set(word).size === word.length) throw fail('at least one letter must repeat');
    if (seen.has(word)) throw fail('this word is already used');
    seen.add(word);
    return word;
  });
  const vault = await Promise.all(words.map(seal));
  writeFileSync(vaultFile, `${JSON.stringify(vault, null, 1)}\n`);
  console.log(`Encrypted ${vault.length} words, through ${isoDate(vault.length - 1)}.`);
}

async function decrypt() {
  const vault: string[] = JSON.parse(readFileSync(vaultFile, 'utf8'));
  const words = await Promise.all(vault.map(open));
  writeFileSync(plainFile, words.map((w, slot) => `${isoDate(slot)} ${w.toLowerCase()}\n`).join(''));
  console.log(`Wrote ${words.length} words to scripts/words.txt.`);
}

const command = process.argv[2];
if (command === 'encrypt') await encrypt();
else if (command === 'decrypt') await decrypt();
else throw new Error('Usage: node scripts/words.ts <encrypt|decrypt>');
