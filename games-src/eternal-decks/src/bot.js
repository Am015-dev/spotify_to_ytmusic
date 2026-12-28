// Nine Sleepers AI teammate: scores every legal move from its own hand + public table (never other hands), places Signal stones (R48).
(function (root) {
  var ED = root.ED || (typeof require !== 'undefined' ? require('./engine.js') : null);
  var HARM = { ash: 3, salt: 4, crown: 4, lantern: 7, bones: 7, brew: 5, mirror: 8, maze: 8, coil: 8, count: 6, fox: 4, dust: 8, wind: 0, ruff: 0, lamp: 0, ember: 0, snow: 2, eye: 2, pond: 4, clay: 3, c1: 0, c2: 0, c3: 0, cat: 0 };   // how much a curse usually hurts
  var GOOD = { ash: 6, salt: 6, crown: 6, lantern: 0, bones: 4, brew: 6, mirror: 3, maze: 3, coil: 5, count: 2, fox: 6, dust: 5, wind: 8, ruff: 7, lamp: 8, ember: 7, snow: 5, eye: 5, pond: 5, clay: 5, c1: 9, c2: 9, c3: 9, cat: 0 };   // how useful its cards/ability are
  // what each habit weighs. W0 = chapter A, never changed; the later chapters differ by TUNE[chapter + players], found by playing against themselves (tune.js)
  var W0 = { hm: 1, gd: 1, wake: 22, low: 20, lt: 3, low3: 15, lowO: 20, w1: 15, starve: 15, stT: 4, key: 30, own: 14, hbl: 3, last: 20, last2: 60, last0: 25, two: 12, twoT: 5, two2: 6, two3: 4, two4: 8, disc: 5,
    cov: 6, dmg: 1.5, dkey: 34, base: 10, lap: 3, pz1: 2, pz: 14, gap: 2, room: 7, sk: 5, skop: 5, skl: 3, skd: 4, skh: 6, skr: 9,
    rab: 16, rsk: 4, rp: 20, rf: 12, ru: 5, rm: 6, rmT: 8, dry: 4, dryw: 0, rl: 0, gem: 14, star: 0, ghm: 2, gc: 7, gp: 8, gu: 3, gh: 4, ghelp: 12, gf: 14, gl: 10, g1: 18, gT: 1, give: 35, giT: 1, giM: 4, gip: 10,
    crown: 26, bones: 14, brew: 18, mir: 12, maze: 6, coil: 6, coil2: 8, dust: 12, pzl: 4, keep: 10, cvk: 8, half: 3, rd: 25, rd2: 10, ro0: 0, ro1: 0, ro2: 0, ord: 0, fit: 0, rk: 0, rk2: 0, rkn: 0, rs: 0, rs2: 0, rsn: 0, rj: 3, vol: 0, task: 1, trk: 0, fr: 0, skn: 0, sko: 0, cvs: 0, skw: 0, low9: 0 };
  var SHAPE = JSON.stringify(W0); W0 = JSON.parse(SHAPE);   // one shape for all tables: the engine of the browser reads them faster
  var TUNE = {   // the numbers stand in the order of W0
    B3: '2 -0.3 2.7 38.1 4.4 6.4 53.1 12.4 27.4 6.5 23 1.2 1.8 17.7 56.8 5.1 2.9 6.9 6.8 6 3.5 -0.2 1.5 2.3 22.4 7.8 7 -0.9 2.8 7.6 8.9 -0.5 9.5 -1 -0.2 10 6.6 17.7 10.1 40.8 15.4 11.9 2.5 16.1 7 1.8 0.1 15 5.7 2.3 9.1 15.9 -0.4 -2.9 9.2 10 23.1 3.5 0 66.2 0.3 1.6 19.6 17.6 19.9 14.6 6.9 2.1 2.5 13.5 16.2 2.3 11.1 2.3 1.3 25 10 6.1 -7.5 -4.3 -2.6 3.8 4.1 -2.5 -0.1 1.8 5 -0.6 0.1 -1.5 -0.6 -0.7 -0.6 0 0 0 0 0',
    B4: '2.4 -0.9 24.9 31.6 3.3 7.3 38.2 3.4 24.2 8.2 25.4 14.4 1.1 10.9 90.3 20.8 5.3 3.4 5.7 5.6 4.8 -0.3 3.7 0.9 26.4 15 5.5 7.1 5.4 5 6.5 0.2 8.6 -2.3 3.6 7.4 10.9 8.5 5.9 15.9 5.8 10.6 4.7 19.3 3.7 0.3 -3.5 12.6 2 2.4 10.4 8.4 2.4 4.8 17.7 12.7 14.6 3.2 0.6 50.3 0.6 1.9 23 7.9 17.9 21.6 20.7 4.7 4.8 10.3 6.3 2.6 11.2 7.6 3.1 25 10 7.6 -2.6 -4.8 1.1 5.3 0.8 2.9 0.4 1.2 2.1 -1.8 2.4 0.8 2.6 -2.7 0.5 0 0 0 0 0',
    C4: '-0.1 -1.4 -9.4 45.4 4.8 1.6 61 36.3 19.9 6.8 39.5 0.7 3.1 32.3 87.6 -3 19.6 3.4 6.9 4.9 4.4 2.5 2.8 1.3 28.5 13.3 4 2.6 7.6 7.9 10 -1.1 5.9 -6 -4.1 10.3 0.8 9.8 5.3 41.4 12.7 2.6 2.1 8.8 -0.3 -2.9 -2.3 24.2 -0.7 1.2 9.4 12.4 3.5 8.6 12.5 17.9 26.6 -3.7 0.4 52.2 0.3 1.2 13.3 8.9 14.9 5.2 21.2 11.5 6 3.7 17.4 9.7 2.2 7.6 -2.2 25 10 -0.7 -6.2 -1.5 -2.5 2.3 2 -0.7 -3.6 1.5 5.8 -1.7 7.7 -1.8 -0.3 0.5 1.8 0 0 0 0 0',
    D3: '1.7 1.8 9.5 33.6 4.7 19.4 34.9 3.9 30.8 8.7 4.3 14.7 4.5 11.4 95.3 11.7 21.5 10.3 3.7 5 0.8 0.8 11 3.8 50.2 4.2 4.2 -4 15.1 5.1 5.8 1.2 -2.6 7.5 1.5 4 3.8 15.5 5.5 14.8 10.7 8.7 -1.9 14.2 2.8 -1.6 1 17.7 -2.3 1.9 10.1 2.4 3.4 4.4 6.6 1 19.5 14.1 1.6 38.4 0.4 0 20.2 15.3 5.5 4.5 16.9 9.4 2.4 5.8 12.6 5.7 0.1 6 -0.3 25 10 2.7 -3.8 -0.5 -0.4 3.1 1.7 -0.5 3.2 6.6 3.8 1 5.4 1.3 0.9 -0.5 -3.1 0 0 0 0 0',
    D4: '1.6 0.2 12.3 35.4 4.2 6.5 30.1 13.4 18 3.7 44.7 5.1 3.4 6.7 114.6 20.8 21.4 8 7.8 1.9 8 0.4 8.1 2.9 27.5 1.7 5.8 2.8 12.6 4.1 6.5 6 -7 2.6 0.4 6.2 10.5 13.7 3.1 27.3 10.9 11.8 2.4 15.4 4.1 1.3 -1.4 14.3 -2.1 0.7 9.3 1.8 2.7 6.1 8.7 14.6 13.3 3.6 1.8 27.8 0.6 1 15 1.3 9.9 15.1 25.1 8.6 7.8 1.8 23.8 7 2.1 8.6 -3.9 25 10 3.4 -6.4 -0.1 -0.4 3.6 2.6 -0.4 -0.4 2.2 1.2 0.9 4.2 2.4 1.1 1.3 -5.3 0 0 0 0 0',
    E3: '4.3 1.1 18.9 38.4 5.4 -3.8 46 3.2 35.9 13.3 9.9 26.5 0.8 21.1 176 25.3 1.3 1.3 13.3 3.8 0.9 2.5 5.7 1.2 72.6 19.8 4.7 1.4 4.6 9.7 6.4 2.6 3.1 0.9 0 0.6 12.4 8.7 2.3 36.2 17 11.4 6.1 13.8 3.1 -1.6 -3.7 10.2 -6.9 2.1 10 8.1 3.8 10.9 11 12.1 16.9 4.9 7.8 44.6 0.7 2.6 3.1 21.9 23.6 23.4 17.1 3.6 2.8 7.1 21.5 1.3 3.3 -1.8 -1.6 25 10 1.3 -4.4 -4.8 -2.4 5.8 7.1 -5 -4.6 0.6 2.5 5.2 4.4 2.9 0.6 -3.9 -3.4 0 0 0 0 0',
    E4: '3.2 0.5 9.5 36.8 3.4 11.4 27 9.1 6.8 0.3 45.5 14 9.4 23.1 31.5 -1.9 1.4 2.9 8 2.5 2.9 0.7 5.9 1.9 54.4 16.1 4.1 0.4 9.2 6.9 -0.3 5 4.5 -1.7 -1.7 3.9 1.3 1.6 1.3 26.6 12.9 8.8 6.4 12.7 -0.7 -3.9 -3.2 14.3 -3.3 2.9 18.6 -0.3 3.2 8.9 9.6 7.8 8.2 30.8 3 64.8 0.6 3.5 10.6 23.6 9 7 24 7.8 1.9 6.7 30.1 0.6 10.4 5.3 -3.9 25 10 -2 -2.3 -0.2 0.5 7.1 0.7 0.1 -0.5 3.9 2.3 -0.3 2.8 0 1.1 -0.1 -2.6 0 0 0 0 0',
    F2: '-0.9 -4.8 -2.5 73 4.7 2.1 83.8 7.9 9.3 17.9 13.8 23.4 0 35.7 69.8 9.3 32.9 13.2 13.4 1.7 4.7 3.7 -4.6 1.1 74.1 22.5 18.3 5.4 14.7 10.7 9.9 14.9 2.5 7.2 -3.4 12.5 1.4 12.9 2.5 32.1 22.7 7.4 -11.7 42.2 -9.1 -2 -2.4 -2.1 5.1 2.5 -6.6 22.7 11.8 21.3 5.9 -3.9 3.3 4.9 39.9 97.3 0.4 2.1 12.2 -10.9 51.6 17.7 -2.1 -0.2 -1.2 0.5 -5.8 2.9 8.2 7 1.9 19.4 4.4 1.7 -1.5 1.3 -8.6 6.1 7.8 10.2 17 -4 13.3 0.2 2.6 -3.1 -0.5 -8.3 4.3 1.7 3.2 -3.3 -0.4 -1.4',
    F3: '-1.2 -4 2.3 41.5 6.2 -4.1 135.8 -7.8 1.8 10.6 25.8 34.8 4.6 11.4 92.9 0.3 20.1 21.9 3.3 8.4 2.2 0 13.4 1.9 32.2 9.5 14.8 1.4 29.2 10.3 -6.1 8.4 -2.5 24.4 0.4 9.1 5.5 134.5 -3 41.7 27.6 22.8 -24.9 45.1 -4.6 4.3 -4.1 -2.5 7.1 2.5 -9.2 12.9 0 18.6 15.4 2.7 3.3 32.1 4.8 42.4 0.8 2.4 26.3 -12 62 -3 4.8 -1.2 -4.3 16.1 -7.8 2.5 8.7 -2.7 4.8 32 4.8 -1.2 -5.7 -2.5 -7.4 5.5 5.8 5.5 30.2 -0.2 -3.1 4.6 3.6 -5.2 0.7 3.4 0.6 3.7 6.8 -0.5 0.1 2',
    F4: '-0.7 -3.5 3.6 53.8 4.3 -0.5 67.1 0 0.2 8.3 79 33.5 5.9 5 65.5 -3.3 26.1 27.1 3.1 7.9 1.8 1.4 17.2 2.8 27.5 8 6.6 1.8 8.7 9.8 -0.3 12.3 -5.3 19.7 -1.4 11.3 0.4 52.7 3.6 28.6 25.2 21.4 -14.4 46.3 -5.3 0.6 -4.8 -1.8 -0.4 2.1 -10.6 17.2 3.8 9.6 13.2 1.5 6 20 3.6 105.3 0.6 2 25.2 -14.1 120.7 1 0.4 -3 -4.2 7.4 -14.7 5.3 9.3 3.5 4.5 6.4 0.9 -1 -4.2 -3.2 -1.2 5.8 5.2 10.3 16.7 -5.2 3.9 2.9 7.7 -5.7 1.8 -2.7 -1.2 4.6 -0.2 -0.5 0.8 1.1'
  };
  Object.keys(TUNE).forEach(function (k) { var o = JSON.parse(SHAPE), a = TUNE[k].split(' '); Object.keys(W0).forEach(function (q, i) { o[q] = a[i] == null ? W0[q] : +a[i]; }); TUNE[k] = o; });
  function weights(G) { var k = G.stage + (G.solo ? 3 : G.np); return G.stage && (G.stage === 'F' && G.keys >= 3 && TUNE[k + 'z'] || TUNE[k]) || W0; }   // chapter F: other habits once three Keys are won
  function lastNum(row) { for (var i = row.cards.length - 1; i >= 0; i--) if (!ED.isPrism(row.cards[i].card)) return row.cards[i].card.n; return null; }
  function byId(S, id) { for (var i = 0; i < S.hand.length; i++) if (S.hand[i].id === id) return S.hand[i]; }
  function curseOf(id) { return ED.ETERNALS[id].curse; }
  function blockedBy(cu, c) { if (cu.prism) return c.k === 'p'; if (c.k !== 'n' && c.k !== 's') return false; return (cu.n && c.k === 'n' && cu.n.indexOf(c.n) >= 0) || (cu.c && c.c.some(function (x) { return cu.c.indexOf(x) >= 0; })); }
  function fieldable(G, c) { if (c.k !== 'n' && c.k !== 'p' && c.k !== 's') return false; for (var r = 0; r < 3; r++) if (ED.fieldOk(G, c, r, false) || (c.c && c.c.length > 1 && ED.fieldOk(G, c, r, true))) return true; return false; }
  function starNew(G, rec, to) { if (to === 'C') return 0; var v = 0, X = ED.starSet(G), S = G.stars; if (typeof to !== 'number') return rec === 'r159' && X.r159 && !S.r159 ? 1 : 0; if (to <= 2 && X.g13 && !S.g13) v++; else if (to > 2 && to <= 5 && X.g46 && !S.g46) v++; if (rec === 'r159' && X.r159 && !S.r159) v++; return v; }
  function starWorth(G, W) { return W.star && !(G.plus && G.stage === 'E') ? W.star : G.plus && G.stage === 'E' && ED.nStars(G) === 3 && G.keys < 4 ? -500 : !G.stage || G.stage === 'F' ? 40 : G.stage === 'E' ? 22 : G.stage === 'D' ? 18 : 14; }   // from stage B on a Star is only a bonus card; E+: the 4th one too early loses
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
    var K = G.gk, need = K.hp - K.keys[0], W = weights(G); if (c.n < need) return W.dmg * c.n;
    if (G.plus) { if (!ED.canTake(G)) return need > 1 ? 1 : -6; if (c.n > need) return K.keys.length === 1 ? 0 : 30 - 5 * (c.n - need); }
    return W.dkey;
  }
  function riverHope(G, c) { var n = 0; Object.keys(ED.RIVER).forEach(function (id) { if (G.usedr[id]) return; if (G.river.length >= 4 && ED.riverFits(G.river.concat([c]), id)) n = Math.max(n, id === 'rkey' ? 60 : /^rv/.test(id) ? 24 : 40); }); if (!n && c.k === 'n' && G.river.length < 4 && !G.river.some(function (x) { return x.c && x.c[0] === c.c[0]; })) n = 3; return n; }
  function pickScore(G, m) {
    var S = G.seats[G.cur], HP = function (to) { var w = ED.gemAt(G, to); return HARM[w.id] || 0; };
    if (m.k === 'star') { var c = { id: '?', k: 'n', n: m.v, c: ['purple'] }; return (fieldable(G, c) ? 5 : 0) + (S.hand.some(function (h) { return h.k === 'n' && h.n === m.v; }) ? 1 : 0) + 0.1 * m.v; }
    var ds = needStone(G);
    if (m.k === 'dk') { var d = G.dk.filter(function (x) { return x.id === m.v; })[0]; return d.k === 's' ? (d.c[0] === 'purple' ? (ds && !purpleSkull(G) ? 12 : 3) : 2) : d.dk === 'trip' && !G.used.trip && !(G.asks[0].egg) ? 9 : 0; }
    if (m.k === 'keybonus') return { kprism: ds ? 12 : 5, kriver: G.bonus.length ? 2 : 9, kheart: G.favors ? 1 : 6, kfree: 3 }[m.v];
    if (m.k === 'river') return m.v === 'none' ? 0 : m.v === 'rkey' ? 60 : m.v === 'rstar' || m.v === 'rdisc' ? 40 : 25 + HP(m.to) * 2 + (typeof m.to === 'number' ? 10 * starNew(G, m.v, m.to) : 0);
    if (m.k === 'free') return m.wake ? 20 - HARM[m.wake] : -ED.openSpaces(G.rows[m.v]);
    if (m.k === 'clay') return HP(m.v);
    if (m.k === 'task') return { num: 1, gem3: 5, star: 4, twin: 2, column: 3 }[(G.tpile.filter(function (x) { return x.id === m.v; })[0] || {}).t] || 0;
    return 0;
  }
  // F: is the River still clean for a recipe of five equal kinds (5 or 7; green 3 and 8), and does this card fit it?
  function pure(G, id) { return G.usedr && !G.usedr[id] && G.river.every(function (x) { return fits5(x, id); }); }
  function fits5(c, id) { return c.k === 'p' || (c.k === 'n' && (id === 'rkey' ? c.n === 5 || c.n === 7 : c.n === 8 || (c.n === 3 && c.c[0] === 'green'))); }
  // F8s: three players own only three stones. The Doorkeeper stone (Prism, purple skull, two purple, any) must bring the fourth
  function needStone(G) { return G.stage === 'F' && G.np === 3 && !G.usedr.rdisc; }
  function purpleSkull(G) { var f = function (c) { return c.k === 's' && c.c[0] === 'purple'; }; return G.seats[G.cur].hand.some(f) || G.river.some(f); }
  function stonePlan(G, W, cards) {
    if (!needStone(G)) return 0; var v = 0, S = G.river.some(function (c) { return c.k === 's' && c.c[0] === 'purple'; }), n = G.river.filter(function (c) { return c.k === 'n' && c.c[0] === 'purple'; }).length, room = 5 - G.river.length;
    cards.forEach(function (c) { if (!G.kprism) { if (c.k === 's' && c.c[0] === 'purple') v -= W.rd; return; } if (c.k === 's' && c.c[0] === 'purple') { if (!S && room > 2 - Math.min(2, n)) v += W.rd; } else if (c.k === 'n' && c.c[0] === 'purple' && n < 2) v += W.rd2 * (S ? 2 : 1); else if (S && room <= (2 - Math.min(2, n))) v -= W.rd; });
    return v;
  }
  function riverPlan(G, W, cards) {
    var v = stonePlan(G, W, cards), L = G.river.length; [['rkey', W.rk, W.rk2, W.rkn], ['rstar', W.rs, W.rs2, W.rsn]].forEach(function (x) { if (!pure(G, x[0])) return; if (cards.every(function (c) { return fits5(c, x[0]); })) v += x[1] + x[2] * L; else v -= x[3] * L; });
    return v;
  }
  // M3: the extra moves of the Solo story, for the hint and for the test games
  function storyScore(G, m, S, me) {
    var stuck = !S.hand.some(function (h) { return fieldable(G, h); });
    if (m.t === 'extra') { var w = ED.gemAt(G, m.to); return 10 + 2 * HARM[w.id] + 14 * starNew(G, '', m.to); }
    if (m.t === 'store') { var c = byId(S, m.card); return (fieldable(G, c) ? -6 : 7) - (c.k === 'p' ? 12 : 0) - (me < 5 ? 12 : 0); }
    if (m.a === 'draw') return stuck ? 25 + m.own + m.drift : -40;
    if (m.a === 'give') return ED.cardsLeft(G.seats[m.to]) <= 1 && me >= 4 ? 30 - 3 * m.cards.length : -40;
    if (m.a === 'free') return stuck && S.hand.some(function (h) { return h.k === 'n'; }) ? 20 : -40;
    return -40;
  }
  function score(G, m) {
    var S = G.seats[G.cur], me = ED.cardsLeft(S), c = m.card && byId(S, m.card), v = 0, W = weights(G);
    if (m.t === 'pick') return pickScore(G, m);
    if (m.t === 'st' || m.t === 'store' || m.t === 'extra') return storyScore(G, m, S, me);   // M3
    if (m.fd) c = { id: c.id, k: 'p' };   // M3, M4: it lies face down as a Prism
    if (m.off) return -14;
    if (m.t === 'draw') return m.seat === G.cur && !S.hand.some(function (h) { return fieldable(G, h); }) ? (me <= 1 ? 30 : 6) : -40;   // M2
    var keep = 0;
    if (!G.used.r159 && c && G.recipes.indexOf('r159') >= 0 && m.t !== 'gem') {
      var have = {}; S.hand.forEach(function (h) { if (h.k === 'p') have.p = (have.p || 0) + 1; else if (h.k === 'n' && [1, 5, 9].indexOf(h.n) >= 0) have[h.n] = 1; });
      var parts = Object.keys(have).length + (have.p > 1 ? have.p - 1 : 0);
      if (parts >= 2 && (c.k === 'p' || (c.k === 'n' && have[c.n]))) keep = W.keep;
    }
    if (W.trk && G.stage === 'F' && c && m.t !== 'gem' && !G.used.trip && c.k === 'n' && S.hand.some(function (h) { return h !== c && h.k === 'n' && h.n === c.n; })) keep += W.trk;   // a pair on the way to the triple Gem
    var riverRisk = function (n) { if (G.river.length + n < 5) return -W.rl * G.river.length; return G.bonus.length ? W.dry - W.dryw * (3 - G.bonus.length) : G.wyrm ? W.dry : -1000; };
    if (m.t === 'cover' && c.k === 'w') return S.hand.some(function (h) { return h.k === 'n' && h.n >= 6 && !fieldable(G, h) && !coverable(G, h); }) ? 9 : -4;   // D12
    if (c && c.k === 's' && m.t === 'field') {   // D5: a skull is a chance for damage, but it blocks its row
      var sr = G.rows[m.row]; v = W.sk - (ED.openSkull(sr) >= 0 ? 0 : W.skop) - (ED.openSpaces(sr) === 1 ? W.skl : 0) + (G.gk && G.gk.hp != null ? W.skd : 0) + (S.hand.some(function (h) { return h !== c && h.k === 'n' && h.c.indexOf(c.c[0]) >= 0; }) ? W.skh : 0) + [W.ro0, W.ro1, W.ro2][m.row] + W.skn * (S.hand.filter(function (h) { return h.k === 's'; }).length - 1) - W.sko * G.rows.filter(function (q, i) { return i !== m.row && !q.closed && ED.openSkull(q) >= 0; }).length - W.skw * (sr.et.length ? 0 : 1);
      return v + (G.stage === 'F' && G.usedr && !G.usedr.rdisc && c.c[0] === 'purple' ? (needStone(G) ? -W.rd : -4) : 0);
    }
    if (m.t === 'field' || m.t === 'cover') {
      var row = G.rows[m.row], P = lastNum(row), fills = ED.wouldFill(row, m.t === 'cover' ? m.idx : null), open = fills ? 1 : Math.max(2, ED.openSpaces(row) + (m.t === 'cover' ? 1 : 0)), rem = open - 1;
      if (m.t === 'cover') v = W.cov + damage(G, c);
      v += W.base - W.lap * (3 - row.et.length) + [W.ro0, W.ro1, W.ro2][m.row];
      if (c.k === 'p') v -= open === 1 ? W.pz1 : W.pz;
      else if (ED.ruleOf(row) === 'up' || ED.ruleOf(row) === 'down' || row.ghost === 'keep') {   // Stage B Ghost Quarter: only the Keep card has an order
        var up = row.rule !== 'down', T = ED.tail(row), base = P == null ? (up ? 0 : 10) : P, gap = Math.max(0, (up ? c.n - base : base - c.n) - 1 - T.k), avail = up ? 9 - c.n : c.n - 1;
        v -= W.gap * gap; if (rem > avail) v -= W.room * (rem - avail);
        if (W.ord) S.hand.forEach(function (h) { if (h !== c && h.k === 'n' && (up ? h.n > base + T.k && h.n < c.n : h.n < base - T.k && h.n > c.n)) v -= W.ord; });   // a card of mine that fits only before this one
      }
      if (W.fit && !fills) { var cell = { card: c, flip: !!m.flip }, was = m.t === 'cover' ? row.cards[m.idx] : null; if (was) row.cards[m.idx] = cell; else row.cards.push(cell);   // do my other cards still have a place afterwards?
        S.hand.forEach(function (h) { if (h !== c && fieldable(G, h)) v += W.fit; }); if (was) row.cards[m.idx] = was; else row.cards.pop(); }
      var others = G.seats.filter(function (T, s) { return s !== G.cur; }).map(ED.cardsLeft), low = Math.min.apply(null, others);
      var nxt = ED.cardsLeft(G.seats[(G.cur + 1) % G.np]);
      var wk0 = function (s) { return !G.woke.some(function (w) { return w.by === s; }); }, ns = (G.cur + 1) % G.np;
      if (open === 2 && row.et.length) v += (wk0(ns) && ED.cardsLeft(G.seats[ns]) <= W.twoT ? W.two : 0) + (nxt <= low && nxt < me ? W.two2 : (me < nxt ? -W.two3 : 0)) - (wk0(G.cur) && !wk0(ns) ? W.two4 : 0);
      if (open === 1 && row.et.length) {
        var wk = function (s) { return G.woke.filter(function (w) { return w.by === s; }).length; }, starving = G.seats.some(function (T, s) { return s !== G.cur && !wk(s) && ED.cardsLeft(T) <= W.stT; });
        v += W.wake - W.hm * HARM[m.wake] + W.gd * GOOD[m.wake] + (me <= low ? W.low : me <= W.lt ? W.low3 : (low <= W.lt ? -W.lowO : 0)) + (!wk(G.cur) ? W.w1 : starving ? -W.starve : 0);
        if (G.stage === 'B' && (ED.FAMILIES[1].indexOf(m.wake) >= 0 || m.wake === 'cat')) v += W.key;   // Stage B: a Key
        if (G.stage === 'F' && m.own) v += (G.keyfrom.stones ? 0 : W.own) - HARM[m.wake];   // F7s
        var cu = curseOf(m.wake); S.hand.forEach(function (h) { if (h !== c && blockedBy(cu, h)) v -= W.hbl; });
      } else if (open === 1) {
        v += m.row === 2 ? (G.stage && G.stage !== 'F' ? W.last + starWorth(G, W) : W.last2) : W.last0;
        if (m.bonusRow != null) { var br = G.rows[m.bonusRow]; v += m.wake ? 22 - HARM[m.wake] + GOOD[m.wake] : ED.openSpaces(br) === 1 ? 60 : br.cards.length; }   // R26: best where it fills a row
      }
      G.seats.forEach(function (T, s) { if (s !== G.cur && T.discs.indexOf(m.row) >= 0 && open > 1) v -= W.disc; });
    } else if (m.t === 'river') {
      v = c.k === 'ab' || c.k === 'dk' ? -W.rab : c.k === 's' ? -W.rsk : c.k === 'p' ? -W.rp : (fieldable(G, c) ? -W.rf : -W.ru); if (me >= W.rmT && c.k === 'n') v += W.rm;
      v += riverRisk(1);
    } else if (m.t === 'gem') {
      var w = m.to === 'C' ? { id: 'cat' } : ED.gemAt(G, m.to), cards = m.cards.map(function (id) { return byId(S, id); }), cu2 = curseOf(w.id);
      v = W.gem + starWorth(G, W) * starNew(G, m.rec, m.to) + HARM[w.id] * W.ghm - W.gc * cards.length;
      cards.forEach(function (k) { if (k.k === 'p') v -= W.gp; if (k.k === 'n' && !fieldable(G, k)) v += W.gu; });
      S.hand.forEach(function (h) { if (m.cards.indexOf(h.id) < 0 && blockedBy(cu2, h)) v += W.gh; });
      if (ED.ETERNALS[w.id].help && G.stage !== 'F') v -= W.ghelp;   // D14: a Gem ends its help
      if (G.stage === 'F') v += W.gf + riverPlan(G, W, cards);   // F4s
      if (me - cards.length < 2) v -= W.gl;
      if (!G.woke.some(function (x) { return x.by === G.cur; }) && G.woke.length < G.np) v -= W.g1;
      v += riverRisk(cards.length);
    } else if (m.t === 'give') {
      var T = G.seats[m.to], tl = ED.cardsLeft(T);
      v = (tl <= W.giT && me >= W.giM) ? W.give + (c.k === 'p' ? W.gip : 0) : -40;
      if (G.mode === 'practice' && G.log[0] && G.log[0].mv && G.log[0].mv.t === 'give') v = -2000;   // M1: giving is free there; passing cards round and round would never end
      if (c.k === 'ab') v -= 5;
    } else if (m.t === 'ab') {
      var ab = c.ab;
      if (c.k === 'dk') return c.dk === 'trip' ? 30 + HARM[ED.gemAt(G, m.to).id] : -6;
      if (ab === 'heart') return G.favors ? -8 : 16;
      if (ab === 'crown') v = G.stage === 'E' ? 4 : G.stage ? W.crown : 45;
      else if (ab === 'lantern') v = 2;
      else if (ab === 'bones') v = G.favors < 3 ? W.bones : 1;
      else if (ab === 'brew') { var w2 = ED.gemAt(G, m.to); v = W.brew + starWorth(G, W) * starNew(G, m.rec, m.to) + HARM[w2.id] * W.ghm - (m.rec === 'n19' || m.rec === 'trip' ? 4 : 0); }
      else if (ab === 'mirror') v = W.mir + (G.bonus.length ? 0 : 10);
      else if (ab === 'maze') { var x = G.rows[m.row].cards[m.idx]; v = W.maze + (x.card.k === 'p' ? 12 : 0) - (m.idx === G.rows[m.row].cards.length - 1 ? 0 : 1); }
      else if (ab === 'coil') v = W.coil + W.coil2 * m.take.length;
      else if (ab === 'dust') { v = W.dust + (me <= 4 ? 15 : 0); m.draw.forEach(function (s) { v += s === G.cur ? 0 : ED.cardsLeft(G.seats[s]) > me + 2 ? 4 : ED.cardsLeft(G.seats[s]) <= 4 ? -12 : 0; }); }
    }
    if (G.stage === 'C' && (m.t === 'field' || m.t === 'cover' || (m.t === 'ab' && c.ab === 'maze'))) {   // C2-C5: work on the face-up puzzles
      var pz = m.t === 'ab' ? 0 : ED.puzzleScore(G, m.row, c, m.flip); v += pz > 90 ? 60 : W.pzl * pz;
    }
    if (G.gk && G.gk.hp != null && c && c.k === 'n' && m.t !== 'cover' && c.n >= 6 && coverable(G, c)) v -= W.cvk;
    if (G.stage === 'F' && m.t === 'river') v += riverHope(G, c) + riverPlan(G, W, [c]);
    if (G.stage === 'F' && (m.t === 'field' || m.t === 'cover') && W.fr && !G.usedr.rkey && fits5(c, 'rkey') && G.river.length < 5 && pure(G, 'rkey')) v -= W.fr;   // a 5 or 7 is worth more in the River
    if (W.cvs && c && c.k === 'n' && m.t !== 'cover' && coverable(G, c)) v -= W.cvs;   // this number can free a row that a skull blocks
    if (W.low9 && m.wake && me <= 9) v += W.low9 * (9 - me) / 9;
    v += W.task * taskScore(G, m, c);
    if (G.half && (m.t === 'field' || m.t === 'river' || m.t === 'cover')) v -= W.half;   // B4: a second card of a half turn
    return v - keep;
  }
  // the bulb: the move a teammate would make in my place, from my hand and the open table only
  function hint(G) { return teamMove(G) || best(G); }
  // the row my own stone promised (3 = River): between moves of about the same worth the promise is kept
  function kept(G, m) { return G.seats[G.cur].discs.some(function (d) { return d != null && (m.t === 'field' || m.t === 'cover' ? m.row === d : m.t === 'river' && d === 3); }) ? KEEP : 0; }
  var KEEP = 0.4;
  // a seat with 3 cards or fewer keeps them, unless the other one has none at all; who has more than 3 needs no gift
  function sane(G, M) {
    var S = G.seats[G.cur], me = ED.cardsLeft(S), k = M.filter(function (m) { if (m.t !== 'give') return true; var n = ED.cardsLeft(G.seats[m.to]); return n <= 3 && (me > 3 || !n); });
    return k.length ? k : M;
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
  // the stone on the table: the row (3 = River) of the move this seat would make if it were its turn now. signal above is the quick guess for games played in the head
  function stone(G, seat) {
    if (!G.seats[seat] || G.over) return; if (G.asks && G.asks.length || G.half) return signal(G, seat);
    var H = ED.clone(G); H.cur = seat; ED.setDisc(H, seat, 0, null); var m = ED.legalMoves(H).length ? teamMove(H) : null;
    ED.setDisc(G, seat, 0, !m ? null : m.t === 'field' || m.t === 'cover' ? m.row : m.t === 'river' ? 3 : null);
  }
  function mixUp(a, rnd) { for (var j = a.length - 1; j > 0; j--) { var k = Math.floor(rnd() * (j + 1)), t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  // from stage B on: the Doorkeeper's deck, Drift cards, later puzzles and closed tasks are not known either
  function hide(H, me, rnd) {
    if (H.gk) { var d = H.gk.deck, late = d.filter(function (c) { return /^k2/.test(c.id); }), early = d.filter(function (c) { return !/^k2/.test(c.id); }); H.gk.deck = mixUp(early, rnd).concat(mixUp(late, rnd)); }
    var ids = ED.FAMILIES[4].filter(function (id) { return H.decks[id] && H.decks[id].length; }), all = []; ids.forEach(function (id) { all = all.concat(H.decks[id]); }); mixUp(all, rnd); ids.forEach(function (id) { H.decks[id] = all.splice(0, H.decks[id].length); });
    if (H.drift) mixUp(H.drift, rnd);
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
    if (H.stage === 'F') {   // how far each Key that is still missing has come
      var F = H.keyfrom, n = function (o) { return Object.keys(o).length; };
      v += 0.03 * n(H.usedr) + (F.gems ? 0 : 0.22 * n(H.used)) + (F.stones ? 0 : 0.18 * n(H.stones)) + (F.stars ? 0 : 0.2 * ED.nStars(H)) + (H.stars.egg || F.stars ? 0.3 : 0.07 * H.rows[2].lap) + 0.015 * n(H.stones);
    }
    return v;
  }
  // stronger seat: try the top K moves, each in R games played out by the teammates' habits; hidden cards (other hands, all decks) are reshuffled
  // before each try, so the seat never uses what it cannot see.
  function think(G, o) {
    o = o || {}; var K = o.k || 5, R = o.r || 6, cap = o.cap || 40, seed = (G.seed ^ (G.turn * 2654435761)) >>> 0, rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    var M = sane(G, ED.legalMoves(G)).map(function (m) { return { m: m, v: score(G, m) }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, K);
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
        ED.play(H, c.m, true); var n = 0;
        while (!H.over && n < cap) { var s0 = H.cur; ED.play(H, best(H, rnd), true); signal(H, s0); n++; }
        var pr = progress(H);
        tot += H.over === 'win' ? 3 : H.over === 'lose' ? pr * 0.3 + n * 0.005 : pr * 0.4 + 0.5;
      }
      var v = tot / R + c.v * 0.002 + kept(G, c.m); if (v > bv) { bv = v; b = c.m; }
    });
    return b;
  }
  // chapters B to F: the same idea, spent better. All moves meet the same shuffles, weak ones drop out early, the last ones get most of the tries
  // all cards get the same fields: half the time of the look-ahead went into telling their shapes apart
  function even(H) {
    var one = function (c) { return { id: c.id, k: c.k, n: c.n == null ? null : c.n, c: c.c || null, ab: c.ab || null, of: c.of || null, dk: c.dk || null, o: c.o || null }; }, all = function (a) { return a.map(one); };
    H.seats.forEach(function (S) { S.hand = all(S.hand); S.deck = all(S.deck); }); ['river', 'bonus', 'discard', 'crown', 'gone', 'purple', 'white', 'dk', 'drift'].forEach(function (k) { if (H[k]) H[k] = all(H[k]); });
    Object.keys(H.decks).forEach(function (k) { H.decks[k] = all(H.decks[k]); }); if (H.gk) H.gk.deck = all(H.gk.deck);
    H.rows.forEach(function (R) { R.cards = R.cards.map(function (x) { return { card: one(x.card), flip: !!x.flip, by: x.by, under: x.under ? all(x.under) : [] }; }); });
  }
  function plan(G, o) {
    var t0 = Date.now(), seed = (G.seed ^ (G.turn * 2654435761) ^ (ED.legalMoves(G).length * 40503)) >>> 0, rnd = function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, cap = o.cap;
    var M = sane(G, ED.legalMoves(G)).map(function (m) { return { m: m, v: score(G, m), t: 0, n: 0 }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, o.k), me = G.cur, worlds = [];
    if (M.length < 2) return M[0] && M[0].m;
    var world = function () {
      var H = ED.clone(G), pool = []; H.log = [];
      if (!o.open) {   // open: only Wren in the first game (first-deal.js)
      H.seats.forEach(function (S, s) { if (s !== me && !H.solo) pool = pool.concat(S.hand); pool = pool.concat(S.deck); }); mixUp(pool, rnd);
      H.seats.forEach(function (S, s) { if (s !== me && !H.solo) S.hand = pool.splice(0, S.hand.length); S.deck = pool.splice(0, S.deck.length); });
      hide(H, me, rnd); } H.seed = (rnd() * 4294967295) >>> 0; H.fast = 1; even(H); return { j: JSON.stringify(H), r: (rnd() * 2147483646 | 0) + 1 };
    };
    for (var step = 0, from = 0; step < o.r.length; step++) {
      var upto = from + o.r[step]; while (worlds.length < upto) worlds.push(world());
      M.forEach(function (c) {
        for (var i = from; i < upto; i++) {
          var H = JSON.parse(worlds[i].j), q = worlds[i].r, rn = function () { return (q = q * 16807 % 2147483647) / 2147483647; }, n = 0;
          ED.play(H, c.m, true);
          while (!H.over && n < cap) { var s0 = H.cur, bm = best(H, rn, o.rough && s0 !== me ? o.rough : 1); if (!bm || (bm.t === 'draw' && !H.seats[s0].hand.length && !H.seats[bm.seat].deck.length)) { H.over = 'lose'; break; } ED.play(H, bm, true); signal(H, s0); n++; }
          var pr = progress(H); c.t += H.over === 'win' ? 4 : H.over === 'lose' ? pr * 0.35 + n * 0.004 : pr * 0.5 + 0.5; c.n++;
        }
      });
      M.sort(function (a, b) { return b.t / b.n + b.v * 0.002 + kept(G, b.m) - a.t / a.n - a.v * 0.002 - kept(G, a.m); }); M = M.slice(0, Math.max(2, Math.ceil(M.length / 2))); from = upto; if (PLAN.ms && Date.now() - t0 > PLAN.ms) break;
    }
    return M[0].m;
  }
  // how long a teammate thinks: k moves, tries per round, moves ahead. Set by measuring (STAGES.md, win rates): enough for a fair game, short on a phone
  var PLAN = { all: { k: 6, r: [3, 4, 6], cap: 45 }, D3: { k: 7, r: [3, 5, 7], cap: 45 }, E2: { k: 4, r: [2, 3], cap: 35 }, F: { k: 10, r: [4, 6, 10, 16], cap: 60 }, ms: 0 };
  function planOf(G) { return PLAN[G.stage + (G.solo ? 3 : G.np)] || PLAN[G.stage] || PLAN.all; }
  // the in-game teammate looks ahead at every player count: the real rows are long, and a teammate must not waste your cards
  function teamMove(G) { return G.stage ? plan(G, planOf(G)) : think(G, TEAM[G.np]); }
  var TEAM = { 1: { k: 6, r: 10, cap: 30 }, 2: { k: 6, r: 10, cap: 30 }, 3: { k: 6, r: 10, cap: 30 }, 4: { k: 6, r: 10, cap: 30 } };
  function randomMove(G, rnd) { var M = ED.legalMoves(G); return M[Math.floor((rnd || Math.random)() * M.length)]; }
  // play one whole game headless: policy 'bot' | 'random'
  function playGame(o) {
    var G = ED.newGame(o), t = 0, r = o.rseed || 1, rnd = function () { r = (r * 16807) % 2147483647; return r / 2147483647; };
    while (!G.over && t < 3000) { var s = G.cur, m = o.policy === 'random' ? randomMove(G, rnd) : o.policy === 'smart' ? think(G, o) : o.policy === 'team' ? teamMove(G) : best(G, rnd); ED.play(G, m); if (o.policy !== 'random') signal(G, s); t++; }
    return G;
  }
  var B = { plan: plan, W0: W0, TUNE: TUNE, PLAN: PLAN, progress: progress, score: score, best: best, hint: hint, think: think, teamMove: teamMove, signal: signal, stone: stone, TEAM: TEAM, randomMove: randomMove, playGame: playGame };
  if (typeof module !== 'undefined' && module.exports) module.exports = B; else root.EDBOT = B;
})(this);
