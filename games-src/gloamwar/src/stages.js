/* The first game (FIRST-GAME.md): one story in stages on the real rules. Node-safe: tools/stage-sim.js plays it without a page.
   A stage HIDES, it never fakes: it takes pieces off the board, puts the card decks back in the box, gives each side fewer dice, and a die that
   lands on a face not taught yet is rolled again. Every move is still a legal move of engine.js, every hunt, battle and tile is the real one.
   G.st = {k, path, ...} marks a stage game (JSON-safe, so saving and undo work). Without G.st nothing here runs. */
var STAGES = (function () {
  'use strict';
  var S = {};
  // allow = the die actions on the table for each side; faces = the die faces taught; dice = how many each side rolls; watch = Night Court dice that search
  S.LIST = [
    { k: 1, name: 'The relic', path: ['lanternvale', 'coldstead', 'ferrystone', 'oakthrone', 'brightwater'], goal: { k: 'walk', n: 4 }, max: 3, lim: 3, dice: { D: 4, G: 2 }, watch: 2,
      faces: { D: ['C'], G: ['Y'] }, allow: { D: ['cmove', 'chide'], G: [] }, armies: {}, war: [] },
    { k: 2, name: 'The armies', path: null, goal: { k: 'hold', rids: ['brightwater'] }, lim: 3, dice: { D: 2, G: 2 }, watch: 0,
      faces: { D: ['X'], G: ['A'] }, allow: { D: ['amove', 'attack'], G: ['amove', 'attack'] },
      armies: { brightwater: { hl: [2, 0, 1] }, oakthrone: { gr: [2, 1, 1] }, hammerdeep: { df: [1, 1, 0] }, steppegate: { sh: [5, 1, 0] } }, war: ['hl', 'gr', 'df', 'sh'] },
    { k: 3, name: 'The dilemma', path: ['brightwater', 'hazelbarrow', 'ashfen', 'badgermarsh', 'silverbough'], goal: { k: 'hold', rids: ['brightwater'], walk: 4 }, max: 5, lim: 4, dice: { D: 4, G: 5 }, watch: 2,
      faces: { D: ['C', 'X', 'W'], G: ['A', 'X', 'Y'] }, allow: { D: ['cmove', 'chide', 'amove', 'lmove', 'attack', 'lattack'], G: ['amove', 'attack'] },
      armies: { brightwater: { hl: [2, 0, 1] }, oakthrone: { gr: [2, 1, 1] }, hammerdeep: { df: [1, 1, 1] }, steppegate: { sh: [4, 0, 0] } }, war: ['hl', 'gr', 'df', 'sh'] }
  ];
  S.def = function (G) { return G && G.st ? S.LIST[G.st.k - 1] : null; };
  S.deal = function (k) {
    var d = S.LIST[k - 1];
    return function (G) {
      // clear the board into the reserves, then set this stage's pieces up (counts stay true)
      Object.keys(G.A).forEach(function (r) { var a = G.A[r]; for (var n in a) for (var i = 0; i < 3; i++) G.R[n][i] += a[n][i]; delete G.A[r]; });
      Object.keys(d.armies).forEach(function (r) { G.A[r] = {}; for (var n in d.armies[r]) { G.A[r][n] = d.armies[r][n].slice(); for (var i = 0; i < 3; i++) G.R[n][i] -= d.armies[r][n][i]; } });
      NAT_ORDER.forEach(function (n) { if (d.war.indexOf(n) >= 0) { G.pol[n].s = 0; G.pol[n].a = true; } });
      ['DC', 'DS', 'GC', 'GS'].forEach(function (x) { G.deck[x] = []; });   // the card decks stay in the box
      G.lamps = { D: 0, G: 0 };
      if (d.path) G.F.loc = d.path[0];
      G.st = { k: k, walk: 0, wt: 0 };
      G.scn = { id: 'first' + k, side: 'D', goal: d.goal, lim: d.lim, feat: [], cam: d.path ? d.path[0] : d.goal.rids[0], marks: [], xd: { D: d.dice.D - DICE0.D, G: d.dice.G - DICE0.G } };
    };
  };
  S.walked = function (G) { return (G.st.walk || 0) + (G.st.wt === G.turn ? 0 : G.F.moved || 0); };
  S.left = function (G) { var d = S.def(G), n = d.goal.walk || d.goal.n || 0; return Math.max(0, n - S.walked(G)); };
  S.at = function (G) { var d = S.def(G); return d.path ? d.path[Math.min(d.path.length - 1, S.walked(G))] : G.F.loc; };   // where on the road the relic is
  S.lost = function (G) { var d = S.def(G); if (d.max && G.F.taint > d.max) return 'taint'; if (d.goal.rids && d.goal.rids.some(function (r) { return controller(G, r) !== 'D'; })) return 'city'; return ''; };
  S.end = function (G, side, why) { G.win = { side: side, why: 'stage', st: why }; G.phase = 'over'; G.pend = null; log(G, side, 'Stage over', 'win'); return true; };
  S.now = function (G) {   // a stage is won or lost the moment it happens
    if (!G.st || G.win) return false; var why = S.lost(G); if (why) return S.end(G, 'G', why);
    var d = S.def(G); if ((d.goal.k === 'walk' || d.goal.walk) && S.left(G) === 0 && !G.pend) return S.end(G, 'D', 'walk');
    if (!d.path && !Object.keys(G.A).some(function (r) { return armyAt(G, r, 'G'); }) && !G.pend) return S.end(G, 'D', 'broken');   // the attack is beaten: nothing left to decide
    return false;
  };
  S.turnEnd = function (G) {
    if (G.st.wt !== G.turn) { G.st.walk += G.F.moved || 0; G.st.wt = G.turn; }
    if (S.now(G)) return true;
    if (G.turn >= G.scn.lim) return S.end(G, S.def(G).path ? 'G' : 'D', S.def(G).path ? 'time' : 'held');
    return false;
  };
  // ---- every different thing the player can do now, each as a complete order (die + where): [{k, seq, from, to, n, all}]
  S.kind = function (m) { return m.a === 'skip' || m.t === 'pass' ? 'wait' : m.a === 'cmove' ? 'walk' : m.a === 'chide' ? 'hide' : m.a === 'attack' || m.a === 'lattack' || m.a === 'sortie' ? 'attack' : 'march'; };
  S.copy = function (G) { var l = G.log, e = G.ev; G.log = []; G.ev = []; var c = JSON.parse(JSON.stringify(G)); G.log = l; G.ev = e; return c; };
  S.options = function (G) {
    var out = {}, s = sideToAct(G);
    validMoves(G).forEach(function (m) {
      var k = S.kind(m), cost = 'XACW'.indexOf(G.dice[s][m.i]), put = function (id, o) { if (!out[id] || cost < out[id].cost) { o.cost = cost; out[id] = o; } };   // the least useful die that can do it pays
      if (k === 'march') {
        var c = S.copy(G); performMove(c, m);
        validMoves(c).forEach(function (x) { if (x.t !== 'mv') return; var n = units(x.u), all = units(G.A[x.from]); if (n < all - 1) return; put('march' + x.from + x.to + n, { k: k, seq: [m, x], from: x.from, to: x.to, n: n, all: all }); });
      } else if (k === 'attack' && m.a !== 'sortie') attackTargets(G, s, m.from, m.a === 'lattack').forEach(function (to) { put('attack' + m.from + to, { k: k, seq: [m, { t: 'atk', to: to }], from: m.from, to: to, n: units(G.A[m.from]), all: units(G.A[m.from]) }); });
      else put(k, { k: k, seq: [m] });
    });
    return Object.keys(out).map(function (id) { out[id].id = id; return out[id]; });
  };
  // ---- how good a position is for the Empire in this stage (only for the suggestions and the simulation; the rival does not see it)
  S.score = function (G) {
    if (G.win) return G.win.side === 'D' ? 400 : -400;
    var d = S.def(G), v = 0, mine = 0, foe = 0, safe = 1;
    Object.keys(G.A).forEach(function (r) { var u = units(G.A[r]); if (armySide(G.A[r]) === 'D') mine += u; else foe += u; });
    v += (mine - foe) * 5;
    (d.goal.rids || []).forEach(function (r) {
      var t = 0, near = 0; Object.keys(G.A).forEach(function (x) { if (!units(G.A[x])) return; var q = DIST[x][r]; if (armySide(G.A[x]) === 'G') t += units(G.A[x]) * (q <= 1 ? 1 : q === 2 ? .75 : .4); else if (q === 1) near += units(G.A[x]); });
      var a = armyAt(G, r, 'D'), g = a ? units(a) + .5 * leaders(a) + .8 : -3; safe *= 1 / (1 + Math.exp(-(g + .25 * near - t) * .8)); if (!a && t) v -= 60;
    });
    if (d.goal.rids) v += 200 * safe;   // losing one city loses the stage: the chances multiply
    if (d.path) v += S.walked(G) * 26 - 70 * Math.pow(G.F.taint / (d.max + 1), 1.4) - (G.F.hid ? 0 : 14);
    return v;
  };
  S.settle = function (c, side, r) {   // play out what follows from one order (dice, wounds, a battle) until somebody has a free choice again
    var g = 0; while (!c.win && c.pend && g++ < 60) { var ms = validMoves(c); if (!ms.length) break; performMove(c, ms.length === 1 ? ms[0] : S.pend(c, ms)); }
    return c;
  };
  S.pend = function (G, ms) {   // small questions inside an order: the Empire keeps its city manned, everything else is the usual player
    if (sideToAct(G) === 'D' && ms.length <= 3 && ms.some(function (m) { return m.t === 'adv'; })) return ms.map(function (m) { var c = S.copy(G); performMove(c, m); return [S.score(c), m]; }).sort(function (a, b) { return b[0] - a[0]; })[0][1];
    if (ms.some(function (m) { return m.t === 'mvdone'; })) return ms.filter(function (m) { return m.t === 'mvdone'; })[0];
    return AI.move(G, 'hard');
  };
  S.rate = function (G, o, n) {
    var sum = 0, N = o.k === 'walk' || o.k === 'attack' ? n || 12 : 1;
    for (var i = 0; i < N; i++) { var c = S.copy(G); c.rs = (G.rs + i * 104729 + 17) | 0; o.seq.forEach(function (m) { if (!c.win) performMove(c, m); }); S.settle(c); sum += S.score(c); }
    if (o.k === 'walk') sum += N * (S.left(G) > (G.scn.lim - G.turn) * 2 || G.F.moved < 1 || riskOfMove(G) < .34 ? 1 : -1) * (G.st.k === 1 ? 300 : 30);   // a walk now is worth it early in the turn, or when the days run out
    return sum / N + (o.k === 'wait' ? 0 : 1);
  };
  S.best = function (G, n) { return S.options(G).map(function (o) { o.v = S.rate(G, o, n); return o; }).sort(function (a, b) { return b.v - a.v; }); };
  // ---- the engine's own functions, narrowed while a stage is on
  var vm0 = validMoves, rd0 = rollDice, pm0 = performMove, cc0 = typeof campCheck === 'function' ? campCheck : null;
  validMoves = function (G) {
    var ms = vm0(G), d = S.def(G); if (!d || G.win) return ms;
    if (G.pend) {
      if (G.pend.h === 'damage') return ms.filter(function (m) { return m.t === 'taint'; });   // companions who can take a wound come with the full game
      if (G.pend.h === 'reveal' && d.path) { var at = S.at(G), p = ms.filter(function (m) { return m.to === at; }); return p.length ? p : ms.slice(0, 1); }   // seen: the figure stands where it really is
      if (G.pend.h === 'battle' && ms.length > 1) ms = ms.filter(function (m) { return m.t !== 'walls'; });   // walls and sieges come with the full game: these battles are fought in the open
      return ms;
    }
    if (G.phase === 'company') return ms.filter(function (m) { return m.t === 'cdone'; });
    if (G.phase === 'hunt') { var w = Math.max(ms[0].n, Math.min(ms[ms.length - 1].n, d.watch)); return ms.filter(function (m) { return m.n === w; }); }
    var al = d.allow[sideToAct(G)];
    return ms.filter(function (m) { return m.t === 'pass' || m.t === 'die' && (m.a === 'skip' || al.indexOf(m.a) >= 0); });
  };
  rollDice = function (G) {   // same as engine.js rollDice; an untaught face is rolled again
    var d = S.def(G); if (!d) return rd0(G);
    G.phase = 'act'; G.dice = { D: [], G: [] }; G.used = { D: [], G: [] };
    var roll = function (s) { var f, g = 60; do f = FACES[s][d6(G) - 1]; while (d.faces[s].indexOf(f) < 0 && g-- > 0); return f; }, gz = 0, i;
    for (i = diceCount(G, 'D'); i > 0; i--) { G.dice.D.push(roll('D')); G.used.D.push(false); }
    for (i = diceCount(G, 'G') - G.hb.g; i > 0; i--) { var f = roll('G'); if (f === 'Y') { G.hb.g++; gz++; } else { G.dice.G.push(f); G.used.G.push(false); } }
    log(G, null, 'Dice: Empire rolls ' + G.dice.D.length + ', Night Court rolls ' + G.dice.G.length, 'dice');
    ev(G, { k: 'roll', D: G.dice.D.slice(), G: G.dice.G.slice(), gz: gz }); G.act = 'D'; nextActor(G, true);
  };
  performMove = function (G, m) { var r = pm0(G, m); if (G.st) S.now(G); return r; };
  campCheck = function (G) { return G.st ? S.turnEnd(G) : cc0 ? cc0(G) : false; };
  return S;
})();
if (typeof module !== 'undefined' && module.exports) module.exports = STAGES;
