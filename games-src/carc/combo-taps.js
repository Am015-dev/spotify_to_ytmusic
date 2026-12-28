// combo-taps.js: whole games with boxes together, by real taps (phone) or clicks (laptop): the boxes are switched on on the Extras page, every button and square is touched. Only the choice of the move comes from the engine.
//   node combo-taps.js capital 402x670 | map 1366x768 | look 402x670     pictures: $SHOTS   MAX: seconds
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const WHAT = process.argv[2] || 'capital', [W, H] = (process.argv[3] || '402x670').split('x').map(Number), OUT = process.env.SHOTS || os.tmpdir(), T = +(process.env.MAX || 1500) * 1000;
const SET = { capital: { on: ['cp', 'ms', 'fe', 'ic'] }, map: { on: ['mp', 'mk'], vil: 1, map: 11 } }[WHAT] || { on: [] };
const LIVE = path.join(__dirname, '../../games/rampart-and-vine'), FILE = path.join(__dirname, 'game/rampart.html'), sleep = ms => new Promise(r => setTimeout(r, ms));
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? FILE : path.join(LIVE, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': u === '/' ? 'text/html' : /webp$/.test(u) ? 'image/webp' : /js$/.test(u) ? 'text/javascript' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, async () => {
  const b = await chromium.launch(), touch = W < 600, c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch }), p = await c.newPage(), errs = [], byHand = {}, seen = {}; p.setDefaultTimeout(20000);
  await p.addInitScript(() => { if (localStorage.getItem('jt')) return; for (const [k, v] of [['jt', '1'], ['rv_seen', '1'], ['rv_fast', '1']]) localStorage.setItem(k, v); localStorage.setItem('gxt-rampart-and-vine', JSON.stringify({ done: true })); });
  p.on('pageerror', e => errs.push(e.message)); const shot = k => p.screenshot({ path: path.join(OUT, `${WHAT}-${W}-${k}.png`) });
  const hit = (x, y) => touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
  const tap = async s => { const r = await p.evaluate(s => { const e = document.querySelector(s); if (!e || e.disabled) return null; let q = e.getBoundingClientRect(); if (q.bottom > innerHeight || q.top < 0) { e.scrollIntoView({ block: 'center' }); q = e.getBoundingClientRect(); } const x = q.left + q.width / 2, y = q.top + q.height / 2, t = document.elementFromPoint(x, y); return q.width && t && (e.contains(t) || t.contains(e) && t.closest('button')) ? [x, y] : null; }, s); if (!r) return false; await hit(...r); return true; };
  await p.goto(`http://127.0.0.1:${srv.address().port}/?look=2d`, { waitUntil: 'domcontentloaded' }); await sleep(900);
  await tap('#modal [data-a=more]'); await sleep(300); await tap('#modal [data-xs="0"]'); await sleep(150);
  for (const k of SET.on) { if (!await p.evaluate(k => !!UI.setup[k], k) && !await tap(`#modal [data-x="${k}"]`)) errs.push('no row ' + k); await sleep(150); }
  if (SET.map) { if (!await tap(`#modal [data-k="map"][data-v="${SET.map}"]`)) errs.push('no map'); await sleep(200); if (!await tap(`#modal [data-k="vil"][data-v="${SET.vil}"]`)) errs.push('no village rule'); await sleep(200); }
  if (WHAT === 'capital') await p.evaluate(() => { const e = document.querySelector('[data-x="ms"]'); e && e.scrollIntoView({ block: 'center' }); }); await shot('setup');
  await tap('#modal [data-a=done]'); await sleep(300); await tap('#modal [data-a=play]'); await sleep(1500); await shot('start');
  const t0 = Date.now(); let idle = 0, n = 0;
  while (Date.now() - t0 < T && idle < 60 && !errs.length) {
    const s = await p.evaluate(() => ({ over: !G || !!G.over, me: !!G && !G.over && myTurn() && !UI.show, step: G && G.step, t: G && G.order.length })); if (s.over) break; if (!s.me) { await sleep(60); continue; }
    if (n === 30) { await shot('mid'); n++; }
    if (!seen[s.step] && !['place', 'fig'].includes(s.step)) { await sleep(700); await shot('step-' + s.step); } seen[s.step] = (seen[s.step] || 0) + 1;
    // the move, and what to touch for it: marked with data-tg
    const m = await p.evaluate(() => { const m = aiMove(); window.__m = m; return m; });
    const mark = () => p.evaluate(() => { const m = __m; document.querySelectorAll('[data-tg]').forEach(x => x.removeAttribute('data-tg')); let e = null;
      if (m.act === 'place') e = [...document.querySelectorAll('.glow')].find(e => +e.dataset.x === m.x && +e.dataset.y === m.y);
      else e = [...document.querySelectorAll('.fglow')].concat(UI.figs || []).find(x => x.isConnected && x._m && same(x._m, m));
      if (!e && m.act === 'mark') e = document.querySelector(`#msgp [data-i="${m.i}"]`); if (!e && m.act === 'msg') e = document.querySelector(`#msgp [data-do="${m.do}"]`);
      if (!e && m.act === 'capout') e = document.querySelector(`#capp [data-k="${m.k}"]`); if (!e && m.act === 'capstay') e = document.querySelector('#capp [data-no]') || document.querySelector('#hskip');
      if (!e && m.act === 'flip') e = document.querySelectorAll('#hand .xp3b')[validMoves(sideToAct()).findIndex(x => same(x, m))];
      if (!e && ['skip', 'capno', 'nofruit'].includes(m.act)) e = document.querySelector('#hskip'); if (e) e.setAttribute('data-tg', '1'); return !!e; });
    const key = () => p.evaluate(() => G.turn + G.step + G.order.length + G.logN + (G.mkq || []).length), k0 = await key(); let ok = false;
    if (m.act === 'place') { for (let k = 0; k < 4 && await p.evaluate(r => UI.rot !== r, m.r); k++) { await tap('#hturn') || await tap('#htile'); await sleep(120); } }
    else if (['fig', 'back', 'crown'].includes(m.act)) { const kk = m.act === 'fig' ? m.k : m.act; if (await p.evaluate(k => UI.figK !== k, kk)) { await tap(`#hand [data-k="${kk}"]`); await sleep(500); } }
    ok = await mark() && await tap('[data-tg]');
    if (!ok) { await p.evaluate(() => refit(false)); await sleep(350); ok = await mark() && await tap('[data-tg]'); }
    for (let k = 0; k < 6 && !ok && m.act === 'place'; k++) {   // out of reach: drag the valley, as a player does
      const d = await p.evaluate(() => { const e = document.querySelector('[data-tg]'), b = document.querySelector('#board').getBoundingClientRect(); if (!e) return null; const q = e.getBoundingClientRect(); return [b.left + b.width / 2 - q.left - q.width / 2, b.top + b.height / 2 - q.top - q.height / 2]; }); if (!d) break;
      const f = v => Math.max(-1, Math.min(1, v)), x = W / 2, y = H * .5, dx = f(d[0] / (W * .4)) * W * .4, dy = f(d[1] / (H * .25)) * H * .25; await p.mouse.move(x - dx / 2, y - dy / 2); await p.mouse.down(); await p.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 }); await p.mouse.up(); await sleep(250); ok = await mark() && await tap('[data-tg]');
    }
    if (ok) { n++; await sleep(120); if (m.act === 'place') { await tap('#hplace'); await sleep(150); } }
    await sleep(80); if (await key() !== k0) { idle = 0; continue; }
    if (++idle >= 5) { byHand[m.act] = (byHand[m.act] || 0) + 1; if (byHand[m.act] === 1) await shot('stuck-' + m.act); await p.evaluate(() => performMove(__m, sideToAct())); idle = 0; }   // counted: a move no touch could make
  }
  await sleep(2500); await shot('end'); const r = await p.evaluate(() => ({ over: !!G.over, n: G.order.length, sc: G.pl.map(q => q.score), mk: G.pl.map(q => q.mk), bad: checkInvariants() }));
  if (!r.over) errs.push('not over at step ' + JSON.stringify(seen)); if (r.bad.length) errs.push(r.bad[0]);
  console.log((errs.length ? 'FAIL ' : 'ok   ') + `${WHAT} ${W}x${H}: ${n} touches that moved, ${r.n} tiles, points ${r.sc.join(' - ')}, steps ${JSON.stringify(seen)}, not reachable by touch ${JSON.stringify(byHand)}, ${Math.round((Date.now() - t0) / 1000)} s ${errs.slice(0, 3).join(' | ')}`);
  await b.close(); srv.close(); process.exit(errs.length ? 1 : 0);
});
