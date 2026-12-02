// The tool in the gardener's hand, drawn at the pointer: the watering can tips and pours a stream
// while the button is held (or just after a pour), the seed packet shakes out seeds, the glove and
// the compost scoop hover over the plot. A soft glove holds each one.
import { CROPS } from '../crops.js';
import { RULES } from '../config.js';
import { drawCan, drawGlove, drawScoop, drawSeedBag } from './icons.js';

/** The gardener's forearm in a rolled-up sleeve, reaching in from below-left to (x, y). */
function arm(ctx, x, y) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#d9a27a';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 6);
  ctx.quadraticCurveTo(x - 40, y + 22, x - 62, y + 58);
  ctx.stroke();
  ctx.strokeStyle = '#4f7fb5';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(x - 58, y + 52);
  ctx.lineTo(x - 92, y + 100);
  ctx.stroke();
  ctx.strokeStyle = '#3d6696';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 70, y + 42);
  ctx.lineTo(x - 46, y + 60);
  ctx.stroke();
  ctx.restore();
}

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
    const size = 100;
    const k = size / 60;
    const cx = x - 50;
    const cy = y - 62;
    // The grip sits on the can's handle, which turns with the can.
    const gx = cx + (-4 * Math.cos(tilt) + 28 * Math.sin(tilt)) * k * 0.9;
    const gy = cy + (-4 * Math.sin(tilt) - 28 * Math.cos(tilt)) * k * 0.9;
    arm(ctx, gx, gy);
    drawCan(ctx, cx, cy, size, tilt, state.water / RULES.canCapacity);
    ctx.shadowColor = 'transparent';
    hand(ctx, gx, gy);
    if (pour > 0.3 && state.water > 0) {
      // The spout's rose sits at (43, -15) in the can's own 60-unit drawing.
      const lx = 43 * k;
      const ly = -15 * k;
      const sx = cx + lx * Math.cos(tilt) - ly * Math.sin(tilt);
      const sy = cy + lx * Math.sin(tilt) + ly * Math.cos(tilt);
      ctx.lineCap = 'round';
      for (let i = 0; i < 7; i += 1) {
        const spread = (i - 3) * 2.4;
        for (let j = 0; j < 3; j += 1) {
          const off = (t * 2.6 + i * 0.29 + j / 3) % 1;
          const px = sx + spread * (1 + off * 1.6) - off * 6;
          const py = sy + 4 + off * 44;
          ctx.strokeStyle = `rgba(150,215,250,${0.95 - off * 0.5})`;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - 1.5, py + 9);
          ctx.stroke();
        }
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
