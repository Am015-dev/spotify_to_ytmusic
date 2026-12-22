// Win rates of the journey: a newcomer who reads the previews and never plans ahead (tools/newbie-policy.js) against every stop's rival, rule and goal.
//   node journey-sim.js [games=100] [stops=all|1-5,9] [levels=easy,medium,hard]      the table of JOURNEY.md, about a minute
//   node journey-sim.js grid [games=60] [stops=all] [skills=-12,-8,-5,-2,0,2,4,6]   the same stops at chosen skills, to set tools/journey/skills.json
//   node journey-sim.js barn [games]                                               stop 12 with each of the three things in the barn
const cp = require('child_process'), CH = require('./campaign.json').chapters, BARN = { boat: { gift: { ship: 2 } }, sheep: { gift: { pas: 1 } }, bench: { gift: { bld: 1 } } };
// he has read the goal on the card: sells while sales are missing, takes and builds keeps and halls while free builds are missing
function newcomer(VB, NB, G, t) {
  const p = G.P[0], M = VB.validMoves(G), free = M.filter(m => !m.w);
  if (t.k === 'winSales' && p.stat.sales < t.v) { const s = free.filter(m => m.k === 'sell').sort((a, b) => p.goods[b.v] - p.goods[a.v])[0]; if (s) return s; }
  if (t.k === 'winChain' && p.stat.chain < t.v) { const key = x => x && (x.t === 'castle' || x.k === 'hall'), s = free.find(m => m.k === 'place' && (m.die === 'x' || key(p.store[m.s]) && p.store.length > 1)) || p.store.length < 3 && free.find(m => m.k === 'take' && key(G.depots[m.v][m.slot])); if (s) return s; }
  return NB.pick(VB, G);
}
function run(VB, NB, i, skill, n, from, barn) {
  const c = CH[i], S = c.setup, o = c.opponent, r = { win: 0, me: 0, he: 0, bad: 0 }, W = S.with || [];
  for (let g = from; g < from + n; g++) {
    const seat = (x, sk) => ({ human: false, ai: 'normal', style: x.style || null, skill: x.skill != null ? x.skill : sk }), seats = [{ human: true }].concat([seat({ style: o.aiStyle }, skill)], W.map(x => seat(x, skill)));
    const G = VB.newGame({ n: S.players, teams: S.teams, seed: 7919 * (g + 1) + i * 101, phases: S.phases, map: S.map, sameMap: true, rule: Object.assign({}, S.rule, c.id === 'c9' ? BARN[barn || Object.keys(BARN)[g % 3]] : {}), noBlack: c.twist && c.twist.id === 'no-black', seats }); let k = 0;
    while (!G.over && k++ < 6000) { const m = VB.actor(G) === 0 ? newcomer(VB, NB, G, c.stars[0].test) : VB.aiMove(G); if (!m || !VB.performMove(G, m).ok) break; }
    if (!G.over || VB.checkInvariants(G).length) { r.bad++; continue; } const p = G.P[0], t = c.stars[0].test, won = G.teams ? G.winner % 2 === 0 : G.winner === 0;
    if (won && (t.k === 'winSales' ? p.stat.sales >= t.v : t.k === 'winChain' ? p.stat.chain >= t.v : true)) r.win++; r.me += p.vp; r.he += Math.max(...G.P.slice(1).map(q => q.vp));
  } return r;
}
if (process.argv[2] === 'job') { const VB = require('./load.js')(), NB = require('./tools/newbie-policy.js'); process.on('message', j => process.send({ j, r: run(VB, NB, j.i, j.skill, j.n, j.from, j.barn) })); }
else {
  const A = process.argv.slice(2), mode = A[0] === 'grid' || A[0] === 'barn' ? A.shift() : '', n = +A[0] || (mode === 'grid' ? 60 : 100), LV = ['easy', 'medium', 'hard'];
  const stops = mode === 'barn' ? [11] : (A[1] && A[1] !== 'all' ? A[1] : '1-' + CH.length).split(',').flatMap(s => { const q = s.split('-').map(Number), l = []; for (let x = q[0]; x <= (q[1] || q[0]); x++) l.push(x - 1); return l; });
  const cols = mode === 'barn' ? Object.keys(BARN) : (A[2] || (mode ? '-12,-8,-5,-2,0,2,4,6' : LV.join())).split(','), jobs = [], out = {}, t0 = Date.now(), PART = 10;
  stops.forEach(i => cols.forEach(c => { for (let f = 0; f < n; f += PART) jobs.push({ i, c, n: Math.min(PART, n - f), from: f, barn: mode === 'barn' ? c : null, skill: mode === 'grid' ? +c : CH[i].opponent.skill[mode === 'barn' ? 1 : LV.indexOf(c)] }); })); let left = jobs.length;
  for (let p = 0; p < 4; p++) { const w = cp.fork(__filename, ['job']), next = () => { const j = jobs.shift(); if (j) w.send(j); else w.kill(); }; w.on('message', m => { const o = out[m.j.i + ':' + m.j.c] = out[m.j.i + ':' + m.j.c] || { win: 0, me: 0, he: 0, bad: 0 }; for (const k in o) o[k] += m.r[k]; next(); if (!--left) print(); }); w.on('exit', c => { if (c) { console.log('FAIL a worker stopped'); process.exit(1); } }); next(); }
  const print = () => { const mid = cols[mode ? 0 : Math.min(1, cols.length - 1)]; let bad = 0;
    console.log('| Stop | ' + cols.join(' | ') + ' | points me, best rival (' + mid + ') |\n|---|' + cols.map(() => '---|').join('') + '---|');
    stops.forEach(i => { const L = out[i + ':' + mid]; console.log('| ' + (i + 1) + ' ' + CH[i].title + ' | ' + cols.map(c => { bad += out[i + ':' + c].bad; return Math.round(100 * out[i + ':' + c].win / n); }).join(' | ') + ' | ' + Math.round(L.me / n) + ', ' + Math.round(L.he / n) + ' |'); });
    console.log(n + ' games a cell, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s' + (bad ? ', FAIL broken games ' + bad : '')); process.exitCode = bad ? 1 : 0; };
}
