'use client';

import { useEffect, useState } from 'react';
import { clock, dayIndex, secondsToMidnight } from '@/lib/days';
import { announceNewDay } from '@/lib/useDay';

export function Countdown({ day }: { day: number }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      const next = new Date();
      if (dayIndex(next) === day) setNow(next);
      else announceNewDay();
    }, 1000);
    return () => clearInterval(timer);
  }, [day]);

  return <span className="tabular-nums">{clock(secondsToMidnight(now))}</span>;
}
