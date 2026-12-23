// Onyx Atelier rules engine. State G is JSON-safe (no functions). Every rule of the original duel, one for one. (FLAG: none)
var OE = (function () {
  var COLS = ['w', 'u', 'g', 'r', 'k'];            // gem colours: diamond, sapphire, emerald, ruby, onyx
  var TOK = ['w', 'u', 'g', 'r', 'k', 'p', 'o'];   // + pearl, gold
  var D = (typeof OD !== 'undefined') ? OD : require('./data.js');
  var GL = (typeof OG !== 'undefined') ? OG : require('./glass.js'), SHOP = GL.SHOP;
  var TOK2 = ['w', 'u', 'g', 'r', 'k', 'v', 'p', 'o'];   // + glass (The Glassworks: G.x2)
  var CARDS = D.CARDS, ROYALS = D.ROYALS.concat(GL.ROYALS), SPIRAL = D.SPIRAL;
  var WIN = { pts: 20, crowns: 10, colour: 10 }, HAND = 10, RES = 3, LIM0 = { win: WIN, hand: HAND, res: RES };
  // the stop rules of this game (G.rule, story chapters only): win targets, token limit, kept jewels; the defaults when a key is absent
  function lim(G) {
    if (!G || !G.rule) return LIM0;
    var r = G.rule, w = r.win || {};
    return { win: { pts: w.pts != null ? w.pts : WIN.pts, crowns: w.crowns != null ? w.crowns : WIN.crowns, colour: w.colour != null ? w.colour : WIN.colour },
      hand: r.hand != null ? r.hand : HAND, res: r.keep != null ? r.keep : RES };
  }

  function rnd(G) { var t = (G.seed = (G.seed + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(G) * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function clone(G) { return dup(G); }
  function dup(v) {   // deep copy of JSON-safe state, same result as JSON round-trip (undefined keys dropped), ~5x faster
    if (v === null || typeof v !== 'object') return v;
    if (Array.isArray(v)) { var a = new Array(v.length); for (var i = 0; i < v.length; i++) a[i] = v[i] === undefined ? null : dup(v[i]); return a; }
    var o = {}; for (var k in v) if (v[k] !== undefined) o[k] = dup(v[k]); return o;
  }
  function other(i) { return 1 - i; }
  function cnt() { var o = {}; TOK.forEach(function (c) { o[c] = 0; }); return o; }

  function newGame(seed, first, x2) {   // x2: with The Glassworks
    var G = { seed: (seed >>> 0) || 1, turn: first || 0, first: first || 0, bag: [], board: [], decks: [[], [], []], pyr: [[], [], []],
      royals: D.ROYALS.map(function (r) { return r.id; }), fav: 3, pl: [], pend: null, q: [], again: false, over: null, n: 0, log: [], last: null };
    COLS.forEach(function (c) { for (var i = 0; i < D.COUNTS.gem; i++) G.bag.push(c); });
    for (var i = 0; i < D.COUNTS.pearl; i++) G.bag.push('p');
    for (i = 0; i < D.COUNTS.gold; i++) G.bag.push('o');
    if (x2) for (i = 0; i < GL.GLASS; i++) G.bag.push('v');
    shuffle(G, G.bag);
    for (i = 0; i < 25; i++) G.board.push(null);
    fill(G);
    CARDS.forEach(function (c) { G.decks[c.lvl - 1].push(c.id); });
    G.decks.forEach(function (d) { shuffle(G, d); });
    [5, 4, 3].forEach(function (n, l) { for (var k = 0; k < n; k++) G.pyr[l].push(G.decks[l].pop()); });
    for (i = 0; i < 2; i++) G.pl.push({ t: cnt(), cards: [], att: {}, res: [], fav: 0, roy: [] });
    if (x2) {
      G.x2 = 1; G.royals = shuffle(G, ROYALS.map(function (r) { return r.id; })); G.royDeck = G.royals.splice(4); G.shopDeck = shuffle(G, SHOP.map(function (s) { return s.id; })); G.shop = G.shopDeck.splice(0, 3);
      G.pl.forEach(function (P) { P.t.v = 0; P.shop = []; P.used = {}; });
    }
    gainFav(G, other(G.first));   // the second player starts with one privilege
    return G;
  }
  // bag -> board, spiral from the centre, empty spaces only
  function fill(G) { for (var i = 0; i < SPIRAL.length && G.bag.length; i++) { var s = SPIRAL[i]; if (G.board[s] === null) G.board[s] = G.bag.pop(); } }
  function gainFav(G, p) {
    var me = G.pl[p], op = G.pl[other(p)];
    if (G.fav > 0) { G.fav--; me.fav++; return 'supply'; }
    if (op.fav > 0) { op.fav--; me.fav++; return 'rival'; }
    return null;
  }
  function card(id) { return CARDS[id]; }
  function royal(id) { return ROYALS[id]; }
  function toks(G) { return G.x2 ? TOK2 : TOK; }
  function has(P, k) { return !!P.shop && P.shop.some(function (s) { return SHOP[s].k === k; }); }
  function ready(P, k) { var r = P.shop ? P.shop.filter(function (s) { return SHOP[s].k === k && !P.used[s]; }) : []; return r.length ? r[0] : -1; }   // the card with this work, not yet used this turn
  function resLim(P, G) { return has(P, 'case') ? Math.max(5, lim(G).res) : lim(G).res; }
  function held(P) { return tokens(P) - (has(P, 'crate') ? P.t.v : 0); }   // what counts for the token limit
  function goals(P, G) { var W = lim(G).win; if (!G || !G.x2) return W; var r = function (ab) { return P.roy.some(function (id) { return ROYALS[id].ab === ab; }); }; return { pts: W.pts, crowns: r('cr9') ? Math.min(9, W.crowns) : W.crowns, colour: r('col9') ? Math.min(9, W.colour) : W.colour }; }
  function colourOf(P, id) { var c = card(id); return c.b === 'x' ? (P.att[id] || null) : c.b; }
  function bonus(P, col) { var n = 0; P.cards.forEach(function (id) { if (colourOf(P, id) === col) n += card(id).n; }); return n; }
  function bonuses(P) { var o = { w: 0, u: 0, g: 0, r: 0, k: 0 }; for (var i = 0; i < P.cards.length; i++) { var id = P.cards[i], col = colourOf(P, id); if (col) o[col] += card(id).n; } return o; }
  function crowns(P) { var n = 0; P.cards.forEach(function (id) { n += card(id).cr; }); return n + (has(P, 'tiara') ? 2 : 0); }
  function points(P) { var n = 0; P.cards.forEach(function (id) { n += card(id).pts; }); P.roy.forEach(function (id) { n += ROYALS[id].pts; }); return n; }
  function colourPts(P, col) { var n = 0; P.cards.forEach(function (id) { if (colourOf(P, id) === col) n += card(id).pts; }); return n; }
  function bestColour(P) {
    var t = { w: 0, u: 0, g: 0, r: 0, k: 0 }, b = COLS[0], v = -1;
    for (var i = 0; i < P.cards.length; i++) { var col = colourOf(P, P.cards[i]); if (col) t[col] += card(P.cards[i]).pts; }
    COLS.forEach(function (c) { if (t[c] > v) { v = t[c]; b = c; } }); return { c: b, v: v };
  }
  function tokens(P) { var n = 0; TOK.forEach(function (c) { n += P.t[c]; }); return n + (P.t.v || 0); }
  function hasColoured(P) { return P.cards.some(function (id) { var b = card(id).b; return b && b !== 'x'; }); }
  // what buying costs: {ok, pay:{colour:n}, gold:n}
  function price(P, id, bon, use, shop) {   // bon: P's bonuses if the caller already has them; use: glass spent on my workshop's discounts; shop: id is a workshop card
    var c = shop ? SHOP[id] : card(id), b = bon || bonuses(P);
    if (c.b === 'x' && !hasColoured(P)) return { ok: false, why: 'wild' };
    var need = needOf(c.c, b); if (use && !lower(P, need, use)) return { ok: false, why: 'use' };
    return settleUp(P, need);
  }
  var NEED = ['w', 'u', 'g', 'r', 'k', 'p', 'v'];
  function needOf(c, b) { var n = {}; NEED.forEach(function (k) { n[k] = Math.max(0, (c[k] || 0) - (b[k] || 0)); }); n.o = c.o || 0; return n; }
  function settleUp(P, need) {   // gold stands for whatever is missing, glass too; a gold in the cost itself is always a gold
    var pay = {}, short = need.o; NEED.forEach(function (k) { var use = Math.min(need[k], P.t[k] || 0); if (use) pay[k] = use; short += need[k] - use; });
    return { ok: short <= P.t.o, pay: pay, gold: short, short: Math.max(0, short - P.t.o) };
  }
  // the discounts of my workshop. use = { card id: dye 1-2 (glass) | mix 'r' or 'rg' (a colour for each glass) | deep 'r' | milk 1 }; false if a glass would do nothing
  function lower(P, need, use) {
    return Object.keys(use).every(function (id) {
      var s = SHOP[id], v = use[id]; if (!s || P.shop.indexOf(+id) < 0 || P.used[id]) return false;
      var cut = function (k, n, g) { if (!(need[k] > 0)) return false; need[k] = Math.max(0, need[k] - n); need.v += g; return true; };
      if (s.k === 'dye') return (v === 1 || v === 2) && cut(s.a, 2, 1) && (v < 2 || cut(s.a, 2, 1));
      if (s.k === 'milk') return v === 1 && cut('p', 1, 1);
      if (typeof v !== 'string' || !v.split('').every(function (k) { return COLS.indexOf(k) >= 0; })) return false;
      if (s.k === 'deep') return v.length === 1 && cut(v, 3, 2);
      return s.k === 'mix' && v.length >= 1 && v.length <= 2 && v.split('').every(function (k) { return cut(k, 1, 1); });
    });
  }
  function waysOf(id, need) {   // every way to use one discount card (on what a purchase still needs)
    var s = SHOP[id]; if (s.k === 'dye') return !need || need[s.a] > 2 ? [1, 2] : need[s.a] ? [1] : []; if (s.k === 'milk') return !need || need.p ? [1] : []; if (s.k !== 'mix' && s.k !== 'deep') return [];
    var C = need ? COLS.filter(function (k) { return need[k] > 0; }) : COLS; if (s.k === 'deep') return C;
    var o = C.slice(); C.forEach(function (a, i) { C.slice(i).forEach(function (b) { o.push(a + b); }); }); return o;
  }
  // the discounts that make a purchase cheapest (fewest missing, then the least valuable tokens); null = none helps
  function bestUse(P, id, bon, shop) {
    if (!P.shop || !(P.t.v + P.t.o)) return null; var mine = P.shop.filter(function (s) { return !P.used[s] && waysOf(s).length; }); if (!mine.length) return null;
    var c = shop ? SHOP[id] : card(id), b = bon || bonuses(P); if (c.b === 'x' && !hasColoured(P)) return null;
    var best = null, bv = Infinity;
    (function go(i, use, need) {
      if (i === mine.length) { var pr = settleUp(P, need), v = pr.short * 100 + pr.gold * 2.2; Object.keys(pr.pay).forEach(function (k) { v += pr.pay[k] * (k === 'p' ? 1.7 : k === 'v' ? 1.2 : 1); }); if (v < bv - 1e-9) { bv = v; best = use; } return; }
      go(i + 1, use, need); if (need.v > P.t.v + P.t.o) return;
      waysOf(mine[i], need).forEach(function (w) { var n = {}, o = {}, u = {}, k; for (k in need) n[k] = need[k]; o[mine[i]] = w; if (!lower(P, n, o)) return; for (k in use) u[k] = use[k]; u[mine[i]] = w; go(i + 1, u, n); });
    })(0, {}, needOf(c.c, b));
    return Object.keys(best).length ? best : null;
  }
  function lines() {   // every straight run of 1-3 board spaces (rows, columns, both diagonals)
    if (lines.c) return lines.c;
    var out = [], dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
      out.push([r * 5 + c]);
      dirs.forEach(function (d) {
        for (var len = 2; len <= 3; len++) { var run = [], ok = true;
          for (var k = 0; k < len; k++) { var rr = r + d[0] * k, cc = c + d[1] * k; if (rr < 0 || rr > 4 || cc < 0 || cc > 4) { ok = false; break; } run.push(rr * 5 + cc); }
          if (ok) out.push(run); }
      });
    }
    return (lines.c = out);
  }
  function canTake(G, cells) { return cells.every(function (s) { var t = G.board[s]; return t && t !== 'o'; }); }
  function slots(G) { var o = []; G.pyr.forEach(function (row, l) { row.forEach(function (id, i) { if (id !== null && id !== undefined) o.push({ l: l, i: i, id: id }); }); }); return o; }

  // two people on one device: seat 0 is always the one who holds it, so the table is turned round between turns
  function flip(G) { G.pl.reverse(); G.turn = 1 - G.turn; G.first = 1 - G.first; if (G.over) G.over.winner = 1 - G.over.winner; G.last = null; return G; }

  function sideToAct(G) { return G.over ? -1 : G.turn; }
  function mandatory(G) {
    var P = G.pl[G.turn], out = [];
    lines().forEach(function (run) { if (canTake(G, run)) out.push({ t: 'take', cells: run.slice() }); });
    if (P.res.length < resLim(P, G)) {
      G.board.forEach(function (t, s) {
        if (t !== 'o') return;
        slots(G).forEach(function (x) { out.push({ t: 'reserve', gold: s, l: x.l, i: x.i }); });
        G.decks.forEach(function (d, l) { if (d.length) out.push({ t: 'reserve', gold: s, l: l, deck: true }); });
      });
    }
    slots(G).forEach(function (x) { if (price(P, x.id).ok) out.push({ t: 'buy', l: x.l, i: x.i }); });
    P.res.forEach(function (id, i) { if (price(P, id).ok) out.push({ t: 'buy', res: i }); });
    if (G.x2) {
      var bn = bonuses(P), add = function (m, id, shop) { var u = bestUse(P, id, bn, shop); if (u && price(P, id, bn, u, shop).ok) { m.use = u; out.push(m); } };
      G.shop.forEach(function (id, i) { if (id !== null && price(P, id, null, null, true).ok) out.push({ t: 'shop', i: i }); });
      if (P.shop.some(function (s) { return !P.used[s] && waysOf(s).length; })) { slots(G).forEach(function (x) { add({ t: 'buy', l: x.l, i: x.i }, x.id); }); P.res.forEach(function (id, i) { add({ t: 'buy', res: i }, id); }); G.shop.forEach(function (id, i) { if (id !== null) add({ t: 'shop', i: i }, id, true); }); }
    }
    return out;
  }
  // what my workshop can do now, at the end of my turn; gold may stand for the glass
  function endMoves(G) {
    var P = G.pl[G.turn], O = G.pl[other(G.turn)], n = P.t.v + P.t.o, out = [];
    P.shop.forEach(function (id) {
      if (P.used[id]) return; var k = SHOP[id].k;
      if (k === 'court' && n > P.roy.length) G.royals.forEach(function (r) { out.push({ t: 'end', id: id, roy: r }); });
      if (k === 'night' && n && P.fav && !G.again) out.push({ t: 'end', id: id });
      if (k === 'hook' && n && P.fav && tokens(O) > O.t.o) out.push({ t: 'end', id: id });
      if (k === 'spy' && n > 1 && P.res.length < resLim(P, G)) G.decks.forEach(function (d, l) { if (d.length) out.push({ t: 'end', id: id, l: l }); });
    });
    return out;
  }
  function keeps(G) { var o = []; slots(G).forEach(function (x) { o.push({ t: 'keep', l: x.l, i: x.i }); }); G.decks.forEach(function (d, l) { if (d.length) o.push({ t: 'keep', l: l, deck: true }); }); return o; }
  function gems(G, c) { return G.board.some(function (t) { return t && (c ? t === c : t !== 'o'); }); }
  function canRefill(G) { return G.bag.length > 0 && G.board.indexOf(null) >= 0; }   // with The Glassworks the bag is never empty: a full tray needs no refill
  function validMoves(G) {
    if (G.over) return [];
    var P = G.pl[G.turn], O = G.pl[other(G.turn)], q = G.pend, out = [];
    if (q) {
      if (q.h === 'wild') COLS.forEach(function (c) { if (P.cards.some(function (id) { return card(id).b === c; })) out.push({ t: 'wild', c: c }); });
      else if (q.h === 'tok') G.board.forEach(function (t, s) { if (t && (q.any ? t !== 'o' : t === q.c)) out.push({ t: 'tok', cell: s }); });
      else if (q.h === 'steal') toks(G).forEach(function (c) { if (c !== 'o' && O.t[c] > 0) out.push({ t: 'steal', c: c }); });
      else if (q.h === 'royal') G.royals.forEach(function (id) { out.push({ t: 'royal', id: id }); });
      else if (q.h === 'disc') toks(G).forEach(function (c) { if (P.t[c] > 0 && !(c === 'v' && has(P, 'crate'))) out.push({ t: 'disc', c: c }); });
      else if (q.h === 'fav2') G.board.forEach(function (t, s) { if (t && t !== 'o') out.push({ t: 'fav2', cell: s }); });
      else if (q.h === 'many') G.board.forEach(function (t, s) { if (t && t !== 'o' && (!q.c || t === q.c)) out.push({ t: 'many', cell: s }); });
      else if (q.h === 'bag') out.push({ t: 'bag' });
      else if (q.h === 'keep') out = keeps(G);
      else if (q.h === 'gift') { G.shop.forEach(function (id, i) { if (id !== null) out.push({ t: 'gift', i: i }); }); if (G.shopDeck.length) out.push({ t: 'gift', deck: true }); }
      else if (q.h === 'end') out = endMoves(G);
      else if (q.h === 'peek') q.ids.forEach(function (id, k) { out.push({ t: 'peek', k: k }); if (q.ids.length > 2) out.push({ t: 'peek', k: k, f: 1 }); });   // f: the other two go to the bottom the other way round
      if (q.opt) out.push({ t: 'done' });
      return out;
    }
    var man = mandatory(G);
    if (P.fav > 0 && !G.refilled) G.board.forEach(function (t, s) { if (t && t !== 'o') out.push({ t: 'fav', cell: s }); });
    if (canRefill(G)) out.push({ t: 'refill' });
    if (man.length) return out.concat(man);
    if (!out.length) out.push({ t: 'pass' });   // nothing at all is possible (never seen in play)
    return out;
  }
  // paying with gold although I hold the gem: move.gold = {colour: how many of the gems of the usual payment are paid with gold instead}
  function goldPay(P, pr, gold) {
    var out = { ok: pr.ok, pay: {}, gold: pr.gold, short: pr.short }, bad = false; Object.keys(pr.pay).forEach(function (k) { out.pay[k] = pr.pay[k]; });
    Object.keys(gold).forEach(function (k) { var n = gold[k]; if (!Number.isInteger(n) || n < 1 || !(pr.pay[k] >= n)) { bad = true; return; } out.pay[k] -= n; if (!out.pay[k]) delete out.pay[k]; out.gold += n; });
    return bad || !pr.ok || out.gold > P.t.o ? null : out;
  }
  function buyId(G, m) { return m.t === 'shop' ? G.shop && G.shop[m.i] : m.res !== undefined ? G.pl[G.turn].res[m.res] : G.pyr[m.l] && G.pyr[m.l][m.i]; }
  function legal(G, m) {
    if (m && (m.t === 'buy' || m.t === 'shop') && (m.gold || m.use)) {
      var id = buyId(G, m), P = G.pl[G.turn]; if (G.over || G.pend || id === undefined || id === null || m.use && !G.x2) return false;
      var pr = price(P, id, null, m.use, m.t === 'shop'); return pr.ok && (!m.gold || !!goldPay(P, pr, m.gold));
    }
    var k = JSON.stringify(m); return validMoves(G).some(function (x) { return JSON.stringify(x) === k; }); }
  function log(G, s) { G.log.push(s); if (G.log.length > 80) G.log.shift(); }

  function takeCard(G, l, i) { var id = G.pyr[l][i]; G.pyr[l][i] = G.decks[l].length ? G.decks[l].pop() : null; return id; }
  function performMove(G, m, trusted) {   // trusted: m came straight from validMoves(G) (AI search), skip the legality re-check
    if (!trusted && !legal(G, m)) throw new Error('illegal move ' + JSON.stringify(m));
    var p = G.turn, P = G.pl[p], O = G.pl[other(p)], ev = { p: p, m: m };
    G.last = ev;
    if (m.t === 'fav') { P.fav--; G.fav++; ev.got = G.board[m.cell]; P.t[ev.got]++; G.board[m.cell] = null; log(G, p + ' fav ' + ev.got);
      var dbl = ready(P, 'seal'); if (dbl >= 0) { P.used[dbl] = 1; if (gems(G)) G.pend = { h: 'fav2', opt: 1 }; } return ev; }
    if (G.pend && G.pend.h === 'fav2') { G.pend = null; if (m.t === 'fav2') { ev.got = G.board[m.cell]; P.t[ev.got]++; G.board[m.cell] = null; log(G, p + ' fav2 ' + ev.got); } return ev; }   // still before my action
    if (m.t === 'refill') { var placed = G.bag.length; shuffle(G, G.bag); fill(G); G.refilled = true; ev.placed = placed; ev.fav = gainFav(G, other(p)); log(G, p + ' refill'); return ev; }
    if (m.t === 'take') {
      ev.got = m.cells.map(function (s) { var t = G.board[s]; G.board[s] = null; P.t[t]++; return t; });
      var pearls = ev.got.filter(function (t) { return t === 'p'; }).length;
      var three = ev.got.length === 3 && ev.got[0] === ev.got[1] && ev.got[1] === ev.got[2];
      if (three || pearls >= 2) ev.fav = gainFav(G, other(p));
      log(G, p + ' take ' + ev.got.join(''));
      return endAction(G, ev);
    }
    if (m.t === 'reserve') {
      G.board[m.gold] = null; P.t.o++;
      var id = m.deck ? G.decks[m.l].pop() : takeCard(G, m.l, m.i);
      P.res.push(id); ev.id = id; log(G, p + ' reserve ' + id); if (has(P, 'case')) G.q.push({ h: 'keep', opt: 1 });
      return endAction(G, ev);
    }
    if (m.t === 'buy' || m.t === 'shop') {
      var cid = buyId(G, m), sh = m.t === 'shop';
      var pr = price(P, cid, null, m.use, sh); if (m.use) Object.keys(m.use).forEach(function (k) { P.used[k] = 1; }); if (m.gold) pr = goldPay(P, pr, m.gold);
      Object.keys(pr.pay).forEach(function (k) { P.t[k] -= pr.pay[k]; for (var n = 0; n < pr.pay[k]; n++) G.bag.push(k); });
      P.t.o -= pr.gold; for (var n2 = 0; n2 < pr.gold; n2++) G.bag.push('o');
      if (sh) { giveShop(G, P, m); ev.id = cid; ev.pay = pr; log(G, p + ' shop ' + cid); return endAction(G, ev); }
      if (m.res !== undefined) P.res.splice(m.res, 1); else takeCard(G, m.l, m.i);
      P.cards.push(cid); ev.id = cid; ev.pay = pr;
      var c = card(cid);
      if (c.b === 'x') G.q.push({ h: 'wild', id: cid });
      if (c.ab) G.q.push({ h: c.ab, id: cid });
      log(G, p + ' buy ' + cid);
      return endAction(G, ev);
    }
    if (m.t === 'pass') { log(G, p + ' pass'); return endAction(G, ev); }
    // answers to a pending question
    var q = G.pend; G.pend = null;
    if (m.t === 'wild') { P.att[q.id] = m.c; }
    else if (m.t === 'tok') { ev.got = G.board[m.cell]; P.t[ev.got]++; G.board[m.cell] = null; if (q.any && ev.got === q.c && gems(G, q.c)) { G.pend = { h: 'tok', c: q.c, id: q.id, opt: 1 }; return ev; } }
    else if (m.t === 'steal') { O.t[m.c]--; P.t[m.c]++; ev.got = m.c; }
    else if (m.t === 'royal') { G.royals.splice(G.royals.indexOf(m.id), 1); P.roy.push(m.id); var R = ROYALS[m.id]; if (R.ab) G.q.push({ h: R.ab, roy: m.id }); }
    else if (G.x2 && works(G, m, q, ev)) return ev;
    else if (m.t === 'disc') { P.t[m.c]--; G.bag.push(m.c); }
    return resolve(G, ev);
  }
  function giveShop(G, P, m) { var id; if (m.deck) id = G.shopDeck.shift(); else { id = G.shop[m.i]; G.shop[m.i] = G.shopDeck.length ? G.shopDeck.shift() : null; } P.shop.push(id); return id; }
  function spend(G, P, n) { var out = []; while (n-- > 0) { var c = P.t.v ? 'v' : 'o'; P.t[c]--; G.bag.push(c); out.push(c); } return out; }
  // the answers only The Glassworks asks for; true = the same question goes on
  function works(G, m, q, ev) {
    var P = G.pl[G.turn], id;
    if (m.t === 'many') { ev.got = G.board[m.cell]; P.t[ev.got]++; G.board[m.cell] = null; var c = q.same ? ev.got : null; if (q.n > 1 && gems(G, c)) { G.pend = { h: 'many', n: q.n - 1, same: q.same, c: c, roy: q.roy, opt: 1 }; return true; } }
    else if (m.t === 'bag') { ev.got = G.bag.splice(Math.floor(rnd(G) * G.bag.length), 1)[0]; P.t[ev.got]++; if (q.n > 1 && G.bag.length) { G.pend = { h: 'bag', n: q.n - 1, roy: q.roy, opt: 1 }; return true; } }
    else if (m.t === 'keep') { ev.id = m.deck ? G.decks[m.l].pop() : takeCard(G, m.l, m.i); P.res.push(ev.id); }
    else if (m.t === 'gift') ev.id = giveShop(G, P, m);
    else if (m.t === 'peek') { ev.id = q.ids[m.k]; P.res.push(ev.id); var rest = q.ids.filter(function (x, k) { return k !== m.k; }); if (m.f) rest.reverse(); rest.forEach(function (x) { G.decks[q.l].unshift(x); }); }
    else if (m.t === 'done') { if (q.h === 'end') G.endDone = 1; }
    else if (m.t === 'end') {
      var k = SHOP[m.id].k; P.used[m.id] = 1; ev.paid = spend(G, P, k === 'court' ? 1 + P.roy.length : k === 'spy' ? 2 : 1);
      if (k === 'court') { id = G.royals.indexOf(m.roy); if (G.royDeck.length) G.royals[id] = G.royDeck.shift(); else G.royals.splice(id, 1); P.roy.push(m.roy); if (ROYALS[m.roy].ab) G.q.push({ h: ROYALS[m.roy].ab, roy: m.roy }); }
      if (k === 'night' || k === 'hook') { P.fav--; G.fav++; if (k === 'night') G.again = true; else G.q.push({ h: 'steal', shop: m.id }); }
      if (k === 'spy') { var top = []; while (top.length < 3 && G.decks[m.l].length) top.push(G.decks[m.l].pop()); G.pend = { h: 'peek', l: m.l, ids: top }; return true; }
    }
    return false;
  }
  function endAction(G, ev) { G.acted = true; return resolve(G, ev); }
  // work through queued abilities, royal choices, the 10-token limit, the win check, then the next turn
  function resolve(G, ev) {
    var p = G.turn, P = G.pl[p], O = G.pl[other(p)];
    while (G.q.length) {
      var it = G.q.shift();
      if (it.h === 'again') { G.again = true; continue; }
      if (it.h === 'priv') { gainFav(G, p); continue; }
      if (it.h === 'wild') { G.pend = it; return ev; }
      if (it.h === 'keep') { if (P.res.length < resLim(P, G) && keeps(G).length) { G.pend = it; return ev; } continue; }
      if (it.h === 'gold') { if (gems(G, 'o')) { G.pend = { h: 'tok', c: 'o', roy: it.roy }; return ev; } continue; }
      if (it.h === 'gift') { if (G.shopDeck.length || G.shop.some(function (x) { return x !== null; })) { G.pend = it; return ev; } continue; }
      if (it.h === 'four' || it.h === 'three') { if (gems(G)) { G.pend = { h: 'many', n: it.h === 'four' ? 4 : 3, same: it.h === 'four', c: null, roy: it.roy, opt: 1 }; return ev; } continue; }
      if (it.h === 'bag') { if (G.bag.length) { G.pend = { h: 'bag', n: 2, roy: it.roy, opt: 1 }; return ev; } continue; }
      if (it.h === 'token' && ready(P, 'lens') >= 0 && gems(G)) { P.used[ready(P, 'lens')] = 1; G.pend = { h: 'tok', c: colourOf(P, it.id), id: it.id, any: 1 }; return ev; }
      if (it.h === 'token') { var col = colourOf(P, it.id); if (G.board.some(function (t) { return t === col; })) { G.pend = { h: 'tok', c: col, id: it.id }; return ev; } continue; }
      if (it.h === 'steal') { if (tokens(O) > O.t.o) { G.pend = { h: 'steal', id: it.id, roy: it.roy }; return ev; } continue; }
    }
    var cr = crowns(P);
    if (G.royals.length && ((cr >= 3 && (G.x2 || P.roy.length < 1) && !P.rq1) || (cr >= 6 && (G.x2 || P.roy.length < 2) && !P.rq2))) {   // a patron from the Court mirror does not use up the ones for crowns
      if (cr >= 3 && !P.rq1) P.rq1 = 1; else P.rq2 = 1;
      G.pend = { h: 'royal' }; return ev;
    }
    if (G.x2 && !G.endDone) { if (endMoves(G).length) { G.pend = { h: 'end', opt: 1 }; return ev; } G.endDone = 1; }
    if (held(P) > lim(G).hand) { G.pend = { h: 'disc', n: held(P) - lim(G).hand }; return ev; }
    var w = winOf(P, G); if (w) { G.over = { winner: p, how: w }; log(G, p + ' wins ' + w); return ev; }
    G.acted = false; G.refilled = false; G.n++; if (G.x2) { G.endDone = 0; P.used = {}; }
    if (G.again) { G.again = false; ev.again = true; } else G.turn = other(p);
    return ev;
  }
  function winOf(P, G) {
    var W = goals(P, G);
    if (points(P) >= W.pts) return 'points';
    if (crowns(P) >= W.crowns) return 'crowns';
    if (COLS.some(function (c) { return colourPts(P, c) >= W.colour; })) return 'colour';
    return null;
  }
  // a level-1 jewel from the deck for each player (n times each): normal colour, bonus 1, no power, cr crowns; the two colours differ
  function dealStart(G, n, cr) {
    var k, p, avoid, j;
    for (k = 0; k < n; k++) for (p = 0; p < 2; p++) {
      avoid = G.pl[p].cards.map(function (id) { return card(id).b; });
      if (p === 1) avoid = avoid.concat(G.pl[0].cards.map(function (id) { return card(id).b; }));
      j = G.decks[0].findIndex(function (id) { var c = card(id); return COLS.indexOf(c.b) >= 0 && !c.ab && c.n === 1 && c.cr === cr && avoid.indexOf(c.b) < 0; });
      if (j >= 0) G.pl[p].cards.push(G.decks[0].splice(j, 1)[0]);
    }
  }
  // story chapter start on a fresh game: the chapter's stop rules (s.rule) for both players, and the rival's play style (pure; story.js calls it)
  // G.rule keeps only the rules that bind the game play (win, hand, keep, noRoyals); the starting changes are applied here
  function chapterSetup(G, s, tw, sty) {
    var rl = (s && s.rule) || {}, R = {}, i, p, k;
    if (rl.win) R.win = dup(rl.win);
    if (rl.hand != null) R.hand = rl.hand;
    if (rl.keep != null) R.keep = rl.keep;
    if (rl.gold) for (p = 0; p < 2; p++) for (i = 0; i < rl.gold; i++) { k = G.board.indexOf('o'); if (k >= 0) { G.board[k] = null; G.pl[p].t.o++; } }
    if (rl.board === 9) {
      var first = D.SPIRAL.slice(0, 9);
      for (i = 0; i < 25; i++) if (first.indexOf(i) < 0 && G.board[i]) { G.bag.push(G.board[i]); G.board[i] = null; }
      shuffle(G, G.bag);
    }
    if (rl.ring) dealStart(G, rl.ring, 0);
    if (rl.crownRing) dealStart(G, rl.crownRing, 1);
    if (rl.fav) for (p = 0; p < 2; p++) while (G.pl[p].fav < rl.fav && G.fav > 0) { G.fav--; G.pl[p].fav++; }   // from the supply only
    if (rl.royals === 0) { G.royals = []; R.noRoyals = 1; }
    if (Object.keys(R).length) G.rule = R;
    G.sty = sty ? { 1: sty } : null;
    return G;
  }
  function checkInvariants(G) {
    var n = cnt(); n.v = 0; G.bag.forEach(function (t) { n[t]++; }); G.board.forEach(function (t) { if (t) n[t]++; });
    G.pl.forEach(function (P) { toks(G).forEach(function (c) { if (P.t[c] < 0) throw new Error('negative ' + c); n[c] += P.t[c]; }); });
    COLS.forEach(function (c) { if (n[c] !== D.COUNTS.gem) throw new Error('gem count ' + c + ' ' + n[c]); });
    if (n.p !== D.COUNTS.pearl || n.o !== D.COUNTS.gold) throw new Error('pearl/gold count');
    if (n.v !== (G.x2 ? GL.GLASS : 0)) throw new Error('glass ' + n.v);
    var f = G.fav + G.pl[0].fav + G.pl[1].fav; if (f !== 3) throw new Error('privileges ' + f);
    var seen = {}, all = [];
    G.decks.forEach(function (d) { all = all.concat(d); }); G.pyr.forEach(function (r) { r.forEach(function (x) { if (x !== null) all.push(x); }); });
    if (G.pend && G.pend.ids) all = all.concat(G.pend.ids);
    G.pl.forEach(function (P) { all = all.concat(P.cards, P.res); if (P.res.length > resLim(P, G)) throw new Error('reserve>' + lim(G).res); });
    all.forEach(function (x) { if (seen[x]) throw new Error('dup card ' + x); seen[x] = 1; });
    if (all.length !== CARDS.length) throw new Error('cards ' + all.length);
    if (G.x2) [[G.shop.concat(G.shopDeck, G.pl[0].shop, G.pl[1].shop).filter(function (x) { return x !== null; }), SHOP.length], [G.royals.concat(G.royDeck, G.pl[0].roy, G.pl[1].roy), ROYALS.length]].forEach(function (q) { if (q[0].length !== q[1] || q[0].some(function (x, i) { return q[0].indexOf(x) !== i; })) throw new Error('workshop cards or patrons ' + q[0]); });
    else if (G.royals.length + G.pl[0].roy.length + G.pl[1].roy.length !== (G.rule && G.rule.noRoyals ? 0 : D.ROYALS.length)) throw new Error('royals');
    if (!G.pend && !G.over) G.pl.forEach(function (P, i) { if (i !== G.turn && held(P) > lim(G).hand) throw new Error('hand>' + lim(G).hand); });
    return true;
  }
  return { has: has, held: held, resLim: resLim, goals: goals, toks: toks, royal: royal, bestUse: bestUse, waysOf: waysOf, SHOP: SHOP, COLS: COLS, TOK: TOK, WIN: WIN, newGame: newGame, validMoves: validMoves, performMove: performMove, sideToAct: sideToAct, legal: legal, clone: clone,
    price: price, goldPay: goldPay, bonus: bonus, bonuses: bonuses, crowns: crowns, points: points, colourPts: colourPts, bestColour: bestColour, tokens: tokens, colourOf: colourOf,
    card: card, lines: lines, checkInvariants: checkInvariants, chapterSetup: chapterSetup, winOf: winOf, lim: lim, mandatory: mandatory, fill: fill, gainFav: gainFav, hasColoured: hasColoured, rnd: rnd, shuffle: shuffle, flip: flip };
})();
if (typeof module !== 'undefined') module.exports = OE;
