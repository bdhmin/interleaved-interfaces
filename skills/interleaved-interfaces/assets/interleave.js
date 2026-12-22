// Interleave: the runtime of one answer page.
//
// An answer is HTML where the words, the values inside them and the drawings
// beside them read the same state. The state is the data-* attributes of a
// [data-part] element; everything else on the page is derived from it here.
// Nothing in an answer is evaluated as JavaScript: expressions go through the
// small parser below, so a page can run under a CSP that allows only this file.
(() => {
  const root = document.querySelector('.il');
  if (!root) return;
  const $$ = (sel, from = root) => [...from.querySelectorAll(sel)];
  // A page can still be arriving (see grow): `growing` holds the elements whose
  // end hasn't come yet. fresh() gives each element once, and with `whole` only
  // when nothing more can be added to it.
  let growing = new Set();
  const done = new Map();
  const fresh = (sel, whole = false, ready = () => true) => $$(sel).filter((el) => {
    if (!done.has(sel)) done.set(sel, new WeakSet());
    const seen = done.get(sel);
    if (seen.has(el) || (whole && growing.has(el)) || !ready(el)) return false;
    seen.add(el);
    return true;
  });
  const setups = [];
  const setup = () => { for (const fn of setups) fn(); };
  const warned = new Set();
  const warn = (msg) => { if (!warned.has(msg)) { warned.add(msg); console.warn('[interleave] ' + msg); } };

  // ---------------------------------------------------------------- expressions
  // + - * / ^ %, = != < > <= >=, and or not, 'text', names, calls.
  const TOKEN = /\s*(?:(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)|'([^']*)'|"([^"]*)"|([A-Za-z_]\w*)|(<=|>=|!=|==|[-+*/^%=<>(),]))/iy;
  const cache = new Map();

  function parse(src) {
    if (cache.has(src)) return cache.get(src);
    const toks = [];
    TOKEN.lastIndex = 0;
    let at = 0;
    while (at < src.length && src.slice(at).trim()) {
      TOKEN.lastIndex = at;
      const m = TOKEN.exec(src);
      if (!m) throw new Error(`can't read "${src.slice(at)}" in "${src}"`);
      at = TOKEN.lastIndex;
      if (m[1] !== undefined) toks.push({ t: 'num', v: Number(m[1]) });
      else if (m[2] !== undefined || m[3] !== undefined) toks.push({ t: 'str', v: m[2] ?? m[3] });
      else if (m[4] !== undefined) toks.push({ t: /^(and|or|not)$/.test(m[4]) ? 'op' : 'name', v: m[4] });
      else toks.push({ t: 'op', v: m[5] === '==' ? '=' : m[5] });
    }
    let i = 0;
    const is = (v) => toks[i]?.t === 'op' && toks[i].v === v;
    const take = (v) => (is(v) ? (i += 1, true) : false);
    const need = (v) => { if (!take(v)) throw new Error(`expected "${v}" in "${src}"`); };
    const left = (next, ops) => () => {
      let a = next();
      while (toks[i]?.t === 'op' && ops.includes(toks[i].v)) { const op = toks[i++].v; a = { op, a, b: next() }; }
      return a;
    };
    const atom = () => {
      const tok = toks[i++];
      if (!tok) throw new Error(`"${src}" ends too soon`);
      if (tok.t === 'num' || tok.t === 'str') return { k: tok.v };
      if (tok.t === 'name') {
        if (!take('(')) return { name: tok.v };
        const args = [];
        if (!is(')')) do args.push(or()); while (take(','));
        need(')');
        return { call: tok.v, args };
      }
      if (tok.v === '(') { const e = or(); need(')'); return e; }
      throw new Error(`unexpected "${tok.v}" in "${src}"`);
    };
    const power = () => { const a = atom(); return take('^') ? { op: '^', a, b: unary() } : a; };
    const unary = () => (take('-') ? { neg: unary() } : take('not') ? { not: unary() } : power());
    const times = left(unary, ['*', '/', '%']);
    const plus = left(times, ['+', '-']);
    const compare = left(plus, ['=', '!=', '<', '>', '<=', '>=']);
    const and = left(compare, ['and']);
    const or = left(and, ['or']);
    const tree = or();
    if (i < toks.length) throw new Error(`"${toks[i].v}" is left over in "${src}"`);
    cache.set(src, tree);
    return tree;
  }

  const places = (f) => (x, n = 0) => { const k = 10 ** n; return f(Number(x) * k + (f === Math.round ? 1e-9 : 0)) / k; };
  const listOf = (id) => document.getElementById(String(id));
  const FN = {
    round: places(Math.round), floor: places(Math.floor), ceil: places(Math.ceil),
    abs: Math.abs, sqrt: Math.sqrt, exp: Math.exp, ln: Math.log, log: Math.log10,
    sin: Math.sin, cos: Math.cos, tan: Math.tan, atan2: Math.atan2,
    min: (...a) => Math.min(...a), max: (...a) => Math.max(...a),
    clamp: (x, a, b) => Math.min(Math.max(x, a), b),
    mix: (a, b, t) => a + (b - a) * t,
    done: (id) => (listOf(id) ? $$('input[type="checkbox"]:checked', listOf(id)).length : 0),
    count: (id) => (listOf(id) ? $$('input[type="checkbox"]', listOf(id)).length : 0),
  };
  const same = (a, b) => String(a) === String(b);
  const OPS = {
    '+': (a, b) => (typeof a === 'string' || typeof b === 'string' ? String(a) + String(b) : a + b),
    '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '%': (a, b) => ((a % b) + b) % b, '^': (a, b) => a ** b,
    '=': same, '!=': (a, b) => !same(a, b), '<': (a, b) => a < b, '>': (a, b) => a > b, '<=': (a, b) => a <= b, '>=': (a, b) => a >= b,
  };

  function run(e, scope) {
    if ('k' in e) return e.k;
    if (e.name !== undefined) {
      const v = scope(e.name);
      if (v !== undefined) return v;
      if (e.name === 'pi') return Math.PI;
      if (e.name === 'e') return Math.E;
      if (e.name === 'true') return true;
      if (e.name === 'false') return false;
      return e.name; // a bare word is itself, so "shoe = trail" reads the way it looks
    }
    if (e.neg) return -run(e.neg, scope);
    if (e.not) return !run(e.not, scope);
    if (e.call) {
      if (e.call === 'if') return run(e.args[run(e.args[0], scope) ? 1 : 2] ?? { k: '' }, scope);
      if (!FN[e.call]) throw new Error(`no function called ${e.call}()`);
      return FN[e.call](...e.args.map((a) => run(a, scope)));
    }
    if (e.op === 'and') return run(e.a, scope) && run(e.b, scope);
    if (e.op === 'or') return run(e.a, scope) || run(e.b, scope);
    return OPS[e.op](run(e.a, scope), run(e.b, scope));
  }
  const evaluate = (src, scope) => { try { return run(parse(src), scope); } catch (err) { warn(err.message); return undefined; } };

  // --------------------------------------------------------------------- state
  const partOf = (el) => el.closest('[data-part]');
  const NUMBER = /^-?(\d+\.?\d*|\.\d+)$/;
  const read = (part, name) => {
    const raw = part?.getAttribute('data-' + name.toLowerCase());
    if (raw === null || raw === undefined) return undefined;
    return NUMBER.test(raw) ? Number(raw) : raw === 'true' ? true : raw === 'false' ? false : raw;
  };
  const write = (part, name, v) => part.setAttribute('data-' + name.toLowerCase(), typeof v === 'number' ? String(+v.toFixed(6)) : String(v));
  const split = (src) => String(src ?? '').split(';').map((s) => s.trim()).filter(Boolean);

  /** A part's values, then what its data-let works out from them, in order. */
  const derived = new WeakMap();
  const scopeOf = (part, extra) => (name) => {
    if (extra && name in extra) return extra[name];
    if (!part) return undefined;
    const d = derived.get(part);
    return d && name in d ? d[name] : read(part, name);
  };
  function derive(part) {
    const d = {};
    derived.set(part, d);
    for (const line of split(part.getAttribute('data-let'))) {
      const m = /^(\w+)\s*[:=]\s*(.+)$/s.exec(line);
      if (!m) { warn(`data-let can't read "${line}"`); continue; }
      d[m[1]] = evaluate(m[2], scopeOf(part));
    }
  }

  const NUM = new Intl.NumberFormat(undefined, { maximumFractionDigits: 6 });
  const minutes = (v) => { const h = Math.floor(v / 60), m = Math.round(v % 60); return [h && `${h} hr`, (m || !h) && `${m} min`].filter(Boolean).join(' '); };
  const clock = (v) => { const t = ((Math.round(v) % 1440) + 1440) % 1440; return `${Math.floor(t / 60) % 12 || 12}:${String(t % 60).padStart(2, '0')} ${t < 720 ? 'am' : 'pm'}`; };
  function show(v, format, el) {
    if (v === undefined || (typeof v === 'number' && !Number.isFinite(v))) return '–';
    if (typeof v !== 'number') return String(v);
    if (format === 'money') return new Intl.NumberFormat(undefined, { style: 'currency', currency: el?.dataset.currency || 'USD', minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 }).format(v);
    if (format === 'percent') return new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 1 }).format(v);
    if (format === 'minutes') return minutes(v);
    if (format === 'clock') return clock(v);
    if (format === 'plain') return String(+v.toFixed(6));
    return NUM.format(+v.toFixed(6));
  }
  /** "Keep it for {people}": braces hold expressions, the rest is as written.
   *  "{go | clock}" shows one in a format. */
  const fill = (tpl, scope, format = 'plain') => String(tpl).replace(/\{([^{}|]+)(?:\|\s*(\w+)\s*)?\}/g, (_, e, f) => show(evaluate(e.trim(), scope), f || format));

  // ------------------------------------------------------------------- drawing
  const setAttr = (el, name, v) => { if (el.getAttribute(name) !== v) el.setAttribute(name, v); };

  function draw() {
    for (const part of $$('[data-part]')) {
      derive(part);
      const d = { ...derived.get(part) };
      for (const { name, value } of part.attributes) if (/^data-/.test(name) && NUMBER.test(value)) d[name.slice(5)] ??= Number(value);
      for (const [k, v] of Object.entries(d)) if (typeof v === 'number' && Number.isFinite(v)) part.style.setProperty('--' + k, String(v));
    }
    for (const el of $$('[data-calc]')) {
      const text = show(evaluate(el.dataset.calc, scopeOf(partOf(el))), el.dataset.format, el);
      if (el.textContent !== text) el.textContent = text;
    }
    for (const el of $$('[data-when]')) {
      const off = !evaluate(el.dataset.when, scopeOf(partOf(el)));
      if (el instanceof SVGElement) el.toggleAttribute('hidden', off); else el.hidden = off;
    }
    for (const el of $$('[data-set]')) {
      const scope = scopeOf(partOf(el));
      for (const line of split(el.dataset.set)) {
        const k = line.indexOf(':');
        const name = line.slice(0, k).trim();
        if (k < 1 || /^on/i.test(name)) { warn(`data-set can't read "${line}"`); continue; }
        setAttr(el, name, fill(line.slice(k + 1).trim(), scope));
      }
    }
    for (const el of $$('[data-bind]')) {
      const v = read(partOf(el), el.dataset.bind);
      if (el.type === 'checkbox') el.checked = v === true;
      else if (el === document.activeElement && el.type !== 'range') continue;
      else if (el.type === 'time') el.value = `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
      else if (v !== undefined && el.value !== String(v)) el.value = String(v);
      fit(el);
    }
    // A button that sets a value is lit while that value holds.
    for (const el of $$('[data-do]')) {
      const part = partOf(el);
      const rules = split(el.dataset.do).map((r) => /^(\w+)\s*=\s*(.+)$/s.exec(r)).filter(Boolean);
      const fixed = rules.length && rules.every((m) => { try { const e = parse(m[2]); return 'k' in e || (e.name && scopeOf(part)(e.name) === undefined); } catch { return false; } });
      if (fixed) setAttr(el, 'aria-pressed', String(rules.every((m) => same(evaluate(m[2], scopeOf(part)), scopeOf(part)(m[1])))));
    }
    for (const el of $$('[data-drag]')) {
      const v = read(partOf(el), el.dataset.drag);
      setAttr(el, 'aria-valuenow', String(v));
    }
    plots();
    layout();
  }

  function fit(el) {
    if (!el.matches('input.v')) return;
    const n = Math.max(String(el.value).length, 1);
    if (el.type !== 'time') el.style.width = `${n + 1.6}ch`;
  }

  function change(part, name, v) {
    if (!part || Number.isNaN(v) || read(part, name) === v) return;
    write(part, name, v);
    draw();
  }

  // -------------------------------------------------------------------- inputs
  root.addEventListener('input', (e) => {
    const el = e.target;
    fit(el);
    if (el.matches('[data-bind]')) {
      const v = el.type === 'checkbox' ? el.checked
        : el.type === 'time' ? el.value.split(':').reduce((h, m) => Number(h) * 60 + Number(m))
        : /^(number|range)$/.test(el.type) ? (el.value === '' ? NaN : el.valueAsNumber) : el.value;
      const lo = el.min === '' ? -Infinity : Number(el.min ?? -Infinity), hi = el.max === '' ? Infinity : Number(el.max ?? Infinity);
      change(partOf(el), el.dataset.bind, typeof v === 'number' && el.type !== 'time' ? Math.min(Math.max(v, lo), hi) : v);
    } else if (el.type === 'checkbox') draw();
  });
  // Leaving a field shows the value it was held to.
  root.addEventListener('focusout', () => requestAnimationFrame(() => { setup(); draw(); }));

  // --------------------------------------------------- the drawing is a control
  // <circle data-drag="day" data-range="0,365" data-around="200,150">  an angle: 0 at 3 o'clock, clockwise
  // <circle data-drag="km" data-range="0,40" data-track="40,600">      along x (or data-axis="y")
  function local(el, e) {
    const svg = el.ownerSVGElement;
    if (!svg) { const b = el.parentElement.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * 100, y: ((e.clientY - b.top) / b.height) * 100 }; }
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  }
  const nums = (s, d) => (s ? s.split(/[\s,]+/).map(Number) : d);
  function held(el, v) {
    const [lo, hi] = nums(el.dataset.range, [0, 100]);
    const step = Number(el.dataset.step) || 1;
    return Math.min(Math.max(Math.round(v / step) * step, Math.min(lo, hi)), Math.max(lo, hi));
  }
  function dragTo(el, e) {
    const p = local(el, e);
    const [lo, hi] = nums(el.dataset.range, [0, 100]);
    let t;
    if (el.dataset.around) {
      const [cx, cy] = nums(el.dataset.around);
      const turn = Math.atan2(p.y - cy, p.x - cx) / (2 * Math.PI) - (Number(el.dataset.from) || 0) / 360;
      t = el.dataset.turn === 'left' ? -turn : turn;
      t = ((t % 1) + 1) % 1;
      const part = (Number(el.dataset.sweep) || 360) / 360; // past the end of an arc, the nearer end holds
      t = t <= part ? t / part : t > (1 + part) / 2 ? 0 : 1;
    } else {
      const y = el.dataset.axis === 'y';
      const [a, b] = nums(el.dataset.track, [0, 100]);
      t = Math.min(Math.max(((y ? p.y : p.x) - a) / (b - a), 0), 1);
    }
    change(partOf(el), el.dataset.drag, held(el, lo + (hi - lo) * t));
  }
  setups.push(() => { for (const el of fresh('[data-drag]')) {
    const [lo, hi] = nums(el.dataset.range, [0, 100]);
    setAttr(el, 'role', 'slider');
    setAttr(el, 'tabindex', '0');
    setAttr(el, 'aria-valuemin', String(lo));
    setAttr(el, 'aria-valuemax', String(hi));
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.dataset.drag.replace(/-/g, ' '));
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId); el.classList.add('held'); dragTo(el, e); });
    el.addEventListener('pointermove', (e) => { if (el.hasPointerCapture(e.pointerId)) dragTo(el, e); });
    for (const end of ['pointerup', 'pointercancel']) el.addEventListener(end, () => el.classList.remove('held'));
    el.addEventListener('keydown', (e) => {
      const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
      if (!way) return;
      e.preventDefault();
      const step = Number(el.dataset.step) || 1;
      const now = Number(read(partOf(el), el.dataset.drag)) + way * step;
      const round = el.dataset.around && !el.dataset.sweep;
      change(partOf(el), el.dataset.drag, held(el, round ? lo + (((now - lo) % (hi - lo)) + (hi - lo)) % (hi - lo) : now));
    });
  } });

  // ------------------------------------------- a word points at the drawing
  // <span data-ref="cassette">cassette</span> lights every [data-name="cassette"].
  const lit = (name) => {
    for (const fig of $$('figure')) {
      const named = $$('[data-name]', fig);
      const on = name && named.some((el) => el.dataset.name.split(/\s+/).includes(name));
      fig.classList.toggle('pointing', Boolean(on));
      for (const el of named) el.classList.toggle('lit', Boolean(on) && el.dataset.name.split(/\s+/).includes(name));
    }
    for (const el of $$('[data-ref]')) el.classList.toggle('lit', el.dataset.ref === name);
  };
  let pinned = null;
  setups.push(() => { for (const el of fresh('[data-ref]')) {
    if (!el.matches('a, button')) { setAttr(el, 'tabindex', '0'); setAttr(el, 'role', 'button'); }
    el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') lit(el.dataset.ref); });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') lit(pinned); });
    const pin = () => { pinned = pinned === el.dataset.ref ? null : el.dataset.ref; lit(pinned); };
    el.addEventListener('click', pin);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pin(); } });
  } });

  // ------------------------------------------------------------------- presses
  // With a host around the frame, a sentence goes to the chat. Without one, it
  // is copied, and the button says so.
  let hosted = false;
  const tell = (what, more) => { try { parent.postMessage({ interleave: true, what, ...more }, '*'); } catch { /* no parent */ } };
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data || e.data.interleaveHost !== true) return;
    hosted = true;
    if (e.data.theme) document.documentElement.dataset.theme = e.data.theme;
    if (typeof e.data.page === 'string') grow(e.data.page, e.data.open === true);
    measure(true);
  });
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* a sandboxed frame */ }
    const box = document.createElement('textarea');
    box.value = text; box.style.cssText = 'position:fixed;opacity:0';
    document.body.append(box); box.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { /* refused */ }
    box.remove();
    if (!ok && hosted) { tell('copy', { text }); ok = true; }
    return ok;
  }
  function say(el, words) {
    if (el.dataset.said) return;
    el.dataset.said = el.innerHTML;
    el.style.minWidth = `${el.offsetWidth}px`;
    el.textContent = words;
    setTimeout(() => { el.innerHTML = el.dataset.said; delete el.dataset.said; el.style.minWidth = ''; }, 1800);
  }
  root.addEventListener('click', async (e) => {
    const el = e.target.closest('button, a, code.copy');
    if (!el || !root.contains(el)) return;
    const part = partOf(el);
    if (el.dataset.do !== undefined) {
      for (const rule of split(el.dataset.do)) {
        const m = /^(\w+)\s*=\s*(.+)$/s.exec(rule);
        if (m && part) write(part, m[1], evaluate(m[2], scopeOf(part))); else warn(`data-do can't read "${rule}"`);
      }
      draw();
    }
    if (el.dataset.timer !== undefined) return timer(el);
    if (el.dataset.answer !== undefined) {
      const text = fill(el.dataset.answer, scopeOf(part));
      if (hosted) { tell('answer', { text }); for (const b of $$('[data-answer]', el.parentElement)) b.setAttribute('aria-pressed', String(b === el)); }
      else say(el, (await copy(text)) ? 'Copied, paste it in the chat' : text);
      return;
    }
    const src = el.dataset.copyFrom && document.querySelector(el.dataset.copyFrom);
    if (el.dataset.copy !== undefined || src || el.matches('code.copy')) {
      const text = src ? src.innerText : el.dataset.copy !== undefined ? fill(el.dataset.copy, scopeOf(part)) : el.innerText;
      say(el, (await copy(text.trim())) ? 'Copied' : 'Press ⌘C or Ctrl+C');
    }
  });
  setups.push(() => { for (const box of fresh('pre:not(.term):not(.diff), .draft', true)) {
    const b = document.createElement('button');
    b.className = 'copy-it'; b.type = 'button'; b.textContent = 'Copy';
    b.addEventListener('click', async (e) => {
      e.stopPropagation();
      const clone = box.cloneNode(true);
      clone.querySelector('.copy-it')?.remove();
      clone.style.cssText = 'position:fixed;left:-9999px;top:0;width:60rem';
      root.append(clone);
      const text = clone.innerText.trim();
      clone.remove();
      say(b, (await copy(text)) ? 'Copied' : 'Select it');
    });
    box.append(b);
  } });
  setups.push(() => { for (const a of fresh('a[href], a[data-set]')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } });

  // ---------------------------------------------------------------------- time
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  const timers = new Map();
  function timer(el) {
    let t = timers.get(el);
    if (!t) {
      const [m, s] = fill(el.dataset.timer, scopeOf(partOf(el))).split(':').map(Number);
      timers.set(el, t = { left: m * 60 + (s || 0), end: 0 });
      t.full = t.left;
    }
    if (t.end) { t.left = Math.max((t.end - Date.now()) / 1000, 0); t.end = 0; el.classList.remove('running'); return; }
    if (t.left <= 0) { t.left = t.full; el.classList.remove('over'); el.textContent = mmss(t.left); return; }
    t.end = Date.now() + t.left * 1000;
    el.classList.add('running');
    try { t.audio ??= new AudioContext(); } catch { /* silent */ }
  }
  function ring(audio) {
    if (!audio) return;
    for (const at of [0, 0.25, 0.5]) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = 880; o.connect(g).connect(audio.destination);
      g.gain.setValueAtTime(0.15, audio.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + at + 0.2);
      o.start(audio.currentTime + at); o.stop(audio.currentTime + at + 0.22);
    }
  }
  function tick() {
    for (const [el, t] of timers) {
      if (!t.end) continue;
      const left = (t.end - Date.now()) / 1000;
      if (left > 0) el.textContent = mmss(Math.ceil(left));
      else { t.end = 0; t.left = 0; el.textContent = 'Done'; el.classList.remove('running'); el.classList.add('over'); ring(t.audio); }
    }
    for (const el of $$('time[data-clock]')) {
      try { el.textContent = new Intl.DateTimeFormat(undefined, { timeZone: el.dataset.clock, hour: 'numeric', minute: '2-digit', ...(el.dataset.show === 'day' && { weekday: 'long' }) }).format(new Date()); } catch { warn(`no time zone called ${el.dataset.clock}`); }
    }
    for (const el of $$('time[data-until]')) {
      const s = Math.round((new Date(el.dataset.until) - Date.now()) / 1000);
      const [d, h, m] = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60];
      el.textContent = Number.isNaN(s) ? '–' : s <= 0 ? 'now' : d ? `${d} day${d > 1 ? 's' : ''}${h ? `, ${h} hr` : ''}` : h ? `${h} hr ${m} min` : m ? `${m} min` : `${s} s`;
    }
  }

  // --------------------------------------------------------------------- plots
  // <figure class="plot" data-fn="p * (1 + r / 100) ^ x; p" data-x="0,30"
  //   data-labels="invested;kept as cash" data-scrub="years" data-xlabel="years">
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs, text) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v); if (text !== undefined) el.textContent = text; return el; };
  const brief = (v) => { const a = Math.abs(v); return a >= 1e6 ? `${+(v / 1e6).toFixed(1)}M` : a >= 1e4 ? `${Math.round(v / 1e3)}k` : NUM.format(+v.toFixed(2)); };
  const ticks = (a, b, n) => { const s = 10 ** Math.floor(Math.log10((b - a) / n)); const m = [1, 2, 5, 10].find((k) => (b - a) / (s * k) <= n) * s; const out = []; for (let v = Math.ceil(a / m - 1e-9) * m; v <= b + m * 1e-6; v += m) out.push(+v.toFixed(8)); return out; };
  const INKS = ['var(--accent-ink)', 'var(--second)', 'var(--third)', 'var(--muted)'];
  function plots() {
    for (const el of $$('.plot[data-fn]')) {
      const part = partOf(el), scope = scopeOf(part);
      const [xa, xb] = nums(fill(el.dataset.x || '0,10', scope));
      const fns = split(el.dataset.fn), labels = split(el.dataset.labels).map((l) => fill(l, scope, 'number'));
      const at = el.dataset.scrub ? read(part, el.dataset.scrub) : undefined;
      const lines = fns.map((f) => Array.from({ length: 121 }, (_, i) => { const x = xa + ((xb - xa) * i) / 120; const y = Number(evaluate(f, scopeOf(part, { x }))); return [x, y]; }).filter(([, y]) => Number.isFinite(y)));
      const W = Math.min(Math.max(Math.round(el.clientWidth) || 340, 240), 760), H = Math.round(Math.min(Math.max(W * 0.5, 170), 260));
      const sig = JSON.stringify([W, xa, xb, at, labels, lines.map((l) => l.filter((_, i) => i % 10 === 0)), el.dataset.y && fill(el.dataset.y, scope)]);
      if (el.dataset.drawn === sig || !lines.flat().length) continue;
      el.dataset.drawn = sig;
      const ys = lines.flat().map((p) => p[1]);
      let [ya, yb] = el.dataset.y ? nums(fill(el.dataset.y, scope)) : [Math.min(0, ...ys), Math.max(0, ...ys) * 1.06];
      if (ya === yb) yb += 1;
      const L = 40, Rr = 12, T = 12, B = el.dataset.xlabel ? 36 : 22;
      const X = (x) => L + ((x - xa) / (xb - xa)) * (W - L - Rr), Y = (y) => T + ((yb - y) / (yb - ya)) * (H - T - B);
      const pic = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'plot-svg', role: 'img', 'aria-label': el.dataset.label || labels.join(', ') || 'Graph' });
      for (const v of ticks(ya, yb, 5)) { pic.append(svg('line', { x1: L, x2: W - Rr, y1: Y(v), y2: Y(v), class: v === 0 ? 'axis' : 'grid' }), svg('text', { x: L - 6, y: Y(v) + 4, 'text-anchor': 'end' }, brief(v))); }
      for (const v of ticks(xa, xb, 6)) pic.append(svg('text', { x: X(v), y: H - B + 15, 'text-anchor': 'middle' }, brief(v)));
      if (el.dataset.xlabel) pic.append(svg('text', { x: (L + W - Rr) / 2, y: H - 4, 'text-anchor': 'middle' }, el.dataset.xlabel));
      lines.forEach((line, k) => {
        const ink = INKS[k % INKS.length];
        const shown = line.filter(([, y]) => y >= ya - 1e-9 && y <= yb + 1e-9);
        if (!shown.length) return;
        pic.append(svg('path', { d: shown.map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(''), fill: 'none', stroke: ink, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }));
        if (typeof at === 'number') {
          const y = Number(evaluate(fns[k], scopeOf(part, { x: at })));
          if (Number.isFinite(y) && y >= ya && y <= yb) pic.append(svg('circle', { cx: X(at), cy: Y(y), r: 4.5, fill: ink, stroke: 'var(--card)', 'stroke-width': 1.5 }));
        }
      });
      if (typeof at === 'number') pic.insertBefore(svg('line', { x1: X(at), x2: X(at), y1: T, y2: H - B, class: 'at' }), pic.querySelector('path'));
      const old = el.querySelector(':scope > .plot-svg');
      if (labels.length) {
        const key = el.querySelector(':scope > .key') ?? el.insertBefore(document.createElement('div'), el.firstChild);
        key.className = 'key';
        key.replaceChildren(...labels.map((words, k) => { const s = document.createElement('span'); s.textContent = words; s.style.setProperty('--ink-of', INKS[k % INKS.length]); return s; }));
      }
      if (old) { old.replaceChildren(...pic.childNodes); setAttr(old, 'viewBox', pic.getAttribute('viewBox')); setAttr(old, 'aria-label', pic.getAttribute('aria-label')); }
      else {
        const key = el.querySelector(':scope > .key');
        if (key) key.after(pic); else el.prepend(pic);
        if (el.dataset.scrub) {
          const go = (e) => {
            const box = pic.getBoundingClientRect();
            const [a, b] = nums(fill(el.dataset.x || '0,10', scopeOf(part)));
            const W = pic.viewBox.baseVal.width;
            const px = ((e.clientX - box.left) / box.width) * W;
            const step = Number(el.dataset.step) || 1;
            const v = Math.round((a + ((px - L) / (W - L - Rr)) * (b - a)) / step) * step;
            change(part, el.dataset.scrub, Math.min(Math.max(v, a), b));
          };
          pic.addEventListener('pointerdown', (e) => { e.preventDefault(); pic.setPointerCapture(e.pointerId); go(e); });
          pic.addEventListener('pointermove', (e) => { if (pic.hasPointerCapture(e.pointerId)) go(e); });
        }
      }
    }
  }

  // ----------------------------------------------------------------- links out
  setups.push(() => { for (const nav of fresh('nav.out', true)) {
    const q = encodeURIComponent(nav.dataset.q || ''), map = nav.dataset.map && encodeURIComponent(nav.dataset.map);
    const links = [map && ['Map', `https://www.google.com/maps/search/?api=1&query=${map}`], nav.dataset.site && ['Website', nav.dataset.site], nav.dataset.menu && ['Menu', nav.dataset.menu], q && ['Photos', `https://www.google.com/search?udm=2&q=${q}`], q && ['Search', `https://www.google.com/search?q=${q}`]].filter(Boolean);
    for (const [words, href] of links) { const a = document.createElement('a'); Object.assign(a, { href, target: '_blank', rel: 'noopener noreferrer', textContent: words }); nav.append(a); }
  } });
  // A picture that doesn't load leaves no broken box behind.
  setups.push(() => { for (const img of fresh('img')) {
    const gone = () => (img.closest('figure') ?? img).remove();
    if (img.complete && !img.naturalWidth && img.src) gone(); else img.addEventListener('error', gone);
  } });

  // -------------------------------------------------------------------- layout
  // Margin notes sit level with the paragraph before them; later notes stack
  // under earlier ones, and a part that runs the full width moves below a note.
  const WIDE = '.wide, .row, .walk, table, ol.line, .bars, .ask, .items, .photos, .versions-side';
  const desk = matchMedia('(min-width: 680px)');
  setups.push(() => { for (const el of [root, ...root.children]) if (el === root || el.matches('div[data-part]')) el.classList.add('flow'); });
  let shape = '';
  function layout() {
    const flow = [];
    for (const el of root.children) if (el.matches('.flow')) flow.push(...el.children); else flow.push(el);
    const seen = flow.filter((el) => !el.hidden && !el.matches('style, script, template'));
    const notes = seen.filter((el) => el.matches('aside.note'));
    const on = notes.length > 0 && desk.matches;
    const now = on ? `${root.clientWidth}:${seen.map((el) => el.offsetHeight).join()}` : 'off';
    if (now === shape) return;
    root.toggleAttribute('data-notes', on);
    for (const el of flow) { if (el.matches('aside.note')) el.style.top = ''; el.style.removeProperty('--clear'); el.classList.remove('cleared'); }
    root.style.minHeight = '';
    if (on) {
      const y0 = root.getBoundingClientRect().top;
      const top = (el) => el.getBoundingClientRect().top - y0;
      let floor = 0;
      seen.forEach((el, i) => {
        if (el.matches('aside.note')) {
          let b = i - 1;
          while (b >= 0 && seen[b].matches('aside.note')) b -= 1;
          const at = b < 0 ? 0 : seen[b].matches(WIDE) ? top(seen[b]) + seen[b].offsetHeight + 10 : top(seen[b]);
          el.style.top = `${Math.round(Math.max(at, floor))}px`;
          floor = Math.max(at, floor) + el.offsetHeight + 16;
        } else if (el.matches(WIDE) && top(el) < floor) {
          el.style.setProperty('--clear', `${Math.ceil(floor - top(el) + (parseFloat(getComputedStyle(el).marginTop) || 0))}px`);
          el.classList.add('cleared');
        }
      });
      root.style.minHeight = `${Math.ceil(floor)}px`;
    }
    shape = on ? `${root.clientWidth}:${seen.map((el) => el.offsetHeight).join()}` : 'off';
  }
  // A drawing is never blown up past the size its labels were drawn for.
  setups.push(() => { for (const pic of fresh('figure > svg[viewBox]:not(.plot-svg)')) {
    const w = pic.viewBox.baseVal?.width;
    if (w) pic.style.maxWidth = `${Math.round(w * 1.15)}px`;
  } });

  // "$" and "%" stay on the line of the value they belong to.
  setups.push(() => { for (const el of fresh('.v', true, (el) => !growing.has(el.parentElement) && el !== document.activeElement)) {
    const before = el.previousSibling, after = el.nextSibling;
    const a = before?.nodeType === 3 ? /[^\s]+$/.exec(before.data)?.[0] ?? '' : '', b = after?.nodeType === 3 ? /^[^\s]+/.exec(after.data)?.[0] ?? '' : '';
    if ((!a && !b) || el.parentElement.matches('.nb')) continue;
    const hold = document.createElement('span');
    hold.className = 'nb';
    if (a) before.data = before.data.slice(0, -a.length);
    if (b) after.data = after.data.slice(b.length);
    el.replaceWith(hold);
    hold.append(a, el, b);
  } });

  let tall = 0;
  function measure(force) {
    const h = Math.ceil(root.getBoundingClientRect().height);
    if (h && (force || h !== tall)) { tall = h; tell('size', { height: h }); }
  }

  // ------------------------------------------------------- a page still arriving
  // The host sends the answer so far, again and again. What is already on the
  // page stays where it is, so a value someone changed, a tick or a running
  // timer outlives the next piece; only the end of the page grows. `was` is the
  // answer as last parsed, and `shown` leads from its nodes to the page's own.
  let was = null;
  const shown = new WeakMap();
  function copyOf(node) {
    const copy = document.importNode(node, true);
    const pair = (a, b) => { shown.set(a, b); a.childNodes.forEach((n, i) => pair(n, b.childNodes[i])); };
    pair(node, copy);
    return copy;
  }
  const alike = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && (a.nodeType !== 1 || a.cloneNode().isEqualNode(b.cloneNode()));
  function extend(before, now) {
    const old = [...before.childNodes], next = [...now.childNodes], here = shown.get(before);
    shown.set(now, here);
    const keep = (a, b) => { shown.set(b, shown.get(a)); a.childNodes.forEach((n, i) => keep(n, b.childNodes[i])); };
    next.forEach((node, i) => {
      const prior = old[i];
      if (!prior) here.append(copyOf(node));
      else if (prior.isEqualNode(node)) keep(prior, node);
      else if (i === old.length - 1 && alike(prior, node)) {
        if (node.nodeType === 1) extend(prior, node);
        else { shown.set(node, shown.get(prior)); shown.get(prior).data = node.data; }
      } else shown.get(prior).replaceWith(copyOf(node));
    });
    for (const gone of old.slice(next.length)) shown.get(gone).remove();
  }
  function grow(html, open) {
    const box = document.createElement('template');
    // The parser drops a tag that isn't finished. Half an entity and a lone "<"
    // it would show as text, so they wait.
    box.innerHTML = open ? html.replace(/(&[#\w]*|<\/?)$/, '') : html;
    const ends = [];
    if (open) for (let n = box.content.lastChild; n; n = n.lastChild) ends.push(n);
    // Half a style sheet would restyle the page as it came.
    const sheet = ends.find((n) => n.nodeName === 'STYLE');
    if (sheet) { ends.splice(ends.indexOf(sheet)); sheet.remove(); }
    if (!was) { was = document.createDocumentFragment(); shown.set(was, root); root.replaceChildren(); }
    extend(was, box.content);
    was = box.content;
    growing = new Set(ends.map((n) => shown.get(n)));
    if (open) growing.add(root);
    root.toggleAttribute('aria-busy', open);
    if (open) root.setAttribute('aria-busy', 'true');
    setup();
    draw();
    tick();
    measure();
  }

  setup();
  draw();
  tick();
  setInterval(tick, 1000);
  new ResizeObserver(() => { plots(); layout(); measure(); }).observe(root);
  addEventListener('load', () => { shape = ''; layout(); measure(true); });
  root.dataset.ready = '';
  tell('ready', {});
})();
