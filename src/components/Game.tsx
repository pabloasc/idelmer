'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { clock } from '@/lib/days';
import { drawCover, COVER_HEIGHT, COVER_WIDTH } from '@/lib/cover';
import { canHint, freeLetter, HINT_COST, pickHint, play, type Move } from '@/lib/game';
import { patternsFor } from '@/lib/patterns';
import { effort, resultText } from '@/lib/result';
import { load, save } from '@/lib/storage';
import { useDay } from '@/lib/useDay';
import { open, slotFor } from '@/lib/vault';
import { Countdown } from './Countdown';
import { Keyboard } from './Keyboard';
import { ShareBar } from './ShareBar';
import { Tile } from './Tile';

const NUMBERS = ['', '', '', '', '', 'Five', 'Six', 'Seven', 'Eight'];
const list = new Intl.ListFormat('en-US');

/** Loads the day's word, then hands over to a fresh board. */
export function Game() {
  const day = useDay();
  const [puzzle, setPuzzle] = useState<{ day: number; word: string } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (day === null) return;
    let current = true;
    import('@/data/vault.json')
      .then(({ default: vault }) => {
        const slot = slotFor(day, vault.length);
        return open(vault[slot], slot);
      })
      .then(
        (word) => current && setPuzzle({ day, word }),
        () => current && setFailed(true),
      );
    return () => {
      current = false;
    };
  }, [day]);

  if (puzzle && puzzle.day === day) return <Board key={day} day={day} word={puzzle.word} />;

  return (
    <Spread
      art={<Cartoon />}
      title="Guess today’s word"
      dek={failed ? 'Today’s word didn’t load. Please refresh the page to try again.' : ' '}
    >
      <div className="min-h-[430px]" />
    </Spread>
  );
}

