// Dev tool: plays whole seasons with the autopilot for several seeds and prints the ledger, so the
// goal and prices can be tuned.   node dev/balance.mjs
import { newSeason, seasonResult } from '../game/src/season.js';
import { playUntil, playDay } from '../game/src/autopilot.js';
import { endDay } from '../game/src/season.js';
import { stageCounts } from '../game/src/garden.js';

for (let seed = 1; seed <= 6; seed += 1) {
  const s = newSeason(seed);
  const line = [];
  for (const d of [7, 14, 21]) {
    playUntil(s, d);
    line.push(`d${d}:${s.earned}/${s.coins}c stages ${stageCounts(s.plots).join(',')}`);
  }
  playUntil(s, 28);
  playDay(s);
  endDay(s);
  const r = seasonResult(s);
  console.log(`seed ${seed}: ${line.join(' | ')} | final ${r.earned} ${r.title} picked ${r.harvested} weather ${s.weather.slice(1).map((w) => w[0]).join('')}`);
}
