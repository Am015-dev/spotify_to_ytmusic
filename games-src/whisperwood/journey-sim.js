// Win rates of the journey: node journey-sim.js [games per stop=300] [levels: medium|all] [seed base]. Seat 0 = the careful keeper of tune.js, always first at the table, as the player is.
const cp = require('child_process'), E = require('./engine.js'), A = require('./ai.js'), P = require('./puzzle.js'), W = require('./guide.js');
if (process.argv[2] === '--part') {
  const [, , , i, lv, N, base] = process.argv, st = W.STOPS[+i], careful = require('./tune.js').careful, L = W.strength(st, lv); let won = 0, bad = 0, t = 0;
  for (let k = 0; k < +N; k++) { const seed = +base + st.i * 50000 + k, G = E.newGame({ seats: st.seats, deep: st.deep, seed }); let n = 0; while (G.winner === null && n++ < 3000) { const s = E.sideToAct(G), V = E.view(G, s); if (!E.performMove(G, s ? A.choose(V, L, seed + s) : careful(V, seed))) { bad++; break; } } bad += E.checkInvariants(G).length; won += G.winner === 0; t += G.turn; }
  console.log(JSON.stringify({ i: +i, lv, p: Math.round(100 * won / N), turns: Math.round(t / N), bad }));
} else {
  const N = +process.argv[2] || 300, lvs = process.argv[3] === 'all' ? ['easy', 'medium', 'hard'] : ['medium'], base = +process.argv[4] || 7000000, jobs = lvs.flatMap(lv => W.STOPS.map(s => [s.i, lv])), res = {}; let run = 0; const max = Math.max(2, require('os').cpus().length);
  const go = () => { while (run < max && jobs.length) { const [i, lv] = jobs.shift(); run++; cp.execFile(process.execPath, [__filename, '--part', i, lv, N, base], (e, o, x) => { run--; if (e) { console.log(String(x || e)); process.exitCode = 1; } else { const r = JSON.parse(o); (res[r.i] = res[r.i] || {})[lv] = r; if (r.bad) process.exitCode = 1; } if (!run && !jobs.length) W.STOPS.forEach(s => console.log(s.id.padEnd(4), s.seats, s.deep ? 'deep ' : 'plain', lvs.map(l => l + ' ' + res[s.i][l].p + '%').join('  '), 'turns', res[s.i].medium.turns, 'errors', lvs.reduce((a, l) => a + res[s.i][l].bad, 0))); else go(); }); } }; go();
}
