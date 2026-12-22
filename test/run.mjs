// node test/run.mjs   Checks the page builder, the runtime in a real browser
// and the embed. PLAYWRIGHT names the folder to load Playwright from, when it
// isn't installed here.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), REPO = path.dirname(HERE);
const { chromium } = await import(process.env.PLAYWRIGHT ? pathToFileURL(path.join(process.env.PLAYWRIGHT, 'index.mjs')).href : 'playwright');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'interleave-test-'));
const build = (name, body) => {
  const src = path.join(tmp, `${name}.html`), out = path.join(tmp, `${name}.page.html`);
  fs.writeFileSync(src, body);
  const r = spawnSync('python3', [path.join(REPO, 'skills/interleaved-interfaces/scripts/page.py'), src, '-o', out], { encoding: 'utf8' });
  return { out, code: r.status, said: r.stdout + r.stderr };
};
let failed = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('the checker names what would not work', async () => {
  const cases = [
    ['<div data-part="a" data-n="3"><output data-calc="n * k"></output></div>', '"k" isn\'t a value here'],
    ['<div data-part="a" data-n="3"><input data-bind="m"></div>', 'needs data-m'],
    ['<button>Book it</button>', 'does nothing'],
    ['<script>alert(1)</script>', "doesn't run"],
    ['<p onclick="x()">a</p>', "doesn't run"],
    ['<span data-ref="lung">lung</span>', 'points at nothing'],
    ['<div><p>a</p>', 'never closed'],
    ['<div data-part="a" data-when="1"></div>', "can't be called when"],
    ['<div data-part="a" data-n="3"><output data-calc="rund(n)"></output></div>', 'no function rund()'],
    ['<div data-part="a" data-t="375"><input class="v" data-bind="t"><p>Bake at 375 degrees.</p></div>', '"375" is plain text'],
  ];
  for (const [i, [body, want]] of cases.entries()) { const r = build(`bad${i}`, body); assert.ok(r.said.includes(want), `${body}\n  said: ${r.said}`); }
  const ok = build('ok', '<div data-part="a" data-shoe="road"><button data-do="shoe = trail">Trail</button><p data-when="shoe = trail">a</p></div>');
  assert.equal(ok.code, 0, ok.said);
});

const PAGE = `<p class="say">Hello</p>
<div data-part="trip" data-km="10" data-shoe="road" data-let="mins: km * if(shoe = trail, 7, 6)">
<h1>About <output id="mins" data-calc="round(mins)"></output> minutes</h1>
<p>For <input class="v" id="km" type="number" min="1" max="42" data-bind="km"> km <select class="v" id="shoe" data-bind="shoe"><option value="road">road</option><option value="trail">trail</option></select>.</p>
<aside class="note"><b>Note</b> level with its line</aside>
<button id="trail" data-do="shoe = trail">Trail</button><p id="when" data-when="shoe = trail">Roots.</p>
<figure><svg viewBox="0 0 300 60"><circle id="dot" data-name="dot" r="8" cy="30" data-drag="km" data-range="0,42" data-track="20,280" data-set="cx: {20 + km / 42 * 260}"/><rect data-name="road" y="40" width="300" height="4"/></svg></figure>
<p><span id="ref" data-ref="dot">you</span></p>
<figure class="plot wide" id="plot" data-fn="x * 6; mins" data-x="0,42" data-labels="flat;{km} km" data-scrub="km"></figure>
<pre id="cmd"><code>run --km <output data-calc="km" data-format="plain"></output></code></pre>
<a id="link" data-set="href: https://example.com/{km}">open</a>
<ul class="checks" id="todo"><li><label><input type="checkbox"> a</label></li><li><label><input type="checkbox"> b</label></li></ul>
<output id="left" data-calc="count(todo) - done(todo)"></output>
<div class="ask"><p>Go?</p><button id="yes" data-answer="Plan a {km} km run.">Yes</button></div></div>`;

