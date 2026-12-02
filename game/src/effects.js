// Instant feedback for every action: water droplets and splash rings, puffs of soil when sowing,
// crumbs of compost, picked produce flying to the basket, and floating words. Each effect lives a
// moment, is updated by `stepEffects` and drawn by `drawEffects`.
import { LAYOUT, PLOT } from './config.js';
import { basketCells } from './layout.js';
import { drawProduce } from './render/plants.js';

export function createEffects() {
  return { parts: [], floaters: [], flyers: [], shake: 0 };
}

function burst(fx, x, y, n, colour, speed, gravity, life, size) {
  for (let i = 0; i < n; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random() * 0.6);
    fx.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.5, g: gravity, life, max: life, colour, size: size * (0.6 + Math.random() * 0.6) });
  }
}

export function floatText(fx, x, y, s, colour = '#fff8e2') {
  fx.floaters.push({ x, y, s, colour, life: 1.3, max: 1.3 });
}

/** Turns an action's event into its effects. */
export function effectFor(fx, ev) {
  const p = ev.plot;
  const cx = p ? p.x + PLOT / 2 : 0;
  const cy = p ? p.y + PLOT / 2 : 0;
  if (ev.kind === 'sow') {
    burst(fx, cx, cy + 14, 14, '#5d3c27', 70, 260, 0.5, 3.5);
    floatText(fx, cx, cy - 6, 'sown', '#fff3c9');
  } else if (ev.kind === 'water') {
    for (let i = 0; i < 16; i += 1) {
      fx.parts.push({ x: cx + 22 + Math.random() * 10, y: cy - 34 + Math.random() * 8, vx: -40 - Math.random() * 60, vy: 40 + Math.random() * 80, g: 500, life: 0.45, max: 0.45, colour: '#7cc9f2', size: 2.5 + Math.random() * 2 });
    }
    fx.parts.push({ ring: true, x: cx, y: cy + 14, life: 0.6, max: 0.6, colour: 'rgba(160,220,255,', size: 30 });
    floatText(fx, cx + 4, cy + 46, '+water', '#cdeeff');
  } else if (ev.kind === 'harvest') {
    burst(fx, cx, cy, 18, '#fff1a8', 120, 120, 0.7, 3);
    const cell = basketCells().find((c) => c.id === ev.crop);
    fx.flyers.push({ crop: ev.crop, x0: cx, y0: cy, x1: cell.x + cell.w / 2, y1: cell.y + 27, t: 0, dur: 0.65 });
    floatText(fx, cx, cy - 16, ev.text, '#fff1a8');
  } else if (ev.kind === 'compost') {
    burst(fx, cx, cy + 10, 16, '#2b1c12', 80, 300, 0.55, 3.2);
    floatText(fx, cx, cy - 10, '+rich soil', '#f0d8b0');
  } else if (ev.kind === 'clear') {
    burst(fx, cx, cy + 6, 12, '#9b7a4c', 70, 260, 0.55, 3);
    floatText(fx, cx, cy - 10, 'cleared', '#f0d8b0');
  } else if (ev.kind === 'refill') {
    const w = LAYOUT.well;
    burst(fx, w.x, w.y - 8, 18, '#7cc9f2', 90, 300, 0.6, 3);
    floatText(fx, w.x, w.y - 70, 'Can full!', '#cdeeff');
  } else if (ev.kind === 'sell') {
    const s = LAYOUT.pouch;
    burst(fx, s.x + s.w / 2, s.y + 520, 22, '#f7c948', 130, 200, 0.8, 3.5);
    floatText(fx, s.x + s.w / 2, s.y + 500, `+${ev.coins} coins`, '#ffe17a');
  } else if (ev.kind === 'buy') {
    floatText(fx, ev.x ?? 120, ev.y ?? 200, '+1 seed', '#fff3c9');
  } else if (ev.kind === 'refuse') {
    fx.shake = 0.18;
    if (p) floatText(fx, cx, cy - 10, '×', '#ffb3a8');
  }
}

export function stepEffects(fx, dt) {
  for (const q of fx.parts) {
    q.life -= dt;
    if (q.ring) continue;
    q.vy += q.g * dt;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
  }
  fx.parts = fx.parts.filter((q) => q.life > 0);
  for (const f of fx.floaters) {
    f.life -= dt;
    f.y -= 34 * dt;
  }
  fx.floaters = fx.floaters.filter((f) => f.life > 0);
  for (const f of fx.flyers) f.t += dt;
  fx.flyers = fx.flyers.filter((f) => f.t < f.dur);
  fx.shake = Math.max(0, fx.shake - dt);
}

export function drawEffects(ctx, fx) {
  for (const q of fx.parts) {
    const a = Math.max(0, q.life / q.max);
    if (q.ring) {
      ctx.strokeStyle = `${q.colour}${a})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(q.x, q.y, q.size * (1.2 - a), q.size * 0.4 * (1.2 - a), 0, 0, Math.PI * 2);
      ctx.stroke();
      continue;
    }
    ctx.globalAlpha = a;
    ctx.fillStyle = q.colour;
    ctx.beginPath();
    ctx.arc(q.x, q.y, q.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of fx.flyers) {
    const k = f.t / f.dur;
    const e = k * k * (3 - 2 * k);
    const x = f.x0 + (f.x1 - f.x0) * e;
    const y = f.y0 + (f.y1 - f.y0) * e - Math.sin(k * Math.PI) * 90;
    drawProduce(ctx, f.crop, x, y, 34 + 10 * Math.sin(k * Math.PI));
  }
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  for (const f of fx.floaters) {
    const a = Math.min(1, f.life / f.max * 1.6);
    ctx.globalAlpha = a;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(40,25,15,0.75)';
    ctx.strokeText(f.s, f.x, f.y);
    ctx.fillStyle = f.colour;
    ctx.fillText(f.s, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}
