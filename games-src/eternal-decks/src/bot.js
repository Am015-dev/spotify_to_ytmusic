// Nine Sleepers AI teammate: scores every legal move from its own hand + public table (never other hands), places Signal stones (R48).
(function (root) {
  var ED = root.ED || (typeof require !== 'undefined' ? require('./engine.js') : null);
  var HARM = { ash: 3, salt: 4, crown: 4, lantern: 7, bones: 7, brew: 5, mirror: 8, maze: 8, coil: 8, shade: 7, warden: 7, hex: 5, count: 6 };   // how much a curse usually hurts
  var GOOD = { ash: 6, salt: 6, crown: 6, lantern: 0, bones: 4, brew: 6, mirror: 3, maze: 3, coil: 5, shade: 0, warden: 4, hex: 6, count: 2 };   // how useful its cards/ability are
  function lastNum(row) { for (var i = row.cards.length - 1; i >= 0; i--) if (!ED.isPrism(row.cards[i].card)) return row.cards[i].card.n; return null; }
  function byId(S, id) { for (var i = 0; i < S.hand.length; i++) if (S.hand[i].id === id) return S.hand[i]; }
  function curseOf(id) { return ED.ETERNALS[id].curse; }
  function blockedBy(cu, c) { if (cu.prism) return c.k === 'p'; if (c.k !== 'n') return false; return (cu.n && cu.n.indexOf(c.n) >= 0) || (cu.c && c.c.some(function (x) { return cu.c.indexOf(x) >= 0; })); }
  function fieldable(G, c) { for (var r = 0; r < 3; r++) if (ED.fieldOk(G, c, r, false) || (c.c && c.c.length > 1 && ED.fieldOk(G, c, r, true))) return true; return false; }
  function starNew(G, rec, to) { var v = 0; if (to === 'B') return 0; if (to <= 2 && !G.stars.g13) v++; else if (to > 2 && to <= 5 && !G.stars.g46) v++; else if (G.stage === 'B' && to > 5 && to <= 8 && !G.stars.g79) v++; if (rec === 'r159' && !G.stars.r159) v++; return v; }
  function score(G, m) {
    var S = G.seats[G.cur], me = ED.cardsLeft(S), c = m.card && byId(S, m.card), v = 0;
    var keep = 0;
    if (!G.used.r159 && c && G.recipes.indexOf('r159') >= 0 && m.t !== 'gem') {
      var have = {}; S.hand.forEach(function (h) { if (h.k === 'p') have.p = (have.p || 0) + 1; else if (h.k === 'n' && [1, 5, 9].indexOf(h.n) >= 0) have[h.n] = 1; });
      var parts = Object.keys(have).length + (have.p > 1 ? have.p - 1 : 0);
      if (parts >= 2 && (c.k === 'p' || (c.k === 'n' && have[c.n]))) keep = 10;
    }
    var riverRisk = function (n) { if (G.river.length + n < 5) return 0; return G.bonus.length ? 4 : -1000; };
    if (m.t === 'field') {
      var row = G.rows[m.row], P = lastNum(row), open = ED.openSpaces(row), rem = open - 1;
      v = 10 - 3 * (3 - row.et.length);
      if (c.k === 'p') v -= open === 1 ? 2 : 14;
      else if (row.rule === 'up' || row.rule === 'down' || row.ghost === 'keep') {   // Stage B Ghost Quarter: only the Keep card has an order
        var up = row.rule !== 'down', base = P == null ? (up ? 0 : 10) : P, gap = up ? c.n - base - 1 : base - c.n - 1, avail = up ? 9 - c.n : c.n - 1;
        v -= 2 * gap; if (rem > avail) v -= 7 * (rem - avail);
      }
      if (G.stage === 'C' && c.k !== 'ab') {   // Stage C Riddles: a finishing card that solves one is worth a Key; small nudges toward each
        if (open === 1) v += 40 * ED.puzzleHits(G, row, { card: c, flip: !!m.flip }).length;
        else {
          var Pz = G.puz, rn = row.cards.filter(function (x) { return x.card.k === 'n'; });
          if (!Pz.ladder && P != null && Math.abs(P - c.n) === 1) v += 3;
          if (!Pz.twins && rn.some(function (x) { return x.card.n === c.n; })) v += 3;
          if (!Pz.rainbow && c.c && rn.every(function (x) { return x.card.c.indexOf(c.c[0]) < 0; })) v += 2;
          if (!Pz.tide && c.n) v += c.n >= 5 ? 2 : -3;
        }
      }
      var others = G.seats.filter(function (T, s) { return s !== G.cur; }).map(ED.cardsLeft), low = Math.min.apply(null, others);
      var nxt = ED.cardsLeft(G.seats[(G.cur + 1) % G.np]);
      var wk0 = function (s) { return !G.woke.some(function (w) { return w.by === s; }); }, ns = (G.cur + 1) % G.np;
      if (open === 2 && row.et.length) v += (wk0(ns) && ED.cardsLeft(G.seats[ns]) <= 5 ? 12 : 0) + (nxt <= low && nxt < me ? 6 : (me < nxt ? -4 : 0)) - (wk0(G.cur) && !wk0(ns) ? 8 : 0);
      if (open === 1 && row.et.length) {
        var wk = function (s) { return G.woke.filter(function (w) { return w.by === s; }).length; }, starving = G.seats.some(function (T, s) { return s !== G.cur && !wk(s) && ED.cardsLeft(T) <= 4; });
        v += 22 - HARM[m.wake] + GOOD[m.wake] + (me <= low ? 20 : me <= 3 ? 15 : (low <= 3 ? -20 : 0)) + (!wk(G.cur) ? 15 : starving ? -15 : 0);
        if (ED.ETERNALS[m.wake].b) v += 30;   // Stage B: a Key
        var cu = curseOf(m.wake); S.hand.forEach(function (h) { if (h !== c && blockedBy(cu, h)) v -= 3; });
      } else if (open === 1) v += m.row === 2 ? 60 : 25;
      G.seats.forEach(function (T, s) { if (s !== G.cur && T.discs.indexOf(m.row) >= 0 && open > 1) v -= 5; });
    } else if (m.t === 'river') {
      v = c.k === 'ab' ? -16 : c.k === 'p' ? -20 : (fieldable(G, c) ? -12 : -5); if (me >= 8 && c.k === 'n') v += 6;
      v += riverRisk(1);
    } else if (m.t === 'strike') {   // Stage D: a pair hits the Gatekeeper for 2; cheap when the hand is full of pairs, bad when the River is nearly full
      var sc = m.cards.map(function (id) { return byId(S, id); });
      v = 12 + (G.hp <= 2 ? 80 : 0) + 3 * (G.hpMax - G.hp > 0 ? 1 : 0) - 7 * sc.length + 14;
      sc.forEach(function (k) { if (k.k === 'p') v -= 10; if (k.k === 'n' && !fieldable(G, k)) v += 4; });
      if (me - 2 < 2) v -= 10;
      v += riverRisk(2);
    } else if (m.t === 'gem') {
      var w = m.to === 'B' ? { id: G.bStage } : G.woke[m.to], cards = m.cards.map(function (id) { return byId(S, id); }), cu2 = curseOf(w.id);
      v = 14 + 40 * starNew(G, m.rec, m.to) + HARM[w.id] * 2 - 7 * cards.length;
      cards.forEach(function (k) { if (k.k === 'p') v -= 8; if (k.k === 'n' && !fieldable(G, k)) v += 3; });
      S.hand.forEach(function (h) { if (m.cards.indexOf(h.id) < 0 && blockedBy(cu2, h)) v += 4; });
      if (me - cards.length < 2) v -= 10;
      if (!G.woke.some(function (x) { return x.by === G.cur; }) && G.woke.length < G.np) v -= 18;
      v += riverRisk(cards.length);
    } else if (m.t === 'give') {
      var T = G.seats[m.to], tl = ED.cardsLeft(T);
      v = (tl <= 1 && me >= 4) ? 35 + (c.k === 'p' ? 10 : 0) : -40;
      if (c.k === 'ab') v -= 5;
    } else if (m.t === 'ab') {
      var ab = c.ab;
      if (ab === 'crown') v = 45;
      else if (ab === 'lantern') v = 2;
      else if (ab === 'bones') v = G.favors < 3 ? 14 : 1;
      else if (ab === 'brew') { var w2 = G.woke[m.to]; v = 18 + 40 * starNew(G, m.rec, m.to) + HARM[w2.id] * 2 - (m.rec === 'n19' || m.rec === 'trip' ? 4 : 0); }
      else if (ab === 'mirror') v = 12 + (G.bonus.length ? 0 : 10);
      else if (ab === 'maze') { var x = G.rows[m.row].cards[m.idx]; v = 6 + (x.card.k === 'p' ? 12 : 0) - (m.idx === G.rows[m.row].cards.length - 1 ? 0 : 1); }
      else if (ab === 'coil') v = 6 + 8 * m.take.length;
    }
    return v - keep;
  }
  function best(G, rnd, noise) {
    var M = ED.legalMoves(G), b = null, bv = -1e9;
    M.forEach(function (m) { var v = score(G, m) + (rnd ? rnd() * (noise || 0.5) : 0); if (v > bv) { bv = v; b = m; } });
    return b;
  }
  // after a move: put stone 0 on the row this seat most wants next (from its own hand), stone 1 stays home
  function signal(G, seat) {
    var S = G.seats[seat]; if (!S || G.over) return;
    var bestR = null, bv = -1e9;
    S.hand.forEach(function (c) { if (c.k === 'ab') return; for (var r = 0; r < 3; r++) if (ED.fieldOk(G, c, r, false) || (c.c && c.c.length > 1 && ED.fieldOk(G, c, r, true))) {
      var v = ED.openSpaces(G.rows[r]) === 1 ? 5 : 1; if (v > bv) { bv = v; bestR = r; } } });
    ED.setDisc(G, seat, 0, bestR);
  }
  // stronger seat: try the top K moves, each in R games played out by the teammates' habits; hidden cards (other hands, all decks) are reshuffled
  // before each try, so the seat never uses what it cannot see.
  function think(G, o) {
    o = o || {}; var K = o.k || 5, R = o.r || 6, cap = o.cap || 40, seed = (G.seed ^ (G.turn * 2654435761)) >>> 0, rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    var M = ED.legalMoves(G).map(function (m) { return { m: m, v: score(G, m) }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, K);
    if (M.length < 2) return M[0] && M[0].m;
    var me = G.cur, b = null, bv = -1e9;
    M.forEach(function (c) {
      var tot = 0;
      for (var i = 0; i < R; i++) {
        var H = ED.clone(G), pool = [];
        H.seats.forEach(function (S, s) { if (s !== me) pool = pool.concat(S.hand); pool = pool.concat(S.deck); });
        for (var j = pool.length - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)), t = pool[j]; pool[j] = pool[k]; pool[k] = t; }
        H.seats.forEach(function (S, s) { if (s !== me) S.hand = pool.splice(0, S.hand.length); S.deck = pool.splice(0, S.deck.length); });
        H.seed = (rnd() * 4294967295) >>> 0;
        ED.play(H, c.m); var n = 0;
        while (!H.over && n < cap) { var s0 = H.cur; ED.play(H, best(H, rnd)); signal(H, s0); n++; }
        var pr = H.stage === 'D' ? (H.hpMax - H.hp) / H.hpMax * 3 : H.stage === 'C' ? H.keys * 0.75 + ED.nStars(H) * 0.1 : ED.nStars(H);   // Stage C progress is Keys, not Stars
        tot += H.over === 'win' ? 3 : H.over === 'lose' ? pr * 0.3 + n * 0.005 : pr * 0.4 + 0.5;
      }
      var v = tot / R + c.v * 0.002; if (v > bv) { bv = v; b = c.m; }
    });
    return b;
  }
  // the in-game teammate: plain habits at 2-3 players, lookahead at 4 (the hardest count), so every count lands near the 40-70% band
  var NOISE = { 2: 8 };   // 2 players: the pair has no spare hands, so the teammate plays a little looser (score jitter) to land inside the 40-70% band
  function teamMove(G) { var x = (G.seed ^ (G.turn * 40503)) >>> 0; if (G.stage === 'C' && G.np >= 3) return think(G, G.np >= 4 ? { k: 3, r: 2, cap: 30 } : { k: 2, r: 1, cap: 30 }); return G.np >= 4 || (G.stage === 'B' && G.np >= 3) ? think(G, G.stage === 'B' && G.np >= 4 ? { k: 5, r: 8, cap: 30 } : { k: 4, r: 4, cap: 30 }) : best(G, function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }, NOISE[G.np]); }
  function randomMove(G, rnd) { var M = ED.legalMoves(G); return M[Math.floor((rnd || Math.random)() * M.length)]; }
  // play one whole game headless: policy 'bot' | 'random'
  function playGame(o) {
    var G = ED.newGame(o), t = 0, r = o.rseed || 1, rnd = function () { r = (r * 16807) % 2147483647; return r / 2147483647; };
    while (!G.over && t < 3000) { var s = G.cur, m = o.policy === 'random' ? randomMove(G, rnd) : o.policy === 'smart' ? think(G, o) : o.policy === 'team' ? teamMove(G) : best(G, rnd); ED.play(G, m); if (o.policy !== 'random') signal(G, s); t++; }
    return G;
  }
  var B = { score: score, best: best, think: think, teamMove: teamMove, signal: signal, randomMove: randomMove, playGame: playGame };
  if (typeof module !== 'undefined' && module.exports) module.exports = B; else root.EDBOT = B;
})(this);
