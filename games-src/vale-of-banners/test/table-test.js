// The table by real touches: the first game and a full game to the result at both of the owner's sizes, machine speed.
//   node test/table-test.js [first|full] [phone|pc]      (needs python3 build.py; default: all four at once)
// Fails on: a page error, a touch that does not reach its piece, a stuck game, a line over 12 words, a light that is not what the die can do,
// a board that changes size during a turn, a score on screen that is not the engine's.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { turbo } = require('../../scripts/turbo'), PL = require('./player');
const html = fs.readFileSync(path.join(__dirname, '..', 'vale-of-banners.html')), only = process.argv.slice(2);
const SIZES = { phone: [402, 724], pc: [2048, 1085] };
async function run(b, mode, size) {
  const [w, h] = SIZES[size], ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: size === 'phone' }), bad = []; await turbo(ctx);
  await ctx.route('**/*', r => new URL(r.request().url()).pathname === '/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.fulfill({ status: 404, body: '' }));
  const p = await ctx.newPage(); p.on('pageerror', e => bad.push('ERROR ' + e.message)); await p.goto('https://vb.test/');
  const note = m => { if (bad.length < 12 && !bad.includes(m)) bad.push(m); };
  const tap = async sel => {
    const at = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, u = document.elementFromPoint(x, y); return { x, y, ok: !!u && (u === e || e.contains(u)), by: u && (u.id || u.className) }; }, sel);
    if (!at) return note('not there: ' + sel); if (!at.ok) note(sel.replace(/\d+/g, 'N') + ' covered by ' + at.by); await p.touchscreen.tap(at.x, at.y);
  };
  await p.evaluate(() => { BOXSET = {}; });   /* the plain table: base box only */ await tap(mode === 'first' ? '#tutB' : '#quickB'); if (mode === 'full') await tap('#goB');
  let touches = 0, quiet = 0, end = false, size0 = null, seen = 0;   /* the first looks still see turbo's 1 ms transitions */ const t0 = Date.now();
  while (Date.now() - t0 < 110000 && quiet < 400) {
    const c = await p.evaluate(() => {
      if (typeof G === 'undefined' || !G || !document.getElementById('start').hidden) return null; const out = [], s = document.getElementById('say').textContent, words = s.replace(/[^\w' +/-]/g, ' ').trim().split(/\s+/).length; if (words > 12) out.push(words + ' words: ' + s);
      if (myTurn() && typeof UI.die === 'number' && !pend()) {
        const die = UI.die, p = G.P[0], v = effDie(die), want = new Set(); G.depots[v].forEach((t, k) => t && want.add('mt-' + v + '-' + k)); if (p.goods[v]) want.add('gd-' + v);
        p.store.forEach(t => VB.placeTargets(p, t, v).forEach(ci => want.add('ec-' + ci)));
        if (!Object.keys(p.know).some(k => /take1|place:/.test(k)) && !(UI.first && UI.sel != null)) { const got = new Set([...document.querySelectorAll('#mk .tilebtn.glow,#es .cell.glow,.gbtn.glow')].map(e => e.id)); if (UI.sel == null && [...want].sort().join() !== [...got].sort().join()) out.push('lit ' + [...got] + ' but the ' + v + ' can ' + [...want]); }
      }
      if (!UI.busy && !UI.vpHold) document.querySelectorAll('#barchips .och').forEach(e => { if (+e.querySelector('.pts').textContent !== G.P[+e.dataset.seat].vp) out.push('score on screen is not the score'); });
      document.querySelectorAll('.popn,.lorepop,.party').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.left < -1 || q.right > innerWidth + 1)) out.push('cut off at the edge: ' + e.textContent); });
      const acts = [...document.querySelectorAll('#acts .btn')].map(e => e.getBoundingClientRect()), piles = [...document.querySelectorAll('#resrow .res')].map(e => e.getBoundingClientRect()); if (acts.some(x => piles.some(y => x.left < y.right - 2 && y.left < x.right - 2 && x.top < y.bottom && y.top < x.bottom))) out.push('a button lies under the silver or the workers');
      const r = document.getElementById('es').getBoundingClientRect(); return { out, es: Math.round(r.width) + 'x' + Math.round(r.height) };
    });
    if (c) { c.out.forEach(note); if (seen > 3 && size0 && c.es !== size0) note('the estate changed size ' + size0 + ' -> ' + c.es); size0 = c.es; seen++; }
    const did = await PL.step(p, tap, 'hint'); if (did === 'result') { end = true; break; }
    if (did) { touches++; quiet = 0; } else quiet++; await p.waitForTimeout(did ? 12 : 25);
  }
  if (!end) note('no result: ' + await p.evaluate(() => VB.text(G) + ' | ' + document.getElementById('say').textContent + ' busy ' + UI.busy));
  const res = await p.evaluate(() => G.P.map(x => x.vp).join('-') + ' turns ' + G.turn); await ctx.close();
  console.log((bad.length ? 'FAIL ' : 'PASS ') + mode + ' ' + size + ': ' + touches + ' touches, ' + res + ', ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); bad.forEach(x => console.log('   ' + x)); return bad.length;
}
(async () => {
  const b = await chromium.launch(), J = []; for (const m of ['first', 'full']) for (const s of ['phone', 'pc']) if ((!only.includes('first') && !only.includes('full') || only.includes(m)) && (!only.includes('phone') && !only.includes('pc') || only.includes(s))) J.push(run(b, m, s));
  const n = (await Promise.all(J)).reduce((a, x) => a + x, 0); await b.close(); process.exit(n ? 1 : 0);
})();
