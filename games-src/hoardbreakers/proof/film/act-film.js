/* The films of worker ACT: 20 s of real play on a clock that is stepped picture by picture, so the seconds are the game's own even on a machine without a graphics card.
   node proof/film/act-film.js <phone|laptop> <old|new> <grey|colour> <folder> [seconds] [first picture]   (python3 build.py first). Pictures go to <folder>, log.json tells what happened when. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const [size, look, tone, out, secs, from] = process.argv.slice(2), FPS = 24, MS = 1000 / FPS, phone = size === 'phone', R = path.join(__dirname, '..', '..');
const SCENE = { adv: 'bell', seed: 15, moves: 101 };
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = u === '/' ? path.join(R, 'hoardbreakers.html') : path.join(R, '..', '..', 'games', 'hoardbreakers', u); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': u.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8' }); r.end(e ? '' : b); }); }).listen(0);
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: phone ? { width: 402, height: 670 } : { width: 1366, height: 768 }, deviceScaleFactor: 1 }), errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.clock.install({ time: 0 });
  await p.addInitScript(({ grey }) => {
    let s = 7; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; localStorage.setItem('hb_set', JSON.stringify({ speed: 1, mute: true }));
    window.LOG = []; let show; Object.defineProperty(window, 'HBSHOW', { get: () => show, set: f => { show = T => { const S = f(T); return new Proxy(S, { get: (o, k) => { const f0 = o[k]; return typeof f0 === 'function' ? function (e) { if (!LOG.some(l => l[2] === e)) { LOG.push([performance.now(), k, e]); window.EV = [k, e]; } return f0.apply(this, arguments); } : f0; } }); }; } });
    let fig; Object.defineProperty(window, 'HB3F', { get: () => fig, set: f => { fig = K => { const r = f(K); window.FIGS = r; const t = r.tick; r.tick = function () { const q = t.apply(this, arguments); if (grey) shade(r.all()); return q; }; return r; }; } });
    function shade(F) { for (const id in F) { const o = F[id], h = id[0] === 'h'; o.g.traverse(m => { const a = m.material; if (!a || a.greyed || !a.isMeshLambertMaterial) return; a.greyed = 1; const old = a.onBeforeCompile; a.onBeforeCompile = function (s, r) { if (old) old(s, r); s.fragmentShader = s.fragmentShader.replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n{ float g = dot(diffuseColor.rgb, vec3(.3,.59,.11)); diffuseColor.rgb = vec3(' + (h ? '.50 + .55 * g' : '.012 + .06 * g') + '); }'); }; a.customProgramCacheKey = () => 'grey' + h; a.needsUpdate = true; }); } }
  }, { grey: tone === 'grey' });
  await p.goto('http://localhost:' + srv.address().port + '/?look=' + (look === 'new' ? 'film' : '3d')); await p.waitForTimeout(2500);
  if (look === 'new' && !(await p.evaluate(() => !!window.HB3K))) await p.addScriptTag({ url: '/models/look3d.js' });   // look=film leaves machines without a graphics card alone; this one is filmed all the same
  await p.waitForFunction(() => window.HB3K); if (tone === 'grey') await p.addStyleTag({ content: 'html{filter:grayscale(1)}' });
  await p.evaluate(S => { HBU.fast = true; const G = HBE.newGame({ adv: S.adv, lvl: 'normal', seed: S.seed, heroes: ['fighter', 'cleric', 'rogue'].map((id, i) => ({ id, ctl: i ? 'ai' : 'me', deck: HBD.HEROES[id].strong })) }); for (let i = 0; i < S.moves && !G.over; i++) HBE.apply(G, HBAI.think(G).m); window.FILMG = G; }, SCENE);
  await p.evaluate(() => { HBU.fast = true; HB.begin(FILMG); }); const sync = () => p.evaluate(ms => document.getAnimations().forEach(a => { if (a.playState !== 'finished' || a.pending) { a.pause(); a.currentTime = (a.currentTime || 0) + ms; } if (a.effect && a.currentTime >= a.effect.getComputedTiming().endTime) a.finish(); }), MS);
  const go = () => p.evaluate(() => { HBU.fast = false; const G = HB.state(), a = HBE.actor(G); if (!HB.busy() && a >= 0 && G.heroes[a].ctl === 'me' && !G.over) HB.act(HBAI.think(G).m); });
  await p.waitForTimeout(7000);   // the clock runs while pictures are cut (they are cut by the millisecond), then it stands
  await p.evaluate(() => { HB3K.must = true; HB3.look(HB.view().heroes[HB.view().cur], true, {}); }); await p.waitForTimeout(12000); await p.waitForFunction(() => !HB.busy()); await p.clock.pauseAt(200000); await p.clock.runFor(500);
  const bar = '<div id="FB" style="position:fixed;left:0;top:0;right:0;z-index:99999;background:#000;color:#fff;font:700 ' + (phone ? 13 : 17) + 'px monospace;padding:3px 8px;white-space:pre"></div>'; await p.evaluate(h => document.documentElement.insertAdjacentHTML('beforeend', h), bar);
  const N = Math.round((+secs || 20) * FPS); let idle = 0; await p.evaluate(() => { LOG.length = 0; window.T0 = performance.now(); });
  for (let i = 0; i < N; i++) {
    if (await p.evaluate(() => !HB.busy())) { if (idle++ > 8) { idle = 0; await go(); } } else idle = 0;
    await p.clock.runFor(MS); await sync();
    await p.evaluate(([i, s]) => { const E = window.EV || ['', {}], e = E[1] || {}, D = HBD, V = HB.view(), h = e.h !== undefined && V.heroes[e.h] ? D.HEROES[V.heroes[e.h].id].nm : '', m = V.mons.filter(q => q.uid === e.uid)[0], mk = e.k && D.MON[e.k] ? D.MON[e.k].nm : m ? D.MON[m.k].nm : e.why || 'IT', W = { walk: h + ' WALKS', go: (h || mk) + ' MOVES', roll: h + ' STRIKES ' + mk + (e.hit ? ' (HIT)' : ' (MISS)'), wound: mk + ' IS HIT, ' + e.n, die: mk + ' FALLS', act: mk + ' WANTS', mroll: mk + ' STRIKES ' + h + (e.hit ? ' (HIT)' : ' (MISS)'), hurt: h + ' IS HURT, ' + e.n + (e.down ? ', DOWN' : ''), heal: h + (e.up ? ' STANDS UP' : ' HEALS'), loot: 'TREASURE', give: h + ' TAKES IT', spawn: mk + ' COMES', surge: h + ' GETS A SURGE', turn: h + "'S TURN" }; document.getElementById('FB').textContent = 'PICTURE ' + String(i).padStart(4, '0') + '  ' + (i / 24).toFixed(2) + ' s' + (innerWidth < 900 ? '\n' : '  ') + (W[E[0]] || E[0]).toUpperCase(); }, [i, 0]);
    if (i >= (+from || 0)) await p.screenshot({ path: path.join(out, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 90 });
  }
  const log = await p.evaluate(() => LOG.map(l => [Math.round(l[0] - T0), l[1], l[2]])); fs.writeFileSync(path.join(out, 'log.json'), JSON.stringify({ log, errs })); console.log(size, look, tone, N, 'pictures', errs.length ? errs : 'no page errors', log.map(l => (l[0] / 1000).toFixed(1) + ' ' + l[1]).join(', ')); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
