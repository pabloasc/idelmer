import { clock } from './days';
import type { GameState } from './game';
import { CELL, LOGO, PATTERN_ALPHA, PATTERNS, type Pattern } from './patterns';
import { SITE_NAME } from './result';

/** 4:5, the tallest shape social feeds show uncropped. */
export const PICTURE_WIDTH = 1080;
export const PICTURE_HEIGHT = 1350;

const WIDTH = PICTURE_WIDTH;
const HEIGHT = PICTURE_HEIGHT;
const CENTER = WIDTH / 2;
const INK = '#121212';
const GIVEN = '#0b6b3a';
const RED = '#c4161c';
const WHITE = '#ffffff';
/** Height of the black band that carries the address. */
const BAND = 150;
/** Space between stickers, relative to their width. */
const GAP = 0.2;

/** Stronger versions of the squares' own tints. Each day takes the next one. */
const BACKDROPS = ['#ffd34e', '#8fd0ee', '#ffa9b4', '#a5dc9b', '#cdb0ea', '#ffae82', '#86d3c6'];

function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
}

/** Repeats a pattern's cell over an area, as one path so cells join without seams. */
function tilePath(pattern: Pattern, columns: number, rows: number): Path2D {
  const cell = new Path2D(pattern.path);
  const cells = new Path2D();
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      cells.addPath(cell, new DOMMatrix().translate(column * CELL, row * CELL));
    }
  }
  return cells;
}

function paintPattern(ctx: CanvasRenderingContext2D, pattern: Pattern, columns: number, rows: number) {
  const cells = tilePath(pattern, columns, rows);
  if (pattern.stroke) {
    ctx.lineWidth = pattern.stroke;
    ctx.stroke(cells);
  } else {
    ctx.fill(cells);
  }
}

interface Sticker {
  pattern: Pattern;
  letter: string;
  color?: string;
  /** Letter size relative to the square's width. */
  scale?: number;
}

/** A square with a white edge, cut out and stuck down slightly crooked. */
function drawSticker(
  ctx: CanvasRenderingContext2D,
  { pattern, letter, color = INK, scale = 0.98 }: Sticker,
  x: number,
  y: number,
  width: number,
  tilt: number,
  font: string,
) {
  const height = width * 1.25;
  const edge = width * 0.06;
  ctx.save();
  ctx.translate(x + width / 2, y + height / 2);
  ctx.rotate((tilt * Math.PI) / 180);
  ctx.translate(-width / 2, -height / 2);

  ctx.save();
  ctx.shadowColor = 'rgb(0 0 0 / 0.22)';
  ctx.shadowBlur = width * 0.1;
  ctx.shadowOffsetY = width * 0.04;
  ctx.fillStyle = WHITE;
  ctx.fillRect(-edge, -edge, width + edge * 2, height + edge * 2);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();
  ctx.fillStyle = pattern.tint;
  ctx.fillRect(0, 0, width, height);
  ctx.scale(width / (CELL * 4), width / (CELL * 4));
  ctx.globalAlpha = PATTERN_ALPHA;
  ctx.fillStyle = ctx.strokeStyle = '#000';
  paintPattern(ctx, pattern, 4, 5);
  ctx.restore();

  ctx.font = `${width * scale}px ${font}`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = width * 0.1;
  ctx.strokeStyle = pattern.tint;
  // Capitals and figures are about 0.65 of the type size tall; this centres them.
  const baseline = height / 2 + width * scale * 0.33;
  ctx.strokeText(letter, width / 2, baseline);
  ctx.fillStyle = color;
  ctx.fillText(letter, width / 2, baseline);
  ctx.restore();
}

