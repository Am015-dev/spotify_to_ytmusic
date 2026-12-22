/* Wildmark computer players. A turn = one plan {pre:[wipe moves], pick, place, tok}. Evaluator: immediate score gain (animal patterns + corridors + acorns)
   plus, at normal/hard, the value of the open animal slots a tile adds (pattern growth) and corridor reach. easy = noisy greedy. */
(function () {
  var W = window.WM;
  function dflt(v, d) { return v == null ? d : v; }   // skill dials: missing means the default
  function gainTok(env, c, a) {   // animal points gained by putting a on c
    var C = W.curCards || {}, x = env[c], g = 0;   // the animal itself, the foxes, and the cards that count other animals (salmon D, hawk D)
    W.ANI.forEach(function (o) { if (o !== a && !(o === 'fox' && C.fox !== 'f' && C.fox !== 'i') && !((o === 'salmon' || o === 'hawk') && C[o] === 'd')) return; x.tok = a; g += W.scoreAnimal(env, o); x.tok = null; g -= W.scoreAnimal(env, o); });
    return g;
  }
  // value of free slots: how good future tokens could be there (cheap estimate)
  function slotVal(env, c, s) {
    var x = env[c]; if (!x || x.tok) return 0; var best = 0;
    x.a.forEach(function (a) {
      var adj = W.nb(c).filter(function (n) { return env[n] && env[n].tok === a; }).length;
      var set = W.curCards && W.curCards[a] || 'a';
      var v = set === 'f' || set === 'i' ? (adj ? 2.6 : 1) : a === 'bear' && set !== 'a' ? (adj ? (adj < 3 ? 2.6 : -1) : 1.2) : a === 'hawk' ? (adj ? -1 : 2.2) : a === 'bear' ? (adj === 1 ? 4 : adj ? -1 : 1.2) : a === 'elk' ? (adj ? 2.6 : 1) : a === 'salmon' ? (adj && adj <= 1 ? 2.8 : adj ? -0.5 : 1) : 1 + W.nb(c).filter(function (n) { return env[n] && env[n].tok; }).length * 0.5;
      if (W.bag && s && s.bagTot) v *= 0.6 + 0.4 * (s.bag[a] / Math.max(1, s.bagTot / 5));
      if (v > best) best = v;
    });
    return best;
  }
  function habGain(env, c, t, before) { var g = 0; t.forEach(function (tt) { g += W.corridor(env, tt) - before[tt]; }); return g; }
  var BW = 0.6, EASY_RANDOM = 0.4, GENTLE_NOISE = +(window.WM_GENTLE_NOISE || 1.5), GENTLE_TOK = +(window.WM_GENTLE_TOK || 0.15);
  // F3: easy and novice play like gentle (the full evaluator) with a looser eye, so a hint follower meets a close game instead of a walkover. [noise, chance the animal goes anywhere it fits]
  var LOOSE = { gentle: [GENTLE_NOISE, GENTLE_TOK], easy: [+(window.WM_EASY_NOISE || 1), +(window.WM_EASY_TOK || 0.1)], novice: [+(window.WM_NOV_NOISE || 1.5), +(window.WM_NOV_TOK || 0.15)] };   // gentle = the default first-game rival: plays like normal but with a loose eye (noisy pair and tile choice, the animal sometimes goes anywhere)   // hard: points per majority-bonus swing (2-player)
  W.AI = {
    plan: function (G, level) {
      W.use(G); if (G.lim === 10) W.ANI.forEach(function (a) { if (W.curCards[a] === 'x') W.curCards[a] = 'f'; });   // a hidden card: any group is a fair guess
      var s = G.seats[G.cur], env = s.env, sk = s.skill || null, st = sk && sk.style || null, lv = level || s.ai || 'normal', gentle = lv === 'gentle' || lv === 'easy' || lv === 'novice', novice = false, LS = LOOSE[lv];
      if (sk) { lv = 'normal'; gentle = true; LS = [dflt(sk.noise, 0.6), dflt(sk.tok, 0)]; }   // a skill seat plays the normal path (gentle branch on) with its own dials
      if (gentle) lv = 'normal'; var noise = gentle ? LS[0] : lv === 'easy' ? 6 : lv === 'normal' ? 0.6 : 0;
      var hard = sk ? !!sk.sharp : lv === 'hard';   // hard-only parts: riv corridor, keystone bonus, acorn value
      var pot = lv === 'easy' ? 0.15 : lv === 'normal' ? 0.45 : 0.6, rnd = function () { return W.rnd(G); };
      if (sk) pot = dflt(sk.pot, 0.45);
      var hm = st && st.hab != null ? st.hab : 1, dny = sk && G.np === 2 && st && st.deny ? st.deny : 0;   // style: habitat weight, deny weight (2 players)
      function aniM(a) { return st && st.ani && st.ani[a] != null ? st.ani[a] : 1; }
      var bagTot = 0; for (var a in G.bag) bagTot += G.bag[a];
      var ctx = { bag: G.bag, bagTot: bagTot }, before = {}; W.TER.forEach(function (t) { before[t] = W.corridor(env, t); });
      var riv = null; if (hard && G.np === 2) { var re = G.seats[1 - G.cur].env; riv = {}; W.TER.forEach(function (t) { riv[t] = W.corridor(re, t); }); }
      var bw = BW;
      function bon(m, r) { return m > r ? 2 : m === r && m > 0 ? 1 : 0; }
      function habVal(env, T) {
        var g = 0;
        T.forEach(function (tt) {
          var after = W.corridor(env, tt), d = after - before[tt];
          if (G.way && !s.way[tt] && before[tt] < 5 && after >= 5) g += 2;   // the fifth tile opens a waymark
          g += d * (lv === 'easy' ? 0.7 : 1);
          if (riv) g += bw * (bon(after, riv[tt]) - bon(riv[tt], after) - bon(before[tt], riv[tt]) + bon(riv[tt], before[tt]));
        });
        return g * hm;
      }
      var kb = (hard && !(s.done >= G.turns - 1) ? 3 : 1) + (st && st.key || 0);
      // deny: what the other seat could gain now by settling each token kind on its own map (0 if it cannot; computed once per kind)
      var dc = {};
      function denyOf(a) {
        if (dc[a] === undefined) { var oe = G.seats[1 - G.cur].env, bg = 0; W.tokSpots(oe, a).forEach(function (c) { var g = gainTok(oe, c, a); if (g > bg) bg = g; }); dc[a] = bg; }
        return dc[a];
      }
      var spots0 = W.spots(env), endGame = s.done >= G.turns - 1, best = null;
      function evalPair(tile, tok, cost) {
        // best tile placement (corridor gain + slot value) then best token spot given that placement.
        // token + slot parts do not depend on rotation, so they are computed once per spot.
        var bt = null, spots = W.limited() ? W.spotsFor(env, tile) : spots0, rots = W.rots(tile), dv = dny && tok ? dny * denyOf(tok) : 0;   // taking the pair takes the token out of the other seat's reach
        for (var i = 0; i < spots.length; i++) {
          var c = spots[i]; if (W.limited()) rots = W.rotsAt(env, tile, c);
          env[c] = { id: tile.id, t: tile.t, a: tile.a, n: tile.n, key: tile.key, rot: rots[0], tok: null }; if (G.lim === 9) W.curBan = c;
          var base = dv;
          if (!endGame) base += pot * slotVal(env, c, ctx) * 0.6;
          var tb = 0, tc = null;
          W.tokSpots(env, tok).forEach(function (tc0) { var g = gainTok(env, tc0, tok) * aniM(tok) + (env[tc0].key ? kb : 0); if (!endGame) g -= pot * slotVal(env, tc0, ctx) * 0.5; if (tc === null || g > tb) { tb = g; tc = tc0; } });
          if (tc !== null && tb < -0.5 && lv !== 'easy') tc = null;
          // gentle: some turns settles the animal wherever it fits; a 0 chance draws no rnd (skill seats)
          if (gentle && (LS[1] > 0 || !sk) && rnd() < LS[1]) { var tsg = W.tokSpots(env, tok); tc = tsg.length ? tsg[Math.floor(rnd() * tsg.length)] : null; tb = tc !== null ? gainTok(env, tc, tok) * aniM(tok) : 0; }   // returning beats ruining a pattern
          base += tc !== null ? tb : 0;
          for (var j = 0; j < rots.length; j++) {
            env[c].rot = rots[j];
            var v = base + habVal(env, tile.t) + noise * (rnd() - 0.5) * 2;
            if (!bt || v > bt.v) bt = { v: v, c: c, rot: rots[j], tok: tc };
          }
          delete env[c];
        }
        W.curBan = null; bt.v -= cost; return bt;
      }
      var acornV = (endGame ? 1 : (hard ? 3.5 : 2.2)) * W.acornCost(G);
      // outside the market: the keystone before the game, or a pair of the own row (quick rules)
      if (G.stage === 'key' || G.stage === 'row') { (G.stage === 'key' ? G.keys.map(function (t) { return { tile: t, tok: null }; }) : s.row).forEach(function (x, j) { var ex = evalPair(x.tile, x.tok, 0); if (!best || ex.v > best.v) best = Object.assign(ex, { m: { t: G.stage, i: j } }); }); return { pick: best.m, place: { t: 'place', c: best.c, rot: best.rot }, tokC: best.tok, v: best.v }; }
      for (var i = 0; i < 4; i++) { var t = G.market.tiles[i], k = G.market.toks[i]; if (!t || !k) continue; var e = evalPair(t, k, 0); if (!best || e.v > best.v) best = Object.assign(e, { m: { t: 'take', i: i } }); }
      if (lv === 'easy' && (novice || rnd() < EASY_RANDOM)) {   // novice (the guided tutorial's rival) always grabs a random pair
          // easy: sometimes just grabs a random pair
        var ok = []; for (var r0 = 0; r0 < 4; r0++) if (G.market.tiles[r0] && G.market.toks[r0]) ok.push(r0);
        var ri = ok[Math.floor(rnd() * ok.length)], er = evalPair(G.market.tiles[ri], G.market.toks[ri], 0); best = Object.assign(er, { m: { t: 'take', i: ri } });
      }
      if (s.acorns >= W.acornCost(G) && lv !== 'easy') {
        for (var a1 = 0; a1 < 4; a1++) for (var b1 = 0; b1 < 4; b1++) { if (a1 === b1 || !G.market.tiles[a1] || !G.market.toks[b1]) continue; var e2 = evalPair(G.market.tiles[a1], G.market.toks[b1], acornV); if (e2.v > best.v + 0.01) best = Object.assign(e2, { m: { t: 'free', ti: a1, ki: b1 } }); }
      }
      if (G.tutRival) { var lo = 1e9; for (var q = 0; q < 4; q++) { if (!G.market.tiles[q] || !G.market.toks[q]) continue; var eq = evalPair(G.market.tiles[q], G.market.toks[q], 0); if (eq.v < lo) { lo = eq.v; best = Object.assign(eq, { m: { t: 'take', i: q } }); } } }   // the guided first game: Bram takes the weakest pair, so a player who follows Rowan wins
      return { pick: best.m, place: { t: 'place', c: best.c, rot: best.rot }, tokC: best.tok, v: best.v };
    },
    // one move for the current stage (used by tests and the UI). Wipe 3 when it helps (hard/normal), never at easy.
    choose: function (G, level) {
      var s = G.seats[G.cur], lv = level || s.ai || 'normal';
      if (G.stage === 'pick') {
        // skill seats sweep three only when sharp or when their noise is low (a sloppy seat keeps the tokens)
        var w3 = s.skill ? !!(s.skill.sharp || (s.skill.noise == null ? 0.6 : s.skill.noise) <= 1) : lv !== 'easy' && lv !== 'gentle' && lv !== 'novice';
        if (!G.used3 && !G.opts.no3 && W.triple(G) && w3) {
          var p0 = W.AI.plan(G, lv); if (p0.v < 2) return { t: 'wipe3' };
          G._plan = p0; return p0.pick;
        }
        var p = W.AI.plan(G, lv);
        G._plan = p; return p.pick;
      }
      if (G.stage === 'key') { G._plan = W.AI.plan(G, lv); return G._plan.pick; }
      if (G.stage === 'row') { var rp = W.AI.plan(G, lv); if (rp.v < 4 && s.row.length < G.turns - s.done) return { t: 'skip' }; G._plan = rp; return rp.pick; }   // waits for a good moment while there is time
      if (G.stage === 'tile') {
        var pl = G._plan;
        if (!pl && G.hold.first) { var ks = G.keys; G.keys = [G.hold.tile]; G.stage = 'key'; pl = W.AI.plan(G, lv); G.keys = ks; G.stage = 'tile'; }   // alone: the one keystone is already in hand
        W.use(G); if (pl && W.spots(s.env).indexOf(pl.place.c) >= 0 && W.rotsAt(s.env, G.hold.tile, pl.place.c).indexOf(pl.place.rot) >= 0) return pl.place;
        var sp = W.spotsFor(s.env, G.hold.tile); return { t: 'place', c: sp[0], rot: W.rotsAt(s.env, G.hold.tile, sp[0])[0] };
      }
      if (G.stage === 'tok') {
        W.use(G); if (G.way) { var wm = W.wayChoose(G, G._plan); if (wm) return wm; }
        var pp = G._plan; delete G._plan;
        if (pp && pp.tokC && W.tokSpots(s.env, G.hold.tok).indexOf(pp.tokC) >= 0) return { t: 'tok', c: pp.tokC };
        var ts = W.tokSpots(s.env, G.hold.tok); if (!ts.length) return { t: 'back' };
        var bc = null, bv = -1e9; ts.forEach(function (c) { var g = gainTok(s.env, c, G.hold.tok) + (s.env[c].key ? 1 : 0); if (g > bv) { bv = g; bc = c; } });
        return bv < -0.5 ? { t: 'back' } : { t: 'tok', c: bc };
      }
      return null;
    }
  };
  W.gainTok = gainTok;
})();