function Board({ day, word }: { day: number; word: string }) {
  const [saved] = useState(() => load(day));
  const [moves, setMoves] = useState<Move[]>(saved.moves);
  const [seconds, setSeconds] = useState(saved.seconds);
  const [typed, setTyped] = useState<Record<number, string>>({});
  const [cursor, setCursor] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [shaking, setShaking] = useState(false);
  const [askingHint, setAskingHint] = useState(false);

  const state = useMemo(() => play(word, moves), [word, moves]);
  const patterns = useMemo(() => patternsFor(word, day), [word, day]);
  const playing = state.status === 'playing';

  const blanks = [...word].flatMap((letter, i) => (state.known.has(letter) ? [] : [i]));
  const at = playing ? (cursor !== null && blanks.includes(cursor) ? cursor : (blanks.find((i) => !typed[i]) ?? blanks[blanks.length - 1])) : -1;
  const complete = blanks.every((i) => typed[i]);

  // The clock runs only while the puzzle is on screen.
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const elapsed = (now - last) / 1000;
      last = now;
      if (!document.hidden) setSeconds((s) => s + elapsed);
    }, 250);
    const resume = () => {
      last = performance.now();
    };
    document.addEventListener('visibilitychange', resume);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [playing]);

  const wholeSeconds = Math.floor(seconds);
  useEffect(() => save({ day, moves, seconds: wholeSeconds }), [day, moves, wholeSeconds]);

  const wasPlaying = useRef(playing);
  useEffect(() => {
    if (wasPlaying.current && !playing) window.scrollTo({ top: 0, behavior: 'smooth' });
    wasPlaying.current = playing;
  }, [playing]);

  function complain(message: string) {
    setNote(message);
    setShaking(true);
  }

  function make(move: Move) {
    const next = [...moves, move];
    const after = play(word, next);
    const found = [...after.known].filter((letter) => !state.known.has(letter));
    setMoves(next);
    setTyped({});
    setCursor(null);
    setAskingHint(false);
    if (move.type === 'hint') setNote(`There’s a letter ${move.letter}.`);
    else if (after.status === 'playing') {
      setShaking(true);
      setNote(found.length ? `Not quite, but you found ${list.format(found)}.` : 'None of those letters are in the word.');
    } else setNote('');
  }

  function type(letter: string) {
    if (!playing) return;
    setTyped({ ...typed, [at]: letter });
    setCursor(blanks.find((i) => i > at) ?? at);
    setNote('');
  }

  function erase() {
    if (!playing) return;
    const target = typed[at] ? at : (blanks.findLast((i) => i < at) ?? at);
    const rest = { ...typed };
    delete rest[target];
    setTyped(rest);
    setCursor(target);
  }

  function move(step: 1 | -1) {
    const target = step === 1 ? blanks.find((i) => i > at) : blanks.findLast((i) => i < at);
    if (target !== undefined) setCursor(target);
  }

  function submit() {
    if (!playing) return;
    if (!complete) return complain('Fill in every square first.');
    const guess = [...word].map((letter, i) => (state.known.has(letter) ? letter : typed[i])).join('');
    if (state.tried.includes(guess)) return complain('You’ve already tried that one.');
    make({ type: 'guess', word: guess });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!playing || event.metaKey || event.ctrlKey || event.altKey) return;
    const onControl = event.target instanceof Element && event.target.closest('a, button');
    if (/^[a-z]$/i.test(event.key)) type(event.key.toUpperCase());
    else if (event.key === 'Backspace') erase();
    else if (event.key === 'ArrowLeft') move(-1);
    else if (event.key === 'ArrowRight') move(1);
    else if (event.key === 'Enter' && !onControl) submit();
    else return;
    event.preventDefault();
  }

  const handler = useRef(onKeyDown);
  useEffect(() => {
    handler.current = onKeyDown;
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => handler.current(event);
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);

  const cover = useCover(day, word, moves, wholeSeconds);
  const free = freeLetter(word);

  const board = (
    <div
      className="board"
      data-shaking={shaking || undefined}
      onAnimationEnd={() => setShaking(false)}
      role="group"
      aria-label="The word"
    >
      {[...word].map((answer, i) => {
        const known = state.known.has(answer);
        const letter = known || !playing ? answer : typed[i];
        const twins = patterns.flatMap((p, j) => (p === patterns[i] && j !== i ? [j + 1] : []));
        const label = [
          `Square ${i + 1}, ${letter ?? 'blank'}`,
          `pattern: ${patterns[i].name}`,
          twins.length ? `same letter as square ${list.format(twins.map(String))}` : '',
        ]
          .filter(Boolean)
          .join(', ');
        return (
          <button
            key={i}
            type="button"
            className="square"
            aria-label={label}
            disabled={known || !playing}
            data-current={i === at || undefined}
            data-twin={(at >= 0 && i !== at && patterns[i] === patterns[at]) || undefined}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setCursor(i)}
          >
            <Tile pattern={patterns[i]} letter={letter} given={known} />
          </button>
        );
      })}
    </div>
  );

  if (!playing) {
    const won = state.status === 'won';
    return (
      <Spread
        art={
          <figure className="mx-auto max-w-[440px]">
            <div className="cover" style={{ aspectRatio: `${COVER_WIDTH} / ${COVER_HEIGHT}` }}>
              {cover && (
                // eslint-disable-next-line @next/next/no-img-element -- drawn in the browser
                <img
                  src={cover.url}
                  alt={`Your cover for Idelmer No. ${day + 1}: ${won ? `solved in ${clock(wholeSeconds)}, ${effort(state).toLowerCase()}` : 'stumped'}`}
                />
              )}
            </div>
            <Caption>{won ? 'I had it the whole time.' : 'Don’t tell anyone at the office.'}</Caption>
          </figure>
        }
        title={won ? `Solved in ${clock(wholeSeconds)}` : 'Stumped'}
        dek={won ? 'You made the cover. Go ahead, show it off.' : 'The word got away today. Here’s what it was.'}
      >
        {board}
        <Stats score={state.score} misses={state.misses} seconds={wholeSeconds} />
        <ShareBar text={resultText(day, word, moves, wholeSeconds)} cover={cover} day={day} />
        <p className="mt-4 text-[17px] text-soft">
          Next word in <Countdown day={day} />
        </p>
      </Spread>
    );
  }

  return (
    <Spread
      art={<Cartoon />}
      title="Guess today’s word"
      dek={`${NUMBERS[word.length]} letters. The ${free}’s are already filled in. Squares with the same pattern hide the same letter.`}
    >
      {board}
      <p className="mt-4 min-h-7 text-[17px] italic" role="status">{note}</p>
      <Keyboard
        known={state.known}
        absent={state.absent}
        ready={complete}
        onLetter={type}
        onDelete={erase}
        onEnter={submit}
      />
      <Stats score={state.score} misses={state.misses} seconds={wholeSeconds} />
      <div className="mt-5 flex min-h-11 flex-wrap items-center justify-center gap-3">
        {askingHint ? (
          <>
            <span className="w-full text-[17px] sm:w-auto">Spend {HINT_COST} points on a letter?</span>
            <button type="button" className="button button-solid" onClick={() => make({ type: 'hint', letter: pickHint(word, state.known) })}>
              Reveal it
            </button>
            <button type="button" className="button" onClick={() => setAskingHint(false)}>
              Keep trying
            </button>
          </>
        ) : (
          <button type="button" className="button" disabled={!canHint(state)} onClick={() => setAskingHint(true)}>
            {canHint(state) ? 'Reveal a letter' : 'Too few points for a hint'}
          </button>
        )}
      </div>
      <p className="mt-5 min-h-6 text-[15px] text-soft">
        {state.tried.length > 0 && 'Tried'}
        {state.tried.map((guess) => (
          <span key={guess} className="tried">
            {[...guess].map((letter, j) => (
              <span key={j} data-known={state.known.has(letter) || undefined}>{letter}</span>
            ))}
          </span>
        ))}
      </p>
    </Spread>
  );
}

