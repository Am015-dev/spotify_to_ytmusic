// The first game's own help, shared by first.js and first-sim.js: how Wren thinks, when to leave a row to Wren, which move would have saved a lost game.
// No rule, card or price differs from the full game, and the deal is an ordinary shuffled one.
(function (root) {
  var node = typeof module !== 'undefined' && module.exports, ED = node ? require('./engine.js') : root.ED, BOT = node ? require('./bot.js') : root.EDBOT;
  var left = ED.cardsLeft, KEEP = 16;
  var FD = {
    KEEP: KEEP,   // so many of my moves are remembered
    start: function (seed) { var G = ED.newGame({ players: 2, seed: seed }); G.first = 1; return G; },   // the normal Beginner game for two, Wren opposite
    // Wren as a teacher: knows the order of the cards and expects a beginner's moves from me. The bulb never looks at hidden cards
    wren: function (G) { return BOT.plan(G, { k: 6, r: [4, 6, 10], cap: 45, open: 1, rough: 14 }) || BOT.best(G); },
    hint: function (G) { return BOT.plan(G, { k: 6, r: [4, 6, 10], cap: 45 }) || BOT.best(G); },
    leave: function (G) {   // the row whose last space I had better leave: I could fill it, Wren's stone lies there and Wren has fewer cards. null = none
      var S = G.seats[0], T = G.seats[1]; if (G.cur !== 0 || left(S) <= 3 || !left(T) || left(T) >= left(S)) return null;
      var r = [0, 1, 2].filter(function (q) { var R = G.rows[q]; return !R.closed && R.et.length && ED.wouldFill(R) && T.discs.indexOf(q) >= 0 && S.hand.some(function (c) { return ED.fieldOk(G, c, q, false) || ED.fieldOk(G, c, q, true); }); })[0]; return r == null ? null : r;
    },
    // how often we win from G after my move m, with the cards as they really lay; both go on by habit
    chance: function (G, m, n, from) {
      var w = 0; for (var i = from; i < from + n; i++) {
        var H = ED.clone(G), q = 7919 * (i + 1), rn = function () { return (q = q * 16807 % 2147483647) / 2147483647; }, t = 0; H.log = [];
        ED.play(H, m, true); while (!H.over && t++ < 120) { var s = H.cur; ED.play(H, BOT.best(H, rn, 2), true); BOT.signal(H, s); } if (H.over === 'win') w++;
      } return w;
    },
    // one step of the search: my move number i of back = [{G, m}]. Returns {i, m, p: wins with the better move, was: wins with mine} of 12, or null
    better: function (back, i) {
      var b = back[i], key = JSON.stringify(b.m), M = ED.legalMoves(b.G).map(function (m) { return { m: m, v: BOT.score(b.G, m) }; });
      M = M.filter(function (x) { return JSON.stringify(x.m) !== key; }).sort(function (x, y) { return y.v - x.v; });
      ['give', 'gem'].forEach(function (t) { var j = M.findIndex(function (x) { return x.m.t === t; }); if (j > 5) M.splice(4, 0, M.splice(j, 1)[0]); }); M = M.slice(0, 6);   // the habits rate a gift low, yet it often saves
      M.forEach(function (x) { x.w = FD.chance(b.G, x.m, 4, 0); }); M.sort(function (x, y) { return y.w - x.w; }); var a = M[0]; if (!a || a.w < 2) return null;
      return { i: i, m: a.m, p: a.w + FD.chance(b.G, a.m, 8, 4), was: FD.chance(b.G, b.m, 12, 0) };
    },
    good: function (x) { return x && x.p >= 7 && x.p - x.was >= 3; },   // the last such move is the one we name; else the one that gained most
    rewind: function (back) {   // the whole search at once (first-sim.js); first.js takes the same steps one by one
      var top = null; for (var i = back.length - 1; i >= 0; i--) { var x = FD.better(back, i); if (FD.good(x)) return x; if (x && x.p > x.was && (!top || x.p - x.was > top.p - top.was)) top = x; } return top;
    }
  };
  if (node) module.exports = FD; else root.EDFD = FD;
})(typeof window !== 'undefined' ? window : this);
