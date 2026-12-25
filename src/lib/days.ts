/** The day puzzle No. 1 ran. Changing it moves every word to a different date. */
export const FIRST_DAY = '2026-12-25';

const MS_PER_DAY = 86_400_000;
const firstDayUtc = Date.parse(`${FIRST_DAY}T00:00:00Z`);

/** Days since the first puzzle, using the player's own calendar date. */
export function dayIndex(now: Date): number {
  return (Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - firstDayUtc) / MS_PER_DAY;
}

/** The calendar date for a puzzle, as local midnight so it formats correctly. */
export function dateOf(day: number): Date {
  const utc = new Date(firstDayUtc + day * MS_PER_DAY);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
}

export function secondsToMidnight(now: Date): number {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return Math.max(0, Math.ceil((midnight.getTime() - now.getTime()) / 1000));
}

export function clock(totalSeconds: number): string {
  const s = Math.floor(totalSeconds);
  const pad = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}
