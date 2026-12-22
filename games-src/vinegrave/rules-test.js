// Whole AI games at every player count and alone, with the invariants checked after every move. The single rules are in logic-test.js.
// node rules-test.js [games]
const VG = require('./src/engine.js'), VAI = require('./src/ai.js'), V = VG.V;
let fails = 0; const ok = (c, msg) => { if (!c) { fails++; console.log('FAIL', msg); } };
// ---- full games
const N = +process.argv[2] || 60; let stuck = 0, illegal = 0, errs = 0, games = 0; const tot = {}, len = [], wins = {};
for (let g = 0; g < N; g++) {
  const np = [1, 2, 3, 4][g % 4], solo = np === 1, lv = ['easy', 'normal', 'hard'];
  const seats = Array.from({ length: np }, (_, i) => ({ name: 'P' + i, ai: lv[(g + i) % 3] }));
  const G = VG.newGame({ np, seed: 1000 + g, seats, solo, rivalLevel: lv[g % 3] }); let steps = 0;
  while (G.phase === 'play' && steps < 3000) {
    const s = VG.actor(G), m = VAI.choose(G, G.p[s].ai); if (!m) { stuck++; break; }
    const r = VG.apply(G, m); if (!r.ok) { illegal++; console.log('illegal', r.err); break; }
    const e = VG.check(G); if (e.length) { errs++; if (errs < 5) console.log('invariant', e.join('; ')); break; } steps++;
  }
  if (G.phase !== 'over') { stuck++; continue; } games++; len.push(G.turns);
  const key = solo ? 'solo-' + G.rival.lvl : np + 'p'; tot[key] = tot[key] || []; tot[key].push(solo ? [VG.score(G, 0).total, VG.rivalScore(G)] : G.p.map((p, i) => VG.score(G, i).total));
  if (!solo) G.p.forEach((p, i) => { if (G.winner === i) wins[p.ai] = (wins[p.ai] || 0) + 1; }); else if (G.winner === 0) wins['solo-win-' + G.rival.lvl] = (wins['solo-win-' + G.rival.lvl] || 0) + 1;
}
const avg = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
for (const k in tot) console.log(k, 'games', tot[k].length, 'avg scores', tot[k][0].map((_, i) => avg(tot[k].map(r => r[i]))).join(' / '));
console.log('turns avg', avg(len), 'wins by level', JSON.stringify(wins));
ok(stuck === 0 && illegal === 0 && errs === 0, `full games: stuck ${stuck} illegal ${illegal} invariant ${errs}`);
console.log(fails ? 'FAIL ' + fails : 'PASS rules-test (' + games + ' AI games)'); process.exit(fails ? 1 : 0);
