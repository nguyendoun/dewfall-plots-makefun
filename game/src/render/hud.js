// The interface around the beds: the season calendar across the top (weather, fairs, today), the
// seed pouch and harvest basket on the left, the tool shed and day card on the right, and the
// message line under the garden.
import { LAYOUT, PALETTE, RULES } from '../config.js';
import { CROPS, CROP_ORDER } from '../crops.js';
import { FAIR_MULTIPLIER, fairOn, isForecast, nextFair, priceOn, WEATHER, weekName } from '../calendar.js';
import {
  basketCells, calendarCells, FAIR_CARD, KEYS_CARD, LEDGER, SELL_BUTTON, SLEEP_BUTTON, seedRows,
  TODAY_CARD, TOOL_KEYS, TOOL_NAMES, toolButtons,
} from '../layout.js';
import { drawCan, drawCoin, drawEnergyLeaf, drawGlove, drawScoop, drawSeedBag, drawWeather } from './icons.js';
import { drawProduce } from './plants.js';

const SERIF = 'Georgia, "Palatino Linotype", serif';

function panel(ctx, r, fill = PALETTE.paper) {
  ctx.fillStyle = 'rgba(40,30,20,0.25)';
  ctx.beginPath();
  ctx.roundRect(r.x + 3, r.y + 4, r.w, r.h, 12);
  ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.paperEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function card(ctx, r, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function text(ctx, s, x, y, size, colour = PALETTE.ink, align = 'left', weight = '') {
  ctx.font = `${weight} ${size}px ${SERIF}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function heading(ctx, s, r, y) {
  text(ctx, s, r.x + r.w / 2, y, 17, PALETTE.ink, 'center', 'bold');
  ctx.strokeStyle = PALETTE.paperEdge;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(r.x + 16, y + 7);
  ctx.lineTo(r.x + r.w - 16, y + 7);
  ctx.stroke();
}

/** The calendar strip: the game's name and today on the left, then the 28 days of the season. */
export function drawCalendar(ctx, state) {
  const C = LAYOUT.calendar;
  const g = ctx.createLinearGradient(0, 0, 0, C.h);
  g.addColorStop(0, '#3d5a3a');
  g.addColorStop(1, '#2f4a2f');
  ctx.fillStyle = g;
  ctx.fillRect(C.x, C.y, C.w, C.h);
  ctx.fillStyle = '#24391f';
  ctx.fillRect(C.x, C.h - 3, C.w, 3);
  text(ctx, 'Dewfall Plots', 18, 36, 27, '#f7eed6', 'left', 'bold italic');
  text(ctx, `Day ${state.day} of ${RULES.seasonDays} · ${weekName(state.day)}`, 20, 62, 15, '#cfe6b8');
  text(ctx, `${WEATHER[state.weather[state.day]].name} today`, 20, 82, 13, '#a9c79a', 'left', 'italic');
  const cells = calendarCells();
  for (const c of cells) {
    const d = c.day;
    const past = d < state.day;
    const today = d === state.day;
    const fair = fairOn(d);
    // Each week of the season has its own paper tint.
    let fill = ['#f7eed6', '#eef4da', '#fbecc9', '#f8e2d2'][Math.floor((d - 1) / 7)];
    if (past) fill = '#b9c4a8';
    if (fair) fill = past ? '#c9b98f' : '#ffe6a8';
    if (today) fill = '#fff8e2';
    card(ctx, c, fill, today ? PALETTE.gold : fair ? '#d99a1e' : null);
    if (today) {
      ctx.strokeStyle = '#f7c948';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(c.x - 2, c.y - 2, c.w + 4, c.h + 4, 10);
      ctx.stroke();
    }
    text(ctx, String(d), c.x + c.w / 2, c.y + 15, 12, past ? '#6b6a5a' : PALETTE.ink, 'center', 'bold');
    if (isForecast(state.day, d)) {
      ctx.globalAlpha = past ? 0.55 : 1;
      drawWeather(ctx, state.weather[d], c.x + c.w / 2, c.y + 33, 20);
      ctx.globalAlpha = 1;
    } else {
      text(ctx, '·', c.x + c.w / 2, c.y + 38, 16, '#b4a37c', 'center', 'bold');
    }
    if (fair) {
      drawProduce(ctx, fair.crop, c.x + c.w / 2, c.y + 58, 20);
      text(ctx, `×${FAIR_MULTIPLIER}`, c.x + c.w - 3, c.y + 71, 10, '#9a5a10', 'right', 'bold');
    } else if (past) {
      ctx.strokeStyle = '#7b8a66';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(c.x + c.w / 2 - 6, c.y + 58);
      ctx.lineTo(c.x + c.w / 2 - 1, c.y + 63);
      ctx.lineTo(c.x + c.w / 2 + 7, c.y + 53);
      ctx.stroke();
    }
    if (d % 7 === 0 && d < RULES.seasonDays) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(c.x + c.w + 0.5, c.y + 4, 1.5, c.h - 8);
    }
  }
}

/** The pouch: seeds to sow (and buy), the harvest basket, the sell button and the season ledger. */
export function drawPouch(ctx, state, hoverId) {
  const P = LAYOUT.pouch;
  panel(ctx, P);
  heading(ctx, 'Seed Pouch', P, P.y + 26);
  for (const row of seedRows()) {
    const def = CROPS[row.id];
    const selected = state.tool === 'seed' && state.seedKind === row.id;
    card(ctx, row, selected ? '#fff3c9' : hoverId === row.id ? '#f3e6c4' : PALETTE.paperDark, selected ? PALETTE.gold : null);
    drawSeedBag(ctx, row.x + 20, row.y + 25, 40, def.colour);
    const n = state.seeds[row.id];
    ctx.fillStyle = n > 0 ? PALETTE.tealDark : '#b0563f';
    ctx.beginPath();
    ctx.arc(row.x + 33, row.y + 40, 9.5, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, String(n), row.x + 33, row.y + 44.5, 12, '#ffffff', 'center', 'bold');
    text(ctx, `${def.key} ${def.name}`, row.x + 48, row.y + 21, 14, PALETTE.ink, 'left', 'bold');
    const regrow = def.regrow ? ` +${def.regrow}` : '';
    text(ctx, `${def.days} nights${regrow} · sells ${def.price}c`, row.x + 48, row.y + 39, 11.5, PALETTE.inkSoft);
    card(ctx, row.buy, state.coins >= def.seedCost ? PALETTE.teal : '#a9a294');
    text(ctx, '+', row.buy.x + row.buy.w / 2, row.buy.y + 20, 20, '#ffffff', 'center', 'bold');
    text(ctx, `${def.seedCost}c`, row.buy.x + row.buy.w / 2, row.buy.y + row.buy.h + 11, 10, PALETTE.inkSoft, 'center');
  }
  heading(ctx, 'Harvest Basket', P, P.y + 352);
  for (const cell of basketCells()) {
    const n = state.basket[cell.id];
    const fair = fairOn(state.day);
    const hot = fair && fair.crop === cell.id;
    card(ctx, cell, n > 0 ? (hot ? '#ffe6a8' : '#f1e2bd') : 'rgba(234,219,181,0.55)', hot ? '#d99a1e' : PALETTE.paperEdge);
    ctx.globalAlpha = n > 0 ? 1 : 0.35;
    drawProduce(ctx, cell.id, cell.x + cell.w / 2, cell.y + 27, 34);
    ctx.globalAlpha = 1;
    text(ctx, `×${n}`, cell.x + cell.w - 5, cell.y + cell.h - 5, 13, PALETTE.ink, 'right', 'bold');
  }
  // Basket weave in the free cell.
  const wx = P.x + 10 + 2 * 66;
  const wy = P.y + 368 + 66;
  ctx.fillStyle = '#c98f55';
  ctx.beginPath();
  ctx.moveTo(wx + 6, wy + 22);
  ctx.lineTo(wx + 54, wy + 22);
  ctx.lineTo(wx + 48, wy + 54);
  ctx.lineTo(wx + 12, wy + 54);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8b5a32';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(wx + 30, wy + 22, 18, Math.PI, 0);
  ctx.stroke();
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(wx + 9 + i * 1.5, wy + 32 + i * 9);
    ctx.lineTo(wx + 51 - i * 1.5, wy + 32 + i * 9);
    ctx.stroke();
  }
  let value = 0;
  for (const id of CROP_ORDER) value += state.basket[id] * priceOn(state.day, id, CROPS[id].price);
  card(ctx, SELL_BUTTON, value > 0 ? PALETTE.gold : '#d8cba8', value > 0 ? '#b07a12' : null);
  text(ctx, value > 0 ? `Sell basket · ${value}c  (S)` : 'Basket empty', SELL_BUTTON.x + SELL_BUTTON.w / 2, SELL_BUTTON.y + 23, 14, PALETTE.ink, 'center', 'bold');
  // Coins and the season ledger.
  drawCoin(ctx, LEDGER.x + 14, LEDGER.y + 13, 11);
  text(ctx, `${state.coins}`, LEDGER.x + 32, LEDGER.y + 19, 19, PALETTE.ink, 'left', 'bold');
  text(ctx, `ledger ${state.earned}/${RULES.goal}`, LEDGER.x + LEDGER.w, LEDGER.y + 18, 12, PALETTE.inkSoft, 'right');
  card(ctx, { x: LEDGER.x, y: LEDGER.y + 30, w: LEDGER.w, h: 12 }, '#e1d2ad');
  const f = Math.min(1, state.earned / RULES.goal);
  if (f > 0) card(ctx, { x: LEDGER.x, y: LEDGER.y + 30, w: Math.max(12, LEDGER.w * f), h: 12 }, PALETTE.teal);
}

function drawToolIcon(ctx, id, x, y, size, state) {
  if (id === 'seed') drawSeedBag(ctx, x, y, size, CROPS[state.seedKind].colour);
  else if (id === 'can') drawCan(ctx, x - 4, y + 2, size, 0, state.water / RULES.canCapacity);
  else if (id === 'hand') drawGlove(ctx, x, y, size);
  else drawScoop(ctx, x, y, size);
}

/** The shed: the four tools, today's card (weather, energy, can), the next fair, keys and Sleep. */
export function drawShed(ctx, state, hoverId) {
  const S = LAYOUT.shed;
  panel(ctx, S);
  heading(ctx, 'Tool Shed', S, S.y + 26);
  for (const b of toolButtons()) {
    const on = state.tool === b.id;
    card(ctx, b, on ? '#fff3c9' : hoverId === b.id ? '#f3e6c4' : PALETTE.paperDark, on ? PALETTE.gold : null);
    drawToolIcon(ctx, b.id, b.x + b.w / 2, b.y + 36, 50, state);
    text(ctx, `${TOOL_KEYS[b.id]} · ${TOOL_NAMES[b.id]}`, b.x + b.w / 2, b.y + b.h - 8, 13, PALETTE.ink, 'center', 'bold');
    if (b.id === 'can') text(ctx, `${state.water}/${RULES.canCapacity}`, b.x + b.w - 6, b.y + 16, 11, PALETTE.waterDark, 'right', 'bold');
    if (b.id === 'compost') text(ctx, `×${state.compost}`, b.x + b.w - 6, b.y + 16, 11, PALETTE.inkSoft, 'right', 'bold');
  }
  // Today.
  const T = TODAY_CARD;
  card(ctx, T, '#e7f0d8', '#b5c99a');
  const w = state.weather[state.day];
  drawWeather(ctx, w, T.x + 26, T.y + 28, 30);
  text(ctx, WEATHER[w].name, T.x + 50, T.y + 24, 15, PALETTE.ink, 'left', 'bold');
  const dryText = w === 'heat' ? 'soil dries 2 tonight' : w === 'rain' ? 'beds soaked by rain' : 'soil dries 1 tonight';
  text(ctx, dryText, T.x + 50, T.y + 41, 11, PALETTE.inkSoft, 'left', 'italic');
  drawEnergyLeaf(ctx, T.x + 16, T.y + 66, 8);
  text(ctx, `Energy ${state.energy}/${RULES.energyPerDay}`, T.x + 30, T.y + 71, 13, PALETTE.ink, 'left', 'bold');
  card(ctx, { x: T.x + 12, y: T.y + 80, w: T.w - 24, h: 10 }, '#cfdcbc');
  card(ctx, { x: T.x + 12, y: T.y + 80, w: Math.max(10, (T.w - 24) * (state.energy / RULES.energyPerDay)), h: 10 }, '#6db54d');
  const tmr = state.weather[state.day + 1];
  if (tmr) {
    text(ctx, 'Tomorrow:', T.x + 12, T.y + 106, 12, PALETTE.inkSoft);
    drawWeather(ctx, tmr, T.x + 80, T.y + 101, 16);
    text(ctx, WEATHER[tmr].name, T.x + 94, T.y + 106, 12, PALETTE.ink, 'left', 'bold');
  } else {
    text(ctx, 'Last day of the season!', T.x + 12, T.y + 106, 12, '#b0563f', 'left', 'bold');
  }
  // Next fair.
  const F = FAIR_CARD;
  const fair = nextFair(state.day);
  card(ctx, F, '#fff0c8', '#e0b04a');
  if (fair) {
    const days = fair.day - state.day;
    text(ctx, fair.name, F.x + 12, F.y + 22, 15, '#8a4f0e', 'left', 'bold');
    text(ctx, days === 0 ? 'TODAY! Sell now:' : `in ${days} day${days === 1 ? '' : 's'} (day ${fair.day})`, F.x + 12, F.y + 42, 12, PALETTE.ink);
    drawProduce(ctx, fair.crop, F.x + 30, F.y + 70, 34);
    text(ctx, `${CROPS[fair.crop].name}`, F.x + 54, F.y + 66, 13, PALETTE.ink, 'left', 'bold');
    text(ctx, `${CROPS[fair.crop].price * FAIR_MULTIPLIER}c each (×${FAIR_MULTIPLIER})`, F.x + 54, F.y + 83, 12, '#8a4f0e');
  }
  // Keys.
  const K = KEYS_CARD;
  text(ctx, '1-5 seeds · Q W E R tools', K.x + K.w / 2, K.y + 18, 12, PALETTE.inkSoft, 'center');
  text(ctx, 'F refill · S sell · M sound', K.x + K.w / 2, K.y + 36, 12, PALETTE.inkSoft, 'center');
  text(ctx, 'Enter / N: sleep', K.x + K.w / 2, K.y + 54, 12, PALETTE.inkSoft, 'center');
  // Sleep.
  const B = SLEEP_BUTTON;
  const tired = state.energy <= 4;
  card(ctx, B, hoverId === 'sleep' || tired ? '#2c3a6e' : '#3b4a80', '#1d2340');
  text(ctx, tired ? 'Sleep (tired!)  ⏎' : 'Sleep · end day  ⏎', B.x + B.w / 2, B.y + 35, 17, '#fff2c4', 'center', 'bold');
}

/** The line under the garden: the latest message, or what the pointer is over. */
export function drawTicker(ctx, message) {
  const T = LAYOUT.ticker;
  card(ctx, T, 'rgba(247,238,214,0.92)', PALETTE.paperEdge);
  text(ctx, message, T.x + 16, T.y + 26, 15, PALETTE.ink, 'left', 'italic');
}
