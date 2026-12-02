// Dev tool: serves game/, opens each screenshot scene in Chromium at 1280x720, reports console
// errors and any request that leaves the local server, and saves the frames.
//   node dev/shoot.mjs [outDir] [--final]   (--final writes JPEGs into screenshots/)
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/dung/LapTrinh/supover-beta/node_modules/playwright');

const here = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(here, '..', 'game');
const final = process.argv.includes('--final');
const outDir = final ? resolve(here, '..', 'screenshots') : resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : join(here, 'out'));
mkdirSync(outDir, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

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

const scenes = [
  ['01-garden', '?shot=garden&seed=1'],
  ['02-night', '?shot=night&seed=1'],
  ['03-fair', '?shot=fair&seed=1'],
  ['04-ledger', '?shot=end&seed=1'],
];
const extra = process.argv.find((a) => a.startsWith('--only='));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(`[console ${m.type()}]`, m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
page.on('request', (r) => { if (!r.url().startsWith(`http://localhost:${port}`)) console.log('[external request]', r.url()); });
for (const [name, query] of scenes) {
  if (extra && !name.includes(extra.slice(7))) continue;
  await page.goto(`http://localhost:${port}/${query}`);
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });
  await page.waitForTimeout(120);
  const path = join(outDir, `${name}.${final ? 'jpg' : 'png'}`);
  await page.screenshot(final ? { path, type: 'jpeg', quality: 88 } : { path });
  console.log('saved', path, statSync(path).size);
}
await browser.close();
server.close();
