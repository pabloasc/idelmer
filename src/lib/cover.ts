import { clock, dateOf } from './days';
import type { GameState } from './game';
import { CELL, LOGO, PATTERN_ALPHA, type Pattern } from './patterns';
import { effort, SITE_NAME } from './result';

/** 4:5, the tallest shape social feeds show uncropped. */
export const COVER_WIDTH = 1080;
export const COVER_HEIGHT = 1350;

const INK = '#121212';
const GIVEN = '#0b6b3a';
const STRAP = 104;
const LEFT = STRAP + 56;
const RIGHT = COVER_WIDTH - 56;

/** One flat cover colour per weekday, Sunday first. */
const PAPERS = ['#f4a59b', '#f2c75c', '#8fc1c4', '#e9e0cb', '#b9c98a', '#f08a5d', '#c3b5dd'];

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

/** Draws the player's result as a magazine cover and returns it as a PNG. */
export async function drawCover(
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
    document.fonts.load(`600 30px ${sans}`),
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = COVER_WIDTH;
  canvas.height = COVER_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const date = dateOf(day);

  ctx.fillStyle = PAPERS[date.getDay()];
  ctx.fillRect(0, 0, COVER_WIDTH, COVER_HEIGHT);

  // The strap down the spine is the day's own row of squares.
  const block = COVER_HEIGHT / patterns.length;
  patterns.forEach((pattern, i) => drawTile(ctx, pattern, 0, i * block, STRAP, block + 1));
  ctx.fillStyle = INK;
  ctx.fillRect(STRAP, 0, 5, COVER_HEIGHT);

  // Masthead
  const gap = 14;
  const tile = (RIGHT - LEFT - gap * (LOGO.length - 1)) / LOGO.length;
  const tall = tile * 1.25;
  const top = 60;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  LOGO.forEach(({ letter, pattern, free }, i) => {
    const x = LEFT + i * (tile + gap);
    drawTile(ctx, pattern, x, top, tile, tall);
    ctx.font = `${tile * 0.86}px ${display}`;
    ctx.fillStyle = free ? GIVEN : INK;
    ctx.fillText(letter, x + tile / 2, top + tall * 0.75);
  });

  // Folio
  const rule = top + tall + 30;
  ctx.fillStyle = INK;
  ctx.fillRect(LEFT, rule, RIGHT - LEFT, 2);
  ctx.fillRect(LEFT, rule + 54, RIGHT - LEFT, 2);
  ctx.font = `600 25px ${sans}`;
  ctx.textAlign = 'left';
  ctx.fillText(`No. ${day + 1}`, LEFT, rule + 37);
  ctx.textAlign = 'right';
  ctx.fillText(
    date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    RIGHT,
    rule + 37,
  );

  // Idelmer, standing at the foot of the page
  const figureHeight = 880;
  const figureWidth = (figure.naturalWidth / figure.naturalHeight) * figureHeight;
  ctx.drawImage(figure, LEFT - 26, COVER_HEIGHT - figureHeight - 34, figureWidth, figureHeight);

  // The result, set large beside him
  const column = RIGHT - (LEFT + figureWidth * 0.78);
  const headline = won ? clock(seconds) : 'Stumped';
  ctx.font = `100px ${display}`;
  const size = Math.min(250, (100 * column) / ctx.measureText(headline).width);
  const baseline = rule + 330;
  ctx.font = `${size}px ${display}`;
  ctx.fillText(headline, RIGHT, baseline);
  ctx.font = `52px ${display}`;
  if (won) ctx.fillText('Solved in', RIGHT, baseline - size * 0.74 - 18);
  ctx.font = `44px ${display}`;
  ctx.fillText(won ? effort(state) : `after ${clock(seconds)}`, RIGHT, baseline + 66);

  ctx.font = `600 30px ${sans}`;
  ctx.fillText(SITE_NAME, RIGHT, COVER_HEIGHT - 56);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not draw the cover'))), 'image/png');
  });
}
