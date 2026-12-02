// Small drawings shared by the interface: weather glyphs for the calendar, the four tools (seed
// bag, watering can, picking glove, compost scoop), a coin and an energy leaf. All drawn in code.
import { PALETTE } from '../config.js';

export function drawWeather(ctx, id, x, y, size) {
  const s = size / 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'sun' || id === 'heat') {
    ctx.strokeStyle = id === 'heat' ? '#e2572c' : '#f0b437';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
      ctx.lineTo(Math.cos(a) * 12.5, Math.sin(a) * 12.5);
      ctx.stroke();
    }
    ctx.fillStyle = id === 'heat' ? '#f06a2a' : '#f7c948';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    if (id === 'heat') {
      ctx.strokeStyle = '#c23a2a';
      ctx.lineWidth = 1.6;
      for (const dx of [-4, 0, 4]) {
        ctx.beginPath();
        ctx.moveTo(dx, 15);
        ctx.quadraticCurveTo(dx + 2, 17, dx, 19);
        ctx.quadraticCurveTo(dx - 2, 21, dx, 23);
        ctx.stroke();
      }
    }
  } else {
    if (id === 'cloud') {
      ctx.fillStyle = '#f7c948';
      ctx.beginPath();
      ctx.arc(6, -5, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = id === 'rain' ? '#9fb0c2' : '#e6eef3';
    ctx.beginPath();
    ctx.arc(-5, 1, 6, 0, Math.PI * 2);
    ctx.arc(2, -2, 7.5, 0, Math.PI * 2);
    ctx.arc(8, 2, 5, 0, Math.PI * 2);
    ctx.rect(-5, 1, 13, 6);
    ctx.fill();
    if (id === 'rain') {
      ctx.strokeStyle = '#3d8fd0';
      ctx.lineWidth = 2;
      for (const dx of [-5, 1, 7]) {
        ctx.beginPath();
        ctx.moveTo(dx, 11);
        ctx.lineTo(dx - 2, 17);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/** The watering can, spout to the right. `tilt` rotates it to pour; `fill` 0..1 shows its water. */
export function drawCan(ctx, x, y, size, tilt = 0, fill = 1) {
  const s = size / 60;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  // Spout.
  ctx.fillStyle = '#2b7f73';
  ctx.beginPath();
  ctx.moveTo(14, 4);
  ctx.lineTo(40, -16);
  ctx.lineTo(44, -12);
  ctx.lineTo(18, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d7b13b';
  ctx.beginPath();
  ctx.ellipse(43, -15, 4, 7, -0.85, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#1f6359';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-4, -14, 15, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#35a191';
  ctx.beginPath();
  ctx.roundRect(-22, -12, 38, 34, 7);
  ctx.fill();
  ctx.fillStyle = '#2e8c7f';
  ctx.fillRect(-22, 8, 38, 6);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(-17, -8, 5, 24);
  // Water window.
  ctx.fillStyle = 'rgba(10,40,50,0.45)';
  ctx.fillRect(4, -7, 7, 24);
  ctx.fillStyle = '#7cc9f2';
  const h = 24 * Math.max(0, Math.min(1, fill));
  ctx.fillRect(4, -7 + 24 - h, 7, h);
  ctx.restore();
}

/** A seed packet showing the crop's colour. */
export function drawSeedBag(ctx, x, y, size, colour) {
  const s = size / 60;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#e7d3a6';
  ctx.beginPath();
  ctx.moveTo(-16, -18);
  ctx.lineTo(16, -18);
  ctx.lineTo(19, 22);
  ctx.lineTo(-19, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9ad74';
  ctx.fillRect(-16, -22, 32, 6);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(0, 4, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5aa04a';
  ctx.beginPath();
  ctx.ellipse(-3, -8, 3, 6, -0.5, 0, Math.PI * 2);
  ctx.ellipse(4, -8, 3, 6, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A gardening glove, for picking. */
export function drawGlove(ctx, x, y, size) {
  const s = size / 60;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#e9a33a';
  ctx.beginPath();
  ctx.roundRect(-14, -4, 28, 26, 8);
  ctx.fill();
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.roundRect(-14 + i * 7.3, -22 + Math.abs(i - 1.5) * 3, 6.5, 22, 3.2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(-17, 6, 5, 10, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c4781f';
  ctx.fillRect(-15, 18, 30, 7);
  ctx.restore();
}

/** A trowel heaped with dark compost. */
export function drawScoop(ctx, x, y, size) {
  const s = size / 60;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#8b5a32';
  ctx.beginPath();
  ctx.roundRect(-4, 6, 8, 22, 3);
  ctx.fill();
  ctx.fillStyle = '#b8bec2';
  ctx.beginPath();
  ctx.moveTo(-12, 6);
  ctx.quadraticCurveTo(-13, -16, 0, -24);
  ctx.quadraticCurveTo(13, -16, 12, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.soilRich;
  ctx.beginPath();
  ctx.ellipse(0, -6, 10, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fb24f';
  ctx.beginPath();
  ctx.ellipse(3, -11, 3, 1.6, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = '#d99a1e';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d99a1e';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.2, r * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawEnergyLeaf(ctx, x, y, r) {
  ctx.fillStyle = '#6db54d';
  ctx.beginPath();
  ctx.moveTo(x - r, y + r * 0.6);
  ctx.quadraticCurveTo(x - r, y - r, x + r, y - r);
  ctx.quadraticCurveTo(x + r, y + r * 0.6, x - r, y + r * 0.6);
  ctx.fill();
  ctx.strokeStyle = '#3c7a35';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.8, y + r * 0.4);
  ctx.lineTo(x + r * 0.7, y - r * 0.7);
  ctx.stroke();
}

export function drawMoon(ctx, x, y, r) {
  ctx.fillStyle = '#fff2c4';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.night;
  ctx.beginPath();
  ctx.arc(x + r * 0.45, y - r * 0.25, r * 0.85, 0, Math.PI * 2);
  ctx.fill();
}
