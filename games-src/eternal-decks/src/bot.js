// Nine Sleepers AI teammate: scores every legal move from its own hand + public table (never other hands), places Signal stones (R48).
(function (root) {
  var ED = root.ED || (typeof require !== 'undefined' ? require('./engine.js') : null);
  var HARM = { ash: 3, salt: 4, crown: 4, lantern: 7, bones: 7, brew: 5, mirror: 8, maze: 8, coil: 8, count: 6, fox: 4, dust: 8, wind: 0, ruff: 0, lamp: 0, ember: 0, snow: 2, eye: 2, pond: 4, clay: 3, c1: 0, c2: 0, c3: 0 };   // how much a curse usually hurts
  var GOOD = { ash: 6, salt: 6, crown: 6, lantern: 0, bones: 4, brew: 6, mirror: 3, maze: 3, coil: 5, count: 2, fox: 6, dust: 5, wind: 8, ruff: 7, lamp: 8, ember: 7, snow: 5, eye: 5, pond: 5, clay: 5, c1: 9, c2: 9, c3: 9 };   // how useful its cards/ability are
  function lastNum(row) { for (var i = row.cards.length - 1; i >= 0; i--) if (!ED.isPrism(row.cards[i].card)) return row.cards[i].card.n; return null; }
  function byId(S, id) { for (var i = 0; i < S.hand.length; i++) if (S.hand[i].id === id) return S.hand[i]; }
  function curseOf(id) { return ED.ETERNALS[id].curse; }
  function blockedBy(cu, c) { if (cu.prism) return c.k === 'p'; if (c.k !== 'n' && c.k !== 's') return false; return (cu.n && c.k === 'n' && cu.n.indexOf(c.n) >= 0) || (cu.c && c.c.some(function (x) { return cu.c.indexOf(x) >= 0; })); }
  function fieldable(G, c) { if (c.k !== 'n' && c.k !== 'p' && c.k !== 's') return false; for (var r = 0; r < 3; r++) if (ED.fieldOk(G, c, r, false) || (c.c && c.c.length > 1 && ED.fieldOk(G, c, r, true))) return true; return false; }
  function starNew(G, rec, to) { var v = 0, X = ED.starSet(G), S = G.stars; if (typeof to !== 'number') return rec === 'r159' && X.r159 && !S.r159 ? 1 : 0; if (to <= 2 && X.g13 && !S.g13) v++; else if (to > 2 && to <= 5 && X.g46 && !S.g46) v++; if (rec === 'r159' && X.r159 && !S.r159) v++; return v; }
  function starWorth(G) { return G.plus && G.stage === 'E' && ED.nStars(G) === 3 && G.keys < 4 ? -500 : !G.stage || G.stage === 'F' ? 40 : G.stage === 'E' ? 22 : G.stage === 'D' ? 18 : 14; }   // from stage B on a Star is only a bonus card; E+: the 4th one too early loses
  // E6: what a move does for the open tasks this seat works on (its own, or those of the seat after it in E+)
  function taskScore(G, m, c) {
    if (G.stage !== 'E') return 0;
    var s = G.plus ? (G.cur + 1) % G.np : G.cur, T = G.seats[s].tasks, v = 0; if (G.plus && !ED.tasksOpen(G)) return 0;
    T.forEach(function (x) {
      if (x.t === 'num' && ED.nStars(G) < 3) { if ((m.t === 'field' || m.t === 'cover') && c && c.k === 'n' && c.n === x.n) v += 45; else if (c && c.k === 'n' && c.n === x.n) v -= 8; }
      if (x.t === 'gem3' && m.rec && /col3|dif3|trip/.test(m.rec) && typeof m.to === 'number') v += 45;
      if (x.t === 'late' && m.rec && m.to >= 6 && m.to <= 8) v += 45;
      if (x.t === 'late' && m.wake === 'clay' && G.woke.length >= 6 && G.woke.length <= 8 && G.woke.some(function (w) { return w.gem; })) v += 40;
      if (x.t === 'star' && m.rec && starNew(G, m.rec, m.to)) v += 45;
      if (x.t === 'star' && m.wake && G.woke.length === 8 && !m.own) v += 45;
      if (m.t === 'field' && x.t === 'twin' && c.k === 'p') { var R = G.rows[m.row].cards; v += R.length && R[R.length - 1].card.k === 'p' ? 55 : ED.openSpaces(G.rows[m.row]) > 1 && G.seats[G.cur].hand.filter(function (h) { return h.k === 'p'; }).length > 1 ? 14 : 0; }
      if (m.t === 'field' && x.t === 'column' && c.k !== 's') {
        var i = G.rows[m.row].cards.length, others = [0, 1, 2].filter(function (q) { return q !== m.row; }).map(function (q) { return G.rows[q].cards[i]; }), cols = c.k === 'n' ? c.c : ED.COLS;
        var ok = function (y, col) { return y && (y.card.k === 'n' ? y.card.c.indexOf(col) >= 0 : ED.isPrism(y.card)); };
        if (cols.some(function (col) { return others.every(function (y) { return ok(y, col); }); })) v += 45; else if (cols.some(function (col) { return others.some(function (y) { return ok(y, col); }); })) v += 5;
      }
      if (x.t === 'start' && c && c.k === 'n' && c.n <= 5 && c.c.indexOf(G.seats[G.cur].color) >= 0 && ED.nStars(G) < 4) v -= 3;
    });
    return v;
  }
  function coverable(G, c) { return G.rows.some(function (row, r) { var i = ED.openSkull(row); return i >= 0 && (ED.coverOk(G, c, r, i, false) || ED.coverOk(G, c, r, i, true)); }); }
  function damage(G, c) {   // D2, P4: what this number does to the Doorkeeper
    if (!G.gk || G.gk.hp == null || c.k !== 'n') return 0;
    var K = G.gk, need = K.hp - K.keys[0]; if (c.n < need) return 1.5 * c.n;
    if (G.plus) { if (!ED.canTake(G)) return need > 1 ? 1 : -6; if (c.n > need) return K.keys.length === 1 ? 0 : 30 - 5 * (c.n - need); }
    return 34;
  }
  function riverHope(G, c) { var n = 0; Object.keys(ED.RIVER).forEach(function (id) { if (G.usedr[id]) return; if (G.river.length >= 4 && ED.riverFits(G.river.concat([c]), id)) n = Math.max(n, id === 'rkey' ? 60 : /^rv/.test(id) ? 24 : 40); }); if (!n && c.k === 'n' && G.river.length < 4 && !G.river.some(function (x) { return x.c && x.c[0] === c.c[0]; })) n = 3; return n; }
  function pickScore(G, m) {
    var S = G.seats[G.cur], HP = function (to) { var w = ED.gemAt(G, to); return HARM[w.id] || 0; };
    if (m.k === 'star') { var c = { id: '?', k: 'n', n: m.v, c: ['purple'] }; return (fieldable(G, c) ? 5 : 0) + (S.hand.some(function (h) { return h.k === 'n' && h.n === m.v; }) ? 1 : 0) + 0.1 * m.v; }
    if (m.k === 'dk') { var d = G.dk.filter(function (x) { return x.id === m.v; })[0]; return d.k === 's' ? (d.c[0] === 'purple' ? 3 : 2) : d.dk === 'trip' && !G.used.trip && !(G.asks[0].egg) ? 9 : 0; }
    if (m.k === 'keybonus') return { kprism: 5, kriver: G.bonus.length ? 2 : 9, kheart: G.favors ? 1 : 6, kfree: 3 }[m.v];
    if (m.k === 'river') return m.v === 'none' ? 0 : m.v === 'rkey' ? 60 : m.v === 'rstar' || m.v === 'rdisc' ? 40 : 25 + HP(m.to) * 2 + (typeof m.to === 'number' ? 10 * starNew(G, m.v, m.to) : 0);
    if (m.k === 'free') return m.wake ? 20 - HARM[m.wake] : -ED.openSpaces(G.rows[m.v]);
    if (m.k === 'clay') return HP(m.v);
    if (m.k === 'task') return { num: 1, gem3: 5, star: 4, twin: 2, column: 3 }[(G.tpile.filter(function (x) { return x.id === m.v; })[0] || {}).t] || 0;
    return 0;
  }
  function score(G, m) {
    var S = G.seats[G.cur], me = ED.cardsLeft(S), c = m.card && byId(S, m.card), v = 0;
    if (m.t === 'pick') return pickScore(G, m);
    if (m.t === 'draw') return m.seat === G.cur && !S.hand.some(function (h) { return fieldable(G, h); }) ? (me <= 1 ? 30 : 6) : -40;   // M2
    var keep = 0;
    if (!G.used.r159 && c && G.recipes.indexOf('r159') >= 0 && m.t !== 'gem') {
      var have = {}; S.hand.forEach(function (h) { if (h.k === 'p') have.p = (have.p || 0) + 1; else if (h.k === 'n' && [1, 5, 9].indexOf(h.n) >= 0) have[h.n] = 1; });
      var parts = Object.keys(have).length + (have.p > 1 ? have.p - 1 : 0);
      if (parts >= 2 && (c.k === 'p' || (c.k === 'n' && have[c.n]))) keep = 10;
    }
    var riverRisk = function (n) { if (G.river.length + n < 5) return 0; return G.bonus.length ? 4 : -1000; };
    if (m.t === 'cover' && c.k === 'w') return S.hand.some(function (h) { return h.k === 'n' && h.n >= 6 && !fieldable(G, h) && !coverable(G, h); }) ? 9 : -4;   // D12
    if (c && c.k === 's' && m.t === 'field') {   // D5: a skull is a chance for damage, but it blocks its row
      var sr = G.rows[m.row]; v = 5 - (ED.openSkull(sr) >= 0 ? 0 : 5) - (ED.openSpaces(sr) === 1 ? 3 : 0) + (G.gk && G.gk.hp != null ? 4 : 0) + (S.hand.some(function (h) { return h !== c && h.k === 'n' && h.c.indexOf(c.c[0]) >= 0; }) ? 6 : 0);
      return v + (G.stage === 'F' && G.usedr && !G.usedr.rdisc && c.c[0] === 'purple' ? -4 : 0);
    }
    if (m.t === 'field' || m.t === 'cover') {
      var row = G.rows[m.row], P = lastNum(row), fills = ED.wouldFill(row, m.t === 'cover' ? m.idx : null), open = fills ? 1 : Math.max(2, ED.openSpaces(row) + (m.t === 'cover' ? 1 : 0)), rem = open - 1;
      if (m.t === 'cover') v = 6 + damage(G, c);
      v += 10 - 3 * (3 - row.et.length);
      if (c.k === 'p') v -= open === 1 ? 2 : 14;
      else if (ED.ruleOf(row) === 'up' || ED.ruleOf(row) === 'down' || row.ghost === 'keep') {   // Stage B Ghost Quarter: only the Keep card has an order
        var up = row.rule !== 'down', T = ED.tail(row), base = P == null ? (up ? 0 : 10) : P, gap = Math.max(0, (up ? c.n - base : base - c.n) - 1 - T.k), avail = up ? 9 - c.n : c.n - 1;
        v -= 2 * gap; if (rem > avail) v -= 7 * (rem - avail);
      }
      var others = G.seats.filter(function (T, s) { return s !== G.cur; }).map(ED.cardsLeft), low = Math.min.apply(null, others);
      var nxt = ED.cardsLeft(G.seats[(G.cur + 1) % G.np]);
      var wk0 = function (s) { return !G.woke.some(function (w) { return w.by === s; }); }, ns = (G.cur + 1) % G.np;
      if (open === 2 && row.et.length) v += (wk0(ns) && ED.cardsLeft(G.seats[ns]) <= 5 ? 12 : 0) + (nxt <= low && nxt < me ? 6 : (me < nxt ? -4 : 0)) - (wk0(G.cur) && !wk0(ns) ? 8 : 0);
      if (open === 1 && row.et.length) {
        var wk = function (s) { return G.woke.filter(function (w) { return w.by === s; }).length; }, starving = G.seats.some(function (T, s) { return s !== G.cur && !wk(s) && ED.cardsLeft(T) <= 4; });
        v += 22 - HARM[m.wake] + GOOD[m.wake] + (me <= low ? 20 : me <= 3 ? 15 : (low <= 3 ? -20 : 0)) + (!wk(G.cur) ? 15 : starving ? -15 : 0);
        if (G.stage === 'B' && ED.FAMILIES[1].indexOf(m.wake) >= 0) v += 30;   // Stage B: a Key
        if (G.stage === 'F' && m.own) v += (G.keyfrom.stones ? 0 : 14) - HARM[m.wake];   // F7s
        var cu = curseOf(m.wake); S.hand.forEach(function (h) { if (h !== c && blockedBy(cu, h)) v -= 3; });
      } else if (open === 1) {
        v += m.row === 2 ? (G.stage && G.stage !== 'F' ? 20 + starWorth(G) : 60) : 25;
        if (m.bonusRow != null) { var br = G.rows[m.bonusRow]; v += m.wake ? 22 - HARM[m.wake] + GOOD[m.wake] : ED.openSpaces(br) === 1 ? 60 : br.cards.length; }   // R26: best where it fills a row
      }
      G.seats.forEach(function (T, s) { if (s !== G.cur && T.discs.indexOf(m.row) >= 0 && open > 1) v -= 5; });
    } else if (m.t === 'river') {
      v = c.k === 'ab' || c.k === 'dk' ? -16 : c.k === 's' ? -4 : c.k === 'p' ? -20 : (fieldable(G, c) ? -12 : -5); if (me >= 8 && c.k === 'n') v += 6;
      v += riverRisk(1);
    } else if (m.t === 'gem') {
      var w = ED.gemAt(G, m.to), cards = m.cards.map(function (id) { return byId(S, id); }), cu2 = curseOf(w.id);
      v = 14 + starWorth(G) * starNew(G, m.rec, m.to) + HARM[w.id] * 2 - 7 * cards.length;
      cards.forEach(function (k) { if (k.k === 'p') v -= 8; if (k.k === 'n' && !fieldable(G, k)) v += 3; });
      S.hand.forEach(function (h) { if (m.cards.indexOf(h.id) < 0 && blockedBy(cu2, h)) v += 4; });
      if (ED.ETERNALS[w.id].help && G.stage !== 'F') v -= 12;   // D14: a Gem ends its help
      if (G.stage === 'F') v += 14;   // F4s
      if (me - cards.length < 2) v -= 10;
      if (!G.woke.some(function (x) { return x.by === G.cur; }) && G.woke.length < G.np) v -= 18;
      v += riverRisk(cards.length);
    } else if (m.t === 'give') {
      var T = G.seats[m.to], tl = ED.cardsLeft(T);
      v = (tl <= 1 && me >= 4) ? 35 + (c.k === 'p' ? 10 : 0) : -40;
      if (G.mode === 'practice' && G.log[0] && G.log[0].mv && G.log[0].mv.t === 'give') v = -2000;   // M1: giving is free there; passing cards round and round would never end
      if (c.k === 'ab') v -= 5;
    } else if (m.t === 'ab') {
      var ab = c.ab;
      if (c.k === 'dk') return c.dk === 'trip' ? 30 + HARM[ED.gemAt(G, m.to).id] : -6;
      if (ab === 'heart') return G.favors ? -8 : 16;
      if (ab === 'crown') v = G.stage === 'E' ? 4 : G.stage ? 26 : 45;
      else if (ab === 'lantern') v = 2;
      else if (ab === 'bones') v = G.favors < 3 ? 14 : 1;
      else if (ab === 'brew') { var w2 = ED.gemAt(G, m.to); v = 18 + starWorth(G) * starNew(G, m.rec, m.to) + HARM[w2.id] * 2 - (m.rec === 'n19' || m.rec === 'trip' ? 4 : 0); }
      else if (ab === 'mirror') v = 12 + (G.bonus.length ? 0 : 10);
      else if (ab === 'maze') { var x = G.rows[m.row].cards[m.idx]; v = 6 + (x.card.k === 'p' ? 12 : 0) - (m.idx === G.rows[m.row].cards.length - 1 ? 0 : 1); }
      else if (ab === 'coil') v = 6 + 8 * m.take.length;
      else if (ab === 'dust') { v = 12 + (me <= 4 ? 15 : 0); m.draw.forEach(function (s) { v += s === G.cur ? 0 : ED.cardsLeft(G.seats[s]) > me + 2 ? 4 : ED.cardsLeft(G.seats[s]) <= 4 ? -12 : 0; }); }
    }
    if (G.stage === 'C' && (m.t === 'field' || m.t === 'cover' || (m.t === 'ab' && c.ab === 'maze'))) {   // C2-C5: work on the face-up puzzles
      var pz = m.t === 'ab' ? 0 : ED.puzzleScore(G, m.row, c, m.flip); v += pz > 90 ? 60 : 4 * pz;
    }
    if (G.gk && G.gk.hp != null && c && c.k === 'n' && m.t !== 'cover' && c.n >= 6 && coverable(G, c)) v -= 8;
    if (G.stage === 'F' && m.t === 'river') v += riverHope(G, c);
    v += taskScore(G, m, c);
    if (G.half && (m.t === 'field' || m.t === 'river' || m.t === 'cover')) v -= 3;   // B4: a second card of a half turn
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
    S.hand.forEach(function (c) { for (var r = 0; r < 3; r++) if (ED.fieldOk(G, c, r, false) || (c.c && c.c.length > 1 && ED.fieldOk(G, c, r, true))) {
      var v = ED.openSpaces(G.rows[r]) === 1 ? 5 : 1; if (v > bv) { bv = v; bestR = r; } } });
    ED.setDisc(G, seat, 0, bestR);
  }
  function mixUp(a, rnd) { for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)), t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  // from stage B on: the Doorkeeper's deck, Drift cards, later puzzles and closed tasks are not known either
  function hide(H, me, rnd) {
    if (H.gk) { var d = H.gk.deck, late = d.filter(function (c) { return /^k2/.test(c.id); }), early = d.filter(function (c) { return !/^k2/.test(c.id); }); H.gk.deck = mixUp(early, rnd).concat(mixUp(late, rnd)); }
    var ids = ED.FAMILIES[4].filter(function (id) { return H.decks[id] && H.decks[id].length; }), all = []; ids.forEach(function (id) { all = all.concat(H.decks[id]); }); mixUp(all, rnd); ids.forEach(function (id) { H.decks[id] = all.splice(0, H.decks[id].length); });
    if (H.puz) H.puz.stacks.forEach(function (S, s) { for (var l = H.puz.level + 1; l < 4; l++) if (s === 0) { var a = mixUp([0, 1, 2, 3], rnd); H.puz.stacks[0][l] = a[0]; H.puz.stacks[1][l] = a[1]; } });
    if (H.tpile && !ED.tasksOpen(H)) ['num', 'gen'].forEach(function (g) {
      var is = function (x) { return g === 'num' ? x.t === 'num' : x.t !== 'num' && x.t !== 'start'; }, pool = g === 'gen' ? H.tpile.slice() : [];
      H.seats.forEach(function (S, s) { if (s !== me) pool = pool.concat(S.tasks.filter(is)); }); mixUp(pool, rnd);
      H.seats.forEach(function (S, s) { if (s !== me) S.tasks = S.tasks.map(function (x) { return is(x) ? pool.pop() : x; }); }); if (g === 'gen') H.tpile = pool;
    });
  }
  function progress(H) {
    if (H.mode === 'practice') return H.woke.length / 2.3; if (!H.stage) return ED.nStars(H);
    var v = H.keys + 0.08 * ED.nStars(H) + 0.04 * H.woke.length;
    if (H.kstep) { v = 0; Object.keys(H.kstep).forEach(function (k) { v += H.kstep[k] / 2; }); }
    if (H.gk && H.gk.hp != null) v += 0.7 * (20 - H.gk.hp) / (20 - H.gk.keys[0] || 1);
    if (H.stage === 'F') v += 0.15 * Object.keys(H.usedr).length + 0.15 * Object.keys(H.stones).length + 0.1 * ED.nStars(H);
    return v;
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
        H.seats.forEach(function (S, s) { if (s !== me && !H.solo) pool = pool.concat(S.hand); pool = pool.concat(S.deck); });
        for (var j = pool.length - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)), t = pool[j]; pool[j] = pool[k]; pool[k] = t; }
        H.seats.forEach(function (S, s) { if (s !== me && !H.solo) S.hand = pool.splice(0, S.hand.length); S.deck = pool.splice(0, S.deck.length); });
        hide(H, me, rnd);
        H.seed = (rnd() * 4294967295) >>> 0;
        ED.play(H, c.m); var n = 0;
        while (!H.over && n < cap) { var s0 = H.cur; ED.play(H, best(H, rnd)); signal(H, s0); n++; }
        var pr = progress(H);
        tot += H.over === 'win' ? 3 : H.over === 'lose' ? pr * 0.3 + n * 0.005 : pr * 0.4 + 0.5;
      }
      var v = tot / R + c.v * 0.002; if (v > bv) { bv = v; b = c.m; }
    });
    return b;
  }
  // the in-game teammate looks ahead at every player count: the real rows are long, and a teammate must not waste your cards
  function teamMove(G) { return think(G, TEAM[G.np]); }
  var TEAM = { 1: { k: 6, r: 10, cap: 30 }, 2: { k: 6, r: 10, cap: 30 }, 3: { k: 6, r: 10, cap: 30 }, 4: { k: 6, r: 10, cap: 30 } };
  function randomMove(G, rnd) { var M = ED.legalMoves(G); return M[Math.floor((rnd || Math.random)() * M.length)]; }
  // play one whole game headless: policy 'bot' | 'random'
  function playGame(o) {
    var G = ED.newGame(o), t = 0, r = o.rseed || 1, rnd = function () { r = (r * 16807) % 2147483647; return r / 2147483647; };
    while (!G.over && t < 3000) { var s = G.cur, m = o.policy === 'random' ? randomMove(G, rnd) : o.policy === 'smart' ? think(G, o) : o.policy === 'team' ? teamMove(G) : best(G, rnd); ED.play(G, m); if (o.policy !== 'random') signal(G, s); t++; }
    return G;
  }
  var B = { score: score, best: best, think: think, teamMove: teamMove, signal: signal, TEAM: TEAM, randomMove: randomMove, playGame: playGame };
  if (typeof module !== 'undefined' && module.exports) module.exports = B; else root.EDBOT = B;
})(this);
