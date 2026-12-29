/* Who fires or strikes from outside the picture? The good robot of qa/street-way.js plays, the camera is worked out at every step, nothing is drawn (about 20 s).
   GAME_DIR=<build> node qa/foot-seen.js <WxH> [seconds=100] [seeds=4321,77,900]   Q='film=0&shot=1'
   A wind-up is SEEN when chest or head stood inside the picture (|x| < .97) for at least .40 s before the shot, blow or charge. Prints each one that was not, and how much of the time a fallen man (hip or head) lies under the stick. */
const L = require('./lib.js'), fs = require('fs'), [, , size, secs = '100', seeds = '4321,77,900'] = process.argv, [W, H] = size.split('x').map(Number);
const src = fs.readFileSync(__dirname + '/street-way.js', 'utf8'), BOT = src.slice(src.indexOf('const BOT = ') + 12, src.indexOf('\n(async')).trim().replace(/;$/, '');
const GATE = () => { for (const m of ['drawArrays', 'drawArraysInstanced', 'drawElements', 'drawElementsInstanced', 'clear', 'blitFramebuffer', 'readPixels']) { const o = WebGL2RenderingContext.prototype[m]; WebGL2RenderingContext.prototype[m] = function () { if (window.AVST && AVST.making) return o.apply(this, arguments); }; } };
(async () => { const g = await L.boot(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); let bad = 0;
  try { const p = await L.open(g.br, g.base, W, H, '?nomusic=1&look=new&street=new&sky=avenue&' + (process.env.Q || 'film=0&shot=1'), null, W < 700, GATE);
    for (const seed of seeds.split(',')) {
      await p.evaluate(([b, seed]) => { __mnr.RET.tale = false; if (FOOT.S && !FOOT.S.end) FOOT.stop(); let r = seed; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; AVST.dry = true; FOOT.start('zeil'); FOOT.S.sim = 1; FOOT.S.paused = true; eval('(' + b + ')')('right'); }, [BOT, +seed]);
      await p.waitForFunction(() => FILMV.on || FILMV.why || AVST.why, null, { timeout: 60000, polling: 50 });
      const r = await p.evaluate(secs => { const S = FOOT.S, c = FOOT._in.L().ctx, out = [], M = new Map(); let n = 0, lie = 0, all = 0; const st = FOOT._in.L().stick.getBoundingClientRect(), W = innerWidth, H = innerHeight; S.paused = false; FOOT.look.draw(c);
        while (S.time < secs && !S.end) { FOOT.sim(1 / 60, 1 / 60); FOOT.look.draw(c); const V = AVST.V; if (!V) continue; const SC = S.P.x / V.hx;   // road units in a metre
         
          if (AVST.bod && st.width) { all++; if (AVST.bod.some(b => S.time - b.t > .8 && b.m.hip && [b.m.hip, b.m.head].some(h => { const P = V.VP, c = b.f < 0 ? -1 : 1, x = b.x + h[0] * c, y = h[1], z = b.z + (b.dz || 0) + h[2] * c, q = i => P[i] * x + P[4 + i] * y + P[8 + i] * z + P[12 + i], k = q(3); return k > .3 && Math.hypot((q(0) / k * .5 + .5) * W - st.x - st.width / 2, (.5 - q(1) / k * .5) * H - st.y - st.height / 2) < st.width / 2; }))) lie++; }
          for (const e of S.E) { if (e.dead) { M.delete(e); continue; } const w = e.tele > 0 || e.state === 'wind' || e.state === 'sb_tel', hot = /^(lunge|charge|bash|dash|pounce|sb_go)$/.test(e.state) && e.id !== 'gunner'; let m = M.get(e); if (!m) M.set(e, m = { in: 0, was: false });
            const P = V.VP, z3 = -STREETPLACE.LANE + (e.z == null ? 1 : e.z) * 2 * STREETPLACE.LANE, at = y => { const x = e.x / SC, q = i => P[i] * x + P[4 + i] * y + P[8 + i] * z3 + P[12 + i], k = q(3); return k > .1 ? [q(0) / k, q(1) / k] : [9, 9]; }, a = at(1.2), ok = Math.abs(a[0]) < .97 && Math.abs(a[1]) < 1; if (w) { m.in = ok ? m.in + 1 / 60 : m.in; m.x = a[0]; m.t = (m.t || 0) + 1 / 60; }
            if (m.was && !w && (hot || e.id === 'gunner')) { n++; if (m.in < Math.min(.40, m.t - .02)) out.push(S.time.toFixed(1) + ' s ' + e.id + ' ' + e.state + ' seen ' + m.in.toFixed(2) + ' of ' + m.t.toFixed(2) + ' s, stood at ' + m.x.toFixed(2) + ', ' + ((e.x - S.P.x) / SC).toFixed(1) + ' m'); } if (!w) m.in = m.t = 0; m.was = w; } }
        return { lie: all ? (lie / all * 100).toFixed(1) : '-', n, out, t: S.time, hp: S.P.hp }; }, +secs);
      bad += r.out.length; console.log('dice', seed, 'attacks', r.n, 'not seen', r.out.length, 'played', r.t.toFixed(0) + ' s, hearts', r.hp, '| a fallen man under the stick', r.lie, '% of the time'); r.out.forEach(l => console.log('  ' + l)); }
    if (p.errs.length) { console.log('ERRORS', p.errs.slice(0, 3)); bad = 1; } } catch (e) { console.log('FAIL', e.message.slice(0, 500)); bad = 1; }
  await g.close(); process.exit(bad ? 1 : 0); })();
