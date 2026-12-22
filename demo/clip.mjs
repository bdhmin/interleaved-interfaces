// node demo/clip.mjs <page.html> <frames-folder> <script>   Frames of a page being used.
// The script is a list of moves: drag:<selector>:<dx>:<dy>, type:<selector>:<text>,
// hover:<selector>, click:<selector>, wait:<frames>.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = await import(process.env.PLAYWRIGHT ? pathToFileURL(path.join(process.env.PLAYWRIGHT, 'index.mjs')).href : 'playwright');
const [file, out, script, height = '700'] = process.argv.slice(2);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 760, height: +height }, colorScheme: 'light', deviceScaleFactor: 1.25 });
await page.goto(pathToFileURL(path.resolve(file)).href);
await page.waitForSelector('.il[data-ready]');
await page.evaluate(() => { const c = document.createElement('div'); c.id = 'hand'; c.innerHTML = '<svg width="22" height="26" viewBox="0 0 22 26"><path d="M3 2 L3 20 L8 15.5 L11.5 23 L14.8 21.5 L11.4 14.3 L18 14 Z" fill="#111" stroke="#fff" stroke-width="1.6"/></svg>'; c.style.cssText = 'position:fixed;left:0;top:0;z-index:9;pointer-events:none'; document.body.append(c); });
let n = 0, at = { x: 620, y: +height - 60 };
const snap = async () => { await page.evaluate(({ x, y }) => { document.querySelector('#hand').style.transform = `translate(${x - 3}px,${y - 2}px)`; }, at); await page.screenshot({ path: path.join(out, `${String(n++).padStart(4, '0')}.png`) }); };
const ease = (t) => t * t * (3 - 2 * t);
const glide = async (x, y, frames) => { const from = { ...at }; for (let i = 1; i <= frames; i++) { const t = ease(i / frames); at = { x: from.x + (x - from.x) * t, y: from.y + (y - from.y) * t }; await page.mouse.move(at.x, at.y); await snap(); } };
const middle = async (sel) => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
for (let i = 0; i < 6; i++) await snap();
for (const move of script.split('|')) {
  const [what, sel, a, b] = move.split(':');
  if (what === 'wait') { for (let i = 0; i < +sel; i++) await snap(); continue; }
  const [x, y] = await middle(sel);
  await glide(x, y, 9);
  if (what === 'drag') { await page.mouse.down(); await glide(x + +a, y + +b, 26); await page.mouse.up(); }
  if (what === 'click') { await page.mouse.click(x, y); for (let i = 0; i < 4; i++) await snap(); }
  if (what === 'type') { await page.locator(sel).first().fill(''); for (let i = 1; i <= a.length; i++) { await page.locator(sel).first().fill(a.slice(0, i)); for (let k = 0; k < 4; k++) await snap(); } }
  if (what === 'hover') for (let i = 0; i < 9; i++) await snap();
}
await browser.close();
console.log(n, 'frames');
