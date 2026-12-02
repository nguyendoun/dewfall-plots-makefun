// Full-screen moments: the title card, the night report that closes each day (what grew, what
// ripened, what wilted, tomorrow's weather) and the season's ledger at the end.
import { PALETTE, RULES, VIEW } from '../config.js';
import { CROPS, CROP_ORDER } from '../crops.js';
import { WEATHER } from '../calendar.js';
import { seasonResult } from '../season.js';
import { drawMoon, drawWeather } from './icons.js';
import { drawProduce } from './plants.js';

const SERIF = 'Georgia, "Palatino Linotype", serif';

function t(ctx, s, x, y, size, colour, align = 'center', weight = '') {
  ctx.font = `${weight} ${size}px ${SERIF}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

function stars(ctx, time, alpha) {
  for (let i = 0; i < 70; i += 1) {
    const x = (i * 197.3) % VIEW.width;
    const y = (i * 83.7) % 300;
    const tw = 0.5 + 0.5 * Math.sin(time * 2 + i);
    ctx.fillStyle = `rgba(255,246,210,${alpha * (0.3 + 0.7 * tw)})`;
    ctx.fillRect(x, y, 2, 2);
  }
}

function sheet(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.roundRect(x + 5, y + 7, w, h, 16);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.paperEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
}

export function drawTitle(ctx, time, saved) {
  ctx.fillStyle = 'rgba(29,35,64,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const x = VIEW.width / 2 - 300;
  sheet(ctx, x, 150, 600, 420);
  t(ctx, 'Dewfall Plots', VIEW.width / 2, 228, 54, '#2f4a2f', 'center', 'bold italic');
  t(ctx, 'A season in six raised beds', VIEW.width / 2, 264, 19, PALETTE.inkSoft, 'center', 'italic');
  CROP_ORDER.forEach((id, i) => {
    const bob = Math.sin(time * 2 + i) * 4;
    drawProduce(ctx, id, VIEW.width / 2 - 200 + i * 100, 322 + bob, 52);
  });
  const lines = [
    'Sow seeds, water the soil, sleep, and watch the beds grow.',
    'Moisture and richness stay in each plot from day to day.',
    'Four market fairs pay double for one crop: plan your sowing.',
    `Fill the ledger with ${RULES.goal} coins in ${RULES.seasonDays} days.`,
  ];
  lines.forEach((s, i) => t(ctx, s, VIEW.width / 2, 390 + i * 27, 17, PALETTE.ink));
  const pulse = 0.75 + 0.25 * Math.sin(time * 3);
  ctx.globalAlpha = pulse;
  if (saved) {
    t(ctx, `Click or press Enter to continue day ${saved.day}`, VIEW.width / 2, 530, 21, '#2e8c7f', 'center', 'bold');
    ctx.globalAlpha = 1;
    t(ctx, 'or press Backspace for a new season', VIEW.width / 2, 556, 14, PALETTE.inkSoft, 'center', 'italic');
  } else {
    t(ctx, 'Click or press Enter to begin', VIEW.width / 2, 538, 21, '#2e8c7f', 'center', 'bold');
  }
  ctx.globalAlpha = 1;
}

/** Night falls: `k` 0..1 fades it in. The report card says what the night did. */
export function drawNight(ctx, state, k, time) {
  const r = state.report;
  ctx.fillStyle = `rgba(29,35,64,${0.78 * k})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  stars(ctx, time, k);
  drawMoon(ctx, 1150, 150 - 30 * k, 34);
  if (k < 0.6 || !r) return;
  ctx.globalAlpha = Math.min(1, (k - 0.6) / 0.4);
  const x = VIEW.width / 2 - 270;
  const y = 170;
  sheet(ctx, x, y, 540, 380);
  t(ctx, `Night falls on day ${r.day}`, VIEW.width / 2, y + 52, 32, '#2f4a2f', 'center', 'bold italic');
  const rows = [
    [`${r.grew} plant${r.grew === 1 ? '' : 's'} grew in the dark`, '#3c7a35'],
    [r.ripened.length ? `Ripe by morning: ${summarise(r.ripened)}` : 'Nothing new ripened tonight', '#8a4f0e'],
    [r.wilted ? `${r.wilted} plant${r.wilted === 1 ? ' is' : 's are'} wilting: water them!` : 'No plant went thirsty', r.wilted ? '#b0563f' : PALETTE.inkSoft],
    [r.died.length ? `Withered: ${summarise(r.died)}` : 'Nothing was lost', r.died.length ? '#b0563f' : PALETTE.inkSoft],
    [`Sold today: ${r.earned} coins · ledger ${state.earned}/${RULES.goal}`, PALETTE.ink],
  ];
  rows.forEach(([s, c], i) => t(ctx, s, VIEW.width / 2, y + 102 + i * 34, 18, c));
  if (r.tomorrow) {
    drawWeather(ctx, r.tomorrow, VIEW.width / 2 - 92, y + 285, 30);
    t(ctx, `Tomorrow: ${WEATHER[r.tomorrow].name}`, VIEW.width / 2 - 70, y + 292, 19, PALETTE.ink, 'left', 'bold');
  } else {
    t(ctx, 'The season ends at dawn.', VIEW.width / 2, y + 292, 19, '#8a4f0e', 'center', 'bold');
  }
  const pulse = 0.7 + 0.3 * Math.sin(time * 3);
  ctx.globalAlpha *= pulse;
  t(ctx, 'Click or press Enter to wake', VIEW.width / 2, y + 350, 17, '#2e8c7f', 'center', 'bold');
  ctx.globalAlpha = 1;
}

