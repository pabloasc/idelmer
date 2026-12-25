'use client';

import { useState } from 'react';
import { NETWORKS, type Network } from '@/lib/networks';
import { PICTURE_HEIGHT, PICTURE_WIDTH } from '@/lib/picture';
import { Tile } from './Tile';

interface Props {
  day: number;
  /** One line describing the picture. */
  alt: string;
  text: string;
  picture: { blob: Blob; url: string } | null;
}

export function ShareBar({ day, alt, text, picture }: Props) {
  const [note, setNote] = useState('');
  const fileName = `idelmer-${day + 1}.png`;

  /**
   * On phones the share sheet is the only way to hand an app the picture. On
   * computers we copy the picture (or save it) and open the site next to it.
   */
  async function post(network: Network) {
    if (!picture) return;
    const files = [new File([picture.blob], fileName, { type: 'image/png' })];
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files })) {
      try {
        await navigator.share({ files, text });
        return;
      } catch (error) {
        // Closing the share sheet is not a failure.
        if ((error as Error).name === 'AbortError') return;
      }
    }

    const copied = !network.upload && (await copyPicture(picture.blob));
    if (!copied) save(picture.url, fileName);
    const tab = window.open(network.url(text), '_blank');
    if (tab) tab.opener = null;
    const ready = copied ? 'Picture copied.' : 'Picture saved.';
    const next = copied ? 'Paste it into your post' : 'Add it to your post';
    setNote(tab ? `${ready} ${next}.` : `${ready} Open ${network.name}, then ${next.toLowerCase()}.`);
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setNote('Text copied. Paste it anywhere.');
    } catch {
      setNote('Your browser blocked copying.');
    }
  }

  return (
    <div className="share">
      <h2 className="font-display text-[28px] leading-none">Share your result</h2>
      <p className="mt-2 text-[15px] text-soft">The picture keeps the word a secret.</p>
      <ul className="networks">
        {NETWORKS.map((network) => (
          <li key={network.name}>
            <button type="button" className="network" disabled={!picture} onClick={() => post(network)}>
              <Tile
                pattern={network.pattern}
                letter={
                  <svg viewBox="-2 -2 28 28">
                    <path d={network.icon} />
                  </svg>
                }
              />
              {network.name}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 min-h-6 text-[15px] italic text-soft" role="status">{note}</p>

      <div className="picture" style={{ aspectRatio: `${PICTURE_WIDTH} / ${PICTURE_HEIGHT}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn in the browser */}
        {picture && <img src={picture.url} alt={alt} />}
      </div>
      <div className="mt-6 flex justify-center gap-3">
        {picture && (
          <a className="button" href={picture.url} download={fileName}>
            Save picture
          </a>
        )}
        <button type="button" className="button" onClick={copyText}>
          Copy text
        </button>
      </div>
    </div>
  );
}

async function copyPicture(blob: Blob): Promise<boolean> {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}

function save(url: string, fileName: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
}