let browser;
async function open(body = PAGE, options = {}) {
  const { out, said, code } = build(`p${Math.random().toString(36).slice(2)}`, body);
  assert.equal(code, 0, said);
  const page = await browser.newPage({ viewport: { width: 900, height: 900 }, ...options });
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (/warning|error/.test(m.type())) page.errors.push(m.text()); });
  await page.goto(pathToFileURL(out).href);
  await page.waitForSelector('.il[data-ready]');
  return page;
}
const text = (page, sel) => page.locator(sel).innerText();

test('typing a value changes the headline, the drawing, the command and the link', async () => {
  const page = await open();
  assert.equal(await text(page, '#mins'), '60');
  await page.fill('#km', '20');
  assert.equal(await text(page, '#mins'), '120');
  assert.equal(Math.round(Number(await page.getAttribute('#dot', 'cx'))), 144);
  assert.match(await text(page, '#cmd'), /run --km 20/);
  assert.equal(await page.getAttribute('#link', 'href'), 'https://example.com/20');
  await page.fill('#km', '99');
  await page.locator('#shoe').focus();
  await page.waitForFunction(() => document.querySelector('#km').value === '42');
  assert.deepEqual(page.errors, []);
});

test('dragging the drawing changes the sentence, and so do the arrow keys', async () => {
  const page = await open();
  await page.locator('#dot').scrollIntoViewIfNeeded();
  const b = await page.locator('#dot').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down(); await page.mouse.move(b.x + 120, b.y, { steps: 5 }); await page.mouse.up();
  const km = Number(await page.inputValue('#km'));
  assert.ok(km > 15, `km is ${km}`);
  await page.keyboard.press('ArrowRight');
  assert.equal(Number(await page.inputValue('#km')), km + 1);
  assert.equal(await text(page, '#mins'), String((km + 1) * 6));
});

test('a dial covers the degrees it is given and stops at its ends', async () => {
  const page = await open(`<div data-part="k" data-a="0"><output id="a" data-calc="a"></output><figure><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="99" fill="#eee" id="dial" data-drag="a" data-range="0,90" data-around="100,100" data-from="-90" data-sweep="90"/></svg></figure></div>`);
  const b = await page.locator('#dial').boundingBox(), at = (x, y) => page.mouse.click(b.x + b.width * x, b.y + b.height * y);
  await at(0.8, 0.2); assert.equal(await text(page, '#a'), '45');
  await at(0.7, 0.8); assert.equal(await text(page, '#a'), '90');
  await at(0.3, 0.2); assert.equal(await text(page, '#a'), '0');
});

test('pressing the graph moves the value it is scrubbed by', async () => {
  const page = await open();
  await page.locator('#plot svg').scrollIntoViewIfNeeded();
  const b = await page.locator('#plot svg').boundingBox();
  await page.mouse.click(b.x + b.width - 14, b.y + 40);
  assert.ok(Number(await page.inputValue('#km')) >= 41);
  await page.mouse.move(b.x + 200, b.y + 40); await page.mouse.down(); await page.mouse.move(b.x + 20, b.y + b.height + 30, { steps: 6 }); await page.mouse.up();
  assert.equal(await page.evaluate(() => String(getSelection())), '');
});

test('a choice shows its words and lights its button', async () => {
  const page = await open();
  assert.equal(await page.isVisible('#when'), false);
  assert.equal(await page.getAttribute('#trail', 'aria-pressed'), 'false');
  await page.click('#trail');
  assert.equal(await page.isVisible('#when'), true);
  assert.equal(await page.getAttribute('#trail', 'aria-pressed'), 'true');
  assert.equal(await page.inputValue('#shoe'), 'trail');
  assert.equal(await text(page, '#mins'), '70');
});

test('the page brings its own font', async () => {
  const page = await open();
  assert.ok(await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].some((f) => f.family === 'Geist' && f.status === 'loaded'); }));
});

test('a word lights its part of the drawing', async () => {
  const page = await open();
  await page.hover('#ref');
  assert.ok(await page.evaluate(() => document.querySelector('#dot').classList.contains('lit') && document.querySelector('figure').classList.contains('pointing')));
});

test('ticks are counted', async () => {
  const page = await open();
  assert.equal(await text(page, '#left'), '2');
  await page.locator('#todo input').first().check();
  assert.equal(await text(page, '#left'), '1');
});

