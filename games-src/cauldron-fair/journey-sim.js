// Win rates of the journey: a sensible beginner (draws while the risk is 30 % or less, buys like the easy computer) against every stop's rivals, rule and goal.
//   node journey-sim.js [games=100] [stops=all|1-5,9] [levels=easy,medium,hard]      the table of JOURNEY.md; four processes
//   node journey-sim.js grid [games=100] [stops] [skills=0,20,40,60,80,100]          the same stops at chosen skills, to set opponent.skill
const CF = require('./src/engine.js'); require('./src/ai.js'); const CH = require('./campaign.json').chapters, cp = require('child_process');
function beginner(G) { const p = G.players[0], L = CF.moves(G, 0); if (G.phase === 'brew' && p.st === 'draw' && !p.q) { const d = L.find(x => x.t === 'draw'), s = L.find(x => x.t === 'stop'); return d && (!s || CF.risk(G, 0).pBoom <= .3) ? d : s || d; } return CF.AI.choose(G, 0, 'easy'); }
function isWon(G, c) { const m = G.hist.filter(x => x.seat === 0), g = c.goal, v = g.k === 'booms' ? m.filter(x => x.boom).length : g.k === 'bought' ? m.reduce((a, x) => a + ((x.bought && x.bought.length) || 0), 0) : 0; return G.winner === 0 && (!g.k || (g.op === '<=' ? v <= g.value : v >= g.value)); }
function run(i, skill, from, n) {
  const c = CH[i], s = c.setup, st = [c.opponent.cast].concat(s.with || []), r = { win: 0, me: 0, him: 0, first: 0 };
  for (let g = from; g < from + n; g++) {
    const G = CF.newGame({ players: s.players, seed: g * 7919 + i * 101, ai: ['me'].concat(st.map(x => 's' + skill + ':' + x)), sets: s.sets, firstCard: s.firstCard, tubes: s.tubes, rule: s.rule }); G.nolog = true; let k = 0;
    while (G.phase !== 'over' && k++ < 6000) for (const q of CF.pending(G)) { const m = Object.assign({}, q ? CF.AI.choose(G, q) : beginner(G)); delete m.label; const a = CF.apply(G, q, m); if (!a.ok) throw new Error(c.id + ' ' + a.error); }
    if (G.phase !== 'over') throw new Error('game does not end: ' + c.id); if (isWon(G, c)) r.win++; if (G.winner === 0) r.first++; r.me += G.players[0].vp; r.him += Math.max.apply(null, G.players.slice(1).map(p => p.vp));
  } return r;
}
if (process.argv[2] === 'job') process.on('message', j => process.send({ j, r: run(j.i, j.skill, j.from, j.n) }));
else {
  const A = process.argv.slice(2), grid = A[0] === 'grid'; if (grid) A.shift(); const n = +A[0] || 100, LV = ['easy', 'medium', 'hard'], t0 = Date.now(), jobs = [], out = {};
  const stops = (A[1] && A[1] !== 'all' ? A[1] : '1-' + CH.length).split(',').reduce((l, s) => { const q = s.split('-').map(Number); for (let x = q[0]; x <= (q[1] || q[0]); x++) l.push(x - 1); return l; }, []), cols = (A[2] || (grid ? '0,20,40,60,80,100' : LV.join())).split(',');
  stops.forEach(i => cols.forEach(c => { const skill = grid ? +c : CH[i].opponent.skill[LV.indexOf(c)]; for (let f = 1; f <= n; f += 25) jobs.push({ i, c, skill, from: f, n: Math.min(25, n - f + 1) }); })); jobs.sort((a, b) => b.skill - a.skill); let left = jobs.length;
  for (let p = 0; p < 4; p++) { const w = cp.fork(__filename, ['job']), next = () => { const j = jobs.shift(); if (j) w.send(j); else w.kill(); }; w.on('message', m => { const k = m.j.i + ':' + m.j.c, o = out[k] = out[k] || { win: 0, me: 0, him: 0, first: 0 }; for (const x in o) o[x] += m.r[x]; next(); if (!--left) print(); }); w.on('exit', c => { if (c) { console.log('FAIL a worker stopped'); process.exit(1); } }); next(); }
  const mid = cols[Math.min(grid ? cols.length - 1 : 1, cols.length - 1)], print = () => { console.log('| Stop | ' + cols.join(' | ') + ' | points me : best rival (' + mid + ') |\n|---|' + cols.map(() => '---|').join('') + '---|');
    stops.forEach(i => { const L = out[i + ':' + mid]; console.log('| ' + (i + 1) + ' ' + CH[i].title + ' | ' + cols.map(c => { const o = out[i + ':' + c]; return Math.round(100 * o.win / n); }).join(' | ') + ' | ' + Math.round(L.me / n) + ' : ' + Math.round(L.him / n) + ' |'); }); console.log(n + ' games a cell, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); };
}
