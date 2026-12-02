// The season's calendar: 28 days of weather drawn from the seed, and the four market fairs where
// one crop sells for double. The forecast shows three days ahead; the fairs are known from day one,
// so the player can plan what to sow for which fair.
import { RULES } from './config.js';
import { makeRandom } from './random.js';

export const WEATHER = {
  sun: { id: 'sun', name: 'Sunny', dry: 1 },
  cloud: { id: 'cloud', name: 'Overcast', dry: 0 },
  rain: { id: 'rain', name: 'Rain', dry: -3 },
  heat: { id: 'heat', name: 'Heatwave', dry: 2 },
};

/** Fair days and the crop each one pays double for. */
export const FAIRS = [
  { day: 7, crop: 'blushroot', name: 'Rootday Fair' },
  { day: 14, crop: 'butterleaf', name: 'Greens Fair' },
  { day: 21, crop: 'cinderchili', name: 'Ember Fair' },
  { day: 28, crop: 'lanternsquash', name: 'Lantern Fair' },
];

export const FAIR_MULTIPLIER = 2;

/** The season's weather, index 1..seasonDays. Rain every few days, a hot spell in the third week. */
export function makeSeasonWeather(seed) {
  const rnd = makeRandom(seed * 7919 + 13);
  const days = [null];
  let sinceRain = 0;
  for (let d = 1; d <= RULES.seasonDays; d += 1) {
    let w;
    const roll = rnd();
    if (d === 1) w = 'sun';
    else if (sinceRain >= 4 && roll < 0.7) w = 'rain';
    else if (d >= 15 && d <= 22 && roll < 0.35) w = 'heat';
    else if (roll < 0.2) w = 'rain';
    else if (roll < 0.45) w = 'cloud';
    else w = 'sun';
    sinceRain = w === 'rain' ? 0 : sinceRain + 1;
    days.push(w);
  }
  return days;
}

export function fairOn(day) {
  return FAIRS.find((f) => f.day === day) ?? null;
}

/** The next fair on or after `day`. */
export function nextFair(day) {
  return FAIRS.find((f) => f.day >= day) ?? null;
}

/** What one of `crop` sells for at the stall on `day`. */
export function priceOn(day, crop, basePrice) {
  const fair = fairOn(day);
  return fair && fair.crop === crop ? basePrice * FAIR_MULTIPLIER : basePrice;
}

/** True when the weather of `day` is shown: past days, today and the three-day forecast. */
export function isForecast(today, day) {
  return day <= today + 3;
}

/** The season's name for a day: four weeks, each with its own name. */
export function weekName(day) {
  return ['Thaw Week', 'Sprouting Week', 'High Sun Week', 'Lantern Week'][Math.min(3, Math.floor((day - 1) / 7))];
}
