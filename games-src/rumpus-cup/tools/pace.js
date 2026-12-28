// How long real matches last at the normal pace of match.js (all at 2x, the best knock at 1x, drawn: the rival at 3x), without the seconds I think before I turn a card: node tools/pace.js [cups]. Easy cups of eight are played, every match goes through the stage's own timeline and through the times of flat.js. Fails when the usual match is outside 15 to 25 s.
const fs = require('fs'), vm = require('vm'), path = require('path'), D = path.join(__dirname, '..'), E = require('../engine.js'), AI = require('../ai.js'), A = require('../look/adapter.js'), M = require('../src/teams.js'), N = +process.argv[2] || 6;
const box = { console: { log() { }, warn() { } }, performance }; box.self = box.window = box; vm.createContext(box); const load = f => vm.runInContext(fs.readFileSync(path.join(D, 'look', f), 'utf8'), box, f);
load('vendor/three.min.js'); ['clay.js', 'figures.js', ...require('../src/figure-order.json').map(n => `fig-${n}.js`), 'set.js', 'knocks.js', 'stage.js'].forEach(load); vm.runInContext('this.O = { RC, RCS }', box); const { RC, RCS } = box.O;
const LEN = vm.runInNewContext('(' + fs.readFileSync(path.join(D, 'src/flat.js'), 'utf8').match(/var LEN = (\{.*?\})/)[1] + ')'), three = [], flat = [], by = {}, gap = [];
for (let g = 0; g < N; g++) {
  const G = E.newGame({ seats: 8, seed: 500 + g }), ids = M.seats(G, g), seen = new Set(); let k = 0;
  while (G.phase !== 'over') {
    for (let x; (x = M.next(G, ids, 'easy', -1));) E.act(G, x[0], x[1]); for (let a; (a = E.toAct(G).find(s => G.m.some(m => m.ask && m.seat[m.ask.side] === s))) != null;) E.act(G, a, AI.choose(E.view(G, a), 'easy', ++k));
    for (const m of G.m) if (m.over && !seen.has(m)) { seen.add(m); const L = A.fromEngine(m.ev, { me: 0, round: G.hist.length ? G.hist[G.hist.length - 1].r : 1, id: c => G.k[c], card: i => E.K[i] }), X = RC.stage.build(L, RCS.PLAN.tall, true, [0, 0]); three.push(X.end / 2 + .9); flat.push(m.ev.reduce((t, e) => t + (LEN[e.e] || 900) / (e.side ? 3 : 2), 550) / 1000);
      X.hits.forEach((h, i) => i && gap.push(h[0] - X.hits[i - 1][0])); L.forEach((e, i) => { const n = e.e + (e.e === 'sum' ? e.ok ? '+' : '-' : ''), b = by[n] = by[n] || [0, 0]; b[0]++; b[1] += (X.start[i + 1] ?? X.end) - X.start[i]; }); }
  }
}
const q = (L, p) => L.slice().sort((a, b) => a - b)[Math.floor((L.length - 1) * p)]; let bad = 0;
for (const [n, L] of [['3D', three], ['drawn', flat]]) { const m = q(L, .5), ok = m >= 15 && m <= 25; bad += !ok; console.log(`${n}: ${L.length} matches, usual ${m.toFixed(0)} s, one in ten under ${q(L, .1).toFixed(0)} s, one in ten over ${q(L, .9).toFixed(0)} s, longest ${q(L, 1).toFixed(0)} s ${ok ? '' : 'OUTSIDE'}`); }
console.log('between two knocks: usual ' + q(gap, .5).toFixed(1) + ' s, shortest ' + q(gap, 0).toFixed(1) + ' s'); console.log(Object.entries(by).map(([n, b]) => `${n} ${(b[0] / three.length).toFixed(1)} x ${(b[1] / b[0]).toFixed(2)}`).join(', ')); process.exit(bad ? 1 : 0);
