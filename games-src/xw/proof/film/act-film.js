/* The films of worker ACT: one round of the first game (seed 217, round 2) on a clock that is stepped picture by picture, so the seconds are the game's own even without a graphics card.
   node proof/film/act-film.js <phone|laptop> <today|film> <folder> [seconds] [first picture]   (python3 build.py first; COLOR=1 = with all materials, else grey; SEED=217,2 = battle and round). Pictures go to <folder>, log.json tells what happened when.
   The first game has one ship of mine; a second one flies along here, because the film needs four. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const [size, look, out, secs, from] = process.argv.slice(2), FPS = 24, MS = 1000 / FPS, phone = size === 'phone', X = path.join(__dirname, '..', '..');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = u === '/' ? path.join(X, 'nebula.html') : path.join(X, '..', '..', 'games', 'nebula-aces', path.normalize(u)); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': u.endsWith('.js') ? 'text/javascript' : /\.(webp|glb)$/.test(u) ? 'application/octet-stream' : 'text/html; charset=utf-8' }); r.end(e ? '' : u === '/' ? require('./act-hooks.js')(b.toString()) : b); }); }).listen(0);
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext({ viewport: phone ? { width: 402, height: 670 } : { width: 1366, height: 768 }, deviceScaleFactor: +process.env.DPR || 1, isMobile: phone, hasTouch: phone }), p = await c.newPage(), errs = [];
  p.setDefaultTimeout(60000); p.on('pageerror', e => errs.push(e.message)); await p.clock.install({ time: 0 });
  await p.addInitScript(() => { let s = 7; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; localStorage.setItem('na_tour', '1'); localStorage.setItem('na_played', '1'); localStorage.setItem('gxt-nebula-aces', JSON.stringify({ done: true, seen: true })); });
  await p.goto('http://localhost:' + srv.address().port + '/?story=none&gfx=medium&look=' + look); await p.waitForFunction(() => typeof G !== 'undefined' && document.querySelector('.sides')); await p.waitForTimeout(1500);
  await p.evaluate(([a, b]) => { window.SEED = a; window.RND = b; window.TOP = [0, 0]; }, (process.env.SEED || '217,2').split(',').map(Number));
  await p.evaluate(color => {
    GXH.setEnabled(false); try { boot3D(); } catch (e) { } const r0 = refresh; refresh = () => { }; ANIM = 0; AIDELAY = 0; Object.assign(UI, { mode: 'solo', info: false, hints: false, sel: null, pass: null });
    newGame({ fac: [0, 1], players: [{ human: false, lvl: 'normal' }, { human: false, lvl: 'easy' }], sizeK: 'core', squads: [FIRST_GAME.sq[0].concat({ p: 'kael', u: [] }), FIRST_GAME.sq[1]], ex: { noRocks: false }, seed: SEED });
    const later = beginActivationLater, start = startRound; startRound = () => { if (G.round === RND - 1) beginActivationLater = () => { }; return start(); };   // the rounds before at once, then stop when the dials of round 2 are set
    for (let n = 0; n < 2000 && !(G.round === RND && G.phase === 'plan'); n++) aiStep();
    beginActivationLater = later; startRound = start;
    UI.fx.length = 0; UI.results.length = 0; UI.pending = false; refresh = r0; G.players[0].human = true; ANIM = 1; AIDELAY = 600; BF.seenBrief = PHN.briefSeen = G.seed; resetGuide(); camView('tilt'); try { BF.hideBan(); } catch (e) { } render();
    V3.soft = false; V3.r.setPixelRatio(devicePixelRatio); V3.w = 0; resize3D();
    // grey: flat, mine nearly white, rival nearly black, rocks in between, no sky. The words and buttons stay where they are
    const g = v => new THREE.MeshLambertMaterial({ color: new THREE.Color().setRGB(v, v, v) }), M = [g(.92), g(.03)], rock = g(.34), one = (o, m) => o.traverse(q => { if (q.isMesh && q.material.isMeshStandardMaterial && !q.userData.nogrey) q.material = m; });
    { const rf = renderFrame; window.SKIP = true; renderFrame = () => SKIP ? 0 : rf(); }   // pictures nobody keeps are not drawn
    if (!color) { V3.scene.background = new THREE.Color().setRGB(.12, .12, .12); V3.scene.children.forEach(o => { if (o.renderOrder === -10 || o.renderOrder === -9) o.visible = false; }); if (XWF.dm) XWF.dm.y = 0; const rf = renderFrame; renderFrame = function () { G.ships.forEach(s => { const m = V3.ships[s.id]; if (m && !m.grey) { m.grey = 1; one(m, M[s.side]); } }); V3.rocks.forEach(o => { if (!o.grey) { o.grey = 1; one(o, rock); } }); return rf(); }; }
  }, !!process.env.COLOR);
  if (!process.env.COLOR) await p.addStyleTag({ content: 'html{filter:grayscale(1)}' });
  await p.waitForTimeout(6000); const t0 = await p.evaluate(() => performance.now()); await p.clock.pauseAt(Math.ceil(t0) + 3000); await p.clock.runFor(500);
  await p.evaluate(h => document.documentElement.insertAdjacentHTML('beforeend', h), '<div id="FB" style="position:fixed;left:0;top:0;right:0;z-index:99999;background:#000;color:#fff;font:700 ' + (phone ? 13 : 17) + 'px monospace;padding:3px 8px;white-space:pre"></div>');
  await p.evaluate(() => { window.T0 = performance.now(); window.LOG = []; window.idle = 0; });
  const N = Math.round((+secs || 34) * FPS); let end = 0, tt = Date.now(), n = 0;
  for (let i = 0; i < N && end < 24; i++, n++) {
    await p.evaluate(() => {   // my side plays by the same computer choices as in the rules test; every wait for a tap is tapped after a second
      if (G.round === RND && G.phase === 'plan') { if (++idle > 24) { idle = 0; beginActivation(); } return; }
      if (G.round === RND && !BF.wave && sideToAct() === 0) { if (++idle > 8) { idle = 0; const r = refresh; refresh = () => { }; G.players[0].human = false; aiStep(); G.players[0].human = true; refresh = r; refresh(); } } else if (BF.wave && BF.wave.wait) { if (++idle > 24) { idle = 0; BF.skip(); } } else idle = 0; });
    if (i === (+from || 0)) await p.evaluate(() => { SKIP = false; });
    await p.clock.runFor(MS);
    const e = await p.evaluate(([i, ms]) => {
      document.getAnimations().forEach(a => { if (a.playState !== 'finished' || a.pending) { a.pause(); a.currentTime = (a.currentTime || 0) + ms; } if (a.effect && a.currentTime >= a.effect.getComputedTiming().endTime) a.finish(); });
      const s = BF.wave, w = s ? (s.h || (s.R ? 'RESULT' : '')).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ') : G.phase === 'plan' ? 'THE PLAN IS SECRET' : 'PAUSE BEFORE THE NEXT STEP', nm = w.trim().toUpperCase();
      if (!LOG.length || LOG[LOG.length - 1][1] !== nm) LOG.push([+(i / 24).toFixed(2), nm]);
      document.getElementById('FB').textContent = 'PICTURE ' + String(i).padStart(4, '0') + '  ' + (i / 24).toFixed(2) + ' s' + (innerWidth < 900 ? '\n' : '  ') + nm;
      const g = V3.r.getContext(); if (!SKIP) g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); if (!SKIP) (window.CALLS = window.CALLS || []).push(V3.r.info.render.calls); if (!SKIP) TOP = [Math.max(TOP[0], V3.r.info.render.calls), Math.max(TOP[1], V3.r.info.render.triangles)]; return G.round > RND && !BF.wave;
    }, [i, MS]);
    if (e) end++; if (i >= (+from || 0)) await p.screenshot({ path: path.join(out, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 88 });
  }
  const log = await p.evaluate(() => LOG), top = await p.evaluate(() => TOP); fs.writeFileSync(path.join(out, 'log.json'), JSON.stringify({ log, errs }, null, 1)); console.log(size, look, n, 'pictures', Math.round((Date.now() - tt) / n), 'ms each, at most', top[0], 'draw calls,', top[1], 'triangles', errs.length ? errs : 'no page errors', '\n' + log.map(l => l.join(' ')).join('\n')); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
