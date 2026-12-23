// One whole game per box by real taps, at 402x724 (touch) or 2048x1146 (mouse): the box is switched on by tapping its row under Options, its monster is picked, then only
// visible, uncovered things are tapped (every extra button and every question too) until the result. Machine speed (scripts/turbo.js), flat board.
// node box-walk.js <switch[+switch]|base> [ph|pc] [shotsDir]     GL=1: with the 3D table
const L = require('./playable/lib.js'), { turbo } = require('../scripts/turbo'), path = require('path'), fs = require('fs'), http = require('http');
const [KEYS, SIZE, SH] = [(process.argv[2] || 'base').split('+'), process.argv[3] || 'ph', process.argv[4]], ph = SIZE === 'ph', W = ph ? 402 : 2048, H = ph ? 724 : 1146;
const FILE = path.join(__dirname, 'kot2.html'), LIVE = path.resolve(__dirname, '../../games/crown-city-smash'), TYPES = { '.html': 'text/html', '.webp': 'image/webp', '.png': 'image/png', '.glb': 'model/gltf-binary', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? FILE : path.join(LIVE, path.normalize(u)); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
const NEED = { draft: 'evo', gift2: 'evo', m2: 'evo', m3: 'evo', m4: 'evo', m5: 'evo', m6: 'evo', m7: 'evo', m8: 'evo', m10: 'evo' }, MON = { m2: 9, m3: 12, m4: 14, m5: 15, m6: 16, m7: 17, m8: 18, m10: 19 };
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
(async () => {
  await new Promise(r => srv.listen(0, r)); const b = await L.launch(), c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: ph, isMobile: ph, serviceWorkers: 'block' });
  await turbo(c, 40); if (!process.env.GL) await c.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/i.test(t) ? null : g.apply(this, arguments); }; });
  const p = await c.newPage(), errs = [], bad = [], seen = {}; p.on('pageerror', e => errs.push(String(e.stack).slice(0, 300)));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.waitForSelector('[data-start]'); await L.sleep(700);
  const hit = async pt => ph ? p.touchscreen.tap(pt[0], pt[1]) : p.mouse.click(pt[0], pt[1]);
  // tap one of the visible things that match, after scrolling it into its window like a person would
  const tap = async (sel, pick) => { const pt = await p.evaluate(({ sel, r, pick }) => { const E = [...document.querySelectorAll(sel)].filter(e => !e.disabled && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'); if (!E.length) return null; const e = E[pick === undefined ? Math.floor(r * E.length) : pick]; if (!e) return null; e.scrollIntoView({ block: 'center' });
      const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t) || t.contains(e)) ? [x, y, (e.dataset.act || e.dataset.opt || '') + ''] : ['covered', e.outerHTML.slice(0, 120), t && t.outerHTML.slice(0, 80)]; }, { sel, r: rnd(), pick }); if (!pt) return null; if (pt[0] === 'covered') { seen.covered = pt.slice(1).join(' BY '); return null; } await hit(pt); return pt; };
  const shot = async n => { if (SH) await p.screenshot({ path: `${SH}/${KEYS.join('_')}-${SIZE}-${n}.png` }); };
  await tap('[data-preset="none"]', 0); await L.sleep(60);   /* the extras are on by default: begin with the base box */
  await tap('details.custom summary', 0); await L.sleep(60);
  for (const k of [...new Set(KEYS.flatMap(k => NEED[k] ? [NEED[k], k] : [k]))]) { if (k === 'base') continue; if (k === 'duo') { await tap('.pn-seg [data-n="2"]', 0); await L.sleep(40); } if (k === 'xp') { await tap('.pn-seg [data-xp="trial"]', 0); await L.sleep(40); continue; }
    if (!await tap(`.pn-row [data-exk="${k}"]`, 0)) bad.push('no switch ' + k); await L.sleep(50); }
  const m = MON[KEYS.find(k => MON[k])]; if (m !== undefined && !await tap(`.monpick [data-mon="${m}"]`, 0)) bad.push('monster cannot be picked');
  await L.sleep(60); await shot('options'); const on = await p.evaluate(() => [UI.evo, ...EXPS.filter(e => UI.ex[e.k]).map(e => e.k)].join());
  if (!await tap('[data-start="solo"]', 0)) bad.push('no Play'); await L.sleep(300);
  await p.evaluate(() => { AIDELAY = 30; UI.speed = 2; });
  let taps = 0, idle = 0, n = 0; const t0 = Date.now(), shots = {};
  while (Date.now() - t0 < +(process.env.MAX || 95000)) {
    const s = await p.evaluate(() => { const w = document.documentElement.scrollWidth > innerWidth + 1; return typeof G !== 'undefined' && G ? { w: G.winner, me: humanTurn(), ph: G.phase, choice: UI.choice && UI.choice.title, intro: UI.intro, busy: UI.busy, inv: UI.busy || UI.choice ? '' : checkInvariants().join(), wide: w, tid: G.tid } : {}; });
    if (s.w) break; if (s.inv) { bad.push(s.inv); break; } if (s.wide) bad.push('page wider than the screen');
    n++; let a = null;
    if (s.intro) a = await tap('#choice:not(.hidden) .btn.primary', 0) || await tap('.gxh-ok', 0);
    else if (s.choice) { const key = s.choice.replace(/[^a-z]+/gi, '-').slice(0, 24); if (!shots[key] && Object.keys(shots).length < 14 && !/yield|Pick-a-secret|Evolution/.test(key)) { shots[key] = 1; await L.sleep(40); await shot('q-' + key); } a = await tap('#choice:not(.hidden) [data-opt]'); if (a) seen['q:' + s.choice.replace(/ ?♥.*$/, '')] = 1; }
    else if (s.intro) a = await tap('#choice:not(.hidden) .btn.primary', 0) || await tap('.gxh-ok', 0);
    else if (s.me && !s.busy) { if (s.ph === 'roll' && !shots.roll) { shots.roll = 1; await L.sleep(150); await shot('roll'); }
      const x = rnd(); if (x < .3) { a = await tap('#pacts [data-act]:not([data-act="resolve"]):not([data-act="reroll"]):not([data-act="end"]):not([data-act="sweep"])'); if (a) seen['act:' + a[2].replace(/\d+$/, '')] = 1; }
      if (!a && s.ph === 'roll') a = x < .7 ? (await tap('#dice .die'), await tap('#pacts [data-act="reroll"]', 0)) : await tap('#pacts [data-act="resolve"]', 0);
      if (!a && s.ph === 'roll') a = await tap('#pacts [data-act="resolve"]', 0);
      if (!a && s.ph === 'buy') { const k = await p.evaluate(() => G.market.findIndex((_, i) => canBuy(cur(), i))); if (k >= 0 && x < .8) { a = await tap(`#pshop [data-shop="${k}"], #buymini [data-card="${k}"]`, 0); await L.sleep(40); await tap(`#obcard.on [data-obbuy="${k}"]`, 0); if (a) seen.buy = 1; } if (!a || x > .5) a = await tap('#pacts [data-act="end"]', 0) || a; } }
    if (!a) a = await tap('.gxh-ok', 0) || await tap('#aiwait button', 0);
    if (a) { taps++; idle = 0; } else if (++idle > 260) { bad.push('stuck: ' + JSON.stringify(s) + ' ' + (seen.covered || '')); await shot('stuck'); break; }
    await L.sleep(a ? 25 : 40);
  }
  await L.sleep(300); await shot('end'); const w = await p.evaluate(() => typeof G !== 'undefined' && G ? [G.winner, G.turn, G.winText].join(' · ') : 'no game'), ok = /^(P\d|draw)/.test(w) && !errs.length && !bad.length; delete seen.covered;
  console.log(`${ok ? 'PASS' : 'FAIL'} box-walk ${KEYS.join('+')} ${W}x${H}: ${w} · ${taps} taps · on: ${on} · ${Object.keys(seen).join(', ').slice(0, 420)}${bad.length ? ' · BAD ' + [...new Set(bad)].join(' | ').slice(0, 500) : ''}${errs.length ? ' · ERR ' + errs.slice(0, 2).join(' | ') : ''} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  await b.close(); srv.close(); process.exit(ok ? 0 : 1);
})().catch(e => { console.log('FAIL box-walk', KEYS.join('+'), e.message.slice(0, 300)); process.exit(1); });
