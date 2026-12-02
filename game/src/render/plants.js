// Every crop at every stage, drawn in code: a sown mound with its marker, a sprout, a leafy plant,
// a budding one and the ripe crop, each shaped so it reads at a glance even shrunk. Wilted plants
// droop and fade; withered ones are a brown stalk waiting to be cleared.
import { CROPS } from '../crops.js';

function leaf(ctx, x, y, len, wid, angle, fill, vein) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(wid, -len * 0.45, 0, -len);
  ctx.quadraticCurveTo(-wid, -len * 0.45, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  if (vein) {
    ctx.strokeStyle = vein;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(0, -len * 0.82);
    ctx.stroke();
  }
  ctx.restore();
}

function roundLeaf(ctx, x, y, r, fill, edge) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function stem(ctx, x0, y0, x1, y1, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2 + 3, (y0 + y1) / 2, x1, y1);
  ctx.stroke();
}

function mound(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(40,24,14,0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 2, w, w * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Sown, not yet up: a little mound and a marker stake flying the crop's colour. */
function drawSeed(ctx, kind, x, y) {
  mound(ctx, x, y, 14);
  ctx.fillStyle = '#4a2f1e';
  ctx.beginPath();
  ctx.ellipse(x, y - 2, 11, 5, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#e8d3a8';
  ctx.fillRect(x + 12, y - 26, 3, 26);
  ctx.fillStyle = CROPS[kind].colour;
  ctx.beginPath();
  ctx.roundRect(x + 6, y - 30, 15, 11, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  for (let i = -1; i <= 1; i += 1) {
    ctx.fillStyle = '#d9b77a';
    ctx.beginPath();
    ctx.ellipse(x + i * 5, y - 3, 2, 1.3, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** First green: a short stem and two seed leaves, round for squash, slim for the rest. */
function drawSprout(ctx, kind, x, y, sway) {
  mound(ctx, x, y, 12);
  const stemColour = kind === 'blushroot' ? '#c8546e' : '#5d9b3f';
  stem(ctx, x, y, x + sway, y - 16, stemColour, 3);
  if (kind === 'lanternsquash' || kind === 'butterleaf') {
    roundLeaf(ctx, x - 7 + sway, y - 18, 7, '#8fcc63', '#5d9b3f');
    roundLeaf(ctx, x + 7 + sway, y - 19, 7, '#8fcc63', '#5d9b3f');
  } else {
    leaf(ctx, x + sway, y - 15, 15, 6, -1.0, '#7fc257', '#4e8a35');
    leaf(ctx, x + sway, y - 15, 15, 6, 1.0, '#7fc257', '#4e8a35');
  }
}

function drawBlushroot(ctx, stage, x, y, sway) {
  const size = stage === 2 ? 0.75 : stage === 3 ? 0.95 : 1.05;
  if (stage >= 3) {
    const r = stage === 4 ? 15 : 8;
    const by = y - (stage === 4 ? 8 : 2);
    const g = ctx.createRadialGradient(x - r * 0.4, by - r * 0.4, 2, x, by, r);
    g.addColorStop(0, '#ff9fb4');
    g.addColorStop(1, '#c23a5c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, by, r, r * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();
    if (stage === 4) {
      ctx.strokeStyle = '#f3e3d0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, by + r * 0.9);
      ctx.quadraticCurveTo(x + 2, by + r + 6, x - 2, by + r + 10);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.ellipse(x - 5, by - 6, 4, 2.5, -0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    mound(ctx, x, y, 14);
  }
  const top = stage === 4 ? y - 20 : y - 6;
  const angles = [-0.9, -0.35, 0.2, 0.75];
  angles.forEach((a, i) => {
    stem(ctx, x, top, x + Math.sin(a) * 6 * size + sway, top - 8 * size, '#c8546e', 2);
    leaf(ctx, x + Math.sin(a) * 6 * size + sway, top - 8 * size, 24 * size, 8 * size, a, i % 2 ? '#6db54d' : '#5aa04a', '#3c7a35');
  });
}

function drawButterleaf(ctx, stage, x, y, sway) {
  const r = stage === 2 ? 13 : stage === 3 ? 19 : 25;
  mound(ctx, x, y + 2, r + 2);
  const layers = stage === 4 ? 3 : 2;
  for (let l = 0; l < layers; l += 1) {
    const lr = r * (1 - l * 0.28);
    const count = 7 - l;
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2 + l * 0.5;
      const lx = x + Math.cos(a) * lr * 0.55 + sway * 0.3;
      const ly = y - r * 0.55 + Math.sin(a) * lr * 0.38;
      roundLeaf(ctx, lx, ly, lr * 0.5, l === 0 ? '#6fbf4e' : l === 1 ? '#9fd66b' : '#c9ec8f', l === 0 ? '#4b8f34' : '#79b64f');
    }
  }
  if (stage === 4) {
    roundLeaf(ctx, x + sway * 0.3, y - r * 0.6, r * 0.32, '#e3f6b0', '#a7d677');
    ctx.strokeStyle = 'rgba(80,140,50,0.6)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x + sway * 0.3, y - r * 0.6, r * 0.18, 0.3, 2.6);
    ctx.stroke();
  }
}

function drawTwinepod(ctx, stage, x, y, sway, picked) {
  const h = stage === 2 ? 34 : 54;
  ctx.fillStyle = '#b98a57';
  ctx.fillRect(x - 2, y - 58, 4, 60);
  ctx.fillStyle = '#8d6238';
  ctx.fillRect(x - 2, y - 58, 4, 3);
  mound(ctx, x, y, 12);
  ctx.strokeStyle = '#4f9a3a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= h; i += 2) {
    const px = x + Math.sin(i * 0.28) * 6 + (i / h) * sway;
    if (i === 0) ctx.moveTo(px, y - i);
    else ctx.lineTo(px, y - i);
  }
  ctx.stroke();
  for (let i = 6; i < h; i += 9) {
    const side = (i / 9) % 2 < 1 ? 1 : -1;
    const px = x + Math.sin(i * 0.28) * 6 + (i / h) * sway;
    leaf(ctx, px, y - i, 14, 7, side * 1.1, '#6fbb4f', '#3f7d32');
  }
  if (stage === 3) {
    for (const [dx, dy] of [[-8, 30], [9, 42], [-6, 50]]) {
      ctx.fillStyle = '#e9d6ff';
      ctx.beginPath();
      ctx.arc(x + dx + sway, y - dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#9b6cc9';
      ctx.beginPath();
      ctx.arc(x + dx + sway, y - dy, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 4) {
    for (const [dx, dy, a] of [[-10, 26, 0.25], [10, 34, -0.2], [-9, 44, 0.3], [11, 50, -0.25]]) {
      ctx.save();
      ctx.translate(x + dx + sway, y - dy);
      ctx.rotate(a);
      ctx.fillStyle = picked ? '#7fbf4a' : '#5eae3a';
      ctx.beginPath();
      ctx.ellipse(0, 9, 3.6, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(-1, 2, 1.5, 12);
      ctx.restore();
    }
  }
}

function drawCinderchili(ctx, stage, x, y, sway) {
  const s = stage === 2 ? 0.7 : 1;
  mound(ctx, x, y, 14);
  stem(ctx, x, y, x + sway, y - 30 * s, '#4c7d34', 3);
  const leaves = [[-14, 12, -1.3], [14, 14, 1.3], [-12, 22, -0.8], [12, 24, 0.8], [-6, 32, -0.3], [6, 33, 0.35]];
  leaves.forEach(([dx, dy, a]) => {
    leaf(ctx, x + dx * 0.3 * s + sway * (dy / 34), y - dy * s, 17 * s, 6.5 * s, a, '#3e8a3a', '#2a5e27');
  });
  if (stage === 3) {
    for (const [dx, dy] of [[-10, 20], [10, 26], [0, 34]]) {
      ctx.fillStyle = '#ffffff';
      for (let k = 0; k < 5; k += 1) {
        const a = (k / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(x + dx + sway * 0.6 + Math.cos(a) * 2.6, y - dy + Math.sin(a) * 2.6, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f5d33c';
      ctx.beginPath();
      ctx.arc(x + dx + sway * 0.6, y - dy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 4) {
    for (const [dx, dy, a, c] of [[-11, 26, 0.35, '#e5482f'], [10, 30, -0.3, '#f06a2a'], [-3, 36, 0.1, '#d93a2a'], [13, 18, -0.4, '#e5482f']]) {
      ctx.save();
      ctx.translate(x + dx + sway * 0.6, y - dy);
      ctx.rotate(a);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(-3.5, 0);
      ctx.quadraticCurveTo(-4, 10, 0, 17);
      ctx.quadraticCurveTo(4, 10, 3.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3c6e2c';
      ctx.fillRect(-2.5, -3, 5, 3.5);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(-1.6, 2, 1.2, 8);
      ctx.restore();
    }
  }
}

function squashLeaf(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i - 2) * 0.62;
    ctx.arc(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, r * 0.55, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,70,25,0.6)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i += 1) {
    const a = -Math.PI / 2 + (i - 1) * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85);
    ctx.stroke();
  }
}

function drawLanternsquash(ctx, stage, x, y, sway) {
  mound(ctx, x, y, 22);
  const s = stage === 2 ? 0.65 : stage === 3 ? 0.85 : 1;
  ctx.strokeStyle = '#5a9a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 24 * s, y - 2);
  ctx.quadraticCurveTo(x, y - 14 * s, x + 26 * s, y - 4);
  ctx.stroke();
  squashLeaf(ctx, x - 16 * s + sway * 0.4, y - 16 * s, 17 * s, '#4f9a3c');
  squashLeaf(ctx, x + 15 * s + sway * 0.4, y - 20 * s, 19 * s, '#5fae46');
  if (stage >= 3) squashLeaf(ctx, x + sway * 0.5, y - 30 * s, 15 * s, '#6cba4f');
  if (stage === 3) {
    ctx.fillStyle = '#f7c531';
    ctx.beginPath();
    ctx.moveTo(x - 4 + sway, y - 8);
    ctx.lineTo(x - 13 + sway, y - 22);
    ctx.lineTo(x - 2 + sway, y - 19);
    ctx.lineTo(x + 6 + sway, y - 25);
    ctx.lineTo(x + 3 + sway, y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8fbf4a';
    ctx.beginPath();
    ctx.ellipse(x + 14, y - 4, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 4) {
    const cx = x + 2;
    const cy = y - 12;
    const g = ctx.createRadialGradient(cx - 8, cy - 8, 3, cx, cy, 26);
    g.addColorStop(0, '#ffd27a');
    g.addColorStop(0.55, '#f08a24');
    g.addColorStop(1, '#b8501a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,60,15,0.55)';
    ctx.lineWidth = 1.6;
    for (const k of [-0.55, 0, 0.55]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, 24 * Math.abs(k) + 3, 18, 0, -Math.PI / 2, Math.PI / 2, k < 0);
      ctx.stroke();
    }
    ctx.fillStyle = '#6b4a22';
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy - 17);
    ctx.quadraticCurveTo(cx + 2, cy - 26, cx + 7, cy - 27);
    ctx.lineTo(cx + 6, cy - 23);
    ctx.quadraticCurveTo(cx + 3, cy - 21, cx + 2, cy - 16);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,190,0.5)';
    ctx.beginPath();
    ctx.ellipse(cx - 10, cy - 7, 5, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWithered(ctx, x, y) {
  mound(ctx, x, y, 12);
  ctx.strokeStyle = '#7b5a3a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 2, y - 14, x + 9, y - 18);
  ctx.stroke();
  leaf(ctx, x + 4, y - 10, 12, 5, 2.3, '#9b7a4c');
  leaf(ctx, x + 1, y - 5, 10, 4, -2.2, '#8a6a40');
}

/**
 * Draws one crop with its base at (x, y). `t` is seconds, for a gentle sway; `id` staggers it.
 * stage: 0..4. wilted plants droop and pale; dead ones are a stalk.
 */
export function drawPlant(ctx, crop, stage, x, y, t, id) {
  if (crop.dead) {
    drawWithered(ctx, x, y);
    return;
  }
  const sway = Math.sin(t * 1.7 + id * 1.3) * (stage >= 2 ? 1.6 : 0.8);
  ctx.save();
  if (crop.wilted) {
    ctx.filter = 'saturate(0.45) brightness(0.92) sepia(0.35)';
    ctx.translate(x, y);
    ctx.scale(1.08, 0.82);
    ctx.translate(-x, -y);
  }
  if (stage === 0) drawSeed(ctx, crop.kind, x, y);
  else if (stage === 1) drawSprout(ctx, crop.kind, x, y, sway);
  else if (crop.kind === 'blushroot') drawBlushroot(ctx, stage, x, y, sway);
  else if (crop.kind === 'butterleaf') drawButterleaf(ctx, stage, x, y, sway);
  else if (crop.kind === 'twinepod') drawTwinepod(ctx, stage, x, y, sway, crop.picks > 0);
  else if (crop.kind === 'cinderchili') drawCinderchili(ctx, stage, x, y, sway);
  else drawLanternsquash(ctx, stage, x, y, sway);
  ctx.restore();
}

/** A ripe crop on its own, for icons in the pouch, basket, calendar and floating pickups. */
export function drawProduce(ctx, kind, x, y, size) {
  const s = size / 40;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (kind === 'blushroot') {
    const g = ctx.createRadialGradient(-5, -3, 2, 0, 2, 14);
    g.addColorStop(0, '#ff9fb4');
    g.addColorStop(1, '#c23a5c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 4, 12, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f3e3d0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(1, 20);
    ctx.stroke();
    leaf(ctx, -2, -6, 14, 5, -0.5, '#5aa04a');
    leaf(ctx, 2, -6, 14, 5, 0.45, '#6db54d');
  } else if (kind === 'butterleaf') {
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      roundLeaf(ctx, Math.cos(a) * 7, 2 + Math.sin(a) * 5, 8, '#79c556', '#4b8f34');
    }
    roundLeaf(ctx, 0, 1, 8, '#c9ec8f', '#8fc263');
  } else if (kind === 'twinepod') {
    for (const [dx, a] of [[-6, 0.35], [0, 0], [6, -0.35]]) {
      ctx.save();
      ctx.translate(dx, -10);
      ctx.rotate(a);
      ctx.fillStyle = '#5eae3a';
      ctx.beginPath();
      ctx.ellipse(0, 10, 4, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(-1, 2, 1.5, 14);
      ctx.restore();
    }
  } else if (kind === 'cinderchili') {
    ctx.rotate(0.5);
    ctx.fillStyle = '#e5482f';
    ctx.beginPath();
    ctx.moveTo(-6, -10);
    ctx.quadraticCurveTo(-7, 6, 0, 17);
    ctx.quadraticCurveTo(7, 6, 6, -10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3c6e2c';
    ctx.fillRect(-5, -15, 10, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(-3, -6, 2, 12);
  } else {
    const g = ctx.createRadialGradient(-6, -4, 3, 0, 2, 18);
    g.addColorStop(0, '#ffd27a');
    g.addColorStop(0.55, '#f08a24');
    g.addColorStop(1, '#b8501a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 3, 17, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,60,15,0.55)';
    ctx.lineWidth = 1.4;
    for (const k of [0.35, 0.7]) {
      ctx.beginPath();
      ctx.ellipse(0, 3, 17 * k, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#6b4a22';
    ctx.fillRect(-1.5, -14, 3, 6);
  }
  ctx.restore();
}
