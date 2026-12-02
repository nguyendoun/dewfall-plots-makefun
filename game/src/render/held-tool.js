// The tool in the gardener's hand, drawn at the pointer: the watering can tips and pours a stream
// while the button is held (or just after a pour), the seed packet shakes out seeds, the glove and
// the compost scoop hover over the plot. A soft glove holds each one.
import { CROPS } from '../crops.js';
import { RULES } from '../config.js';
import { drawCan, drawGlove, drawScoop, drawSeedBag } from './icons.js';

function hand(ctx, x, y) {
  ctx.fillStyle = '#e9a33a';
  ctx.beginPath();
  ctx.ellipse(x, y, 11, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c4781f';
  ctx.beginPath();
  ctx.roundRect(x - 16, y + 2, 14, 9, 3);
  ctx.fill();
}

/** `pour` 0..1: how far the can is tipped (eases back after each watering). */
export function drawHeldTool(ctx, state, x, y, pour, t) {
  ctx.save();
  ctx.shadowColor = 'rgba(20,15,10,0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 6;
  if (state.tool === 'can') {
    const tilt = 0.15 + pour * 0.55;
    const cx = x - 38;
    const cy = y - 46;
    drawCan(ctx, cx, cy, 78, tilt, state.water / RULES.canCapacity);
    ctx.shadowColor = 'transparent';
    hand(ctx, cx - 4, cy - 26);
    if (pour > 0.3 && state.water > 0) {
      // The spout's rose sits at (43, -15) in the can's own 60-unit drawing, scaled to 78.
      const lx = 43 * 1.3;
      const ly = -15 * 1.3;
      const sx = cx + lx * Math.cos(tilt) - ly * Math.sin(tilt);
      const sy = cy + lx * Math.sin(tilt) + ly * Math.cos(tilt);
      ctx.strokeStyle = 'rgba(124,201,242,0.85)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i += 1) {
        const off = ((t * 9 + i * 0.37) % 1);
        ctx.beginPath();
        ctx.moveTo(sx + (i - 2.5) * 2, sy + off * 30);
        ctx.lineTo(sx + (i - 2.5) * 2.6 - 2, sy + off * 30 + 8);
        ctx.stroke();
      }
    }
  } else if (state.tool === 'seed') {
    const shake = Math.sin(t * 10) * 0.06;
    ctx.translate(x - 26, y - 34);
    ctx.rotate(-0.5 + shake);
    drawSeedBag(ctx, 0, 0, 52, CROPS[state.seedKind].colour);
    ctx.shadowColor = 'transparent';
    hand(ctx, -4, 14);
  } else if (state.tool === 'hand') {
    drawGlove(ctx, x - 10, y - 18, 46);
  } else {
    drawScoop(ctx, x - 14, y - 26, 54);
    ctx.shadowColor = 'transparent';
    hand(ctx, x - 26, y - 6);
  }
  ctx.restore();
}
