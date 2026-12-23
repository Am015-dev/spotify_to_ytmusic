/* Vinegrave rules engine. All state in one JSON-safe G. Node + page (window.VG).
   VG.newGame(o) · VG.moves(G) (for the seat to act) · VG.apply(G, m) -> {ok, err} · VG.actor(G) · VG.score(G, s) · VG.check(G) (invariants) · VG.text(G)
   Main actions: dig{s} disc{s} beat{s} buy{r} play{i} res{k:'g'|'n', n:stone} temple{k} pass{keep:[hand index]} · asst{k} (the buyer)
   With the leaders of box x4: play{i, b:1} (a card's second, main effect) camp{k} (marshal: a waiting helper) bird{k} (hawker) idol{.., sl:shrine} boon{.., alt:'up'|'bird'} beat{s:'t'} (the guardian on the climb) buy{r:'s0'} (scholar's shelf) dig/disc{.., sn:snack}
   Free actions: play{i} (cards marked free) boon{k} idol{k,sh} asst{k} · answers to G.q: ans{v}. dig, disc and beat take an optional pay:{cards:[hand index], coins:n}. */
(function (root) {
  var V = (typeof module !== 'undefined' && module.exports) ? require('./scholar.js') : root.VD;
  function rng(G) { var t = G.rng = (G.rng + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function shuf(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng(G) * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  // a light copy for thinking ahead: no log, no words
  function copyP(p) { var r = p.res, q = { name: p.name, ai: p.ai, style: p.style, res: { coin: r.coin, compass: r.compass, tablet: r.tablet, arrow: r.arrow, jewel: r.jewel }, deck: p.deck.slice(), hand: p.hand.slice(), play: p.play.slice(), ex: p.ex, note: p.note, ns: p.ns, glass: p.glass, gs: p.gs, guards: p.guards.slice(), idols: p.idols.slice(), temple: p.temple.slice(), helpers: p.helpers.slice(), trav: p.trav.slice(), passed: p.passed, exiled: p.exiled.slice(), fearTiles: p.fearTiles, found: p.found, wild: p.wild, brave: p.brave };
    if (p.z) q.z = p.z; if (p.net) q.net = 1; if (p.block) q.block = true; if (p.rider) q.rider = 1; if (p.drawn) q.drawn = p.drawn; if (p.used1 != null) q.used1 = p.used1;
    if (p.lead) { q.lead = p.lead; q.bird = p.bird; q.tent = p.tent; q.pile = p.pile; q.pileT = p.pileT; q.dbl = p.dbl; q.blind = p.blind; q.more = p.more; if (p.shelf) q.shelf = p.shelf.slice(); if (p.box) q.box = { compass: p.box.compass, tablet: p.box.tablet }; if (p.snack) { q.snack = p.snack.slice(); q.left = p.left.slice(); } } return q; }
  function copyS(x) { return { id: x.id, lvl: x.lvl, cost: x.cost, tile: x.tile, occ: x.occ, o2: x.o2, guard: x.guard, idol: x.idol, idol2: x.idol2, shut: x.shut, both: x.both, c2: x.c2, xc: x.xc }; }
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
    o = o || {}; if (o.story) o = ST.options(o); var np = o.np || 2, seats = o.seats || [], tn = Math.max(2, np), r;
    var G = { v: 2, side: o.side === 2 ? 2 : 1, rng: (o.seed == null ? Math.floor(Math.random() * 1e9) : o.seed) >>> 0, np: np, round: 1, rounds: o.rounds || V.ROUNDS, turn: 0, first: 0, phase: 'play', q: null,
      p: [], sites: [], row: [], items: [], arts: [], s1: [], s2: [], guards: [], helpers: [], tiles: {}, tstack: [], temple: V.TEMPLE.map(function () { return tn; }), templeOrder: [], log: [], ev: [], winner: null, twist: o.twist || null, planeCost: 2, rival: null, turns: 0 };
    G.seed0 = G.rng; G.dread = V.DREAD_SUPPLY - 2 * np; G.first = G.turn = o.solo ? 0 : o.first === 'draw' ? Math.floor(rng(G) * np) : o.first || 0;   // the table chooses who starts; alone the crew does
    for (var i = 0; i < np; i++) {
      var st = V.START[(i - G.first + np) % np], sd = seats[i] || {};
      G.p.push({ name: sd.name || (i ? 'Explorer ' + (i + 1) : 'You'), ai: sd.ai || null, style: sd.style || 'mixed', res: { coin: st.coin, compass: st.compass, tablet: 0, arrow: 0, jewel: 0 },
        deck: shuf(G, V.START_DECK.slice()), hand: [], play: [], ex: V.EXPL, note: 0, ns: 0, glass: 0, gs: 0, guards: [], idols: [], temple: [], helpers: [], trav: [], passed: false, exiled: [], fearTiles: 0, found: 0 });
    }
    G.items = shuf(G, V.ITEMS.slice()); G.arts = shuf(G, V.ARTS.slice()); G.s1 = shuf(G, V.S1.slice()); G.s2 = shuf(G, V.S2.slice()); G.guards = shuf(G, V.GUARDS.slice());
    if (o.x4 || o.leaders || o.track || o.red || o.x5 || o.lead5 || o.x7) box4(G, o); if (o.story) ST.mix(G, o);
    var idols = shuf(G, V.IDOLS.concat(G.x && G.x.x4 ? V.X4.IDOLS : [], (G.x && G.x.x5) || (o.story && o.story.ch < 11) ? V.X5.IDOLS : [], o.x7 ? V.X7.IDOLS : []).filter(function (i) { return !V.bd(G).day || !V.IDOL[i].gift.some(function (q) { return q.take2 || q.d; }); })), open2 = np === 4 ? [0, 1, 2, 3, 4] : np === 3 ? shuf(G, [0, 1, 2, 3, 4]).slice(0, 2) : [];   // the second space of a camp: all with 4, two with 3, none with 2
    if (V.bd(G).CHAM) preIdols(G, idols, tn);
    (V.bd(G).CAMP || V.CAMP).forEach(function (c, k) { G.sites.push({ id: c.id, lvl: 0, cost: c.cost.slice(), tile: c.id, occ: -1, o2: open2.indexOf(k) >= 0 ? -1 : null, guard: null, idol: null, idol2: null }); if (c.b) G.sites[k].c2 = c.b; });
    V.bd(G).SLOT1.forEach(function (c) { G.sites.push({ id: 'l1-' + G.sites.length, lvl: 1, cost: c.slice(), tile: null, occ: -1, o2: null, guard: null, idol: idols.pop(), idol2: null }); });
    V.bd(G).SLOT2.forEach(function (c) { G.sites.push({ id: 'l2-' + G.sites.length, lvl: 2, cost: c.slice(), tile: null, occ: -1, o2: null, guard: null, idol: idols.pop(), idol2: idols.pop() }); });
    if (V.bd(G).x7) board7(G, idols, tn);
    var help = shuf(G, G.x ? swapped(G, V.HELPERS, (G.x.x4 ? V.X4.HELPERS : []).concat(G.x.x5 ? V.X5.HELPERS : [], G.x.x7 ? V.X7.HELPERS : [])) : V.HELPERS.slice()); G.gone = []; G.seven = []; G.rescue = snake(G) ? help.splice(0, tn) : []; var h3 = (snake(G) ? 3 : 4) + (help.length > 12 || (snake(G) && help.length > 10) ? 1 : 0); if (G.x) { G.hn = help.length + G.rescue.length; G.spare = idols; } G.helpers = [help.slice(0, h3), help.slice(h3, 2 * h3), help.slice(2 * h3)];   // second side: the lost explorers wait on step 4
    var T = shuf(G, V.TILES.slice(0, o.x7 ? 24 : 18).map(function (x, k) { return k; })); G.tstack = T.splice(0, tn);
    for (r = 1; r < V.bd(G).TOP; r++) V.bd(G).TRACK[r].sp.forEach(function (sp, n) { if (sp.tile && np >= sp.tile) G.tiles[r + '.' + n] = T.pop(); });
    if (G.track) { G.pool = {}; V.bd(G).pool.forEach(function (q) { G.pool[q] = T.splice(0, tn); }); if (V.bd(G).guard) G.tg = { id: G.guards.pop(), open: false, done: false, r: V.bd(G).guard }; if (V.bd(G).mart) { var mi = G.arts.findIndex(function (id) { return card(id).cost === 3; }); G.mart = G.arts.splice(mi, 1)[0]; shuf(G, G.arts); } if (V.bd(G).x5 || V.bd(G).x7) track5(G, T, tn); }
    if (snake(G)) G.seven = T.splice(0, np > 2 ? 3 : 2);
    for (r = 0; r < V.ROW; r++) G.row.push(null);
    refillRow(G);
    if (o.solo) { G.p[0].res.coin = 1; G.p[0].res.compass = 1; G.rival = { name: o.rivalName || 'Rival crew', lvl: o.rivalLevel == null ? 'normal' : o.rivalLevel, vp: 0, row: 0, rs: 0, idols: [], deck: [], played: [], bold: [] }; var act = shuf(G, ['rv-scout', 'rv-study', 'rv-hunt', 'rv-buyi', 'rv-buya']); var nb = V.RIVAL_BOLD[G.rival.lvl] == null ? +G.rival.lvl || 0 : V.RIVAL_BOLD[G.rival.lvl]; G.rival.bold = act.slice(0, nb);
      if (o.fierce) { var K = o.kinds, nf = o.fierce === true ? Math.max(0, nb - 5) : +o.fierce; G.rival.fierce = K ? act.filter(function (a) { return K[a] === 'fierce'; }) : act.slice(0, nf); if (K) G.rival.bold = act.filter(function (a) { return K[a]; }); G.rival.note = G.rival.ns = G.rival.ni = 0; }   // solo add-on: fierce tiles do all a bold one does and more; +1 for each bold, +2 for each fierce
      if (o.goals) { G.goals = []; G.goalN = o.goals === true ? 3 : +o.goals; G.goalTop = !!o.goalTop; G.twos = 6; } }
    applyTwist(G, o.twist); if (o.story) ST.setup(G, o);
    G.p.forEach(function (p) { draw(G, p, V.HAND - p.hand.length); }); if (G.x) G.p.forEach(function (p) { dawn(G, p); });
    if (G.rival) { rivalDeal(G); if (!o.story) rivalTurn(G); if (G.goals) goalDeal(G); } if (o.story) ST.begin(G);   /* the rival crew starts every round */
    log(G, -1, 'Round 1 begins.');
    return G;
  }
  // ------------------------------------------------------------ box x4: more pieces, leaders, two climbs, the red moon marker. Nothing here runs with the switches off
  function snake(G) { return G.side === 2 && (!G.track || !!V.CLIMBS[G.track].far); }   // the far shore's own climb: rescue on step 4, extras to choose from on step 7
  function swapped(G, L, more) { return L.concat(more).map(function (id) { return G.x.swap && V.X4.SWAP[id] || id; }); }   // with leaders two pieces are changed for their new printings
  function box4(G, o) {
    var L = o.leaders === true ? [] : o.leaders || [], B = V.X4, n = !!o.x4; G.x = { x4: n, lead: !!(o.leaders || o.lead5), red: !!o.red, x5: !!o.x5, x7: !!o.x7 }; G.x.swap = !!o.leaders && (!o.lead5 || o.lead4 || o.leaders === true || L.some(function (id) { return V.LEADS.indexOf(id) >= 0; })) && (o.lead4 || !(L.length && L.every(function (id) { return !id || V.LEADS5.indexOf(id) >= 0; }))); G.spare = []; if (o.track) G.track = o.track;
    if (n) { G.items = shuf(G, G.items.concat(B.ITEMS)); G.s1 = shuf(G, G.s1.concat(B.S1)); G.s2 = shuf(G, G.s2.concat(B.S2)); G.guards = shuf(G, G.guards.concat(B.GUARDS)); }
    if (n || G.x.lead) G.arts = shuf(G, swapped(G, V.ARTS, n ? B.ARTS : []));
    if (o.x5) { var X = V.X5; G.items = shuf(G, G.items.concat(X.ITEMS)); G.arts = shuf(G, G.arts.concat(X.ARTS)); G.s1 = shuf(G, G.s1.concat(X.S1)); G.s2 = shuf(G, G.s2.concat(X.S2)); G.guards = shuf(G, G.guards.concat(X.GUARDS)); var en = {}; for (var ek = 1; ek < 6; ek++) en[ek] = shuf(G, X.DECK[ek].slice()); setz(G, { enc: en }); }
    if (o.x7) { var Y = V.X7; G.s1 = shuf(G, G.s1.concat(Y.S1)); G.s2 = shuf(G, G.s2.concat(Y.S2)); G.guards = shuf(G, G.guards.concat(Y.GUARDS)); }
    if (!G.x.lead) return; var pool0 = o.lead5 ? (G.x.swap ? V.LEADS : []).concat(V.LEADS5.slice(0, 2)) : V.LEADS; if (pool0.length < G.np) pool0 = pool0.concat(V.LEADS5.slice(2)); var left = shuf(G, pool0.filter(function (id) { return L.indexOf(id) < 0; }));
    G.p.forEach(function (p, i) {
      var D = V.LEAD[p.lead = L[i] || left.pop()], deck = D.deck.concat('dread', 'dread'); p.ex = D.ex; if (D.x5) lead5(G, p, D);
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
    if (p.lead === 'tinkerer') { if (G.round === 3) p.helpers = p.helpers.concat({ id: 'h-rusty', gold: false, used: false }); if (G.round % 2) runOps(G, G.p.indexOf(p), [{ cog: 1, at: (G.round - 1) / 2 }], false); }
    if (p.lead === 'seer' && G.dread > 0) { G.dread--; p.hand.push('dread'); }
  }
  function expl(p) { return p.lead ? V.LEAD[p.lead].ex : V.EXPL; }
  function slotsOf(p) { var S = p.lead ? V.LEAD[p.lead].slots : V.IDOL_SLOT_VP.map(function (v) { return { v: v }; }); for (var i = ext7(p); i > 0; i--) S = S.concat({ v: 0, ext: 1 }); return S; }
  function ext7(p) { return p.z && p.z.dt ? Math.floor(p.z.dt / 2) : 0; }   // two day tiles make one more shrine
  function giftsOf(p) { return p.lead ? V.SHRINE.concat(V.LEAD[p.lead].blue.map(function (ops, i) { return { id: 'blue', blue: 1, ops: ops, main: V.LEAD[p.lead].main === i, text: V.opText(ops) }; })) : V.SHRINE; }
  function openSlots(p) { return slotsOf(p).map(function (x, i) { return i; }).filter(function (i) { return !p.idols.some(function (d) { return d.used && d.sl === i; }); }); }   // empty ones, for the points
  function freeSlots(p) { var S = slotsOf(p), L = openSlots(p).filter(function (i) { return i || !p.block; }).sort(function (a, b) { return ext7(p) ? (S[b].ext || 0) - (S[a].ext || 0) || a - b : a - b; }); if (p.lead && V.LEAD[p.lead].plain) return L.slice(0, 1); return p.z && p.z.news ? L.filter(function (i) { return S[i].lock == null || rowDone(p, S[i].lock); }) : L; }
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
  function artTab(p) { return p.res.tablet + (p.box ? p.box.tablet : 0) + (p.z && p.z.slate || 0); }
  // ---- a card leaves the game: Dread to the supply or to the seer's fire
  function exileCard(G, s, id) { if (id === 'dread' && ST.on(G)) ST.brave(G, G.p[s].lead === 'seer' ? 0 : 1);
    var p = G.p[s]; if (id === 'dread') { if (p.lead === 'seer') p.pile++; else G.dread++; } else p.exiled.push(id); log(G, s, nm(G, s) + ' drops ' + card(id).name + ' for good.', { k: 'exile', card: id });
    if (id === 'm-hidden') { takeDread(G, s, 'play'); gain(p, { compass: 1 }); log(G, s, nm(G, s) + ' takes a Dread card and gains 1 compass.', { k: 'gain', g: { compass: 1 } }); }
  }
  function rites(G, s) { var p = G.p[s], n = (p.pile || 0) + (p.pileT || 0); return V.RIT.filter(function (r) { return n >= r.n && canOps(G, s, r.ops) && (!r.ops[0].beat || G.sites.some(function (x) { return x.guard && mine(x, s); }) || onStep(G, s)); }); }
  function burnPile(G, p, n) { while (n-- > 0) if (p.pile) { p.pile--; G.dread++; if (ST.on(G)) ST.brave(G, 1); } else p.pileT--; }
  function reached(G, s, o) { var p = G.p[s], n = o.tier === 'ink' ? (p.z && p.z.wrote ? written(p) : 0) : o.tier === 'cogs' ? (p.z && p.z.gold || []).filter(function (c) { return c != null; }).length : o.tier === 'guard' ? p.guards.length : o.tier === 'out' ? expl(p) - p.ex - (p.tent ? 1 : 0) : p.play.filter(function (id) { return card(id).t === (o.tier === 'arts' ? 'art' : 'item'); }).length; return o.of.filter(function (x, i) { return n >= o.t[i]; }); }
  function lensN(G, p) { var B = V.bd(G), n = p.glass - (B.skip && p.glass > B.skip ? 1 : 0); return (n >= 2) + (n >= 4) + (n >= 7); }
  // ---- the guardian on the climb: any marker on its step is like an explorer beside it
  function onStep(G, s) { var p = G.p[s]; return !!G.tg && G.tg.open && !G.tg.done && (p.glass === G.tg.r || p.note === G.tg.r); }
  function rowMine(G, s) { return G.sites.filter(function (x) { return mine(x, s); }).map(function (x) { return rowOf(G, x); }); }
  function bind(ops, id) { return ops.map(function (o) { if (o.ex) return { ex: 1, id: id }; var k = o.or ? 'or' : o.alone ? 'alone' : null, q; if (!k) return o; q = Object.assign({}, o); q[k] = o[k].map(function (x) { return bind(x, id); }); return q; }); }
  // ------------------------------------------------------------ box x5: encounters, two more climbs, reporter and tinkerer. z = the state of this box; a change always makes a new object, because the look-ahead shares it
  var X5OPS = ['st', 'dark', 'cave', 'fb', 'sig', 'spec', 'lamp', 'load', 'stick', 'ups', 'tale', 'bare', 'sift', 'gxc', 'ifb', 'plus', 'enc', 'peekg', 'strew', 'twice', 'crate', 'gw', 'tire', 'slate', 'flint', 'take2', 'gid', 'feat', 'shove', 'gear', 'cog', 'mates', 'cham', 'idp', 'hid', 'xa'];
  function setz(o, more) { o.z = Object.assign({}, o.z || {}, more); }
  function mates(p) { return p.helpers.filter(function (h) { return h.id !== 'h-rusty'; }).length; }   // the monkey needs no place
  function roomFor(p) { return 2 + (p.z && p.z.more || 0); }
  function dry(p, ops) { return p.z && p.z.lamp ? ops.filter(function (o) { return !o.fear; }) : ops; }
  function artsAt(p) { return p.hand.map(function (id, i) { return { z: 'hand', i: i, id: id }; }).concat(p.play.map(function (id, i) { return { z: 'play', i: i, id: id }; })).filter(function (x) { return card(x.id).t === 'art'; }); }
  function gone5(G) { return [].concat.apply(G.gone || [], G.p.map(function (p) { return p.exiled; })).filter(function (id) { return card(id).t === 'art'; }); }
  function fetch(G, id) { [G.gone].concat(G.p.map(function (p) { return p.exiled; })).some(function (L) { var at = L.indexOf(id); if (at >= 0) L.splice(at, 1); return at >= 0; }); return id; }
  function flinty(p, c, pays) { var f = p.z && p.z.flint; if (!f || !c.arrow) return c; var n = Math.min(f, c.arrow); if (pays) setz(p, { flint: f - n }); return less(c, { arrow: n }); }
  // some temple tiles also cost a trip sign
  function split5(c) { var g = {}, tr = []; for (var k in c) if (V.TNAME[k]) { for (var i = 0; i < c[k]; i++) tr.push(k); } else g[k] = c[k]; return { g: g, tr: tr }; }
  function canTile(G, s, c) { var p = G.p[s], x = split5(c), g = flinty(p, x.g); return has(p, g) && (!x.tr.length || !!payPlan(G, s, x.tr, g.coin)); }
  function payTile(G, s, c) { var p = G.p[s], x = split5(c), g = flinty(p, x.g, true); if (x.tr.length) spendTravel(G, s, payPlan(G, s, x.tr, g.coin)); pay(p, g); if (p.z && p.z.load && p.z.load.glass) { gain(p, p.z.load.glass); setz(p, { load: Object.assign({}, p.z.load, { glass: null }) }); } }
  function track5(G, T, tn) { var B = V.bd(G); if (B.cat) { var cat = {}; B.cat.forEach(function (r) { cat[r] = 0; }); setz(G, { cat: cat }); } if (B.hid) setz(G, { hid: G.s1.splice(-tn) }); if (B.pool2) for (var k in B.pool2) G.pool[k] = T.splice(0, G.np >= B.pool2[k] ? 2 : 1); if (B.CHAM) setz(G, { ped: {} }); }
  function preIdols(G, L, tn) { setz(G, { idp: { 3: L.splice(0, tn), 5: L.splice(0, tn) } }); }
  function lead5(G, p, D) {
    if (D.own) D.own.forEach(function (id) { var i = G.items.indexOf(id); if (i >= 0) G.items.splice(i, 1); });
    if (p.lead === 'reporter') setz(p, { news: shuf(G, [0, 1, 2, 3]).slice(0, 2).map(function (t) { return { t: t, side: rng(G) < .5 ? 0 : 1, used: [0, 0, 0, 0, 0] }; }), wrote: [], left: G.np === 2 ? 3 : 2, feat: 0, ink: 0 });
    if (p.lead === 'tinkerer') { var c = shuf(G, [0, 1, 2, 3, 4, 5, 6, 7]); setz(p, { w: 0, gold: [null, null, null, null], cogs: [c.slice(0, 2), c.slice(2, 4), c.slice(4, 6), c.slice(6)] }); }
  }
  function written(p) { return p.z.wrote.length + p.z.feat; }
  function rowDone(p, r) { return p.z.news.every(function (n) { return n.used[2 * r] && n.used[2 * r + 1]; }); }
  function newsOpen(n, i) { return !n.used[i] && (i < 2 || (i < 4 ? n.used[0] && n.used[1] : n.used[2] && n.used[3])); }
  function moves5(G, s, out) {
    var p = G.p[s], z = p.z; (z.enc || []).forEach(function (e, k) { var E = V.ENC[e]; if (canOps(G, s, E.r)) out.push(E.free ? { t: 'enc', k: k, free: true } : { t: 'enc', k: k }); });
    if (z.spec) gone5(G).forEach(function (id, r) { if (afford(p, id)) out.push({ t: 'buy', r: 'x' + r }); });
    if (z.news) { G.sites.forEach(function (x, i) { if (x.lvl && known(x) && mine(x, s) && z.wrote.indexOf(i) < 0) x.cost.forEach(function (c, n) { if (x.cost.indexOf(c) === n && payPlan(G, s, [c])) out.push({ t: 'write', s: i, n: n, free: true }); }); });
      if (z.ink) z.news.forEach(function (n, k) { V.NEWS[n.t][n.side].forEach(function (y, i) { if (newsOpen(n, i) && canOps(G, s, y.ops)) out.push(y.free ? { t: 'news', k: k, n: i, free: true } : { t: 'news', k: k, n: i }); }); }); }
  }
  function apply5(G, s, m) {
    var p = G.p[s], z = p.z; if (!m.free && m.t !== 'write') { var fr = m.t === 'enc' ? V.ENC[z.enc[m.k]].free : V.NEWS[z.news[m.k].t][z.news[m.k].side][m.n].free; if (fr) m = Object.assign({}, m, { free: true }); else G.turns++; }
    if (m.t === 'enc') { var E = V.ENC[z.enc[m.k]]; setz(p, { enc: z.enc.filter(function (e, i) { return i !== m.k; }) }); if (ST.on(G)) ST.sign(G, E.mr); log(G, s, nm(G, s) + ' comes back to ' + E.name + '.', { k: 'enc', enc: E.id }); runOps(G, s, E.r, !E.free); return { ok: true }; }
    if (m.t === 'write') { spendTravel(G, s, payPlan(G, s, [G.sites[m.s].cost[m.n || 0]])); setz(p, { wrote: z.wrote.concat(m.s), ink: z.ink + 1 }); log(G, s, nm(G, s) + ' writes about ' + V.SITE[G.sites[m.s].tile].name + '.', { k: 'write', site: m.s }); return { ok: true }; }
    var n = z.news[m.k], y = V.NEWS[n.t][n.side][m.n], u = n.used.slice(); u[m.n] = 1; setz(p, { ink: z.ink - 1, news: z.news.map(function (q, i) { return i === m.k ? { t: n.t, side: n.side, used: u } : q; }) }); log(G, s, nm(G, s) + ' prints an article: ' + V.opText(y.ops) + '.', { k: 'news' }); runOps(G, s, y.ops, !y.free); return { ok: true };
  }
  function act5(d, x, i, s) { return (!d.gd || !!x.guard) && (!d.op || [x.occ, x.o2].some(function (z) { return z != null && z !== -1 && z !== s; })) && (d.nb == null || Math.abs(i - d.nb) === 1); }
  function can5(G, s, p, o) {
    if (o.fb) return p.play.indexOf('dread') >= 0; if (o.gxc) return p.guards.some(function (g) { return !g.used; }); if (o.xa) return artsAt(p).length > 0; if (o.tire) return p.helpers.some(function (h) { return !h.used; }); if (o.mates) return p.helpers.length >= o.mates;
    if (o.feat) return !!p.z && p.z.left > 0 && !!payPlan(G, s, ['plane']); if (o.twice) return p.guards.some(function (g) { return !g.used && canOps(G, s, V.GUARD[g.id].boon); }); if (o.tier === 'cogs') return reached(G, s, o).length > 0; if (o.gr) return p.guards.some(function (g) { return g.used; }) ? true : null;
    if (o.act && (o.gd || o.op)) return G.sites.some(function (x, i) { return x.lvl === (o.l || 0) && known(x) && act5(o, x, i, s); }); if (o.mv != null && o.ig) return G.sites.some(function (x) { return mine(x, s); }); return null;
  }
  function ans5(G, s, q, a, each) {
    var p = G.p[s], d = q.d; switch (q.h) {
      case 'altart': G.row.forEach(function (id, r) { if (id && card(id).t === 'art') a(r); }); if (p.shelf) p.shelf.forEach(function (id, r) { a('s' + r); }); break;
      case 'enc': a(0); a(1); if (d.dig) a(2); break;
      case 'sift': p.deck.forEach(function (id, i) { if ((d.back || card(id).t !== 'fear') && d.k.indexOf(i) < 0) a(i); }); a(null); break;
      case 'peekg': each(function (x) { return mine(x, s) && !x.guard; }); a(null); break;
      case 'strew': each(function (x, i) { return d.no.indexOf(i) < 0; }); break;
      case 'twice': p.guards.forEach(function (g, k) { if (!g.used && canOps(G, s, V.GUARD[g.id].boon)) a(k); }); break;
      case 'crate': d.a.forEach(function (id, k) { a(k); }); a(null); break;
      case 'cog': d.a.forEach(function (c, k) { p.z.gold.forEach(function (g, i) { if (g == null) a({ c: k, at: i }); }); }); break;
      case 'ped': V.bd(G).CHAM[d.key].forEach(function (o, i) { if (!(G.z.ped[d.key] || [])[i] && canOps(G, s, o)) a(i); }); a(null); break;
      case 'idp': G.z.idp[d.key].forEach(function (id, i) { a(i); }); break;
      case 'hid': G.z.hid.forEach(function (id, i) { a(i); }); break;
      case 'xa': artsAt(p).forEach(function (x) { a({ z: x.z, i: x.i }); }); break;
      case 'tire': p.helpers.forEach(function (h, k) { if (!h.used) a(k); }); break;
      case 'shove': G.helpers.forEach(function (L, k) { if (L.length > 1) a(k); }); a(null); break;
    }
  }
  // 1 = a question is open or the rest has run already · 2 = the price cannot be paid, stop · 0 = go on
  function run5(G, s, p, o, rest, main, ask) {
    var on = function (ops) { runOps(G, s, ops.concat(rest), main); return 1; };
    if (o.dark) { dark7(G, s); return 0; } if (o.cave != null) { cave7(G, s, o.cave); return 0; }
    if (o.st) return ST.run(G, s, o, rest, main, ask);
    if (o.fb) { p.play.splice(p.play.indexOf('dread'), 1); p.hand.push('dread'); return 0; }
    if (o.sig) return G.sites.some(function (x) { return mine(x, s) && x.cost.indexOf(o.sig) >= 0; }) ? on(o.of) : 0;
    if (o.spec || o.lamp || o.tale) { setz(p, o.spec ? { spec: 1 } : o.lamp ? { lamp: 1 } : { tale: 1 }); return 0; }
    if (o.load) { var L = Object.assign({}, p.z && p.z.load), w = Object.assign({}, L[o.load] || {}); for (var k in o.g) w[k] = (w[k] || 0) + o.g[k]; L[o.load] = w; setz(p, { load: L }); return 0; }
    if (o.stick) { if (!snacks(G, s).length) return 0; return ask('go', { go: ['boot'], l: 0, cp: 0, nx: 1 }) ? 1 : 0; }
    if (o.ups) return on(p.idols.filter(function (d) { return d.used; }).map(function () { return V.UPG; }));
    if (o.bare) return on(o.bare[p.hand.length ? 1 : 0]); if (o.ifb) return on(o.ifb[p.guards.some(function (g) { return !g.used; }) ? 0 : 1]);
    if (o.sift) return p.deck.length && ask('sift', { k: [], n: o.sift, back: o.back }, 1) ? 1 : 0;
    if (o.gxc) return ask('tired', { pay: 1 }, 1) ? 1 : 2;
    if (o.plus) { setz(p, { plus: 1 }); runOps(G, s, [{ end: 1 }].concat(rest), main); return 1; }
    if (o.enc) { var D = G.z && G.z.enc && G.z.enc[o.enc]; if (!D || !D.length) return 0; var e = D[D.length - 1], N = Object.assign({}, G.z.enc); N[o.enc] = D.slice(0, -1); setz(G, { enc: N }); log(G, s, nm(G, s) + ' meets something: ' + V.ENC[e].name + '.', { k: 'enc', enc: e }); return ask('enc', { e: e }) ? 1 : 0; }
    if (o.peekg) return G.guards.length && ask('peekg', { a: G.guards[G.guards.length - 1] }) ? 1 : 0;
    if (o.strew) return ask('strew', { n: 2, no: [] }) ? 1 : 0; if (o.twice) return ask('twice', {}, 1) ? 1 : 0;
    if (o.crate) { var T3 = G.items.splice(-o.crate); G.gone = G.gone.concat(T3); T3 = T3.filter(function (id) { return !card(id).block; }); return ask('crate', { a: T3 }, 1) ? 1 : 0; }
    if (o.gw) { var W = G.sites[4]; if (!W.guard && G.guards.length) { W.guard = G.guards.pop(); log(G, s, V.GUARD[W.guard].name + ' moves in at ' + V.SITE[W.tile].name + '.', { k: 'guardian', site: 4, guard: W.guard }); } return 0; }
    if (o.tire) return ask('tire', {}, 1) ? 1 : 2;
    if (o.slate || o.flint) { setz(p, o.slate ? { slate: (p.z && p.z.slate || 0) + o.slate } : { flint: (p.z && p.z.flint || 0) + o.flint }); return 0; }
    if (o.take2) { var b2 = [3, 4, 5].filter(function (i) { return G.temple[i] > 0; }).sort(function (x, y) { return G.temple[y] - G.temple[x]; })[0]; if (b2 != null) { G.temple[b2]--; p.temple.push(2); log(G, s, nm(G, s) + ' takes a temple tile worth 2.', { k: 'temple', vp: 2 }); } return 0; }   // from the fullest stack
    if (o.gid) { if (G.spare.length) { var gi = G.spare.pop(); p.idols.push({ id: gi, used: false }); log(G, s, nm(G, s) + ' gains an idol.', { k: 'idolfind', idol: gi }); } return 0; }
    if (o.feat) { if (!can5(G, s, p, o)) return 2; spendTravel(G, s, payPlan(G, s, ['plane'])); setz(p, { left: p.z.left - 1, feat: p.z.feat + 1, ink: p.z.ink + 1 }); log(G, s, nm(G, s) + ' writes a feature article.', { k: 'write' }); return 0; }
    if (o.shove) return ask('shove') ? 1 : 0;
    if (o.gear) { if (!p.z || p.z.w == null) return 0; setz(p, { w: (p.z.w + 1) % 4 }); var R = right5(p), A = V.WHEEL[R[0]], B = V.WHEEL[R[1]], c = p.z.gold[R[0]]; return on([{ or: o.gear === 'g' && c != null ? [V.COGS[c], A.concat(B)] : [A, B] }]); }
    if (o.cog) { var pr = p.z && p.z.cogs[o.at == null ? 3 : o.at]; if (!pr) return 0; return ask('cog', { a: pr, at: o.at == null ? 3 : o.at }, 1) ? 1 : 0; }
    if (o.mates) return p.helpers.length >= o.mates ? 0 : 2;
    if (o.cham) { if (!p.idols.some(function (d) { return !d.used; })) return 0; return ask('ped', { key: o.cham + '.' + p.gs }) ? 1 : 0; }
    if (o.idp) return ask('idp', { key: o.idp }, 1) ? 1 : 0; if (o.hid) return ask('hid', {}, 1) ? 1 : 0;
    if (o.xa) return ask('xa', {}, 1) ? 1 : 2; return 0;
  }
  function right5(p) { return [(5 - p.z.w) % 4, (6 - p.z.w) % 4]; }   // the two silver cogs on the right, upper one first; the gold place between them has the number of the upper one
  // true = the rest has run already
  function do5(G, s, p, q, v, rest, main) {
    var d = q.d, on = function (ops) { runOps(G, s, ops.concat(rest), main); return true; }, again = function (h, dd) { G.q = { h: h, seat: s, ops: rest, main: main, d: dd }; return true; };
    if (q.h === 'altart') return on(fill7(G, s, d.k, v));
    if (q.h === 'enc') { if (v === 2) { runOps(G, s, [rest[0], { st: 'meet', e: d.e }].concat(rest.slice(1)), main); return true; } if (v === 0) { if (ST.on(G)) ST.sign(G, V.ENC[d.e].ml); return on(V.ENC[d.e].l); } setz(p, { enc: (p.z && p.z.enc || []).concat(d.e) }); log(G, s, nm(G, s) + ' keeps ' + V.ENC[d.e].name + ' for later.', { k: 'enckeep', enc: d.e }); }
    else if (q.h === 'sift') { var K = d.k.concat(v); if (K.length < d.n) { again('sift', { k: K, n: d.n, back: d.back }); if (answers(G, s).length > 1) return true; G.q = null; } sifted(G, s, p, K, d.back); }
    else if (q.h === 'peekg') { G.guards.pop(); G.sites[v].guard = d.a; log(G, s, V.GUARD[d.a].name + ' comes to ' + V.SITE[G.sites[v].tile].name + '.', { k: 'guardian', site: v, guard: d.a }); }
    else if (q.h === 'strew') { setz(p, { coins: (p.z && p.z.coins || []).concat(v) }); if (d.n > 1) return again('strew', { n: d.n - 1, no: d.no.concat(v) }); }
    else if (q.h === 'twice') { var gd = p.guards[v] = { id: p.guards[v].id, used: true }, b = V.GUARD[gd.id].boon; log(G, s, nm(G, s) + ' uses the gift of ' + V.GUARD[gd.id].name + ' twice.', { k: 'boon' }); return on(b.concat(b)); }
    else if (q.h === 'crate') { var id = fetch(G, d.a[v]); p.deck.push(id); met(G, s, 'item'); log(G, s, nm(G, s) + ' takes ' + card(id).name + ' (under the deck).', { k: 'buy', card: id }); return on(putOps(p, id)); }
    else if (q.h === 'cog') { var gl = p.z.gold.slice(), cg = p.z.cogs.slice(); gl[v.at] = d.a[v.c]; cg[d.at] = null; setz(p, { gold: gl, cogs: cg }); log(G, s, nm(G, s) + ' builds a gold cog into the wheel: ' + V.opText(V.COGS[d.a[v.c]]) + '.', { k: 'cog' }); }
    else if (q.h === 'ped') { var i = p.idols.map(function (x, j) { return x.used ? -1 : j; }).filter(function (j) { return j >= 0; }).pop(), pd = Object.assign({}, G.z.ped), sl = (pd[d.key] || []).slice(); sl[v] = p.idols[i].id; pd[d.key] = sl; setz(G, { ped: pd }); log(G, s, nm(G, s) + ' sets the ' + V.IDOL[p.idols[i].id].name + ' on a pedestal.', { k: 'unshrine' }); p.idols.splice(i, 1); return on((ST.on(G) ? ST.pedal(G, s, d.key, v) : []).concat(V.bd(G).CHAM[d.key][v])); }
    else if (q.h === 'idp') { var S = Object.assign({}, G.z.idp), L = S[d.key].slice(), one = L.splice(v, 1)[0]; S[d.key] = L; setz(G, { idp: S }); p.idols.push({ id: one, used: false }); log(G, s, nm(G, s) + ' finds the ' + V.IDOL[one].name + '.', { k: 'idolfind', idol: one }); return on(V.IDOL[one].gift); }
    else if (q.h === 'hid') { var H = G.z.hid.slice(), t = H.splice(v, 1)[0]; setz(G, { hid: H }); G.s1.unshift(t); log(G, s, nm(G, s) + ' finds ' + V.SITE[t].name + ' behind the water.', { k: 'peek', tile: t }); return on(dry(p, V.siteOps(V.SITE[t]))); }
    else if (q.h === 'xa') exileCard(G, s, p[v.z].splice(v.i, 1)[0]);
    else if (q.h === 'tire') { p.helpers[v] = { id: p.helpers[v].id, gold: p.helpers[v].gold, used: true }; log(G, s, V.HELP[p.helpers[v].id].name + ' rests.', { k: 'help' }); }
    else if (q.h === 'shove') { G.helpers[v].push(G.helpers[v].shift()); log(G, s, nm(G, s) + ' sends for another helper.', { k: 'help' }); }
    return false;
  }
  function sifted(G, s, p, K, back) { var kept = K.map(function (i) { return p.deck[i]; }), left = p.deck.filter(function (id, i) { return K.indexOf(i) < 0; }), stay = back ? left : left.filter(function (id) { return card(id).t === 'fear'; }); if (!back) p.play = p.play.concat(left.filter(function (id) { return card(id).t !== 'fear'; })); p.deck = shuf(G, stay); p.hand = p.hand.concat(kept); log(G, s, nm(G, s) + ' looks through the whole deck and keeps ' + kept.length + '.', { k: 'draw', n: kept.length }); }
  // what happens after a marker has moved: the water slides, goods on the marker are mine
  function after5(G, p, k, r, n) { if (G.z && G.z.cat && G.z.cat[r] != null) { var c = Object.assign({}, G.z.cat); c[r] = 1 - c[r]; setz(G, { cat: c }); } var w = k === 'g' ? 'glass' : 'note', L = p.z && p.z.load; if (!L || !L[w]) return []; var M = Object.assign({}, L); M[w] = null; setz(p, { load: M }); return [{ g: L[w] }]; }
  function rival5(G, r, n, k) { after5(G, {}, k, r, n); var P = G.pool && G.pool[r + '.' + n]; if (P) P.shift(); if (k === 'g' && V.bd(G).hid === r && G.z.hid.length) { var H = G.z.hid.slice(); G.s1.unshift(H.pop()); setz(G, { hid: H }); } if (k === 'n' && G.z.idp && G.z.idp[r] && G.z.idp[r].length) { var S = Object.assign({}, G.z.idp), L = S[r].slice(), id = L.pop(), f = V.opText(V.IDOL[id].gift), dup = G.rival.idols.indexOf(f) >= 0; S[r] = L; setz(G, { idp: S }); G.rival.vp += dup ? 2 : 3; if (!dup) G.rival.idols.push(f); if (G.rival.fierce) G.rival.ni++; } }
  // ------------------------------------------------------------ box x7: night and day temples. G.z: alt = the five altars {id, n:[tablets by seat], rv:the crew's}, dk = dark tablets that left the supply, tt = day tiles on the climb, way = open ways into the rock, mark = the tile the crew marked. p.z: dk = dark ones among my tablets, lan = my lantern, dt = my day tiles
  function posOf(G, s, k) { if (k === 'f') return G.z.st.fig; var p = G.p[s]; return k === 'n' ? { r: p.note, n: p.ns } : p.z && p.z.lan ? p.z.lan : { r: p.glass, n: p.gs }; }
  function topOf(p) { return Math.max(p.glass, p.z && p.z.lan ? p.z.lan.r : 0); }
  function vpAt(G, k, r, n) { var B = V.bd(G), x = B.x7 && B.TRACK[r].sp[n], v = x && x[k === 'g' ? 'vg' : 'vn']; return v != null ? v : (k === 'g' ? B.GLASS_VP : B.NOTE_VP)[r]; }
  function tokens7(p) { return [[p.glass, p.gs], [p.note, p.ns]].concat(p.z && p.z.lan ? [[p.z.lan.r, p.z.lan.n]] : []); }
  function board7(G, idols, tn) {
    var B = V.bd(G); if (B.dark) return setz(G, { dk: 0, alt: B.ALTAR.map(function () { return { id: null, n: G.p.map(function () { return 0; }), rv: 0 }; }) });
    var tt = {}; B.TRACK.forEach(function (t, r) { t.sp.forEach(function (x, n) { if (x.tt && tn >= x.tt.np) tt[r + '.' + n] = x.tt.vp; }); }); setz(G, { tt: tt, way: B.WAY.map(function (w) { return !w.np || tn >= w.np; }), mark: null });
    var c = tn === 4 ? 3 : 2; G.temple = [1, 1, 1, c, c, c]; G.sites.forEach(function (x, i) { if (i > 8 && i < 13) { x.xc = B.xc.coin; x.idol2 = idols.pop(); } });
  }
  function dark7(G, s) { var p = G.p[s]; p.res.tablet++; if (G.z && G.z.dk != null && G.z.dk < 7 * Math.max(2, G.np)) { setz(G, { dk: G.z.dk + 1 }); setz(p, { dk: (p.z && p.z.dk || 0) + 1 }); log(G, s, nm(G, s) + ' takes a dark tablet.', { k: 'dark', g: { tablet: 1 } }); } else log(G, s, nm(G, s) + ' gains 1 tablet.', { k: 'gain', g: { tablet: 1 } }); }
  function back7(G) { G.p.forEach(function (p) { var d = p.z && p.z.dk ? p.z.dk - p.res.tablet : 0; if (d > 0) { setz(p, { dk: p.z.dk - d }); setz(G, { dk: G.z.dk - d }); } }); }   // normal tablets are paid first; a dark one that is paid goes back to the supply
  function altars7(G, s) { var p = G.p[s], B = V.bd(G), t = Math.max.apply(null, tokens7(p).map(function (x) { return x[0]; })); if (!B.dark || !(p.z && p.z.dk)) return []; return B.ALTAR.map(function (a, k) { return k; }).filter(function (k) { var a = G.z.alt[k]; return t >= B.ALTAR[k].r && a.n[s] < 3 && (a.id || (p.shelf && p.shelf.length) || G.row.some(function (id) { return id && card(id).t === 'art'; })); }); }
  function altarOps(id) { var ops = bind(card(id).ops, id).map(function (o) { return o.or ? { or: o.or.filter(function (x) { return !x[0] || !x[0].hand; }) } : o; }); return [{ or: [ops], may: id }]; }
  function fill7(G, s, k, v) { var p = G.p[s], id; if (typeof v === 'string') { id = p.shelf.splice(+v.slice(1), 1)[0]; reshelf(G, s); } else { id = G.row[v]; G.row[v] = null; refillRow(G); } setz(G, { alt: G.z.alt.map(function (a, i) { return i === k ? Object.assign({}, a, { id: id }) : a; }) }); log(G, s, nm(G, s) + ' lays ' + card(id).name + ' on altar ' + (k + 1) + '.', { k: 'altar', card: id, at: k }); return altarOps(id); }
  function ways7(G, s, off) { var p = G.p[s], B = V.bd(G); if (!B.day || (p.z && p.z.lan)) return []; return B.WAY.map(function (w, k) { return k; }).filter(function (k) { var w = B.WAY[k]; return G.z.way[k] && p.glass === w.r && p.gs === w.n && (!w.gx || p.guards.some(function (g) { return !g.used; })) && canTile(G, s, less(w.cost, off)); }); }
  function payWay(G, s, k, off) { payTile(G, s, less(V.bd(G).WAY[k].cost, off)); }
  function wayOps(G, k) { return (V.bd(G).WAY[k].gx ? [{ gx: 1 }] : []).concat({ cave: k }); }
  function cave7(G, s, k) {
    var w = V.bd(G).WAY[k], p = G.p[s]; setz(G, { way: G.z.way.map(function (o, i) { return i === k ? false : o; }) }); setz(p, { lan: { r: 0, n: 0 }, cave: k }); if (w.vp) { p.temple.push(w.vp); setz(p, { dt: (p.z.dt || 0) + 1 }); } else if (G.spare.length) p.idols.push({ id: G.spare.pop(), used: false });
    log(G, s, nm(G, s) + ' takes a hidden way in the rock and finds ' + (w.vp ? 'a day tile worth ' + w.vp : 'an idol') + '. Now the lantern climbs.', { k: 'cave', row: w.r });
  }
  function tiles7(G, s, B, off) {
    var p = G.p[s], T = B.day ? tokens7(p) : [[p.glass, p.gs]], t = Math.max.apply(null, T.map(function (x) { return x[0]; })), lo = B.buy[t], L = lo == null ? [] : B.TEMPLE.map(function (x, k) { return k; }).filter(function (k) { return k >= lo && G.temple[k] > 0 && canTile(G, s, less(B.TEMPLE[k].cost, off)); });
    if (B.day) T.forEach(function (x) { var key = x[0] + '.' + x[1]; if (G.z.tt[key] && L.indexOf(key) < 0 && canTile(G, s, less(B.TRACK[x[0]].sp[x[1]].tt.cost, off))) L.push(key); }); return L;
  }
  function take7(G, s, k, off) {
    var B = V.bd(G), p = G.p[s], here = typeof k === 'string', t = here ? B.TRACK[+k.split('.')[0]].sp[+k.split('.')[1]].tt : B.TEMPLE[k]; payTile(G, s, less(t.cost, off)); if (here) { var q = Object.assign({}, G.z.tt); delete q[k]; setz(G, { tt: q }); } else G.temple[k]--;
    if (t.idol) { if (G.spare.length) p.idols.push({ id: G.spare.pop(), used: false }); log(G, s, nm(G, s) + ' buys an idol at the temple.', { k: 'temple', vp: 3 }); } else { p.temple.push(t.vp); setz(p, { dt: (p.z && p.z.dt || 0) + 1 }); log(G, s, nm(G, s) + ' takes a day tile worth ' + t.vp + '.' + (p.z.dt % 2 ? '' : ' Two of them make one more shrine.'), { k: 'temple', vp: t.vp }); }
  }
  function moves7(G, s, out) { altars7(G, s).forEach(function (k) { out.push({ t: 'altar', k: k }); }); ways7(G, s).forEach(function (k) { out.push({ t: 'cave', k: k }); }); }
  function apply7(G, s, m) {
    G.turns++; var p = G.p[s]; if (m.t === 'cave') { payWay(G, s, m.k); runOps(G, s, wayOps(G, m.k), true); return { ok: true }; }
    p.res.tablet--; setz(p, { dk: p.z.dk - 1 }); setz(G, { alt: G.z.alt.map(function (a, i) { return i === m.k ? Object.assign({}, a, { n: a.n.map(function (x, z) { return x + (z === s ? 1 : 0); }) }) : a; }) }); var A = G.z.alt[m.k]; log(G, s, nm(G, s) + ' calls altar ' + (m.k + 1) + (A.id ? ': ' + card(A.id).name : '') + '.', { k: 'altar', at: m.k });
    if (A.id) runOps(G, s, altarOps(A.id), true); else { G.q = { h: 'altart', seat: s, ops: [], main: true, d: { k: m.k } }; } return { ok: true };
  }
  // tablets on altars cost points: the more are gone from the supply for good, the more each. The most tablets on an altar win its points, a tie wins them too
  function minus7(G) { var held = 0; G.p.forEach(function (p) { held += p.z && p.z.dk || 0; }); return V.bd(G).MINUS[Math.floor((G.z.dk - held) / Math.max(2, G.np))]; }
  function score7(G, s) { var up = 0, n = 0, me = function (a) { return s < 0 ? a.rv : a.n[s]; }; G.z.alt.forEach(function (a, k) { n += me(a); if (a.id && me(a) && me(a) >= Math.max.apply(null, a.n.concat(a.rv))) up += V.bd(G).ALTAR[k].vp; }); return { up: up, down: s < 0 ? 0 : 0 - n * minus7(G) }; }
  // ---- alone: what the crew's extra tile does, and its climb in the day temple
  function crewAltar(G, R, side) {
    var A = V.X7.ALT[G.round] || [0, 0], B = V.bd(G), did = [], put = function (k, id) { setz(G, { dk: G.z.dk + 1, alt: G.z.alt.map(function (a, i) { return i === k ? { id: id || a.id, n: a.n, rv: a.rv + 1 } : a; }) }); };
    if (A[0] && G.z.dk < 14) { var hi = -1; G.z.alt.forEach(function (a, k) { if (a.id) hi = k; }); if (hi >= 0) { put(hi); did.push('calls altar ' + (hi + 1)); } }
    if (A[1] && G.z.dk < 14) { var lo = G.z.alt.findIndex(function (a) { return !a.id; }), r = side(G.row.map(function (x, i) { return i; }).filter(function (i) { return G.row[i] && card(G.row[i]).t === 'art'; })); if (lo >= 0 && r != null && R.row >= B.ALTAR[lo].r) { var id = G.row[r]; G.row[r] = null; refillRow(G); put(lo, id); did.push('lays ' + card(id).name + ' on altar ' + (lo + 1)); } }
    return did.join(' and ') || 'looks at the altars and waits';
  }
  function crewTile(G, R, side) {
    var K = Object.keys(G.z.tt), lo = Math.min.apply(null, K.map(function (k) { return +k.split('.')[0]; })), k = side(K.filter(function (x) { return +x.split('.')[0] === lo; }).sort()); if (k == null) return 'finds no more day tiles'; var v = G.z.tt[k], q = Object.assign({}, G.z.tt);
    if (v === 10 && G.z.mark !== k) { setz(G, { mark: k }); return 'marks the day tile worth 10 on step ' + lo + '; ' + [rivalClimb(G, R, side), rivalClimb(G, R, side)].filter(Boolean).join(' and '); }
    delete q[k]; setz(G, { tt: q }); R.vp += v; R.tp = (R.tp || 0) + v; return 'takes the day tile worth ' + v + ' from step ' + lo + (v === 1 ? ' and ' + rivalClimb(G, R, side) : '');
  }
  function crewDay(G, R, side) {
    var B = V.bd(G), way = side(['left', 'right']), at = R.lan || { r: R.row, n: R.rs }, w = R.lan ? -1 : B.WAY.findIndex(function (x, i) { return G.z.way[i] && x.r === R.row && x.n === R.rs && x.d === way; });
    if (w >= 0) { setz(G, { way: G.z.way.map(function (o, i) { return i === w ? false : o; }) }); R.vp += B.WAY[w].vp || 3; R.tp = (R.tp || 0) + (B.WAY[w].vp || 0); if (B.WAY[w].idol && G.spare.length) G.spare.pop(); R.lan = { r: 0, n: 0 }; met(G, -2, 'glass'); return 'takes a hidden way in the rock on step ' + R.row; }
    var nr = at.r + 1, nx = nr < B.TOP ? side(B.TRACK[nr].sp.map(function (x, n) { return x.from.indexOf(at.n) >= 0 ? { n: x.same == null ? n : x.same } : null; }).filter(Boolean)) : null;
    if (!nx) { var t5 = side([1, 2].filter(function (i) { return G.temple[i] > 0; })); if (t5 == null) return ''; G.temple[t5]--; R.vp += 5; R.tp = (R.tp || 0) + 5; return 'takes a day tile worth 5 at the temple'; }
    if (R.lan) R.lan = { r: nr, n: nx.n }; else { R.row = nr; R.rs = nx.n; } delete G.tiles[nr + '.' + nx.n]; var P = G.pool && G.pool[nr + '.' + nx.n]; if (P) P.shift(); met(G, -2, 'glass'); return (R.lan ? 'brings its lantern' : 'climbs') + ' to step ' + nr;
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
  function known(x) { return !x.shut && (x.lvl === 0 || !!x.tile); }
  function lvlOf(x, l) { return x.lvl === l || (!!x.both && l === 0); }
  function freeSite(G, s, i) { var x = G.sites[i]; return !!x && known(x) && (x.occ === -1 || x.o2 === -1) && !(G.p[s] && G.p[s].left && G.p[s].left.indexOf(i) >= 0); }
  function digCost(x) { return x.occ !== -1 && x.o2 === -1 ? x.c2 || V.CAMP2 : x.cost; }   // the second space of a camp costs two Boots
  function mine(x, s) { return x.occ === s || x.o2 === s; }
  function canGuard(G, s, id, dbl) { var g = V.GUARD[id], p = G.p[s]; return has(p, priceOf(g, dbl)) && (!g.use || p.hand.length > 0) && (!g.tr.length || !!payPlan(G, s, g.tr, g.cost.coin)); }
  function priceOf(g, dbl) { if (!dbl) return g.cost; var c = {}; for (var k in g.cost) c[k] = 2 * g.cost[k]; return c; }
  // the stones a marker can step on next: [{n, cost, tile}]
  function steps(G, s, k) {
    var p = G.p[s], B = V.bd(G), pos = posOf(G, s, k), r = nextRow(G, k, pos.r), at = pos.n; if (r > B.TOP || (k === 'n' && (r > topOf(p) + (p.lead === 'reporter' ? 1 : 0) || (r >= B.TOP && !ST.deep(G)))) || (G.tg && !G.tg.done && r === G.tg.r + 1) || (ST.on(G) && ST.limit(G, r))) return [];
    var cov = G.z && G.z.cat ? G.z.cat[r] : null, one = function (x, n) { return { k: k, r: r, n: n, to: x.same == null ? n : x.same, only: x.k, cost: x.c, tr: x.tr || [], use: x.use || 0, gx: x.gx, xa: x.xa, off: x.off, from: x.from, tile: G.pool && G.pool[r] && G.pool[r].length ? G.pool[r][0] : G.tiles[r + '.' + n] }; }, out = B.TRACK[r].sp.map(one).filter(function (x) { return x.from.indexOf(at) >= 0 && (!x.only || x.only === k) && !x.off && x.n !== cov; });
    if (k === 'g') B.TRACK[B.TOP].sp.forEach(function (x, n) { if (x.off === p.glass) { var j = one(x, 9); j.r = B.TOP; out.push(j); } }); return out;   // 9 = the short way straight to the temple
  }
  function nextRow(G, k, r) { return r + 1 + (k === 'g' && V.bd(G).skip === r + 1 ? 1 : 0); }
  // can this seat pay a step: goods, trip signs, a used-up card
  function canStep(G, s, x, off) { var p = G.p[s], c = flinty(p, less(x.cost, off)); if (x.gx && !p.guards.some(function (g) { return !g.used; })) return false; if (x.xa && !artsAt(p).length) return false; return has(p, c) && (!x.use || p.hand.length > 0) && (!x.tr.length || !!payPlan(G, s, x.tr, c.coin)); }
  // the temple tiles this seat can reach: all from the temple; on the climbs of box x4 the small ones also from the two steps below
  function tilesFor(G, s, off) { var p = G.p[s], B = V.bd(G), d = B.TOP - (B.id === 'root' ? Math.max(p.glass, p.note) : p.glass); if (B.buy && (B.day || d > 0)) return tiles7(G, s, B, off); if (d > 0 && !(B.low && d < 3)) return []; return B.TEMPLE.map(function (t, k) { return k; }).filter(function (k) { return G.temple[k] > 0 && (d === 0 || (d === 1 ? k > 0 : k > 2)) && canTile(G, s, less(B.TEMPLE[k].cost, off)); }); }
  // ------------------------------------------------------------ whose turn
  function actor(G) { if (G.phase !== 'play') return -1; if (G.q) return G.q.seat; return G.turn; }
  // ------------------------------------------------------------ legal moves
  function moves(G) {
    var s = actor(G); if (s < 0) return []; if (G.q) return answers(G, s); var p = G.p[s], out = [];
    p.guards.forEach(function (g, k) { if (g.used) return; if (canOps(G, s, V.GUARD[g.id].boon)) out.push({ t: 'boon', k: k, free: true }); if (p.rider && canOps(G, s, [V.UPG])) out.push({ t: 'boon', k: k, alt: 'up', free: true }); if (p.lead === 'hawker' && p.bird < V.BIRD.length) out.push({ t: 'boon', k: k, alt: 'bird', free: true }); if (p.z && p.z.tale) out.push({ t: 'boon', k: k, alt: 'tab', free: true }); });
    if (p.lead) idolMoves(G, s, out);
    else if (p.idols.filter(function (d) { return d.used; }).length < V.SLOTS + ext7(p)) p.idols.forEach(function (d, k) { if (!d.used) V.SHRINE.forEach(function (sh, j) { if (canOps(G, s, sh.ops)) out.push({ t: 'idol', k: k, sh: j, free: true }); }); });
    p.helpers.forEach(function (h, k) { if (h.used) return; var A = V.HELP[h.id]; if (canOps(G, s, h.gold ? A.g : A.s)) out.push(A.main ? { t: 'asst', k: k } : { t: 'asst', k: k, free: true }); });
    p.hand.forEach(function (id, i) { var c = card(id); if (c.t === 'fear' || (c.t === 'art' && artTab(p) < 1)) return; if (c.main && canOps(G, s, c.main.filter(function (o) { return !o.ex; }))) out.push({ t: 'play', i: i, b: 1 }); if (c.only || (c.lead && !canOps(G, s, c.ops))) return; out.push(c.free ? { t: 'play', i: i, free: true } : { t: 'play', i: i }); });
    snacks(G, s).forEach(function (sn) { var c = snackCost(sn), put = function (m) { if (sn >= 0) m.sn = sn; out.push(m); }; G.sites.forEach(function (x, i) { if (x.shut) return;
      if (known(x)) { if (freeSite(G, s, i) && payPlan(G, s, digCost(x), c.coin)) put({ t: 'dig', s: i }); }
      else if ((!x.xc || p.res.coin >= x.xc + (c.coin || 0)) && p.res.compass >= V.DISC[x.lvl] + (c.compass || 0) && (x.lvl === 1 ? G.s1 : G.s2).length && payPlan(G, s, x.cost, (c.coin || 0) + (x.xc || 0))) put({ t: 'disc', s: i });
    }); });
    G.sites.forEach(function (x, i) { if (mine(x, s) && x.guard && canGuard(G, s, x.guard)) out.push({ t: 'beat', s: i }); });
    if (onStep(G, s) && canGuard(G, s, G.tg.id)) out.push({ t: 'beat', s: 't' });
    if (ST.on(G)) { ST.refs(G, s).forEach(function (z) { var a = ST.guardAt(G, z); if (canGuard(G, s, a.id, a.dbl)) out.push({ t: 'beat', s: z }); }); ST.moves(G, s, out); }
    G.row.forEach(function (id, r) { if (id && afford(p, id)) out.push({ t: 'buy', r: r }); });
    if (p.shelf) p.shelf.forEach(function (id, r) { if (afford(p, id)) out.push({ t: 'buy', r: 's' + r }); });
    if (p.z) moves5(G, s, out);
    if (p.lead === 'marshal' && p.ex > 0 && !p.tent) G.helpers.forEach(function (L, k) { if (L.length && canOps(G, s, V.HELP[L[0]].s)) out.push({ t: 'camp', k: k }); });
    if (p.lead === 'hawker') for (var bk = 0; bk < p.bird; bk++) if (V.BIRD[bk].free) out.push({ t: 'bird', k: bk, free: true }); else if (canOps(G, s, V.BIRD[bk].ops)) out.push({ t: 'bird', k: bk });
    ['g', 'n'].forEach(function (k) { steps(G, s, k).forEach(function (x) { if (canStep(G, s, x)) out.push({ t: 'res', k: k, n: x.n }); }); });
    tilesFor(G, s).forEach(function (k) { out.push({ t: 'temple', k: k }); }); if (V.bd(G).x7) moves7(G, s, out);
    out.push({ t: 'pass' });
    return out;
  }
  // a trip as a part of an effect (d.go = signs already paid, d.cp = compasses off a discovery): may this explorer go there?
  function mayGo(G, s, i, d) {
    var x = G.sites[i], sn = snacks(G, s)[0]; if (sn == null || x.shut || (d.do && known(x)) || (d.l != null && !lvlOf(x, d.l))) return false; var c = snackCost(sn); if (known(x)) return freeSite(G, s, i) && !!payPlan(G, s, digCost(x), c.coin || 0, d.go);
    return (!x.xc || G.p[s].res.coin >= x.xc + (c.coin || 0)) && G.p[s].res.compass >= V.DISC[x.lvl] - (d.cp || 0) + (c.compass || 0) && (x.lvl === 1 ? G.s1 : G.s2).length > 0 && !!payPlan(G, s, x.cost, (c.coin || 0) + (x.xc || 0), d.go);
  }
  // leaders: every shrine in any order, blue gifts in blue shrines. The cheapest shrine that fits is offered, all of them when a shrine also brings Dread; apply() takes any other free one too
  function idolMoves(G, s, out) {
    var p = G.p[s], F = freeSlots(p), S = slotsOf(p), seer = p.lead === 'seer', gifts = giftsOf(p); if (!F.length) return;
    p.idols.forEach(function (d, k) { if (d.used) return; gifts.forEach(function (sh, j) { var fit = F.filter(function (i) { return !sh.blue || S[i].blue; }); if (!seer) fit = fit.slice(0, 1); fit.forEach(function (sl) { if (giftOk(G, s, sh, S[sl])) out.push(sh.main ? { t: 'idol', k: k, sh: j, sl: sl } : { t: 'idol', k: k, sh: j, sl: sl, free: true }); }); }); });
  }
  function giftOk(G, s, sh, slot) { var p = G.p[s]; if (!sh.main) return canOps(G, s, sh.ops); return p.pile + p.pileT + (slot.fear || p.fearTiles || p.hand.concat(p.play).indexOf('dread') >= 0 ? 1 : 0) >= 2; }
  function anySlot(G, s, m) { if (m.t !== 'idol' || !G.p[s].lead || G.q) return false; var p = G.p[s], d = p.idols[m.k], sh = giftsOf(p)[m.sh], S = slotsOf(p)[m.sl]; return !!d && !d.used && !V.LEAD[p.lead].plain && !!sh && !!S && freeSlots(p).indexOf(m.sl) >= 0 && (!sh.blue || !!S.blue) && giftOk(G, s, sh, S); }
  function empty(x) { return x.occ === -1 && (x.o2 == null || x.o2 === -1); }
  function alone(x, s) { return [x.occ, x.o2].every(function (z) { return z == null || z === -1 || z === s; }); }
  function answers(G, s) {
    var q = G.q, p = G.p[s], out = [], a = function (v) { out.push({ t: 'ans', v: v }); }, each = function (fn) { G.sites.forEach(function (x, i) { if (fn(x, i)) a(i); }); };
    switch (q.h) {
      case 'exile': p.hand.forEach(function (id, i) { a({ z: 'hand', i: i }); }); p.play.forEach(function (id, i) { a({ z: 'play', i: i }); }); if (p.fearTiles) a({ z: 'tile', i: 0 }); a(null); break;
      case 'use': p.hand.forEach(function (id, i) { if (!q.d.last || i >= p.hand.length - q.d.last) a(i); }); if (!q.d.must) a(null); break;
      case 'or': q.d.opts.forEach(function (o, i) { if (canOps(G, s, o)) a(i); }); a(null); break;
      case 'buy': G.row.forEach(function (id, r) { if (id && (q.d.k === 'i') === (card(id).t === 'item') && afford(p, id, q.d.o)) a(r); }); if (q.d.k === 'a' && p.shelf) p.shelf.forEach(function (id, r) { if (afford(p, id, q.d.o)) a('s' + r); }); if (q.d.k === 'a' && p.z && p.z.spec) gone5(G).forEach(function (id, r) { if (afford(p, id, q.d.o)) a('x' + r); }); if (q.d.top && afford(p, q.d.top, q.d.o)) a('top'); a(null); break;
      case 'site': each(function (x, i) { return freeSite(G, s, i) && (q.d.l == null || x.lvl <= q.d.l || x.both); }); a(null); break;
      case 'go': each(function (x, i) { return mayGo(G, s, i, q.d); }); a(null); break;
      case 'own': each(function (x) { return mine(x, s) && (x.lvl < 2 || p.res.compass >= q.d.cost); }); a(null); break;
      case 'gfrom': each(function (x) { return x.guard && mine(x, s); }); a(null); break;
      case 'gto': each(function (x) { return x.lvl < 2 && known(x) && !x.guard && empty(x); }); a(null); break;
      case 'home': each(function (x) { return mine(x, s); }); break;
      case 'keep': p.hand.forEach(function (id, i) { if (q.d.k.indexOf(i) < 0) a(i); }); a(null); break;
      case 'mate': p.helpers.forEach(function (h, k) { if (h.id !== 'h-rusty') a(k); }); a(null); break;
      case 'swap': G.helpers.forEach(function (L, k) { if (L.length) a(k); }); a(null); break;
      case 'from': each(function (x, i) { return mine(x, s) && (q.d.fr == null || x.lvl === q.d.fr); }); a(null); break;
      case 'to': each(function (x, i) { return (x.lvl <= q.d.l || x.both) && i !== q.d.a && (q.d.ig ? x.lvl === q.d.l && known(x) && !mine(x, s) : freeSite(G, s, i)); }); a(null); break;
      case 'act': each(function (x, i) { return known(x) && lvlOf(x, q.d.l || 0) && (!q.d.un || empty(x)) && (!q.d.oc || !empty(x)) && (!q.d.row || rowMine(G, s).indexOf(rowOf(G, x)) >= 0) && act5(q.d, x, i, s) && q.d.no.indexOf(i) < 0; }); a(null); break;
      case 'beat': each(function (x, i) { return x.guard && (q.d.any ? alone(x, s) : mine(x, s)); }); if (onStep(G, s) && (!q.d.any || G.p.every(function (z, i) { return i === s || (z.glass !== G.tg.r && z.note !== G.tg.r); }))) a('t'); if (ST.on(G)) ST.refs(G, s, true).forEach(function (z) { a(z); }); a(null); break;
      case 'step': (ST.on(G) && G.z.st.fig && G.z.st.fig.met ? ['g', 'n', 'f'] : ['g', 'n']).forEach(function (k) { if (q.d.r && k !== q.d.r) return; steps(G, s, k).forEach(function (x) { if (q.d.r || canStep(G, s, x, q.d.off)) a({ k: k, n: x.n }); }); });
        if (!q.d.r) tilesFor(G, s, q.d.off).forEach(function (k) { a({ t: k }); }); if (!q.d.r && ST.on(G)) ST.gates(G, s, q.d.off).forEach(function (k) { a({ gt: k }); }); if (!q.d.r && V.bd(G).day) ways7(G, s, q.d.off).forEach(function (k) { a({ cv: k }); }); a(null); break;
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
      case 'mark': ST.marks(G).forEach(a); break;
      default: ans5(G, s, q, a, each);
    }
    return out;
  }
  // what an effect needs before it can be chosen; only the pieces of box x4 ask for these
  function canNew(G, s, o) {
    var p = G.p[s], c5 = can5(G, s, p, o); if (c5 != null) return c5; if (o.gx) return p.guards.some(function (g) { return !g.used; }); if (o.unset) return p.idols.some(function (d) { return d.used; }); if (o.sn) return !!p.snack && p.snack.some(function (u, i) { return !u && has(p, V.SNACK[i]); });
    if (o.go) return G.sites.some(function (x, i) { return mayGo(G, s, i, o); }); if (o.rit) return rites(G, s).length > 0; if (o.tier) return reached(G, s, o).length > 0; if (o.u && o.must) return p.hand.length > 0; if (o.idf) return G.sites.some(function (x) { return !x.tile && x.idol; });
    if (o.bird) return p.bird < V.BIRD.length; if (o.beat && !o.any) return onStep(G, s) || G.sites.some(function (x) { return x.guard && mine(x, s); }) || ST.refs(G, s, true).length > 0; if (o.act && o.l) return G.sites.some(function (x) { return x.lvl === o.l && known(x); }); return true;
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
  function pile(G) { return [].concat.apply(G.gone || [], G.p.map(function (p) { return p.exiled; })).filter(function (id) { return card(id).t === 'item' && !card(id).block; }); }
  // ------------------------------------------------------------ effects
  // run ops for seat s; stops at the first op that needs a choice (G.q). main = this is the turn's main action (the turn ends when the ops are done)
  function runOps(G, s, ops, main) {
    var p = G.p[s];
    for (var i = 0; i < ops.length; i++) {
      var o = ops[i], rest = ops.slice(i + 1), ask = function (h, d, min) { G.q = { h: h, seat: s, ops: rest, main: main, d: d || {} }; if (answers(G, s).length >= (min || 2)) return true; G.q = null; return false; };
      if (o.x5 !== 0 && X5OPS.some(function (k) { return o[k] != null; })) { var z5 = run5(G, s, p, o, rest, main, ask); if (z5 === 1) return; if (z5 === 2) break; continue; }
      if (o.per) { var n0 = Math.min(o.max, o.per === 'idol' ? p.idols.length : o.per === 'out' ? expl(p) - p.ex - (p.tent ? 1 : 0) : p.guards.length + G.sites.filter(function (x) { return x.guard && mine(x, s); }).length + (onStep(G, s) ? 1 : 0) + ST.refs(G, s).length), g0 = {}; for (var k0 in o.g) g0[k0] = o.g[k0] * n0; if (n0) { gain(p, g0); log(G, s, nm(G, s) + ' gains ' + V.resText(g0) + '.', { k: 'gain', g: g0 }); } }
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
      else if (o.go) { if (ask('go', { go: o.go, cp: o.cp || 0, do: o.do })) return; }
      else if (o.own) { if (ask('own', { cost: o.own })) return; }
      else if (o.end) { if (rest.length) return runOps(G, s, rest.concat([o]), main); if (!main) G.turns++; if (G.round >= G.rounds || !p.hand.length) return leave(G, s, []); G.q = { h: 'keep', seat: s, ops: [], main: main, d: { k: [] } }; return; }
      else if (o.bk) { var out = G.sites.map(function (x, j) { return mine(x, s) ? j : -1; }).filter(function (j) { return j >= 0; }); if (out.length > 1) { ask('home', {}); return; } if (out.length) comeHome(G, s, out[0]); }
      else if (o.wild) { p.wild = true; log(G, s, nm(G, s) + '\'s trip signs are all Planes this round.', { k: 'wild' }); }
      else if (o.brave) { p.brave = true; log(G, s, nm(G, s) + ' takes no Dread from guardians this round.', { k: 'brave' }); }
      else if (o.cr) { var gs = G.sites.map(function (x, j) { return x.guard && mine(x, s) ? j : -1; }).filter(function (j) { return j >= 0; }); if (gs.length > 1) { if (ask('gfrom')) return; } else if (gs.length && ask('gto', { a: gs[0] })) return; }
      else if (o.off) { for (var z = p.idols.length - 1; z >= 0; z--) if (p.idols[z].used) { p.idols[z] = { id: p.idols[z].id, used: false }; log(G, s, nm(G, s) + ' takes the ' + V.IDOL[p.idols[z].id].name + ' out of its shrine.', { k: 'unshrine' }); break; } }   // the last filled shrine, the one worth most, is empty again
      else if (o.sw) { if (p.helpers.length > 1) { if (ask('mate')) return; } else if (mates(p) && ask('swap', { a: 0 })) return; }
      else if (o.on != null) return useSite(G, s, o.on, rest, main, ' digs again at ');
      else if (o.bt != null) { beatIt(G, s, o.bt); if (ST.on(G)) rest = ST.after(G).concat(rest), ops = rest, i = -1; }
      else if (o.b) { var st = stackOf(G, o.b), top = o.top && st.length ? st[st.length - 1] : null; if (top) log(G, s, card(top).name + ' lies on top of the stack.', { k: 'top', card: top }); if (ask('buy', { k: o.b, o: o.o, top: top, to: o.to, burn: o.burn }, top ? 1 : 2)) return; }
      else if (o.res) { if (mates(p) < roomFor(p) && ask('rescue', {}, 1)) return; }
      else if (o.fear) { var ft = takeDread(G, s, o.top ? 'top' : 'play'); log(G, s, nm(G, s) + ' takes a ' + (ft ? 'fear tile (-2)' : 'Dread card') + '.', { k: 'fear' }); }
      else if (o.look) { if (ask('look', { n: Math.min(o.look, p.deck.length), low: !!o.low, back: !!o.back, ord: o.ord, keep: o.keep }, 1)) return; }
      else if (o.peek) { var S0 = o.peek === 2 ? G.s2 : G.s1, tl = S0.pop(); if (tl) { S0.unshift(tl); log(G, s, nm(G, s) + ' turns up ' + V.SITE[tl].name + '.', { k: 'peek', tile: tl }); return runOps(G, s, dry(p, V.siteOps(V.SITE[tl])).concat(rest), main); } }
      else if (o.dug) { var li = nItems(G) - 1; if (G.row[li]) { G.gone.push(G.row[li]); G.row[li] = null; refillRow(G); } if (ask('dug')) return; }
      else if (o.fd) { if (snacks(G, s).length && (!o.bot || G.s1.length) && ask('site', { l: o.l, tw: o.tw, bot: o.bot })) return; }
      else if (o.mv != null) { var on = G.sites.map(function (x, j) { return mine(x, s) && (o.fr == null || x.lvl === o.fr) ? j : -1; }).filter(function (j) { return j >= 0; }); if (on.length > 1) { if (ask('from', { l: o.mv, fr: o.fr, ig: o.ig })) return; } else if (on.length && ask('to', { l: o.mv, a: on[0], ig: o.ig })) return; }
      else if (o.act) { if (ask('act', { n: o.act, no: o.no || [], l: o.l || 0, un: o.un, oc: o.oc, row: o.row, gd: o.gd, op: o.op, tw: o.tw, nb: o.nb })) return; }
      else if (o.beat) { if (ask('beat', { any: o.any })) return; }
      else if (o.as) { if (mates(p) < roomFor(p) && ask('hire', {}, 1)) return; }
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
      else if (o.pick) { var pn = o.pick === 'lens' ? lensN(G, p) : o.pick === 'book' ? (p.note >= 1) + (p.note >= 3) + (p.note >= 5) : o.pick === 'beat' ? Math.min(4, p.guards.length) : o.pick; if (pn >= o.of.length) return runOps(G, s, [].concat.apply([], o.of).concat(rest), main); if (pn) { G.q = { h: 'or', seat: s, ops: rest, main: main, d: { opts: o.of, left: pn } }; return; } }
      else if (o.aid) { if (ask('aid', { n: Math.min(o.aid, p.deck.length), out: 0 })) return; }
      else if (o.bor) { if (ask('bor')) return; }
      else if (o.alone) return runOps(G, s, o.alone[p.play.length > 1 ? 1 : 0].concat(rest), main);
      else if (o.slot) return runOps(G, s, [{ or: giftsOf(p).map(function (x) { return x.ops; }).filter(function (x, gi) { return !giftsOf(p)[gi].main || rites(G, s).length || p.pile > 0; }) }].concat(rest), main);
      else if (o.tier) { var tr1 = reached(G, s, o); if (tr1.length === 1) return runOps(G, s, tr1[0].concat(rest), main); if (tr1.length) return runOps(G, s, [{ or: tr1 }].concat(rest), main); }
      else if (o.bird) { if (p.bird < V.BIRD.length) { p.bird++; log(G, s, nm(G, s) + '\'s hawk flies one place on.', { k: 'bird' }); } }
      else if (o.cs) { p.box = { compass: p.box.compass + (o.cs.compass || 0), tablet: p.box.tablet + (o.cs.tablet || 0) }; log(G, s, nm(G, s) + ' puts ' + V.resText(o.cs) + ' into the case.', { k: 'case' }); }
      else if (o.swa) { if (p.shelf.length && G.row.some(function (id) { return id && card(id).t === 'art'; }) && ask('give')) return; }
      else if (o.sn) { var free = p.snack.map(function (u, z) { return !u && has(p, V.SNACK[z]) ? z : -1; }).filter(function (z) { return z >= 0; }); if (free.length > 1 && o.at == null) { G.q = { h: 'or', seat: s, ops: rest, main: main, d: { why: 'snack', opts: free.map(function (z) { return [{ sn: 1, at: z }]; }) } }; return; } var sk = o.at == null ? free.length ? free[0] : -1 : o.at; if (sk < 0) break; pay(p, V.SNACK[sk]); p.snack = p.snack.slice(); p.snack[sk] = true; }
      else if (o.idf) { if (ask('gift')) return; }
      else if (o.dbl) p.dbl = o.dbl;
      else if (o.blind) p.blind = 1;
      else if (o.rit) { var rt = rites(G, s); if (rt.length) return runOps(G, s, [{ or: rt.map(function (r) { return [{ fire: r.n }].concat(r.ops); }) }].concat(rest), main); }
      else if (o.fire) { burnPile(G, p, o.fire); log(G, s, nm(G, s) + ' performs a ritual with ' + o.fire + ' Dread cards.', { k: 'rite' }); }
      else if (o.so) { var h0 = mates(p) < roomFor(p) && G.helpers.some(function (L) { return L.length; }), u0 = p.helpers.some(function (h) { return !h.gold; }); return runOps(G, s, (h0 && u0 ? [{ or: [[{ as: 1 }], [{ up: 1 }]] }] : h0 ? [{ as: 1 }] : u0 ? [{ up: 1 }] : []).concat(rest), main); }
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
    var p = G.p[s], x = steps(G, s, k).filter(function (z) { return z.n === n; })[0], c = flinty(p, less(x.cost, off), true), plan = x.tr.length ? planOf(G, s, x.tr, own, c.coin) : null; if (x.tr.length && !plan) return false; if (plan) spendTravel(G, s, plan); pay(p, c);
    if (x.use) runOps(G, s, [{ u: [{ clm: k, n: n }], must: 1 }].concat(rest || []), main); else if (x.gx || x.xa) runOps(G, s, [x.gx ? { gx: 1 } : { xa: 1 }, { clm: k, n: n }].concat(rest || []), main); else step(G, s, k, n, rest, main); return true;
  }
  // both markers: the extra for the first on this stone, then the step's own effect
  function step(G, s, k, n, rest, main) {
    var p = G.p[s], B = V.bd(G), r = nextRow(G, k, posOf(G, s, k).r), lan = k === 'g' && !!(p.z && p.z.lan), sp; if (n === 9) { r = B.TOP; n = B.TRACK[r].sp.findIndex(function (x) { return x.off; }); } sp = B.TRACK[r].sp[n]; if (sp.same != null) n = sp.same; var key = r + '.' + n, ops = [], t = G.tiles[key], what = lan ? 'lantern' : k === 'g' ? 'magnifier' : 'notebook';
    if (k === 'f') { ST.moveFig(G, s, r, n); return runOps(G, s, rest || [], main); }
    if (lan) { setz(p, { lan: { r: r, n: n } }); met(G, s, 'glass'); } else if (k === 'g') { p.glass = r; p.gs = n; met(G, s, 'glass'); } else { p.note = r; p.ns = n; }
    log(G, s, nm(G, s) + '\'s ' + what + ' climbs to ' + (r === B.TOP ? 'the temple' : 'step ' + r) + '.', { k: 'research', row: r, what: what });
    if (G.tg && k === 'g' && r === G.tg.r && !G.tg.open) { G.tg.open = true; log(G, s, V.GUARD[G.tg.id].name + ' bars the climb!', { k: 'guardian', guard: G.tg.id }); }
    if (r === B.TOP) { G.templeOrder.push(s); ops = [{ tile: 1 }]; ops = ST.arrive(G, s, ops, k); }
    else { if (t != null) { delete G.tiles[key]; ops = ops.concat(V.TILES[t]); log(G, s, nm(G, s) + ' is first on this stone: ' + V.opText(V.TILES[t]) + '.', { k: 'first', row: r }); } if (r === 7 && snake(G)) ops.push({ tile: 1, from: 'seven' }); if (G.pool && (G.pool[r] || G.pool[key])) ops.push({ tile: 1, key: G.pool[r] ? String(r) : key }); ops = ops.concat(lan ? B.TRACK[r].l : B.TRACK[r].sp[n][k] || B.TRACK[r][k]); }
    if (G.z || p.z) ops = ops.concat(after5(G, p, k, r, n)); if (ST.on(G)) ops = ST.stepped(G, s, k, r, n).concat(ops);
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
    var x = G.sites[i], p = G.p[s], S = x.lvl === 1 ? G.s1 : G.s2, sto = ST.on(G); if (cp !== true) p.res.compass -= Math.max(0, V.DISC[x.lvl] - (cp || 0)); if (cp !== true && x.xc) p.res.coin -= x.xc;   // cp true: paid already, the place was chosen from two
    if ((p.dbl === 'site' || ST.two(G)) && S.length > 1 && cp !== true) { G.q = { h: 'pair', seat: s, ops: rest || [], main: main, d: { of: 'site', i: i, a: [S.pop(), S.pop()] } }; return; }
    x.tile = S.pop(); p.found++; met(G, s, 'find'); log(G, s, nm(G, s) + ' discovers ' + V.SITE[x.tile].name + '!', { k: 'discover', site: i, tile: x.tile });
    var gift = []; if (x.idol) { p.idols.push({ id: x.idol, used: false }); gift = V.IDOL[x.idol].gift; log(G, s, nm(G, s) + ' finds the ' + V.IDOL[x.idol].name + '.', { k: 'idolfind', idol: x.idol }); }
    if (x.idol2) { p.idols.push({ id: x.idol2, used: false }); log(G, s, nm(G, s) + ' finds a second idol, the ' + V.IDOL[x.idol2].name + '.', { k: 'idolfind2', idol: x.idol2 }); } x.idol = x.idol2 = null;
    if (p.blind && gift.length) gift = [{ or: [gift, [{ x: 1 }]] }]; if (sto) { if (sto.fog) ST.put(G, { clue: sto.clue + 1 }); gift = [{ st: 'card', i: i }].concat(gift, [{ st: 'enc', i: i }]); }
    runOps(G, s, gift.concat([{ dig: i }], sto && sto.vil && sto.vil.esc ? [] : [{ wake: i }], ST.late(G, i), rest || []), main);
  }
  function digSite(G, s, i, rest, main) {
    var x = G.sites[i], p = G.p[s]; if (x.occ === -1) x.occ = s; else x.o2 = s; p.ex--; met(G, s, 'crew'); var dk7 = V.bd(G).DARK && V.bd(G).DARK[i]; useSite(G, s, i, dk7 ? dk7.concat(rest || []) : rest, main, ' digs at ');
  }
  function useSite(G, s, i, rest, main, verb) { var tile0 = G.sites[i].tile; if (ST.on(G)) ST.used(G, s, i);
    var site = V.SITE[tile0], plain = !site.use && !site.alt && !site.pays, zc = G.p[s].z && G.p[s].z.coins; if (plain) gain(G.p[s], site.rew);
    if (zc && zc.indexOf(i) >= 0) { var ci = zc.indexOf(i); setz(G.p[s], { coins: zc.filter(function (c, j) { return j !== ci; }) }); gain(G.p[s], { coin: 1 }); log(G, s, nm(G, s) + ' picks up the coin left there.', { k: 'gain', g: { coin: 1 } }); }
    log(G, s, nm(G, s) + verb + site.name + (plain ? ': +' + V.resText(site.rew) + '.' : '.'), { k: 'dig', site: i, g: plain ? site.rew : null });
    runOps(G, s, dry(G.p[s], plain ? site.more : V.siteOps(site)).concat(rest || []), main);
  }
  function beatIt(G, s, i) { if (i !== 't' && typeof i === 'string') return ST.beaten(G, s, i); if (i === 't') { G.tg = Object.assign({}, G.tg, { done: true }); G.p[s].guards.push({ id: G.tg.id, used: false }); log(G, s, nm(G, s) + ' beats ' + V.GUARD[G.tg.id].name + '! The climb is free. +' + V.GUARD_VP + ' points and a gift.', { k: 'beat', guard: G.tg.id }); return; } var x = G.sites[i], p = G.p[s]; p.guards.push({ id: x.guard, used: false }); log(G, s, nm(G, s) + ' beats ' + V.GUARD[x.guard].name + '! +' + V.GUARD_VP + ' points and a gift.', { k: 'beat', site: i, guard: x.guard }); x.guard = null; }
  // the scholar's shelf is empty for the first time, however its last card left: three new artifacts and a compass for the case
  function reshelf(G, s) { var p = G.p[s]; if (!p.shelf.length && p.more) { p.more = false; p.shelf = G.arts.splice(-3); p.box = { compass: p.box.compass + 1, tablet: p.box.tablet }; log(G, s, nm(G, s) + ' fills the shelf again and puts 1 compass into the case.', { k: 'case' }); } }
  // an item that was bought or gained may go to the hand with the Parcel Post, on top of the deck with the Casting Net
  function putOps(p, id, to) { var put = []; if (to !== 'hand' && p.hand.indexOf('p-parcel') >= 0) put.push([{ post: id }]); if (p.net && !to) put.push([{ lift: id }]); return put.length ? [{ or: put, why: 'put' }] : []; }
  function takeCard(G, s, r, off, rest, main, kind, to, burn) {
    var p = G.p[s], sh = typeof r === 'string' && r[0] === 's', old = typeof r === 'string' && r[0] === 'x', side = typeof r === 'string' && r[0] === 'y', coins0 = p.res.coin, id = side ? G.z.st.side : old ? fetch(G, gone5(G)[+r.slice(1)]) : r === 'top' ? stackOf(G, kind).pop() : sh ? p.shelf.splice(+r.slice(1), 1)[0] : G.row[r], c = card(id); payCard(p, id, off); if (side) ST.put(G, { side: null }); if (r !== 'top' && !sh && !old && !side) G.row[r] = null; if (ST.on(G)) ST.bought(G, s, r, id, coins0 - p.res.coin); refillRow(G); met(G, s, c.t === 'item' ? 'item' : 'art');
    if (sh) reshelf(G, s);
    if (c.t === 'item') { if (to === 'hand') p.hand.push(id); else if (to) p.deck.unshift(id); else p.deck.push(id); log(G, s, nm(G, s) + (off >= 9 ? ' takes ' : ' buys ') + c.name + (to === 'hand' ? ' into the hand.' : to ? ' (on top of the deck).' : ' (under the deck).'), { k: 'buy', card: id }); runOps(G, s, putOps(p, id, to).concat(rest || []), main); }
    else if (to === 'hand') { p.hand.push(id); log(G, s, nm(G, s) + ' takes the artifact ' + c.name + ' into the hand.', { k: 'buy', card: id }); runOps(G, s, rest || [], main); }
    else { p.play.push(id); log(G, s, nm(G, s) + ' takes the artifact ' + c.name + ' and uses it at once.', { k: 'buy', card: id }); var ops = c.ref > 'a35' ? bind(c.ops, id).map(function (o) { return o.or ? { or: o.or.filter(function (x) { return !x[0].hand; }) } : o; }) : c.ops; runOps(G, s, (ops[0].p || ops[0].fear || ops[0].gx || ops[0].unset ? [{ or: [ops], may: id }] : ops).concat(burn ? [{ ex: 1, id: id }] : [], rest || []), main); }   // a use that costs something is offered, not forced
  }
  // ------------------------------------------------------------ apply
  function apply(G, m) {
    var s = actor(G); if (s < 0) return { ok: false, err: 'game over' };
    if (!G.mute && !moves(G).some(function (x) { return same(x, m); }) && !anySlot(G, s, m)) return { ok: false, err: 'illegal move ' + JSON.stringify(m) };
    var p = G.p[s], x, plan, no = { ok: false, err: 'cannot pay ' + JSON.stringify(m) }; G.ev = [];
    if (m.t === 'ans') { if (G.q.h === 'go' && m.v != null && m.pay && !planOf(G, s, known(G.sites[m.v]) ? digCost(G.sites[m.v]) : G.sites[m.v].cost, m.pay, 0, G.q.d.go)) return no; answer(G, s, m.v === undefined ? null : m.v, m.pay); return { ok: true }; }
    if (m.t === 'boon' && m.alt === 'con') return ST.apply(G, s, m);
    if (m.t === 'boon') { var g = p.guards[m.k] = { id: p.guards[m.k].id, used: true }; log(G, s, nm(G, s) + ' uses the gift of ' + V.GUARD[g.id].name + '.', { k: 'boon' }); runOps(G, s, m.alt === 'up' ? [V.UPG] : m.alt === 'bird' ? [{ bird: 1 }] : m.alt === 'tab' ? [V.kit.g(0, 0, 1)] : V.GUARD[g.id].boon, false); return { ok: true }; }
    if (m.t === 'idol') { var d = p.idols[m.k] = { id: p.idols[m.k].id, used: true }, sh = giftsOf(p)[m.sh]; if (!p.lead && p.idols.filter(function (q) { return q.ext; }).length < ext7(p)) d.ext = 1; if (p.lead) { d.sl = m.sl; if (sh.main) G.turns++; } log(G, s, nm(G, s) + ' sets the ' + V.IDOL[d.id].name + ' in a shrine: ' + sh.text + '.', { k: 'idol' }); runOps(G, s, p.lead && slotsOf(p)[m.sl].fear ? [{ fear: 1 }].concat(sh.ops) : sh.ops, !!sh.main); return { ok: true }; }
    if (m.t === 'bird') { G.turns += V.BIRD[m.k].free ? 0 : 1; p.bird = 0; log(G, s, nm(G, s) + ' calls the hawk back.', { k: 'bird' }); runOps(G, s, V.BIRD[m.k].ops, !V.BIRD[m.k].free); return { ok: true }; }
    if (m.t === 'camp') { G.turns++; p.tent = true; p.ex--; var hc = V.HELP[G.helpers[m.k][0]]; log(G, s, hc.name + ' the ' + hc.job + ' helps ' + nm(G, s) + ' in the camp.', { k: 'help' }); runOps(G, s, hc.s, true); return { ok: true }; }
    if (m.t === 'cave' || m.t === 'altar') return apply7(G, s, m);
    if (m.t === 'fog' || m.t === 'gate' || m.t === 'plane' || m.t === 'back' || m.gd != null) return ST.apply(G, s, m);
    if (m.t === 'enc' || m.t === 'write' || m.t === 'news') return apply5(G, s, m);
    if (m.t === 'asst') { var h = p.helpers[m.k] = { id: p.helpers[m.k].id, gold: p.helpers[m.k].gold, used: true }, A = V.HELP[h.id]; if (A.main) G.turns++; log(G, s, A.name + ' the ' + A.job + ' helps ' + nm(G, s) + '.', { k: 'help' }); runOps(G, s, h.gold ? A.g : A.s, A.main); return { ok: true }; }
    if (m.t === 'play') {
      var id = p.hand.splice(m.i, 1)[0], c = card(id); p.play.push(id); if (c.t === 'art') { if (p.box && p.box.tablet) p.box = { compass: p.box.compass, tablet: p.box.tablet - 1 }; else if (p.z && p.z.slate) setz(p, { slate: p.z.slate - 1 }); else p.res.tablet--; } if (!c.free || m.b) G.turns++;
      log(G, s, nm(G, s) + ' plays ' + c.name + (c.t === 'art' ? ' (1 tablet)' : '') + '.', { k: 'play', card: id });
      runOps(G, s, bind(m.b ? c.main : c.ops, id), !c.free || !!m.b); return { ok: true };
    }
    var sc = snackCost(m.sn == null ? -1 : m.sn), sn = m.sn == null ? -1 : m.sn;
    if (m.t === 'dig') { x = G.sites[m.s]; plan = planOf(G, s, digCost(x), m.pay, sc.coin); if (!plan) return no; G.turns++; spendTravel(G, s, plan); moveOn(G, s, sn); digSite(G, s, m.s, [], true); return { ok: true }; }
    if (m.t === 'disc') {
      x = G.sites[m.s]; plan = planOf(G, s, x.cost, m.pay, (sc.coin || 0) + (x.xc || 0)); if (!plan) return no; G.turns++; spendTravel(G, s, plan); moveOn(G, s, sn); discover(G, s, m.s, 0, [], true); return { ok: true };
    }
    if (m.t === 'beat') { x = G.sites[m.s]; var ga = m.s !== 't' && typeof m.s === 'string' ? ST.guardAt(G, m.s) : { id: m.s === 't' ? G.tg.id : x.guard }, gd = V.GUARD[ga.id]; plan = gd.tr.length ? planOf(G, s, gd.tr, m.pay, gd.cost.coin) : null; if (gd.tr.length && !plan) return no; G.turns++; if (plan) spendTravel(G, s, plan); pay(p, priceOf(gd, ga.dbl)); runOps(G, s, gd.use ? [{ u: [{ bt: m.s }], must: 1 }] : [{ bt: m.s }], true); return { ok: true }; }
    G.turns++;
    if (m.t === 'pass') {   // cards left in hand: keep the ones named, the others go to the play area
      leave(G, s, m.keep || []); return { ok: true };
    }
    if (m.t === 'buy') { takeCard(G, s, m.r, m.r === 'y0' ? card(G.z.st.side).cost - 2 : 0, [], true); return { ok: true }; }
    if (m.t === 'res') return climb(G, s, m.k, m.n, null, m.pay, [], true) ? { ok: true } : no;
    if (m.t === 'temple') { runOps(G, s, takeTile(G, s, m.k) || [], true); return { ok: true }; }
    return { ok: false, err: 'unknown move' };
  }
  function takeTile(G, s, k, off) { if (V.bd(G).day) return take7(G, s, k, off); var t = V.bd(G).TEMPLE[k], p = G.p[s]; payTile(G, s, less(t.cost, off)); G.temple[k]--; p.temple.push(t.vp); met(G, s, 'glass'); log(G, s, nm(G, s) + ' takes a temple tile worth ' + t.vp + '.', { k: 'temple', vp: t.vp }); return ST.taken(G, s, k); }
  function answer(G, s, v, own) {
    var q = G.q, p = G.p[s], rest = q.ops, main = q.main, d = q.d, x; G.q = null; if (v === null && q.h !== 'back' && q.h !== 'keep') { if (q.h === 'sift') sifted(G, s, p, d.k, d.back); if (q.h === 'crate') return runOps(G, s, [V.kit.g(0, 0, 0, 0, 1)].concat(rest), main); return runOps(G, s, rest, main); }
    switch (q.h) {
      case 'exile': if (v.z === 'tile') { p.fearTiles--; p.block = false; if (p.lead === 'seer') p.pileT++; log(G, s, nm(G, s) + ' gets rid of a fear tile.', { k: 'exile' }); break; }
        exileCard(G, s, p[v.z].splice(v.i, 1)[0]); break;
      case 'use': p.play.push(p.hand.splice(v, 1)[0]); return runOps(G, s, d.to.concat(rest), main);
      case 'or': if (d.left > 1) { runOps(G, s, d.opts[v].concat([{ pick: d.left - 1, of: d.opts.filter(function (o, i) { return i !== v; }) }], rest), main); return; } return runOps(G, s, d.opts[v].concat(d.two ? [{ or: d.opts.filter(function (o, i) { return i !== v; }) }] : [], rest), main);
      case 'buy': return takeCard(G, s, v, d.o, rest, main, d.k, d.to, d.burn);
      case 'site': moveOn(G, s, snacks(G, s)[0]); if (d.bot) { x = G.sites[v]; if (x.occ === -1) x.occ = s; else x.o2 = s; p.ex--; met(G, s, 'crew'); log(G, s, nm(G, s) + ' ends up somewhere else: ' + V.SITE[G.s1[0]].name + '.', { k: 'peek', tile: G.s1[0] }); return runOps(G, s, dry(p, V.siteOps(V.SITE[G.s1[0]])).concat(V.bd(G).DARK && V.bd(G).DARK[v] || [], rest), main); } return digSite(G, s, v, (d.tw ? [{ on: v }] : []).concat(rest), main);
      case 'go': x = G.sites[v]; var gs1 = snacks(G, s)[0]; spendTravel(G, s, planOf(G, s, known(x) ? digCost(x) : x.cost, own, snackCost(gs1).coin || 0, d.go)); moveOn(G, s, gs1); if (d.nx) rest = [{ act: 1, l: 0, nb: v }].concat(rest); return known(x) ? digSite(G, s, v, rest, main) : discover(G, s, v, d.cp, rest, main);
      case 'own': x = G.sites[v]; if (x.lvl === 2) pay(p, { compass: d.cost }); return useSite(G, s, v, rest, main, ' uses ');
      case 'gfrom': G.q = { h: 'gto', seat: s, ops: rest, main: main, d: { a: v } }; if (answers(G, s).length < 2) { G.q = null; break; } return;
      case 'gto': x = G.sites[d.a]; var gm = x.guard; x.guard = null; G.sites[v].guard = gm; if (ST.on(G)) rest = ST.after(G).concat(rest); log(G, s, V.GUARD[gm].name + ' moves to ' + V.SITE[G.sites[v].tile].name + '.', { k: 'gmove', site: v, guard: gm }); return useSite(G, s, v, rest, main, ' uses ');
      case 'mark': ST.mark(G, s, v); break;
      case 'home': comeHome(G, s, v); break;
      case 'keep': if (v === null) return leave(G, s, d.k); var ks = d.k.concat(v); if (ks.length === p.hand.length) return leave(G, s, ks); G.q = { h: 'keep', seat: s, ops: rest, main: main, d: { k: ks } }; return;   // never change d: the look-ahead shares it
      case 'mate': G.q = { h: 'swap', seat: s, ops: rest, main: main, d: { a: v } }; if (answers(G, s).length < 2) { G.q = null; break; } return;
      case 'swap': var od = p.helpers[d.a], nw = G.helpers[v].shift(); G.helpers[v].unshift(od.id); p.helpers[d.a] = { id: nw, gold: od.gold, used: false }; log(G, s, V.HELP[nw].name + ' the ' + V.HELP[nw].job + ' takes the place of ' + V.HELP[od.id].name + '.', { k: 'hire', id: nw }); break;
      case 'from': G.q = { h: 'to', seat: s, ops: rest, main: main, d: { l: d.l, a: v, ig: d.ig } }; if (answers(G, s).length < 2) { G.q = null; break; } return;
      case 'to': x = G.sites[d.a]; if (x.occ === s) x.occ = -1; else x.o2 = -1; p.ex++; if (d.ig && G.sites[v].occ !== -1) { if (G.sites[v].o2 == null) setz(G, { guest: (G.z && G.z.guest || []).concat(v) }); if (G.sites[v].o2 == null || G.sites[v].o2 === -1) G.sites[v].o2 = s; p.ex--; met(G, s, 'crew'); return useSite(G, s, v, rest, main, ' digs at '); } return digSite(G, s, v, rest, main);
      case 'act': return useSite(G, s, v, (d.n > 1 ? [{ act: d.n - 1, no: d.no.concat(v), l: d.l, un: d.un }] : d.tw ? [{ on: v }] : d.vol ? [{ lava: v }] : []).concat(rest), main, ' takes the goods of ');
      case 'beat': beatIt(G, s, v); if (ST.on(G)) rest = ST.after(G).concat(rest); break;
      case 'step': if (v.cv != null) { payWay(G, s, v.cv, d.off); return runOps(G, s, wayOps(G, v.cv).concat(rest), main); } if (v.gt != null) { ST.openGate(G, s, v.gt, d.off); break; } if (v.t != null) { rest = (takeTile(G, s, v.t, d.off) || []).concat(rest); break; } if (d.r) return step(G, s, v.k, v.n, rest, main); climb(G, s, v.k, v.n, d.off, null, rest, main); return;
      case 'hire': var hid = G.helpers[v].shift(); p.helpers.push({ id: hid, gold: false, used: false }); log(G, s, nm(G, s) + ' hires ' + V.HELP[hid].name + ' the ' + V.HELP[hid].job + '.', { k: 'hire', id: hid }); break;
      case 'skill': var hk = V.HELP[G.helpers[v][0]][d.l]; p.used1 = v; if (d.und && G.helpers[v].length > 1) G.helpers[v].push(G.helpers[v].shift()); return runOps(G, s, hk.concat(rest), main);
      case 'up': p.helpers[v] = { id: p.helpers[v].id, gold: true, used: false }; log(G, s, nm(G, s) + ' trains ' + V.HELP[p.helpers[v].id].name + ' to gold.', { k: 'train', id: p.helpers[v].id }); break;
      case 'wake': p.helpers[v] = { id: p.helpers[v].id, gold: p.helpers[v].gold, used: false }; log(G, s, V.HELP[p.helpers[v].id].name + ' is ready again.', { k: 'wake' }); break;
      case 'rescue': var rid = G.rescue.splice(v, 1)[0]; p.helpers.push({ id: rid, gold: false, used: true }); log(G, s, nm(G, s) + ' rescues ' + V.HELP[rid].name + ' the ' + V.HELP[rid].job + '.', { k: 'hire', id: rid }); break;
      case 'look': var lk = seen(p, d), kp = lk.splice(v, 1)[0]; if (d.low) p.deck.splice(-d.n); else p.deck.splice(0, d.n); p.hand.push(kp); log(G, s, nm(G, s) + ' looks at ' + d.n + ' card' + (d.n > 1 ? 's' : '') + ' and keeps one.', { k: 'draw', n: 1 });
        if (d.back && lk.length) { p.deck = lk.concat(p.deck); G.q = { h: 'back', seat: s, ops: rest, main: main, d: { n: lk.length } }; return; } if (d.ord && lk.length) { p.deck = lk.concat(p.deck); if (lk.length > 1) { G.q = { h: 'order', seat: s, ops: rest, main: main, d: { n: lk.length, at: 0 } }; return; } break; } if (d.keep > 1 && lk.length) { p.deck = lk.concat(p.deck); G.q = { h: 'look', seat: s, ops: rest, main: main, d: { n: lk.length, keep: d.keep - 1 } }; return; } p.play = p.play.concat(lk); break;
      case 'xrow': dropRow(G, s, v); break;
      case 'ready': p.guards[v] = { id: p.guards[v].id, used: false }; log(G, s, 'The gift of ' + V.GUARD[p.guards[v].id].name + ' is ready again.', { k: 'ready' }); break;
      case 'tired': p.guards[v] = { id: p.guards[v].id, used: true }; log(G, s, nm(G, s) + ' turns down the gift of ' + V.GUARD[p.guards[v].id].name + '.', { k: 'tired' }); if (d.pay) { var gd5 = V.GUARD[p.guards[v].id], g5 = Object.assign({}, gd5.cost); if (gd5.tr.length) g5.compass = (g5.compass || 0) + gd5.tr.length; return runOps(G, s, (Object.keys(g5).length ? [{ g: g5 }] : []).concat(gd5.use ? [{ d: 1 }] : [], rest), main); } break;
      case 'aid': if (v.z === 'k') { p.hand.push(p.deck.splice(v.i, 1)[0]); log(G, s, nm(G, s) + ' keeps one of ' + d.n + ' cards.', { k: 'draw', n: 1 }); } else { exileCard(G, s, p.deck.splice(v.i, 1)[0]); if (d.out < 1 && d.n > 1) { G.q = { h: 'aid', seat: s, ops: rest, main: main, d: { n: d.n - 1, out: 1 } }; return; } } if (d.n > 2) { G.q = { h: 'order', seat: s, ops: rest, main: main, d: { n: d.n - 1, at: 0 } }; return; } break;
      case 'order': p.deck.splice(d.at, 0, p.deck.splice(v, 1)[0]); if (d.at < d.n - 2) { G.q = { h: 'order', seat: s, ops: rest, main: main, d: { n: d.n, at: d.at + 1 } }; return; } break;
      case 'bor': var bc = card(G.row[v]); log(G, s, nm(G, s) + ' uses ' + bc.name + ' at the stall.', { k: 'play', card: G.row[v] }); return runOps(G, s, bind(bc.ops, 'repairkit').concat(rest), main);
      case 'altart': case 'enc': case 'sift': case 'peekg': case 'strew': case 'twice': case 'crate': case 'cog': case 'ped': case 'idp': case 'hid': case 'xa': case 'tire': case 'shove': if (do5(G, s, p, q, v, rest, main)) return; break;
      case 'pair': var one1 = d.a[v], two1 = d.a[1 - v]; if (d.of === 'site') { var S5 = G.sites[d.i].lvl === 1 ? G.s1 : G.s2; S5.unshift(two1); S5.push(one1); return discover(G, s, d.i, true, rest, main); } G.guards.unshift(two1); G.sites[d.i].guard = one1; log(G, s, V.GUARD[one1].name + ' wakes at ' + V.SITE[G.sites[d.i].tile].name + '!', { k: 'guardian', site: d.i, guard: one1 }); break;
      case 'give': G.q = { h: 'take', seat: s, ops: rest, main: main, d: { a: v } }; return;
      case 'take': var sw1 = p.shelf[d.a]; p.shelf = p.shelf.slice(); p.shelf[d.a] = G.row[v]; G.row[v] = sw1; log(G, s, nm(G, s) + ' swaps ' + card(sw1).name + ' for ' + card(p.shelf[d.a]).name + '.', { k: 'swap' }); break;
      case 'gift': return runOps(G, s, V.IDOL[G.sites[v].idol].gift.concat(rest), main);
      case 'back': var bk = p.deck.splice(0, d.n), one = v === null ? [] : bk.splice(v, 1); p.deck = one.concat(p.deck); p.play = p.play.concat(bk); break;
      case 'dug': [G.gone].concat(G.p.map(function (x) { return x.exiled; })).some(function (L) { var at = L.indexOf(v); if (at >= 0) L.splice(at, 1); return at >= 0; }); p.deck.push(v); log(G, s, nm(G, s) + ' takes back ' + card(v).name + ' (under the deck).', { k: 'buy', card: v }); return runOps(G, s, putOps(p, v).concat(rest), main);
      case 'tile': var t = (d.key ? G.pool[d.key] : G[d.from || 'tstack']).splice(v, 1)[0]; log(G, s, nm(G, s) + ' picks an extra: ' + V.opText(V.TILES[t]) + '.'); return runOps(G, s, V.TILES[t].concat(rest), main);
    }
    runOps(G, s, rest, main);
  }
  function same(a, b) { if (a.t !== b.t) return false; if (a.t === 'ans') return JSON.stringify(a.v) === JSON.stringify(b.v === undefined ? null : b.v); for (var i = 0, K = ['i', 's', 'r', 'k', 'sh', 'n', 'sl']; i < 7; i++) if (a[K[i]] !== undefined && a[K[i]] !== b[K[i]]) return false; return (a.alt || 0) === (b.alt || 0) && (a.gd == null ? -1 : a.gd) === (b.gd == null ? -1 : b.gd) && (a.b || 0) === (b.b || 0) && (a.sn == null ? -1 : a.sn) === (b.sn == null ? -1 : b.sn); }
  // ------------------------------------------------------------ turn / round flow
  function endTurn(G, passed) {
    if (ST.on(G)) { ST.tick(G); if (G.phase === 'over') return; } var cur = G.turn; G.p[cur].trav = []; if (G.x) { G.p[cur].dbl = null; G.p[cur].blind = 0; }
    if (G.rival) { if (!passed) rivalTurn(G); else while (G.rival.deck.length && G.phase === 'play') rivalTurn(G); if (G.phase === 'over') return; }   /* after you pass the rival crew plays out its tiles */
    if (G.p.every(function (p) { return p.passed; })) return endRound(G);
    for (var k = 1; k <= G.np; k++) { var n = (cur + k) % G.np; if (!G.p[n].passed) { G.turn = n; return; } }
  }
  function endRound(G) {
    if (G.tg && G.tg.open && !G.tg.done) G.p.forEach(function (p, i) { if (!p.brave) [p.glass, p.note].forEach(function (r) { if (r === G.tg.r) { takeDread(G, i, 'play'); log(G, i, nm(G, i) + ' stands before ' + V.GUARD[G.tg.id].name + ' and takes Dread.', { k: 'fear' }); } }); });
    if (G.x) G.p.forEach(function (p) { if (p.tent) { p.tent = false; p.ex++; } p.net = p.rider = 0; if (p.z) setz(p, { spec: 0, lamp: 0, tale: 0 }); if (p.lead === 'patron') { [p.play, p.deck, p.hand, p.exiled].forEach(function (L) { var z = L.indexOf('p-parcel'); if (z >= 0) L.splice(z, 1); }); p.hand.push('p-parcel'); } });
    G.sites.forEach(function (x) { ['occ', 'o2'].forEach(function (z) { var s = x[z]; if (s != null && s >= 0) { if (x.guard && !G.p[s].brave) { var tile = takeDread(G, s, 'play'); log(G, s, nm(G, s) + ' flees ' + V.GUARD[x.guard].name + (tile ? ' and takes a fear tile (-2): no Dread cards left.' : ' and takes a Dread card.'), { k: 'fear' }); if (ST.on(G) && ST.on(G).more) (ST.on(G).more[G.sites.indexOf(x)] || []).forEach(function (id) { takeDread(G, s, 'play'); log(G, s, nm(G, s) + ' flees ' + V.GUARD[id].name + ' and takes Dread.', { k: 'fear' }); }); } G.p[s].ex++; } if (s != null) x[z] = -1; }); }); if (G.z && G.z.guest) { G.z.guest.forEach(function (i) { G.sites[i].o2 = null; }); setz(G, { guest: null }); }
    if (ST.on(G)) { ST.night(G); if (G.phase === 'over') return; }
    G.p.forEach(function (p) { p.deck = p.deck.concat(shuf(G, p.play)); p.play = []; p.passed = false; p.wild = p.brave = false; p.helpers = p.helpers.map(function (h) { return { id: h.id, gold: h.gold, used: false }; }); });   // the play area is shuffled and put under the deck (items bought this round stay above it)
    if (G.round >= G.rounds) return endGame(G);
    var n = nItems(G), red = G.x && G.x.red; (red ? [n - 2, n - 1, n, n + 1] : [n - 1, n]).forEach(function (z) { if (z >= 0 && z < V.ROW && G.row[z]) { G.gone.push(G.row[z]); G.row[z] = null; } });   // the two cards beside the moon marker leave
    G.round++; refillRow(G);
    G.p.forEach(function (p) { draw(G, p, Math.max(0, V.HAND + (p.z && p.z.plus || 0) - p.hand.length)); if (p.z && p.z.plus) setz(p, { plus: 0 }); }); if (G.x) G.p.forEach(function (p) { dawn(G, p); }); if (ST.on(G)) ST.dawn(G);
    G.first = (G.first + 1) % G.np; G.turn = G.first;
    if (G.rival) { if (G.goals) G.goals = []; rivalDeal(G); if (ST.starts(G) || G.round % 2 === 0) rivalTurn(G); if (G.phase === 'over') return; if (G.goals) goalDeal(G); }
    log(G, -1, 'Round ' + G.round + ' begins.', { k: 'round', round: G.round });
  }
  // a Dread card from the supply; when it is empty, a fear tile (-2 points) instead. Returns true for a tile.
  function takeDread(G, s, where) { var p = G.p[s]; if (G.dread > 0) { G.dread--; if (where === 'top') p.deck.unshift('dread'); else p[where].push('dread'); return false; } if (tilesOut(G) < V.FEAR_TILES) p.fearTiles++; return true; }
  function tilesOut(G) { return G.p.reduce(function (a, p) { return a + p.fearTiles + (p.pileT || 0); }, 0); }
  function endGame(G) {
    G.phase = 'over'; var all = G.p.map(function (p, i) { return score(G, i).total; }); if (G.rival) all.push(rivalScore(G));
    var best = Math.max.apply(null, all), win = []; all.forEach(function (v, i) { if (v === best) win.push(i); });
    if (win.length > 1) { var tb = win.map(function (i) { if (V.bd(G).day) { if (i >= G.np) return (G.rival.tp || 0) + rivalTrack(G); var sc = score(G, i); return sc.research + sc.temple; } var t = G.templeOrder.indexOf(i >= G.np ? -2 : i); return (t >= 0 ? 1000 - t * 100 : 0) + (i >= G.np ? V.bd(G).GLASS_VP[G.rival.row] + (G.rival.note ? V.bd(G).NOTE_VP[G.rival.note] : 0) : score(G, i).research); }), m = Math.max.apply(null, tb); win = win.filter(function (i, k) { return tb[k] === m; }); }
    G.winner = win.length === 1 ? (win[0] === G.np ? -2 : win[0]) : -1; if (ST.on(G)) ST.over(G);
    log(G, -1, 'The expedition ends. ' + (G.winner === -1 ? 'A tie!' : (G.winner === -2 ? G.rival.name : G.p[G.winner].name) + ' wins.'), { k: 'over' });
  }
  function glassVP(G, s, row, n) { if (row < V.bd(G).TOP) return vpAt(G, 'g', row, n); var t = G.templeOrder.indexOf(s); return V.bd(G).ARRIVE[Math.min(3, t < 0 ? G.templeOrder.length : t)]; }
  function score(G, s) {
    var p = G.p[s], cards = 0, fear = -2 * p.fearTiles; [p.deck, p.hand, p.play].forEach(function (L) { L.forEach(function (id) { var c = V.CARDS[id]; if (c.t === 'fear') fear += c.vp; else cards += c.vp; }); });
    var D7 = V.bd(G).dark ? score7(G, s) : null, research = (ST.noteVP(G) || vpAt(G, 'n', p.note, p.ns)) + glassVP(G, s, p.glass, p.gs) + (p.z && p.z.lan ? vpAt(G, 'g', p.z.lan.r, p.z.lan.n) : 0), temple = p.temple.reduce(function (a, b) { return a + b; }, 0), idols = p.idols.length * V.IDOL_VP, guards = p.guards.length * V.GUARD_VP - ST.less(G);
    var used = 0, slots = 0; p.idols.forEach(function (d) { if (d.used && !d.ext) used++; }); if (p.lead) { var S = slotsOf(p); openSlots(p).forEach(function (i) { if (i || !p.block) slots += S[i].v; }); } else for (var i = used; i < V.SLOTS; i++) slots += V.IDOL_SLOT_VP[i]; if (D7) { temple += D7.up; fear += D7.down; }
    return { research: research, temple: temple, idols: idols, slots: slots, guards: guards, cards: cards, fear: fear, total: research + temple + idols + slots + guards + cards + fear };
  }
  // ------------------------------------------------------------ the rival crew (alone): blocks places, takes cards, climbs. No goods, no Dread.
  function rvOf(id) { return V.RIVAL.concat(V.RIVALX).filter(function (c) { return c.id === id; })[0]; }
  function rivalDeal(G) { G.rival.deck = ST.on(G) ? ST.tiles(G) : shuf(G, V.RIVAL.map(function (c) { return c.id; }).concat(V.bd(G).dark ? 'rv-night' : V.bd(G).day ? 'rv-day' : [])); G.rival.played = []; }
  function rivalTrack(G) { var R = G.rival; return glassVP(G, -2, R.row, R.rs) + (R.lan ? vpAt(G, 'g', R.lan.r, R.lan.n) : 0) + (R.note ? vpAt(G, 'n', R.note, R.ns) : 0); }
  function rivalScore(G) { var R = G.rival; return R.vp + rivalTrack(G) + (V.bd(G).dark ? score7(G, -2).up : 0) + (fierce(R, 'rv-scout') ? R.ni : 0); }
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
  function arrow(R) { var id = R.deck.length ? R.deck[0] : R.played[0], t = rvOf(id); return t[fierce(R, id) ? 'f' : R.bold.indexOf(id) >= 0 ? 'b' : 'l']; }
  function rivalTurn(G) {
    var R = G.rival; if (!R.deck.length) return; var id = R.deck.shift(), c = rvOf(id), bold = R.bold.indexOf(id) >= 0, wild = fierce(R, id), a = c.a, said = 'waits', last = G.round >= G.rounds, k = c.k; R.played.push(id);
    var left = arrow(R) === 'left', side = function (L) { return L.length ? L[left ? 0 : L.length - 1] : null; }, row = function (L, f) { var m = f.apply(null, L.map(function (x) { return rowOf(G, x); })); return side(L.filter(function (x) { return rowOf(G, x) === m; })); };
    if (a === 'dig') { var d = row(G.sites.filter(function (x) { return known(x) && x.occ === -1 && V.SITE[x.tile].rew[k] && !ST.wary(G, x); }), Math.max); if (d) { d.occ = -2; said = 'digs at ' + V.SITE[d.tile].name; G.ev.push({ s: -2, k: 'dig', site: G.sites.indexOf(d) }); met(G, -2, 'crew'); } else said += ST.idle(G); if (ST.on(G)) { said += ST.digDone(G); if (G.phase === 'over') return; } }
    if (a === 'scout' && (!last || bold)) {   // printed on the tile: which level and whether a guardian wakes, round by round
      var F = V.RIVAL_FIND[wild ? 'fierce' : bold ? 'bold' : 'calm'][Math.min(G.round, V.ROUNDS) - 1] || [2, 0], lv = ST.scout(G, R, F[0]); if (typeof lv === 'string') return rivalSaid(G, R, lv, id); var u = row(G.sites.filter(function (x) { return x.lvl === lv && !x.tile && x.occ === -1; }), Math.min), S = lv === 1 ? G.s1 : G.s2;
      if (u && S.length) { u.tile = S.pop(); u.occ = -2; if (u.idol) { var face = V.opText(V.IDOL[u.idol].gift), dup = R.idols.indexOf(face) >= 0; R.vp += dup ? 2 : 3; if (!dup) R.idols.push(face); } if (u.idol2) R.vp += 2; if (ST.on(G)) ST.found(G, u, G.sites.indexOf(u)); if (R.fierce) R.ni += (u.idol ? 1 : 0) + (u.idol2 ? 1 : 0); u.idol = u.idol2 = null; if (F[1] && G.guards.length) u.guard = G.guards.pop();
        said = 'discovers ' + V.SITE[u.tile].name + (u.guard ? '; ' + V.GUARD[u.guard].name + ' wakes' : ''); G.ev.push({ s: -2, k: 'discover', site: G.sites.indexOf(u), tile: u.tile }); met(G, -2, 'find'); met(G, -2, 'crew'); } else said += ST.idle(G);
    }
    if (ST.on(G) && (a === 'hunt' || a === 'study')) { var own5 = ST.study(G, R, side); if (own5) { if (G.phase === 'over') return; if (a === 'study') { var hm5 = Math.max.apply(null, G.helpers.map(function (x) { return x.length; })); if (hm5) side(G.helpers.filter(function (x) { return x.length === hm5; })).shift(); } return rivalSaid(G, R, own5, id); } }
    if (a === 'hunt' && (!last || bold)) { if (G.tg && !G.tg.done && (R.row === G.tg.r || R.note === G.tg.r)) { G.tg = Object.assign({}, G.tg, { done: true }); R.vp += V.GUARD_VP; said = 'beats ' + (G.tg.open ? V.GUARD[G.tg.id].name : 'the guardian of the climb'); if (wild) said += rivalNote(G, R, side); return rivalSaid(G, R, said, id); } var gs = row(G.sites.filter(function (x) { return x.guard && x.occ === -2; }), Math.max); if (gs) { said = 'beats ' + V.GUARD[gs.guard].name; R.vp += V.GUARD_VP; G.ev.push({ s: -2, k: 'rivalbeat', site: G.sites.indexOf(gs) }); gs.guard = null; if (wild) said += rivalNote(G, R, side); } else a = 'study'; }
    if (a === 'study' && (!last || bold)) {
      for (var go = c.a === 'study' && wild && last ? 2 : 1, w = []; go > 0; go--) w.push(rivalClimb(G, R, side)); said = w.filter(Boolean).join(' and ') || said; if (c.a === 'hunt' && wild) said += rivalNote(G, R, side);
      if (c.a === 'study') { var hm = Math.max.apply(null, G.helpers.map(function (x) { return x.length; })); if (hm) side(G.helpers.filter(function (x) { return x.length === hm; })).shift(); }
    }
    if (a === 'altar' || a === 'daytile') return rivalSaid(G, R, a === 'altar' ? crewAltar(G, R, side) : crewTile(G, R, side), id);
    if (a === 'buyi' || a === 'buya') {
      var take = function (want, top) {
        var C = G.row.map(function (x, r) { return r; }).filter(function (r) { return G.row[r] && card(G.row[r]).t === want && !card(G.row[r]).block; }), pv = function (r) { return card(G.row[r]).vp; }; if (!C.length) return null;
        var bv = (top ? Math.max : Math.min).apply(null, C.map(pv)), best = side(C.filter(function (r) { return pv(r) === bv; })), cd = card(G.row[best]); R.vp += cd.vp; ST.crewTook(G, cd.id); G.row[best] = null; G.ev.push({ s: -2, k: 'rivalbuy', r: best }); refillRow(G); met(G, -2, want); return cd.name;
      }, A = a === 'buyi' ? ['item', 'art'] : ['art', 'item'], got = [take(A[0], bold), wild ? take(A[1], false) : null].filter(Boolean);
      if (got.length) said = 'takes ' + got.join(' and ') + ' from the stall';
    }
    rivalSaid(G, R, said, id);
  }
  function rivalClimb(G, R, side) {
    var B = V.bd(G); if (B.day) return crewDay(G, R, side); if (R.row < B.TOP) { if (ST.on(G)) ST.leftStone(G, R); var nr = nextRow(G, 'g', R.row), nx = side(B.TRACK[nr].sp.map(function (x, n) { return x.from.indexOf(R.rs) >= 0 && x.k !== 'n' && !x.off ? { n: x.same == null ? n : x.same } : null; }).filter(Boolean)); R.row = nr; R.rs = nx.n; delete G.tiles[R.row + '.' + nx.n]; if (G.pool && G.pool[R.row]) G.pool[R.row].shift(); if (G.z) rival5(G, R.row, nx.n, 'g'); if (snake(G) && R.row === 4 && ST.starts(G)) G.rescue.shift(); if (snake(G) && R.row === 7) G.seven.shift(); if (R.row === B.TOP) { G.templeOrder.push(-2); G.tstack.shift(); } met(G, -2, 'glass'); return 'climbs to ' + (R.row === B.TOP ? 'the temple' : 'step ' + R.row); }
    var t6 = side([1, 2].filter(function (i) { return G.temple[i] > 0; })); if (t6) { if (!ST.six(G)) G.temple[t6]--; R.vp += 6; met(G, -2, 'glass'); return 'takes a temple tile worth 6'; } return '';
  }
  // the fierce hunt: the notebook follows, never above the magnifier; it takes the extras on its way
  function rivalNote(G, R, side) {
    var B = V.bd(G), nr = nextRow(G, 'n', R.note); if (nr == null || nr > Math.max(R.row, R.lan ? R.lan.r : 0) || nr >= B.TOP || !B.TRACK[nr]) return ''; var nx = side(B.TRACK[nr].sp.map(function (x, n) { return x.from.indexOf(R.ns) >= 0 && x.k !== 'g' ? { n: x.same == null ? n : x.same } : null; }).filter(Boolean)); if (!nx) return '';
    R.note = nr; R.ns = nx.n; delete G.tiles[nr + '.' + nx.n]; if (G.pool && G.pool[nr]) G.pool[nr].shift(); if (G.z) rival5(G, nr, nx.n, 'n'); if (snake(G) && nr === 7) G.seven.shift(); return ' and its notebook climbs to step ' + nr;
  }
  function rivalSaid(G, R, said, id) { log(G, -2, R.name + ' ' + said + '.', { k: 'rival', card: id }); }
  // ------------------------------------------------------------ invariants + text
  function check(G) {
    var errs = [], seen = {}, dn = G.dread, hs = 0;
    G.p.forEach(function (p, i) {
      for (var k in p.res) if (p.res[k] < 0 || p.res[k] !== Math.floor(p.res[k])) errs.push('seat ' + i + ' ' + k + ' = ' + p.res[k]);
      var on = 0; G.sites.forEach(function (x) { on += (x.occ === i) + (x.o2 === i); }); if (on + p.ex + (p.tent ? 1 : 0) !== expl(p)) errs.push('seat ' + i + ' explorers ' + on + '+' + p.ex);
      if (p.note > topOf(p) + (p.lead === 'reporter' ? 1 : 0) && !(ST.on(G) && G.z.st.ch % 10 === 4)) errs.push('seat ' + i + ' notebook above magnifier'); dn += p.pile || 0; if (p.glass > V.bd(G).TOP) errs.push('seat ' + i + ' glass too high'); if (mates(p) > roomFor(p)) errs.push('seat ' + i + ' has 3 helpers'); hs += mates(p);
      p.deck.concat(p.hand, p.play, p.exiled).forEach(function (id) { var c = card(id); if (!c) return errs.push('bad card ' + id); if (id === 'dread') dn++; else { if (seen[id + (c.t === 'basic' ? i : '')]) errs.push('dup owned ' + id); seen[id + (c.t === 'basic' ? i : '')] = 1; } });
    });
    G.row.concat(G.items, G.arts, G.gone || [], G.mart || [], [].concat.apply([], G.p.map(function (p) { return p.shelf || []; }))).forEach(function (id) { if (id) { if (seen[id]) errs.push('dup ' + id); seen[id] = 1; } });
    if (G.z && G.z.dk != null) { var hd = 0; G.p.forEach(function (p) { hd += p.z && p.z.dk || 0; }); G.z.alt.forEach(function (a) { a.n.forEach(function (n) { hd += n; }); hd += a.rv; if (a.id) { if (seen[a.id]) errs.push('dup altar ' + a.id); seen[a.id] = 1; } }); if (hd !== G.z.dk || hd > 7 * Math.max(2, G.np)) errs.push('dark tablets ' + hd + ' of ' + G.z.dk); }
    if (dn !== V.DREAD_SUPPLY) errs.push('dread count ' + dn); if (tilesOut(G) > V.FEAR_TILES) errs.push('fear tiles ' + tilesOut(G));
    if (!G.rival && hs + G.helpers.reduce(function (a, L) { return a + L.length; }, 0) + (G.rescue || []).length !== (G.hn || 12)) errs.push('helpers lost');
    if (G.phase === 'play' && actor(G) >= 0 && !moves(G).length) errs.push('stuck: no moves');
    return errs;
  }
  function text(G) {
    return 'Round ' + G.round + '/' + G.rounds + ' turn ' + G.turn + (G.q ? ' q=' + G.q.h : '') + '\n' + G.p.map(function (p, i) { return i + ' ' + p.name + ' ' + JSON.stringify(p.res) + ' hand ' + p.hand.join(',') + ' note ' + p.note + ' glass ' + p.glass + ' vp ' + score(G, i).total; }).join('\n');
  }
  // the stories (tale.js, scholar.js) work through these; outside ST.on(G) is null
  var ST = V.SAGA.make({ card: card, log: log, nm: nm, setz: setz, shuf: shuf, swapped: swapped, refillRow: refillRow, rivalClimb: rivalClimb, rivalTurn: rivalTurn, payPlan: payPlan, spendTravel: spendTravel, afford: afford, mine: mine, steps: steps, step: step, canStep: canStep, has: has, pay: pay, less: less, endTurn: endTurn, takeDread: takeDread, score: score, rivalScore: rivalScore, rng: rng, runOps: runOps });
  var VG = { ST: ST, posOf: posOf, topOf: topOf, vpAt: vpAt, ways7: ways7, altars7: altars7, minus7: minus7, score7: score7, rvOf: rvOf, priceOf: priceOf, lvlOf: lvlOf, newGame: newGame, stopGame: stopGame, moves: moves, apply: function (G, m) { var r = apply(G, m); if (r.ok && G.z && G.z.dk) back7(G); if (r.ok && ST.on(G)) ST.tick(G); return r; }, actor: actor, score: score, rivalScore: rivalScore, goalOf: goalOf, fierce: fierce, check: check, text: text, clone: clone, sim: sim, trOf: trOf, mayGo: mayGo, payPlan: payPlan, planOf: planOf, canOps: canOps, canGuard: canGuard, digCost: digCost, steps: steps, freeSite: freeSite, known: known, seen: seen, pile: pile, loose: loose, mine: mine, card: card, cardCost: cardCost, less: less, has: has, same: same, rowOf: rowOf, arrow: arrow, expl: expl, slotsOf: slotsOf, giftsOf: giftsOf, freeSlots: freeSlots, openSlots: openSlots, right5: right5, newsOpen: newsOpen, rowDone: rowDone, written: written, gone5: gone5, split5: split5, artsAt: artsAt, mates: mates, roomFor: roomFor, setz: setz, snacks: snacks, snackCost: snackCost, afford: afford, artTab: artTab, onStep: onStep, canStep: canStep, tilesFor: tilesFor, nextRow: nextRow, snake: snake, rites: rites, reached: reached, rng: rng, shuf: shuf, nItems: nItems, CAN: CAN, V: V };
  if (typeof module !== 'undefined' && module.exports) module.exports = VG; else root.VG = VG;
})(typeof window !== 'undefined' ? window : this);
