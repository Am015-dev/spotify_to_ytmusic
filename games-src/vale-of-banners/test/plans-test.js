// Gate B by simulation (playbook 3.13): against Normal, random play wins under 10 %, always following the hint under 60 %, three different plans
// (goods and barges, animals, castles and buildings) within 15 points of each other. node test/plans-test.js [games=160]
// Also says how often a turn offers a real choice: a second, different first action worth nearly as much as the best one.
const N = +process.argv[2] || 160, { Worker, isMainThread, workerData, parentPort } = require('worker_threads');
const WHO = { random: ['random'], hint: ['normal'], barges: ['normal', 'barges'], flocks: ['normal', 'flocks'], keeps: ['normal', 'keeps'] };
if (isMainThread) {
  const cores = Math.max(1, require('os').cpus().length - 1), jobs = []; Object.keys(WHO).forEach(w => { const parts = w === 'random' ? 1 : 2; for (let i = 0; i < parts; i++) jobs.push({ w, from: Math.floor(N * i / parts), to: Math.floor(N * (i + 1) / parts) }); });
  const R = {}; let live = 0; const next = () => { if (!jobs.length) { if (!live) end(); return; } live++; new Worker(__filename, { workerData: jobs.shift() }).on('message', m => { const r = R[m.w] = R[m.w] || { n: 0, won: 0, a: 0, b: 0, close: 0, turns: 0 }; for (const k in r) r[k] += m[k]; live--; next(); }); };
  const end = () => {
    const pc = k => 100 * R[k].won / R[k].n, plans = ['barges', 'flocks', 'keeps'].map(pc), spread = Math.max(...plans) - Math.min(...plans), bad = [];
    for (const k in R) console.log(k.padEnd(8), pc(k).toFixed(0) + ' % won of ' + R[k].n, 'average ' + (R[k].a / R[k].n).toFixed(0) + ' to ' + (R[k].b / R[k].n).toFixed(0));
    console.log('turns with a real choice ' + (100 * R.hint.close / R.hint.turns).toFixed(0) + ' %, plans ' + spread.toFixed(0) + ' points apart');
    if (pc('random') >= 10) bad.push('random play wins too often'); if (pc('hint') >= 60) bad.push('the hint wins too often'); if (spread > 15) bad.push('one plan is much better');
    console.log(bad.length ? 'FAIL ' + bad.join(', ') : 'PASS'); process.exit(bad.length ? 1 : 0);
  };
  for (let i = 0; i < cores; i++) next();
} else {
  const VB = require('../load.js')(), { w, from, to } = workerData, [ai, style] = WHO[w], r = { w, n: 0, won: 0, a: 0, b: 0, close: 0, turns: 0 };
  for (let g = from; g < to; g++) {
    const me = g % 2, seats = [0, 1].map(i => i === me ? { ai, style } : { ai: 'normal' }), G = VB.newGame({ n: 2, seed: 9000 + g, seats });
    while (!G.over) {
      if (w === 'hint' && g % 4 === 0 && VB.actor(G) === me && !G.pend.length && !G.P[me].used[0] && !G.P[me].used[1]) {
        const V = VB.validMoves(G).filter(m => m.k !== 'end').map(m => { const c = VB.fclone(G); VB.performMove(c, m); return [m.k + (m.v || '') + (m.slot == null ? '' : m.slot) + (m.cell == null ? '' : m.cell), VB.evalSeat(c, me)]; }).sort((x, y) => y[1] - x[1]);
        r.turns++; if (V[1] && V[0][1] - V[1][1] <= 1.5) r.close++;
      }
      VB.performMove(G, VB.aiMove(G));
    }
    r.n++; if (G.winner === me) r.won++; r.a += G.P[me].vp; r.b += G.P[1 - me].vp;
  }
  parentPort.postMessage(r);
}
