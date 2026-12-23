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
    function setup(G, o) {
      if (G.x.x5) {
        var l = C(o.leader) || D.LEADERS[Math.floor(K.rnd(G) * 5)], all = G.tokensUp.concat(G.tokensBox).filter(function (t) { return l.tokens.indexOf(t) < 0; }), P1 = G.players[1];
        G.lead = { id: l.id, deck: [], last: null }; G.tokensUp = all.slice(0, 5); G.tokensBox = all.slice(5); P1.coins = 0; P1.tokens = l.tokens.slice(); P1.tokens.forEach(function (t) { P1.coins += C(t).coin || 0; });
        G.draft.pool = G.draft.pool.slice(0, 6); G.draft.avail = G.draft.pool.slice(0, 3); deal(G);
      }
      G.players.forEach(function (P) { if (G.x.x3) { P.marks = []; P.gifts = []; P.gods = []; P.hoard = 0; P.copy = null; } });
      if (G.x.x6 || G.x.x2) { G.box = {}; [1, 2, 3].forEach(function (a) { G.box[a] = left(G, a); }); }
      if (G.x.x6) {
        G.layout = D.LAYOUTL; G.plots = K.shuffle(G, D.PLOTS.filter(function (q) { return G.x[q.x]; }).map(function (q) { return q.id; }));
        var six = K.shuffle(G, D.EDICTS.map(function (e) { return e.id; })).slice(0, 6), sp = K.shuffle(G, D.XCARDS.filter(function (c) { return c.col === 'senate'; }).map(function (c) { return c.id; }));
        G.halls = six.map(function (id, h) { return { n: [0, 0], ed: [{ id: id, up: h % 2 ? 0 : 1 }] }; });
        G.players.forEach(function (P) { P.pieces = 12; P.plots = []; });
        [5, 5, 3].forEach(function (n, i) { G.decks[i + 1] = K.shuffle(G, G.decks[i + 1].concat(sp.splice(0, n))); });
      }
      if (G.x.x3) {
        G.gods = { deck: {}, place: [null, null, null, null, null, null], up: 0, arch: [] }; G.guard = null;
        D.FAMS.forEach(function (f) { G.gods.deck[f] = K.shuffle(G, D.GODS.filter(function (g) { return g.fam === f; }).map(function (g) { return g.id; })); });
        G.markbox = K.shuffle(G, D.FAMS.concat(D.FAMS)).slice(0, 5);
      }
    }
    // ---- the leader: a decision card says from which side he looks, and for which colours
    function deal(G) { G.lead.deck = K.shuffle(G, D.DECISIONS.map(function (q, i) { return i; })); }
    function seek(G, d) {
      var l = C(G.lead.id), L = K.available(G).sort(function (a, b) { return (d.from === 'left' ? a.x - b.x : b.x - a.x) || b.r - a.r; }), hit = null;
      d.cols.forEach(function (c) { c = c === 'own' ? l.col : c; if (hit || c === 'purple' && G.age < 3) return; hit = L.filter(function (q) { return q.id != null && C(q.id).col === c; })[0]; });
      return hit || L[0];
    }
    function leadMoves(G) { return [{ t: 'lead', d: G.lead.deck[0], i: seek(G, D.DECISIONS[G.lead.deck[0]]).i }]; }
    function lead(G, m) {
      var d = D.DECISIONS[m.d], cell = G.pyr[m.i], c = C(cell.id); G.lead.deck.shift(); if (!G.lead.deck.length) deal(G); G.lead.last = m.d;
      cell.taken = 1; G.ev.push({ t: 'build', p: 1, id: c.id, i: m.i, paid: 0, chain: false }); K.gainCard(G, 1, c, false);
      var again = !!d.sign && C(G.lead.id).signs.indexOf(d.sign) >= 0; if (again && !G.over) ev(G, 1, 'leadagain', {}); return again;
    }
    function goesOn(G, i) { var d = D.DECISIONS[i]; return !!d.sign && C(G.lead.id).signs.indexOf(d.sign) >= 0; }
    // his wonders stand from the start: only shields, coins and a token count, and their points at the end
    function leadWonder(G, id) {
      var w = G.players[1].wonders.filter(function (x) { return x.id === id; })[0], d = C(id); w.card = 'leader'; G.built++;
      K.addCoins(G, 1, d.coin || 0); if (d.steal) K.addCoins(G, 0, -d.steal); if (d.shields) march(G, 1, d.shields);
      if (d.library) { var t = K.shuffle(G, G.tokensBox)[0]; drop(G.tokensBox, t); G.players[1].tokens.push(t); K.addCoins(G, 1, C(t).coin || 0); G.ev.push({ t: 'token', p: 1, id: t }); }
    }
    // a science pair: the first bonus token on the side of his last arrow
    function leadToken(G, L) { var d = D.DECISIONS[G.lead.last == null ? G.lead.deck[0] : G.lead.last]; return d.from === 'left' ? L[0] : L[L.length - 1]; }
    // the three cards of an age that went back to the box at set-up
    function left(G, a) { return D.CARDS.filter(function (c) { return c.age === a && !c.guild && G.decks[a].indexOf(c.id) < 0; }).map(function (c) { return c.id; }); }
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
        var t = c.tk; delete c.tk; takeToken(G, p, t);
        if (typeof t === 'number') { c.up = 1; G.ev.push({ t: 'flip', i: c.i }); }
      });
    }
    function takeToken(G, p, t) {
      if (typeof t === 'number') { G.players[p].gifts.push(t); ev(G, p, 'gift', { n: t }); }
      else { G.players[p].marks.push(t); ev(G, p, 'mark', { fam: t }); G.pend.push(ask(p, 'place', { fam: t })); }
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
    // a war marker works for p, whichever side it lay on. The Assembly has its own markers: pieces, no coins
    function loot(G, p, i) { if (G.x.x6) { (i ? ['hallout', 'hallmove'] : ['hallput']).forEach(function (k) { G.pend.push(ask(p, k)); }); return { t: 'box', k: 'marker', p: p, i: i }; } var o = other(p), n = Math.min([2, 5][i], G.players[o].coins); G.players[o].coins -= n; return { t: 'loot', p: o, n: n }; }
    function markers(G) { var L = []; G.loot.forEach(function (s, q) { s.forEach(function (gone, i) { if (!gone) L.push(q + '-' + i); }); }); return L; }

    // ---- the halls
    function ctl(G, h) { var n = G.halls[h].n; return n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1; }
    function edicts(G, p) { var L = []; if (G.halls) G.halls.forEach(function (H, h) { if (ctl(G, h) === p) H.ed.forEach(function (e) { L.push(C(e.id)); }); }); return L; }
    function warHolder(G) { for (var h = 0; h < 6; h++) if (G.halls[h].ed.some(function (e) { return e.id === 'e-war'; })) return ctl(G, h); return -1; }
    // any change of pieces or edicts: hidden edicts turn up, the war edict moves the pawn, six halls win
    function change(G, fn) {
      var a = warHolder(G), was = G.halls.map(function (H, h) { return ctl(G, h); }); fn();
      G.halls.forEach(function (H, h) { H.ed.forEach(function (e) { if (!e.up && H.n[0] + H.n[1]) { e.up = 1; ev(G, 0, 'edictup', { id: e.id, h: h }); } }); var c = ctl(G, h); if (c >= 0 && c !== was[h]) ev(G, c, 'control', { h: h }); });
      var b = warHolder(G); if (a !== b) { if (a >= 0) march(G, other(a), 1); if (b >= 0 && !G.over) march(G, b, 1); }
      [0, 1].forEach(function (p) { if (G.halls.every(function (H, h) { return ctl(G, h) === p; })) K.win(G, p, 'halls'); });
    }
    function putList(G, p, L) { return G.players[p].pieces > 0 ? L.map(function (h) { return 'put:' + h; }) : []; }
    function moveList(G, p) { var L = []; G.halls.forEach(function (H, h) { if (H.n[p]) [h - 1, h + 1].forEach(function (t) { if (t >= 0 && t < 6) L.push('mv:' + h + '>' + t); }); }); return L; }
    function doHall(G, p, v) {
      var k = v.split(':'), o = other(p), t;
      if (k[0] === 'put') change(G, function () { G.players[p].pieces--; G.halls[+k[1]].n[p]++; ev(G, p, 'put', { h: +k[1] }); });
      else if (k[0] === 'out') change(G, function () { G.players[o].pieces++; G.halls[+k[1]].n[o]--; ev(G, p, 'out', { h: +k[1] }); });
      else if (k[0] === 'mv') { t = k[1].split('>'); change(G, function () { G.halls[+t[0]].n[p]--; G.halls[+t[1]].n[p]++; ev(G, p, 'move', { h: +t[1], a: +t[0] }); }); }
    }
    var ALLH = [0, 1, 2, 3, 4, 5];
    function voices(G, p) { var n = K.count(G, p, 'blue'); edicts(G, p).forEach(function (e) { n += e.voice || 0; }); return n >= 4 ? 3 : n >= 2 ? 2 : 1; }
    // a speaker or plotter joins a city (gainCard)
    function recruit(G, p, c) {
      if (c.plot) { G.pend.push(ask(p, 'plotter')); if (edicts(G, p).some(function (e) { return e.haste; })) G.bonus = 1; }
      else G.pend.push(ask(p, 'speak', { n: voices(G, p), sec: c.sec }));
    }
    function draw(G, p) {
      var two = G.plots.splice(0, 2); if (!two.length) return;
      if (two.length > 1 && !K.hasTok(G, p, 't-net')) { front(G, [ask(p, 'plotkeep', { two: two })]); return; }
      two.forEach(function (id) { G.players[p].plots.push({ id: id, card: null }); }); ev(G, p, 'plots', { n: two.length });
    }
    // someone built a card or raised a wonder: the paying edicts
    function pays(G, col) { [0, 1].forEach(function (p) { edicts(G, p).forEach(function (e) { if (e.pay === col) { K.addCoins(G, p, G.age); ev(G, p, 'edictpay', { n: G.age }); } }); }); }
    // a wonder of the Assembly acts when it is chosen; that costs no turn
    function picked(G, p, w) { var k = C(w).pick; if (!k) return; G.mid = 1; if (k === 'draw') { draw(G, p); } else G.pend.push(ask(p, k)); if (!G.pend.length) delete G.mid; }

    // ---- plots
    function plotMoves(G, p) { return G.plotted ? [] : G.players[p].plots.filter(function (q) { return q.card && !q.done; }).map(function (q) { return { t: 'plot', id: q.id }; }); }
    function prepMoves(G, p, i) { return G.players[p].plots.filter(function (q) { return !q.card && !q.done; }).map(function (q) { return { t: 'prep', i: i, id: q.id }; }); }
    function prep(G, p, i, id) { var q = G.players[p].plots.filter(function (x) { return x.id === id; })[0]; if (!q || q.card || q.done) throw new Error('bad plot'); q.card = G.pyr[i].id; G.pyr[i].taken = 1; ev(G, p, 'prep', { i: i }); }
    function trigger(G, p, id) { var q = G.players[p].plots.filter(function (x) { return x.id === id; })[0]; if (!q || q.done) throw new Error('bad plot'); q.done = 1; ev(G, p, 'plot', { id: id }); run(G, p, C(id).go); }
    // instant steps happen now, the others become questions in order
    function run(G, p, go) {
      var P = G.players[p], O = G.players[other(p)], n, q = [];
      go.forEach(function (k) {
        if (k === 'squeeze') { n = Math.ceil(O.coins / 2); O.coins -= n; P.coins += n; ev(G, p, 'squeeze', { n: n }); }
        else if (k === 'skim') { n = 12 - P.pieces; P.coins += n; var m = Math.min(12 - O.pieces, O.coins); O.coins -= m; ev(G, p, 'skim', { n: n, m: m }); }
        else if (k === 'shield2') K.milMove(G, p, 2);
        else if (k === 'spies') { if (G.tokensBox.length) q.push({ type: 'token', pl: p, from: 'lib', list: G.tokensBox.slice() }); }
        else q.push(ask(p, k));
      });
      if (!G.over) front(G, q);
    }
    // after a plot, or a wonder chosen in the draft, the player still has his turn
    function midway(G) { if (!G.mid) { delete G.plotted; return false; } delete G.mid; if (G.phase === 'draft' || G.pyr.some(function (c) { return !c.taken; })) return true; delete G.plotted; return false; }

    // ---- the questions. o(G, q) lists the answers (none: the question is dropped), f(G, q, v) does it
    var cardsBy = function (G, p, cols) { return G.players[p].cards.filter(function (id) { return cols.indexOf(C(id).col) >= 0; }); };
    var Q = {
      place: { o: function (G, q) { var L = [], two = G.gods.deck[q.fam].slice(0, 2); two.forEach(function (id) { G.gods.place.forEach(function (x, i) { if (!x) L.push(id + '@' + i); }); }); return L; },
        f: function (G, q, v) { v = v.split('@'); drop(G.gods.deck[q.fam], v[0]); G.gods.place[+v[1]] = v[0]; ev(G, q.pl, 'placed', { g: +v[1], fam: q.fam }); } },
      copy: { o: function (G, q) { return cardsBy(G, other(q.pl), ['green']); }, f: function (G, q, v) { G.players[q.pl].copy = v; ev(G, q.pl, 'copy', { id: v }); K.checkSci(G, q.pl, C(v).sci); } },
      take: { o: function (G, q) { return cardsBy(G, other(q.pl), ['brown', 'grey']); }, f: function (G, q, v) { drop(G.players[other(q.pl)].cards, v); G.players[q.pl].cards.push(v); ev(G, q.pl, 'take', { id: v }); } },
      sweep: { o: function (G) { return G.pyr.filter(function (c) { return !c.taken; }).map(function (c) { return c.i; }); }, f: function (G, q, v) { var t = G.pyr[v].tk; throwOut(G, q.pl, v); if (t != null) takeToken(G, q.pl, t); } },   // the token on it is yours (publisher's erratum)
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
      speak: { o: function (G, q) { var L = putList(G, q.pl, D.SECT[q.sec]).concat(moveList(G, q.pl)); return L.length ? L.concat('stop') : []; }, f: function (G, q, v) { if (v === 'stop') return; doHall(G, q.pl, v); if (q.n > 1 && !G.over) front(G, [ask(q.pl, 'speak', { n: q.n - 1, sec: q.sec })]); } },
      hallput: { o: function (G, q) { var L = putList(G, q.pl, ALLH); return L.length ? L.concat('stop') : []; }, f: function (G, q, v) { if (v !== 'stop') doHall(G, q.pl, v); } },   // placing and moving are never a must (publisher's FAQ)
      hallout: { o: function (G, q) { return ALLH.filter(function (h) { return G.halls[h].n[other(q.pl)]; }).map(function (h) { return 'out:' + h; }); }, f: function (G, q, v) { doHall(G, q.pl, v); } },
      hallmove: { o: function (G, q) { var L = moveList(G, q.pl); return L.length ? L.concat('stop') : []; }, f: function (G, q, v) { if (v !== 'stop') doHall(G, q.pl, v); } },
      plotter: { o: function (G, q) { return (G.players[q.pl].pieces ? ['hall'] : []).concat(G.plots.length ? ['plot'] : []); }, f: function (G, q, v) { if (v === 'plot') draw(G, q.pl); else front(G, [ask(q.pl, 'hallput')]); } },
      plotkeep: { o: function (G, q) { return [q.two[0] + '@top', q.two[0] + '@bottom', q.two[1] + '@top', q.two[1] + '@bottom']; },
        f: function (G, q, v) { v = v.split('@'); var rest = q.two[q.two[0] === v[0] ? 1 : 0]; G.players[q.pl].plots.push({ id: v[0], card: null }); if (v[1] === 'top') G.plots.unshift(rest); else G.plots.push(rest); ev(G, q.pl, 'plots', { n: 1 }); } },
      plotnow: { o: function (G, q) { var L = G.players[q.pl].plots.filter(function (x) { return !x.card && !x.done; }).map(function (x) { return x.id; }); return L.length ? L.concat('stop') : []; }, f: function (G, q, v) { if (v !== 'stop') trigger(G, q.pl, v); } },
      burnblue: burn('blue'), burnyellow: burn('yellow'),
      lock: { o: function (G, q) { return G.tokensUp.concat(G.players[other(q.pl)].tokens, G.tokensBox); }, f: function (G, q, v) { var open = !drop(G.tokensBox, v); drop(G.tokensUp, v); drop(G.players[other(q.pl)].tokens, v); (G.locked = G.locked || []).push(v); ev(G, q.pl, 'lock', open ? { id: v } : {}); } },
      back: { o: function (G) { return G.pyr.filter(function (c) { return !c.taken && c.r === 0 && c.id != null && C(c.id).col !== 'senate'; }).map(function (c) { return c.i; }); }, f: function (G, q, v) { var c = G.pyr[v]; c.taken = 1; ev(G, q.pl, 'free', { id: c.id, i: v }); K.gainCard(G, q.pl, C(c.id), false); } },
      raid: { o: function (G) { var L = []; for (var a = 1; a <= G.age; a++) L = L.concat(G.box[a]); return L; }, f: function (G, q, v) { [1, 2, 3].forEach(function (a) { drop(G.box[a], v); }); ev(G, q.pl, 'free', { id: v }); K.gainCard(G, q.pl, C(v), false); } },
      lots: { o: function (G) { return G.box[G.age].slice(); }, f: function (G, q, v) { drop(G.box[G.age], v); front(G, [ask(q.pl, 'lotsout')]); ev(G, q.pl, 'free', { id: v }); K.gainCard(G, q.pl, C(v), false); } },
      lotsout: { o: function (G) { return G.box[G.age].slice(); }, f: function (G, q, v) { var L = G.box[G.age], o = other(q.pl); drop(L, v); G.discard.push(v); ev(G, q.pl, 'sweep', { id: v }); if (L.length) { var last = L.pop(); ev(G, o, 'free', { id: last }); K.gainCard(G, o, C(last), false); } } },
      echo: { o: function (G) { var L = []; G.players.forEach(function (P) { P.plots.forEach(function (x) { if (x.done && x.id !== 'p-echo') L.push(x.id); }); }); return L; }, f: function (G, q, v) { ev(G, q.pl, 'echo', { id: v }); run(G, q.pl, C(v).go); } },
      uproar: { o: function (G) { return G.pyr.filter(function (c) { return !c.taken && !K.covered(G, c); }).map(function (c) { return c.i; }); }, f: function (G, q, v) { uproar(G, q.pl, v); } },
      uproar2: { o: function (G, q) { var L = Q.uproar.o(G, q); return L.length ? L.concat('stop') : []; }, f: function (G, q, v) { if (v !== 'stop') uproar(G, q.pl, v); } },
      swap: { o: function (G, q) { return cardsBy(G, other(q.pl), ['blue', 'green']).filter(function (id) { return cardsBy(G, q.pl, [C(id).col]).length; }); }, f: function (G, q, v) { front(G, [ask(q.pl, 'swapgive', { get: v })]); } },
      swapgive: { o: function (G, q) { return cardsBy(G, q.pl, [C(q.get).col]); }, f: function (G, q, v) {
        var o = other(q.pl), A = G.players[q.pl], B = G.players[o]; drop(A.cards, v); drop(B.cards, q.get); A.cards.push(q.get); B.cards.push(v); ev(G, q.pl, 'swap', { id: q.get, give: v }); if (A.copy === q.get) A.copy = null; if (B.copy === v) B.copy = null;
        if (C(v).sci) { var six = [q.pl, o].filter(function (p) { return Object.keys(K.sciCounts(G, p)).length >= 6; }); if (six.length > 1) { G.over = true; G.winner = -1; G.reason = 'draw'; G.ev.push({ t: 'end', winner: -1, reason: 'draw' }); return; } K.checkSci(G, q.pl, C(q.get).sci); if (!G.over) K.checkSci(G, o, C(v).sci); } } },
      edict: { o: function (G) { var L = []; G.halls.forEach(function (H) { H.ed.forEach(function (e) { L.push(e.id); }); }); return L; }, f: function (G, q, v) { front(G, [ask(q.pl, 'edictto', { ed: v })]); } },
      edictto: { o: function (G, q) { return ALLH.filter(function (h) { return !G.halls[h].ed.some(function (e) { return e.id === q.ed; }); }).map(function (h) { return 'to:' + h; }); }, f: function (G, q, v) { change(G, function () { var x; G.halls.forEach(function (H) { H.ed = H.ed.filter(function (e) { if (e.id !== q.ed) return true; x = e; return false; }); }); G.halls[+v.slice(3)].ed.push(x); ev(G, q.pl, 'edictmove', { h: +v.slice(3) }); }); } },
      wreck: { o: function (G, q) { return K.builtWonders(G, other(q.pl)).map(function (w) { return w.id; }); }, f: function (G, q, v) { var L = G.players[other(q.pl)].wonders; for (var i = 0; i < L.length; i++) if (L[i].id === v) { G.discard.push(L[i].card); L.splice(i, 1); G.built--; break; } ev(G, q.pl, 'wreck', { w: v }); } },
      order: { o: function (G, q) { var L = G.gods.deck[q.fam]; return L.length > 1 ? L.slice() : []; }, f: function (G, q, v) { drop(G.gods.deck[q.fam], v); G.gods.deck[q.fam].unshift(v); } }
    };
    function burn(col) { return { o: function (G, q) { return cardsBy(G, other(q.pl), [col]); }, f: function (G, q, v) { var o = other(q.pl); drop(G.players[o].cards, v); G.discard.push(v); G.ev.push({ t: 'destroy', p: o, id: v }); } }; }
    // Upheaval is the one effect after which freed cards turn at once, tokens on them included
    function uproar(G, p, i) { throwOut(G, p, i); var n = G.pend.length; flip(G, p); front(G, G.pend.splice(n)); }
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
      if (G.lead && p === 1 && C(G.lead.id).late && G.age === 3 && G.pyr.every(function (c) { return c.taken; })) { s.leader = C(G.lead.id).late; s.total += s.leader; }
      if (G.halls) { s.halls = 0; G.halls.forEach(function (H, h) { if (ctl(G, h) === p) s.halls += D.HALLVP[h]; }); s.total += s.halls; }
    }
    function linked(G, p, c) {
      if (c.shrine && G.players[p].marks.indexOf(c.shrine) >= 0) return true;
      return edicts(G, p).some(function (e) { return e.links; }) && !!(c.from && K.ownsSym(G, other(p), c.from) || c.shrine && G.players[other(p)].marks.indexOf(c.shrine) >= 0);
    }
    // price changes of the halls: resources left out, cheaper goods, better sales, and the price of a speaker or plotter
    function cut(G, p, kind) { var n = 0; edicts(G, p).forEach(function (e) { if (e.cut === kind) n++; }); return n; }
    function price(G, p, r, n) { edicts(G, p).forEach(function (e) { if (e.cheap && e.cheap.indexOf(r) >= 0) n = Math.max(1, n - 1); }); return n; }
    function sells(G, p) { var n = 0; edicts(G, p).forEach(function (e) { n += e.sell || 0; }); return n; }
    function fee(G, p) { return K.hasTok(G, p, 't-purse') ? 0 : K.count(G, p, 'senate'); }
    // what the pieces of a box are worth to a computer player, beyond their points (W: his weights)
    function worth(G, p, W) {
      var P = G.players[p], v = 0;
      if (G.x.x3) {
        v += W.god * P.gods.length + 0.4 * P.hoard + 1.8 * P.marks.length; P.gifts.forEach(function (n) { v += 0.7 * n; });
        G.gods.place.forEach(function (id, i) { if (id) v += 0.12 * (D.PLACES[i][1 - p] - D.PLACES[i][p]); });
        if (G.guard != null) { var g = p ? -G.guard : G.guard, d = p ? -G.mil : G.mil; v += g < d ? 2 : -1; }
        K.builtWonders(G, p).forEach(function (w) { if (C(w.id).godcut) v += 3; });
      }
      if (G.lead) { var dm = p ? -G.mil : G.mil, n = Object.keys(K.sciCounts(G, p)).length; v += W.lone * dm + (dm >= 6 ? 6 : 0) + (dm >= 7 ? 10 : 0) + 1.5 * n + (n >= 4 ? 5 : 0); }
      if (G.halls) {
        var held = 0, left6 = G.pyr.filter(function (c) { return !c.taken; }).length; G.halls.forEach(function (H, h) { if (ctl(G, h) === p) { held++; v += W.edict * H.ed.length * (4 - G.age) / 2; } v += 0.3 * H.n[p]; });
        v += W.steps * (p ? -G.mil : G.mil);   // the war markers of this box give hall actions
        v += (held >= 4 ? 5 : 0) + (held >= 5 ? 25 : 0); P.plots.forEach(function (q) { if (!q.done) v += G.age === 3 && left6 < 4 ? 0 : q.card ? W.ready : W.plot; }); if (K.hasTok(G, p, 't-purse')) v += 2;
      }
      return v;
    }
    // a fair guess of what is hidden, for the computer players
    function mask(G) {
      if (G.lead) deal(G);
      if (G.plots) { G.plots = K.shuffle(G, G.plots); }
      if (G.box) { var seen = {}; G.pyr.forEach(function (c) { if (c.id) seen[c.id] = 1; }); G.discard.forEach(function (id) { seen[id] = 1; }); G.players.forEach(function (P) { P.cards.forEach(function (id) { seen[id] = 1; }); }); [1, 2, 3].forEach(function (a) { var n = G.box[a].length, L = K.shuffle(G, D.CARDS.filter(function (c) { return c.age === a && !c.guild && !seen[c.id]; }).map(function (c) { return c.id; })); G.box[a] = L.slice(0, n); }); }
      if (G.gods) D.FAMS.forEach(function (f) { G.gods.deck[f] = K.shuffle(G, G.gods.deck[f]); }); }
    function check(G, see, e) {
      if (G.gods) { var n = 0, on = {}; D.FAMS.forEach(function (f) { G.gods.deck[f].forEach(function (id) { n++; on[id] = (on[id] || 0) + 1; }); }); G.gods.place.concat(G.players[0].gods, G.players[1].gods).forEach(function (id) { if (id && id !== 'd-door') { n++; on[id] = (on[id] || 0) + 1; } });
        if (n !== 15 || Object.keys(on).length !== 15) e.push('gods ' + n); if (G.players.some(function (P) { return P.hoard < 0; })) e.push('neg hoard'); }
      if (G.halls) {
        [0, 1].forEach(function (p) { var k = G.players[p].pieces; G.halls.forEach(function (H) { k += H.n[p]; if (H.n[p] < 0) e.push('neg pieces'); }); if (k !== 12) e.push('pieces ' + k); });
        var ids = {}, all = G.plots.concat(G.players[0].plots.map(function (q) { return q.id; }), G.players[1].plots.map(function (q) { return q.id; })); G.pend.forEach(function (q) { if (q.two) all = all.concat(q.two); }); all.forEach(function (id) { ids[id] = 1; }); var want = D.PLOTS.filter(function (q) { return G.x[q.x]; }).length; if (all.length !== want || Object.keys(ids).length !== want) e.push('plots ' + all.length);
        G.players.forEach(function (P) { P.plots.forEach(function (q) { if (q.card) see(q.card, 'plot'); }); }); if (G.halls.reduce(function (n, H) { return n + H.ed.length; }, 0) !== 6) e.push('edicts');
      }
    }
    return { goesOn: goesOn, leadMoves: leadMoves, lead: lead, leadWonder: leadWonder, leadToken: leadToken, setup: setup, age3: age3, laid: laid, flip: flip, godPrice: godPrice, godMoves: godMoves, callGod: callGod, march: march, Q: Q, sci: sci, score: score, linked: linked, worth: worth, mask: mask, check: check, ask: ask, front: front, idle: idle, ctl: ctl, edicts: edicts, voices: voices, change: change, recruit: recruit, pays: pays, picked: picked, plotMoves: plotMoves, prepMoves: prepMoves, prep: prep, trigger: trigger, midway: midway, cut: cut, price: price, sells: sells, fee: fee };
  };
  if (typeof module !== 'undefined') module.exports = D;
})();
