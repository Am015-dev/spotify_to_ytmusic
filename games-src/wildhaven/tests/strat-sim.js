// Strategy sim for the journey's first scenarios: does a dumb optimum (fill the map with size-1 sheds) still win, and do
// several different plans each win a fair share? Seat 0 sees only unlocked features (WH_SCEN.filter); story events are answered.
//   node tests/strat-sim.js [--n=20] [--ids=s01,s02,s03]   prints win % per strategy x scenario
const path = require('path');
const WH = require('../src/engine.js'), AI = require('../src/ai.js'), SC = require('../src/scenarios.js');
const arg = (k, d) => { const a = process.argv.find(x => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const N = +arg('n', 20), IDS = arg('ids', 's01,s02,s03,s04,s05,s06').split(',');
const origLegal = WH.legal;
const legal = G => SC.filter(G, origLegal(G));
const top = G => G.pend[G.pend.length - 1];
function sizeOf(b) { return +(String(b).match(/enc(\d)/) || [0, 9])[1]; }
function tryAct(G, a) { const m = legal(G).filter(x => x.t === 'act' && x.a === a); return m.length ? m.sort((p, q) => (q.x || 0) - (p.x || 0))[0] : null; }
function canPlace(G) { try { const g = WH.clone(G); const m = tryAct(g, 'animals'); if (!m) return false; WH.apply(g, m); return legal(g).some(x => x.t === 'animal'); } catch (e) { return false; } }
const STRATS = {
  normal: G => AI.choose(G, 'normal'),
  shed: G => {   // build the smallest enclosure every turn it can
    const t = top(G), L = legal(G);
    if (t.k === 'turn') return tryAct(G, 'build') || AI.choose(G, 'normal');
    if (t.k === 'build') { const b = L.filter(m => m.t === 'build' && /^enc/.test(m.b)).sort((p, q) => sizeOf(p.b) - sizeOf(q.b)); return b[0] || L.find(m => m.t === 'done') || L[0]; }
    return AI.choose(G, 'normal');
  },
  collector: G => {   // animals whenever one fits; else the biggest fence; else new cards
    const t = top(G), L = legal(G);
    if (t.k === 'turn') return (canPlace(G) && tryAct(G, 'animals')) || tryAct(G, G.pl[0].money >= 8 ? 'build' : 'cards') || tryAct(G, 'build') || AI.choose(G, 'normal');
    if (t.k === 'animals') { const a = L.filter(m => m.t === 'animal').sort((p, q) => (WH.CARD[q.c].ap || 0) - (WH.CARD[p.c].ap || 0)); return a[0] || L.find(m => m.t === 'done') || L[0]; }
    if (t.k === 'build') { const b = L.filter(m => m.t === 'build' && /^enc/.test(m.b)).sort((p, q) => sizeOf(q.b) - sizeOf(p.b)); return b[0] || L.find(m => m.t === 'done') || L[0]; }
    return AI.choose(G, 'normal');
  },
  planner: G => {   // goal-greedy: the move that raises the goal's progress the most (one step look-ahead), else the normal AI
    const L = legal(G); if (L.length < 2 || L.length > 80) return AI.choose(G, 'normal');
    const sc = g => SC.goalItems(g).reduce((a, it) => a + Math.min(1, it.have / Math.max(1, it.need)), 0);
    let best = null, bv = sc(G) + 1e-6;
    for (const m of L) { try { const g = WH.clone(G); WH.apply(g, m); for (let i = 0; i < 6 && !g.over; i++) { const t = top(g); if (t.seat !== 0 || t.k === 'turn') break; WH.apply(g, AI.choose(g, 'normal')); } const v = sc(g); if (v > bv) { bv = v; best = m; } } catch (e) { } }
    return best || AI.choose(G, 'normal');
  },
};
function play(id, strat, seed) {
  const G = SC.start(id, {}, {}, { seed: 5000 + seed * 97 });
  for (let n = 0; n < 4000; n++) {
    const t = top(G);
    if (!G.over && t.seat === 0 && t.k === 'turn') {
      if (SC.event(G)) SC.choose(G, seed % 2);
      const r = SC.goal(G, id); if (r.done) return 1; if (r.lost) return 0;
    }
    if (G.over) { const r = SC.goal(G, id); return r.done ? 1 : 0; }
    const mv = t.seat === 0 ? STRATS[strat](G) : AI.choose(G, G.seats[t.seat].ai);
    WH.apply(G, mv);
  }
  return 0;
}
const res = {};
console.log('scenario  ' + Object.keys(STRATS).map(s => s.padStart(10)).join(''));
for (const id of IDS) {
  res[id] = {};
  const row = Object.keys(STRATS).map(s => { let w = 0; for (let i = 0; i < N; i++) w += play(id, s, i); res[id][s] = w / N; return (Math.round(100 * w / N) + '%').padStart(10); });
  console.log(id.padEnd(10) + row.join(''));
}
if (process.argv.includes('--json')) console.log(JSON.stringify(res));
module.exports = { STRATS, play };
