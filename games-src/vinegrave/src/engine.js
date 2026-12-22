/* Vinegrave rules engine. All state in one JSON-safe G. Node + page (window.VG).
   VG.newGame(o) · VG.moves(G) (for the seat to act) · VG.apply(G, m) -> {ok, err} · VG.actor(G) · VG.score(G, s) · VG.check(G) (invariants) · VG.text(G)
   Main actions: dig{s} disc{s} beat{s} buy{r} play{i} res{k:'g'|'n', n:stone} temple{k} pass{keep:[hand index]} · asst{k} (the buyer)
   Free actions: play{i} (cards marked free) boon{k} idol{k,sh} asst{k} · answers to G.q: ans{v}. dig, disc and beat take an optional pay:{cards:[hand index], coins:n}. */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.VD;
  function rng(G) { var t = G.rng = (G.rng + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function shuf(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng(G) * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  // a light copy for thinking ahead: no log, no words
  function copyP(p) { var r = p.res; return { name: p.name, ai: p.ai, style: p.style, res: { coin: r.coin, compass: r.compass, tablet: r.tablet, arrow: r.arrow, jewel: r.jewel }, deck: p.deck.slice(), hand: p.hand.slice(), play: p.play.slice(), ex: p.ex, note: p.note, ns: p.ns, glass: p.glass, gs: p.gs, guards: p.guards.slice(), idols: p.idols.slice(), temple: p.temple.slice(), helpers: p.helpers.slice(), trav: p.trav.slice(), passed: p.passed, exiled: p.exiled.slice(), fearTiles: p.fearTiles, found: p.found, wild: p.wild, brave: p.brave }; }
  function copyS(x) { return { id: x.id, lvl: x.lvl, cost: x.cost, tile: x.tile, occ: x.occ, o2: x.o2, guard: x.guard, idol: x.idol, idol2: x.idol2 }; }
  function sim(G) {
    var H = Object.assign({}, G); H.mute = true; H.log = []; H.ev = []; H.p = G.p.map(copyP); H.sites = G.sites.map(copyS);
    ['row', 'items', 'arts', 's1', 's2', 'guards', 'temple', 'tstack', 'templeOrder', 'gone', 'rescue', 'seven'].forEach(function (k) { H[k] = (G[k] || []).slice(); }); H.helpers = G.helpers.map(function (a) { return a.slice(); }); H.tiles = Object.assign({}, G.tiles);
    if (G.rival) H.rival = clone(G.rival); return H;
  }
  function you(t) { return t.replace(/\bYou's\b/g, 'Your').replace(/\bYou (\w+)\b/g, function (m, w) { return 'You ' + (/(ss|sh|ch)es$/.test(w) ? w.slice(0, -2) : /s$/.test(w) && w !== 'was' ? w.slice(0, -1) : w); }); }
  function log(G, s, txt, k) { if (k) G.ev.push(Object.assign({ s: s }, k)); if (G.mute) return; G.log.push({ r: G.round, s: s, t: you(txt) }); if (G.log.length > 300) G.log.shift(); }
  function nm(G, s) { return s === -2 ? G.rival.name : G.p[s].name; }
  // ------------------------------------------------------------ setup
  function newGame(o) {
    o = o || {}; var np = o.np || 2, seats = o.seats || [], tn = Math.max(2, np), r;
    var G = { v: 2, side: o.side === 2 ? 2 : 1, rng: (o.seed == null ? Math.floor(Math.random() * 1e9) : o.seed) >>> 0, np: np, round: 1, rounds: o.rounds || V.ROUNDS, turn: 0, first: 0, phase: 'play', q: null,
      p: [], sites: [], row: [], items: [], arts: [], s1: [], s2: [], guards: [], helpers: [], tiles: {}, tstack: [], temple: V.TEMPLE.map(function () { return tn; }), templeOrder: [], log: [], ev: [], winner: null, twist: o.twist || null, planeCost: 2, rival: null, turns: 0 };
    G.seed0 = G.rng; G.dread = V.DREAD_SUPPLY - 2 * np; G.first = G.turn = o.solo ? 0 : o.first === 'draw' ? Math.floor(rng(G) * np) : o.first || 0;   // the table chooses who starts; alone the crew does
    for (var i = 0; i < np; i++) {
      var st = V.START[(i - G.first + np) % np], sd = seats[i] || {};
      G.p.push({ name: sd.name || (i ? 'Explorer ' + (i + 1) : 'You'), ai: sd.ai || null, style: sd.style || 'mixed', res: { coin: st.coin, compass: st.compass, tablet: 0, arrow: 0, jewel: 0 },
        deck: shuf(G, V.START_DECK.slice()), hand: [], play: [], ex: V.EXPL, note: 0, ns: 0, glass: 0, gs: 0, guards: [], idols: [], temple: [], helpers: [], trav: [], passed: false, exiled: [], fearTiles: 0, found: 0 });
    }
    G.items = shuf(G, V.ITEMS.slice()); G.arts = shuf(G, V.ARTS.slice()); G.s1 = shuf(G, V.S1.slice()); G.s2 = shuf(G, V.S2.slice()); G.guards = shuf(G, V.GUARDS.slice());
    var idols = shuf(G, V.IDOLS.slice()), open2 = np === 4 ? [0, 1, 2, 3, 4] : np === 3 ? shuf(G, [0, 1, 2, 3, 4]).slice(0, 2) : [];   // the second space of a camp: all with 4, two with 3, none with 2
    V.CAMP.forEach(function (c, k) { G.sites.push({ id: c.id, lvl: 0, cost: c.cost.slice(), tile: c.id, occ: -1, o2: open2.indexOf(k) >= 0 ? -1 : null, guard: null, idol: null, idol2: null }); });
    V.bd(G).SLOT1.forEach(function (c) { G.sites.push({ id: 'l1-' + G.sites.length, lvl: 1, cost: c.slice(), tile: null, occ: -1, o2: null, guard: null, idol: idols.pop(), idol2: null }); });
    V.bd(G).SLOT2.forEach(function (c) { G.sites.push({ id: 'l2-' + G.sites.length, lvl: 2, cost: c.slice(), tile: null, occ: -1, o2: null, guard: null, idol: idols.pop(), idol2: idols.pop() }); });
    var help = shuf(G, V.HELPERS.slice()); G.gone = []; G.seven = []; G.rescue = G.side === 2 ? help.splice(0, tn) : []; var h3 = G.side === 2 ? 3 : 4; G.helpers = [help.slice(0, h3), help.slice(h3, 2 * h3), help.slice(2 * h3)];   // second side: the lost explorers wait on step 4
    var T = shuf(G, V.TILES.map(function (x, k) { return k; })); G.tstack = T.splice(0, tn);
    for (r = 1; r < V.TOP; r++) V.bd(G).TRACK[r].sp.forEach(function (sp, n) { if (sp.tile && np >= sp.tile) G.tiles[r + '.' + n] = T.pop(); });
    if (G.side === 2) G.seven = T.splice(0, np > 2 ? 3 : 2);
    for (r = 0; r < V.ROW; r++) G.row.push(null);
    refillRow(G);
    if (o.solo) { G.p[0].res.coin = 1; G.p[0].res.compass = 1; G.rival = { name: o.rivalName || 'Rival crew', lvl: o.rivalLevel == null ? 'normal' : o.rivalLevel, vp: 0, row: 0, rs: 0, idols: [], deck: [], played: [], bold: [] }; var act = shuf(G, ['rv-scout', 'rv-study', 'rv-hunt', 'rv-buyi', 'rv-buya']); G.rival.bold = act.slice(0, V.RIVAL_BOLD[G.rival.lvl] == null ? +G.rival.lvl || 0 : V.RIVAL_BOLD[G.rival.lvl]); }
    applyTwist(G, o.twist);
    G.p.forEach(function (p) { draw(G, p, V.HAND); });
    if (G.rival) { rivalDeal(G); rivalTurn(G); }   /* the rival crew starts every round */
    log(G, -1, 'Round 1 begins.');
    return G;
  }
  // rules of one stop (only ever passed in by the journey). Every one holds for everybody at the table
  function applyTwist(G, t) {
    if (!t) return; var n = t.param || 1;
    if (t.id === 'purse') G.p.forEach(function (p) { gain(p, t.goods); });
    if (t.id === 'woken') G.sites.filter(function (s) { return s.lvl === 1; }).slice(0, n).forEach(function (x) { x.tile = G.s1.pop(); x.guard = G.guards.pop(); x.idol = null; });
    if (t.id === 'storm') G.planeCost = 2 + n;
    if (t.id === 'noplane') G.planeCost = 99;
    if (t.id === 'dread') G.p.forEach(function (p, i) { for (var k = 0; k < n; k++) takeDread(G, i, 'deck'); shuf(G, p.deck); });
    if (t.id === 'idols') { var deep = G.sites.filter(function (x) { return x.idol2; }); G.p.forEach(function (p, i) { p.idols.push({ id: deep[i].idol2, used: false }); deep[i].idol2 = null; }); }   // out of the deep ruins, so no idol is there twice
    if (t.id === 'head') G.p.forEach(function (p) { p.glass = n; });
  }
  // what a stop of the journey hands to newGame. s = its setup in campaign.json, plus skill = the rivals' step on the ladder in ai.js
  function stopGame(def) {
    var s = def.setup, o = { np: s.players || 2, side: s.side, rounds: s.rounds, twist: def.twist, seats: [{ name: 'You' }] };
    s.rivals.forEach(function (r) { o.seats.push({ name: r.name, style: r.style, ai: s.skill }); });
    return o;
  }
  // the card row: items first, the last item stands beside the moon marker, then the artifacts. A gap closes towards the marker, the new card comes in at the far end.
  function nItems(G) { return Math.max(1, V.ROW - G.round); }
  function refillRow(G) {
    var n = nItems(G), it = [], ar = []; G.row.forEach(function (id) { if (id) (card(id).t === 'item' ? it : ar).push(id); });
    while (it.length < n && G.items.length) it.unshift(G.items.pop()); while (ar.length < V.ROW - n && G.arts.length) ar.push(G.arts.pop());
    while (it.length < n) it.unshift(null); while (ar.length < V.ROW - n) ar.push(null); G.row = it.concat(ar);
  }
  function draw(G, p, n) { var got = 0; while (got < n && p.deck.length) { p.hand.push(p.deck.shift()); got++; } return got; }   // no reshuffle inside a round
  // ------------------------------------------------------------ helpers
  function loose(p) { return p.idols.filter(function (d) { return !d.used; }).length; }   // idols that are not in a shrine: only these can be a price
  function has(p, cost) { for (var k in cost) if ((k === 'idol' ? loose(p) : p.res[k] || 0) < cost[k]) return false; return true; }
  function pay(p, cost) { for (var k in cost) if (k !== 'idol') p.res[k] -= cost[k]; else for (var n = cost[k]; n > 0; n--) p.idols.splice(p.idols.findIndex(function (d) { return !d.used; }), 1); }
  function gain(p, g) { for (var k in g) p.res[k] = (p.res[k] || 0) + g[k]; }
  function card(id) { return V.CARDS[id]; }
  function cardCost(id, off) { var c = card(id), n = Math.max(0, c.cost - (off || 0)); return c.t === 'item' ? { coin: n } : { compass: n }; }
  function less(cost, off) { var o = {}; for (var k in cost) o[k] = Math.max(0, cost[k] - ((off && off[k]) || 0)); return o; }
  var CAN = { boot: { boot: 1, car: 1, ship: 1, plane: 1 }, car: { car: 1, plane: 1 }, ship: { ship: 1, plane: 1 }, plane: { plane: 1 } };   // which trip signs pay a need
  var CVAL = {}; Object.keys(V.CARDS).forEach(function (id) { var c = V.CARDS[id]; CVAL[id] = c.t === 'fear' ? 0 : c.t === 'basic' ? 1 : c.t === 'art' ? 1.2 : 1.4 + c.cost * 0.45; });
  function trOf(p, id) { var t = card(id).tr; return p.wild ? t.map(function () { return 'plane'; }) : t; }   // the signs of a card in this hand: all Planes in the round of the cloak
  // off = signs an effect brings for this one trip.
  // cheapest way to pay trip signs: signs ready this turn, then hand cards (one card may carry two signs), then a hired Plane. {cards, coins, trav} or null. keep = coins that must stay
  function payPlan(G, s, need, keep, off) {
    var p = G.p[s], best = null, ready = p.wild ? p.trav.map(function () { return 'plane'; }) : p.trav, order = need.slice().sort(function (a, b) { return 'plane ship car boot'.indexOf(a) - 'plane ship car boot'.indexOf(b); });
    (function go(k, cards, used, trav, coins, cost, spare) {
      if (best && cost >= best.cost) return; if (k === order.length) { best = { cards: cards, coins: coins, trav: trav, cost: cost }; return; } var w = CAN[order[k]], i, j;
      for (i = 0; i < spare.length; i++) if (w[spare[i]]) return go(k + 1, cards, used, trav, coins, cost, spare.slice(0, i).concat(spare.slice(i + 1)));
      for (i = 0; i < p.trav.length; i++) if (w[ready[i]] && trav.indexOf(i) < 0) go(k + 1, cards, used, trav.concat(i), coins, cost + (ready[i] === order[k] ? 0.01 : 0.02), spare);
      for (i = 0; i < p.hand.length; i++) { if (used[i]) continue; var tr = trOf(p, p.hand[i]); for (j = 0; j < tr.length; j++) if (w[tr[j]]) { var u = used.slice(); u[i] = 1; go(k + 1, cards.concat(i), u, trav, coins, cost + CVAL[p.hand[i]] + (tr[j] === order[k] ? 0 : 0.1) + tr.length * 0.02, tr.slice(0, j).concat(tr.slice(j + 1))); break; } }
      if (p.res.coin - coins - (keep || 0) >= G.planeCost) go(k + 1, cards, used, trav, coins + G.planeCost, cost + G.planeCost * 0.95, spare);
    })(0, [], [], [], 0, 0, off || []);
    return best;
  }
  // the player's own choice of cards for a trip: legal when the signs cover the need
  function planOf(G, s, need, own, keep, off) {
    if (!own) return payPlan(G, s, need, keep, off); var p = G.p[s], H = { p: [], planeCost: G.planeCost }, q = own.cards || []; if (q.some(function (i, k) { return !p.hand[i] || q.indexOf(i) !== k; }) || (own.coins || 0) % G.planeCost || p.res.coin - (own.coins || 0) < (keep || 0)) return null;
    var pool = p.trav.slice(); q.forEach(function (i) { pool = pool.concat(trOf(p, p.hand[i])); }); for (var c = 0; c < (own.coins || 0) / G.planeCost; c++) pool.push('plane');
    H.p[s] = { hand: [], trav: pool, wild: p.wild, res: { coin: 0 } }; var ok = payPlan(H, s, need, 0, off); return ok ? { cards: q, coins: own.coins || 0, trav: ok.trav.filter(function (i) { return i < p.trav.length; }) } : null;
  }
  function spendTravel(G, s, plan) {
    var p = G.p[s]; plan.cards.slice().sort(function (a, b) { return b - a; }).forEach(function (i) { p.play.push(p.hand.splice(i, 1)[0]); });
    p.trav = p.trav.filter(function (x, i) { return plan.trav.indexOf(i) < 0; }); p.res.coin -= plan.coins;
  }
  function known(x) { return x.lvl === 0 || !!x.tile; }
  function freeSite(G, s, i) { var x = G.sites[i]; return !!x && known(x) && (x.occ === -1 || x.o2 === -1); }
  function digCost(x) { return x.occ !== -1 && x.o2 === -1 ? V.CAMP2 : x.cost; }   // the second space of a camp costs two Boots
  function mine(x, s) { return x.occ === s || x.o2 === s; }
  function canGuard(G, s, id) { var g = V.GUARD[id], p = G.p[s]; return has(p, g.cost) && (!g.use || p.hand.length > 0) && (!g.tr.length || !!payPlan(G, s, g.tr, g.cost.coin)); }
  // the stones a marker can step on next: [{n, cost, tile}]
  function steps(G, s, k) {
    var p = G.p[s], r = (k === 'g' ? p.glass : p.note) + 1, at = k === 'g' ? p.gs : p.ns; if (r > V.TOP || (k === 'n' && (r > p.glass || r >= V.TOP))) return [];
    return V.bd(G).TRACK[r].sp.map(function (x, n) { return { k: k, r: r, n: n, cost: x.c, from: x.from, tile: G.tiles[r + '.' + n] }; }).filter(function (x) { return x.from.indexOf(at) >= 0; });
  }
  // ------------------------------------------------------------ whose turn
  function actor(G) { if (G.phase !== 'play') return -1; if (G.q) return G.q.seat; return G.turn; }
  // ------------------------------------------------------------ legal moves
  function moves(G) {
    var s = actor(G); if (s < 0) return []; if (G.q) return answers(G, s); var p = G.p[s], out = [];
    p.guards.forEach(function (g, k) { if (!g.used && canOps(G, s, V.GUARD[g.id].boon)) out.push({ t: 'boon', k: k, free: true }); });
    if (p.idols.filter(function (d) { return d.used; }).length < V.SLOTS) p.idols.forEach(function (d, k) { if (!d.used) V.SHRINE.forEach(function (sh, j) { if (canOps(G, s, sh.ops)) out.push({ t: 'idol', k: k, sh: j, free: true }); }); });
    p.helpers.forEach(function (h, k) { if (h.used) return; var A = V.HELP[h.id]; if (canOps(G, s, h.gold ? A.g : A.s)) out.push(A.main ? { t: 'asst', k: k } : { t: 'asst', k: k, free: true }); });
    p.hand.forEach(function (id, i) { var c = card(id); if (c.t === 'fear' || (c.t === 'art' && p.res.tablet < 1)) return; out.push(c.free ? { t: 'play', i: i, free: true } : { t: 'play', i: i }); });
    if (p.ex > 0) G.sites.forEach(function (x, i) {
      if (known(x)) { if (freeSite(G, s, i) && payPlan(G, s, digCost(x))) out.push({ t: 'dig', s: i }); }
      else if (p.res.compass >= V.DISC[x.lvl] && (x.lvl === 1 ? G.s1 : G.s2).length && payPlan(G, s, x.cost)) out.push({ t: 'disc', s: i });
    });
    G.sites.forEach(function (x, i) { if (mine(x, s) && x.guard && canGuard(G, s, x.guard)) out.push({ t: 'beat', s: i }); });
    G.row.forEach(function (id, r) { if (id && has(p, cardCost(id))) out.push({ t: 'buy', r: r }); });
    ['g', 'n'].forEach(function (k) { steps(G, s, k).forEach(function (x) { if (has(p, x.cost)) out.push({ t: 'res', k: k, n: x.n }); }); });
    if (p.glass >= V.TOP) V.bd(G).TEMPLE.forEach(function (t, k) { if (G.temple[k] > 0 && has(p, t.cost)) out.push({ t: 'temple', k: k }); });
    out.push({ t: 'pass' });
    return out;
  }
  // a trip as a part of an effect (d.go = signs already paid, d.cp = compasses off a discovery): may this explorer go there?
  function mayGo(G, s, i, d) {
    var x = G.sites[i]; if (known(x)) return freeSite(G, s, i) && !!payPlan(G, s, digCost(x), 0, d.go);
    return G.p[s].res.compass >= V.DISC[x.lvl] - (d.cp || 0) && (x.lvl === 1 ? G.s1 : G.s2).length > 0 && !!payPlan(G, s, x.cost, 0, d.go);
  }
  function empty(x) { return x.occ === -1 && (x.o2 == null || x.o2 === -1); }
  function alone(x, s) { return [x.occ, x.o2].every(function (z) { return z == null || z === -1 || z === s; }); }
  function answers(G, s) {
    var q = G.q, p = G.p[s], out = [], a = function (v) { out.push({ t: 'ans', v: v }); }, each = function (fn) { G.sites.forEach(function (x, i) { if (fn(x, i)) a(i); }); };
    switch (q.h) {
      case 'exile': p.hand.forEach(function (id, i) { a({ z: 'hand', i: i }); }); p.play.forEach(function (id, i) { a({ z: 'play', i: i }); }); if (p.fearTiles) a({ z: 'tile', i: 0 }); a(null); break;
      case 'use': p.hand.forEach(function (id, i) { a(i); }); if (!q.d.must) a(null); break;
      case 'or': q.d.opts.forEach(function (o, i) { if (canOps(G, s, o)) a(i); }); a(null); break;
      case 'buy': G.row.forEach(function (id, r) { if (id && (q.d.k === 'i') === (card(id).t === 'item') && has(p, cardCost(id, q.d.o))) a(r); }); if (q.d.top && has(p, cardCost(q.d.top, q.d.o))) a('top'); a(null); break;
      case 'site': each(function (x, i) { return freeSite(G, s, i) && (q.d.l == null || x.lvl <= q.d.l); }); a(null); break;
      case 'go': each(function (x, i) { return mayGo(G, s, i, q.d); }); a(null); break;
      case 'own': each(function (x) { return mine(x, s) && (x.lvl < 2 || p.res.compass >= q.d.cost); }); a(null); break;
      case 'gfrom': each(function (x) { return x.guard && mine(x, s); }); a(null); break;
      case 'gto': each(function (x) { return x.lvl < 2 && known(x) && !x.guard && empty(x); }); a(null); break;
      case 'home': each(function (x) { return mine(x, s); }); break;
      case 'keep': p.hand.forEach(function (id, i) { if (q.d.k.indexOf(i) < 0) a(i); }); a(null); break;
      case 'mate': p.helpers.forEach(function (h, k) { a(k); }); a(null); break;
      case 'swap': G.helpers.forEach(function (L, k) { if (L.length) a(k); }); a(null); break;
      case 'from': each(function (x, i) { return mine(x, s); }); a(null); break;
      case 'to': each(function (x, i) { return x.lvl <= q.d.l && i !== q.d.a && freeSite(G, s, i); }); a(null); break;
      case 'act': each(function (x, i) { return known(x) && x.lvl === (q.d.l || 0) && (!q.d.un || empty(x)) && q.d.no.indexOf(i) < 0; }); a(null); break;
      case 'beat': each(function (x, i) { return x.guard && (q.d.any ? alone(x, s) : mine(x, s)); }); a(null); break;
      case 'step': ['g', 'n'].forEach(function (k) { if (q.d.r && k !== q.d.r) return; steps(G, s, k).forEach(function (x) { if (q.d.r || has(p, less(x.cost, q.d.off))) a({ k: k, n: x.n }); }); });
        if (!q.d.r && p.glass >= V.TOP) V.bd(G).TEMPLE.forEach(function (t, k) { if (G.temple[k] > 0 && has(p, less(t.cost, q.d.off))) a({ t: k }); }); a(null); break;
      case 'hire': case 'skill': G.helpers.forEach(function (L, k) { if (L.length && (q.h === 'hire' || canOps(G, s, V.HELP[L[0]][q.d.l]))) a(k); }); if (q.h === 'skill') a(null); break;
      case 'up': p.helpers.forEach(function (h, k) { if (!h.gold) a(k); }); break;
      case 'wake': p.helpers.forEach(function (h, k) { if (h.used) a(k); }); break;
      case 'tile': G[q.d.from || 'tstack'].forEach(function (t, k) { a(k); }); break;
      case 'rescue': G.rescue.forEach(function (t, k) { a(k); }); break;
      case 'look': case 'back': seen(p, q.d).forEach(function (t, k) { a(k); }); if (q.h === 'back') a(null); break;
      case 'dug': pile(G).forEach(a); a(null); break;
    }
    return out;
  }
  function canOps(G, s, ops) { var need = {}; for (var i = 0; i < ops.length; i++) { var o = ops[i]; if (o.p) for (var k in o.p) need[k] = (need[k] || 0) + o.p[k]; if (o.sw && !G.p[s].helpers.length) return false; if (o.pt && !payPlan(G, s, o.pt)) return false; if (o.b && !(o.top && stackOf(G, o.b).length) && !G.row.some(function (id) { return id && (o.b === 'i') === (card(id).t === 'item') && has(G.p[s], cardCost(id, o.o)); })) return false; if (o.or && !o.or.some(function (x) { return canOps(G, s, x); })) return false; } return has(G.p[s], need); }
  function stackOf(G, b) { return b === 'i' ? G.items : G.arts; }
  // the cards of my own deck I am looking at (they stay in the deck until I have chosen), and every item that was dropped so far
  function seen(p, d) { return d.low ? p.deck.slice(-d.n) : p.deck.slice(0, d.n); }
  function pile(G) { return [].concat.apply(G.gone || [], G.p.map(function (p) { return p.exiled; })).filter(function (id) { return card(id).t === 'item'; }); }
  // ------------------------------------------------------------ effects
  // run ops for seat s; stops at the first op that needs a choice (G.q). main = this is the turn's main action (the turn ends when the ops are done)
  function runOps(G, s, ops, main) {
    var p = G.p[s];
    for (var i = 0; i < ops.length; i++) {
      var o = ops[i], rest = ops.slice(i + 1), ask = function (h, d, min) { G.q = { h: h, seat: s, ops: rest, main: main, d: d || {} }; if (answers(G, s).length >= (min || 2)) return true; G.q = null; return false; };
      if (o.per) { var n0 = Math.min(o.max, o.per === 'idol' ? p.idols.length : o.per === 'out' ? V.EXPL - p.ex : p.guards.length + G.sites.filter(function (x) { return x.guard && mine(x, s); }).length), g0 = {}; for (var k0 in o.g) g0[k0] = o.g[k0] * n0; if (n0) { gain(p, g0); log(G, s, nm(G, s) + ' gains ' + V.resText(g0) + '.', { k: 'gain', g: g0 }); } }
      else if (o.g) { gain(p, o.g); log(G, s, nm(G, s) + ' gains ' + V.resText(o.g) + '.', { k: 'gain', g: o.g }); }
      else if (o.p) { if (!has(p, o.p)) break; pay(p, o.p); }
      else if (o.pt) { var pl = payPlan(G, s, o.pt); if (!pl) break; spendTravel(G, s, pl); }
      else if (o.d || (o.look === 1)) { var n = 0; if (o.d) n = draw(G, p, o.d); else if (p.deck.length) { p.hand.push(o.low ? p.deck.pop() : p.deck.shift()); n = 1; } log(G, s, nm(G, s) + ' draws ' + n + ' card' + (n === 1 ? '' : 's') + '.', { k: 'draw', n: n }); }
      else if (o.x) { if (ask('exile')) return; }
      else if (o.u) { if (ask('use', { to: o.u, must: o.must }, o.must ? 1 : 2)) return; }
      else if (o.tv) { p.trav = p.trav.concat(o.tv); log(G, s, nm(G, s) + ' has a ' + V.TNAME[o.tv[0]] + ' ready for this turn.', { k: 'trav', tr: o.tv }); }
      else if (o.r) { var st1 = steps(G, s, o.r); if (st1.length === 1) return step(G, s, o.r, st1[0].n, rest, main); if (ask('step', { r: o.r })) return; }
      else if (o.rd) { if (ask('step', { off: o.rd })) return; }
      else if (o.two) { G.q = { h: 'or', seat: s, ops: rest, main: main, d: { opts: o.two, two: true } }; return; }
      else if (o.or) { if (ask('or', { opts: o.or, may: o.may })) return; }
      else if (o.go) { if (p.ex > 0 && ask('go', { go: o.go, cp: o.cp || 0 })) return; }
      else if (o.own) { if (ask('own', { cost: o.own })) return; }
      else if (o.end) { if (rest.length) return runOps(G, s, rest.concat([o]), main); if (!main) G.turns++; if (G.round >= G.rounds || !p.hand.length) return leave(G, s, []); G.q = { h: 'keep', seat: s, ops: [], main: main, d: { k: [] } }; return; }
      else if (o.bk) { var out = G.sites.map(function (x, j) { return mine(x, s) ? j : -1; }).filter(function (j) { return j >= 0; }); if (out.length > 1) { ask('home', {}); return; } if (out.length) comeHome(G, s, out[0]); }
      else if (o.wild) { p.wild = true; log(G, s, nm(G, s) + '\'s trip signs are all Planes this round.', { k: 'wild' }); }
      else if (o.brave) { p.brave = true; log(G, s, nm(G, s) + ' takes no Dread from guardians this round.', { k: 'brave' }); }
      else if (o.cr) { var gs = G.sites.map(function (x, j) { return x.guard && mine(x, s) ? j : -1; }).filter(function (j) { return j >= 0; }); if (gs.length > 1) { if (ask('gfrom')) return; } else if (gs.length && ask('gto', { a: gs[0] })) return; }
      else if (o.off) { for (var z = p.idols.length - 1; z >= 0; z--) if (p.idols[z].used) { p.idols[z] = { id: p.idols[z].id, used: false }; log(G, s, nm(G, s) + ' takes the ' + V.IDOL[p.idols[z].id].name + ' out of its shrine.', { k: 'unshrine' }); break; } }   // the last filled shrine, the one worth most, is empty again
      else if (o.sw) { if (p.helpers.length > 1) { if (ask('mate')) return; } else if (p.helpers.length && ask('swap', { a: 0 })) return; }
      else if (o.on != null) return useSite(G, s, o.on, rest, main, ' digs again at ');
      else if (o.bt != null) { beatIt(G, s, o.bt); }
      else if (o.b) { var st = stackOf(G, o.b), top = o.top && st.length ? st[st.length - 1] : null; if (top) log(G, s, card(top).name + ' lies on top of the stack.', { k: 'top', card: top }); if (ask('buy', { k: o.b, o: o.o, top: top, to: o.to }, top ? 1 : 2)) return; }
      else if (o.res) { if (p.helpers.length < 2 && ask('rescue', {}, 1)) return; }
      else if (o.fear) { var ft = takeDread(G, s, 'play'); log(G, s, nm(G, s) + ' takes a ' + (ft ? 'fear tile (-2)' : 'Dread card') + '.', { k: 'fear' }); }
      else if (o.look) { if (ask('look', { n: Math.min(o.look, p.deck.length), low: !!o.low, back: !!o.back }, 1)) return; }
      else if (o.peek) { var S0 = o.peek === 2 ? G.s2 : G.s1, tl = S0.pop(); if (tl) { S0.unshift(tl); log(G, s, nm(G, s) + ' turns up ' + V.SITE[tl].name + '.', { k: 'peek', tile: tl }); return runOps(G, s, V.siteOps(V.SITE[tl]).concat(rest), main); } }
      else if (o.dug) { var li = nItems(G) - 1; if (G.row[li]) { G.gone.push(G.row[li]); G.row[li] = null; refillRow(G); } if (ask('dug')) return; }
      else if (o.fd) { if (p.ex > 0 && ask('site', { l: o.l, tw: o.tw })) return; }
      else if (o.mv != null) { var on = G.sites.map(function (x, j) { return mine(x, s) ? j : -1; }).filter(function (j) { return j >= 0; }); if (on.length > 1) { if (ask('from', { l: o.mv })) return; } else if (on.length && ask('to', { l: o.mv, a: on[0] })) return; }
      else if (o.act) { if (ask('act', { n: o.act, no: o.no || [], l: o.l || 0, un: o.un })) return; }
      else if (o.beat) { if (ask('beat', { any: o.any })) return; }
      else if (o.as) { if (p.helpers.length < 2 && ask('hire', {}, 1)) return; }
      else if (o.up) { if (ask('up', {}, 1)) return; }
      else if (o.rf) { if (o.rf > 1) rest = [{ rf: o.rf - 1 }].concat(rest); if (ask('wake', {}, 1)) return; }
      else if (o.use) { if (ask('skill', { l: o.use })) return; }
      else if (o.tile) { if (ask('tile', { from: o.from }, 1)) return; }
      else if (o.ex) { var at = p.play.lastIndexOf(o.id); if (at >= 0) p.exiled.push(p.play.splice(at, 1)[0]); }
      else if (o.dig != null) { digSite(G, s, o.dig, rest, main); return; }
      else if (o.wake != null) { var y = G.sites[o.wake]; if (G.guards.length) { y.guard = G.guards.pop(); log(G, s, V.GUARD[y.guard].name + ' wakes at ' + V.SITE[y.tile].name + '!', { k: 'guardian', site: o.wake, guard: y.guard }); } }
    }
    G.q = null; if (main) endTurn(G);
  }
  // both markers: the extra for the first on this stone, then the step's own effect
  function step(G, s, k, n, rest, main) {
    var p = G.p[s], r = (k === 'g' ? p.glass : p.note) + 1, key = r + '.' + n, ops = [], t = G.tiles[key], what = k === 'g' ? 'magnifier' : 'notebook';
    if (k === 'g') { p.glass = r; p.gs = n; } else { p.note = r; p.ns = n; }
    log(G, s, nm(G, s) + '\'s ' + what + ' climbs to ' + (r === V.TOP ? 'the temple' : 'step ' + r) + '.', { k: 'research', row: r, what: what });
    if (r === V.TOP) { G.templeOrder.push(s); ops = [{ tile: 1 }]; }
    else { if (t != null) { delete G.tiles[key]; ops = ops.concat(V.TILES[t]); log(G, s, nm(G, s) + ' is first on this stone: ' + V.opText(V.TILES[t]) + '.', { k: 'first', row: r }); } if (r === 7 && G.side === 2) ops.push({ tile: 1, from: 'seven' }); ops = ops.concat(V.bd(G).TRACK[r][k]); }
    runOps(G, s, ops.concat(rest || []), main);
  }
  function comeHome(G, s, i) { var x = G.sites[i]; if (x.occ === s) x.occ = -1; else x.o2 = -1; G.p[s].ex++; log(G, s, nm(G, s) + '\'s explorer comes home from ' + V.SITE[x.tile].name + '.', { k: 'home', site: i }); }
  // out for the round: cards named in keep stay in the hand, the others go to the play area
  function leave(G, s, keep) {
    var p = G.p[s]; p.passed = true; p.hand.forEach(function (id, i) { if (keep.indexOf(i) < 0) p.play.push(id); }); p.hand = p.hand.filter(function (id, i) { return keep.indexOf(i) >= 0; });
    log(G, s, nm(G, s) + ' passes.', { k: 'pass' }); endTurn(G, true);
  }
  // pay the compasses, take the idol and its gift, the place and what it does, then the guardian wakes
  function discover(G, s, i, cp, rest, main) {
    var x = G.sites[i], p = G.p[s]; p.res.compass -= Math.max(0, V.DISC[x.lvl] - (cp || 0));
    x.tile = (x.lvl === 1 ? G.s1 : G.s2).pop(); p.found++; log(G, s, nm(G, s) + ' discovers ' + V.SITE[x.tile].name + '!', { k: 'discover', site: i, tile: x.tile });
    var gift = []; if (x.idol) { p.idols.push({ id: x.idol, used: false }); gift = V.IDOL[x.idol].gift; log(G, s, nm(G, s) + ' finds the ' + V.IDOL[x.idol].name + '.', { k: 'idolfind', idol: x.idol }); }
    if (x.idol2) { p.idols.push({ id: x.idol2, used: false }); log(G, s, nm(G, s) + ' finds a second idol, the ' + V.IDOL[x.idol2].name + '.', { k: 'idolfind2', idol: x.idol2 }); } x.idol = x.idol2 = null;
    runOps(G, s, gift.concat([{ dig: i }, { wake: i }], rest || []), main);
  }
  function digSite(G, s, i, rest, main) {
    var x = G.sites[i], p = G.p[s]; if (x.occ === -1) x.occ = s; else x.o2 = s; p.ex--; useSite(G, s, i, rest, main, ' digs at ');
  }
  function useSite(G, s, i, rest, main, verb) {
    var site = V.SITE[G.sites[i].tile], plain = !site.use && !site.alt; if (plain) gain(G.p[s], site.rew);
    log(G, s, nm(G, s) + verb + site.name + (plain ? ': +' + V.resText(site.rew) + '.' : '.'), { k: 'dig', site: i, g: plain ? site.rew : null });
    runOps(G, s, (plain ? site.more : V.siteOps(site)).concat(rest || []), main);
  }
  function beatIt(G, s, i) { var x = G.sites[i], p = G.p[s]; p.guards.push({ id: x.guard, used: false }); log(G, s, nm(G, s) + ' beats ' + V.GUARD[x.guard].name + '! +' + V.GUARD_VP + ' points and a gift.', { k: 'beat', site: i, guard: x.guard }); x.guard = null; }
  function takeCard(G, s, r, off, rest, main, kind, to) {
    var p = G.p[s], id = r === 'top' ? stackOf(G, kind).pop() : G.row[r], c = card(id); pay(p, cardCost(id, off)); if (r !== 'top') G.row[r] = null; refillRow(G);
    if (c.t === 'item') { if (to === 'hand') p.hand.push(id); else if (to) p.deck.unshift(id); else p.deck.push(id); log(G, s, nm(G, s) + (off >= 9 ? ' takes ' : ' buys ') + c.name + (to === 'hand' ? ' into the hand.' : to ? ' (on top of the deck).' : ' (under the deck).'), { k: 'buy', card: id }); runOps(G, s, rest || [], main); }
    else { p.play.push(id); log(G, s, nm(G, s) + ' takes the artifact ' + c.name + ' and uses it at once.', { k: 'buy', card: id }); runOps(G, s, (c.ops[0].p || c.ops[0].fear ? [{ or: [c.ops], may: id }] : c.ops).concat(rest || []), main); }   // a use that costs something is offered, not forced
  }
  // ------------------------------------------------------------ apply
  function apply(G, m) {
    var s = actor(G); if (s < 0) return { ok: false, err: 'game over' };
    if (!G.mute && !moves(G).some(function (x) { return same(x, m); })) return { ok: false, err: 'illegal move ' + JSON.stringify(m) };
    var p = G.p[s], x, plan, no = { ok: false, err: 'cannot pay ' + JSON.stringify(m) }; G.ev = [];
    if (m.t === 'ans') { if (G.q.h === 'go' && m.v != null && m.pay && !planOf(G, s, known(G.sites[m.v]) ? digCost(G.sites[m.v]) : G.sites[m.v].cost, m.pay, 0, G.q.d.go)) return no; answer(G, s, m.v === undefined ? null : m.v, m.pay); return { ok: true }; }
    if (m.t === 'boon') { var g = p.guards[m.k] = { id: p.guards[m.k].id, used: true }; log(G, s, nm(G, s) + ' uses the gift of ' + V.GUARD[g.id].name + '.', { k: 'boon' }); runOps(G, s, V.GUARD[g.id].boon, false); return { ok: true }; }
    if (m.t === 'idol') { var d = p.idols[m.k] = { id: p.idols[m.k].id, used: true }, sh = V.SHRINE[m.sh]; log(G, s, nm(G, s) + ' sets the ' + V.IDOL[d.id].name + ' in a shrine: ' + sh.text + '.', { k: 'idol' }); runOps(G, s, sh.ops, false); return { ok: true }; }
    if (m.t === 'asst') { var h = p.helpers[m.k] = { id: p.helpers[m.k].id, gold: p.helpers[m.k].gold, used: true }, A = V.HELP[h.id]; if (A.main) G.turns++; log(G, s, A.name + ' the ' + A.job + ' helps ' + nm(G, s) + '.', { k: 'help' }); runOps(G, s, h.gold ? A.g : A.s, A.main); return { ok: true }; }
    if (m.t === 'play') {
      var id = p.hand.splice(m.i, 1)[0], c = card(id); p.play.push(id); if (c.t === 'art') p.res.tablet--; if (!c.free) G.turns++;
      log(G, s, nm(G, s) + ' plays ' + c.name + (c.t === 'art' ? ' (1 tablet)' : '') + '.', { k: 'play', card: id });
      runOps(G, s, c.ops[0] && c.ops[0].ex ? [{ ex: 1, id: id }].concat(c.ops.slice(1)) : c.ops, !c.free); return { ok: true };
    }
    if (m.t === 'dig') { x = G.sites[m.s]; plan = planOf(G, s, digCost(x), m.pay); if (!plan) return no; G.turns++; spendTravel(G, s, plan); digSite(G, s, m.s, [], true); return { ok: true }; }
    if (m.t === 'disc') {
      x = G.sites[m.s]; plan = planOf(G, s, x.cost, m.pay); if (!plan) return no; G.turns++; spendTravel(G, s, plan); discover(G, s, m.s, 0, [], true); return { ok: true };
    }
    if (m.t === 'beat') { x = G.sites[m.s]; var gd = V.GUARD[x.guard]; plan = gd.tr.length ? planOf(G, s, gd.tr, m.pay, gd.cost.coin) : null; if (gd.tr.length && !plan) return no; G.turns++; if (plan) spendTravel(G, s, plan); pay(p, gd.cost); runOps(G, s, gd.use ? [{ u: [{ bt: m.s }], must: 1 }] : [{ bt: m.s }], true); return { ok: true }; }
    G.turns++;
    if (m.t === 'pass') {   // cards left in hand: keep the ones named, the others go to the play area
      leave(G, s, m.keep || []); return { ok: true };
    }
    if (m.t === 'buy') { takeCard(G, s, m.r, 0, [], true); return { ok: true }; }
    if (m.t === 'res') { pay(p, V.bd(G).TRACK[(m.k === 'g' ? p.glass : p.note) + 1].sp[m.n].c); step(G, s, m.k, m.n, [], true); return { ok: true }; }
    if (m.t === 'temple') { takeTile(G, s, m.k); endTurn(G); return { ok: true }; }
    return { ok: false, err: 'unknown move' };
  }
  function takeTile(G, s, k, off) { var t = V.bd(G).TEMPLE[k], p = G.p[s]; pay(p, less(t.cost, off)); G.temple[k]--; p.temple.push(t.vp); log(G, s, nm(G, s) + ' takes a temple tile worth ' + t.vp + '.', { k: 'temple', vp: t.vp }); }
  function answer(G, s, v, own) {
    var q = G.q, p = G.p[s], rest = q.ops, main = q.main, d = q.d, x; G.q = null; if (v === null && q.h !== 'back' && q.h !== 'keep') return runOps(G, s, rest, main);
    switch (q.h) {
      case 'exile': if (v.z === 'tile') { p.fearTiles--; log(G, s, nm(G, s) + ' gets rid of a fear tile.', { k: 'exile' }); break; }
        var id = p[v.z].splice(v.i, 1)[0]; if (id === 'dread') G.dread++; else p.exiled.push(id); log(G, s, nm(G, s) + ' drops ' + card(id).name + ' for good.', { k: 'exile', card: id }); break;
      case 'use': p.play.push(p.hand.splice(v, 1)[0]); return runOps(G, s, d.to.concat(rest), main);
      case 'or': return runOps(G, s, d.opts[v].concat(d.two ? [{ or: d.opts.filter(function (o, i) { return i !== v; }) }] : [], rest), main);
      case 'buy': return takeCard(G, s, v, d.o, rest, main, d.k, d.to);
      case 'site': return digSite(G, s, v, (d.tw ? [{ on: v }] : []).concat(rest), main);
      case 'go': x = G.sites[v]; spendTravel(G, s, planOf(G, s, known(x) ? digCost(x) : x.cost, own, 0, d.go)); return known(x) ? digSite(G, s, v, rest, main) : discover(G, s, v, d.cp, rest, main);
      case 'own': x = G.sites[v]; if (x.lvl === 2) pay(p, { compass: d.cost }); return useSite(G, s, v, rest, main, ' uses ');
      case 'gfrom': G.q = { h: 'gto', seat: s, ops: rest, main: main, d: { a: v } }; if (answers(G, s).length < 2) { G.q = null; break; } return;
      case 'gto': x = G.sites[d.a]; var gm = x.guard; x.guard = null; G.sites[v].guard = gm; log(G, s, V.GUARD[gm].name + ' moves to ' + V.SITE[G.sites[v].tile].name + '.', { k: 'gmove', site: v, guard: gm }); return useSite(G, s, v, rest, main, ' uses ');
      case 'home': comeHome(G, s, v); break;
      case 'keep': if (v === null) return leave(G, s, d.k); var ks = d.k.concat(v); if (ks.length === p.hand.length) return leave(G, s, ks); G.q = { h: 'keep', seat: s, ops: rest, main: main, d: { k: ks } }; return;   // never change d: the look-ahead shares it
      case 'mate': G.q = { h: 'swap', seat: s, ops: rest, main: main, d: { a: v } }; if (answers(G, s).length < 2) { G.q = null; break; } return;
      case 'swap': var od = p.helpers[d.a], nw = G.helpers[v].shift(); G.helpers[v].unshift(od.id); p.helpers[d.a] = { id: nw, gold: od.gold, used: false }; log(G, s, V.HELP[nw].name + ' the ' + V.HELP[nw].job + ' takes the place of ' + V.HELP[od.id].name + '.', { k: 'hire', id: nw }); break;
      case 'from': G.q = { h: 'to', seat: s, ops: rest, main: main, d: { l: d.l, a: v } }; if (answers(G, s).length < 2) { G.q = null; break; } return;
      case 'to': x = G.sites[d.a]; if (x.occ === s) x.occ = -1; else x.o2 = -1; p.ex++; return digSite(G, s, v, rest, main);
      case 'act': return useSite(G, s, v, (d.n > 1 ? [{ act: d.n - 1, no: d.no.concat(v), l: d.l, un: d.un }] : []).concat(rest), main, ' takes the goods of ');
      case 'beat': beatIt(G, s, v); break;
      case 'step': if (v.t != null) { takeTile(G, s, v.t, d.off); break; } if (!d.r) pay(p, less(V.bd(G).TRACK[(v.k === 'g' ? p.glass : p.note) + 1].sp[v.n].c, d.off)); return step(G, s, v.k, v.n, rest, main);
      case 'hire': var hid = G.helpers[v].shift(); p.helpers.push({ id: hid, gold: false, used: false }); log(G, s, nm(G, s) + ' hires ' + V.HELP[hid].name + ' the ' + V.HELP[hid].job + '.', { k: 'hire', id: hid }); break;
      case 'skill': return runOps(G, s, V.HELP[G.helpers[v][0]][d.l].concat(rest), main);
      case 'up': p.helpers[v] = { id: p.helpers[v].id, gold: true, used: false }; log(G, s, nm(G, s) + ' trains ' + V.HELP[p.helpers[v].id].name + ' to gold.', { k: 'train', id: p.helpers[v].id }); break;
      case 'wake': p.helpers[v] = { id: p.helpers[v].id, gold: p.helpers[v].gold, used: false }; log(G, s, V.HELP[p.helpers[v].id].name + ' is ready again.', { k: 'wake' }); break;
      case 'rescue': var rid = G.rescue.splice(v, 1)[0]; p.helpers.push({ id: rid, gold: false, used: true }); log(G, s, nm(G, s) + ' rescues ' + V.HELP[rid].name + ' the ' + V.HELP[rid].job + '.', { k: 'hire', id: rid }); break;
      case 'look': var lk = seen(p, d), kp = lk.splice(v, 1)[0]; if (d.low) p.deck.splice(-d.n); else p.deck.splice(0, d.n); p.hand.push(kp); log(G, s, nm(G, s) + ' looks at ' + d.n + ' card' + (d.n > 1 ? 's' : '') + ' and keeps one.', { k: 'draw', n: 1 });
        if (d.back && lk.length) { p.deck = lk.concat(p.deck); G.q = { h: 'back', seat: s, ops: rest, main: main, d: { n: lk.length } }; return; } p.play = p.play.concat(lk); break;
      case 'back': var bk = p.deck.splice(0, d.n), one = v === null ? [] : bk.splice(v, 1); p.deck = one.concat(p.deck); p.play = p.play.concat(bk); break;
      case 'dug': [G.gone].concat(G.p.map(function (x) { return x.exiled; })).some(function (L) { var at = L.indexOf(v); if (at >= 0) L.splice(at, 1); return at >= 0; }); p.deck.push(v); log(G, s, nm(G, s) + ' takes back ' + card(v).name + ' (under the deck).', { k: 'buy', card: v }); break;
      case 'tile': var t = G[d.from || 'tstack'].splice(v, 1)[0]; log(G, s, nm(G, s) + ' picks an extra: ' + V.opText(V.TILES[t]) + '.'); return runOps(G, s, V.TILES[t].concat(rest), main);
    }
    runOps(G, s, rest, main);
  }
  function same(a, b) { if (a.t !== b.t) return false; if (a.t === 'ans') return JSON.stringify(a.v) === JSON.stringify(b.v === undefined ? null : b.v); for (var i = 0, K = ['i', 's', 'r', 'k', 'sh', 'n']; i < 6; i++) if (a[K[i]] !== undefined && a[K[i]] !== b[K[i]]) return false; return true; }
  // ------------------------------------------------------------ turn / round flow
  function endTurn(G, passed) {
    var cur = G.turn; G.p[cur].trav = [];
    if (G.rival) { if (!passed) rivalTurn(G); else while (G.rival.deck.length) rivalTurn(G); }   /* after you pass the rival crew plays out its tiles */
    if (G.p.every(function (p) { return p.passed; })) return endRound(G);
    for (var k = 1; k <= G.np; k++) { var n = (cur + k) % G.np; if (!G.p[n].passed) { G.turn = n; return; } }
  }
  function endRound(G) {
    G.sites.forEach(function (x) { ['occ', 'o2'].forEach(function (z) { var s = x[z]; if (s != null && s >= 0) { if (x.guard && !G.p[s].brave) { var tile = takeDread(G, s, 'play'); log(G, s, nm(G, s) + ' flees ' + V.GUARD[x.guard].name + (tile ? ' and takes a fear tile (-2): no Dread cards left.' : ' and takes a Dread card.'), { k: 'fear' }); } G.p[s].ex++; } if (s != null) x[z] = -1; }); });
    G.p.forEach(function (p) { p.deck = p.deck.concat(shuf(G, p.play)); p.play = []; p.passed = false; p.wild = p.brave = false; p.helpers = p.helpers.map(function (h) { return { id: h.id, gold: h.gold, used: false }; }); });   // the play area is shuffled and put under the deck (items bought this round stay above it)
    if (G.round >= G.rounds) return endGame(G);
    var n = nItems(G); [n - 1, n].forEach(function (z) { if (z < V.ROW && G.row[z]) { G.gone.push(G.row[z]); G.row[z] = null; } });   // the two cards beside the moon marker leave
    G.round++; refillRow(G);
    G.p.forEach(function (p) { draw(G, p, Math.max(0, V.HAND - p.hand.length)); });
    G.first = (G.first + 1) % G.np; G.turn = G.first;
    if (G.rival) { rivalDeal(G); rivalTurn(G); }
    log(G, -1, 'Round ' + G.round + ' begins.', { k: 'round', round: G.round });
  }
  // a Dread card from the supply; when it is empty, a fear tile (-2 points) instead. Returns true for a tile.
  function takeDread(G, s, where) { var p = G.p[s]; if (G.dread > 0) { G.dread--; p[where].push('dread'); return false; } if (tilesOut(G) < V.FEAR_TILES) p.fearTiles++; return true; }
  function tilesOut(G) { return G.p.reduce(function (a, p) { return a + p.fearTiles; }, 0); }
  function endGame(G) {
    G.phase = 'over'; var all = G.p.map(function (p, i) { return score(G, i).total; }); if (G.rival) all.push(rivalScore(G));
    var best = Math.max.apply(null, all), win = []; all.forEach(function (v, i) { if (v === best) win.push(i); });
    if (win.length > 1) { var tb = win.map(function (i) { var t = G.templeOrder.indexOf(i >= G.np ? -2 : i); return (t >= 0 ? 1000 - t * 100 : 0) + (i >= G.np ? V.bd(G).GLASS_VP[G.rival.row] : score(G, i).research); }), m = Math.max.apply(null, tb); win = win.filter(function (i, k) { return tb[k] === m; }); }
    G.winner = win.length === 1 ? (win[0] === G.np ? -2 : win[0]) : -1;
    log(G, -1, 'The expedition ends. ' + (G.winner === -1 ? 'A tie!' : (G.winner === -2 ? G.rival.name : G.p[G.winner].name) + ' wins.'), { k: 'over' });
  }
  function glassVP(G, s, row) { if (row < V.TOP) return V.bd(G).GLASS_VP[row]; var t = G.templeOrder.indexOf(s); return V.TEMPLE_ARRIVE[Math.min(3, t < 0 ? G.templeOrder.length : t)]; }
  function score(G, s) {
    var p = G.p[s], cards = 0, fear = -2 * p.fearTiles; [p.deck, p.hand, p.play].forEach(function (L) { L.forEach(function (id) { var c = V.CARDS[id]; if (c.t === 'fear') fear--; else cards += c.vp; }); });
    var research = V.bd(G).NOTE_VP[p.note] + glassVP(G, s, p.glass), temple = p.temple.reduce(function (a, b) { return a + b; }, 0), idols = p.idols.length * V.IDOL_VP, guards = p.guards.length * V.GUARD_VP;
    var used = 0, slots = 0; p.idols.forEach(function (d) { if (d.used) used++; }); for (var i = used; i < V.SLOTS; i++) slots += V.IDOL_SLOT_VP[i];
    return { research: research, temple: temple, idols: idols, slots: slots, guards: guards, cards: cards, fear: fear, total: research + temple + idols + slots + guards + cards + fear };
  }
  // ------------------------------------------------------------ the rival crew (alone): blocks places, takes cards, climbs. No goods, no Dread.
  function rivalDeal(G) { G.rival.deck = shuf(G, V.RIVAL.map(function (c) { return c.id; })); G.rival.played = []; }
  function rivalScore(G) { var R = G.rival; return R.vp + glassVP(G, -2, R.row); }
  // rows from the beach up: camps, the lower ruins, the upper ruins, the deep ruins
  function rowOf(G, x) { return x.lvl === 0 ? 0 : x.lvl === 2 ? 3 : G.sites.indexOf(x) - V.CAMP.length < 4 ? 1 : 2; }
  // every tie goes to the left or the right, as the arrow on the back of the next tile says; after the last tile the first used one decides
  function arrow(R) { var id = R.deck.length ? R.deck[0] : R.played[0], t = V.RIVAL.filter(function (x) { return x.id === id; })[0]; return t[R.bold.indexOf(id) >= 0 ? 'b' : 'l']; }
  function rivalTurn(G) {
    var R = G.rival; if (!R.deck.length) return; var id = R.deck.shift(), c = V.RIVAL.filter(function (x) { return x.id === id; })[0], bold = R.bold.indexOf(id) >= 0, a = c.a, said = 'waits', last = G.round >= G.rounds, k = c.k; R.played.push(id);
    var left = arrow(R) === 'left', side = function (L) { return L.length ? L[left ? 0 : L.length - 1] : null; }, row = function (L, f) { var m = f.apply(null, L.map(function (x) { return rowOf(G, x); })); return side(L.filter(function (x) { return rowOf(G, x) === m; })); };
    if (a === 'dig') { var d = row(G.sites.filter(function (x) { return known(x) && x.occ === -1 && V.SITE[x.tile].rew[k]; }), Math.max); if (d) { d.occ = -2; said = 'digs at ' + V.SITE[d.tile].name; G.ev.push({ s: -2, k: 'dig', site: G.sites.indexOf(d) }); } }
    if (a === 'scout' && (!last || bold)) {   // printed on the tile: which level and whether a guardian wakes, round by round
      var F = V.RIVAL_FIND[bold ? 'bold' : 'calm'][Math.min(G.round, V.ROUNDS) - 1] || [2, 0], lv = F[0], u = row(G.sites.filter(function (x) { return x.lvl === lv && !x.tile && x.occ === -1; }), Math.min), S = lv === 1 ? G.s1 : G.s2;
      if (u && S.length) { u.tile = S.pop(); u.occ = -2; var face = V.opText(V.IDOL[u.idol].gift), dup = R.idols.indexOf(face) >= 0; R.vp += dup ? 2 : 3; if (!dup) R.idols.push(face); if (u.idol2) R.vp += 2; u.idol = u.idol2 = null; if (F[1] && G.guards.length) u.guard = G.guards.pop();
        said = 'discovers ' + V.SITE[u.tile].name + (u.guard ? '; ' + V.GUARD[u.guard].name + ' wakes' : ''); G.ev.push({ s: -2, k: 'discover', site: G.sites.indexOf(u), tile: u.tile }); }
    }
    if (a === 'hunt' && (!last || bold)) { var gs = row(G.sites.filter(function (x) { return x.guard && x.occ === -2; }), Math.max); if (gs) { said = 'beats ' + V.GUARD[gs.guard].name; R.vp += V.GUARD_VP; G.ev.push({ s: -2, k: 'rivalbeat', site: G.sites.indexOf(gs) }); gs.guard = null; } else a = 'study'; }
    if (a === 'study' && (!last || bold)) {
      if (R.row < V.TOP) { var nx = side(V.bd(G).TRACK[R.row + 1].sp.map(function (x, n) { return x.from.indexOf(R.rs) >= 0 ? { n: n } : null; }).filter(Boolean)); R.row++; R.rs = nx.n; delete G.tiles[R.row + '.' + nx.n]; if (G.side === 2 && R.row === 4) G.rescue.shift(); if (G.side === 2 && R.row === 7) G.seven.shift(); if (R.row === V.TOP) { G.templeOrder.push(-2); G.tstack.shift(); } said = 'climbs to ' + (R.row === V.TOP ? 'the temple' : 'step ' + R.row); }
      else { var t6 = side([1, 2].filter(function (i) { return G.temple[i] > 0; })); if (t6) { G.temple[t6]--; R.vp += 6; said = 'takes a temple tile worth 6'; } }
      if (c.a === 'study') { var hm = Math.max.apply(null, G.helpers.map(function (x) { return x.length; })); if (hm) side(G.helpers.filter(function (x) { return x.length === hm; })).shift(); }
    }
    if (a === 'buyi' || a === 'buya') {
      var want = a === 'buyi' ? 'item' : 'art', C = G.row.map(function (x, r) { return r; }).filter(function (r) { return G.row[r] && card(G.row[r]).t === want; }), pv = function (r) { return card(G.row[r]).vp; };
      if (C.length) { var bv = (bold ? Math.max : Math.min).apply(null, C.map(pv)), best = side(C.filter(function (r) { return pv(r) === bv; })); var cd = card(G.row[best]); R.vp += cd.vp; said = 'takes ' + cd.name + ' from the stall'; G.row[best] = null; G.ev.push({ s: -2, k: 'rivalbuy', r: best }); refillRow(G); }
    }
    log(G, -2, R.name + ' ' + said + '.', { k: 'rival', card: id });
  }
  // ------------------------------------------------------------ invariants + text
  function check(G) {
    var errs = [], seen = {}, dn = G.dread, hs = 0;
    G.p.forEach(function (p, i) {
      for (var k in p.res) if (p.res[k] < 0 || p.res[k] !== Math.floor(p.res[k])) errs.push('seat ' + i + ' ' + k + ' = ' + p.res[k]);
      var on = 0; G.sites.forEach(function (x) { on += (x.occ === i) + (x.o2 === i); }); if (on + p.ex !== V.EXPL) errs.push('seat ' + i + ' explorers ' + on + '+' + p.ex);
      if (p.note > p.glass) errs.push('seat ' + i + ' notebook above magnifier'); if (p.glass > V.TOP) errs.push('seat ' + i + ' glass too high'); if (p.helpers.length > 2) errs.push('seat ' + i + ' has 3 helpers'); hs += p.helpers.length;
      p.deck.concat(p.hand, p.play, p.exiled).forEach(function (id) { var c = card(id); if (!c) return errs.push('bad card ' + id); if (id === 'dread') dn++; else { if (seen[id + (c.t === 'basic' ? i : '')]) errs.push('dup owned ' + id); seen[id + (c.t === 'basic' ? i : '')] = 1; } });
    });
    G.row.concat(G.items, G.arts, G.gone || []).forEach(function (id) { if (id) { if (seen[id]) errs.push('dup ' + id); seen[id] = 1; } });
    if (dn !== V.DREAD_SUPPLY) errs.push('dread count ' + dn); if (tilesOut(G) > V.FEAR_TILES) errs.push('fear tiles ' + tilesOut(G));
    if (!G.rival && hs + G.helpers.reduce(function (a, L) { return a + L.length; }, 0) + (G.rescue || []).length !== 12) errs.push('helpers lost');
    if (G.phase === 'play' && actor(G) >= 0 && !moves(G).length) errs.push('stuck: no moves');
    return errs;
  }
  function text(G) {
    return 'Round ' + G.round + '/' + G.rounds + ' turn ' + G.turn + (G.q ? ' q=' + G.q.h : '') + '\n' + G.p.map(function (p, i) { return i + ' ' + p.name + ' ' + JSON.stringify(p.res) + ' hand ' + p.hand.join(',') + ' note ' + p.note + ' glass ' + p.glass + ' vp ' + score(G, i).total; }).join('\n');
  }
  var VG = { newGame: newGame, stopGame: stopGame, moves: moves, apply: apply, actor: actor, score: score, rivalScore: rivalScore, check: check, text: text, clone: clone, sim: sim, trOf: trOf, mayGo: mayGo, payPlan: payPlan, planOf: planOf, canOps: canOps, canGuard: canGuard, digCost: digCost, steps: steps, freeSite: freeSite, known: known, seen: seen, pile: pile, loose: loose, mine: mine, card: card, cardCost: cardCost, less: less, has: has, same: same, rowOf: rowOf, arrow: arrow, rng: rng, shuf: shuf, nItems: nItems, CAN: CAN, V: V };
  if (typeof module !== 'undefined' && module.exports) module.exports = VG; else root.VG = VG;
})(typeof window !== 'undefined' ? window : this);
