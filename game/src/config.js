// Fixed numbers of Dewfall Plots: the logical screen, where every panel sits, the palette and the
// rules of a season. Everything else reads from here so the look and the balance live in one file.

/** The game draws on a 1280 x 720 logical canvas and scales it to the window. */
export const VIEW = { width: 1280, height: 720 };

/** Size of one plot (a square of soil in a bed), in logical pixels. */
export const PLOT = 78;

/** Screen areas: the calendar across the top, the pouch on the left, tools on the right, the garden between. */
export const LAYOUT = {
  calendar: { x: 0, y: 0, w: 1280, h: 92 },
  pouch: { x: 12, y: 104, w: 214, h: 604 },
  shed: { x: 1054, y: 104, w: 214, h: 604 },
  garden: { x: 238, y: 104, w: 804, h: 556 },
  ticker: { x: 238, y: 668, w: 804, h: 40 },
  /** The six raised beds: three across, two down, each 3 x 2 plots. */
  beds: { cols: 3, rows: 2, plotCols: 3, plotRows: 2, gapX: 30, gapY: 64, top: 160, left: 264 },
  well: { x: 958, y: 600, r: 34 },
  compost: { x: 262, y: 586, w: 80, h: 46 },
};

/** Dewfall's own colours: loam, sage, parchment and lantern gold. */
export const PALETTE = {
  grassA: '#86ab5c',
  grassB: '#7a9f52',
  grassDark: '#5f8443',
  path: '#d9c49a',
  pathEdge: '#bba57a',
  soilDry: '#a9774c',
  soilDamp: '#8a5d3c',
  soilWet: '#5d3c27',
  soilRich: '#3f2a1d',
  plank: '#c98f55',
  plankDark: '#8b5a32',
  plankLight: '#e2b27a',
  paper: '#f7eed6',
  paperDark: '#eadbb5',
  paperEdge: '#c9b07e',
  ink: '#3a2a20',
  inkSoft: '#7a6450',
  teal: '#2e8c7f',
  tealDark: '#1f6359',
  gold: '#f0b437',
  rose: '#d65a6c',
  sky: '#9fd3e6',
  water: '#4aa3d8',
  waterDark: '#2c6f9e',
  leaf: '#5aa04a',
  leafDark: '#3c7a35',
  leafLight: '#8fcc63',
  night: '#1d2340',
};

/** The rules of one season. */
export const RULES = {
  seasonDays: 28,
  energyPerDay: 36,
  canCapacity: 10,
  startCoins: 50,
  /** Coins the season ledger asks for: reach it by the last night to earn the Golden Trowel. */
  goal: 4000,
  /** Moisture a plot holds, 0 (dust) to 3 (soaked); watering adds 2, a sunny night takes 1, a hot one 2. */
  maxMoisture: 3,
  waterPerPour: 2,
  /** Soil richness 0..3: every harvest spends 1, a scoop of compost gives 2. Rich soil yields more. */
  maxFertility: 3,
  compostPerScoop: 2,
  /** Nights a thirsty plant survives with dry soil before it withers. */
  dryNightsToWilt: 1,
  dryNightsToDie: 3,
  /** Energy each action costs. */
  cost: { plant: 1, water: 1, harvest: 1, compost: 1, clear: 1, refill: 0 },
};

/** Keys: tool by number row letters, seeds by 1-5, Enter or N to sleep. */
export const KEYS = {
  tools: { q: 'seed', w: 'can', e: 'hand', r: 'compost' },
  sleep: ['Enter', 'n', 'N'],
  sell: ['s', 'S'],
  refill: ['f', 'F'],
  mute: ['m', 'M'],
};
