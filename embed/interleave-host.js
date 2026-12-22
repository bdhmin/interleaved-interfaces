// Draw interleaved answers inside your own chat.
//
//   import { stream } from './interleave-host.js';
//   const reply = stream(slot, { markdown: yourMarkdown, onAnswer: (text) => send(text) });
//   for await (const words of model) reply.write(words);
//   reply.end();
//
// For a reply you already have in full, split() cuts it into its pieces and
// mount() draws one page.
//
// Each answer runs in a sandboxed frame of its own origin, under a policy that
// allows no script but the runtime and no request but the pictures you allow.

const ASSETS = new URL('../skills/interleaved-interfaces/assets/', import.meta.url);
let files;

const sha256 = async (text) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))));

function load(assets) {
  const get = async (name) => {
    const res = await fetch(new URL(name, assets));
    if (!res.ok) throw new Error(`Couldn't load ${name} (${res.status})`);
    return res;
  };
  // The frame can't ask for a file, so the font goes in with the sheet.
  const inline = async (name) => [name, `data:font/woff2;base64,${btoa(Array.from(new Uint8Array(await (await get(name)).arrayBuffer()), (b) => String.fromCharCode(b)).join(''))}`];
  files ??= Promise.all([get('interleave.css').then((r) => r.text()), get('interleave.js').then((r) => r.text()), ...['geist.woff2', 'geist-ext.woff2'].map(inline)])
    .then(async ([css, js, ...fonts]) => ({ css: fonts.reduce((s, [name, data]) => s.replace(`"${name}"`, data), css), js, hash: await sha256(js) }));
  files.catch(() => { files = undefined; });
  return files;
}

/** A reply cut into markdown and answer pages, in order. A page whose fence
 *  hasn't closed yet comes back with `open: true`. */
export function split(reply, { arriving = false } = {}) {
  const out = [];
  // While it arrives, the last line may be the start of a fence. It waits
  // until it is clear what it is.
  if (arriving) reply = reply.replace(/(^|\n)(`+|~+)([a-z]*)$/, (line, nl, marks, word) => (!word || (marks.length > 2 && 'interleave'.startsWith(word)) ? nl : line));
  const fence = /^(`{3,}|~{3,})interleave[^\n]*\n([\s\S]*?)(?:^\1[ \t]*$|$(?![\s\S]))/gm;
  let at = 0;
  for (const m of String(reply).matchAll(fence)) {
    const before = reply.slice(at, m.index);
    if (before.trim()) out.push({ kind: 'text', source: before });
    out.push({ kind: 'page', source: m[2], open: !m[0].trimEnd().endsWith(m[1]) });
    at = m.index + m[0].length;
  }
  if (reply.slice(at).trim()) out.push({ kind: 'text', source: reply.slice(at) });
  return out;
}

/** Draw one answer in `slot`. Returns { frame, update(source, { open }), theme(name), remove() }.
 *  open            the answer is still arriving: draw what there is, and give
 *                  update() the rest as it comes, with open: false at the end
 *  onAnswer(text)  a button in the answer was pressed: send this as the next message
 *  theme           'light' or 'dark'; left out, the answer follows the system
 *  css             your own custom properties, e.g. ':root { --accent-ink: teal }'
 *  images          where pictures may load from, e.g. ['https://upload.wikimedia.org'];
 *                  none by default, since a picture's address can carry text out
 *  assets          where the skill's assets folder is served from */
export async function mount(slot, source, { onAnswer = () => {}, theme, css = '', images = [], assets = ASSETS, open = false } = {}) {
  const own = await load(assets);
  const policy = `default-src 'none'; img-src data: ${images.join(' ')}; font-src data:; style-src 'unsafe-inline'; script-src 'sha256-${own.hash}'; base-uri 'none'; form-action 'none'`;
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-scripts allow-popups allow-popups-to-escape-sandbox');
  frame.title = 'Answer';
  frame.style.cssText = 'display:block;width:100%;height:0;border:0;background:transparent';
  // A frame whose scheme differs from its page's is painted opaque, so they are kept the same.
  const dress = (name) => { frame.style.colorScheme = name === 'dark' || name === 'light' ? name : 'light dark'; };
  dress(theme);
  const say = (more) => frame.contentWindow?.postMessage({ interleaveHost: true, ...more }, '*');
  // Sent at most every 60 ms: a reply arrives in dozens of pieces a second.
  let ready = false, waiting = null, beat = 0;
  const send = () => {
    if (!ready || !waiting || beat) return;
    say(waiting);
    waiting = null;
    beat = setTimeout(() => { beat = 0; send(); }, 60);
  };
  const update = (page, { open = false } = {}) => { waiting = { page: String(page), open }; send(); };
  if (open) update(source, { open });
  const hear = (e) => {
    if (e.source !== frame.contentWindow || e.data?.interleave !== true) return;
    const { what, height, text } = e.data;
    if (what === 'ready') { say({ theme }); ready = true; send(); }
    if (what === 'size' && Number.isFinite(height)) frame.style.height = `${Math.min(Math.max(height, 0), 20000)}px`;
    if (what === 'answer' && typeof text === 'string') onAnswer(text.slice(0, 4000));
    if (what === 'copy' && typeof text === 'string') navigator.clipboard?.writeText(text).catch(() => {});
  };
  addEventListener('message', hear);
  const safe = (s) => s.replace(/<\/style/gi, '<\\/style');
  frame.srcdoc = `<!doctype html><html lang="en"${theme ? ` data-theme="${theme === 'dark' ? 'dark' : 'light'}"` : ''}><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${safe(own.css)}</style><style>${safe(css)}</style></head><body><main class="il">${open ? '' : source}</main><script>${own.js}</script></body></html>`;
  slot.append(frame);
  return { frame, update, theme: (name) => { dress(name); say({ theme: name }); }, remove() { clearTimeout(beat); removeEventListener('message', hear); frame.remove(); } };
}

/** Draw a whole reply as it arrives: markdown through your own renderer, and
 *  each answer page growing in one frame. Returns { write(words), end(), remove() }.
 *  markdown(text)  returns the element to show for a piece of markdown
 *  The rest is as for mount(). */
export function stream(slot, { markdown, ...options } = {}) {
  let reply = '';
  const drawn = [];
  const show = (arriving) => split(reply, { arriving }).forEach((piece, i) => {
    let at = drawn[i];
    if (at && at.kind !== piece.kind) { for (const old of drawn.splice(i)) old.remove(); at = undefined; }
    if (at && at.source === piece.source && at.open === (arriving && piece.open)) return;
    const open = Boolean(arriving && piece.open);
    if (!at) {
      const box = document.createElement('div');
      slot.append(box);
      at = drawn[i] = { kind: piece.kind, remove: () => { at.gone = true; at.page?.then((p) => p.remove(), () => {}); box.remove(); }, box };
      if (piece.kind === 'page') at.page = mount(box, piece.source, { ...options, open: true });
    }
    Object.assign(at, { source: piece.source, open });
    if (piece.kind === 'page') at.page.then((p) => { if (!at.gone) p.update(piece.source, { open }); });
    else at.box.replaceChildren(markdown(piece.source));
  });
  return {
    write(words) { reply += words; show(true); },
    async end() { show(false); await Promise.all(drawn.map((at) => at.page)); },
    remove() { for (const at of drawn.splice(0)) at.remove(); },
  };
}
