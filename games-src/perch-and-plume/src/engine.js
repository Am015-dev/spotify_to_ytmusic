/* Perch & Plume rules engine. One JSON-safe state G; moves are plain objects. Works in the page and in node.
   Flow: setup (keep birds/food, pick a bonus card) -> 4 rounds (8/7/6/5 action cubes each) -> each turn ONE action:
   play a bird | gain food (forest) | lay eggs (grassland) | draw cards (wetland). A row action grows with the birds in that row,
   then that row's brown powers fire right to left. Pink powers react between your turns; white powers fire when played.
   Pending decisions live in G.q = {seat, h, d}; the work queue G.work holds what still has to resolve. */
(function (root) {
  'use strict';
  var DATA = root.PP_DATA || (typeof require !== 'undefined' ? require('./data.js') : null);
  var FOODS = ['grub', 'seed', 'fish', 'berry', 'rodent'];
  var FACES = ['grub', 'seed', 'fish', 'berry', 'rodent', 'gs'];   // gs = grub or seed (the player chooses)
  var HABS = ['forest', 'grassland', 'wetland'], HK = 'FGW';
  var CUBES = [8, 7, 6, 5];
  var GOALPTS = [[4, 1, 0], [5, 2, 1], [6, 3, 2], [7, 4, 3]];
  // row yields by birds in the row (0..5) and whether that space carries the bonus trade
  var YIELD = [[1, 1, 2, 2, 3, 3], [2, 2, 3, 3, 4, 4], [1, 1, 2, 2, 3, 3]];
  var BONUSSP = [false, true, false, true, false, true];
  var EGGCOST = [0, 1, 1, 2, 2];
  var B = {}, BON = {}, GOL = {};
  DATA.birds.forEach(function (b) { B[b.id] = b; });
  DATA.bonus.forEach(function (b) { BON[b.id] = b; });
  DATA.goals.forEach(function (g) { GOL[g.id] = g; });

  // ---------------- rng (mulberry32 in the state, so a saved game replays the same)
  function rnd(G) { var a = G.rng = (G.rng + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(G) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function food0() { return { grub: 0, seed: 0, fish: 0, berry: 0, rodent: 0 }; }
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
    shuffle(G, G.deck); shuffle(G, G.bdeck);
    G.goals = shuffle(G, DATA.tiles.slice()).slice(0, G.rounds).map(function (t) { return t[Math.floor(rnd(G) * 2)]; });   // 8 double-sided tiles: 4 of them, each on a random side
    if (opts.goals) G.goals = opts.goals;
    opts.seats.forEach(function (s, i) {
      var p = { name: s.name, kind: s.kind || 'ai', lvl: s.lvl || 'normal', hand: [], food: food0(), bonus: [], board: [[], [], []], pink: false, cubes: 0, ready: false, offer: null, cardsUsed: 0 };
      if (s.skill != null) p.skill = s.skill;   // computer seats only: 0..3 (see ai.js skillLevel)
      if (s.taste != null) p.taste = s.taste;   // computer seats only: a preference (see ai.js TASTE)
      if (p.kind === 'automa') { p.ready = true; p.auto = {}; }
      G.pl.push(p);
    });
    G.pl.forEach(function (p) { if (p.kind === 'automa') autoSetup(G, p, p.lvl); });   // its bonus card is drawn before yours
    rollAll(G);
    refillTray(G);
    G.pl.forEach(function (p, i) {
      if (p.kind === 'automa') return;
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
    G.q = null; applySetupTwist(G); startRound(G);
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
  function rollAll(G) { G.feeder = []; for (var i = 0; i < 5; i++) G.feeder.push(FACES[Math.floor(rnd(G) * 6)]); fx(G, { k: 'roll' }); }
  function allSame(G) { return G.feeder.length > 0 && G.feeder.every(function (f) { return f === G.feeder[0]; }); }
  function drawCard(G) { if (!G.deck.length) { G.deck = shuffle(G, G.disc.splice(0)); } return G.deck.length ? G.deck.shift() : null; }
  function refillTray(G) { for (var i = 0; i < 3; i++) if (!G.tray[i]) G.tray[i] = drawCard(G); }

  // ---------------- board helpers
  function birds(p) { var o = []; p.board.forEach(function (row, h) { row.forEach(function (s, c) { o.push({ h: h, c: c, s: s, b: B[s.id] }); }); }); return o; }
  function eggsOn(p) { return birds(p).reduce(function (a, x) { return a + x.s.eggs; }, 0); }
  function eggSpace(p) { return birds(p).reduce(function (a, x) { return a + (x.b.e - x.s.eggs); }, 0); }
  function foodN(p) { return FOODS.reduce(function (a, f) { return a + p.food[f]; }, 0); }
  function nestIs(b, n) { return b.nest === n || b.nest === 'star'; }
  function eats(b, f) { return b.c.some(function (s) { return s === '*' || s.split('|').indexOf(f) >= 0; }); }
  function needs(b, f) { return b.c.some(function (s) { return s.split('|').indexOf(f) >= 0; }); }   // the food is printed on the card (an any-food space does not count)
  function slotCost(c) { return EGGCOST[c]; }
  function rowYield(p, h) { var n = p.board[h].length; return { n: YIELD[h][n], bonus: BONUSSP[n] }; }

  // ---------------- payment: every minimal way to pay a food cost (slot = 'fish' | 'fish|rodent' | '*'); any 2 food may stand in for 1
  function payOptions(food, cost) {
    var res = [], seen = {}, f = clone(food);
    function key(pay) { return FOODS.map(function (k) { return pay[k] || 0; }).join(','); }
    function rec(i, pay) {
      if (res.length > 40) return;
      if (i === cost.length) { var k = key(pay); if (!seen[k]) { seen[k] = 1; res.push(clone(pay)); } return; }
      var acc = cost[i] === '*' ? FOODS : cost[i].split('|');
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
    function tot(x) { return FOODS.reduce(function (a, k) { return a + (x[k] || 0); }, 0); }
  }
  function canPayEggs(p, n) { return eggsOn(p) >= n; }
  function eggSources(p, n, excl) {   // default: take eggs from the birds holding the most
    var list = birds(p).filter(function (x) { return x.s.eggs > 0 && !(excl && excl.h === x.h && excl.c === x.c); }).sort(function (a, b) { return b.s.eggs - a.s.eggs || a.b.p - b.b.p; }), out = [], cnt = {};
    for (var k = 0; k < n; k++) { var x = list.find(function (y) { return y.s.eggs - (cnt[y.h + ':' + y.c] || 0) > 0; }); if (!x) return null; cnt[x.h + ':' + x.c] = (cnt[x.h + ':' + x.c] || 0) + 1; out.push([x.h, x.c]); list.sort(function (a, b) { return (b.s.eggs - (cnt[b.h + ':' + b.c] || 0)) - (a.s.eggs - (cnt[a.h + ':' + a.c] || 0)); }); }
    return out;
  }
  // can seat play card id (from hand) into habitat h? returns {ok, col, eggs, pays} or null
  function playInfo(G, seat, id, h, onlyHab) {
    var p = G.pl[seat], b = B[id]; if (!b) return null;
    if (b.h.indexOf(HK[h]) < 0) return null;
    if (onlyHab != null && onlyHab !== h) return null;
    var col = p.board[h].length; if (col >= 5) return null;
    var ec = slotCost(col); if (!canPayEggs(p, ec)) return null;
    var pays = payOptions(p.food, b.c); if (!pays.length) return null;
    return { col: col, eggs: ec, pays: pays };
  }
  function playable(G, seat, onlyHab) {
    var p = G.pl[seat], o = [];
    p.hand.forEach(function (id, i) { for (var h = 0; h < 3; h++) { var inf = playInfo(G, seat, id, h, onlyHab); if (inf) o.push({ i: i, id: id, h: h, inf: inf }); } });
    return o;
  }

  // ---------------- turns and rounds
  function startRound(G) {
    G.phase = 'play';
    G.pl.forEach(function (p) { p.cubes = G.cubes[G.round]; p.spent = [0, 0, 0, 0]; p.pink = false; birds(p).forEach(function (x) { x.s.pk = false; }); if (p.auto) autoDeal(G, p); });
    G.cur = G.first; G.turn++;
    log(G, 'Round ' + (G.round + 1) + ' begins. Goal: ' + GOL[G.goals[G.round]].n + '.');
    fx(G, { k: 'round', r: G.round });
    beginTurn(G);
  }
  function beginTurn(G) {
    var p = G.pl[G.cur]; p.pink = false; birds(p).forEach(function (x) { x.s.pk = false; }); G.q = null;
    if (p.kind === 'automa') { G.q = { seat: G.cur, h: 'automa', d: {} }; }
  }
  function endTurn(G) {
    var p = G.pl[G.cur];
    p.cubes--; if (G.tray.some(function (x) { return !x; })) { refillTray(G); fx(G, { k: 'refill' }); }
    G.q = null; G.work = []; G.owe = 0;
    if (G.pl.every(function (x) { return x.cubes <= 0; })) { endRound(G); return; }
    var n = G.pl.length, s = G.cur;
    for (var k = 1; k <= n; k++) { var c = (s + k) % n; if (G.pl[c].cubes > 0) { G.cur = c; break; } }
    G.turn++; beginTurn(G);
  }
  function goalCount(G, seat, gid) {
    var p = G.pl[seat], t = GOL[gid].test;
    if (p.auto) return autoGoal(G, seat, gid, G.round);
    var bs = birds(p);
    if (t.t === 'birds') return p.board[t.h].length;
    if (t.t === 'eggsIn') return p.board[t.h].reduce(function (a, s) { return a + s.eggs; }, 0);
    if (t.t === 'nestEgg') return bs.filter(function (x) { return nestIs(x.b, t.n) && x.s.eggs > 0; }).length;
    if (t.t === 'eggsNest') return bs.reduce(function (a, x) { return a + (nestIs(x.b, t.n) ? x.s.eggs : 0); }, 0);
    if (t.t === 'sets') return Math.min.apply(null, [0, 1, 2].map(function (h) { return p.board[h].reduce(function (a, s) { return a + s.eggs; }, 0); }));
    if (t.t === 'total') return bs.length;
    return 0;
  }
  function placeGoal(G, r) {
    var gid = G.goals[r], cnt = G.pl.map(function (p, i) { return goalCount(G, i, gid); }), pts = G.pl.map(function () { return 0; });
    var order = cnt.map(function (c, i) { return i; }).filter(function (i) { return cnt[i] > 0; }).sort(function (a, b) { return cnt[b] - cnt[a]; });
    var pos = 0, tbl = GOALPTS[Math.min(r, 3)];
    while (pos < order.length && pos < 3) {
      var tie = order.filter(function (i) { return cnt[i] === cnt[order[pos]]; });
      var sum = 0; for (var k = pos; k < pos + tie.length; k++) sum += tbl[k] || 0;
      var each = Math.floor(sum / tie.length); tie.forEach(function (i) { pts[i] = each; });
      pos += tie.length;
    }
    if (G.pl.length === 1 || G.goalSide === 'blue') pts = cnt.map(function (c) { return Math.min(c, 5); });   // blue side (and solo without a rival): 1 point per item, at most 5   // solo without a rival: 1 point per item, at most 5
    return { gid: gid, cnt: cnt, pts: pts };
  }
  function endRound(G) {
    var res = placeGoal(G, G.round); G.gres.push(res);
    log(G, 'Round ' + (G.round + 1) + ' goal scored: ' + res.pts.map(function (v, i) { return nameOf(G, i) + ' ' + v; }).join(', ') + '.');
    fx(G, { k: 'goal', r: G.round, res: res });
    // the tray is cleared and refilled; first player passes left
    G.tray.forEach(function (id) { if (id) G.disc.push(id); }); G.tray = [null, null, null]; refillTray(G);
    G.round++;
    if (G.round >= G.rounds) { finish(G); return; }
    if (!G.pl.some(function (q) { return q.auto; })) G.first = (G.first + 1) % G.pl.length;   // solo: you always go first
    startRound(G);
  }
  // does bird b (in slot s, or just b for a card in hand) count for the bonus card? (a hand bird: eggs/nest-egg tests count it as "could")
  function bonusHit(id, b, s) {
    var t = BON[id].test;
    if (t.t === 'ws') return t.le ? b.ws <= t.le : b.ws > t.gt;
    if (t.t === 'nest') return nestIs(b, t.n);
    if (t.t === 'eats') return needs(b, t.f);
    if (t.t === 'eatsOnly') return b.c.length > 0 && b.c.every(function (s) { return s === t.f; });
    if (t.t === 'only') return b.h === t.h;
    if (t.t === 'pts') return b.p <= t.le;
    if (t.t === 'eggs') return !s || s.eggs >= t.ge;
    if (t.t === 'power') return t.k.indexOf(b.pw) >= 0;
    if (t.t === 'wild') return b.c.indexOf('*') >= 0;
    if (t.t === 'word') return t.w.indexOf(b.n.split(' ')[0]) >= 0;
    return false;   // 'rows' and 'hand' count the table, not a bird
  }
  function bonusScore(p, id) {
    var bc = BON[id], n = bc.test.t === 'rows' ? Math.min(p.board[0].length, p.board[1].length, p.board[2].length) : bc.test.t === 'hand' ? (p.hand || []).length : birds(p).filter(function (x) { return bonusHit(id, x.b, x.s); }).length;
    if (typeof bc.sc === 'string') return { n: n, pts: n * (+bc.sc) };
    var pts = 0; bc.sc.forEach(function (tier) { if (n >= tier[0]) pts = tier[1]; });
    return { n: n, pts: pts };
  }
  function scoreOf(G, seat) {
    var p = G.pl[seat], s = { birds: 0, bonus: 0, goals: 0, eggs: 0, cache: 0, tuck: 0, lead: p.lead || 0, total: 0 };
    G.gres.forEach(function (r) { s.goals += r.pts[seat] || 0; });
    if (p.auto) { s.birds = p.auto.birds.reduce(function (a, id) { return a + B[id].p; }, 0) + p.auto.down.length * AUTO_DOWN[p.lvl]; s.eggs = p.auto.eggs; }
    else {
      birds(p).forEach(function (x) { s.birds += x.b.p; s.eggs += x.s.eggs; s.cache += x.s.cache; s.tuck += x.s.tuck; });
      p.bonus.forEach(function (id) { s.bonus += bonusScore(p, id).pts; });
    }
    s.total = s.birds + s.bonus + s.goals + s.eggs + s.cache + s.tuck + s.lead;
    return s;
  }
  function finish(G) {
    G.phase = 'over'; G.q = null; G.work = [];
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
      if (!t) {   // the end of the turn: first the cards a power told you to discard now
        if (G.owe > 0 && G.pl[G.cur].hand.length) { G.q = { seat: G.cur, h: 'toss', d: { n: G.owe } }; return; }
        endTurn(G); return;
      }
      doTask(G, t);
    }
  }
  function doTask(G, t) {
    var p = G.pl[t.seat];
    switch (t.k) {
      case 'bonusOffer': {
        var can = t.kind === 'card' ? p.hand.length > 0 : t.kind === 'food' ? foodN(p) > 0 : eggsOn(p) > 0;
        if (can) G.q = { seat: t.seat, h: 'bonus', d: { kind: t.kind, act: t.act } };
        break;
      }
      case 'die': {
        if (t.n <= 0) break;
        if (!G.feeder.length) rollAll(G);
        G.q = { seat: t.seat, h: 'die', d: { n: t.n, src: t.src || 'act' } };
        break;
      }
      case 'egg': {
        if (t.more) t.not = G.laid;
        if (t.n <= 0 || !eggSpots(p, t).length) { if (t.n > 0) log(G, nameOf(G, t.seat) + ' has no room for more eggs.'); break; }
        G.q = { seat: t.seat, h: 'egg', d: { n: t.n, nest: t.nest || null, not: t.not || null, id: t.id } };   // t.more: the extra egg goes on a different bird
        break;
      }
      case 'pick': { if (t.opts.length) G.q = { seat: t.seat, h: 'pwPick', d: { opts: t.opts, last: t.last, id: t.id } }; break; }
      case 'draw': { if (t.n <= 0) break; if (!G.tray.some(Boolean) && !G.deck.length && !G.disc.length) { log(G, 'No cards left to draw.'); break; } G.q = { seat: t.seat, h: 'draw', d: { n: t.n } }; break; }
      case 'browns': {
        var row = p.board[t.h], list = [];
        for (var c = row.length - 1; c >= 0; c--) if (power(row[c].id).col === 'brown') list.push({ k: 'pw', seat: t.seat, h: t.h, c: c });
        if (list.length) fx(G, { k: 'chainStart', seat: t.seat, h: t.h, n: list.length });
        G.work = list.concat(G.work);
        break;
      }
      case 'pw': brown(G, t); break;
      case 'white': white(G, t); break;
      case 'pink': pink(G, t); break;
      case 'bonusPick': { var two = [G.bdeck.shift(), G.bdeck.shift()].filter(Boolean); if (two.length) G.q = { seat: t.seat, h: 'bonusPick', d: { opts: two } }; break; }
    }
  }
  function eggSpots(p, d) { return birds(p).filter(function (x) { return x.s.eggs < x.b.e && (!d.nest || nestIs(x.b, d.nest)) && !(d.not && d.not[0] === x.h && d.not[1] === x.c); }); }   // d.not = [row, column]: "another bird"
  function gain(G, seat, f, n, why) { G.pl[seat].food[f] += n || 1; fx(G, { k: 'food', seat: seat, f: f, n: n || 1, why: why }); }

  // ---------------- powers
  var FN = { grub: 'grub', seed: 'seed', fish: 'fish', berry: 'berry', rodent: 'rodent' };
  var NESTN = { bowl: 'bowl', cavity: 'cavity', ground: 'ground', platform: 'platform', star: 'any', none: 'no' };
  function power(id) {
    var b = B[id], k = b.pw, x = b.x || [];
    if (!k) return { col: null, txt: 'No power. A sturdy bird worth its points.' };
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
      share: 'Every player takes 1 die from the birdfeeder. You choose who goes first.',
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
    var pw = power(s.id), x = pw.x, ev = { k: 'pw', seat: t.seat, h: t.h, c: t.c, id: s.id, txt: '' };
    var ask = function (h, d) { G.q = { seat: t.seat, h: h, d: Object.assign({ h: t.h, c: t.c, k: pw.k, id: s.id }, d) }; fx(G, { k: 'pwAsk', seat: t.seat, h: t.h, c: t.c, id: s.id }); };
    var has = function (f) { return G.feeder.some(function (d) { return d === f || (d === 'gs' && (f === 'grub' || f === 'seed')); }); };
    var prep = function (f) { if (!G.feeder.length || (allSame(G) && !has(f))) rollAll(G); };
    var take = function (f) { prep(f); var i = G.feeder.indexOf(f); if (i < 0) i = G.feeder.findIndex(function (d) { return d === 'gs' && (f === 'grub' || f === 'seed'); }); if (i < 0) return false; G.feeder.splice(i, 1); if (!G.feeder.length) rollAll(G); return true; };
    // every brown power is optional ("may"); the game asks only when skipping can help you: a power that also feeds other players
    var low = pw.k === 'fewest' ? fewestIn(G, 'FGW'.indexOf(x[0])) : [];
    if (!t.ok && ((['allFood', 'allDraw', 'layAll'].indexOf(pw.k) >= 0 && G.pl.some(function (q, i) { return i !== t.seat && !q.auto; })) || low.some(function (i) { return i !== t.seat; }) || (pw.k === 'payTuck' && p.food[x[0]] > 0))) { ask('pwMay'); return; }
    switch (pw.k) {
      case 'gainF': {
        var fo = x.filter(has); if (!fo.length && allSame(G)) { rollAll(G); fo = x.filter(has); }
        if (fo.length > 1) { ask('pwGain', { opts: fo, n: 1, feed: 1 }); return; }
        if (fo.length && take(fo[0])) { p.food[fo[0]]++; ev.txt = '+1 ' + fo[0]; ev.f = fo[0]; } else ev.txt = 'no ' + x.join(' or ') + ' in the feeder'; break;
      }
      case 'gainS': p.food[x[0]]++; ev.txt = '+1 ' + x[0]; ev.f = x[0]; break;
      case 'cacheS': s.cache++; ev.txt = 'cached 1 ' + x[0]; ev.f = x[0]; break;
      case 'cacheF': if (take(x[0])) { ask('pwStore', { f: x[0] }); return; } ev.txt = 'no ' + x[0] + ' in the feeder'; break;
      case 'laySelf': if (s.eggs < B[s.id].e) { s.eggs++; ev.txt = '+1 egg'; ev.egg = 1; } else ev.txt = 'nest full'; break;
      case 'draw1': G.work.unshift({ k: 'draw', seat: t.seat, n: 1 }); ev.txt = 'draws 1 card'; break;
      case 'hunt': { var top = drawCard(G); if (top) { if (B[top].ws < +x[0]) { s.tuck++; queuePinks(G, t.seat, 'hunt'); ev.txt = 'caught it! (' + B[top].ws + ' cm)'; ev.tuck = 1; } else { G.disc.push(top); ev.txt = 'missed (' + B[top].ws + ' cm)'; } ev.seen = top; } break; }
      case 'huntDie': { var out = 5 - G.feeder.length, hit = false, faces = []; for (var k = 0; k < out; k++) { var fc = FACES[Math.floor(rnd(G) * 6)]; faces.push(fc); if (fc === x[0] || (fc === 'gs' && (x[0] === 'grub' || x[0] === 'seed'))) hit = true; } if (hit) { s.cache++; queuePinks(G, t.seat, 'hunt'); ev.txt = 'caught a ' + x[0] + '!'; ev.f = x[0]; } else ev.txt = out ? 'no luck' : 'no dice to roll'; ev.faces = faces; break; }
      case 'allFood': G.pl.forEach(function (q) { if (!q.auto) q.food[x[0]]++; }); ev.txt = 'everyone +1 ' + x[0]; ev.f = x[0]; break;
      case 'allDraw': G.pl.forEach(function (q) { if (!q.auto) { var c2 = drawCard(G); if (c2) q.hand.push(c2); } }); ev.txt = 'everyone draws 1'; ev.card = 1; break;
      case 'tuckDraw': case 'tuckEgg': case 'tuckFood':
        if (p.hand.length) { G.q = { seat: t.seat, h: 'pwTuck', d: { h: t.h, c: t.c, k: pw.k, x: x, id: s.id } }; fx(G, { k: 'pwAsk', seat: t.seat, h: t.h, c: t.c, id: s.id }); return; }
        ev.txt = 'no card to tuck'; break;
      case 'trade':
        if (eggsOn(p) > 0) { G.q = { seat: t.seat, h: 'pwTrade', d: { h: t.h, c: t.c, k: pw.k } }; fx(G, { k: 'pwAsk', seat: t.seat, h: t.h, c: t.c, id: s.id }); return; }
        ev.txt = 'no egg to spend'; break;
      case 'eggFood':
        if (eggSources(p, 1, { h: t.h, c: t.c })) { ask('pwTrade', { n: +x[0] }); return; }
        ev.txt = 'no egg to spend'; break;
      case 'payTuck': if (t.ok && p.food[x[0]] > 0) { p.food[x[0]]--; for (var pt = 0; pt < 2; pt++) if (drawCard(G)) { s.tuck++; ev.tuck = (ev.tuck || 0) + 1; } ev.txt = 'paid 1 ' + x[0] + ', tucked ' + (ev.tuck || 0); } else ev.txt = 'no ' + x[0] + ' to pay'; break;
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
      case 'echo': { var cp = copyable(G, t.seat, t.h, t.c, pw); if (cp.length) { ask('pwCopy', { opts: cp }); return; } ev.txt = 'no power to copy'; break; }
    }
    log(G, nameOf(G, t.seat) + ': ' + B[s.id].n + ' - ' + ev.txt + '.');
    fx(G, ev);
  }
  function seatsFrom(G, seat, all) { return G.pl.map(function (q, i) { return (seat + i) % G.pl.length; }).filter(function (i) { return all || !G.pl[i].auto; }); }   // in turn order; the solo rival has no birds, food or hand
  function fewestIn(G, h) { var s = seatsFrom(G, G.cur), lo = Math.min.apply(null, s.map(function (i) { return G.pl[i].board[h].length; })); return s.filter(function (i) { return G.pl[i].board[h].length === lo; }); }
  function roamTo(G, seat, h, c) { var p = G.pl[seat]; if (c !== p.board[h].length - 1) return []; return [0, 1, 2].filter(function (n) { return n !== h && p.board[n].length < 5 && B[p.board[h][c].id].h.indexOf(HK[n]) >= 0; }); }
  // the brown powers a repeating bird may use: another bird of its own row (echo:hunt = hunting powers only). Repeating birds never repeat each other.
  function copyable(G, seat, h, c, pw) {
    return G.pl[seat].board[h].map(function (s, i) { return { c: i, id: s.id }; }).filter(function (o) { var w = power(o.id); return w.col === 'brown' && w.k !== 'echo' && o.c !== c && (pw.x[0] !== 'hunt' || w.k === 'hunt' || w.k === 'huntDie'); });
  }
  function white(G, t) {
    var p = G.pl[t.seat], s = cell(G, t.seat, t.h, t.c); if (!s) return;
    var pw = power(s.id), x = pw.x, ev = { k: 'pw', seat: t.seat, h: t.h, c: t.c, id: s.id, txt: '', white: 1 };
    switch (pw.k) {
      case 'wDraw': G.work.unshift({ k: 'draw', seat: t.seat, n: +x[0] }); ev.txt = 'draws ' + x[0]; break;
      case 'wFood': p.food[x[0]] += +x[1]; ev.txt = '+' + x[1] + ' ' + x[0]; ev.f = x[0]; break;
      case 'wLayNest': { var m = 0; birds(p).forEach(function (y) { if (nestIs(y.b, x[0]) && y.s.eggs < y.b.e) { y.s.eggs++; m++; } }); ev.txt = '+' + m + ' eggs'; ev.egg = m; break; }
      case 'wFan': { var op = []; for (var fi = 0; fi <= G.pl.length; fi++) { var oc = drawCard(G); if (oc) op.push(oc); }
        var ord = seatsFrom(G, t.seat, true), at = ord.shift(); G.work.unshift({ k: 'pick', seat: at, opts: op, last: ord.concat([t.seat]), id: s.id }); ev.txt = 'turns up ' + op.length + ' cards'; break; }
      case 'wBonus': G.work.unshift({ k: 'bonusPick', seat: t.seat }); ev.txt = 'draws 2 bonus cards'; break;
      case 'wFeeder': { if (!G.feeder.length || (allSame(G) && !G.feeder.some(function (d) { return d === x[0] || (d === 'gs' && (x[0] === 'grub' || x[0] === 'seed')); }))) rollAll(G); var k2 = 0; for (var j = G.feeder.length - 1; j >= 0; j--) if (G.feeder[j] === x[0] || (G.feeder[j] === 'gs' && (x[0] === 'grub' || x[0] === 'seed'))) { G.feeder.splice(j, 1); k2++; } p.food[x[0]] += k2; if (!G.feeder.length) rollAll(G); ev.txt = k2 ? '+' + k2 + ' ' + x[0] : 'no ' + x[0] + ' in the feeder'; ev.f = x[0]; break; }
      case 'wPlay': {
        var hab = x[0] === '*' ? t.h : 'FGW'.indexOf(x[0]);
        if (playable(G, t.seat, hab).length) { G.q = { seat: t.seat, h: 'play2', d: { hab: hab } }; fx(G, ev); ev.txt = 'may play another bird'; log(G, nameOf(G, t.seat) + ': ' + B[s.id].n + ' lets them play a second bird.'); return; }
        ev.txt = 'no second bird to play'; break;
      }
      default: return;
    }
    log(G, nameOf(G, t.seat) + ': ' + B[s.id].n + ' - ' + ev.txt + '.');
    fx(G, ev);
  }
  // pink: queued for each other player when the active player takes the matching action; resolves once between that player's turns
  function queuePinks(G, actor, kind, hab) {
    G.pl.forEach(function (q, seat) {
      if (seat === actor || q.auto) return;
      birds(q).forEach(function (x) {
        var pw = power(x.s.id); if (pw.col !== 'pink' || x.s.pk) return;
        var onPlay = kind === 'play' && 'FGW'.indexOf(pw.x[0]) === hab;
        if (kind === 'all' || (pw.k === 'pEgg' && kind === 'eggs') || (pw.k === 'pCache' && kind === 'food') || (pw.k === 'pHunt' && kind === 'hunt') || ((pw.k === 'pPlay' || pw.k === 'pTuck') && onPlay)) G.work.push({ k: 'pink', seat: seat, h: x.h, c: x.c, all: kind === 'all' });   // each pink bird: once between its owner's turns
      });
    });
  }
  function pink(G, t) {
    var q = G.pl[t.seat]; var s = cell(G, t.seat, t.h, t.c); if (!s || s.pk) return;
    var pw = power(s.id), ev = { k: 'pw', seat: t.seat, h: t.h, c: t.c, id: s.id, pink: 1, txt: '' };
    if (pw.k === 'pEgg') { var et = { k: 'egg', seat: t.seat, n: 1, nest: pw.x[0], not: [t.h, t.c], id: s.id }; if (!eggSpots(q, et).length) return; G.work.unshift(et); ev.txt = 'lays 1 egg on a ' + pw.x[0] + ' nest'; }
    if (pw.k === 'pPlay') { q.food[pw.x[1]]++; ev.txt = '+1 ' + pw.x[1]; ev.f = pw.x[1]; }
    if (pw.k === 'pCache') { if (!t.all && !(G.got && G.got[pw.x[0]])) return; s.cache++; ev.txt = 'stored 1 ' + pw.x[0]; ev.f = pw.x[0]; }
    if (pw.k === 'pTuck') { if (!q.hand.length) return; s.pk = true; G.q = { seat: t.seat, h: 'pwTuck', d: { h: t.h, c: t.c, k: pw.k, x: pw.x, id: s.id } }; fx(G, { k: 'pwAsk', seat: t.seat, h: t.h, c: t.c, id: s.id }); return; }
    if (pw.k === 'pHunt') { G.work.unshift({ k: 'die', seat: t.seat, n: 1, src: 'pw' }); ev.txt = 'takes 1 die'; }
    s.pk = true;
    log(G, nameOf(G, t.seat) + ' (between turns): ' + B[s.id].n + ' - ' + ev.txt + '.');
    fx(G, ev);
  }

  // ---------------- automa (solo rival), the original solo structure with this game's own card faces:
  // a deck of 10 action cards (+1 expert card on hard), each split into 4 round sections; one card per turn, only the current
  // round's section counts. One card leaves the deck after each of rounds 1-3. Codes: P play a bird (tray birds that fit its bonus
  // card, keep the best face up; none fit = top deck card face down), D draw (discard the whole tray, top deck card face down),
  // F gain food (key order: first face found in the feeder, remove every die with it), E<n> lay n eggs, + / - a goal cube on or off,
  // K activate all your pink powers. Face-down birds score 3/4/5 points (easy/normal/hard).
  var AUTO_CARDS = [
    { rm: 1, r: ['P', 'E1', 'D', 'F:bfrgsx'] }, { rm: 2, r: ['E1', 'P', 'E1', 'D'] }, { rm: 3, r: ['F:rgfsbx', 'D', 'P', 'E1'] },
    { r: ['D', 'F:sxgbrf', 'E1K', 'P'] }, { r: ['E1K', 'E1', 'P', 'F:fbrxgs'] }, { r: ['F:gxsfbr', 'E1', 'F:bsrgfx', 'E1'] },
    { r: ['E1', 'E1', 'E1', 'P'] }, { r: ['E1', 'F:xrbgsf', 'D', 'E2K'] }, { r: ['F:sgfrbx', 'PK', 'E1', 'F:rxbsgf'] }, { r: ['F:fsbgrx', 'E1', 'F:gbxsrf', 'D'] }];
  var AUTO_XP = { r: ['E1+', 'D+', 'F:rbgfsx+', 'P+'] };
  var AUTO_DOWN = { easy: 3, normal: 4, hard: 5 };
  var AUTO_BASE = { birds: [0, 1, 2, 3], nestEgg: [0, 1, 2, 3], eggsIn: [1, 3, 5, 7], eggsNest: [1, 3, 5, 7], sets: [-1, 0, 1, 2], total: [2, 5, 8, 11] };   // its count by round, as published; so only the expert card still adds a goal cube
  var FKEY = { g: 'grub', s: 'seed', f: 'fish', b: 'berry', r: 'rodent', x: 'gs' };
  var AUTO_BONUS_OK = ['ws', 'eats', 'only', 'pts', 'power', 'nest', 'wild', 'eatsOnly', 'word'];   // bonus tests about the bird card itself (egg ones are skipped)
  function autoSetup(G, p, lvl) {
    p.auto = { deck: [], all: AUTO_CARDS.map(function (c, i) { return i; }).concat(lvl === 'hard' ? ['xp'] : []), birds: [], down: [], eggs: 0, tuck: 0, marks: 0, gpts: 0, bonus: null, last: null };
    var k = G.bdeck.findIndex(function (id) { return AUTO_BONUS_OK.indexOf(BON[id].test.t) >= 0; });
    if (k >= 0) p.auto.bonus = G.bdeck.splice(k, 1)[0];
    shuffle(G, G.bdeck);
  }
  function autoCard(k) { return k === 'xp' ? AUTO_XP : AUTO_CARDS[k]; }
  function autoDeal(G, p) {
    var a = p.auto;
    if (G.round > 0) a.all = a.all.filter(function (k) { return k === 'xp' || AUTO_CARDS[k].rm !== G.round; });   // the card marked for the round just played leaves
    a.deck = shuffle(G, a.all.slice()); a.marks = 0;
  }
  function autoFits(G, p, id) {
    return !!p.auto.bonus && bonusHit(p.auto.bonus, B[id], null);
  }
  function autoDown(G, a) { var id = drawCard(G); if (id) a.down.push(id); return id; }
  function autoTurn(G, seat) {
    var p = G.pl[seat], a = p.auto, k = a.deck.length ? a.deck.shift() : null, sec = k == null ? 'E1' : autoCard(k).r[G.round], parts = [];
    a.last = sec;
    var act = sec[0];
    if (act === 'P') {
      var fit = G.tray.filter(function (id) { return id && autoFits(G, p, id); });
      if (fit.length) {
        var best = fit.slice().sort(function (x, y) { return B[y].p - B[x].p; })[0];
        G.tray = G.tray.map(function (id) { if (id && fit.indexOf(id) >= 0) { if (id !== best) G.disc.push(id); return null; } return id; });
        a.birds.push(best); parts.push('plays ' + B[best].n + ' (' + B[best].p + ' pts)');
      } else if (autoDown(G, a)) parts.push('plays a hidden bird (' + AUTO_DOWN[p.lvl] + ' pts)');
    }
    if (act === 'D') {
      G.tray.forEach(function (id) { if (id) G.disc.push(id); }); G.tray = [null, null, null];
      parts.push(autoDown(G, a) ? 'clears the tray and keeps a hidden bird (' + AUTO_DOWN[p.lvl] + ' pts)' : 'clears the tray');
    }
    if (act === 'F') {
      if (!G.feeder.length || allSame(G)) rollAll(G);
      var key = sec.slice(2).replace(/[+\-K]/g, '').split('').map(function (c) { return FKEY[c]; });
      var face = key.find(function (f) { return G.feeder.indexOf(f) >= 0; });
      if (face) { var n0 = G.feeder.length; G.feeder = G.feeder.filter(function (f) { return f !== face; }); parts.push('removes ' + (n0 - G.feeder.length) + ' ' + (face === 'gs' ? 'grub/seed' : face) + ' dice from the feeder'); }
      if (!G.feeder.length) rollAll(G);
    }
    if (act === 'E') { var e = +sec[1] || 1; a.eggs += e; parts.push('lays ' + e + ' egg' + (e > 1 ? 's' : '')); }
    if (sec.indexOf('+') >= 0) { a.marks++; parts.push('adds a goal cube'); }
    if (sec.indexOf('-') >= 0) { if (a.marks > 0) { a.marks--; parts.push('removes a goal cube'); } }
    if (sec.indexOf('K') >= 0) { parts.push('wakes your pink powers'); queuePinks(G, seat, 'all'); }
    var txt = parts.join(', ') || 'rests';
    log(G, p.name + ' ' + txt + '.');
    fx(G, { k: 'auto', seat: seat, a: { P: 'play', D: 'draw', F: 'food', E: 'eggs' }[act], txt: txt });
    G.q = null; run(G);
  }
  function autoGoal(G, seat, gid, r) {
    var a = G.pl[seat].auto, t = GOL[gid].test.t, base = (AUTO_BASE[t] || [0, 0, 0, 0])[Math.min(r, 3)], n = base + a.marks;
    return t === 'birds' ? Math.min(n, 5) : Math.max(0, n);
  }

  // ---------------- legal moves
  function sideToAct(G) { if (G.phase === 'over') return -1; if (G.q) return G.q.seat; return G.cur; }
  function validMoves(G, seat) {
    if (G.phase === 'over' || sideToAct(G) !== seat) return [];
    var p = G.pl[seat], q = G.q, o = [];
    if (!q) {
      ['food', 'eggs', 'cards'].forEach(function (a) { o.push({ t: 'act', a: a }); });
      playable(G, seat).forEach(function (x) { x.inf.pays.forEach(function (pay) { o.push({ t: 'play', i: x.i, id: x.id, h: x.h, pay: pay }); }); });
      return o;
    }
    switch (q.h) {
      case 'setup': return [{ t: 'keep', any: true }];
      case 'automa': return [{ t: 'auto' }];
      case 'bonus': {
        o.push({ t: 'bonus', yes: false });
        if (q.d.kind === 'card') p.hand.forEach(function (id, i) { o.push({ t: 'bonus', yes: true, i: i }); });
        if (q.d.kind === 'food') FOODS.forEach(function (f) { if (p.food[f] > 0) o.push({ t: 'bonus', yes: true, f: f }); });
        if (q.d.kind === 'egg') birds(p).forEach(function (x) { if (x.s.eggs > 0) o.push({ t: 'bonus', yes: true, h: x.h, c: x.c }); });
        return o;
      }
      case 'die': {
        G.feeder.forEach(function (f, i) { if (f === 'gs') { o.push({ t: 'die', i: i, f: 'grub' }); o.push({ t: 'die', i: i, f: 'seed' }); } else o.push({ t: 'die', i: i, f: f }); });
        if (allSame(G)) o.push({ t: 'reroll' });
        return o;
      }
      case 'egg': eggSpots(p, q.d).forEach(function (x) { o.push({ t: 'egg', h: x.h, c: x.c }); }); return o;
      case 'draw': G.tray.forEach(function (id, i) { if (id) o.push({ t: 'tray', i: i }); }); if (G.deck.length || G.disc.length) o.push({ t: 'deck' }); return o;
      case 'pwTuck': p.hand.forEach(function (id, i) { o.push({ t: 'tuck', i: i }); }); o.push({ t: 'skip' }); return o;
      case 'pwMay': return [{ t: 'use' }, { t: 'skip' }];
      case 'pwGive': FOODS.forEach(function (f) { if (p.food[f] > 0) o.push({ t: 'give', f: f }); }); o.push({ t: 'skip' }); return o;
      case 'pwGain': q.d.opts.forEach(function (f) { o.push({ t: 'gain', f: f }); }); return o;
      case 'pwStore': return [{ t: 'store' }, { t: 'keepf' }];
      case 'pwStart': (q.d.low || seatsFrom(G, seat)).forEach(function (i) { o.push({ t: 'start', s: i }); }); o.push({ t: 'skip' }); return o;
      case 'pwPick': q.d.opts.forEach(function (id, i) { o.push({ t: 'pick', i: i }); }); return o;
      case 'pwMove': q.d.opts.forEach(function (h) { o.push({ t: 'move', h: h }); }); o.push({ t: 'skip' }); return o;
      case 'pwCopy': q.d.opts.forEach(function (x, i) { o.push({ t: 'copy', i: i }); }); o.push({ t: 'skip' }); return o;
      case 'toss': p.hand.forEach(function (id, i) { o.push({ t: 'toss', i: i }); }); return o;
      case 'pwTrade': birds(p).forEach(function (x) { if (x.s.eggs > 0 && (q.d.k === 'trade' || !(x.h === q.d.h && x.c === q.d.c))) o.push({ t: 'trade', h: x.h, c: x.c }); }); o.push({ t: 'skip' }); return o;
      case 'play2': playable(G, seat, q.d.hab).forEach(function (x) { x.inf.pays.forEach(function (pay) { o.push({ t: 'play', i: x.i, id: x.id, h: x.h, pay: pay }); }); }); o.push({ t: 'skip' }); return o;
      case 'bonusPick': q.d.opts.forEach(function (id, i) { o.push({ t: 'pickb', i: i }); }); return o;
    }
    return o;
  }

  // ---------------- applying a move
  function err(s) { return { ok: false, err: s }; }
  function performMove(G, m, seat) {
    if (G.phase === 'over') return err('game over');
    if (seat !== sideToAct(G)) return err('not your turn');
    G.fx = [];
    var p = G.pl[seat], q = G.q;
    if (!q) {
      if (m.t === 'act') {
        var h = m.a === 'food' ? 0 : m.a === 'eggs' ? 1 : 2, y = rowYield(p, h);
        log(G, nameOf(G, seat) + ' uses the ' + HABS[h] + ': ' + (h === 0 ? 'gain ' + y.n + ' food' : h === 1 ? 'lay ' + y.n + ' eggs' : 'draw ' + y.n + ' cards') + '.');
        if (p.spent) p.spent[h]++;   // where this round's cubes lie: the three row heads, then 'played a bird'
        fx(G, { k: 'action', seat: seat, h: h, n: y.n });
        G.work = []; G.got = {};
        if (y.bonus) push(G, { k: 'bonusOffer', seat: seat, kind: h === 0 ? 'card' : h === 1 ? 'food' : 'egg', act: h });
        push(G, h === 0 ? { k: 'die', seat: seat, n: y.n } : h === 1 ? { k: 'egg', seat: seat, n: y.n } : { k: 'draw', seat: seat, n: y.n });
        push(G, { k: 'browns', seat: seat, h: h });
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
          var w = G.work.find(function (t) { return t.k === 'die' || t.k === 'egg' || t.k === 'draw'; });
          if (q.d.kind === 'card') { if (!(m.i >= 0 && m.i < p.hand.length)) return (G.q = q, err('bad card')); G.disc.push(p.hand.splice(m.i, 1)[0]); }
          if (q.d.kind === 'food') { if (!(p.food[m.f] > 0)) return (G.q = q, err('bad food')); p.food[m.f]--; }
          if (q.d.kind === 'egg') { var s0 = p.board[m.h] && p.board[m.h][m.c]; if (!s0 || !s0.eggs) return (G.q = q, err('bad egg')); s0.eggs--; }
          if (w) w.n++;
          log(G, nameOf(G, seat) + ' trades for one more.');
          fx(G, { k: 'bonusTrade', seat: seat });
        }
        run(G); return { ok: true };
      }
      case 'die': {
        if (m.t === 'reroll') { if (!allSame(G)) return err('can only reroll when every die matches'); rollAll(G); log(G, nameOf(G, seat) + ' rerolls the birdfeeder.'); return { ok: true }; }
        var d = G.feeder[m.i]; if (d == null) return err('no such die');
        var f = d === 'gs' ? m.f : d; if (d === 'gs' && f !== 'grub' && f !== 'seed') return err('pick grub or seed');
        if (d !== 'gs' && m.f && m.f !== d) return err('wrong face');
        G.feeder.splice(m.i, 1); p.food[f]++; if (q.d.src === 'act') { G.got = G.got || {}; G.got[f] = (G.got[f] || 0) + 1; }
        fx(G, { k: 'food', seat: seat, f: f, n: 1, die: m.i });
        if (!G.feeder.length) rollAll(G);   // an emptied birdfeeder is thrown again at once
        var left = q.d.n - 1; G.q = null;
        if (left > 0) G.work.unshift({ k: 'die', seat: seat, n: left, src: q.d.src });
        run(G); return { ok: true };
      }
      case 'egg': {
        var s1 = p.board[m.h] && p.board[m.h][m.c]; if (!s1) return err('no bird');
        var b1 = B[s1.id]; if (s1.eggs >= b1.e) return err('nest full'); if (!eggSpots(p, q.d).some(function (x) { return x.h === m.h && x.c === m.c; })) return err('wrong nest');
        s1.eggs++; if (seat === G.cur) G.laid = [m.h, m.c]; fx(G, { k: 'egg', seat: seat, h: m.h, c: m.c });
        var l2 = q.d.n - 1; G.q = null; if (l2 > 0) G.work.unshift({ k: 'egg', seat: seat, n: l2, nest: q.d.nest, not: q.d.not });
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
          p.hand.splice(m.i, 1); cs.tuck++; ev.tuck = 1;
          ev.txt = 'tucked 1';
          if (q.d.k === 'tuckDraw') { G.work.unshift({ k: 'draw', seat: seat, n: 1 }); ev.txt = 'tucked 1, draws 1'; }
          if (q.d.k === 'tuckEgg') { if (cs.eggs < B[cs.id].e) { cs.eggs++; ev.egg = 1; } ev.txt = 'tucked 1, +1 egg'; }
          if (q.d.k === 'tuckFood' && q.d.x[1]) nq = { seat: seat, h: 'pwGain', d: { h: q.d.h, c: q.d.c, id: cs.id, k: q.d.k, opts: q.d.x, n: 1 } };
          else if (q.d.k === 'tuckFood') { p.food[q.d.x[0]]++; ev.f = q.d.x[0]; ev.txt = 'tucked 1, +1 ' + q.d.x[0]; }
        } else ev.txt = 'skipped';
        log(G, nameOf(G, seat) + ': ' + B[cs.id].n + ' - ' + ev.txt + '.'); fx(G, ev);
        G.q = nq; run(G); return { ok: true };
      }
      case 'pwMay': {
        G.q = null;
        if (m.t === 'use') G.work.unshift({ k: 'pw', seat: seat, h: q.d.h, c: q.d.c, ok: 1 });
        else { var ms = p.board[q.d.h][q.d.c]; log(G, nameOf(G, seat) + ': ' + B[ms.id].n + ' - skipped.'); fx(G, { k: 'pw', seat: seat, h: q.d.h, c: q.d.c, id: ms.id, txt: 'skipped' }); }
        run(G); return { ok: true };
      }
      case 'pwTrade': {
        var ts = p.board[q.d.h][q.d.c], ev2 = { k: 'pw', seat: seat, h: q.d.h, c: q.d.c, id: ts.id };
        if (m.t === 'trade') {
          var src = p.board[m.h] && p.board[m.h][m.c]; if (!src || !src.eggs || (q.d.k !== 'trade' && m.h === q.d.h && m.c === q.d.c)) return err('bad egg');
          src.eggs--;
          if (q.d.k === 'eggFood') { log(G, nameOf(G, seat) + ': ' + B[ts.id].n + ' - pays 1 egg.'); fx(G, Object.assign(ev2, { txt: 'pays 1 egg' })); G.q = { seat: seat, h: 'pwGain', d: { h: q.d.h, c: q.d.c, id: ts.id, k: q.d.k, opts: FOODS, n: q.d.n } }; return { ok: true }; }
          G.work.unshift({ k: 'draw', seat: seat, n: 2 }); ev2.txt = '1 egg for 2 cards';
        } else ev2.txt = 'skipped';
        log(G, nameOf(G, seat) + ': ' + B[ts.id].n + ' - ' + ev2.txt + '.'); fx(G, ev2);
        G.q = null; run(G); return { ok: true };
      }
      case 'pwStore': case 'pwGive': case 'pwGain': case 'pwStart': case 'pwMove': case 'pwCopy': {
        var ns = p.board[q.d.h][q.d.c], e3 = { k: 'pw', seat: seat, h: q.d.h, c: q.d.c, id: ns.id, txt: 'skipped' };
        if (!validMoves(G, seat).some(function (v) { return v.t === m.t && v.f === m.f && v.s === m.s && v.h === m.h && v.i === m.i; })) return err('bad choice');
        G.q = null;
        if (m.t === 'give') { p.food[m.f]--; e3.txt = 'gives 1 ' + m.f; G.q = { seat: seat, h: 'pwGain', d: Object.assign({}, q.d, { opts: FOODS.filter(function (f) { return f !== m.f; }), n: 1 }) }; }
        if (m.t === 'store') { ns.cache++; e3.txt = 'stored 1 ' + q.d.f; e3.f = q.d.f; }
        if (m.t === 'keepf') { p.food[q.d.f]++; e3.txt = '+1 ' + q.d.f; e3.f = q.d.f; }
        if (m.t === 'gain' && q.d.feed) { var gi = G.feeder.indexOf(m.f); if (gi < 0) gi = G.feeder.indexOf('gs'); G.feeder.splice(gi, 1); if (!G.feeder.length) rollAll(G); }
        if (m.t === 'gain') { p.food[m.f]++; e3.txt = '+1 ' + m.f; e3.f = m.f; if (q.d.n > 1) G.q = { seat: seat, h: 'pwGain', d: Object.assign({}, q.d, { n: q.d.n - 1 }) }; }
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
  function doPlay(G, seat, m, onlyHab) {
    var p = G.pl[seat], id = p.hand[m.i];
    if (!id || (m.id && m.id !== id)) return err('card not in hand');
    var inf = playInfo(G, seat, id, m.h, onlyHab); if (!inf) return err('cannot play there');
    var pay = m.pay || inf.pays[0];
    if (!inf.pays.some(function (x) { return FOODS.every(function (f) { return (x[f] || 0) === (pay[f] || 0); }); })) return err('payment does not fit');
    var eggs = m.eggs || eggSources(p, inf.eggs);
    if (!eggs || eggs.length !== inf.eggs) return err('eggs');
    var tmp = {}; for (var e = 0; e < eggs.length; e++) { var k = eggs[e][0] + ':' + eggs[e][1], s = p.board[eggs[e][0]] && p.board[eggs[e][0]][eggs[e][1]]; tmp[k] = (tmp[k] || 0) + 1; if (!s || s.eggs < tmp[k]) return err('egg source'); }
    eggs.forEach(function (x) { p.board[x[0]][x[1]].eggs--; });
    FOODS.forEach(function (f) { p.food[f] -= pay[f] || 0; });
    p.hand.splice(m.i, 1);
    p.board[m.h].push({ id: id, eggs: 0, cache: 0, tuck: 0 });
    var col = p.board[m.h].length - 1;
    log(G, nameOf(G, seat) + ' plays ' + B[id].n + ' in the ' + HABS[m.h] + '.');
    fx(G, { k: 'play', seat: seat, h: m.h, c: col, id: id, paid: eggs.length });
    G.q = null; G.work = G.work || [];
    var tasks = [];
    if (power(id).col === 'white') tasks.push({ k: 'white', seat: seat, h: m.h, c: col });
    G.work = tasks.concat(G.work);
    queuePinks(G, seat, 'play', m.h);   // any bird played, however it came into play
    return { ok: true };
  }

  // ---------------- checks and text
  function checkInvariants(G) {
    var bad = [], seen = {};
    function see(id, where) { if (!id) return; if (seen[id]) bad.push('card twice: ' + id + ' (' + where + ' and ' + seen[id] + ')'); seen[id] = where; }
    G.deck.forEach(function (id) { see(id, 'deck'); }); G.disc.forEach(function (id) { see(id, 'disc'); }); G.tray.forEach(function (id) { see(id, 'tray'); });
    G.pl.forEach(function (p, i) {
      p.hand.forEach(function (id) { see(id, 'hand' + i); });
      if (p.offer) p.offer.birds.forEach(function (id) { see(id, 'offer' + i); });
      if (p.auto) p.auto.birds.concat(p.auto.down).forEach(function (id) { see(id, 'auto' + i); });
      p.board.forEach(function (row, h) { if (row.length > 5) bad.push('row over 5'); row.forEach(function (s) { see(s.id, 'board' + i); var b = B[s.id]; if (b.h.indexOf(HK[h]) < 0) bad.push('wrong habitat ' + s.id); if (s.eggs < 0 || s.eggs > b.e) bad.push('eggs out of range ' + s.id); }); });
      FOODS.forEach(function (f) { if (p.food[f] < 0) bad.push('negative food ' + f); });
    });
    var total = Object.keys(seen).length, tucked = 0;
    G.pl.forEach(function (p) { if (p.auto) tucked += p.auto.tuck; p.board.forEach(function (r) { r.forEach(function (s) { tucked += s.tuck; }); }); });
    if (total + tucked > DATA.birds.length) bad.push('more cards than exist: ' + (total + tucked));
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
    newGame: newGame, validMoves: validMoves, performMove: performMove, sideToAct: sideToAct, checkInvariants: checkInvariants, render_game_to_text: render_game_to_text,
    payOptions: payOptions, playInfo: playInfo, playable: playable, eggSources: eggSources, rowYield: rowYield, power: power, scoreOf: scoreOf, bonusScore: bonusScore, bonusHit: bonusHit,
    goalCount: goalCount, placeGoal: placeGoal, birds: birds, slotCost: slotCost, eggsOn: eggsOn, eggSpace: eggSpace, foodN: foodN, allSame: allSame, drawCard: drawCard, nestIs: nestIs, eats: eats, clone: clone, rnd: rnd, shuffle: shuffle };
  root.PP = PP;
  if (typeof module !== 'undefined') module.exports = PP;
})(typeof window !== 'undefined' ? window : globalThis);
