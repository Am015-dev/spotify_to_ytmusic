// Speed measurement of the shelf's board games on a throttled phone. Reads games/, changes nothing.
//   node measure.js load <slug...>   title / first-move timing, one run per game     -> out/load-<slug>[-2].json, shot jpg
//   node measure.js play <slug...>   5 minutes of random-but-legal-first play         -> out/play-<slug>.json
// Env: OUT=dir (default ./out), RUN=2 (suffix for a second load run), MINUTES=5, PAR=1
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), zlib = require('zlib');
const SRC = path.resolve(__dirname, '..', '..');
const { chromium } = require('playwright');
const gx = require(SRC + '/scripts/gx-serve.js');
const OUT = process.env.OUT || path.join(__dirname, 'out'), RUN = process.env.RUN || '', MIN = +(process.env.MINUTES || 5);
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
// monkey.js's in-page helper (actionable elements, deny list): reused as text, it is not a module
const MK = eval('`' + fs.readFileSync(SRC + '/scripts/monkey.js', 'utf8').split('const PAGE = `')[1].split('`;\n')[0] + '`');

// The live site sends text files gzipped; gx-serve does not. A small gzip front keeps the transfer sizes honest.
const zipped = new Map();
function front(base) {
  const s = http.createServer((q, r) => http.get(base + q.url, { headers: q.headers.range ? { range: q.headers.range } : {} }, up => {
    const type = up.headers['content-type'] || '', h = Object.assign({}, up.headers, { 'cache-control': 'max-age=600' });
    if (up.statusCode !== 200 || !/html|javascript|json|css|svg|gltf\+|text\//.test(type)) { r.writeHead(up.statusCode, h); return up.pipe(r); }
    const b = []; up.on('data', d => b.push(d)); up.on('end', () => {
      let z = zipped.get(q.url); if (!z) zipped.set(q.url, z = zlib.gzipSync(Buffer.concat(b)));
      h['content-encoding'] = 'gzip'; h['content-length'] = z.length; r.writeHead(200, h); r.end(z);
    });
  }));
  return new Promise(res => s.listen(0, '127.0.0.1', () => res({ base: 'http://127.0.0.1:' + s.address().port, close: () => s.close() })));
}

const IN_PAGE = `(() => {
  window.__lt = []; window.__taps = [];
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) __lt.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch (e) {}
  addEventListener('pointerdown', () => __taps.push(performance.now()), true);
  const vis = e => { const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8) return null;
    const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return null;
    const t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t)) ? { x, y } : null; };
  const label = e => (e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\\s+/g, ' ');
  const btns = () => [...document.querySelectorAll('button,[role=button],a[href],[data-a],.btn')].filter(e => !e.disabled);
  window.__find = res => { if (document.readyState === 'loading') return null; for (const s of res) { const re = new RegExp(s, 'i'); for (const e of btns()) { const t = label(e); if (t.length < 160 && !/^(rules|how to|journey|boxes|settings|practi|next \\+)|\\bonline\\b/i.test(t) && re.test(t)) { const p = vis(e); if (p) return { x: p.x, y: p.y, t, now: performance.now() }; } } } return null; };
  window.__targets = () => [...document.querySelectorAll('.bf-tgt,.glow,[data-legal],.legal,.playable,.can,.valid,.selectable,.canplay,.hl')].filter(e => vis(e)).length;
  window.__watch = () => { window.__mut = 0; const o = new MutationObserver(() => { window.__mut = performance.now(); o.disconnect(); }); o.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true }); };
})();`;
// title buttons, best first; then what a new player taps to get from there to the first move
const START = ['first game', '^(▶ ?)?play( ▶)?$', '^(▶ ?)?play\\b(?!.*\\b(online|again|how)\\b)', '^(start|begin)\\b', '^new (game|run)\\b', 'vs\\.? (the )?(computer|ai|bot)', '\\bplay\\b(?!.*\\b(online|again|how|card)\\b)'];
const NEXT = ['^(▶ ?)?let.?s smash', '^dive$', '^(start|begin)( (the )?(game|journey|match|duel|round|run|climb|race))?\\b', '^skip( (the )?(tutorial|tour|intro|story|guide))?\\b', '^(got it|ok(ay)?|continue|next|begin|start|deal|let.?s (go|play|begin)|ready|go|done|choose|confirm|to the (table|board)|take (my )?seat)\\b', '^(▶ ?)?(play|start|begin)\\b(?!.*\\b(online|again|how)\\b)', '\\b(start|begin) (the )?(game|round|run|match|journey|climb|race|duel|day)\\b', '^(easy|keep|take this|accept)\\b', '^(✕|×)$|^close$'];

async function open(base, slug) {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36' });
  await ctx.addInitScript(IN_PAGE);
  const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), net = new Map(), errs = [];
  page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  page.on('dialog', d => d.dismiss().catch(() => {}));
  await cdp.send('Network.enable');
  cdp.on('Network.requestWillBeSent', e => net.set(e.requestId, { url: e.request.url.replace(base, ''), wire: 0, raw: 0, done: false }));
  cdp.on('Network.dataReceived', e => { const n = net.get(e.requestId); if (n) { n.raw += e.dataLength; n.wire += e.encodedDataLength; } });
  cdp.on('Network.loadingFinished', e => { const n = net.get(e.requestId); if (n) { n.wire = Math.max(n.wire, e.encodedDataLength); n.done = true; } });
  // 4G: 9 Mbit/s down, 1.5 up, 150 ms round trip; processor 4x slower
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 9e6 / 8, uploadThroughput: 1.5e6 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  page.goto(base + '/' + slug + '/', { timeout: 120000 }).catch(e => errs.push('goto: ' + e.message.slice(0, 100)));
  return { browser, ctx, page, cdp, net, errs };
}
const ev = (page, f, a) => page.evaluate(f, a).catch(() => null);
const tap = (page, p) => page.touchscreen.tap(p.x, p.y).catch(() => {});
const sizes = net => [...net.values()].map(n => ({ url: n.url.slice(0, 120), wire: Math.round(n.wire), raw: Math.round(n.raw), done: n.done }));

