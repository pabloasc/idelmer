'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { dateOf } from '@/lib/days';
import { useDay } from '@/lib/useDay';

export function Folio() {
  const day = useDay();
  const home = usePathname() === '/';
  const date = day === null ? null : dateOf(day);

  return (
    <div className="folio">
      <span>
        {date && (
          <>
            <span className="max-sm:hidden">{date.toLocaleDateString('en-US', { weekday: 'long' })}, </span>
            {date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </>
        )}
      </span>
      <span className="text-center">{day !== null && `No. ${day + 1}`}</span>
      <nav className="text-right">
        {home ? <Link href="/how-to-play">How to play</Link> : <Link href="/">Today’s puzzle</Link>}
      </nav>
    </div>
  );
}
