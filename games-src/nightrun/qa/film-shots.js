#!/usr/bin/env node
// Pictures of the running flight in the film look: OUT=dir FILE=index.html Q='&film=0' AT=12,30 ST=1 [BOSS=1 | BOSS=<model> tries that model as the boss] [DI=0..4 district] [TAG=name] [ONLY=phone|pc] NODE_PATH=$(npm root -g) node qa/film-shots.js
const L = require('./lib.js'), E = process.env, OUT = E.OUT || '/tmp/film', at = (E.AT || '14').split(',').map(Number); require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await L.boot(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']), base = b.base.replace('index.html', E.FILE || 'index.html');
  await Promise.all([['phone', 402, 874, true], ['pc', 1440, 860, false]].filter(d => !E.ONLY || d[0] === E.ONLY).map(async ([n, w, h, touch]) => {
    const p = await L.open(b.br, base, w, h, '?nomusic=1&sim=1' + (E.Q === undefined ? '&film=0' : E.Q), null, touch);
    await p.evaluate(async st => { const m = __mnr; m.startStory(st); m.simOn(true); for (const k in m.ART.ANIM.s) if (/^(ship|fx|boss)/.test(k)) m.ART.anim(k); await new Promise(r => setTimeout(r, 3500)); }, +(E.ST || 1));
    for (let i = 0; i < 40 && !await p.evaluate(() => { __mnr.render(__mnr.G.t, 0); return FILMV.on || FILMV.why || SET_classic(); function SET_classic() { return __mnr.SET.look === 'classic' || /classic/.test(location.search); } }); i++) await L.sleep(200);
    for (const T of at) {
      const s = await p.evaluate(async ([T, boss, di]) => { const m = __mnr; let k = 0; if (di !== null && m.G.di !== di) m.skipTo(di); if (boss && !m.G.boss) { if (boss !== '1') ACTORS.add(boss, { names: m.ART.bossN.map(n => 'boss-' + n), len: 128, lenP: 92, feel: { w: 3, z: .4, roll: 1 / 3800, nose: 1 / 5200, max: .3 } }); m.bossNow(); for (let i = 0; i < 9000 && !m.G.boss; i++) { m.P.inv = 1; m.P.hp = m.P.max; m.touchTo(170, 270 + 150 * Math.sin(i / 50)); m.step(1 / 60); } T = m.G.t + T; }
        while (m.G.t < T && k++ < 20000) { m.P.inv = 1; m.P.hp = m.P.max; const u = m.G.t; m.touchTo(170 + 70 * Math.sin(u * .9), 270 + 150 * Math.sin(u * 1.3)); m.step(1 / 60); if (m.G.t > T - .8 && k % 8 === 0) m.render(m.G.t, 8 / 60); }
        m.render(m.G.t, 0); await new Promise(r => setTimeout(r, 3000)); for (let i = 0; i < 3; i++) m.render(m.G.t, 1 / 60);   // pictures asked for only now get time to load
        return { t: m.G.t, dw: m.G.boss && m.G.boss._dw, en: m.G.en.map(e => e.fk || e.type).join(), eb: m.G.eb.length, pb: m.G.pb.length, on: FILMV.on, why: FILMV.why, q: FILMV.q, di: m.G.di }; }, [T, E.BOSS, E.DI ? +E.DI : null]);
      await p.screenshot({ path: `${OUT}/${n}-${E.TAG || ''}${T}.png` }); console.log(n, JSON.stringify(s), p.errs.slice(0, 2).join('|'));
    }
  })); await b.close(); process.exit(0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
