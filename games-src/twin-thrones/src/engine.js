// Twin Thrones rules engine. State G is JSON-safe. (FLAG: none)
var TT = (typeof TT !== 'undefined') ? TT : {};
(function () {
  var D = (typeof require !== 'undefined' && typeof module !== 'undefined') ? require('./boxes.js') : TT;
  var RES = D.RES;
  var DRAFT_ORDER = [0, 1, 1, 0, 1, 0, 0, 1];
  function rnd(G) { var a = G.rs = (G.rs + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(G, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(G) * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clone(G) { return JSON.parse(JSON.stringify(G)); }
  function other(p) { return 1 - p; }
  function C(id) { return D.BYID[id]; }

  // o.rule: an own rule of a journey stop, the same for both players (JOURNEY.md). coins N | open | dark | sell +N | loot [a, b] | cap N | law | noSudden | swap | stairs | deal
  function rule(G) { return G.rule || {}; }
  function cap(G) { return rule(G).cap || 7; }   // how many wonders fit in the game

  function newGame(o) {
    o = o || {};
    var G = { rs: (o.seed == null ? (Date.now() & 0x7fffffff) : o.seed) | 0, age: 0, turn: 0, phase: 'draft', over: false, winner: null, reason: '', pend: [], ev: [], log: [], again: false, lastTaker: 0,
      players: [0, 1].map(function () { return { coins: 7, cards: [], wonders: [], tokens: [], pairs: [] }; }),
      mil: 0, loot: [[0, 0], [0, 0]], discard: [], pyr: [], decks: {}, tokensUp: [], tokensBox: [], draft: { n: 0, avail: [], pool: [] }, built: 0 };
    if (o.x && Object.keys(o.x).length) G.x = clone(o.x);   // the add-on boxes that are on (boxes.js); without one the game is the base game, move for move
    var wl = shuffle(G, D.wondersOf(G.x).map(function (w) { return w.id; })).slice(0, 8);
    G.draft.pool = wl; G.draft.avail = wl.slice(0, 4);
    var tk = shuffle(G, D.tokensOf(G.x).map(function (t) { return t.id; }));
    G.tokensUp = tk.slice(0, 5); G.tokensBox = tk.slice(5);
    [1, 2].forEach(function (a) { G.decks[a] = shuffle(G, D.CARDS.filter(function (c) { return c.age === a; }).map(function (c) { return c.id; })).slice(0, 20); });
    var a3 = shuffle(G, D.CARDS.filter(function (c) { return c.age === 3 && c.col !== 'purple'; }).map(function (c) { return c.id; })).slice(0, 17);
    var gl = G.x && G.x.x3 ? X.age3(G) : shuffle(G, D.CARDS.filter(function (c) { return c.col === 'purple'; }).map(function (c) { return c.id; })).slice(0, 3);
    G.decks[3] = shuffle(G, a3.concat(gl));
    if (G.x) { X.setup(G, o); layAge(G, 1); }   // with a box the first pyramid lies on the table before the wonders are chosen
    if (o.rule) {
      var R = G.rule = clone(o.rule), Y = D.LAYOUT, L = G.tokensUp, B = G.tokensBox;
      if (R.coins != null) G.players.forEach(function (P) { P.coins = R.coins; });
      if (R.swap) G.layout = { 1: Y[2], 2: Y[1], 3: Y[3] };
      if (R.stairs) G.layout = { 1: Y[3], 2: Y[3], 3: Y[3] };
      if (R.law && L.indexOf('t-law') < 0) { B[B.indexOf('t-law')] = L[4]; L[4] = 't-law'; }
      if (R.deal) o.wonders = [wl.slice(0, 4), wl.slice(4, 8)];
    }
    G.firstSeat = G.lead ? 1 : o.first != null ? o.first : rnd(G) < 0.5 ? 0 : 1; // random first player: picks the first wonder and opens Age I (W492)
    if (o.wonders) {   // the first game: both cities get four fixed wonders instead of the draft; everything else is the normal set-up
      G.players.forEach(function (P, p) { P.wonders = o.wonders[p].map(function (id) { return { id: id, card: null }; }); });
      G.phase = 'play'; G.draft = { n: 8, avail: [], pool: [] }; startAge(G, 1); G.turn = G.firstSeat | 0; G.ev = [];
    }
    return G;
  }
  function sideToAct(G) {
    if (G.over) return null;
    if (G.pend.length) return G.pend[0].pl;
    if (G.phase === 'draft' && G.lead) return 0;   // alone: I choose two of three, the leader gets the third
    if (G.phase === 'draft') return DRAFT_ORDER[G.draft.n] ^ (G.firstSeat | 0);
    return G.turn;
  }
  // ---- city queries
  function cardsOf(G, p) { return G.players[p].cards.map(C); }
  function hasTok(G, p, id) { return G.players[p].tokens.indexOf(id) >= 0; }
  function builtWonders(G, p) { return G.players[p].wonders.filter(function (w) { return w.card; }); }
  function count(G, p, col) { if (col === 'wonder') return builtWonders(G, p).length; return cardsOf(G, p).filter(function (c) { return c.col === col; }).length; }
  function ownsSym(G, p, sym) { return cardsOf(G, p).some(function (c) { return c.gives === sym; }); }
  function sciCounts(G, p) {
    var m = {}; cardsOf(G, p).forEach(function (c) { if (c.sci) m[c.sci] = (m[c.sci] || 0) + 1; });
    G.players[p].tokens.forEach(function (t) { var d = C(t); if (d.sci) m[d.sci] = (m[d.sci] || 0) + 1; }); if (G.x) X.sci(G, p, m); return m;
  }
  // fixed production from brown/grey cards (what the rival sees when pricing trades)
  function fixedProd(G, p) { var m = {}; cardsOf(G, p).forEach(function (c) { if (c.prod) for (var r in c.prod) m[r] = (m[r] || 0) + c.prod[r]; }); return m; }
  function choiceProd(G, p) {
    var L = []; cardsOf(G, p).forEach(function (c) { if (c.choice) L.push(c.choice); });
    builtWonders(G, p).forEach(function (w) { var d = C(w.id); if (d.choice) L.push(d.choice); }); return L;
  }
  function unitPrice(G, p, r) {
    if (cardsOf(G, p).some(function (c) { return c.price && c.price.indexOf(r) >= 0; })) return 1;
    var n = 2 + (fixedProd(G, other(p))[r] || 0); return G.halls ? X.price(G, p, r, n) : n;
  }
  // coins to spend: the treasury, then the coins a god keeps safe
  function purse(G, p) { return G.players[p].coins + (G.players[p].hoard || 0); }
  function spend(G, p, n) { var P = G.players[p], a = Math.min(n, P.coins); P.coins -= a; if (n > a) P.hoard -= n - a; }
  // cheapest way to pay `cost` (object) for player p. kind: 'card'|'blue'|'wonder'. returns {coins,trade} (coins = total coins needed)
  function payFor(G, p, cost, kind) {
    var base = {}; RES.forEach(function (r) { if (cost[r]) base[r] = cost[r]; });
    var disc = (kind === 'wonder' && hasTok(G, p, 't-architecture')) || (kind === 'blue' && hasTok(G, p, 't-masonry'));
    var variants = [base];
    var less = (disc ? 2 : 0) + (G.halls ? X.cut(G, p, kind) : 0);   // resources left out of the cost
    if (less) {
      var cur = [base];
      for (var k = 0; k < less; k++) {
        var nx = [];
        cur.forEach(function (b) { var any = false; RES.forEach(function (r) { if (b[r] > 0) { any = true; var n = Object.assign({}, b); n[r]--; nx.push(n); } }); if (!any) nx.push(b); });
        cur = nx;
      }
      variants = cur;
    }
    var fp = fixedProd(G, p), ch = choiceProd(G, p), best = null;
    variants.forEach(function (b) {
      var need = {}; RES.forEach(function (r) { var n = (b[r] || 0) - (fp[r] || 0); if (n > 0) need[r] = n; });
      var types = Object.keys(need);
      var minTrade = null;
      (function rec(i, nd) {
        if (i === ch.length) { var t = 0; for (var r in nd) if (nd[r] > 0) t += nd[r] * unitPrice(G, p, r); if (minTrade == null || t < minTrade) minTrade = t; return; }
        rec(i + 1, nd);
        ch[i].forEach(function (r) { if (nd[r] > 0) { var n2 = Object.assign({}, nd); n2[r]--; rec(i + 1, n2); } });
      })(0, need);
      if (best == null || minTrade < best) best = minTrade;
    });
    return { trade: best, coins: (cost.coin || 0) + best };
  }
  function buildInfo(G, p, c) {
    var chain = !!(c.from && ownsSym(G, p, c.from)) || !!(G.x && X.linked(G, p, c));
    if (chain) return { ok: true, chain: true, coins: 0, trade: 0 };
    if (c.col === 'senate') { var fee = X.fee(G, p); return { ok: fee <= purse(G, p), chain: false, coins: fee, trade: 0 }; }
    var f = payFor(G, p, c.cost, c.col);
    if (c.cost.coin && G.halls && X.cut(G, p, c.col)) { var c2 = Object.assign({}, c.cost), f2; delete c2.coin; f2 = payFor(G, p, c2, 'card'); if (f2.coins < f.coins) f = f2; }   // the symbol left out may be the coins
    if (f.coins > 1 && (c.from || c.shrine) && hasTok(G, p, 't-shortcut')) f = { coins: 1, trade: 0 };   // for 1 coin, and it is not a link
    return { ok: f.coins <= purse(G, p), chain: false, coins: f.coins, trade: f.trade };
  }
  function wonderInfo(G, p, w) { var f = payFor(G, p, C(w).cost, 'wonder'); return { ok: f.coins <= purse(G, p), coins: f.coins, trade: f.trade }; }
  function discardGain(G, p) { return 2 + (rule(G).sell || 0) + count(G, p, 'yellow') + (G.halls ? X.sells(G, p) : 0); }

  // ---- pyramid
  function covered(G, cell) {
    return G.pyr.some(function (o) { return !o.taken && o.r === cell.r + 1 && Math.abs(o.x - cell.x) === 1; });
  }
  function available(G) { return G.pyr.filter(function (c) { return !c.taken && !covered(G, c); }); }
  function startAge(G, a) { G.age = a; if (!G.x || a > 1) layAge(G, a); G.ev.push({ t: 'age', age: a }); }
  function layAge(G, a) {
    G.pyr = []; var ids = G.decks[a].slice(), n = 0;
    (G.layout || D.LAYOUT)[a].forEach(function (row, r) { row.xs.forEach(function (x) { G.pyr.push({ i: n, r: r, x: x, id: ids[n], up: row.up ? 1 : 0, taken: 0 }); n++; }); });
    if (rule(G).open) G.pyr.forEach(function (c) { c.up = 1; });
    if (rule(G).dark) G.pyr.forEach(function (c) { c.up = covered(G, c) ? 0 : 1; });
    if (G.x) X.laid(G, a);
  }
  // ---- effects
  function milMove(G, p, n) {
    if (G.x) { X.march(G, p, n); return; }
    G.ev.push({ t: 'mil', p: p, n: n });
    G.mil = Math.max(-9, Math.min(9, G.mil + (p === 0 ? n : -n)));
    var d = p === 0 ? G.mil : -G.mil;
    var lt = rule(G).loot || [2, 5];
    [[3, lt[0]], [6, lt[1]]].forEach(function (z, i) {
      if (d >= z[0] && !G.loot[p][i]) { G.loot[p][i] = 1; var o = other(p), lost = Math.min(z[1], G.players[o].coins); G.players[o].coins -= lost; G.ev.push({ t: 'loot', p: o, n: lost }); }
    });
    if (d >= 9 && !rule(G).noSudden) win(G, p, 'military');
  }
  function win(G, p, why) { if (G.over) return; G.over = true; G.winner = p; G.reason = why; G.ev.push({ t: 'end', winner: p, reason: why }); }
  function addCoins(G, p, n) { G.players[p].coins = Math.max(0, G.players[p].coins + n); }
  function checkSci(G, p, sym) {
    var m = sciCounts(G, p), P = G.players[p];
    if (sym && m[sym] === 2 && P.pairs.indexOf(sym) < 0) {   // two law symbols are only possible with a box
      P.pairs.push(sym); if (G.tokensUp.length) G.pend.push({ type: 'token', pl: p, from: 'up' });
    }
    if (Object.keys(m).length >= 6 && !rule(G).noSudden) win(G, p, 'science');
  }
  function gainCard(G, p, c, chain) {
    G.players[p].cards.push(c.id);
    if (c.coin) addCoins(G, p, c.coin);
    if (chain && hasTok(G, p, 't-urbanism')) addCoins(G, p, 4);
    if (c.perCol) addCoins(G, p, c.perCol.coin * c.perCol.cols.reduce(function (s, k) { return s + count(G, p, k); }, 0));
    if (c.perWonder) addCoins(G, p, c.perWonder * count(G, p, 'wonder'));
    if (c.guild && c.guild.coin) { var g = c.guild; addCoins(G, p, g.coin * Math.max(guildCount(G, 0, g), guildCount(G, 1, g))); }
    if (c.shields) milMove(G, p, c.shields + (hasTok(G, p, 't-strategy') ? 1 : 0));
    if (c.sci && !G.over) checkSci(G, p, c.sci);
    if (G.halls && !G.over) { X.pays(G, c.col); if (c.col === 'senate') X.recruit(G, p, c); }
  }
  function guildCount(G, p, g) {
    if (g.per3) return Math.floor(G.players[p].coins / 3);
    return g.cols.reduce(function (s, k) { return s + count(G, p, k); }, 0);
  }
  function takeCell(G, i) {
    var cell = G.pyr[i]; cell.taken = 1; if (G.x) return;   // with a box: turned at the end of the turn (finishTurn), tokens first
    var before = G.pyr.filter(function (o) { return !o.up && !o.taken && !covered(G, o); });
    before.forEach(function (o) { o.up = 1; G.ev.push({ t: 'flip', i: o.i }); });
  }
  function endMove(G, again) { if (G.over) return; G.again = !!again; if (G.pend.length) return; finishTurn(G); }
  function finishTurn(G) {
    if (G.over || G.pend.length) return;
    if (G.x) { if (G.phase === 'play') X.flip(G, G.turn); if (G.pend.length || X.midway(G)) return; if (G.bonus) { G.again = true; delete G.bonus; } }
    var ag = G.again; G.again = false;
    if (!G.pyr.some(function (c) { return !c.taken; })) { endAge(G); return; }
    if (!ag) G.turn = other(G.turn);
  }
  function endAge(G) {
    if (G.age >= 3) { finish(G); return; }
    // the player who is behind on the military track picks who starts; at a tie the player who took the last card picks (W391)
    var chooser = G.mil > 0 ? 1 : G.mil < 0 ? 0 : G.lastTaker;
    startAge(G, G.age + 1);
    G.pend.push({ type: 'first', pl: chooser });
  }
  function milVP(G, p) { var d = p === 0 ? G.mil : -G.mil; return d >= 6 ? 10 : d >= 3 ? 5 : d >= 1 ? 2 : 0; }
  function score(G, p) {
    var P = G.players[p], s = { blue: 0, green: 0, yellow: 0, guild: 0, wonder: 0, token: 0, coins: 0, mil: 0 };
    cardsOf(G, p).forEach(function (c) {
      if (c.guild) { var g = c.guild; s.guild += (g.per3 ? Math.max(guildCount(G, 0, g), guildCount(G, 1, g)) : g.vp * Math.max(guildCount(G, 0, g), guildCount(G, 1, g))); }
      else if (c.vp) s[c.col] = (s[c.col] || 0) + c.vp;
    });
    builtWonders(G, p).forEach(function (w) { s.wonder += C(w.id).vp || 0; });
    P.tokens.forEach(function (t) { var d = C(t); s.token += d.vp || 0; if (t === 't-mathematics') s.token += 3 * P.tokens.length; });
    s.coins = Math.floor(P.coins / 3); s.mil = milVP(G, p);
    s.total = s.blue + s.green + s.yellow + s.guild + s.wonder + s.token + s.coins + s.mil; if (G.x) { var g0 = s.guild, t0 = s.token; X.score(G, p, s); s.total += s.guild - g0 + s.token - t0; } return s;
  }
  function finish(G) {
    var a = score(G, 0), b = score(G, 1); G.final = [a, b]; G.over = true;
    if (a.total !== b.total) { G.winner = a.total > b.total ? 0 : 1; G.reason = 'points'; }
    else if (a.blue !== b.blue) { G.winner = a.blue > b.blue ? 0 : 1; G.reason = 'tiebreak'; }
    else { G.winner = -1; G.reason = 'draw'; }
    G.ev.push({ t: 'end', winner: G.winner, reason: G.reason });
  }
  // ---- moves
  function validMoves(G) {
    var p = sideToAct(G), M = [];
    if (p == null) return M;
    if (G.pend.length) {
      var pd = G.pend[0];
      if (G.lead && p === 1 && pd.type === 'first') M.push({ t: 'first', who: 1 });
      else if (G.lead && p === 1 && pd.type === 'token') M.push({ t: 'token', id: X.leadToken(G, G.tokensUp) });
      else if (pd.type === 'first') { M.push({ t: 'first', who: p }, { t: 'first', who: other(p) }); }
      else if (pd.type === 'token') (pd.from === 'lib' ? pd.list : G.tokensUp).forEach(function (id) { M.push({ t: 'token', id: id }); });
      else if (pd.type === 'destroy') pd.list.forEach(function (id) { M.push({ t: 'destroy', id: id }); });
      else if (pd.type === 'ask') X.Q[pd.k].o(G, pd).forEach(function (v) { M.push({ t: 'ans', v: v }); });
      else if (pd.type === 'revive') G.discard.forEach(function (id) { M.push({ t: 'revive', id: id }); });
      return M;
    }
    if (G.phase === 'draft') { G.draft.avail.forEach(function (w) { M.push({ t: 'pick', w: w }); }); return M; }
    if (G.lead && p === 1) return X.leadMoves(G);
    var P = G.players[p];
    available(G).forEach(function (cell) {
      if (cell.id == null) return; var c = C(cell.id);
      if (buildInfo(G, p, c).ok) M.push({ t: 'build', i: cell.i });
      M.push({ t: 'discard', i: cell.i });
      if (G.built < cap(G)) P.wonders.forEach(function (w) { if (!w.card && !w.out && wonderInfo(G, p, w.id).ok) M.push({ t: 'wonder', i: cell.i, w: w.id }); });
      if (G.halls) M = M.concat(X.prepMoves(G, p, cell.i));
    });
    if (G.x) M = M.concat(X.godMoves(G, p)); if (G.halls) M = M.concat(X.plotMoves(G, p));
    return M;
  }
  function apply(G, m) {
    act(G, m);
    if (G.x) for (var n = 0; n < 30 && !G.over && G.pend.length && !validMoves(G).length; n++) { G.pend.shift(); finishTurn(G); }   // a question without an answer falls away
    return G;
  }
  // a wonder is raised over a card: all it does. true = it gives an extra turn
  function raise(G, p, wid, card, paid, i) {
    var P = G.players[p], w = P.wonders.filter(function (x) { return x.id === wid; })[0]; if (!w || w.card || w.out) throw new Error('bad wonder');
    w.card = card; G.built++; if (i != null) takeCell(G, i); G.ev.push({ t: 'wonder', p: p, w: wid, id: card, i: i, paid: paid });
    var d = C(wid);
    if (d.coin) addCoins(G, p, d.coin);
    if (d.steal) { var o2 = other(p); G.players[o2].coins = Math.max(0, G.players[o2].coins - d.steal); }
    if (d.shields) milMove(G, p, d.shields);
    if (d.destroy && !G.over) { var lst = G.players[other(p)].cards.filter(function (id) { return C(id).col === d.destroy; }); if (lst.length) G.pend.push({ type: 'destroy', pl: p, list: lst }); }
    if (d.revive && G.discard.length && !G.over) G.pend.push({ type: 'revive', pl: p });
    if (d.library && !G.over && G.tokensBox.length) { var lib = shuffle(G, G.tokensBox).slice(0, 3); G.pend.push({ type: 'token', pl: p, from: 'lib', list: lib }); }
    if (G.halls && !G.over) X.pays(G, 'wonder');
    if (d.ask && !G.over) d.ask.forEach(function (k) { G.pend.push(X.ask(p, k)); });
    if (G.built >= cap(G)) { G.ev.push({ t: 'wondersClosed' }); if (G.x) G.players.forEach(function (Q) { Q.wonders.forEach(function (x) { if (!x.card) x.out = 1; }); }); }   // the last one leaves the game for good
    return !!(d.again || hasTok(G, p, 't-theology'));
  }
  function act(G, m) {
    G.ev = []; var p = sideToAct(G), P = p != null ? G.players[p] : null;
    if (G.over) return G;
    if (m.t === 'pick') {
      var k = G.draft.avail.indexOf(m.w); if (k < 0) throw new Error('bad pick');
      G.draft.avail.splice(k, 1); P.wonders.push({ id: m.w, card: null }); G.draft.n++; G.ev.push({ t: 'pick', p: p, w: m.w }); if (G.halls) X.picked(G, p, m.w);
      if (G.draft.avail.length === 1) { var lp = G.lead ? 1 : DRAFT_ORDER[G.draft.n] ^ (G.firstSeat | 0), lw = G.draft.avail.pop(); G.players[lp].wonders.push({ id: lw, card: null }); G.draft.n++; G.ev.push({ t: 'pick', p: lp, w: lw, auto: 1 }); if (G.halls) X.picked(G, lp, lw); if (G.lead) X.leadWonder(G, lw); } // the last wonder of a group goes to its player without a choice (W492)
      var half = G.draft.pool.length / 2; if (G.draft.n === half) G.draft.avail = G.draft.pool.slice(half);
      if (G.draft.n >= 2 * half) { G.phase = 'play'; startAge(G, 1); G.turn = G.firstSeat | 0; } // the player who picked the first wonder opens Age I
      return G;
    }
    if (m.t === 'first') { G.turn = m.who; G.pend.shift(); G.ev.push({ t: 'first', who: m.who }); return G; }
    if (m.t === 'token') {
      var pd = G.pend[0], ok = pd.from === 'lib' ? pd.list.indexOf(m.id) >= 0 : G.tokensUp.indexOf(m.id) >= 0; if (!ok) throw new Error('bad token');
      if (pd.from !== 'lib') G.tokensUp.splice(G.tokensUp.indexOf(m.id), 1); else G.tokensBox.splice(G.tokensBox.indexOf(m.id), 1);
      P.tokens.push(m.id); G.pend.shift(); G.ev.push({ t: 'token', p: p, id: m.id });
      var d = C(m.id); if (d.coin) addCoins(G, p, d.coin); if (d.sci) checkSci(G, p, d.sci);
      endMoveAfterPend(G); return G;
    }
    if (m.t === 'destroy') {
      var o = other(p), L = G.players[o].cards; L.splice(L.indexOf(m.id), 1); G.discard.push(m.id); G.pend.shift(); G.ev.push({ t: 'destroy', p: o, id: m.id });
      endMoveAfterPend(G); return G;
    }
    if (m.t === 'revive') {
      var j = G.discard.indexOf(m.id); G.discard.splice(j, 1); G.pend.shift(); G.ev.push({ t: 'revive', p: p, id: m.id });
      gainCard(G, p, C(m.id), false); endMoveAfterPend(G); return G;
    }
    if (m.t === 'ans') {
      var q = G.pend[0]; if (!q || q.type !== 'ask' || X.Q[q.k].o(G, q).indexOf(m.v) < 0) throw new Error('bad answer');
      G.pend.shift(); X.Q[q.k].f(G, q, m.v); endMoveAfterPend(G); return G;
    }
    if (m.t === 'lead') { G.lastTaker = p; endMove(G, X.lead(G, m)); return G; }
    if (m.t === 'plot') { if (!X.plotMoves(G, p).some(function (x) { return x.id === m.id; })) throw new Error('bad plot'); G.mid = 1; G.plotted = 1; G.lastTaker = p; X.trigger(G, p, m.id); finishTurn(G); return G; }   // on top of the turn
    if (m.t === 'prep') { G.lastTaker = p; X.prep(G, p, m.i, m.id); endMove(G, false); return G; }
    if (m.t === 'god') { G.lastTaker = p; X.callGod(G, p, m); endMove(G, false); return G; }
    // board moves
    var cell = G.pyr[m.i], c = C(cell.id); G.lastTaker = p;
    var again = false;
    if (m.t === 'discard') {
      var g = discardGain(G, p); addCoins(G, p, g); G.discard.push(c.id); takeCell(G, m.i); G.ev.push({ t: 'discard', p: p, id: c.id, i: m.i, n: g });
    } else if (m.t === 'build') {
      var bi = buildInfo(G, p, c); if (!bi.ok) throw new Error('cannot afford');
      spend(G, p, bi.coins); if (bi.trade && hasTok(G, other(p), 't-economy')) addCoins(G, other(p), bi.trade);
      G.ev.push({ t: 'build', p: p, id: c.id, i: m.i, paid: bi.coins, chain: bi.chain }); takeCell(G, m.i); gainCard(G, p, c, bi.chain);
    } else if (m.t === 'wonder') {
      var wi = wonderInfo(G, p, m.w); if (!wi.ok || G.built >= cap(G)) throw new Error('cannot wonder');
      if (!P.wonders.some(function (x) { return x.id === m.w && !x.card; })) throw new Error('bad wonder');
      spend(G, p, wi.coins); if (wi.trade && hasTok(G, other(p), 't-economy')) addCoins(G, other(p), wi.trade);
      again = raise(G, p, m.w, c.id, wi.coins, m.i);
    } else throw new Error('bad move ' + m.t);
    endMove(G, again); return G;
  }
  function endMoveAfterPend(G) { finishTurn(G); }
  // masked copy for AI/search: hidden pyramid cards and future decks are unknown
  function mask(G) { var g = clone(G); g.decks = {}; g.pyr.forEach(function (c) { if (!c.up) c.id = null; }); g.tokensBox = []; if (G.x) X.mask(g); return g; }
  function checkInvariants(G) {
    var e = [], seen = {};
    function see(id, w) { if (id == null) return; if (seen[id]) e.push('dup ' + id + ' ' + w + '/' + seen[id]); seen[id] = w; }
    G.players.forEach(function (P, p) { P.cards.forEach(function (id) { see(id, 'city' + p); }); P.wonders.forEach(function (w) { if (w.card && w.card !== 'leader') see(w.card, 'wond' + p); }); if (P.coins < 0) e.push('neg coins'); });
    G.discard.forEach(function (id) { see(id, 'disc'); }); G.pyr.forEach(function (c) { if (c.taken && c.id != null) { } });
    var tk = {}; G.players.forEach(function (P) { P.tokens.forEach(function (t) { if (tk[t]) e.push('dup token ' + t); tk[t] = 1; }); });
    G.tokensUp.forEach(function (t) { if (tk[t]) e.push('token both'); });
    if (G.x) X.check(G, see, e);
    if (Math.abs(G.mil) > 9) e.push('mil range'); if (G.built > cap(G)) e.push('wonders>7');
    if (G.phase === 'play' && !G.over && !G.pend.length && sideToAct(G) != null && !validMoves(G).length) e.push('stuck');
    return e;
  }
  var X = D.boxRules({ other: other, shuffle: shuffle, covered: covered, builtWonders: builtWonders, purse: purse, spend: spend, addCoins: addCoins, milMove: milMove, checkSci: checkSci, hasTok: hasTok, win: win, cap: cap, raise: raise, gainCard: gainCard, count: count, ownsSym: ownsSym, sciCounts: sciCounts, rnd: rnd, available: available });
  TT.E = { X: X, purse: purse, newGame: newGame, clone: clone, sideToAct: sideToAct, validMoves: validMoves, apply: apply, performMove: function (G, m) { return apply(G, m); }, mask: mask, score: score, buildInfo: buildInfo, wonderInfo: wonderInfo, discardGain: discardGain, available: available, covered: covered,
    count: count, fixedProd: fixedProd, choiceProd: choiceProd, sciCounts: sciCounts, ownsSym: ownsSym, hasTok: hasTok, builtWonders: builtWonders, checkInvariants: checkInvariants, other: other, C: C, milVP: milVP, guildCount: guildCount, cap: cap, unitPrice: unitPrice, payFor: payFor, rnd: rnd };
  if (typeof module !== 'undefined') module.exports = TT.E;
})();
