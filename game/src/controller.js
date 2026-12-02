// The game's commands, shared by the mouse, the keyboard and the screenshot autopilot: pick a tool
// or seed, click a point on the screen, sleep, wake. Each command runs the rule in actions.js or
// season.js and hands the event to the effects and the sound.
import { CROPS, CROP_ORDER } from './crops.js';
import { LAYOUT } from './config.js';
import { buySeed, refillCan, sellBasket, sellCrop, useToolOn } from './actions.js';
import { effectFor } from './effects.js';
import { plotAt } from './garden.js';
import { basketCells, inside, SELL_BUTTON, SLEEP_BUTTON, seedRows, toolButtons } from './layout.js';
import { beginSeason, endDay, newSeason, PHASE_DAY, PHASE_END, PHASE_NIGHT, PHASE_TITLE, wakeUp } from './season.js';
import { playFor } from './audio.js';

export function createController(state, fx) {
  const game = { state, fx, pour: 0, nightK: 0, dawn: 0, lastEvent: null };

  function answer(ev) {
    game.lastEvent = ev;
    effectFor(fx, ev);
    playFor(ev.kind);
    game.state.message = ev.text;
    if (ev.kind === 'water') game.pour = 1;
  }

  game.selectTool = (tool) => {
    game.state.tool = tool;
  };

  game.selectSeed = (id) => {
    game.state.seedKind = id;
    game.state.tool = 'seed';
    game.state.message = `${CROPS[id].name}: ${CROPS[id].note}`;
  };

  game.sleep = () => {
    if (game.state.phase !== PHASE_DAY) return;
    endDay(game.state);
    game.nightK = 0;
    playFor('night');
  };

  game.wake = () => {
    if (game.state.phase !== PHASE_NIGHT) return;
    wakeUp(game.state);
    game.dawn = 1;
    playFor('dawn');
  };

  game.start = () => {
    if (game.state.phase === PHASE_TITLE) beginSeason(game.state);
    else if (game.state.phase === PHASE_END) {
      const fresh = newSeason(game.state.seed + 1);
      Object.assign(game.state, fresh);
      beginSeason(game.state);
    }
  };

  /** Advance past whatever screen is up (title, night, end), as Enter does. */
  game.proceed = () => {
    const ph = game.state.phase;
    if (ph === PHASE_TITLE || ph === PHASE_END) game.start();
    else if (ph === PHASE_NIGHT) game.wake();
    else game.sleep();
  };

  /** A click at a logical screen point. */
  game.clickAt = (x, y) => {
    const s = game.state;
    if (s.phase !== PHASE_DAY) {
      if (s.phase === PHASE_NIGHT && game.nightK < 0.9) return;
      game.proceed();
      return;
    }
    const plot = plotAt(s.plots, x, y);
    if (plot) {
      answer(useToolOn(s, plot));
      return;
    }
    const w = LAYOUT.well;
    if (Math.hypot(x - w.x, y - w.y) < w.r + 16) {
      answer(refillCan(s));
      return;
    }
    for (const b of toolButtons()) if (inside(b, x, y)) return game.selectTool(b.id);
    for (const row of seedRows()) {
      if (inside(row.buy, x, y)) {
        const ev = buySeed(s, row.id);
        ev.x = row.buy.x;
        ev.y = row.buy.y;
        answer(ev);
        return;
      }
      if (inside(row, x, y)) return game.selectSeed(row.id);
    }
    for (const c of basketCells()) if (inside(c, x, y)) return answer(sellCrop(s, c.id));
    if (inside(SELL_BUTTON, x, y)) return answer(sellBasket(s));
    if (inside(SLEEP_BUTTON, x, y)) return game.sleep();
    const comp = LAYOUT.compost;
    if (inside(comp, x, y)) return game.selectTool('compost');
    return undefined;
  };

  game.refill = () => answer(refillCan(game.state));
  game.sell = () => answer(sellBasket(game.state));
  game.seedByIndex = (i) => {
    if (CROP_ORDER[i]) game.selectSeed(CROP_ORDER[i]);
  };

  return game;
}
