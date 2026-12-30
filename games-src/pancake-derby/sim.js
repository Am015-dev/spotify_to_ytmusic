// Balance and soundness, side by side on all cores. node sim.js [games] [kind ...]; a kind is seats,seat 0,the rest (random, easy, normal, hard), e.g. node sim.js 400 4,random,normal 4,hard,normal
// Without kinds: random play at every number of seats, the whole table counted after every action.
const cp = require('child_process'), os = require('os'), [, , ...A] = process.argv;
if (A[0] === 'piece') {
  const E = require('./engine.js'), R = require('./ai.js'), [, kind, from, n] = A, [seats, a, b, x = ''] = kind.split(','), S = { n: 0, win: 0, bad: 0, turns: 0, legs: 0, coins: 0, rest: 0, ms: 0, back: 0 };
  for (let i = +from; i < +from + +n; i++) { try {
    const G = E.newGame({ seats: +seats, seed: i * 7919 + 1, photo: x.includes('1'), places: x.includes('2') }), g = { rng: i * 104729 + 5 }, rand = () => E.inner.rnd(g), me = i % seats; let k = 0; // the tried seat changes place every game
    while (G.phase === 'play') {
      const s = G.turn, lv = s === me ? a : b, L = E.legal(G), t = Date.now(), x = lv === 'random' ? L[Math.floor(rand() * L.length)] : R.choose(E.view(G, s), lv, rand); S.ms = Math.max(S.ms, Date.now() - t); E.act(G, x);
      if (++k > 5000) throw new Error('endless'); if (G.track.join('').split('').sort().join('') !== '0123456') throw new Error('racers lost'); if (G.p.some(p => p.coins < 0)) throw new Error('under 0');
      G.p.forEach((p, q) => { if (p.hand.length + G.first.concat(G.last).filter(c => c.s === q).length !== 5) throw new Error('cards'); if (p.mate !== null && G.p[p.mate].mate !== q) throw new Error('partners'); if (p.nap && G.track[p.nap.at]) throw new Error('racer on a napkin'); });
      if (G.cam && (/[0-4]/.test(G.track[G.cam.at]) || G.p.some(p => p.nap && p.nap.at === G.cam.at))) throw new Error('camera slice not empty');
      for (let c = 0; c < 5; c++) if (G.phase === 'play' && G.p.flatMap(p => p.tickets).filter(t => t.c === c).length !== G.tickets[c] + (G.under ? G.under[c] : 0)) throw new Error('tickets');
    }
    S.n++; S.turns += k; S.legs += G.leg; if (G.track[0]) S.back++; if (G.winners.includes(me)) S.win += 1 / G.winners.length; S.coins += G.p[me].coins; S.rest += G.p.reduce((x, p, q) => x + (q === me ? 0 : p.coins), 0) / (seats - 1);
  } catch (e) { S.n++; S.bad++; console.error(kind, i, e.message); } }
  console.log(JSON.stringify(S));
} else {
  const N = +(A[0] || 200), kinds = A.length > 1 ? A.slice(1) : [3, 4, 5, 6, 7, 8].map(n => n + ',random,random'), P = 8, cores = os.cpus().length, sum = {}, jobs = kinds.flatMap(k => Array.from({ length: P }, (_, i) => [k, i * 100000, Math.ceil(N / P)])); let on = 0;
  const go = () => { while (on < cores && jobs.length) { const j = jobs.shift(); on++; cp.execFile(process.execPath, [__filename, 'piece', ...j], (e, out, err) => { on--; if (err) console.error(err.trim()); const s = JSON.parse(out || '{"n":0,"bad":1}'), S = sum[j[0]] = sum[j[0]] || {}; for (const k in s) S[k] = k === 'ms' ? Math.max(S[k] || 0, s[k]) : (S[k] || 0) + s[k]; jobs.length ? go() : on || done(); }); } };
  const done = () => { let bad = 0; for (const k of kinds) { const S = sum[k], p = S.win / S.n; bad += S.bad; console.log(`${k.padEnd(18)} ${S.n} games, errors ${S.bad}, tried seat wins ${(100 * p).toFixed(1)} % (+-${(196 * Math.sqrt(p * (1 - p) / S.n)).toFixed(1)}), coins ${(S.coins / S.n).toFixed(1)} against ${(S.rest / S.n).toFixed(1)}, turns ${(S.turns / S.n).toFixed(0)}, legs ${(S.legs / S.n).toFixed(1)}, ended backwards ${S.back}, slowest choice ${S.ms} ms`); } process.exit(bad ? 1 : 0); };
  go();
}
