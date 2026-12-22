/* Vinegrave rules engine. All state in one JSON-safe G. Node + page (window.VG).
   VG.newGame(o) · VG.moves(G) (for the seat to act) · VG.apply(G, m) -> {ok, err} · VG.actor(G) · VG.score(G, s) · VG.check(G) (invariants) · VG.text(G)
   Main actions: dig{s} disc{s} beat{s} buy{r} play{i} res{k:'g'|'n', n:stone} temple{k} pass{keep:[hand index]} · asst{k} (the buyer)
   With the leaders of box x4: play{i, b:1} (a card's second, main effect) camp{k} (marshal: a waiting helper) bird{k} (hawker) idol{.., sl:shrine} boon{.., alt:'up'|'bird'} beat{s:'t'} (the guardian on the climb) buy{r:'s0'} (scholar's shelf) dig/disc{.., sn:snack}
   Free actions: play{i} (cards marked free) boon{k} idol{k,sh} asst{k} · answers to G.q: ans{v}. dig, disc and beat take an optional pay:{cards:[hand index], coins:n}. */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./data-x4.js') : root.VD;
  function rng(G) { var t = G.rng = (G.rng + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function shuf(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng(G) * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  // a light copy for thinking ahead: no log, no words
  function copyP(p) { var r = p.res, q = { name: p.name, ai: p.ai, style: p.style, res: { coin: r.coin, compass: r.compass, tablet: r.tablet, arrow: r.arrow, jewel: r.jewel }, deck: p.deck.slice(), hand: p.hand.slice(), play: p.play.slice(), ex: p.ex, note: p.note, ns: p.ns, glass: p.glass, gs: p.gs, guards: p.guards.slice(), idols: p.idols.slice(), temple: p.temple.slice(), helpers: p.helpers.slice(), trav: p.trav.slice(), passed: p.passed, exiled: p.exiled.slice(), fearTiles: p.fearTiles, found: p.found, wild: p.wild, brave: p.brave };
    if (p.net) q.net = 1; if (p.rider) q.rider = 1; if (p.drawn) q.drawn = p.drawn; if (p.used1 != null) q.used1 = p.used1;
    if (p.lead) { q.lead = p.lead; q.bird = p.bird; q.tent = p.tent; q.pile = p.pile; q.pileT = p.pileT; q.dbl = p.dbl; q.blind = p.blind; q.more = p.more; if (p.shelf) q.shelf = p.shelf.slice(); if (p.box) q.box = { compass: p.box.compass, tablet: p.box.tablet }; if (p.snack) { q.snack = p.snack.slice(); q.left = p.left.slice(); } } return q; }
  function copyS(x) { return { id: x.id, lvl: x.lvl, cost: x.cost, tile: x.tile, occ: x.occ, o2: x.o2, guard: x.guard, idol: x.idol, idol2: x.idol2 }; }
  function sim(G) {
    var H = Object.assign({}, G); H.mute = true; H.log = []; H.ev = []; H.p = G.p.map(copyP); H.sites = G.sites.map(copyS);
    ['row', 'items', 'arts', 's1', 's2', 'guards', 'temple', 'tstack', 'templeOrder', 'gone', 'rescue', 'seven'].forEach(function (k) { H[k] = (G[k] || []).slice(); }); H.helpers = G.helpers.map(function (a) { return a.slice(); }); H.tiles = Object.assign({}, G.tiles); if (G.x) { H.spare = G.spare.slice(); if (G.pool) { H.pool = {}; for (var z in G.pool) H.pool[z] = G.pool[z].slice(); } if (G.tg) H.tg = Object.assign({}, G.tg); }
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
    if (o.x4 || o.leaders || o.track || o.red) box4(G, o);
    var idols = shuf(G, V.IDOLS.concat(G.x && G.x.x4 ? V.X4.IDOLS : [])), open2 = np === 4 ? [0, 1, 2, 3, 4] : np === 3 ? shuf(G, [0, 1, 2, 3, 4]).slice(0, 2) : [];   // the second space of a camp: all with 4, two with 3, none with 2
    V.CAMP.forEach(function (c, k) { G.sites.push({ id: c.id, lvl: 0, cost: c.cost.slice(), tile: c.id, occ: -1, o2: open2.indexOf(k) >= 0 ? -1 : null, guard: null, idol: null, idol2: null }); });
    V.bd(G).SLOT1.forEach(function (c) { G.sites.push({ id: 'l1-' + G.sites.length, lvl: 1, cost: c.slice(), tile: null, occ: -1, o2: null, guard: null, idol: idols.pop(), idol2: null }); });
    V.bd(G).SLOT2.forEach(function (c) { G.sites.push({ id: 'l2-' + G.sites.length, lvl: 2, cost: c.slice(), tile: null, occ: -1, o2: null, guard: null, idol: idols.pop(), idol2: idols.pop() }); });
    var help = shuf(G, G.x ? swapped(G, V.HELPERS, G.x.x4 ? V.X4.HELPERS : []) : V.HELPERS.slice()); G.gone = []; G.seven = []; G.rescue = snake(G) ? help.splice(0, tn) : []; var h3 = (snake(G) ? 3 : 4) + (help.length > 12 || (snake(G) && help.length > 10) ? 1 : 0); if (G.x) { G.hn = help.length + G.rescue.length; G.spare = idols; } G.helpers = [help.slice(0, h3), help.slice(h3, 2 * h3), help.slice(2 * h3)];   // second side: the lost explorers wait on step 4
    var T = shuf(G, V.TILES.map(function (x, k) { return k; })); G.tstack = T.splice(0, tn);
    for (r = 1; r < V.bd(G).TOP; r++) V.bd(G).TRACK[r].sp.forEach(function (sp, n) { if (sp.tile && np >= sp.tile) G.tiles[r + '.' + n] = T.pop(); });
    if (G.track) { G.pool = {}; V.bd(G).pool.forEach(function (q) { G.pool[q] = T.splice(0, tn); }); if (V.bd(G).guard) G.tg = { id: G.guards.pop(), open: false, done: false, r: V.bd(G).guard }; if (V.bd(G).mart) { var mi = G.arts.findIndex(function (id) { return card(id).cost === 3; }); G.mart = G.arts.splice(mi, 1)[0]; shuf(G, G.arts); } }
    if (snake(G)) G.seven = T.splice(0, np > 2 ? 3 : 2);
    for (r = 0; r < V.ROW; r++) G.row.push(null);
    refillRow(G);
    if (o.solo) { G.p[0].res.coin = 1; G.p[0].res.compass = 1; G.rival = { name: o.rivalName || 'Rival crew', lvl: o.rivalLevel == null ? 'normal' : o.rivalLevel, vp: 0, row: 0, rs: 0, idols: [], deck: [], played: [], bold: [] }; var act = shuf(G, ['rv-scout', 'rv-study', 'rv-hunt', 'rv-buyi', 'rv-buya']); var nb = V.RIVAL_BOLD[G.rival.lvl] == null ? +G.rival.lvl || 0 : V.RIVAL_BOLD[G.rival.lvl]; G.rival.bold = act.slice(0, nb);
      if (o.fierce) { var K = o.kinds, nf = o.fierce === true ? Math.max(0, nb - 5) : +o.fierce; G.rival.fierce = K ? act.filter(function (a) { return K[a] === 'fierce'; }) : act.slice(0, nf); if (K) G.rival.bold = act.filter(function (a) { return K[a]; }); G.rival.note = G.rival.ns = G.rival.ni = 0; }   // solo add-on: fierce tiles do all a bold one does and more; +1 for each bold, +2 for each fierce
      if (o.goals) { G.goals = []; G.goalN = o.goals === true ? 3 : +o.goals; G.goalTop = !!o.goalTop; G.twos = 6; } }
    applyTwist(G, o.twist);
    G.p.forEach(function (p) { draw(G, p, V.HAND - p.hand.length); }); if (G.x) G.p.forEach(function (p) { dawn(G, p); });
    if (G.rival) { rivalDeal(G); rivalTurn(G); if (G.goals) goalDeal(G); }   /* the rival crew starts every round */
    log(G, -1, 'Round 1 begins.');
    return G;
  }
  // ------------------------------------------------------------ box x4: more pieces, leaders, two climbs, the red moon marker. Nothing here runs with the switches off
  function snake(G) { return G.side === 2 && !G.track; }   // the far shore's own climb: rescue on step 4, extras to choose from on step 7
  function swapped(G, L, more) { return L.concat(more).map(function (id) { return G.x.lead && V.X4.SWAP[id] || id; }); }   // with leaders two pieces are changed for their new printings
  function box4(G, o) {
    var L = o.leaders === true ? [] : o.leaders || [], B = V.X4, n = !!o.x4; G.x = { x4: n, lead: !!o.leaders, red: !!o.red }; G.spare = []; if (o.track) G.track = o.track;
    if (n) { G.items = shuf(G, G.items.concat(B.ITEMS)); G.s1 = shuf(G, G.s1.concat(B.S1)); G.s2 = shuf(G, G.s2.concat(B.S2)); G.guards = shuf(G, G.guards.concat(B.GUARDS)); }
    if (n || G.x.lead) G.arts = shuf(G, swapped(G, V.ARTS, n ? B.ARTS : []));
    if (!G.x.lead) return; var left = shuf(G, V.LEADS.filter(function (id) { return L.indexOf(id) < 0; }));
    G.p.forEach(function (p, i) {
      var D = V.LEAD[p.lead = L[i] || left.pop()], deck = D.deck.concat('dread', 'dread'); p.ex = D.ex;
      if (p.lead === 'patron') { deck.splice(deck.indexOf('p-parcel'), 1); p.hand = ['p-parcel']; } p.deck = shuf(G, deck);
      if (p.lead === 'hawker') p.bird = 0; if (p.lead === 'seer') { p.pile = 0; p.pileT = 0; } if (p.lead === 'rambler') { p.snack = [false, false]; p.left = []; }   // snack: used or not
      if (p.lead === 'scholar') { p.shelf = G.arts.splice(-3); p.box = { compass: 0, tablet: 0 }; p.more = true; }
    });
  }
  // the start of a round, after the hand is drawn up
  function dawn(G, p) {
    if (p.lead === 'hawker' && p.bird < V.BIRD.length) p.bird++;
    if (p.lead === 'patron' && G.round > 1) p.res.coin++;
    if (p.lead === 'scholar' && V.CASE[G.round]) p.box[V.CASE[G.round]]++;
    if (p.lead === 'rambler') { p.snack = p.snack.map(function () { return false; }); if (G.round === 3) p.snack.push(false); p.left = []; }
    if (p.lead === 'seer' && G.dread > 0) { G.dread--; p.hand.push('dread'); }
  }
  function expl(p) { return p.lead ? V.LEAD[p.lead].ex : V.EXPL; }
  function slotsOf(p) { return p.lead ? V.LEAD[p.lead].slots : V.IDOL_SLOT_VP.map(function (v) { return { v: v }; }); }
  function giftsOf(p) { return p.lead ? V.SHRINE.concat(V.LEAD[p.lead].blue.map(function (ops, i) { return { id: 'blue', blue: 1, ops: ops, main: V.LEAD[p.lead].main === i, text: V.opText(ops) }; })) : V.SHRINE; }
  function freeSlots(p) { return slotsOf(p).map(function (x, i) { return i; }).filter(function (i) { return !p.idols.some(function (d) { return d.used && d.sl === i; }); }); }
  // ---- who can travel: an explorer at home, or the rambler's only one, who moves on for a snack. null = nobody, -1 = from home, 0..2 = that snack
  function snacks(G, s) { var p = G.p[s]; if (p.ex > 0) return [-1]; if (!p.snack || !G.sites.some(function (x) { return mine(x, s); })) return []; return p.snack.map(function (u, i) { return u || !has(p, V.SNACK[i]) ? -9 : i; }).filter(function (i) { return i >= 0; }); }
  function snackCost(n) { return n >= 0 ? V.SNACK[n] : {}; }
  function moveOn(G, s, n) {   // pay the snack, leave the place: nobody else minds the snack that stays there, she may not come back
    if (n < 0) return; var p = G.p[s], j = G.sites.findIndex(function (x) { return mine(x, s); }); pay(p, V.SNACK[n]); p.snack = p.snack.slice(); p.snack[n] = true; if (G.sites[j].occ === s) G.sites[j].occ = -1; else G.sites[j].o2 = -1; p.ex++; p.left = p.left.concat(j);
    log(G, s, nm(G, s) + ' moves on with a snack.', { k: 'snack', site: j });
  }
  // ---- goods in the scholar's case pay for artifacts first
  function afford(p, id, off) { var c = cardCost(id, off); return p.box && c.compass != null ? p.res.compass + p.box.compass >= c.compass : has(p, c); }
  function payCard(p, id, off) { var c = cardCost(id, off); if (p.box && c.compass) { var n = Math.min(p.box.compass, c.compass); p.box = { compass: p.box.compass - n, tablet: p.box.tablet }; c.compass -= n; } pay(p, c); }
  function artTab(p) { return p.res.tablet + (p.box ? p.box.tablet : 0); }
  // ---- a card leaves the game: Dread to the supply or to the seer's fire
  function exileCard(G, s, id) {
    var p = G.p[s]; if (id === 'dread') { if (p.lead === 'seer') p.pile++; else G.dread++; } else p.exiled.push(id); log(G, s, nm(G, s) + ' drops ' + card(id).name + ' for good.', { k: 'exile', card: id });
    if (id === 'm-hidden') { takeDread(G, s, 'play'); gain(p, { compass: 1 }); log(G, s, nm(G, s) + ' takes a Dread card and gains 1 compass.', { k: 'gain', g: { compass: 1 } }); }
  }
  function rites(G, s) { var p = G.p[s], n = (p.pile || 0) + (p.pileT || 0); return V.RIT.filter(function (r) { return n >= r.n && canOps(G, s, r.ops) && (!r.ops[0].beat || G.sites.some(function (x) { return x.guard && mine(x, s); }) || onStep(G, s)); }); }
  function burnPile(G, p, n) { while (n-- > 0) if (p.pile) { p.pile--; G.dread++; } else p.pileT--; }
  function reached(G, s, o) { var p = G.p[s], n = o.tier === 'guard' ? p.guards.length : o.tier === 'out' ? expl(p) - p.ex - (p.tent ? 1 : 0) : p.play.filter(function (id) { return card(id).t === (o.tier === 'arts' ? 'art' : 'item'); }).length; return o.of.filter(function (x, i) { return n >= o.t[i]; }); }
  function lensN(G, p) { var B = V.bd(G), n = p.glass - (B.skip && p.glass > B.skip ? 1 : 0); return (n >= 2) + (n >= 4) + (n >= 7); }
  // ---- the guardian on the climb: any marker on its step is like an explorer beside it
  function onStep(G, s) { var p = G.p[s]; return !!G.tg && G.tg.open && !G.tg.done && (p.glass === G.tg.r || p.note === G.tg.r); }
  function rowMine(G, s) { return G.sites.filter(function (x) { return mine(x, s); }).map(function (x) { return rowOf(G, x); }); }
  function bind(ops, id) { return ops.map(function (o) { if (o.ex) return { ex: 1, id: id }; var k = o.or ? 'or' : o.alone ? 'alone' : null, q; if (!k) return o; q = Object.assign({}, o); q[k] = o[k].map(function (x) { return bind(x, id); }); return q; }); }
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
  function freeSite(G, s, i) { var x = G.sites[i]; return !!x && known(x) && (x.occ === -1 || x.o2 === -1) && !(G.p[s] && G.p[s].left && G.p[s].left.indexOf(i) >= 0); }
  function digCost(x) { return x.occ !== -1 && x.o2 === -1 ? V.CAMP2 : x.cost; }   // the second space of a camp costs two Boots
  function mine(x, s) { return x.occ === s || x.o2 === s; }
  function canGuard(G, s, id) { var g = V.GUARD[id], p = G.p[s]; return has(p, g.cost) && (!g.use || p.hand.length > 0) && (!g.tr.length || !!payPlan(G, s, g.tr, g.cost.coin)); }
  // the stones a marker can step on next: [{n, cost, tile}]
  function steps(G, s, k) {
    var p = G.p[s], B = V.bd(G), r = nextRow(G, k, k === 'g' ? p.glass : p.note), at = k === 'g' ? p.gs : p.ns; if (r > B.TOP || (k === 'n' && (r > p.glass || r >= B.TOP)) || (G.tg && !G.tg.done && r === G.tg.r + 1)) return [];
    return B.TRACK[r].sp.map(function (x, n) { return { k: k, r: r, n: n, to: x.same == null ? n : x.same, only: x.k, cost: x.c, tr: x.tr || [], use: x.use || 0, from: x.from, tile: G.pool && G.pool[r] && G.pool[r].length ? G.pool[r][0] : G.tiles[r + '.' + n] }; }).filter(function (x) { return x.from.indexOf(at) >= 0 && (!x.only || x.only === k); });
  }
  function nextRow(G, k, r) { return r + 1 + (k === 'g' && V.bd(G).skip === r + 1 ? 1 : 0); }
  // can this seat pay a step: goods, trip signs, a used-up card
  function canStep(G, s, x, off) { var p = G.p[s], c = less(x.cost, off); return has(p, c) && (!x.use || p.hand.length > 0) && (!x.tr.length || !!payPlan(G, s, x.tr, c.coin)); }
  // the temple tiles this seat can reach: all from the temple; on the climbs of box x4 the small ones also from the two steps below
  function tilesFor(G, s, off) { var p = G.p[s], B = V.bd(G), d = B.TOP - p.glass; if (d > 0 && !(B.low && d < 3)) return []; return B.TEMPLE.map(function (t, k) { return k; }).filter(function (k) { return G.temple[k] > 0 && (d === 0 || (d === 1 ? k > 0 : k > 2)) && has(p, less(B.TEMPLE[k].cost, off)); }); }
  // ------------------------------------------------------------ whose turn
  function actor(G) { if (G.phase !== 'play') return -1; if (G.q) return G.q.seat; return G.turn; }
  // ------------------------------------------------------------ legal moves
  function moves(G) {
    var s = actor(G); if (s < 0) return []; if (G.q) return answers(G, s); var p = G.p[s], out = [];
    p.guards.forEach(function (g, k) { if (g.used) return; if (canOps(G, s, V.GUARD[g.id].boon)) out.push({ t: 'boon', k: k, free: true }); if (p.rider && canOps(G, s, [V.UPG])) out.push({ t: 'boon', k: k, alt: 'up', free: true }); if (p.lead === 'hawker' && p.bird < V.BIRD.length) out.push({ t: 'boon', k: k, alt: 'bird', free: true }); });
    if (p.lead) idolMoves(G, s, out);
    else if (p.idols.filter(function (d) { return d.used; }).length < V.SLOTS) p.idols.forEach(function (d, k) { if (!d.used) V.SHRINE.forEach(function (sh, j) { if (canOps(G, s, sh.ops)) out.push({ t: 'idol', k: k, sh: j, free: true }); }); });
    p.helpers.forEach(function (h, k) { if (h.used) return; var A = V.HELP[h.id]; if (canOps(G, s, h.gold ? A.g : A.s)) out.push(A.main ? { t: 'asst', k: k } : { t: 'asst', k: k, free: true }); });
    p.hand.forEach(function (id, i) { var c = card(id); if (c.t === 'fear' || (c.t === 'art' && artTab(p) < 1)) return; if (c.main && canOps(G, s, c.main.filter(function (o) { return !o.ex; }))) out.push({ t: 'play', i: i, b: 1 }); if (c.only || (c.lead && !canOps(G, s, c.ops))) return; out.push(c.free ? { t: 'play', i: i, free: true } : { t: 'play', i: i }); });
    snacks(G, s).forEach(function (sn) { var c = snackCost(sn), put = function (m) { if (sn >= 0) m.sn = sn; out.push(m); }; G.sites.forEach(function (x, i) {
      if (known(x)) { if (freeSite(G, s, i) && payPlan(G, s, digCost(x), c.coin)) put({ t: 'dig', s: i }); }
      else if (p.res.compass >= V.DISC[x.lvl] + (c.compass || 0) && (x.lvl === 1 ? G.s1 : G.s2).length && payPlan(G, s, x.cost, c.coin)) put({ t: 'disc', s: i });
    }); });
    G.sites.forEach(function (x, i) { if (mine(x, s) && x.guard && canGuard(G, s, x.guard)) out.push({ t: 'beat', s: i }); });
    if (onStep(G, s) && canGuard(G, s, G.tg.id)) out.push({ t: 'beat', s: 't' });
    G.row.forEach(function (id, r) { if (id && afford(p, id)) out.push({ t: 'buy', r: r }); });
    if (p.shelf) p.shelf.forEach(function (id, r) { if (afford(p, id)) out.push({ t: 'buy', r: 's' + r }); });
    if (p.lead === 'marshal' && p.ex > 0 && !p.tent) G.helpers.forEach(function (L, k) { if (L.length && canOps(G, s, V.HELP[L[0]].s)) out.push({ t: 'camp', k: k }); });
    if (p.lead === 'hawker') for (var bk = 0; bk < p.bird; bk++) if (V.BIRD[bk].free) out.push({ t: 'bird', k: bk, free: true }); else if (canOps(G, s, V.BIRD[bk].ops)) out.push({ t: 'bird', k: bk });
    ['g', 'n'].forEach(function (k) { steps(G, s, k).forEach(function (x) { if (canStep(G, s, x)) out.push({ t: 'res', k: k, n: x.n }); }); });
    tilesFor(G, s).forEach(function (k) { out.push({ t: 'temple', k: k }); });
    out.push({ t: 'pass' });
    return out;
  }
  // a trip as a part of an effect (d.go = signs already paid, d.cp = compasses off a discovery): may this explorer go there?
  function mayGo(G, s, i, d) {
    var x = G.sites[i], sn = snacks(G, s)[0]; if (sn == null) return false; var c = snackCost(sn); if (known(x)) return freeSite(G, s, i) && !!payPlan(G, s, digCost(x), c.coin || 0, d.go);
    return G.p[s].res.compass >= V.DISC[x.lvl] - (d.cp || 0) + (c.compass || 0) && (x.lvl === 1 ? G.s1 : G.s2).length > 0 && !!payPlan(G, s, x.cost, c.coin || 0, d.go);
  }
  // leaders: every shrine in any order, blue gifts in blue shrines. The cheapest shrine that fits is offered, all of them when a shrine also brings Dread; apply() takes any other free one too
  function idolMoves(G, s, out) {
    var p = G.p[s], F = freeSlots(p), S = slotsOf(p), seer = p.lead === 'seer', gifts = giftsOf(p); if (!F.length) return;
    p.idols.forEach(function (d, k) { if (d.used) return; gifts.forEach(function (sh, j) { var fit = F.filter(function (i) { return !sh.blue || S[i].blue; }); if (!seer) fit = fit.slice(0, 1); fit.forEach(function (sl) { if (giftOk(G, s, sh, S[sl])) out.push(sh.main ? { t: 'idol', k: k, sh: j, sl: sl } : { t: 'idol', k: k, sh: j, sl: sl, free: true }); }); }); });
  }
  function giftOk(G, s, sh, slot) { var p = G.p[s]; if (!sh.main) return canOps(G, s, sh.ops); return p.pile + p.pileT + (slot.fear || p.fearTiles || p.hand.concat(p.play).indexOf('dread') >= 0 ? 1 : 0) >= 2; }
  function anySlot(G, s, m) { if (m.t !== 'idol' || !G.p[s].lead || G.q) return false; var p = G.p[s], d = p.idols[m.k], sh = giftsOf(p)[m.sh], S = slotsOf(p)[m.sl]; return !!d && !d.used && !!sh && !!S && freeSlots(p).indexOf(m.sl) >= 0 && (!sh.blue || !!S.blue) && giftOk(G, s, sh, S); }
  function empty(x) { return x.occ === -1 && (x.o2 == null || x.o2 === -1); }
  function alone(x, s) { return [x.occ, x.o2].every(function (z) { return z == null || z === -1 || z === s; }); }
  function answers(G, s) {
    var q = G.q, p = G.p[s], out = [], a = function (v) { out.push({ t: 'ans', v: v }); }, each = function (fn) { G.sites.forEach(function (x, i) { if (fn(x, i)) a(i); }); };
    switch (q.h) {
      case 'exile': p.hand.forEach(function (id, i) { a({ z: 'hand', i: i }); }); p.play.forEach(function (id, i) { a({ z: 'play', i: i }); }); if (p.fearTiles) a({ z: 'tile', i: 0 }); a(null); break;
      case 'use': p.hand.forEach(function (id, i) { if (!q.d.last || i >= p.hand.length - q.d.last) a(i); }); if (!q.d.must) a(null); break;
      case 'or': q.d.opts.forEach(function (o, i) { if (canOps(G, s, o)) a(i); }); a(null); break;
      case 'buy': G.row.forEach(function (id, r) { if (id && (q.d.k === 'i') === (card(id).t === 'item') && afford(p, id, q.d.o)) a(r); }); if (q.d.k === 'a' && p.shelf) p.shelf.forEach(function (id, r) { if (afford(p, id, q.d.o)) a('s' + r); }); if (q.d.top && afford(p, q.d.top, q.d.o)) a('top'); a(null); break;
      case 'site': each(function (x, i) { return freeSite(G, s, i) && (q.d.l == null || x.lvl <= q.d.l); }); a(null); break;
      case 'go': each(function (x, i) { return mayGo(G, s, i, q.d); }); a(null); break;
      case 'own': each(function (x) { return mine(x, s) && (x.lvl < 2 || p.res.compass >= q.d.cost); }); a(null); break;
      case 'gfrom': each(function (x) { return x.guard && mine(x, s); }); a(null); break;
      case 'gto': each(function (x) { return x.lvl < 2 && known(x) && !x.guard && empty(x); }); a(null); break;
      case 'home': each(function (x) { return mine(x, s); }); break;
      case 'keep': p.hand.forEach(function (id, i) { if (q.d.k.indexOf(i) < 0) a(i); }); a(null); break;
      case 'mate': p.helpers.forEach(function (h, k) { a(k); }); a(null); break;
      case 'swap': G.helpers.forEach(function (L, k) { if (L.length) a(k); }); a(null); break;
      case 'from': each(function (x, i) { return mine(x, s) && (q.d.fr == null || x.lvl === q.d.fr); }); a(null); break;
      case 'to': each(function (x, i) { return x.lvl <= q.d.l && i !== q.d.a && freeSite(G, s, i); }); a(null); break;
      case 'act': each(function (x, i) { return known(x) && x.lvl === (q.d.l || 0) && (!q.d.un || empty(x)) && (!q.d.oc || !empty(x)) && (!q.d.row || rowMine(G, s).indexOf(rowOf(G, x)) >= 0) && q.d.no.indexOf(i) < 0; }); a(null); break;
      case 'beat': each(function (x, i) { return x.guard && (q.d.any ? alone(x, s) : mine(x, s)); }); if (onStep(G, s) && (!q.d.any || G.p.every(function (z, i) { return i === s || (z.glass !== G.tg.r && z.note !== G.tg.r); }))) a('t'); a(null); break;
      case 'step': ['g', 'n'].forEach(function (k) { if (q.d.r && k !== q.d.r) return; steps(G, s, k).forEach(function (x) { if (q.d.r || canStep(G, s, x, q.d.off)) a({ k: k, n: x.n }); }); });
        if (!q.d.r) tilesFor(G, s, q.d.off).forEach(function (k) { a({ t: k }); }); a(null); break;
      case 'hire': case 'skill': G.helpers.forEach(function (L, k) { if (L.length && (q.h === 'hire' || (canOps(G, s, V.HELP[L[0]][q.d.l]) && !(q.d.nt && k === p.used1)))) a(k); }); if (q.h === 'skill') a(null); break;
      case 'up': p.helpers.forEach(function (h, k) { if (!h.gold) a(k); }); break;
      case 'wake': p.helpers.forEach(function (h, k) { if (h.used) a(k); }); break;
      case 'tile': (q.d.key ? G.pool[q.d.key] : G[q.d.from || 'tstack']).forEach(function (t, k) { a(k); }); break;
      case 'rescue': G.rescue.forEach(function (t, k) { a(k); }); break;
      case 'look': case 'back': seen(p, q.d).forEach(function (t, k) { a(k); }); if (q.h === 'back') a(null); break;
      case 'dug': pile(G).forEach(a); a(null); break;
      case 'xrow': G.row.forEach(function (id, r) { if (id && (q.d.k === 'any' || card(id).t === 'item')) a(r); }); if (!q.d.must) a(null); break;
      case 'ready': p.guards.forEach(function (g, k) { if (g.used) a(k); }); break;
      case 'tired': p.guards.forEach(function (g, k) { if (!g.used) a(k); }); break;
      case 'aid': seen(p, q.d).forEach(function (t, k) { if (q.d.out < 2) a({ z: 'x', i: k }); if (!q.d.out) a({ z: 'k', i: k }); }); a(null); break;
      case 'order': seen(p, q.d).forEach(function (t, k) { if (k >= q.d.at) a(k); }); a(null); break;
      case 'bor': G.row.forEach(function (id, r) { if (id && card(id).t === 'item') a(r); }); a(null); break;
      case 'pair': a(0); a(1); break;
      case 'give': p.shelf.forEach(function (id, k) { a(k); }); a(null); break;
      case 'take': G.row.forEach(function (id, r) { if (id && card(id).t === 'art') a(r); }); a(null); break;
      case 'gift': each(function (x) { return !x.tile && !!x.idol; }); a(null); break;
    }
    return out;
  }
  // what an effect needs before it can be chosen; only the pieces of box x4 ask for these
  function canNew(G, s, o) {
    var p = G.p[s]; if (o.gx) return p.guards.some(function (g) { return !g.used; }); if (o.unset) return p.idols.some(function (d) { return d.used; }); if (o.sn) return !!p.snack && p.snack.some(function (u, i) { return !u && has(p, V.SNACK[i]); });
    if (o.go) return G.sites.some(function (x, i) { return mayGo(G, s, i, o); }); if (o.rit) return rites(G, s).length > 0; if (o.tier) return reached(G, s, o).length > 0; if (o.u && o.must) return p.hand.length > 0; if (o.idf) return G.sites.some(function (x) { return !x.tile && x.idol; });
    if (o.bird) return p.bird < V.BIRD.length; if (o.beat && !o.any) return onStep(G, s) || G.sites.some(function (x) { return x.guard && mine(x, s); }); if (o.act && o.l) return G.sites.some(function (x) { return x.lvl === o.l && known(x); }); return true;
  }
  // an effect may be chosen when its first part works (its price, or a choice with something in it); what cannot be done after that is skipped, as at the table
  function canOps(G, s, ops) {
    var i = 0, o; while (i < ops.length && (ops[i].ex || ops[i].sn)) { if (ops[i].sn && !canNew(G, s, ops[i])) return false; i++; } o = ops[i]; if (!o) return true; if (G.x && !canNew(G, s, o)) return false;
    if (o.sw && !G.p[s].helpers.length) return false; if (o.pt && !payPlan(G, s, o.pt)) return false;
    if (o.b && !(o.top && stackOf(G, o.b).length) && !G.row.concat(o.b === 'a' && G.p[s].shelf || []).some(function (id) { return id && (o.b === 'i') === (card(id).t === 'item') && afford(G.p[s], id, o.o); })) return false;
    if (o.or && !o.or.some(function (x) { return canOps(G, s, x); })) return false; return has(G.p[s], o.p || {});
  }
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
      if (o.per) { var n0 = Math.min(o.max, o.per === 'idol' ? p.idols.length : o.per === 'out' ? expl(p) - p.ex - (p.tent ? 1 : 0) : p.guards.length + G.sites.filter(function (x) { return x.guard && mine(x, s); }).length + (onStep(G, s) ? 1 : 0)), g0 = {}; for (var k0 in o.g) g0[k0] = o.g[k0] * n0; if (n0) { gain(p, g0); log(G, s, nm(G, s) + ' gains ' + V.resText(g0) + '.', { k: 'gain', g: g0 }); } }
      else if (o.g) { gain(p, o.g); log(G, s, nm(G, s) + ' gains ' + V.resText(o.g) + '.', { k: 'gain', g: o.g }); }
      else if (o.p) { if (!has(p, o.p)) break; pay(p, o.p); }
      else if (o.pt) { var pl = payPlan(G, s, o.pt); if (!pl) break; spendTravel(G, s, pl); }
      else if (o.d || (o.look === 1)) { var n = 0; if (o.d) n = p.drawn = draw(G, p, o.d); else if (p.deck.length) { p.hand.push(o.low ? p.deck.pop() : p.deck.shift()); n = 1; } log(G, s, nm(G, s) + ' draws ' + n + ' card' + (n === 1 ? '' : 's') + '.', { k: 'draw', n: n }); }
      else if (o.x) { if (ask('exile')) return; }
      else if (o.u) { if (o.last && !p.drawn) continue; if (ask('use', { to: o.u, must: o.must, last: o.last ? p.drawn : 0 }, o.must ? 1 : 2)) return; }
      else if (o.tv) { p.trav = p.trav.concat(o.tv); log(G, s, nm(G, s) + ' has a ' + V.TNAME[o.tv[0]] + ' ready for this turn.', { k: 'trav', tr: o.tv }); }
      else if (o.r) { var st1 = steps(G, s, o.r); if (st1.length === 1) return step(G, s, o.r, st1[0].n, rest, main); if (ask('step', { r: o.r })) return; }
      else if (o.rd) { if (ask('step', { off: o.rd })) return; }
      else if (o.two) { G.q = { h: 'or', seat: s, ops: rest, main: main, d: { opts: o.two, two: true } }; return; }
      else if (o.or) { if (ask('or', { opts: o.or, may: o.may, why: o.why })) return; }
      else if (o.go) { if (ask('go', { go: o.go, cp: o.cp || 0 })) return; }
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
      else if (o.b) { var st = stackOf(G, o.b), top = o.top && st.length ? st[st.length - 1] : null; if (top) log(G, s, card(top).name + ' lies on top of the stack.', { k: 'top', card: top }); if (ask('buy', { k: o.b, o: o.o, top: top, to: o.to, burn: o.burn }, top ? 1 : 2)) return; }
      else if (o.res) { if (p.helpers.length < 2 && ask('rescue', {}, 1)) return; }
      else if (o.fear) { var ft = takeDread(G, s, 'play'); log(G, s, nm(G, s) + ' takes a ' + (ft ? 'fear tile (-2)' : 'Dread card') + '.', { k: 'fear' }); }
      else if (o.look) { if (ask('look', { n: Math.min(o.look, p.deck.length), low: !!o.low, back: !!o.back }, 1)) return; }
      else if (o.peek) { var S0 = o.peek === 2 ? G.s2 : G.s1, tl = S0.pop(); if (tl) { S0.unshift(tl); log(G, s, nm(G, s) + ' turns up ' + V.SITE[tl].name + '.', { k: 'peek', tile: tl }); return runOps(G, s, V.siteOps(V.SITE[tl]).concat(rest), main); } }
      else if (o.dug) { var li = nItems(G) - 1; if (G.row[li]) { G.gone.push(G.row[li]); G.row[li] = null; refillRow(G); } if (ask('dug')) return; }
      else if (o.fd) { if (snacks(G, s).length && ask('site', { l: o.l, tw: o.tw })) return; }
      else if (o.mv != null) { var on = G.sites.map(function (x, j) { return mine(x, s) && (o.fr == null || x.lvl === o.fr) ? j : -1; }).filter(function (j) { return j >= 0; }); if (on.length > 1) { if (ask('from', { l: o.mv, fr: o.fr })) return; } else if (on.length && ask('to', { l: o.mv, a: on[0] })) return; }
      else if (o.act) { if (ask('act', { n: o.act, no: o.no || [], l: o.l || 0, un: o.un, oc: o.oc, row: o.row })) return; }
      else if (o.beat) { if (ask('beat', { any: o.any })) return; }
      else if (o.as) { if (p.helpers.length < 2 && ask('hire', {}, 1)) return; }
      else if (o.up) { if (ask('up', {}, 1)) return; }
      else if (o.rf) { if (o.rf > 1) rest = [{ rf: o.rf - 1 }].concat(rest); if (ask('wake', {}, 1)) return; }
      else if (o.use) { if (ask('skill', { l: o.use, nt: o.nt, und: o.und })) return; }
      else if (o.tile) { if (ask('tile', { from: o.from, key: o.key }, 1)) return; }
      else if (o.ex) { var at = p.play.lastIndexOf(o.id); if (at >= 0) p.exiled.push(p.play.splice(at, 1)[0]); }
      else if (o.dig != null) { digSite(G, s, o.dig, rest, main); return; }
      else if (o.wake != null) { var y = G.sites[o.wake]; if (p.dbl === 'guard' && G.guards.length > 1) { G.q = { h: 'pair', seat: s, ops: rest, main: main, d: { of: 'guard', i: o.wake, a: [G.guards.pop(), G.guards.pop()] } }; return; } if (G.guards.length) { y.guard = G.guards.pop(); log(G, s, V.GUARD[y.guard].name + ' wakes at ' + V.SITE[y.tile].name + '!', { k: 'guardian', site: o.wake, guard: y.guard }); } }
      else if (o.xr) { if (o.left) { if (!G.row[0]) continue; G.q = { h: 'or', seat: s, ops: rest, main: main, d: { opts: [[{ xl: 1 }]], why: 'left' } }; return; } if (ask('xrow', { k: o.xr, must: o.must }, o.must ? 1 : 2)) return; }
      else if (o.xl) dropRow(G, s, 0);
      else if (o.gr) { if (ask('ready', {}, 1)) return; }
      else if (o.gx) { if (!canNew(G, s, o)) break; if (ask('tired', {}, 1)) return; }
      else if (o.unset) { var hi = -1, S4 = slotsOf(p), val = function (z) { return S4[p.idols[z].sl == null ? 0 : p.idols[z].sl].v; }; p.idols.forEach(function (d, z) { if (d.used && (hi < 0 || val(z) >= val(hi))) hi = z; }); if (hi < 0) break; log(G, s, nm(G, s) + ' gives up the ' + V.IDOL[p.idols[hi].id].name + '.', { k: 'unshrine' }); p.idols.splice(hi, 1); }
      else if (o.net) p.net = 1;
      else if (o.rider) p.rider = 1;
      else if (o.pick) { var pn = o.pick === 'lens' ? lensN(G, p) : o.pick; if (pn >= o.of.length) return runOps(G, s, [].concat.apply([], o.of).concat(rest), main); if (pn) { G.q = { h: 'or', seat: s, ops: rest, main: main, d: { opts: o.of, left: pn } }; return; } }
      else if (o.aid) { if (ask('aid', { n: Math.min(o.aid, p.deck.length), out: 0 })) return; }
      else if (o.bor) { if (ask('bor')) return; }
      else if (o.alone) return runOps(G, s, o.alone[p.play.length > 1 ? 1 : 0].concat(rest), main);
      else if (o.slot) return runOps(G, s, [{ or: giftsOf(p).map(function (x) { return x.ops; }).filter(function (x, gi) { return !giftsOf(p)[gi].main || rites(G, s).length || p.pile > 0; }) }].concat(rest), main);
      else if (o.tier) { var tr1 = reached(G, s, o); if (tr1.length === 1) return runOps(G, s, tr1[0].concat(rest), main); if (tr1.length) return runOps(G, s, [{ or: tr1 }].concat(rest), main); }
      else if (o.bird) { if (p.bird < V.BIRD.length) { p.bird++; log(G, s, nm(G, s) + '\'s hawk flies one place on.', { k: 'bird' }); } }
      else if (o.cs) { p.box = { compass: p.box.compass + (o.cs.compass || 0), tablet: p.box.tablet + (o.cs.tablet || 0) }; log(G, s, nm(G, s) + ' puts ' + V.resText(o.cs) + ' into the case.', { k: 'case' }); }
      else if (o.swa) { if (p.shelf.length && G.row.some(function (id) { return id && card(id).t === 'art'; }) && ask('give')) return; }
      else if (o.sn) { var sk = p.snack.findIndex(function (u, z) { return !u && has(p, V.SNACK[z]); }); if (sk < 0) break; pay(p, V.SNACK[sk]); p.snack = p.snack.slice(); p.snack[sk] = true; }
      else if (o.idf) { if (ask('gift')) return; }
      else if (o.dbl) p.dbl = o.dbl;
      else if (o.blind) p.blind = 1;
      else if (o.rit) { var rt = rites(G, s); if (rt.length) return runOps(G, s, [{ or: rt.map(function (r) { return [{ fire: r.n }].concat(r.ops); }) }].concat(rest), main); }
      else if (o.fire) { burnPile(G, p, o.fire); log(G, s, nm(G, s) + ' performs a ritual with ' + o.fire + ' Dread cards.', { k: 'rite' }); }
      else if (o.so) { var h0 = p.helpers.length < 2 && G.helpers.some(function (L) { return L.length; }), u0 = p.helpers.some(function (h) { return !h.gold; }); return runOps(G, s, (h0 && u0 ? [{ or: [[{ as: 1 }], [{ up: 1 }]] }] : h0 ? [{ as: 1 }] : u0 ? [{ up: 1 }] : []).concat(rest), main); }
      else if (o.vol) { G.q = { h: 'act', seat: s, ops: rest, main: main, d: { n: 1, no: [], l: 1, un: 1, vol: 1 } }; if (answers(G, s).length > 1) return; G.q = null; }
      else if (o.lava != null) { var vx = G.sites[o.lava]; log(G, s, 'The volcano swallows ' + V.SITE[vx.tile].name + '.', { k: 'lava', site: o.lava }); vx.tile = null; vx.guard = null; vx.idol = G.spare.length ? G.spare.pop() : null; }
      else if (o.mart) { var mc = card(G.mart); return runOps(G, s, [{ or: [mc.ops], may: G.mart }].concat(rest), main); }
      else if (o.lift) { p.deck.splice(p.deck.lastIndexOf(o.lift), 1); p.deck.unshift(o.lift); }
      else if (o.post) { var pi = p.hand.indexOf('p-parcel'); if (pi >= 0) { p.play.push(p.hand.splice(pi, 1)[0]); p.deck.splice(p.deck.lastIndexOf(o.post), 1); p.hand.push(o.post); log(G, s, nm(G, s) + ' uses the Parcel Post: ' + card(o.post).name + ' comes to the hand.', { k: 'draw', n: 1 }); } }
      else if (o.clm) return step(G, s, o.clm, o.n, rest, main);
    }
    G.q = null; if (main) endTurn(G);
  }
  function dropRow(G, s, r) { log(G, s, nm(G, s) + ' drops ' + card(G.row[r]).name + ' from the stall.', { k: 'xrow', card: G.row[r] }); G.gone.push(G.row[r]); G.row[r] = null; refillRow(G); }
  // pay a step (goods, trip signs, a used-up card), then go there
  function climb(G, s, k, n, off, own, rest, main) {
    var p = G.p[s], x = steps(G, s, k).filter(function (z) { return z.n === n; })[0], c = less(x.cost, off), plan = x.tr.length ? planOf(G, s, x.tr, own, c.coin) : null; if (x.tr.length && !plan) return false; if (plan) spendTravel(G, s, plan); pay(p, c);
    if (x.use) runOps(G, s, [{ u: [{ clm: k, n: n }], must: 1 }].concat(rest || []), main); else step(G, s, k, n, rest, main); return true;
  }
  // both markers: the extra for the first on this stone, then the step's own effect
  function step(G, s, k, n, rest, main) {
    var p = G.p[s], B = V.bd(G), r = nextRow(G, k, k === 'g' ? p.glass : p.note), sp = B.TRACK[r].sp[n]; if (sp.same != null) n = sp.same; var key = r + '.' + n, ops = [], t = G.tiles[key], what = k === 'g' ? 'magnifier' : 'notebook';
    if (k === 'g') { p.glass = r; p.gs = n; met(G, s, 'glass'); } else { p.note = r; p.ns = n; }
    log(G, s, nm(G, s) + '\'s ' + what + ' climbs to ' + (r === B.TOP ? 'the temple' : 'step ' + r) + '.', { k: 'research', row: r, what: what });
    if (G.tg && k === 'g' && r === G.tg.r && !G.tg.open) { G.tg.open = true; log(G, s, V.GUARD[G.tg.id].name + ' bars the climb!', { k: 'guardian', guard: G.tg.id }); }
    if (r === B.TOP) { G.templeOrder.push(s); ops = [{ tile: 1 }]; }
    else { if (t != null) { delete G.tiles[key]; ops = ops.concat(V.TILES[t]); log(G, s, nm(G, s) + ' is first on this stone: ' + V.opText(V.TILES[t]) + '.', { k: 'first', row: r }); } if (r === 7 && snake(G)) ops.push({ tile: 1, from: 'seven' }); if (G.pool && G.pool[r]) ops.push({ tile: 1, key: String(r) }); ops = ops.concat(B.TRACK[r][k]); }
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
    var x = G.sites[i], p = G.p[s], S = x.lvl === 1 ? G.s1 : G.s2; if (cp !== true) p.res.compass -= Math.max(0, V.DISC[x.lvl] - (cp || 0));   // cp true: paid already, the place was chosen from two
    if (p.dbl === 'site' && S.length > 1 && cp !== true) { G.q = { h: 'pair', seat: s, ops: rest || [], main: main, d: { of: 'site', i: i, a: [S.pop(), S.pop()] } }; return; }
    x.tile = S.pop(); p.found++; met(G, s, 'find'); log(G, s, nm(G, s) + ' discovers ' + V.SITE[x.tile].name + '!', { k: 'discover', site: i, tile: x.tile });
    var gift = []; if (x.idol) { p.idols.push({ id: x.idol, used: false }); gift = V.IDOL[x.idol].gift; log(G, s, nm(G, s) + ' finds the ' + V.IDOL[x.idol].name + '.', { k: 'idolfind', idol: x.idol }); }
    if (x.idol2) { p.idols.push({ id: x.idol2, used: false }); log(G, s, nm(G, s) + ' finds a second idol, the ' + V.IDOL[x.idol2].name + '.', { k: 'idolfind2', idol: x.idol2 }); } x.idol = x.idol2 = null;
    if (p.blind && gift.length) gift = [{ or: [gift, [{ x: 1 }]] }]; runOps(G, s, gift.concat([{ dig: i }, { wake: i }], rest || []), main);
  }
  function digSite(G, s, i, rest, main) {
    var x = G.sites[i], p = G.p[s]; if (x.occ === -1) x.occ = s; else x.o2 = s; p.ex--; met(G, s, 'crew'); useSite(G, s, i, rest, main, ' digs at ');
  }
  function useSite(G, s, i, rest, main, verb) {
    var site = V.SITE[G.sites[i].tile], plain = !site.use && !site.alt; if (plain) gain(G.p[s], site.rew);
    log(G, s, nm(G, s) + verb + site.name + (plain ? ': +' + V.resText(site.rew) + '.' : '.'), { k: 'dig', site: i, g: plain ? site.rew : null });
    runOps(G, s, (plain ? site.more : V.siteOps(site)).concat(rest || []), main);
  }
  function beatIt(G, s, i) { if (i === 't') { G.tg = Object.assign({}, G.tg, { done: true }); G.p[s].guards.push({ id: G.tg.id, used: false }); log(G, s, nm(G, s) + ' beats ' + V.GUARD[G.tg.id].name + '! The climb is free. +' + V.GUARD_VP + ' points and a gift.', { k: 'beat', guard: G.tg.id }); return; } var x = G.sites[i], p = G.p[s]; p.guards.push({ id: x.guard, used: false }); log(G, s, nm(G, s) + ' beats ' + V.GUARD[x.guard].name + '! +' + V.GUARD_VP + ' points and a gift.', { k: 'beat', site: i, guard: x.guard }); x.guard = null; }
  function takeCard(G, s, r, off, rest, main, kind, to, burn) {
    var p = G.p[s], sh = typeof r === 'string' && r[0] === 's', id = r === 'top' ? stackOf(G, kind).pop() : sh ? p.shelf.splice(+r.slice(1), 1)[0] : G.row[r], c = card(id); payCard(p, id, off); if (r !== 'top' && !sh) G.row[r] = null; refillRow(G); met(G, s, c.t === 'item' ? 'item' : 'art');
    if (sh && !p.shelf.length && p.more) { p.more = false; p.shelf = G.arts.splice(-3); p.box = { compass: p.box.compass + 1, tablet: p.box.tablet }; log(G, s, nm(G, s) + ' fills the shelf again and puts 1 compass into the case.', { k: 'case' }); }
    if (c.t === 'item') { if (to === 'hand') p.hand.push(id); else if (to) p.deck.unshift(id); else p.deck.push(id); log(G, s, nm(G, s) + (off >= 9 ? ' takes ' : ' buys ') + c.name + (to === 'hand' ? ' into the hand.' : to ? ' (on top of the deck).' : ' (under the deck).'), { k: 'buy', card: id }); var put = []; if (to !== 'hand' && p.hand.indexOf('p-parcel') >= 0) put.push([{ post: id }]); if (p.net && !to) put.push([{ lift: id }]); runOps(G, s, (put.length ? [{ or: put, why: 'put' }] : []).concat(rest || []), main); }
    else { p.play.push(id); log(G, s, nm(G, s) + ' takes the artifact ' + c.name + ' and uses it at once.', { k: 'buy', card: id }); var ops = c.ref > 'a35' ? bind(c.ops, id).map(function (o) { return o.or ? { or: o.or.filter(function (x) { return !x[0].hand; }) } : o; }) : c.ops; runOps(G, s, (ops[0].p || ops[0].fear || ops[0].gx || ops[0].unset ? [{ or: [ops], may: id }] : ops).concat(burn ? [{ ex: 1, id: id }] : [], rest || []), main); }   // a use that costs something is offered, not forced
  }
  // ------------------------------------------------------------ apply
  function apply(G, m) {
    var s = actor(G); if (s < 0) return { ok: false, err: 'game over' };
    if (!G.mute && !moves(G).some(function (x) { return same(x, m); }) && !anySlot(G, s, m)) return { ok: false, err: 'illegal move ' + JSON.stringify(m) };
    var p = G.p[s], x, plan, no = { ok: false, err: 'cannot pay ' + JSON.stringify(m) }; G.ev = [];
    if (m.t === 'ans') { if (G.q.h === 'go' && m.v != null && m.pay && !planOf(G, s, known(G.sites[m.v]) ? digCost(G.sites[m.v]) : G.sites[m.v].cost, m.pay, 0, G.q.d.go)) return no; answer(G, s, m.v === undefined ? null : m.v, m.pay); return { ok: true }; }
    if (m.t === 'boon') { var g = p.guards[m.k] = { id: p.guards[m.k].id, used: true }; log(G, s, nm(G, s) + ' uses the gift of ' + V.GUARD[g.id].name + '.', { k: 'boon' }); runOps(G, s, m.alt === 'up' ? [V.UPG] : m.alt === 'bird' ? [{ bird: 1 }] : V.GUARD[g.id].boon, false); return { ok: true }; }
    if (m.t === 'idol') { var d = p.idols[m.k] = { id: p.idols[m.k].id, used: true }, sh = giftsOf(p)[m.sh]; if (p.lead) { d.sl = m.sl; if (sh.main) G.turns++; } log(G, s, nm(G, s) + ' sets the ' + V.IDOL[d.id].name + ' in a shrine: ' + sh.text + '.', { k: 'idol' }); runOps(G, s, p.lead && slotsOf(p)[m.sl].fear ? [{ fear: 1 }].concat(sh.ops) : sh.ops, !!sh.main); return { ok: true }; }
    if (m.t === 'bird') { G.turns += V.BIRD[m.k].free ? 0 : 1; p.bird = 0; log(G, s, nm(G, s) + ' calls the hawk back.', { k: 'bird' }); runOps(G, s, V.BIRD[m.k].ops, !V.BIRD[m.k].free); return { ok: true }; }
    if (m.t === 'camp') { G.turns++; p.tent = true; p.ex--; var hc = V.HELP[G.helpers[m.k][0]]; log(G, s, hc.name + ' the ' + hc.job + ' helps ' + nm(G, s) + ' in the camp.', { k: 'help' }); runOps(G, s, hc.s, true); return { ok: true }; }
    if (m.t === 'asst') { var h = p.helpers[m.k] = { id: p.helpers[m.k].id, gold: p.helpers[m.k].gold, used: true }, A = V.HELP[h.id]; if (A.main) G.turns++; log(G, s, A.name + ' the ' + A.job + ' helps ' + nm(G, s) + '.', { k: 'help' }); runOps(G, s, h.gold ? A.g : A.s, A.main); return { ok: true }; }
    if (m.t === 'play') {
      var id = p.hand.splice(m.i, 1)[0], c = card(id); p.play.push(id); if (c.t === 'art') { if (p.box && p.box.tablet) p.box = { compass: p.box.compass, tablet: p.box.tablet - 1 }; else p.res.tablet--; } if (!c.free || m.b) G.turns++;
      log(G, s, nm(G, s) + ' plays ' + c.name + (c.t === 'art' ? ' (1 tablet)' : '') + '.', { k: 'play', card: id });
      runOps(G, s, bind(m.b ? c.main : c.ops, id), !c.free || !!m.b); return { ok: true };
    }
    var sc = snackCost(m.sn == null ? -1 : m.sn), sn = m.sn == null ? -1 : m.sn;
    if (m.t === 'dig') { x = G.sites[m.s]; plan = planOf(G, s, digCost(x), m.pay, sc.coin); if (!plan) return no; G.turns++; spendTravel(G, s, plan); moveOn(G, s, sn); digSite(G, s, m.s, [], true); return { ok: true }; }
    if (m.t === 'disc') {
      x = G.sites[m.s]; plan = planOf(G, s, x.cost, m.pay, sc.coin); if (!plan) return no; G.turns++; spendTravel(G, s, plan); moveOn(G, s, sn); discover(G, s, m.s, 0, [], true); return { ok: true };
    }
    if (m.t === 'beat') { x = G.sites[m.s]; var gd = V.GUARD[m.s === 't' ? G.tg.id : x.guard]; plan = gd.tr.length ? planOf(G, s, gd.tr, m.pay, gd.cost.coin) : null; if (gd.tr.length && !plan) return no; G.turns++; if (plan) spendTravel(G, s, plan); pay(p, gd.cost); runOps(G, s, gd.use ? [{ u: [{ bt: m.s }], must: 1 }] : [{ bt: m.s }], true); return { ok: true }; }
    G.turns++;
    if (m.t === 'pass') {   // cards left in hand: keep the ones named, the others go to the play area
      leave(G, s, m.keep || []); return { ok: true };
    }
    if (m.t === 'buy') { takeCard(G, s, m.r, 0, [], true); return { ok: true }; }
    if (m.t === 'res') return climb(G, s, m.k, m.n, null, m.pay, [], true) ? { ok: true } : no;
    if (m.t === 'temple') { takeTile(G, s, m.k); endTurn(G); return { ok: true }; }
    return { ok: false, err: 'unknown move' };
  }
  function takeTile(G, s, k, off) { var t = V.bd(G).TEMPLE[k], p = G.p[s]; pay(p, less(t.cost, off)); G.temple[k]--; p.temple.push(t.vp); log(G, s, nm(G, s) + ' takes a temple tile worth ' + t.vp + '.', { k: 'temple', vp: t.vp }); }
  function answer(G, s, v, own) {
    var q = G.q, p = G.p[s], rest = q.ops, main = q.main, d = q.d, x; G.q = null; if (v === null && q.h !== 'back' && q.h !== 'keep') return runOps(G, s, rest, main);
    switch (q.h) {
      case 'exile': if (v.z === 'tile') { p.fearTiles--; if (p.lead === 'seer') p.pileT++; log(G, s, nm(G, s) + ' gets rid of a fear tile.', { k: 'exile' }); break; }
        exileCard(G, s, p[v.z].splice(v.i, 1)[0]); break;
      case 'use': p.play.push(p.hand.splice(v, 1)[0]); return runOps(G, s, d.to.concat(rest), main);
      case 'or': if (d.left > 1) { runOps(G, s, d.opts[v].concat([{ pick: d.left - 1, of: d.opts.filter(function (o, i) { return i !== v; }) }], rest), main); return; } return runOps(G, s, d.opts[v].concat(d.two ? [{ or: d.opts.filter(function (o, i) { return i !== v; }) }] : [], rest), main);
      case 'buy': return takeCard(G, s, v, d.o, rest, main, d.k, d.to, d.burn);
      case 'site': moveOn(G, s, snacks(G, s)[0]); return digSite(G, s, v, (d.tw ? [{ on: v }] : []).concat(rest), main);
      case 'go': x = G.sites[v]; var gs1 = snacks(G, s)[0]; spendTravel(G, s, planOf(G, s, known(x) ? digCost(x) : x.cost, own, snackCost(gs1).coin || 0, d.go)); moveOn(G, s, gs1); return known(x) ? digSite(G, s, v, rest, main) : discover(G, s, v, d.cp, rest, main);
      case 'own': x = G.sites[v]; if (x.lvl === 2) pay(p, { compass: d.cost }); return useSite(G, s, v, rest, main, ' uses ');
      case 'gfrom': G.q = { h: 'gto', seat: s, ops: rest, main: main, d: { a: v } }; if (answers(G, s).length < 2) { G.q = null; break; } return;
      case 'gto': x = G.sites[d.a]; var gm = x.guard; x.guard = null; G.sites[v].guard = gm; log(G, s, V.GUARD[gm].name + ' moves to ' + V.SITE[G.sites[v].tile].name + '.', { k: 'gmove', site: v, guard: gm }); return useSite(G, s, v, rest, main, ' uses ');
      case 'home': comeHome(G, s, v); break;
      case 'keep': if (v === null) return leave(G, s, d.k); var ks = d.k.concat(v); if (ks.length === p.hand.length) return leave(G, s, ks); G.q = { h: 'keep', seat: s, ops: rest, main: main, d: { k: ks } }; return;   // never change d: the look-ahead shares it
      case 'mate': G.q = { h: 'swap', seat: s, ops: rest, main: main, d: { a: v } }; if (answers(G, s).length < 2) { G.q = null; break; } return;
      case 'swap': var od = p.helpers[d.a], nw = G.helpers[v].shift(); G.helpers[v].unshift(od.id); p.helpers[d.a] = { id: nw, gold: od.gold, used: false }; log(G, s, V.HELP[nw].name + ' the ' + V.HELP[nw].job + ' takes the place of ' + V.HELP[od.id].name + '.', { k: 'hire', id: nw }); break;
      case 'from': G.q = { h: 'to', seat: s, ops: rest, main: main, d: { l: d.l, a: v } }; if (answers(G, s).length < 2) { G.q = null; break; } return;
      case 'to': x = G.sites[d.a]; if (x.occ === s) x.occ = -1; else x.o2 = -1; p.ex++; return digSite(G, s, v, rest, main);
      case 'act': return useSite(G, s, v, (d.n > 1 ? [{ act: d.n - 1, no: d.no.concat(v), l: d.l, un: d.un }] : d.vol ? [{ lava: v }] : []).concat(rest), main, ' takes the goods of ');
      case 'beat': beatIt(G, s, v); break;
      case 'step': if (v.t != null) { takeTile(G, s, v.t, d.off); break; } if (d.r) return step(G, s, v.k, v.n, rest, main); climb(G, s, v.k, v.n, d.off, null, rest, main); return;
      case 'hire': var hid = G.helpers[v].shift(); p.helpers.push({ id: hid, gold: false, used: false }); log(G, s, nm(G, s) + ' hires ' + V.HELP[hid].name + ' the ' + V.HELP[hid].job + '.', { k: 'hire', id: hid }); break;
      case 'skill': var hk = V.HELP[G.helpers[v][0]][d.l]; p.used1 = v; if (d.und && G.helpers[v].length > 1) G.helpers[v].push(G.helpers[v].shift()); return runOps(G, s, hk.concat(rest), main);
      case 'up': p.helpers[v] = { id: p.helpers[v].id, gold: true, used: false }; log(G, s, nm(G, s) + ' trains ' + V.HELP[p.helpers[v].id].name + ' to gold.', { k: 'train', id: p.helpers[v].id }); break;
      case 'wake': p.helpers[v] = { id: p.helpers[v].id, gold: p.helpers[v].gold, used: false }; log(G, s, V.HELP[p.helpers[v].id].name + ' is ready again.', { k: 'wake' }); break;
      case 'rescue': var rid = G.rescue.splice(v, 1)[0]; p.helpers.push({ id: rid, gold: false, used: true }); log(G, s, nm(G, s) + ' rescues ' + V.HELP[rid].name + ' the ' + V.HELP[rid].job + '.', { k: 'hire', id: rid }); break;
      case 'look': var lk = seen(p, d), kp = lk.splice(v, 1)[0]; if (d.low) p.deck.splice(-d.n); else p.deck.splice(0, d.n); p.hand.push(kp); log(G, s, nm(G, s) + ' looks at ' + d.n + ' card' + (d.n > 1 ? 's' : '') + ' and keeps one.', { k: 'draw', n: 1 });
        if (d.back && lk.length) { p.deck = lk.concat(p.deck); G.q = { h: 'back', seat: s, ops: rest, main: main, d: { n: lk.length } }; return; } p.play = p.play.concat(lk); break;
      case 'xrow': dropRow(G, s, v); break;
      case 'ready': p.guards[v] = { id: p.guards[v].id, used: false }; log(G, s, 'The gift of ' + V.GUARD[p.guards[v].id].name + ' is ready again.', { k: 'ready' }); break;
      case 'tired': p.guards[v] = { id: p.guards[v].id, used: true }; log(G, s, nm(G, s) + ' turns down the gift of ' + V.GUARD[p.guards[v].id].name + '.', { k: 'tired' }); break;
      case 'aid': if (v.z === 'k') { p.hand.push(p.deck.splice(v.i, 1)[0]); log(G, s, nm(G, s) + ' keeps one of ' + d.n + ' cards.', { k: 'draw', n: 1 }); } else { exileCard(G, s, p.deck.splice(v.i, 1)[0]); if (d.out < 1 && d.n > 1) { G.q = { h: 'aid', seat: s, ops: rest, main: main, d: { n: d.n - 1, out: 1 } }; return; } } if (d.n > 2) { G.q = { h: 'order', seat: s, ops: rest, main: main, d: { n: d.n - 1, at: 0 } }; return; } break;
      case 'order': p.deck.splice(d.at, 0, p.deck.splice(v, 1)[0]); if (d.at < d.n - 2) { G.q = { h: 'order', seat: s, ops: rest, main: main, d: { n: d.n, at: d.at + 1 } }; return; } break;
      case 'bor': var bc = card(G.row[v]); log(G, s, nm(G, s) + ' uses ' + bc.name + ' at the stall.', { k: 'play', card: G.row[v] }); return runOps(G, s, bind(bc.ops, 'repairkit').concat(rest), main);
      case 'pair': var one1 = d.a[v], two1 = d.a[1 - v]; if (d.of === 'site') { var S5 = G.sites[d.i].lvl === 1 ? G.s1 : G.s2; S5.unshift(two1); S5.push(one1); return discover(G, s, d.i, true, rest, main); } G.guards.unshift(two1); G.sites[d.i].guard = one1; log(G, s, V.GUARD[one1].name + ' wakes at ' + V.SITE[G.sites[d.i].tile].name + '!', { k: 'guardian', site: d.i, guard: one1 }); break;
      case 'give': G.q = { h: 'take', seat: s, ops: rest, main: main, d: { a: v } }; return;
      case 'take': var sw1 = p.shelf[d.a]; p.shelf = p.shelf.slice(); p.shelf[d.a] = G.row[v]; G.row[v] = sw1; log(G, s, nm(G, s) + ' swaps ' + card(sw1).name + ' for ' + card(p.shelf[d.a]).name + '.', { k: 'swap' }); break;
      case 'gift': return runOps(G, s, V.IDOL[G.sites[v].idol].gift.concat(rest), main);
      case 'back': var bk = p.deck.splice(0, d.n), one = v === null ? [] : bk.splice(v, 1); p.deck = one.concat(p.deck); p.play = p.play.concat(bk); break;
      case 'dug': [G.gone].concat(G.p.map(function (x) { return x.exiled; })).some(function (L) { var at = L.indexOf(v); if (at >= 0) L.splice(at, 1); return at >= 0; }); p.deck.push(v); log(G, s, nm(G, s) + ' takes back ' + card(v).name + ' (under the deck).', { k: 'buy', card: v }); break;
      case 'tile': var t = (d.key ? G.pool[d.key] : G[d.from || 'tstack']).splice(v, 1)[0]; log(G, s, nm(G, s) + ' picks an extra: ' + V.opText(V.TILES[t]) + '.'); return runOps(G, s, V.TILES[t].concat(rest), main);
    }
    runOps(G, s, rest, main);
  }
  function same(a, b) { if (a.t !== b.t) return false; if (a.t === 'ans') return JSON.stringify(a.v) === JSON.stringify(b.v === undefined ? null : b.v); for (var i = 0, K = ['i', 's', 'r', 'k', 'sh', 'n', 'sl']; i < 7; i++) if (a[K[i]] !== undefined && a[K[i]] !== b[K[i]]) return false; return (a.alt || 0) === (b.alt || 0) && (a.b || 0) === (b.b || 0) && (a.sn == null ? -1 : a.sn) === (b.sn == null ? -1 : b.sn); }
  // ------------------------------------------------------------ turn / round flow
  function endTurn(G, passed) {
    var cur = G.turn; G.p[cur].trav = []; if (G.x) { G.p[cur].dbl = null; G.p[cur].blind = 0; }
    if (G.rival) { if (!passed) rivalTurn(G); else while (G.rival.deck.length) rivalTurn(G); }   /* after you pass the rival crew plays out its tiles */
    if (G.p.every(function (p) { return p.passed; })) return endRound(G);
    for (var k = 1; k <= G.np; k++) { var n = (cur + k) % G.np; if (!G.p[n].passed) { G.turn = n; return; } }
  }
  function endRound(G) {
    if (G.tg && G.tg.open && !G.tg.done) G.p.forEach(function (p, i) { if (!p.brave) [p.glass, p.note].forEach(function (r) { if (r === G.tg.r) { takeDread(G, i, 'play'); log(G, i, nm(G, i) + ' stands before ' + V.GUARD[G.tg.id].name + ' and takes Dread.', { k: 'fear' }); } }); });
    if (G.x) G.p.forEach(function (p) { if (p.tent) { p.tent = false; p.ex++; } p.net = p.rider = 0; if (p.lead === 'patron') { [p.play, p.deck, p.hand, p.exiled].forEach(function (L) { var z = L.indexOf('p-parcel'); if (z >= 0) L.splice(z, 1); }); p.hand.push('p-parcel'); } });
    G.sites.forEach(function (x) { ['occ', 'o2'].forEach(function (z) { var s = x[z]; if (s != null && s >= 0) { if (x.guard && !G.p[s].brave) { var tile = takeDread(G, s, 'play'); log(G, s, nm(G, s) + ' flees ' + V.GUARD[x.guard].name + (tile ? ' and takes a fear tile (-2): no Dread cards left.' : ' and takes a Dread card.'), { k: 'fear' }); } G.p[s].ex++; } if (s != null) x[z] = -1; }); });
    G.p.forEach(function (p) { p.deck = p.deck.concat(shuf(G, p.play)); p.play = []; p.passed = false; p.wild = p.brave = false; p.helpers = p.helpers.map(function (h) { return { id: h.id, gold: h.gold, used: false }; }); });   // the play area is shuffled and put under the deck (items bought this round stay above it)
    if (G.round >= G.rounds) return endGame(G);
    var n = nItems(G), red = G.x && G.x.red; (red ? [n - 2, n - 1, n, n + 1] : [n - 1, n]).forEach(function (z) { if (z >= 0 && z < V.ROW && G.row[z]) { G.gone.push(G.row[z]); G.row[z] = null; } });   // the two cards beside the moon marker leave
    G.round++; refillRow(G);
    G.p.forEach(function (p) { draw(G, p, Math.max(0, V.HAND - p.hand.length)); }); if (G.x) G.p.forEach(function (p) { dawn(G, p); });
    G.first = (G.first + 1) % G.np; G.turn = G.first;
    if (G.rival) { if (G.goals) G.goals = []; rivalDeal(G); rivalTurn(G); if (G.goals) goalDeal(G); }
    log(G, -1, 'Round ' + G.round + ' begins.', { k: 'round', round: G.round });
  }
  // a Dread card from the supply; when it is empty, a fear tile (-2 points) instead. Returns true for a tile.
  function takeDread(G, s, where) { var p = G.p[s]; if (G.dread > 0) { G.dread--; p[where].push('dread'); return false; } if (tilesOut(G) < V.FEAR_TILES) p.fearTiles++; return true; }
  function tilesOut(G) { return G.p.reduce(function (a, p) { return a + p.fearTiles + (p.pileT || 0); }, 0); }
  function endGame(G) {
    G.phase = 'over'; var all = G.p.map(function (p, i) { return score(G, i).total; }); if (G.rival) all.push(rivalScore(G));
    var best = Math.max.apply(null, all), win = []; all.forEach(function (v, i) { if (v === best) win.push(i); });
    if (win.length > 1) { var tb = win.map(function (i) { var t = G.templeOrder.indexOf(i >= G.np ? -2 : i); return (t >= 0 ? 1000 - t * 100 : 0) + (i >= G.np ? V.bd(G).GLASS_VP[G.rival.row] + (G.rival.note ? V.bd(G).NOTE_VP[G.rival.note] : 0) : score(G, i).research); }), m = Math.max.apply(null, tb); win = win.filter(function (i, k) { return tb[k] === m; }); }
    G.winner = win.length === 1 ? (win[0] === G.np ? -2 : win[0]) : -1;
    log(G, -1, 'The expedition ends. ' + (G.winner === -1 ? 'A tie!' : (G.winner === -2 ? G.rival.name : G.p[G.winner].name) + ' wins.'), { k: 'over' });
  }
  function glassVP(G, s, row) { if (row < V.bd(G).TOP) return V.bd(G).GLASS_VP[row]; var t = G.templeOrder.indexOf(s); return V.bd(G).ARRIVE[Math.min(3, t < 0 ? G.templeOrder.length : t)]; }
  function score(G, s) {
    var p = G.p[s], cards = 0, fear = -2 * p.fearTiles; [p.deck, p.hand, p.play].forEach(function (L) { L.forEach(function (id) { var c = V.CARDS[id]; if (c.t === 'fear') fear += c.vp; else cards += c.vp; }); });
    var research = V.bd(G).NOTE_VP[p.note] + glassVP(G, s, p.glass), temple = p.temple.reduce(function (a, b) { return a + b; }, 0), idols = p.idols.length * V.IDOL_VP, guards = p.guards.length * V.GUARD_VP;
    var used = 0, slots = 0; p.idols.forEach(function (d) { if (d.used) used++; }); if (p.lead) { var S = slotsOf(p); freeSlots(p).forEach(function (i) { slots += S[i].v; }); } else for (var i = used; i < V.SLOTS; i++) slots += V.IDOL_SLOT_VP[i];
    return { research: research, temple: temple, idols: idols, slots: slots, guards: guards, cards: cards, fear: fear, total: research + temple + idols + slots + guards + cards + fear };
  }
  // ------------------------------------------------------------ the rival crew (alone): blocks places, takes cards, climbs. No goods, no Dread.
  function rivalDeal(G) { G.rival.deck = shuf(G, V.RIVAL.map(function (c) { return c.id; })); G.rival.played = []; }
  function rivalScore(G) { var R = G.rival; return R.vp + glassVP(G, -2, R.row) + (R.note ? V.bd(G).NOTE_VP[R.note] : 0) + (fierce(R, 'rv-scout') ? R.ni : 0); }
  function fierce(R, id) { return !!R.fierce && R.fierce.indexOf(id) >= 0; }
  // ---- solo add-on: the crew's goals of this round. The first who does the thing turns the card over; the crew takes a tile worth 2 for it
  function goalDeal(G) {
    var D = shuf(G, V.GOALS.map(function (g) { return g.id; })), did = G.goalPre || [], ok = D.filter(function (id) { return did.indexOf(id) < 0; }); G.goals = ok.slice(0, G.goalN).map(function (id, i) { return { id: id, vp: G.goalTop && !i ? 4 : 2, by: null }; }); G.goalPre = null;
  }
  function met(G, s, id) {
    if (!G.goals) return;
    if (id === 'crew') { var n = G.sites.filter(function (x) { return x.occ === s || x.o2 === s; }).length + (s >= 0 && G.p[s].snack ? G.p[s].left.length : 0); if (n < (s === -2 ? 3 : 2)) return; }
    if (s === -2 && !G.goals.length) { G.goalPre = (G.goalPre || []).concat(id); return; }   // the crew's opening turn comes before the cards: such a goal is swapped
    var i = G.goals.findIndex(function (g) { return g.id === id && g.by == null; }); if (i < 0) return; var g = G.goals[i], R = G.rival; G.goals = G.goals.slice(); G.goals[i] = { id: id, vp: g.vp, by: s };
    if (s === -2) { R.vp += g.vp; R.gp = (R.gp || 0) + g.vp; G.twos -= g.vp / 2; if (G.twos < 0) { G.twos += 3; } }   // out of small tiles: three of them become one worth 6
    log(G, s, nm(G, s) + (s === -2 ? ' reaches a goal first: ' + goalOf(id).say + ', +' + g.vp + ' points.' : ' was first: ' + goalOf(id).say + '. The crew gets nothing for it.'), { k: 'goal', goal: id });
  }
  function goalOf(id) { return V.GOALS.filter(function (g) { return g.id === id; })[0]; }
  // rows from the beach up: camps, the lower ruins, the upper ruins, the deep ruins
  function rowOf(G, x) { return x.lvl === 0 ? 0 : x.lvl === 2 ? 3 : G.sites.indexOf(x) - V.CAMP.length < 4 ? 1 : 2; }
  // every tie goes to the left or the right, as the arrow on the back of the next tile says; after the last tile the first used one decides
  function arrow(R) { var id = R.deck.length ? R.deck[0] : R.played[0], t = V.RIVAL.filter(function (x) { return x.id === id; })[0]; return t[fierce(R, id) ? 'f' : R.bold.indexOf(id) >= 0 ? 'b' : 'l']; }
  function rivalTurn(G) {
    var R = G.rival; if (!R.deck.length) return; var id = R.deck.shift(), c = V.RIVAL.filter(function (x) { return x.id === id; })[0], bold = R.bold.indexOf(id) >= 0, wild = fierce(R, id), a = c.a, said = 'waits', last = G.round >= G.rounds, k = c.k; R.played.push(id);
    var left = arrow(R) === 'left', side = function (L) { return L.length ? L[left ? 0 : L.length - 1] : null; }, row = function (L, f) { var m = f.apply(null, L.map(function (x) { return rowOf(G, x); })); return side(L.filter(function (x) { return rowOf(G, x) === m; })); };
    if (a === 'dig') { var d = row(G.sites.filter(function (x) { return known(x) && x.occ === -1 && V.SITE[x.tile].rew[k]; }), Math.max); if (d) { d.occ = -2; said = 'digs at ' + V.SITE[d.tile].name; G.ev.push({ s: -2, k: 'dig', site: G.sites.indexOf(d) }); met(G, -2, 'crew'); } }
    if (a === 'scout' && (!last || bold)) {   // printed on the tile: which level and whether a guardian wakes, round by round
      var F = V.RIVAL_FIND[wild ? 'fierce' : bold ? 'bold' : 'calm'][Math.min(G.round, V.ROUNDS) - 1] || [2, 0], lv = F[0], u = row(G.sites.filter(function (x) { return x.lvl === lv && !x.tile && x.occ === -1; }), Math.min), S = lv === 1 ? G.s1 : G.s2;
      if (u && S.length) { u.tile = S.pop(); u.occ = -2; var face = V.opText(V.IDOL[u.idol].gift), dup = R.idols.indexOf(face) >= 0; R.vp += dup ? 2 : 3; if (!dup) R.idols.push(face); if (u.idol2) R.vp += 2; if (R.fierce) R.ni += u.idol2 ? 2 : 1; u.idol = u.idol2 = null; if (F[1] && G.guards.length) u.guard = G.guards.pop();
        said = 'discovers ' + V.SITE[u.tile].name + (u.guard ? '; ' + V.GUARD[u.guard].name + ' wakes' : ''); G.ev.push({ s: -2, k: 'discover', site: G.sites.indexOf(u), tile: u.tile }); met(G, -2, 'find'); met(G, -2, 'crew'); }
    }
    if (a === 'hunt' && (!last || bold)) { if (G.tg && !G.tg.done && (R.row === G.tg.r || R.note === G.tg.r)) { G.tg = Object.assign({}, G.tg, { done: true }); R.vp += V.GUARD_VP; said = 'beats ' + (G.tg.open ? V.GUARD[G.tg.id].name : 'the guardian of the climb'); if (wild) said += rivalNote(G, R, side); return rivalSaid(G, R, said, id); } var gs = row(G.sites.filter(function (x) { return x.guard && x.occ === -2; }), Math.max); if (gs) { said = 'beats ' + V.GUARD[gs.guard].name; R.vp += V.GUARD_VP; G.ev.push({ s: -2, k: 'rivalbeat', site: G.sites.indexOf(gs) }); gs.guard = null; if (wild) said += rivalNote(G, R, side); } else a = 'study'; }
    if (a === 'study' && (!last || bold)) {
      for (var go = c.a === 'study' && wild && last ? 2 : 1, w = []; go > 0; go--) w.push(rivalClimb(G, R, side)); said = w.filter(Boolean).join(' and ') || said; if (c.a === 'hunt' && wild) said += rivalNote(G, R, side);
      if (c.a === 'study') { var hm = Math.max.apply(null, G.helpers.map(function (x) { return x.length; })); if (hm) side(G.helpers.filter(function (x) { return x.length === hm; })).shift(); }
    }
    if (a === 'buyi' || a === 'buya') {
      var take = function (want, top) {
        var C = G.row.map(function (x, r) { return r; }).filter(function (r) { return G.row[r] && card(G.row[r]).t === want; }), pv = function (r) { return card(G.row[r]).vp; }; if (!C.length) return null;
        var bv = (top ? Math.max : Math.min).apply(null, C.map(pv)), best = side(C.filter(function (r) { return pv(r) === bv; })), cd = card(G.row[best]); R.vp += cd.vp; G.row[best] = null; G.ev.push({ s: -2, k: 'rivalbuy', r: best }); refillRow(G); met(G, -2, want); return cd.name;
      }, A = a === 'buyi' ? ['item', 'art'] : ['art', 'item'], got = [take(A[0], bold), wild ? take(A[1], false) : null].filter(Boolean);
      if (got.length) said = 'takes ' + got.join(' and ') + ' from the stall';
    }
    rivalSaid(G, R, said, id);
  }
  function rivalClimb(G, R, side) {
    var B = V.bd(G); if (R.row < B.TOP) { var nr = nextRow(G, 'g', R.row), nx = side(B.TRACK[nr].sp.map(function (x, n) { return x.from.indexOf(R.rs) >= 0 && x.k !== 'n' ? { n: x.same == null ? n : x.same } : null; }).filter(Boolean)); R.row = nr; R.rs = nx.n; delete G.tiles[R.row + '.' + nx.n]; if (G.pool && G.pool[R.row]) G.pool[R.row].shift(); if (snake(G) && R.row === 4) G.rescue.shift(); if (snake(G) && R.row === 7) G.seven.shift(); if (R.row === B.TOP) { G.templeOrder.push(-2); G.tstack.shift(); } met(G, -2, 'glass'); return 'climbs to ' + (R.row === B.TOP ? 'the temple' : 'step ' + R.row); }
    var t6 = side([1, 2].filter(function (i) { return G.temple[i] > 0; })); if (t6) { G.temple[t6]--; R.vp += 6; return 'takes a temple tile worth 6'; } return '';
  }
  // the fierce hunt: the notebook follows, never above the magnifier; it takes the extras on its way
  function rivalNote(G, R, side) {
    var B = V.bd(G), nr = nextRow(G, 'n', R.note); if (nr == null || nr > R.row || nr >= B.TOP || !B.TRACK[nr]) return ''; var nx = side(B.TRACK[nr].sp.map(function (x, n) { return x.from.indexOf(R.ns) >= 0 && x.k !== 'g' ? { n: x.same == null ? n : x.same } : null; }).filter(Boolean)); if (!nx) return '';
    R.note = nr; R.ns = nx.n; delete G.tiles[nr + '.' + nx.n]; if (G.pool && G.pool[nr]) G.pool[nr].shift(); if (snake(G) && nr === 7) G.seven.shift(); return ' and its notebook climbs to step ' + nr;
  }
  function rivalSaid(G, R, said, id) { log(G, -2, R.name + ' ' + said + '.', { k: 'rival', card: id }); }
  // ------------------------------------------------------------ invariants + text
  function check(G) {
    var errs = [], seen = {}, dn = G.dread, hs = 0;
    G.p.forEach(function (p, i) {
      for (var k in p.res) if (p.res[k] < 0 || p.res[k] !== Math.floor(p.res[k])) errs.push('seat ' + i + ' ' + k + ' = ' + p.res[k]);
      var on = 0; G.sites.forEach(function (x) { on += (x.occ === i) + (x.o2 === i); }); if (on + p.ex + (p.tent ? 1 : 0) !== expl(p)) errs.push('seat ' + i + ' explorers ' + on + '+' + p.ex);
      if (p.note > p.glass) errs.push('seat ' + i + ' notebook above magnifier'); dn += p.pile || 0; if (p.glass > V.bd(G).TOP) errs.push('seat ' + i + ' glass too high'); if (p.helpers.length > 2) errs.push('seat ' + i + ' has 3 helpers'); hs += p.helpers.length;
      p.deck.concat(p.hand, p.play, p.exiled).forEach(function (id) { var c = card(id); if (!c) return errs.push('bad card ' + id); if (id === 'dread') dn++; else { if (seen[id + (c.t === 'basic' ? i : '')]) errs.push('dup owned ' + id); seen[id + (c.t === 'basic' ? i : '')] = 1; } });
    });
    G.row.concat(G.items, G.arts, G.gone || [], G.mart || [], [].concat.apply([], G.p.map(function (p) { return p.shelf || []; }))).forEach(function (id) { if (id) { if (seen[id]) errs.push('dup ' + id); seen[id] = 1; } });
    if (dn !== V.DREAD_SUPPLY) errs.push('dread count ' + dn); if (tilesOut(G) > V.FEAR_TILES) errs.push('fear tiles ' + tilesOut(G));
    if (!G.rival && hs + G.helpers.reduce(function (a, L) { return a + L.length; }, 0) + (G.rescue || []).length !== (G.hn || 12)) errs.push('helpers lost');
    if (G.phase === 'play' && actor(G) >= 0 && !moves(G).length) errs.push('stuck: no moves');
    return errs;
  }
  function text(G) {
    return 'Round ' + G.round + '/' + G.rounds + ' turn ' + G.turn + (G.q ? ' q=' + G.q.h : '') + '\n' + G.p.map(function (p, i) { return i + ' ' + p.name + ' ' + JSON.stringify(p.res) + ' hand ' + p.hand.join(',') + ' note ' + p.note + ' glass ' + p.glass + ' vp ' + score(G, i).total; }).join('\n');
  }
  var VG = { newGame: newGame, stopGame: stopGame, moves: moves, apply: apply, actor: actor, score: score, rivalScore: rivalScore, goalOf: goalOf, fierce: fierce, check: check, text: text, clone: clone, sim: sim, trOf: trOf, mayGo: mayGo, payPlan: payPlan, planOf: planOf, canOps: canOps, canGuard: canGuard, digCost: digCost, steps: steps, freeSite: freeSite, known: known, seen: seen, pile: pile, loose: loose, mine: mine, card: card, cardCost: cardCost, less: less, has: has, same: same, rowOf: rowOf, arrow: arrow, expl: expl, slotsOf: slotsOf, giftsOf: giftsOf, freeSlots: freeSlots, snacks: snacks, snackCost: snackCost, afford: afford, artTab: artTab, onStep: onStep, canStep: canStep, tilesFor: tilesFor, nextRow: nextRow, snake: snake, rites: rites, reached: reached, rng: rng, shuf: shuf, nItems: nItems, CAN: CAN, V: V };
  if (typeof module !== 'undefined' && module.exports) module.exports = VG; else root.VG = VG;
})(typeof window !== 'undefined' ? window : this);
