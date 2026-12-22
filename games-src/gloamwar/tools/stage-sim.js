// Can every stage of the first game be won and lost, and does each turn hold a real choice? Plays the real engine without a page.
// node tools/stage-sim.js [games=300] [stage]      win % of five ways to play
// node tools/stage-sim.js choice [stage] [games]   at each turn: the win chance of every different option (played out many times)
const fs = require('fs'), path = require('path'), vm = require('vm');
function load() {
  const x = vm.createContext({ console, Math, JSON, Object, Array, String, Number, Date });
  ['names', 'map', 'data', 'cards', 'engine', 'combat', 'effects', 'ai', 'campaign', 'stages'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f + '.js'), 'utf8'), x, { filename: f }));
  return x;
}
const W = load(), S = W.STAGES;
const NEW = (k, seed) => { W.AI.s = seed & 0xffff; return W.newGame({ seed, deal: S.deal(k) }); };
const act = G => G.phase === 'act' && !G.pend;
// ways to play the Empire; a queue holds the rest of an order (die, then where)
const Q = [], order = o => { Q.push(...o.seq.slice(1)); return o.seq[0]; };
const pick = (G, ks) => S.best(G, 6).filter(o => ks.includes(o.k))[0];
const WAYS = {
  good: G => order(S.best(G, 6)[0]),                                                     // a sensible player: weighs every order
  rush: G => order(pick(G, ['hide', 'walk']) || S.best(G, 6)[0]),                         // the relic first, always
  war: G => order(pick(G, ['march', 'attack']) || pick(G, ['wait'])),                     // only the armies
  strike: G => order(pick(G, ['attack']) || S.best(G, 6)[0]),                             // attacks whenever it can
  still: G => order(pick(G, ['wait']) || S.best(G, 6)[0]),
  random: G => { const o = S.options(G); return order(o[Math.floor(rnd() * o.length)]); }
};
let rs = 1; const rnd = () => (rs = rs * 16807 % 2147483647) / 2147483647;
function finish(G, way) {
  let k = 0; Q.length = 0; while (!G.win && k++ < 900) { const s = W.sideToAct(G), ms = W.validMoves(G); if (!ms.length) throw Error('no move ' + G.phase); const m = Q.length ? Q.shift() : ms.length === 1 ? ms[0] : s !== 'D' ? W.AI.move(G, 'normal') : act(G) ? WAYS[way](G) : S.pend(G, ms); W.performMove(G, m); G.ev = [];
    const bad = W.checkInvariants(G).filter(b => !/^cards|no legal/.test(b)); if (bad.length) throw Error(bad.join()); }
  return G.win || { side: '-', st: 'stuck' };
}
const clone = G => JSON.parse(JSON.stringify(G));
function rates(k, n) {
  for (const way in WAYS) { const c = {}; let w = 0, t = 0; for (let i = 0; i < n; i++) { const G = NEW(k, i * 7919 + 13), r = finish(G, way); if (r.side === 'D') w++; t += G.turn; c[r.st] = (c[r.st] || 0) + 1; } console.log(`stage ${k} ${way.padEnd(7)} wins ${Math.round(w / n * 100)}%  turns ${(t / n).toFixed(1)}  ${JSON.stringify(c)}`); }
}
const name = o => o.k + (o.to ? ' ' + W.REG[o.from].n + '>' + W.REG[o.to].n + ' ' + o.n + '/' + o.all : '');
function value(G, o, n) { let w = 0; for (let i = 0; i < n; i++) { const c = clone(G); c.rs = (i * 104729 + 17) | 0; W.AI.s = i * 31 + 7; o.seq.forEach(m => { if (!c.win) W.performMove(c, m); }); if (finish(c, 'good').side === 'D') w++; } return Math.round(w / n * 100); }
function choice(k, n, games) {   // the four best orders by the adviser, each played out n times to the end
  let turns = 0, real = 0;
  for (let g = 0; g < games; g++) { const G = NEW(k, g * 7919 + 13); let guard = 0;
    while (!G.win && guard++ < 400) { const s = W.sideToAct(G), ms = W.validMoves(G);
      if (s === 'D' && act(G) && ms.length > 1) { const v = S.best(G, 10).slice(0, 4).map(o => [value(G, o, n), o]).sort((a, b) => b[0] - a[0]); turns++; if (v.length > 1 && v[0][0] - v[1][0] <= 15) real++;
        console.log(`  game ${g} turn ${G.turn}: ` + v.map(x => `${name(x[1])} ${x[0]}%`).join(' | ')); v[0][1].seq.forEach(m => W.performMove(G, m)); }
      else W.performMove(G, ms.length === 1 ? ms[0] : s === 'D' ? S.pend(G, ms) : W.AI.move(G, 'normal')); G.ev = []; } }
  console.log(`stage ${k}: ${real} of ${turns} decisions have a second good option within 15 points of the best`);
}
module.exports = { W, S, NEW, finish, value, WAYS };
if (require.main === module) {
  const a = process.argv.slice(2);
  if (a[0] === 'choice') (a[1] ? [+a[1]] : [1, 2, 3]).forEach(k => choice(k, 30, +a[2] || 6)); else (a[1] ? [+a[1]] : [1, 2, 3]).forEach(k => rates(k, +a[0] || 300));
}
