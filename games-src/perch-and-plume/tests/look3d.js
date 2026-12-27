// The 3D look (?look=3d): one whole game by taps, on phone and laptop, with and without it. The same taps must give the same end, and no page error.
// Then: reduced motion, no 3D file, and a lost graphics context: today's table must be there.   node tests/look3d.js [phone|laptop|falls]   (after python3 build.py)
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), D = path.join(__dirname, '..'), bad = [];
const site = fs.mkdtempSync(path.join(os.tmpdir(), 'pp3d-')); fs.copyFileSync(path.join(D, 'perch-and-plume.html'), path.join(site, 'index.html')); fs.cpSync(path.join(D, '../../games/perch-and-plume/models'), path.join(site, 'models'), { recursive: true });
const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], SIZE = { phone: [402, 724], laptop: [2048, 1085] };
const start = p => p.evaluate(() => {
  localStorage.setItem('gxh-perch-and-plume', '{"on":false,"seen":{}}'); Object.defineProperty(UI, 'speed', { get: () => 30, set() { } });
  const own = Math.random, seeded = f => function (g) { let r = 7 + g.turn * 131 + g.pl[0].cubes * 17 + (g.log || []).length; Math.random = () => (r = r * 16807 % 2147483647) / 2147483647; try { return f.apply(PPAI, arguments); } finally { Math.random = own; } };   // the computer's small shuffles, the same in every run
  PPAI.choose = seeded(PPAI.choose); PPAI.setup = seeded(PPAI.setup);
  startGame({ seats: [{ name: 'You', kind: 'human', face: 'you' }, { name: 'Fern', kind: 'ai', lvl: 'normal', face: 'pip' }], mode: 'vs', seed: 5, first: 0, prep: g => { PP.performMove(g, PPAI.setup(g, 0), 0); PP.performMove(g, PPAI.setup(g, 1), 1); g.fx = []; } }); });
async function play(b, size, q) {
  const [w, h] = SIZE[size], p = await b.newPage({ viewport: { width: w, height: h } }), errs = [], asked = []; p.on('pageerror', e => errs.push(e.message)); p.on('request', r => { if (/look3d/.test(r.url())) asked.push(1); });
  await p.addInitScript(() => { window.requestAnimationFrame = f => setTimeout(() => f(performance.now()), 250); });   // fewer pictures (no graphics card here); the game itself runs on timers
  await p.goto('file://' + site + '/index.html' + q); await start(p); if (q) await p.waitForFunction(() => window.PP3 && PP3.on, null, { timeout: 40000 }); let taps = 0, n = 0;
  for (; n < 1500; n++) {
    const t = await p.evaluate(async n => {
      for (let i = 0; i < 400 && G.phase !== 'over' && (UI.busy || !myTurn()); i++) await new Promise(r => setTimeout(r, 10)); if (G.phase === 'over') return 'over'; if (!myTurn()) return 'stuck ' + (G.q && G.q.h);
      const ok = e => { const r = e.getBoundingClientRect(); return r.width > 4 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]') && r.left + r.width / 2 < innerWidth && r.left + r.width / 2 > 0; };
      let L = $$('#line [data-a="go"]'); if (!L.length) L = $$('#line .btn.pri,#line [data-a="mv"],#line .dl,#tb [data-legal]').filter(ok); if (!L.length) return 'nothing to touch at ' + (G.q && G.q.h);
      const key = JSON.stringify([G.turn, (G.log || []).length, G.q, UI.sel, UI.gsDie, !!UI.give, G.pl[0].food, G.pl[0].board]); if (key !== window.key0) { window.key0 = key; window.n0 = (window.n0 || 0) + 1; } const e = L[(G.turn * 7 + n0 * 13) % L.length], r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + Math.min(r.height / 2, 20)]; }, n);
    if (typeof t === 'string') { if (t !== 'over') errs.push(t); break; } await p.mouse.click(t[0], t[1]); taps++;
  }
  const r = await p.evaluate(() => ({ end: JSON.stringify(G.pl.map(x => [x.board, x.food, x.hand, PP.scoreOf(G, G.pl.indexOf(x)).total])) + G.turn + G.phase, score: G.pl.map((x, i) => PP.scoreOf(G, i).total).join(':'), look: window.PP3 || null }));
  errs.forEach(e => bad.push(size + q + ' ' + e)); if (!q && asked.length) bad.push(size + ' asked for the 3D file without ?look=3d'); await p.close(); return Object.assign(r, { taps }); }
