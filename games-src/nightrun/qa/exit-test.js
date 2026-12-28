#!/usr/bin/env node
// Leaving a run must never load the graphics card (owner, 28 Dec: "on exit freezes machines even powerful ones").
// NODE_PATH=$(npm root -g) node qa/exit-test.js     ONLY=inout|flight|street = one part     GAME_DIR=<folder> tests another build
// The card is not real here: draw calls are counted and not carried out, fences answer like a card that needs GPU ms a picture. Memory, draws, pictures and stops of the script are measured.
const L = require('./lib.js'), { ok, done, sleep } = L;
const probe = () => {
  const D = window.__D = { made: 0, lost: 0, draw: 0, pic: 0, fill: 0, prog: 0, read: 0, alloc: 0, built: 0, stop: 0, hid: 0, max: 0, maxMB: 0 }, live = new Set(), mem = new Map(), Q = []; window.__GPU = 0; let sum = 0, inPic = 0;
  const put = (k, b, f) => { sum += b - (mem.get(k) || 0); if (b) mem.set(k, b); else mem.delete(k); if (b && f) D.alloc += b / 1e6; D.maxMB = Math.max(D.maxMB, sum / 1e6 + cv()); };
  const cv = () => { let s = 0; for (const c of live) s += c.canvas.width * c.canvas.height * (c.getContextAttributes && (c.__aa === undefined ? c.__aa = (c.getContextAttributes() || {}).antialias : c.__aa) ? 40 : 12) / 1e6; return s; };   // drawing buffer: 4 samples of colour and depth, resolved, shown
  window.__mem = () => ({ ctx: live.size, MB: Math.round(sum / 1e6 + cv()), n: mem.size, targetMB: Math.round([...mem].reduce((a, [k, b]) => a + (k instanceof WebGLBuffer ? 0 : b), 0) / 1e6) });
  const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { const c = g.apply(this, arguments); if (/webgl/.test(t) && c && !live.has(c) && !c.__s) { c.__s = 1; live.add(c); D.made++; c.__o = []; } return c; };
  const P = WebGL2RenderingContext.prototype, wrap = (n, f, skip) => { const o = P[n]; P[n] = function (...a) { const r = skip ? undefined : o.apply(this, a); f.call(this, a, r); return r; }; };
  const gone = c => { if (!live.delete(c)) return; D.lost++; for (const k of c.__o) put(k, 0); c.__o = []; };
  const ge = P.getExtension; P.getExtension = function (n) { const x = ge.call(this, n), me = this; if (/lose_context/i.test(n) && x && !x.__w) { const o = x.loseContext.bind(x); x.__w = 1; x.loseContext = () => { gone(me); o(); }; } return x; };
  let tex, rb; const bf = {}, PX = { 0x881A: 8, 0x8058: 4, 0x8229: 1, 0x81A6: 4, 0x1908: 4, 0x8C43: 4 }, own = function (k) { this.__o.push(k); };
  wrap('bindTexture', a => { tex = a[1]; }); wrap('bindRenderbuffer', a => { rb = a[1]; }); wrap('bindBuffer', a => { bf[a[0]] = a[1]; });
  wrap('texImage2D', function (a) { if (a.length < 9 || a[1]) return; own.call(this, tex); put(tex, a[3] * a[4] * (PX[a[2]] || 4), 1); }); wrap('texStorage2D', function (a) { own.call(this, tex); put(tex, a[3] * a[4] * (PX[a[2]] || 4), 1); });
  wrap('renderbufferStorage', function (a) { own.call(this, rb); put(rb, a[2] * a[3] * (PX[a[1]] || 4), 1); }); wrap('renderbufferStorageMultisample', function (a) { own.call(this, rb); put(rb, a[1] * a[3] * a[4] * (PX[a[2]] || 4), 1); });
  wrap('bufferData', function (a) { const b = bf[a[0]]; if (b) { own.call(this, b); put(b, typeof a[1] === 'number' ? a[1] : a[1].byteLength); D.built += a[2] === this.STATIC_DRAW ? 1 : 0; } });
  for (const n of ['deleteTexture', 'deleteRenderbuffer', 'deleteBuffer']) wrap(n, a => { if (a[0]) put(a[0], 0); });
  wrap('linkProgram', () => { D.prog++; });
  const vp = c => { const v = c.__v || [0, 0, c.canvas.width, c.canvas.height]; return v[2] * v[3] / 1e6; }; wrap('viewport', function (a) { this.__v = a; });
  const pics = () => { const n = performance.now(); while (Q.length && Q[0] <= n) Q.shift(); return Q.length; };
  const count = function () { D.draw++; if (!inPic) { inPic = 1; D.pic++; if (document.hidden) D.hid++; if (__GPU) { pics(); Q.push(Math.max(performance.now(), Q[Q.length - 1] || 0) + __GPU); D.max = Math.max(D.max, Q.length); } } };
  const S = !window.__REAL; for (const n of ['drawArraysInstanced', 'drawElements', 'drawElementsInstanced']) wrap(n, function (a) { count(); if (/Arrays/.test(n)) D.fill += 0; }, S); wrap('drawArrays', function () { count(); D.fill += vp(this); }, S); wrap('clear', function () { D.fill += vp(this); }, S); wrap('blitFramebuffer', function (a) { D.fill += a[2] * a[3] / 1e6; }, S); wrap('generateMipmap', () => { }, S);
  wrap('readPixels', () => { D.read++; }, S);
  if (S) { const sg = c => pics() === 0; P.getSyncParameter = function () { return sg() ? this.SIGNALED : this.UNSIGNALED; }; P.clientWaitSync = function () { return sg() ? this.ALREADY_SIGNALED : this.TIMEOUT_EXPIRED; }; }
  const R = window.requestAnimationFrame; window.requestAnimationFrame = f => R(t => { inPic = 0; const a = performance.now(); f(t); D.stop = Math.max(D.stop, performance.now() - a); });
  let hid = false; Object.defineProperty(document, 'hidden', { get: () => hid }); Object.defineProperty(document, 'visibilityState', { get: () => hid ? 'hidden' : 'visible' }); window.__hide = v => { hid = v; document.dispatchEvent(new Event('visibilitychange')); };
  try { for (const k of ['mnr_tipdone']) localStorage.setItem(k, 'true'); localStorage.setItem('mnr_fscard', '99'); } catch (e) { }
};
// the test runs at a small size: drawn without a card it makes 5 pictures a second at 2560 x 1432, too few to see a queue or a quick row of sizes
const url = '?nomusic=1', DRV = {
  async page(b, w, h, dpr) { const c = await b.br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr || 1.25 }), p = await c.newPage();
    p.setDefaultTimeout(9000); p.errs = []; p.on('pageerror', e => p.errs.push(e.message.slice(0, 200))); await p.route(/fonts\.(googleapis|gstatic)/, r => r.abort()); await p.addInitScript(probe); await p.goto(b.base + url); await this.title(p); return p; },
  title: p => p.waitForFunction(() => window.__mnr && window.FILMV && FILMV.live && document.getElementById('focFlight') && !document.getElementById('title').hidden, null, { timeout: 20000 }),
  num: p => p.evaluate(() => ({ ...__D, ...__mem(), t: performance.now(), q: FILMV.q })),
  // what happened in ms: sums and the longest stop
  async over(p, ms, f) { await p.evaluate(() => { __D.stop = 0; __D.max = 0; }); const a = await this.num(p); if (f) await f(); await sleep(ms); const b = await this.num(p), s = (b.t - a.t) / 1000, o = { ...b, s }; for (const k of ['draw', 'pic', 'fill', 'alloc', 'hid', 'made']) o[k] = b[k] - a[k]; return o; },
  async fly(p) { await p.click('#focFlight'); await p.waitForFunction(() => __mnr.running && __mnr.G.t > .3 && FILMV.live, null, { timeout: 20000 }); },
  async walk(p) { await p.click('#focFoot'); await p.waitForFunction(() => { const s = document.getElementById('taleSkip'); if (s && s.offsetParent) s.click(); return FOOT.on && FOOT.S && FOOT.S.time > .3 && FILMST.live; }, null, { timeout: 20000 }); },
  async pause(p) { await p.keyboard.press('Escape'); await sleep(60); },
  async quit(p, foot) { await this.pause(p); await p.click(foot ? '#fQuit' : '#quitBtn'); },
};
module.exports = { probe, DRV };
// n sizes from inside the page (from outside each one takes as long as the machine likes). Returns how often the size of the game's own canvas really stood still for 200 ms on the way
const sizes = (p, n, gap, id) => p.evaluate(([n, gap, id]) => new Promise(done => { const st = document.getElementById('stage'), W = innerWidth, H = innerHeight, vv = visualViewport, c = document.getElementById(id); let i = 0, k = '', t0 = performance.now(), still = 0, stop = 0;
  const set = (w, h) => { st.style.cssText += ';right:auto;bottom:auto;width:' + w + 'px;height:' + h + 'px'; for (const [q, v] of [['width', w], ['height', h]]) Object.defineProperty(vv, q, { configurable: true, get: () => v }); dispatchEvent(new Event('resize')); };
  const look = () => { const q = c.width + 'x' + c.height, t = performance.now(); if (q !== k) { if (k && t - t0 >= 190) still++; k = q; t0 = t; } if (!stop) requestAnimationFrame(look); }; look();
  const tick = () => { if (i++ < n) { set(W - i * 12, H - i * 7); setTimeout(tick, gap); } else { stop = 1; delete vv.width; delete vv.height; for (const q of ['right', 'bottom', 'width', 'height']) st.style[q] = ''; dispatchEvent(new Event('resize')); done(still); } }; tick(); }), [n, gap, id]);
