/* The effects of box x8 (data-x8.js) that the engine has no op for, and its small hooks in the engine: one more main action, prices in a mix, what a dropped card brings, the cheap Plane, the tablet for a beaten guardian, the tie.
   Wraps the hooks of story-cards.js the same way. An effect gets (G, seat, op, rest, main) and returns 1 when the rest has run or a question is open, 0 to go on. The state of a round lies in p.z: extra, on (main actions), wing, kit. */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./story-cards.js') : root.VD, S5 = V.SAGA, make2 = S5.make, UPG = V.UPG, isDread = function (id) { return V.CARDS[id].t === 'fear'; };
  S5.make = function (E) {
    var H = make2(E), run1 = H.run, log = E.log, nm = E.nm, FX = {}, z = function (p) { return p.z || {}; };
    function go(G, s, ops, rest, main) { E.runOps(G, s, ops.concat(rest), main); return 1; }
    function choose(G, s, opts, rest, main, must) { if (!opts.length) return 0; G.q = { h: 'or', seat: s, ops: rest, main: main, d: { opts: opts, must: must } }; return 1; }
    // touch one of these places; next = the op that gets it as i
    function place(G, s, at, next, say, rest, main, must) { if (!at.length) return 0; G.q = { h: 'pick8', seat: s, ops: rest, main: main, d: { at: at, next: next, say: say, must: must } }; return 1; }
    function sites(G, f) { return G.sites.map(function (x, i) { return E.known(x) && f(x, i) ? i : -1; }).filter(function (i) { return i >= 0; }); }
    function high(p) { return p.glass + (z(p).lan ? z(p).lan.r : 0); }
    // a Dread card or the captain's hidden one, in hand or play area; a fear tile counts as one in the play area
    function dread(p) { return p.play.filter(isDread).length + p.fearTiles; }
    FX.step8 = function (G, s, o, rest, main) { return go(G, s, [{ rd: o.off }, { st: 'moved8', was: high(G.p[s]) }], rest, main); };
    FX.moved8 = function (G, s, o, rest, main) { return go(G, s, [high(G.p[s]) > o.was ? { x: 1 } : { d: 1 }], rest, main); };
    FX.grief8 = function (G, s, o, rest, main) {
      var p = G.p[s], tile = E.takeDread(G, s, 'hand'), n = Math.min(3, p.hand.filter(isDread).length + dread(p)), L = [], g = {}, k; log(G, s, nm(G, s) + ' takes a ' + (tile ? 'fear tile (-2)' : 'Dread card into the hand') + '.', { k: 'fear' });
      if (o.up) while (n-- > 0) L.push(UPG); else if (n) { for (k in o.g) g[k] = o.g[k] * n; L.push({ g: g }); } return go(G, s, L, rest, main);
    };
    FX.back8 = function (G, s, o, rest, main) { var P = G.p[s].play; return choose(G, s, ['dread', 'm-hidden'].filter(function (id) { return P.indexOf(id) >= 0; }).map(function (id) { return [{ st: 'lift8', id: id, say: V.CARDS[id].name + ' back into your hand' }]; }), rest, main); };
    FX.lift8 = function (G, s, o) { var p = G.p[s]; p.hand.push(p.play.splice(p.play.indexOf(o.id), 1)[0]); log(G, s, nm(G, s) + ' takes ' + V.CARDS[o.id].name + ' back into the hand.'); return 0; };
    FX.more8 = function (G, s) { var p = G.p[s]; E.setz(p, { extra: (z(p).extra || 0) + 1 }); log(G, s, nm(G, s) + ' has one more main action this turn.'); return 0; };
    FX.calm8 = function (G, s, o, rest, main) { return dread(G.p[s]) ? 0 : go(G, s, [{ g: { jewel: 1 } }], rest, main); };
    FX.full8 = function (G, s, o, rest, main) { return place(G, s, sites(G, function (x) { return (x.lvl < 2 || x.both) && !E.empty(x); }), { st: 'use8' }, 'Pick a camp or ruin where somebody stands. You get its goods.', rest, main); };
    FX.ladder8 = function (G, s, o, rest, main) { var R = E.rowMine(G, s).map(function (r) { return r + 1; }); return place(G, s, sites(G, function (x) { return R.indexOf(E.rowOf(G, x)) >= 0; }), { st: 'use8', deep: 1 }, 'Pick a place one row above your explorer. You get its goods.', rest, main); };
    FX.use8 = function (G, s, o, rest, main) { E.useSite(G, s, o.i, (o.deep && G.sites[o.i].lvl === 2 ? [{ fear: 1 }, { fear: 1 }] : []).concat(rest), main, ' takes the goods of '); return 1; };
    // two known ruins trade their tiles; guardians, explorers and everything else stay where they are
    function ruins(G) { return sites(G, function (x) { return x.lvl === 1; }); }
    FX.swap8 = function (G, s, o, rest, main) { var L = ruins(G); return L.length < 2 ? 0 : place(G, s, L, { st: 'swap8b' }, 'Pick the first ruin that trades places.', rest, main); };
    FX.swap8b = function (G, s, o, rest, main) { return place(G, s, ruins(G).filter(function (i) { return i !== o.i; }), { st: 'swap8c', a: o.i }, 'Pick the ruin it trades places with.', rest, main); };
    FX.swap8c = function (G, s, o, rest, main) {
      var a = G.sites[o.a], b = G.sites[o.i], t = a.tile; a.tile = b.tile; b.tile = t; log(G, s, nm(G, s) + ' lets ' + V.SITE[a.tile].name + ' and ' + V.SITE[b.tile].name + ' trade places.', { k: 'trade', site: o.a });
      return place(G, s, [o.a, o.i], { st: 'use8' }, 'Now take the goods of one of the two.', rest, main, 1);
    };
    FX.wing8 = function (G, s) { E.setz(G.p[s], { wing: 1 }); log(G, s, nm(G, s) + ' pays 1 coin for a Plane this round.'); return 0; };
    FX.kit8 = function (G, s) { E.setz(G.p[s], { kit: (z(G.p[s]).kit || 0) + 1 }); return 0; };
    FX.wheel8 = function (G, s, o, rest, main) { return go(G, s, V.X8.WHEEL[Math.min(G.round, 5) - 1], rest, main); };
    FX.tusk8 = function (G, s, o, rest, main) { for (var n = Math.min(3, E.beasts(G, s)), L = []; n > 0; n--) L.push({ or: [[{ x: 1 }], [{ g: { compass: 1 } }]] }); return go(G, s, L, rest, main); };
    FX.gauge8 = function (G, s, o, rest, main) { var P = G.p[s], n = P.play.length + P.fearTiles - (P.play.indexOf('glass-gauge') >= 0 ? 1 : 0), L = V.X8.GAUGE.filter(function (r) { return n >= r[0]; }).map(function (r) { return r[1]; }); return L.length < 2 ? go(G, s, L[0], rest, main) : choose(G, s, L, rest, main, 1); };
    FX.gold8 = function (G, s, o, rest, main) {
      var L = []; G.p.forEach(function (p) { p.helpers.forEach(function (h) { if (L.indexOf(h.id) < 0 && E.canOps(G, s, V.HELP[h.id].g)) L.push(h.id); }); });
      return choose(G, s, L.map(function (id) { return [{ st: 'name8', id: id, say: V.HELP[id].name + ' the ' + V.HELP[id].job }].concat(V.HELP[id].g); }), rest, main);
    };
    FX.name8 = function (G, s, o) { log(G, s, nm(G, s) + ' uses the gold skill of ' + o.say + '.', { k: 'help' }); return 0; };
    FX.shrine8 = function (G, s, o, rest, main) {
      var p = G.p[s], U = p.idols.map(function (d, k) { return d.used ? k : -1; }).filter(function (k) { return k >= 0; }), S = E.slotsOf(p); if (!U.length) return 0;
      if (!p.lead) U = [U.filter(function (k) { return !p.idols[k].ext; }).pop()].map(function (k) { return k == null ? U[U.length - 1] : k; });   // without a leader the shrines fill from the left: always the last one
      return choose(G, s, U.map(function (k) { var sl = p.idols[k].sl; return [{ st: 'unslot8', k: k, id: p.idols[k].id, say: V.IDOL[p.idols[k].id].name + ' out of its shrine' + (sl == null || !S[sl].v ? '' : ' worth ' + S[sl].v) }]; }), rest, main);
    };
    FX.unslot8 = function (G, s, o) { var p = G.p[s]; p.idols[o.k] = { id: p.idols[o.k].id, used: false }; log(G, s, nm(G, s) + ' takes the ' + V.IDOL[p.idols[o.k].id].name + ' out of its shrine.', { k: 'unshrine' }); return 0; };
    FX.tie8 = function () { return 0; };
    FX.pay8 = function (G, s, o, rest, main) { E.takeCard(G, s, o.r, o.off, rest, main, o.kind, o.to, o.burn, o.co); return 1; };
    H.run = function (G, s, o, rest, main) { var f = FX[o.st]; return f ? f(G, s, o, rest, main) : run1.apply(null, arguments); };
    // ---- hooks of the engine
    H.box8 = function (G) { var X = V.X8; G.items = E.shuf(G, G.items.concat(X.ITEMS)); G.arts = E.shuf(G, G.arts.concat(X.ARTS)); G.s1 = G.s1.map(function (id) { return X.SWAP[id] || id; }); G.s2 = E.shuf(G, G.s2.concat(X.S2)); };
    // the main action is done: does the turn go on?
    H.goesOn = function (G, s) { var p = G.p[s], n = z(p).extra; if (!n || p.passed || G.turn !== s) return false; E.setz(p, { extra: n - 1, on: (z(p).on || 0) + 1 }); return true; };
    H.turnOver = function (p) { if (z(p).extra || z(p).on) E.setz(p, { extra: 0, on: 0 }); };
    H.roundOver = function (p) { if (z(p).wing || z(p).kit) E.setz(p, { wing: 0, kit: 0 }); };
    H.plane = function (G, p) { return z(p).wing ? Math.min(1, G.planeCost) : G.planeCost; };
    H.beat8 = function (G, s) { var n = z(G.p[s]).kit; if (n) { G.p[s].res.tablet += n; log(G, s, nm(G, s) + ' gains ' + n + ' tablet' + (n > 1 ? 's' : '') + ' for the guardian.', { k: 'gain', g: { tablet: n } }); } };
    H.gone8 = function (G, s, id) { var c = V.CARDS[id], o = c.out, n, k; if (!o) return; for (n = o.fear; n > 0; n--) E.takeDread(G, s, 'play'); for (k in o.g || {}) G.p[s].res[k] += o.g[k]; log(G, s, c.name + ' leaves its mark: ' + nm(G, s) + ' takes ' + (o.fear > 1 ? o.fear + ' Dread cards' : 'a Dread card') + (o.g ? ' and gains ' + V.resText(o.g) : '') + '.', { k: 'fear' }); };
    // a price in any mix: how many coins may go into it
    H.mixes = function (p, id, off) { var n = Math.max(0, V.CARDS[id].cost - (off || 0)), L = []; for (var c = Math.max(0, n - p.res.compass - (p.box ? p.box.compass : 0)); c <= Math.min(n, p.res.coin); c++) L.push(c); return L; };
    H.askMix = function (G, s, id, r, off, rest, main, kind, to, burn) {
      var n = Math.max(0, V.CARDS[id].cost - (off || 0)), L = H.mixes(G.p[s], id, off); if (L.length < 2) return E.takeCard(G, s, r, off, rest, main, kind, to, burn, L[0] || 0);
      G.q = { h: 'or', seat: s, ops: rest || [], main: main, d: { why: 'mix', must: 1, id: id, opts: L.map(function (co) { return [{ st: 'pay8', r: r, off: off, kind: kind, to: to, burn: burn, co: co, n: n, say: 'pay ' + V.resText(co ? n - co ? { coin: co, compass: n - co } : { coin: co } : { compass: n }) }]; }) } };
    };
    H.tie = function (G, win) { var o = win.filter(function (i) { var p = G.p[i]; return p && [p.deck, p.hand, p.play].some(function (L) { return L.indexOf('tea-service') >= 0; }); }); return o.length ? o : win; };
    return H;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : this);
