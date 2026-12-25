'use client';

const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

interface Props {
  known: ReadonlySet<string>;
  absent: ReadonlySet<string>;
  ready: boolean;
  onLetter: (letter: string) => void;
  onDelete: () => void;
  onEnter: () => void;
}

/** Keeps focus where it was, so Enter on a real keyboard never re-presses an on-screen key. */
const keepFocus = (event: React.PointerEvent | React.MouseEvent) => event.preventDefault();

export function Keyboard({ known, absent, ready, onLetter, onDelete, onEnter }: Props) {
  return (
    <div className="keyboard" role="group" aria-label="Keyboard" onMouseDown={keepFocus}>
      {ROWS.map((row, i) => (
        <div key={row} className="key-row">
          {i === 2 && (
            <button type="button" className="key key-wide key-enter" data-ready={ready || undefined} onClick={onEnter}>
              Guess
            </button>
          )}
          {[...row].map((letter) => {
            const state = known.has(letter) ? 'known' : absent.has(letter) ? 'absent' : undefined;
            const note = state === 'known' ? ', in the word' : state === 'absent' ? ', not in the word' : '';
            return (
              <button
                key={letter}
                type="button"
                className="key"
                data-state={state}
                aria-label={letter + note}
                onClick={() => onLetter(letter)}
              >
                {letter}
              </button>
            );
          })}
          {i === 2 && (
            <button type="button" className="key key-wide" onClick={onDelete}>
              Delete
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