async function test() {
  const b = await L.boot(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']);
  const inout = async () => { const p = await DRV.page(b, 1024, 576), mb = [];   // ten times in and out by the real buttons, flight and street in turn
    for (let i = 0; i < 10; i++) { await (i % 2 ? DRV.walk(p) : DRV.fly(p)); await sleep(250); await DRV.quit(p, i % 2); await sleep(1100); mb.push((await DRV.num(p)).MB); }
    const n = await DRV.num(p), full = await p.evaluate(() => { const a = document.getElementById('game'); return a.width * a.height; }), at = await p.evaluate(() => { const c = document.getElementById('film'), f = document.getElementById('footC'); return [c.width * c.height, f.width * f.height]; });
    ok('in and out 10 times: one context, made once', n.ctx === 1 && n.made === 1, JSON.stringify(n)); ok('memory level (round 3 to 10, MB): ' + mb.join(' '), Math.max(...mb.slice(3)) <= mb[2] * 1.15 + 4, mb.join());
    ok('after leaving, the 3D picture is small and the street canvas is given back', at[0] <= Math.max(6.1e5, 1) && at[0] <= full && at[1] <= 4, JSON.stringify(at)); ok('no page errors (in and out)', !p.errs.length, p.errs[0]); await p.context().close(); };
  const brakes = async foot => { const n = foot ? 'street' : 'flight', p = await DRV.page(b, 1024, 576, 1); await (foot ? DRV.walk(p) : DRV.fly(p)); await sleep(300); const base = (await DRV.num(p)).targetMB;
    let rest = 0, d = await DRV.over(p, 1200, async () => { rest = await sizes(p, 20, foot ? 90 : 50, foot ? 'footC' : 'game'); });   // 90: the street gathers up to 60 ms by itself
    ok(n + ': 20 size changes build only where the size stood still (' + (d.alloc / base).toFixed(1) + ' sets built, ' + rest + ' pauses, ' + Math.round(d.alloc) + ' MB asked)', d.alloc <= base * (rest + 2.2)); ok(n + ': one context after the size changes', d.ctx === 1 && !d.made);
    await DRV.pause(p); await sleep(300); d = await DRV.over(p, 1500); ok(n + ' paused: at most 10 pictures a second', d.pic / d.s <= 10.5, d.pic / d.s);
    await p.evaluate(() => __hide(true)); await sleep(150); d = await DRV.over(p, 900); ok(n + ' hidden: no picture', !d.pic, d.pic); await p.evaluate(() => __hide(false));
    d = await DRV.over(p, 700); ok(n + ' shown again: pictures again', d.pic > 0);
    const q0 = await p.evaluate(f => f ? FILMST.q : FILMV.q, foot); await p.evaluate(() => { __GPU = 300; }); d = await DRV.over(p, 2600); const q1 = await p.evaluate(f => f ? FILMST.q : FILMV.q, foot);
    ok(n + ', slow card: never more than one unfinished picture', d.max <= 1, d.max); ok(n + ', slow card: steps down behind the pause menu (' + q0 + ' to ' + q1 + ')', q1 > q0); await p.evaluate(() => { __GPU = 0; });
    await p.evaluate(() => dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }))); d = await DRV.over(p, 500); ok(n + ': the page goes: context given back, no picture', !d.ctx && !d.pic && !d.targetMB, JSON.stringify([d.ctx, d.pic, d.targetMB]));
    await p.evaluate(() => dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))); await sleep(1500); d = await DRV.num(p); ok(n + ': the page comes back: one context, the look is on', d.ctx === 1 && await p.evaluate(f => f ? FILMST.live && FILMV.on : FILMV.live, foot), d.ctx); ok(n + ': no page errors', !p.errs.length, p.errs[0]); await p.context().close(); };
  const run = async f => { try { await f(); } catch (e) { ok('the run itself', false, e.message); } };
  const W = process.env.ONLY; if (!W || W === 'inout') await run(inout); if (!W || W === 'flight') await run(() => brakes(0)); if (!W || W === 'street') await run(() => brakes(1));
  await b.close(); done('exit-test');
}
if (require.main === module) test().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
