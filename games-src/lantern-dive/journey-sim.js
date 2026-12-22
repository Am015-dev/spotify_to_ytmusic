// How hard is each dive of the journey?   node journey-sim.js [games=100] [dives=1-32] [mates=easy,normal,hard] [tries=6]
// You = a sensible beginner (looks a little ahead, sometimes slips, forgets most signals). Dag and Sumi (and the Chief at the last two) = the computer at the level given.
// Prints per dive the share of games won within 1, 2, ... tries, after a loss the same jobs again, every third time new ones (both are
// offered at the table). `node journey-sim.js table` prints
// the three levels as campaign.json sets them (mates and air tanks). Uses all cores. SAVE=file keeps the raw counts after every part.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), os = require('os');
if (!isMainThread) {
  const LD = require('./game/src/engine.js'); require('./game/src/ai.js');
  LD.AI.params.beginner = { K: 6, noise: .07, ping: .6, dist: 3, roll: 1 };
  parentPort.on('message', ({ id, mates, n, tries, s0, plus, np }) => {
    const at = Array(tries).fill(0); let tr = 0, bad = 0;
    for (let g = 0; g < n; g++) {
      const G = LD.newGame({ players: np, seed: (s0 + g) * 7919 + id * 131, mission: { kind: 'log', id, plus }, ai: ['beginner', mates, mates, mates].slice(0, np) }); G.share = 1;
      for (let a = 0; a < tries; a++) {
        let k = 0; while (G.phase !== 'over' && k++ < 4000) if (!LD.AI.step(G)) break;
        if (G.phase !== 'over') { bad++; break; } tr += G.tricks.length;
        if (G.result.ok) { at[a]++; break; } if (a < tries - 1) LD.nextAttempt(G, { same: a % 3 < 2 });
      }
    }
    parentPort.postMessage({ id, mates, n, at, tr, bad });
  });
} else {
  const A = process.argv.slice(2), table = A[0] === 'table', jobs = [], res = {}, CH = 10; if (table) A.shift();
  const N = +A[0] || 100, [a, b] = (A[1] || '1-32').split('-').map(Number), mates = (A[2] || 'easy,normal,hard').split(','), T = +A[3] || 6, C = table ? require('./campaign.json').chapters : null, LV = ['easy', 'medium', 'hard'], PLUS = process.env.PLUS ? JSON.parse(process.env.PLUS) : {};
  if (C) C.forEach((c, i) => { PLUS[i + 1] = c.setup.plus; });
  for (let id = a; id <= (b || a); id++) for (const m of table ? new Set(LV.map(l => C[id - 1].setup.crew[l][0])) : mates) for (let s = 0; s < N; s += CH) jobs.push({ id, plus: PLUS[id] || 0, np: +process.env.NP || (C ? C[id - 1].setup.np : 3), mates: m, n: Math.min(CH, N - s), tries: T, s0: s + 1 });
  let left = jobs.length; const t0 = Date.now(), pct = (r, k) => Math.round(100 * r.at.slice(0, k).reduce((x, y) => x + y, 0) / r.n);
  const add = r => { const k = r.id + r.mates, q = res[k] = res[k] || { n: 0, at: Array(T).fill(0), bad: 0 }; q.n += r.n; q.bad += r.bad; r.at.forEach((v, i) => q.at[i] += v); if (process.env.SAVE) require('fs').writeFileSync(process.env.SAVE, JSON.stringify(res)); };
  const done = () => {
    for (let id = a; id <= (b || a); id++) {
      if (table) { const c = C[id - 1]; console.log('| ' + id + ' ' + c.title + ' | ' + LV.map(l => { const q = c.setup.crew[l]; return pct(res[id + q[0]], q[1]) + ' (' + q[0] + ', ' + q[1] + ')'; }).join(' | ') + ' |'); }
      else console.log(String(id).padStart(2) + ' ' + mates.map(m => m + ' ' + res[id + m].at.map((_, i) => String(pct(res[id + m], i + 1)).padStart(3)).join('') + (res[id + m].bad ? ' BAD' + res[id + m].bad : '')).join('  | '));
    }
    console.log(N + ' games a cell, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); process.exit(0);
  };
  jobs.sort((x, y) => process.env.SAVE ? x.s0 - y.s0 : y.id - x.id);
  for (let i = 0; i < Math.min(os.cpus().length, 8); i++) { const w = new Worker(__filename), go = () => { const j = jobs.shift(); if (j) w.postMessage(j); }; w.on('message', r => { add(r); if (!--left) done(); else go(); }); w.on('error', e => { console.error(e); process.exit(1); }); go(); }
}
