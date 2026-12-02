# Dewfall Plots: notes for the person submitting

## What the game is

**Dewfall Plots** is an original gardening game for the make.fun bounty "Make the best gardening game"
(best-gardening-game-20261201-2200). It runs from `game/index.html` as plain ES modules: no library, no
build step, no network request. All art is drawn on a canvas in code; all sounds and the little garden
tune are synthesised with WebAudio. Names (Dewfall Plots, Blushroot, Butterleaf, Twinepod, Cinderchili,
Glowsquash, the Rootday/Greens/Ember/Lantern fairs) are invented for this game.

One season is 28 days in six raised beds (36 plots):

- **Five crops on different schedules**: Blushroot (3 nights, cheap), Butterleaf (5), Twinepod (6, then
  picks again every 3 nights), Cinderchili (8, survives two extra dry nights), Glowsquash (12, thirsty:
  needs moisture 2 to grow, worth the most).
- **Water and soil carry between days**: each plot keeps its moisture (0-3) and richness (0-3).
  Watering adds 2, a night dries 1 (2 in a heatwave), rain soaks everything. A plant only grows on a
  night its soil is wet enough; dry nights make it wilt, then wither. Each harvest spends 1 richness;
  rich soil (3) yields one extra; poor soil (0) grows at half speed. Compost scoops (made from harvest
  scraps and cleared plants) restore it.
- **The calendar**: the top strip shows all 28 days, past weather, today, a 3-day forecast, and the four
  market fairs, each paying double for one crop (day 7 Blushroot, 14 Butterleaf, 21 Cinderchili,
  28 Glowsquash). The choice is what to sow now so it is ripe for the fair, versus quick crops that pay
  every few days; ripe crops can be held in the basket or left in the ground (still needing water).
- **Energy** (36 actions a day) and a 10-pour watering can (refill at the well) limit each day.
- Sleep ends the day: night falls with a report (what grew, ripened, wilted, withered, tomorrow's
  weather), then dawn. The season ends with a ledger by crop and a title; the goal is 4000 coins.
- The season is saved to localStorage each morning; the title screen offers to continue.

## How to play

Mouse: click a plot to use the held tool (hold and drag to water or sow a row). Click a seed row to
pick that seed, its **+** to buy one, a basket cell to sell that crop alone, **Sell basket** to sell
all, the well to refill, **Sleep** to end the day.
Keys: 1-5 seeds, Q sow, W water, E pick, R compost, F refill, S sell, Space use tool at pointer,
Enter/N sleep and wake, M sound on/off, Backspace on the title starts a fresh season.

Run locally: `node serve.ts`, then open http://localhost:8080.

## Files

- `game/` the game (index.html + `src/`: rules in config/crops/calendar/garden/season/actions,
  `controller.js` commands, `input.js`, `effects.js`, `audio.js`, `save.js`, `render/` drawing,
  `autopilot.js` + `shots.js` for the screenshot scenes).
- `screenshots/` four real frames of the game, taken by `dev/shoot.mjs --final` from the game's own
  `?shot=garden|night|fair|end` scenes (the autopilot plays a seeded season with the real rules,
  then the frame is captured with Playwright; nothing is edited or composited). `01-garden.jpg` is the
  cover: day 19, the watering can in hand mid-pour, crops at every stage, pouch and basket, calendar.
- `dev/` development tools only (not handed in): `shoot.mjs` (screenshots), `playtest.mjs` (plays by
  mouse and keyboard in Chromium, checks console errors and save/continue), `balance.mjs` (autopilot
  seasons; a strong autopilot earns about 6000, the goal is 4000).
- `main.ts` hands in game/ and screenshots/ and writes dossier.json with the unchanged
  `vendor/makefun-game.ts`.

## Checks run

- `MAKEFUN_OUTPUT_DIR=out node main.ts`: writes out/game, out/screenshots and out/dossier.json
  (about 1.0 MB, under the 1.5 MiB cap). Screenshots are 1280x720 JPEGs, each under 256 KiB.
- Playwright: every scene and a scripted play session (sow, drag-water, sleep/wake for days, pick,
  sell, buy, reload and continue) ran with **0 console errors** and **no request** leaving the local
  server. All module imports are relative paths to files under game/.
- `node cli/makefun.mjs check --kit . --repo ../bot` (from the kit): competition_open, snapshot,
  license_osi (MIT) and entrypoint pass. transcripts_present fails only because no transcript bundle
  was given (bundling is yours to do), and repo_public / repo_owner / repo_created_after_open /
  commit_in_repo / duplicate_snapshot are checked at submission.
- `grade-local` is not available for this competition (the server grades program/v1 judge entries).

## Things to know before submitting

- Nothing was pushed, bundled, signed or submitted. The repository needs to be created on GitHub
  after the opening (or entered as a source bundle; note a source bundle needs `init` run first in a
  new repository, which this one did not do), with `.makefun/owner.json` if your account has no GitHub
  login linked, plus the README badges and About settings RULES.txt describes.
- All game code was written in this one Claude Code session with Write/Edit; the kit starter's game
  files were deleted. `main.ts` keeps the starter's hand-in code (its header comment is rewritten),
  `serve.ts`, `LICENSE` and `vendor/makefun-game.ts` are the starter's, unchanged.
- The `.gitignore` leaves out `out/` and `dev/out/`.
