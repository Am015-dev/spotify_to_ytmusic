// Win rates of the computer levels with the add-on boxes. node rates.js [x3|x6|x3,x6|...|base] [games=60]; runs the pairings side by side.
// random and hint play against Normal; each plan (a style of the journey) plays the hint level against the plain hint level. Seats alternate.
var E = require('./src/engine.js'), AI = require('./src/ai.js'), cp = require('child_process');
var SET = process.argv[2] || 'base', N = +process.argv[3] || 60, PAIR = process.argv[4], OFF = +process.env.OFF || 0;   // OFF: other seeds, to add up runs
function one(pair) {
  var x = {}, w = 0, l = 0, v = pair.split(':'), ends = {}; if (SET !== 'base') SET.split(',').forEach(function (k) { x[k] = 1; });
  for (var s = 1; s <= N; s++) {
    var G = E.newGame({ seed: (s + OFF) * 101 + 7, x: x }), me = s % 2, k = 0, rng = function () { return E.rnd(G); };
    while (!G.over && k++ < 700) { var p = E.sideToAct(G), M = E.validMoves(G), m; if (p === me) m = v[0] === 'random' ? M[Math.floor(rng() * M.length)] : AI.pick(G, 'hint', rng, v[0] === 'hint' ? undefined : v[0]); else m = AI.pick(G, v[1], rng); E.apply(G, m); }
    if (G.winner === me) { w++; ends[G.reason] = (ends[G.reason] || 0) + 1; } else if (G.winner >= 0) l++;
  }
  console.log(SET + ' | ' + pair + ' | ' + Math.round(100 * w / N) + '% of ' + N + ' | wins by ' + JSON.stringify(ends));
}
if (PAIR) one(PAIR); else ['random:normal', 'random:easy', 'hint:normal', 'war:hint', 'science:hint', 'civic:hint', 'wonders:hint', 'trade:hint'].forEach(function (p) { cp.spawn(process.execPath, [__filename, SET, p === 'hint:normal' ? N : p === 'random:normal' ? Math.min(N, 40) : N * 2, p], { stdio: 'inherit' }); });
