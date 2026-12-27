/* Vinegrave computer explorers. A turn = any free actions + one main action: think() tries the useful chains and scores the table afterwards with value().
   value = points now + what goods, cards, helpers and markers are still worth with the rounds left. Styles shift the weights: scholar, explorer, collector.
   VAI.choose(G, level) -> move · VAI.plan(G, s) -> what this seat means to do this round (used for the Hint and to read a rival; it is as good as a Normal player, not better) */
(function (root) {
  var VG = (typeof module !== 'undefined' && module.exports) ? require('./engine.js') : root.VG, V = VG.V;
  // goods in points (early, last round), cards, helpers, markers
  var W0 = { coin: 0.74, compass: 1.2, tablet: 1.05, arrow: 1.93, jewel: 2.9, end: 0.77, card: 0.7, hand: 0.75, draw: 0.81, ex: 1.5, help: 1.3, boon: 0.87, climb: 0.74, book: 0.5, dread: 0.3, guard: 1.1, idol: 0.84, tile: 0.25 };   // tuned by self-play, 22 Dec
  var STYLE = { mixed: {}, research: { climb: 0.87, book: 0.66, tile: 0.5, guardVP: -0.8, cardVP: -0.4 }, explore: { guardVP: 1.6, foundVP: 1.6, compass: 1.28, climb: 0.78 }, cards: { cardVP: 0.6, card: 0.75, coin: 0.77 } };
  // the price of the climb so far, along the cheapest way: how much a marker's place has cost, so half a climb is worth something before its points come
  var PR = { coin: 0.9, compass: 1, tablet: 1.3, arrow: 2, jewel: 3, idol: 4 }, SUNKS = {};
  function sunk(G) { var key = (G.side || 1) + (G.track || ''); if (SUNKS[key]) return SUNKS[key]; var B = V.bd(G), S = SUNKS[key] = [0]; for (var r = 1; r <= B.TOP; r++) S[r] = S[r - 1] + (r === B.skip ? 0 : Math.min.apply(null, B.TRACK[r].sp.map(function (x) { var c = 0; for (var k in x.c) c += PR[k] * x.c[k]; return c + (x.tr || []).length * 0.8 + (x.use ? 0.8 : 0); }))); return S; }
  function opVal(ops, w) {
    var v = 0; (ops || []).forEach(function (o) {
      if (o.per) v += 1.4 * w[Object.keys(o.g)[0]]; else if (o.g) for (var k in o.g) v += w[k] * o.g[k];
      if (o.p) for (var k2 in o.p) v -= w[k2] * o.p[k2];
      if (o.pt) v -= 0.8; if (o.d) v += w.draw * o.d; if (o.x) v += w.dread; if (o.u) v += (o.u.length ? opVal(o.u, w) : 0) - 0.8; if (o.tv) v += 0.7 * o.tv.length; if (o.r) v += 2.6; if (o.rd) v += 0.8 * w[Object.keys(o.rd)[0]] * o.rd[Object.keys(o.rd)[0]]; if (o.b) v += 0.55 * Math.min(4, o.o) + (o.top ? 0.3 : 0) + (o.to ? 0.9 : 0); if (o.end) v -= 0.8; if (o.look) v += w.draw * (o.look > 2 ? 1.6 : o.look > 1 ? 1.35 : 1); if (o.peek) v += o.peek === 2 ? 5.6 : 3; if (o.dug) v += 2.4; if (o.res) v += 2.6; if (o.fear) v -= 1.1;
      if (o.fd) v += o.tw ? 4.4 : 1.2; if (o.mv != null) v += 2 + o.mv * 0.5; if (o.act) v += o.act > 1 ? 4.6 : o.l ? 3.2 : 2.4; if (o.own) v += 2.8; if (o.go) v += 1 + 0.8 * o.go.length + (o.cp || 0) * 0.6; if (o.bk) v += 1.3; if (o.wild) v += 0.7; if (o.brave) v += 0.6; if (o.cr) v += 3; if (o.off) v += 2.2; if (o.sw) v += 1; if (o.beat) v += 2.4; if (o.up) v += 1.2; if (o.rf) v += 0.9 * o.rf; if (o.use) v += o.use === 'g' ? 1.7 : 1.1;
      if (o.val) v += o.val; if (o.xr) v += 0.15; if (o.gr) v += 0.9; if (o.gx) v -= 1; if (o.unset) v -= 1; if (o.net) v += 0.7; if (o.rider) v += 0.4; if (o.pick) v += 1.7; if (o.aid) v += 1.5; if (o.bor) v += 2.2; if (o.alone) v += 2; if (o.slot) v += 1.8; if (o.burn) v -= 0.6;
      if (o.tier) v += opVal(o.of[1], w); if (o.bird) v += 1; if (o.cs) v += 0.85 * (o.cs.compass || 0) * w.compass + 0.7 * (o.cs.tablet || 0) * w.tablet; if (o.swa) v += 0.2; if (o.sn) v -= 1.2; if (o.idf) v += 1; if (o.dbl) v += 0.2; if (o.blind) v += 0.2; if (o.rit) v += 1.6; if (o.so) v += 1.6; if (o.vol) v += 3; if (o.mart) v += 1.5;
      if (o.dark) v += w.tablet + 0.3; if (o.fb) v += 0.3; if (o.sig) v += 0.4 * opVal(o.of, w); if (o.spec) v += 0.6; if (o.lamp) v += 0.5; if (o.load) { for (var k3 in o.g) v += 0.85 * w[k3] * o.g[k3]; } if (o.stick) v += 2.6; if (o.ups) v += 1.6; if (o.tale) v += 0.6; if (o.bare) v += opVal(o.bare[1], w); if (o.sift) v += 2; if (o.gxc) v += 1.6; if (o.ifb) v += Math.min(opVal(o.ifb[0], w), opVal(o.ifb[1], w)) + 0.2; if (o.plus) v += 1.1;
      if (o.enc) v += 2; if (o.peekg) v += 0.4; if (o.strew) v += 0.8; if (o.twice) v += 1.4; if (o.crate) v += 2.9; if (o.gw) v -= 0.2; if (o.tire) v -= 0.9; if (o.slate) v += 0.6 * w.tablet * o.slate; if (o.flint) v += 0.8 * w.arrow * o.flint; if (o.take2) v += 2; if (o.gid) v += 4; if (o.feat) v += 1.3; if (o.shove) v += 0.1; if (o.gear) v += o.gear === 'g' ? 2 : 1.15; if (o.cog) v += 3; if (o.cham) v += 0.6; if (o.idp) v += 4.4; if (o.hid) v += 2.6; if (o.xa) v -= 2;
      if (o.two) v += w.compass + w.tablet; if (o.or) v += Math.max.apply(null, o.or.map(function (x) { return opVal(x, w); })) + 0.15;
    }); return v;
  }
  function weights(style, over) { var w = Object.assign({ guardVP: 0, foundVP: 0, cardVP: 0 }, W0, STYLE[style] || {}, over || {}); w.CV = {}; Object.keys(V.CARDS).forEach(function (id) { var c = V.CARDS[id]; w.CV[id] = c.t === 'fear' ? -0.55 : Math.max(0.35, opVal(c.ops, w) - (c.t === 'art' ? 1 : 0) + (c.free ? 0.3 : -0.15)) + (c.only ? 1 : 0); });
    w.HV = {}; Object.keys(V.HELP).forEach(function (h) { w.HV[h + 's'] = opVal(V.HELP[h].s, w); w.HV[h + 'g'] = opVal(V.HELP[h].g, w); }); return w; }
  // the far shore: its climb pays late, so everybody there looks for idols and guardians a little more
  var FAR = { guardVP: 1.5, foundVP: 1.2 }, WS = {}, wOf = function (style, side) { var k = style + (side || 1), w; if (!WS[k]) { w = WS[k] = weights(style); if (side === 2 && style !== 'explore') { for (var x in FAR) w[x] += FAR[x]; w.cardVP *= 0.3; } } return WS[k]; };
  function value(G, s, w) {
    if (typeof w === 'string' || !w) w = wOf(G.p[s].style, G.side); var p = G.p[s], sc = VG.score(G, s), v = sc.total + w.guardVP * p.guards.length + w.foundVP * p.idols.length + w.cardVP * (p.deck.length + p.play.length + p.hand.length - 6) * 0.5; var sto = VG.ST.on(G); if (G.phase === 'over') return sc.total + (sto ? (G.winner === 0 ? 40 : -60) : 0); if (sto) v += VG.ST.worth(G, s);
    var left = G.rounds - G.round, on = !p.passed, f = left >= 1 ? 1 - (left === 1 ? 0.12 : 0) - (on ? 0 : 0.05) : on ? w.end : 0, k, rem = left + (on ? 0.5 : 0);
    for (k in p.res) { var n = p.res[k], m = Math.min(n, 4), x = n - m; v += w[k] * f * (m + x * 0.45); }
    // markers: the way up is an investment that pays when rounds are left to finish it
    var t = Math.min(1, rem / 2.5), B = V.bd(G), TOP = B.TOP, SUNK = sunk(G), gl = B.GLASS_VP[p.glass];
    if (p.glass < TOP) v += Math.max(0, w.climb * SUNK[p.glass] - gl) * t * (p.glass + rem * 2.6 >= TOP - 2 ? 1 : 0.6);
    v += Math.max(0, w.book * SUNK[p.note] - V.bd(G).NOTE_VP[p.note]) * t; if (p.glass >= TOP && rem > 0) v += 1.2 * t;
    if (G.tiles && p.glass < TOP) { var ahead = 0; if (V.bd(G).x7) { var LN = p.z && p.z.lan; if (LN) v += Math.max(0, w.climb * SUNK[LN.r] - B.GLASS_VP[LN.r]) * t * (LN.r + rem * 2.6 >= 7 ? 1 : 0.6); v += 0.25 * (p.z && p.z.dk || 0) + (p.z && p.z.dt % 2 ? 0.5 : 0); } VG.steps(G, s, 'g').forEach(function (z) { if (z.tile != null) ahead = w.tile; }); v += ahead * f; }
    // cards: later draws of each card, and the hand now
    var size = p.deck.length + p.play.length + p.hand.length, draws = left * 5 / Math.max(5, size), cv = 0; [p.deck, p.play].forEach(function (L) { L.forEach(function (id) { cv += w.CV[id]; }); });
    p.hand.forEach(function (id) { cv += w.CV[id]; if (on) v += (id === 'dread' ? (p.ex ? 0.55 : 0.05) : w.hand * Math.max(w.CV[id], p.ex ? 0.95 : 0.3)); }); v += cv * draws * w.card;
    if (p.lead) v += leadVal(G, s, p, w, on, left); if (p.z && (on || left)) { (p.z.enc || []).forEach(function (e) { v += 0.75 * Math.max(0.4, opVal(V.ENC[e].r, w)); }); if (p.z.coins) v += 0.4 * p.z.coins.length; if (p.z.load) for (var lk in p.z.load) for (var l2 in p.z.load[lk] || {}) v += 0.75 * w[l2] * p.z.load[lk][l2]; v += 0.5 * (p.z.slate || 0) + 1.3 * (p.z.flint || 0) + (p.z.plus ? 1.1 : 0); }
    if (on && p.z) { if (p.z.extra && G.turn === s) v += 2 * p.z.extra; if (p.z.wing) v += p.ex * 0.4; if (p.z.kit) v += 0.4 * p.z.kit * w.tablet; }   // box x8: main actions still to come, the cheap Plane, the casting kit
    if (on) { v += p.ex * w.ex * (p.hand.length ? 1 : 0.35); v += p.trav.length * (p.ex ? 0.75 : 0.1); }
    p.helpers.forEach(function (h) { var hv = w.HV[h.id + (h.gold ? 'g' : 's')]; v += hv * w.help * (left * 0.92 + (on && !h.used ? 0.85 : 0)); });
    p.guards.forEach(function (g) { if (!g.used && (left || on)) v += w.boon * (0.4 + 0.12 * left); });
    var free = p.idols.filter(function (d) { return !d.used; }).length, used = p.idols.length - free; var SL = p.lead ? VG.slotsOf(p) : null, FS = SL ? VG.freeSlots(p).map(function (i) { return SL[i].v; }) : V.IDOL_SLOT_VP.slice(used); if (left || on) for (k = 0; k < free && k < FS.length; k++) v += Math.max(0, (w.jewel - w.coin) * Math.max(0.35, f) * 0.9 - FS[k]);
    G.sites.forEach(function (z) { if (z.guard && VG.mine(z, s)) { v -= 1.5; if (on) v += VG.canGuard(G, s, z.guard) ? w.guard + 1.2 : 0.5; } });
    if (VG.onStep(G, s)) { v -= 1.2 * ((p.glass === G.tg.r) + (p.note === G.tg.r)); if (on && VG.canGuard(G, s, G.tg.id)) v += w.guard + 1.2; }
    if (G.goals) G.goals.forEach(function (g) { if (g.by === s) v += 0.6 * g.vp; });   // alone: what I do first the crew cannot score
    if (G.q && G.q.seat === s) v -= 0.01; return v;
  }
  // what a leader's own pieces are still worth
  function written(p) { return VG.written(p); }
  var BV = [0, 0.7, 1.7, 2.9, 4.4];
  function leadVal(G, s, p, w, on, left) {
    var v = 0, live = on || left; if (!live) return 0;
    if (p.lead === 'hawker') v += BV[p.bird] * (on || left ? 0.85 : 0); if (p.box) v += 0.8 * w.compass * Math.min(4, p.box.compass) + 0.6 * w.tablet * Math.min(3, p.box.tablet) + 0.35 * p.shelf.length;
    if (p.snack && on) v += p.snack.filter(function (u) { return !u; }).length * w.ex * (p.hand.length ? 0.85 : 0.3); if (p.lead === 'seer') { var n = p.pile + p.pileT; v += Math.min(n, 5) * 0.75 + (n >= 4 ? 0.8 : 0); }
    if (p.lead === 'reporter') v += (p.z.ink * 1.3 + (written(p) >= 2 ? 0.4 : 0)) * (on || left ? 1 : 0); if (p.lead === 'tinkerer') v += p.z.gold.filter(function (c) { return c != null; }).length * 0.7 * left; if (p.lead === 'marshal' && on && !p.tent && p.ex) v += 0.6; if (p.lead === 'patron') v += 0.7 * left; return v;
  }
  // the thinker does not see hidden things: every stack, its own deck and the other hands are mixed anew before it looks ahead
  function blind(G, s) { var H = VG.sim(G); H.rng = (G.rng ^ 0x5bd1e995) >>> 0; ['s1', 's2', 'guards', 'items', 'arts', 'rescue'].concat(G.x ? ['spare'] : []).forEach(function (k) { VG.shuf(H, H[k]); }); if (!G.q || G.q.seat !== s || !OPENQ[G.q.h] || (G.q.h === 'look' && !G.q.d.ord && !G.q.d.keep)) VG.shuf(H, H.p[s].deck);
    if (H.z && !(G.q && /^(enc|hid|idp)$/.test(G.q.h))) { var z = {}, mix = function (o) { var r = {}; for (var k in o) r[k] = VG.shuf(H, o[k].slice()); return r; }; if (H.z.enc) z.enc = mix(H.z.enc); if (H.z.idp) z.idp = mix(H.z.idp); if (H.z.hid) z.hid = VG.shuf(H, H.z.hid.slice()); VG.setz(H, z); if (H.z.st) VG.ST.blind(H); } return H; }
  var OPENQ = { sift: 1, aid: 1, order: 1, look: 1 };   // here the own deck is being looked at: no mixing
  function settle(G, s, w) { var n = 0; while (G.q && G.q.seat === s && G.phase === 'play' && n++ < 9) { VG.apply(G, pickAnswer(G, s, w)); } }
  // an answer may bring the next question, and that one more: with many boxes the tree could grow without end (a turn that never came back). With boxes one outer question may look at 400 answers, after that the first one is taken; the base box thinks as before
  var deep = 0, fuel = 0;
  function pickAnswer(G, s, w) { if (!deep) fuel = G.x ? 400 : 1e9; deep++; try { return bestAnswer(G, s, w); } finally { deep--; } }
  function bestAnswer(G, s, w) {
    var ms = VG.moves(G); if (ms.length === 1 || fuel <= 0) return ms[0]; var best = null, bv = -1e9, seen = {};
    ms.forEach(function (m) { if (m.v && m.v.z && G.q.h === 'exile') { var id = m.v.z === 'tile' ? 'tile' : m.v.z + G.p[s][m.v.z][m.v.i]; if (seen[id]) return; seen[id] = 1; } if (best && fuel <= 0) return; fuel--; var H = VG.sim(G); VG.apply(H, m); settle(H, s, w); var v = value(H, s, w); if (v > bv) { bv = v; best = m; } }); return best;
  }
  function keepOf(p, w, left) { return left ? p.hand.map(function (id, i) { return i; }).filter(function (i) { return w.CV[p.hand[i]] > 2.1; }) : []; }
  function more8(p) { return p.z && p.z.on || 0; }
  // all chains of up to `depth` free actions and one main action; returns [{m: first move, v, seq}] best first. budget caps the looks
  function think(G, s, w, depth, budget) {
    var out = [], left = { n: budget || 160 }, tried = {};
    (function go(H, seq, d) {
      var ms = VG.moves(H), p = H.p[s], seen = {}, frees = [];
      ms.forEach(function (m) {
        if (left.n <= 0 && !(m.t === 'pass' && !seq.length)) return; var key = m.t === 'play' ? 'p' + p.hand[m.i] + (m.b ? 'b' : '') : m.t === 'idol' ? 'i' + m.sh + (m.sl == null ? '' : '.' + m.sl) : JSON.stringify(m); if (key.indexOf('pgrant') === 0) key = 'pgrant'; if (key.indexOf('ptrail') === 0) key = 'ptrail'; if (seen[key]) return; seen[key] = 1;
        if (m.t === 'pass') { m = { t: 'pass', keep: keepOf(p, w, H.rounds - H.round) }; if (seq.length && d < depth) { /* free actions before passing */ } }
        var N = VG.sim(H); left.n--; if (!VG.apply(N, m).ok) return; settle(N, s, w); var q = seq.concat(m);
        if (m.free && N.phase === 'play' && N.round === H.round && !N.p[s].passed) { frees.push({ N: N, q: q, v: value(N, s, w) }); return; }
        if (N.phase === 'play' && N.round === H.round && N.turn === s && more8(N.p[s]) > more8(p)) frees.push({ N: N, q: q, v: value(N, s, w) });   // a main action that leaves one more: look on
        out.push({ m: q[0], v: value(N, s, w), seq: q });
      });
      if (d > 0) { frees.sort(function (a, b) { return b.v - a.v; }); frees.slice(0, seq.length ? 3 : 6).forEach(function (o) { var k = JSON.stringify(o.N.p[s].res) + o.N.p[s].hand.slice().sort().join() + o.N.p[s].trav.join() + +!!o.N.p[s].wild + o.N.p[s].helpers.map(function (h) { return +h.used; }).join('') + o.N.p[s].idols.map(function (h) { return +h.used; }).join('') + (p.lead ? [o.N.p[s].bird, o.N.p[s].pile, JSON.stringify(o.N.p[s].box || o.N.p[s].snack || 0)].join('/') : ''); if (tried[k] || left.n <= 0) return; tried[k] = 1; go(o.N, o.q, d - 1); }); }
    })(G, [], depth);
    return out.sort(function (a, b) { return b.v - a.v; });
  }
  // gentle = the first game: in 3 turns of 10 no combination is seen, so the rival has steady scores and seldom runs away
  var LV = { hint: { d: 3, noise: 0 }, novice: { d: 0, noise: 6 }, gentle: { d: 1, noise: 4, dull: 0.3 }, easy: { d: 1, noise: 3.2 }, normal: { d: 3, noise: 0.6 }, hard: { d: 4, noise: 0, deep: 5 } };
  // the rivals of the journey: 'j0' to 'j100'. j0 sees no combination, j50 is the Easy rival, above it they look further and judge better
  function dial(x) { return x <= 50 ? { d: 1, noise: 6 - x * 0.056, dull: 1 - x / 50 } : { d: x < 75 ? 2 : 3, noise: 3.2 - (x - 50) * 0.052 }; }
  function choose(G, lvl, style) {
    var s = VG.actor(G); if (s < 0) return null; var L = LV[lvl] || (/^j\d+$/.test(lvl) ? dial(+lvl.slice(1)) : LV.normal), w = style && typeof style === 'object' ? style : wOf(style || G.p[s].style, G.side), H = blind(G, s); H.rng = (G.rng ^ 0x9e3779b9) >>> 0;
    if (G.q) return pickAnswer(H, s, w); var out = think(H, s, w, L.dull && VG.rng(H) < L.dull ? 0 : L.d, L.d > 3 ? 260 : 150); if (!out.length) return { t: 'pass' };
    if (L.deep) out.slice(0, L.deep).forEach(function (o) { o.v += 0.55 * (tail(H, s, w, o.seq) - o.v); });   // hard: play the round on alone after each of the best turns
    if (L.noise) out.forEach(function (o) { o.v += (VG.rng(H) - 0.5) * 2 * L.noise * (o.m.t === 'pass' ? 0.3 : 1); });
    if (L.noise || L.deep) out.sort(function (a, b) { return b.v - a.v; }); return out[0].m;
  }
  // this seat alone until it passes: the value at the end of its round
  function tail(H, s, w, seq) { var N = VG.sim(H), k = 0; seq.forEach(function (m) { if (VG.actor(N) === s) { VG.apply(N, m); settle(N, s, w); } }); var r = N.round; while (N.phase === 'play' && N.round === r && !N.p[s].passed && k++ < 5) { N.turn = s; N.q = null; var t = think(N, s, w, 1, 40)[0]; if (!t || t.m.t === 'pass') break; t.seq.forEach(function (m) { if (N.round === r) { N.turn = s; VG.apply(N, m); settle(N, s, w); } }); } return value(N, s, w); }
  // what seat s means to do in the rest of this round if nobody gets in its way: [{seq, main, gain}], for words on the table
  function plan(G, s, style, max) {
    var w = wOf(style || G.p[s].style, G.side), H = blind(G, s), out = [], r = G.round, k = 0; if (H.p[s].passed || G.phase !== 'play') return out; H.q = null;
    while (H.phase === 'play' && H.round === r && !H.p[s].passed && k++ < (max || 9)) {
      H.turn = s; var T = think(H, s, w, 2, 90), t; T.forEach(function (o) { o.v += (VG.rng(H) - 0.5) * 1.2; }); t = T.sort(function (a, b) { return b.v - a.v; })[0]; var v0 = VG.score(H, s).total, res = Object.assign({}, H.p[s].res); if (!t) break; var N = VG.sim(H), names = [];
      t.seq.forEach(function (m) { N.turn = s; names.push(tag(N, s, m)); VG.apply(N, m); settle(N, s, w); }); out.push({ seq: t.seq, main: t.seq[t.seq.length - 1], tags: names, res: res, vp: N.phase === 'over' || N.round !== r ? 0 : VG.score(N, s).total - v0 }); if (N.round !== r || N.phase === 'over') break; H = N;
    }
    return out;
  }
  function tag(G, s, m) { var p = G.p[s]; return { t: m.t, k: m.k, site: m.s, guard: m.t === 'beat' ? (m.s === 't' ? G.tg.id : VG.ST.guardAt(G, m.s).id) : null, card: m.t === 'play' ? p.hand[m.i] : m.t === 'buy' ? (typeof m.r === 'string' ? (m.r[0] === 'y' ? [G.z.st.side, G.z.st.side2] : m.r[0] === 'x' ? VG.gone5(G) : p.shelf)[+m.r.slice(1)] : G.row[m.r]) : null, row: m.t === 'res' ? VG.nextRow(G, m.k, VG.posOf(G, s, m.k).r) : m.t === 'gate' ? VG.ST.gateAt(G, s) : null, b: m.b, alt: m.alt, wait: m.t === 'camp' ? G.helpers[m.k][0] : null, n: m.n, vp: m.t === 'temple' ? (typeof m.k === 'string' ? G.z.tt[m.k] : V.bd(G).TEMPLE[m.k].vp) : 0, help: m.t === 'asst' ? p.helpers[m.k].id : null, boon: m.t === 'boon' ? p.guards[m.k].id : null, idol: m.t === 'idol' ? m.sh : null }; }
  var VAI = { choose: choose, value: value, plan: plan, think: think, opVal: function (o) { return opVal(o, wOf('mixed')); }, weights: weights, W0: W0, STYLE: STYLE, FAR: FAR, blind: blind, sunk: sunk };
  if (typeof module !== 'undefined' && module.exports) module.exports = VAI; else root.VAI = VAI;
})(typeof window !== 'undefined' ? window : this);
