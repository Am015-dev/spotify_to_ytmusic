#!/usr/bin/env node
// game-dev MCP server (dev only): an agent reads a live game's state and drives it with real input, instead of the owner
// describing bugs in words. Local stdio JSON-RPC (MCP 2025-06-18), no deps beyond Playwright. Registered in /.mcp.json.
//   node games-src/scripts/gx-mcp.js            starts devserve.py --src on 127.0.0.1 (or attaches to GX_DEV_URL)
// Env: GX_CHROMIUM=/path/to/chrome (when the Playwright build does not match the installed browser), GX_DEV_URL=http://localhost:8810 (attach), GX_SLUG=wildhaven (default game), GX_PROFILE=pc|iphone15|iphone15l.
// Works for any game whose build includes shell/gx-devreport.js (window.__devState) and defines window.GXDEV_GAME.
// Optional per-game idle hook: window.GXDEV_IDLE() -> true when input is accepted again (else: state stable for 300 ms).
// Never expose it: the page and devserve bind to 127.0.0.1 only; no auth.
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), readline = require('readline');
const { chromium, devices } = require('playwright');
const SP = path.resolve(__dirname, '..'), REPORTS = path.join(SP, '.reports'), SHOTS = path.join(REPORTS, 'mcp-shots');
const PROFILES = {
  pc: { viewport: { width: 1912, height: 936 }, deviceScaleFactor: 1 },
  iphone15: Object.assign({}, devices['iPhone 15'], { defaultBrowserType: undefined }),
  iphone15l: Object.assign({}, devices['iPhone 15 landscape'], { defaultBrowserType: undefined }),
};
const log = (...a) => process.stderr.write('[gx-mcp] ' + a.join(' ') + '\n');
const sleep = ms => new Promise(r => setTimeout(r, ms));

let base = process.env.GX_DEV_URL ? process.env.GX_DEV_URL.replace(/\/$/, '') : null, serveProc = null;
let browser = null, ctx = null, page = null, cur = { slug: process.env.GX_SLUG || 'wildhaven', scn: null, profile: process.env.GX_PROFILE || 'pc' }, errs = [];

// Realtime log: one ring buffer (cap 2000) with a growing seq, kept across reloads. Filled from the page (console, uncaught
// errors, failed requests, navigations) and from this server's own tool calls (kind 'action'). Read with getLogs{since}.
const LOGS = []; let logSeq = 0;
function addLog(kind, text) { LOGS.push({ seq: ++logSeq, t: Date.now(), kind, text: String(text).slice(0, 1000) }); if (LOGS.length > 2000) LOGS.shift(); }

