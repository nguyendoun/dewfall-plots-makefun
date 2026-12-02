// Dewfall Plots: boots the canvas, wires input to the controller, and runs the frame loop that
// draws the garden, the interface, the effects, the held tool and the day's overlays in order.
import { LAYOUT, PLOT, RULES, VIEW } from './config.js';
import { newSeason, PHASE_DAY, PHASE_END, PHASE_NIGHT, PHASE_TITLE } from './season.js';
import { createController } from './controller.js';
import { createEffects, drawEffects, stepEffects } from './effects.js';
import { bindInput } from './input.js';
import { tickMusic } from './audio.js';
import { plotAt } from './garden.js';
import { basketCells, calendarCells, inside, SLEEP_BUTTON, seedRows, toolButtons } from './layout.js';
import { fairOn, isForecast, WEATHER } from './calendar.js';
import { CROPS } from './crops.js';
import { drawGarden, plotTooltip } from './render/scene.js';
import { drawCalendar, drawPouch, drawShed, drawTicker } from './render/hud.js';
import { drawHeldTool } from './render/held-tool.js';
import { drawDaylight, drawNight, drawRain, drawSeasonEnd, drawTitle } from './render/overlays.js';
import { setupShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1) || 1;

const shot = params.get('shot');
const state = newSeason(seed);
const fx = createEffects();
const game = createController(state, fx, !shot);
const pointer = bindInput(canvas, game, VIEW);

if (shot) {
  const pose = setupShot(shot, game);
  if (pose) {
    pointer.x = pose.x;
    pointer.y = pose.y;
    pointer.inside = true;
    game.pour = pose.pour;
    game.holdPour = pose.pour > 0;
  }
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  const w = Math.floor(VIEW.width * scale);
  const h = Math.floor(VIEW.height * scale);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - w) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - h) / 2)}px`;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
}
window.addEventListener('resize', resize);
resize();

/** What the pointer is over, for hover highlights and the message line. */
function hoverInfo() {
  if (!pointer.inside || state.phase !== PHASE_DAY) return { plot: null, id: null };
  const plot = plotAt(state.plots, pointer.x, pointer.y);
  if (plot) return { plot, id: null, text: plotTooltip(plot) };
  for (const b of toolButtons()) if (inside(b, pointer.x, pointer.y)) return { id: b.id };
  for (const r of seedRows()) if (inside(r, pointer.x, pointer.y)) return { id: r.id };
  for (const c of basketCells()) if (inside(c, pointer.x, pointer.y)) return { id: c.id, text: 'Click to sell just this crop.' };
  if (inside(SLEEP_BUTTON, pointer.x, pointer.y)) return { id: 'sleep', text: 'End the day: plants grow overnight if their soil is wet.' };
  for (const c of calendarCells()) {
    if (!inside(c, pointer.x, pointer.y)) continue;
    const fair = fairOn(c.day);
    const fairText = fair ? `${fair.name}: ${CROPS[fair.crop].name} sells for double.` : 'An ordinary market day.';
    const sky = isForecast(state.day, c.day) ? WEATHER[state.weather[c.day]].name : 'weather not yet known';
    return { id: null, text: `Day ${c.day} · ${sky} · ${fairText}` };
  }
  return { plot: null, id: null };
}

function overUi() {
  return pointer.x < LAYOUT.garden.x || pointer.x > LAYOUT.garden.x + LAYOUT.garden.w || pointer.y < LAYOUT.garden.y;
}

let last = performance.now();
let time = 0;
let frames = 0;
let lastStatus = '';

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;
  stepEffects(fx, dt);
  if (!game.holdPour) game.pour = Math.max(0, game.pour - dt * 2.2);
  if (state.phase === PHASE_NIGHT) game.nightK = Math.min(1, game.nightK + dt * 1.4);
  if (state.phase === PHASE_DAY && game.dawn < 0.6) {
    for (const p of state.plots) if (p.pop > 0) p.pop = shot ? 0 : Math.max(0, p.pop - dt * 1.8);
  }
  tickMusic();

  const scale = canvas.width / VIEW.width;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = '#2f4a2f';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const hover = hoverInfo();
  ctx.save();
  if (fx.shake > 0) ctx.translate(Math.sin(time * 90) * 3 * (fx.shake / 0.18), 0);
  drawGarden(ctx, state, time, hover.plot);
  if (state.phase !== PHASE_TITLE && state.weather[state.day] === 'rain' && state.phase === PHASE_DAY) drawRain(ctx, time, LAYOUT.garden);
  ctx.restore();
  drawCalendar(ctx, state);
  drawPouch(ctx, state, hover.id);
  drawShed(ctx, state, hover.id);
  drawTicker(ctx, hover.text && !game.holdPour ? hover.text : state.message);
  drawEffects(ctx, fx);
  if (state.phase === PHASE_DAY) drawDaylight(ctx, state.energy / RULES.energyPerDay);
  if (state.phase === PHASE_DAY && pointer.inside && !overUi()) drawHeldTool(ctx, state, pointer.x, pointer.y, game.pour, time);
  if (game.dawn > 0) {
    // Morning breaks: the night's blue lifts through a warm glow.
    game.dawn = Math.max(0, game.dawn - dt * 0.9);
    const k = game.dawn;
    ctx.fillStyle = `rgba(29,35,64,${Math.max(0, k - 0.5) * 1.4})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = `rgba(255,214,150,${Math.sin(k * Math.PI) * 0.35})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
  if (state.phase === PHASE_TITLE) drawTitle(ctx, time, game.saved);
  if (state.phase === PHASE_NIGHT) drawNight(ctx, state, game.nightK, time);
  if (state.phase === PHASE_END) drawSeasonEnd(ctx, state, time);
  canvas.style.cursor = state.phase === PHASE_DAY && pointer.inside && !overUi() ? 'none' : 'default';

  if (state.message !== lastStatus) {
    lastStatus = state.message;
    status.textContent = state.message;
  }
  frames += 1;
  if (shot && frames === 12) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.__dewfall = { state, game, pointer, PLOT };
