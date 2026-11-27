// capture.mjs — flies the record headlessly and stages the 4 shots.
// Runs the game's own deterministic autopilot (the same flight-model +
// mission code a player uses), captures each ?shot= moment with a real
// headless Chromium, and writes screenshots/ + record.json + checks.json
// (the 11 checks) + contact-sheet.jpg.
// Usage: node capture.mjs   (run from this directory)

import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
// playwright-core lives in the scratch dir (installed there so the repo stays
// clean); loaded by absolute path, never by copying it into the repo.
const { chromium } = require('/tmp/v15-capture/node_modules/playwright-core');
import http from 'node:http';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = fileURLToPath(new URL('.', import.meta.url));
const gameDir = join(here, 'game');
const shotDir = join(here, 'screenshots');
mkdirSync(shotDir, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]);
      const p = join(gameDir, url === '/' ? 'index.html' : url);
      if (!p.startsWith(gameDir) || !existsSync(p) || !statSync(p).isFile()) {
        res.writeHead(404); res.end('not found'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[extname(p)] || 'application/octet-stream' });
      createReadStream(p).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

const SHOTS = [
  { name: '01-cover.jpg', shot: 'cover' },
  { name: '02-cockpit.jpg', shot: 'cockpit' },
  { name: '03-board.jpg', shot: 'board' },
  { name: '04-title.jpg', shot: 'title' },
];

const checks = {};
const failures = [];
const server = await serve();
const port = server.address().port;
const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

let record = null;
// WebGL2 availability (the first check).
{
  const page = await browser.newPage();
  const webgl2 = await page.evaluate(() => {
    try {
      const c = document.createElement('canvas');
      return !!c.getContext('webgl2');
    } catch { return false; }
  }).catch(() => false);
  checks['webgl2-available'] = { pass: webgl2, detail: String(webgl2) };
  if (!webgl2) failures.push('webgl2 not available');
  await page.close();
}

for (const s of SHOTS) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://127.0.0.1:${port}/?shot=${s.shot}`, { waitUntil: 'load', timeout: 60000 });
  let ready = false;
  try {
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 90000 });
    ready = true;
  } catch (e) {
    failures.push(`${s.shot}: __shotReady never fired (${e.message})`);
  }
  const out = join(shotDir, s.name);
  await page.screenshot({ path: out, type: 'jpeg', quality: 82 });
  const rec = await page.evaluate(() => window.__record || null).catch(() => null);
  if (rec) record = rec;
  const st = statSync(out);
  const okBytes = st.size <= 262144;
  checks[`${s.name}-ready`] = { pass: ready && errors.length === 0, detail: errors.length ? errors.slice(0, 2).join(' | ') : '' };
  checks[`${s.name}-size`] = { pass: okBytes, detail: `${st.size} B` };
  if (!okBytes) failures.push(`${s.name}: ${st.size} bytes > 256 KiB`);
  if (errors.length) failures.push(`${s.shot}: page errors: ${errors.slice(0, 3).join(' | ')}`);
  console.log(`${s.name}: ${st.size} bytes${errors.length ? ' — ERRORS: ' + errors.slice(0, 2).join(' | ') : ''}`);
  await page.close();
}
await browser.close();
server.close();

if (record) writeFileSync(join(here, 'record.json'), JSON.stringify(record, null, 2) + '\n');

// record-flown: the autopilot flew the sortie (drop + evacuate + landing).
{
  const ok = record && record.drops === 1 && record.evacuees === 12 &&
    record.events?.landing?.grade === 'A 88' && record.events?.landing?.onRails === 5;
  checks['record-flown'] = {
    pass: !!ok,
    detail: record ? `drops=${record.drops} evacuees=${record.evacuees} grade=${record.events?.landing?.grade} fpm=${record.events?.landing?.fpm} zone=${record.events?.landing?.zoneM} crab=${record.events?.landing?.crabDeg} onRails=${record.events?.landing?.onRails}` : 'no record',
  };
  if (!ok) failures.push('record-flown: the flown record does not match the mission');
}
// record-scores-consistent: score + cover numbers agree with the record.
{
  const c = record?.snapshots?.cover;
  const expectScore = 800 + 1200 + 1000 + 200 + 200;
  const ok = record && record.score === expectScore && c &&
    Math.abs(c.fuelPct - 26) < 1.5 && c.t === 120 && c.altFt === 295 && c.aglFt === 295;
  checks['record-scores-consistent'] = {
    pass: !!ok,
    detail: record && c ? `score=${record.score} (expect ${expectScore}) coverFuel=${c.fuelPct}% coverT=${c.t}s coverAltFt=${c.altFt} coverAglFt=${c.aglFt}` : 'no record/cover snapshot',
  };
  if (!ok) failures.push('record-scores-consistent: score or cover numbers disagree');
}

writeFileSync(join(here, 'checks.json'), JSON.stringify(checks, null, 2) + '\n');
console.log('record:', record ? `score ${record.score} · villages ${record.villagesDone}/5 · evacuees ${record.evacuees} · drops ${record.drops} · fuel ${record.fuelPct}% · float ${record.floatPct}% · front ${record.frontClock} · village3 ${record.village3Clock}` : 'NONE');

// contact sheet (cover on top, the other three beneath) for the eye-check
try {
  execFileSync('python3', [join(here, 'contact-sheet.py')], { stdio: 'inherit' });
} catch (e) {
  failures.push('contact-sheet.py failed: ' + e.message);
  writeFileSync(join(here, 'checks.json'), JSON.stringify(checks, null, 2) + '\n');
}
console.log(failures.length ? `FAILURES:\n- ${failures.join('\n- ')}` : '0 failures');
