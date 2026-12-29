#!/usr/bin/env node
// The promises of ?sky=live: the new street draws, the old one does not; the same second of the same run gives the same game as in the old avenue; no graphics error on any step; without the switch no file of the street is asked for. GAME_DIR=<build> NODE_PATH=$(npm root -g) node qa/live-test.js
const L = require('./lib.js'), { ok, done } = L;
(async () => {
  const b = await L.boot(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']);
  // one flight by robot at machine speed: every 200th step is drawn, to the end of stage 1
  const fly = async ([draw]) => { const m = __mnr; for (let i = 0; i < 1500 && !FILMV.on && !FILMV.why; i++) { m.render(1, 0); await new Promise(r => setTimeout(r, 20)); } if (!FILMV.on) return { why: FILMV.why || 'still loading' };
    let sd = 4242, ck = 0; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647; performance.now = () => ck; Date.now = () => 1.7e12 + ck; m.abort(); m.startStory(1); m.simOn(true); const o = [], g = document.getElementById('film').getContext('webgl2'); let err = 0, i = 0;
    for (; i < 60 * 240 && m.G.mode !== 'over' && !m.G.dead && m.running !== false; i++) { ck += 1000 / 60; const f = m.G.en.filter(e => e.x > m.P.x + 40).sort((a, b) => a.x - b.x)[0]; m.touchTo(170, 270 + (f ? Math.max(-200, Math.min(200, f.y - 270)) : 0)); m.step(1 / 60); if (i % 600 === 0) o.push([i / 60, Math.round(m.G.score), m.G.en.length, m.P.hp].join('/')); if (draw && i % 1200 === 300) { m.render(m.G.t, .1); err = err || g.getError(); } if (m.G.won || m.G.end) break; }
    const steps = []; if (draw) for (const q of [0, 1, 2, 3]) { AVENUE.quality(q); m.render(m.G.t, .1); const s = window.LIVEGAME ? LIVEGAME.stat() : {}; steps.push([q, s.calls, Math.round(s.tris / 1000), g.getError()]); }
    return { o, i, dead: m.G.dead, hp: m.P.hp, err, steps, live: !!window.LIVEGAME }; };
  const run = async (q, w, h, t, draw) => { const p = await L.open(b.br, b.base, w, h, '?nomusic=1&sim=1&look=new&street=new&film=2' + q, null, t, () => { window.__live = []; }); const s = await p.evaluate(fly, [draw]); const files = await p.evaluate(() => performance.getEntriesByType('resource').filter(e => /\/live\//.test(e.name)).length); return { ...s, files, errs: p.errs, bad: p.bad.filter(x => /live|scan-ground/.test(x)) }; };
  const [n, a, l] = await Promise.all([run('&sky=live', 402, 874, true, true), run('&sky=avenue&shot=1', 402, 874, true, true), run('&sky=live', 1366, 768, false, true)]);
  console.log('phone', JSON.stringify(n)); console.log('laptop', JSON.stringify(l.steps), l.i);
  for (const [k, s] of [['phone', n], ['laptop', l]]) { ok(k + ': the new street draws, no error', s.live && !s.why && !s.err && !s.errs.length && !s.bad.length, JSON.stringify([s.why, s.err, s.errs, s.bad])); ok(k + ': all four steps without a graphics error, at most 150 calls and 300,000 triangles', s.steps && s.steps.every(x => x[1] > 20 && x[1] <= 150 && x[2] <= 300 && !x[3]), JSON.stringify(s.steps)); }
  ok('the rules are the old ones: same flight, same score, foes and hull every 10 s', n.o && a.o && n.o.join() === a.o.join() && n.i === a.i, JSON.stringify([n.o, a.o]));
  ok('without the switch no file of the street is loaded', !a.live && a.files === 0, a.files);
  await b.close(); done('live-test'); })().catch(e => { console.log('FAIL', e.message); process.exit(1); });
