// 40 computer games per box and one set with all boxes on (one process). Also: hint-free win rate of a random player and of the planner. Run: node boxes-sim.js [games=40]
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['data', 'djinns', 'engine', 'ai'].map(f => fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8')).join('\n') + ';globalThis.X={get G(){return G},newGame,setSeed,sideToAct,validMoves,performMove,aiMove,checkInvariants,scoreOf,UI}';
const N = +process.argv[2] || 40, sets = [['base', {}], ['x1', { promos: true }], ['x2', { artisans: true }], ['x3', { thieves: true }], ['x4', { sultan: true }], ['x2+x3', { artisans: true, thieves: true }], ['x2+x4', { artisans: true, sultan: true }], ['all', { promos: true, artisans: true, thieves: true, sultan: true }]];
let bad = 0;
for (const [name, ex] of sets) for (const who of ['ai', 'random']) {
  if (who === 'random' && process.argv[3] === 'ai') continue;
  let wins = 0, rounds = 0, wish = 0, th = 0, pts = 0, err = 0; const parts = {};
  for (let g = 0; g < N; g++) {
    let s = 7 + g * 101; const M = Object.create(Math); M.random = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 };
    const c = { console: { log() { }, error() { } }, Math: M, JSON, Date }; vm.createContext(c); vm.runInContext(src, c); const X = c.X; X.UI.sim = 1; X.setSeed(500 + g);
    const five = ex.sultan || ex.artisans, np = who === 'random' ? 2 : 2 + g % (five ? 4 : 3); X.newGame({ np, ex: Object.assign({}, ex), seats: Array(np).fill('ai') }); let n = 0;
    while (!X.G.over && n++ < 9000) { const p = X.sideToAct(); let m; if (who === 'random' && p === 0) { const v = X.validMoves(); m = v[Math.floor(M.random() * v.length)] } else m = X.aiMove(p); const k = X.G.pl.reduce((a, q) => a + q.thieves.length, 0), r = X.performMove(m, p); if (m.act === 'thief' && !m.skip) th++; const v = X.checkInvariants(); if (!r.success || v.length) { err++; if (bad++ < 5) console.log('BAD', name, g, r.error || v.join()); break } }
    if (!X.G.over) { err++; continue } const o = X.G.over; if (o.win.includes(0)) wins++; rounds += X.G.round; wish += X.G.pl.reduce((a, p) => a + p.wdone.length, 0); pts += o.scores[0].s.total;
    for (const k in o.scores[0].s) parts[k] = (parts[k] || 0) + o.scores[0].s[k] / N }
  console.log(`${name.padEnd(6)} ${who.padEnd(6)} games ${N} faults ${err} seat 1 wins ${(100 * wins / N).toFixed(0)}% rounds ${(rounds / N).toFixed(1)} winner ${(pts / N).toFixed(0)} points, wishes granted ${(wish / N).toFixed(1)}, cutpurses sent ${(th / N).toFixed(1)}`) }
process.exit(bad ? 1 : 0);
