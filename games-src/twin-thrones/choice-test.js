// Twin Thrones first-game choice test: on my stage 3 turns, how often I have 2+ affordable builds and how often none. node choice-test.js; exit 1 on failure.
var E = require('./src/engine.js'), AI = require('./src/ai.js'), F = require('./src/first.js');
var SEEDS = 200, LEVELS = ['easy', 'hint'], MIN2 = 0.85, MAX0 = 0.07, LIMIT_S = 30, fails = [];
function prng(s) { var a = s >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
// one staged first game: seat 0 plays `level` (AI.pick, kept to F.moves), seat 1 is F.rival; returns my affordable build count on each stage 3 turn
function play(level, seed) {
  var G = F.newGame(seed), rng = prng(seed * 104729 + (level === 'easy' ? 1 : 2)), counts = [], guard = 0, age = G.age;
  while (!G.over && guard++ < 800) {
    if (G.age !== age) { age = G.age; F.open(G, age); }   // a stage begins, as the UI does
    var p = E.sideToAct(G); if (p == null) break;
    var M = F.moves(G, G.age), m;
    if (p === 0) {
      if (G.age === 3 && !G.pend.length) counts.push(M.filter(function (x) { return x.t === 'build'; }).length);
      m = AI.pick(G, level, rng);
      if (!m || !M.some(function (x) { return same(x, m); })) m = M[0];   // AI.pick can name a move F.moves forbids: then the first legal one
    } else m = F.rival(G, G.age, function () { return E.rnd(G); });
    if (!m) break;
    E.apply(G, m);
  }
  return counts;
}
var t0 = Date.now();
LEVELS.forEach(function (level) {
  var n = 0, two = 0, none = 0;
  for (var s = 1; s <= SEEDS; s++) play(level, s).forEach(function (c) { n++; if (c >= 2) two++; if (c === 0) none++; });
  var s2 = n ? two / n : 0, s0 = n ? none / n : 0;
  console.log(level + ': stage 3 turns ' + n + ', 2+ affordable builds ' + (s2 * 100).toFixed(1) + '%, none ' + (s0 * 100).toFixed(1) + '%');
  if (!n) fails.push(level + ': no stage 3 turns');
  if (s2 < MIN2) fails.push(level + ': 2+ affordable builds ' + (s2 * 100).toFixed(1) + '% below ' + MIN2 * 100 + '%');
  if (s0 > MAX0) fails.push(level + ': no affordable build ' + (s0 * 100).toFixed(1) + '% above ' + MAX0 * 100 + '%');
});
var secs = (Date.now() - t0) / 1000;
if (secs > LIMIT_S) fails.push('time ' + secs.toFixed(1) + ' s over ' + LIMIT_S + ' s');
console.log('time ' + secs.toFixed(1) + ' s');
fails.forEach(function (f) { console.log('FAIL ' + f); });
console.log(fails.length ? 'FAIL ' + fails.length + ' checks' : 'PASS choice-test');
process.exit(fails.length ? 1 : 0);
