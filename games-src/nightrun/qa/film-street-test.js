#!/usr/bin/env node
// The film look on foot must not touch the rules: the same 18 s of play, same dice, drawn every 6th step in the film look and in classic; every actor, shot and score must be equal. Also: fewer than three light flashes a second, Settings > Flash intensity Off = none, fallback without WebGL2, lost graphics, back to the flight, the switch.
//   FILE=index.html NODE_PATH=$(npm root -g) node qa/film-street-test.js
const L = require('./lib.js'), FILE = process.env.FILE || 'index.html', GLA = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const RUN = async sec => { const F = FOOT, wait = ms => new Promise(r => setTimeout(r, ms)), real = Math.random; let sd = 7; const dice = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, rs = f => { Math.random = dice; try { return f(); } finally { Math.random = real; } };
  __mnr.RET.tale = false; F.start('zeil'); for (let i = 0; i < 100 && !(__mnr.ART.anim('kai/run') && F.q && F.q.picsReady()); i++) await wait(100); F.stop(); await wait(100); rs(() => { performance.now = () => 1e6; F.start('zeil'); F.on = false; });
  const S = F.S, P = S.P, c = F._in.L().ctx; performance.now = () => 1e6 + S.time * 1000;   // shots wait for the beat of the real clock: without this even classic differs from classic
  let k = 0, h = 0, live = 0, n = 0; const add = v => { h = Math.imul(h ^ Math.round((v || 0) * 1000), 16777619) >>> 0; };
  F.ctl = (S_, I) => { const v = S.E.filter(e => !e.dead && Math.abs(e.x - P.x) < 420); I.l = I.d = 0; I.u = k % 200 < 30 ? 1 : 0; I.r = v.length && k % 90 < 70 ? 0 : 1; I.fire = 1; I.jumpP = k % 110 === 0; I.jump = k % 110 < 12 ? 1 : 0; I.meleeP = k % 40 === 0; };
  for (; k < sec * 60; k++) { P.hp = P.max; rs(() => F.sim(1 / 60, 1 / 60)); if (k % 6 === 0) { F.look.draw(c); n++; live += window.FILMST && FILMST.live ? 1 : 0; }
    for (const e of [P, ...S.E, ...S.pb, ...S.eb, ...S.pr, ...S.pk]) { add(e.x); add(e.y); add(e.z); add(e.hp); } add(S.camX); add(S.score); }
  return { h, score: S.score, kills: S.kills, x: Math.round(P.x), live: live / n, q: window.STREET && FILMST.live ? STREET.quality() : -1 }; };
const start = () => { __mnr.RET.tale = false; FOOT.start('zeil'); }, look = () => ({ live: !!FILMST.live, on: FILMV.on, why: FILMV.why || FILMST.why, on2: FOOT.on });
(async () => {
  const [g, n] = await Promise.all([L.boot(GLA), L.boot(['--disable-gpu', '--disable-3d-apis'])]), url = g.base.replace('index.html', FILE), url2 = n.base.replace('index.html', FILE);
  await Promise.all([
    ...[['phone', 402, 874, true], ['laptop', 800, 480, false]].map(async ([d, w, h, t]) => { const [a, b] = await Promise.all(['new&film=3', 'classic'].map(async l => { const p = await L.open(g.br, url, w, h, '?nomusic=1&look=' + l, null, t), r = await p.evaluate(`(${RUN})(18)`); r.errs = p.errs.join('|'); await p.context().close(); return r; }));
      L.ok(d + ': same dice, same run in both looks (score ' + a.score + ', kills ' + a.kills + ', x ' + a.x + ')', a.h === b.h && a.kills > 0, JSON.stringify([a, b])); L.ok(d + ': the 3D street was in every picture, classic had none', a.live === 1 && b.live === 0, JSON.stringify([a.live, b.live])); L.ok(d + ': no page error', !a.errs && !b.errs, a.errs + b.errs); }),
    (async () => { const p = await L.open(n.br, url2, 402, 874, '?nomusic=1', null, true); await p.evaluate(start); await L.sleep(2500); const r = await p.evaluate(look); L.ok('no WebGL2: the classic street runs', !r.live && r.on2 && !p.errs.length, JSON.stringify(r) + p.errs); })(),
    (async () => { const p = await L.open(g.br, url, 402, 874, '?nomusic=1&film=3', null, true); await p.evaluate(start); await L.sleep(3000); const a = await p.evaluate(look);
      const f = await p.evaluate(() => { const F = FOOT, S = F.S, c = F._in.L().ctx, s = __mnr.SET, v = s.flash, o = []; for (const q of [2, 0]) { s.flash = q; S.time += 5; F.look.draw(c); const n = STREET.stat.flash; for (let i = 0; i < 50; i++) { S.time += .1; S.fx.push({ pic: 'fx-ft-rocket-hit', x: S.P.x, y: 440, sz: 9, l: .1, m: .1 }); F.look.draw(c); } S.fx.length = 0; o.push(STREET.stat.flash - n); } s.flash = v; return o; });
      L.ok('an explosion every 0.1 s for 5 s: at most 2.5 light flashes a second, none with Flash Off', f[0] > 5 && f[0] <= 13 && f[1] === 0, JSON.stringify(f)); await p.evaluate(() => { const x = document.getElementById('film'), l = x.getContext('webgl2').getExtension('WEBGL_lose_context'); l.loseContext(); }); await L.sleep(1200); const b = await p.evaluate(look);
      L.ok('graphics lost on the street: classic goes on by itself', a.live && !b.live && b.on2 && !p.errs.length, JSON.stringify([a, b]) + p.errs); })(),
    (async () => { const p = await L.open(g.br, url, 402, 874, '?nomusic=1&film=3', null, true); await p.evaluate(start); await L.sleep(3000); const a = await p.evaluate(look); await p.evaluate(() => { FOOT.stop(); __mnr.startStory(1); }); await L.sleep(3000); const b = await p.evaluate(() => ({ live: FILMV.live, lent: FILMV.lent, next: document.getElementById('film') && document.getElementById('film').previousElementSibling.tagName, w: document.getElementById('film').width, foot: !!document.querySelector('#footL #film') }));
      L.ok('street, then flight: the canvas goes back and the city flies', a.live && b.live && !b.lent && !b.foot && b.w > 100 && !p.errs.length, JSON.stringify([a, b]) + p.errs);
 })(),
  ]); await g.close(); await n.close(); L.done('film-street');
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
