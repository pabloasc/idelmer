'use client';

import { useState } from 'react';
import { SITE_URL } from '@/lib/result';

export function ShareBar({ text, picture, day }: { text: string; picture: { blob: Blob; url: string } | null; day: number }) {
  const [note, setNote] = useState('');
  const fileName = `idelmer-${day + 1}.png`;
  const file = picture && new File([picture.blob], fileName, { type: 'image/png' });
  const canShareFile = Boolean(file && navigator.canShare?.({ files: [file] }));

  async function share() {
    if (!file) return;
    try {
      await navigator.share({ files: [file], text });
    } catch (error) {
      // Closing the share sheet is not a failure.
      if ((error as Error).name !== 'AbortError') setNote('Sharing didn’t work here. Save the picture instead.');
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setNote('Copied. Paste it anywhere.');
    } catch {
      setNote('Your browser blocked copying.');
    }
  }

  const post = encodeURIComponent(text);

  return (
    <div className="mt-7 w-full">
      <div className="flex flex-wrap justify-center gap-3">
        {canShareFile && (
          <button type="button" className="button button-solid max-sm:w-full" onClick={share}>
            Share your result
          </button>
        )}
        {picture && (
          <a className={`button max-sm:flex-1 ${canShareFile ? '' : 'button-solid'}`} href={picture.url} download={fileName}>
            Save picture
          </a>
        )}
        <button type="button" className="button max-sm:flex-1" onClick={copy}>
          Copy text
        </button>
      </div>
      <p className="label mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2">
        <span className="text-soft">Post to</span>
        <a href={`https://x.com/intent/post?text=${post}`} target="_blank" rel="noreferrer">X</a>
        <a href={`https://wa.me/?text=${post}`} target="_blank" rel="noreferrer">WhatsApp</a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(SITE_URL)}`}
          target="_blank"
          rel="noreferrer"
        >
          Facebook
        </a>
      </p>
      <p className="mt-3 min-h-6 text-[15px] italic text-soft" role="status">{note}</p>
    </div>
  );
}