// title -> first move. Returns timings in ms from navigation start / from the Play tap.
async function toFirstMove(o) {
  const { page } = o, t0 = Date.now(), r = { steps: [] };
  let b = null;
  while (!b && Date.now() - t0 < 60000) { b = await ev(page, s => window.__find && window.__find(s), START); if (!b) await sleep(150); }
  if (!b) return Object.assign(r, { fail: 'no start button within 60 s' });
  r.buttonShown = b.now; r.startLabel = b.t;
  for (let k = 0; k < 4; k++) {   // the title "answers" when a tap changes the page
    await ev(page, () => window.__watch()); const sent = await ev(page, () => performance.now()); await tap(page, b);
    let m = 0; for (let i = 0; i < 40 && !m; i++) { await sleep(50); m = await ev(page, () => window.__mut); }
    if (m) { r.titleAnswers = m; r.tapAt = sent; break; }
    b = await ev(page, s => window.__find(s), START) || b;
  }
  if (!r.titleAnswers) return Object.assign(r, { fail: 'tap on start button changed nothing' });
  r.atTitle = sizes(o.net);
  let quiet = 0, last = r.titleAnswers; const seen = {};
  const t1 = Date.now();
  while (Date.now() - t1 < 60000) {
    await sleep(250);
    const s = await ev(page, ([n, st]) => ({ b: window.__find(n), tg: window.__targets(), now: performance.now() }), [NEXT, START]);
    if (!s) continue;
    if (s.b && (seen[s.b.t] = (seen[s.b.t] || 0) + 1) <= 2) { await tap(page, s.b); r.steps.push(s.b.t.slice(0, 30)); last = s.now; quiet = 0; await sleep(350); continue; }
    if (s.tg) { r.firstMove = s.now; r.how = 'glowing target'; break; }
    if (!quiet) quiet = s.now;
    if (s.now - quiet > 6000) { r.firstMove = quiet; r.how = 'no button left to tap (approx.)'; break; }
  }
  if (!r.firstMove) return Object.assign(r, { fail: 'no first move within 60 s', last });
  r.moveWait = r.firstMove - r.tapAt;
  return r;
}

async function load(base, slug) {
  const o = await open(base, slug);
  const r = await toFirstMove(o);
  r.atMove = sizes(o.net); r.longTasks = await ev(o.page, () => window.__lt); r.errors = o.errs;
  await o.page.screenshot({ path: path.join(OUT, `shot-${slug}${RUN && '-' + RUN}.jpg`), type: 'jpeg', quality: 50, scale: 'css' }).catch(() => {});
  await o.browser.close();
  return r;
}

