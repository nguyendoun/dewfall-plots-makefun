// Where each button and card of the interface sits. The renderer draws these rectangles and the
// input handler hit-tests the same ones, so a click always lands on what is drawn.
import { LAYOUT, RULES } from './config.js';
import { CROP_ORDER } from './crops.js';

export const TOOL_ORDER = ['seed', 'can', 'hand', 'compost'];
export const TOOL_KEYS = { seed: 'Q', can: 'W', hand: 'E', compost: 'R' };
export const TOOL_NAMES = { seed: 'Sow', can: 'Water', hand: 'Pick', compost: 'Compost' };

const P = LAYOUT.pouch;
const S = LAYOUT.shed;

/** Seed rows in the pouch: the row selects the seed, its + buys one. */
export function seedRows() {
  return CROP_ORDER.map((id, i) => {
    const y = P.y + 40 + i * 58;
    return { id, x: P.x + 8, y, w: P.w - 16, h: 52, buy: { x: P.x + P.w - 44, y: y + 12, w: 30, h: 28 } };
  });
}

/** Basket cells: one per crop, a click sells that crop alone. */
export function basketCells() {
  return CROP_ORDER.map((id, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    return { id, x: P.x + 10 + col * 66, y: P.y + 368 + row * 66, w: 60, h: 60 };
  });
}

export const SELL_BUTTON = { x: P.x + 10, y: P.y + 506, w: P.w - 20, h: 34 };
export const LEDGER = { x: P.x + 10, y: P.y + 548, w: P.w - 20, h: 48 };

export function toolButtons() {
  return TOOL_ORDER.map((id, i) => ({
    id, x: S.x + 10 + (i % 2) * 100, y: S.y + 40 + Math.floor(i / 2) * 92, w: 94, h: 86,
  }));
}

export const TODAY_CARD = { x: S.x + 10, y: S.y + 232, w: S.w - 20, h: 112 };
export const FAIR_CARD = { x: S.x + 10, y: S.y + 352, w: S.w - 20, h: 96 };
export const KEYS_CARD = { x: S.x + 10, y: S.y + 456, w: S.w - 20, h: 74 };
export const SLEEP_BUTTON = { x: S.x + 10, y: S.y + 540, w: S.w - 20, h: 56 };

/** Calendar cells along the top: one per day of the season. */
export function calendarCells() {
  const left = 250;
  const right = LAYOUT.calendar.w - 10;
  const w = (right - left) / RULES.seasonDays;
  const cells = [];
  for (let d = 1; d <= RULES.seasonDays; d += 1) {
    cells.push({ day: d, x: left + (d - 1) * w + 1.5, y: 10, w: w - 3, h: 74 });
  }
  return cells;
}

export function inside(r, x, y) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
