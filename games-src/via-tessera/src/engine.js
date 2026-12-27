// Via Tessera rules engine. All state in one JSON-safe G (no functions). Node + page (window.VT).
// Rules: rules-notes.md. Components: COMPONENTS.md. Data (cards, map, goods): data.js (VTD).
(function (root) {
  var D = root.VTD || (typeof require !== 'undefined' ? require('./data.js') : null);
  if (typeof window === 'undefined' && !D.TILES) { require('./tiles.js'); require('./maps-x.js'); require('./cards-x.js'); require('./fish.js'); require('./lone.js'); }
  var GOODS = D.GOODS, PRICE = D.PRICE, T = D.TILES;
  var VT = {};

  // ---- seeded RNG kept inside G (so a game replays exactly) ----
  function rnd(G) { var a = G.rs = (G.rs + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(G) * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  VT.rnd = rnd;

  function emptyGoods() { var o = {}; GOODS.forEach(function (g) { o[g] = 0; }); return o; }
  function nGoods(p) { var n = 0; for (var g in p.goods) n += p.goods[g]; return n; }
  function has(p, id) { return !!p.tiles && p.tiles.indexOf(id) >= 0; }   // forum tiles in front of a player
  function slots(p) { return D.SLOTS + (has(p, 'store') ? 4 : 0); }
  function colsHome(p) { return p.cols.filter(function (c) { return !c.at; }).length; }
  function used(p) { return nGoods(p) + colsHome(p) + Math.ceil((p.fish || 0) / 2); }   // storehouse slots in use (goods + colonists waiting at home)
  function room(p) { return slots(p) - used(p); }
  // two fish share one space; what finds no space is lost
  function addFish(p, n) { p.fish = Math.min(p.fish + n, 2 * (slots(p) - nGoods(p) - colsHome(p))); }
  VT.has = has; VT.slots = slots; VT.goodsOf = function (p) { return p.goods.salt == null ? GOODS : GOODS.concat('salt'); };
  VT.used = used; VT.room = room; VT.nGoods = nGoods;

  // ---- setup ----
  VT.newGame = function (o) {
    o = o || {};
    var G = { v: 1, rs: (o.seed == null ? Math.floor(Math.random() * 0x1000000) : o.seed) >>> 0, np: o.lone ? (o.lone === 'solo' ? 1 : 2) : o.team ? (o.np === 6 ? 6 : 4) : Math.max(2, Math.min(5, o.np || 2)), cur: 0, turn: 0, phase: 'play', pend: null, log: [], ender: -1, left: -1, lastPlayed: null };
    G.seed = G.rs;
    if (o.lone && D.MAPS[o.map] && D.MAPS[o.map].SEAS) o.map = null;   // the book of the Open Sea does not say how Nemo sails there
    G.map = D.mapsFor(G.np).indexOf(o.map) >= 0 ? o.map : D.mapsFor(G.np)[0]; VT.useMap(G.map);
    var names = o.names || ['You', 'Rival', 'Third', 'Fourth', 'Fifth', 'Sixth'];
    // options (off by default; a game with both off is the base game, move for move): rich = coins 25 to 29 and no goods at the start;
    // early = each player's points are noted at their first Herald and paid once in coins (the points never count for the score)
    if (o.rich) G.rich = true;
    if (o.salt) G.salt = true;
    if (o.wine) G.wine = true;   // the other side of the card display; a map with its own display wins
    if (o.fish || o.hill) G.mk = { b: o.hill ? 'hill' : 'coast', pos: [], coins: D.FMARKET[o.hill ? 'hill' : 'coast'].map(function () { return 0; }) };   // the fish market
    if (o.lone) { var li = D.LONE.level(o.lvl), lv = D.LONE.LEVELS[li]; G.lone = { mode: o.lone, lvl: li, start: o.start != null ? o.start : lv.start, fst: (o.first || 0) % (o.lone === 'solo' ? 1 : 2) }; }
    if (o.lone) { if (o.lone === 'coop') G.team = true; } else if (o.team) G.team = true; else if (o.venus) G.venus = true;   // the Partners box: solo cards or team play
    if (G.team) G.fst = o.first || 0;   // the start player is a first partner
    G.pl = [];
    for (var i = 0; i < G.np; i++) {
      var p = { name: names[i], ai: (o.ai && o.ai[i]) || null, coins: 0, goods: emptyGoods(), hand: D.HAND(G, i), disc: [], houses: [], cols: [], laurel: false };
      if (!G.rich) for (var g in D.START_GOODS) p.goods[g] = D.M.goods || D.START_GOODS[g];
      if (G.salt) p.goods.salt = 0;
      if (G.mk) { p.fish = 0; G.mk.pos.push(null); }
      if (D.M.SAIL) Object.keys(D.M.SAIL).map(function (s) { return { t: 'S', at: { c: s } }; }).concat(['L', 'L', 'L', 'S'].map(function (t) { return { t: t, at: null }; })).forEach(function (c) { p.cols.push(c); });   // no capital: two ships between the islands
      else D.START_COLS.forEach(function (c) { p.cols.push({ t: c.t, at: c.board ? (D.M.SEAS ? (c.t === 'S' ? { w: 1 } : { b: 'field' }) : c.t === 'S' && D.M.TRACK ? { tr: 0 } : c.t === 'S' && D.M.wait ? { w: 1 } : { c: D.START[c.t][0] }) : null }); });
      G.pl.push(p);
    }
    // city tokens: each lettered city gets one random token of its letter (rules-notes: city tokens)
    G.city = {};
    var byLetter = {};
    D.CITIES.forEach(function (c) { if (c.L) (byLetter[c.L] = byLetter[c.L] || []).push(c.id); });
    for (var L in byLetter) {
      // one salt token per letter: an extra city on the maps made for it, else it takes the place of that letter's swap token. Without salt the extra city gets that token
      var base = D.TOKENS[L].slice(), extra = byLetter[L].length > base.length;
      if (G.salt && !extra) base.splice(base.indexOf(D.SALT_SWAP[L]), 1);
      if (G.salt) base.push('salt'); else if (extra) base.push(D.SALT_SWAP[L]);
      var toks = shuffle(G, base);
      byLetter[L].forEach(function (id, k) { G.city[id] = { g: toks[k], h: [] }; });
    }
    D.CITIES.forEach(function (c) { if (c.fixed) G.city[c.id] = { g: c.fixed, h: [] }; });   // building sites on the ship track
    // province bonus markers: the most valuable good produced in the province, good side up
    G.prov = {};
    D.PROVS.forEach(function (pv) {
      var best = null;
      D.CITIES.forEach(function (c) { if (c.p === pv.id && G.city[c.id] && G.city[c.id].g !== 'salt' && (!best || PRICE[G.city[c.id].g] > PRICE[best])) best = G.city[c.id].g; });
      if (G.mk) G.prov[pv.id] = { g: null, f: 1, up: true };   // 1 fish instead of the marker
      else if (D.M.any === pv.id) G.prov[pv.id] = { g: null, any: 1, up: true };   // a region with a free bonus good
      else G.prov[pv.id] = { g: best || 'brick', up: true };   // up = good side showing. A region with a salt city alone (Open Sea) has a brick marker
    });
    if (D.M.flood) G.flood = 0;
    if (D.M.forts) {   // River Forts: the markers the regions did not use go onto the forts, two are left over
      var pool = []; for (var fg in D.MARKERS) { var left = D.MARKERS[fg]; for (var pk in G.prov) if (G.prov[pk].g === fg) left--; while (left-- > 0) pool.push(fg); }
      shuffle(G, pool); G.fort = {}; D.CITIES.forEach(function (c) { if (c.fort) G.fort[c.id] = pool.shift(); });
    }
    // market deck: the numbered stacks for this player count, each shuffled, I on top
    G.deck = [];
    D.STACKS(G).forEach(function (stack) { G.deck = G.deck.concat(shuffle(G, stack.slice())); });
    G.disp = [];
    while (G.disp.length < D.DISPLAY && G.deck.length) G.disp.push(G.deck.shift());
    if (o.first != null) G.cur = o.first % G.np;
    G.pm = (G.cur + G.np - 1) % G.np;   // the Grand Governor tile starts with the last player in turn order
    for (var t = 0; t < G.np; t++) G.pl[(G.cur + t) % G.np].coins = G.team ? D.TEAM_COINS[t % (G.np / 2)] + (G.rich ? 20 : 0) : (G.rich ? D.RICH_COINS : D.START_COINS)[t];
    if (G.team) G.tt = { q: [] };
    if (D.M.VOLC) setupVolcano(G);
    if (G.lone) { G.pl.forEach(function (p, i) { p.coins = (G.lone.mode === 'third' && i !== G.cur ? 7 : 6) + (G.rich ? 20 : 0); if (G.lone.mode === 'third') p.veto = 1; }); G.pm = G.lone.mode === 'third' ? 1 - G.cur : G.mk ? 0 : -1; }
    if (D.M.coins) G.pl.forEach(function (p) { p.coins = D.M.coins + (G.rich ? 20 : 0); });
    if (G.team && !D.M.SAIL && !D.M.SEAS && !G.lone) { for (var t2 = 0; t2 < G.np / 2; t2++) { var sp = (G.cur + G.np / 2 + t2) % G.np; G.pl[sp].cols.forEach(function (c) { c.at = null; }); G.tt.q.push({ who: sp, k: 'start' }); } nextStep(G); }
    if (o.forum || o.forum8) setupForum(G, o);
    if (G.lone) { D.LONE.seat(G); if (G.forum) { var bl = G.forum.stack.filter(function (id) { return T[id].blue; })[0]; if (bl) { G.forum.stack.splice(G.forum.stack.indexOf(bl), 1); G.pl[G.np].tiles.push(bl); } } }
    if (o.early) G.early = { pts: G.pl.map(function () { return null; }) };   // one entry per player: points noted at the first Herald
    lg(G, 'A new game begins.');
    return G;
  };

  // ---- the forum: every player starts with one blue tile, four tiles lie open. The small box alone: no open row; each player gets one lot, a blue tile or both green tiles ----
  function setupForum(G, o) {
    var ids = Object.keys(T).filter(function (id) { return T[id].box === 1 ? o.forum : o.forum8; }), blue = shuffle(G, ids.filter(function (id) { return T[id].blue; })), green = ids.filter(function (id) { return !T[id].blue; }), solo = !o.forum, rest, nemo = [];
    G.pl.forEach(function (p) { p.tiles = []; });
    if (o.forum && o.forum8) blue.splice(0, 4);   // both boxes: 4 random blue tiles leave the game
    if (o.auction && blue.length > G.np) {   // option: the first blue tiles are bid for with points
      G.auc = { tiles: blue.splice(0, G.np + 1), k: null, high: -1, by: -1, out: [], turn: G.cur };
    } else if (!solo) {
      for (var t = 0; t < G.np; t++) if (blue.length) getTile(G, (G.cur + t) % G.np, blue.shift());
    } else {   // the small box alone: no open row. Each player is dealt one lot: a blue tile, or both green tiles
      var lots = shuffle(G, blue.map(function (id) { return [id]; }).concat([green]));
      for (var s = 0; s < G.np; s++) lots[s].forEach(function (id) { getTile(G, (G.cur + s) % G.np, id); });
      rest = [].concat.apply([], lots.slice(G.np));
    }
    rest = rest || blue.concat(green);   // the tiles not dealt
    var nb = rest.filter(function (id) { return T[id].blue; })[0];
    if (solo && G.lone && nb) { rest.splice(rest.indexOf(nb), 1); nemo = [nb]; }   // Nemo's blue tile waits in the stack until his seat takes it
    G.forum = solo ? { stack: nemo, open: [], gone: rest, n: ids.length, closed: 1 } : { stack: shuffle(G, rest), open: [], gone: [], n: ids.length - (o.forum && o.forum8 ? 4 : 0), closed: 0 };
    refillForum(G);
  }
  // ---- the auction: the first player without a tile offers one with a bid of 0 or more, the others without a tile go higher or pass. The last one takes a tile for nothing ----
  function bidders(G) { var l = []; for (var t = 0; t < G.np; t++) { var s = (G.cur + t) % G.np; if (!G.pl[s].tiles.length) l.push(s); } return l; }
  VT.aucMoves = function (G) {
    var a = G.auc, m = [];
    if (a.k == null) a.tiles.forEach(function (id, k) { if (a.tiles.length === 2) m.push({ t: 'offer', k: k, b: 0 }); else for (var b = 0; b < 4; b++) m.push({ t: 'offer', k: k, b: b }); });
    else { for (var d = 1; d < 4; d++) if (a.high + d <= 50) m.push({ t: 'bid', b: a.high + d }); m.push({ t: 'pass' }); }
    return m;
  };
  function aucMove(G, m) {
    var a = G.auc, pi = a.turn, p = G.pl[pi], bad = function (c) { if (c) throw new Error('bad bid'); };
    if (m.t === 'pass') { bad(a.k == null); a.out.push(pi); lg(G, p.name + ' passes.'); }
    else {
      bad(m.b !== Math.round(m.b) || m.b <= a.high || m.b > 50 || (m.t === 'offer') !== (a.k == null));
      if (m.t === 'offer') { bad(!a.tiles[m.k]); a.k = m.k; if (a.tiles.length === 2) m = { t: 'offer', k: m.k, b: 0 }; }
      a.high = m.b; a.by = pi; lg(G, p.name + ' bids ' + m.b + ' for ' + T[a.tiles[a.k]].n + '.');
    }
    var left = bidders(G).filter(function (s) { return a.out.indexOf(s) < 0; });
    if (left.length > 1 || (left.length === 1 && left[0] !== a.by)) { do { a.turn = (a.turn + 1) % G.np; } while (left.indexOf(a.turn) < 0); return G; }
    var id = a.tiles.splice(a.k, 1)[0]; G.pl[a.by].bid = a.high; getTile(G, a.by, id); lg(G, G.pl[a.by].name + ' takes ' + T[id].n + (a.high ? ' for ' + a.high + ' points.' : '.'));
    var rest = bidders(G); a.k = null; a.high = -1; a.by = -1; a.out = [];
    if (rest.length) a.turn = rest[0]; else { G.forum.gone = G.forum.gone.concat(a.tiles); delete G.auc; }
    return G;
  }
  function getTile(G, pi, id) { var p = G.pl[pi]; p.tiles.push(id); if (id === 'store') p.goods.brick++; }   // its 4 new spaces always hold the brick
  function refillForum(G) { var f = G.forum; if (f.closed) return; while (f.open.length < 4) { if (!f.stack.length) { if (!f.gone.length) return; f.stack = shuffle(G, f.gone); f.gone = []; } f.open.push(f.stack.shift()); } }
  // how many of the open tiles a Herald that takes n cards back may choose from
  VT.forumReach = function (n) { return D.FORUM_NEED.filter(function (k) { return n >= k; }).length; };
  function useUp(G, pi, id) { var p = G.pl[pi]; p.tiles.splice(p.tiles.indexOf(id), 1); G.forum.gone.push(id); }
  VT.regionsOf = function (G, pi) { var r = {}; G.pl[pi].houses.forEach(function (cid) { r[CITY[cid].p] = 1; }); return Object.keys(r).length; };

  // ---- the volcano: 12 tiles, 4 for each of its regions, and some without a region. A Herald draws one ----
  function setupVolcano(G) {
    var np = Math.max(2, G.np), v = G.vol = { pile: [], n: {} }; for (var r in D.M.VOLC) { v.n[r] = 0; for (var i = 0; i < 4; i++) v.pile.push({ r: r, g: D.M.VOLC[r] }); }
    v.pile = shuffle(G, v.pile.concat(shuffle(G, D.VOLC_NEUTRAL.slice()).slice(0, 3 * (np - 2))));
    for (var k = 0; k < 5 - np; k++) { var t = v.pile.shift(); if (t.r && v.n[t.r] === 2) { v.pile.push(t); shuffle(G, v.pile); k--; } else if (t.r) erupt(G, t.r); }
  }
  // stages of a region: 2 no bonus good any more, 3 no more houses, 4 no more production
  function erupt(G, r) { var n = ++G.vol.n[r]; if (n === 2) { G.prov[r].ash = 1; if (G.mk) { G.prov[r].f = 0; } } if (n === 4) G.prov[r].up = false; }
  VT.stage = function (G, r) { return G.vol ? G.vol.n[r] || 0 : 0; };
  function drawVolcano(G, pi) {
    var v = G.vol, p = G.pl[pi]; if (!v.pile.length) v.pile = shuffle(G, D.VOLC_NEUTRAL.slice());
    var t = v.pile.shift(), s = '';
    if (!p.bot) { if (t.c) p.coins += t.c; if (t.g && room(p) > 0) p.goods[t.g]++; else if (t.g) s = ', no room for it'; }
    if (t.r) erupt(G, t.r); var n = t.r ? VT.stage(G, t.r) : 0;
    s = (t.g ? '1 ' + D.GOOD_NAME[t.g] : '') + (t.c ? (t.g ? ' and ' : '') + t.c + (t.c === 1 ? ' coin' : ' coins') : '') + s + (t.r ? '. ' + provName(t.r) + ': ' + ['the volcano is calm', 'no bonus good from now on', 'nobody may build there now', 'it makes nothing any more'][n - 1] : '');
    G.note = { n: (G.note ? G.note.n : 0) + 1, s: 'Volcano: ' + s + '.', r: t.r || null }; lg(G, G.note.s);
  }
  function lg(G, s) { G.log.push(s); if (G.log.length > 80) G.log.shift(); }
  // ---- teams: partners sit opposite each other; what is still to do in this turn waits in G.tt.q ----
  VT.mate = function (G, pi) { return G.team ? (pi + G.np / 2) % G.np : -1; };
  VT.teamOf = function (G, pi) { return G.lone && pi === G.np ? -1 : G.team ? pi % (G.np / 2) : pi; };
  VT.gods = function (G) { return G && (G.venus || G.team) ? D.ALLGODS : D.GODS; };
  VT.card = function (id) { return D.CARDS[id]; };

  // ---- map helpers ----
  var ROUTE = {}, CITY = {};
  function index() { ROUTE = {}; CITY = {}; D.ROUTES.forEach(function (r) { ROUTE[r.id] = r; }); D.CITIES.forEach(function (c) { CITY[c.id] = c; }); VT.ROUTE = ROUTE; VT.CITY = CITY; }
  index();
  // the map a game is played on (games saved before there were two maps used the large one)
  VT.useMap = function (id) { id = id || 'large'; if (D.map !== id) { D.useMap(id); index(); } };
  function routesAt(cid, t) { return D.ROUTES.filter(function (r) { return r.t === t && (r.a === cid || r.b === cid); }); }
  function occupied(G, rid) { for (var i = 0; i < G.pl.length; i++) for (var k = 0; k < G.pl[i].cols.length; k++) { var a = G.pl[i].cols[k].at; if (a && a.r === rid) return true; } return false; }
  VT.occupied = occupied;
  function full(G, rid) { return !(D.M.share && ROUTE[rid].t === 'sea') && occupied(G, rid); }   // no place left to stop: some maps let ships share a lane
  VT.steps = function (p) { return p.cols.reduce(function (a, c) { return a + (!c.at ? 0 : c.t === 'S' && D.M.shipSteps || 1); }, 0); };   // steps of a Builder
  // every route a colonist can stop on within `steps` steps: map rid -> steps needed. A step = city -> adjacent route, or route -> route sharing a city.
  // Colonists may pass through occupied routes but never stop on one.
  VT.reach = function (G, pi, k, steps) {
    var col = G.pl[pi].cols[k], t = col.t === 'L' ? 'land' : 'sea', dist = {}, out = {}, q = [];
    if (D.M.SEAS) {   // sea by sea; the first ship waits beside the storehouse and may enter any sea
      if (!col.at || col.t !== 'S' || steps < 1) return out;
      if (col.at.w) { D.CITIES.forEach(function (c) { if (c.water) out[c.id] = 1; }); return out; }
      var qs = [col.at.s], ds = {}; ds[col.at.s] = 0; while (qs.length) { var s0 = qs.shift(); if (ds[s0] < steps) CITY[s0].adj.forEach(function (x) { if (ds[x] == null) { ds[x] = ds[s0] + 1; out[x] = ds[x]; qs.push(x); } }); }
      return out;
    }
    if (!col.at || col.at.w || col.at.q || col.at.tr != null) return out;   // a ship that waits, or one on a square, does not move
    var free = has(G.pl[pi], 'short');   // Shortcut: a busy line costs no step
    function go(r, d) { d += free && occupied(G, r.id) ? 0 : 1; if (dist[r.id] == null || d < dist[r.id]) { dist[r.id] = d; q.push(r.id); } }
    // on the islands a cart may cross a lane that holds a ship of its owner: 1 step per lane, never a stop there
    var mine = {}; if (D.M.SAIL && t === 'land') G.pl[pi].cols.forEach(function (c) { if (c.t === 'S' && c.at && c.at.r != null) mine[c.at.r] = 1; });
    function from(cid) { if (D.M.HUB && D.M.HUB[cid]) return t === 'land' ? D.M.HUB[cid].map(function (id) { return ROUTE[id]; }) : []; if (D.M.SAIL && D.M.SAIL[cid]) return t === 'sea' ? D.M.SAIL[cid].map(function (id) { return ROUTE[id]; }) : []; var l = routesAt(cid, t); for (var id in mine) if (ROUTE[id].a === cid || ROUTE[id].b === cid) l.push(ROUTE[id]); return l; }
    if (col.at.c != null) from(col.at.c).forEach(function (r) { go(r, 0); });
    else { dist[col.at.r] = 0; q.push(col.at.r); }
    while (q.length) {
      var rid = q.shift(), d = dist[rid]; if (d >= steps && !free) continue;
      var r = ROUTE[rid];
      [r.a, r.b].forEach(function (cid) { from(cid).forEach(function (n) { go(n, d); }); });
    }
    for (var id in dist) if (dist[id] > 0 && dist[id] <= steps && !mine[id] && !ROUTE[id].pass && !full(G, id)) out[id] = dist[id];   // pass: a crossing, never a stop
    return out;
  };
  VT.onBoard = function (p) { return p.cols.filter(function (c) { return c.at; }).length; };
  // Open Sea: how many houses my ships in this sea may still build this turn, 2 for each ship
  function seaRoom(G, pi, sea) { var pd = G.pend; return 2 * G.pl[pi].cols.filter(function (c) { return c.at && c.at.s === sea; }).length - (pd && pd.bt && pd.bt[sea] || 0); }
  // the prize spaces: a cart moves once a turn, from the camp into a box without a cart of mine, or to another space of its box
  VT.boxOf = function (b) { return Math.floor('ABCDEFGHIJKL'.indexOf(b) / 4); };
  VT.prizes = function (G, pi) {
    var pd = G.pend, p = G.pl[pi], m = []; if (!D.M.SEAS || !pd || pd.free || pd.steps < 1) return m;
    var any = GOODS.filter(function (g) { return p.goods[g] > 0; }), r = room(p);
    p.cols.forEach(function (c, k) {
      if (c.t !== 'L' || !c.at || (pd.moved && pd.moved.indexOf(k) >= 0)) return;
      for (var b in D.BOXES) {
        if (b === c.at.b || (c.at.b !== 'field' ? VT.boxOf(b) !== VT.boxOf(c.at.b) : p.cols.some(function (x) { return x.t === 'L' && x.at && x.at.b !== 'field' && VT.boxOf(x.at.b) === VT.boxOf(b); }))) continue;
        var w = D.BOXES[b].w, add = function (o) { m.push(Object.assign({ t: 'prize', k: k, to: b }, o)); };
        if (!w) add();
        else if (w === 'house') D.CITIES.forEach(function (c2) { if (c2.sea && VT.canBuild(G, pi, c2.id, 'coins')) add({ c: c2.id }); });
        else if (w === 'two') { if (r > 0) GOODS.forEach(function (g) { if (VT.purse(G, pi) >= PRICE[g]) add({ g: g }); }); }
        else if (w === 'card') { if (G.disp.some(function (id, s) { return id != null && VT.canBuyCard(G, pi, s, false); })) add(); }
        else if (w === 'cloth') any.forEach(function (g) { if (g !== 'cloth') add({ g: g }); });
        else if (w === 'sell') any.forEach(function (g) { add({ g: g }); });
        else if (w === 'pick') { if (r > 0) ['food', 'tool'].forEach(function (g) { add({ g: g }); }); }
        else if (w === 'swap') { if (p.goods.brick > 0) GOODS.forEach(function (g) { if (g !== 'brick') add({ g: g }); }); }
        else if (!pd.got) add();   // 3 steps for the ships, before any other prize
      }
    });
    return m;
  };
  function prize(G, pi, m) {
    if (!VT.prizes(G, pi).some(function (x) { return x.k === m.k && x.to === m.to && x.g === m.g && x.c === m.c; })) throw new Error('cannot take this prize');
    var p = G.pl[pi], pd = G.pend, s = D.BOXES[m.to], w = s.w; p.cols[m.k].at = { b: m.to }; pd.moved = (pd.moved || []).concat(m.k); pd.steps--;
    lg(G, p.name + '\'s cart takes a prize.');
    if (w === 'ships') { pd.extra = (pd.extra || 0) + 3; return G; }
    pd.got = 1;
    if (s.c) p.coins += s.c; if (s.g && room(p) > 0) p.goods[s.g]++;
    if (w === 'house') { spend(G, pi, D.BOX_HOUSE); addHouse(G, pi, m.c); }
    if (w === 'two') { spend(G, pi, PRICE[m.g]); p.goods[m.g] += Math.min(2, room(p)); }
    if (w === 'cloth') { p.goods[m.g]--; p.goods.cloth++; } if (w === 'sell') { p.goods[m.g]--; p.coins += PRICE[m.g] + 2; }
    if (w === 'pick') p.goods[m.g]++; if (w === 'swap') { p.goods.brick--; p.goods[m.g]++; }
    if (w === 'card') G.pend = { h: 'buy', left: 1, consul: false, back: pd };
    return G;
  }
  VT.built = function (p) { return p.houses.length + (p.marks ? p.marks.length : 0); };   // houses used: some may mark a patron on the ship track
  // ---- the ship track: any space ahead costs 1 step; a ship moves once a turn, one ship a turn may reach the last space ----
  VT.sails = function (G, pi) {
    var pd = G.pend, m = [], p = G.pl[pi], T9 = D.M.TRACK; if (!T9 || !pd) return m;
    p.cols.forEach(function (c, k) {
      if (!c.at || c.at.tr == null || (pd.moved && pd.moved.indexOf(k) >= 0)) return;
      for (var i = c.at.tr + 1; i < T9.length; i++) { if (T9[i].god && pd.byz) continue; (T9[i].g && T9[i].g.length > 1 ? T9[i].g : [null]).forEach(function (g) { var m1 = { t: 'sail', k: k, to: i }; if (g) m1.g = g; m.push(m1); }); }
    });
    return m;
  };
  // the patrons a ship on the last space may score: never one twice, half (rounded up) if another player marked it first
  VT.godMoves = function (G, pi) {
    var p = G.pl[pi], v = VT.patronValues(G, pi), m = []; if (VT.built(p) >= D.HOUSES) return m;
    VT.gods(G).forEach(function (gd) {
      if (p.marks && p.marks.indexOf(gd.id) >= 0) return;
      var full = gd.id === 'owl' ? Math.max.apply(null, GOODS.map(function (g) { return v.owl[g]; })) : v[gd.id], other = G.pl.some(function (q) { return q !== p && q.marks && q.marks.indexOf(gd.id) >= 0; });
      m.push({ t: 'god', id: gd.id, pts: other ? Math.ceil(full / 2) : full });
    });
    return m;
  };
  // cities next to any of a player's colonists (the two ends of the route it stands on)
  VT.nearCities = function (G, pi) {
    var s = {};
    if (D.M.SEAS) return D.CITIES.filter(function (c) { return c.sea && seaRoom(G, pi, c.sea) > 0; }).map(function (c) { return c.id; });
    G.pl[pi].cols.forEach(function (c) { if (c.at && c.at.r != null) { var r = ROUTE[c.at.r]; s[r.a] = 1; s[r.b] = 1; } });
    return Object.keys(s).filter(function (id) { return G.city[id]; });
  };
  // by = a forum tile used for this one house: 'loan' (no coins), 'miner' (salt city for 1 tool; without salt any city)
  VT.buildCost = function (G, pi, cid, by) {
    var c = G.city[cid]; if (!c) return null;
    var p = G.pl[pi], coins = D.CITY_COIN[c.g] * (1 + c.h.length), fx = G.pend && G.pend.fx || {};
    var goods = emptyGoods();
    if (by === 'coins') return { coins: D.BOX_HOUSE, goods: goods };
    if (by === 'miner') { goods.tool = 1; return { coins: 0, goods: goods }; }
    if (c.g === 'brick') goods.food += 1; else if (c.g === 'salt') { goods.tool = 1; goods.wine = 1; } else { goods.brick += 1; goods[c.g] += 1; }   // brick city: 1 grain only
    if (fx.gift) goods.brick = 0;
    if (has(p, 'guild')) coins = Math.max(0, coins - 1);
    return { coins: by === 'loan' ? 0 : coins, goods: goods };
  };
  // salt stands for any good that is missing
  function short(p, goods) { var n = 0; for (var g in goods) n += Math.max(0, goods[g] - (p.goods[g] || 0)); return n; }
  // coins a player can spend: missing ones come from the partner (teams), goods never do
  VT.purse = function (G, pi) { return G.pl[pi].coins + (G.team ? G.pl[VT.mate(G, pi)].coins : 0); };
  function spend(G, pi, n) { var p = G.pl[pi]; p.coins -= n; if (p.coins < 0) { G.pl[VT.mate(G, pi)].coins += p.coins; p.coins = 0; } }
  function canPay(G, pi, cost) { var p = G.pl[pi]; return VT.purse(G, pi) >= (cost.coins || 0) && short(p, cost.goods) <= (p.goods.salt || 0); }
  function pay(G, pi, cost) { var p = G.pl[pi]; spend(G, pi, cost.coins || 0); for (var g in cost.goods) { var n = Math.min(cost.goods[g], p.goods[g] || 0); p.goods[g] -= n; if (cost.goods[g] > n) p.goods.salt -= cost.goods[g] - n; } }
  VT.canPay = canPay;
  // Good Neighbour: cities beside a rival's piece whose line meets one of mine
  VT.guestCities = function (G, pi) {
    if (D.M.SEAS || !has(G.pl[pi], 'guest') || (G.pend && G.pend.guest)) return [];
    var near = VT.nearCities(G, pi), mine = {}, s = {};
    G.pl[pi].cols.forEach(function (c) { if (c.at && c.at.r != null) { mine[ROUTE[c.at.r].a] = 1; mine[ROUTE[c.at.r].b] = 1; } });
    G.pl.forEach(function (q, o) { if (o !== pi) q.cols.forEach(function (c) { if (c.at && c.at.r != null) { var r = ROUTE[c.at.r]; if (mine[r.a] || mine[r.b]) { s[r.a] = 1; s[r.b] = 1; } } }); });
    return Object.keys(s).filter(function (id) { return G.city[id] && near.indexOf(id) < 0; });
  };
  VT.canBuild = function (G, pi, cid, by) {
    var p = G.pl[pi], c = G.city[cid];
    if (!c || c.h.indexOf(pi) >= 0 || VT.built(p) >= D.HOUSES || VT.stage(G, CITY[cid].p) > 2) return false;
    var pd = G.pend || {}, site = CITY[cid].site; if (site != null) { if (!(pd.sites && pd.sites[site])) return false; }
    else if (pd.only || (VT.nearCities(G, pi).indexOf(cid) < 0 && VT.guestCities(G, pi).indexOf(cid) < 0)) return false;
    if (by === 'miner' && G.salt && c.g !== 'salt') return false;
    return canPay(G, pi, VT.buildCost(G, pi, cid, by));
  };

  // ---- goods in: production respects the storehouse; overflow is the owner's choice what to drop ----
  function gain(G, pi, g, n) {
    G.inc = G.inc || {}; var q = G.inc[pi] = G.inc[pi] || {}; q[g] = (q[g] || 0) + n;
  }
  // storehouse rule: goods that fit are taken; if more arrive than there is room, the owner picks which to take and the rest stay
  // in the bank. Nothing already stored is ever thrown away, and no space may be left empty while goods could still be taken.
  function settle(G) {
    if (!G.inc) return;
    G.drop = [];
    Object.keys(G.inc).forEach(function (k) {
      var pi = +k, p = G.pl[pi], q = G.inc[k], n = 0; for (var g in q) n += q[g];
      if (n <= room(p)) { for (var g2 in q) p.goods[g2] += q[g2]; delete G.inc[k]; }
      else if (room(p) <= 0) delete G.inc[k];
      else G.drop.push(pi);
    });
    if (!G.drop.length) { G.drop = null; G.inc = null; }
  }
  VT.incoming = function (G, pi) { return G.inc && G.inc[pi] || null; };

  // ---- card prices ----
  function surAll(G) { return D.M.SURCH || (G && G.wine ? D.WINE_SURCHARGE : D.SURCHARGE); }
  VT.surcharge = function (slot, G) { return surAll(G)[slot] || {}; };
  VT.cardCost = function (G, slot, consul, pi) {
    var id = G.disp[slot], SUR = surAll(G); if (id == null) return null;
    var cost = { coins: 0, goods: emptyGoods(), any: 0 };
    var cg = D.CARDS[id].cost; for (var g in cg) cost.goods[g] += cg[g];
    if (!consul) { var sc = SUR[slot] || {}; var broker = pi != null && has(G.pl[pi], 'broker'); for (var k in sc) { if (k === 'any' || broker) cost.any += sc[k]; else cost.goods[k] += sc[k]; } }
    return cost;
  };
  // the surcharge is paid in goods of the buyer's choice (rules-notes): pick the cheapest goods left after the printed cost
  VT.surchargePick = function (p, cost) {
    var left = {}; GOODS.forEach(function (g) { left[g] = Math.max(0, p.goods[g] - (cost.goods[g] || 0)); });
    var pick = emptyGoods(), need = cost.any; if (p.goods.salt != null) { pick.salt = 0; left.salt = p.goods.salt - short(p, cost.goods); }
    VT.goodsOf(p).slice().sort(function (a, b) { return PRICE[a] - PRICE[b]; }).forEach(function (g) { while (need > 0 && left[g] > 0) { left[g]--; pick[g]++; need--; } });
    return need > 0 ? null : pick;
  };
  VT.canBuyCard = function (G, pi, slot, consul) {
    var p = G.pl[pi], cost = VT.cardCost(G, slot, consul, pi); if (!cost || (G.pend && (G.pend.ban === slot || (G.pend.noPro && D.CARDS[G.disp[slot]].act === 'procon')))) return false;
    if (short(p, cost.goods) > (p.goods.salt || 0)) return false;
    return !!VT.surchargePick(p, cost);
  };

  // ---- scoring (patrons) ----
  VT.score = function (G, pi) {
    var p = G.pl[pi], all = p.hand.concat(p.disc), out = { total: 0, by: {} };
    var count = {}; all.forEach(function (id) { var c = D.CARDS[id]; (c.gods || [c.god]).forEach(function (g) { (count[g] = count[g] || []).push(c); }); });
    var val = VT.patronValues(G, pi);
    VT.gods(G).forEach(function (gd) {
      var cs = count[gd.id] || [], pts = 0;
      if (gd.id === 'owl') cs.forEach(function (c) { pts += val.owl[c.spec] || 0; });
      else pts = cs.length * val[gd.id];
      out.by[gd.id] = { n: cs.length, each: gd.id === 'owl' ? null : val[gd.id], vals: gd.id === 'owl' ? cs.map(function (c) { return val.owl[c.spec] || 0; }) : null, pts: pts }; out.total += pts;
    });
    if (p.bid) { out.by.bid = { n: 1, pts: -p.bid }; out.total -= p.bid; }   // points bid for the first tile
    if (p.pts) { out.by.start = { n: 1, pts: p.pts }; out.total += p.pts; }   // against Nemo: your points at the start; his, scored in the game
    if (p.bot) { var ex = p.fish || 0; (p.tiles || []).forEach(function (id) { ex += id === 'triumph' ? 5 : T[id].blue ? 3 : 2; }); if (ex) { out.by.extra = { n: 1, pts: ex }; out.total += ex; } }
    else if (has(p, 'triumph')) { out.by.triumph = { n: 1, pts: 5 }; out.total += 5; }
    var sq = p.cols.filter(function (c) { return c.at && c.at.q; }).length; if (sq) { out.by.square = { n: sq, pts: sq * D.SQUARE_VP }; out.total += sq * D.SQUARE_VP; }
    if (p.byz) { out.by.byz = { n: 1, pts: p.byz }; out.total += p.byz; }   // patrons scored on the ship track
    if (p.laurel) { out.by.laurel = { n: 1, pts: D.LAUREL_VP }; out.total += D.LAUREL_VP; }
    return out;
  };
  VT.patronValues = function (G, pi) {
    var p = G.pl[pi], v = {};
    var wealth = p.coins; VT.goodsOf(p).forEach(function (g) { wealth += p.goods[g] * PRICE[g]; }); wealth += (p.fish || 0) * D.FISH_COINS;
    v.hearth = Math.floor(wealth / 10);
    v.eagle = Math.min(D.EAGLE_MAX, p.houses.filter(function (cid) { return G.city[cid].g !== 'brick'; }).length);
    var provs = {}; p.houses.forEach(function (cid) { provs[CITY[cid].p] = 1; });
    v.sickle = Object.keys(provs).length;
    var types = {}; p.houses.forEach(function (cid) { if (G.city[cid].g !== 'salt') types[G.city[cid].g] = 1; });
    v.wing = 2 * Object.keys(types).length;
    if (G.venus || G.team) {   // Rose: regions with two of your houses; in teams regions where both partners have one
      var cn = {}, both = 0, mh = {}; p.houses.forEach(function (cid) { cn[CITY[cid].p] = (cn[CITY[cid].p] || 0) + 1; });
      if (p.bot) G.pl.forEach(function (q) { if (q !== p) q.houses.forEach(function (cid) { mh[CITY[cid].p] = 1; }); });
      else if (G.team) G.pl[VT.mate(G, pi)].houses.forEach(function (cid) { mh[CITY[cid].p] = 1; });
      for (var r in cn) if (G.team ? mh[r] : cn[r] > 1) both++;
      v.rose = G.team ? both : Math.min(D.ROSE_MAX, 2 * both);
    }
    v.shield = 2 * VT.onBoard(p);
    v.owl = {}; GOODS.forEach(function (g) { v.owl[g] = D.OWL[g] * p.houses.filter(function (cid) { return G.city[cid].g === g || G.city[cid].g === 'salt'; }).length; });   // a salt city counts for every Maker card
    return v;
  };

  // ---- whose move ----
  VT.sideToAct = function (G) { if (G.phase !== 'play') return -1; if (G.auc) return G.auc.turn; if (G.drop && G.drop.length) return G.drop[0]; return G.act != null ? G.act : G.cur; };

  // ---- legal moves ----
  VT.validMoves = function (G) {
    var pi = VT.sideToAct(G); if (pi < 0) return [];
    var p = G.pl[pi], m = [], pd = G.pend;
    if (G.auc) return VT.aucMoves(G);
    if (G.drop && G.drop.length) { var q = G.inc[pi]; VT.goodsOf(p).forEach(function (g) { if (q[g] > 0) m.push({ t: 'take', g: g }); }); return m; }
    if (!pd) { p.hand.forEach(function (id, i) { if (VT.playable(G, pi, id)) m.push({ t: 'play', i: i }); }); return m.concat(VT.tileMoves(G, pi), VT.stallMoves(G, pi)); }
    var h = pd.h;
    if (h === 'god') return VT.godMoves(G, pi);
    if (h === 'sail') return VT.sails(G, pi).concat({ t: 'done' });
    if (h === 'veto') return [{ t: 'keep' }, { t: 'veto' }];
    if (h === 'fish') return VT.stallMoves(G, pi).concat({ t: 'done' });
    if (h === 'crew') { m = crewMoves(G, pi); return m.length ? m : [{ t: 'done' }]; }   // none left: the salt that should pay was turned into something else
    if (h === 'dual') return D.CARDS[pd.card].acts.map(function (a) { return { t: 'pick', a: a }; }).concat(VT.tileMoves(G, pi));
    if (h === 'start') { D.CITIES.forEach(function (c) { if (VT.canStart(G, c.id)) m.push({ t: 'begin', c: c.id }); }); return m; }
    if (h === 'legat') { G.pl[VT.mate(G, pi)].hand.forEach(function (id, i) { m.push({ t: 'suggest', i: i }); }); return m.concat({ t: 'done' }); }
    if (h === 'arch-move') {
      if (VT.shipSteps(pd) > 0) p.cols.forEach(function (c, k) { if (!c.at) return; var r = VT.reach(G, pi, k, VT.shipSteps(pd)); for (var rid in r) m.push({ t: 'mv', k: k, r: rid }); });
      if (pd.steps > 0) m = m.concat(VT.sails(G, pi), VT.prizes(G, pi));
      m.push({ t: 'mdone' }); m = m.concat(VT.tileMoves(G, pi));
    } else if (h === 'arch-build') {
      if (pd.sites) D.CITIES.forEach(function (c) { if (c.site != null && VT.canBuild(G, pi, c.id)) m.push({ t: 'build', c: c.id }); });
      VT.nearCities(G, pi).concat(VT.guestCities(G, pi)).forEach(function (cid) {
        if (VT.canBuild(G, pi, cid)) m.push({ t: 'build', c: cid });
        ['loan', 'miner'].forEach(function (by) { if (pd.fx && pd.fx[by] && VT.canBuild(G, pi, cid, by)) m.push({ t: 'build', c: cid, by: by }); });
      });
      if (!pd.built) m = m.concat(VT.tileMoves(G, pi));
      m.push({ t: 'done' });
    } else if (h === 'pref' && G.mk) {
      D.PROVS.forEach(function (pv) { if (!G.prov[pv.id].up) return; m.push({ t: 'prov', p: pv.id }); if (has(p, 'clerk')) m.push({ t: 'prov', p: pv.id, sell: 1 }); if (has(p, 'taste')) regionGoods(G, pv.id).forEach(function (g) { m.push({ t: 'prov', p: pv.id, g: g }); }); });
      if (room(p) > 0) GOODS.forEach(function (g) { m.push({ t: 'pcoins', g: g }); }); else m.push({ t: 'pcoins' });
      if (VT.maySpy(G, pi)) m = m.concat(copyMoves(G, pi));
      m = m.concat(VT.tileMoves(G, pi));
    } else if (h === 'pref') {
      D.PROVS.forEach(function (pv) {
        if (!(G.prov[pv.id].up && (G.prov[pv.id].g || G.prov[pv.id].any))) return;
        VT.bonusChoice(G, pi, pv.id).forEach(function (g) { var a = { t: 'prov', p: pv.id }; if (g !== G.prov[pv.id].g) a.g = g; m.push(a); if (has(p, 'clerk') && !G.prov[pv.id].ash) m.push(Object.assign({ sell: 1 }, a)); });
      });
      m.push({ t: 'pcoins' });
      if (VT.maySpy(G, pi)) m = m.concat(copyMoves(G, pi));
      m = m.concat(VT.tileMoves(G, pi));
    } else if (h === 'merc') {
      m.push({ t: 'trade', ops: [] });   // the UI/AI build real trades; validTrade() checks them
      m = m.concat(VT.tileMoves(G, pi));
    } else if (h === 'buy') {
      if (pd.left > 0) G.disp.forEach(function (id, s) { if (id != null && VT.canBuyCard(G, pi, s, pd.consul)) m.push({ t: 'buy', s: s }); else if (id != null && VT.mayCensor(G, pi) && VT.canBuyCard(G, pi, s, true)) m.push({ t: 'buy', s: s, cons: 1 }); });
      m = m.concat(VT.tileMoves(G, pi));
      m.push({ t: 'done' });
    } else if (h === 'colo') {
      if (!pd.placed) m.push({ t: 'ccoins' });
      VT.colonistSpots(G, pi).forEach(function (cid) { ['L', 'S'].forEach(function (k) { if (VT.canPlaceCol(G, pi, cid, k)) m.push({ t: 'place', c: cid, k: k }); }); });
      if (pd.placed) m.push({ t: 'done' });
      m = m.concat(VT.tileMoves(G, pi));
    } else if (h === 'trib') {
      if (!pd.placed) heraldSpots(G, pi).forEach(function (s) { m.push({ t: 'place', c: s.c, k: s.k }); });
      fortSpots(G, pi).forEach(function (c) { m.push({ t: 'fort', c: c }); });
      m = m.concat(VT.tileMoves(G, pi)); m.push({ t: 'done' });
    } else if (h === 'forum') {   // a Herald may take one open tile
      G.forum.open.slice(0, pd.max).forEach(function (id, s) { if (id) m.push({ t: 'grab', s: s }); });
      m.push({ t: 'done' });
    } else if (h === 'after') {
      m = VT.tileMoves(G, pi); m.push({ t: 'done' });
    } else if (h === 'dipl') {
      m = copyMoves(G, pi).concat(VT.tileMoves(G, pi));
      m.push({ t: 'done' });
    }
    return m;
  };
  function copyMoves(G, pi) {
    var m = [];
    if (G.lone && G.lone.mode !== 'third') {   // the Envoy uses one of Nemo's cards that still lies face up
      var nb = G.pl[G.np]; nb.disc.forEach(function (id, j) { if (nb.down.indexOf(j) < 0 && D.CARDS[id].act !== 'dipl') m.push({ t: 'copy', o: G.np, j: j }); });
    } else G.pl.forEach(function (q, o) { if (q.bot) return; var top = q.disc[q.disc.length - 1]; if (o !== pi && o !== VT.mate(G, pi) && top != null && D.CARDS[top].act !== 'dipl' && !(G.team && q.cp && q.cp['t' + VT.teamOf(G, pi)] === q.disc.length)) m.push({ t: 'copy', o: o }); });
    if (has(G.pl[pi], 'crier')) G.disp.forEach(function (id, s) { if (id != null && D.CARDS[id].act !== 'dipl') m.push({ t: 'copy', s: s }); });
    if (G.rep === G.turn) m = m.filter(function (x) { return x.s != null || x.j != null || D.CARDS[G.pl[x.o].disc[G.pl[x.o].disc.length - 1]].act !== 'again'; });
    return m;
  }
  VT.copyMoves = copyMoves;
  VT.maySpy = function (G, pi) { return has(G.pl[pi], 'spy') && G.pend && G.pend.h === 'pref' && !G.pend.spied; };   // Informer: a Governor copied this way governs, or two of them could copy each other for ever
  // ---- the fish market: before the card, walk on and pay fish. A place that is skipped costs 1 coin, left lying there ----
  VT.stallMoves = function (G, pi) {
    var p = G.pl[pi], mk = G.mk, m = []; if (!mk || G.nofish || !p.fish || G.auc || (G.pend && G.pend.h !== 'fish')) return m;
    var B = D.FMARKET[mk.b], N = B.length, at = mk.pos[pi], ft = G.ft && G.ft.pi === pi ? G.ft : null;
    function add(i, skip) {
      if (skip > VT.purse(G, pi)) return;
      B[i].forEach(function (s) {
        var st = D.STALLS[s], rest = p.fish - st.f; if (rest < 0 || (ft && ft.used.indexOf(s) >= 0)) return;
        var free = slots(p) - nGoods(p) - colsHome(p) - Math.ceil(rest / 2), o = { t: 'stall', i: i, s: s };
        if (st.g) { if (free > 0) st.g.forEach(function (g) { m.push(Object.assign({ g: g }, o)); }); }
        else if (s === 'card') { if (G.disp.some(function (id, k) { return id != null && VT.canBuyCard(G, pi, k, false); })) m.push(o); if (has(p, 'veteran') && rest > 0 && G.disp.some(function (id, k) { return id != null && VT.canBuyCard(G, pi, k, true); })) m.push(Object.assign({ cons: 1 }, o)); }
        else if (s === 'crew') { if (crewMoves(G, pi).length) m.push(o); }
        else if (s === 'house') { if (VT.nearCities(G, pi).some(function (c) { return VT.canBuild(G, pi, c); }) || p.cols.some(function (c, k) { return c.at && Object.keys(VT.reach(G, pi, k, 1)).length; })) m.push(o); }
        else m.push(o);
      });
    }
    if (mk.b === 'hill' && ft) { add(at, 0); return m; }   // one new step per turn; both stalls of it may be used
    if (at == null) for (var i = 0; i < N; i++) add(i, 0);
    else for (var d = 1, lim = N - (ft ? ft.went : 0) - (ft && ft.first ? 1 : 0); d <= lim; d++) add((at + d) % N, d - 1);   // once round at most
    return m;
  };
  function crewMoves(G, pi) {
    var p = G.pl[pi], m = [], pays = ['food', 'tool', 'salt'].filter(function (g) { return p.goods[g] > 0; });
    VT.colonistSpots(G, pi).forEach(function (c) { ['L', 'S'].forEach(function (k) { if (VT.canPlaceCol(G, pi, c, k, true)) pays.forEach(function (g) { m.push({ t: 'place', c: c, k: k, pay: g }); }); }); });
    return m;
  }
  function useStall(G, pi, m) {
    if (!VT.stallMoves(G, pi).some(function (x) { return x.i === m.i && x.s === m.s && x.g === m.g && x.cons === m.cons; })) throw new Error('cannot use this stall');
    var p = G.pl[pi], mk = G.mk, N = mk.coins.length, at = mk.pos[pi], st = D.STALLS[m.s], stay = mk.b === 'hill' && G.ft && G.ft.pi === pi, d = at == null || stay ? 0 : (m.i - at + N) % N || N;
    if (!G.ft || G.ft.pi !== pi) G.ft = { pi: pi, went: 0, first: at == null, used: [] };
    for (var k = 1; k < d; k++) { spend(G, pi, 1); mk.coins[(at + k) % N]++; }
    G.ft.went += d; G.ft.used.push(m.s); mk.pos[pi] = m.i; p.coins += mk.coins[m.i]; mk.coins[m.i] = 0; p.fish -= st.f + (m.cons ? 1 : 0);
    if (G.lone) G.pl[G.np].fish += st.f + (m.cons ? 1 : 0);   // Nemo takes the fish you pay
    lg(G, p.name + ' pays ' + (st.f + (m.cons ? 1 : 0)) + ' fish: ' + st.n + '.');
    G.pend = null; G.fishing = 1;
    if (st.g) { p.goods[m.g || st.g[0]]++; return endTurn(G); }
    if (st.c) { p.coins += st.c; return endTurn(G); }
    if (m.s === 'card') G.pend = { h: 'buy', left: 1, consul: !!m.cons, fish: 1 };
    else if (m.s === 'crew') G.pend = { h: 'crew' };
    else if (m.s === 'house') G.pend = { h: 'arch-move', steps: 1 + (has(p, 'path') ? 1 : 0), fish: 1 };
    else { p.coins += 2; G.pend = { h: 'merc', fish: 1 }; }
    return G;
  }
  function regionGoods(G, pid) { var out = []; D.CITIES.forEach(function (c) { var g = c.p === pid && G.city[c.id] && G.city[c.id].g; if (g && g !== 'salt' && out.indexOf(g) < 0) out.push(g); }); return out; }
  function heraldSpots(G, pi) { var m = []; ['L', 'S'].forEach(function (k) { (D.M.SAIL ? G.pl[pi].houses : D.M.SEAS ? VT.colonistSpots(G, pi) : D.START[k]).forEach(function (c) { if (VT.canPlaceCol(G, pi, c, k)) m.push({ c: c, k: k }); }); }); return m; }
  VT.heraldSpots = heraldSpots;
  // River Forts: forts with a marker beside one of my carts. A Herald takes one of them, if there is room for the good
  function fortSpots(G, pi) {
    var s = {}, p = G.pl[pi]; if (!G.fort || !G.pend || G.pend.h !== 'trib' || G.pend.fort || room(p) < 1) return [];
    p.cols.forEach(function (c) { if (c.t === 'L' && c.at && c.at.r != null) [ROUTE[c.at.r].a, ROUTE[c.at.r].b].forEach(function (id) { if (G.fort[id]) s[id] = 1; }); });
    return Object.keys(s);
  }
  VT.mayCensor = function (G, pi) { var pd = G.pend; return has(G.pl[pi], 'veteran') && pd && pd.h === 'buy' && !pd.consul && pd.left === 2; };   // Old Patron
  // goods a Governor may take as the bonus of a region (Connoisseur: any good made there)
  VT.bonusChoice = function (G, pi, pid) {
    if (G.prov[pid].any) return GOODS.slice();
    var out = [G.prov[pid].g];
    if (has(G.pl[pi], 'taste')) D.CITIES.forEach(function (c) { var g = c.p === pid && G.city[c.id] && G.city[c.id].g; if (g && g !== 'salt' && out.indexOf(g) < 0) out.push(g); });
    return out;
  };
  // ---- forum tiles that can be used right now. The list names sensible uses; performMove also takes any other legal choice of goods ----
  VT.tileMoves = function (G, pi) {
    var p = G.pl[pi], pd = G.pend, h = pd ? pd.h : '', m = [], any = GOODS.filter(function (g) { return p.goods[g] > 0; }), r = room(p);
    if (!G.forum || !p.tiles || G.auc || (pd && (pd.free || pd.built))) return m;   // never between two houses
    var arch = h === 'arch-build' && !pd.built, cheap = any.slice().sort(function (a, b) { return PRICE[a] - PRICE[b]; });
    p.tiles.forEach(function (id) {
      var add = function (o) { m.push(Object.assign({ t: 'tile', id: id }, o)); };
      if (id === 'caravan') { any.forEach(function (a, i) { any.forEach(function (b, j) { if (j < i || (a === b && p.goods[a] < 2)) return; if (G.salt) add({ gs: [a, b] }); else if (a === cheap[0] && (b === a || b === cheap[1])) GOODS.forEach(function (c, x) { GOODS.forEach(function (d, y) { if (y >= x && c !== a && d !== b && c !== b && d !== a) add({ gs: [a, b], to: [c, d] }); }); }); }); }); }
      else if (id === 'smiths') { if (r > 0 && VT.regionsOf(G, pi) > 2) add(); }
      else if (id === 'guide') { if (h !== 'arch-move' && !(h === 'arch-build')) add(); }
      else if (id === 'farm') { if (r > 0) add(); }
      else if (id === 'loan') { if (arch && VT.nearCities(G, pi).some(function (c) { return VT.canBuild(G, pi, c, 'loan'); })) add(); }
      else if (id === 'miner') { if (arch && VT.nearCities(G, pi).concat(VT.guestCities(G, pi)).some(function (c) { return VT.canBuild(G, pi, c, 'miner'); })) add(); }
      else if (id === 'gift') { if (arch && VT.nearCities(G, pi).some(function (c) { return G.city[c].g !== 'brick' && G.city[c].h.indexOf(pi) < 0; })) add(); }
      else if (id === 'found') { if (VT.built(p) < D.HOUSES) D.CITIES.forEach(function (c) { var s = G.city[c.id]; if (s && c.site == null && VT.stage(G, c.p) < 3 && s.g === 'brick' && s.h.indexOf(pi) < 0) add({ c: c.id }); }); }
      else if (id === 'toll') { if (p.houses.length) add(); }
      else if (id === 'recruit') { if (VT.purse(G, pi) >= 5) VT.colonistSpots(G, pi).forEach(function (c) { ['L', 'S'].forEach(function (k) { if (VT.canPlaceCol(G, pi, c, k, true)) add({ c: c, k: k }); }); }); }
      else if (id === 'grain') { for (var n = Math.min(5, r, Math.floor(VT.purse(G, pi) / 2)); n > 0; n--) add({ n: n }); }
      else if (id === 'sack') { if (r > 0) { if (G.salt) add(); else GOODS.forEach(function (g) { add({ g: g }); }); } }
      else if (id === 'quarter' && G.mk) { var sf = {}; D.PROVS.forEach(function (pv) { var f = G.prov[pv.id].f; if (f && !sf[f]) { sf[f] = 1; add({ p: pv.id }); } }); }
      else if (id === 'quarter') { var seen = {}; if (r > 0) D.PROVS.forEach(function (pv) { var s = G.prov[pv.id]; if (s.up && s.g && !s.ash && !seen[s.g]) { seen[s.g] = 1; add({ p: pv.id }); } }); }
      else if (id === 'recall') { p.disc.forEach(function (c, i) { add({ i: i }); }); }
      else if (id === 'bazaar') { if (h === 'merc' && !pd.six) add(); }
      else if (id === 'pawn') { if (p.pawned !== G.turn) any.forEach(function (g) { add({ g: g }); }); }
      else if (id === 'errand') { if ((arch || h === 'arch-move') && !pd.errand && r > 0) GOODS.forEach(function (g) { if (VT.purse(G, pi) >= PRICE[g]) add({ g: g }); }); }
      else if (id === 'taster') { if (h === 'trib' && !pd.tasted) any.forEach(function (g) { if (G.salt) add({ g: g }); else GOODS.forEach(function (c) { if (c !== g) add({ g: g, to: c }); }); }); }
    });
    return m;
  };
  // team play: a city for the second partner's first pieces, not next to the capital
  VT.canStart = function (G, cid) { var cap = D.START.L.concat(D.START.S); return !!G.city[cid] && !D.ROUTES.some(function (r) { return (r.a === cid && cap.indexOf(r.b) >= 0) || (r.b === cid && cap.indexOf(r.a) >= 0); }); };
  VT.playable = function (G, pi, id) { return !(G.tt && G.tt.alone && D.CARDS[id].act === 'legat'); };   // every card may be played (an action may do nothing); a partner who plays alone cannot use the Courier
  VT.colonistSpots = function (G, pi) { if (D.M.SEAS) { var hs = G.pl[pi].houses.map(function (c) { return CITY[c].sea; }); return ['field'].concat(D.CITIES.filter(function (c) { return c.water && (!hs.length || hs.indexOf(c.id) >= 0); }).map(function (c) { return c.id; })); } return D.START.L.concat(D.START.S.filter(function (c) { return D.START.L.indexOf(c) < 0; }), G.pl[pi].houses); };
  VT.canPlaceCol = function (G, pi, cid, k, paid) {   // paid: with a forum tile, no goods
    var p = G.pl[pi];
    if (!p.cols.some(function (c) { return !c.at && c.t === k; })) return false;
    if (!paid && short(p, { food: 1, tool: 1 }) > (p.goods.salt || 0)) return false;
    if (D.M.SEAS) return k === 'L' ? cid === 'field' : !!CITY[cid].water && VT.colonistSpots(G, pi).indexOf(cid) >= 0;
    if (D.START[k].indexOf(cid) < 0 && p.houses.indexOf(cid) < 0) return false;
    // a land colonist needs a road out of the city, a sea colonist a sea route
    if (D.M.TRACK && k === 'S') return cid === D.START.S[0]; if (D.M.HUB && D.M.HUB[cid]) return k === 'L';
    return routesAt(cid, k === 'L' ? 'land' : 'sea').length > 0;
  };
  VT.tradeKinds = function (G, pi) { return G.pend && G.pend.six ? 5 : (G.pend && G.pend.fish ? 1 : D.TRADE_KINDS) + (has(G.pl[pi], 'whole') ? 1 : 0); };
  // coins a trade brings (minus = costs), with the Trader tiles
  VT.tradeCoins = function (G, pi, ops) {
    var p = G.pl[pi], c = 0;
    ops.forEach(function (o) { var g = o[0], n = o[1]; if (n > 0) c -= PRICE[g] * (n - (g === 'brick' && has(p, 'kiln') ? 1 : 0)); else c -= n * ((g === 'wine' && has(p, 'wine') ? 8 : PRICE[g]) + (has(p, 'haggle') ? 1 : 0)); });
    return c;
  };
  // Trading: up to 2 kinds of goods, each bought OR sold in any number. ops = [[good, n]] (n > 0 buy, n < 0 sell).
  VT.validTrade = function (G, pi, ops) {
    var p = G.pl[pi], kinds = {}, coins = VT.purse(G, pi) + VT.tradeCoins(G, pi, ops), goods = {}, six = G.pend && G.pend.six, units = 0;
    GOODS.forEach(function (g) { goods[g] = p.goods[g]; });
    for (var i = 0; i < ops.length; i++) { var g = ops[i][0], n = ops[i][1]; if (GOODS.indexOf(g) < 0 || !n || n !== Math.round(n)) return false; if (kinds[g]) return false; kinds[g] = 1; }
    ops.forEach(function (o) { units += Math.abs(o[1]); });
    if (six ? units > 6 : Object.keys(kinds).length > VT.tradeKinds(G, pi)) return false;   // Bazaar: 6 single goods of any kind
    if (!six && G.pend && G.pend.fish && ops.length > 1 && ops[0][1] * ops[1][1] < 0) return false;   // market trade with the Wholesaler: both bought or both sold
    ops.forEach(function (o) { goods[o[0]] += o[1]; });
    if (coins < 0) return false; for (var g2 in goods) if (goods[g2] < 0) return false;
    var tot = p.goods.salt || 0; for (var g3 in goods) tot += goods[g3];
    if (tot + colsHome(p) + Math.ceil((p.fish || 0) / 2) > slots(p)) return false;
    return true;
  };

  // ---- perform ----
  VT.performMove = function (G, m) {
    if (D.map !== (G.map || 'large')) VT.useMap(G.map);
    var pi = VT.sideToAct(G), p = G.pl[pi], pd = G.pend;
    if (pi < 0) throw new Error('game over');
    if (G.auc) { if (['offer', 'bid', 'pass'].indexOf(m.t) < 0) throw new Error('auction first'); return aucMove(G, m); }
    if (m.t === 'take') {   // choose one incoming good to store (the storehouse can't hold them all)
      var q = G.inc[pi]; if (!q || !(q[m.g] > 0)) throw new Error('not incoming');
      q[m.g]--; p.goods[m.g]++;
      if (room(p) <= 0) { lg(G, p.name + '\'s storehouse is full; the rest stays in the bank.'); delete G.inc[pi]; G.drop.shift(); }
      else { var left = 0; for (var g0 in q) left += q[g0]; if (left <= room(p)) { for (var g1 in q) p.goods[g1] += q[g1]; delete G.inc[pi]; G.drop.shift(); } }
      if (!G.drop.length) { G.drop = null; G.inc = null; if (G.pend && G.pend.h === 'wait') return endTurn(G); maybeEnd(G); }
      return G;
    }
    if (m.t === 'salt') {   // salt becomes any other good, at any time in your turn
      if (!(p.goods.salt > 0) || GOODS.indexOf(m.g) < 0) throw new Error('no salt');
      p.goods.salt--; p.goods[m.g]++; lg(G, p.name + ' turns 1 salt into ' + D.GOOD_NAME[m.g] + '.'); return G;
    }
    if (m.t === 'tile') return useTile(G, pi, m);
    if (m.t === 'stall') return useStall(G, pi, m);
    if (m.t === 'play') return playCard(G, pi, m.i);
    if (!pd) throw new Error('no action');
    var h = pd.h;
    if (h === 'dual' && m.t === 'pick') {
      var two = D.CARDS[pd.card].acts; if (two.indexOf(m.a) < 0) throw new Error('not on this card');
      lg(G, p.name + ' uses it as ' + D.ACTS[m.a].n + '.');
      if (G.tt && !G.tt.alone) G.tt.q = [{ who: VT.mate(G, pi), k: 'act', id: pd.card, a: two[0] === m.a ? two[1] : two[0] }];   // the partner has to use the other role
      G.pend = null; startAction(G, pi, pd.card, true, m.a); return G;
    }
    if (h === 'god') {
      var gm = VT.godMoves(G, pi).filter(function (x) { return x.id === m.id; })[0]; if (!gm) throw new Error('cannot score this patron');
      p.marks = (p.marks || []).concat(m.id); p.byz = (p.byz || 0) + gm.pts; lg(G, p.name + ' scores ' + gm.pts + ' points for ' + godN(m.id) + '.');
      if (VT.built(p) >= D.HOUSES) triggerEnd(G, pi, 'placed the last house');
      return endTurn(G);
    }
    if (h === 'sail') {
      if (m.t === 'done') return endTurn(G);
      sail(G, pi, m); var ps = G.pend; if (ps.sites) { G.pend = { h: 'arch-build', only: 1, sites: ps.sites }; return G; } return afterBuild(G);
    }
    if (h === 'veto') { if (m.t !== 'keep' && m.t !== 'veto') throw new Error('veto first'); return D.LONE.veto(G, m, pi); }
    if (h === 'fish' && m.t === 'done') { G.pend = null; nextStep(G); return G; }
    if (h === 'crew') {
      if (m.t === 'done' && !crewMoves(G, pi).length) return endTurn(G);
      if (!crewMoves(G, pi).some(function (x) { return x.c === m.c && x.k === m.k && x.pay === m.pay; })) throw new Error('cannot place');
      p.goods[m.pay]--; putCol(G, pi, m.c, m.k); return endTurn(G);
    }
    if (h === 'start' && m.t === 'begin') {
      if (!VT.canStart(G, m.c)) throw new Error('not next to the capital');
      var l = routesAt(m.c, 'land').length, s = routesAt(m.c, 'sea').length, kinds2 = l && s ? ['L', 'S'] : l ? ['L', 'L'] : ['S', 'S'];
      if (D.M.TRACK) { putCol(G, pi, m.c, 'L'); putCol(G, pi, 'portova', 'S'); }
      else if (D.M.wait) { putCol(G, pi, m.c, 'L'); p.cols.filter(function (c) { return c.t === 'S'; })[0].at = { w: 1 }; }
      else kinds2.forEach(function (k) { putCol(G, pi, m.c, k); }); G.pend = null; nextStep(G); return G;
    }
    if (h === 'legat') {
      if (m.t === 'suggest') { G.tt.tip = G.pl[VT.mate(G, pi)].hand[m.i]; }
      if (m.t === 'suggest' || m.t === 'done') { G.pend = null; nextStep(G); return G; }
    }
    if (h === 'arch-move') {
      if (m.t === 'mv') {
        var r = VT.reach(G, pi, m.k, VT.shipSteps(pd)); if (r[m.r] == null) throw new Error('bad move');
        if (pd.extra) { var ex = Math.min(pd.extra, r[m.r]); pd.extra -= ex; pd.steps -= r[m.r] - ex; } else pd.steps -= r[m.r];
        p.cols[m.k].at = D.M.SEAS ? { s: m.r } : { r: m.r };
        lg(G, p.name + ' moves a ' + (p.cols[m.k].t === 'L' ? 'cart' : 'ship') + '.');
        return G;
      }
      if (m.t === 'prize') return prize(G, pi, m);
      if (m.t === 'sail') { sail(G, pi, m); G.pend.steps--; return G; }
      if (m.t === 'mdone') { if (pd.free) { G.pend = pd.back; if (pd.back) ['sites', 'byz', 'moved', 'bt'].forEach(function (k) { if (pd[k]) pd.back[k] = pd[k]; }); return G; } G.pend = VT.toBuild(pd); if (pd.errand) G.pend.errand = 1; return G; }
    }
    if (h === 'arch-build') {
      if (m.t === 'build') {
        if ((m.by && !(pd.fx && pd.fx[m.by])) || !VT.canBuild(G, pi, m.c, m.by)) throw new Error('cannot build');
        var guest = VT.nearCities(G, pi).indexOf(m.c) < 0;
        pay(G, pi, VT.buildCost(G, pi, m.c, m.by)); addHouse(G, pi, m.c);
        if (guest) pd.guest = 1; if (m.by) pd.fx[m.by] = 0; if (G.forum) pd.built = 1;
        if (CITY[m.c].site != null) pd.sites[CITY[m.c].site]--;
        if (pd.fish) { toSquares(G, pi); return afterBuild(G); }   // the Mason builds 1 house
        return G;
      }
      if (m.t === 'done') { toSquares(G, pi); return afterBuild(G); }
    }
    if (h === 'pref') {
      if (m.t === 'prov') {
        var pv = G.prov[m.p]; if (!pv || !pv.up || (pv.any && !m.g)) throw new Error('province used');
        // every house in the province makes one good for its owner, the governor also takes the bonus good
        D.CITIES.forEach(function (c) { if (c.p === m.p && G.city[c.id]) G.city[c.id].h.forEach(function (o) { if (!G.pl[o].bot) gain(G, o, G.city[c.id].g, 1); }); });
        if (G.re && G.re.pi === pi && !G.re.k) { G.re.k = 'prov'; G.re.n = D.CITIES.reduce(function (a, c) { return a + (c.p === m.p && G.city[c.id] ? G.city[c.id].h.length : 0); }, 0); }
        if (G.mk) {
          if ((m.sell && !has(p, 'clerk')) || (m.g && (!has(p, 'taste') || regionGoods(G, m.p).indexOf(m.g) < 0))) throw new Error('bad bonus');
          if (has(p, 'tax')) p.coins += pv.f;
          if (m.g) gain(G, pi, m.g, 1); else if (m.sell) p.coins += D.FISH_SALE[pv.f]; else addFish(p, pv.f);
          if (G.pm === pi) { addFish(p, 1); G.pm = (pi + G.np - 1) % G.np; }   // the Fish Master
          regionExtras(G, pi, m.p); lg(G, p.name + ' rules ' + provName(m.p) + ' and takes ' + pv.f + ' fish.');
          pv.f = 0; pv.up = false; return endTurn(G);
        }
        var bonus = G.pm === pi || (pd.card != null && D.CARDS[pd.card].pm && G.lone) ? 2 : 1, bg = m.g || pv.g;   // the Grand Governor doubles the bonus good, then passes to the right
        if (VT.bonusChoice(G, pi, m.p).indexOf(bg) < 0 || (m.sell && (!has(p, 'clerk') || pv.ash))) throw new Error('bad bonus');
        if (pv.any) pv.g = bg;   // the marker lies there, coin side up, until taxes are collected
        if (pv.ash) bonus = 0;   // ash rain: no bonus good, so nothing to sell either
        if (m.sell && bonus) { bonus--; p.coins += PRICE[bg]; }
        regionExtras(G, pi, m.p);
        if (has(p, 'tax')) p.coins += VT.coinsOf(G, m.p);
        if (bonus) gain(G, pi, bg, bonus);
        if (G.pm === pi && !(G.lone && G.lone.mode !== 'third')) G.pm = (pi + G.np - 1) % G.np;
        pv.up = false;
        lg(G, p.name + ' rules ' + provName(m.p) + ': goods for its houses.');
        return endTurn(G);
      }
      if (m.t === 'pcoins') {
        if (G.mk) {   // 1 coin per region without fish and 1 good; then the fish grow
          if (m.g && (GOODS.indexOf(m.g) < 0 || room(p) < 1)) throw new Error('no room');
          var got = D.M.tax || 0; for (var k3 in G.prov) { var q3 = G.prov[k3]; if (VT.stage(G, k3) > 3) continue; if (!q3.f) got++; q3.f = q3.ash ? 0 : q3.f ? 2 : 1; q3.up = true; }
          p.coins += got; if (m.g) p.goods[m.g]++; lg(G, p.name + ' collects ' + got + ' coins of taxes' + (m.g ? ' and 1 ' + D.GOOD_NAME[m.g] : '') + '.'); return afterTaxes(G, pi);
        }
        var sum = 0; for (var k2 in G.prov) if (!G.prov[k2].up && G.prov[k2].g && VT.stage(G, k2) < 4) { sum += VT.coinsOf(G, k2); G.prov[k2].up = true; if (G.prov[k2].any) G.prov[k2].g = null; }
        sum += D.M.tax || 0; p.coins += sum; lg(G, p.name + ' collects ' + sum + ' coins of taxes.');
        return afterTaxes(G, pi);
      }
    }
    if (h === 'merc') {
      if (m.t === 'trade') {
        if (!VT.validTrade(G, pi, m.ops)) throw new Error('bad trade');
        spend(G, pi, -VT.tradeCoins(G, pi, m.ops)); m.ops.forEach(function (o) { p.goods[o[0]] += o[1]; });
        if (m.ops.length) lg(G, p.name + ' trades ' + m.ops.map(function (o) { return (o[1] > 0 ? 'buys ' : 'sells ') + Math.abs(o[1]) + ' ' + o[0]; }).join(', ') + '.');
        return endTurn(G);
      }
    }
    if (h === 'buy' && pd.back && m.t === 'done') { G.pend = pd.back; return G; }
    if (h === 'buy') {
      if (m.t === 'buy') {
        var cens = pd.consul || (m.cons && VT.mayCensor(G, pi));
        if (pd.left <= 0 || (m.cons && !cens) || !VT.canBuyCard(G, pi, m.s, cens)) throw new Error('cannot buy');
        var cost = VT.cardCost(G, m.s, cens, pi), sur = VT.surchargePick(p, cost);
        pay(G, pi, { goods: cost.goods });
        for (var g2 in sur) p.goods[g2] -= sur[g2];
        if (m.cons) pd.left = 1;
        var id = G.disp[m.s]; G.disp[m.s] = null; p.hand.push(id); pd.left--;
        lg(G, p.name + ' buys ' + D.CARDS[id].n + '.');
        if (G.deck.length === 0 && G.disp.every(function (x) { return x == null; })) triggerEnd(G, pi, 'bought the last card');
        if (pd.back) { G.pend = pd.back; return G; }
        if (pd.left <= 0 || G.phase !== 'play' || G.disp.every(function (x) { return x == null; })) return endTurn(G);
        return G;
      }
      if (m.t === 'done') return endTurn(G);
    }
    if (h === 'colo') {
      if (m.t === 'ccoins') { var n = D.COLONIST_COINS + VT.onBoard(p); p.coins += n; lg(G, p.name + ' takes ' + n + ' coins.'); return endTurn(G); }
      if (m.t === 'place') { if (G.re && G.re.pi === pi) G.re.k = 'place'; placeCol(G, pi, m.c, m.k); pd.placed = (pd.placed || 0) + 1; return G; }
      if (m.t === 'done') return endTurn(G);
    }
    if (h === 'trib') {
      if (m.t === 'fort') {
        if (fortSpots(G, pi).indexOf(m.c) < 0) throw new Error('no marker to take');
        var fg = G.fort[m.c]; G.fort[m.c] = null; p.goods[fg]++; lg(G, p.name + ' takes 1 ' + D.GOOD_NAME[fg] + ' from ' + CITY[m.c].n + '.');
        return heraldPiece(G, pi, pd.card, 1);
      }
      if (m.t === 'place' && !pd.placed) { if (!heraldSpots(G, pi).some(function (x) { return x.c === m.c && x.k === m.k; })) throw new Error('herald places in the capital'); placeCol(G, pi, m.c, m.k); pd.placed = 1; return endTurn(G); }
      if (m.t === 'done') return endTurn(G);
    }
    if (h === 'dipl' || (h === 'pref' && m.t === 'copy' && VT.maySpy(G, pi))) {
      if (m.t === 'copy') {
        if (!copyMoves(G, pi).some(function (x) { return x.o === m.o && x.s === m.s && x.j === m.j; })) throw new Error('cannot copy');
        var o2 = m.s == null && G.pl[m.o], top = m.j != null ? o2.disc[m.j] : o2 ? o2.disc[o2.disc.length - 1] : G.disp[m.s];
        lg(G, p.name + ' copies ' + (!o2 ? 'from the market: ' : G.np > 2 ? o2.name + ': ' : '') + D.CARDS[top].n + '.');
        if (m.j != null) o2.down.push(m.j);
        else if (G.team && o2) { o2.cp = o2.cp || {}; o2.cp['t' + VT.teamOf(G, pi)] = o2.disc.length; }   // the partner may not copy the same card again
        G.pend = null; if (G.tt) share(G, pi, top); startAction(G, pi, top, true); if (h === 'pref' && G.pend && G.pend.h === 'pref') G.pend.spied = 1;
        if (!o2 && G.pend && G.pend.consul) G.pend.ban = m.s;   // a Censor in the market cannot buy itself
        return G;
      }
      if (m.t === 'done') return endTurn(G);
    }
    if (h === 'forum') {
      if (m.t === 'grab') {
        if (!(m.s >= 0 && m.s < pd.max && G.forum.open[m.s])) throw new Error('cannot take this tile');
        var tid = G.forum.open[m.s]; if (G.team) { G.forum.open[m.s] = null; G.tt.sum -= D.FORUM_NEED[m.s]; } else G.forum.open.splice(m.s, 1);   // teams: the row closes after both
        getTile(G, pi, tid); if (!G.team) refillForum(G); if (G.lone && !G.team && G.forum.open.length) { G.pl[G.np].tiles.push(G.forum.open.shift()); refillForum(G); }   // he takes the first tile after you
        lg(G, p.name + ' takes a forum tile: ' + T[tid].n + '.');
      }
      if (m.t === 'grab' || m.t === 'done') return heraldPiece(G, pi, pd.card);
    }
    if (h === 'after' && m.t === 'done') return endTurn(G);
    throw new Error('illegal move ' + JSON.stringify(m) + ' in ' + h);
  };
  // Great River: a ship beside a special square goes onto it at the end of its owner's Builder, one per player and square, and stays there
  function onSquare(p, q) { return p.cols.some(function (c) { return c.at && c.at.q === q; }); }
  function regionExtras(G, pi, pid) {
    if (D.M.flood && D.M.flood[G.flood] === pid) { gain(G, pi, 'food', 1); G.flood = (G.flood + 1) % D.M.flood.length; lg(G, 'The flood brings 1 grain and moves on.'); }
    if (D.M.INC && D.M.INC.indexOf(pid) >= 0) G.pl.forEach(function (q) { if (onSquare(q, 'incense')) { q.coins += D.INCENSE_COINS; lg(G, q.name + ' sells incense for ' + D.INCENSE_COINS + ' coins.'); } });
  }
  function toSquares(G, pi) {
    var p = G.pl[pi]; if (!D.M.SQ) return;
    p.cols.forEach(function (c) { if (!c.at || c.at.r == null) return; [ROUTE[c.at.r].a, ROUTE[c.at.r].b].forEach(function (id) { if (CITY[id].sq && c.at.r != null && !onSquare(p, id)) { c.at = { q: id }; lg(G, p.name + '\'s ship trades ' + CITY[id].n.toLowerCase() + ': 7 points.'); } }); });
  }
  function godN(id) { return D.ALLGODS.filter(function (g) { return g.id === id; })[0].n; }
  VT.coinsOf = function (G, r) { return (G.prov[r].ash ? 2 : D.BONUS_COIN[G.prov[r].g]) + (D.M.coin1 || 0); };   // the coin side of a region's marker
  // from moving to building: what the ships on the track have opened goes along
  // steps a ship may use now. Open Sea: ships move first, then the carts take their prizes (3 extra steps for ships come before the others)
  VT.shipSteps = function (pd) { return pd.got ? 0 : pd.steps + (pd.extra || 0); };
  VT.toBuild = function (pd) { var b = { h: 'arch-build', card: pd.card }; ['sites', 'byz', 'moved', 'fish', 'bt'].forEach(function (k) { if (pd[k]) b[k] = pd[k]; }); return b; };
  function sail(G, pi, m) {
    if (!VT.sails(G, pi).some(function (x) { return x.k === m.k && x.to === m.to && x.g === m.g; })) throw new Error('cannot sail there');
    var p = G.pl[pi], pd = G.pend, s = D.M.TRACK[m.to]; p.cols[m.k].at = { tr: m.to }; pd.moved = (pd.moved || []).concat(m.k); lg(G, p.name + ' sails to ' + s.n + '.');
    if (s.c) p.coins += s.c; var g = m.g || (s.g && s.g[0]); if (g && room(p) > 0) p.goods[g]++;
    if (s.s) { pd.sites = pd.sites || {}; pd.sites[m.to] = (pd.sites[m.to] || 0) + 1; } if (s.god) pd.byz = 1;
  }
  function afterBuild(G) { var pi = VT.sideToAct(G); if (G.pend.byz && VT.godMoves(G, pi).length) { G.pend = { h: 'god' }; return G; } return endTurn(G); }
  // Seven Quarters: whoever collects taxes may move 1 ship on
  function afterTaxes(G, pi) { if (!D.M.TRACK) return endTurn(G); G.pend = { h: 'sail', card: G.pend.card }; if (!VT.sails(G, pi).length) return endTurn(G); return G; }
  function addHouse(G, pi, cid) {
    var p = G.pl[pi]; G.city[cid].h.push(pi); p.houses.push(cid);
    if (D.M.SEAS && G.pend) { var bt = G.pend.bt = G.pend.bt || {}, sea = CITY[cid].sea; bt[sea] = (bt[sea] || 0) + 1; }
    lg(G, p.name + ' builds in ' + CITY[cid].n + '.');
    if (D.M.HARB && D.M.HARB.indexOf(cid) >= 0) p.cols.forEach(function (c) { if (c.at && c.at.w) { c.at = { c: cid }; lg(G, p.name + '\'s waiting ship sails to ' + CITY[cid].n + '.'); } });
    if (VT.built(p) >= D.HOUSES) triggerEnd(G, pi, 'built the last house');
  }
  function heraldPiece(G, pi, id, fort) {
    G.pend = { h: 'trib', card: id }; if (fort) G.pend.fort = 1;
    if (!heraldSpots(G, pi).length && !fortSpots(G, pi).length && !(has(G.pl[pi], 'taster') && nGoods(G.pl[pi]))) return endTurn(G);
    return G;
  }
  // a forum tile in use. Goods it gives go into the storehouse at once
  function useTile(G, pi, m) {
    var p = G.pl[pi], pd = G.pend, id = m.id, t = T[id], no = function (c) { if (c) throw new Error('tile ' + id + ' cannot be used now'); };
    var okG = function (g) { return GOODS.indexOf(g) >= 0; };
    no(!has(p, id) || (pd && pd.built) || !VT.tileMoves(G, pi).some(function (x) { return x.id === id; }));
    if (id === 'caravan') {
      var a = m.gs[0], b = m.gs[1]; no(!okG(a) || !okG(b) || p.goods[a] < 1 || p.goods[b] < (a === b ? 2 : 1) || (!G.salt && !(m.to && okG(m.to[0]) && okG(m.to[1]))));
      p.goods[a]--; p.goods[b]--; (G.salt ? ['salt', 'salt'] : m.to).forEach(function (g) { p.goods[g]++; });
    } else if (id === 'smiths') gain(G, pi, 'tool', Math.floor(VT.regionsOf(G, pi) / 3));
    else if (id === 'farm') { gain(G, pi, 'brick', 1); gain(G, pi, 'food', 1); }
    else if (id === 'sack') { no(!G.salt && !okG(m.g)); gain(G, pi, G.salt ? 'salt' : m.g, 1); }
    else if (id === 'quarter' && G.mk) { no(!G.prov[m.p] || !G.prov[m.p].f); addFish(p, G.prov[m.p].f); }
    else if (id === 'quarter') { var pv = G.prov[m.p]; no(!pv || !pv.up || !pv.g); gain(G, pi, pv.g, 1); }
    else if (id === 'toll') p.coins += 2 * VT.regionsOf(G, pi);
    else if (id === 'grain') { no(!(m.n > 0 && m.n <= 5) || VT.purse(G, pi) < 2 * m.n || room(p) < m.n); spend(G, pi, 2 * m.n); p.goods.food += m.n; }
    else if (id === 'recruit') { no(VT.purse(G, pi) < 5 || !VT.canPlaceCol(G, pi, m.c, m.k, true)); spend(G, pi, 5); putCol(G, pi, m.c, m.k); }
    else if (id === 'found') { var c = G.city[m.c]; no(!c || c.g !== 'brick' || c.h.indexOf(pi) >= 0 || CITY[m.c].site != null || VT.stage(G, CITY[m.c].p) > 2); addHouse(G, pi, m.c); }
    else if (id === 'recall') { no(p.disc[m.i] == null); p.hand.push(p.disc.splice(m.i, 1)[0]); }
    else if (id === 'pawn') { no(!okG(m.g) || p.goods[m.g] < 1); p.goods[m.g]--; p.coins += PRICE[m.g] - 2; p.pawned = G.turn; }
    else if (id === 'errand') { no(!okG(m.g) || VT.purse(G, pi) < PRICE[m.g] || room(p) < 1); spend(G, pi, PRICE[m.g]); p.goods[m.g]++; pd.errand = 1; }
    else if (id === 'taster') { no(!okG(m.g) || p.goods[m.g] < 1 || (!G.salt && !okG(m.to))); p.goods[m.g]--; p.goods[G.salt ? 'salt' : m.to]++; pd.tasted = 1; }
    else if (id === 'bazaar') pd.six = 1;
    else if (id === 'guide') G.pend = { h: 'arch-move', free: 1, back: pd, steps: VT.steps(p) };
    else { pd.fx = pd.fx || {}; pd.fx[id] = 1; }   // loan, gift, miner: for the houses of this turn
    if (!t.blue) useUp(G, pi, id);
    lg(G, p.name + ' uses ' + t.n + '.');
    settle(G);
    return G;
  }
  function provName(id) { for (var i = 0; i < D.PROVS.length; i++) if (D.PROVS[i].id === id) return D.PROVS[i].n; return id; }
  function placeCol(G, pi, cid, k) {
    if (!VT.canPlaceCol(G, pi, cid, k)) throw new Error('cannot place');
    pay(G, pi, { goods: { food: 1, tool: 1 } }); putCol(G, pi, cid, k);
  }
  function putCol(G, pi, cid, k) {
    var p = G.pl[pi];
    for (var i = 0; i < p.cols.length; i++) if (!p.cols[i].at && p.cols[i].t === k) { p.cols[i].at = D.M.SEAS ? (k === 'L' ? { b: 'field' } : { s: cid }) : D.M.TRACK && k === 'S' ? { tr: 0 } : { c: cid }; break; }
    lg(G, p.name + ' sends a new ' + (k === 'L' ? 'cart' : 'ship') + ' from ' + CITY[cid].n + '.');
  }
  // teams: who does what after this card. Most cards: the partner does the same. Alone (after a Warden): nobody
  function share(G, pi, id) {
    var a = D.CARDS[id].act, mate = VT.mate(G, pi); if (G.tt.alone) { G.tt.q = []; return; }
    G.tt.q = a === 'procon' ? [{ who: mate, k: 'play', alone: 1 }] : a === 'legat' ? [{ who: mate, k: 'play' }] : a === 'dual' || a === 'dipl' ? [] : [{ who: mate, k: 'act', id: id }];
  }
  // the next thing in a team turn; false when the turn is over
  function nextStep(G) {
    var s = G.tt.q.shift(); G.act = null; G.pend = null; G.tt.alone = 0; if (!s) return false;
    G.act = s.who; G.tt.alone = s.alone || 0;
    if (G.mk && s.k === 'act' && !s.f) { s.f = 1; if (VT.stallMoves(G, s.who).length) { G.tt.q.unshift(s); G.pend = { h: 'fish' }; return true; } }   // the partner's walk through the fish market
    if (s.k === 'start') { G.pend = { h: 'start' }; return true; }
    if (s.k === 'play') { if (!G.pl[s.who].hand.some(function (id) { return VT.playable(G, s.who, id); })) return nextStep(G); return true; }
    startAction(G, s.who, s.id, true, s.a); return true;
  }
  function playCard(G, pi, i) {
    var p = G.pl[pi], id = p.hand[i]; if (id == null || !VT.playable(G, pi, id)) throw new Error('no card');
    p.hand.splice(i, 1); p.disc.push(id); G.lastPlayed = id;
    lg(G, p.name + ' plays ' + D.CARDS[id].n + '.');
    if (G.team) { G.tt = G.tt || { q: [] }; G.tt.tip = null; share(G, pi, id); }
    startAction(G, pi, id, false);
    return G;
  }
  function startAction(G, pi, id, copied, as) {   // as: the role chosen on a two-in-one card
    var p = G.pl[pi], c = D.CARDS[id], a = as || c.act;
    if (G.lone && (!G.re || G.re.open) && (G.lone.mode !== 'third' || G.cur !== G.lone.fst)) G.re = { pi: pi, id: id, a: a, open: a === 'dual' || a === 'dipl' || a === 'legat' };   // Nemo answers the first action of a turn; as third player only the second player's
    if (a === 'dual') { G.pend = { h: 'dual', card: id }; return G; }
    if (a === 'again') {   // the card played before this one once more, never a Patron
      G.rep = G.turn;   // one repeat a turn: an Envoy and a Scholar could call each other for ever
      var prev = p.disc[p.disc.length - 2], pc = prev != null && D.CARDS[prev];
      if (!pc || pc.act === 'sen' || pc.act === 'again') { lg(G, p.name + ' has no card to repeat.'); return endTurn(G); }
      lg(G, p.name + ' repeats ' + pc.n + '.'); return startAction(G, pi, prev, true);
    }
    if (a === 'legat') { G.pend = { h: 'legat', card: id }; if (!G.pl[VT.mate(G, pi)].hand.length) return endTurn(G); return G; }
    if (a === 'duo') { G.pend = { h: 'buy', card: id, left: 1, consul: false }; return G; }
    if (a === 'procon') { G.pend = { h: 'buy', card: id, left: 1, consul: true, noPro: 1 }; return G; }
    if (a === 'trib') {
      var n = p.disc.length; p.hand = p.hand.concat(p.disc); p.disc = [];
      var bonus = Math.max(0, n - D.TRIBUNE_FREE); p.coins += bonus;
      lg(G, p.name + ' takes ' + n + ' cards back' + (bonus ? ' and ' + bonus + ' coins' : '') + '.');
      if (G.early && !copied && G.early.pts[pi] == null) earlyNote(G, pi);   // the player's first Herald of the game (an Envoy copy does not count)
      if (G.vol) drawVolcano(G, pi);
      if (G.forum && G.team && G.tt.sum == null) G.tt.sum = n + G.pl[VT.mate(G, pi)].disc.length;   // partners share the number of cards taken back
      var max = G.forum ? Math.min(G.forum.open.length, VT.forumReach(G.team ? G.tt.sum : n)) : 0;
      if (max) { G.pend = { h: 'forum', card: id, max: max }; return G; }
      return heraldPiece(G, pi, id);
    }
    if (a === 'arch') { G.pend = { h: 'arch-move', card: id, steps: VT.steps(p) + (has(p, 'path') ? 1 : 0) }; return G; }
    if (a === 'pref') { G.pend = { h: 'pref', card: id }; return G; }
    if (a === 'merc') { p.coins += c.coins || D.MERCATOR_COINS; G.pend = { h: 'merc', card: id }; return G; }
    if (a === 'sen') { G.pend = { h: 'buy', card: id, left: 2, consul: false }; return G; }
    if (a === 'cons') { G.pend = { h: 'buy', card: id, left: 1, consul: true }; return G; }
    if (a === 'colo') { G.pend = { h: 'colo', card: id }; return G; }
    if (a === 'dipl') { G.pend = { h: 'dipl', card: id }; return G; }
    if (a === 'spec') {
      var made = 0; p.houses.forEach(function (cid) { if (G.city[cid].g === c.spec && VT.stage(G, CITY[cid].p) < 4) { gain(G, pi, c.spec, 1); made++; } });
      lg(G, p.name + ' makes ' + made + ' ' + c.spec + '.');
      return endTurn(G);
    }
    throw new Error('unknown action ' + a);
  }
  // early scoring: note the points at the first Herald; once every player has noted theirs, pay once.
  // Top points get 2 coins, the next distinct value gets 1. The noted points never count for the final score.
  function earlyNote(G, pi) {
    var e = G.early, pts = VT.score(G, pi).total;
    e.pts[pi] = pts;
    lg(G, G.pl[pi].name + ' notes ' + pts + ' points (early scoring).');
    if (e.paid || e.pts.some(function (x) { return x == null; })) return;
    var top = Math.max.apply(null, e.pts), below = e.pts.filter(function (x) { return x < top; }), second = below.length ? Math.max.apply(null, below) : null;
    e.pts.forEach(function (x, i) { if (x === top) G.pl[i].coins += 2; else if (x === second) G.pl[i].coins += 1; });
    e.paid = true;
    lg(G, 'Early scoring pays: 2 coins to the top' + (second == null ? ' (all tied)' : ', 1 to the next') + '.');
  }
  function triggerEnd(G, pi, why) {
    if (G.ender >= 0) return;
    G.ender = pi; G.why = why; G.pl[pi].laurel = true; G.left = (G.team ? G.np / 2 : G.np) - (G.pl[pi].bot ? 0 : 1);   // every other player (or team) gets one more turn
    lg(G, G.pl[pi].name + ' ' + why + ' and takes the laurel (+' + D.LAUREL_VP + ').');
  }
  function endTurn(G) {
    var after = G.pend && G.pend.h === 'after';
    if (G.fishing) {   // a stall is done: the turn goes on
      G.fishing = 0; G.pend = null; var nx = G.tt && G.tt.q[0];
      if (nx && nx.f && G.act === nx.who) { if (VT.stallMoves(G, G.act).length) G.pend = { h: 'fish' }; else nextStep(G); }
      return G;
    }
    G.pend = null;
    settle(G);
    // forum tiles may also be used once the card is done: the turn waits only if there is one to use
    if (G.forum && !after && G.phase === 'play') { G.pend = { h: 'after' }; if (VT.tileMoves(G, VT.sideToAct(G)).length || (G.drop && G.drop.length && G.pl[G.act != null ? G.act : G.cur].tiles.length)) return G; G.pend = null; }
    if (G.drop && G.drop.length && G.tt) { G.pend = { h: 'wait' }; return G; }   // teams: first the goods are stored, then the partner acts
    if (G.tt) { if (nextStep(G)) return G; G.tt = { q: [] }; if (G.forum) { G.forum.open = G.forum.open.filter(Boolean); refillForum(G); } }
    refill(G);
    if (G.deck.length === 0 && G.disp.length === 0 && G.ender < 0) triggerEnd(G, G.cur, 'emptied the market');
    if (G.lone) { G.was = G.ender; if (G.re && G.ender !== G.np) return D.LONE.start(G); G.re = null; }   // no answer to your last card once he has ended the game
    return finishTurn(G);
  }
  // refill the display: cards slide left, the gaps fill from the deck
  function refill(G) {
    var keep = G.disp.filter(function (x) { return x != null; });
    while (keep.length < D.DISPLAY && G.deck.length) keep.push(G.deck.shift());
    G.disp = keep;
  }
  function finishTurn(G) {
    var was = G.lone ? G.was : G.ender;   // Nemo ending the game in his answer leaves you one more turn
    G.turn++; if (G.ft) G.ft = null;
    if (was >= 0 && VT.teamOf(G, G.cur) !== VT.teamOf(G, G.ender)) G.left--;
    G.cur = (G.cur + 1) % G.np;
    maybeEnd(G);
    return G;
  }
  function maybeEnd(G) {
    if (G.drop && G.drop.length) return;
    if (G.ender >= 0 && G.left <= 0 && !G.pend) { G.phase = 'end'; lg(G, 'The game ends.'); }
  }
  VT.winner = function (G) {
    if (G.lone && G.lone.mode !== 'third') {   // against Nemo: the mean of both partners; a tie goes to the laurel
      var you = 0; for (var i0 = 0; i0 < G.np; i0++) you += VT.score(G, i0).total / G.np; var his = VT.score(G, G.np).total;
      return you > his || (you === his && G.ender < G.np) ? 0 : G.np;
    }
    var s = G.pl.map(function (p, i) { return VT.score(G, i).total + (G.team ? VT.score(G, VT.mate(G, i)).total : 0); });   // partners add up their points
    var best = Math.max.apply(null, s), w = [];
    s.forEach(function (x, i) { if (x === best) w.push(i); });
    if (w.length > 1) { // tie: the player who took the laurel... rules-notes: tie-break
      var tb = w.slice().sort(function (a, b) { return D.TIEBREAK(G, b) - D.TIEBREAK(G, a); });
      return tb[0];
    }
    return w[0];
  };

  VT.checkInvariants = function (G) {
    var errs = [];
    G.pl.forEach(function (p, i) {
      if (p.coins < 0) errs.push(p.name + ' coins < 0');
      for (var g in p.goods) if (!(p.goods[g] >= 0)) errs.push(p.name + ' ' + g + ' < 0');
      if (!p.bot && used(p) > slots(p) && !(G.drop && G.drop.indexOf(i) >= 0)) errs.push(p.name + ' storehouse over ' + D.SLOTS);
      if (VT.built(p) > D.HOUSES) errs.push('too many houses');
      var cards = p.hand.length + p.disc.length; if (cards < D.HAND(G, i).length) errs.push('lost cards');
      var seen = {}; p.cols.forEach(function (c) { if (c.at && c.at.r != null) { if (seen[c.at.r] && full(G, c.at.r)) errs.push('two colonists on one route'); seen[c.at.r] = 1; var r = ROUTE[c.at.r]; if ((r.t === 'land') !== (c.t === 'L')) errs.push('colonist on wrong route type'); } });
      p.houses.forEach(function (cid) { if (G.city[cid].h.indexOf(i) < 0) errs.push('house mismatch'); });
    });
    var occ = {}; G.pl.forEach(function (p) { p.cols.forEach(function (c) { if (c.at && c.at.r != null) { if (occ[c.at.r] && full(G, c.at.r)) errs.push('route shared'); occ[c.at.r] = 1; } }); });
    var total = G.deck.length + G.disp.filter(function (x) { return x != null; }).length; G.pl.forEach(function (p, i) { total += p.hand.length + p.disc.length - D.HAND(G, i).length; });
    if (total !== D.STACKS(G).reduce(function (a, s) { return a + s.length; }, 0)) errs.push('card count ' + total);
    if (G.forum) { var nt = (G.auc ? G.auc.tiles.length : 0) + G.forum.stack.length + G.forum.open.filter(Boolean).length + G.forum.gone.length; G.pl.forEach(function (p) { nt += p.tiles.length; }); if (nt !== G.forum.n) errs.push('forum tiles ' + nt); }
    return errs;
  };
  D.LONE.make(VT, { gain: gain, lg: lg, addHouse: addHouse, triggerEnd: triggerEnd, routesAt: routesAt, toSquares: toSquares, refill: refill, finishTurn: finishTurn, settle: settle, provName: provName, drawVolcano: drawVolcano });
  VT.clone = function (G) { return JSON.parse(JSON.stringify(G)); };
  VT.D = D;
  root.VT = VT;
  if (typeof module !== 'undefined') module.exports = VT;
})(typeof window !== 'undefined' ? window : global);
