// node demo/shots.mjs <out-folder> [ids]   A picture of each reply on the demo page.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = await import(process.env.PLAYWRIGHT ? pathToFileURL(path.join(process.env.PLAYWRIGHT, 'index.mjs')).href : 'playwright');
const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const [out = 'docs', ids = 'lock,seasons,mortgage,bike,pizza,aperture,tip'] = process.argv.slice(2);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json' };
const server = http.createServer((q, r) => {
  const file = path.join(REPO, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!file.startsWith(REPO) || !fs.existsSync(file)) { r.statusCode = 404; return r.end(); }
  r.setHeader('content-type', `${types[path.extname(file)] ?? 'text/plain'}; charset=utf-8`); r.end(fs.readFileSync(file));
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const browser = await chromium.launch();
fs.mkdirSync(out, { recursive: true });
await Promise.all(ids.split(',').flatMap((id) => ['text', 'component', 'interleave'].map(async (how) => {
  const page = await browser.newPage({ viewport: { width: 860, height: 2600 }, colorScheme: 'light', deviceScaleFactor: 1.5 });
  page.on('pageerror', (e) => console.log(id, how, 'ERROR', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/#${id}/${how}`);
  await page.waitForSelector(`body[data-drawn="${id}/${how}"]`);
  await page.waitForTimeout(700);
  await page.locator('.chat').screenshot({ path: path.join(out, `${id}-${how}.png`) });
})));
await browser.close();
server.close();
