// The first game, the pure part (page: first.js): one real game for two on a planet that is half ready, so it ends in about five generations.
// Arranged are only the start of the three tracks, my company with two cards, and the first cards of each generation. All rules are the full game's.
(function (root) {
  var MINE = { corp: 'c04', cards: ['p028', 'p095'] }, RIVAL = { corp: 'c06', cards: ['p133', 'p182', 'p120', 'p082'] };
  // new cards of generations 2 to 5: mine, then the rival's (cards drawn during play may shift them a little)
  var NEXT = [['p024', 'p088', 'p065', 'p116'], ['p170', 'p151', 'p067', 'p188'], ['p064', 'p040', 'p129', 'p034'], ['p171', 'p149', 'p042', 'p099'], ['p091', 'p036', 'p147', 'p180'], ['p150', 'p126', 'p101', 'p013'], ['p070', 'p154', 'p072', 'p158'], ['p156', 'p185', 'p179', 'p187']];
  var START = { temp: 0, oxy: 9, seas: ['s0_1', 's1_5', 's3_7', 's4_3', 's5_5', 's8_4'] };
  // OH: the engine, with a fresh game of two in the setup phase. Afterwards I have my company and the rival chooses
  function deal(OH) {
    var G = OH.G, P = G.pl, all = MINE.cards.concat(RIVAL.cards);
    NEXT.forEach(function (l) { all = all.concat(l); }); P.forEach(function (p) { G.deck = G.deck.concat(p.offer.cards); }); G.deck = G.deck.filter(function (id) { return all.indexOf(id) < 0; });
    NEXT.slice().reverse().forEach(function (l) { G.deck = G.deck.concat(l.slice().reverse()); });
    P[0].offer = { corps: [MINE.corp], cards: MINE.cards.slice() }; P[1].offer = { corps: [RIVAL.corp], cards: RIVAL.cards.slice() };
    G.temp = START.temp; G.oxy = START.oxy; START.seas.forEach(function (s) { G.tiles[s] = { t: 'ocean', o: -1 }; }); G.oceans = START.seas.length;
    OH.performMove({ t: 'setup', corp: MINE.corp, buy: MINE.cards.slice() });
  }
  root.OHFIRST = { deal: deal, MINE: MINE }; if (typeof module !== 'undefined') module.exports = root.OHFIRST;
})(typeof window !== 'undefined' ? window : globalThis);
