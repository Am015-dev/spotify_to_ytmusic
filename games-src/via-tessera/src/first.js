// first.js: the first game, the pure part (page: stages.js). One real game for two on the small map against the easy rival, in four stages.
// Arranged: the deal (one checked seed), and the last stage begins with LAST market cards (the page says so); the end rule is the printed one. G.first travels inside G, so undo and saving carry it.
(function (root) {
  var VT = root.VT || (typeof require !== 'undefined' ? require('./engine.js') : null), VAI = root.VAI || (typeof require !== 'undefined' ? require('./ai.js') : null), D = VT.D;
  var F = { STAGES: 4, LAST: 3, SEED: 69 };   // LAST = market cards that stay for the last stage
  F.fresh = function (G, s) { G.first = { stage: s, t0: G.turn, h0: G.pl[0].houses.length, c0: F.cards(G, 0), ids: G.pl[0].hand.concat(G.pl[0].disc), a: F.parts(G, 0), herald: 0, told: G.first ? G.first.told : {}, open: 1 }; return G; };
  F.newGame = function (seed) {
    var G = VT.newGame({ np: 2, map: 'small', seed: seed == null ? F.SEED : seed, first: 0, names: ['You', 'Rival'], ai: [null, 'easy'] });
    return F.fresh(G, 1);
  };
  F.next = function (G, s) {   // the short ending: the other market cards go back into the box
    if (s === F.STAGES && F.left(G) > F.LAST) { G.disp = G.disp.concat(G.deck).slice(0, F.LAST); G.deck = []; }
    return F.fresh(G, s);
  };
  F.cards = function (G, i) { return G.pl[i].hand.length + G.pl[i].disc.length; };
  F.left = function (G) { return G.deck.length + G.disp.filter(function (x) { return x != null; }).length; };
  F.turns = function (G) { return Math.floor((G.turn - G.first.t0) / 2); };   // my turns played in this stage
  // asked at the start of my turn: is this stage over?
  F.over = function (G) {
    var f = G.first, n = F.turns(G), p = G.pl[0]; if (f.stage >= F.STAGES) return false;
    if (G.ender >= 0) return true;   // somebody has ended the game: straight to the last stage
    if (f.stage === 1) return n >= 2 && p.houses.length > 0 || n >= 4;
    if (f.stage === 2) return n >= 2 && F.cards(G, 0) > f.c0 || n >= 4;
    return n >= 2 && f.herald > 0 || n >= 5;
  };
  F.met = function (G) { var f = G.first; return f.stage === 1 ? G.pl[0].houses.length > f.h0 : f.stage === 2 ? F.cards(G, 0) > f.c0 : f.stage === 3 && f.herald > 0; };
  // the easy rival by the same rules; until the last stage he leaves the last cards of the market lying, later he buys them, so the end comes
  F.rival = function (G) {
    var c = G, p = G.pl[1], late = G.first.stage === F.STAGES && F.turns(G) >= 2 && G.ender < 0, can = function () { return VT.validMoves(G).filter(function (m) { return m.t === 'buy'; })[0]; };
    if (late && G.pend && G.pend.h === 'buy' && can()) return can();
    if (late && !G.pend && !(G.drop && G.drop.length)) {
      var i = p.hand.findIndex(function (id) { var a = D.CARDS[id].act; return (a === 'sen' || a === 'cons') && G.disp.some(function (x, s) { return x != null && VT.canBuyCard(G, 1, s, a === 'cons'); }); }); if (i >= 0) return { t: 'play', i: i };
      if (!p.hand.some(function (id) { var a = D.CARDS[id].act; return a === 'sen' || a === 'cons'; })) return { t: 'play', i: p.hand.findIndex(function (id) { return D.CARDS[id].act === 'trib'; }) };   // his Patron lies in the pile: the Herald fetches it
    }
    if (G.first.stage < F.STAGES && F.left(G) <= 5) { c = VT.clone(G); c.disp = c.disp.map(function () { return null; }); }
    return VAI.choose(c, 'easy');
  };
  // where points come from: what the houses, the carts and ships, the wealth and the Laurel give, each through its cards
  F.parts = function (G, i) { var b = VT.score(G, i).by, v = function (k) { return b[k] ? b[k].pts : 0; }; return { house: v('eagle') + v('sickle') + v('wing') + v('owl'), piece: v('shield'), wealth: v('hearth'), laurel: v('laurel') }; };
  root.VTFIRST = F; if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : global);
