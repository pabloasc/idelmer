import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="article text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img
        src="/images/idelmer_lost.webp"
        width={701}
        height={1300}
        alt="Idelmer, arms crossed, unimpressed"
        className="mx-auto h-72 w-auto"
      />
      <h1 className="headline mt-6">No such page</h1>
      <p className="dek mt-3">Not even Idelmer could find it.</p>
      <p className="mt-8">
        <Link href="/" className="button button-solid no-underline!">Play today’s word</Link>
      </p>
    </div>
  );
}
