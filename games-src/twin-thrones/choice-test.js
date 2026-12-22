// Twin Thrones first-game choice test: how often I can pay for 2+ things (cards or wonders) and how often for none, per age, beside a normal drafted game.
// The first game is the real game now (22 Dec), so its measure is the normal game: it may not offer less choice in any age. node choice-test.js; exit 1 on failure.
var E = require('./src/engine.js'), AI = require('./src/ai.js'), F = require('./src/first.js');
var SEEDS = 300, LEVELS = ['easy', 'hint'], SLACK = 0.05, LIMIT_S = 30, fails = [];
function prng(s) { var a = s >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// one game: seat 0 plays `level`, seat 1 is the easy rival; per turn of mine the number of cards and wonders I can pay for
function play(kind, level, seed, R) {
  var G = kind === 'first' ? F.newGame(seed) : E.newGame({ seed: seed, first: 0 }), rng = prng(seed * 104729 + (level === 'easy' ? 1 : 2)), rnd = function () { return E.rnd(G); };
  for (var guard = 0; !G.over && guard < 800; guard++) {
    var p = E.sideToAct(G);
    if (p === 0 && G.phase === 'play' && !G.pend.length) {
      var o = {}; E.validMoves(G).forEach(function (m) { if (m.t === 'build') o['b' + m.i] = 1; if (m.t === 'wonder') o[m.w] = 1; });
      var n = Object.keys(o).length, r = R[G.age] = R[G.age] || { n: 0, two: 0, none: 0 }; r.n++; if (n >= 2) r.two++; if (!n) r.none++;
    }
    E.apply(G, p === 0 ? AI.pick(G, level, rng) : kind === 'first' ? F.rival(G, G.age, rnd) : AI.pick(G, 'easy', rnd));
  }
}
var t0 = Date.now(), pc = function (x) { return (x * 100).toFixed(1) + '%'; };
LEVELS.forEach(function (level) {
  var A = {}, B = {}; for (var s = 1; s <= SEEDS; s++) { play('first', level, s, A); play('normal', level, s, B); }
  [1, 2, 3].forEach(function (a) {
    var x = A[a], y = B[a]; console.log(level + ' age ' + a + ': 2+ choices ' + pc(x.two / x.n) + ' (normal game ' + pc(y.two / y.n) + '), nothing to pay for ' + pc(x.none / x.n) + ' (' + pc(y.none / y.n) + ')');
    if (x.two / x.n < y.two / y.n - SLACK) fails.push(level + ' age ' + a + ': less choice than a normal game'); if (x.none / x.n > y.none / y.n + SLACK) fails.push(level + ' age ' + a + ': more dead turns than a normal game');
  });
});
var secs = (Date.now() - t0) / 1000;
if (secs > LIMIT_S) fails.push('time ' + secs.toFixed(1) + ' s over ' + LIMIT_S + ' s');
console.log('time ' + secs.toFixed(1) + ' s');
fails.forEach(function (f) { console.log('FAIL ' + f); });
console.log(fails.length ? 'FAIL ' + fails.length + ' checks' : 'PASS choice-test');
process.exit(fails.length ? 1 : 0);
