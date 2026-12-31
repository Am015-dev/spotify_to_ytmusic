// The bet measured without a page: node tools/stake.js [cups] [seats]. In every cup seat 0 chooses its cards as a Normal rival; all seven bet as Normal.
// "paired": in each of my matches every way of betting is asked and compared with the names that really took the raft twice. "cups": whole cups with seat 0 betting one way.
const cp = require('child_process'), os = require('os'), E = require('../engine.js'), A = require('../ai.js'), K = E.K;
const WAYS = {
  random: (V, D, s) => D[(s * 2654435761 >>> 7) % D.length].name,
  strongest: (V, D) => D.slice().sort((a, b) => b.p - a.p)[0].name,
  twice: (V, D) => D.map(k => [k, k.p + 1.5 * (D.filter(q => q.name === k.name).length - 1)]).sort((a, b) => b[1] - a[1])[0][0].name, // a rule a person can say: strength, and more of one name
  thinking: (V, D, s) => A.bet(V, 'normal', s)
};
function cup(seed, way) {
  const G = E.newGame({ seats: 8, seed, stake: true }); let i = 0; const seen = [], R = { matches: 0, hit: {}, won: 0, champ: 0, fin: 0, fans: 0, differ: 0 }; let picks = null;
  while (G.phase !== 'over') {
    const s = E.toAct(G)[0], V = E.view(G, s), sd = seed * 1000 + ++i, a = A.choose(V, 'normal', sd);
    if (s === 0 && a.bet !== undefined) { const D = V.deck.map(c => K[V.k[c]]); picks = {}; for (const w in WAYS) if (!way || w === way) picks[w] = D.length ? WAYS[w](V, D, sd) : null; if (way) a.bet = picks[way]; }
    const phase = G.phase; E.act(G, s, a);
    if (/^(match|lasttrim|draft|over)$/.test(G.phase) && G.m.length && G.m[0].over && !seen.includes(G.m[0])) { // the matches of this round are done
      seen.push(...G.m); const m = G.m.find(m => m.seat.includes(0)); if (!m || !picks) continue; const mine = m.seat.indexOf(0), win = m.winner === mine, held = E.pays(m, mine);
      if (!(G.final && G.m.length === 1 && G.phase === 'over')) { R.matches++; R.won += win; for (const w in picks) R.hit[w] = (R.hit[w] || 0) + held.includes(picks[w]); if (picks.thinking && picks.strongest) R.differ += picks.thinking !== picks.strongest; }
      picks = null;
    }
  }
  R.champ = +(G.champ === 0); R.fin = +!!(G.final && G.final.includes(0)); return R;
}
const add = (T, R) => { for (const k in R) if (k === 'hit') for (const w in R.hit) T.hit[w] = (T.hit[w] || 0) + R.hit[w]; else T[k] = (T[k] || 0) + R[k]; return T; };
if (process.argv[2] === 'job') { const [, , , from, n, way] = process.argv; const T = { hit: {} }; for (let g = 0; g < +n; g++) add(T, cup(+from + g, way === 'paired' ? '' : way)); console.log(JSON.stringify(T)); }
else {
  const N = +process.argv[2] || 400, C = os.cpus().length, run = way => Promise.all(Array.from({ length: C }, (_, i) => new Promise((ok, no) => cp.execFile('node', [__filename, 'job', 1000 + i * 10000, Math.ceil(N / C), way], (e, o) => e ? no(e) : ok(JSON.parse(o)))))).then(L => L.reduce(add, { hit: {} }));
  (async () => { for (const way of (process.argv[3] || 'paired').split(',')) { const T = await run(way), pc = n => (100 * n / T.matches).toFixed(1) + ' %'; console.log(way, 'cups', Math.ceil(N / C) * C, 'my matches', T.matches, 'won', pc(T.won), '| bet held:', Object.entries(T.hit).map(([w, n]) => w + ' ' + pc(n)).join(', '), '| in final', T.fin, 'champion', T.champ, T.differ ? '| thinking differs from strongest in ' + pc(T.differ) : ''); } })();
}
