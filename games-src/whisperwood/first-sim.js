// Does a learner who thinks simply find the creature first about 7 times in 10? node first-sim.js [games=400] [seed]; node first-sim.js find FROM TO  looks for a good wood.
// The learner: overlooks one mark in four, asks where the own clue allows it, searches when the notebook makes a hex likely. The first two questions are the pointed-at ones.
const E = require('./engine.js'), P = require('./puzzle.js'), W = require('./guide.js');
function learner(V, r, seen) {
  const M = P.masks(V.board), mv = V.moves; if (V.todo.k !== 'act') return mv[Math.floor(r() * mv.length)];
  const own = V.voices[0].clue, sets = V.voices.map((x, v) => v ? P.cluesFor(V.deep).filter(c => c.id !== own && V.marks.every((k, i) => k.v !== v || (seen[i] === undefined ? (seen[i] = r() >= .25) : seen[i]) === false || !!M[c.id][k.h] === k.yes)).map(c => c.id) : null);
  const p = (v, h) => V.marks.some(k => k.v === v && k.h === h && k.yes) ? 1 : sets[v].length ? sets[v].filter(c => M[c][h]).length / sets[v].length : .5;
  let best = null, bs = -1; mv.forEach(m => { if (m.t !== 'search') return; let s = 1; for (let v = 1; v < V.seats; v++) s *= p(v, m.h); s += r() * .08; if (s > bs) { bs = s; best = m; } });
  if (!best) return mv[Math.floor(r() * mv.length)]; if (bs >= .5) return best;
  const asks = mv.filter(m => m.t === 'ask' && m.h === best.h).sort((a, b) => p(a.to, a.h) - p(b.to, b.h)); return asks[0] || best;
}
function game(seed, k, who) {
  const G = E.newGame({ seats: 3, seed }), r = P.rng(k * 7717 + 5), seen = {}; let mine = 0, n = 0; G.seed = seed + k * 100000;   // only the dice of the friends change, the wood is the same
  while (G.winner === null && n++ < 2000) { const s = E.sideToAct(G); let m;
    if (s) m = W.friend(G, s, mine < 4); else { const V = E.view(G, 0), act = V.todo.k === 'act'; if (act) mine++; const t = act && who !== 'random' && mine < 3 && W.tip(G, mine === 2);
      m = who === 'random' ? V.moves[Math.floor(r() * V.moves.length)] : t ? { t: 'ask', h: t.h, to: t.to } : learner(V, r, seen); }
    if (!E.performMove(G, m)) throw Error('refused ' + JSON.stringify(m)); }
  return { won: G.winner === 0, turn: G.turn, bad: E.checkInvariants(G) };
}
const run = (seed, N, who) => { let w = 0, t = [], bad = 0; for (let k = 0; k < N; k++) { const g = game(seed, k, who); w += g.won; t.push(g.turn); bad += g.bad.length; } t.sort((a, b) => a - b); return { p: Math.round(100 * w / N), mid: t[N >> 1], long: t[Math.floor(N * .9)], bad }; };
if (process.argv[2] === 'find') { const M = {}; const [a, b] = process.argv.slice(3).map(Number); for (let s = a; s < b; s++) { const p = P.make(s, 3, false), c = p.clues.map(x => P.CLUE[x]); if (c[0].fam !== 'near-land' || c[1].fam !== 'land-pair' || !['near-kind', 'near-hue'].includes(c[2].fam)) continue; const n = P.fits(P.masks(p.board), [p.clues[0]]).length; if (n < 35 || n > 62) continue; const x = p.lair % 12, y = Math.floor(p.lair / 12); if (x < 2 || x > 9 || y < 2 || y > 6) continue; const q = run(s, 30); if (q.p < 50 || q.p > 87) continue; const r = run(s, 300); if (r.p >= 64 && r.p <= 76) console.log(s, p.clues.join(' '), 'mine fits', n, JSON.stringify(r)); } }
else { const N = +process.argv[2] || 400, s = +process.argv[3] || W.FIRST.seed; console.log('wood', s, 'simple learner', JSON.stringify(run(s, N)), 'random taps', JSON.stringify(run(s, N, 'random'))); }
module.exports = { learner };
