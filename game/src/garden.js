// The six raised beds and their plots: where each plot sits on screen, and what a night does to
// it. Moisture and soil richness live on the plot, not the plant, so they carry from day to day and
// from one crop to the next.
import { LAYOUT, PLOT, RULES } from './config.js';
import { CROPS, isRipe, stageOf } from './crops.js';
import { WEATHER } from './calendar.js';

/** Every plot of every bed, with its screen rectangle. */
export function createPlots() {
  const b = LAYOUT.beds;
  const plots = [];
  for (let bed = 0; bed < b.cols * b.rows; bed += 1) {
    const bx = b.left + (bed % b.cols) * (b.plotCols * PLOT + b.gapX);
    const by = b.top + Math.floor(bed / b.cols) * (b.plotRows * PLOT + b.gapY);
    for (let row = 0; row < b.plotRows; row += 1) {
      for (let col = 0; col < b.plotCols; col += 1) {
        plots.push({
          id: plots.length, bed, col, row,
          x: bx + col * PLOT, y: by + row * PLOT,
          moisture: 1, fertility: 2, crop: null, splash: 0, pop: 0,
        });
      }
    }
  }
  return plots;
}

/** The screen rectangle of each bed (for drawing the wooden frame). */
export function bedRects() {
  const b = LAYOUT.beds;
  const rects = [];
  for (let bed = 0; bed < b.cols * b.rows; bed += 1) {
    rects.push({
      x: b.left + (bed % b.cols) * (b.plotCols * PLOT + b.gapX),
      y: b.top + Math.floor(bed / b.cols) * (b.plotRows * PLOT + b.gapY),
      w: b.plotCols * PLOT,
      h: b.plotRows * PLOT,
    });
  }
  return rects;
}

/** The plot under a screen point, or null. */
export function plotAt(plots, x, y) {
  for (const p of plots) {
    if (x >= p.x && x < p.x + PLOT && y >= p.y && y < p.y + PLOT) return p;
  }
  return null;
}

/**
 * One night in the garden after a day of `weather`: each plant grows if its plot holds the water it
 * needs, rich soil helping and poor soil slowing it; thirsty ones wilt, then wither. Then the soil
 * dries by the day's weather. Returns what happened, for the end-of-day report.
 */
export function growOvernight(plots, weather) {
  const report = { grew: 0, ripened: [], wilted: 0, died: [], thirsty: 0 };
  for (const p of plots) {
    const crop = p.crop;
    if (crop && !crop.dead) {
      const def = CROPS[crop.kind];
      const wasRipe = isRipe(crop);
      if (p.moisture >= def.thirst) {
        if (!wasRipe) {
          crop.growth = Math.min(def.days, crop.growth + (p.fertility === 0 ? 0.5 : 1));
          report.grew += 1;
          p.pop = 1;
          if (isRipe(crop)) report.ripened.push(def.name);
        } else {
          crop.sinceRipe += 1;
        }
        crop.dry = 0;
        crop.wilted = false;
      } else {
        crop.dry += 1;
        if (crop.dry >= RULES.dryNightsToDie + def.hardy) {
          crop.dead = true;
          crop.wilted = false;
          report.died.push(def.name);
        } else if (crop.dry >= RULES.dryNightsToWilt + def.hardy) {
          crop.wilted = true;
          report.wilted += 1;
        }
      }
    }
    const dry = WEATHER[weather].dry;
    p.moisture = Math.max(0, Math.min(RULES.maxMoisture, p.moisture - Math.max(1, dry)));
    p.splash = 0;
  }
  return report;
}

/** Morning rain soaks every plot. */
export function rainOn(plots) {
  for (const p of plots) p.moisture = RULES.maxMoisture;
}

/** Plots whose plant will go thirsty tonight unless watered. */
export function thirstyPlots(plots) {
  return plots.filter((p) => p.crop && !p.crop.dead && !isRipe(p.crop) && p.moisture < CROPS[p.crop.kind].thirst);
}

/** How many plots hold a plant at each stage, for the screenshot autopilot and the report. */
export function stageCounts(plots) {
  const counts = [0, 0, 0, 0, 0];
  for (const p of plots) if (p.crop && !p.crop.dead) counts[stageOf(p.crop)] += 1;
  return counts;
}
