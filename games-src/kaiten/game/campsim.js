// Win rates of the journey, all three levels, computer against computer: node campsim.js [games=200] [stops=all|3|1-5] [level=all|easy|medium|hard]
// The player is a sensible beginner: a good pick in 7 of 10 turns, a quick greedy one in the other 3. Each stop is played with its own diners, rules, rival
// strength and goal. Writes nothing.
const path = require('path'), D = f => path.join(__dirname, 'src', f); require(D('data.js')); const KK = require(D('engine.js')); globalThis.KK = KK; require(D('ai.js'));
const C = require('../campaign.json').chapters, LV = ['easy', 'medium', 'hard'], BASE = { makiFut: KK.AI.params.makiFut, pudFut: KK.AI.params.pudFut }, rng = KK.AI._.mkRng;
function meets(G, c) {
  if (G.winner !== 0) return false; if (c.goal.type !== 'custom') return true;
  const sum = f => G.rs.reduce((a, r) => a + r[0][f], 0); return ({ fishPts: () => sum('sashimi'), pasteBonus: () => sum('wasabi') })[c.goal.key]() >= c.goal.value;
}
function rate(c, skill, N, seed0) {
  const s = c.setup, t = c.twist || {}, P = KK.AI.params; let win = 0, pts = 0;
  P.makiFut = BASE.makiFut * (t.id === 'roll-fever' ? t.param : 1); P.pudFut = BASE.pudFut * (t.id === 'sweet-tooth' ? t.param : 1);
  const r = rng(seed0 + 99);
  for (let g = 0; g < N; g++) {
    const G = KK.newGame({ players: s.np, seed: seed0 + g * 131, alt: s.alt, dummy: !!s.dummy, house: s.house, skill }); G.nolog = true;
    for (let k = 0; G.phase === 'pick' && k < 999; k++) for (const q of KK.pending(G)) { if (G.phase !== 'pick') break; KK.apply(G, q, KK.AI.choose(G, q, q ? undefined : r() < .3 ? 'easy' : 'normal', t.id === 'long-think' && q ? { units: t.param } : undefined)); }
    if (G.phase !== 'over') throw new Error(c.id + ' is stuck'); if (meets(G, c)) win++; pts += G.final.totals[0];
  }
  return { win: 100 * win / N, pts: pts / N };
}
module.exports = { C, rate };
if (require.main === module) {
  const N = +process.argv[2] || 200, which = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split('-').map(Number) : [1, C.length], lvs = LV.includes(process.argv[4]) ? [process.argv[4]] : LV;
  for (let i = which[0] - 1; i < (which[1] || which[0]); i++) { const c = C[i], o = lvs.map(l => rate(c, c.setup.skill[LV.indexOf(l)], N, 1000 + i * 7)); console.log(String(i + 1).padStart(2) + (c.boss ? ' boss ' : '      ') + c.title.padEnd(24) + o.map((x, k) => lvs[k] + ' ' + x.win.toFixed(0).padStart(3) + ' %').join('  ') + '   ' + o[Math.min(1, o.length - 1)].pts.toFixed(0) + ' points'); }
}
