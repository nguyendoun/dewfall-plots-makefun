// The screenshot scenes behind ?shot=garden|night|fair|end. Each plays the real season forward
// with the autopilot from a fixed seed, then sets the pointer and the held tool for the frame, so
// a screenshot is what that day of a real season looks like.
import { LAYOUT, PLOT } from './config.js';
import { CROPS, isRipe, stageOf } from './crops.js';
import { playDay, playUntil } from './autopilot.js';
import { endDay, PHASE_END, wakeUp } from './season.js';
import { RULES } from './config.js';

function plotWhere(state, test) {
  return state.plots.find(test) ?? state.plots[0];
}

/** Sets up `game` for the named scene; returns where the pointer should rest. */
export function setupShot(name, game) {
  const s = game.state;
  if (name === 'garden') {
    playUntil(s, 19);
    // A morning's work in progress: the can over the middle bed, mid-pour.
    s.tool = 'can';
    s.water = 7;
    s.energy = 27;
    const target = plotWhere(s, (p) => p.crop && !isRipe(p.crop) && stageOf(p.crop) >= 2 && p.bed === 4 && p.row === 0)
      ?? plotWhere(s, (p) => p.bed === 4);
    target.moisture = Math.min(target.moisture, 1);
    game.clickAt(target.x + PLOT / 2, target.y + PLOT / 2);
    s.message = `Watering the ${target.crop ? CROPS[target.crop.kind].name : 'empty plot'}: wet soil carries into tomorrow. A heatwave is coming!`;
    return { x: target.x + PLOT / 2, y: target.y + PLOT / 2, pour: 1 };
  }
  if (name === 'night') {
    playUntil(s, 10);
    playDay(s);
    endDay(s);
    game.nightK = 1;
    return { x: 640, y: 380, pour: 0 };
  }
  if (name === 'fair') {
    playUntil(s, 21);
    s.tool = 'hand';
    const ripe = s.plots.filter((p) => p.crop && isRipe(p.crop));
    const first = ripe.find((p) => p.crop.kind === 'cinderchili') ?? ripe[0];
    for (const p of ripe.slice(0, 3)) if (p !== first) game.clickAt(p.x + PLOT / 2, p.y + PLOT / 2);
    if (first) game.clickAt(first.x + PLOT / 2, first.y + PLOT / 2);
    const at = first ?? s.plots[4];
    return { x: at.x + PLOT / 2 + 6, y: at.y + PLOT / 2 + 4, pour: 0 };
  }
  if (name === 'end') {
    playUntil(s, RULES.seasonDays);
    playDay(s);
    endDay(s);
    wakeUp(s);
    return { x: 640, y: 700, pour: 0 };
  }
  return null;
}

export const SHOT_NAMES = ['garden', 'night', 'fair', 'end'];
export { PHASE_END, CROPS, LAYOUT };
