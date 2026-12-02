// Dev tool: plays Dewfall Plots by mouse and keyboard in Chromium, the way a person would, and
// reports console errors plus the state after each step. Saves a few frames to dev/out/play-*.png.
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/dung/LapTrinh/supover-beta/node_modules/playwright');
const here = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(here, '..', 'game');
const out = join(here, 'out');
mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer((req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  const file = join(root, p.endsWith('/') ? p + 'index.html' : p);
  try {
    statSync(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404).end();
  }
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch();
// A window of another shape than the game, to test the scaling of clicks.
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
let errors = 0;
page.on('pageerror', (e) => { errors += 1; console.log('[pageerror]', e.message); });
page.on('console', (m) => { if (m.type() === 'error') { errors += 1; console.log('[console]', m.text()); } });
await page.goto(`http://localhost:${port}/`);
await page.waitForTimeout(300);
await page.screenshot({ path: join(out, 'play-0-title.png') });

// Logical 1280x720 point -> page point.
const box = await page.locator('#game').boundingBox();
const at = (x, y) => [box.x + (x / 1280) * box.width, box.y + (y / 720) * box.height];
const click = async (x, y) => { const [px, py] = at(x, y); await page.mouse.click(px, py); await page.waitForTimeout(60); };
const info = () => page.evaluate(() => {
  const s = window.__dewfall.state;
  return { day: s.day, phase: s.phase, energy: s.energy, water: s.water, coins: s.coins, seeds: { ...s.seeds }, basket: { ...s.basket }, msg: s.message,
    plots: s.plots.slice(0, 6).map((p) => (p.crop ? `${p.crop.kind}:${p.crop.growth}/m${p.moisture}` : `-/m${p.moisture}`)).join(' ') };
});

await page.keyboard.press('Enter');
console.log('start', await info());
const plot = (i) => { const col = i % 3; const row = Math.floor(i / 3); return [264 + col * 78 + 39, 160 + row * 78 + 39]; };
// Sow blushroot in the first three plots of bed 0 by clicking.
for (let i = 0; i < 3; i += 1) await click(...plot(i));
// Butterleaf by key 2, sow plots 3..5.
await page.keyboard.press('2');
for (let i = 3; i < 6; i += 1) await click(...plot(i));
console.log('sowed', await info());
// Water with W, drag across plots 0..2.
await page.keyboard.press('w');
const [ax, ay] = at(...plot(0));
const [bx, by] = at(...plot(2));
await page.mouse.move(ax, ay);
await page.mouse.down();
await page.mouse.move(bx, by, { steps: 12 });
await page.mouse.up();
await click(...plot(3));
await click(...plot(4));
await click(...plot(5));
const [hx, hy] = at(...plot(4));
await page.mouse.move(hx, hy);
await page.waitForTimeout(80);
await page.screenshot({ path: join(out, 'play-1-watered.png') });
console.log('watered', await info());
// Sleep through four nights, watering in between.
for (let d = 0; d < 4; d += 1) {
  await page.keyboard.press('Enter');
  await page.waitForTimeout(900);
  if (d === 0) await page.screenshot({ path: join(out, 'play-2-night.png') });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  await page.keyboard.press('f');
  await page.keyboard.press('w');
  for (let i = 0; i < 6; i += 1) await click(...plot(i));
  console.log(`day`, await info());
}
// Pick with E and sell with S.
await page.keyboard.press('e');
for (let i = 0; i < 6; i += 1) await click(...plot(i));
console.log('picked', await info());
await page.keyboard.press('s');
await click(12 + 214 - 44 + 15, 104 + 40 + 12 + 14);
console.log('sold+bought', await info());
await page.screenshot({ path: join(out, 'play-3-after.png') });
// Reload: the title offers to continue, and Enter brings the same garden back.
await page.reload();
await page.waitForTimeout(300);
await page.screenshot({ path: join(out, 'play-4-continue.png') });
await page.keyboard.press('Enter');
console.log('continued', await info());
// Play on to the end of the season by sleeping, to reach the ledger.
for (let d = 0; d < 30; d += 1) {
  const s = await info();
  if (s.phase === 'end') break;
  await page.keyboard.press('Enter');
  await page.waitForTimeout(s.phase === 'day' ? 750 : 50);
}
console.log('end', (await info()).phase, (await info()).day);
await page.screenshot({ path: join(out, 'play-5-end.png') });
console.log('errors', errors);
await browser.close();
server.close();