function summarise(names) {
  const counts = {};
  for (const n of names) counts[n] = (counts[n] ?? 0) + 1;
  return Object.entries(counts).map(([n, c]) => (c > 1 ? `${c} ${n}` : n)).join(', ');
}

export function drawSeasonEnd(ctx, state, time) {
  const res = seasonResult(state);
  ctx.fillStyle = 'rgba(60,40,20,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const x = VIEW.width / 2 - 310;
  const y = 130;
  sheet(ctx, x, y, 620, 460);
  t(ctx, 'The season is over', VIEW.width / 2, y + 56, 36, '#2f4a2f', 'center', 'bold italic');
  t(ctx, `Ledger: ${res.earned} of ${res.goal} coins`, VIEW.width / 2, y + 104, 24, PALETTE.ink, 'center', 'bold');
  const f = Math.min(1, res.ratio);
  ctx.fillStyle = '#e1d2ad';
  ctx.beginPath();
  ctx.roundRect(x + 80, y + 124, 460, 18, 9);
  ctx.fill();
  ctx.fillStyle = res.ratio >= 1 ? PALETTE.gold : PALETTE.teal;
  ctx.beginPath();
  ctx.roundRect(x + 80, y + 124, Math.max(18, 460 * f), 18, 9);
  ctx.fill();
  t(ctx, `${res.harvested} crops picked · what each crop brought in:`, VIEW.width / 2, y + 182, 18, PALETTE.inkSoft);
  CROP_ORDER.forEach((id, i) => {
    const cx = VIEW.width / 2 - 220 + i * 110;
    const book = state.ledgerBy[id];
    drawProduce(ctx, id, cx, y + 228 + Math.sin(time * 2 + i) * 3, 46);
    t(ctx, CROPS[id].name, cx, y + 270, 13, PALETTE.inkSoft);
    t(ctx, `${book.coins}c`, cx, y + 292, 17, '#8a4f0e', 'center', 'bold');
    t(ctx, `${book.n} sold`, cx, y + 309, 12, PALETTE.inkSoft);
  });
  t(ctx, 'Your title:', VIEW.width / 2, y + 352, 18, PALETTE.inkSoft, 'center', 'italic');
  t(ctx, res.title, VIEW.width / 2, y + 392, 32, '#8a4f0e', 'center', 'bold');
  t(ctx, 'Press Enter for a new season', VIEW.width / 2, y + 438, 17, '#2e8c7f', 'center', 'bold');
}

/** Late in the day the light warms: the less energy left, the more golden the garden. */
export function drawDaylight(ctx, energyLeft) {
  const k = 1 - energyLeft;
  if (k < 0.3) return;
  ctx.fillStyle = `rgba(255,150,60,${(k - 0.3) * 0.22})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

/** Rain falling over the garden on rainy days. */
export function drawRain(ctx, time, area) {
  ctx.strokeStyle = 'rgba(200,225,255,0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 90; i += 1) {
    const x = area.x + ((i * 89.3 + time * 60) % area.w);
    const y = area.y + ((i * 47.9 + time * 520) % area.h);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 12);
    ctx.stroke();
  }
}
