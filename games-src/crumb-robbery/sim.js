// Balance and soundness, on all cores. node sim.js [games] [kind ...]; a kind is seats,seat 0,the rest[,expert], a player is random, easy, normal or hard.
// After the rest, joined by +: expert, box ids (x2), guard (seat 0's player is the Inspector of x2). Without kinds: the soundness run, random play at every number of seats, every piece counted after every touch.
const cp = require('child_process'), os = require('os'), a = process.argv.slice(2);
if (a[0] === 'piece') {
  const E = require('./engine.js'), A = require('./ai.js'), [, kind, N, base] = a, [n, me, rest, xs] = kind.split(','), O = (xs || '').split('+'), boxes = O.filter(b => E.BOX[b]), S = { guard: 0, n: 0, win: 0, bad: 0, moves: 0, first: 0, none: 0, steps: 0, crumbs: 0, gap: 0 };
  for (let g = 0; g < +N; g++) {
    const seed = +base + g; let G, k = 0; const R = { rng: seed * 31 + 7 };
    try {
      const np = parseInt(n); G = E.newGame({ seats: np, seed, two: n.endsWith('two'), expert: O.includes('expert'), boxes }); const him = G.x && G.x.x2 ? G.x.x2.s : -1, hero = O.includes('guard') ? him : g % (him < 0 ? np : np - 1);
      while (G.phase !== 'over') { if (++k > 1500) throw new Error('endless'); const s = E.toMove(G), who = s === hero ? me : rest, L = E.legal(G, s); if (!L.length) throw new Error('nothing to do'); E.act(G, s, who === 'random' ? L[Math.floor(E.inner.rnd(R) * L.length)] : A.choose(E.view(G, s), who, seed * 1000 + k)); const c = E.check(G); if (c.length) throw new Error(c.join()); }
      const W = G.result; if (W.guard && W.guard.won) S.guard++; S.win += W.winners.includes(hero) ? 1 / W.winners.length : 0; S.crumbs += W.seats[hero].crumbs; S.gap += W.seats[hero].crumbs - W.seats.reduce((a, q) => a + q.crumbs, 0) / np; S.moves += k; S.none += G.ev.filter(e => e.e === 'nothing' && e.k).length; S.steps += G.ev.filter(e => e.e === 'step').length;
    } catch (e) { S.bad++; if (S.bad < 3) console.error(kind, 'seed', seed, e.stack.split('\n').slice(0, 3).join(' | ')); } S.n++;
  }
  console.log(JSON.stringify(S));
} else {
  const N = +(a[0] || 200), K = a.length > 1 ? a.slice(1) : [2, '3two', 3, 4, 5, 6].map(n => n + ',random,random').concat([2, '3two', 3, 4, 5, 6].map(n => n + ',random,random,expert')), P = 8, jobs = K.flatMap(k => Array.from({ length: P }, (_, i) => [k, Math.ceil(N / P), 100000 * (i + 1)])), sum = {}, t = Date.now(); let on = 0;
  const go = () => { while (on < os.cpus().length && jobs.length) { const j = jobs.shift(); on++; cp.execFile('node', [__filename, 'piece', ...j.map(String)], (e, out, err) => { on--; if (err) console.log(err.trim()); const q = JSON.parse(out), S = sum[j[0]] = sum[j[0]] || {}; for (const k in q) S[k] = (S[k] || 0) + q[k]; jobs.length || on ? go() : end(); }); } };
  const end = () => { let bad = 0; for (const k of K) { const S = sum[k], p = S.win / S.n; bad += S.bad; console.log(`${k.padEnd(24)} ${S.n} games, errors ${S.bad}, wins ${(100 * p).toFixed(1)} % (+-${(196 * Math.sqrt(p * (1 - p) / S.n)).toFixed(1)}), crumbs ${Math.round(S.crumbs / S.n)}, against the table ${Math.round(S.gap / S.n)}, ${S.guard ? `the Inspector wins ${(100 * S.guard / S.n).toFixed(0)} %, ` : ''}touches ${Math.round(S.moves / S.n)}, plan cards that came to nothing ${(100 * S.none / S.steps).toFixed(0)} %`); } console.log(((Date.now() - t) / 1000).toFixed(0) + ' s'); process.exit(bad ? 1 : 0); }; go();
}
