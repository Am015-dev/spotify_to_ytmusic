// Balance of plans with box x2, on all cores: node boxes/x2-plans-test.js [games]. One player follows a plan (a taste added to what it reckons), the others play Normal. 5 seats: four raccoons and the Inspector.
const cp = require('child_process'), os = require('os'), a = process.argv.slice(2), PLANS = { loot: 0, fight: 0, catch: 1, corks: 1 };
if (a[0] === 'piece') {
  const E = require('../engine.js'), A = require('../ai.js'), [, plan, N, base] = a, B = E.BOX.x2, old = B.value; let on = -1, win = 0;
  const taste = (G, me) => { const x = G.x.x2, b = G.b[me]; return plan === 'loot' ? 250 * b.loot.length : plan === 'fight' ? 200 * (6 - b.corks.length) + 300 * x.won[me].length : plan === 'catch' ? 400 * x.caught.length : 120 * (12 - x.piles[0].length - x.piles[1].length); };
  B.value = (G, me, v) => old(G, me, v) + (me === on ? taste(G, me) : 0);
  for (let g = 0; g < +N; g++) { const seed = +base + g, G = E.newGame({ seats: 5, seed, boxes: ['x2'] }), hero = PLANS[plan] ? G.x.x2.s : g % 4; let k = 0; while (G.phase !== 'over') { const s = E.toMove(G); on = s === hero ? hero : -1; E.act(G, s, A.choose(E.view(G, s), 'normal', seed * 1000 + ++k)); } if (G.result.winners.includes(hero)) win += 1 / G.result.winners.length; }
  console.log(win);
} else {
  const N = +(a[0] || 100), L = a[1] ? a[1].split(',') : Object.keys(PLANS), P = 4, jobs = L.flatMap(p => Array.from({ length: P }, (_, i) => [p, Math.ceil(N / P), 5000 * (i + 1)])), sum = {}; let on = 0;
  const go = () => { while (on < os.cpus().length && jobs.length) { const j = jobs.shift(); on++; cp.execFile('node', [__filename, 'piece', ...j.map(String)], (e, out, err) => { on--; if (e) console.log(err); sum[j[0]] = (sum[j[0]] || 0) + +out; jobs.length || on ? go() : L.forEach(p => console.log(p.padEnd(6), (100 * sum[p] / (P * Math.ceil(N / P))).toFixed(1) + ' %')); }); } }; go();
}
