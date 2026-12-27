// Wickdeep regions: what makes one place play differently from the next (contract: REGIONS.md). No DOM. engine.js calls WDR through one-line hooks;
// a scenario without `reg` and without objects behaves as if this file were not there. State lives in G (JSON): hex.ob / lo / cur / hi / web / mark, G.water, G.noise ...
(function (g) {
  'use strict';
  var D = g.WDD, W = {}, E = null, T = null;
  D.REGION = {
    wax: { n: 'Wax cellar', rule: 'Near a lit candle your hits do 1 more. In the dark, theirs do.' },
    salt: { n: 'Salt stair', rule: 'The floor is steep: every push goes one hex further.' },
    foundry: { n: 'Bell foundry', rule: 'Strike a bell: foes beside it are stunned, but another one hears it.' },
    chapel: { n: 'Flooded chapel', rule: 'The water keeps rising. Wading costs 2 moves and hurts 1 each round.' },
    locks: { n: 'Tide steps', rule: 'When the round ends, the current carries you 2 hexes.' },
    loom: { n: 'Loom hollow', rule: 'Stop in a web and you are stuck. A lit candle burns webs away.' },
    ink: { n: 'Ink library', rule: 'Nobody sees further than 3 hexes. Shelves can be pushed over.' },
    kennel: { n: 'Kennels', rule: 'Open a cage first and it fights for you. Wait and it fights you.' },
    market: { n: 'Market of silence', rule: 'They sleep. Every third blow wakes the nearest one.' },
    belfry: { n: 'Belfry', rule: 'Push them over the edge. Shots from a ledge do 1 more.' },
    void: { n: 'The Unlit', rule: 'The floor falls away at the edges. Candle light holds it.' }
  };
  D.OB_NAME = { candle: 'Candle', lever: 'Lever', gate: 'Gate', barrel: 'Barrel', shelf: 'Bookshelf', bell: 'Bell', cage: 'Cage', altar: 'Altar', note: 'Note', plank: 'Plank bridge' };
  D.OB_USE = { candle: 'Light it', lever: 'Pull it', barrel: 'Roll it', shelf: 'Push it over', bell: 'Strike it', cage: 'Open it', altar: 'Pray', plank: 'Cut it' };
  D.OB_TIP = { candle: 'Burns for 4 rounds once lit.', lever: 'Moves a gate, the water or the current.', gate: 'Shut. Look for a lever.', barrel: 'Rolls straight away from you, up to 4 hexes. 3 damage to the first one it meets.',
    shelf: 'Blocks sight. Falls away from you: 3 damage to whoever stands behind it.', bell: 'Stuns every foe within 2. One more foe comes. Then it needs 3 rounds.', cage: 'Opened by you, it fights for you. Left alone, it breaks out.',
    altar: 'Once: every hero within 3 hexes heals 3.', note: 'Walk over it to read it: 1 XP.', plank: 'A hero next to it can cut it. Whoever stands on it falls.' };
  Object.assign(D.SUMMON, {
    cagehound: { n: 'Freed Hound', tile: 'dk:hound', hp: 5, hpL: 1, mv: 4, atk: 2, act: 'm+0, a+0' },
    waxchild: { n: 'Wax Child', tile: 'dk:rattle', hp: 5, hpL: 1, mv: 3, atk: 2, act: 'm+0, a+0' },
    sweeper: { n: 'The Sweeper', tile: 'dk:rattle', hp: 8, hpL: 1, mv: 2, atk: 2, act: 'm+0, a+0 push1' },
    choirman: { n: 'Freed Monk', tile: 'dk:toads', hp: 6, hpL: 1, mv: 2, atk: 2, rng: 3, act: 'm+0, a+0' },
    hobbf: { n: 'Old Hobb', tile: 'dk:stubby', hp: 9, hpL: 1, mv: 2, atk: 3, act: 'm+0, a+0' }
  });
  var DROWNED = { monk: 1, nun: 1, thrall: 1, hush: 1, ooze: 1, crab: 1, abbot: 1 };
  function init() { if (!E) { E = g.WD; T = E._t; } }
  function sc(G) { return D.SCEN[G.sc] || {}; }
  function reg(G) { return sc(G).reg || ''; }
  function ev(G, e) { G.ev.push(e); G.log.push(e); }
  function has(G, k) { return !!E.figAt(G, k); }
  function keys(G, f) { return Object.keys(G.hex).filter(function (k) { return f(G.hex[k], k); }); }
  function light(f, G) { return f.kind === 'obj' || (f.kind !== 'hero' && !!E.monInfo(G, f).fly); }   // does not touch the floor
  function isTough(f) { return f.kind !== 'mon' || f.elite; }
  function free(G, k) { var h = G.hex[k]; return h && E.seen(G, k) && h.t !== 'o' && h.t !== 'pit' && h.t !== 'door' && !has(G, k); }
  function near(G, k, ok) {   // the nearest free hex to k (k itself first)
    var c = keys(G, function (h, x) { return free(G, x) && (!ok || ok(h, x)); }); c.sort(function (a, b) { return E.dist(a, k) - E.dist(b, k) || (a < b ? -1 : 1); }); return c[0] || null;
  }
  W.goal = function (G) { return G.goal || sc(G).goal; };

  // ---------- the map ----------
  W.off = function (L, flags) { return !!((L.if && !flags[L.if]) || (L.ifnot && flags[L.ifnot])); };
  var BLOCK = { candle: 1, lever: 1, gate: 1, barrel: 1, shelf: 1, bell: 1, cage: 1, altar: 1, crate: 1 };
  W.hex = function (h, L) {
    if (L.ob) { var o = h.ob = { t: L.ob }; ['lit', 'link', 'id', 'water', 'flip', 'at', 'm', 'stand'].forEach(function (p) { if (L[p] != null) o[p] = L[p]; }); if (o.t === 'candle') o.lit = o.lit || 0; if (BLOCK[o.t]) h.t = 'o'; }
    if (L.tr) h.tr = 1;
    ['lo', 'cur', 'hi', 'web', 'mark'].forEach(function (p) { if (L[p] != null) h[p] = L[p]; });
  };
  // x: extra foes per party size (tune.js), of the kinds that live here, on plain floor well away from where the heroes start; from the sixth on they are elites
  W.setup = function (G, x) {
    init(); var s = sc(G), n = x ? x[G.np - 2] : 0; if (s.water != null) G.water = s.water; if (s.ev) G.evd = {};
    if (s.goal.by) { var k = s.goal.by[G.np - 2]; G.goal = Object.assign({}, s.goal, { n: k, text: s.goal.text.replace(/\d+/, k) }); }
    if (s.gf) Object.keys(s.gf).forEach(function (f) { if (G.flags && G.flags[f]) G.goal = Object.assign({}, s.goal, s.gf[f]); });   // a story choice changes the goal
    if (s.goal.t === 'free' && G.np === 2) keys(G, function (h) { return h.ob && h.ob.t === 'cage'; }).forEach(function (k) { G.hex[k].ob.at++; });   // two heroes get one round more to reach the cages
    if (!n) return;
    var types = [], r0 = (G.hex[G.starts[0]] || {}).room, used = {}; G.place.forEach(function (p) { used[p.k] = 1; if (p.L.m && !p.L.prey && types.indexOf(p.L.m) < 0) types.push(p.L.m); });
    if (!types.length) return;
    var away = function (k) { return Math.min.apply(null, G.starts.map(function (z) { return E.dist(k, z); })); }, score = function (k) { var p = E.P(k); return Math.abs(p[0] * 73 + p[1] * 151 + p[0] * p[1] * 17) % 97; };
    var c = keys(G, function (h, k) { return h.t === 'f' && !h.ob && !h.ex && !h.tr && !h.mark && !h.web && h.cur == null && !used[k] && (h.room !== r0 || G.rooms === 1) && away(k) >= 4; }).sort(function (a, b) { return score(a) - score(b) || (a < b ? -1 : 1); });
    for (var i = 0; i < c.length && n > 0; i++) { if (Object.keys(used).some(function (u) { return E.dist(u, c[i]) < 2; })) continue; used[c[i]] = 1; G.place.push({ k: c[i], L: { m: types[n % types.length] }, elite: n > 5 }); n--; }
  };
  W.lit = function (G, k) { return Object.keys(G.hex).some(function (x) { var o = G.hex[x].ob; return o && o.t === 'candle' && o.lit > 0 && E.dist(x, k) <= 2; }); };
  W.wet = function (G, h) { return !!(h.lo && h.lo <= (G.water || 0)); };
  W.solid = function (h) { return h.t === 'o' && !!h.ob && (h.ob.t === 'gate' || h.ob.t === 'shelf'); };   // nobody flies or jumps over these, and they hide what is behind
  W.slow = function (G, h, f) { return W.wet(G, h) && !DROWNED[f.type]; };
  // the way the current runs at k (a turned current runs the same channel backwards)
  W.curDir = function (G, k) {
    var h = G.hex[k]; if (h.cur == null) return null; if (!G.flip) return h.cur;
    var ns = E.nb(k); for (var d = 0; d < 6; d++) { var n = G.hex[ns[d]]; if (n && n.cur != null && E.nb(ns[d])[n.cur] === k) return d; }
    return (h.cur + 3) % 6;
  };

  // ---------- fights ----------
  W.bonus = function (G, a, t) {
    init(); var r = reg(G), v = 0;
    if (r === 'wax' && !G.plain) { if (a.kind === 'hero' && W.lit(G, a.pos)) v++; if (a.team === 'm' && t.kind === 'hero' && !W.lit(G, t.pos)) v++; }
    if (r === 'belfry' && E.dist(a.pos, t.pos) > 1 && G.hex[a.pos].hi && !(G.hex[t.pos] || {}).hi) v++;
    if (t.asleep) v += 2;
    return v;
  };
  W.struck = function (G, a) {   // the market hears every blow of the heroes
    if (reg(G) !== 'market' || a.team !== 'h') return;
    G.noise = (G.noise || 0) + 1; if (G.noise < 3) { ev(G, { e: 'noise', n: G.noise }); return; }
    G.noise = 0; var s = G.figs.filter(function (f) { return f.asleep; }).sort(function (x, y) { return E.dist(x.pos, a.pos) - E.dist(y.pos, a.pos); })[0];
    if (s) W.wake(G, s); else ev(G, { e: 'noise', n: 0 });
  };
  W.wake = function (G, f) { if (!f.asleep) return; delete f.asleep; ev(G, { e: 'wake', id: f.id }); };
  W.placed = function (G, f, L) { if (L && L.prey) f.prey = 1; if (L && L.born) f.born = L.born; if (reg(G) === 'market' && f.kind === 'mon' && !f.prey) f.asleep = 1; };
  W.push = function (G) { return reg(G) === 'salt' ? 1 : 0; };
  W.pit = function (G, k, f) { var h = G.hex[k]; return !!h && h.t === 'pit' && !h.out && E.seen(G, k) && !light(f, G); };
  // into a hole: a normal foe is gone; the rest take 4 and climb back out
  W.fall = function (G, f, k, src) {
    init(); ev(G, { e: 'fall', id: f.id, k: k, gone: !isTough(f) });
    if (!isTough(f)) { T.kill(G, f, src || null); return false; }
    if (!T.damage(G, f, 4, src || null, true) || !E.fig(G, f.id) || f.exh || !f.pos) return false;
    if (G.hex[f.pos].t === 'pit') { var n = near(G, f.pos); if (n) { ev(G, { e: 'move', id: f.id, path: [f.pos, n] }); f.pos = n; } }
    return true;
  };

  // ---------- things to use ----------
  W.usable = function (G, k) {
    var o = (G.hex[k] || {}).ob; if (!o || !E.seen(G, k)) return false;
    switch (o.t) {
      case 'candle': return !(o.lit > 0);
      case 'lever': return !(o.cool > 0);
      case 'barrel': case 'shelf': return true;
      case 'bell': return !(o.cool > 0);
      case 'cage': return !o.open;
      case 'altar': return !o.used;
      case 'plank': return G.hex[k].t !== 'pit';
    }
    return false;
  };
  W.uses = function (G, f) { init(); if (!f || !f.pos || f.kind !== 'hero' || (G.act && G.act.usedOb)) return []; return E.nb(f.pos).filter(function (k) { return W.usable(G, k); }); };
  function dirOf(a, b) { return E.nb(a).indexOf(b); }
  // where a barrel rolls: { path: hexes, hit: figure id or null, pit: true when it drops }
  W.rollPath = function (G, from, k) {
    var d = dirOf(from, k), path = [], cur = k;
    for (var i = 0; i < 4; i++) { var n = E.nb(cur)[d], h = G.hex[n]; if (!h || !E.seen(G, n) || h.t === 'o' || (h.t === 'door' && !h.open)) break; var f = E.figAt(G, n); if (f) return { path: path, hit: f.id }; path.push(n); cur = n; if (h.t === 'pit') return { path: path, hit: null, pit: 1 }; }
    return { path: path, hit: null };
  };
  function hurt(G, f, n, src) { if (f && f.pos && E.fig(G, f.id)) T.damage(G, f, n, src && src.team !== f.team ? src : null, true); }
  function gates(G, id, to) { var ks = keys(G, function (h) { return h.ob && h.ob.t === 'gate' && h.ob.id === id; }), open = to == null ? !(ks[0] && G.hex[ks[0]].ob.open) : to; ks.forEach(function (k) { if (!open && has(G, k)) return; G.hex[k].ob.open = open ? 1 : 0; G.hex[k].t = open ? 'f' : 'o'; }); G.wv = (G.wv || 0) + 1; ev(G, { e: 'gate', ks: ks, open: open ? 1 : 0 }); }
  function burnWebs(G, k) { keys(G, function (h, x) { return h.web && E.dist(x, k) <= 2; }).forEach(function (x) { delete G.hex[x].web; }); }
  function flip(G) { G.flip = G.flip ? 0 : 1; ev(G, { e: 'flip' }); }
  function water(G, n) { G.water = Math.max(0, Math.min(3, (G.water || 0) + n)); ev(G, { e: 'water', n: G.water, d: n }); }
  W.use = function (G, f, k) {
    init(); if (W.uses(G, f).indexOf(k) < 0) throw new Error('nothing to use there');
    var h = G.hex[k], o = h.ob, d = dirOf(f.pos, k); if (G.act) G.act.usedOb = 1; G.nu = (G.nu || 0) + 1;
    ev(G, { e: 'use', id: f.id, k: k, o: o.t });
    switch (o.t) {
      case 'candle': o.lit = 4; burnWebs(G, k); ev(G, { e: 'light', k: k }); break;
      case 'lever': o.on = o.on ? 0 : 1; if (o.link) gates(G, o.link); if (o.water) { water(G, o.water); o.cool = 3; } if (o.flip) { flip(G); o.cool = 2; } break;
      case 'barrel': {
        var r = W.rollPath(G, f.pos, k), end = r.path.length ? r.path[r.path.length - 1] : k; delete h.ob; h.t = 'f'; ev(G, { e: 'roll', k: k, path: [k].concat(r.path), hit: r.hit });
        if (!r.pit && G.hex[end].t === 'f' && !has(G, end) && !G.hex[end].ex && !G.hex[end].tr) G.hex[end].t = 'diff';
        if (r.hit) hurt(G, E.fig(G, r.hit), 3 + Math.floor(G.L / 3), f); break;
      }
      case 'shelf': {
        var n = E.nb(k)[d], hn = G.hex[n], t = hn && E.figAt(G, n); delete h.ob; h.t = 'diff'; G.wv = (G.wv || 0) + 1; ev(G, { e: 'topple', k: k, to: hn ? n : null });
        if (hn && hn.t === 'f' && E.seen(G, n) && !hn.ex && !hn.tr && !hn.ob) hn.t = 'diff'; if (t) hurt(G, t, 3 + Math.floor(G.L / 3), f); break;
      }
      case 'bell': {
        o.cool = 3; G.calls = (G.calls || 0) + 1; ev(G, { e: 'bell', k: k });
        G.figs.filter(function (m) { return m.team === 'm' && m.pos && m.kind !== 'obj' && E.dist(m.pos, k) <= 2; }).forEach(function (m) { T.addCond(G, m, 'stn'); }); break;
      }
      case 'cage': {
        o.open = 1; h.t = 'f'; G.freed = (G.freed || 0) + 1; var type = o.m === 'ghoul' ? 'waxchild' : 'cagehound'; ally(G, type, k, f); break;
      }
      case 'altar': o.used = 1; E.liveHeroes(G).filter(function (x) { return x.pos && E.dist(x.pos, k) <= 3; }).forEach(function (x) { T.healFig(G, x, 3, x); }); break;
      case 'plank': cut(G, k, f); break;
    }
    W.fire(G, 'use', G.nu);
  };
  function cut(G, k, src) { var h = G.hex[k], t = E.figAt(G, k); h.t = 'pit'; delete h.ob; delete h.web; h.coin = 0; ev(G, { e: 'cut', k: k }); if (t) W.fall(G, t, k, src && src.team !== t.team ? src : null); }
  // somebody who fights for the party: acts just before the hero who called them
  function ally(G, type, k, owner) {
    var s = D.SUMMON[type], o = owner || E.liveHeroes(G)[0], spot = near(G, k); if (!s || !spot || !o) return;
    var hp = s.hp + (s.hpL || 0) * G.L, f = { id: 's' + (G.uid++), kind: 'sum', team: 'h', type: type, owner: o.id, guest: 1, pos: spot, hp: hp, max: hp, cond: {}, rnd: {} };
    G.figs.push(f); ev(G, { e: 'summon', id: f.id, owner: o.id, k: spot, f: E.clone(f) });
  }
  W.ally = ally;
  function foe(G, type, elite, k) {
    var spot = near(G, k); if (!spot) return null; T.spawn(G, { k: spot, L: { m: type }, elite: !!elite });
    var f = G.figs[G.figs.length - 1]; f.summoned = 1; ev(G, { e: 'spawn', id: f.id, f: E.clone(f), reinf: 1 }); if (G.phase === 'turns') T.lateJoin(G, type, f); return f;
  }

  // ---------- walking ----------
  W.enter = function (G, f, k) { var h = G.hex[k]; if (h.ob && h.ob.t === 'note' && !h.ob.read && f.kind === 'hero') { h.ob.read = 1; f.sxp += 1; ev(G, { e: 'note', id: f.id, n: h.ob.id }); ev(G, { e: 'xp', id: f.id, n: 1 }); } };
  W.door = function (G) { G.nd = (G.nd || 0) + 1; W.fire(G, 'door', G.nd); };
  // the end of a figure's turn (before its short conditions run out)
  W.turnEnd = function (G, f) { if (!f.pos) return; var h = G.hex[f.pos]; if (h && h.web && !light(f, G) && f.type !== 'spider') { delete h.web; ev(G, { e: 'web', id: f.id }); T.addCond(G, f, 'imm'); } };

  // ---------- the end of the round ----------
  W.roundEnd = function (G) {
    init(); var s = sc(G), r = s.reg, all = keys(G, function () { return true; });
    // current
    var riders = G.figs.filter(function (f) { return f.pos && f.kind !== 'obj' && G.hex[f.pos].cur != null && !DROWNED[f.type] && !light(f, G); }), trail = {};
    if (riders.length) {
      riders.forEach(function (f) { trail[f.id] = [f.pos]; });
      for (var st = 0; st < 2; st++) { var moved = {}, again = true; while (again) { again = false; riders.forEach(function (f) { if (moved[f.id] || f.gone || !E.fig(G, f.id) || f.exh || !f.pos) return; var d = W.curDir(G, f.pos); if (d == null) return; var n = E.nb(f.pos)[d], h = G.hex[n]; if (!h || !E.seen(G, n) || h.t === 'o' || h.t === 'door' || has(G, n)) return; moved[f.id] = again = true; if (h.t === 'pit') { W.fall(G, f, n, null); return; } f.pos = n; trail[f.id].push(n); }); } }
      riders.forEach(function (f) { if (trail[f.id].length > 1 && E.fig(G, f.id) && f.pos) { ev(G, { e: 'carry', id: f.id, path: trail[f.id] }); if (f.kind === 'hero') W.enter(G, f, f.pos); } });
    }
    // water
    if (s.water != null) {
      if (G.round % (s.rise || 2) === 0 && G.water < 3) water(G, 1);
      G.figs.filter(function (f) { return f.pos && f.kind !== 'obj' && W.wet(G, G.hex[f.pos]) && !DROWNED[f.type] && !light(f, G); }).forEach(function (f) { ev(G, { e: 'cold', id: f.id }); T.damage(G, f, 1, null, true); });
    }
    // cages, bells, candles, levers
    all.forEach(function (k) {
      var h = G.hex[k], o = h.ob; if (!o) return;
      if (o.t === 'cage' && !o.open && E.seen(G, k) && G.round >= (o.at || 4) + (o.late || 0)) { o.open = 1; h.t = 'f'; G.burst = (G.burst || 0) + 1; ev(G, { e: 'burst', k: k }); foe(G, o.m || 'hound', false, k); }
      if (o.cool > 0) o.cool--;
    });
    var out = all.filter(function (k) { var o = G.hex[k].ob; if (!o || o.t !== 'candle' || !(o.lit > 0) || o.lit >= 99 || !E.seen(G, k)) return false; return --o.lit === 0; }); if (out.length) ev(G, { e: 'snuff', ks: out });
    for (; G.calls > 0; G.calls--) { var types = []; G.place.forEach(function (p) { if (p.L && p.L.m && !p.L.prey && types.indexOf(p.L.m) < 0) types.push(p.L.m); }); var hs = E.liveHeroes(G).filter(function (f) { return f.pos; }); if (!types.length || !hs.length) continue; var spots = all.filter(function (k) { return free(G, k) && !G.hex[k].ex; }).map(function (k) { return { k: k, d: Math.min.apply(null, hs.map(function (f) { return E.dist(k, f.pos); })) }; }).sort(function (a, b) { return b.d - a.d || (a.k < b.k ? -1 : 1); }); if (spots[0]) foe(G, types[G.round % types.length], false, spots[0].k); }
    // the floor goes, from the outside in
    if (s.crumble && !(G.flags || {}).sign && G.round >= ((G.flags || {}).chair ? 6 : 2)) {   // the Abbot holds the door for four rounds more; a signed bargain holds the floor
      var gone = []; for (var c = 0; c < s.crumble; c++) { var k1 = crumbleOne(G); if (!k1) break; gone.push(k1); } if (gone.length) ev(G, { e: 'crumble', ks: gone });
    }
  };
  function floorOf(G) { return keys(G, function (h, k) { return E.seen(G, k) && h.t !== 'pit'; }); }
  function whole(G, ks) { var S = {}; ks.forEach(function (k) { S[k] = 1; }); var q = [ks[0]], n = 0; delete S[ks[0]]; while (q.length) { n++; E.nb(q.pop()).forEach(function (x) { if (S[x]) { delete S[x]; q.push(x); } }); } return n === ks.length; }
  function crumbleOne(G) {
    var fl = floorOf(G); if (fl.length <= 24) return null; var x = 0, y = 0; fl.forEach(function (k) { var p = E.P(k); x += p[0] + p[1] / 2; y += p[1]; }); x /= fl.length; y /= fl.length;
    var c = fl.filter(function (k) { var h = G.hex[k]; return h.t !== 'o' && h.t !== 'door' && !h.ob && !h.ex && !h.tr && !h.mark && !has(G, k) && E.nb(k).some(function (n) { return !G.hex[n] || G.hex[n].t === 'pit'; }) && !W.lit(G, k); });
    c.sort(function (a, b) { var A = E.P(a), B = E.P(b), da = Math.hypot(A[0] + A[1] / 2 - x, (A[1] - y) * 0.87), db = Math.hypot(B[0] + B[1] / 2 - x, (B[1] - y) * 0.87); return db - da || (a < b ? -1 : 1); });
    var was = whole(G, fl); for (var i = 0; i < c.length; i++) if (!was || whole(G, fl.filter(function (k) { return k !== c[i]; }))) { var h = G.hex[c[i]]; h.t = 'pit'; h.coin = 0; return c[i]; }
    return null;
  }

  // ---------- goals ----------
  W.reached = function (G, gl) {
    if (gl.t === 'light') return keys(G, function (h) { return h.ob && h.ob.t === 'candle' && h.ob.lit > 0; }).length >= gl.n;
    if (gl.t === 'free') return (G.freed || 0) >= gl.n;
    if (gl.t === 'hunt') return !!G.preyDown;
    return false;
  };
  W.lost = function (G, gl) { if (gl.t !== 'free' || (G.freed || 0) >= gl.n) return false; return (G.freed || 0) + keys(G, function (h) { return h.ob && h.ob.t === 'cage' && !h.ob.open; }).length < gl.n; };
  W.prog = function (G, gl) { return gl.t === 'light' ? keys(G, function (h) { return h.ob && h.ob.t === 'candle' && h.ob.lit > 0; }).length : gl.t === 'free' ? G.freed || 0 : 0; };

  // ---------- surprises: noted when they are due, played out between two turns ----------
  W.fire = function (G, on, n) {
    (sc(G).ev || []).forEach(function (x, i) { if (!G.evd || G.evd[i] || x.on !== on) return; if (on === 'bosshp' ? n > x.n : n < x.n) return; G.evd[i] = 1; (G.evq = G.evq || []).push(i); });
  };
  // a hex that will give way or be buried in a surprise still to come: it shows cracks from the start, nobody is hit out of the blue
  W.cracked = function (G, k) { var m = (G.hex[k] || {}).mark; return !!m && (sc(G).ev || []).some(function (x, i) { return !(G.evd || {})[i] && (x.do || []).some(function (a) { return (a[0] === 'pit' || a[0] === 'rubble') && a[1] === m; }); }); };
  W.flush = function (G) {
    init(); if (!G.evq || !G.evq.length || G.done) return;
    G.evq.splice(0).forEach(function (i) {
      var x = sc(G).ev[i], acts = x.do || []; ev(G, { e: 'twist', i: i, say: x.say });
      acts.forEach(function (a) {
        var spots = function (m) { return keys(G, function (h) { return h.mark === m; }); };
        switch (a[0]) {
          case 'spawn': { var z = spots(a[3])[0]; if (!z || !E.seen(G, z)) { var hs = E.liveHeroes(G).filter(function (f) { return f.pos; }); z = keys(G, function (h, k) { return free(G, k); }).sort(function (p, q) { var d = function (k) { return Math.min.apply(null, hs.map(function (f) { return E.dist(k, f.pos); })); }; return d(q) - d(p); })[0]; } if (z) foe(G, a[1], a[2] === 'e', z); break; }
          case 'ally': { var y = spots(a[2])[0]; if (y) ally(G, a[1] === 'hobb' ? 'hobbf' : a[1], y); break; }
          case 'gate': gates(G, a[1], 1); break;
          case 'water': water(G, a[1]); break;
          case 'snuff': { var ks = keys(G, function (h) { return h.ob && h.ob.t === 'candle' && h.ob.lit > 0 && h.ob.lit < 99; }); ks.forEach(function (k) { G.hex[k].ob.lit = 0; }); ev(G, { e: 'snuff', ks: ks }); break; }
          case 'wake': G.figs.filter(function (f) { return f.asleep; }).slice(0, a[1] || 99).forEach(function (f) { W.wake(G, f); }); break;
          case 'goal': G.goal = a[1]; break;
          case 'pit': spots(a[1]).forEach(function (k) { cut(G, k, null); }); break;
          case 'rubble': spots(a[1]).forEach(function (k) { var h = G.hex[k], t = E.figAt(G, k); if (h.t === 'f') h.t = 'diff'; if (t) { ev(G, { e: 'rock', id: t.id, k: k }); hurt(G, t, 2, null); } }); break;
          case 'flip': flip(G); break;
          case 'heal': E.liveHeroes(G).forEach(function (f) { T.healFig(G, f, a[1], f); }); break;
        }
      });
    });
  };
  g.WDR = W;
})(typeof window !== 'undefined' ? window : globalThis);
