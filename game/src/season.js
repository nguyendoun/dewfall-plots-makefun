// A whole season's state and the turn of each day: a new game, ending a day (the night's growth,
// the report, the morning's weather) and the season's end with its ledger.
import { RULES } from './config.js';
import { CROP_ORDER } from './crops.js';
import { makeSeasonWeather } from './calendar.js';
import { createPlots, growOvernight, rainOn } from './garden.js';

export const PHASE_TITLE = 'title';
export const PHASE_DAY = 'day';
export const PHASE_NIGHT = 'night';
export const PHASE_END = 'end';

export function newSeason(seed = 1) {
  const seeds = {};
  const basket = {};
  const ledgerBy = {};
  for (const id of CROP_ORDER) {
    seeds[id] = 0;
    basket[id] = 0;
    ledgerBy[id] = { n: 0, coins: 0 };
  }
  seeds.blushroot = 6;
  seeds.butterleaf = 3;
  seeds.twinepod = 1;
  return {
    seed,
    day: 1,
    phase: PHASE_TITLE,
    weather: makeSeasonWeather(seed),
    plots: createPlots(),
    energy: RULES.energyPerDay,
    water: RULES.canCapacity,
    coins: RULES.startCoins,
    earned: 0,
    seeds,
    basket,
    ledgerBy,
    compost: 3,
    scraps: 0,
    tool: 'seed',
    seedKind: 'blushroot',
    report: null,
    sales: [],
    harvested: 0,
    message: 'Morning, gardener! Sow a seed, water it, and sleep to let it grow.',
  };
}

/** Puts the season into its first morning. */
export function beginSeason(state) {
  state.phase = PHASE_DAY;
  if (state.weather[state.day] === 'rain') rainOn(state.plots);
}

/** Ends today: the night's growth, then the report shown until the player wakes. */
export function endDay(state) {
  const today = state.day;
  const report = growOvernight(state.plots, state.weather[today]);
  report.day = today;
  report.earned = state.sales.reduce((s, x) => s + x.coins, 0);
  report.tomorrow = state.weather[today + 1] ?? null;
  report.last = today >= RULES.seasonDays;
  state.report = report;
  state.sales = [];
  state.phase = PHASE_NIGHT;
  state.message = report.grew > 0 ? 'The garden sleeps, and grows in the dark.' : 'A quiet night over the beds.';
  return report;
}

/** Wakes to the next day, or closes the season after its last night. */
export function wakeUp(state) {
  if (state.report && state.report.last) {
    state.phase = PHASE_END;
    return;
  }
  state.day += 1;
  state.energy = RULES.energyPerDay;
  state.phase = PHASE_DAY;
  if (state.weather[state.day] === 'rain') {
    rainOn(state.plots);
    state.message = 'Rain overnight! Every bed is soaked; the can can rest today.';
  } else if (state.weather[state.day] === 'heat') {
    state.message = 'A heatwave: soil dries twice as fast tonight. Water deep.';
  } else {
    state.message = `Day ${state.day}. The beds are waiting.`;
  }
}

/** The season's ledger: earnings against the goal, and the title it earns. */
export function seasonResult(state) {
  const ratio = state.earned / RULES.goal;
  let title = 'Weekend Weeder';
  if (ratio >= 1.3) title = 'Keeper of the Golden Trowel';
  else if (ratio >= 1) title = 'Master of Dewfall';
  else if (ratio >= 0.6) title = 'Green Thumb';
  else if (ratio >= 0.3) title = 'Hopeful Sprout';
  return { earned: state.earned, goal: RULES.goal, ratio, title, harvested: state.harvested };
}
