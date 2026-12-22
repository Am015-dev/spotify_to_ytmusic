/* The set-up of a stop of the journey, for the page and for tests/camp-sim.js: a chapter of campaign.json -> the options of a new game.
   setup: rounds, cubes, goals, goalSide, extra (more rivals), solo, and rule = what EVERY seat gets before the first turn. */
(function (root) {
  'use strict';
  var PP = root.PP || require('./engine.js'), B = PP.B;
  function low(b, k) { var pw = PP.power(b.id); return pw.col !== 'white' && b.c.length && b.p <= k; }   // a bird whose power still works when it is there from the start
  var BIRD = {
    feeder: [0, function (b) { return b.h.indexOf('F') >= 0 && b.p <= 3 && ['gainF', 'gainS', 'cacheF'].indexOf(b.pw) >= 0; }],
    water: [2, function (b) { return b.h.indexOf('W') >= 0 && low(b, 5); }], nest: [1, function (b) { return b.h.indexOf('G') >= 0 && low(b, 4) && b.e >= 3; }]
  };
  function prep(G, R) {
    if (!R) return; var P = G.pl.filter(function (p) { return !p.auto; });
    function next(ok) { var i = G.deck.findIndex(function (id) { return !ok || ok(B[id]); }); return i < 0 ? null : G.deck.splice(i, 1)[0]; }
    if (R.big) {   // the small birds leave the game: deck, tray and starting hands
      var keep = function (id) { return B[id].p >= R.big; }; G.deck = G.deck.filter(keep);
      G.tray = G.tray.map(function (id) { return id && keep(id) ? id : next(); }); P.forEach(function (p) { p.offer.birds = p.offer.birds.map(function (id) { return keep(id) ? id : next(); }); });
    }
    P.forEach(function (p) {
      var i, f, id; if (R.bird && (id = next(BIRD[R.bird][1]))) p.board[BIRD[R.bird][0]].push({ id: id, eggs: R.eggs || 0, cache: 0, tuck: 0 });
      for (i = 0; i < (R.cards || 0); i++) p.hand.push(next()); for (i = 0; i < (R.bonus || 0); i++) p.bonus.push(G.bdeck.shift()); for (f in R.food || {}) p.food[f] += R.food[f];
    });
  }
  function options(def) {
    var s = def.setup || {}, o = def.opponent, seats = [{ name: 'You', kind: 'human', face: 'you' }];
    seats.push(s.solo ? { name: o.name, kind: 'automa', lvl: o.aiLevel, face: o.cast } : { name: o.name, kind: 'ai', lvl: o.aiLevel, face: o.cast, skill: o.skill, taste: o.taste });
    (s.extra || []).forEach(function (x) { seats.push({ name: x.name, kind: 'ai', lvl: x.lvl, face: x.face, skill: x.skill, taste: x.taste }); });
    return { seats: seats, rounds: s.rounds, cubes: s.cubes, goals: s.goals, goalSide: s.goalSide, seed: s.seed == null ? undefined : s.seed, prep: function (G) { prep(G, s.rule); } };
  }
  root.PPJR = { options: options, prep: prep };
  if (typeof module !== 'undefined') module.exports = root.PPJR;
})(typeof window !== 'undefined' ? window : globalThis);
