#!/usr/bin/env node
/* ?street=new draws people differently, the rules must not notice: same dice, 40 s of street with pictures in between, with and without people-new.js. GAME_DIR=<build> node qa/people-same-rules.js */
const L = require('./lib.js');
const run = async (g, q) => { const p = await L.open(g.br, g.base, 1100, 620, '?nomusic=1&look=classic' + q, null, false);
  await p.evaluate(() => { __mnr.RET.tale = false; FOOT.start('zeil'); }); await L.sleep(2500);
  const r = await p.evaluate(() => { const F = FOOT, real = Math.random; let a = 7, d = 7; const dice = () => { a = a * 16807 % 2147483647; return a / 2147483647; }, paint = () => { d = d * 16807 % 2147483647; return d / 2147483647; };
    F.stop(); const now0 = performance.now.bind(performance); performance.now = () => 1e6; Math.random = dice; F.start('zeil'); F.on = false; const S = F.S; performance.now = () => 1e6 + S.time * 1000; let k = 0, ms = 0, n = 0;
    F.ctl = (s, I) => { const P = S.P, v = S.E.filter(e => !e.dead && Math.abs(e.x - P.x) < 420); k++; I.l = I.u = I.d = 0; I.r = v.length && k % 90 < 60 ? 0 : 1; I.fire = 1; I.jumpP = k % 110 === 0; I.jump = k % 110 < 12 ? 1 : 0; I.meleeP = k % 40 === 0; I.dashP = k % 170 === 0; I.guardP = k % 130 === 0; I.guard = k % 130 < 20 ? 1 : 0; I.bombP = k % 600 === 0; };
    for (let i = 0; i < 2400 && !S.end; i++) { S.P.hp = S.P.max; F.sim(1 / 60, 1 / 60); if (i % 6 === 0) { Math.random = paint; const t = now0(); F.look.draw(F._in.L().ctx); ms += now0() - t; n++; Math.random = dice; } }
    Math.random = real; return { rules: [S.time.toFixed(2), Math.round(S.P.x), S.score, S.kills, S.hurts, S.shots, S.E.map(e => e.id + Math.round(e.x) + '/' + e.hp.toFixed(1)).join(' ')].join(' | '), people: !!window.PEOPLE, err: window.PEOPLE && PEOPLE.err, ms: +(ms / n).toFixed(1) }; });
  r.errs = p.errs.join(); await p.close(); return r; };
(async () => { const g = await L.boot(); const [a, b] = await Promise.all([run(g, '&street=new&people=0'), run(g, '&street=new')]); console.log(a, b);
  L.ok('without the switch nothing of it is there', !a.people && !a.errs, a.errs); L.ok('with the switch it draws without an error', b.people && !b.err && !b.errs, b.err + b.errs); L.ok('same dice, same street', a.rules === b.rules, a.rules + ' <> ' + b.rules); await g.close(); L.done('people-same-rules'); })();
