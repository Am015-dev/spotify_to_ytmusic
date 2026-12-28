// People in numbers: a wanted shot becomes a finger's pull on a phone, the finger misses by some pixels, and the pull becomes a shot again. No page.
// node tools/clumsy.js: how often each hand wins the round that ends the first game. Used by tools/journey-sim.js.
const D = __dirname + '/../', E = require(D + 'engine.js'), A = require(D + 'ai.js'), I = require(D + 'input.js').IN, cp = require('child_process');
const HANDS = { clumsy: { side: 5, len: 6, plan: 1 }, careful: { side: 2.5, len: 3.5, plan: 2 } }, RATIO = Math.log(E.B.VMAX / I.VMIN), bell = r => { let s = -6; for (let i = 0; i < 12; i++) s += r(); return s; };   // side, len: px of one standard deviation; plan: thinks like this level
function pull(s, hand, r) { // 14 px dead, then 176 px from the softest to the hardest shot, as src/touch.js
  const h = HANDS[hand], len = 14 + 176 * Math.max(0, Math.min(1, Math.log(s.v / I.VMIN) / RATIO)), l = Math.max(15, len + bell(r) * h.len);
  return Object.assign({}, s, { dir: (s.dir || 0) + Math.atan2(bell(r) * h.side, len) * 180 / Math.PI, v: Math.min(E.B.VMAX, I.VMIN * Math.exp(RATIO * Math.min(1, (l - 14) / 176))) });
}
const player = (G, hand, r) => { const s = pull(A.move(G, HANDS[hand].plan, true).shot, hand, r); return E.check(G, s) ? A.move(G, HANDS[hand].plan, true).shot : s; };
function game(o, s, hand) { let G = E.newGame(o), r = E.rng(o.seed + 5); while (!G.over) G = E.play(G, G.turn ? A.move(G, s).shot : player(G, hand, r)).G; return G; }
// jobs [[fn name, args]...] over all processors: many(file, jobs) -> results in the same order
function many(file, jobs) { const n = Math.max(2, require('os').cpus().length), out = []; let left = n; return new Promise((ok, no) => { for (let p = 0; p < n; p++) { const c = cp.fork(file, ['--part']); c.on('message', m => { m.forEach(([i, v]) => { out[i] = v; }); if (!--left) ok(out); }); c.on('error', no); c.send(jobs.map((j, i) => [i, j]).filter(x => x[0] % n === p)); } }); }
const serve = f => process.on('message', jobs => { process.send(jobs.map(([i, j]) => [i, f(...j)]), () => process.exit()); });
module.exports = { HANDS, pull, player, game, many, serve, E, A };
if (require.main === module) {
  if (process.argv[2] === '--part') serve((s, hand, seed) => game({ rules: 'youth', change: { rounds: 1 }, lead: 1, seed }, s, hand).winner === 0 ? 1 : 0);
  else (async () => { const S = [0, .3, .6, 1], N = 200, jobs = [], H = Object.keys(HANDS); for (const h of H) for (const s of S) for (let i = 0; i < N; i++) jobs.push([s, h, 4000 + i]); const o = await many(__filename, jobs); H.forEach((h, a) => S.forEach((s, b) => console.log(h, 'against strength', s, ':', Math.round(o.slice((a * S.length + b) * N, (a * S.length + b + 1) * N).reduce((x, y) => x + y, 0) / N * 100) + ' %'))); })();
}
