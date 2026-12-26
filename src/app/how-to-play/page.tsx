import type { Metadata } from 'next';
import Link from 'next/link';
import { Tile } from '@/components/Tile';
import { HINT_COST, MISS_COST, START_SCORE } from '@/lib/game';
import { PATTERNS } from '@/lib/patterns';

export const metadata: Metadata = {
  title: 'How to play',
  alternates: { canonical: '/how-to-play' },
};

const { dots, waves, diamonds, squares } = PATTERNS;
const LETTER = [diamonds, waves, squares, squares, waves, dots];

export default function HowToPlay() {
  return (
    <article className="article">
      <header className="text-center">
        <p className="rubric">The rules</p>
        <h1 className="headline mt-3">How to play</h1>
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img
          src="/images/idelmer_practice.webp"
          width={1200}
          height={756}
          alt="Idelmer at his desk, flexing one arm over the puzzle page"
          className="mx-auto mt-8 h-auto w-full max-w-sm"
        />
        <p className="caption">“You have to warm up first.”</p>
      </header>

      <h2>One letter is on the house</h2>
      <p>
        There is one word a day, the same for everybody. At least one of its letters appears more than once, and we
        fill that one in for you.
      </p>

      <h2>Read the patterns</h2>
      <p>
        Every square has a pattern under it. Squares with the same pattern hide the same letter. In this example the
        T’s are free, and the wavy squares must match each other:
      </p>
      <Example letters="  TT  " free="T" label="Six squares: blank, waves, T, T, waves, blank" />
      <p>So the word could be this one:</p>
      <Example letters="LETTER" free="T" label="Letter" />

      <h2>Guess until you get it</h2>
      <p>
        Type a word and press Enter. One letter fills every square with its pattern, so you never have to match them
        yourself. If the word is wrong, any of your letters that belong in it are uncovered, and the rest are crossed
        out. Your misses stay on the page so you can learn from them.
      </p>

      <h2>Mind the score</h2>
      <p>
        You start with {START_SCORE} points. A wrong guess costs {MISS_COST}, and asking for a letter costs {HINT_COST}.
        You win when the word is complete. At zero, Idelmer wins.
      </p>

      <h2>Show it off</h2>
      <p>
        When you finish, you get a picture with your time on it to share. It never gives the word away. A new word
        arrives at midnight, your time.
      </p>

      <p className="mt-10 text-center">
        <Link href="/" className="button button-solid no-underline!">Play today’s word</Link>
      </p>
    </article>
  );
}

function Example({ letters, free, label }: { letters: string; free: string; label: string }) {
  return (
    <div role="img" aria-label={label} className="my-6 flex justify-center gap-2 [--tile:44px]">
      {LETTER.map((pattern, i) => (
        <Tile key={i} pattern={pattern} letter={letters[i].trim()} given={letters[i] === free} />
      ))}
    </div>
  );
}