// Browser: GX_CHROMIUM, else the stock Playwright build, else the container's /opt/pw-browsers/chromium (build mismatch fallback).
async function launchBrowser() {
  if (process.env.GX_CHROMIUM) return chromium.launch({ executablePath: process.env.GX_CHROMIUM });
  try { return await chromium.launch(); } catch (e) {
    for (const p of ['/opt/pw-browsers/chromium', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome']) if (fs.existsSync(p)) return chromium.launch({ executablePath: p });
    throw e;
  }
}

function startServe() {
  return new Promise((res, rej) => {
    serveProc = spawn('python3', [path.join(__dirname, 'devserve.py'), '--src'], { stdio: ['ignore', 'pipe', 'pipe'] });
    const t = setTimeout(() => rej(new Error('devserve.py gave no DEV_URL in 15 s')), 15000);
    readline.createInterface({ input: serveProc.stdout }).on('line', l => {
      const m = /^DEV_URL (http:\/\/localhost:\d+)/.exec(l);
      if (m) { clearTimeout(t); res(m[1]); } else log('devserve:', l);
    });
    serveProc.stderr.on('data', d => log('devserve!', String(d).trim()));
    serveProc.on('exit', c => { clearTimeout(t); rej(new Error('devserve.py exited ' + c)); });
  });
}

async function ensureBase() { if (!base) base = await startServe(); return base; }

// Open (or reopen) the page on /<slug>/?dev=1[&scn=id] in the given profile; waits for GXSCN.ready when a scenario is set.
async function open(o) {
  o = Object.assign({}, cur, o || {});
  if (!PROFILES[o.profile]) throw new Error('profile must be one of ' + Object.keys(PROFILES).join(', '));
  await ensureBase();
  if (!browser) browser = await launchBrowser();
  if (!ctx || o.profile !== cur.profile) {
    if (ctx) await ctx.close();
    ctx = await browser.newContext(Object.assign({ serviceWorkers: 'block' }, PROFILES[o.profile]));
    page = null;
  }
  if (!page) { page = await ctx.newPage(); page.on('pageerror', e => { errs.push(String(e.message).slice(0, 200)); addLog('pageerror', String(e.stack || e.message)); });
    page.on('console', m => addLog('console.' + m.type(), m.text()));
    page.on('requestfailed', r => addLog('requestfailed', r.method() + ' ' + r.url() + ' ' + ((r.failure() || {}).errorText || '')));
    page.on('framenavigated', f => { if (f === page.mainFrame()) addLog('navigate', f.url()); }); }
  errs = [];
  const url = `${base}/${o.slug}/?dev=1` + (o.scn ? '&scn=' + encodeURIComponent(o.scn) : '');
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  if (o.scn) await page.waitForFunction(() => window.GXSCN && window.GXSCN.ready, null, { timeout: 30000 });
  else await page.waitForFunction(() => !!window.__devState, null, { timeout: 15000 }).catch(() => { throw new Error('no window.__devState: is shell/gx-devreport.js in this build?'); });
  cur = o; await idle();
  return url;
}
async function ensurePage() { if (!page) await open(); return page; }

// Explicit idle predicate with a timeout: GXDEV_IDLE() if the game defines it, else the state fingerprint stops changing.
async function idle(ms) {
  const t0 = Date.now(), lim = ms || 8000; let last = null, same = 0;
  while (Date.now() - t0 < lim) {
    const s = await page.evaluate(() => { try { if (window.GXDEV_IDLE) return window.GXDEV_IDLE() ? 'idle' : 'busy:' + Date.now();
      return JSON.stringify(window.GXDEV_GAME ? window.GXDEV_GAME().summary : null) + document.body.innerHTML.length; } catch (e) { return 'err'; } }).catch(() => 'nav');
    if (s === 'idle') return true;
    same = s === last ? same + 1 : 0; last = s;
    if (same >= 3) return true;
    await sleep(100);
  }
  return false;
}

async function shot(name) {
  fs.mkdirSync(SHOTS, { recursive: true });
  const buf = await page.screenshot(), f = path.join(SHOTS, (name || 'shot') + '-' + Date.now() + '.png');
  fs.writeFileSync(f, buf);
  return { b64: buf.toString('base64'), file: path.relative(path.dirname(SP), f) };
}
const text = o => ({ content: [{ type: 'text', text: JSON.stringify(o, null, 1) }] });
const withShot = async (o, name) => { const s = await shot(name); o.shot = s.file; return { content: [{ type: 'text', text: JSON.stringify(o, null, 1) }, { type: 'image', data: s.b64, mimeType: 'image/png' }] }; };
// every action returns only after idle; on a timeout the result carries a screenshot
const settled = async (o, name) => { o.idle = await idle(); o.pageErrors = errs.splice(0); return o.idle ? text(o) : withShot(o, name + '-timeout'); };

const S = (props, req) => ({ type: 'object', properties: props || {}, required: req || [] });
const TOOLS = [
  { name: 'getState', description: 'Live game state: window.__devState() = url, scn, build md5, viewport, GXDEV_GAME() summary + full engine state G. full=false drops G.',
    inputSchema: S({ full: { type: 'boolean' } }),
    run: async a => { await ensurePage(); const s = await page.evaluate(() => window.__devState ? window.__devState() : null);
      if (s && a.full === false && s.game) delete s.game.G; return text({ slug: cur.slug, profile: cur.profile, state: s, pageErrors: errs.slice() }); } },
  { name: 'screenshot', description: 'PNG of the current page (also saved under games-src/.reports/mcp-shots/).', inputSchema: S({ name: { type: 'string' } }),
    run: async a => { await ensurePage(); return withShot({ slug: cur.slug, scn: cur.scn, url: page.url() }, a.name); } },
  { name: 'loadScenario', description: 'Open /<slug>/?dev=1&scn=<id> and wait for GXSCN.ready. id omitted = plain game. slug/profile (pc, iphone15, iphone15l) switch game/device.',
    inputSchema: S({ id: { type: 'string' }, slug: { type: 'string' }, profile: { type: 'string', enum: Object.keys(PROFILES) } }),
    run: async a => { const url = await open({ scn: a.id || null, slug: a.slug || cur.slug, profile: a.profile || cur.profile });
      const info = await page.evaluate(() => window.GXSCN ? { id: GXSCN.id, error: GXSCN.error || null, checks: (GXSCN.checks || []).length } : null);
      return text({ url, scenario: info, pageErrors: errs.splice(0) }); } },
  { name: 'listScenarios', description: 'Scenario ids of a game (?scn=list).', inputSchema: S({ slug: { type: 'string' } }),
    run: async a => { const { listScn } = require('./scn-run.js'); await ensureBase(); if (!browser) browser = await launchBrowser();
      const r = await listScn(browser, base, a.slug || cur.slug); return text({ slug: a.slug || cur.slug, scenarios: r.list.map(s => ({ id: s.id, title: s.title || s.name || '' })), errors: r.errs }); } },
  { name: 'tap', description: 'Real tap (touch profiles) or click on a CSS selector (first match) or {x,y}; returns after idle.',
    inputSchema: S({ selector: { type: 'string' }, x: { type: 'number' }, y: { type: 'number' } }),
    run: async a => { await ensurePage(); let x = a.x, y = a.y;
      if (a.selector) { const b = await page.locator(a.selector).first().boundingBox({ timeout: 5000 }); if (!b) throw new Error('not visible: ' + a.selector); x = b.x + b.width / 2; y = b.y + b.height / 2; }
      if (typeof x !== 'number' || typeof y !== 'number') throw new Error('give selector or x and y');
      PROFILES[cur.profile].hasTouch ? await page.touchscreen.tap(x, y) : await page.mouse.click(x, y);
      return settled({ tapped: { x: Math.round(x), y: Math.round(y), selector: a.selector || null } }, 'tap'); } },
  { name: 'key', description: 'Press a key (Playwright names: Enter, Escape, ArrowLeft, F1, a ...); returns after idle.', inputSchema: S({ name: { type: 'string' } }, ['name']),
    run: async a => { await ensurePage(); await page.keyboard.press(a.name); return settled({ key: a.name }, 'key'); } },
  { name: 'type', description: 'Type text into the focused element; returns after idle.', inputSchema: S({ text: { type: 'string' } }, ['text']),
    run: async a => { await ensurePage(); await page.keyboard.type(a.text); return settled({ typed: a.text.length }, 'type'); } },
  { name: 'getLogs', description: 'Realtime page log: console output, uncaught errors, failed requests, navigations and this server\'s own actions, each with a seq. Pass since=<last seq> to read only new entries; waitMs blocks (max 30000) until something newer than since arrives. kind = prefix filter (console, pageerror, action...). Also returns the game\'s own log tail (GXDEV_GAME().summary.lastLog) and the last seq.',
    inputSchema: S({ since: { type: 'number' }, kind: { type: 'string' }, limit: { type: 'number' }, waitMs: { type: 'number' } }),
    run: async a => { await ensurePage(); const since = a.since || 0, t0 = Date.now(), lim = Math.min(a.waitMs || 0, 30000);
      const pick = () => LOGS.filter(l => l.seq > since && (!a.kind || l.kind.indexOf(a.kind) === 0));
      while (!pick().length && Date.now() - t0 < lim) await sleep(100);
      const es = pick().slice(-(a.limit || 200));
      const game = await page.evaluate(() => { try { return window.GXDEV_GAME ? (window.GXDEV_GAME().summary || {}).lastLog || null : null; } catch (e) { return null; } }).catch(() => null);
      return text({ lastSeq: logSeq, entries: es, gameLog: game }); } },
  { name: 'evalJS', description: 'DEV ONLY, arbitrary code in the page: evaluate a JavaScript expression (awaits promises) and return the JSON result (cut at 20 kB). Use it to read internals (e.g. WHP.game().pl[0]) or call engine functions. No sandbox: 127.0.0.1 only. Returns after idle.',
    inputSchema: S({ expr: { type: 'string' } }, ['expr']),
    run: async a => { await ensurePage(); addLog('action', 'evalJS ' + a.expr);
      const r = await page.evaluate(async e => { try { const v = await (0, eval)(e); return { ok: true, v: v === undefined ? null : JSON.parse(JSON.stringify(v, (k, x) => typeof x === 'function' ? '[fn]' : x)) }; } catch (err) { return { ok: false, err: String(err && err.stack || err) }; } }, a.expr);
      if (!r.ok) throw new Error(r.err.slice(0, 800));
      const out = JSON.stringify(r.v);
      return settled({ result: out && out.length > 20000 ? out.slice(0, 20000) + '…(cut)' : r.v }, 'eval'); } },
  { name: 'act', description: 'Direct game control through the game\'s own hook window.GXDEV_ACT(name, args) (no taps). act with no name lists the actions the game offers (GXDEV_ACT("list")). Games without the hook return an error. Returns after idle.',
    inputSchema: S({ name: { type: 'string' }, args: { type: 'object' } }),
    run: async a => { await ensurePage(); const n = a.name || 'list'; addLog('action', 'act ' + n + ' ' + JSON.stringify(a.args || {}));
      const r = await page.evaluate(async x => { if (!window.GXDEV_ACT) return { ok: false, err: 'this game defines no window.GXDEV_ACT (see wildhaven/src/dev.js)' };
        try { const v = await window.GXDEV_ACT(x.n, x.args || {}); return { ok: true, v: v === undefined ? null : JSON.parse(JSON.stringify(v)) }; } catch (e) { return { ok: false, err: String(e && e.message || e) }; } }, { n, args: a.args });
      if (!r.ok) throw new Error(r.err); return settled({ act: n, result: r.v }, 'act'); } },
  { name: 'runChecks', description: 'Run one ?scn= scenario with the same checks CI uses (scn-run.js checkScenario) at 390x763, 375x553 or 1366x768.',
    inputSchema: S({ id: { type: 'string' }, slug: { type: 'string' }, size: { type: 'string', enum: ['390x763', '375x553', '1366x768'] } }, ['id']),
    run: async a => { const { runOne, SIZES } = require('./scn-run.js'); await ensureBase(); if (!browser) browser = await launchBrowser();
      const sz = SIZES.find(s => s.id === (a.size || '390x763')); const r = await runOne(browser, base, a.slug || cur.slug, { id: a.id }, sz);
      return text({ id: r.id, slug: a.slug || cur.slug, size: r.size, ok: r.ok, fails: r.fails, sec: r.sec }); } },
  { name: 'pendingReports', description: 'Bug-tool batches the owner sent (games-src/.reports/*/report.md), newest first. dir = return that report in full.',
    inputSchema: S({ dir: { type: 'string' }, limit: { type: 'number' } }),
    run: async a => { const ds = fs.existsSync(REPORTS) ? fs.readdirSync(REPORTS).filter(d => fs.existsSync(path.join(REPORTS, d, 'report.md'))).sort().reverse() : [];
      if (a.dir) { const d = path.basename(a.dir); if (!ds.includes(d)) throw new Error('no report ' + d);
        return text({ dir: 'games-src/.reports/' + d, files: fs.readdirSync(path.join(REPORTS, d)), report: fs.readFileSync(path.join(REPORTS, d, 'report.md'), 'utf8') }); }
      return text(ds.slice(0, a.limit || 20).map(d => { const md = fs.readFileSync(path.join(REPORTS, d, 'report.md'), 'utf8');
        return { dir: 'games-src/.reports/' + d, notes: +((/- notes: (\d+)/.exec(md) || [])[1] || 0), page: (/- page: (.*)/.exec(md) || [])[1] || null, titles: md.split('\n').filter(l => /^## \d+\./.test(l)) }; })); } },
];

const PROTO = '2025-06-18';
async function handle(m) {
  if (m.method === 'initialize') return { protocolVersion: (m.params && m.params.protocolVersion) || PROTO, capabilities: { tools: {} }, serverInfo: { name: 'game-dev', version: '1.0.0' } };
  if (m.method === 'ping') return {};
  if (m.method === 'tools/list') return { tools: TOOLS.map(t => ({ name: t.name, description: t.description, inputSchema: t.inputSchema })) };
  if (m.method === 'tools/call') {
    const t = TOOLS.find(t => t.name === m.params.name);
    if (!t) throw Object.assign(new Error('unknown tool ' + m.params.name), { code: -32602 });
    try { return await t.run(m.params.arguments || {}); }
    catch (e) { const r = text({ error: String(e.message).slice(0, 400) }); r.isError = true;
      if (page) { try { const s = await shot('error'); r.content.push({ type: 'image', data: s.b64, mimeType: 'image/png' }); } catch (_) { } }
      return r; }
  }
  throw Object.assign(new Error('method not found: ' + m.method), { code: -32601 });
}

const send = o => process.stdout.write(JSON.stringify(o) + '\n');
let chain = Promise.resolve();   // one page: run calls in order
readline.createInterface({ input: process.stdin }).on('line', line => {
  if (!line.trim()) return;
  let m; try { m = JSON.parse(line); } catch (e) { return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } }); }
  if (m.id === undefined || m.id === null) return;   // notifications (initialized, cancelled)
  const ok = result => send({ jsonrpc: '2.0', id: m.id, result }), bad = e => send({ jsonrpc: '2.0', id: m.id, error: { code: e.code || -32603, message: String(e.message).slice(0, 400) } });
  // getLogs is read-only and may block (waitMs): it runs beside the action queue so an action can unblock it
  if (m.method === 'tools/call' && m.params && m.params.name === 'getLogs') handle(m).then(ok, bad);
  else chain = chain.then(() => handle(m)).then(ok, bad);
}).on('close', shutdown);

async function shutdown() { try { if (browser) await browser.close(); } catch (e) { } if (serveProc) serveProc.kill(); process.exit(0); }
process.on('SIGTERM', shutdown); process.on('SIGINT', shutdown);
