import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-5 pt-16 pb-10 sm:px-8">
      <div className="label flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-t border-ink pt-4">
        <p className="font-text text-[15px] italic">Stay curious. Stay clever. Play Idelmer.</p>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/how-to-play">How to play</Link>
          <Link href="/privacy-policy">Privacy</Link>
          <Link href="/terms-and-conditions">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