test('a note sits level with its paragraph on a desk and under it on a phone', async () => {
  const page = await open();
  const gap = () => page.evaluate(() => { const n = document.querySelector('aside.note'), p = n.previousElementSibling; return [n.getBoundingClientRect().top - p.getBoundingClientRect().top, n.getBoundingClientRect().top - p.getBoundingClientRect().bottom]; });
  assert.ok(Math.abs((await gap())[0]) <= 2);
  await page.setViewportSize({ width: 380, height: 900 });
  await page.waitForTimeout(100);
  assert.ok((await gap())[1] >= -8);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test('with no chat around it, an answer button copies its sentence', async () => {
  const page = await open(PAGE, { permissions: ['clipboard-read', 'clipboard-write'] });
  await page.click('#yes');
  await page.waitForFunction(() => /Copied/.test(document.querySelector('#yes').textContent));
});

test('a script inside an answer never runs', async () => {
  const src = path.join(tmp, 'evil.html'), out = path.join(tmp, 'evil.page.html');
  fs.writeFileSync(src, '<p id="p">a</p><script>document.title="ran"</script><img src="data:," alt="x" onerror="document.title=\'ran\'">');
  spawnSync('python3', [path.join(REPO, 'skills/interleaved-interfaces/scripts/page.py'), src, '-o', out]);
  const page = await browser.newPage();
  await page.goto(pathToFileURL(out).href);
  await page.waitForTimeout(200);
  assert.notEqual(await page.title(), 'ran');
});

/** The repo over http, with an empty chat at "/". */
async function serve() {
  const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
  const server = http.createServer((q, r) => {
    const name = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    if (name === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><div id="chat"></div>'); }
    const file = path.join(REPO, name);
    if (!file.startsWith(REPO) || !fs.existsSync(file)) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', types[path.extname(file)] ?? 'text/plain'); r.end(fs.readFileSync(file));
  }).listen(0, '127.0.0.1');
  await new Promise((ok) => server.once('listening', ok));
  return server;
}

test('the embed draws a page in a chat, sizes it and hears its buttons', async () => {
  const server = await serve();
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    const kinds = await page.evaluate(async (body) => {
      const { split, mount } = await import('/embed/interleave-host.js');
      const pieces = split(`Before.\n\n\`\`\`interleave\n${body}\n\`\`\`\n\nAfter.`);
      window.sent = [];
      await mount(document.querySelector('#chat'), pieces[1].source, { onAnswer: (t) => window.sent.push(t), theme: 'dark' });
      return [pieces.map((p) => p.kind).join(), split('```interleave\n<p>half').at(-1).open];
    }, PAGE);
    assert.deepEqual(kinds, ['text,page,text', true]);
    await page.waitForFunction(() => document.querySelector('iframe').offsetHeight > 300);
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('iframe')).colorScheme), 'dark');
    assert.ok(await page.frames()[1].evaluate(async () => { await document.fonts.ready; return [...document.fonts].some((f) => f.family === 'Geist' && f.status === 'loaded'); }));
    const frame = page.frameLocator('iframe');
    await frame.locator('#km').fill('12');
    await frame.locator('#yes').click();
    await page.waitForFunction(() => window.sent.length === 1);
    assert.equal(await page.evaluate(() => window.sent[0]), 'Plan a 12 km run.');
  } finally { server.close(); }
});

