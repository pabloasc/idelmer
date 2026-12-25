/**
 * Each day's word is stored encrypted (AES-GCM) under its own key, so no word
 * is readable in the repository, the page source or the JavaScript bundle.
 *
 * The site has no server, so the browser has to be able to open today's entry.
 * That makes this spoiler-proofing, not secrecy: someone who reverse-engineers
 * the bundle can still open the vault.
 */
const PASSPHRASE = 'one-letter-is-on-the-house/idelmer';
const ITERATIONS = 60_000;
const IV_BYTES = 12;
/** Every word is padded to this length so the stored size gives nothing away. */
const PADDED_LENGTH = 8;

async function keyFor(slot: number) {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(PASSPHRASE),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: new TextEncoder().encode(`day-${slot}`),
      iterations: ITERATIONS,
    },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function seal(word: string, slot: number): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const body = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await keyFor(slot),
    new TextEncoder().encode(word.toUpperCase().padEnd(PADDED_LENGTH)),
  );
  return btoa(String.fromCharCode(...iv, ...new Uint8Array(body)));
}

export async function open(entry: string, slot: number): Promise<string> {
  const bytes = Uint8Array.from(atob(entry), (c) => c.charCodeAt(0));
  const body = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: bytes.slice(0, IV_BYTES) },
    await keyFor(slot),
    bytes.slice(IV_BYTES),
  );
  return new TextDecoder().decode(body).trimEnd();
}

/** Once the list runs out it starts again from the top, so the site never goes blank. */
export function slotFor(day: number, size: number): number {
  return ((day % size) + size) % size;
}
