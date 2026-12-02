// The screenshot scenes behind ?shot=garden|night|fair|end. Each plays the real season forward
// with the autopilot from a fixed seed, then sets the pointer and the held tool for the frame, so
// a screenshot is what that day of a real season looks like.
import { PLOT } from './config.js';
import { CROPS, isRipe, stageOf } from './crops.js';
import { playDay, playUntil } from './autopilot.js';
import { buySeed } from './actions.js';
import { endDay, wakeUp } from './season.js';
import { RULES } from './config.js';

/** Sets up `game` for the named scene; returns where the pointer should rest. */
export function setupShot(name, game) {
  const s = game.state;
  if (name === 'garden') {
    playUntil(s, 19);
    // A morning's work in progress: a few picks, seed bought for the last fair, and the can
    // over a lower bed, mid-pour.
    const ripe = s.plots.filter((p) => p.crop && isRipe(p.crop) && p.crop.kind !== 'cinderchili');
    for (const p of ripe.slice(0, 2)) {
      s.tool = 'hand';
      game.clickAt(p.x + PLOT / 2, p.y + PLOT / 2);
    }
    for (const [id, n] of [['blushroot', 4], ['butterleaf', 3], ['twinepod', 1], ['lanternsquash', 2]]) {
      for (let i = 0; i < n; i += 1) buySeed(s, id);
    }
    // Only the pour's own feedback stays on screen.
    game.fx.floaters.length = 0;
    game.fx.flyers.length = 0;
    game.fx.parts.length = 0;
    s.tool = 'can';
    s.water = 7;
    s.energy = 27;
    const lower = s.plots.filter((p) => p.bed >= 3 && p.crop && !p.crop.dead && !isRipe(p.crop));
    const target = lower.find((p) => stageOf(p.crop) >= 2 && stageOf(p.crop) < 4 && p.bed === 4)
      ?? lower.find((p) => stageOf(p.crop) >= 2) ?? lower[0] ?? s.plots[25];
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
    // The Lantern Fair: squash picked for double, one flying to the basket.
    playUntil(s, RULES.seasonDays);
    s.tool = 'hand';
    const ripe = s.plots.filter((p) => p.crop && isRipe(p.crop));
    const squash = ripe.filter((p) => p.crop.kind === 'lanternsquash');
    const pick = squash.find((p) => p.bed === 4) ?? squash[0] ?? ripe[0];
    for (const p of squash.filter((q) => q !== pick).slice(0, 2)) game.clickAt(p.x + PLOT / 2, p.y + PLOT / 2);
    game.fx.floaters.length = 0;
    game.fx.flyers.length = 0;
    if (pick) game.clickAt(pick.x + PLOT / 2, pick.y + PLOT / 2);
    for (const f of game.fx.flyers) f.dur = 1.1;
    const at = pick ?? s.plots[4];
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
