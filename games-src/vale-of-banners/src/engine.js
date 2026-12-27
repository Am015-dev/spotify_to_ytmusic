/* Vale of Banners rules engine. All state in one JSON-safe G (no functions). Node + page.
   5 seasons x 5 rounds. Each round every player rolls 2 dice; each die = one action. See rules-notes.md. */
(function (V) {
  /* ---------- geometry: 37 estate spaces, regions (connected same-colour groups) ---------- */
  /* rows = [start, letters, numbers]: start counts half spaces from the middle, '.' = no space */
  function estate(no, box, rows, links) {
    var CELLS = [], REGIONS = [], AT = {}, M = { no: no, box: box, CELLS: CELLS, REGIONS: REGIONS, COLCOUNT: {}, KEEPS: [] }, mid = (rows.length - 1) / 2, odd = Math.abs(rows[0][0] + mid) % 2;
    rows.forEach(function (row, ri) {
      var r = ri - mid;
      for (var i = 0; i < row[1].length; i++) {
        if (row[1][i] === '.') continue;
        var x2 = row[0] + odd + 2 * i, q = (x2 - r) / 2, c = { i: CELLS.length, row: ri, q: q, r: r, col: V.COL[row[1][i]], num: +row[2][i], nb: [], reg: -1 };
        AT[q + ',' + r] = c.i; CELLS.push(c); M.COLCOUNT[c.col] = (M.COLCOUNT[c.col] || 0) + 1; if (c.col === 'castle') M.KEEPS.push(c.i);
      }
    });
    CELLS.forEach(function (c) {
      [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]].forEach(function (d) { var k = AT[(c.q + d[0]) + ',' + (c.r + d[1])]; if (k != null) c.nb.push(k); });
    });
    if (links) { M.links = links; links.forEach(function (l) { CELLS[l[0]].nb.push(l[1]); CELLS[l[1]].nb.push(l[0]); }); }   /* a landing and the shore its river runs to */
    CELLS.forEach(function (c) {
      if (c.reg >= 0) return; var reg = { id: REGIONS.length, col: c.col, cells: [] }, st = [c.i]; c.reg = reg.id;
      while (st.length) { var x = st.pop(); reg.cells.push(x); CELLS[x].nb.forEach(function (n) { if (CELLS[n].reg < 0 && CELLS[n].col === c.col) { CELLS[n].reg = reg.id; st.push(n); } }); }
      reg.cells.sort(function (a, b) { return a - b; }); REGIONS.push(reg);
    });
    /* size and middle for drawing, in spaces */
    var xs = CELLS.map(function (c) { return c.q + c.r / 2; }), lo = Math.min.apply(null, xs), hi = Math.max.apply(null, xs); M.w = hi - lo + 1; M.h = rows.length; M.cx = (lo + hi) / 2; if (M.cx) CELLS.forEach(function (c) { c.cx = M.cx; });
    if (box === 'x10' && !links) M.river = CELLS.filter(function (c) { return c.col === 'ship'; }).map(function (c) { return c.i; });   /* the river joins all landings */
    /* the start keep when nobody chooses: the keep space with the most different colours around it (the middle one on estates 1 and 10 and on the team estate) */
    var kinds = function (k) { var o = {}; CELLS[k].nb.forEach(function (n) { if (CELLS[n].col !== 'castle') o[CELLS[n].col] = 1; }); return Object.keys(o).length * 10 + CELLS[k].nb.length; };
    M.HOME = no === 1 || no === 10 || no === 31 ? AT['0,0'] : M.KEEPS.slice().sort(function (a, b) { return kinds(b) - kinds(a) || a - b; })[0]; M.start = kinds(M.HOME);
    M.STARTS = no === 31 ? [M.HOME] : no === 32 ? M.KEEPS.filter(function (k) { return CELLS[k].num === 1 || CELLS[k].num === 6; }) : M.KEEPS; if (no === 32) M.HOME = M.STARTS[0];
    return M;
  }
  function plain(rows, nums) { return rows.map(function (w, i) { return [-6 + Math.abs(i - 3), w, nums[i]]; }); }
  V.MAPS = V.LAYOUTS.map(function (layout, mi) { return estate(mi + 1, '', plain(layout, V.NUMS)); });   /* index = number - 1; no hole is ever drawn */
  (V.ESTATES || []).forEach(function (e) { V.MAPS[e[0] - 1] = estate(e[0], e[1], plain(e[2].split(' '), e[3] ? e[3].split(' ') : V.NUMS)); });
  (V.WIDE || []).forEach(function (e) { V.MAPS[e[0] - 1] = estate(e[0], e[1], e[2], e[3]); });
  V.OLD = {}; (V.OLDPLANS || []).forEach(function (e) { V.OLD[e[0]] = estate(e[0], e[1], plain(e[2].split(' '), V.NUMS)); }); (V.OLDWIDE || []).forEach(function (e) { V.OLD[e[0]] = estate(e[0], e[1], e[2]); });
  V.mapOf = function (p) { return p.old && V.OLD[p.map] || V.MAPS[(p.map || 1) - 1]; };
  V.oldSave = function (G) {   /* a game saved before the printed plans and cards: it keeps its estate; the steward's open cards are laid anew */
    if (G.plans === 2) return G; G.plans = 2; G.P.forEach(function (p) {
      if (V.OLD[p.map]) p.old = 1; var S = p.stew; if (S) S.cards.forEach(function (c) { if (!c) return; c.on.forEach(function (t) { if (t) S.res[t.t].push(t); }); c.on = V.stewCard(c.no).spaces.map(function () { return null; }); });
    }); return G;
  };
  V.SIDES = [[2, 3], [4, 5], [6, 7], [8, 9], [10, 1]];   /* which estates share a board (ours) */
  V.CELLS = V.MAPS[0].CELLS; V.REGIONS = V.MAPS[0].REGIONS; V.HOME = V.MAPS[0].HOME; V.COLCOUNT = V.MAPS[0].COLCOUNT;   /* estate 1 */

  /* ---------- rng ---------- */
  function rnd(G) { G.rs = (G.rs + 0x6D2B79F5) >>> 0; var t = G.rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(G) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function die(G) { return 1 + Math.floor(rnd(G) * 6); }
  V.rnd = rnd;

  /* ---------- setup ---------- */
  V.newGame = function (o) {
    o = o || {};
    var n = o.n === 1 ? 1 : Math.max(2, Math.min(4, o.n || 2)), box = V.boxClean(o.box, n); if (box.x14) n++;   /* the paper steward takes the last seat */
    var t9 = !!box.x9, teams = n === 4 && (!!o.teams || t9);
    var G = { v: 2, rs: (o.seed == null ? (Date.now() & 0x7fffffff) : o.seed) >>> 0, n: n, nPhases: o.phases || 5, phase: 0, round: 0,
      plans: 2, seats: [], P: [], depots: {}, goodsAt: {}, black: [], bag: {}, bagB: [], gbag: [], rg: [], white: 1, order: [], ti: 0, pend: [], arrc: 0,
      colTaken: {}, over: false, log: [], noBlack: !!o.noBlack, turn: 0, seq: 0, winner: null, solo: n === 1, teams: teams, sameMap: !!o.sameMap, box: box };
    if (t9) G.t9 = 1; if (box.x10) G.x10 = 1;
    var R = G.rule = o.rule || {};   /* one stop of the journey: {goods, silver, workers: what everybody starts with; gift: {colour: points per tile built}; mine, sale: silver; lane: price; lore: [ids that come up first]} */
    if (o.rounds && o.rounds < 5) G.nRounds = o.rounds;   /* short coached game: fewer rounds per season */
    G.seed0 = G.rs;
    for (var i = 0; i < n; i++) {
      var s = (o.seats && o.seats[i]) || {};
      G.seats.push({ name: s.name || (i === 0 ? 'You' : V.SEATNAME[i]), human: s.human != null ? !!s.human : i === 0, ai: s.ai || 'normal', style: s.style || null, skill: s.skill });
    }
    var maps = seatMaps(G, o), xt = V.boxPool(box);
    var all = shuffle(G, V.pool().concat(xt)); Object.keys(V.COLNAME).forEach(function (c) { G.bag[c] = all.filter(function (x) { return !x.b && x.t === c; }); }); G.bagB = shuffle(G, all.filter(function (x) { return x.b; }));   /* black-backed tiles feed only the back lane */
    if (R.lore) [G.bag.know, G.bagB].forEach(function (b) { var known = function (x) { return x.t !== 'know' || R.lore.indexOf(x.k) >= 0; }; b.splice.apply(b, [0, b.length].concat(b.filter(function (x) { return !known(x); }), b.filter(known))); });   /* dealt from the end: the lore of later stops lies at the bottom */
    for (var g = 1; g <= 6; g++) for (var k = 0; k < V.CRATES; k++) G.gbag.push(g);
    shuffle(G, G.gbag);
    var first = []; for (i = 0; i < n; i++) first.push(i); shuffle(G, first);
    for (i = 0; i < n; i++) {
      var p = { estate: {}, store: [], goods: {}, silver: 1, workers: 0, vp: 0, dice: [0, 0], used: [true, true], bought: false, sold: 0, kinds: {}, know: {}, map: maps[i], pos: 0, arr: 0, regDone: {}, colDone: {}, stat: { regions: 0, sales: 0, chain: 0 } };
      var ks = V.mapOf(p).STARTS, wk = (o.keeps || [])[t9 ? i % 2 : i], kp = wk != null ? wk : i === 0 || t9 && i === 2 ? o.keep : null; p.home = ks.indexOf(kp) >= 0 ? kp : V.mapOf(p).HOME;
      if (box.x14 && i === n - 1) { V.stewSetup(G, p, shuffle); G.P.push(p); continue; }
      if (t9 && i > 1) { G.P.push(p); continue; }   /* partners share: filled in below */
      var hk = G.bag.castle.pop(); hk.home = true; p.estate[p.home] = hk;   /* the start keep is one of the 16 */
      if (n === 1) p.nolim = true;   /* solo: no limit on goods kinds */
      p.lane = R.lane || 2; for (k = 0; k < (R.goods || 3); k++) { var cr = G.gbag.pop(); if (!addGoods(p, cr)) { G.gbag.unshift(cr); k--; } }
      G.P.push(p);
    }
    first.forEach(function (seat, k) { G.P[seat].workers = R.workers || k + 1; G.P[seat].arr = n - k; if (R.silver) G.P[seat].silver = R.silver; });
    if (n === 1) G.P[0].workers = 2;   /* solo: 1 silver, 2 workers, 3 goods */
    if (teams && !t9) [[0, 2], [1, 3]].forEach(function (tm) {   /* 2 v 2: partners share one pool of silver, workers and goods */
      var a = G.P[tm[0]], b = G.P[tm[1]]; a.silver += b.silver; a.workers += b.workers; a.nolim = b.nolim = true;
      Object.keys(b.goods).forEach(function (g) { a.goods[g] = (a.goods[g] || 0) + b.goods[g]; });
      b.silver = a.silver; b.workers = a.workers; b.goods = JSON.parse(JSON.stringify(a.goods)); a.nolim = b.nolim = false; });
    if (t9) first = teamStart(G, first);
    if (box.x14) V.stewStart(G);
    if (box.x10) { G.P[0].target = o.target || 50; }
    if (box.x1o) G.P.forEach(function (p) { if (V.mapOf(p).box === 'x1') p.chain = 1; });
    if (box.x8) dealRoad(G);
    if (box.x11) dealCrests(G);
    if (box.x13) dealOrchard(G);
    var b = o.bonus || {};   /* campaign twists: {seat:{silver, workers, vp}} */
    Object.keys(b).forEach(function (s) { var p = G.P[+s]; if (!p) return; p.silver += b[s].silver || 0; p.workers = Math.max(0, p.workers + (b[s].workers || 0)); p.vp += b[s].vp || 0; if (b[s].first) { p.arr = 99; } });
    G.arrc = 100;
    startPhase(G);
    return G;
  };
  /* estate 1 for everybody (first game), or everybody an own one: friends choose (o.maps), a computer player draws a board and takes its better side. sameMap = all play mine.
     Boxes: more estates and stone estates are dealt to everybody at random, contest estates join the draw, the team and the solo estate are fixed. */
  function seatMaps(G, o) {
    var B = G.box, n = G.n, mine = o.map || 1, want = o.maps || [], out = [], i;
    if (B.x9) { for (i = 0; i < n; i++) out.push(B.x9b ? 32 : 31); return out; }
    if (B.x10) return [B.x10b ? 34 : 33];
    var own = V.MAPS.filter(function (m) { return B.x1 && m.box === 'x1' || B.x4 && m.box === 'x4'; }).map(function (m) { return m.no; });
    if (own.length) { own = shuffle(G, own); var draw = function (w) { var k = own.indexOf(w); return k >= 0 ? own.splice(k, 1)[0] : own.pop(); }; for (i = 0; i < n; i++) out.push(draw(want[i] || (i ? 0 : o.map))); return out; }
    var extra = V.contestNos(B); if (V.MAPS[mine - 1] && V.MAPS[mine - 1].box && extra.indexOf(mine) < 0) mine = 1;
    var rest = shuffle(G, [2, 3, 4, 5, 6, 7, 8, 9].concat(extra).filter(function (x) { return x !== mine; })); out.push(want[0] || mine);
    for (i = 1; i < n; i++) {
      if (want[i]) { out.push(want[i]); continue; } if (mine === 1 && !want.some(Boolean) || G.sameMap) { out.push(mine); continue; }
      while (rest.length > 1 && (out.indexOf(rest[rest.length - 1]) >= 0 || want.indexOf(rest[rest.length - 1]) >= 0)) rest.pop();
      var a = rest.pop(), side = V.SIDES.filter(function (s) { return s.indexOf(a) >= 0; })[0], b = side && side[side[0] === a ? 1 : 0]; if (b && out.indexOf(b) < 0 && want.indexOf(b) < 0 && (V.MAPS[b - 1].start > V.MAPS[a - 1].start || V.MAPS[b - 1].start === V.MAPS[a - 1].start && b < a)) a = b;
      out.push(a);
    }
    return out;
  }
  /* two on one estate: one keep, 2 silver, 3 crates a team; 3 workers for the team that begins, 5 for the other; first round A1 B1 A2 B2 */
  function teamStart(G, first) {
    var a = first[0] % 2; [0, 1].forEach(function (k) { var p = G.P[k], q = G.P[k + 2]; p.silver = 2; p.workers = k === a ? 3 : 5; ['silver', 'workers', 'home'].forEach(function (x) { q[x] = p[x]; }); shareOut(p, q); q.goods = copy(p.goods); });
    [a, 1 - a, a + 2, 3 - a].forEach(function (s, k) { G.P[s].arr = 4 - k; }); return first;
  }
  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  function shareOut(p, q) {   /* what partners own together besides silver, workers and crates */
    ['estate', 'regDone', 'colDone', 'know', 'kinds', 'cr', 'link', 'copy', 'borrowed'].forEach(function (k) { if (p[k] != null) q[k] = copy(p[k]); }); q.sold = p.sold; q.bonus = p.bonus;
    q.store = q.store.filter(function (t) { return !t.sh; }).concat(copy(p.store.filter(function (t) { return t.sh; })));
  }
  function dealRoad(G) {
    var L = shuffle(G, V.ROAD.map(function (x, i) { return i; })), k = V.ROADTILES(G.box.x14 ? G.n - 1 : G.n);
    G.P.forEach(function (p, s) { if (p.stew) return; p.road = L.splice(0, k); p.roadN = 0;
      if (G.box.x8o && !G.seats[s].human) p.road.sort(function (a, b) { var v = function (i) { return V.ROAD[i].filter(function (x) { return p.goods[x[0]]; }).length; }; return v(b) - v(a); }); });
      }
  V.roadNext = function (p) { var out = []; if (p.road) for (var i = p.roadN; i < p.road.length * 3; i++) { var x = V.ROAD[p.road[Math.floor(i / 3)]][i % 3]; out.push({ i: i, num: x[0], g: x[1] }); } return out; };
  V.setRoad = function (G, s, i, to) { var r = G.P[s].road; if (!G.box.x8o || !r || G.P[s].roadN || G.P[s].roadSet || to < 0 || to >= r.length) return false; r.splice(to, 0, r.splice(i, 1)[0]); return true; };
  function dealCrests(G) { var L = []; for (var i = 1; i <= 18; i++) if (!(i === 2 && G.box.x14)) L.push(i); shuffle(G, L); G.crests = {}; V.CRESTSON(G.n).forEach(function (k, d) { G.crests[d + 1] = L.splice(0, k); }); G.P.forEach(function (p) { p.cr = {}; }); }
  function dealOrchard(G) {
    var f = shuffle(G, [0, 1, 2, 3, 4, 5]), out = G.box.x13o ? f.slice(0, G.n <= 2 ? 2 : G.n === 3 ? 1 : 0) : []; G.fruitOut = out; G.obag = shuffle(G, V.treePool(out));
    G.opool = {}; f.forEach(function (x) { if (out.indexOf(x) < 0) G.opool[x] = V.FRUITBONUS; }); var set = shuffle(G, Object.keys(G.opool).map(Number));
    G.P.forEach(function (p) { if (p.stew) { p.trees = 0; return; } p.tr = {}; p.tsp = {}; p.tl = {}; var b = set.pop(); G.opool[b]--; p.tb = [b]; });
  }
  V.rowNums = function (G, k) { return G.orow.length === 6 ? [k + 1] : [2 * k + 1, 2 * k + 2]; };
  function addGoods(p, g) {
    if (p.goods[g]) { p.goods[g]++; return true; }
    if (!p.nolim && Object.keys(p.goods).filter(function (k) { return p.goods[k] > 0; }).length >= 3) return false;
    p.goods[g] = 1; return true;
  }
  V.depotSize = function (G) { return G.n <= 2 ? 2 : G.n === 3 ? 3 : 4; };
  V.stallCol = function (G, d, k) { return G.n === 3 && d === 6 && k === 2 && G.phase % 2 === 1 ? 'mine' : V.STALLS[d][k]; };   /* 3 players: stall 6 swaps its keep for a mine in seasons 2 and 4 */
  V.blackSize = function (G) { return G.n <= 2 ? 4 : G.n === 3 ? 6 : 8; };
  function startPhase(G) {
    if (G.box.x1o) { G.aside = G.aside || []; for (var q = 1; q <= 6; q++) (G.depots[q] || []).concat(q === 1 ? G.black : []).forEach(function (t) { if (t && t.t === 'castle') G.aside.push(t); }); }
    for (var d = 1; d <= 6; d++) { G.depots[d] = []; G.goodsAt[d] = G.goodsAt[d] || [];   /* goods left on a stall stay into the next season */
    for (var k = 0; k < V.depotSize(G); k++) G.depots[d].push(G.bag[V.stallCol(G, d, k)].pop() || null); }
    var bb = G.bagB; G.black = []; for (k = 0; k < V.blackSize(G); k++) G.black.push(bb.length && !G.noBlack ? bb.pop() : null);
    G.rg = []; for (k = 0; k < 5; k++) G.rg.push(G.gbag.length ? G.gbag.pop() : 0);
    if (G.box.x6) G.way = (G.way || 0) + 1;
    if (G.box.x13) { G.orow = []; G.ostore = []; for (k = 0; k < (G.n === 4 ? 6 : 3); k++) G.orow.push(G.obag.pop() || null); for (k = 0; k < (G.n <= 2 ? 1 : 3); k++) G.ostore.push(G.obag.pop() || null); }
    G.round = 0; startRound(G);
  }
  function computeOrder(G) {
    var o = []; for (var i = 0; i < G.n; i++) o.push(i);
    o.sort(function (a, b) { return V.ahead(G, a, b); });
    return o;
  }
  V.ahead = function (G, a, b) { var p = G.P[a], q = G.P[b]; return (q.pos - p.pos) || ((q.know.stackTop ? 1 : 0) - (p.know.stackTop ? 1 : 0)) || (q.arr - p.arr); };   /* who plays first: further up; level = the last to arrive (Front Bench: its owner) */
  function startRound(G) {
    G.white = die(G);
    var gd = G.rg[G.round]; if (gd) { G.goodsAt[G.white].push(gd); G.rg[G.round] = 0; }
    G.order = computeOrder(G); G.ti = 0;
    G.P.forEach(function (p) { p.dice = [die(G), die(G)]; p.used = [false, false]; p.bought = false; if (p.cr) p.c16 = 1; });
    if (G.x10) for (var k = 0; k < 6; k++) { var d = (G.white - 1 + k) % 6 + 1, at = G.depots[d].findIndex(Boolean); if (at >= 0) { G.lost = { v: d, slot: at, tile: G.depots[d][at] }; G.depots[d][at] = null; break; } }   /* alone: one tile a round leaves the game */
    G.log.push({ k: 'round', phase: G.phase, round: G.round, white: G.white });
  }
  V.actor = function (G) { return G.over ? -1 : G.wait && G.wait.length ? G.wait[0].s : G.order[G.ti]; };
  function cr(p, no) { return !!(p.cr && p.cr[no] != null); } V.hasCrest = cr;
  V.cap = function (p) { return p && cr(p, 4) ? 99 : 3; };
  V.size = function (t) { return t.t === 'dbl' ? 2 : 1; };
  /* Deep Cellars is gone: throw away down to the limit. Partners keep 2 of their own and 2 together; what the partner holds too many of goes at once, the oldest first (ours: the books are silent) */
  function crowded(G, p) {
    if (!G.t9) { if (V.load(p) > 3) G.pend.push({ t: 'discard' }); return; }
    var part = V.load(p, 0) > 2 ? 0 : V.load(p, 1) > 2 ? 1 : null; if (part != null) return G.pend.push({ t: 'discard', part: part, trim: 1 });
    var q = G.P[(G.P.indexOf(p) + 2) % 4]; while (V.load(q, 0) > 2) { G.discard = (G.discard || 0) + 1; q.store.splice(q.store.findIndex(function (t) { return !t.sh; }), 1); }
  }
  V.load = function (p, part) { return p.store.reduce(function (a, t) { return a + (part == null || !!t.sh === !!part ? V.size(t) : 0); }, 0); };
  V.full = function (G, p) { return G.t9 ? V.load(p) >= 4 : V.load(p) >= V.cap(p); };
  /* a tile comes into storage; when there is no room an older one has to go. Partners have 2 spaces of their own and 2 together */
  function stash(G, p, t) {
    p.store.push(t);
    if (!G.t9 || cr(p, 4)) { if (V.load(p) > V.cap(p)) G.pend.push({ t: 'discard' }); return; }
    var z = V.size(t), own = 2 - (V.load(p, 0) - z) >= z, sh = 2 - V.load(p, 1) >= z;
    if (own && sh) G.pend.push({ t: 'where' }); else if (sh) t.sh = 1; else if (!own) G.pend.push({ t: 'discard' });
  }
  V.dist = function (a, b) { var d = Math.abs(a - b); return Math.min(d, 6 - d); };
  V.cost = function (p, a, v, kind, col) {   /* col = colour of the tile being built */
    var d = V.dist(a, v);
    if (kind === 'take' && p.know['take1']) d = Math.max(0, d - 1);
    if (kind === 'place' && p.know[V.PLACERULE[col]]) d = Math.max(0, d - 1);
    if (p.know['wk2']) d = Math.ceil(d / 2);
    return d;
  };
  V.blackCost = function (p) { return p && p.lane || 2; };
  V.buyTile = function (G, m) { return m.v ? G.depots[m.v][m.slot] : m.slot === 'w' ? { id: 'w' + G.way, t: 'way' } : typeof m.slot === 'string' ? G.ostore[+m.slot.slice(1)] : G.black[m.slot]; };   /* v = a numbered stall (Market Pass), none = the back lane */
  V.goodsTypes = function (p) { return Object.keys(p.goods).filter(function (k) { return p.goods[k] > 0; }).map(Number); };
  function hasBuilt(p, i) { return !!p.estate[i]; }
  function touches(p, M, c) { return cr(p, 18) || c.nb.some(function (n) { return hasBuilt(p, n); }) || !!M.river && c.col === 'ship' && M.river.some(function (n) { return hasBuilt(p, n); }); }
  function chained(p, M, c) {   /* keep ties: next to a keep, or joined to one by built spaces of its own colour */
    var seen = {}, st = [c.i]; while (st.length) { var x = st.pop(); if (seen[x]) continue; seen[x] = 1; if (M.CELLS[x].nb.some(function (n) { return p.estate[n] && p.estate[n].t === 'castle'; })) return true; M.CELLS[x].nb.forEach(function (n) { if (p.estate[n] && M.CELLS[n].col === c.col) st.push(n); }); }
    return false;
  }
  V.canPlace = function (p, tile, ci, v) {   /* v = die number, or 0 = any number */
    var M = V.mapOf(p), CELLS = M.CELLS, c = CELLS[ci];
    if (!tile || p.estate[ci] || tile.t === 'dbl' || c.col !== tile.t && tile.t !== 'way' && tile.t !== 'wild') return false;
    if (v && c.num !== v) return false;
    if (!touches(p, M, c)) return false;
    if (p.chain && c.col !== 'castle' && !cr(p, 18) && !chained(p, M, c)) return false;
    if (tile.t === 'way' && M.REGIONS[c.reg].cells.some(function (x) { return p.estate[x] && p.estate[x].t === 'way'; })) return false;
    if (tile.t === 'bld' && !p.know['dupBld']) {
      var reg = M.REGIONS[c.reg];
      if (reg.cells.some(function (x) { var t = p.estate[x]; return t && t.t === 'bld' && t.k === tile.k; })) return false;
    }
    return true;
  };
  V.placeTargets = function (p, tile, v) { var o = [], n = V.mapOf(p).CELLS.length; for (var i = 0; i < n; i++) if (V.canPlace(p, tile, i, v)) o.push(i); return o; };
  /* a field's points: its size, one more for a waystation in it, one more with the crest */
  V.fieldPts = function (p, reg) { return V.REGION_PTS.concat(45)[Math.min(9, Math.min(8, reg.cells.length) + (reg.cells.some(function (x) { return p.estate[x] && p.estate[x].t === 'way'; }) ? 1 : 0) + (cr(p, 17) ? 1 : 0))]; };
  V.terrFree = function (p, sp) { if (p.tsp[sp]) return false; if (!Object.keys(p.tsp).length) return sp < 2; var x = V.TERR[sp]; return [x[1], x[2]].some(function (c) { return V.TCELL[c].nb.some(function (n) { return p.tr[n] != null; }); }); };

  /* ---------- moves ---------- */
  V.validMoves = function (G) {
    if (G.over) return [];
    var s = V.actor(G), p = G.P[s], M = [], top = G.pend[G.pend.length - 1];
    if (top) return pendMoves(G, p, top);
    if (G.wait && G.wait.length) return waitMoves(G, p, G.wait[0]);
    if (p.stew) return [{ k: 'stew' }];
    for (var di = 0; di < 2; di++) {
      if (p.used[di]) continue;
      if (di === 1 && !p.used[0] && p.dice[1] === p.dice[0]) continue;   /* identical dice: list once */
      dieMoves(G, p, di, p.dice[di], M, false);
    }
    if (!p.bought && p.silver >= V.blackCost(p)) {
      if (!G.noBlack) G.black.forEach(function (t, k) { if (t) M.push({ k: 'buy', slot: k }); });
      if (p.know['buyAny']) for (var d = 1; d <= 6; d++) G.depots[d].forEach(function (t, k) { if (t) M.push({ k: 'buy', v: d, slot: k }); });
      if (G.way) M.push({ k: 'buy', slot: 'w' }); if (G.ostore) G.ostore.forEach(function (t, k) { if (t) M.push({ k: 'buy', slot: 'o' + k }); });
    }
    if (p.know['buyWk'] && p.silver > 0) M.push({ k: 'wk' });
    if (cr(p, 6) && p.copy == null && G.n > 1) for (var o = 0; o < G.n; o++) if (o !== s) M.push({ k: 'copy', p: o });   /* Borrowed Books: chosen when it is taken or at any later time */
    if (!p.used[0] && !p.used[1]) {
      if (G.crests) crestMoves(G, p, M);
      if (G.box.x1o && p.chain && p.vp >= 5 && G.aside.length) M.push({ k: 'fetch' });
    }
    if (p.used[0] && p.used[1]) M.push({ k: 'end' });
    return M;
  };
  function dieMoves(G, p, di, val, M, free) {
    var v, k, any = !free && typeof di === 'number' && cr(p, 16) && p.c16, pay = function (kind, v, col) { return free ? 0 : V.cost(p, val, v, kind, col); };   /* any = Loaded Die: one die a turn is any number */
    var add = function (w, m) { if (w && any) { m.w = 0; m.c16 = 1; M.push(m); } else if (w <= p.workers) { m.w = w; M.push(m); } };
    for (v = 1; v <= 6; v++) {
      var ct = pay('take', v); G.depots[v].forEach(function (t, k) { if (t) add(ct, { k: 'take', die: di, v: v, slot: k, w: ct }); });
      if (G.orow) G.orow.forEach(function (t, k) { if (t && V.rowNums(G, k).indexOf(v) >= 0 && (!free || v === V.rowNums(G, k)[0])) add(pay('row', v), { k: 'otake', die: di, v: v, slot: k, w: 0 }); });
      p.store.forEach(function (t, s) {
        if (t.t === 'dbl') { V.TERR.forEach(function (x, sp) { if (x[0] === v && V.terrFree(p, sp)) for (var r = 0; r < (t.a === t.b ? 1 : 2); r++) add(pay('row', v), { k: 'oplace', die: di, v: v, s: s, sp: sp, rot: r, w: 0 }); }); return; }
        var T = V.placeTargets(p, t, v); T.forEach(function (ci) { var cp = pay('place', v, t.t); add(cp, { k: 'place', die: di, v: v, s: s, cell: ci, w: cp }); });
      });
      if (p.goods[v] > 0) { var cs = pay('sell', v); add(cs, { k: 'sell', die: di, v: v, w: cs }); }
    }
    M.push({ k: 'workers', die: di, w: 0 });
  }
  V.keepCells = function (p) { return Object.keys(p.estate).map(Number).filter(function (c) { return p.estate[c].t === 'castle'; }); };
  function crestMoves(G, p, M, free) {   /* doubles (workers may make them), or the free action of a keep with the Herald */
    for (var v = 1; v <= 6; v++) G.crests[v].forEach(function (id) {
      var a = V.cost(p, p.dice[0], v, 'crest'), b = V.cost(p, p.dice[1], v, 'crest'), w = free ? 0 : a + b, m = { k: 'crest', v: v, id: id, w: w }; if (free) m.die = 'x'; else if (w && cr(p, 16) && p.c16) { m.w = Math.min(a, b); m.c16 = 1; }
      if (m.w <= p.workers) V.keepCells(p).forEach(function (c) { M.push(Object.assign({ cell: c }, m)); });
    });
  }
  function crateCount(p) { return V.goodsTypes(p).reduce(function (a, g) { return a + p.goods[g]; }, 0); }
  function layMoves(G, p, from, M) {   /* a tile straight from a stall or the back lane onto my land, any number */
    var put = function (t, v, k) { if (t) V.placeTargets(p, t, 0).forEach(function (ci) { M.push(v ? { k: 'lay', v: v, slot: k, cell: ci } : { k: 'lay', slot: k, cell: ci }); }); };
    if (from === 'b') G.black.forEach(function (t, k) { put(t, 0, k); }); else for (var d = 1; d <= 6; d++) G.depots[d].forEach(function (t, k) { put(t, d, k); });
  }
  function waitMoves(G, p, w) {   /* season end: late builds, then the yearly price of every crest */
    var M = []; if (w.t === 'late') layMoves(G, p, 'd', M); else if (w.t === 'night') layMoves(G, p, 'b', M);
    else { if (p.silver > 0) M.push({ k: 'pay', id: w.id, to: 0 }); if (cr(p, 3) && p.workers > 0) M.push({ k: 'pay', id: w.id, to: 1 }); M.push({ k: 'drop', id: w.id }); return M; }
    M.push({ k: 'skip' }); return M;
  }
  function pendMoves(G, p, top) {
    var M = [];
    if (top.t === 'discard') { for (var di = 0; di < p.store.length - (top.trim ? 0 : 1); di++) if (top.part == null || !!p.store[di].sh === !!top.part) M.push({ k: 'discard', s: di }); return M; }   /* room is made first: the new tile stays */
    if (top.t === 'where') return [{ k: 'put', to: 0 }, { k: 'put', to: 1 }];
    if (top.t === 'copy') { for (var i = 0; i < G.n; i++) if (G.P[i] !== p) M.push({ k: 'copy', p: i }); M.push({ k: 'skip' }); return M; }
    if (top.t === 'tbonus') { Object.keys(G.opool).forEach(function (f) { if (G.opool[f] > 0) M.push({ k: 'tbonus', id: +f }); }); return M; }
    if (top.t === 'give') { V.goodsTypes(p).forEach(function (g) { M.push({ k: 'give', v: g }); }); return M; }
    if (top.t === 'pair') return [{ k: 'gain', i: 0 }, { k: 'gain', i: 1 }];
    if (top.t === 'castle') { dieMoves(G, p, 'x', 0, M, true); if (G.crests && cr(p, 11) && top.keep) crestMoves(G, p, M, true); M.forEach(function (m) { m.w = 0; }); }
    else if (top.t === 'white') { dieMoves(G, p, 'x', G.white, M, false); if (p.know['buyWk'] && p.silver > 0) M.push({ k: 'wk' }); }
    else if (top.t === 'hall') { p.store.forEach(function (t, s) { V.placeTargets(p, t, 0).forEach(function (ci) { M.push({ k: 'place', die: 'x', v: V.mapOf(p).CELLS[ci].num, s: s, cell: ci, w: 0 }); }); }); }
    else if (top.t === 'grab') { for (var v = 1; v <= 6; v++) G.depots[v].forEach(function (t, k) { if (t && top.types.indexOf(t.t) >= 0) M.push({ k: 'grab', v: v, slot: k }); }); }
    else if (top.t === 'store') { V.goodsTypes(p).forEach(function (g) { M.push({ k: 'sell', die: 'x', v: g, w: 0 }); }); }
    else if (top.t === 'ship') { for (v = 1; v <= 6; v++) if (G.goodsAt[v].length && (!top.near || V.dist(v, top.near) === 1)) M.push({ k: 'ship', v: v }); if (G.x10 && !top.road && M.length) return M; }
    else if (top.t === 'kind') { for (var g = 1; g <= 6; g++) if ((p.goods[g] || p.nolim || V.goodsTypes(p).length < 3) && [1, 2, 3, 4, 5, 6].some(function (d) { return G.goodsAt[d].indexOf(g) >= 0; })) M.push({ k: 'kind', v: g }); }
    else if (top.t === 'hoist') V.BLDKEYS.forEach(function (b) { if (/inn|mint|tower/.test(b) || pendMoves(G, p, bldPend(b)).length > 1) M.push({ k: 'use', b: b }); });
    else if (top.t === 'lane') { G.black.forEach(function (t, k) { if (t) M.push({ k: 'lane', slot: k }); }); if (G.ostore) G.ostore.forEach(function (t, k) { if (t) M.push({ k: 'lane', slot: 'o' + k }); }); }
    else if (top.t === 'dbl') G.orow.forEach(function (t, k) { if (t) M.push({ k: 'otake', die: 'x', v: V.rowNums(G, k)[0], slot: k, w: 0 }); });
    else if (top.t === 'gift') layMoves(G, p, 'b', M);
    else if (top.t === 'swap') { if (crateCount(p) >= 5) G.black.forEach(function (t, k) { if (t) M.push({ k: 'swap', slot: k }); }); }
    else if (top.t === 'topup') { var need = p.target - p.vp; if (need > 0 && p.silver >= need) M.push({ k: 'vp', id: need }); }
    M.push({ k: 'skip' });
    return M;
  }
  function bldPend(b) { return b === 'hall' ? { t: 'hall' } : b === 'store' ? { t: 'store' } : { t: 'grab', types: { carp: ['bld'], chapel: ['castle', 'mine', 'know'], mkt: ['ship', 'pas'] }[b] }; }
  V.same = function (a, b) { return a && b && a.k === b.k && a.die === b.die && a.v === b.v && a.slot === b.slot && a.s === b.s && a.cell === b.cell && a.id === b.id && a.to === b.to && a.i === b.i && a.b === b.b && a.p === b.p && a.sp === b.sp && a.rot === b.rot; };
  V.legal = function (G, m) { return V.validMoves(G).some(function (x) { return V.same(x, m); }); };

  /* performMove: returns {ok, ev:[...]} ; ev drive the animations */
  V.TEAMS = [[0, 2], [1, 3]];
  V.teamOf = function (G, s) { return G.teams ? s % 2 : s; };
  function pool(p) { return { silver: p.silver, workers: p.workers, goods: JSON.parse(JSON.stringify(p.goods)) }; }
  function teamSync(G, before) {   /* partners share: new pool = old + both partners' changes */
    V.TEAMS.forEach(function (tm) {
      var a = G.P[tm[0]], b = G.P[tm[1]], o = before[tm[0]], ob = before[tm[1]];
      var sil = o.silver + (a.silver - o.silver) + (b.silver - ob.silver), wk = o.workers + (a.workers - o.workers) + (b.workers - ob.workers), gd = {};
      [1, 2, 3, 4, 5, 6].forEach(function (g) { var v = (o.goods[g] || 0) + ((a.goods[g] || 0) - (o.goods[g] || 0)) + ((b.goods[g] || 0) - (ob.goods[g] || 0)); if (v > 0) gd[g] = v; });
      a.silver = b.silver = sil; a.workers = b.workers = wk; a.goods = gd; b.goods = JSON.parse(JSON.stringify(gd));
    });
  }
  V.performMove = function (G, m) {
    if (!G.teams) return move1(G, m);
    var before = G.P.map(pool), s = V.actor(G), r = move1(G, m); if (r.ok) { teamSync(G, before); if (G.t9) { shareOut(G.P[s], G.P[(s + 2) % 4]); if (G.box.x11) V.TEAMS.forEach(function (tm) { G.P[tm[1]].cr = copy(G.P[tm[0]].cr); }); } } return r;
  };
  function move1(G, m) {
    var ok = V.validMoves(G).filter(function (x) { return V.same(x, m); })[0]; if (!ok) return { ok: false, why: 'illegal' };
    if (m.w !== ok.w || m.c16 !== ok.c16) { m = Object.assign({}, m, { w: ok.w }); if (ok.c16) m.c16 = 1; else delete m.c16; }
    var s = V.actor(G), p = G.P[s], ev = [], t, hadPend = G.pend.length > 0, trim = hadPend && G.pend[G.pend.length - 1].trim;
    G.seq++; if (p.road) p.roadSet = 1; if (m.c16) p.c16 = 0;
    if (m.k !== 'end' && m.k !== 'skip' && m.k !== 'discard' && m.die !== 'x' && typeof m.die === 'number') {
      var di = m.die; if (p.used[di] && !p.used[1 - di] && p.dice[0] === p.dice[1]) di = 1 - di;
      p.used[di] = true; pay(p, m, s, ev); 
      ev.push({ e: 'die', p: s, die: di, v: m.v });
    } else if (m.die === 'x') { G.pend.pop(); pay(p, m, s, ev); }
    else if (m.k === 'skip' || m.k === 'discard') { G.pend.pop(); }
    switch (m.k) {
      case 'take': case 'grab':
        if (m.k === 'grab') G.pend.pop(); t = G.depots[m.v][m.slot]; G.depots[m.v][m.slot] = null;
        ev.push({ e: 'take', p: s, tile: t, from: 'd' + m.v, slot: m.slot }); stash(G, p, t);
        break;
      case 'buy': case 'lane':
        t = V.buyTile(G, m); if (m.v) G.depots[m.v][m.slot] = null; else if (m.slot === 'w') G.way--; else if (typeof m.slot === 'string') G.ostore[+m.slot.slice(1)] = null; else G.black[m.slot] = null;
        if (m.k === 'lane') G.pend.pop(); else { p.silver -= V.blackCost(p); p.bought = true; }
        ev.push({ e: 'take', p: s, tile: t, from: m.v ? 'd' + m.v : 'black', slot: m.slot }); if (m.k === 'buy') ev.push({ e: 'silver', p: s, n: -V.blackCost(p) }); stash(G, p, t);
        break;
      case 'otake':
        t = G.orow[m.slot]; G.orow[m.slot] = null; ev.push({ e: 'take', p: s, tile: t, from: 'row', slot: m.slot }); stash(G, p, t);
        break;
      case 'oplace': plant(G, s, p.store.splice(m.s, 1)[0], m, ev); break;
      case 'gain': var L = top0(G).L; G.pend.pop(); gains(G, s, [L[m.i], L[1 - m.i]], ev, 'terrace'); break;
      case 'tbonus': G.pend.pop(); G.opool[m.id]--; p.tb.push(m.id); ev.push({ e: 'fruit', p: s, f: m.id }); break;
      case 'put': G.pend.pop(); t = p.store[p.store.length - 1]; if (m.to) t.sh = 1; ev.push({ e: 'put', p: s, tile: t, to: m.to }); break;
      case 'wk': p.silver--; ev.push({ e: 'silver', p: s, n: -1 }); hired(G, s, 2, ev); break;
      case 'use': G.pend.pop(); ev.push({ e: 'use', p: s, b: m.b }); bldFx(G, s, m.b, null, ev); break;
      case 'crest':
        if (m.die !== 'x') { p.used = [true, true]; pay(p, m, s, ev); }
        G.crests[m.v].splice(G.crests[m.v].indexOf(m.id), 1); t = p.estate[m.cell]; var old = t.crest; if (old) delete p.cr[old]; t.crest = m.id; p.cr[m.id] = m.cell;
        ev.push({ e: 'crest', p: s, id: m.id, from: m.v, cell: m.cell, old: old || 0 }); if (old === 4) crowded(G, p); if (m.id === 16) p.c16 = 1; if (m.id === 6) { if (G.n === 2) p.copy = 1 - s; else G.pend.push({ t: 'copy' }); }
        break;
      case 'copy': G.pend.pop(); p.copy = m.p; ev.push({ e: 'copy', p: s, of: m.p }); break;
      case 'pay': if (m.to) { p.workers--; ev.push({ e: 'workers', p: s, n: -1 }); } else { p.silver--; ev.push({ e: 'silver', p: s, n: -1 }); } G.wait[0].done = 1; break;
      case 'drop': var at = p.cr[m.id]; delete p.estate[at].crest; delete p.cr[m.id]; ev.push({ e: 'crestoff', p: s, id: m.id, cell: at }); G.wait[0].done = 1; if (m.id === 4) crowded(G, p); break;
      case 'lay':
        if (top0(G)) G.pend.pop(); else G.wait[0].done = 1;
        t = m.v ? G.depots[m.v][m.slot] : G.black[m.slot]; if (m.v) G.depots[m.v][m.slot] = null; else G.black[m.slot] = null;
        ev.push({ e: 'fetch', p: s, tile: t, from: m.v ? 'd' + m.v : 'black', slot: m.slot }); place(G, s, t, m.cell, ev, true); break;
      case 'fetch': p.used = [true, true]; p.vp -= 5; t = G.aside.pop(); ev.push({ e: 'score', p: s, n: -5, why: 'fetch' }); ev.push({ e: 'take', p: s, tile: t, from: 'aside' }); stash(G, p, t); break;
      case 'kind':
        G.pend.pop(); var n0 = 0, el = []; for (var q = 1; q <= 6; q++) G.goodsAt[q] = G.goodsAt[q].filter(function (g) { if (g !== m.v) return true; n0++; el.push(g); return false; });
        el.forEach(function (g) { addGoods(p, g); }); ev.push({ e: 'goods', p: s, from: 0, goods: el, lost: 0, left: 0 }); break;
      case 'swap': G.pend.pop(); t = G.black[m.slot]; G.black[m.slot] = null; for (var w5 = 0; w5 < 5; w5++) G.pend.push({ t: 'give' }); t = { id: t.id, t: 'wild' }; ev.push({ e: 'take', p: s, tile: t, from: 'black', slot: m.slot }); p.store.push(t); if (V.load(p) > V.cap(p)) G.pend.push({ t: 'discard' }); break;
      case 'give': G.pend.pop(); if (!--p.goods[m.v]) delete p.goods[m.v]; ev.push({ e: 'give', p: s, g: m.v }); break;
      case 'vp': G.pend.pop(); p.silver -= m.id; ev.push({ e: 'silver', p: s, n: -m.id }); score(G, s, m.id, 'bought', null, ev); break;
      case 'stew': V.stewTurn(G, s, ev, FX); endTurn(G); ev.push({ e: 'end', p: s }); break;
      case 'discard':
        t = p.store.splice(m.s, 1)[0]; G.discard = (G.discard || 0) + 1; ev.push({ e: 'discard', p: s, tile: t }); if (G.aside && t.t === 'castle') G.aside.push(t);
        if (trim) { crowded(G, p); break; }
        var nw0 = p.store[p.store.length - 1]; if (G.t9 && !cr(p, 4)) { if (t.sh) nw0.sh = 1; else delete nw0.sh; if (V.load(p, t.sh ? 1 : 0) > 2) G.pend.push({ t: 'discard', part: t.sh ? 1 : 0 }); } else if (V.load(p) > V.cap(p)) G.pend.push({ t: 'discard' });
        break;
      case 'place':
        t = p.store.splice(m.s, 1)[0]; delete t.sh; place(G, s, t, m.cell, ev, m.die === 'x');
        break;
      case 'sell': sell(G, s, m.v, ev); break;
      case 'workers':
        hired(G, s, V.hire(p), ev);
        if (p.know['wkSil']) { p.silver++; ev.push({ e: 'silver', p: s, n: 1 }); }
        break;
      case 'ship':
        /* a goods tile that does not fit (a 4th kind) stays on the stall, as in the published rules */
        var near = G.pend[G.pend.length - 1].near, road = G.pend.pop().road, all = G.goodsAt[m.v].splice(0), got = [], left = [];
        all.forEach(function (g) { if (addGoods(p, g)) got.push(g); else left.push(g); });
        G.goodsAt[m.v] = left;
        ev.push({ e: 'goods', p: s, from: m.v, goods: got, lost: 0, left: left.length });
        var more = p.know['ship2'] && !near && !road && [1, 2, 3, 4, 5, 6].some(function (x) { return V.dist(x, m.v) === 1 && G.goodsAt[x].length; });
        if (more) G.pend.push({ t: 'ship', near: m.v });   /* Twin Moorings: now a neighbouring stall */
        else if (G.x10 && !road) for (var x = 1; x <= 6; x++) if (x !== m.v) G.goodsAt[x] = [];   /* alone: all other crates leave the game */
        break;
      case 'skip': if (!hadPend && G.wait && G.wait.length) G.wait[0].done = 1; break;
      case 'end': endTurn(G); ev.push({ e: 'end', p: s }); break;
    }
    if (G.box.x11) refreshLore(G);
    settleTable(G, ev);
    G.log.push({ k: 'move', p: s, m: m });
    if (G.log.length > 400) G.log.splice(0, G.log.length - 400);
    return { ok: true, ev: ev };
  }
  V.hire = function (p) { return p.know['wk4'] ? 4 : 2; };
  function top0(G) { return G.pend[G.pend.length - 1]; }
  function pay(p, m, s, ev) { if (m.w) { p.workers -= m.w; ev.push({ e: 'workers', p: s, n: -m.w }); } }
  function hired(G, s, n, ev) {   /* workers come to seat s; Hired Hands: everybody else who owns it takes one */
    G.P[s].workers += n; ev.push({ e: 'workers', p: s, n: n });
    if (G.box.x11) G.P.forEach(function (q, i) { if (i !== s && cr(q, 2) && !(G.t9 && i % 2 === s % 2) && !(G.t9 && i > 1)) { q.workers++; ev.push({ e: 'workers', p: i, n: 1 }); } });
  }
  function refreshLore(G) {   /* Borrowed Books: my lore = what stands on my land plus the lore of the player I copy (never the banner tile) */
    G.P.forEach(function (p) {
      if (p.stew || !cr(p, 6) && !p.borrowed) return; var k = {}, add = function (e, own) { if (own || e !== 'stackTop') k[e] = true; };
      for (var c in p.estate) if (p.estate[c].t === 'know') add(V.KNOWBY[p.estate[c].k].e, 1);
      if (cr(p, 6) && p.copy != null) { var q = G.P[p.copy]; if (q.stew) V.stewLore(q).forEach(function (e) { if (e.indexOf('end:')) add(e); }); else for (c in q.estate) if (q.estate[c].t === 'know') add(V.KNOWBY[q.estate[c].k].e); }
      p.know = k; p.borrowed = cr(p, 6) ? 1 : 0;
    });
  }
  function autoPop(G, ev) {   /* drop optional questions that cannot be answered */
    while (G.pend.length) {
      var p = G.P[V.actor(G)], top = G.pend[G.pend.length - 1], mv = pendMoves(G, p, top);
      if (top.t === 'due') { G.pend.pop(); closeField(G, V.actor(G), top.cell, ev); continue; }
      if (!mv.length || mv.length === 1 && mv[0].k === 'skip') { G.pend.pop(); continue; }
      break;
    }
  }
  function settleTable(G, ev) {   /* questions first, then the season end seat by seat, then the season turns */
    autoPop(G, ev);
    while (G.wait && !G.pend.length) {
      var w = G.wait[0]; if (!w) { G.wait = null; seasonDone(G); return; }
      if (w.done) { G.wait.shift(); continue; } var p = G.P[w.s];
      if (w.t === 'pay') { if (!cr(p, w.id)) { G.wait.shift(); continue; } } else if (waitMoves(G, p, w).length < 2) { G.wait.shift(); continue; }
      return;
    }
  }
  function score(G, s, n, why, cell, ev) {
    if (!n) return; var p = G.P[s]; p.vp += n; ev.push({ e: 'score', p: s, n: n, why: why, cell: cell }); if (!p.target) return;
    /* alone: the target reached = back to 0, the next target 5 lower, a free action. Below it silver may fill the gap */
    if (p.vp >= p.target) { p.vp = 0; p.laps = (p.laps || 0) + 1; p.target = Math.max(5, p.target - 5); ev.push({ e: 'lap', p: s, target: p.target }); G.pend = G.pend.filter(function (q) { return q.t !== 'topup'; }); G.pend.push({ t: 'castle' }); }
    else if (p.silver >= p.target - p.vp) { G.pend = G.pend.filter(function (q) { return q.t !== 'topup'; }); G.pend.push({ t: 'topup' }); }
  }
  /* what a building does, whoever set it off (the building, a hoist, a road space, a terrace) */
  function bldFx(G, s, b, ci, ev) {
    var p = G.P[s];
    switch (b) {
      case 'inn': hired(G, s, 4, ev); break;
      case 'mint': p.silver += 2; ev.push({ e: 'silver', p: s, n: 2 }); break;
      case 'tower': score(G, s, 4, 'tower', ci, ev); break;
      case 'hoist': G.pend.push({ t: 'hoist' }); break;
      case 'pale': G.pend.push({ t: 'white' }); break;
      default: G.pend.push(bldPend(b));
    }
  }
  var GAINP = { bld: 'carp', kmc: 'chapel', ps: 'mkt', hall: 'hall', sell: 'store' };
  function gains(G, s, L, ev, why) {   /* rewards in this order: what needs no answer at once, the questions one after the other */
    var ask = []; L.forEach(function (g) {
      if (!g) return; if (g === 'wk') hired(G, s, 4, ev); else if (g === 'sil') { G.P[s].silver += 2; ev.push({ e: 'silver', p: s, n: 2 }); } else if (g === 'vp') score(G, s, 4, why, null, ev);
      else ask.push(GAINP[g] ? bldPend(GAINP[g]) : g === 'die' ? { t: 'castle' } : g === 'load' ? { t: 'ship', road: 1 } : { t: g });
    });
    ask.reverse().forEach(function (q) { q.from = why; G.pend.push(q); });
  }
  function plant(G, s, t, m, ev) {   /* a pair of trees on my terraces */
    var p = G.P[s], x = V.TERR[m.sp], f = m.rot ? [t.b, t.a] : [t.a, t.b], lay = V.TERRLAYER.findIndex(function (l) { return l.indexOf(m.sp) >= 0; }), ask = function (g) { return !/^(wk|sil|vp)$/.test(g); };
    p.tr[x[1]] = f[0]; p.tr[x[2]] = f[1]; p.tsp[m.sp] = 1; ev.push({ e: 'plant', p: s, tile: t, sp: m.sp });
    if (!p.tl[lay] && V.TERRLAYER[lay].every(function (q) { return p.tsp[q]; })) { p.tl[lay] = 1; if (Object.keys(G.opool).some(function (q) { return G.opool[q] > 0; })) G.pend.push({ t: 'tbonus' }); ev.push({ e: 'layer', p: s, lay: lay }); }
    if (ask(x[3]) && ask(x[4])) G.pend.push({ t: 'pair', L: [x[3], x[4]] }); else gains(G, s, [x[3], x[4]], ev, 'terrace');
  }
  V.treeAreas = function (p) {   /* connected areas of one fruit, largest first: {fruit: [sizes]} */
    var seen = {}, out = {}; for (var a in p.tr) { if (seen[a]) continue; var f = p.tr[a], st = [+a], n = 0; seen[a] = 1; while (st.length) { var x = st.pop(); n++; V.TCELL[x].nb.forEach(function (q) { if (!seen[q] && p.tr[q] === f) { seen[q] = 1; st.push(q); } }); } (out[f] = out[f] || []).push(n); }
    for (f in out) out[f].sort(function (a, b) { return b - a; }); return out;
  };
  V.treePts = function (p) { var A = V.treeAreas(p), used = {}, sum = 0; p.tb.forEach(function (f) { var k = used[f] = (used[f] || 0) + 1, n = (A[f] || [])[k - 1]; if (n) sum += V.TREEPTS[Math.min(13, n)]; }); return sum; };
  function linked(p) {   /* how many boundary stones hang together: 0, or 2, or 3 */
    var M = V.mapOf(p), comp = {}, n = 0; for (var a in p.estate) { if (comp[a]) continue; n++; var st = [+a]; comp[a] = n; while (st.length) M.CELLS[st.pop()].nb.forEach(function (q) { if (p.estate[q] && !comp[q]) { comp[q] = n; st.push(q); } }); }
    var best = 0; for (var c = 1; c <= n; c++) best = Math.max(best, V.STONES.filter(function (s) { return s.some(function (x) { return comp[x] === c; }); }).length); return best < 2 ? 0 : best;
  }
  V.linked = linked;
  function closeField(G, s, ci, ev) {
    var p = G.P[s], M = V.mapOf(p), CELLS = M.CELLS, c = CELLS[ci];
    /* region complete */
    var reg = M.REGIONS[c.reg];
    if (!p.regDone[reg.id] && reg.cells.every(function (x) { return p.estate[x]; })) {
      p.regDone[reg.id] = true; p.stat.regions++;
      score(G, s, V.fieldPts(p, reg) + V.PHASE_BONUS[Math.min(4, G.phase)], 'region', ci, ev);
    }
    /* colour complete */
    if (!p.colDone[c.col] && CELLS.every(function (x) { return x.col !== c.col || p.estate[x.i]; })) {
      p.colDone[c.col] = true; var rank = G.colTaken[c.col] || 0; G.colTaken[c.col] = rank + 1;
      var tb = V.COLOUR_BONUS[Math.max(2, G.n)]; if (tb[rank]) p.bonus = (p.bonus || 0) + 1;
      if (G.x10) G.pend.push({ t: 'gift' }); else score(G, s, (tb[rank] || 0) * (cr(p, 7) ? 2 : 1), 'colour', ci, ev);
    }
  }
  function place(G, s, t, ci, ev, chained) {
    var p = G.P[s], M = V.mapOf(p), CELLS = M.CELLS, c = CELLS[ci], reg = M.REGIONS[c.reg], blank = t.t === 'way' || t.t === 'wild'; p.estate[ci] = t;
    ev.push({ e: 'place', p: s, tile: t, cell: ci, chain: !!chained });
    if (chained) p.stat.chain++;
    if (G.rule && G.rule.gift && G.rule.gift[t.t]) score(G, s, G.rule.gift[t.t], 'gift', ci, ev);
    if (G.x10) G.pend.push({ t: 'due', cell: ci }); else closeField(G, s, ci, ev);   /* alone: everything the tile gives comes first, then its field */
    /* boundary stones: every new link scores the season, the first and second to join all three a bonus */
    if (G.box.x4) { var now = linked(p), was = p.link || 0, links = Math.max(0, now - 1) - Math.max(0, was - 1); if (links > 0) { p.link = now; score(G, s, links * V.PHASE_BONUS[Math.min(4, G.phase)], 'stones', ci, ev); if (now === 3) { var k3 = G.stoneTaken = (G.stoneTaken || 0) + 1; score(G, s, V.COLOUR_BONUS[Math.max(2, G.n)][k3 - 1] || 0, 'stonebonus', ci, ev); } } }
    if (blank) return;
    switch (t.t) {
      case 'castle': G.pend.push({ t: 'castle' }); if (G.crests) top0(G).keep = 1; break;
      case 'know':
        var e = V.KNOWBY[t.k].e; if (G.x10 && e.indexOf('end:') === 0) { var one = Object.assign({}, p, { know: {} }); one.know[e] = true; score(G, s, V.endBreakdown(G, one).lore, 'lore', ci, ev); }
        else p.know[e] = true; break;
      case 'pas':
        var L = cr(p, 1) ? CELLS.filter(function (x) { return x.col === 'pas'; }).map(function (x) { return x.i; }) : reg.cells, by = {}, plus = p.know['pasVP'] ? 1 : 0;
        L.forEach(function (x) { var y = p.estate[x]; if (y && y.t === 'pas') by[y.k] = (by[y.k] || 0) + y.n + plus; });
        var sum = by[t.k] + (t.k === 'flock' ? Math.max.apply(null, [0].concat(Object.keys(by).filter(function (q) { return q !== 'flock'; }).map(function (q) { return by[q]; }))) : by.flock || 0);
        score(G, s, sum, 'animals', ci, ev); break;
      case 'ship':
        p.pos = G.t9 ? Math.min(6, p.pos + 1) : p.pos + 1; p.arr = ++G.arrc; ev.push({ e: 'track', p: s, pos: p.pos });
        if (G.x10) G.pend.push({ t: 'swap' }); if (cr(p, 5) && !G.x10) G.pend.push({ t: 'kind' });
        G.pend.push({ t: 'ship' }); if (cr(p, 5) && G.x10) G.pend.push({ t: 'kind' }); break;   /* alone: the other stalls are emptied after the barge, so the Harbour Lord comes first */
      case 'bld': bldFx(G, s, t.k, ci, ev); break;
    }
  }
  V.saleVP = function (G, p, cnt) { return cnt * Math.max(2, G.n) * (cr(p, 12) ? 2 : 1); };
  V.saleSilver = function (G, p, cnt) { return (cr(p, 9) ? cnt : 1) + (p.know['saleSil'] ? 1 : 0) + (G.rule && G.rule.sale || 0); };
  function sell(G, s, g, ev) {
    var p = G.P[s], cnt = p.goods[g] || 0; if (!cnt) return;
    p.goods[g] = 0; delete p.goods[g]; p.sold += cnt; p.kinds[g] = 1; p.stat.sales++;
    var sil = V.saleSilver(G, p, cnt); p.silver += sil;
    ev.push({ e: 'sell', p: s, g: g, n: cnt }); ev.push({ e: 'silver', p: s, n: sil });
    score(G, s, V.saleVP(G, p, cnt), 'goods', null, ev);
    if (p.know['saleWk']) hired(G, s, 1, ev);
    if (p.road) { var hits = []; for (var k = 0; k < cnt && p.roadN < p.road.length * 3; k++) { var x = V.ROAD[p.road[Math.floor(p.roadN / 3)]][p.roadN % 3], hit = x[0] === g; ev.push({ e: 'road', p: s, i: p.roadN, g: g, hit: hit ? x[1] : '' }); (p.roadG = p.roadG || []).push(g); p.roadN++; if (hit) { hits.push(x[1]); p.stat.road = (p.stat.road || 0) + 1; } } gains(G, s, hits, ev, 'road'); }
  }
  function endTurn(G) {
    G.turn++; G.ti++;
    if (G.ti < G.n) return;
    G.round++;
    if (G.round < (G.nRounds || 5)) { startRound(G); return; }
    if (G.box.x11) {   /* season end with crests: late builds first, then their price, then the mines */
      G.wait = []; computeOrder(G).forEach(function (s) { if (G.P[s].stew || G.t9 && s > 1) return; var p = G.P[s], a = G.t9 && !G.seats[s].human && G.seats[s + 2].human ? s + 2 : s;
        if (cr(p, 14)) G.wait.push({ s: a, t: 'late' }); if (cr(p, 15)) G.wait.push({ s: a, t: 'night' }); });
      computeOrder(G).forEach(function (s) { if (G.P[s].stew || G.t9 && s > 1) return; var a = G.t9 && !G.seats[s].human && G.seats[s + 2].human ? s + 2 : s; for (var id in G.P[s].cr) G.wait.push({ s: a, t: 'pay', id: +id }); });
      return;   /* settleTable goes on */
    }
    seasonDone(G);
  }
  function seasonDone(G) {
    /* season end: mines */
    G.P.forEach(function (p, i) {
      if (p.stew) return V.stewSeason(p); if (G.t9 && i > 1) return;
      var mines = 0; for (var k in p.estate) if (p.estate[k].t === 'mine') mines++;
      p.silver += mines * (G.rule && G.rule.mine || 1) * (cr(p, 8) ? 2 : 1); if (p.know['mineWk'] && mines) hired(G, i, mines, []);
    });
    G.log.push({ k: 'season', phase: G.phase });
    G.phase++;
    if (G.phase >= G.nPhases) { finalScore(G); return; }
    startPhase(G);
  }
  V.endBreakdown = function (G, p) {
    var b = { silver: p.silver, workers: Math.floor(p.workers / 2), goods: 0, lore: 0 };
    V.goodsTypes(p).forEach(function (g) { b.goods += p.goods[g]; });
    var kinds = {}, beasts = {}; for (var k in p.estate) { var t = p.estate[k]; if (t.t === 'bld') kinds[t.k] = (kinds[t.k] || 0) + 1; if (t.t === 'pas') beasts[t.k] = 1; }
    Object.keys(p.know).forEach(function (e) {
      if (e.indexOf('end:') !== 0) return; var w = e.slice(4);
      if (w === 'pale') b.lore += 4 * (kinds.pale || 0); else if (w === 'sold') b.lore += p.sold; else if (w === 'beast') b.lore += 4 * Object.keys(beasts).length; else if (w === 'kinds') b.lore += 3 * Object.keys(p.kinds).length;
      else if (w === 'colour') b.lore += 2 * (p.bonus || 0); else b.lore += 4 * (kinds[w] || 0);
    });
    if (kinds.hoist && Object.keys(p.know).some(function (e) { return e === 'end:pale' || V.BLD[e.slice(4)] && e.indexOf('end:') === 0; })) b.lore += 4 * kinds.hoist;   /* the hoist is one building of the kind that pays */
    if (cr(p, 10)) b.lore *= 2;
    if (p.cr) { b.crest = 0; for (var id in p.cr) b.crest += V.CRESTS[id][0]; if (cr(p, 13)) b.crest *= 2; }
    if (p.tr) b.trees = V.treePts(p);
    return b;
  };
  function finalScore(G) {
    G.over = true;
    G.P.forEach(function (p, i) { var b = p.stew ? V.stewEnd(G, p) : V.endBreakdown(G, p); if (G.teams && i >= 2) { b.silver = 0; b.workers = 0; b.goods = 0; if (G.t9) { b.lore = 0; if (b.crest) b.crest = 0; } }   /* the shared pool counts once per team */
      p.end = b; p.vpPlay = p.vp; if (!G.x10) for (var k in b) p.vp += b[k]; });
    if (G.solo) {   /* solo: you win by filling all 37 spaces of your estate */
      G.rank = [0]; G.soloFilled = V.estateFilled(G.P[0]); G.winner = G.soloFilled >= V.mapOf(G.P[0]).CELLS.length ? 0 : -1; G.log.push({ k: 'over', winner: G.winner }); return; }
    if (G.teams) G.teamVP = V.TEAMS.map(function (tm) { return G.P[tm[0]].vp + G.P[tm[1]].vp; });
    var best = -1; G.rank = [];
    for (var i = 0; i < G.n; i++) G.rank.push(i);
    G.rank.sort(function (a, b) { return (G.teams ? G.teamVP[b % 2] - G.teamVP[a % 2] : 0) || (G.t9 ? V.estateFilled(G.P[a]) - V.estateFilled(G.P[b]) : 0) || (G.P[b].vp - G.P[a].vp) || (G.P[a].stew ? -1 : G.P[b].stew ? 1 : 0) || (V.estateFilled(G.P[a]) - V.estateFilled(G.P[b])) || -V.ahead(G, a, b); });   /* tie: more empty spaces (corrected rule), then the one later in turn order */
    G.winner = G.rank[0];
    G.log.push({ k: 'over', winner: G.winner });
  }
  V.forceEnd = function (G) { G.pend = []; G.wait = null; finalScore(G); };
  V.estateFilled = function (p) { return Object.keys(p.estate).length; };

  /* ---------- invariants + text ---------- */
  V.checkInvariants = function (G) {
    var n = G.bagB.length + Object.keys(G.bag).reduce(function (a, c) { return a + G.bag[c].length; }, 0) + (G.discard || 0), ids = {};
    function seen(t, where) { if (!t) return null; if (ids[t.id]) return 'dup ' + t.id + ' ' + where; ids[t.id] = 1; return null; }
    for (var d = 1; d <= 6; d++) G.depots[d].forEach(function (t) { if (t) n++; });
    G.black.forEach(function (t) { if (t) n++; });
    G.P.forEach(function (p) { n += p.store.length; for (var k in p.estate) n++; });
    var bad = [];
    G.P.forEach(function (p, i) {
      if (p.workers < 0) bad.push('workers<0 ' + i); if (p.silver < 0) bad.push('silver<0 ' + i);
      if (V.load(p) > (G.t9 && !cr(p, 4) ? 4 : V.cap(p)) && !(G.pend.length && G.pend[G.pend.length - 1].t === 'discard' && (V.actor(G) === i || G.t9 && V.actor(G) % 2 === i % 2))) bad.push('store>cap ' + i);
      if (V.goodsTypes(p).length > 3 && !p.stew) bad.push('goods types>3 ' + i);
      for (var k in p.estate) { var t = p.estate[k]; if (V.mapOf(p).CELLS[k].col !== t.t && t.t !== 'way' && t.t !== 'wild') bad.push('colour ' + k); }
    });
    return bad;
  };
  V.text = function (G) {
    var a = V.actor(G), out = ['Season ' + (G.phase + 1) + ' round ' + (G.round + 1) + (G.over ? ' OVER' : ' actor ' + a) + ' white ' + G.white];
    G.P.forEach(function (p, i) { out.push(i + ': vp ' + p.vp + ' silver ' + p.silver + ' wk ' + p.workers + ' dice ' + p.dice + ' used ' + p.used + ' store ' + p.store.map(V.tileName).join('/') + ' land ' + V.estateFilled(p)); });
    if (G.pend.length) out.push('pending ' + JSON.stringify(G.pend));
    return out.join('\n');
  };
  /* what the paper steward (steward.js) needs of the table */
  var FX = { die: die, shuffle: shuffle };
  V.clone = function (G) { return JSON.parse(JSON.stringify(G)); };
})(VB);
