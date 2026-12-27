  // Part of engine.js (same closure, put in by build.py at /*PART:engine-setup.js*/): a new climb, the reward piles, the act maps.
  // ---------- setup
  function newGame(opt) {
    opt = opt || {}; var ex = Object.assign({}, opt.extras); if (!XT.test) delete ex.x2; var xt = Object.keys(ex).some(function (k) { return ex[k]; }) ? ex : null, ks = (opt.heroes || []).filter(function (k) { return D.H[k] && (!D.H[k].box || (xt && xt[D.H[k].box])); }).slice(0, 4); if (!ks.length) ks = ['w']; var one = ks.length === 1;
    G = { v: 3, seed: opt.seed == null ? (Math.random() * 1e9) | 0 : opt.seed, uid: 0, q: [], msg: '', hs: [], gold: one ? 2 : 0, relics: [], pots: [], scr: 'map', b: null, rw: null, shop: null, evn: null, rest: null, td: [], at: -1, map: [], floor: 0, fights: 0, keys: {}, ch: {} }; if (xt) G.xt = xt;
    G.rs = G.seed | 0; G.asc = Math.max(0, Math.min(13, opt.asc | 0)); G.pslots = (G.asc >= 4 ? 2 : 3) * ks.length;
    G.rk = []; G.bk = []; G.pk = []; G.cd = []; G.ed = {}; G.enc = {}; G.rd = {}; G.rr = {};
    Object.keys(D.RELICS).forEach(function (k) { var r = D.RELICS[k]; if (r.rar === 'c') G.rk.push(k); if (r.rar === 'b') G.bk.push(k); }); Object.keys(D.POTIONS).forEach(function (k) { for (var i = 0; i < D.POTIONS[k].n; i++) G.pk.push(k); });
    D.ORDER.forEach(function (id) { var c = D.CARDS[id]; if (c.rar === 'k') for (var i = 0; i < c.n; i++) G.cd.push(id); }); [G.rk, G.bk, G.pk, G.cd].forEach(shuffle); G.lock = opt.lock || null; G.cyr = opt.chooseRelic ? 1 : 0; G.cl = G.lock && !G.lock.c ? [] : shuffle(D.ORDER.filter(function (id) { return D.CARDS[id].hero === 'n'; }));
    ks.forEach(function (k, i) { var H = D.H[k]; G.hs.push({ k: k, hp: H.hp, mhp: H.hp, deck: H.start.map(function (id) { return mk(id); }), dead: 0, row: i, rel: [] }); });
    G.hs.forEach(function (h) { h.rel.push(D.H[h.k].relic); G.relics.push(D.H[h.k].relic); }); if (one) { G.hs[0].rel.push('loaded-die'); G.relics.push('loaded-die'); }
    ks.forEach(function (k) { G.rd[k] = pool(k, 0); G.rr[k] = pool(k, 1); });
    if (G.asc >= 2) G.hs.forEach(function (h) { h.mhp--; h.hp = h.mhp; }); if (G.asc >= 5) G.hs.forEach(function (h) { h.deck.push(mk('climbers-bane')); }); if (G.asc >= 9) G.hs.forEach(function (h) { h.hp--; });
    G.got = {}; G.daily = opt.daily ? 1 : 0; G.mods = opt.daily ? [X9.MODS[ri(6)].id, X9.MODS[6 + ri(6)].id] : (opt.mods || []).slice();
    G.gentle = opt.gentle ? 1 : 0; if (G.gentle) { var GM = D.GENTLE; G.hs.forEach(function (h) { h.mhp *= GM.hp; h.hp = h.mhp; }); for (var i = 0; i < GM.pots && G.pots.length < G.pslots; i++) G.pots.push(GM.pot); }
    G.fl = opt.floors || 0; G.ehp = opt.hpPct || 100; G.fix = opt.hpPct ? 1 : 0; G.acts = opt.acts === 4 || opt.final ? 4 : Math.max(1, Math.min(3, opt.acts || 1)); G.act = 1; if (opt.startAct > 1) { G.act = Math.min(4, opt.startAct | 0); G.acts = Math.max(G.acts, G.act); }
    if (X('x2') && opt.giver) { G.giver = 1; G.acts = 4; } G.k4 = G.acts === 4 && !G.giver && !(opt.startAct > 1) ? 1 : 0;   // the finale needs the three keys
    G.lastStand = opt.lastStand ? 1 : 0; G.seq = opt.seq ? 1 : 0; if (opt.relic && !has(opt.relic)) gainRelic(opt.relic, 0);
    startAct(opt.boss); setMods();
    var quick = opt.quick && G.act > 1; if (quick) { G.qs = quickSteps(G.act, G.hs.map(function (h, i) { return i; })); opt = Object.assign({}, opt, { bless: 1 }); }
    if (opt.bless) { var dk = shuffle(D.BLESS.map(function (b, i) { return i; }).filter(function (i) { return !noCl(D.BLESS[i]); })); G.evn = { bl: G.hs.map(function (h, i) { return dk[i]; }), who: 0, res: null, start: 1, out: [] }; G.scr = 'event'; bless(); }
    qsNext();
    return G;
  }
  /*PART:engine-modes.js*/
  function packs(k) { var o = {}, l = function (q) { return D.ORDER.filter(function (id) { return D.CARDS[id].hero === k && !D.CARDS[id].box && D.CARDS[id].rar === q; }); }; l('u').slice(-6).forEach(function (id, i) { o[id] = 1 + (i >> 1); }); l('r').slice(-3).forEach(function (id, i) { o[id] = 1 + i; }); return o; }   // unlock packs 1-3 of a hero: which cards sit in them is not public, this split is ours
  function noCl(v) { return G.lock && !G.lock.c && JSON.stringify(v).indexOf('cless') >= 0; }
  function pool(k, rare) { var a = [], pk = G.lock ? packs(k) : {}, op = G.lock && !D.H[k].box ? G.lock[k] | 0 : 3; D.ORDER.forEach(function (id) { var d = D.CARDS[id]; if (!boxIn(d) || (id === 'a-claw' && X('x1'))) return; if ((pk[id] || 0) <= op && d.hero === k && (rare ? d.rar === 'r' : d.rar === 'c' || d.rar === 'u')) for (var i = 0; i < d.n; i++) a.push(id); }); if (!rare) a.push('ticket', 'ticket'); return shuffle(a); }   // top = end of the array
  function startAct(boss) {
    var a = G.act, bp = bossPool(a); if (G.gentle && !G.fix) G.ehp = D.GENTLE.foe[a - 1]; G.boss = boss || bp[ri(bp.length)]; G.fights = 0; G.at = -1; G.floor = 0; G.scr = 'map';
    if (a < 4) { G.enc[a] = encDeck(a); G.enc['e' + a] = shuffle(D.ENC.e[a].slice()); G.ed[a] = evDeck(a); }
    G.hs.forEach(function (h) { shuffle(G.rd[h.k]); }); if (a === 4) map4(); else if (G.fl) genMap(G.fl); else actMap(a); resetCombat();
  }
  function encDeck(a) { var o = []; D.ENC[a].concat(D.ENC[a + 'a']).forEach(function (c, i) { if (i < D.ENC[a].length ? !(c.x && G.asc >= 7) : G.asc >= 7) o.push(i); }); return shuffle(o); }
  function evDeck(a) { return shuffle(D.EVDECK[a].concat(G.asc >= 3 ? D.EVDECK[a + 'a'] : []).filter(function (k) { return !noCl(D.EVENTS[k.replace('!', '')]); })); }
  function resetCombat() { G.hs.forEach(function (h) { h.draw = []; h.hand = []; h.disc = []; h.exh = []; h.en = 0; h.blk = 0; h.st = {}; h.sT = 0; h.orbs = []; h.stance = 'n'; h.pw = {}; h.mir = 0; h.shiv = 0; h.cub = 0; if (h.claws) delete h.claws; h.npw = 0; h.done = 0; h.tn = tn0(); h.fl = {}; h.used = {}; if (G.xt) { h.gear = 0; h.flm = 0; } }); }
  function tn0() { return { cards: 0, atk: 0, disc: 0, sw: 0 }; }
  // the act board: fixed rooms, shuffled tokens on the dark and light spaces. The finale needs the green key: one dark fight token is a burning elite until it is won
  function actMap(a) {
    var tk = { D: D.TOKENS.D.slice(), L: D.TOKENS.L.slice() }, arr = [], rows = [], v = D.MAPS[a]; v = v[ri(v.length)];
    if (G.k4 && !G.keys.e) tk.D[tk.D.indexOf('m')] = 'B'; shuffle(tk.D); shuffle(tk.L);   // the burning elite takes the place of one fight token
    v.forEach(function (s, f) { var w = s.split(' '); rows.push(w.map(function (r, i) { var t = r[0], x = tk[t] ? tk[t].pop() : t, n = { id: arr.length, f: f + 1, c: D.COLS[w.length][i], t: x === 'B' ? 'e' : x, nx: r.slice(1).split('').map(Number) }; if (x === 'B') n.burn = 1; if (M('fog') && (t === 'D' || t === 'L')) n.hid = 1; arr.push(n); return n; })); });
    G.F = rows.length; var bid = arr.length; rows.forEach(function (r, i) { r.forEach(function (n) { n.nx = rows[i + 1] ? n.nx.map(function (k) { return rows[i + 1][k].id; }) : [bid]; }); }); arr.push({ id: bid, f: G.F + 1, c: 1.5, t: 'b', nx: [] }); G.map = arr;
  }
  function map4() { var ts = ['r', 's'].concat(G.asc >= 11 ? ['e'] : [], ['b']); G.F = ts.length - 1; G.map = ts.map(function (t, i) { return { id: i, f: i + 1, c: 1.5, t: t, nx: i + 1 < ts.length ? [i + 1] : [] }; }); }
  // short climbs (lessons, story chapters): a small random web
  function genMap(F) {
    var W = 4, nodes = {}, starts = shuffle([0, 1, 2, 3]).slice(0, 3); G.F = F; starts.push(ri(4));
    starts.forEach(function (c) { var prev = null; for (var f = 1; f <= F; f++) { var key = f * 10 + c, n = nodes[key] || (nodes[key] = { f: f, c: c, nx: [], t: 'm' }); if (prev && prev.nx.indexOf(key) < 0) prev.nx.push(key); prev = n; var o = [c - 1, c, c + 1].filter(function (x) { return x >= 0 && x < W; }); c = o[ri(o.length)]; } });
    var keys = Object.keys(nodes).map(Number).sort(function (a, b) { return a - b; }), idOf = {}, arr = []; keys.forEach(function (k, i) { idOf[k] = i; });
    keys.forEach(function (k) {
      var n = nodes[k], f = n.f;
      if (f === 1) n.t = 'm'; else if (f === 5 && F >= 7) n.t = 't'; else if (f === F && F >= 3) n.t = 'r';
      else { var w = [['m', 45], ['v', 22], ['s', f >= 3 ? 7 : 0], ['r', f >= 4 && f <= 8 ? 12 : 0], ['e', f >= 3 ? 14 : 0]], tot = 0; w.forEach(function (x) { tot += x[1]; }); var r = ri(tot); for (var i = 0; i < w.length; i++) { r -= w[i][1]; if (r < 0) { n.t = w[i][0]; break; } } }
      arr.push({ id: idOf[k], f: f, c: n.c, t: n.t, nx: n.nx.map(function (x) { return idOf[x]; }) });
    });
    var bid = arr.length; arr.forEach(function (n) { if (n.f === F) n.nx = [bid]; }); arr.push({ id: bid, f: F + 1, c: 1.5, t: 'b', nx: [] }); G.map = arr;
  }
  function reachable() {
    if (G.fly) return G.map.filter(function (n) { return n.f > G.map[G.at].f; }).map(function (n) { return n.id; });
    if (G.at < 0) return G.map.filter(function (n) { return n.f === 1; }).map(function (n) { return n.id; });
    var nx = G.map[G.at].nx.slice(); if (bootsLeft()) G.map.forEach(function (n) { if (n.f === G.map[G.at].f + 1 && nx.indexOf(n.id) < 0) nx.push(n.id); }); return nx;
  }
  function bootsLeft() { return G.hs.some(function (h) { return own(h, 'feather-boots') && (G.ch['feather-boots'] == null ? 3 : G.ch['feather-boots']) > 0; }); }
