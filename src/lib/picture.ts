import { clock } from './days';
import { freeLetter, type GameState } from './game';
import { CELL, LOGO, PATTERN_ALPHA, type Pattern } from './patterns';
import { effort, SITE_NAME } from './result';

/** 4:5, the tallest shape social feeds show uncropped. */
const WIDTH = 1080;
const HEIGHT = 1350;

const INK = '#121212';
const GIVEN = '#0b6b3a';
const PAPER = '#ffffff';
const SOFT = '#5c5c5c';
const CENTER = WIDTH / 2;

function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
}

function drawTile(ctx: CanvasRenderingContext2D, pattern: Pattern, x: number, y: number, width: number, height: number) {
  const scale = width / (CELL * 4);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.fillStyle = pattern.tint;
  ctx.fillRect(x, y, width, height);
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = PATTERN_ALPHA;
  ctx.fillStyle = ctx.strokeStyle = '#000';
  // One combined path, so neighbouring cells join without seams or dark overlaps.
  const cell = new Path2D(pattern.path);
  const cells = new Path2D();
  for (let row = 0; row * CELL * scale < height; row++) {
    for (let column = 0; column < 4; column++) {
      cells.addPath(cell, new DOMMatrix().translate(column * CELL, row * CELL));
    }
  }
  if (pattern.stroke) {
    ctx.lineWidth = pattern.stroke;
    ctx.stroke(cells);
  } else {
    ctx.fill(cells);
  }
  ctx.restore();
}

/** Draws a centred row of squares with its top edge at y, and returns its height. */
function drawRow(
  ctx: CanvasRenderingContext2D,
  row: readonly { pattern: Pattern; letter?: string; given?: boolean }[],
  y: number,
  tile: number,
  gap: number,
  font: string,
): number {
  const height = tile * 1.25;
  let x = CENTER - (row.length * tile + (row.length - 1) * gap) / 2;
  for (const { pattern, letter, given } of row) {
    drawTile(ctx, pattern, x, y, tile, height);
    if (letter) {
      ctx.font = `${tile * 0.86}px ${font}`;
      ctx.lineJoin = 'round';
      ctx.lineWidth = tile * 0.09;
      ctx.strokeStyle = pattern.tint;
      ctx.strokeText(letter, x + tile / 2, y + height * 0.74);
      ctx.fillStyle = given ? GIVEN : INK;
      ctx.fillText(letter, x + tile / 2, y + height * 0.74);
    }
    x += tile + gap;
  }
  return height;
}

/**
 * Draws the result as a picture to share. The squares show the puzzle as it
 * looks at the start, so it works as an invitation and never gives the word away.
 */
export async function drawPicture(
  word: string,
  patterns: Pattern[],
  state: GameState,
  seconds: number,
  caption: string,
): Promise<Blob> {
  const styles = getComputedStyle(document.documentElement);
  const display = styles.getPropertyValue('--font-forum');
  const text = styles.getPropertyValue('--font-caslon');
  const sans = styles.getPropertyValue('--font-franklin');
  const won = state.status === 'won';

  const [figure] = await Promise.all([
    loadImage(won ? '/images/idelmer_won.webp' : '/images/idelmer_lost.webp'),
    document.fonts.load(`100px ${display}`),
    document.fonts.load(`italic 40px ${text}`),
    document.fonts.load(`600 30px ${sans}`),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.textAlign = 'center';

  drawRow(ctx, LOGO.map(({ free, ...rest }) => ({ ...rest, given: free })), 64, 74, 12, display);

  ctx.fillStyle = INK;
  ctx.font = `128px ${display}`;
  ctx.fillText(won ? `Solved in ${clock(seconds)}` : 'Stumped', CENTER, 330);
  ctx.fillStyle = SOFT;
  ctx.font = `38px ${text}`;
  ctx.fillText(won ? effort(state) : `after ${clock(seconds)}`, CENTER, 396);

  // Idelmer stands above the squares, centred on his body rather than his shadow.
  const gap = 14;
  const tile = Math.min(132, (WIDTH - 120 - gap * (word.length - 1)) / word.length);
  const rowTop = 1024;
  const figureHeight = 560;
  const figureWidth = (figure.naturalWidth / figure.naturalHeight) * figureHeight;
  ctx.drawImage(
    figure,
    CENTER - figureWidth * (won ? 0.42 : 0.45),
    rowTop - 28 - figureHeight,
    figureWidth,
    figureHeight,
  );
  const free = freeLetter(word);
  const row = [...word].map((letter, i) => ({
    pattern: patterns[i],
    letter: letter === free ? letter : undefined,
    given: true,
  }));
  const rowHeight = drawRow(ctx, row, rowTop, tile, gap, display);

  ctx.fillStyle = INK;
  ctx.font = `italic 40px ${text}`;
  ctx.fillText(`“${caption}”`, CENTER, rowTop + rowHeight + 66);
  ctx.font = `600 32px ${sans}`;
  ctx.fillText(SITE_NAME, CENTER, HEIGHT - 46);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not draw the picture'))), 'image/png');
  });
}
