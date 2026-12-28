#!/usr/bin/env node
// The hangar ships and weapons in the running flight, film look. JOBS="tri:beat,swg:laser+mine" (ship:weapon[+weapon][!emp|!dash]) OUT=dir FILE=index.html [ONLY=phone|pc] NODE_PATH=$(npm root -g) node qa/ships-shots.js
const L = require('./lib.js'), E = process.env, OUT = E.OUT || '/tmp/ships', jobs = (E.JOBS || 'tri:beat').split(','); require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await L.boot(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']), base = b.base.replace('index.html', E.FILE || 'index.html'); let bad = 0;
  await Promise.all([['phone', 402, 874, true], ['pc', 1440, 860, false]].filter(d => !E.ONLY || d[0] === E.ONLY).map(async ([n, w, h, touch]) => {
    const p = await L.open(b.br, base, w, h, '?nomusic=1&sim=1&film=0', null, touch);
    await p.evaluate(async () => { const m = __mnr; m.startStory(1); m.simOn(true); for (const k in m.ART.ANIM.s) if (/^(ship|fx|pk)/.test(k)) m.ART.anim(k); await new Promise(r => setTimeout(r, 2500)); });
    for (let i = 0; i < 40 && !await p.evaluate(() => { __mnr.render(__mnr.G.t, 0); return FILMV.on || FILMV.why; }); i++) await L.sleep(200);
    for (const J of jobs) {
      const [, ship, wp, act] = J.match(/^(\w+):([\w+]+)!?(\w*)$/), s = await p.evaluate(async ([ship, wp, act]) => { const m = __mnr, W = __wp, ids = wp.split('+'); __rig.GA.ship = ship; m.G.pb.length = 0; W.reset(); W.eq = [ids[0], ids[1] || null]; ids.forEach(i => W.perm(i, 6));
        const end = m.G.t + 5; let k = 0; while (m.G.t < end + (m.G.en.length > 2 ? 0 : 3) && k++ < 900) { m.P.inv = 1; m.P.hp = m.P.max; const u = m.G.t; m.touchTo(190 + 50 * Math.sin(u * .9), 270 + 110 * Math.sin(u * 1.3)); m.step(1 / 60); if (m.G.t > end - .5 && k % 6 === 0) m.render(m.G.t, .1); }
        for (const [t, dx, dy] of [['shard', 210, -90], ['shard', 250, -70], ['hp', 300, 120], ['emp', 360, -130]]) m.G.pk.push({ t, x: m.P.x + dx, y: Math.max(60, Math.min(480, m.P.y + dy)), vx: 0, vy: 0, bob: dx });
        if (act === 'emp') { m.P.emp = 3; for (let i = 0; i < 16; i++) { const a = i * .3927, r = 120 + 40 * (i % 3); m.G.eb.push({ x: m.P.x + Math.cos(a) * r, y: m.P.y + Math.sin(a) * r, vx: -Math.cos(a) * 60, vy: -Math.sin(a) * 60, r: 5 }); } ABIL.emp();   /* an EMP without shots near by counts as wasted and makes no ring */ for (let i = 0; i < 9; i++) { m.step(1 / 60); m.render(m.G.t, 1 / 60); } } if (act === 'dash') { m.P.dx = .3; m.P.dy = m.P.y > 270 ? -1 : 1; m.P.dashT = .2; for (let i = 0; i < 9; i++) { m.P.inv = 1; m.step(1 / 60); m.render(m.G.t, 1 / 60); } }
        await new Promise(r => setTimeout(r, 700)); m.render(m.G.t, 1 / 60); return { ship: FILMV.ship(), t: +m.G.t.toFixed(1), en: m.G.en.length, eb: m.G.eb.length, pb: m.G.pb.length, st: FILMV.A && FILMV.A.stat, why: FILMV.why }; }, [ship, wp, act]);
      await p.screenshot({ path: `${OUT}/${n}-${J.replace(/\W/g, '-')}.jpg`, type: 'jpeg', quality: 88 }); if (p.errs.length || !s.st) bad++; console.log(n, J, JSON.stringify(s), p.errs.slice(0, 2).join('|')); p.errs.length = 0;
    }
  })); await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
