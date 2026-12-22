// HELP='{"i":4}': try exactly this help.  KIT=flask|cup|phone: the same with that piece of kit on board
// Landing rate of the journey: my seat is flown by a sensible beginner (the computer's first choice, no looking ahead), the other seat by Ravi as the game plays him.
//   node journey-sim.js [N=100] [stops=all|1,2,5-8] [levels=easy,medium,hard]     table for JOURNEY.md, one line per stop and level
//   node journey-sim.js fit [N=40] [stops]    finds the help from the ground: tries every second step of the ladder, fits a curve, prints the step per level
const T = require('./tlib.js'); require('./src/ai.js'); const { FA, D } = T, J = require('./journey-rules.js'), C = require('../campaign.json').chapters;
FA.AI.NMC.ms = 0;
const fit = process.argv[2] === 'fit' ? process.argv.splice(2, 1) : null, N = +process.argv[2] || (fit ? 40 : 100), pick = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split(',').flatMap(s => { const [a, b] = s.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; }) : C.map((_, i) => i + 1);
const LV = (process.argv[4] || 'easy,medium,hard').split(',');
function fly(c, help, i) {
  let r = 1000 + i * 7919; const rand = () => { r = (r * 1664525 + 1013904223) >>> 0; return r / 4294967296; }, s = c.setup, me = s.role || 0;
  const G = J.prepare(FA.newGame({ scenario: s.scenario, lad: s.lad || 0, seed: 5000 + i * 7919, abil: s.abil || [], ai: ['normal', 'normal'] }), s, help, process.env.KIT); let e = FA.checkInvariants(G);
  for (let n = 0; !G.result && !e.length && n < 600; n++) { const q = FA.pending(G)[0], m = FA.AI.move(G, q, 'normal', { rand, noMC: q === me }), z = FA.performMove(G, m, q); if (!z.ok) e = [z.error]; }
  if (e.length || !G.result) throw new Error(c.id + ' game ' + i + ': ' + (e.join() || 'no end'));
  return J.won(G, c) ? 1 : 0;
}
const rate = (c, h) => { let w = 0; for (let i = 0; i < N; i++) w += fly(c, h, i); return w / N; };
for (const n of pick) {
  const c = C[n - 1];
  if (!fit) { console.log(String(n).padStart(2), c.setup.scenario, c.title.padEnd(26), LV.map(l => l + ' ' + String(Math.round(100 * rate(c, process.env.HELP ? JSON.parse(process.env.HELP) : J.helpOf(c, l)))).padStart(3) + '%').join('  ')); continue; }
  const lad = J.ladder(c), pts = []; for (let k = 0; k < lad.length; k += 2) { pts.push([k, rate(c, lad[k])]); if (pts[pts.length - 1][1] > Math.min(.96, J.goal(n) + .22)) break; }
  let best = null; for (let a = -9; a < 5; a += .1) for (let b = 0; b < 1.2; b += .02) { let e = 0; for (const [k, y] of pts) { const p = 1 / (1 + Math.exp(-a - b * k)); e -= y * Math.log(p) + (1 - y) * Math.log(1 - p); } if (!best || e < best[0]) best = [e, a, b]; }
  const goal = J.goal(n), at = t => { let q = 0, d = 9; for (let k = 0; k < lad.length; k++) { const p = 1 / (1 + Math.exp(-best[1] - best[2] * k)); if (Math.abs(p - t) < d - 1e-6) { d = Math.abs(p - t); q = k; } } return q; };
  console.log(n, c.setup.scenario, JSON.stringify([goal + .15, goal, goal - .15].map(at)), pts.map(p => p[0] + ':' + Math.round(p[1] * 100)).join(' '));
}
