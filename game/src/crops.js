// The five crops of Dewfall Plots and how each grows. A crop's growth counts wet nights; its stage
// (seed, sprout, leafy, budding, ripe) is read from that count, so every plant can be drawn at a
// glance. They pay off on different schedules: quick cheap roots, a slow lantern squash for the
// last fair, and a bean vine that keeps giving.

export const STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Budding', 'Ripe'];

/**
 * days: wet nights from seed to ripe. regrow: nights from one picking to the next (vines only).
 * thirst: lowest moisture the crop needs at night to grow. hardy: extra dry nights it survives.
 */
export const CROPS = {
  blushroot: {
    id: 'blushroot', name: 'Blushroot', key: '1', seedCost: 4, price: 11, days: 3, yield: 1,
    thirst: 1, hardy: 0, regrow: 0, colour: '#e0506f', note: 'Quick pink root. Fair on day 7.',
  },
  butterleaf: {
    id: 'butterleaf', name: 'Butterleaf', key: '2', seedCost: 7, price: 20, days: 5, yield: 1,
    thirst: 1, hardy: 0, regrow: 0, colour: '#9fd66b', note: 'Soft green head. Fair on day 14.',
  },
  twinepod: {
    id: 'twinepod', name: 'Twinepod', key: '3', seedCost: 14, price: 9, days: 6, yield: 2,
    thirst: 1, hardy: 0, regrow: 3, colour: '#6cbf4f', note: 'Bean vine. Picks again every 3 days.',
  },
  cinderchili: {
    id: 'cinderchili', name: 'Cinderchili', key: '4', seedCost: 12, price: 34, days: 8, yield: 1,
    thirst: 1, hardy: 2, regrow: 0, colour: '#e5482f', note: 'Shrugs off drought. Fair on day 21.',
  },
  lanternsquash: {
    id: 'lanternsquash', name: 'Lantern Squash', key: '5', seedCost: 24, price: 95, days: 12, yield: 1,
    thirst: 2, hardy: 0, regrow: 0, colour: '#f08a24', note: 'Thirsty and slow. Fair on day 28.',
  },
};

export const CROP_ORDER = ['blushroot', 'butterleaf', 'twinepod', 'cinderchili', 'lanternsquash'];

/** A newly sown crop. */
export function sowCrop(kind) {
  return { kind, growth: 0, dry: 0, wilted: false, dead: false, picks: 0, sinceRipe: 0 };
}

/** Stage 0..4 of a crop from its growth (a picked vine drops back to budding until its pods refill). */
export function stageOf(crop) {
  const def = CROPS[crop.kind];
  if (crop.picks > 0) return crop.growth >= def.days ? 4 : 3;
  const f = crop.growth / def.days;
  if (f >= 1) return 4;
  if (f >= 0.66) return 3;
  if (f >= 0.3) return 2;
  if (crop.growth >= 1) return 1;
  return 0;
}

/** True when the crop can be picked now. */
export function isRipe(crop) {
  return !crop.dead && stageOf(crop) === 4;
}

/** Nights left until ripe, with enough water every night. */
export function nightsToRipe(crop) {
  return Math.max(0, CROPS[crop.kind].days - crop.growth);
}
