// node demo/shots.mjs <out-folder> [ids]   A picture of each reply on the demo page.
// An id can name one reply, as in lock-text.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './browser.mjs';
const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const [out = 'docs', ids = 'lock,seasons,mortgage,bike,pizza,aperture,tip'] = process.argv.slice(2);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const file = path.join(REPO, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!file.startsWith(REPO) || !fs.existsSync(file)) { r.statusCode = 404; return r.end(); }
  r.setHeader('content-type', `${types[path.extname(file)] ?? 'text/plain'}; charset=utf-8`); r.end(fs.readFileSync(file));
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const browser = await launch();
fs.mkdirSync(out, { recursive: true });
await Promise.all(ids.split(',').flatMap((ask) => (ask.includes('-') ? [ask.split('-')[1]] : ['text', 'component', 'interleave']).map(async (how) => {
  const id = ask.split('-')[0];
  const page = await browser.newPage({ viewport: { width: 860, height: 2600 }, colorScheme: 'light', deviceScaleFactor: 1.5 });
  page.on('pageerror', (e) => console.log(id, how, 'ERROR', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/#${id}/${how}`);
  await page.waitForSelector(`body[data-drawn="${id}/${how}"]`);
  await page.waitForTimeout(700);
  // The mortgage component is shown in use: its slider at $600.
  if (id === 'mortgage' && how === 'component') await page.frameLocator('iframe.part').locator('input[type="range"]').first().evaluate((el) => { el.value = 600; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.locator('.chat').screenshot({ path: path.join(out, `${id}-${how}.png`) });
})));
await browser.close();
server.close();
