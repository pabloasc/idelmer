'use client';

import { useSyncExternalStore } from 'react';
import { dayIndex } from './days';

const NEW_DAY = 'idelmer:new-day';

function subscribe(notify: () => void) {
  document.addEventListener('visibilitychange', notify);
  window.addEventListener('focus', notify);
  window.addEventListener(NEW_DAY, notify);
  return () => {
    document.removeEventListener('visibilitychange', notify);
    window.removeEventListener('focus', notify);
    window.removeEventListener(NEW_DAY, notify);
  };
}

/** Today's puzzle, or null in the prerendered page, which can't know the player's date. */
export function useDay(): number | null {
  return useSyncExternalStore(subscribe, () => dayIndex(new Date()), () => null);
}

export function announceNewDay() {
  window.dispatchEvent(new Event(NEW_DAY));
}
