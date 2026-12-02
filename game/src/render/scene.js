// The garden itself: the lawn, paths and fence (painted once), then the six wooden beds whose soil
// darkens with moisture and speckles with richness, each plot's water pips, the well and the
// compost bin, and the plants on top. The beds are the hero of the screen.
import { LAYOUT, PALETTE, PLOT, RULES, VIEW } from '../config.js';
import { CROPS, isRipe, stageOf } from '../crops.js';
import { bedRects } from '../garden.js';
import { makeRandom } from '../random.js';
import { drawPlant } from './plants.js';

let lawn = null;

function paintLawn() {
  const c = document.createElement('canvas');
  c.width = VIEW.width;
  c.height = VIEW.height;
  const g = c.getContext('2d');
  const G = LAYOUT.garden;
  const rnd = makeRandom(42);
  g.fillStyle = PALETTE.grassA;
  g.beginPath();
  g.roundRect(G.x, G.y, G.w, G.h, 14);
  g.fill();
  g.save();
  g.clip();
  for (let i = 0; i < 900; i += 1) {
    const x = G.x + rnd() * G.w;
    const y = G.y + rnd() * G.h;
    g.strokeStyle = rnd() < 0.5 ? PALETTE.grassB : '#93b968';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rnd() - 0.5) * 4, y - 4 - rnd() * 4);
    g.stroke();
  }
  // Paths between the beds.
  const b = LAYOUT.beds;
  const rowGapY = b.top + b.plotRows * PLOT + 10;
  g.fillStyle = PALETTE.path;
  g.beginPath();
  g.roundRect(G.x + 8, rowGapY + 6, G.w - 16, b.gapY - 32, 10);
  g.fill();
  for (let i = 0; i < 160; i += 1) {
    g.fillStyle = rnd() < 0.5 ? PALETTE.pathEdge : '#e6d4ae';
    g.beginPath();
    g.arc(G.x + 14 + rnd() * (G.w - 28), rowGapY + 10 + rnd() * (b.gapY - 40), 1 + rnd() * 1.8, 0, Math.PI * 2);
    g.fill();
  }
  // Flowers dotted in the lawn.
  for (let i = 0; i < 40; i += 1) {
    const x = G.x + 10 + rnd() * (G.w - 20);
    const y = rnd() < 0.5 ? G.y + 8 + rnd() * 36 : G.y + G.h - 50 + rnd() * 40;
    g.fillStyle = ['#fff6d8', '#f6c4d2', '#ffe17a'][Math.floor(rnd() * 3)];
    for (let k = 0; k < 5; k += 1) {
      const a = (k / 5) * Math.PI * 2;
      g.beginPath();
      g.arc(x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 1.6, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#e09a2a';
    g.beginPath();
    g.arc(x, y, 1.2, 0, Math.PI * 2);
    g.fill();
  }
  // Picket fence along the top edge.
  g.fillStyle = '#efe3c6';
  for (let x = G.x + 14; x < G.x + G.w - 10; x += 16) {
    g.beginPath();
    g.moveTo(x, G.y + 44);
    g.lineTo(x, G.y + 16);
    g.lineTo(x + 5, G.y + 10);
    g.lineTo(x + 10, G.y + 16);
    g.lineTo(x + 10, G.y + 44);
    g.closePath();
    g.fill();
  }
  g.fillRect(G.x + 10, G.y + 22, G.w - 20, 5);
  g.fillRect(G.x + 10, G.y + 36, G.w - 20, 5);
  g.restore();
  g.strokeStyle = PALETTE.grassDark;
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(G.x, G.y, G.w, G.h, 14);
  g.stroke();
  return c;
}

function soilColour(moisture) {
  return [PALETTE.soilDry, PALETTE.soilDamp, '#6f4a30', PALETTE.soilWet][moisture];
}

function drawBedFrame(ctx, r) {
  ctx.fillStyle = 'rgba(30,40,20,0.25)';
  ctx.beginPath();
  ctx.roundRect(r.x - 9, r.y - 5, r.w + 18, r.h + 18, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.plankDark;
  ctx.beginPath();
  ctx.roundRect(r.x - 10, r.y - 10, r.w + 20, r.h + 20, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.plank;
  ctx.beginPath();
  ctx.roundRect(r.x - 8, r.y - 9, r.w + 16, r.h + 16, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.plankLight;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(r.x - 4, r.y - 6);
  ctx.lineTo(r.x + r.w + 4, r.y - 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.plankDark;
  for (const [cx, cy] of [[r.x - 4, r.y - 5], [r.x + r.w + 4, r.y - 5], [r.x - 4, r.y + r.h + 3], [r.x + r.w + 4, r.y + r.h + 3]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlotSoil(ctx, p, hovered) {
  const x = p.x + 2;
  const y = p.y + 2;
  const s = PLOT - 4;
  ctx.fillStyle = soilColour(p.moisture);
  ctx.beginPath();
  ctx.roundRect(x, y, s, s, 6);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (let k = 1; k < 4; k += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 6, y + (s * k) / 4);
    ctx.lineTo(x + s - 6, y + (s * k) / 4);
    ctx.stroke();
  }
  // Richness: dark crumbs of compost.
  const rnd = makeRandom(p.id * 31 + 7);
  for (let i = 0; i < p.fertility * 9; i += 1) {
    ctx.fillStyle = i % 3 === 0 ? '#2b1c12' : 'rgba(43,28,18,0.6)';
    ctx.beginPath();
    ctx.arc(x + 5 + rnd() * (s - 10), y + 5 + rnd() * (s - 10), 1.3 + rnd() * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (p.moisture === 0) {
    // Parched: pale cracks across the dust.
    ctx.strokeStyle = 'rgba(240,215,170,0.55)';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 4; i += 1) {
      let cx = x + 10 + rnd() * (s - 20);
      let cy = y + 10 + rnd() * (s - 20);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let k = 0; k < 3; k += 1) {
        cx += (rnd() - 0.5) * 18;
        cy += (rnd() - 0.5) * 18;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  }
  if (p.moisture >= 2) {
    ctx.fillStyle = 'rgba(160,210,255,0.18)';
    ctx.beginPath();
    ctx.roundRect(x, y, s, s, 6);
    ctx.fill();
  }
  if (hovered) {
    ctx.strokeStyle = '#fff4c2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x + 1, y + 1, s - 2, s - 2, 6);
    ctx.stroke();
  }
}

/** Water pips (blue drops) and richness pips (brown) in the plot's corners. */
function drawPlotPips(ctx, p) {
  for (let i = 0; i < RULES.maxMoisture; i += 1) {
    const cx = p.x + 10 + i * 9;
    const cy = p.y + PLOT - 10;
    ctx.fillStyle = i < p.moisture ? '#58b4ee' : 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5);
    ctx.quadraticCurveTo(cx + 4, cy, cx, cy + 3);
    ctx.quadraticCurveTo(cx - 4, cy, cx, cy - 5);
    ctx.fill();
  }
  for (let i = 0; i < RULES.maxFertility; i += 1) {
    ctx.fillStyle = i < p.fertility ? '#e2b27a' : 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(p.x + PLOT - 10 - i * 8, p.y + PLOT - 9, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWell(ctx, t) {
  const w = LAYOUT.well;
  ctx.fillStyle = 'rgba(30,40,20,0.3)';
  ctx.beginPath();
  ctx.ellipse(w.x + 4, w.y + 26, w.r + 6, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9a9a92';
  ctx.beginPath();
  ctx.ellipse(w.x, w.y + 10, w.r, w.r * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(w.x - w.r, w.y - 6, w.r * 2, 16);
  ctx.fillStyle = '#b9b8ae';
  ctx.beginPath();
  ctx.ellipse(w.x, w.y - 6, w.r, w.r * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.waterDark;
  ctx.beginPath();
  ctx.ellipse(w.x, w.y - 6, w.r - 7, w.r * 0.5 - 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,235,255,0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(w.x, w.y - 6, 8 + (t * 6) % 14, 3 + ((t * 6) % 14) * 0.35, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#7d5530';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w.x - w.r + 4, w.y - 4);
  ctx.lineTo(w.x - w.r + 4, w.y - 46);
  ctx.lineTo(w.x + w.r - 4, w.y - 46);
  ctx.lineTo(w.x + w.r - 4, w.y - 4);
  ctx.stroke();
  ctx.fillStyle = '#b5472f';
  ctx.beginPath();
  ctx.moveTo(w.x - w.r - 6, w.y - 42);
  ctx.lineTo(w.x, w.y - 62);
  ctx.lineTo(w.x + w.r + 6, w.y - 42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL · F', w.x, w.y + 40);
}

function drawCompostBin(ctx, state) {
  const c = LAYOUT.compost;
  ctx.fillStyle = 'rgba(30,40,20,0.3)';
  ctx.fillRect(c.x + 4, c.y + 6, c.w, c.h);
  ctx.fillStyle = PALETTE.plankDark;
  ctx.fillRect(c.x, c.y, c.w, c.h);
  ctx.fillStyle = PALETTE.plank;
  for (let i = 0; i < 3; i += 1) ctx.fillRect(c.x + 3, c.y + 4 + i * 16, c.w - 6, 12);
  ctx.fillStyle = PALETTE.soilRich;
  ctx.beginPath();
  ctx.ellipse(c.x + c.w / 2, c.y + 2, c.w / 2 - 4, 8, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#7fb24f';
  ctx.beginPath();
  ctx.ellipse(c.x + 24, c.y - 3, 6, 3, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`COMPOST ×${state.compost}`, c.x + c.w / 2, c.y + c.h + 14);
}

/** A sparkle over ripe plants, so a picking is never missed. */
function drawRipeSparkle(ctx, p, t) {
  const a = 0.5 + 0.5 * Math.sin(t * 4 + p.id);
  ctx.fillStyle = `rgba(255,246,190,${0.55 + 0.45 * a})`;
  const cx = p.x + PLOT - 14;
  const cy = p.y + 14;
  const r = 4 + 2 * a;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 1.6);
  ctx.lineTo(cx + r * 0.4, cy - r * 0.4);
  ctx.lineTo(cx + r * 1.6, cy);
  ctx.lineTo(cx + r * 0.4, cy + r * 0.4);
  ctx.lineTo(cx, cy + r * 1.6);
  ctx.lineTo(cx - r * 0.4, cy + r * 0.4);
  ctx.lineTo(cx - r * 1.6, cy);
  ctx.lineTo(cx - r * 0.4, cy - r * 0.4);
  ctx.closePath();
  ctx.fill();
}

/** A small bubble with a drop over a plant whose soil is too dry for tonight. */
function drawThirstBubble(ctx, p, t) {
  const bob = Math.sin(t * 5 + p.id) * 2;
  const x = p.x + 16;
  const y = p.y + 14 + bob;
  ctx.fillStyle = '#fff8e2';
  ctx.strokeStyle = '#b0563f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 3, y + 9);
  ctx.lineTo(x - 7, y + 15);
  ctx.lineTo(x + 2, y + 9.5);
  ctx.fill();
  ctx.fillStyle = '#3d8fd0';
  ctx.beginPath();
  ctx.moveTo(x, y - 6);
  ctx.quadraticCurveTo(x + 6, y + 1, x, y + 5);
  ctx.quadraticCurveTo(x - 6, y + 1, x, y - 6);
  ctx.fill();
}

/** The whole garden: lawn, beds, soil, plants, well and bin. */
export function drawGarden(ctx, state, t, hover) {
  if (!lawn) lawn = paintLawn();
  ctx.drawImage(lawn, 0, 0);
  ctx.save();
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  for (const r of bedRects()) drawBedFrame(ctx, r);
  for (const p of state.plots) drawPlotSoil(ctx, p, hover === p);
  for (const p of state.plots) drawPlotPips(ctx, p);
  for (const p of state.plots) {
    if (!p.crop) continue;
    const stage = stageOf(p.crop);
    const bx = p.x + PLOT / 2;
    const by = p.y + PLOT / 2 + 16;
    ctx.save();
    if (p.pop > 0) {
      // A plant that grew overnight springs up as morning comes.
      const s = 1 + 0.22 * Math.sin(p.pop * Math.PI);
      ctx.translate(bx, by);
      ctx.scale(s, s);
      ctx.translate(-bx, -by);
    }
    drawPlant(ctx, p.crop, stage, bx, by, t, p.id);
    ctx.restore();
    if (isRipe(p.crop)) drawRipeSparkle(ctx, p, t);
    else if (!p.crop.dead && p.moisture < CROPS[p.crop.kind].thirst) drawThirstBubble(ctx, p, t);
  }
  drawWell(ctx, t);
  drawCompostBin(ctx, state);
  ctx.restore();
}

/** A label above the hovered plot: what grows there and how long it has left. */
export function plotTooltip(p) {
  if (!p.crop) return `Empty plot · water ${p.moisture}/3 · soil ${p.fertility}/3`;
  const def = CROPS[p.crop.kind];
  if (p.crop.dead) return `Withered ${def.name}. Pick it to clear.`;
  if (isRipe(p.crop)) return `${def.name} is ripe! Click to pick.`;
  const left = Math.ceil(def.days - p.crop.growth);
  const need = p.moisture < def.thirst ? ' · THIRSTY' : '';
  return `${def.name} · ${left} night${left === 1 ? '' : 's'} to ripe · water ${p.moisture}/3${need}`;
}
