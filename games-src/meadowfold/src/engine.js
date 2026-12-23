// Meadowfold rules engine. One JSON-safe state G (no functions). Valley boards are flat-top hex columns (short columns sit half a hex lower).
// Cell key "c,r" (column, row). Moves: take | place | card | cube | spirit | swap | end. See rules-notes.md for every rule.
var G = null;
var E = (function () {
  var DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];   // axial: SE, NE, N, NW, SW, S (card direction codes 0-5)
  function rnd() { return Math.random(); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var CELLS = {};   // side -> {list:[key], ax:{key:[q,r]}, byAx:{"q,r":key}}
  function cells(side) {
    if (CELLS[side]) return CELLS[side];
    var o = { list: [], ax: {}, byAx: {}, pos: {} };
    var st = (MF.START || {})[side] || [], hole = (MF.HOLES || {})[side] || {};
    MF.BOARDS[side].forEach(function (n, c) { for (var r = st[c] || 0, e = r + n; r < e; r++) { var k = c + ',' + r, q = c; if (hole[k]) continue; var ar = r - (c - (c & 1)) / 2; o.list.push(k); o.ax[k] = [q, ar]; o.byAx[q + ',' + ar] = k; o.pos[k] = [c, r]; } });
    return (CELLS[side] = o);
  }
  var NB = {}, WAYS = {};
  function nb(side, k) { var m = NB[side] || (NB[side] = {}); return m[k] || (m[k] = nb0(side, k)); }
  function nb0(side, k) { var C = cells(side), a = C.ax[k], out = []; DIRS.forEach(function (d) { var x = C.byAx[(a[0] + d[0]) + ',' + (a[1] + d[1])]; if (x) out.push(x); }); return out; }
  function step(side, k, d) { var C = cells(side), a = C.ax[k], dd = DIRS[((d % 6) + 6) % 6]; return C.byAx[(a[0] + dd[0]) + ',' + (a[1] + dd[1])] || null; }
  function on(x) { return !!(G.ex && G.ex[x]); }   // is this extra box in the game? (no G.ex in a base game and in old saves)
  function card(id) { return id > 60 ? MF.ECHO[id - 61] : id > 50 ? MF.THREE[id - 51] : id === 43 ? MF.GIFT : id > 32 ? MF.SPIRITS[id - 33] : MF.CARDS[id - 1]; }
  function size(id) { return card(id).echo ? 2 : card(id).pts.length; }   // blocks a card is filled with
  function draw(n) {   // n random tokens from the pouch
    var out = [];
    for (var i = 0; i < n; i++) { var tot = 0, c; MF.COLS.forEach(function (x) { tot += G.bag[x]; }); if (!tot) break; var p = Math.floor(rnd() * tot); for (var j = 0; j < MF.COLS.length; j++) { c = MF.COLS[j]; if (p < G.bag[c]) break; p -= G.bag[c]; } G.bag[c]--; out.push(c); }
    return out;
  }
  function bagCount() { var t = 0; MF.COLS.forEach(function (x) { t += G.bag[x]; }); return t; }
  function log(s) { G.log.push(s); if (G.log.length > 60) G.log.shift(); }

  // o = {np, humans|seats:[{name, ai, style, skill, look, aim}], three, refuge, echo, gift, side:'A'|'B'|'C'|'D', spirits:bool, ai:'easy'|'normal'|'hard', start:seat that begins, pockets, animals:[ids]}
  function newGame(o) {
    o = o || {};
    var np = o.np || 2, seats = [];
    for (var i = 0; i < np; i++) {
      var s = (o.seats && o.seats[i]) || {};
      seats.push({ name: s.name || (i === 0 ? 'You' : (np === 2 && !(o.humans > 1) ? 'Rival' : 'Player ' + (i + 1))), ai: s.ai !== undefined ? s.ai : (i < (o.humans == null ? 1 : o.humans) ? null : (o.ai || 'normal')),
        board: {}, cubes: {}, cards: [], done: [], spirit: null, offer: null, turns: 0 });
      ['style', 'skill', 'look', 'aim'].forEach(function (q) { if (s[q] !== undefined) seats[i][q] = s[q]; });   // journey rivals and goals only
    }
    G = { v: 1, np: np, solo: np === 1, side: o.side || 'A', spirits: !!o.spirits, bag: Object.assign({}, MF.BAG), central: [], deck: [], row: [], box: 0,
      seats: seats, cur: o.start || 0, first: o.start || 0, turn: null, last: false, over: false, log: [], round: 1, result: null };
    var nsp = G.solo ? 3 : (o.pockets || 5);
    for (i = 0; i < nsp; i++) G.central.push(draw(3));
    var ids = o.animals ? o.animals.slice() : MF.CARDS.map(function (c) { return c.id; }), add = function (L) { L.forEach(function (c) { ids.push(c.id); }); };
    ['three', 'refuge', 'echo', 'gift'].forEach(function (x) { if (o[x]) (G.ex = G.ex || {})[x] = true; });
    if (on('three')) add(MF.THREE);
    if (on('echo')) { add(MF.ECHO); seats.forEach(function (s) { s.echo = {}; }); }   // hex -> echo card
    G.deck = shuffle(ids);
    G.row = G.deck.splice(0, G.solo ? 3 : 5);
    if (G.spirits) { var sp = shuffle(MF.SPIRITS.concat(on('gift') ? [MF.GIFT] : []).map(function (c) { return c.id; })); seats.forEach(function (s) { s.offer = sp.splice(0, 2); }); }
    if (on('refuge')) { var rp = shuffle(MF.REFUGE.map(function (r) { return r.id; })); G.refuge = { side: rp.splice(0, 2), pile: rp }; seats.forEach(function (s) { s.ref = []; }); }
    startTurn();
    return G;
  }
  function startTurn() { G.turn = { took: -1, hand: [], tookCard: false, swapped: false, placed: [] }; }
  function seat() { return G.seats[G.cur]; }
  function active(s) { return s.cards.length + (s.spirit && !s.spirit.placed ? 1 : 0) + (s.ref || []).filter(function (r) { return !r.done; }).length; }
  function empties(s) { var C = cells(G.side), n = 0; C.list.forEach(function (k) { if (!(s.board[k] || []).length) n++; }); return n; }

  // ---- stacking ----
  // refuges: s.ref = [{id, k: its hex once the first token that is not allowed otherwise lies there, done, cubes: [animal cards]}]
  function tile(id) { return MF.REFUGE[id - 1]; }
  function refAt(s, k) { return s.ref ? s.ref.filter(function (r) { return r.k === k; })[0] || null : null; }
  function refOpen(s, k, col) {   // the held tile whose special stack would begin with this token on this hex
    var st = s.board[k] || [], h = st.length; if (!s.ref || !h || h > 3) return null;
    return s.ref.filter(function (r) { var t = tile(r.id).st; return !r.k && !r.done && t[h] === col && st.every(function (c, i) { return c === t[i]; }); })[0] || null;
  }
  function refTiles() { return G.refuge ? [G.refuge.pile[0], G.refuge.side[0], G.refuge.side[1]] : []; }   // the 3 on view: top of the pile and 2 beside it
  function colour(id) { return card(id).pat.filter(function (p) { return p.cube; })[0].n.replace(/\d/, '').replace('tree', 'leaf'); }
  function canStack(s, k, col) {
    if (s.cubes[k] || (s.echo && s.echo[k])) return false;
    var r = refAt(s, k); if (r) return !r.done && tile(r.id).st[(s.board[k] || []).length] === col;
    return plain(s, k, col) || !!refOpen(s, k, col);
  }
  function plain(s, k, col) {   // the base rules of stacking
    var st = s.board[k] || [], h = st.length, top = st[h - 1];
    if (!h) return true;
    if (col === 'water' || col === 'field') return false;
    if (top === 'leaf' || top === 'water' || top === 'field') return false;
    if (col === 'build') return h === 1 && (top === 'mount' || top === 'trunk' || top === 'build');
    if (top === 'build') return false;
    if (col === 'mount') return top === 'mount' && h < 3;
    if (col === 'trunk') return h === 1 && top === 'trunk';
    if (col === 'leaf') return top === 'trunk' && h <= 2;
    if (col === 'build') return h === 1 && (top === 'mount' || top === 'trunk' || top === 'build');
    return false;
  }
  function spots(s, col) { return cells(G.side).list.filter(function (k) { return canStack(s, k, col); }); }

  // ---- habitats ----
  function shows(st, n) {
    st = st || []; var h = st.length, top = st[h - 1];
    if (n === 'water' || n === 'field') return h === 1 && top === n;
    if (n === 'build') return h === 2 && top === 'build';
    if (n === 'trunk1' || n === 'red1') return h === 1 && top === (n === 'red1' ? 'build' : 'trunk');
    if (n.indexOf('mount') === 0) return h === +n[5] && st.every(function (x) { return x === 'mount'; });
    if (n.indexOf('tree') === 0) return h === +n[4] && top === 'leaf' && st.slice(0, -1).every(function (x) { return x === 'trunk'; });
    return false;
  }
  function label(st) {   // the one habitat name a stack shows, or '' (same answers as shows())
    var h = st ? st.length : 0; if (!h) return ''; var tp = st[h - 1];
    if (tp === 'water' || tp === 'field') return h === 1 ? tp : '';
    if (tp === 'build') return h === 2 ? 'build' : 'red1';
    if (tp === 'trunk') return h === 1 ? 'trunk1' : '';
    if (tp === 'mount') { for (var i = 0; i < h; i++) if (st[i] !== 'mount') return ''; return 'mount' + h; }
    if (tp === 'leaf') { for (i = 0; i < h - 1; i++) if (st[i] !== 'trunk') return ''; return 'tree' + h; }
    return '';
  }
  function labels(s) { var o = {}; for (var k in s.board) { var l = label(s.board[k]); if (l) o[k] = l; } return o; }
  // every way this card's pattern lies on the board: [{ks:[hexes], tgt:home hex}], same order as trying each hex and rotation in turn
  function ways(side, id) {
    var w = side + id; if (WAYS[w]) return WAYS[w];
    var pat = card(id).pat, out = [], mir = id > 50 ? MF.MIRROR : null, seen = {};   // only the three-colour habitats differ from their mirror image
    cells(side).list.forEach(function (o) {
      for (var rot = 0; rot < (mir ? 12 : 6); rot++) {
        var k = o, ks = [], tgt = null;
        for (var i = 0; i < pat.length; i++) { if (i) { k = step(side, k, (rot > 5 ? mir[pat[i].d] : pat[i].d) + rot); if (!k) break; } ks.push(k); if (pat[i].cube) tgt = k; }
        if (mir && ks.length === pat.length) { if (seen[ks.join()]) continue; seen[ks.join()] = 1; }   // a straight line is its own mirror image
        if (ks.length === pat.length && tgt) out.push({ ks: ks, tgt: tgt });
      }
    });
    return (WAYS[w] = out);
  }
  // every hex where this card's cube may go now (any rotation, no mirror), with the pattern hexes that prove it
  function cubeSpots(s, id) {
    var pat = card(id).pat, W = ways(G.side, id), L = labels(s), out = {}, full = card(id).echo ? s.echo || {} : s.cubes;   // an echo and an animal may share a hex, two of a kind never
    for (var w = 0; w < W.length; w++) {
      var x = W[w]; if (full[x.tgt] || out[x.tgt]) continue;
      for (var i = 0; i < pat.length && L[x.ks[i]] === pat[i].n; i++);
      if (i === pat.length) out[x.tgt] = x.ks.slice();
    }
    // the last cube of a card may go on a finished refuge that has the card's colour, habitat or not
    if (s.ref && !card(id).echo && s.cards.some(function (c) { return c.id === id && c.left === 1; })) s.ref.forEach(function (r) { if (r.done && tile(r.id).cols.indexOf(colour(id)) > -1) out[r.k] = [r.k]; });
    return out;
  }

  // ---- legal moves ----
  function cubeMoves() {
    var s = seat(), out = []; if (G.over || s.offer) return out;
    s.cards.forEach(function (c, ci) { Object.keys(cubeSpots(s, c.id)).forEach(function (k) { out.push({ t: 'cube', ci: ci, k: k }); }); });
    if (s.spirit && !s.spirit.placed) Object.keys(cubeSpots(s, s.spirit.id)).forEach(function (k) { out.push({ t: 'cube', ci: 'S', k: k }); });
    return out;
  }
  function moves() {
    if (!G || G.over) return [];
    var s = seat(), T = G.turn, out = [];
    if (s.offer) { s.offer.forEach(function (id, i) { out.push({ t: 'spirit', i: i }); }); return out; }
    if (T.took < 0) G.central.forEach(function (sp, i) { if (sp.length) out.push({ t: 'take', i: i }); });
    T.hand.forEach(function (c, h) { if (T.hand.indexOf(c) !== h) return; spots(s, c).forEach(function (k) { out.push({ t: 'place', h: h, k: k }); }); });
    if (!T.tookCard && !T.swapped && active(s) < 4) G.row.forEach(function (id, i) { out.push({ t: 'card', i: i }); });
    if (G.refuge && !T.tookRefuge && active(s) < 4) refTiles().forEach(function (id, i) { if (id) out.push({ t: 'refuge', i: i }); });
    if (G.solo && !T.tookCard && !T.swapped && G.deck.length) G.row.forEach(function (id, i) { out.push({ t: 'swap', i: i }); });
    out = out.concat(cubeMoves());
    if (T.took >= 0 && !T.hand.length) out.push({ t: 'end' });
    // stuck guard: tokens in hand that fit nowhere (cannot happen with 3+ empty hexes, but the rules allow a full board) are returned to the box
    if (T.took >= 0 && T.hand.length && !out.some(function (m) { return m.t === 'place'; })) out.push({ t: 'end' });
    return out;
  }
  function legal(m) {
    if (m.t === 'place' && G && !G.over && !seat().offer) { var c = G.turn.hand[m.h]; return !!c && m.i === undefined && m.ci === undefined && G.turn.hand.indexOf(c) === m.h && cells(G.side).pos[m.k] !== undefined && canStack(seat(), m.k, c); }
    return (m.t === 'cube' ? cubeMoves() : moves()).some(function (x) { return x.t === m.t && x.i === m.i && x.h === m.h && x.k === m.k && x.ci === m.ci; });
  }

  function apply(m) {
    if (!legal(m)) return false;
    var s = seat(), T = G.turn;
    if (m.t === 'spirit') { var id = s.offer[m.i]; s.spirit = { id: id, placed: false }; s.offer = null; log(s.name + ' keeps ' + card(id).name + '.'); return true; }
    var verb = s.name === 'You' ? 'take' : 'takes';
    if (m.t === 'take') { T.took = m.i; T.hand = G.central[m.i]; G.central[m.i] = []; log(s.name + ' ' + verb + ' pocket ' + (m.i + 1) + '.'); return true; }
    if (m.t === 'place') { var c = T.hand.splice(m.h, 1)[0], rf = refAt(s, m.k); if (!rf && s.ref && !plain(s, m.k, c)) { rf = refOpen(s, m.k, c); rf.k = m.k; } (s.board[m.k] = s.board[m.k] || []).push(c); T.placed.push(m.k); if (rf && s.board[m.k].length === 4) { rf.done = true; log(s.name + (s.name === 'You' ? ' finish ' : ' finishes ') + tile(rf.id).name + '.'); } return true; }
    if (m.t === 'refuge') { var rid = m.i ? G.refuge.side[m.i - 1] : G.refuge.pile.shift(); if (m.i) G.refuge.side[m.i - 1] = null; s.ref.push({ id: rid, k: null, done: false, cubes: [] }); T.tookRefuge = true; log(s.name + ' ' + verb + ' ' + tile(rid).name + '.'); return true; }
    if (m.t === 'card') { var cid = G.row.splice(m.i, 1)[0]; s.cards.push({ id: cid, left: size(cid) }); T.tookCard = true; log(s.name + ' ' + verb + ' ' + card(cid).name + '.'); return true; }
    if (m.t === 'swap') { G.row.splice(m.i, 1); G.row.splice(m.i, 0, G.deck.shift()); T.swapped = true; return true; }
    if (m.t === 'cube') {
      if (m.ci === 'S') { s.cubes[m.k] = 'S' + s.spirit.id; s.spirit.placed = true; log(s.name + ' settles ' + card(s.spirit.id).name + '.'); return true; }
      var cc = s.cards[m.ci], rc = refAt(s, m.k); if (card(cc.id).echo) s.echo[m.k] = cc.id; else if (rc) rc.cubes.push(cc.id); else s.cubes[m.k] = cc.id; cc.left--;
      if (!cc.left) { s.done.push(cc.id); s.cards.splice(m.ci, 1); log(s.name + ' completes ' + card(cc.id).name + '.'); }
      return true;
    }
    if (m.t === 'end') { if (T.hand.length) { G.box += T.hand.length; T.hand = []; } endTurn(); return true; }
    return false;
  }
  function endTurn() {
    var s = seat(), T = G.turn;
    s.turns++;
    if (G.solo) {   // the other two pockets go to the box; all three refill
      G.central.forEach(function (sp, i) { if (i !== T.took) G.box += sp.length; G.central[i] = []; });
      for (var i = 0; i < 3; i++) { if (!bagCount()) { G.last = true; break; } G.central[i] = draw(3); }
    } else { if (!bagCount()) G.last = true; else G.central[T.took] = draw(3); }
    while (G.row.length < (G.solo ? 3 : 5) && G.deck.length) G.row.push(G.deck.shift());
    if (G.refuge) G.refuge.side.forEach(function (x, i) { if (!x && G.refuge.pile.length) G.refuge.side[i] = G.refuge.pile.shift(); });
    if (empties(s) <= 2) G.last = true;
    G.cur = (G.cur + 1) % G.np;
    if (G.cur === G.first) G.round++;
    if (G.last && G.cur === G.first) return finish();
    startTurn();
  }

  // ---- scoring ----
  function groups(s, pred) {
    var C = cells(G.side), seen = {}, out = [];
    C.list.forEach(function (k) { if (seen[k] || !pred(k)) return; var g = [], q = [k]; seen[k] = 1; while (q.length) { var x = q.pop(); g.push(x); nb(G.side, x).forEach(function (y) { if (!seen[y] && pred(y)) { seen[y] = 1; q.push(y); } }); } out.push(g); });
    return out;
  }
  function top(s, k) { var st = s.board[k] || []; return st[st.length - 1]; }
  function isBuild(s, k) { var st = s.board[k] || []; return st.length === 2 && st[1] === 'build'; }
  function land(s, k) { return refAt(s, k) ? null : top(s, k); }   // a refuge is no river, mountain, field or tree; only its neighbours see its top token
  function treeH(s, k) { return land(s, k) === 'leaf' ? s.board[k].length : 0; }
  function mountH(s, k) { return land(s, k) === 'mount' ? s.board[k].length : 0; }
  // side D: a hex is dry until water lies next to it
  function dry(s, k) { var F = (MF.FRESH || {})[G.side]; return !!F && !F[k] && !nb(G.side, k).some(function (y) { return land(s, y) === 'water'; }); }
  function river(s) {
    var best = 0, W = function (k) { return land(s, k) === 'water'; };
    groups(s, W).forEach(function (g) {
      g.forEach(function (a) { var d = {}, q = [a]; d[a] = 1; while (q.length) { var x = q.shift(); if (d[x] > best) best = d[x]; nb(G.side, x).forEach(function (y) { if (W(y) && !d[y]) { d[y] = d[x] + 1; q.push(y); } }); } });
    });
    return best;
  }
  function riverPts(n) { return n <= 6 ? MF.RIVER[n] : 15 + 4 * (n - 6); }
  function score(s) {
    var C = cells(G.side), D = G.side === 'D', city = G.side === 'C', o = { trees: 0, mounts: 0, fields: 0, builds: 0, water: 0, animals: 0, spirit: 0, total: 0, river: 0, islands: 0 };
    C.list.forEach(function (k) {
      var t = treeH(s, k); if (t) o.trees += !D ? [0, 1, 3, 7][t] : dry(s, k) ? 0 : [0, 2, 4, 9][t];
      var m = mountH(s, k); if (m && nb(G.side, k).some(function (y) { return mountH(s, y) > 0; })) o.mounts += [0, 1, 3, 7][m];
      if (isBuild(s, k)) { var cols = {}; nb(G.side, k).forEach(function (y) { var tp = top(s, y); if (tp) cols[tp] = 1; }); if (Object.keys(cols).length >= (city ? 4 : 3)) o.builds += city ? 8 : 5; }
    });
    o.fields = (D ? 6 : 5) * groups(s, function (k) { return land(s, k) === 'field'; }).filter(function (g) { return g.length >= 2 && (!D || g.some(function (k) { return !dry(s, k); })); }).length;
    if (G.side !== 'B') { o.river = river(s); o.water = riverPts(o.river); }
    else { o.islands = Math.max(1, groups(s, function (k) { return land(s, k) !== 'water'; }).length); o.water = 5 * o.islands; }
    s.cards.concat(s.done.map(function (id) { return { id: id, left: 0 }; })).forEach(function (c) { if (card(c.id).echo) return; var p = card(c.id).pts, n = p.length - c.left; if (n > 0) o.animals += p[n - 1]; });
    if (s.spirit && s.spirit.placed) o.spirit = spiritPts(s, s.spirit.id);
    if (s.ref) { o.refuge = 0; s.ref.forEach(function (r) { if (r.done) o.refuge += refPts(s, r); }); }
    if (s.echo) { o.echo = 0; for (var ek in s.echo) o.echo += s.cubes[ek] ? 5 : 2; }   // 2 alone, 5 beside an animal or spirit block
    o.total = o.trees + o.mounts + o.fields + o.builds + o.water + o.animals + o.spirit + (o.refuge || 0) + (o.echo || 0);
    return o;
  }
  function refPts(s, r) { var C = tile(r.id).cols; return 3 * nb(G.side, r.k).filter(function (y) { return C.indexOf(top(s, y)) > -1; }).length; }   // 3 for each neighbour whose top token has one of its 2 colours
  function cardPts(c) { if (card(c.id).echo) return 0; var p = card(c.id).pts, n = p.length - c.left; return n > 0 ? p[n - 1] : 0; }
  function spiritPts(s, id) {
    var C = cells(G.side), k = card(id).sc, n = 0;
    var F = function (x) { return land(s, x) === 'field'; }, W = function (x) { return land(s, x) === 'water'; }, B = function (x) { return isBuild(s, x); };
    if (k === 'fieldsBig') groups(s, F).forEach(function (g) { n += g.length >= 3 ? 10 : 2; });
    if (k === 'fieldsAll') n = 5 * groups(s, F).length;
    if (k === 'buildGroups') n = 4 * groups(s, B).length;
    if (k === 'buildGroups2') n = 6 * groups(s, B).filter(function (g) { return g.length >= 2; }).length;
    if (k === 'friends') { var at = Object.keys(s.cubes).filter(function (x) { return s.cubes[x] === 'S' + id; })[0]; if (at) nb(G.side, at).forEach(function (y) { var r = refAt(s, y); n += 2 * ((typeof s.cubes[y] === 'number' ? 1 : 0) + (r ? r.cubes.length : 0)); }); }   // 2 for each animal block next to the spirit
    if (k === 'waterGroups') n = 7 * groups(s, W).filter(function (g) { return g.length >= 2; }).length;
    C.list.forEach(function (x) {
      var t = treeH(s, x), m = mountH(s, x);
      if (k === 'trees23' && t >= 2) n += 4;
      if (k === 'trees331' && t) n += [0, 3, 3, 1][t];
      if (k === 'mount23' && m >= 2) n += 4;
      if (k === 'mount331' && m) n += [0, 3, 3, 1][m];
      if (k === 'waterEach' && W(x)) n += 2;
    });
    return n;
  }
  function cubesPlaced(s) { return Object.keys(s.cubes).filter(function (k) { return typeof s.cubes[k] === 'number'; }).length + (s.ref || []).reduce(function (a, r) { return a + r.cubes.length; }, 0); }
  function suns(sc) {
    var n = 0; MF.SUNS.forEach(function (t) { if (sc.total >= t[0]) n = t[1]; });
    var s = G.seats[0], bonus = (G.side === 'A' ? 1 : 0);
    if (!s.spirit) bonus += 2; else if (/fields|build|waterGroups/.test(card(s.spirit.id).sc)) bonus += 1;
    return { base: n, bonus: bonus, total: n + bonus };
  }
  function finish() {
    G.over = true; G.turn = { took: -1, hand: [], tookCard: false, swapped: false, placed: [] };
    var res = G.seats.map(function (s, i) { var sc = score(s); return { i: i, sc: sc, total: sc.total, cubes: cubesPlaced(s) }; });
    var best = res.slice().sort(function (a, b) { return b.total - a.total || b.cubes - a.cubes; })[0];
    G.result = { scores: res, winners: res.filter(function (r) { return r.total === best.total && r.cubes === best.cubes; }).map(function (r) { return r.i; }) };
    if (G.solo) G.result.suns = suns(res[0].sc);
    log('The valley is finished.');
  }
  function check() {   // invariants: token conservation, stacking legality, card limits
    var n = bagCount() + G.box; G.central.forEach(function (sp) { n += sp.length; }); n += G.turn.hand.length;
    G.seats.forEach(function (s) { Object.keys(s.board).forEach(function (k) { n += s.board[k].length; }); });
    if (n !== 120) return 'token count ' + n;
    if (G.refuge) { var all = G.refuge.pile.concat(G.refuge.side.filter(Boolean)); G.seats.forEach(function (s) { s.ref.forEach(function (r) { all.push(r.id); }); }); if (all.length !== 10 || all.some(function (x, i) { return all.indexOf(x) !== i; })) return 'refuge tiles'; }
    for (var i = 0; i < G.seats.length; i++) { var s = G.seats[i];
      if (active(s) > 4) return 'card limit';
      for (var k in s.board) { var rf = refAt(s, k); if (rf) { if (rf.done !== (s.board[k].length === 4) || s.cubes[k] || (s.echo && s.echo[k]) || !s.board[k].every(function (c, j) { return c === tile(rf.id).st[j]; })) return 'bad refuge ' + k; continue; } var st = s.board[k], ok = true, tmp = { board: {}, cubes: {} }; tmp.board[k] = []; st.forEach(function (c) { if (!canStack(tmp, k, c)) ok = false; tmp.board[k].push(c); }); if (!ok) return 'bad stack ' + k + ' ' + st; }
    }
    return null;
  }
  return { size: size, tile: tile, refAt: refAt, refOpen: refOpen, refTiles: refTiles, refPts: refPts, colour: colour, plain: plain, on: on, newGame: newGame, moves: moves, cubeMoves: cubeMoves, apply: apply, legal: legal, score: score, cardPts: cardPts, spiritPts: spiritPts, cubeSpots: cubeSpots, canStack: canStack, spots: spots, shows: shows,
    cells: cells, nb: nb, step: step, ways: ways, labels: labels, card: card, seat: seat, active: active, empties: empties, bagCount: bagCount, river: river, dry: dry, riverPts: riverPts, suns: suns, check: check, cubesPlaced: cubesPlaced, DIRS: DIRS };
})();
