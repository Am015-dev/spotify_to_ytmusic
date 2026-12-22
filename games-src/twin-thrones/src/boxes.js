// Twin Thrones add-on boxes: their rules. engine.js calls in here only when a box is on (G.x). Every choice of a box is one question: pend {type:'ask', k, pl}, answered by {t:'ans', v}. (FLAG: G.x)
(function () {
  var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./boxes-data.js') : TT;
  var C = function (id) { return D.BYID[id]; };
  // K: the functions of the engine that the boxes build on
  D.boxRules = function (K) {
    var other = K.other;
    function ev(G, p, k, o) { var e = { t: 'box', k: k, p: p }; for (var i in o) e[i] = o[i]; G.ev.push(e); }
    function ask(p, k, o) { var q = { type: 'ask', k: k, pl: p }; for (var i in o) q[i] = o[i]; return q; }
    function front(G, list) { G.pend.splice.apply(G.pend, [0, 0].concat(list)); }
    function drop(L, v) { var i = L.indexOf(v); if (i >= 0) L.splice(i, 1); return i >= 0; }
    function idle(G, p) { return G.players[p].wonders.filter(function (w) { return !w.card && !w.out; }); }
    function has(G, p, id) { return G.players[p].gods.indexOf(id) >= 0; }

    // ---- set-up
    function setup(G) {
      G.players.forEach(function (P) { if (G.x.x3) { P.marks = []; P.gifts = []; P.gods = []; P.hoard = 0; P.copy = null; } });
      if (G.x.x3) {
        G.gods = { deck: {}, place: [null, null, null, null, null, null], up: 0, arch: [] }; G.guard = null;
        D.FAMS.forEach(function (f) { G.gods.deck[f] = K.shuffle(G, D.GODS.filter(function (g) { return g.fam === f; }).map(function (g) { return g.id; })); });
        G.markbox = K.shuffle(G, D.FAMS.concat(D.FAMS)).slice(0, 5);
      }
    }
    function age3(G) { return K.shuffle(G, D.XCARDS.filter(function (c) { return c.shrine; }).map(function (c) { return c.id; })).slice(0, 3); }
    // tokens that lie on face-down cards, and the gods that turn up when Age II is laid
    function laid(G, a) {
      if (!G.x.x3) return;
      var at = D.MARKAT[G.x.x6 ? 'large' : 'small'][a], what = a === 1 ? G.markbox : a === 2 ? K.shuffle(G, D.GIFTS) : [];
      (at || []).forEach(function (i, n) { G.pyr[i].tk = what[n]; });
      if (a === 1) delete G.markbox;
      if (a === 2) { G.gods.up = 1; var e = G.gods.place.indexOf(null); if (e >= 0) G.gods.place[e] = 'd-door'; if (G.gods.place.indexOf('d-archivist') >= 0) archive(G); }
    }
    function archive(G) { if (!G.gods.arch.length) { G.gods.arch = K.shuffle(G, G.tokensBox).slice(0, 2); G.gods.arch.forEach(function (t) { drop(G.tokensBox, t); }); } }
    function unarchive(G) { G.tokensBox = G.tokensBox.concat(G.gods.arch); G.gods.arch = []; }
    // end of a turn: a token on a freed card is taken first, then the card is turned
    function flip(G, p) {
      G.pyr.forEach(function (c) {
        if (c.up || c.taken || K.covered(G, c)) return;
        if (c.tk == null) { c.up = 1; G.ev.push({ t: 'flip', i: c.i }); return; }
        var t = c.tk; delete c.tk;
        if (typeof t === 'number') { G.players[p].gifts.push(t); ev(G, p, 'gift', { n: t }); c.up = 1; G.ev.push({ t: 'flip', i: c.i }); }
        else { G.players[p].marks.push(t); ev(G, p, 'mark', { fam: t }); G.pend.push(ask(p, 'place', { fam: t })); }
      });
    }

    // ---- calling a god
    function godPrice(G, p, i) {
      var id = G.gods.place[i]; if (!id) return null;
      var n = D.PLACES[i][p] * (C(id).door ? 2 : 1); K.builtWonders(G, p).forEach(function (w) { n -= C(w.id).godcut || 0; }); return Math.max(0, n);
    }
    // the ways to pay: every set of gifts of which none is wasted
    function godMoves(G, p) {
      var M = []; if (!G.gods || !G.gods.up) return M;
      G.gods.place.forEach(function (id, i) {
        if (!id) return; var n = godPrice(G, p, i), L = G.players[p].gifts;
        for (var b = 0; b < 1 << L.length; b++) {
          var use = L.filter(function (x, k) { return b >> k & 1; }), sum = use.reduce(function (s, x) { return s + x; }, 0);
          if (use.some(function (x) { return sum - x >= n; }) || n - sum > K.purse(G, p)) continue;
          M.push(use.length ? { t: 'god', g: i, use: use } : { t: 'god', g: i });
        }
      });
      return M;
    }
    function callGod(G, p, m) {
      var id = G.gods.place[m.g], n = godPrice(G, p, m.g), use = m.use || []; if (!id) throw new Error('no god');
      use.forEach(function (x) { if (!drop(G.players[p].gifts, x)) throw new Error('no gift'); n -= x; }); n = Math.max(0, n);
      if (n > K.purse(G, p)) throw new Error('cannot afford'); K.spend(G, p, n); G.gods.place[m.g] = null; ev(G, p, 'god', { id: id, g: m.g, paid: n, use: use }); godFx(G, p, id);
    }
    function godFx(G, p, id) {
      var d = C(id), P = G.players[p], q = []; P.gods.push(id);
      if (d.coin) K.addCoins(G, p, d.coin); if (d.hoard) P.hoard += d.hoard;
      if (d.shields) K.milMove(G, p, d.shields);
      if (d.sci && !G.over) K.checkSci(G, p, d.sci);
      if (d.arch) { archive(G); var L = G.gods.arch.slice(); unarchive(G); if (L.length) q.push({ type: 'token', pl: p, from: 'lib', list: L }); }
      if (d.revive && G.discard.length) q.push({ type: 'revive', pl: p });
      (d.ask || []).forEach(function (k) { q.push(ask(p, k)); });
      if (!G.over) front(G, q);
    }
    // gods shown by the Door or the Playhouse; the Archivist brings his two tokens
    function show(G, ids) { if (ids.indexOf('d-archivist') >= 0) archive(G); return ids; }
    function free(G, p, id) { D.FAMS.forEach(function (f) { drop(G.gods.deck[f], id); }); if (id !== 'd-archivist' && G.gods.place.indexOf('d-archivist') < 0) unarchive(G); ev(G, p, 'god', { id: id, paid: 0, free: 1 }); godFx(G, p, id); }

    // ---- the war pawn, one step at a time: barrier, siege craft, war markers
    function march(G, p, n) {
      var dir = p === 0 ? 1 : -1, o = other(p), e = { t: 'mil', p: p, n: 0 }, lost = 0, loots = []; G.ev.push(e);
      for (var s = 0; s < n && Math.abs(G.mil + dir) <= 9; s++) {
        if (G.guard != null && G.guard === G.mil + dir) { G.guard = null; ev(G, p, 'held', {}); break; }
        G.mil += dir; e.n++; var d = G.mil * dir;
        if (K.hasTok(G, p, 't-siege') && G.players[o].coins > 0) { G.players[o].coins--; lost++; }
        [3, 6].forEach(function (z, i) { if (d >= z && !G.loot[p][i]) { G.loot[p][i] = 1; var c = loot(G, p, i); if (c) loots.push(c); } });
      }
      if (!e.n) G.ev.splice(G.ev.indexOf(e), 1);
      if (lost) ev(G, p, 'siege', { n: lost }); loots.forEach(function (x) { G.ev.push(x); });
      if (G.mil * dir >= 9) K.win(G, p, 'military');
    }
    // a war marker works for p, whichever side it lay on
    function loot(G, p, i) { var o = other(p), n = Math.min([2, 5][i], G.players[o].coins); G.players[o].coins -= n; return { t: 'loot', p: o, n: n }; }
    function markers(G) { var L = []; G.loot.forEach(function (s, q) { s.forEach(function (gone, i) { if (!gone) L.push(q + '-' + i); }); }); return L; }

    // ---- the questions. o(G, q) lists the answers (none: the question is dropped), f(G, q, v) does it
    var cardsBy = function (G, p, cols) { return G.players[p].cards.filter(function (id) { return cols.indexOf(C(id).col) >= 0; }); };
    var Q = {
      place: { o: function (G, q) { var L = [], two = G.gods.deck[q.fam].slice(0, 2); two.forEach(function (id) { G.gods.place.forEach(function (x, i) { if (!x) L.push(id + '@' + i); }); }); return L; },
        f: function (G, q, v) { v = v.split('@'); drop(G.gods.deck[q.fam], v[0]); G.gods.place[+v[1]] = v[0]; ev(G, q.pl, 'placed', { g: +v[1], fam: q.fam }); } },
      copy: { o: function (G, q) { return cardsBy(G, other(q.pl), ['green']); }, f: function (G, q, v) { G.players[q.pl].copy = v; ev(G, q.pl, 'copy', { id: v }); K.checkSci(G, q.pl, C(v).sci); } },
      take: { o: function (G, q) { return cardsBy(G, other(q.pl), ['brown', 'grey']); }, f: function (G, q, v) { drop(G.players[other(q.pl)].cards, v); G.players[q.pl].cards.push(v); ev(G, q.pl, 'take', { id: v }); } },
      sweep: { o: function (G) { return G.pyr.filter(function (c) { return !c.taken; }).map(function (c) { return c.i; }); }, f: function (G, q, v) { throwOut(G, q.pl, v); } },
      unmake: { o: function (G) { var L = []; [0, 1].forEach(function (p) { K.builtWonders(G, p).forEach(function (w) { L.push(w.id); }); }); return L; },
        f: function (G, q, v) { [0, 1].forEach(function (p) { G.players[p].wonders.forEach(function (w) { if (w.id !== v) return; G.discard.push(w.card); w.card = null; G.built--; ev(G, q.pl, 'unmake', { w: v, of: p }); }); }); } },
      mend: { o: function (G, q) { return G.discard.length && G.built < K.cap(G) ? idle(G, q.pl).map(function (w) { return w.id; }) : []; }, f: function (G, q, v) { front(G, [ask(q.pl, 'mendcard', { w: v })]); } },
      mendcard: { o: function (G) { return G.discard.slice(); }, f: function (G, q, v) { drop(G.discard, v); if (K.raise(G, q.pl, q.w, v, 0)) G.again = true; } },
      claim: { o: function (G, q) { return idle(G, other(q.pl)).map(function (w) { return w.id; }); }, f: function (G, q, v) { claim(G, q.pl, v); } },
      guard: { o: function () { var L = []; for (var i = -9; i <= 9; i++) L.push(i); return L; }, f: function (G, q, v) { G.guard = v; ev(G, q.pl, 'guard', { at: v }); } },
      lootout: { o: markers, f: function (G, q, v) { v = v.split('-'); G.loot[+v[0]][+v[1]] = 1; ev(G, q.pl, 'lootout', { i: +v[1] }); } },
      lootuse: { o: markers, f: function (G, q, v) { v = v.split('-'); G.loot[+v[0]][+v[1]] = 1; var e = loot(G, q.pl, +v[1]); if (e) G.ev.push(e); } },
      door: { o: function (G) { return show(G, D.FAMS.map(function (f) { return G.gods.deck[f][0]; }).filter(Boolean)); }, f: function (G, q, v) { free(G, q.pl, v); } },
      family: { o: function (G) { return D.FAMS.filter(function (f) { return G.gods.deck[f].length; }); }, f: function (G, q, v) { front(G, [ask(q.pl, 'house', { fam: v })]); } },
      house: { o: function (G, q) { return show(G, G.gods.deck[q.fam].slice()); }, f: function (G, q, v) { front(G, [ask(q.pl, 'order', { fam: q.fam })]); free(G, q.pl, v); } },
      order: { o: function (G, q) { var L = G.gods.deck[q.fam]; return L.length > 1 ? L.slice() : []; }, f: function (G, q, v) { drop(G.gods.deck[q.fam], v); G.gods.deck[q.fam].unshift(v); } }
    };
    function throwOut(G, p, i) { var c = G.pyr[i]; c.taken = 1; delete c.tk; if (c.id != null) G.discard.push(c.id); ev(G, p, 'sweep', { id: c.up ? c.id : null, i: i }); }
    function claim(G, p, id) { var o = other(p), L = G.players[o].wonders; for (var i = 0; i < L.length; i++) if (L[i].id === id) { G.players[p].wonders.push(L.splice(i, 1)[0]); break; } ev(G, p, 'claim', { w: id }); }

    // ---- what the boxes add to the counts
    function sci(G, p, m) {
      var P = G.players[p], a = function (s) { m[s] = (m[s] || 0) + 1; }; if (!P.gods) return;
      if (has(G, p, 'd-star')) a('law'); if (P.copy && G.players[other(p)].cards.indexOf(P.copy) >= 0) a(C(P.copy).sci);
    }
    function score(G, p, s) {
      var P = G.players[p];
      if (G.x.x3) { s.gods = P.hoard; P.gods.forEach(function (id) { s.gods += C(id).vp || 0; }); s.guild += D.SHRINEVP[P.cards.filter(function (id) { return C(id).shrine; }).length]; if (K.hasTok(G, p, 't-rite')) s.token += 2 * (P.marks.length + P.gifts.length); s.total += s.gods; }
    }
    function linked(G, p, c) { return !!(c.shrine && G.players[p].marks.indexOf(c.shrine) >= 0); }
    // what the pieces of a box are worth to a computer player, beyond their points (W: his weights)
    function worth(G, p, W) {
      var P = G.players[p], v = 0;
      if (G.x.x3) {
        v += W.god * P.gods.length + 0.4 * P.hoard + 1.8 * P.marks.length; P.gifts.forEach(function (n) { v += 0.7 * n; });
        G.gods.place.forEach(function (id, i) { if (id) v += 0.12 * (D.PLACES[i][1 - p] - D.PLACES[i][p]); });
        if (G.guard != null) { var g = p ? -G.guard : G.guard, d = p ? -G.mil : G.mil; v += g < d ? 2 : -1; }
        K.builtWonders(G, p).forEach(function (w) { if (C(w.id).godcut) v += 3; });
      }
      return v;
    }
    // a fair guess of what is hidden, for the computer players
    function mask(G) { if (G.gods) D.FAMS.forEach(function (f) { G.gods.deck[f] = K.shuffle(G, G.gods.deck[f]); }); }
    function check(G, see, e) {
      if (G.gods) { var n = 0, on = {}; D.FAMS.forEach(function (f) { G.gods.deck[f].forEach(function (id) { n++; on[id] = (on[id] || 0) + 1; }); }); G.gods.place.concat(G.players[0].gods, G.players[1].gods).forEach(function (id) { if (id && id !== 'd-door') { n++; on[id] = (on[id] || 0) + 1; } });
        if (n !== 15 || Object.keys(on).length !== 15) e.push('gods ' + n); if (G.players.some(function (P) { return P.hoard < 0; })) e.push('neg hoard'); }
    }
    return { setup: setup, age3: age3, laid: laid, flip: flip, godPrice: godPrice, godMoves: godMoves, callGod: callGod, march: march, Q: Q, sci: sci, score: score, linked: linked, worth: worth, mask: mask, check: check, ask: ask, front: front, idle: idle };
  };
  if (typeof module !== 'undefined') module.exports = D;
})();
