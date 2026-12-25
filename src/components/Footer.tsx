import Link from 'next/link';

export function Footer() {
  return (
    <footer className="px-5 pt-20 pb-10 text-center">
      <p className="text-[17px] text-balance italic">Stay curious. Stay clever. Play Idelmer.</p>
      <nav className="label mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2">
        <Link href="/how-to-play">How to play</Link>
        <Link href="/privacy-policy">Privacy</Link>
        <Link href="/terms-and-conditions">Terms</Link>
      </nav>
    </footer>
  );
}
