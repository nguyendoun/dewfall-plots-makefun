// Keeps the season in the browser's localStorage, written each morning, so closing the tab never
// loses the garden. The title screen offers to continue it.

const KEY = 'dewfall-plots-season-v1';
const KEPT = ['seed', 'day', 'weather', 'plots', 'energy', 'water', 'coins', 'earned', 'seeds', 'basket', 'ledgerBy', 'compost', 'scraps', 'tool', 'seedKind', 'harvested'];

export function saveSeason(state) {
  try {
    const data = {};
    for (const k of KEPT) data[k] = state[k];
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage may be off (private mode); the game plays on without it.
  }
}

/** The saved season, or null when there is none (or it does not read). */
export function loadSeason() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    return Array.isArray(data.plots) && data.day >= 1 ? data : null;
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
