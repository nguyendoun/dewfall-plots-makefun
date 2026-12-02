// What the gardener's hands do: sow, water, pick, compost, clear, refill the can, sell the basket
// and buy seed. Each returns an event ({ ok, kind, text, ... }) that the effects and sounds answer
// at once; a refusal says why, so a click is never silent.
import { RULES } from './config.js';
import { CROPS, CROP_ORDER, isRipe, sowCrop } from './crops.js';
import { priceOn } from './calendar.js';

function refuse(text) {
  return { ok: false, kind: 'refuse', text };
}

function spend(state, what) {
  const cost = RULES.cost[what];
  if (state.energy < cost) return false;
  state.energy -= cost;
  return true;
}

/** Use the held tool on a plot: the one entry point for a click on the beds. */
export function useToolOn(state, plot) {
  const crop = plot.crop;
  if (state.tool === 'can') return waterPlot(state, plot);
  if (state.tool === 'compost') return compostPlot(state, plot);
  if (state.tool === 'hand' || (crop && (isRipe(crop) || crop.dead))) {
    if (!crop) return refuse('Nothing growing here yet.');
    if (crop.dead) return clearPlot(state, plot);
    return harvestPlot(state, plot);
  }
  return sowPlot(state, plot);
}

export function sowPlot(state, plot) {
  const kind = state.seedKind;
  if (plot.crop) return refuse('This plot is already growing something.');
  if (state.seeds[kind] <= 0) return refuse(`Out of ${CROPS[kind].name} seed. Buy more in the pouch.`);
  if (!spend(state, 'plant')) return refuse('Too tired. Sleep to end the day.');
  state.seeds[kind] -= 1;
  plot.crop = sowCrop(kind);
  return { ok: true, kind: 'sow', plot, crop: kind, text: `Sowed ${CROPS[kind].name}.` };
}

export function waterPlot(state, plot) {
  if (state.water <= 0) return refuse('The can is empty. Refill it at the well (F).');
  if (plot.moisture >= RULES.maxMoisture) return refuse('Already soaked.');
  if (!spend(state, 'water')) return refuse('Too tired. Sleep to end the day.');
  state.water -= 1;
  plot.moisture = Math.min(RULES.maxMoisture, plot.moisture + RULES.waterPerPour);
  plot.splash = 1;
  if (plot.crop) plot.crop.wilted = false;
  return { ok: true, kind: 'water', plot, text: 'Splash.' };
}

export function harvestPlot(state, plot) {
  const crop = plot.crop;
  if (!isRipe(crop)) return refuse(`${CROPS[crop.kind].name} needs more nights.`);
  if (!spend(state, 'harvest')) return refuse('Too tired. Sleep to end the day.');
  const def = CROPS[crop.kind];
  const amount = def.yield + (plot.fertility >= RULES.maxFertility ? 1 : 0);
  state.basket[crop.kind] += amount;
  state.harvested += amount;
  plot.fertility = Math.max(0, plot.fertility - 1);
  addScraps(state, 1);
  if (def.regrow > 0) {
    crop.growth = def.days - def.regrow;
    crop.picks += 1;
  } else {
    plot.crop = null;
  }
  return { ok: true, kind: 'harvest', plot, crop: def.id, amount, text: `+${amount} ${def.name}` };
}

export function clearPlot(state, plot) {
  if (!spend(state, 'clear')) return refuse('Too tired. Sleep to end the day.');
  plot.crop = null;
  addScraps(state, 2);
  return { ok: true, kind: 'clear', plot, text: 'Cleared. The bin takes it.' };
}

export function compostPlot(state, plot) {
  if (state.compost <= 0) return refuse('The compost bin is empty. Harvests feed it.');
  if (plot.fertility >= RULES.maxFertility) return refuse('This soil is already rich.');
  if (!spend(state, 'compost')) return refuse('Too tired. Sleep to end the day.');
  state.compost -= 1;
  plot.fertility = Math.min(RULES.maxFertility, plot.fertility + RULES.compostPerScoop);
  return { ok: true, kind: 'compost', plot, text: 'Soil enriched.' };
}

function addScraps(state, n) {
  state.scraps += n;
  while (state.scraps >= 3) {
    state.scraps -= 3;
    state.compost += 1;
  }
}

export function refillCan(state) {
  if (state.water >= RULES.canCapacity) return refuse('The can is already full.');
  state.water = RULES.canCapacity;
  return { ok: true, kind: 'refill', text: 'Can filled at the well.' };
}

/** Notes a sale for today's report and the season's ledger by crop. */
function record(state, id, n, coins) {
  state.sales.push({ crop: id, n, coins });
  const book = state.ledgerBy[id];
  book.n += n;
  book.coins += coins;
}

/** Sells the whole basket at today's prices (double for the fair's crop). */
export function sellBasket(state) {
  let coins = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = state.basket[id];
    if (n <= 0) continue;
    const each = priceOn(state.day, id, CROPS[id].price);
    coins += n * each;
    count += n;
    record(state, id, n, n * each);
    state.basket[id] = 0;
  }
  if (count === 0) return refuse('The basket is empty.');
  state.coins += coins;
  state.earned += coins;
  return { ok: true, kind: 'sell', coins, text: `Sold ${count} for ${coins} coins.` };
}

/** Sells only one crop from the basket (so the rest can wait for its fair). */
export function sellCrop(state, id) {
  const n = state.basket[id];
  if (n <= 0) return refuse(`No ${CROPS[id].name} in the basket.`);
  const each = priceOn(state.day, id, CROPS[id].price);
  state.basket[id] = 0;
  state.coins += n * each;
  state.earned += n * each;
  record(state, id, n, n * each);
  return { ok: true, kind: 'sell', coins: n * each, text: `Sold ${n} ${CROPS[id].name} for ${n * each}.` };
}

export function buySeed(state, id) {
  const cost = CROPS[id].seedCost;
  if (state.coins < cost) return refuse(`${CROPS[id].name} seed costs ${cost} coins.`);
  state.coins -= cost;
  state.seeds[id] += 1;
  return { ok: true, kind: 'buy', crop: id, text: `Bought ${CROPS[id].name} seed.` };
}