/** A centred row of stickers. A colon is drawn as two dots between them. */
function drawStickers(
  ctx: CanvasRenderingContext2D,
  row: Sticker[],
  y: number,
  size: number,
  room: number,
  tilt: number,
  font: string,
) {
  const units = row.map(({ letter }) => (letter === ':' ? 0.34 : 1));
  const total = units.reduce((sum, unit) => sum + unit, 0) + (row.length - 1) * GAP;
  const width = Math.min(size, room / total);
  // Rows that had to shrink stay centred in the height of a full one.
  const top = y + (size - width) * 0.625;
  let x = CENTER - (total * width) / 2;
  row.forEach((sticker, i) => {
    if (sticker.letter === ':') {
      ctx.fillStyle = INK;
      for (const at of [0.42, 0.88]) {
        ctx.beginPath();
        ctx.arc(x + (units[i] * width) / 2, top + width * at, width * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      drawSticker(ctx, sticker, x, top, width, i % 2 ? tilt : -tilt, font);
    }
    x += (units[i] + GAP) * width;
  });
}

/** Idelmer, die-cut with a thick white edge. */
function drawFigure(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, height: number) {
  const width = (image.naturalWidth / image.naturalHeight) * height;
  const edge = 13;
  const cut = document.createElement('canvas');
  cut.width = width + edge * 2;
  cut.height = height + edge * 2;
  const outline = cut.getContext('2d')!;
  for (let step = 0; step < 48; step++) {
    const angle = (step / 48) * Math.PI * 2;
    outline.drawImage(image, edge + Math.cos(angle) * edge, edge + Math.sin(angle) * edge, width, height);
  }
  outline.globalCompositeOperation = 'source-in';
  outline.fillStyle = WHITE;
  outline.fillRect(0, 0, cut.width, cut.height);

  ctx.save();
  ctx.shadowColor = 'rgb(0 0 0 / 0.25)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.drawImage(cut, x - edge, y - edge);
  ctx.restore();
  ctx.drawImage(image, x, y, width, height);
}

/** The red seal beside him, like the price burst on a magazine cover. */
function drawSeal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  value: number,
  label: string,
  display: string,
  sans: string,
) {
  const points = 22;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((10 * Math.PI) / 180);
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 ? 118 : 134;
    const angle = (i / (points * 2)) * Math.PI * 2;
    ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
  ctx.closePath();
  ctx.fillStyle = RED;
  ctx.fill();
  ctx.fillStyle = WHITE;
  ctx.textAlign = 'center';
  ctx.font = `124px ${display}`;
  ctx.fillText(String(value), 0, 30);
  ctx.font = `700 32px ${sans}`;
  ctx.fillText(label, 0, 72);
  ctx.restore();
}

/**
 * Draws the result as a poster to share: the logo, the time as game squares,
 * Idelmer's reaction, the score and the address. The word never appears.
 */
export async function drawPicture(
  day: number,
  patterns: Pattern[],
  state: GameState,
  seconds: number,
): Promise<Blob> {
  const styles = getComputedStyle(document.documentElement);
  const display = styles.getPropertyValue('--font-forum');
  const sans = styles.getPropertyValue('--font-franklin');
  const won = state.status === 'won';

  const [figure] = await Promise.all([
    loadImage(won ? '/images/idelmer_won.webp' : '/images/idelmer_lost.webp'),
    document.fonts.load(`100px ${display}`),
    document.fonts.load(`700 30px ${sans}`),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const deck = [...new Set([...patterns, ...Object.values(PATTERNS)])];

  // Backdrop: one of the day's patterns, blown up to poster size
  ctx.fillStyle = BACKDROPS[((day % BACKDROPS.length) + BACKDROPS.length) % BACKDROPS.length];
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.save();
  ctx.scale(WIDTH / (CELL * 6), WIDTH / (CELL * 6));
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = ctx.strokeStyle = WHITE;
  paintPattern(ctx, deck[0], 6, 8);
  ctx.restore();

  drawStickers(
    ctx,
    LOGO.map(({ letter, pattern, free }) => ({ letter, pattern, color: free ? GIVEN : INK })),
    52, 104, WIDTH, 0, display,
  );

  // Headline, with the result spelled out in squares
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = `92px ${display}`;
  ctx.fillText(won ? 'Solved in' : 'Today I was', CENTER, 296);
  const spelled = won ? clock(seconds) : 'STUMPED';
  drawStickers(
    ctx,
    [...spelled].map((letter, i) => ({ letter, pattern: deck[i % deck.length], scale: won ? 1.2 : 1 })),
    340, 172, WIDTH - 120, 2.5, display,
  );

  const figureHeight = 625;
  const figureWidth = (figure.naturalWidth / figure.naturalHeight) * figureHeight;
  const figureTop = HEIGHT - BAND - figureHeight + 14;
  drawFigure(ctx, figure, CENTER - figureWidth * (won ? 0.42 : 0.45), figureTop, figureHeight);
  if (won) drawSeal(ctx, 872, 850, state.score, 'points', display, sans);
  else drawSeal(ctx, 872, 850, state.misses, state.misses === 1 ? 'miss' : 'misses', display, sans);

  ctx.fillStyle = INK;
  ctx.fillRect(0, HEIGHT - BAND, WIDTH, BAND);
  ctx.fillStyle = WHITE;
  ctx.textAlign = 'left';
  ctx.font = `50px ${display}`;
  ctx.fillText(won ? 'Can you beat me?' : 'Can you get it?', 60, HEIGHT - 58);
  ctx.textAlign = 'right';
  ctx.font = `700 46px ${sans}`;
  ctx.fillText(SITE_NAME, WIDTH - 60, HEIGHT - 58);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not draw the picture'))), 'image/png');
  });
}
