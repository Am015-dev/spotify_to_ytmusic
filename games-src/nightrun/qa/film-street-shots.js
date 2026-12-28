#!/usr/bin/env node
// Pictures of the running street level, film look and classic at the same moment (same seed, same steps): OUT=dir FILE=index.html Q='&film=0' AT=12,40 (seconds of play) ONLY=phone|pc LOOKS=new,classic FOES=2 (wait for that many) DPR=1 NODE_PATH=$(npm root -g) node qa/film-street-shots.js
const L = require('./lib.js'), E = process.env, OUT = E.OUT || '/tmp/film', at = (E.AT || '14').split(',').map(Number), foes = +(E.FOES || 0), dpr = +(E.DPR || 1); require('fs').mkdirSync(OUT, { recursive: true });
const SETUP = async hold => { const M = __mnr, ART = M.ART, F = FOOT, wait = ms => new Promise(r => setTimeout(r, ms)), real = Math.random; let sd = 7; const seeded = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }; window.__rs = f => { Math.random = seeded; try { return f(); } finally { Math.random = real; } };   // the rules get their own dice, the drawing keeps the page's
  M.RET.tale = false; F.start('zeil'); for (let i = 0; i < 100 && !(ART.anim('kai/run') && F.q && F.q.picsReady()); i++) await wait(100); F.stop(); await wait(100); window.__go = () => { window.__go = null; __rs(() => { performance.now = () => 1e6; F.start('zeil'); F.on = false; }); const S = F.S, P = S.P; performance.now = () => 1e6 + S.time * 1000; window.__k = 0;   // shots wait for the beat of the clock: pinned, so both looks show the same moment
 
  F.ctl = (S_, I) => { const v = S.E.filter(e => !e.dead && e.hp > 0 && Math.abs(e.x - P.x) < 420); I.l = I.u = I.d = 0; I.r = v.length ? 0 : 1; I.fire = 1; I.jump = 0; I.meleeP = v.some(e => Math.abs(e.x - P.x) < 70) && (window.__k % 30 === 0); }; }; if (!hold) __go(); };
const GO = async ([T, foes]) => { if (window.__go) __go(); const F = FOOT, S = F.S, P = S.P, c = F._in.L().ctx, wait = ms => new Promise(r => setTimeout(r, ms)), near = () => S.E.filter(e => !e.dead && e.seen && e.x > S.camX + 30 && e.x < S.camX + F._in.L().vw - 30).length;
  for (let k = 0; k < 9000 && (S.time < T || near() < foes) && S.time < T + 14 && !S.end; k++) { window.__k++; P.hp = P.max; P.inv = 1; __rs(() => F.sim(1 / 60, 1 / 60)); }
  const sv = S.sim; S.sim = false; try { F.post && F.post(S, 0); } finally { S.sim = sv; } P.inv = 0; F.on = true; F.look.draw(c); await wait(1500); const t = Date.now(); for (let i = 0; i < 3; i++) F.look.draw(c); const ms = (Date.now() - t) / 3;
  const r = { t: +S.time.toFixed(2), x: Math.round(P.x), foes: S.E.filter(e => !e.dead).map(e => e.id + Math.round(e.x)).join(), live: !!(window.FILMST && FILMST.live), why: window.FILMST && FILMST.why || (window.FILMV && FILMV.why), ms: Math.round(ms), st: window.STREET && STREET.stat }; return r; };
(async () => {
  const b = await L.boot(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']), base = b.base.replace('index.html', E.FILE || 'index.html');
  await Promise.all([['phone', 402, 874, true], ['pc', 1440, 860, false]].filter(d => !E.ONLY || d[0] === E.ONLY).flatMap(d => (E.LOOKS || 'new').split(',').map(async look => { const [n, w, h, touch] = d;
    const p = await L.open(b.br, base, w, h, '?nomusic=1&look=' + look + (E.Q === undefined ? '&film=0' : E.Q), null, touch); p.on('console', m => /street:|film look/.test(m.text()) && console.log(m.text().slice(0, 900)));
    await p.evaluate(`(${SETUP})(1)`);
    for (const T of at) { const s = await p.evaluate(`(${GO})(${JSON.stringify([T, foes])})`); await p.evaluate(() => { FOOT.on = true; FOOT.look.draw(FOOT._in.L().ctx); }); await p.screenshot({ path: `${OUT}/${n}-${look}-${E.TAG || ''}${T}.png` }); await p.evaluate(() => { FOOT.on = false; }); console.log(n, look, JSON.stringify(s), p.errs.slice(0, 2).join('|')); }
  }))); await b.close(); process.exit(0);
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
