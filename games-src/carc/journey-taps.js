// journey-taps.js: whole journey games by real taps (phone) or clicks (laptop), from the title to the result card. Only the choice of the move comes from the engine.
//   node journey-taps.js c1,c7,c10 402x724,2048x1146     pictures: $SHOTS
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const STOPS = (process.argv[2] || 'c1,c7,c10').split(','), SIZES = (process.argv[3] || '402x724,2048x1146').split(',').map(s => s.split('x').map(Number)), OUT = process.env.SHOTS || os.tmpdir();
const LIVE = path.join(__dirname, '../../games/rampart-and-vine'), FILE = process.env.PAGE || path.join(__dirname, 'game/rampart.html'), sleep = ms => new Promise(r => setTimeout(r, ms)), T = +(process.env.MAX || 900) * 1000;
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? FILE : path.join(LIVE, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': u === '/' ? 'text/html' : /webp$/.test(u) ? 'image/webp' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let bad = 0;
async function game(b, id, W, H) {
  const touch = W < 600, c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch }), p = await c.newPage(), errs = [], name = id + '-' + W; p.setDefaultTimeout(20000);
  await p.addInitScript(id => { if (localStorage.getItem('jt')) return; localStorage.setItem('jt', '1'); localStorage.setItem('rv_seen', '1'); localStorage.setItem('gxt-rampart-and-vine', JSON.stringify({ done: true })); window.__id = id; const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); }; }, id);
  p.on('pageerror', e => errs.push(e.message)); const hit = (x, y) => touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y), shot = k => p.screenshot({ path: path.join(OUT, 'jt-' + name + '-' + k + '.png') });
  const tap = async s => { const r = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, t = document.elementFromPoint(x, y); return q.width > 5 && t && (t === e || e.contains(t) || e.matches('.glow') && t.closest('#ov .mp')) ? [x, y] : null; }, s); if (!r) return false; await hit(...r); return true; };
  await p.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'domcontentloaded' }); await sleep(900);
  await p.evaluate(id => { const ch = {}, l = CAMPAIGN.chapters; l.slice(0, l.findIndex(x => x.id === id)).forEach(q => ch[q.id] = { beaten: true, stars: 2 }); localStorage.setItem('gns-campaign-rampart', JSON.stringify({ v: 1, j: 1, ch, unlocked: [], last: null })); GXC.load(); }, id);
  await tap('#modal [data-a=story]'); await sleep(600); await tap('#modal [data-a=pskip]'); await sleep(600);
  if (!await tap('.gxj-call .gxj-go')) errs.push('no Play on the map'); await sleep(400); if (!await tap('.gxj-row .gxj-go')) errs.push('no Play on the card');
  let lines = 0; for (await sleep(500); await p.evaluate(() => !!GXStory.now) && lines < 30; lines++) { await hit(W / 2, H * .4); await sleep(160); }
  if (!lines) errs.push('no story before the stop'); await sleep(900); await shot('start'); const t0 = Date.now(); let idle = 0, n = 0;
  while (Date.now() - t0 < T && idle < 80 && !errs.length) {
    const s = await p.evaluate(() => ({ over: !G || !!G.over, me: G && !G.over && myTurn(), step: G && G.step, end: !!document.querySelector('.gxj-card') || !!GXStory.now })); if (s.end) break; if (s.over || !s.me) { await sleep(120); continue; }
    if (n === 24) await shot('mid');
    if (s.step === 'place') {
      const q = await p.evaluate(() => aiPlan(G.cur.p, 'normal').place); for (let k = 0; k < 4 && await p.evaluate(r => UI.rot !== r, q.r); k++) { await tap('#htile'); await sleep(200); }
      const mark = () => p.evaluate(q => { document.querySelectorAll('[data-tg]').forEach(x => x.removeAttribute('data-tg')); const e = [...document.querySelectorAll('.glow')].find(e => +e.dataset.x === q.x && +e.dataset.y === q.y); if (e) e.setAttribute('data-tg', '1'); return !!e; }, q);
      let ok = await mark() && await tap('[data-tg]'); if (!ok) { await p.evaluate(() => refit(false)); await sleep(300); ok = await mark() && await tap('[data-tg]'); } for (let k = 0; k < 6 && !ok; k++) {   // out of reach: drag the valley, as a player does
        const m = await p.evaluate(() => { const e = document.querySelector('[data-tg]'), b = document.querySelector('#board').getBoundingClientRect(); if (!e) return null; const q = e.getBoundingClientRect(); return [b.left + b.width / 2 - q.left - q.width / 2, b.top + b.height * .55 - q.top - q.height / 2]; }); if (!m) break;
        const x = W / 2, y = H * .5, c = v => Math.max(-1, Math.min(1, v)), dx = c(m[0] / (W * .4)) * W * .4, dy = c(m[1] / (H * .25)) * H * .25; await p.mouse.move(x - dx / 2, y - dy / 2); await p.mouse.down(); await p.mouse.move(x, y, { steps: 4 }); await p.mouse.move(x + dx / 2, y + dy / 2, { steps: 4 }); await p.mouse.up(); await sleep(250); ok = await mark() && await tap('[data-tg]');
      }
      if (!ok) { if (++idle === 79) errs.push('cannot reach ' + JSON.stringify(q) + ' ' + await p.evaluate(() => { const e = document.querySelector('[data-tg]'); if (!e) return 'no such square, turned ' + UI.rot; const q = e.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return [q.left | 0, q.top | 0, q.width | 0, t && (t.id || t.className)].join(); })); await sleep(150); continue; }
      idle = 0; n++; await sleep(260); if (await tap('#hplace')) await sleep(260);
    } else { const sel = await p.evaluate(() => { document.querySelectorAll('[data-tg]').forEach(x => x.removeAttribute('data-tg')); const m = bestFigNow(G.cur.p, 'normal'), e = (UI.figs || []).find(x => x.isConnected && m.act === 'fig' && x._m.k === m.k && x._m.l === m.l); if (!e) return '#hskip'; e.setAttribute('data-tg', '1'); return '[data-tg]'; }); if (!await tap(sel) && !await tap('#hskip')) idle++; await sleep(260); }
  }
  let after = 0; for (let k = 0; k < 60 && !await p.$('.gxj-card'); k++) { if (await p.evaluate(() => !!GXStory.now)) { if (!after) { await sleep(700); await shot('after'); } after++; await hit(W / 2, H * .4); } await sleep(250); }
  const r = await p.evaluate(() => { const c = document.querySelector('.gxj-card'); return { sc: G.pl.map(q => q.score), t: c ? c.textContent.slice(0, 60) : null }; }); await sleep(900); await shot('result');
  if (!r.t) errs.push('no result card'); if (!after) errs.push('no story after the stop'); if (idle >= 80) errs.push('stuck in the game'); if (errs.length) bad++;
  console.log((errs.length ? 'FAIL ' : 'ok   ') + name + ': ' + n + ' tiles laid by me, points ' + r.sc.join(' - ') + ', ' + lines + ' lines before, ' + after + ' after, ' + Math.round((Date.now() - t0) / 1000) + ' s, "' + r.t + '" ' + errs.slice(0, 3).join(' | ')); await c.close();
}
srv.listen(0, async () => { const b = await chromium.launch(), jobs = STOPS.flatMap(i => SIZES.map(s => [i, ...s])); await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) await game(b, ...j).catch(e => { bad++; console.log('FAIL ' + j.join(' ') + ' ' + e.message.split('\n')[0]); }); })); await b.close(); srv.close(); process.exit(bad ? 1 : 0); });