async function falls(b) {   // today's table when 3D cannot be
  const p = await b.newPage({ viewport: { width: 402, height: 724 } }); p.on('pageerror', e => bad.push('falls ' + e.stack.slice(0, 300))); await p.goto('file://' + site + '/index.html?look=3d'); await start(p); await p.waitForFunction(() => window.PP3 && PP3.on, null, { timeout: 40000 });
  const flat = () => p.evaluate(() => !document.body.classList.contains('r3') && !document.querySelector('#c3d'));
  await p.evaluate(() => { document.querySelector('#title').hidden = false; }); await p.waitForFunction(() => !PP3.on, null, { timeout: 8000 }); if (!await flat()) bad.push('leaving: not released');
  await p.evaluate(() => { document.querySelector('#title').hidden = true; }); await p.waitForFunction(() => PP3.on, null, { timeout: 20000 });
  await p.evaluate(() => document.querySelector('#c3d').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()); await p.waitForFunction(() => !PP3.on, null, { timeout: 8000 }); if (!await flat()) bad.push('lost context: not today\'s table'); await p.close();
  const c = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 402, height: 724 } }), m = await c.newPage(); m.on('pageerror', e => bad.push('reduced ' + e.message)); await m.goto('file://' + site + '/index.html?look=3d'); await start(m); await m.waitForFunction(() => window.PP3 && PP3.on, null, { timeout: 40000 }); await m.waitForTimeout(1500); const f = () => m.evaluate(() => PP3.frames), f0 = await f(); await m.waitForTimeout(1200); if (await f() - f0 > 2) bad.push('reduced motion: still draws'); await c.close();
  const x = await b.newPage(); x.on('pageerror', e => bad.push('no file ' + e.message)); await x.route('**/look3d.js*', r => r.abort()); await x.goto('file://' + site + '/index.html?look=3d'); await start(x); await x.waitForTimeout(500); if (await x.evaluate(() => document.body.classList.contains('r3'))) bad.push('no file: table changed'); await x.close(); }
(async () => {
  const open = () => chromium.launch(Object.assign({ args }, fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {})), only = process.argv[2], job = async (f, part) => { if (only && only !== part) return null; const b = await open(); try { return await f(b); } catch (e) { bad.push(e.message.slice(0, 200)); } finally { await b.close(); } },   // each its own browser: they draw without a graphics card, one core each
    R = await Promise.all([job(b => play(b, 'phone', ''), 'phone'), job(b => play(b, 'phone', '?look=3d'), 'phone'), job(b => play(b, 'laptop', ''), 'laptop'), job(b => play(b, 'laptop', '?look=3d'), 'laptop'), job(falls, 'falls')]);
  [['phone', R[0], R[1]], ['laptop', R[2], R[3]]].forEach(([n, a, c]) => { if (!a || !c) return; if (a.end !== c.end) bad.push(n + ': another end with 3D, ' + a.score + ' / ' + c.score); if (c.look.maxCalls > 150 || c.look.maxTris > 150000) bad.push(n + ' too heavy'); console.log(n, 'taps', c.taps, 'score', a.score, '=', c.score, 'draw calls', c.look.maxCalls, 'triangles', c.look.maxTris); });
  fs.rmSync(site, { recursive: true, force: true }); bad.forEach(x => console.log('  ' + x)); console.log((bad.length ? 'FAIL' : 'PASS') + ' look3d'); process.exit(bad.length ? 1 : 0); })();
