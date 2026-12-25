import { LOGO } from '@/lib/patterns';
import { Tile } from './Tile';

export function Logo() {
  return (
    <span className="logo" role="img" aria-label="Idelmer">
      {LOGO.map(({ letter, pattern, free }, i) => (
        <Tile key={i} letter={letter} pattern={pattern} given={free} />
      ))}
    </span>
  );
}
