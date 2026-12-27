// ?look=3d: a whole game by touches in 3D and the same seeded game without it must end the same; then the fallbacks.   node test/estate3d-test.js [phone|pc|rest]
// Fails on: a page error, a touch that does not reach its piece, a stuck game, another result, the 3D file asked for without ?look=3d, over 150 draw calls or
// 150k triangles, a lost context, missing file or missing WebGL that does not end in the flat estate, anything left in memory after leaving, a moving picture with reduced motion.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { turbo } = require('../../scripts/turbo'), PL = require('./player');
const html = fs.readFileSync(path.join(__dirname, '..', 'vale-of-banners.html')), GAME = path.join(__dirname, '../../../games/vale-of-banners'), only = process.argv[2];
const SIZES = { phone: [402, 724], pc: [2048, 1085] }, bad = [], need = (ok, m) => { if (!ok) bad.push(m); };
async function open(b, size, q, o = {}) {
  const [w, h] = SIZES[size], ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: size === 'phone', reducedMotion: o.calm ? 'reduce' : 'no-preference' }), asked = []; if (!o.slow) await turbo(ctx);
  await ctx.route('**/*', r => { const p = new URL(r.request().url()).pathname, f = path.join(GAME, p); if (/^\/models/.test(p)) { asked.push(p); if (o.nofile) return r.fulfill({ status: 404, body: '' }); } return p === '/' ? r.fulfill({ contentType: 'text/html', body: html }) : fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
  const p = await ctx.newPage(); p.asked = asked; p.on('pageerror', e => need(0, size + q + ' ERROR ' + e.message)); if (o.nogl) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); }; });
  await p.goto('https://vb.test/' + q); if (q && !o.nofile && !o.nogl) await p.waitForFunction(() => window.EST3, null, { timeout: 60000 }); else await p.waitForTimeout(600); return p;
}
const tapper = (p, who) => async sel => {
  const at = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, u = document.elementFromPoint(x, y); return { x, y, ok: !!u && (u === e || e.contains(u)), by: u && (u.id || u.className) }; }, sel);
  if (!at) return need(0, who + ' not there: ' + sel); need(at.ok, who + ' ' + sel + ' covered by ' + at.by); await p.touchscreen.tap(at.x, at.y);
};
async function game(b, size, q) {
  const p = await open(b, size, q), who = size + (q || ' flat'), tap = tapper(p, who); await p.evaluate(() => { const n = VB.newGame; VB.newGame = o => n(Object.assign({}, o, { seed: 11 })); });
  await tap('#quickB'); await tap('#goB'); let touches = 0, cells = 0, quiet = 0, end = false, top = { calls: 0, tris: 0 }; const t0 = Date.now();
  while (Date.now() - t0 < 300000 && quiet < 600) { const s = await PL.step(p, tap, 'hint'); if (s === 'result') { end = true; break; } if (!s) { quiet++; await p.waitForTimeout(15); continue; } quiet = 0; touches++; if (/^#ec-/.test(s)) cells++; if (q && touches % 10 === 0) { const t = await p.evaluate(() => EST3.on() && EST3.stats()); need(t, who + ': the 3D view is gone'); if (t) { top.calls = Math.max(top.calls, t.calls); top.tris = Math.max(top.tris, t.tris); } } }
  need(end, who + ' stuck'); if (!q) need(!p.asked.length, 'flat page asked for ' + p.asked); need(top.calls <= 150 && top.tris <= 150000, who + ' too heavy ' + JSON.stringify(top));
  const out = await p.evaluate(() => JSON.stringify([G.rs, G.P.map(p => [p.vp, Object.keys(p.estate).length])])); console.log(who, touches, 'touches,', cells, 'on the estate, result', out, q ? JSON.stringify(top) : ''); await p.context().close(); return out;
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all(Object.keys(SIZES).filter(s => !only || s === only).map(async s => { const [x, y] = await Promise.all([game(b, s, ''), game(b, s, '?look=3d')]); need(x === y, s + ': another result in 3D ' + x + ' / ' + y); }));
  if (only && only !== 'rest') return done(b);
  const start = p => p.evaluate(() => { startGame({ n: 2, seed: 7 }); clearTimeout(UI.aiT); }), flat = p => p.evaluate(() => !document.querySelector('#es.est3') && !document.querySelector('#est3d') && !!document.querySelector('#es svg.regs') && document.querySelectorAll('#es .cell').length === 37);
  for (const o of [{ nofile: 1 }, { nogl: 1 }]) { const p = await open(b, 'phone', '?look=3d', o); await start(p); need(await flat(p), JSON.stringify(o) + ' is not the flat estate'); if (o.nogl) need(!p.asked.length, 'no WebGL, but the file was asked for'); await p.context().close(); }
  let p = await open(b, 'phone', '?look=3d'); await start(p); need(await p.evaluate(() => EST3.on()), '3D did not start'); await p.evaluate(() => EST3.lose()); await p.waitForTimeout(400); need(await flat(p), 'lost context is not the flat estate'); await p.context().close();
  p = await open(b, 'phone', '?look=3d', { slow: 1, calm: 1 }); await start(p); await p.waitForTimeout(500); const n = await p.evaluate(() => { let k = 0; const r = requestAnimationFrame; window.requestAnimationFrame = f => { k++; return r(f); }; const c = VB.mapOf(G.P[0]).CELLS[0]; EST3.done(0, c.i); return k; }); need(n <= 1, 'moves with reduced motion');
  await p.evaluate(() => showTitle()); need(await p.evaluate(() => !EST3.on() && !document.querySelector('#est3d')), 'not released on leaving'); await start(p); need(await p.evaluate(() => EST3.on()), 'does not come back after leaving');
  done(b);
})();
async function done(b) {
  await b.close(); console.log(bad.length ? 'FAIL\n' + [...new Set(bad)].slice(0, 20).join('\n') : 'PASS'); process.exit(bad.length ? 1 : 0);
}