/** Draws the cover once the game is over. */
function useCover(day: number, word: string, moves: Move[], seconds: number) {
  const [cover, setCover] = useState<{ blob: Blob; url: string } | null>(null);

  const draw = useCallback(() => {
    const state = play(word, moves);
    return state.status === 'playing' ? null : drawCover(day, patternsFor(word, day), state, seconds);
  }, [day, word, moves, seconds]);

  useEffect(() => {
    let url = '';
    let current = true;
    draw()?.then(
      (blob) => {
        if (!current) return;
        url = URL.createObjectURL(blob);
        setCover({ blob, url });
      },
      (error) => console.error(error),
    );
    return () => {
      current = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [draw]);

  return cover;
}

function Spread({ art, title, dek, children }: { art: React.ReactNode; title: string; dek: string; children: React.ReactNode }) {
  return (
    <div className="spread">
      <div className="spread-art">{art}</div>
      <section className="spread-main">
        <p className="rubric">The daily word</p>
        <h1 className="headline">{title}</h1>
        <p className="dek">{dek}</p>
        {children}
      </section>
    </div>
  );
}

function Cartoon() {
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img
        src="/images/idelmer_main.webp"
        width={1400}
        height={615}
        alt="Idelmer at his desk, pen raised, working on a newspaper puzzle"
        className="mx-auto h-auto w-full max-w-[230px] lg:max-w-[560px]"
        fetchPriority="high"
      />
      <Caption>I only do them in pen.</Caption>
    </figure>
  );
}

function Caption({ children }: { children: string }) {
  return <figcaption className="caption">“{children}”</figcaption>;
}

function Stats({ score, misses, seconds }: { score: number; misses: number; seconds: number }) {
  return (
    <dl className="stats">
      <div><dt>Score</dt><dd>{score}</dd></div>
      <div><dt>Misses</dt><dd>{misses}</dd></div>
      <div><dt>Time</dt><dd>{clock(seconds)}</dd></div>
    </dl>
  );
}