async function memory(o) {
  await o.cdp.send('HeapProfiler.collectGarbage').catch(() => {});
  await o.cdp.send('Performance.enable').catch(() => {});
  const m = Object.fromEntries((await o.cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
  const b = await o.browser.newBrowserCDPSession(), procs = (await b.send('SystemInfo.getProcessInfo')).processInfo, rss = {};
  for (const p of procs) if (/renderer|GPU/i.test(p.type)) { try { const kb = +/VmRSS:\s+(\d+)/.exec(fs.readFileSync(`/proc/${p.id}/status`, 'utf8'))[1]; rss[p.type] = (rss[p.type] || 0) + kb / 1024; } catch (e) {} }
  return { heapMB: m.JSHeapUsedSize / 1048576, nodes: m.Nodes, listeners: m.JSEventListeners, rss };
}

async function play(base, slug) {
  const o = await open(base, slug), { page } = o;
  const r = { first: await toFirstMove(o), restarts: 0, taps: 0, rival: [], own: [], samples: [] };
  delete r.first.atTitle;
  let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  const collect = async () => {   // long tasks: within 400 ms of a tap = answering the player; the rest = rival turns and animation
    const d = await ev(page, () => { const b = (window.__bot || []).splice(0), x = { lt: __lt.splice(0).filter(([t, d]) => !b.some(([a, z]) => t < z && t + d > a)), taps: __taps.slice(-60) }; return x; }); if (!d) return;
    for (const [t, dur] of d.lt) (d.taps.some(p => t + dur > p && t < p + 400) ? r.own : r.rival).push(Math.round(dur));
  };
  await collect(); r.own = []; r.rival = [];
  const t0 = Date.now(); let same = 0, prev = '', next = 60000;
  while (Date.now() - t0 < MIN * 60000) {
    await ev(page, MK);
    // the bot's own scan is timed, so that its long tasks are not counted as the game's
    const s = await ev(page, () => { const t = performance.now(), r = { a: window.__mk.actionable(), text: (document.body.innerText || '').slice(0, 3000) }; (window.__bot = window.__bot || []).push([t, performance.now()]); return r; });
    if (!s) { await sleep(1000); continue; }
    same = s.text === prev ? same + 1 : 0; prev = s.text;
    let c = s.a.filter(x => !x.deny);
    if (same > 25 || /game over|final scores?|you (won|lost)\b|wins the game|play again/i.test(s.text) && same > 3) {   // finished or stuck: start over
      r.restarts++; same = 0; await page.reload({ timeout: 90000 }).catch(() => {}); await toFirstMove(o); await ev(page, () => { __lt.splice(0); }); continue;
    }
    const good = c.filter(x => x.legal || x.start || x.closer);
    const pool = good.length && rnd() < 0.8 ? good : c;
    const p = pool.length ? pool[Math.floor(rnd() * pool.length)] : await ev(page, k => window.__mk.canvasPt(k), rnd());
    if (p) { await tap(page, p); r.taps++; }
    await sleep(900); await collect();
    if (!page.url().includes('/' + slug + '/')) { await page.goto(base + '/' + slug + '/').catch(() => {}); await toFirstMove(o); await ev(page, () => { __lt.splice(0); }); }
    if (Date.now() - t0 > next) { next += 60000; r.samples.push(await memory(o)); }
  }
  await collect(); r.samples.push(await memory(o)); r.errors = o.errs.slice(0, 20);
  await page.screenshot({ path: path.join(OUT, `play-${slug}.jpg`), type: 'jpeg', quality: 50, scale: 'css' }).catch(() => {});
  const top = a => a.sort((x, y) => y - x).slice(0, 10);
  r.rivalN = r.rival.length; r.ownN = r.own.length; r.rival = top(r.rival); r.own = top(r.own);
  await o.browser.close();
  return r;
}

(async () => {
  const [mode, ...slugs] = process.argv.slice(2);
  const srv = await gx.startServer({ stage: path.join(OUT, 'no-stage') }), f = await front(srv.base);
  const queue = slugs.slice(), fn = mode === 'play' ? play : load;
  await Promise.all(Array.from({ length: +(process.env.PAR || 1) }, async () => {
    for (let s; (s = queue.shift());) {
      let r; try { r = await fn(f.base, s); } catch (e) { r = { fail: String(e.message).slice(0, 300) }; }
      fs.writeFileSync(path.join(OUT, `${mode}-${s}${RUN && '-' + RUN}.json`), JSON.stringify(r));
      console.log(mode, s, r.fail || (mode === 'play' ? `rival ${r.rival[0]} mem ${JSON.stringify(r.samples.at(-1).rss)} taps ${r.taps} restarts ${r.restarts}` : `title ${Math.round(r.titleAnswers)} move ${Math.round(r.moveWait)} ${r.how} [${r.startLabel} > ${r.steps.join(' | ')}]`));
    }
  }));
  f.close(); await srv.close(); process.exit(0);
})();
