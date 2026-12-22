// node demo/run.mjs [ids] [conditions]   Asks each question three ways, one
// call each, no tools, and keeps every reply as it came in demo/runs/.
// Needs the claude command. MODEL and EFFORT choose what answers.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.join(HERE, '../skills/interleaved-interfaces');
const read = (f) => fs.readFileSync(path.join(SKILL, f), 'utf8');
const [ids = '', conds = 'text,component,interleave'] = process.argv.slice(2);
const MODEL = process.env.MODEL || 'claude-opus-5-6', EFFORT = process.env.EFFORT || 'high';

const BASE = 'You are answering one person\'s question in a chat. You have no tools and know nothing about who is asking beyond their message. Use no names.';
const SYSTEM = {
  text: `${BASE} The chat draws markdown.`,
  component: `${BASE} The chat draws markdown, and it can also draw interactive UI components: put a self-contained HTML document with inline CSS and JavaScript in a \`\`\`html block and it appears in the chat at that place. Include one when it helps.`,
  interleave: `${BASE} The chat draws markdown, and it draws \`interleave\` blocks. You have this skill:\n\n${read('SKILL.md')}\n\n---\n\n${read('references/parts.md')}\n\n---\n\n${read('references/examples.md')}`,
};

function ask(system, text) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'ask-'));
  return new Promise((done) => {
    const child = spawn('claude', ['-p', text, '--model', MODEL, '--effort', EFFORT, '--system-prompt', system, '--tools', '', '--setting-sources', 'project', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--output-format', 'json'],
      { cwd, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1' } });
    let out = '', err = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('close', () => { fs.rmSync(cwd, { recursive: true, force: true }); try { done(JSON.parse(out)); } catch { done({ is_error: true, result: err || out }); } });
  });
}

const jobs = JSON.parse(fs.readFileSync(path.join(HERE, 'prompts.json'), 'utf8')).filter((p) => !ids || ids.split(',').includes(p.id)).flatMap((p) => conds.split(',').map((c) => [p, c]));
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [p, cond] = job, t0 = Date.now();
    const r = await ask(SYSTEM[cond], p.ask);
    if (r.is_error || !r.result) { console.log(`FAIL ${p.id} ${cond}: ${String(r.result).slice(0, 200)}`); continue; }
    fs.mkdirSync(path.join(HERE, 'runs', p.id), { recursive: true });
    fs.writeFileSync(path.join(HERE, 'runs', p.id, `${cond}.md`), r.result.trim() + '\n');
    console.log(`${p.id} ${cond} ${Math.round((Date.now() - t0) / 1000)} s, ${r.usage?.output_tokens} tokens`);
  }
}));
