// Win rates of the journey: a sensible beginner (bench-ai.js: builds what looks best at a glance) against every stop's rival, rule and goal.
//   node journey-sim.js [games=100] [stops=all|1-5,9] [levels=easy,medium,hard]      table for JOURNEY.md; four processes, about a minute
//   node journey-sim.js grid [games=100] [stops] [skills=0,2,4,6,8,10,12]            the same stops at chosen skills, to set opponent.skill
var E = require('./src/engine.js'), AI = require('./src/ai.js'), D = require('./src/data.js'), CH = require('./campaign.json').chapters, cp = require('child_process');
function beginner(G, rng, shield) {   // shield: what a red card is worth to him; more where the goal is the pawn
  var M = E.validMoves(G), b = M.filter(function (m) { return m.t === 'build'; }), w = M.filter(function (m) { return m.t === 'wonder'; });
  if (G.phase === 'draft' || G.pend.length) return G.pend.length && G.pend[0].type === 'first' ? M.filter(function (m) { return m.who === E.sideToAct(G); })[0] : M[Math.floor(rng() * M.length)];
  if (w.length && rng() < 0.5) return w[0];
  if (!b.length) return M.filter(function (m) { return m.t === 'discard'; })[0];
  var best = null, bv = -1;
  b.forEach(function (m) { var c = D.BYID[G.pyr[m.i].id], v = (c.vp || 0) + shield * (c.shields || 0) + (c.sci ? 2 : 0) + (c.coin || 0) / 2 + (c.choice ? 1.5 : 0) + rng(); for (var r in c.prod || {}) v += 1.5 * c.prod[r]; if (v > bv) { bv = v; best = m; } });
  return best;
}
function isWon(G, c) { return G.winner === 0 && (c.id !== 'c5' || G.mil > 0); }
function run(i, skill, n) {
  var c = CH[i], o = c.opponent, r = { win: 0, points: 0, military: 0, science: 0, tiebreak: 0 };
  for (var s = 1; s <= n; s++) {
    var G = E.newGame({ seed: s * 7919 + i * 101, rule: c.setup.rule, wonders: c.setup.wonders }), rng = function () { return E.rnd(G); };
    for (var k = 0; !G.over && k < 800; k++) E.apply(G, E.sideToAct(G) === 0 ? beginner(G, rng, c.id === 'c5' ? 5 : 2) : AI.pick(G, skill, rng, o.aiStyle));
    if (!G.over) throw new Error('game does not end: ' + c.id);
    if (isWon(G, c)) r.win++; else r[G.reason] = (r[G.reason] || 0) + 1;
  }
  r.win = Math.round(100 * r.win / n); return r;
}
if (process.argv[2] === 'job') { process.on('message', function (j) { process.send({ j: j, r: run(j.i, j.skill, j.n) }); }); }
else {
  var A = process.argv.slice(2), grid = A[0] === 'grid'; if (grid) A.shift();
  var n = +A[0] || 100, stops = (A[1] && A[1] !== 'all' ? A[1] : '1-' + CH.length).split(',').reduce(function (l, s) { var q = s.split('-').map(Number); for (var x = q[0]; x <= (q[1] || q[0]); x++) l.push(x - 1); return l; }, []);
  var cols = (A[2] || (grid ? '0,2,4,6,8,10,12' : 'easy,medium,hard')).split(','), LV = ['easy', 'medium', 'hard'], jobs = [], out = {}, left = 0, t0 = Date.now();
  stops.forEach(function (i) { cols.forEach(function (c) { jobs.push({ i: i, c: c, n: n, skill: grid ? +c : CH[i].opponent.skill[LV.indexOf(c)] }); }); }); left = jobs.length;
  for (var p = 0; p < 4; p++) (function () {
    var w = cp.fork(__filename, ['job']), next = function () { var j = jobs.shift(); if (j) w.send(j); else w.kill(); };
    w.on('message', function (m) { out[m.j.i + ':' + m.j.c] = m.r; next(); if (!--left) print(); }); w.on('exit', function (c) { if (c) { console.log('FAIL a worker stopped'); process.exit(1); } }); next();
  })();
  var print = function () {
    console.log('| Stop | ' + cols.join(' | ') + ' | lost by points, war, science (' + cols[grid ? cols.length - 1 : 1] + ') |\n|---|' + cols.map(function () { return '---|'; }).join('') + '---|');
    stops.forEach(function (i) { var L = out[i + ':' + cols[grid ? cols.length - 1 : Math.min(1, cols.length - 1)]]; console.log('| ' + (i + 1) + ' ' + CH[i].title + ' | ' + cols.map(function (c) { return out[i + ':' + c].win; }).join(' | ') + ' | ' + (L.points + (L.tiebreak || 0)) + ', ' + L.military + ', ' + L.science + ' |'); });
    console.log(n + ' games a cell, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  };
}
