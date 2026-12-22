// node test/shot.mjs <page.html> <out-prefix> [width,width] [light,dark]
// Pictures of a built page. PLAYWRIGHT names the folder to load Playwright from.
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT ? pathToFileURL(path.join(process.env.PLAYWRIGHT, 'index.mjs')).href : 'playwright');
const [file, out, widths = '800,380', themes = 'light'] = process.argv.slice(2);
const browser = await chromium.launch();
await Promise.all(widths.split(',').flatMap((w) => themes.split(',').map(async (theme) => {
  const page = await browser.newPage({ viewport: { width: +w, height: 900 }, colorScheme: theme, deviceScaleFactor: 1.5 });
  page.on('console', (m) => { if (/warning|error/.test(m.type())) console.log(w, m.text()); });
  page.on('pageerror', (e) => console.log(w, 'ERROR', e.message));
  await page.goto(pathToFileURL(path.resolve(file)).href);
  await page.waitForSelector('.il[data-ready]');
  await page.waitForTimeout(150);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 0) console.log(w, `scrolls sideways by ${wide}px`);
  await page.screenshot({ path: `${out}-${w}-${theme}.png`, fullPage: true });
})));
await browser.close();
