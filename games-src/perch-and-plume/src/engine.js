/* Perch & Plume rules engine. One JSON-safe state G; moves are plain objects. Works in the page and in node.
   Flow: setup (keep birds/food, pick a bonus card) -> 4 rounds (8/7/6/5 action cubes each) -> each turn ONE action:
   play a bird | gain food (forest) | lay eggs (grassland) | draw cards (wetland). A row action grows with the birds in that row,
   then that row's brown powers fire right to left. Pink powers react between your turns; white powers fire when played.
   Pending decisions live in G.q = {seat, h, d}; the work queue G.work holds what still has to resolve. */
(function (root) {
  'use strict';
  var DATA = root.PP_DATA || (typeof require !== 'undefined' ? require('./data.js') : null);
  var DATAX = root.PP_DATAX || (typeof require !== 'undefined' ? require('./data-x.js') : {}), PPX = root.PPX || (typeof require !== 'undefined' ? require('./engine-x.js') : { K: {} }), XK = PPX.K;   // the add-on boxes: cards, and what their powers do
  var FOODS = ['grub', 'seed', 'fish', 'berry', 'rodent'];
  var PURSE = FOODS.concat(['nectar']);   // nectar is only in play with box x2
  var FACES = ['grub', 'seed', 'fish', 'berry', 'rodent', 'gs'];   // gs = grub or seed (the player chooses)
  var FACES2 = ['grub', 'fish', 'rodent', 'gs', 'ns', 'nb'];   // the dice of box x2: ns = nectar or seed, nb = nectar or berry
  var TWO = { gs: ['grub', 'seed'], ns: ['nectar', 'seed'], nb: ['nectar', 'berry'] };
  function faces(G) { return G.box && G.box.x2 ? FACES2 : FACES; }
  function dieFoods(d) { return TWO[d] || [d]; }
  var HABS = ['forest', 'grassland', 'wetland'], HK = 'FGW';
  var CUBES = [8, 7, 6, 5];
  var GOALPTS = [[4, 1, 0], [5, 2, 1], [6, 3, 2], [7, 4, 3]];
  // row yields by birds in the row (0..5) and whether that space carries the bonus trade
  var YIELD = [[1, 1, 2, 2, 3, 3], [2, 2, 3, 3, 4, 4], [1, 1, 2, 2, 3, 3]];
  var BONUSSP = [false, true, false, true, false, true];
  var EGGCOST = [0, 1, 1, 2, 2];
  // the mats of box x2: what a space gives, how many trades, and whether 1 food may first renew the feeder or the birds for sale
  var YIELD2 = [[1, 2, 2, 2, 3, 4], [1, 2, 2, 2, 3, 4], [1, 2, 2, 2, 3, 4]], TRADES2 = [[1, 0, 1, 1, 1, 0], [1, 0, 1, 2, 1, 0], [1, 0, 1, 1, 1, 0]], RENEW2 = [false, true, false, true, false, false];
  function mat2(G) { return !!(G && G.box && (G.box.x2 || G.box.mats)); }
  var B = {}, BON = {}, GOL = {};
  DATA.birds.forEach(function (b) { B[b.id] = b; });
  DATA.bonus.forEach(function (b) { BON[b.id] = b; });
  DATA.goals.forEach(function (g) { GOL[g.id] = g; });
  Object.keys(DATAX).forEach(function (k) { DATAX[k].birds.concat(DATAX[k].minis || []).forEach(function (b) { B[b.id] = b; }); DATAX[k].bonus.forEach(function (b) { BON[b.id] = b; }); DATAX[k].goals.concat(DATAX[k].pair ? DATAX[k].pair.goals : []).forEach(function (g) { GOL[g.id] = g; }); });

  // ---------------- rng (mulberry32 in the state, so a saved game replays the same)
  function rnd(G) { var a = G.rng = (G.rng + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(G) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function hasNec(G) { return !!(G && G.box && (G.box.x2 || (G.box.x6 && !G.box.calm))); }   // nectar is about: box x2, or the hummingbirds of box x6
  function food0(G) { var f = { grub: 0, seed: 0, fish: 0, berry: 0, rodent: 0 }; if (hasNec(G)) f.nectar = 0; return f; }
  function log(G, s) { G.log.push(s); if (G.log.length > 300) G.log.shift(); }
  var watch = null;   // the page's camera: watch(G) = the table as it lies right after this step; the computer's own thinking never sets it
  function fx(G, e) { if (watch) e.s = watch(G); G.fx.push(e); }
  function nameOf(G, s) { return G.pl[s].name; }

  // ---------------- setup
  // opts: {seats:[{name, kind:'human'|'ai'|'automa', lvl}], seed, twist, cubes?:[..], rounds?:n, hands?:{seat:[ids]}, tutorial?:bool}
  function newGame(opts) {
    var seed = (opts.seed == null ? Math.floor(Math.random() * 1e9) : opts.seed) >>> 0;
    var G = { v: 1, seed: seed, rng: seed, round: 0, turn: 0, first: 0, cur: 0, phase: 'setup', q: null, work: [], log: [], fx: [],
      deck: DATA.birds.map(function (b) { return b.id; }), disc: [], tray: [null, null, null], bdeck: DATA.bonus.map(function (b) { return b.id; }), bdisc: [],
      feeder: [], goals: [], gres: [], pl: [], cubes: opts.cubes || CUBES.slice(), rounds: opts.rounds || 4, twist: opts.twist || null, tut: !!opts.tutorial, winner: null, final: null };
    var tiles = DATA.tiles.slice();
    if (opts.box && Object.keys(opts.box).some(function (k) { return opts.box[k]; })) {   // the boxes in play: their cards are shuffled in
      G.box = {}; Object.keys(opts.box).forEach(function (k) { if (opts.box[k]) G.box[k] = 1; });
      if (G.box.noBase) { G.deck = []; }
      Object.keys(G.box).forEach(function (k) { var X = DATAX[k]; if (!X) return; G.deck = G.deck.concat(X.birds.map(function (b) { return b.id; })); G.bdeck = G.bdeck.concat(X.bonus.map(function (b) { return b.id; })); tiles = tiles.concat(X.tiles); });
      G.all = G.deck.length;
      if (G.box.x6 && opts.seats.length > 5) G.box.calm = 1;   // the big table plays without the hummingbirds
      if (!G.box.x6) { delete G.box.calm; delete G.box.short; }
      if (G.box.calm) {   // box x6 without the hummingbirds: the birds, bonus cards and goals that need them stay in the box
        G.deck = G.deck.filter(function (id) { return !(XK[B[id].pw] && XK[B[id].pw].hb); }); G.all = G.deck.length;
        G.bdeck = G.bdeck.filter(function (b) { return !/^trk/.test(BON[b].test.t); }); tiles = tiles.filter(function (y) { return !y.some(function (g) { return /^trk/.test(GOL[g].test.t); }); });
      } else if (G.box.x6) G.hb = { deck: DATAX.x6.minis.map(function (b) { return b.id; }), disc: [], gar: [[], [], [], [], []], back: [] };
      if (G.box.short) G.cubes = G.cubes.map(function (n) { return n - 1; });
      if (G.box.x3) G.bdeck = G.bdeck.filter(function (b) { var t = BON[b].test; return !(t.t === 'word' && t.w.indexOf('Dawn') >= 0); });   // the card for names from the sky stays in the box when these birds are in
      if (G.box.pair && opts.seats.length === 2) { G.pair = { m: PMAP.map(function () { return null; }), sp: [0, 0], at: [0, 0] }; tiles = DATAX.x3.pair.tiles; } else delete G.box.pair;
      if (opts.seats.some(function (o) { return o.kind === 'automa'; })) tiles = tiles.filter(function (y) { return !/m-edge|odd-/.test(y); });   // count unknown
    }
    shuffle(G, G.deck); shuffle(G, G.bdeck);
    if (opts.seats.length > 5) { G.grp = [null, { deck: G.deck.splice(0, Math.floor(G.deck.length / 2)), disc: [], tray: [null, null, null], feeder: [] }]; G.gi = 0; G.k = 0; G.hold = []; G.mate = null; }
    G.goals = shuffle(G, tiles).slice(0, G.rounds).map(function (t) { return t[Math.floor(rnd(G) * 2)]; });   // 4 tiles, each on a random side
    if (opts.goals) G.goals = opts.goals;
    opts.seats.forEach(function (s, i) {
      var p = { name: s.name, kind: s.kind || 'ai', lvl: s.lvl || 'normal', hand: [], food: food0(G), bonus: [], board: [[], [], []], pink: false, cubes: 0, ready: false, offer: null, cardsUsed: 0 };
      if (s.skill != null) p.skill = s.skill;   // computer seats only: 0..3 (see ai.js skillLevel)
      if (s.taste != null) p.taste = s.taste;   // computer seats only: a preference (see ai.js TASTE)
      if (p.kind === 'automa') { p.ready = true; p.auto = {}; }
      G.pl.push(p);
    });
    if (G.hb) { shuffle(G, G.hb.deck); fillGarden(G); G.pl.forEach(function (p) { p.trk = { side: Math.floor(rnd(G) * 2), pos: [0, 0, 0, 0, 0] }; if (p.kind !== 'automa') p.hm = [null, humTop(G), null]; }); }   // one small bird waits in the grassland, without its gift
    G.pl.forEach(function (p) { if (p.kind === 'automa') autoSetup(G, p, p.lvl); });   // its bonus card is drawn before yours
    if (G.grp) { useG(G, 3); rollAll(G); refillTray(G); useG(G, 0); }
    rollAll(G);
    refillTray(G);
    G.pl.forEach(function (p, i) {
      if (p.kind === 'automa') return; useG(G, i);
      var fixed = opts.hands && opts.hands[i];
      if (fixed) fixed.forEach(function (id) { var k = G.deck.indexOf(id); if (k >= 0) G.deck.splice(k, 1); });
      p.offer = { birds: fixed ? fixed.slice() : G.deck.splice(0, 5), food: FOODS.slice(), bonus: G.bdeck.splice(0, 2) };
    });
    G.first = opts.first === 'random' ? Math.floor(rnd(G) * G.pl.length) : (opts.first || 0);
    G.goalSide = opts.goalSide === 'blue' ? 'blue' : 'green';
    if (G.pl.every(function (p) { return p.ready; })) startRound(G); else setupQ(G);
    return G;
  }
  function setupQ(G) {
    for (var i = 0; i < G.pl.length; i++) if (!G.pl[i].ready) { G.q = { seat: i, h: 'setup', d: {} }; G.cur = i; return; }
    G.q = null; applySetupTwist(G); if (G.box && G.box.x2) G.pl.forEach(function (p) { if (p.auto) p.auto.nec = [0, 0, 0].map(function () { return { easy: 3, normal: 4, hard: 5 }[p.lvl] || 4; }); else { p.food.nectar++; p.nec = [0, 0, 0]; } });   // box x2: everyone starts with 1 nectar
    startRound(G);
  }
  function applySetupTwist(G) {
    var t = G.twist; if (!t || G._tw) return; G._tw = 1;
    var boss = G.pl[1], me = G.pl[0], n = t.param || 1;
    if (t.id === 'boss-food' && boss) FOODS.forEach(function (f, k) { if (k < n) boss.food[f]++; });
    if (t.id === 'boss-cards' && boss) for (var k = 0; k < n; k++) draw(G, 1);
    if (t.id === 'boss-bird' && boss && boss.kind !== 'automa') { var id = G.deck.find(function (x) { return B[x].h.indexOf('F') >= 0 && B[x].p <= 3 && ['gainF', 'gainS', 'cacheF'].indexOf(B[x].pw) >= 0; }); if (id) { G.deck.splice(G.deck.indexOf(id), 1); boss.board[0].push({ id: id, eggs: 0, cache: 0, tuck: 0 }); } }
    if (t.id === 'boss-lead' && boss) boss.lead = n;
    if (t.id === 'lean-start') FOODS.forEach(function (f, k) { if (k < n && me.food[f] > 0) me.food[f]--; });
    if (t.id === 'boss-eggs' && boss && boss.kind === 'automa') boss.auto.eggs += n;
    if (t.id === 'boss-eggs' && boss && boss.kind !== 'automa') boss.lead = (boss.lead || 0) + n;
    function draw() { if (G.deck.length) boss.hand.push(G.deck.shift()); }
  }

  // ---------------- feeder, tray, deck
  function facesOf(G, i) { return G.grp && i > 1 ? FACES : faces(G); }   // big table with box x2: 2 new dice and 3 old ones in each feeder
  function rollAll(G, why) { G.feeder = []; for (var i = 0; i < 5; i++) G.feeder.push(facesOf(G, i)[Math.floor(rnd(G) * 6)]); fx(G, why ? { k: 'roll', why: why } : { k: 'roll' }); if (G.box && G.phase === 'play') trigger(G, G.cur, 'reset'); }
  function allSame(G) { return G.feeder.length > 0 && G.feeder.every(function (f) { return f === G.feeder[0]; }); }
  function drawCard(G) { if (!G.deck.length) { G.deck = shuffle(G, G.disc.splice(0)); } return G.deck.length ? G.deck.shift() : null; }
  // big table (6 or 7 players): two groups, each with its own cards, birds for sale and feeder. The four piles of the group that is at work lie in G, the others in G.grp
  function grpOf(G, seat) { return seat < 3 ? 0 : 1; }
  function useG(G, seat) { if (!G.grp) return; var g = grpOf(G, seat); if (g === G.gi) return; G.grp[G.gi] = { deck: G.deck, disc: G.disc, tray: G.tray, feeder: G.feeder }; var o = G.grp[g]; G.grp[g] = null; G.deck = o.deck; G.disc = o.disc; G.tray = o.tray; G.feeder = o.feeder; G.gi = g; }
  function inG(G, seat, f) { var g = G.gi; useG(G, seat); var v = f(); if (G.grp) useG(G, g * 3); return v; }
  function drawFor(G, seat) { return inG(G, seat, function () { return drawCard(G); }); }
  function discFor(G, seat, id) { inG(G, seat, function () { G.disc.push(id); }); }
  function deckTo(G, seat, n) { for (var k = 0; k < n; k++) { var id = drawFor(G, seat); if (!id) return; if (waits(G, seat)) G.hold.push({ k: 'held', seat: seat, id: id }); else G.pl[seat].hand.push(id); } }
  // two players are at work at the same time: what my power gives the other one comes when their own turn is done
  function waits(G, seat) { return !!G.grp && G.mate === seat && G.phase === 'play' && !G.end; }
  function dial(G, k) { return (G.first + Math.floor(k / 2) + (k % 2) * 3) % G.pl.length; }
  function refillTray(G) { for (var i = 0; i < 3; i++) if (!G.tray[i]) G.tray[i] = drawCard(G); }

  // ---------------- board helpers
  function birds(p) { var o = []; p.board.forEach(function (row, h) { row.forEach(function (s, c) { if (!s.fill) o.push({ h: h, c: c, s: s, b: B[s.id] }); }); }); return o; }
  function eggsOn(p) { return birds(p).reduce(function (a, x) { return a + x.s.eggs; }, 0); }
  function eggSpace(p) { return birds(p).reduce(function (a, x) { return a + (x.b.e - x.s.eggs); }, 0); }
  function foodN(p) { return PURSE.reduce(function (a, f) { return a + (p.food[f] || 0); }, 0); }
  function inRow(p, h) { return p.board[h].filter(function (s) { return !s.fill; }); }   // a bird that lies over 2 spaces is still one bird
  function nestIs(b, n) { return b.nest === n || b.nest === 'star'; }
  function eats(b, f) { return b.c.some(function (s) { return s === '*' || s.split('|').indexOf(f) >= 0; }); }
  function needs(b, f) { return b.c.some(function (s) { return s.split('|').indexOf(f) >= 0; }); }   // the food is printed on the card (an any-food space does not count)
  function slotCost(c) { return EGGCOST[c]; }
  function rowYield(p, h, G) { var n = p.board[h].length; return mat2(G) ? { n: YIELD2[h][n], bonus: TRADES2[h][n] > 0, trades: TRADES2[h][n], renew: h !== 1 && RENEW2[n] } : { n: YIELD[h][n], bonus: BONUSSP[n], trades: BONUSSP[n] ? 1 : 0, renew: false }; }

  // ---------------- payment: every minimal way to pay a food cost (slot = 'fish' | 'fish|rodent' | '*'); any 2 food may stand in for 1
  function payOptions(food, cost) {
    var res = [], seen = {}, f = clone(food);
    function key(pay) { return PURSE.map(function (k) { return pay[k] || 0; }).join(','); }
    function rec(i, pay) {
      if (res.length > 40) return;
      if (i === cost.length) { var k = key(pay); if (!seen[k]) { seen[k] = 1; res.push(clone(pay)); } return; }
      var acc = cost[i] === '*' ? FOODS : cost[i].split('|');
      if (f.nectar > 0 && acc.indexOf('nectar') < 0) acc = acc.concat(['nectar']);   // nectar is any food
      var direct = false;
      acc.forEach(function (t) { if (f[t] > 0) { direct = true; f[t]--; pay[t] = (pay[t] || 0) + 1; rec(i + 1, pay); pay[t]--; f[t]++; } });
      if (cost[i] === '*' && direct) return;   // a wild slot never needs the 2-for-1 trade
      for (var a = 0; a < 5; a++) for (var b2 = a; b2 < 5; b2++) {
        var ta = FOODS[a], tb = FOODS[b2];
        if (acc.indexOf(ta) >= 0 || acc.indexOf(tb) >= 0) continue;   // pointless trade
        if (f[ta] < 1 || f[tb] < (a === b2 ? 2 : 1)) continue;
        f[ta]--; f[tb]--; pay[ta] = (pay[ta] || 0) + 1; pay[tb] = (pay[tb] || 0) + 1; rec(i + 1, pay); pay[ta]--; pay[tb]--; f[ta]++; f[tb]++;
      }
    }
    rec(0, {});
    res.sort(function (x, y) { return tot(x) - tot(y); });
    var mn = res.length ? tot(res[0]) : 0;
    return res.filter(function (x) { return tot(x) <= mn + 1; });
    function tot(x) { return PURSE.reduce(function (a, k) { return a + (x[k] || 0); }, 0); }
  }
  // what I can pay with: my supply and the food on birds that lend it (kind 'purse')
  // a purse lends for 1 or 'wild' = playing a bird (wild: as any food), 'power' = paying for powers, 'any' = both, 'egg' = both while an egg lies on it
  function lends(s, forPower) { var k = s.lend && XK[power(s.id).k], w = k && k.purse; return w === 'any' || (w === 'egg' && s.eggs > 0) || (forPower ? w === 'power' : w === 1 || w === 'wild') ? w : 0; }
  function purse(p, forPower) { var f = clone(p.food); birds(p).forEach(function (x) { var w = lends(x.s, forPower); if (w) Object.keys(x.s.lend).forEach(function (k) { f[w === 'wild' ? 'nectar' : k] = (f[w === 'wild' ? 'nectar' : k] || 0) + x.s.lend[k]; }); }); return f; }
  function spendFood(G, p, f, h, forPower) {   // one food out of my supply; spent nectar goes to the row it was used in
    if (p.food[f] > 0) { p.food[f]--; if (f === 'nectar' && p.nec && h != null) p.nec[h]++; return true; }
    var k = f, x = birds(p).find(function (y) { var w = lends(y.s, forPower); return w && w !== 'wild' && y.s.lend[f] > 0; }); if (!x && f === 'nectar') x = birds(p).find(function (y) { return lends(y.s) === 'wild' && (k = Object.keys(y.s.lend).filter(function (q) { return y.s.lend[q] > 0; })[0]); });
    if (!x) return false; x.s.lend[k]--; x.s.cache--; if (x.s.cf && x.s.cf[k] > 0) x.s.cf[k]--; return true;
  }
  function canPayEggs(p, n) { return eggsOn(p) >= n; }
  function eggSources(p, n, excl) {   // default: take eggs from the birds holding the most
    var list = birds(p).filter(function (x) { return x.s.eggs > 0 && !(excl && excl.h === x.h && excl.c === x.c); }).sort(function (a, b) { return b.s.eggs - a.s.eggs || a.b.p - b.b.p; }), out = [], cnt = {};
    for (var k = 0; k < n; k++) { var x = list.find(function (y) { return y.s.eggs - (cnt[y.h + ':' + y.c] || 0) > 0; }); if (!x) return null; cnt[x.h + ':' + x.c] = (cnt[x.h + ':' + x.c] || 0) + 1; out.push([x.h, x.c]); list.sort(function (a, b) { return (b.s.eggs - (cnt[b.h + ':' + b.c] || 0)) - (a.s.eggs - (cnt[a.h + ':' + a.c] || 0)); }); }
    return out;
  }
  // can seat play card id (from hand) into habitat h? returns {ok, col, eggs, pays} or null
  function playInfo(G, seat, id, h, onlyHab, off, less) {   // off = eggs this play costs less, less = a food it costs 1 less of
    var p = G.pl[seat], b = B[id]; if (!b) return null;
    if (b.h.indexOf(HK[h]) < 0) return null;
    if (onlyHab != null && onlyHab !== h) return null;
    var col = p.board[h].length; if (col >= 5) return null;
    if (G.q && G.q.h === 'play2' && G.q.d.ids && G.q.d.ids.indexOf(id) < 0) return null;
    if (G.q && G.q.h === 'play2' && G.q.d.free) return { col: col, eggs: 0, pays: [{}] };
    if (off == null && G.q && G.q.h === 'play2') { off = G.q.d.off; less = G.q.d.less; if (G.q.d.col != null && G.q.d.col !== p.board[h].length) return null; } var ec = Math.max(0, slotCost(col) - (off || 0) - (p.gift && p.gift[h] === col ? 1 : 0)); if (!canPayEggs(p, ec)) return null;
    var pays = payOptions(purse(p), costOf(b, less)), xk = XK[b.pw];
    if (xk && xk.payCard) for (var k = 1, slots = b.c.filter(function (s) { return s === b.x[0]; }).length; k <= Math.min(slots, p.hand.length - 1); k++) {   // k of its food paid with hand cards
      var left = k, cost = b.c.filter(function (s) { return !(s === b.x[0] && left-- > 0); }); payOptions(purse(p), cost).slice(0, 1).forEach(function (y) { y.cards = k; pays.push(y); });
    }
    if (!pays.length) return null;
    return { col: col, eggs: ec, pays: pays };
  }
  function costOf(b, less) { if (!less) return b.c; var i = b.c.findIndex(function (s) { return s !== '*' && s.split('|').indexOf(less) >= 0; }); if (i < 0) i = b.c.indexOf('*'); return b.c.filter(function (s, k) { return k !== i; }); }
  // birds this card may be laid on instead of a free space: 'over' = a hunter on top of any of my birds, 'swapIn' = takes the place of a bird in the forest
  function overSpots(G, seat, id, onlyHab) {
    var p = G.pl[seat], b = B[id], k = XK[b.pw]; if (!k || !(k.over || k.swapIn)) return [];
    var pays = k.over ? [{}] : payOptions(purse(p), b.c); if (!pays.length) return [];
    return birds(p).filter(function (x) { return b.h.indexOf(HK[x.h]) >= 0 && (onlyHab == null || onlyHab === x.h) && !x.s.w && (k.over || x.h === 0); }).map(function (x) { return { h: x.h, c: x.c, pays: pays }; });
  }
  function playable(G, seat, onlyHab, off, less) {
    var p = G.pl[seat], o = [];
    p.hand.forEach(function (id, i) { for (var h = 0; h < 3; h++) { var inf = playInfo(G, seat, id, h, onlyHab, off, less); if (inf) o.push({ i: i, id: id, h: h, inf: inf }); } });
    return o;
  }

  // ---------------- turns and rounds
  function startRound(G) {
    G.phase = 'play';
    G.pl.forEach(function (p) { p.cubes = G.cubes[G.round]; p.spent = [0, 0, 0, 0]; p.pink = false; birds(p).forEach(function (x) { x.s.pk = false; }); if (p.auto) autoDeal(G, p); });
    G.cur = G.first; G.turn++; if (G.grp) { G.k = 0; G.hold = []; }
    log(G, 'Round ' + (G.round + 1) + ' begins. Goal: ' + GOL[G.goals[G.round]].n + '.');
    fx(G, { k: 'round', r: G.round });
    beginTurn(G);
  }
  function beginTurn(G) {
    if (G.grp) { useG(G, G.cur); if (G.k % 2 === 0) { var b = dial(G, G.k + 1); G.mate = G.pl[b].cubes > 0 ? b : null; G.both = [G.cur].concat(G.mate == null ? [] : [b]); } else { G.mate = null; if ((G.both || []).indexOf(G.cur) < 0) G.both = [G.cur]; } }
    var p = G.pl[G.cur]; p.pink = false; birds(p).forEach(function (x) { x.s.pk = false; }); G.q = null;
    if (p.kind === 'automa') { G.q = { seat: G.cur, h: 'automa', d: {} }; }
  }
  function endTurn(G) {
    var p = G.pl[G.cur];
    p.cubes--; if (G.tray.some(function (x) { return !x; })) { refillTray(G); fx(G, { k: 'refill' }); }
    G.q = null; G.work = []; G.owe = 0; G.useAll = 0; if (G.hb) { fillGarden(G); G.hb.back = []; }
    if (G.box) { G.tg = {}; G.tf = {}; }
    if (G.pl.every(function (x) { return x.cubes <= 0; })) { endRound(G); return; }
    var n = G.pl.length, s = G.cur;
    if (G.grp) { do G.k++; while (!(G.pl[dial(G, G.k)].cubes > 0)); G.cur = dial(G, G.k); G.turn++; beginTurn(G); return; }
    for (var k = 1; k <= n; k++) { var c = (s + k) % n; if (G.pl[c].cubes > 0) { G.cur = c; break; } }
    G.turn++; beginTurn(G);
  }
  function goalCount(G, seat, gid) {
    var p = G.pl[seat], t = GOL[gid].test;
    if (t.t === 'm') return Math.max(0, mapCount(G, seat, t.k) + (p.auto ? (t.k === 'fewBonus' ? -1 : 1) * p.auto.marks : 0));
    if (p.auto && /^trk/.test(t.t)) return p.trk ? (t.t === 'trk' ? p.trk.pos[GROUPS.indexOf(t.g)] : Math.max(0, trkPts(p))) + p.auto.marks : 0;
    if (p.auto) return autoGoal(G, seat, gid, G.round);
    var bs = birds(p).concat(minis(p));   // hummingbirds are birds: worth 0, no nest
    var many = function (f) { return bs.reduce(function (a, x) { return a + (f(x) ? (XK[x.b.pw] && XK[x.b.pw].twice ? 2 : 1) : 0); }, 0); };   // some count double
    if (t.t === 'birds') return many(function (x) { return x.h === t.h; });
    if (t.t === 'eggsIn') return p.board[t.h].reduce(function (a, s) { return a + s.eggs; }, 0);
    if (t.t === 'nestEgg') return many(function (x) { return nestIs(x.b, t.n) && x.s.eggs > 0; });
    if (t.t === 'eggsNest') return bs.reduce(function (a, x) { return a + (nestIs(x.b, t.n) ? x.s.eggs : 0); }, 0);
    if (t.t === 'sets') return Math.min.apply(null, [0, 1, 2].map(function (h) { return p.board[h].reduce(function (a, s) { return a + s.eggs; }, 0); }));
    if (t.t === 'total') return many(function () { return true; });
    if (t.t === 'supply') return foodN(p);
    if (t.t === 'inhand') return p.hand.length;
    if (t.t === 'worth') return many(function (x) { return t.par != null ? x.b.p % 2 === t.par : t.gt != null ? x.b.p > t.gt : x.b.p <= t.le; });
    if (t.t === 'noEgg') return many(function (x) { return !x.s.eggs; });
    if (t.t === 'oneRow') return Math.max.apply(null, [0, 1, 2].map(function (h) { return many(function (x) { return x.h === h; }); }));
    if (t.t === 'columns') return Math.min(p.board[0].length, p.board[1].length, p.board[2].length) + (minis(p).length === 3 ? 1 : 0);
    if (t.t === 'trk') return p.trk ? p.trk.pos[GROUPS.indexOf(t.g)] : 0;
    if (t.t === 'trkPts') return p.trk ? Math.max(0, trkPts(p)) : 0;
    if (t.t === 'eggLimit') return bs.reduce(function (a, x) { return a + x.b.e; }, 0);
    if (t.t === 'diffPts') return kinds(bs.map(function (x) { return x.b.p; }));
    if (t.t === 'colour') return many(function (x) { return t.c.indexOf(power(x.s.id).col) >= 0; });
    if (t.t === 'tucked') return many(function (x) { return x.s.tuck > 0; });
    if (t.t === 'foodCost') return bs.reduce(function (a, x) { return a + x.b.c.length; }, 0);
    if (t.t === 'eaten') return bs.reduce(function (a, x) { return a + countFood(x.b, t.f); }, 0);
    if (t.t === 'cubesPlay') return p.spent ? p.spent[3] : 0;
    if (t.t === 'beak') return many(function (x) { return (x.b.bk || 'L').indexOf(t.d) >= 0; });
    return 0;
  }
  function countFood(b, list) { return b.c.filter(function (s) { return s.split('|').some(function (f) { return list.indexOf(f) >= 0; }); }).length; }   // an either-or price counts once, any-food never
  var BIGPTS = [[5, 2, 1], [6, 3, 2, 1], [7, 4, 3, 2, 1], [8, 5, 4, 3, 2]];   // the goal board of the big table: 1st to 5th place
  function placeGoal(G, r) {
    var gid = G.goals[r], cnt = G.pl.map(function (p, i) { return goalCount(G, i, gid); }), pts = G.pl.map(function () { return 0; });
    var order = cnt.map(function (c, i) { return i; }).filter(function (i) { return cnt[i] > 0; }).sort(function (a, b) { return cnt[b] - cnt[a]; });
    var pos = 0, tbl = GOALPTS[Math.min(r, 3)];
    if (G.pair) {   // only the leader scores, a tie pays both; the other one begins the next round (a tie: who did not begin this one)
      var few = GOL[gid].test.k === 'fewBonus', d = few ? cnt[1] - cnt[0] : cnt[0] - cnt[1], ok = few || cnt[0] + cnt[1] > 0;
      return { gid: gid, cnt: cnt, pts: [ok && d >= 0 ? Math.min(r, 3) + 2 : 0, ok && d <= 0 ? Math.min(r, 3) + 2 : 0], next: d > 0 ? 1 : d < 0 ? 0 : 1 - G.first };
    }
    if (G.grp && G.goalSide !== 'blue') return { gid: gid, cnt: cnt, pts: cnt.map(function (c) { return c > 0 ? BIGPTS[Math.min(r, 3)][kinds(cnt.filter(function (y) { return y > c; }))] || 0 : 0; }) };   // friendly ties
    while (pos < order.length && pos < 3) {
      var tie = order.filter(function (i) { return cnt[i] === cnt[order[pos]]; });
      var sum = 0; for (var k = pos; k < pos + tie.length; k++) sum += tbl[k] || 0;
      var each = Math.floor(sum / tie.length); tie.forEach(function (i) { pts[i] = each; });
      pos += tie.length;
    }
    if (G.pl.length === 1 || G.goalSide === 'blue') pts = cnt.map(function (c, i) { var gt = GOL[gid].test, q = G.pl[i]; if (gt.t === 'eggLimit') c = Math.floor(c / 5); if (gt.t === 'trk') c = Math.max(0, TRKPTS[q.trk.pos[GROUPS.indexOf(gt.g)]]); if (gt.t === 'trkPts') c = Math.max.apply(null, q.trk.pos.map(function (n) { return TRKPTS[n]; }).concat([0])); return Math.min(c, 5); });   // blue side (and solo without a rival): 1 point per item, at most 5
    return { gid: gid, cnt: cnt, pts: pts };
  }
  // the end of a round in the order of the book: powers for the end of a round, unused nectar goes away, the goal, cubes home, new birds for sale, first player.
  // after the last round: powers for the end of the game. G.end = the stage; a power may stop to ask, run() goes on from here.
  function endRound(G) { G.end = 1; G.noPink = 1; G.who = seatsFrom(G, G.first); G.did = []; run(G); }
  function lateBirds(G, seat, col) { return birds(G.pl[seat]).filter(function (x) { var w = power(x.s.id); return w.col === col && G.did.indexOf(x.s.id) < 0 && !(XK[w.k] && (XK[w.k].twice || XK[w.k].twiceBonus)); }); }
  function colourStage(G, col) {   // one bird after the other, player after player; the owner says which comes next
    while (G.who.length) {
      var s = G.who[0], l = lateBirds(G, s, col);
      if (!l.length) { G.who.shift(); continue; }
      G.work.push({ k: 'x', K: 'nextBird', seat: s, h: l[0].h, c: l[0].c, id: l[0].s.id, x: [col], pc: 0, v: { l: l.map(function (x) { return x.s.id; }) } }); return true;
    }
    return false;
  }
  function endStage(G) {   // true = work was laid out, come back when it is done
    if (G.end === 1) { if (G.box && colourStage(G, 'teal')) return true; G.end = 2; }
    if (G.end === 2) {
      if (G.box && G.box.x2) G.pl.forEach(function (p) { if (!p.auto && p.food.nectar) { log(G, p.name + ' throws away ' + p.food.nectar + ' unused nectar.'); p.food.nectar = 0; } });
      var res = placeGoal(G, G.round), none = GOL[G.goals[G.round]].test.t === 'none'; G.gres.push(res);
      log(G, 'Round ' + (G.round + 1) + (none ? ' has no goal: everyone keeps the cube.' : ' goal scored: ' + res.pts.map(function (v, i) { return nameOf(G, i) + ' ' + v; }).join(', ') + '.'));
      fx(G, { k: 'goal', r: G.round, res: res });
      if (none) for (var r = G.round + 1; r < G.rounds; r++) G.cubes[r]++;   // one more turn in every round that is left
      if (G.box && G.box.x2) autoNectar(G, none);
      // the tray is cleared and refilled; first player passes left
      (G.grp ? [0, 3] : [0]).forEach(function (i) { useG(G, i); G.tray.forEach(function (id) { if (id) G.disc.push(id); }); G.tray = [null, null, null]; refillTray(G); });
      if (G.hb) { G.hb.gar.forEach(function (l) { G.hb.disc = G.hb.disc.concat(l); }); G.hb.gar = [[], [], [], [], []]; fillGarden(G); }
      G.round++;
      if (G.round < G.rounds) { G.end = 0; G.noPink = 0; if (!G.pl.some(function (q) { return q.auto; })) G.first = G.pair ? res.next : (G.first + 1) % G.pl.length; startRound(G); return false; }   // solo: you always go first
      G.end = 3; G.who = seatsFrom(G, G.first); G.did = [];
    }
    if (G.end === 3) { if (G.box && colourStage(G, 'yellow')) return true; G.end = 0; finish(G); }
    return false;
  }
  // does bird b (in slot s, or just b for a card in hand) count for the bonus card? (a hand bird: eggs/nest-egg tests count it as "could")
  function bonusHit(id, b, s) {
    var t = BON[id].test;
    if (t.t === 'ws') return b.fl ? true : t.le ? b.ws <= t.le : b.ws > t.gt;
    if (t.t === 'nest') return nestIs(b, t.n);
    if (t.t === 'eats') return needs(b, t.f);
    if (t.t === 'eatsOnly') return b.c.length > 0 && b.c.every(function (s) { return s === t.f; });
    if (t.t === 'only') return b.h === t.h;
    if (t.t === 'pts') return b.p <= t.le;
    if (t.t === 'eggs') return !s || s.eggs >= t.ge;
    if (t.t === 'power') return t.k.indexOf(b.pw) >= 0 || (t.k.indexOf('hunt') >= 0 ? isHunter(b) : !!(XK[b.pw] && XK[b.pw].flock));
    if (t.t === 'wild') return b.c.indexOf('*') >= 0;
    if (t.t === 'word') return b.n.split(/[ -]/).slice(0, -1).some(function (w) { return t.w.indexOf(w) >= 0; });
    if (t.t === 'cost') return b.c.length === t.n;
    if (t.t === 'homes') return b.h.length > 1;
    if (t.t === 'tucked') return !!s && s.tuck > 0;
    if (t.t === 'small') return b.e <= t.le;
    return false;   // 'rows' and 'hand' count the table, not a bird
  }
  // bonus cards that look at the whole mat, not at one bird
  function colourOf(s) { return power(s.id).col || 'white'; }
  function kinds(l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }).length; }
  function column(p, c) { return [0, 1, 2].map(function (h) { var s = p.board[h][c]; return s && s.fill ? p.board[h][c - 1] : s; }).filter(Boolean); }
  var TABLEB = {
    rowColours: function (p) { return Math.max.apply(null, [0, 1, 2].map(function (h) { return kinds(inRow(p, h).map(colourOf)); })); },
    colColours: function (p) { return [0, 1, 2, 3, 4].filter(function (c) { return kinds(column(p, c).map(colourOf)) >= 3; }).length; },
    nestSets: function (p) { var n = { bowl: 0, cavity: 0, ground: 0, platform: 0, star: 0 }; birds(p).forEach(function (x) { if (x.b.nest in n) n[x.b.nest]++; }); var k = 0; while (['bowl', 'cavity', 'ground', 'platform'].reduce(function (a, t) { return a + Math.max(0, k + 1 - n[t]); }, 0) <= n.star) k++; return k; },
    nestCols: function (p) { return [0, 1, 2, 3, 4].reduce(function (a, c) { var l = column(p, c).map(function (s) { return B[s.id].nest; }).filter(function (t) { return t !== 'none'; }), st = l.filter(function (t) { return t === 'star'; }).length, m = 0; ['bowl', 'cavity', 'ground', 'platform'].forEach(function (t) { m = Math.max(m, l.filter(function (y) { return y === t; }).length + st); }); return a + (m >= 3 ? 3 : m === 2 ? 1 : 0); }, 0); },
    fullNests: function (p) { return birds(p).filter(function (x) { return x.b.e > 0 && x.s.eggs >= x.b.e; }).length; },
    bonusBirds: function (p) { return birds(p).filter(function (x) { return x.b.pw === 'wBonus' || (XK[x.b.pw] && XK[x.b.pw].bonus); }).length; },
    nestTypes: function (p, t) { var l = inRow(p, t.h).map(function (s) { return B[s.id].nest; }); return Math.min(5, kinds(l.filter(function (n) { return n !== 'none' && n !== 'star'; })) + l.filter(function (n) { return n === 'star'; }).length); },
    pointRun: function (p, t) {   // the longest line of neighbours whose points only grow or only shrink; equal breaks it
      var w = lineOf(p, t.h).map(function (s) { return B[s.id].p; }), best = 0;
      [1, -1].forEach(function (d) { for (var i = 0; i < w.length; i++) { var j = i + 1; while (j < w.length && (w[j] - w[j - 1]) * d > 0) j++; best = Math.max(best, j - i); } }); return best;
    },
    storedKinds: function (p, t) { return birds(p).reduce(function (a, x) { return a + t.f.reduce(function (b, f) { return b + (x.s.cf && x.s.cf[f] || 0); }, 0); }, 0); },
    trkSpread: function (p) { if (!p.trk) return 0; var l = p.trk.pos.map(function (n) { return TRKPTS[n]; }), d = Math.max.apply(null, l) - Math.min.apply(null, l); return d <= 2 ? 2 : d === 3 ? 1 : 0; },
    trkOne: function (p, t) { return p.trk ? Math.max(0, TRKPTS[p.trk.pos[GROUPS.indexOf(t.g)]]) : 0; },
    trkSeen: function (p) { return p.trk ? p.trk.pos.reduce(function (a, n, i) { return a + TRKS[p.trk.side][i].filter(function (m) { return m <= n; }).length; }, 0) : 0; },
    trkHigh: function (p) { return p.trk ? p.trk.pos.filter(function (n) { return TRKPTS[n] >= 4; }).length : 0; },
    foodLeft: function (p) { return p.food ? foodN(p) : 0; },
    wingRun: function (p, t) {   // the longest line of neighbours whose wings only grow or only shrink; equal is fine, flightless birds fit anywhere
      var w = lineOf(p, t.h).map(function (s) { return B[s.id].fl ? null : B[s.id].ws; }), best = 0;
      [1, -1].forEach(function (d) { for (var i = 0; i < w.length; i++) { var last = null; for (var j = i; j < w.length; j++) { if (w[j] != null) { if (last != null && (w[j] - last) * d < 0) break; last = w[j]; } best = Math.max(best, j - i + 1); } } });
      return best;
    }
  };
  function lineOf(p, h) { return (p.hm && p.hm[h] ? [{ id: p.hm[h] }] : []).concat(inRow(p, h)); }   // a row from the left end, the hummingbird first
  function bonusScore(p, id) {
    var bc = BON[id], n = bc.test.t === 'rows' ? Math.min.apply(null, [0, 1, 2].map(function (h) { return inRow(p, h).length + (p.hm && p.hm[h] ? 1 : 0); })) : TABLEB[bc.test.t] ? TABLEB[bc.test.t](p, bc.test) : bc.test.t === 'hand' ? (p.hand || []).length : birds(p).concat(minis(p)).reduce(function (a, x) { return a + (bonusHit(id, x.b, x.s) ? (XK[x.b.pw] && XK[x.b.pw].twiceBonus ? 2 : 1) : 0); }, 0);
    if (typeof bc.sc === 'string') return { n: n, pts: n * (+bc.sc) };
    var pts = 0; bc.sc.forEach(function (tier) { if (n >= tier[0]) pts = tier[1]; });
    return { n: n, pts: pts };
  }
  function scoreOf(G, seat) {
    var p = G.pl[seat], s = { birds: 0, bonus: 0, goals: 0, eggs: 0, cache: 0, tuck: 0, nectar: 0, lead: p.lead || 0, total: 0 };
    G.gres.forEach(function (r) { s.goals += r.pts[seat] || 0; });
    if (p.auto) { s.birds = p.auto.birds.reduce(function (a, id) { return a + B[id].p; }, 0) + p.auto.down.length * AUTO_DOWN[p.lvl]; s.eggs = p.auto.eggs; }
    else {
      birds(p).forEach(function (x) { s.birds += x.b.p; s.eggs += x.s.eggs; s.cache += x.s.cache; s.tuck += x.s.tuck; });
      p.bonus.concat(p.extra || []).forEach(function (id) { s.bonus += bonusScore(p, id).pts; });
    }
    if (G.box && G.box.x2) s.nectar = nectarPts(G, seat);
    if (p.trk) s.track = trkPts(p);
    if (G.pair) s.map = mapGroup(G, seat).length;   // the pair map: 1 point for each token of my largest group
    s.total = s.birds + s.bonus + s.goals + s.eggs + s.cache + s.tuck + s.nectar + s.lead + (s.map || 0) + (s.track || 0);
    return s;
  }
  // box x2: in each row the most spent nectar is worth 5, the second most 2; ties share, rounded down
  function nectarPts(G, seat) {
    var sum = 0, mine = G.pl[seat].auto ? G.pl[seat].auto.nec : G.pl[seat].nec; if (!mine) return 0;
    [0, 1, 2].forEach(function (h) {
      var n = mine[h], all = G.pl.map(function (p) { return (p.auto ? p.auto.nec : p.nec || [0, 0, 0])[h]; }); if (!n) return;
      if (G.grp) { sum += [5, 2][kinds(all.filter(function (x) { return x > n; }))] || 0; return; }   // big table: friendly ties
      var above = all.filter(function (x) { return x > n; }).length, tie = all.filter(function (x) { return x === n; }).length, pts = 0; for (var k = above; k < above + tie; k++) pts += [5, 2][k] || 0; sum += Math.floor(pts / tie);
    });
    return sum;
  }
  function finish(G) {
    G.phase = 'over'; G.q = null; G.work = [];
    G.pl.forEach(function (p) { if (p.auto && p.auto.store) { var e = Math.floor(p.auto.store / { easy: 5, normal: 4, hard: 3 }[p.lvl]); p.auto.eggs += e; if (e) log(G, p.name + ' turns ' + p.auto.store + ' stored tokens into ' + e + ' eggs.'); } });
    var sc = G.pl.map(function (p, i) { return scoreOf(G, i); });
    var best = -1, win = [];
    sc.forEach(function (s, i) { var tb = s.total * 100 + (G.pl[i].auto ? 2 : foodN(G.pl[i]));   /* the solo rival counts 2 leftover food */ if (tb > best) { best = tb; win = [i]; } else if (tb === best) win.push(i); });
    G.final = sc; G.winner = win.length === 1 ? win[0] : win;
    log(G, 'Game over. ' + sc.map(function (s, i) { return nameOf(G, i) + ' ' + s.total; }).join(', ') + '.');
    fx(G, { k: 'over' });
  }

  // ---------------- the work queue
  function push(G, task) { G.work.push(task); }
  function run(G) {   // resolve tasks until a decision is needed or the turn ends
    var guard = 0;
    while (!G.q && G.phase === 'play') {
      if (++guard > 500) throw new Error('work loop');
      var t = G.work.shift();
      if (!t && G.end) { if (!endStage(G) && !G.end) return; continue; }
      if (!t && G.late && G.late.length) { G.work = G.late.splice(0); continue; }   // 'at the end of the turn'
      if (!t) {   // the end of the turn: first the cards a power told you to discard now
        if (G.owe > 0 && G.pl[G.cur].hand.length) { G.q = { seat: G.cur, h: 'toss', d: { n: G.owe } }; return; }
        if (G.grp && G.hold.length && G.mate == null) { G.work = G.hold.splice(0); continue; }   // what the other one gave me while I was at work
        endTurn(G); return;
      }
      if (!t.now && waits(G, t.seat)) { G.hold.push(t); continue; }   // an answer inside somebody's power cannot wait: the power goes on
      doTask(G, t);
    }
  }
  function doTask(G, t) {
    var p = G.pl[t.seat]; useG(G, t.seat);
    switch (t.k) {
      case 'held': if (t.f) gain(G, t.seat, t.f, t.n); else p.hand.push(t.id); break;
      case 'mark': markQ(G, t); break;
      case 'hum': { var hq = { h: t.h == null ? null : t.h, mode: t.mode, rows: t.rows || null, groups: t.groups || null, opt: t.opt ? 1 : 0, id: t.id || null }; if (humMoves(G, t.seat, hq).length) G.q = { seat: t.seat, h: 'hum', d: hq }; break; }
      case 'step': stepUp(G, t.seat, t.g); break;
      case 'bonusOffer': {
        // after the row's gain: is there something to pay with, and something to get?
        var also = mat2(G) && t.act === 1 ? 'card' : null, nec = mat2(G) && t.act === 2 && p.food.nectar > 0;   // mats of box x2: an egg for a card or a food, a card for an egg or a nectar
        var can = t.kind === 'card' ? p.hand.length > 0 : t.kind === 'food' ? foodN(p) > 0 || (also && p.hand.length > 0) : eggsOn(p) > 0 || nec;
        var get = t.act === 0 || (t.act === 1 ? eggSpace(p) > 0 : G.tray.some(Boolean) || G.deck.length + G.disc.length > 0);
        if (can && get) G.q = { seat: t.seat, h: 'bonus', d: { kind: t.kind, act: t.act, also: also, nec: nec ? 1 : 0 } };
        break;
      }
      case 'die': {
        if (t.n <= 0) break;
        if (!G.feeder.length) rollAll(G);
        G.q = { seat: t.seat, h: 'die', d: { n: t.n, src: t.src || 'act', h: t.h } };
        break;
      }
      case 'egg': {
        if (t.more) t.not = G.laid;
        if (t.n <= 0 || !eggSpots(p, t).length) { if (t.n > 0) log(G, nameOf(G, t.seat) + ' has no room for more eggs.'); break; }
        G.q = { seat: t.seat, h: 'egg', d: { n: t.n, nest: t.nest || null, not: t.not || null, id: t.id } }; if (t.only) G.q.d.only = t.only; if (t.over) G.q.d.over = t.over;   // t.more: the extra egg goes on a different bird
        break;
      }
      case 'pick': { if (t.opts.length) G.q = { seat: t.seat, h: 'pwPick', d: { opts: t.opts, last: t.last, id: t.id } }; break; }
      case 'draw': { if (t.n <= 0) break; if (!G.tray.some(Boolean) && !G.deck.length && !G.disc.length) { log(G, 'No cards left to draw.'); break; } G.q = { seat: t.seat, h: 'draw', d: { n: t.n } }; break; }
      case 'x': runX(G, t); break;
      case 'late': offerX(G, t, power(t.as || cell(G, t.seat, t.h, t.c).id)); break;
      case 'play2': if (t.ids) { G.q = { seat: t.seat, h: 'play2', d: { hab: t.hab, ids: t.ids, must: 1 } }; if (t.free) G.q.d.free = 1; if (!playable(G, t.seat, null).length) G.q = null; break; }
        if (playable(G, t.seat, t.hab, t.off, t.less).some(function (x) { return t.col == null || x.inf.col === t.col; }) || t.col == null && p.hand.some(function (id) { return overSpots(G, t.seat, id, t.hab).length; })) { G.q = { seat: t.seat, h: 'play2', d: { hab: t.hab, off: t.off } }; if (t.less) G.q.d.less = t.less; if (t.col != null) G.q.d.col = t.col; } break;
      case 'renew': if (foodN(p) > 0) G.q = { seat: t.seat, h: 'renew', d: { h: t.h } }; break;   // box x2: 1 food for new dice or new birds, before the gain
      case 'browns': {
        var row = p.board[t.h], list = [];
        for (var c = row.length - 1; c >= 0; c--) if (!row[c].fill && power(row[c].id).col === 'brown') list.push({ k: 'pw', seat: t.seat, h: t.h, c: c });
        if (list.length) fx(G, { k: 'chainStart', seat: t.seat, h: t.h, n: list.length });
        G.work = list.concat(G.work);
        break;
      }
      case 'pw': brown(G, t); break;
      case 'white': white(G, t); break;
      case 'pink': pink(G, t); break;
      case 'bonusPick': { if (G.box && G.box.x5) trigger(G, t.seat, 'bonus'); var two = [G.bdeck.shift(), G.bdeck.shift()].filter(Boolean); if (two.length) G.q = { seat: t.seat, h: 'bonusPick', d: { opts: two } }; break; }
    }
  }
  function eggSpots(p, d) { return birds(p).filter(function (x) { return x.s.eggs < x.b.e + (d.over || 0) && (!d.only || d.only.some(function (o) { return o[0] === x.h && o[1] === x.c; })) && (!d.nest || nestIs(x.b, d.nest)) && !(d.not && d.not[0] === x.h && d.not[1] === x.c); }); }   // d.not = [row, column]: "another bird"
  // every food gained goes through here: what I gained this turn is remembered, and a gained nectar may wake a bird
  function fedBy(G, seat, f) { if (G.box && seat === G.cur) { G.tf = G.tf || {}; G.tf[f] = 1; } }
  function gain(G, seat, f, n) { if (waits(G, seat)) { G.hold.push({ k: 'held', seat: seat, f: f, n: n || 1 }); return; } G.pl[seat].food[f] = (G.pl[seat].food[f] || 0) + (n || 1); if (G.box) { G.tg = G.tg || {}; if (seat === G.cur) G.tg[f] = 1; if (f === 'nectar') trigger(G, seat, 'nectar'); if (G.box.x5) { G.lg = f; trigger(G, seat, 'gain'); } } }

  // ---------------- powers
  var FN = { grub: 'grub', seed: 'seed', fish: 'fish', berry: 'berry', rodent: 'rodent' };
  var NESTN = { bowl: 'bowl', cavity: 'cavity', ground: 'ground', platform: 'platform', star: 'any', none: 'no' };
  function power(id) {
    var b = B[id], k = b.pw, x = b.x || [];
    if (!k) return { col: null, txt: 'No power. A sturdy bird worth its points.' };
    if (XK[k]) { var xt = XK[k].txt(x); return { col: XK[k].col, txt: xt.charAt(0).toUpperCase() + xt.slice(1), k: k, x: x }; }
    var col = /^w[A-Z]/.test(k) ? 'white' : /^p[A-Z]/.test(k) ? 'pink' : 'brown';
    var T = {
      gainF: 'Gain 1 ' + FN[x[0]] + (x[1] ? ' or 1 ' + FN[x[1]] : '') + ' from the birdfeeder, if there is one.',
      cacheF: 'Gain 1 ' + FN[x[0]] + ' from the birdfeeder, if there is one. You may store it on this bird.',
      gainS: 'Gain 1 ' + FN[x[0]] + ' from the supply.',
      cacheS: 'Store 1 ' + FN[x[0]] + ' from the supply on this bird.',
      tuckDraw: 'Tuck 1 card from your hand behind this bird. If you do, draw 1 card.',
      tuckEgg: 'Tuck 1 card from your hand behind this bird. If you do, lay 1 egg on this bird.',
      tuckFood: 'Tuck 1 card from your hand behind this bird. If you do, gain 1 ' + FN[x[0]] + (x[1] ? ' or 1 ' + FN[x[1]] : '') + ' from the supply.',
      laySelf: 'Lay 1 egg on this bird.',
      draw1: 'Draw 1 card, face up or from the deck.',
      hunt: 'Peek at the top deck card. Wings narrower than ' + x[0] + ' cm? It slides under this bird for 1 point. Otherwise it is discarded.',
      huntDie: 'Shake the dice that are outside the feeder. A ' + FN[x[0]] + ' lands? Store 1 ' + FN[x[0]] + ' on this bird.',
      allFood: 'Every player gains 1 ' + FN[x[0]] + ' from the supply.',
      allDraw: 'Every player draws 1 card from the deck.',
      trade: 'Discard 1 egg from any of your birds to draw 2 cards.',
      eggFood: 'Discard 1 egg from another of your birds to gain ' + (x[0] === '2' ? 'any 2 food' : '1 food of your choice') + ' from the supply.',
      payTuck: 'Pay 1 ' + FN[x[0]] + ' to tuck the top 2 cards of the deck behind this bird.',
      swap: 'Swap 1 of your food for 1 food of your choice from the supply.',
      layAny: 'Lay 1 egg on any of your birds.',
      layAll: 'Every player lays 1 egg on one of their birds with a ' + NESTN[x[0]] + ' nest. You then lay 1 more on another one.',
      share: 'Everyone takes 1 die. You say who starts.',
      fewest: 'Whoever has the fewest birds in their ' + HABS['FGW'.indexOf(x[0])] + (x[1] === 'card' ? ' draws 1 card.' : ' takes 1 die from the birdfeeder.') + ' Ties all count.',
      sift: 'Draw ' + x[0] + ' card' + (x[0] > 1 ? 's' : '') + '. At the end of your turn, discard 1 card from your hand.',
      roam: 'If this is the last bird in its row, you may move it to another habitat it lives in.',
      echo: x[0] === 'hunt' ? 'Use the hunting power of another bird in this row once more.' : 'Use the brown power of another bird in this row once more.',
      pHunt: 'Between your turns, once: when another player\'s hunting power succeeds, take 1 die from the birdfeeder.',
      pPlay: 'Between your turns, once: when another player plays a bird in their ' + HABS['FGW'.indexOf(x[0])] + ', gain 1 ' + FN[x[1]] + ' from the supply.',
      pTuck: 'Between your turns, once: when another player plays a bird in their ' + HABS['FGW'.indexOf(x[0])] + ', you may tuck 1 card from your hand behind this bird.',
      pCache: 'Between your turns, once: when another player gathers food and gains any ' + FN[x[0]] + ', store 1 ' + FN[x[0]] + ' from the supply on this bird.',
      pEgg: 'Between your turns, once: when another player lays eggs, lay 1 egg on another of your birds with a ' + NESTN[x[0]] + ' nest.',
      wDraw: 'When played: draw ' + x[0] + ' card' + (x[0] > 1 ? 's' : '') + ', face up or from the deck.',
      wFood: 'When played: gain ' + x[1] + ' ' + FN[x[0]] + ' from the supply.',
      wLayNest: 'When played: lay 1 egg on each of your birds with a ' + NESTN[x[0]] + ' nest.',
      wBonus: 'When played: draw 2 bonus cards and keep 1.',
      wFan: 'When played: turn up 1 card per player, plus 1. Starting with you, everyone picks 1. You also get the last one.',
      wFeeder: 'When played: gain every ' + FN[x[0]] + ' in the birdfeeder.',
      wPlay: 'When played: play a second bird in ' + (x[0] === '*' ? 'the same habitat' : 'your ' + HABS['FGW'.indexOf(x[0])]) + '. Pay its normal cost.'
    };
    return { col: col, txt: T[k] || k, k: k, x: x };
  }
  function cell(G, seat, h, c) { return G.pl[seat].board[h][c]; }
  function brown(G, t) {
    var p = G.pl[t.seat], s = cell(G, t.seat, t.h, t.c); if (!s) return;
    var pw = power(t.as || s.id), x = pw.x, ev = { k: 'pw', seat: t.seat, h: t.h, c: t.c, id: s.id, txt: '' };   // t.as = the bird whose power is copied
    if (XK[pw.k]) { offerX(G, t, pw); return; }
    var ask = function (h, d) { G.q = { seat: t.seat, h: h, d: Object.assign({ h: t.h, c: t.c, k: pw.k, id: s.id }, t.as ? { as: t.as } : null, d) }; fx(G, { k: 'pwAsk', seat: t.seat, h: t.h, c: t.c, id: s.id }); };
    var has = function (f) { return G.feeder.some(function (d) { return dieFoods(d).indexOf(f) >= 0; }); };
    var prep = function (f) { if (!G.feeder.length || (allSame(G) && !has(f))) rollAll(G); };
    var take = function (f) { prep(f); var i = G.feeder.indexOf(f); if (i < 0) i = G.feeder.findIndex(function (d) { return dieFoods(d).indexOf(f) >= 0; }); if (i < 0) return false; G.feeder.splice(i, 1); fedBy(G, t.seat, f); if (!G.feeder.length) rollAll(G); return true; };
    // every brown power is optional ("may"); the game asks only when skipping can help you: a power that also feeds other players
    var low = pw.k === 'fewest' ? fewestIn(G, 'FGW'.indexOf(x[0])) : [];
    if (!t.ok && ((['allFood', 'allDraw', 'layAll'].indexOf(pw.k) >= 0 && G.pl.some(function (q, i) { return i !== t.seat && !q.auto; })) || low.some(function (i) { return i !== t.seat; }) || (pw.k === 'payTuck' && p.food[x[0]] > 0))) { ask('pwMay'); return; }
    var can = { gainF: 1, gainS: 1, cacheS: 1, cacheF: 1, draw1: 1, hunt: 1, sift: 1, laySelf: s.eggs < B[s.id].e, huntDie: G.feeder.length < 5, layAny: eggSpace(p) > 0 }[pw.k];
    if (can && offer(G, t, pw.k, s.id)) return;
    switch (pw.k) {
      case 'gainF': {
        var fo = x.filter(has); if (!fo.length && allSame(G)) { rollAll(G); fo = x.filter(has); }
        if (fo.length > 1) { ask('pwGain', { opts: fo, n: 1, feed: 1 }); return; }
        if (fo.length && take(fo[0])) { gain(G, t.seat, fo[0]); ev.txt = '+1 ' + fo[0]; ev.f = fo[0]; } else ev.txt = 'no ' + x.join(' or ') + ' in the feeder'; break;
      }
      case 'gainS': gain(G, t.seat, x[0]); ev.txt = '+1 ' + x[0]; ev.f = x[0]; break;
      case 'cacheS': cacheAt(G, t.seat, s, x[0], 1); ev.txt = 'cached 1 ' + x[0]; ev.f = x[0]; break;
      case 'cacheF': if (take(x[0])) { ask('pwStore', { f: x[0] }); return; } ev.txt = 'no ' + x[0] + ' in the feeder'; break;
      case 'laySelf': if (s.eggs < B[s.id].e) { s.eggs++; ev.txt = '+1 egg'; ev.egg = 1; } else ev.txt = 'nest full'; break;
      case 'draw1': G.work.unshift({ k: 'draw', seat: t.seat, n: 1 }); ev.txt = 'draws 1 card'; break;
      case 'hunt': { var top = drawCard(G); if (top) { if (B[top].ws < +x[0]) { tuckAt(G, t.seat, s, 1); queuePinks(G, t.seat, 'hunt'); ev.txt = 'caught it! (' + B[top].ws + ' cm)'; ev.tuck = 1; } else { G.disc.push(top); ev.txt = 'missed (' + B[top].ws + ' cm)'; } ev.seen = top; } break; }
      case 'huntDie': { var out = 5 - G.feeder.length, hit = false, thrown = []; for (var k = 0; k < out; k++) { var fc = faces(G)[Math.floor(rnd(G) * 6)]; thrown.push(fc); if (dieFoods(fc).indexOf(x[0]) >= 0) hit = true; } if (hit) { cacheAt(G, t.seat, s, x[0], 1); queuePinks(G, t.seat, 'hunt'); ev.txt = 'caught a ' + x[0] + '!'; ev.f = x[0]; } else ev.txt = out ? 'no luck' : 'no dice to roll'; ev.faces = thrown; break; }
      case 'allFood': seatsFrom(G, t.seat).forEach(function (i) { gain(G, i, x[0]); }); ev.txt = 'everyone +1 ' + x[0]; ev.f = x[0]; break;
      case 'allDraw': G.pl.forEach(function (q, i) { if (!q.auto) deckTo(G, i, 1); }); ev.txt = 'everyone draws 1'; ev.card = 1; break;
      case 'tuckDraw': case 'tuckEgg': case 'tuckFood':
        if (p.hand.length) { G.q = { seat: t.seat, h: 'pwTuck', d: { h: t.h, c: t.c, k: pw.k, x: x, id: s.id } }; fx(G, { k: 'pwAsk', seat: t.seat, h: t.h, c: t.c, id: s.id }); return; }
        ev.txt = 'no card to tuck'; break;
      case 'trade':
        if (eggsOn(p) > 0) { G.q = { seat: t.seat, h: 'pwTrade', d: { h: t.h, c: t.c, k: pw.k } }; fx(G, { k: 'pwAsk', seat: t.seat, h: t.h, c: t.c, id: s.id }); return; }
        ev.txt = 'no egg to spend'; break;
      case 'eggFood':
        if (eggSources(p, 1, { h: t.h, c: t.c })) { ask('pwTrade', { n: +x[0] }); return; }
        ev.txt = 'no egg to spend'; break;
      case 'payTuck': if (t.ok && p.food[x[0]] > 0) { p.food[x[0]]--; for (var pt = 0; pt < 2; pt++) if (drawCard(G)) { tuckAt(G, t.seat, s, 1); ev.tuck = (ev.tuck || 0) + 1; } ev.txt = 'paid 1 ' + x[0] + ', tucked ' + (ev.tuck || 0); } else ev.txt = 'no ' + x[0] + ' to pay'; break;
      case 'swap': if (foodN(p)) { ask('pwGive'); return; } ev.txt = 'no food to swap'; break;
      case 'layAny': if (eggSpace(p) > 0) { G.work.unshift({ k: 'egg', seat: t.seat, n: 1 }); ev.txt = 'lays 1 egg on any bird'; } else ev.txt = 'nests full'; break;
      case 'layAll': G.laid = null; G.work = seatsFrom(G, t.seat).map(function (i) { return { k: 'egg', seat: i, n: 1, nest: x[0], id: s.id }; }).concat([{ k: 'egg', seat: t.seat, n: 1, nest: x[0], id: s.id, more: 1 }], G.work); ev.txt = 'everyone lays 1 egg on a ' + x[0] + ' nest'; break;
      case 'share': if (seatsFrom(G, t.seat).length > 1) { ask('pwStart'); return; } G.work.unshift({ k: 'die', seat: t.seat, n: 1, src: 'pw' }); ev.txt = 'takes 1 die'; break;
      case 'fewest':
        if (x[1] === 'die' && low.length > 1) { ask('pwStart', { low: low }); return; }
        G.work = low.map(function (i) { return { k: x[1] === 'card' ? 'draw' : 'die', seat: i, n: 1, src: 'pw' }; }).concat(G.work);
        ev.txt = low.map(function (i) { return nameOf(G, i); }).join(' and ') + (x[1] === 'card' ? ' draws 1' : ' takes 1 die'); break;
      case 'sift': G.work.unshift({ k: 'draw', seat: t.seat, n: +x[0] }); G.owe = (G.owe || 0) + 1; ev.txt = 'draws ' + x[0] + ', discards 1 later'; break;
      case 'roam': { var to = roamTo(G, t.seat, t.h, t.c); if (to.length) { ask('pwMove', { opts: to }); return; } ev.txt = 'stays'; break; }
      case 'echo': { var cp = copyable(G, t.seat, t.h, t.c, pw, t.as); if (cp.length) { ask('pwCopy', { opts: cp }); return; } ev.txt = 'no power to copy'; break; }
    }
    if (PPX.AUT && PPX.AUT[pw.k]) autoGift(G, PPX.AUT[pw.k], pw.k, 'brown', x);
    log(G, nameOf(G, t.seat) + ': ' + B[s.id].n + ' - ' + ev.txt + '.');
    fx(G, ev);
  }
  // every power is a "may": it is offered. true = the question is open; 'Use all' answers it for the rest of the turn
  function offer(G, t, k, id) {
    if (t.ok || G.useAll === t.seat + 1) return false;
    G.q = { seat: t.seat, h: 'pwMay', d: { h: t.h, c: t.c, k: k, id: id, good: 1, t: t } }; fx(G, { k: 'pwAsk', seat: t.seat, h: t.h, c: t.c, id: id }); return true;
  }
  function seatsFrom(G, seat, all) { return G.pl.map(function (q, i) { return (seat + i) % G.pl.length; }).filter(function (i) { return all || !G.pl[i].auto; }); }   // in turn order; the solo rival has no birds, food or hand
  function fewestIn(G, h) { var s = seatsFrom(G, G.cur), lo = Math.min.apply(null, s.map(function (i) { return G.pl[i].board[h].length; })); return s.filter(function (i) { return G.pl[i].board[h].length === lo; }); }
  function roamTo(G, seat, h, c) { var p = G.pl[seat]; if (c !== p.board[h].length - 1) return []; return [0, 1, 2].filter(function (n) { return n !== h && p.board[n].length < 5; }); }
  // the brown powers a repeating bird may use: another bird of its own row (echo:hunt = hunting powers only). Repeating birds never repeat each other.
  function copyable(G, seat, h, c, pw, as) {
    return G.pl[seat].board[h].map(function (s, i) { return { c: i, id: s.id }; }).filter(function (o) { var w = power(o.id); return w.col === 'brown' && w.k !== 'echo' && o.c !== c && !(as && COPIES.test(w.k)) && (pw.x[0] !== 'hunt' || isHunter(B[o.id])); });
  }
  function white(G, t) {
    var p = G.pl[t.seat], s = cell(G, t.seat, t.h, t.c); if (!s) return;
    var pw = power(t.as || s.id), x = pw.x, ev = { k: 'pw', seat: t.seat, h: t.h, c: t.c, id: s.id, txt: '', white: 1 };
    if (XK[pw.k]) { offerX(G, t, pw); return; }
    if (['wDraw', 'wFood', 'wLayNest', 'wBonus', 'wFan', 'wFeeder'].indexOf(pw.k) >= 0 && (pw.k !== 'wLayNest' || birds(p).some(function (y) { return nestIs(y.b, x[0]) && y.s.eggs < y.b.e; })) && offer(G, t, pw.k, s.id)) return;
    switch (pw.k) {
      case 'wDraw': G.work.unshift({ k: 'draw', seat: t.seat, n: +x[0] }); ev.txt = 'draws ' + x[0]; break;
      case 'wFood': gain(G, t.seat, x[0], +x[1]); ev.txt = '+' + x[1] + ' ' + x[0]; ev.f = x[0]; break;
      case 'wLayNest': { var m = 0; birds(p).forEach(function (y) { if (nestIs(y.b, x[0]) && y.s.eggs < y.b.e) { y.s.eggs++; m++; } }); ev.txt = '+' + m + ' eggs'; ev.egg = m; break; }
      case 'wFan': { if (G.grp) { bigFan(G, t, s); ev.txt = 'turns up cards for everyone'; break; } var op = []; for (var fi = 0; fi <= G.pl.length; fi++) { var oc = drawCard(G); if (oc) op.push(oc); }
        var ord = seatsFrom(G, t.seat, true), at = ord.shift(); G.work.unshift({ k: 'pick', seat: at, opts: op, last: ord.concat([t.seat]), id: s.id }); ev.txt = 'turns up ' + op.length + ' cards'; break; }
      case 'wBonus': G.work.unshift({ k: 'bonusPick', seat: t.seat }); ev.txt = 'draws 2 bonus cards'; break;
      case 'wFeeder': { if (!G.feeder.length || (allSame(G) && !G.feeder.some(function (d) { return dieFoods(d).indexOf(x[0]) >= 0; }))) rollAll(G); var k2 = 0; for (var j = G.feeder.length - 1; j >= 0; j--) if (dieFoods(G.feeder[j]).indexOf(x[0]) >= 0) { G.feeder.splice(j, 1); k2++; } if (k2) gain(G, t.seat, x[0], k2); if (!G.feeder.length) rollAll(G); ev.txt = k2 ? '+' + k2 + ' ' + x[0] : 'no ' + x[0] + ' in the feeder'; ev.f = x[0]; break; }
      case 'wPlay': {
        var hab = x[0] === '*' ? t.h : 'FGW'.indexOf(x[0]);
        if (playable(G, t.seat, hab).length) { G.q = { seat: t.seat, h: 'play2', d: { hab: hab } }; fx(G, ev); ev.txt = 'may play another bird'; log(G, nameOf(G, t.seat) + ': ' + B[s.id].n + ' lets them play a second bird.'); return; }
        ev.txt = 'no second bird to play'; break;
      }
      default: return;
    }
    if (PPX.AUT && PPX.AUT[pw.k]) autoGift(G, PPX.AUT[pw.k], pw.k, 'white', x);
    log(G, nameOf(G, t.seat) + ': ' + B[s.id].n + ' - ' + ev.txt + '.');
    fx(G, ev);
  }
  function bigFan(G, t, s) {   // each group picks from its own cards; the one with the power also gets the last one
    [t.seat, (t.seat + 3) % G.pl.length].forEach(function (a, k) {
      var ord = seatsFrom(G, a, true).filter(function (i) { return grpOf(G, i) === grpOf(G, a); }), op = []; for (var i = 0; i < ord.length + (k ? 0 : 1); i++) { var c = drawFor(G, a); if (c) op.push(c); }
      G.work.unshift({ k: 'pick', seat: ord[0], opts: op, last: ord.slice(1).concat(k ? [] : [t.seat]), id: s.id });
    });
  }
  // pink: queued for each other player when the active player takes the matching action; resolves once between that player's turns
  function queuePinks(G, actor, kind, hab) {
    if (kind === 'hunt' && G.hc != null) G.hc++;
    if (G.noPink) return;   // powers at the end of a round or of the game never wake them
    G.pl.map(function (q, i) { return (actor + i) % G.pl.length; }).forEach(function (seat) {   // in turn order, from the left of the active player
      var q = G.pl[seat]; if (seat === actor || q.auto || (G.grp && G.both && G.both.indexOf(seat) >= 0)) return;   // big table: nobody at work is woken
      birds(q).forEach(function (x) {
        var pw = power(x.s.id), xk = XK[pw.k]; if (pw.col !== 'pink' || x.s.pk) return;
        if (xk) {
          if (kind !== 'all' && xk.on !== kind) return;
          if (xk.can && !xk.can(ctx(G, { seat: seat, h: x.h, c: x.c, id: x.s.id, x: pw.x, v: {} }))) return;
          var tk = { k: 'pink', seat: seat, h: x.h, c: x.c, all: kind === 'all' }, wait = kind === 'all' ? null : G.late = G.late || [], q0 = xk.late && wait ? wait : G.work;
          if (!q0.concat(G.work, G.late || []).some(function (y) { return y.k === 'pink' && y.seat === seat && y.h === x.h && y.c === x.c; })) q0.push(tk);
          return;
        }
        var onPlay = kind === 'play' && 'FGW'.indexOf(pw.x[0]) === hab;
        if (kind === 'all' || (pw.k === 'pEgg' && kind === 'eggs') || (pw.k === 'pCache' && kind === 'food') || (pw.k === 'pHunt' && kind === 'hunt') || ((pw.k === 'pPlay' || pw.k === 'pTuck') && onPlay)) G.work.push({ k: 'pink', seat: seat, h: x.h, c: x.c, all: kind === 'all' });   // each pink bird: once between its owner's turns
      });
    });
  }
  function trigger(G, actor, kind) { if (G.box && G.phase === 'play') queuePinks(G, actor, kind); }   // only birds of the boxes listen to these
  function tuckAt(G, seat, s, n) { s.tuck += n; G.lk = s.id; trigger(G, seat, 'tuck'); }
  function cacheAt(G, seat, s, f, n) { s.cache += n; if (G.box) { s.cf = s.cf || {}; s.cf[f] = (s.cf[f] || 0) + n; } trigger(G, seat, 'cache'); }
  function pink(G, t) {
    var q = G.pl[t.seat]; var s = cell(G, t.seat, t.h, t.c); if (!s || s.pk) return;
    var pw = power(s.id), ev = { k: 'pw', seat: t.seat, h: t.h, c: t.c, id: s.id, pink: 1, txt: '' };
    if (XK[pw.k]) { if (t.ok || G.useAll === t.seat + 1) s.pk = true; offerX(G, t, pw); return; }
    if (pw.k === 'pCache' && !t.all && !(G.got && G.got[pw.x[0]])) return;
    if (pw.k === 'pEgg' && !eggSpots(q, { nest: pw.x[0], not: [t.h, t.c] }).length) return;
    if (pw.k !== 'pTuck' && offer(G, t, pw.k, s.id)) return;
    if (pw.k === 'pEgg') { var et = { k: 'egg', seat: t.seat, n: 1, nest: pw.x[0], not: [t.h, t.c], id: s.id }; if (!eggSpots(q, et).length) return; G.work.unshift(et); ev.txt = 'lays 1 egg on a ' + pw.x[0] + ' nest'; }
    if (pw.k === 'pPlay') { gain(G, t.seat, pw.x[1]); ev.txt = '+1 ' + pw.x[1]; ev.f = pw.x[1]; }
    if (pw.k === 'pCache') { cacheAt(G, t.seat, s, pw.x[0], 1); ev.txt = 'stored 1 ' + pw.x[0]; ev.f = pw.x[0]; }
    if (pw.k === 'pTuck') { if (!q.hand.length) return; s.pk = true; G.q = { seat: t.seat, h: 'pwTuck', d: { h: t.h, c: t.c, k: pw.k, x: pw.x, id: s.id } }; fx(G, { k: 'pwAsk', seat: t.seat, h: t.h, c: t.c, id: s.id }); return; }
    if (pw.k === 'pHunt') { G.work.unshift({ k: 'die', seat: t.seat, n: 1, src: 'pw' }); ev.txt = 'takes 1 die'; }
    s.pk = true;
    log(G, nameOf(G, t.seat) + ' (between turns): ' + B[s.id].n + ' - ' + ev.txt + '.');
    fx(G, ev);
  }

  // ---------------- powers of the add-on boxes (what they do: engine-x.js). ctx = the hands a step works with
  function ctx(G, t) {
    var p = G.pl[t.seat], s = t.h == null ? null : (p.board[t.h] || [])[t.c], row = t.h, C, sub = t.sub || (t.sub = []);
    var other = G.pl.filter(function (q) { return q.auto; })[0];
    function cellAt(at) { return at ? p.board[at[0]][at[1]] : s; }
    function cols(y) { return y.s.w ? [y.c, y.c + 1] : [y.c]; }
    function out(id) { var k = p.hand.indexOf(id); if (k >= 0) { p.hand.splice(k, 1); return; } k = G.tray.indexOf(id); if (k >= 0) G.tray[k] = null; }
    C = { G: G, seat: t.seat, p: p, s: s, h: t.h, c: t.c, id: t.id, x: t.x || [], v: t.v || {}, B: B, FOODS: hasNec(G) ? PURSE : FOODS, nestIs: nestIs, needs: needs, countFood: countFood, faceFoods: dieFoods,
      name: function (id) { return B[id].n; }, say: function (x) { t.say = x; }, seen: function (id) { t.seen = id; },
      ask: function (text, opts, want, seat) { G.q = { seat: seat == null ? t.seat : seat, h: 'x', d: { h: t.h, c: t.c, id: t.id, k: t.K, txt: text, opts: opts, want: want } }; if (s) fx(G, { k: 'pwAsk', seat: t.seat, h: t.h, c: t.c, id: t.id }); },
      birds: function (i) { return birds(i == null ? p : G.pl[i]); }, me: function () { return { h: t.h, c: t.c, s: s, b: B[s.id] }; }, isMe: function (y) { return y.s === s; }, room: function (x) { return x.eggs < B[x.id].e; },
      inCol: function (y, c) { return cols(y).indexOf(c) >= 0; },
      near: function () { var me = cols({ s: s, c: t.c }); return birds(p).filter(function (y) { if (y.s === s) return false; var k = cols(y); return y.h === t.h ? k.some(function (a) { return me.some(function (b) { return Math.abs(a - b) === 1; }); }) : Math.abs(y.h - t.h) === 1 && k.some(function (a) { return me.indexOf(a) >= 0; }); }); },
      lay: function (y, n) { var k = Math.max(0, Math.min(n, B[y.s.id].e - y.s.eggs)); y.s.eggs += k; return k; },
      eggs: function (n, list, seat, over) { var tk = { k: 'egg', seat: seat == null ? t.seat : seat, n: n, id: t.id }; if (over) tk.over = over; if (list) tk.only = list.map(function (y) { return [y.h, y.c]; }); sub.push(tk); },
      touch: function (a, b) { var x = cols(a), y = cols(b); return a.h === b.h ? x.some(function (i) { return y.some(function (j) { return Math.abs(i - j) === 1; }); }) : Math.abs(a.h - b.h) === 1 && x.some(function (i) { return y.indexOf(i) >= 0; }); },
      isHunter: isHunter, needs2: needs, fed: function (f) { return !!(G.tf && G.tf[f]); }, lastPaid: function () { return t.v.paid; }, bonusPts: function (b) { return bonusScore(p, b).pts; },
      guest: function (K, i, x) { sub.push({ k: 'x', K: K, seat: i, id: t.id, x: x, pc: 0, v: {}, now: 1 }); },
      last: function () { return t.c + (s.w || 1) === p.board[t.h].length; },
      leave: function (i, h) { p.board[t.h].splice(t.c, s.w || 1); if (i >= 0) { G.pl[i].board[h].push({ id: s.id, eggs: 0, cache: 0, tuck: 0 }); log(G, nameOf(G, t.seat) + ': ' + B[s.id].n + ' moves to ' + nameOf(G, i) + '.'); } else G.disc.push(s.id); fx(G, { k: 'left', seat: t.seat, h: t.h, c: t.c, id: s.id, to: i, th: h }); },
      topOf: function (i) { return drawFor(G, i); }, throwDice: function (n) { var l = []; for (var i = 0; i < n; i++) l.push(facesOf(G, i)[Math.floor(rnd(G) * 6)]); t.faces = (t.faces || []).concat(l); return l; },
      whites: function () { var l = []; C.sides('LR').forEach(function (i) { l = l.concat(G.pl[i].auto ? G.tray.filter(Boolean) : birds(G.pl[i]).map(function (y) { return y.s.id; })); }); return l.filter(function (id) { var w = power(id), k = XK[w.k]; return w.col === 'white' && w.k !== 'wCopyWhite' && w.k !== 'wWide' && !(k && !k.steps.length); }); },
      useWhite: function (id) { sub.push({ k: 'white', seat: t.seat, h: t.h, c: t.c, as: id, ok: 1 }); }, useAt: function (h, c) { sub.push({ k: 'pw', seat: t.seat, h: h, c: c }); },
      takeEgg: function (a, i) { G.pl[i == null ? t.seat : i].board[a.h][a.c].eggs--; },
      food: function (f, n, i) { gain(G, i == null ? t.seat : i, f, n); }, mine: function (f) { var q = G.box && G.box.x5 ? purse(p, 1) : p.food; return f === '*' ? PURSE.filter(function (k) { return q[k] > 0; }) : q[f] > 0 ? [f] : []; },
      spend: function (f) { t.v.paid = f; spendFood(G, p, f, row, 1); }, has: function (i, f) { var q = G.pl[i]; return q.auto ? q.auto.marks > 0 : f === '*' ? foodN(q) > 0 : q.food[f] > 0; },
      cache: function (f, n, at) { var x = cellAt(at); cacheAt(G, t.seat, x, f, n); if (!at && XK[power(x.id).k] && XK[power(x.id).k].purse) { x.lend = x.lend || {}; x.lend[f] = (x.lend[f] || 0) + n; } },
      gained: function () { return Object.keys(G.tg || {}); },
      inFeeder: function (list) {
        if (!G.feeder.length) rollAll(G);
        var look = function () { var o = [], had = {}; G.feeder.forEach(function (d, i) { dieFoods(d).forEach(function (f) { if (!had[f] && (list[0] === '*' || list.indexOf(f) >= 0)) { had[f] = 1; o.push({ d: i, f: f }); } }); }); return o; }, o = look();
        if (!o.length && allSame(G)) { rollAll(G); o = look(); } return o;
      },
      dice: function () { if (!G.feeder.length) rollAll(G); return G.feeder.map(function (d, i) { return { d: i }; }); },
      takeDie: function (o, leave) { if (o.d >= 0) G.feeder.splice(o.d, 1); if (o.f) fedBy(G, t.seat, o.f); if (!G.feeder.length && !leave) rollAll(G); },
      takeAll: function (list) { var got = [], i; for (i = G.feeder.length - 1; i >= 0; i--) { var f = dieFoods(G.feeder[i]).filter(function (k) { return list.indexOf(k) >= 0; })[0]; if (f) { got.push(f); G.feeder.splice(i, 1); fedBy(G, t.seat, f); } } if (!G.feeder.length) rollAll(G); return got; },
      fillFeeder: function () { if (!G.feeder.length) rollAll(G); }, reset: function () { rollAll(G, 'power'); },
      die: function (i, n) { sub.push({ k: 'die', seat: i, n: n || 1, src: 'pw' }); },
      throwOut: function () { var l = []; for (var i = G.feeder.length; i < 5; i++) l.push(facesOf(G, i)[Math.floor(rnd(G) * 6)]); t.faces = l; return l; }, hits: function (l, f) { return l.some(function (d) { return dieFoods(d).indexOf(f) >= 0; }); },
      hunter: function () { return !!B[t.id] && isHunter(B[t.id]); }, hunted: function () { queuePinks(G, t.seat, 'hunt'); }, hunters: function (i) { return birds(G.pl[i]).filter(function (y) { return isHunter(y.b); }).length; },
      tray: function () { return G.tray.map(function (id, i) { return { y: i, id: id }; }).filter(function (o) { return o.id; }); }, hand: function () { return p.hand.map(function (id, i) { return { i: i, id: id }; }); },
      newTray: function () { G.tray.forEach(function (id) { if (id) G.disc.push(id); }); G.tray = [null, null, null]; }, fillTray: function () { refillTray(G); fx(G, { k: 'refill' }); },
      top: function () { return drawCard(G); }, fromPile: function () { return G.disc.length ? G.disc.splice(Math.floor(rnd(G) * G.disc.length), 1)[0] : null; }, toss: function (id, i) { discFor(G, i == null ? t.seat : i, id); }, discard: function (id) { out(id); G.disc.push(id); },
      take: function (id, i) { out(id); G.pl[i == null ? t.seat : i].hand.push(id); }, tuckCard: function (id, at) { out(id); tuckAt(G, t.seat, cellAt(at), 1); },
      tuckTop: function (n, at) { for (var i = 0; i < n; i++) if (drawFor(G, t.seat)) tuckAt(G, t.seat, cellAt(at), 1); },
      deck: function (n, i) { deckTo(G, i == null ? t.seat : i, n); }, draw: function (n, i) { sub.push({ k: 'draw', seat: i == null ? t.seat : i, n: n }); },
      all: function () { return seatsFrom(G, t.seat); }, others: function () { return seatsFrom(G, t.seat).slice(1); }, marks: function () { return other ? other.auto.marks : 0; },
      sides: function (w) { if (w === 'A') return seatsFrom(G, t.seat, true).slice(1); var n = G.pl.length, o = []; if (w !== 'R') o.push((t.seat + 1) % n); if (w !== 'L') o.push((t.seat + n - 1) % n); return o.filter(function (i, k) { return i !== t.seat && o.indexOf(i) === k; }); },
      copyFrom: function (w, h) { var l = []; C.sides(w).forEach(function (i) { l = l.concat(G.pl[i].auto ? G.tray.filter(Boolean) : (h == null ? birds(G.pl[i]).map(function (y) { return y.s; }) : inRow(G.pl[i], h)).map(function (x) { return x.id; })); }); return l.filter(canCopy).filter(function (id, i, a) { return a.indexOf(id) === i; }); },
      useAs: function (id) { sub.push({ k: 'pw', seat: t.seat, h: t.h, c: t.c, as: id }); },
      wings: function (b, op, n) { return b.fl ? true : op === 'lt' ? b.ws < n : b.ws > n; },
      bareRows: function () { return [0, 1, 2].filter(function (h) { var l = inRow(p, h); return l.length && l.every(function (x) { return !x.eggs; }) && l.some(function (x) { return B[x.id].e > 0; }); }); },
      fourWays: function () { return p.spent.every(function (n) { return n > 0; }); }, canPlay: function (h, off, less) { return playable(G, t.seat, h, off || 0, less).length > 0; }, play2: function (h, o) { sub.push({ k: 'play2', seat: t.seat, hab: h, off: o && o.off || 0, less: o && o.less, col: o ? o.col : null }); if (o && o.ids) { var k2 = sub[sub.length - 1]; k2.ids = o.ids; k2.free = o.free; } }, canPlayCol: function (c) { return playable(G, t.seat, null).some(function (x) { return x.inf.col === c; }); },
      widen: function () { s.w = 2; p.board[t.h].push({ id: s.id, fill: 1, eggs: 0, cache: 0, tuck: 0 }); },
      bonusTop: function (n) { if (n > 0 && G.box && G.box.x5) trigger(G, t.seat, 'bonus'); var o = []; while (o.length < n) { if (!G.bdeck.length) { if (!G.bdisc.length) break; G.bdeck = shuffle(G, G.bdisc.splice(0)); } o.push(G.bdeck.shift()); } return o; },
      keepBonus: function (id, i) { (i == null ? p : G.pl[i]).bonus.push(id); }, dropBonus: function (id) { p.bonus.splice(p.bonus.indexOf(id), 1); G.bdisc.push(id); },
      later: function (K, v, x) { G.late = G.late || []; G.late.push({ k: 'x', K: K, seat: t.seat, h: t.h, c: t.c, id: t.id, x: x || [], pc: 0, v: v }); },
      wish: function (i, n, dry) { sub.push({ k: 'x', K: 'wish', seat: i, id: t.id, x: [], pc: 0, v: dry ? { n: n, dry: 1 } : { n: n } }); },
      hum: function (mode, o, i) { if (G.hb) sub.push({ k: 'hum', seat: i == null ? t.seat : i, h: null, mode: mode, opt: o.opt, rows: o.rows, groups: o.groups, id: t.id }); }, small: function (h) { return p.hm && p.hm[h]; }, minis: function () { return p.hm ? p.hm.filter(Boolean).length : 0; }, homes: function (h) { return p.hm ? p.hm.filter(function (x, i) { return !x && i !== h; }).length : 0; },
      count: function (h) { return inRow(p, h).length + (p.hm && p.hm[h] ? 1 : 0); }, empties: function (h) { return 5 - p.board[h].length + (p.hm && !p.hm[h] ? 1 : 0); }, lies: function (f) { return G.feeder.some(function (d) { return dieFoods(d).indexOf(f) >= 0; }); },
      steps: function () { return p.trk ? GROUPS.map(function (g, i) { return { g: g, n: p.trk.pos[i], w: g + ', now ' + TRKPTS[p.trk.pos[i]] }; }) : []; }, stepDown: function (g) { p.trk.pos[GROUPS.indexOf(g)]--; }, humTop: function (n) { var l = []; for (var i = 0; i < n; i++) l.push(humTop(G)); return l.filter(Boolean); }, humToss: function (id) { G.hb.disc.push(id); }, myGroups: function () { return p.hm.filter(Boolean).map(function (id) { return B[id].g; }); },
      tuckMini: function () { tuckAt(G, t.seat, s, 1); }, tuckAtBird: function (id, bird) { var y = birds(p).filter(function (z) { return z.s.id === bird; })[0]; if (y) tuckAt(G, t.seat, y.s, 1); else G.disc.push(id); },
      rivalFoods: function () { var o = {}; G.pl.forEach(function (q, i) { if (i === t.seat) return; if (q.auto) G.feeder.forEach(function (d) { dieFoods(d).forEach(function (f) { o[f] = 1; }); }); else PURSE.forEach(function (f) { if (q.food[f] > 0) o[f] = 1; }); }); return Object.keys(o); },
      uncache: function (a) { var y = p.board[a.h][a.c], f = y.cf && Object.keys(y.cf).filter(function (k) { return y.cf[k] > 0; })[0]; y.cache--; if (f) { y.cf[f]--; if (y.lend && y.lend[f] > 0) y.lend[f]--; } }, swapTray: function (a, b) { var i = G.tray.indexOf(a); out(b); G.tray[i] = b; p.hand.push(a); },
      goOn: function (h) { var old = t.h, me = p.board[t.h].splice(t.c, s.w || 1)[0]; delete me.w; if (p.spent[old]) { p.spent[old]--; p.spent[h]++; } p.board[h].push(me); G.work = G.work.filter(function (w) { return !(w.seat === t.seat && ((w.k === 'pw' && w.h === old) || (w.k === 'hum' && w.end))); }); for (var c = p.board[h].length - 2; c >= 0; c--) if (!p.board[h][c].fill && power(p.board[h][c].id).col === 'brown') sub.push({ k: 'pw', seat: t.seat, h: h, c: c }); if (G.hb) sub.push({ k: 'hum', seat: t.seat, h: h, mode: 'any', end: 1 }); fx(G, { k: 'moved', seat: t.seat, h: h, c: p.board[h].length - 1, id: s.id }); t.h = h; t.c = p.board[h].length - 1; },
      canCopy: canCopy, count2: function (i) { var q = G.pl[i]; return q.auto ? q.auto.marks : foodN(q); }, fullCols: function () { return Math.min(p.board[0].length, p.board[1].length, p.board[2].length); }, rnd: function () { return rnd(G); },
      flip: function (d) { var l = faces(G), i = l.indexOf(d); return l[(i + l.length / 2) % l.length]; }, isFlock: isFlock, isBonus: function (b) { return b.pw === 'wBonus' || !!(XK[b.pw] && XK[b.pw].bonus); },
      act: function () { var h = t.h; if (p.spent) { p.spent[3]--; p.spent[h]++; } G.got = {}; rowTasks(G, t.seat, h, rowYield(p, h, G)).forEach(function (w) { sub.push(w); }); queuePinks(G, t.seat, ['food', 'eggs', 'cards'][h]); },
      fan: function (l) { var ord = seatsFrom(G, t.seat, true); if (l.length) sub.push({ k: 'pick', seat: ord[0], opts: l, last: ord.slice(1).concat([t.seat]), id: t.id }); },
      canPlayCard: function (id) { return [0, 1, 2].some(function (h) { return playInfo(G, t.seat, id, h, null, 0); }); }, canFree: function (id) { return [0, 1, 2].some(function (h) { return B[id].h.indexOf(HK[h]) >= 0 && p.board[h].length < 5; }); },
      yellows: function () { var l = []; birds(p).forEach(function (y) { if (y.s !== s) l.push(y.s.id); }); C.sides('LR').forEach(function (i) { l = l.concat(G.pl[i].auto ? G.tray.filter(Boolean) : birds(G.pl[i]).map(function (y) { return y.s.id; })); }); return l.filter(function (id, i, a) { var w = power(id); return a.indexOf(id) === i && w.col === 'yellow' && w.k !== 'yCopy' && XK[w.k].steps.length; }); }, lateAs: function (id) { sub.push({ k: 'late', seat: t.seat, h: t.h, c: t.c, as: id }); },
      power: function (id) { return power(id); }, did: function (id) { G.did.push(id); }, use: function (h, c) { sub.push({ k: 'late', seat: t.seat, h: h, c: c }); } };
    return C;
  }
  var COPIES = /^(echoNear|(tuck|top|tray)?[cC]opy|tuckBrown)$/;
  function canCopy(id) { var k = power(id); return k.col === 'brown' && !COPIES.test(k.k); }
  function isFlock(b) { return ['tuckDraw', 'tuckEgg', 'tuckFood', 'payTuck', 'pTuck'].indexOf(b.pw) >= 0 || !!(XK[b.pw] && XK[b.pw].flock); }
  function isHunter(b) { return b.pw === 'hunt' || b.pw === 'huntDie' || !!b.hu || !!(XK[b.pw] && XK[b.pw].hunt); }
  function offerX(G, t, pw) {
    var s = cell(G, t.seat, t.h, t.c), k = XK[pw.k], tk = { k: 'x', K: pw.k, seat: t.seat, h: t.h, c: t.c, id: s.id, x: pw.x, pc: 0, v: {}, col: k.col };
    if (!k.steps.length) return;
    if (k.can && !k.can(ctx(G, tk))) { if (k.col !== 'pink') fx(G, { k: 'pw', seat: t.seat, h: t.h, c: t.c, id: s.id, txt: 'nothing to do now' }); return; }
    if ((k.cost || k.shared) && G.useAll === t.seat + 1) { G.useAll = 0; if (offer(G, t, pw.k, s.id)) { G.useAll = t.seat + 1; return; } }
    if (offer(G, t, pw.k, s.id)) return;
    delete tk.sub; G.work.unshift(tk);
  }
  function runX(G, t) {
    var k = XK[t.K]; t.sub = [];
    while (t.pc < k.steps.length) {
      var C = ctx(G, t), before = G.work.length, at = t.pc++, res = k.steps[at](C); t.v = C.v;
      if (res === 'stop') t.pc = k.steps.length;
      if (res === 'again') t.pc = at;
      if (G.q) { G.q.d.t = t; if (t.sub.length) { G.work = t.sub.concat(G.work); t.sub = []; } delete t.sub; return; }   // the answer puts t back in front of the queue
      if (t.sub.length && t.pc < k.steps.length) { var sb = t.sub; delete t.sub; if (t.h != null && cell(G, t.seat, t.h, t.c)) fx(G, { k: 'xstep', seat: t.seat, h: t.h, c: t.c, id: t.id }); G.work = sb.concat([t], G.work); return; }
    }
    if (t.say && k.col !== 'pink') { t.v.say = t.say; autoGift(G, k.aut, t.K, k.col, t.x, t.v); }
    var ev = { k: 'pw', seat: t.seat, h: t.h, c: t.c, id: t.id, txt: t.say || '' }; if (t.col === 'white') ev.white = 1; if (t.col === 'pink' || t.col === 'teal' || t.col === 'yellow') ev.pink = 1; if (t.faces) ev.faces2 = t.faces;
    if (t.say && t.h != null) { log(G, nameOf(G, t.seat) + ': ' + B[t.id].n + ' - ' + t.say + '.'); fx(G, ev); }
    G.work = t.sub.concat(G.work);
  }

  // ---------------- automa (solo rival), the original solo structure with this game's own card faces:
  // a deck of 10 action cards (+1 expert card on hard), each split into 4 round sections; one card per turn, only the current
  // round's section counts. One card leaves the deck after each of rounds 1-3. Codes: P play a bird (tray birds that fit its bonus
  // card, keep the best face up; none fit = top deck card face down), D draw (discard the whole tray, top deck card face down),
  // F gain food (key order: first face found in the feeder, remove every die with it), E<n> lay n eggs, + / - a goal cube on or off,
  // K activate all your pink powers. Face-down birds score 3/4/5 points (easy/normal/hard). Every section as the printed cards show it (photo).
  var AUTO_CARDS = [
    { rm: 1, r: ['F:rfbxgs+'] }, { rm: 2, r: ['E1-', 'D+'] }, { rm: 3, r: ['D+', 'E2-', 'P+'] },
    { r: ['P', 'E2-', 'D-', 'F:rfbxgsK'] }, { r: ['E1', 'P+', 'P+', 'E3+'] }, { r: ['F:rfbxgsK', 'P', 'E2+', 'D+'] }, { r: ['P', 'D', 'F:frbxgsK', 'E3+'] },
    { r: ['D-', 'F:xgsrfbK', 'F:bfrxgsK', 'P'] }, { r: ['F:xgsrfbK', 'E2+', 'D', 'E3-'] }, { r: ['E1+', 'F:brfxgsK', 'E3-', 'D-'] }];
  var AUTO_XP = { r: ['P+', 'P+', 'P+', 'P+'] };
  var AUTO_DOWN = { easy: 3, normal: 4, hard: 5 };
  var AUTO_BASE = { birds: [0, 1, 2, 3], nestEgg: [0, 1, 2, 3], eggsIn: [1, 3, 5, 7], eggsNest: [1, 3, 5, 7], sets: [-1, 0, 1, 2], total: [2, 5, 8, 11] };   // its count by round, as published; so only the expert card still adds a goal cube
  var FKEY = { g: 'grub', s: 'seed', f: 'fish', b: 'berry', r: 'rodent', x: 'gs' };
  var AUTO_BASEX = { 'one-row': [1, 1, 2, 3], columns: [-1, -1, 0, 1], tucked: [-1, -1, 1, 2], whites: [-1, 0, 1, 1], 'over-4': [-1, 0, 1, 2], supply: [2, 1, 3, 3], inhand: [2, 2, 3, 3], 'no-egg': [1, 3, 5, 6], browns: [0, 2, 4, 5], 'food-cost': [3, 8, 14, 20],
    'nest-room': [6, 12, 18, 24], 'all-values': [2, 3, 4, 5], grubs: [1, 3, 5, 5], 'berry-seed': [1, 2, 4, 6], 'rodent-fish': [0, 1, 2, 3], 'beak-left': [0, 2, 2, 3], 'beak-right': [0, 2, 2, 3], 'cubes-play': [1, 1, 1, 0], 'small-worth': [0, 2, 2, 3], 'no-goal': [0, 0, 0, 0] };   // x1 (first ten) and x2 (grubs on) goal-count cards, rounds 1-4 (photo)
  var AUTO_X2 = { r: ['P-', 'F:bsrfxg+', 'D+', 'P-'] };   // box x2: one more action card, as published
  var AUTO_ONLY = [{ n: 'Middle shelf', lo: 3, hi: 4, keep: 2 }, { n: 'Top shelf', lo: 5, hi: 7, keep: 1 }, { n: 'Low branches', lo: 2, hi: 3, up: 1, keep: 2, low: 1 }, { n: 'High branches', lo: 4, hi: 6, up: 1, keep: 1, low: 1 }, { n: 'Hummingbird friends', keep: 1, hb: 1 }];   // box x1: what the rival looks for instead of a bonus card
  var AUTO_BONUS_OK = ['ws', 'eats', 'only', 'power', 'nest', 'wild', 'eatsOnly', 'word'];   // bonus tests about the bird card itself (egg ones are skipped)
  function autoSetup(G, p, lvl) {
    p.auto = { deck: [], all: AUTO_CARDS.map(function (c, i) { return i; }).concat(lvl === 'hard' ? ['xp'] : []).concat(G.box && G.box.x2 ? ['x2'] : []), birds: [], down: [], eggs: 0, tuck: 0, marks: 0, gpts: 0, bonus: null, last: null };
    var k = G.bdeck.findIndex(function (id) { return AUTO_BONUS_OK.indexOf(BON[id].test.t) >= 0; });
    if (G.box && (G.box.x1 || G.box.x3 || G.hb)) { var from = (G.box.x1 ? [0, 1] : []).concat(G.box.x3 ? [2, 3] : [], G.hb ? [4] : []); p.auto.only = from[Math.floor(rnd(G) * from.length)]; } else if (k >= 0) p.auto.bonus = G.bdeck.splice(k, 1)[0];
    shuffle(G, G.bdeck);
  }
  function autoCard(k) { return k === 'xp' ? AUTO_XP : k === 'x2' ? AUTO_X2 : AUTO_CARDS[k]; }
  function autoDeal(G, p) {
    var a = p.auto;
    if (G.round > 0) a.all = a.all.filter(function (k) { return !AUTO_CARDS[k] || AUTO_CARDS[k].rm !== G.round; });   // the card marked for the round just played leaves
    a.deck = shuffle(G, a.all.slice()); a.marks = 0;
  }
  function autoFits(G, p, id) {
    if (p.auto.only != null) { var o = AUTO_ONLY[p.auto.only]; if (o.hb) return !!(XK[B[id].pw] && XK[B[id].pw].hb) || / Hummingbird$/.test(B[id].n); var u = o.up ? { easy: 0, normal: 1, hard: 2 }[p.lvl] || 0 : 0; return B[id].p >= o.lo + u && B[id].p <= o.hi + u; }
    return !!p.auto.bonus && bonusHit(p.auto.bonus, B[id], null);
  }
  function autoGift(G, n, k, col, x, v) { n = PPX.gift(G.box || {}, n, k, col, x, v); if (!n) return; G.pl.forEach(function (p) { if (p.auto) { p.auto.store = (p.auto.store || 0) + n; log(G, p.name + ' stores ' + n + ' tokens for your gift.'); } }); }
  function autoDown(G, a) { var id = drawCard(G); if (id) a.down.push(id); return id; }
  function autoTurn(G, seat) {
    var p = G.pl[seat], a = p.auto, k = a.deck.length ? a.deck.shift() : null, sec = k == null ? 'E1' : autoCard(k).r[G.round], parts = [];
    a.last = sec;
    var act = sec[0];
    if (act === 'P') {
      var fit = G.tray.filter(function (id) { return id && autoFits(G, p, id); });
      if (fit.length) {
        var lowF = a.only != null && AUTO_ONLY[a.only].low, best = fit.slice().sort(function (x, y) { return lowF ? B[x].p - B[y].p : B[y].p - B[x].p; }).slice(0, a.only != null ? AUTO_ONLY[a.only].keep : 1);
        G.tray = G.tray.map(function (id) { if (id && fit.indexOf(id) >= 0) { if (best.indexOf(id) < 0) G.disc.push(id); return null; } return id; });
        best.forEach(function (id) { a.birds.push(id); }); parts.push('plays ' + best.map(function (id) { return B[id].n + ' (' + B[id].p + ' pts)'; }).join(' and '));
      } else if (autoDown(G, a)) parts.push('plays a hidden bird (' + AUTO_DOWN[p.lvl] + ' pts)');
    }
    if (act === 'D') {
      G.tray.forEach(function (id) { if (id) G.disc.push(id); }); G.tray = [null, null, null];
      parts.push(autoDown(G, a) ? 'clears the tray and keeps a hidden bird (' + AUTO_DOWN[p.lvl] + ' pts)' : 'clears the tray');
    }
    if (act === 'F') {
      if (!G.feeder.length || allSame(G)) rollAll(G);
      var key = sec.slice(2).replace(/[+\-K]/g, '').split('').map(function (c) { var f = FKEY[c]; return G.box && G.box.x2 ? { berry: 'nb', seed: 'ns' }[f] || f : f; });
      var face = key.find(function (f) { return G.feeder.indexOf(f) >= 0; });
      if (face) { var n0 = G.feeder.length; G.feeder = G.feeder.filter(function (f) { return f !== face; }); parts.push('removes ' + (n0 - G.feeder.length) + ' ' + dieFoods(face).join('/') + ' dice from the feeder'); }
      if (!G.feeder.length) rollAll(G);
    }
    if (act === 'E') { var e = +sec[1] || 1; a.eggs += e; parts.push('lays ' + e + ' egg' + (e > 1 ? 's' : '')); }
    if (sec.indexOf('+') >= 0) { a.marks++; parts.push('adds a goal cube'); }
    if (sec.indexOf('-') >= 0) { if (a.marks > 0) { a.marks--; parts.push('removes a goal cube'); } }
    if (sec.indexOf('K') >= 0) { parts.push('wakes your pink powers'); queuePinks(G, seat, 'all'); }
    if (G.pair && (act === 'P' || act === 'D')) autoMark(G, seat, act);
    if (G.hb) { var hw = autoHum(G, seat); if (hw) parts.push(hw); }
    var txt = parts.join(', ') || 'rests';
    log(G, p.name + ' ' + txt + '.');
    fx(G, { k: 'auto', seat: seat, a: { P: 'play', D: 'draw', F: 'food', E: 'eggs' }[act], txt: txt });
    G.q = null; run(G);
  }
  function autoNectar(G, none) {   // box x2, printed (photo): two action cards beside the rows at round end; section 1-3 = forest, grassland, wetland; cube +1, crossed -1
    G.pl.forEach(function (p) { if (!p.auto || !p.auto.nec) return; var a = p.auto, n = a.nec; if (none) n.forEach(function (x, i) { n[i]++; });
      for (var k = 0; k < 2; k++) { if (!a.deck.length) a.deck = shuffle(G, a.all.slice()); var r = autoCard(a.deck.shift()).r; for (var h = 0; h < 3; h++) { var s = r[h] || ''; if (s.indexOf('+') >= 0) n[h]++; else if (s.indexOf('-') >= 0 && n[h] > 0) n[h]--; } } });
  }
  function autoGoal(G, seat, gid, r) {
    var a = G.pl[seat].auto, t = GOL[gid].test.t, base = (AUTO_BASEX[gid] || AUTO_BASE[t] || [0, 0, 0, 0])[Math.min(r, 3)], n = base + a.marks;
    return t === 'none' ? 0 : t === 'birds' || t === 'oneRow' ? Math.min(n, 5) : Math.max(0, n);
  }

  // ---------------- legal moves
  function sideToAct(G) { if (G.phase === 'over') return -1; if (G.q) return G.q.seat; return G.cur; }
  function validMoves(G, seat) {
    if (G.phase === 'over' || sideToAct(G) !== seat) return []; useG(G, seat);
    var p = G.pl[seat], q = G.q, o = [];
    var plays = function (hab) {
      playable(G, seat, hab).forEach(function (x) { x.inf.pays.forEach(function (pay) { o.push({ t: 'play', i: x.i, id: x.id, h: x.h, pay: pay }); }); });
      if (G.box) p.hand.forEach(function (id, i) { overSpots(G, seat, id, hab).forEach(function (x) { x.pays.forEach(function (pay) { o.push({ t: 'play', i: i, id: id, h: x.h, over: x.c, pay: pay }); }); }); });
    };
    if (!q) {
      ['food', 'eggs', 'cards'].forEach(function (a) { o.push({ t: 'act', a: a }); });
      plays(null); spares(G, seat, o);
      return o;
    }
    switch (q.h) {
      case 'setup': return [{ t: 'keep', any: true }];
      case 'automa': return [{ t: 'auto' }];
      case 'bonus': {
        o.push({ t: 'bonus', yes: false });
        if (q.d.kind === 'card' || q.d.also === 'card') p.hand.forEach(function (id, i) { o.push({ t: 'bonus', yes: true, i: i }); });
        if (q.d.nec) o.push({ t: 'bonus', yes: true, f: 'nectar' });
        if (q.d.kind === 'food') PURSE.forEach(function (f) { if (p.food[f] > 0) o.push({ t: 'bonus', yes: true, f: f }); });
        if (q.d.kind === 'egg') birds(p).forEach(function (x) { if (x.s.eggs > 0) o.push({ t: 'bonus', yes: true, h: x.h, c: x.c }); });
        return o;
      }
      case 'die': {
        G.feeder.forEach(function (f, i) { dieFoods(f).forEach(function (y) { o.push({ t: 'die', i: i, f: y }); }); });
        if (allSame(G)) o.push({ t: 'reroll' });
        o.push({ t: 'done' }); if (seat === G.cur) spares(G, seat, o, 0);   // a gain may always be declined
        return o;
      }
      case 'egg': eggSpots(p, q.d).forEach(function (x) { o.push({ t: 'egg', h: x.h, c: x.c }); }); o.push({ t: 'done' }); return o;
      case 'draw': G.tray.forEach(function (id, i) { if (id) o.push({ t: 'tray', i: i }); }); if (G.deck.length || G.disc.length) o.push({ t: 'deck' }); o.push({ t: 'done' }); if (seat === G.cur) spares(G, seat, o, 1); return o;
      case 'hum': return humMoves(G, seat, q.d).concat(q.d.opt ? [{ t: 'skip' }] : []);
      case 'step': return q.d.opts.map(function (g) { return { t: 'step', g: g }; });
      case 'mark': return q.d.opts.concat([-1]).map(function (i) { return { t: 'mark', i: i }; });
      case 'pwTuck': p.hand.forEach(function (id, i) { o.push({ t: 'tuck', i: i }); }); o.push({ t: 'skip' }); return o;
      case 'pwMay': return q.d.good ? [{ t: 'use' }, { t: 'skip' }, { t: 'useall' }] : [{ t: 'use' }, { t: 'skip' }];
      case 'pwGive': PURSE.forEach(function (f) { if (p.food[f] > 0) o.push({ t: 'give', f: f }); }); o.push({ t: 'skip' }); return o;
      case 'pwGain': q.d.opts.forEach(function (f) { o.push({ t: 'gain', f: f }); }); return o;
      case 'pwStore': return [{ t: 'store' }, { t: 'keepf' }];
      case 'pwStart': (q.d.low || seatsFrom(G, seat)).forEach(function (i) { o.push({ t: 'start', s: i }); }); o.push({ t: 'skip' }); return o;
      case 'pwPick': q.d.opts.forEach(function (id, i) { o.push({ t: 'pick', i: i }); }); return o;
      case 'pwMove': q.d.opts.forEach(function (h) { o.push({ t: 'move', h: h }); }); o.push({ t: 'skip' }); return o;
      case 'pwCopy': q.d.opts.forEach(function (x, i) { o.push({ t: 'copy', i: i }); }); o.push({ t: 'skip' }); return o;
      case 'toss': p.hand.forEach(function (id, i) { o.push({ t: 'toss', i: i }); }); return o;
      case 'pwTrade': birds(p).forEach(function (x) { if (x.s.eggs > 0 && (q.d.k === 'trade' || !(x.h === q.d.h && x.c === q.d.c))) o.push({ t: 'trade', h: x.h, c: x.c }); }); o.push({ t: 'skip' }); return o;
      case 'play2': plays(q.d.hab); if (!q.d.must || !o.length) o.push({ t: 'skip' }); return o;
      case 'x': return q.d.opts.map(function (y, i) { return { t: 'x', n: i }; });
      case 'renew': PURSE.forEach(function (f) { if (p.food[f] > 0) o.push({ t: 'renew', f: f }); }); o.push({ t: 'skip' }); return o;
      case 'bonusPick': q.d.opts.forEach(function (id, i) { o.push({ t: 'pickb', i: i }); }); return o;
    }
    return o;
  }

  // ---------------- applying a move
  function err(s) { return { ok: false, err: s }; }
  function performMove(G, m, seat) {
    if (G.phase === 'over') return err('game over');
    if (seat !== sideToAct(G)) return err('not your turn');
    G.fx = []; useG(G, seat);
    var p = G.pl[seat], q = G.q;
    if (m.t === 'spare') return useSpare(G, seat, m.w);
    var validMoves2 = function (q0, i) { var now = G.q; G.q = q0; var l = validMoves(G, i); G.q = now; return l; };
    if (m.t === 'done' && q && (q.h === 'die' || q.h === 'egg' || q.h === 'draw')) { G.q = null; log(G, nameOf(G, seat) + ' takes no more.'); run(G); return { ok: true }; }
    if (!q) {
      if (m.t === 'act') {
        var h = m.a === 'food' ? 0 : m.a === 'eggs' ? 1 : 2, y = rowYield(p, h, G);
        log(G, nameOf(G, seat) + ' uses the ' + HABS[h] + ': ' + (h === 0 ? 'gain ' + y.n + ' food' : h === 1 ? 'lay ' + y.n + ' eggs' : 'draw ' + y.n + ' cards') + '.');
        if (p.spent) p.spent[h]++;   // where this round's cubes lie: the three row heads, then 'played a bird'
        if (G.box) birds(p).forEach(function (x) { x.s.e0 = x.s.eggs; });
        fx(G, { k: 'action', seat: seat, h: h, n: y.n });
        G.work = []; G.got = {};
        rowTasks(G, seat, h, y).forEach(function (w) { push(G, w); });
        queuePinks(G, seat, m.a === 'cards' ? 'cards' : m.a);
        run(G); return { ok: true };
      }
      if (m.t === 'play') { if (p.spent) p.spent[3]++; var r = doPlay(G, seat, m, null); if (!r.ok) { if (p.spent) p.spent[3]--; return r; } run(G); return r; }
      return err('bad move');
    }
    switch (q.h) {
      case 'setup': {
        var off = p.offer, kb = m.birds || [], kf = m.food || [];
        if (kb.length + kf.length !== 5) return err('keep 5 in total');
        if (kb.some(function (i) { return !(i >= 0 && i < off.birds.length); }) || kf.some(function (f) { return FOODS.indexOf(f) < 0; })) return err('bad pick');
        if (new Set(kb).size !== kb.length || new Set(kf).size !== kf.length) return err('duplicate');
        if (!(m.bonus === 0 || m.bonus === 1)) return err('pick a bonus card');
        kb.forEach(function (i) { p.hand.push(off.birds[i]); });
        off.birds.forEach(function (id, i) { if (kb.indexOf(i) < 0) G.disc.push(id); });
        kf.forEach(function (f) { p.food[f]++; });
        p.bonus.push(off.bonus[m.bonus]); G.bdisc.push(off.bonus[1 - m.bonus]);
        p.offer = null; p.ready = true;
        log(G, nameOf(G, seat) + ' keeps ' + kb.length + ' bird' + (kb.length === 1 ? '' : 's') + ' and ' + kf.length + ' food.');
        setupQ(G); return { ok: true };
      }
      case 'automa': autoTurn(G, seat); return { ok: true };
      case 'bonus': {
        G.q = null;
        if (m.yes) {
          var act = q.d.act;
          if (!validMoves2(q, seat).some(function (v) { return v.yes && v.i === m.i && v.f === m.f && v.h === m.h && v.c === m.c; })) return (G.q = q, err('bad trade'));
          if (G.box && G.box.x5) G.lt = m.i != null ? { id: p.hand[m.i] } : m.f ? { f: m.f } : { egg: 1 };
          if (m.i != null) G.disc.push(p.hand.splice(m.i, 1)[0]); else if (m.f) spendFood(G, p, m.f, act); else p.board[m.h][m.c].eggs--;
          G.work.unshift(act === 0 ? { k: 'die', seat: seat, n: 1 } : { k: act === 1 ? 'egg' : 'draw', seat: seat, n: 1 });
          if (G.lt) trigger(G, seat, 'trade');
          log(G, nameOf(G, seat) + ' trades for one more.');
          fx(G, { k: 'bonusTrade', seat: seat });
        }
        run(G); return { ok: true };
      }
      case 'die': {
        if (m.t === 'reroll') { if (!allSame(G)) return err('can only reroll when every die matches'); rollAll(G); log(G, nameOf(G, seat) + ' rerolls the birdfeeder.'); return { ok: true }; }
        var d = G.feeder[m.i]; if (d == null) return err('no such die');
        var f = dieFoods(d).length > 1 ? m.f : d; if (dieFoods(d).indexOf(f) < 0) return err('pick one of the two foods');
        if (m.f && m.f !== f) return err('wrong face');
        G.feeder.splice(m.i, 1); fedBy(G, seat, f); gain(G, seat, f); if (q.d.src === 'act') { G.got = G.got || {}; G.got[f] = (G.got[f] || 0) + 1; }
        fx(G, { k: 'food', seat: seat, f: f, n: 1, die: m.i });
        if (!G.feeder.length) rollAll(G);   // an emptied birdfeeder is thrown again at once
        var left = q.d.n - 1; G.q = null;
        if (left > 0) G.work.unshift({ k: 'die', seat: seat, n: left, src: q.d.src });
        run(G); return { ok: true };
      }
      case 'egg': {
        var s1 = p.board[m.h] && p.board[m.h][m.c]; if (!s1) return err('no bird');
        var b1 = B[s1.id]; if (s1.eggs >= b1.e + (q.d.over || 0)) return err('nest full'); if (!eggSpots(p, q.d).some(function (x) { return x.h === m.h && x.c === m.c; })) return err('wrong nest');
        s1.eggs++; if (seat === G.cur) G.laid = [m.h, m.c]; fx(G, { k: 'egg', seat: seat, h: m.h, c: m.c });
        var l2 = q.d.n - 1; G.q = null; if (l2 > 0) G.work.unshift({ k: 'egg', seat: seat, n: l2, nest: q.d.nest, not: q.d.not, only: q.d.only, over: q.d.over });
        run(G); return { ok: true };
      }
      case 'draw': {
        var id;
        if (m.t === 'tray') { id = G.tray[m.i]; if (!id) return err('empty'); G.tray[m.i] = null; }
        else if (m.t === 'deck') { id = drawCard(G); if (!id) return err('deck empty'); }
        else return err('bad');
        p.hand.push(id); fx(G, { k: 'card', seat: seat, from: m.t, i: m.i });
        var l3 = q.d.n - 1; G.q = null;
        if (l3 > 0) G.work.unshift({ k: 'draw', seat: seat, n: l3 });
        run(G); return { ok: true };
      }
      case 'pwTuck': {
        var nq = null, cs = p.board[q.d.h][q.d.c], ev = { k: 'pw', seat: seat, h: q.d.h, c: q.d.c, id: cs.id };
        if (m.t === 'tuck') {
          if (!(m.i >= 0 && m.i < p.hand.length)) return err('bad card');
          p.hand.splice(m.i, 1); tuckAt(G, seat, cs, 1); ev.tuck = 1;
          ev.txt = 'tucked 1';
          if (q.d.k === 'tuckDraw') { G.work.unshift({ k: 'draw', seat: seat, n: 1 }); ev.txt = 'tucked 1, draws 1'; }
          if (q.d.k === 'tuckEgg') { if (cs.eggs < B[cs.id].e) { cs.eggs++; ev.egg = 1; } ev.txt = 'tucked 1, +1 egg'; }
          if (q.d.k === 'tuckFood' && q.d.x[1]) nq = { seat: seat, h: 'pwGain', d: { h: q.d.h, c: q.d.c, id: cs.id, k: q.d.k, opts: q.d.x, n: 1 } };
          else if (q.d.k === 'tuckFood') { gain(G, seat, q.d.x[0]); ev.f = q.d.x[0]; ev.txt = 'tucked 1, +1 ' + q.d.x[0]; }
        } else ev.txt = 'skipped';
        log(G, nameOf(G, seat) + ': ' + B[cs.id].n + ' - ' + ev.txt + '.'); fx(G, ev);
        G.q = nq; run(G); return { ok: true };
      }
      case 'pwMay': {
        G.q = null;
        if (m.t === 'useall') { if (!q.d.good) return (G.q = q, err('bad move')); G.useAll = seat + 1; }
        if (m.t !== 'skip') G.work.unshift(q.d.t ? Object.assign({}, q.d.t, { ok: 1 }) : Object.assign({ k: 'pw', seat: seat, h: q.d.h, c: q.d.c, ok: 1 }, q.d.as ? { as: q.d.as } : null));
        else { var ms = p.board[q.d.h][q.d.c]; log(G, nameOf(G, seat) + ': ' + B[ms.id].n + ' - skipped.'); fx(G, { k: 'pw', seat: seat, h: q.d.h, c: q.d.c, id: ms.id, txt: 'skipped' }); }
        run(G); return { ok: true };
      }
      case 'pwTrade': {
        var ts = p.board[q.d.h][q.d.c], ev2 = { k: 'pw', seat: seat, h: q.d.h, c: q.d.c, id: ts.id };
        if (m.t === 'trade') {
          var src = p.board[m.h] && p.board[m.h][m.c]; if (!src || !src.eggs || (q.d.k !== 'trade' && m.h === q.d.h && m.c === q.d.c)) return err('bad egg');
          src.eggs--;
          if (q.d.k === 'eggFood') { log(G, nameOf(G, seat) + ': ' + B[ts.id].n + ' - pays 1 egg.'); fx(G, Object.assign(ev2, { txt: 'pays 1 egg' })); G.q = { seat: seat, h: 'pwGain', d: { h: q.d.h, c: q.d.c, id: ts.id, k: q.d.k, opts: hasNec(G) ? PURSE : FOODS, n: q.d.n } }; return { ok: true }; }
          G.work.unshift({ k: 'draw', seat: seat, n: 2 }); ev2.txt = '1 egg for 2 cards';
        } else ev2.txt = 'skipped';
        log(G, nameOf(G, seat) + ': ' + B[ts.id].n + ' - ' + ev2.txt + '.'); fx(G, ev2);
        G.q = null; run(G); return { ok: true };
      }
      case 'pwStore': case 'pwGive': case 'pwGain': case 'pwStart': case 'pwMove': case 'pwCopy': {
        var ns = p.board[q.d.h][q.d.c], e3 = { k: 'pw', seat: seat, h: q.d.h, c: q.d.c, id: ns.id, txt: 'skipped' };
        if (!validMoves(G, seat).some(function (v) { return v.t === m.t && v.f === m.f && v.s === m.s && v.h === m.h && v.i === m.i; })) return err('bad choice');
        G.q = null;
        if (m.t === 'give') { spendFood(G, p, m.f, q.d.h); e3.txt = 'gives 1 ' + m.f; G.q = { seat: seat, h: 'pwGain', d: Object.assign({}, q.d, { opts: FOODS.filter(function (f) { return f !== m.f; }), n: 1 }) }; }
        if (m.t === 'store') { cacheAt(G, seat, ns, q.d.f, 1); e3.txt = 'stored 1 ' + q.d.f; e3.f = q.d.f; }
        if (m.t === 'keepf') { gain(G, seat, q.d.f); e3.txt = '+1 ' + q.d.f; e3.f = q.d.f; }
        if (m.t === 'gain' && q.d.feed) { fedBy(G, seat, m.f); var gi = G.feeder.indexOf(m.f); if (gi < 0) gi = G.feeder.findIndex(function (d) { return dieFoods(d).indexOf(m.f) >= 0; }); G.feeder.splice(gi, 1); if (!G.feeder.length) rollAll(G); }
        if (m.t === 'gain') { gain(G, seat, m.f); e3.txt = '+1 ' + m.f; e3.f = m.f; if (q.d.n > 1) G.q = { seat: seat, h: 'pwGain', d: Object.assign({}, q.d, { n: q.d.n - 1 }) }; }
        if (m.t === 'start') { var sq = q.d.low; G.work = (sq ? sq.slice(sq.indexOf(m.s)).concat(sq.slice(0, sq.indexOf(m.s))) : seatsFrom(G, m.s)).map(function (i) { return { k: 'die', seat: i, n: 1, src: 'share' }; }).concat(G.work); e3.txt = (sq ? sq.map(function (i) { return nameOf(G, i); }).join(' and ') + ' take' : 'everyone takes') + ' 1 die, ' + nameOf(G, m.s) + ' first'; }
        if (m.t === 'move') { p.board[q.d.h].pop(); p.board[m.h].push(ns); e3.h = m.h; e3.c = p.board[m.h].length - 1; e3.moved = 1; e3.txt = 'moves to the ' + HABS[m.h]; }
        if (m.t === 'copy') { var tg = q.d.opts[m.i]; e3.txt = 'copies ' + B[tg.id].n; G.work.unshift({ k: 'pw', seat: seat, h: q.d.h, c: tg.c }); }
        log(G, nameOf(G, seat) + ': ' + B[ns.id].n + ' - ' + e3.txt + '.'); fx(G, e3);
        if (!G.q) run(G); return { ok: true };
      }
      case 'pwPick': {
        var got = q.d.opts[m.i]; if (m.t !== 'pick' || !got) return err('pick a card');
        var rest = q.d.opts.filter(function (x, i) { return i !== m.i; }), nx = q.d.last.slice(); G.q = null;
        takeCard(seat, got);
        while (rest.length && nx.length && (nx.length === 1 || G.pl[nx[0]].auto)) {   // the last card needs no question; the solo rival removes the best one
          var ns2 = nx.shift(), bi = 0; rest.forEach(function (x, i) { if (B[x].p > B[rest[bi]].p) bi = i; });
          var cd2 = rest.splice(bi, 1)[0]; if (G.pl[ns2].auto) G.disc.push(cd2); else takeCard(ns2, cd2);
        }
        rest.forEach(function (x) { if (!nx.length) G.disc.push(x); });
        if (rest.length && nx.length) G.work.unshift({ k: 'pick', seat: nx.shift(), opts: rest, last: nx, id: q.d.id });
        run(G); return { ok: true };
      }
      case 'x': {
        var op = m.t === 'x' && q.d.opts[m.n], xt = q.d.t; if (!op) return err('bad choice');
        xt.v = xt.v || {}; xt.v.a = op; G.q = null; G.work.unshift(xt); run(G); return { ok: true };
      }
      case 'hum': {
        if (m.t === 'skip' && q.d.opt) { G.q = null; run(G); return { ok: true }; }
        if (!humMoves(G, seat, q.d).some(function (x) { return x.t === m.t && x.a === m.a && x.h === m.h && x.g === m.g; })) return err('not that one'); G.q = null;
        if (m.a === 'in') {
          var hid = m.g < 0 ? humTop(G) : G.hb.gar[m.g].pop(), gift = B[hid].ben; p.hm[m.h] = hid; log(G, nameOf(G, seat) + ' attracts ' + B[hid].n + ' to the ' + HABS[m.h] + '.'); fx(G, { k: 'humIn', seat: seat, h: m.h, g: m.g, id: hid });
          if (gift === 'row') gift = ['die', 'egg', 'card'][m.h];
          if (gift === 'nectar') gain(G, seat, 'nectar', 1); else if (gift === 'advance') stepUp(G, seat, null); else G.work.unshift(gift === 'die' ? { k: 'die', seat: seat, n: 1, src: 'hum' } : gift === 'egg' ? { k: 'egg', seat: seat, n: 1 } : { k: 'draw', seat: seat, n: 1 });
        } else {
          var gone = p.hm[m.h], pile = G.hb.gar[m.g], under = pile[pile.length - 1]; p.hm[m.h] = null; pile.push(gone); G.hb.back.push(gone); log(G, nameOf(G, seat) + ' returns ' + B[gone].n + ' to the garden.'); fx(G, { k: 'humOut', seat: seat, h: m.h, g: m.g, id: gone });
          if (under && B[under].g !== B[gone].g) G.q = { seat: seat, h: 'step', d: { opts: [B[gone].g, B[under].g], why: 'out' } }; else stepUp(G, seat, B[gone].g);
        }
        if (!G.q) run(G); return { ok: true };
      }
      case 'step': { if (q.d.opts.indexOf(m.g) < 0) return err('not that track'); G.q = null; stepUp(G, seat, m.g); if (!G.q) run(G); return { ok: true }; }
      case 'mark': {
        if (m.t !== 'mark' || (m.i !== -1 && q.d.opts.indexOf(m.i) < 0)) return err('not that space'); G.q = null;
        if (m.i < 0) putSpare(G, seat); else {
          var sp = PMAP[m.i]; G.pair.m[m.i] = seat; log(G, nameOf(G, seat) + ' puts a token on the map.'); fx(G, { k: 'mark', seat: seat, i: m.i });
          if (q.d.n > 1) G.work.unshift({ k: 'mark', seat: seat, id: q.d.id, h: q.d.h, f: q.d.f, n: q.d.n - 1 });
          if (sp[2]) G.work.unshift(sp[2] === 'die' ? { k: 'die', seat: seat, n: 1, src: 'map' } : sp[2] === 'egg' ? { k: 'egg', seat: seat, n: 1 } : { k: 'draw', seat: seat, n: 1 });
        }
        run(G); return { ok: true };
      }
      case 'renew': {
        G.q = null;
        if (m.t === 'renew') { if (!(p.food[m.f] > 0)) return (G.q = q, err('bad food')); spendFood(G, p, m.f, q.d.h); if (q.d.h === 0) rollAll(G, 'power'); else { G.tray.forEach(function (id) { if (id) G.disc.push(id); }); G.tray = [null, null, null]; refillTray(G); fx(G, { k: 'refill' }); } log(G, nameOf(G, seat) + ' pays 1 ' + m.f + ' for new ' + (q.d.h ? 'birds.' : 'dice.')); }
        run(G); return { ok: true };
      }
      case 'toss': {
        if (m.t !== 'toss' || !(m.i >= 0 && m.i < p.hand.length)) return err('pick a hand card');
        var tc = p.hand.splice(m.i, 1)[0]; G.disc.push(tc); G.owe--;
        log(G, nameOf(G, seat) + ' discards a card.'); G.q = null; run(G); return { ok: true };
      }
      case 'play2': {
        if (m.t === 'skip') { G.q = null; run(G); return { ok: true }; }
        var r2 = doPlay(G, seat, m, q.d.hab); if (!r2.ok) return r2; run(G); return r2;
      }
      case 'bonusPick': {
        if (!(m.i === 0 || m.i === 1) || !q.d.opts[m.i]) return err('pick one');
        p.bonus.push(q.d.opts[m.i]); q.d.opts.forEach(function (id, i) { if (i !== m.i) G.bdisc.push(id); });
        log(G, nameOf(G, seat) + ' keeps a new bonus card.');
        G.q = null; run(G); return { ok: true };
      }
    }
    return err('bad move');
    function takeCard(i, id) { G.pl[i].hand.push(id); log(G, nameOf(G, i) + ' takes ' + B[id].n + '.'); fx(G, { k: 'card', seat: i, from: 'fan', id: id }); }
  }
  function rowTasks(G, seat, h, y) {
    var l = y.renew ? [{ k: 'renew', seat: seat, h: h }] : []; l.push(h === 0 ? { k: 'die', seat: seat, n: y.n } : h === 1 ? { k: 'egg', seat: seat, n: y.n } : { k: 'draw', seat: seat, n: y.n });
    for (var tr = 0; tr < y.trades; tr++) l.push({ k: 'bonusOffer', seat: seat, kind: h === 0 ? 'card' : h === 1 ? 'food' : 'egg', act: h });   // the trade comes after the gain
    l.push({ k: 'browns', seat: seat, h: h });
    if (G.hb) l.push({ k: 'hum', seat: seat, h: h, mode: 'any', end: 1 });   // the cube has reached the left end
    return l;
  }
  function doPlay(G, seat, m, onlyHab) {
    var p = G.pl[seat], id = p.hand[m.i];
    if (!id || (m.id && m.id !== id)) return err('card not in hand');
    var kd = XK[B[id].pw] || {}, on = m.over != null ? overSpots(G, seat, id, onlyHab).filter(function (x) { return x.h === m.h && x.c === m.over; })[0] : null;
    var inf = m.over != null ? on && { pays: on.pays, eggs: 0 } : playInfo(G, seat, id, m.h, onlyHab); if (!inf) return err('cannot play there');
    var pay = m.pay || inf.pays[0];
    if (!inf.pays.some(function (x) { return PURSE.concat(['cards']).every(function (f) { return (x[f] || 0) === (pay[f] || 0); }); })) return err('payment does not fit');
    var eggs = m.eggs || eggSources(p, inf.eggs);
    if (!eggs || eggs.length !== inf.eggs) return err('eggs');
    var tmp = {}; for (var e = 0; e < eggs.length; e++) { var k = eggs[e][0] + ':' + eggs[e][1], s = p.board[eggs[e][0]] && p.board[eggs[e][0]][eggs[e][1]]; tmp[k] = (tmp[k] || 0) + 1; if (!s || s.eggs < tmp[k]) return err('egg source'); }
    eggs.forEach(function (x) { p.board[x[0]][x[1]].eggs--; });
    PURSE.forEach(function (f) { for (var n = pay[f] || 0; n > 0; n--) spendFood(G, p, f, m.h); });
    p.hand.splice(m.i, 1);
    var col = p.board[m.h].length, me = { id: id, eggs: 0, cache: 0, tuck: 0 }; G.q = null; G.work = G.work || [];
    if (on) { col = m.over; var old = p.board[m.h][col]; p.board[m.h][col] = me; if (kd.over) me.tuck = old.tuck; else { G.disc.push(old.id); me.eggs = Math.min(4, B[id].e); } }
    else { p.board[m.h].push(me); if (p.gift && p.gift[m.h] === col) p.gift[m.h] = null; } G.lp = id; if (G.box) G.lph = m.h; if (G.kept) G.kept[id] = pay;
    log(G, nameOf(G, seat) + ' plays ' + B[id].n + ' in the ' + HABS[m.h] + (on ? ', in the place of ' + B[old.id].n : '') + '.');
    fx(G, { k: 'play', seat: seat, h: m.h, c: col, id: id, paid: eggs.length });
    if (on && !kd.over) gain(G, seat, 'berry', 2);
    var tasks = [];
    if (pay.cards) tasks.push({ k: 'x', K: 'tuckDue', seat: seat, h: m.h, c: col, id: id, x: [], pc: 0, v: { m: pay.cards }, col: 'white' });
    if (G.pair) tasks.push({ k: 'mark', seat: seat, id: id, h: m.h, f: paidFoods(B[id], pay), n: kd.twice ? 2 : 1 });
    if (power(id).col === 'white') tasks.push({ k: 'white', seat: seat, h: m.h, c: col });
    G.work = tasks.concat(G.work);
    if (on && kd.over) { tuckAt(G, seat, me, 1); queuePinks(G, seat, 'hunt'); }
    if (pay.cards) queuePinks(G, seat, 'hunt');
    queuePinks(G, seat, 'play', m.h);   // any bird played, however it came into play
    return { ok: true };
  }

  // ---------------- box x6: the hummingbirds. A garden of 5 spaces (birds lie on top of each other), a place left of each row, and five tracks
  var GROUPS = ['bee', 'mango', 'emerald', 'topaz', 'brilliant'], TRKPTS = [-3, 0, 1, 2, 3, 4, 6, 8, 10];   // points of the start and the 8 steps
  var TRKS = [[[4, 8], [2, 6], [1, 5], [3, 7], [4, 8]], [[1, 5], [4, 8], [3, 7], [4, 8], [2, 6]]];   // two printed sides: the steps that give one more hummingbird action
  function trkPts(p) { return p.trk.pos.reduce(function (a, n) { return a + TRKPTS[n]; }, 0); }
  function minis(p) { return (p.hm || []).map(function (id, h) { return id ? { h: h, c: -1, s: { id: id, eggs: 0, cache: 0, tuck: 0 }, b: B[id] } : null; }).filter(Boolean); }
  function humTop(G) { var o = G.hb; if (!o.deck.length) o.deck = shuffle(G, o.disc.splice(0)); return o.deck.shift() || null; }
  function fillGarden(G) { G.hb.gar.forEach(function (l) { if (!l.length) { var id = humTop(G); if (id) l.push(id); } }); }
  function humMoves(G, seat, d) {
    var p = G.pl[seat], o = [], ok = function (id) { return !d.groups || d.groups.indexOf(B[id].g) >= 0; }; if (!p.hm) return o;
    (d.h != null ? [d.h] : d.rows || [0, 1, 2]).forEach(function (h) {
      if (p.hm[h]) { if (d.mode !== 'in' && ok(p.hm[h])) for (var g = 0; g < 5; g++) o.push({ t: 'hum', a: 'out', h: h, g: g }); return; }
      if (d.mode === 'out') return;
      G.hb.gar.forEach(function (l, i) { var id = l[l.length - 1]; if (id && G.hb.back.indexOf(id) < 0 && ok(id)) o.push({ t: 'hum', a: 'in', h: h, g: i }); });   // never one I returned this turn
      if (!d.groups && G.hb.deck.length + G.hb.disc.length) o.push({ t: 'hum', a: 'in', h: h, g: -1 });
    });
    return o;
  }
  function stepUp(G, seat, g) {   // g = the group whose token goes up; none, or a full track = I choose
    var p = G.pl[seat], i = GROUPS.indexOf(g); if (i < 0 || p.trk.pos[i] >= 8) { var o = GROUPS.filter(function (x, k) { return p.trk.pos[k] < 8; }); if (o.length) G.q = { seat: seat, h: 'step', d: { opts: o } }; return; }
    p.trk.pos[i]++; log(G, nameOf(G, seat) + ': the ' + g + ' token goes up to ' + TRKPTS[p.trk.pos[i]] + '.'); fx(G, { k: 'step', seat: seat, g: g, n: p.trk.pos[i] });
    if (TRKS[p.trk.side][i].indexOf(p.trk.pos[i]) >= 0) G.work.unshift({ k: 'hum', seat: seat, h: null, mode: 'any' });
  }
  function autoHum(G, seat) {   // the solo rival: in one of four sections it rains; else a bird moves in the garden and its token goes up, once more on a marked step
    var p = G.pl[seat]; if (rnd(G) < .25) return 'It rains in the garden'; var a = Math.floor(rnd(G) * 5), b = (a + 1 + Math.floor(rnd(G) * 4)) % 5, id = G.hb.gar[a].pop(); if (!id) return ''; G.hb.gar[b].push(id); if (!G.hb.gar[a].length) fillGarden(G);
    var i = GROUPS.indexOf(B[id].g), more = 1, k = 0; while (more && k++ < 40) { if (p.trk.pos[i] >= 8) { if (p.trk.pos.every(function (n) { return n >= 8; })) break; i = (i + 1) % 5; continue; } p.trk.pos[i]++; more = TRKS[p.trk.side][i].indexOf(p.trk.pos[i]) >= 0; } return 'moves ' + B[id].n;
  }

  // ---------------- box x3, two players: the pair map. 6 rows of 6 spaces, every second row half a space to the right.
  // a space = [habitat, what the bird must have, bonus]: a nest, a food that was paid, wings from 50 cm (big) or under (small), the side the beak points to
  var PMAP = ('F:bowl F:cavity:die F:small F:seed F:platform F:bowl F:berry F:grub:die W:platform F:grub F:L:die F:cavity W:platform:card F:rodent W:ground W:fish:card W:L G:grub ' +
    'W:seed W:fish W:grub G:grub G:seed:egg G:cavity W:ground W:cavity W:big G:seed G:small:egg G:rodent W:R:card G:big G:ground:egg G:R G:bowl G:berry').split(' ').map(function (x) { return x.split(':'); });
  function paidFoods(b, pay) {   // which foods count as spent: 2 for 1 counts as the food that was needed, nectar as what it stood for
    var left = clone(pay), o = {}; b.c.slice().sort(function (x, y) { return (x === '*') - (y === '*'); }).forEach(function (s) {
      var acc = s === '*' ? PURSE : s.split('|'), f = acc.filter(function (k) { return left[k] > 0; })[0]; if (f) left[f]--;
      if (f === 'nectar') FOODS.forEach(function (k) { o[k] = 1; }); else if (f) o[f] = 1; else if (!pay.cards) acc.forEach(function (k) { o[k] = 1; });
    }); return Object.keys(o);
  }
  function mapFits(b, h, foods, s) { var k = s[1]; if (s[0] !== HK[h]) return false; if (k === 'big' || k === 'small') return b.fl ? true : k === 'big' ? b.ws >= 50 : b.ws < 50; if (k === 'L' || k === 'R') return (b.bk || 'L').indexOf(k) >= 0; return FOODS.indexOf(k) >= 0 ? foods.indexOf(k) >= 0 : nestIs(b, k); }
  function markQ(G, t) {
    var o = PMAP.map(function (s, i) { return i; }).filter(function (i) { return G.pair.m[i] == null && mapFits(B[t.id], t.h, t.f, PMAP[i]); });
    if (!o.length) { for (var k = 0; k < (t.n || 1); k++) putSpare(G, t.seat); return; }
    G.q = { seat: t.seat, h: 'mark', d: { opts: o, id: t.id, h: t.h, f: t.f, n: t.n || 1 } };
  }
  function putSpare(G, seat) { G.pair.sp[seat]++; G.pair.at[seat] = G.turn; log(G, nameOf(G, seat) + ' keeps a token for new dice or new birds.'); fx(G, { k: 'mark', seat: seat, i: -1 }); }
  function spares(G, seat, o, w) { if (G.pair && G.pair.sp[seat] > 0 && G.pair.at[seat] < G.turn) (w == null ? [0, 1] : [w]).forEach(function (k) { o.push({ t: 'spare', w: k }); }); }
  function useSpare(G, seat, w) {
    var o = []; if (!G.q || (seat === G.cur && (G.q.h === 'die' || G.q.h === 'draw'))) spares(G, seat, o); if (!o.length || seat !== G.cur) return err('no token there');
    G.pair.sp[seat]--; if (w) { G.tray.forEach(function (id) { if (id) G.disc.push(id); }); G.tray = [null, null, null]; refillTray(G); fx(G, { k: 'refill' }); } else rollAll(G, 'power');
    log(G, nameOf(G, seat) + ' takes a token back for new ' + (w ? 'birds.' : 'dice.')); fx(G, { k: 'spare', seat: seat }); return { ok: true };
  }
  function mapNear(i) { var y = Math.floor(i / 6), x = i % 6, d = y % 2, o = []; [[0, -1], [0, 1], [-1, d - 1], [-1, d], [1, d - 1], [1, d]].forEach(function (a) { var r = y + a[0], c = x + a[1]; if (r >= 0 && r < 6 && c >= 0 && c < 6) o.push(r * 6 + c); }); return o; }
  function mapMine(G, seat) { return PMAP.map(function (s, i) { return i; }).filter(function (i) { return G.pair.m[i] === seat; }); }
  function mapGroup(G, seat) { var left = mapMine(G, seat), top = []; while (left.length) { var g = [left.shift()]; for (var i = 0; i < g.length; i++) mapNear(g[i]).forEach(function (j) { var k = left.indexOf(j); if (k >= 0) { g.push(j); left.splice(k, 1); } }); if (g.length > top.length) top = g; } return top; }
  function mapEdge(i) { return i < 6 || i > 29 || i % 6 === 0 || i % 6 === 5; }
  function mapCount(G, seat, k) {
    var l = mapMine(G, seat), n = function (f) { return l.filter(function (i) { return f(PMAP[i], i); }).length; }, rows = [0, 0, 0, 0, 0, 0]; l.forEach(function (i) { rows[Math.floor(i / 6)]++; });
    if (k === 'F' || k === 'G' || k === 'W') return n(function (s) { return s[0] === k; });
    if (k === 'row') return Math.max.apply(null, rows); if (k === 'rows') return rows.filter(Boolean).length; if (k === 'edge') return n(function (s, i) { return mapEdge(i); }); if (k === 'inner') return n(function (s, i) { return !mapEdge(i); });
    if (k === 'nest') return n(function (s) { return ['bowl', 'cavity', 'ground', 'platform'].indexOf(s[1]) >= 0; }); if (k === 'food') return n(function (s) { return FOODS.indexOf(s[1]) >= 0; }); if (k === 'fewBonus') return n(function (s) { return !!s[2]; });
    if (k === 'pairs') { var c = {}; l.forEach(function (i) { c[PMAP[i][1]] = (c[PMAP[i][1]] || 0) + 1; }); return Object.keys(c).reduce(function (a, x) { return a + 2 * Math.floor(c[x] / 2); }, 0); }
    return l.length;
  }
  function autoMark(G, seat, act) {   // the solo rival's token: after a bird the first space that helps its goal, after cards one of a drawn habitat and kind
    if (mapMine(G, seat).length >= 15) return; var k = GOL[G.goals[G.round]].test.k, up = Math.floor(rnd(G) * 2), right = Math.floor(rnd(G) * 2), way = [], free, i;
    for (var y = 0; y < 6; y++) for (var x = 0; x < 6; x++) way.push((up ? 5 - y : y) * 6 + (right ? 5 - x : x)); free = way.filter(function (j) { return G.pair.m[j] == null; }); if (!free.length) return;
    if (act === 'P') { var now = mapCount(G, seat, k), few = k === 'fewBonus'; i = free.filter(function (j) { G.pair.m[j] = seat; var v = mapCount(G, seat, k); G.pair.m[j] = null; return few ? v === now : v > now; })[0]; if (i == null) i = free[0]; }
    else { var hb = HK[Math.floor(rnd(G) * 3)], kd = Math.floor(rnd(G) * 3); i = free.filter(function (j) { var s = PMAP[j]; return s[0] === hb && (FOODS.indexOf(s[1]) >= 0 ? 1 : s[1].length > 2 && s[1] !== 'big' && s[1] !== 'small' ? 0 : 2) === kd; })[0]; if (i == null) return; }
    G.pair.m[i] = seat; fx(G, { k: 'mark', seat: seat, i: i });
  }

  // ---------------- checks and text
  function checkInvariants(G) {
    var bad = [], seen = {};
    function see(id, where) { if (!id) return; if (seen[id]) bad.push('card twice: ' + id + ' (' + where + ' and ' + seen[id] + ')'); seen[id] = where; }
    G.deck.forEach(function (id) { see(id, 'deck'); }); G.disc.forEach(function (id) { see(id, 'disc'); }); G.tray.forEach(function (id) { see(id, 'tray'); });
    (G.grp || []).forEach(function (o) { if (o) { o.deck.concat(o.disc, o.tray).forEach(function (id) { see(id, 'the other group'); }); if (o.feeder.length > 5) bad.push('feeder over 5'); } }); (G.hold || []).forEach(function (t) { if (t.id && t.k === 'held') see(t.id, 'on the way'); });
    G.pl.forEach(function (p, i) {
      p.hand.forEach(function (id) { see(id, 'hand' + i); });
      if (p.offer) p.offer.birds.forEach(function (id) { see(id, 'offer' + i); });
      if (p.auto) p.auto.birds.concat(p.auto.down).forEach(function (id) { see(id, 'auto' + i); });
      p.board.forEach(function (row, h) { if (row.length > 5) bad.push('row over 5'); row.forEach(function (s) { if (s.fill) return; see(s.id, 'board' + i); var b = B[s.id]; if (b.h.indexOf(HK[h]) < 0 && !COPIES.test(b.pw)) bad.push('wrong row ' + s.id); if (s.eggs < 0 || (s.eggs > b.e && !G.box)) bad.push('eggs out of range ' + s.id); }); });
      PURSE.forEach(function (f) { if (p.food[f] < 0) bad.push('negative food ' + f); });
    });
    var total = Object.keys(seen).length, tucked = 0;
    G.pl.forEach(function (p) { if (p.auto) tucked += p.auto.tuck; p.board.forEach(function (r) { r.forEach(function (s) { tucked += s.tuck; }); }); });
    if (G.hb) { var hs = {}, hn = 0; [].concat.apply([], G.pl.map(function (p) { return (p.hm || []).filter(Boolean); }).concat([G.hb.deck, G.hb.disc], G.hb.gar)).forEach(function (id) { if (hs[id]) bad.push('hummingbird twice: ' + id); hs[id] = 1; hn++; }); if (hn > 40) bad.push('too many hummingbirds'); }
    if (total + tucked > (G.all || DATA.birds.length) + (G.hb ? 40 : 0)) bad.push('more cards than exist: ' + (total + tucked));
    if (G.feeder.length > 5) bad.push('feeder over 5');
    if (G.phase === 'play' && !G.q && G.work.length) bad.push('work left with no decision');
    return bad;
  }
  function render_game_to_text(G) {
    var L = ['Round ' + (G.round + 1) + '/' + G.rounds + ' phase ' + G.phase + ' turn of ' + (G.pl[G.cur] && G.pl[G.cur].name) + (G.q ? ' deciding ' + G.q.h : ''),
      'Feeder: ' + G.feeder.join(' ') + ' | Tray: ' + G.tray.map(function (id) { return id ? B[id].n : '-'; }).join(', ')];
    G.pl.forEach(function (p, i) {
      L.push(p.name + ': cubes ' + p.cubes + ' hand ' + p.hand.length + ' food ' + FOODS.map(function (f) { return f[0] + p.food[f]; }).join('') + ' score ' + scoreOf(G, i).total);
      p.board.forEach(function (r, h) { L.push('  ' + HABS[h] + ': ' + r.map(function (s) { return B[s.id].n + '(e' + s.eggs + (s.cache ? ' c' + s.cache : '') + (s.tuck ? ' t' + s.tuck : '') + ')'; }).join(', ')); });
    });
    return L.join('\n');
  }

  var PP = { setWatch: function (f) { watch = f; }, DATA: DATA, B: B, BON: BON, GOL: GOL, FOODS: FOODS, FACES: FACES, HABS: HABS, YIELD: YIELD, BONUSSP: BONUSSP, EGGCOST: EGGCOST, CUBES: CUBES, GOALPTS: GOALPTS,
    newGame: newGame, validMoves: validMoves, performMove: performMove, sideToAct: sideToAct, checkInvariants: checkInvariants, DATAX: DATAX, PURSE: PURSE, TWO: TWO, dieFoods: dieFoods, purse: purse, overSpots: overSpots, inRow: inRow, isHunter: isHunter, countFood: countFood, spotGain: function (G, h, c) { return mat2(G) ? { n: YIELD2[h][c], trades: TRADES2[h][c], renew: h !== 1 && RENEW2[c] } : { n: YIELD[h][c], trades: BONUSSP[c] ? 1 : 0, renew: false }; }, mat2: mat2, autoOnly: AUTO_ONLY, GROUPS: GROUPS, TRKPTS: TRKPTS, TRKS: TRKS, trkPts: trkPts, minis: minis, humMoves: humMoves, hasNec: hasNec, PMAP: PMAP, mapFits: mapFits, mapNear: mapNear, mapMine: mapMine, mapGroup: mapGroup, mapCount: mapCount, grpOf: grpOf, dial: dial, waits: waits, BIGPTS: BIGPTS, costOf: costOf, render_game_to_text: render_game_to_text,
    payOptions: payOptions, playInfo: playInfo, playable: playable, eggSources: eggSources, rowYield: rowYield, power: power, scoreOf: scoreOf, bonusScore: bonusScore, bonusHit: bonusHit,
    goalCount: goalCount, placeGoal: placeGoal, birds: birds, slotCost: slotCost, eggsOn: eggsOn, eggSpace: eggSpace, foodN: foodN, allSame: allSame, drawCard: drawCard, nestIs: nestIs, eats: eats, clone: clone, rnd: rnd, shuffle: shuffle };
  root.PP = PP;
  if (typeof module !== 'undefined') module.exports = PP;
})(typeof window !== 'undefined' ? window : globalThis);
