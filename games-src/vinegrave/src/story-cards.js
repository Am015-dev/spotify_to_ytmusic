/* The effects of single printed cards that the engine has no op for: the four single cards (boxes x2 and x6, content/x2.json, x6.json) and what the story cards of box x1 change at the table (a cheap guardian,
   a place that counts twice, a borrowed explorer; the cards themselves: scholar.js). Wraps the hooks of tale.js and scholar.js; an op is {st: ...}, run here. */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./scholar.js') : root.VD, S5 = V.SAGA, make1 = S5.make;
  S5.make = function (E) {
    var H = make1(E), card = E.card, log = E.log, nm = E.nm, run0 = H.run, used0 = H.used, mix0 = H.mix, FX = {};
    function ask(G, s, rest, main, opts) { if (!opts.length) return 0; G.q = { h: 'or', seat: s, ops: rest, main: main, d: { opts: opts, why: 'card', must: 1 } }; return 1; }
    function then(G, s, ops, rest, main) { E.runOps(G, s, ops.concat(rest), main); return 1; }
    // up to three different helpers of the supply board, their silver side
    FX.cornet = function (G, s, o, rest, main) {
      var no = o.no || []; return ask(G, s, rest, main, G.helpers.map(function (L, k) { return L.length && no.indexOf(k) < 0 && [{ st: 'cornet2', k: k, no: no, say: V.HELP[L[0]].name + ': ' + V.opText(V.HELP[L[0]].s) }]; }).filter(Boolean));
    };
    FX.cornet2 = function (G, s, o, rest, main) { var no = o.no.concat(o.k); return then(G, s, V.HELP[G.helpers[o.k][0]].s.concat(no.length < 3 ? [{ st: 'cornet', no: no }] : []), rest, main); };
    // a card of another deck: use a copy, the card goes on top of that deck. Sorted, so the order of the deck stays secret
    FX.spy = function (G, s, o, rest, main) {
      if (G.rival) {   // alone: 3 at random of the items and artifacts the crew has taken; copying none is allowed
        var some = E.shuf(G, (G.rival.got || []).slice()).slice(0, 3); if (!some.length) return 0;
        G.q = { h: 'or', seat: s, ops: rest, main: main, d: { opts: some.map(function (id) { return [{ st: 'copy', id: id, say: card(id).name + ': ' + V.opText(card(id).ops) }]; }), why: 'spy' } }; return 1;
      }
      // two steps, so that the list stays short: which card to copy, or copy nothing and only choose the card that goes on top
      var L = spyList(G, s, o.top); if (!L.length) return 0;
      if (!o.top) L.push([{ st: 'spy', top: 1, say: 'Copy nothing, only put a card on top' }]);
      G.q = { h: 'or', seat: s, ops: rest, main: main, d: { opts: L, why: o.top ? 'top' : 'spy', must: 1 } }; return 1;
    };
    var spyList = function (G, s, top) {
      var L = [], many = G.p.length > 2;
      G.p.forEach(function (z, j) { if (j !== s) z.deck.forEach(function (id) {
        if (L.some(function (y) { return y[0].of === j && y[0].id === id; })) return;
        var nam = card(id).name + (many ? ' (' + z.name + ')' : ''), does = V.opText(card(id).ops);
        L.push([Object.assign({ st: 'copy', id: id, of: j, say: top ? nam : nam + ': ' + (does || 'nothing') }, top ? { none: 1 } : {})]); }); });
      return L.sort(function (a, b) { return a[0].say < b[0].say ? -1 : 1; });
    };
    FX.copy = function (G, s, o, rest, main) {
      var q = G.p[o.of], at = q ? q.deck.indexOf(o.id) : -1; if (at >= 0) q.deck.unshift(q.deck.splice(at, 1)[0]);
      log(G, s, nm(G, s) + (o.none ? ' copies nothing.' : ' copies ' + card(o.id).name + '.') + (q ? ' ' + card(o.id).name + ' lies on top of ' + q.name + '\'s deck.' : ''), { k: 'play', card: o.id });
      // "exile this card" in the copied effect takes the Stones themselves
      return o.none ? 0 : then(G, s, card(o.id).ops.map(function (x) { return x.ex ? { ex: 1, id: 'listening-stones' } : x; }), rest, main);
    };
    // beat a guardian, its gift is lost
    FX.antler = function (G, s, o, rest, main) { return then(G, s, [{ beat: 1 }, { st: 'down', n: G.p[s].guards.length }], rest, main); };
    FX.down = function (G, s, o) { var L = G.p[s].guards; if (L.length > o.n) L[L.length - 1] = { id: L[L.length - 1].id, used: true }; return 0; };
    // one explorer of mine leaves its camp
    FX.shrew = function (G, s, o, rest, main) {
      var at = G.sites.map(function (x, i) { return x.lvl === 0 && E.mine(x, s) ? i : -1; }).filter(function (i) { return i >= 0; }); if (at.length === 1) return FX.home(G, s, { i: at[0] });
      return ask(G, s, rest, main, at.map(function (i) { return [{ st: 'home', i: i, say: V.SITE[G.sites[i].tile].name }]; }));
    };
    FX.home = function (G, s, o) { var x = G.sites[o.i]; if (x.occ === s) x.occ = -1; else x.o2 = -1; G.p[s].ex++; log(G, s, nm(G, s) + '\'s explorer comes home from ' + V.SITE[x.tile].name + '.', { k: 'home', site: o.i }); return 0; };
    H.run = function (G, s, o, rest, main) { var f = FX[o.st]; return f ? f(G, s, o, rest, main) : run0.apply(null, arguments); };
    H.mix = function (G, o) {
      if (o.story) return mix0(G, o); G.items = E.shuf(G, G.items.concat(V.PROMO.ITEMS)); G.arts = E.shuf(G, G.arts.concat(V.PROMO.ARTS));
    };
    // the price of a guardian: 1 compass for the one a story card marked
    H.gd = function (G, id) { var S = H.on(G); return S && S.cheap === id ? Object.assign({}, V.GUARD[id], { cost: { compass: 1 }, tr: [], use: 0 }) : V.GUARD[id]; };
    // a place is used: the marked one counts twice, the borrowed explorer goes back to the crew
    H.used = function (G, s, i, rest) {
      used0.call(null, G, s, i); var S = H.on(G), x = G.sites[i], p = G.p[s]; if (S.ch < 11 || !E.mine(x, s)) return rest; H.put(G, { found: i });
      if (p.loan && p.ex === 0) { if (x.occ === s) x.occ = -1; else x.o2 = -1; p.loan = 0; log(G, s, 'The borrowed explorer goes back to the crew.', { k: 'tale' }); }
      if (S.twice === i) { H.put(G, { twice: null }); return [{ on: i }].concat(rest || []); }
      return rest;
    };
    return H;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : this);
