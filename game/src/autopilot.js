// A sensible gardener that plays the real rules, used for the screenshot scenes (and to check the
// season's balance): each morning it picks what is ripe, sells what no fair is waiting for, buys
// seed for the fair it can still reach, sows, feeds tired soil and waters the thirstiest plots
// until its energy runs out, then sleeps.
import { RULES } from './config.js';
import { CROPS, isRipe } from './crops.js';
import { FAIRS } from './calendar.js';
import { buySeed, compostPlot, clearPlot, harvestPlot, refillCan, sellCrop, sowPlot, waterPlot } from './actions.js';
import { beginSeason, endDay, PHASE_DAY, PHASE_TITLE, wakeUp } from './season.js';

/** What to sow on a given day: aim each crop at a fair it can reach, with fillers between. */
function seedPlanFor(day) {
  const plan = [];
  for (const f of FAIRS) {
    const def = CROPS[f.crop];
    const sowBy = f.day - def.days - 1;
    if (day <= sowBy && day >= sowBy - 5) plan.push(f.crop);
  }
  if (day <= 4) plan.push('twinepod');
  if (day <= 22) plan.push('blushroot', 'butterleaf');
  else if (day <= RULES.seasonDays - CROPS.blushroot.days) plan.push('blushroot');
  return plan;
}

function holdFor(day, crop) {
  const fair = FAIRS.find((f) => f.crop === crop && f.day >= day);
  return fair && fair.day - day <= 6 && fair.day !== day;
}

/** A ripe crop whose fair is a night or two away stays in the ground (watered) until then. */
function waitInGround(day, crop) {
  const fair = FAIRS.find((f) => f.crop === crop && f.day > day);
  return Boolean(fair && fair.day - day <= 2 && CROPS[crop].regrow === 0);
}

/** Plays one day: returns the events it caused (the last ones are used by the shots). */
export function playDay(state) {
  const events = [];
  const act = (ev) => {
    if (ev.ok) events.push(ev);
    return ev.ok;
  };
  for (const p of state.plots) {
    if (p.crop && p.crop.dead) act(clearPlot(state, p));
    else if (p.crop && isRipe(p.crop) && !waitInGround(state.day, p.crop.kind)) act(harvestPlot(state, p));
  }
  for (const id of Object.keys(state.basket)) if (!holdFor(state.day, id)) act(sellCrop(state, id));
  const plan = seedPlanFor(state.day);
  const empty = state.plots.filter((p) => !p.crop);
  let need = Math.max(0, empty.length - plan.reduce((s, id) => s + state.seeds[id], 0));
  let guard = 0;
  while (need > 0 && plan.length && guard < 60) {
    const id = plan[guard % plan.length];
    guard += 1;
    if (state.coins - CROPS[id].seedCost < 8) continue;
    if (act(buySeed(state, id))) need -= 1;
  }
  for (const p of empty) {
    const id = plan.find((k) => state.seeds[k] > 0) ?? Object.keys(state.seeds).find((k) => state.seeds[k] > 0);
    if (!id || state.energy < 6) break;
    state.seedKind = id;
    act(sowPlot(state, p));
  }
  for (const p of state.plots) {
    if (state.compost <= 0 || state.energy < 8) break;
    if (p.crop && p.fertility <= 1) act(compostPlot(state, p));
  }
  const needs = state.plots
    .filter((p) => p.crop && !p.crop.dead && p.moisture < RULES.maxMoisture)
    .sort((a, b) => (a.moisture - CROPS[a.crop.kind].thirst) - (b.moisture - CROPS[b.crop.kind].thirst));
  for (const p of needs) {
    if (state.energy <= 0) break;
    if (state.water <= 0) refillCan(state);
    act(waterPlot(state, p));
  }
  return events;
}

/** Plays from the first morning until the morning of `day` (the day is begun, not played). */
export function playUntil(state, day) {
  if (state.phase === PHASE_TITLE) beginSeason(state);
  while (state.phase === PHASE_DAY && state.day < day) {
    playDay(state);
    endDay(state);
    wakeUp(state);
  }
  return state;
}
