// Is the first game fair? 200 games of a careful beginner (sees one move at a time and what it gives at once, never plans a chain, errs a little) against the first-game rival.
// node first-test.js [games]    passes when the beginner wins between 40 and 65 %
const VG = require('./src/engine.js'), VAI = require('./src/ai.js'), { fork } = require('child_process'), N = +process.argv[2] || 200, ERR = 4;
let x = 1; const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647, w = VAI.weights('mixed');
function beginner(G) {
  const s = VG.actor(G), M = VG.moves(G); if (G.q) return VAI.choose(G, 'normal'); const v0 = VAI.value(G, s, w);
  return M.map(m => { const H = VG.sim(G); VG.apply(H, m); for (let n = 0; H.q && H.q.seat === s && n < 9; n++) { const a = VG.moves(H); VG.apply(H, a[Math.floor(rnd() * a.length)]); } return { m, v: VAI.value(H, s, w) - v0 + (rnd() - .5) * 2 * ERR - (m.t === 'pass' ? 1.5 : 0) }; }).sort((a, b) => b.v - a.v)[0].m;
}
function game(g) {
  x = 1009 + g * 7; const G = VG.newGame({ np: 2, seed: 21 + g, seats: [{ name: 'You' }, { name: 'Tamsin', ai: 'gentle', style: 'research' }] }); let n = 0;
  while (G.phase === 'play' && n++ < 1500) VG.apply(G, VG.actor(G) === 0 ? beginner(G) : VAI.choose(G, 'gentle')); return [G.winner === 0 ? 1 : G.winner === -1 ? .5 : 0, VG.score(G, 0).total, VG.score(G, 1).total];
}
if (process.send) process.on('message', ([a, b]) => { const o = []; for (let g = a; g < b; g++) o.push(game(g)); process.send(o, () => process.exit(0)); });
else { const K = 4, R = []; let live = K; for (let i = 0; i < K; i++) { const c = fork(__filename); c.on('message', o => { R.push(...o); if (--live) return; const av = i => R.reduce((a, r) => a + r[i], 0) / R.length, p = 100 * av(0), ok = p >= 40 && p <= 65; console.log(`${ok ? 'PASS' : 'FAIL'} first-test: a careful beginner wins ${p.toFixed(0)} % of ${R.length} games, ${av(1).toFixed(0)} to ${av(2).toFixed(0)} points`); process.exit(ok ? 0 : 1); }); c.send([Math.round(N * i / K), Math.round(N * (i + 1) / K)]); } }
