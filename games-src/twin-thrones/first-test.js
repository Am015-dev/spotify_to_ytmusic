// Twin Thrones first-game simulation test: random seat 0 against the rival over 400 seeds. node first-test.js; exit 1 on failure.
var E = require('./src/engine.js'), D = require('./src/data.js'), F = require('./src/first.js');
var fails = [], stats = { games: 0, board0: [0, 0, 0, 0], forcedSell: 0, reasons: {}, winners: {} };
function check(name, ok, detail) { if (!ok) { fails.push(name); console.log('FAIL ' + name + (detail ? ': ' + detail : '')); } }
function prng(s) { var a = s >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function isBoard(m) { return m.t === 'build' || m.t === 'discard' || m.t === 'wonder'; }
function rivalRng(G) { return function () { return E.rnd(G); }; }
function hasBuild(G) { return E.validMoves(G).some(function (m) { return m.t === 'build'; }); }
// one move for the side to act: seat 0 random from F.moves, seat 1 the rival
function pickMove(G, rs) {
  var p = E.sideToAct(G);
  if (p === 0) { var M = F.moves(G, G.age); return M.length ? M[Math.floor(rs() * M.length)] : null; }
  return F.rival(G, G.age, rivalRng(G));
}

// DEAL: no card twice
var seenId = {}, dealCount = 0;
[1, 2, 3].forEach(function (a) { F.DEAL.decks[a].forEach(function (id) { dealCount++; if (seenId[id]) check('DEAL no card twice', false, id); seenId[id] = 1; if (!D.BYID[id]) check('DEAL known card', false, id); }); });
check('DEAL 36 cards', dealCount === 36, String(dealCount));

var t0 = Date.now();
for (var s = 1; s <= 400; s++) {
  var G = F.newGame(s), rs = prng(s * 7919 + 1), first = {}, reached = { 1: 1 }, forced = false, guard = 0;
  stats.games++;
  while (!G.over && guard++ < 800) {
    var p = E.sideToAct(G), stage = G.age, before = stage;
    if (p == null) { check('side to act', false, 'seed ' + s); break; }
    if (stage <= 2) {
      E.available(G).forEach(function (c) { var d = D.BYID[c.id]; if (d && (d.shields || d.sci)) check('stage 1-2 no shields or sci on table', false, 'seed ' + s + ' ' + d.id); });
    }
    var all = E.validMoves(G);
    if (all.some(function (m) { return m.t === 'wonder'; })) check('no wonder moves', false, 'seed ' + s);
    var m = pickMove(G, rs);
    if (!m) { check('move exists', false, 'seed ' + s + ' stage ' + stage); break; }
    if (p === 0 && isBoard(m)) {
      stats.board0[stage]++;
      if (stage === 1 && m.t === 'discard' && !hasBuild(G)) forced = true;
    }
    if (isBoard(m) && first[stage] == null) first[stage] = p;
    try { E.apply(G, m); } catch (e) { check('no throw', false, 'seed ' + s + ' ' + e.message); break; }
    var errs = E.checkInvariants(G);
    if (errs.length) { check('invariants', false, 'seed ' + s + ' ' + errs.join(';')); break; }
    G.ev.forEach(function (e) { if (e.t === 'build' && e.chain) check('no chain build', false, 'seed ' + s); });
    if (G.age !== before) {
      reached[G.age] = 1;
      if (before < 3) check('rival took last card of age ' + before, G.lastTaker === 1, 'seed ' + s);
      if (G.age === 3) { F.open(G, 3); var once = JSON.stringify(G.players.map(function (x) { return x.coins; })); F.open(G, 3); check('open is safe twice', G.purse === 1 && JSON.stringify(G.players.map(function (x) { return x.coins; })) === once, 'seed ' + s); }
    }
  }
  check('seed ' + s + ' reached age 2', !!reached[2], 'seed ' + s);
  check('seed ' + s + ' reached age 3', !!reached[3], 'seed ' + s);
  check('seed ' + s + ' game over', G.over, 'seed ' + s);
  if (reached[2]) check('seat 0 starts age 2', first[2] === 0, 'seed ' + s);
  if (reached[3]) check('seat 0 starts age 3', first[3] === 0, 'seed ' + s);
  if (forced) stats.forcedSell++;
  if (G.over) {
    stats.reasons[G.reason] = (stats.reasons[G.reason] || 0) + 1;
    var w = G.winner === 0 ? 'you' : G.winner === 1 ? 'rival' : 'draw';
    stats.winners[w] = (stats.winners[w] || 0) + 1;
  }
}

// playOut from every stage, 50 seeds
for (var q = 1; q <= 50; q++) {
  for (var st = 1; st <= 3; st++) {
    var H = F.newGame(q), rh = prng(q * 31 + st), g2 = 0;
    while (H.age < st && !H.over && g2++ < 400) { var mv = pickMove(H, rh); if (!mv) break; E.apply(H, mv); if (H.age === 3) F.open(H, 3); }
    F.playOut(H, st);
    check('playOut stage ' + st + ' seed ' + q, H.over || H.age > st, 'age ' + H.age);
    var pe = E.checkInvariants(H);
    check('playOut invariants seed ' + q, pe.length === 0, pe.join(';'));
  }
}

// JSON round trip in the middle of a game
function finishWith(X) {
  var guard = 0;
  while (!X.over && guard++ < 800) {
    var p = E.sideToAct(X), m = p === 0 ? F.moves(X, X.age)[0] : F.rival(X, X.age, rivalRng(X));
    E.apply(X, m);
  }
  return JSON.stringify([X.winner, X.reason, X.final]);
}
var M0 = F.newGame(11), k = 0;
while (k++ < 6 && !M0.over) { var mm = pickMove(M0, prng(3 + k)); E.apply(M0, mm); }
check('round trip mid-game', !M0.over, 'game ended early');
var copy = JSON.parse(JSON.stringify(M0));
check('round trip same result', finishWith(M0) === finishWith(copy));

// a normal game still starts with the wonder draft
var N = E.newGame({ seed: 1 });
check('normal game starts in draft', N.phase === 'draft');

var secs = (Date.now() - t0) / 1000;
console.log('games ' + stats.games + ', seat 0 board moves per stage: I ' + (stats.board0[1] / stats.games).toFixed(1) + ', II ' + (stats.board0[2] / stats.games).toFixed(1) + ', III ' + (stats.board0[3] / stats.games).toFixed(1));
console.log('seat 0 forced to sell in stage 1: ' + stats.forcedSell + ' of ' + stats.games + ' games');
console.log('wins by reason: ' + JSON.stringify(stats.reasons) + ' by side: ' + JSON.stringify(stats.winners));
console.log('time ' + secs.toFixed(1) + ' s');
if (secs > 40) check('under 40 s', false, secs.toFixed(1));
console.log(fails.length ? 'FAIL ' + fails.length + ' checks' : 'PASS all first-game checks');
process.exit(fails.length ? 1 : 0);
