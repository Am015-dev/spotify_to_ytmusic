// Win rates against the Normal rival, two players, shared out over the processors.   [FROM=480] node winrate.js [games] [boxes: ridge,water] [who: equal,hint,random] [HINT noise to try]
const { fork } = require('child_process'), os = require('os'), A = process.argv.slice(2);
if (process.send) {
  const HB = require('./src/engine.js'); require('./src/ai.js'); for (const e of HB.EXTRA) require('./src/' + (e.file || e.box) + '.js');
  process.on('message', j => {
    if (j.noise != null) HB.AI.hintNoise = j.noise;
    const r = { w: 0, n: 0, turns: 0, me: 0, op: 0, box: 0, dec: 0, one: 0, used: {} }, rnd = HB.AI.mkRng(j.from * 7919 + 1);
    for (let s = j.from; s < j.to; s++) {
      const me = s % 2, G = HB.newGame({ players: [0, 1].map(i => ({ name: 'S' + i, ai: process.env.RIVAL || 'normal' })), seed: 900 + s, boxes: Object.fromEntries(j.boxes.map(b => [b, true])) }); let k = 0;
      while (G.phase !== 'over' && k++ < 5000) { const c = HB.actor(G), ms = HB.moves(G, c); let m; if (c === me) { r.dec++; if (ms.length === 1) r.one++; const x = ms.filter(y => y.type !== 'pass'), l = x.length ? x : ms; m = j.who === 'random' ? l[Math.floor(rnd() * l.length)] : HB.AI.choose(G, c, j.who === 'hint' ? 'coach' : 'normal'); } else m = HB.AI.choose(G, c); HB.apply(G, m); }
      const e = HB.checkInvariants(G); if (e.length || G.phase !== 'over') throw new Error('seed ' + s + ': ' + e.join('; ') + ' ' + G.phase);
      const o = G.over.scores; r.n++; r.w += G.over.winner === me; r.turns += G.turn; r.me += o[me].total; r.op += o[1 - me].total; r.box += o[me].boxes || 0; for (const u in G.used) r.used[u] = (r.used[u] || 0) + G.used[u];
    }
    process.send(r, () => process.disconnect());
  });
} else {
  const N = +A[0] || 40, F0 = +process.env.FROM || 0, boxes = (A[1] || '').split(',').filter(b => b && b !== 'plain'), whos = (A[2] || 'equal,hint,random').split(','), jobs = [], sum = {}, cpu = Math.max(1, os.cpus().length - 1), step = Math.ceil(N / cpu); let bad = 0;
  for (const who of whos) for (let f = 1; f <= N; f += step) jobs.push({ who, boxes, from: F0 + f, to: F0 + Math.min(N + 1, f + step), noise: A[3] != null ? +A[3] : null });
  const next = () => { const j = jobs.shift(); if (!j) return; const c = fork(__filename); c.on('message', r => { const t = sum[j.who] = sum[j.who] || { used: {} }; for (const k in r) if (k !== 'used') t[k] = (t[k] || 0) + r[k]; for (const u in r.used) t.used[u] = (t.used[u] || 0) + r.used[u]; }); c.on('exit', x => { if (x) bad++; next(); }); c.send(j); };
  for (let i = 0; i < cpu; i++) next();
  process.on('exit', () => { for (const w of whos) { const t = sum[w]; if (!t) continue; console.log(`${boxes.join('+') || 'plain'} ${w}: ${t.n} games, ${(100 * t.w / t.n).toFixed(1)} % won, ${(t.turns / t.n).toFixed(0)} turns, ${(t.me / t.n).toFixed(1)} to ${(t.op / t.n).toFixed(1)} points, ${(t.box / t.n).toFixed(1)} from the boxes, ${(100 * t.one / t.dec).toFixed(0)} % without a choice`); if (process.env.USED) console.log(JSON.stringify(t.used)); } if (bad) { console.log(bad + ' parts FAILED'); process.exitCode = 1; } });
}