test('an answer still arriving can be read and used, and keeps what was changed', async () => {
  const server = await serve();
  try {
    const page = await browser.newPage();
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.evaluate(async () => {
      const { stream } = await import('/embed/interleave-host.js');
      const markdown = (t) => Object.assign(document.createElement('p'), { textContent: t.trim() });
      window.sent = [];
      window.reply = stream(document.querySelector('#chat'), { markdown, onAnswer: (t) => window.sent.push(t) });
    });
    const write = (words) => page.evaluate((w) => window.reply.write(w), words);
    const frame = page.frameLocator('iframe');
    // The start of a fence is never shown as text.
    await write('Before.\n\n```inter');
    assert.equal(await page.locator('#chat').innerText(), 'Before.');
    // Cut inside a tag whose attribute holds a ">".
    const body = PAGE.replace('data-when="shoe = trail">Roots', 'data-when="km > 11">Roots');
    const cut = body.indexOf('km > 11') + 5;
    await write('leave\n' + body.slice(0, cut));
    await frame.locator('#trail').waitFor();
    assert.equal(await frame.locator('#mins').innerText(), '60');
    assert.equal(await frame.locator('#when').count(), 0);
    assert.ok(!(await frame.locator('main').innerText()).includes('km >'));
    // Used before the rest is here.
    await frame.locator('#km').fill('12');
    assert.equal(await frame.locator('#mins').innerText(), '72');
    await frame.locator('#km').evaluate((el) => { el.kept = true; });
    for (let at = cut; at < body.length; at += 40) await write(body.slice(at, at + 40));
    await write('\n``');
    await write('`\n\nAfter.');
    await page.evaluate(() => window.reply.end());
    await page.waitForFunction(() => document.querySelector('#chat').innerText.includes('After.'));
    await frame.locator('main:not([aria-busy])').waitFor();
    assert.equal(await page.locator('iframe').count(), 1);
    assert.ok(await frame.locator('#km').evaluate((el) => el.kept === true && el === document.activeElement && el.value === '12'));
    assert.equal(await frame.locator('#when').innerText(), 'Roots.');
    assert.ok(Math.abs(Number(await frame.locator('#dot').getAttribute('cx')) - (20 + 12 / 42 * 260)) < 0.01);
    await frame.locator('#yes').click();
    await page.waitForFunction(() => window.sent.length === 1);
    assert.equal(await page.evaluate(() => window.sent[0]), 'Plan a 12 km run.');
  } finally { server.close(); }
});

test('the demo answers come out the same in pieces as whole', async () => {
  const server = await serve();
  try {
    await Promise.all(fs.readdirSync(path.join(REPO, 'demo/runs')).map(async (id) => {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (/^\[interleave\]/.test(m.text())) errors.push(m.text()); });
      await page.goto(`http://127.0.0.1:${server.address().port}/`);
      const pages = await page.evaluate(async (id) => {
        const { split, mount } = await import('/embed/interleave-host.js');
        const reply = await (await fetch(`/demo/runs/${id}/interleave.md`)).text();
        const piece = split(reply).find((p) => p.kind === 'page');
        if (!piece) return 0;
        const chat = document.querySelector('#chat');
        await mount(chat, piece.source);
        // Every message the page gets, without the wait between them.
        const grown = await mount(chat, '', { open: true });
        await new Promise((ok) => setTimeout(ok, 300));
        for (let at = 0; at < piece.source.length; at += 97) grown.frame.contentWindow.postMessage({ interleaveHost: true, page: piece.source.slice(0, at), open: true }, '*');
        grown.update(piece.source, { open: false });
        return 1;
      }, id);
      if (pages) {
        const [whole, grown] = page.frames().slice(1);
        await grown.waitForFunction(() => document.querySelector('main').childNodes.length && !document.querySelector('main').hasAttribute('aria-busy'));
        await page.waitForTimeout(400);
        const html = (f) => f.evaluate(() => document.querySelector('main').innerHTML.replaceAll(' style=""', ''));
        assert.equal(await html(grown), await html(whole), id);
        assert.equal(await grown.evaluate(() => document.querySelector('main').offsetHeight), await whole.evaluate(() => document.querySelector('main').offsetHeight), id);
      }
      assert.deepEqual(errors, [], id);
      await page.close();
    }));
  } finally { server.close(); }
});

browser = await chromium.launch();
await Promise.all(tests.map(async ([name, fn]) => {
  try { await fn(); console.log(`ok    ${name}`); } catch (e) { failed += 1; console.log(`FAIL  ${name}\n      ${String(e.message).split('\n').slice(0, 6).join('\n      ')}`); }
}));
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
console.log(failed ? `${failed} of ${tests.length} failed` : `${tests.length} passed`);
process.exit(failed ? 1 : 0);
