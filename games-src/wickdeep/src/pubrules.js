// The rule engine of the road (src/pub.js): one table per adventure, `rules: [{ on, if, do, every, say }]`, read here. No DOM. Loads after craft.js, before engine.js, which calls it in one-line hooks.
// Adventures without `pub` behave as if this file were not there. State lives in G.pr (JSON): fired rules, broken things, opened chests.
(function (g) {
  'use strict';
  var D = g.WDD, W = g.WDR, X = g.WDX, R = W.pub = {}, E, T;
  function sc(G) { return D.SCEN[G.sc] || {}; }
  function on(G) { if (!E) { E = g.WD; T = E._t; } return !!sc(G).pub; }
  function keys(G, f) { return Object.keys(G.hex).filter(function (k) { return f(G.hex[k], k); }); }
  function rc(k) { var p = E.P(k); return [p[1], p[0] + (p[1] - (p[1] & 1)) / 2]; }   // row and column on the drawn map
  function reading(a, b) { var A = rc(a), B = rc(b); return A[0] - B[0] || A[1] - B[1]; }
  function foe(f) { return f.team === 'm' && f.kind !== 'obj' && f.pos; }
  function base(kind) { return (D.MON[kind] || {}).of || kind; }
  function free(G, k) { var h = G.hex[k]; return h && E.seen(G, k) && h.t === 'f' && !h.tr && !h.ex && !E.figAt(G, k); }
  function near(G, k) { var c = keys(G, function (h, x) { return free(G, x); }); c.sort(function (a, b) { return far(G, a, k) - far(G, b, k) || reading(a, b); }); return c[0] || null; }
  function far(G, a, k) { return E.rdist(G, k, a) * 100 + E.dist(a, k); }   // counted round the walls; no way there: as the crow flies, last
  function rooms(G, n) { return (G.rm || {})[n] || []; }
  function inRoom(G, f, n) { return !!f.pos && rooms(G, n).indexOf(G.hex[f.pos].room) >= 0; }
  function things(G, tag) { return G.figs.filter(function (f) { return f.kind === 'obj' && (!tag || f.tag === tag); }); }

  // 'bandit 3n+1e / 5n+1e / 2n+4e; rat 1n' -> [{ m, e }] for this party
  R.foes = function (text, np) {
    var out = []; text.split(';').forEach(function (p) {
      var m = /^\s*(\w+)\s+(.*)$/.exec(p), c = m[2].split('/'), n = (c[Math.max(0, np - 2)] || c[0]).trim();
      n.split('+').forEach(function (x) { var y = /^(\d+)([ne])$/.exec(x.trim()); for (var i = 0; y && i < +y[1]; i++) out.push({ m: m[1], e: y[2] === 'e' }); });
    }); return out;
  };

  // ---------- set-up ----------
  R.scene = function (s) {   // the letters every map may use without saying so
    if (!s.pub) return s; var L = { A: { mark: 'A' }, B: { mark: 'B' }, C: { mark: 'C' }, E: { mark: 'E' } };
    'abcde'.split('').forEach(function (c) { if (s.foes[c]) L[c] = { spot: c }; }); return Object.assign({}, s, { legend: Object.assign(L, s.legend) });
  };
  R.hex = function (h, L) { ['spot', 'rm', 'me', 'fan', 'tc2', 'lot', 'once'].forEach(function (p) { if (L[p] != null) h[p] = L[p]; }); if (L.tr) h.tr = L.tr; };
  R.setup = function (G, looted) {
    if (!on(G)) return; var s = sc(G); G.pr = { f: {}, gone: {}, at: {}, killed: {}, chests: [], looked: [], pulled: [], goods: 0 }; G.rm = {};
    if (s.gate) G.starts.forEach(function (k) { G.hex[k].ex = 1; });   // the way in is the way out
    if (s.cross) { keys(G, function (h) { return h.mark === s.cross.from; }).forEach(function (k) { G.hex[k].gap = 1; }); keys(G, function (h) { return h.mark === s.cross.to; }).forEach(function (k) { G.hex[k].gap = 2; }); }
    if (s.zones) { G.walled = 1;   // printed plans: walls run along the sides of spaces, so each space names its room (1, 2, ...) instead of flooding
      keys(G, function (h) { return h.t !== 'door'; }).forEach(function (k) { var p = rc(k), z = +s.zones[p[0]][p[1]]; G.hex[k].room = z - 1; G.hex[k].rm = z; G.rooms = Math.max(G.rooms, z); });
      keys(G, function (h) { return h.t === 'door'; }).forEach(function (k) { var rs = []; E.nb(k).forEach(function (y) { var h = G.hex[y]; if (h && h.t !== 'door' && rs.indexOf(h.room) < 0) rs.push(h.room); }); G.hex[k].rooms = rs; });
      G.place.forEach(function (p) { p.L = Object.assign({ born: G.hex[p.k].rm }, p.L); });
    }
    var no = function (c) { return (s.roomOf || {})[c] || 'abcde'.indexOf(c) + 1; }, add = function (n, r) { var a = G.rm[n] = G.rm[n] || []; if (a.indexOf(r) < 0) a.push(r); };
    keys(G, function (h) { return h.rm || h.spot; }).forEach(function (k) { var h = G.hex[k]; add(h.rm || no(h.spot), h.room); });
    Object.keys(s.foes).forEach(function (c) {
      var at = keys(G, function (h) { return h.spot === c; }).sort(reading);
      if (at.length) R.foes(s.foes[c], G.np).forEach(function (x, i) { G.place.push({ k: at[i], L: { m: x.m, born: no(c) }, elite: x.e }); });
    });
    G.place.forEach(function (p) { if (!p.L.born) p.L = Object.assign({ born: G.hex[p.k].rm || G.hex[p.k].room + 1 }, p.L); });   // the room it belongs to
    G.place.forEach(function (p) { var o = p.L.obj; if (o && typeof o.hp === 'function') p.L = Object.assign({}, p.L, { obj: Object.assign({}, o, { hp: o.hp(G.L, G.np), set: 1 }) }); });   // a number from the start: a saved game and an undo go through JSON, which drops functions
    keys(G, function (h) { return h.spot || h.rm; }).forEach(function (k) { delete G.hex[k].spot; delete G.hex[k].rm; });
    if (s.toll) keys(G, function (h) { return h.t === 'door' && h.rooms.some(function (r) { return rooms(G, s.toll).indexOf(r) >= 0; }); }).forEach(function (k) { G.hex[k].cost = 4; });
    if (s.sand) keys(G, function (h, k) { return rc(k)[0] <= s.sand; }).forEach(function (k) { G.hex[k].sand = 1; });   // half the map; which half is ours
    (looted || []).forEach(function (n) { keys(G, function (h) { return h.once && n === G.sc + h.lot; }).forEach(function (k) { delete G.hex[k].lot; }); keys(G, function (h) { return h.tr === n; }).forEach(function (k) { G.hex[k].tr = 0; }); });
  };
  R.seat = function (G) {   // 23: the Bellringer stands in the ring, the others in the stands; half the fans shout for each side
    var s = sc(G); if (on(G) && s.cross) { [1, 2].forEach(function (n) { keys(G, function (h) { return h.gap === n; }).forEach(function (k) { T.reveal(G, G.hex[k].room); }); }); }   // no door between the two: both are set up at once
    if (!on(G) || !s.arena) return; var at = keys(G, function (h) { return h.me; })[0], st = G.starts.slice(), F = keys(G, function (h) { return h.fan; }).sort(reading), hp = Math.max(1, 2 * (G.np - 1)), side = F.map(function (k, i) { return i % 2; });
    for (var i = side.length - 1; i > 0; i--) { var j = Math.floor(E.rnd(G) * (i + 1)), t = side[i]; side[i] = side[j]; side[j] = t; }
    E.heroes(G).forEach(function (h) { h.pos = h.cls === 'ringer' ? at : st.shift(); }); delete G.hex[at].me; F.forEach(function (k, n) { delete G.hex[k].fan; var f = { id: 'o' + (G.uid++), kind: 'obj', type: 'obj', tag: 'fan', pos: k, hp: hp, max: hp, cond: {}, rnd: {} }; f.team = side[n] ? 'h' : 'm'; f.name = side[n] ? 'Your fan' : 'Their fan'; G.figs.push(f); });
  };
  R.order = function (G, list) { return on(G) ? list.sort(function (a, b) { return (b.elite ? 1 : 0) - (a.elite ? 1 : 0); }) : list; };   // when figures run short, the elites come first
  R.full = function (G, kind) { if (!on(G) || !D.MON[kind]) return false; var b = base(kind); return G.figs.filter(function (f) { return f.kind === 'mon' && base(f.type) === b; }).length >= D.MON[b].cnt; };
  R.deck = function (G, kind) { return (sc(G).deck || {})[kind] || D.MON[kind].deck; };
  R.thing = function (G, L, f) { if (!L.obj.set) return f; f.hp = f.max = L.obj.hp; f.tag = L.obj.tag; ['melee', 'hides', 'ours', 'bang'].forEach(function (p) { if (L.obj[p]) f[p] = L.obj[p]; }); (sc(G).pairs || []).forEach(function (p) { p = p.split(' ').map(function (x) { x = x.split(','); return E.K(x[1] - (x[0] - (x[0] & 1)) / 2, +x[0]); }); if (p[0] === f.pos) f.pos2 = p[1]; }); if (f.ours) f.team = 'h'; f.rm = G.hex[f.pos].room; return f; };

  // ---------- damage ----------
  // what of n damage really counts
  R.cut = function (G, t, n) {
    if (!on(G) || n <= 0) return n; if (t.tag === 'fan') { if (t.team === 'm' && n >= t.hp) { turn(G, t, 'h'); return 0; } return t.team === 'm' ? n : 0; } var s = sc(G), w = (s.ward || {})[t.type];
    if (w && t.kind === 'boss' && (G.figs.some(function (f) { return f.type === w && f.pos; }) || keys(G, function (h) { return h.t === 'door' && !h.open; }).length)) { T.ev(G, { e: 'warded', id: t.id }); return 0; }
    if ((s.hard || {})[t.type] && !G.falls) return Math.min(n, t.hp - 1); return n;
  };
  R.hurt = function (G, t, n, src, by) {   // somebody was hurt: the fans see it, the Engine drinks it. by = the id of who did it, when that one has left the board
    by = by || src && src.id; if (on(G) && G.pr.burst && G.pr.burst[by] && t.hp <= n && t.kind !== 'obj') (G.pr.imps = G.pr.imps || []).push(t.pos);   // 16: dead of a burst, an elite hush comes where he stood
    var a = on(G) && sc(G).arena && src && src.team !== t.team && t.kind !== 'obj', b = a && nearFan(G, t.team === 'm' ? src.pos : t.pos); if (b && (t.cls === 'ringer' && src.team === 'm' || t.team === 'm' && src.kind === 'hero' && src.cls !== 'ringer')) turn(G, b, 'm');
    if (!on(G) || !sc(G).drink || t.kind === 'boss' || t.kind === 'obj') return;
    G.figs.forEach(function (b) { if (b.kind !== 'boss' || !b.pos) return; var h = Math.min(n, b.max - b.hp); if (h > 0) { b.hp += h; T.ev(G, { e: 'heal', id: b.id, n: h, drink: 1 }); } });
  };
  // the hero who may lose cards for a ward lamp: the one with most cards left
  R.saver = function (G, t) { if (!t.ours) return null; return E.liveHeroes(G).filter(function (h) { return h.hand.length >= 1 || h.disc.length >= 2; }).sort(function (a, b) { return b.hand.length + b.disc.length - a.hand.length - a.disc.length; })[0] || null; };
  R.died = function (G, t, k) {   // after it has left the board
    if (!on(G)) return; var P = G.pr;
    if (t.kind === 'obj') { P.gone[t.tag] = (P.gone[t.tag] || 0) + 1; P.at[t.tag] = P.at.last = k; if (t.hides) G.hex[k].tr = t.hides; if (t.bang) beside(G, t).forEach(function (f) { if (f.pos) T.damage(G, f, t.bang, null); }); return; }
    if (t.kind !== 'mon' && t.kind !== 'boss') return; var b = base(t.type); P.killed[b] = (P.killed[b] || 0) + 1; P.at[t.type] = k;
    var lv = (D.MON[t.type] || {}).leaves; if (lv) put(G, lv, t.elite, k); if ((D.MON[t.type] || {}).imps) (P.burst = P.burst || {})[t.id] = 1;
  };
  function beside(G, t) { return G.figs.filter(function (f) { return f !== t && f.pos && f.kind !== 'obj' && [t.pos, t.pos2].some(function (k) { return k && E.dist(f.pos, k, G) === 1; }); }); }   // figures next to a thing (things are no figures)
  // ---------- the ring (23): fans in a row between the fight and the stands. Red fans (team m) can be struck or healed, 2 x (heroes - 1) turns one; blue ones (team h) are left alone by everybody
  function fans(G, team) { return G.figs.filter(function (f) { return f.tag === 'fan' && f.team === team; }); }
  function turn(G, f, team) { f.team = team; f.hp = f.max; f.name = team === 'h' ? 'Your fan' : 'Their fan'; T.ev(G, { e: 'twist', say: team === 'h' ? 'One more shouts for the Bellringer.' : 'A fan turns his coat.' }); }
  function nearFan(G, at) { var l = fans(G, 'h').sort(function (a, b) { return E.dist(a.pos, at) - E.dist(b.pos, at) || reading(a.pos, b.pos); }); return l[0]; }
  R.cheer = function (G, att) { if (!on(G) || !sc(G).arena) return 0; var d = fans(G, 'h').length - fans(G, 'm').length, mine = att.cls === 'ringer' || att.owner && (E.fig(G, att.owner) || {}).cls === 'ringer'; return d > 0 && mine || d < 0 && att.team === 'm' ? Math.ceil(Math.abs(d) / 2) : 0; };
  R.apart = function (G, k, f) { if (!on(G)) return false; if (G.hex[k].out) return true; if (sc(G).leave != null && G.hex[k].ex) return f.kind !== 'hero' || G.pr.f[sc(G).leave] == null; if (!sc(G).arena) return false; var down = rc(k)[0] >= sc(G).arena, from = f.pos && rc(f.pos)[0] >= sc(G).arena; return down !== !!from; };   // nobody climbs over the fans
  R.struck = function (G, att, t) { if (on(G) && (sc(G).thorns || {})[t.tag]) T.damage(G, att, 1 + Math.ceil(G.L / 2), null); };
  // a trap in words, everything it does: '3 damage and Poison', 'Poison and Wound'
  R.trap = function (G, h) { var n = trapDmg(h, G), l = [h.tc, h.tc2].filter(Boolean).map(function (c) { return D.COND_NAME[c]; }); if (n || !l.length) l.unshift(n + ' damage'); return l.length > 2 ? l[0] + ', ' + l[1] + ' and ' + l[2] : l.join(' and '); };
  function trapDmg(h, G) { return h.td != null ? h.td : D.trapDmg(G.L); }
  R.blast = function (G, id, k, n) {
    var two = (G.hex[k] || {}).tc2, hit = two && E.fig(G, id); if (two) { delete G.hex[k].tc2; if (hit) T.addCond(G, hit, two); }   // a trap with two conditions
    if (!on(G) || !sc(G).blast || !n || rooms(G, sc(G).blast).indexOf(G.hex[k].room) < 0) return; G.figs.filter(function (f) { return f.id !== id && f.pos && f.kind !== 'obj' && E.dist(f.pos, k, G) === 1; }).forEach(function (f) { T.damage(G, f, n, null); }); };
  function spring(G, f, k) { var h = G.hex[k], n = trapDmg(h, G), tc = h.tc; T.ev(G, { e: 'trap', id: f.id, k: k, v: n, c: tc }); h.t = 'f'; delete h.td; delete h.tc; delete h.mark; if (tc) T.addCond(G, f, tc); if (n) T.damage(G, f, n, null); R.blast(G, f.id, k, n); }
  var stepped = X.stepped; X.stepped = function (G, f, k) {   // rooms where every step hurts
    stepped.apply(X, arguments); if (!on(G) || f.kind !== 'hero' || !E.fig(G, f.id) || f.exh) return; if (sc(G).leave != null && G.hex[k].ex) { f.away = 1; T.exhaust(G, f, 'away'); return; }   // out, one by one: gone from the map and safe
    var s = sc(G).steps, p = s && s(Q(G)); if (p && p.dmg && rooms(G, p.room).indexOf(G.hex[k].room) >= 0) T.damage(G, f, p.dmg, null);
  };

  // ---------- chests, crates, levers ----------
  R.chest = function (G, f, no) {
    var c = D.CHEST[no] || {}; G.pr.chests.push(no);
    if (c.xp) f.sxp += c.xp; if (c.gold) { G.trGold = G.trGold || {}; G.trGold[f.id] = (G.trGold[f.id] || 0) + c.gold; } if (c.item) (G.trItems = G.trItems || []).push({ id: f.id, item: c.item }); if (c.check) f.check = (f.check || 0) + c.check;
    T.ev(G, { e: 'treasure', id: f.id, k: f.pos, t: c, no: no }); if (c.coins) { f.coins += c.coins; T.ev(G, { e: 'coin', id: f.id, n: c.coins, k: f.pos }); } if (c.cond) T.addCond(G, f, c.cond); if (c.dmg) T.damage(G, f, c.dmg, null);
  };
  D.OB_NAME.crate = 'Crate'; D.OB_USE.crate = 'Look inside';
  // a lettered space (20): floor that is looted like a coin. `once`: the thing in it is the party's for good, so the campaign writes it down with the numbered chests
  R.lot = function (G, f, k) { var h = G.hex[k], id = h.lot; delete h.lot; G.pr.looked.push(id); G.pr.at[id] = k; if (h.once) G.pr.chests.push(G.sc + id); T.ev(G, { e: 'use', id: f.id, k: k, o: 'crate' }); };
  function pull(G, o) { o.cool = 99; G.pr.pulled.push(o.id); }
  var usable = W.usable; W.usable = function (G, k) { var o = (G.hex[k] || {}).ob; return !(o && o.stand) && usable(G, k); };
  var use = W.use; W.use = function (G, f, k) { var o = (G.hex[k] || {}).ob; use(G, f, k); if (on(G) && o && o.t === 'lever' && o.id) pull(G, o); };
  // a lever to stand on (11): it goes down when a hero ends a turn there
  var turnEnd = W.turnEnd; W.turnEnd = function (G, f) { turnEnd(G, f); var o = on(G) && f.kind === 'hero' && f.pos && G.hex[f.pos].ob; if (o && o.stand && !o.cool) { T.ev(G, { e: 'use', id: f.id, k: f.pos, o: 'lever' }); pull(G, o); } };
  var placed = W.placed; W.placed = function (G, f, L) { placed(G, f, L); if (L && L.mark) f.mk = L.mark; };   // the one printed at a letter

  // ---------- foes that arrive ----------
  function put(G, kind, elite, at) {
    if (R.full(G, kind)) return null; var k = at && free(G, at) ? at : near(G, at); if (!k) return null;
    T.spawn(G, { k: k, L: { m: kind }, elite: !!elite }); var f = G.figs[G.figs.length - 1]; T.ev(G, { e: 'spawn', id: f.id, f: E.clone(f), reinf: 1 }); if (G.phase === 'turns') T.lateJoin(G, kind, f); return f;
  }
  function gone(G, f) { G.nocoin2 = 1; T.kill(G, f, null); delete G.nocoin2; }   // turned into something else: no coin
  function step(G, f, dir) {   // one hex down the map, straight if it can. A printed board is turned a quarter: its down is our left
    if (sc(G).printed) { var p = E.P(f.pos), l = E.K(p[0] - dir, p[1]), x = G.hex[l]; if (x && !x.ex && E.seen(G, l) && E.stand(x) && x.t !== 'door' && !E.figAt(G, l) && E.dist(f.pos, l, G) === 1) T.walk(G, f, [l], {}); return; }
    var c = rc(f.pos), n = E.nb(f.pos, G).filter(function (k) { var h = G.hex[k]; return h && rc(k)[0] === c[0] + dir && E.seen(G, k) && E.stand(h) && !(h.t === 'door' && !h.open) && !E.figAt(G, k); });
    n.sort(function (a, b) { return Math.abs(rc(a)[1] - c[1]) - Math.abs(rc(b)[1] - c[1]); }); if (n[0]) T.walk(G, f, [n[0]], {});
  }

  // ---------- what the rules may ask and do ----------
  function Q(G) {
    var P = G.pr, q = {
      C: G.np, L: G.L, round: G.round,
      open: function (n) { return rooms(G, n).some(function (r) { return G.rev[r]; }); }, fired: function (i) { return P.f[i] != null; }, now: function (i) { return P.f[i] === G.round; }, since: function (i) { return P.f[i] == null ? -1 : G.round - P.f[i]; },
      gone: function (t) { return P.gone[t] || 0; }, left: function (t) { return things(G, t).length + (G.place.filter(function (p) { return p.L.obj && (!t || p.L.obj.tag === t) && !G.rev[G.hex[p.k].room]; }).length); },
      leftIn: function (t, n) { return things(G, t).filter(function (f) { return rooms(G, n).indexOf(f.rm) >= 0; }).length; },
      foes: function (k) { return G.figs.filter(function (f) { return foe(f) && (!k || f.type === k); }).length; },
      foesIn: function (k, n, born) { return G.figs.filter(function (f) { return foe(f) && f.type === k && (born ? f.born === n : inRoom(G, f, n)); }).length; },
      killed: function (k) { return P.killed[k] || 0; }, clear: function () { return !q.foes() && keys(G, function (h) { return h.t === 'door' && !h.open; }).length === 0; },
      out: function (cls) { return E.heroes(G).some(function (h) { return h.exh && !h.away && (!cls || h.cls === cls); }); }, age: function (n) { return P.op && P.op[n] != null ? G.round - P.op[n] : -1; }, alive: function (m) { return G.figs.some(function (f) { return f.mk === m && f.pos; }); }, away: function () { return R.home(G); },
      allOut: function () { var l = E.liveHeroes(G); return l.length > 0 && l.every(function (h) { return h.pos && G.hex[h.pos].ex; }); },
      whole: function (k) { return G.figs.some(function (f) { return f.type === k && f.hp >= f.max; }); }, pulled: function (t) { return P.pulled.indexOf(t) >= 0; }, looked: function (t) { return P.looked.indexOf(t) >= 0; },
      opened: function (n) { return P.chests.indexOf(n) >= 0; }, chests: function () { return P.chests.length; }, found: function (n) { return P.chests.filter(function (x) { return x === n; }).length; }, goods: function () { return P.goods; },
      good: function () { P.goods++; }, item: function (id) { (G.trItems = G.trItems || []).push({ id: G.cur || E.heroes(G)[0].id, item: id }); },
      wound: function (k, n) { G.figs.filter(function (f) { return f.type === k && f.pos; }).forEach(function (f) { T.damage(G, f, n, null, true); }); },
      place: function (text, at) {
        var m = at[0] === '@' ? G.figs.filter(function (f) { return f.mk === at.slice(1) && f.pos; }).map(function (f) { return f.pos; }) : at[0] === '#' ? (P.at[at.slice(1)] ? [P.at[at.slice(1)]] : G.figs.filter(function (f) { return f.type === at.slice(1) && f.pos; }).map(function (f) { return f.pos; })) : keys(G, function (h) { return h.mark === at && h.t !== 'trap'; }).sort(reading); if (!m.length) return;
        R.foes(text, G.np).sort(function (a, b) { return (b.e ? 1 : 0) - (a.e ? 1 : 0); }).forEach(function (x, i) { put(G, x.m, x.e, m[i % m.length]); });
      },
      each: function (text, at) { keys(G, function (h) { return h.mark === at; }).sort(reading).forEach(function (k) { R.foes(text, G.np).forEach(function (x) { put(G, x.m, x.e, k); }); }); },   // one lot at every space with that letter
      fans: function (n) { fans(G, 'h').sort(function (a, b) { return reading(a.pos, b.pos); }).slice(n).forEach(function (f) { turn(G, f, 'm'); }); },   // only n go on shouting for the Bellringer
      besideThings: function (t, text) { things(G, t).forEach(function (o) { R.foes(text, G.np).forEach(function (x) { put(G, x.m, x.e, o.pos); }); }); },
      openRoom: function (n) { var r = rooms(G, n); keys(G, function (h) { return h.t === 'door' && !h.open && h.rooms.some(function (x) { return r.indexOf(x) >= 0; }); }).forEach(function (k) { var d = G.hex[k]; delete d.lock; d.open = true; G.dopen = null; T.ev(G, { e: 'door', k: k, self: 1 }); d.rooms.forEach(function (x) { T.reveal(G, x); }); }); },
      trapsDown: function (m) {
        var from = keys(G, function (h) { return h.t === 'trap' && h.mark === m; }), to = [];
        from.forEach(function (k) { var c = rc(k), col = keys(G, function (h, x) { return h.room === G.hex[k].room && rc(x)[sc(G).printed ? 0 : 1] === c[sc(G).printed ? 0 : 1] && (h.t === 'f' && !h.ob || h.t === 'trap' && h.mark === m); }).sort(reading), i = col.indexOf(k), n = col.length; to.push(col[(i + (sc(G).printed ? n - 1 : 1)) % n]); }); moveTraps(G, m, from, to);
      },
      trapsSeek: function (m) {
        var hs = E.liveHeroes(G).filter(function (h) { return h.pos; }), from = keys(G, function (h) { return h.t === 'trap' && h.mark === m; }), to = [], d = function (k) { return Math.min.apply(null, hs.map(function (h) { return E.dist(k, h.pos); })); }; if (!hs.length) return;
        from.forEach(function (k) { var c = E.nb(k, G).filter(function (n) { var h = G.hex[n]; return h && E.seen(G, n) && h.t === 'f' && !h.ob && to.indexOf(n) < 0 && d(n) < d(k); }).sort(function (a, b) { return d(a) - d(b) || reading(a, b); }); to.push(c[0] || k); }); moveTraps(G, m, from, to);
      },
      current: function (n) { G.figs.filter(function (f) { return f.pos && f.kind !== 'obj' && !G.hex[f.pos].ex && (!n || inRoom(G, f, n)); }).sort(function (a, b) { return n ? rc(a.pos)[1] - rc(b.pos)[1] : -reading(a.pos, b.pos); }).forEach(function (f) { if (E.fig(G, f.id) && f.pos) step(G, f, 1); }); },
      hatch: function (a, by, into) { G.figs.filter(function (f) { return f.type === a && f.pos && G.figs.some(function (o) { return o.type === by && o.pos && E.dist(o.pos, f.pos, G) === 1; }); }).forEach(function (f) { var k = f.pos, n = f.elite ? 2 : 1; gone(G, f); for (var i = 0; i < n; i++) put(G, into, true, k); }); },
      swallow: function (by, a, r, into) { G.figs.filter(function (f) { return f.type === by && f.pos; }).forEach(function (o) { var p = G.figs.filter(function (f) { return f.type === a && f.pos && E.rdist(G, o.pos, f.pos) <= r; }).sort(function (x, y) { return E.dist(x.pos, o.pos) - E.dist(y.pos, o.pos); })[0]; if (!p) return; var k = p.pos; gone(G, p); put(G, into, true, k); T.addCond(G, o, 'stn'); }); },
      become: function (a, b) { if (G.md[a] && !G.md[b]) G.md[b] = E.clone(G.md[a]); G.figs.filter(function (f) { return f.type === a; }).forEach(function (f) { var st = D.monStats(b, G.L, f.elite), lost = f.max - f.hp; f.type = b; f.max = st.hp; f.hp = Math.max(1, st.hp - lost); }); delete G.md[a]; G.order.forEach(function (o) { if (o.mt === a) o.mt = b; }); G.place.forEach(function (p) { if (p.L.m === a) p.L.m = b; }); T.ev(G, { e: 'become', a: a, b: b }); },
      collapse: function (n, dmg) {
        var ks = keys(G, function (h) { return rooms(G, n).indexOf(h.t === 'door' ? -1 : h.room) >= 0; }), hit = [], ds = keys(G, function (h) { return h.t === 'door' && h.rooms.some(function (r) { return rooms(G, n).indexOf(r) >= 0; }); }); ks = ks.concat(ds); ds.forEach(function (k) { var d = G.hex[k]; if (d.open) return; delete d.lock; d.open = true; T.ev(G, { e: 'door', k: k, self: 1 }); d.rooms.forEach(function (r) { T.reveal(G, r); }); }); G.falls = 1; G.dopen = null;
        G.figs.filter(function (f) { return f.pos && ks.indexOf(f.pos) >= 0; }).forEach(function (f) { if (f.kind === 'hero') hit.push(f); else if (f.kind !== 'obj') gone(G, f); });
        var exits = ks.some(function (k) { return G.hex[k].ex; }); ks.forEach(function (k) { var h = G.hex[k]; if (h.ex) return; if (h.rooms) h.room = h.rooms.filter(function (r) { return G.rev[r]; })[0]; h.was = h.t; h.t = 'pit'; h.out = 1; h.coin = 0; delete h.ob; });
        hit.forEach(function (f) { if (exits && G.hex[f.pos].ex) return; var c = keys(G, function (h, x) { return E.seen(G, x) && (h.t === 'f' || h.t === 'diff' || h.t === 'door' && h.open || h.ex) && h.t !== 'pit' && !E.figAt(G, x); }).sort(function (a, b) { return far(G, a, f.pos) - far(G, b, f.pos) || reading(a, b); })[0]; if (c) { var p = [f.pos, c]; f.pos = c; T.ev(G, { e: 'move', id: f.id, path: p }); } T.damage(G, f, dmg, null); });
        delete G.falls; G.wv = (G.wv || 0) + 1; T.ev(G, { e: 'cut', k: ks[0] });
      },
      sand: function (n) { E.liveHeroes(G).filter(function (h) { return h.pos && G.hex[h.pos].sand; }).forEach(function (h) { T.ev(G, { e: 'cold', id: h.id }); T.damage(G, h, n, null); }); },
      hurtAll: function (n) { if (n > 0) E.liveHeroes(G).filter(function (h) { return h.pos; }).forEach(function (h) { T.ev(G, { e: 'cold', id: h.id }); T.damage(G, h, n, null); }); }
    }; return q;
  }
  R.Q = Q;
  R.home = function (G) { return on(G) && E.heroes(G).every(function (h) { return h.away; }); };   // everybody has left the map
  function moveTraps(G, m, from, to) {
    var tr = from.map(function (k) { var h = G.hex[k], t = { td: h.td, tc: h.tc }; h.t = 'f'; delete h.mark; delete h.td; delete h.tc; return t; }), hits = [];
    to.forEach(function (k, i) { var h = G.hex[k]; if (h.t === 'trap') { k = from[i]; h = G.hex[k]; if (h.t === 'trap') return; } h.t = 'trap'; h.mark = m; if (tr[i].td != null) h.td = tr[i].td; if (tr[i].tc) h.tc = tr[i].tc; if (E.figAt(G, k)) hits.push(k); });
    T.ev(G, { e: 'traps', from: from, to: to }); hits.forEach(function (k) { var f = E.figAt(G, k); if (f && f.kind !== 'obj' && G.hex[k].t === 'trap') spring(G, f, k); });
  }

  // ---------- when the rules are read ----------
  R.run = function (G, when) {
    if (!on(G) || G.done || !G.pr) return; (G.pr.imps || []).splice(0).forEach(function (k) { put(G, 'hush', true, k); }); var s = sc(G), q = Q(G), op = G.pr.op = G.pr.op || {};
    Object.keys(G.rm).forEach(function (n) { if (op[n] == null && q.open(+n)) op[n] = G.round; });
    (s.rules || []).forEach(function (r, i) {
      if ((r.on || 'now') !== when || G.pr.f[i] != null && (!r.every || G.pr.f[i] === G.round) || !r.if(q)) return;
      G.pr.f[i] = G.round; if (r.say) T.ev(G, { e: 'twist', say: r.say }); r.do(q); q = Q(G);
    });
  };
  R.after = function (G) {   // after every answer: "at once"
    if (!on(G) || G.done || G.phase === 'start' || G.pend || G.ask && ['first', 'second', 'end', 'sel', 'srest'].indexOf(G.ask.h) < 0) return;
    R.run(G, 'now'); if (G.pend) { G.back = G.ask; G.ask = G.pend; G.pend = null; G.resume = 'back'; } else T.checkEnd(G);
  };
  var flush = W.flush; W.flush = function (G) { flush(G); R.run(G, 'now'); };
  var lost = W.lost; W.lost = function (G, gl) { if (on(G) && sc(G).lose) { var why = sc(G).lose(Q(G)); if (why) { G.why = why; return true; } } return lost(G, gl); };
  // a rule that is due but not read yet comes before the goal: the blow that breaks the last stone also calls the last foes
  function due(G, q) { return (G.pr.imps || []).length > 0 || (sc(G).rules || []).some(function (r, i) { return (r.on || 'now') === 'now' && !r.every && G.pr.f[i] == null && r.if(q); }); }
  var reached = W.reached; W.reached = function (G, gl) { if (gl.t !== 'pub') return reached(G, gl); var q = Q(G); return !!sc(G).win(q) && !due(G, q); };
  // the goal chip: a few words and a number
  R.prog = function (G) {
    if (!on(G)) return ''; var q = Q(G), P = G.pr, n = sc(G).pub, b = G.figs.filter(function (f) { return f.kind === 'boss'; })[0], hp = function (w) { return b ? w + ' ' + b.hp + '/' + b.max : 'Find ' + w; }, of = function (w, a, z) { return w + ' ' + a + '/' + z; };
    switch (n) {
      case 4: return q.gone('stone') < 4 ? of('Stones', q.gone('stone'), 4) : 'Foes left ' + q.foes(); case 5: case 7: case 8: return hp('the Engine'); case 6: return of('Growths', q.gone('growth'), 7);
      case 9: return q.foes('acolyte') ? 'Acolytes left ' + q.foes('acolyte') : keys(G, function (h) { return h.t === 'door' && !h.open; }).length ? 'Open the next door' : hp('the Abbot'); case 11: return !q.fired(0) ? 'Pull the lever' : of('Out', E.heroes(G).filter(function (h) { return h.away; }).length, G.nh);
      case 12: return of('Pillars', ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'].reduce(function (a, t) { return a + q.gone(t); }, 0), 6); case 15: return q.left() ? 'Tables left ' + q.left() : 'Foes left ' + q.foes(); case 16: return q.fired(0) ? of('Wave', q.fired(2) ? 3 : q.fired(1) ? 2 : 1, 3) : 'They come in round 2'; case 17: return hp('the Unlit');
      case 18: return q.chests() < q.C ? of('Chests', q.chests(), q.C) : 'Get out'; case 19: return of('Nests', q.found(99), 4); case 20: return of('Crates', P.goods, 5); case 21: return of('Thralls', Math.min(4, q.killed('thrall')), 4); case 23: return of('Round', q.fired(1) ? 3 : q.fired(0) ? 2 : 1, 3) + ', fans ' + fans(G, 'h').length + ' to ' + fans(G, 'm').length; case 24: return of('Wave', q.fired(1) ? 3 : q.fired(0) ? 2 : 1, 3);
      case 25: return q.gone('pillar') < 12 ? of('Pillars', q.gone('pillar'), 12) : 'Get out';
    } return 'Foes left ' + q.foes();
  };
  // does the boss alone decide this place? Asked of the goal itself: all foes still there, the boss beaten. Then the rest is only in the way
  var ALONE = {}; R.alone = function (G) {
    var s = sc(G); if (!on(G) || !s.boss || s.drink || !s.win) return false; if (ALONE[s.id] != null) return ALONE[s.id];
    var q = new Proxy({}, { get: function (_, k) { return k === 'killed' ? function (t) { return t === s.boss ? 1 : 0; } : k === 'foes' ? function () { return 9; } : function () { return 0; }; } }); return (ALONE[s.id] = !!s.win(q));
  };
  // whom the helper should fight: in some places hitting the wrong one helps nobody
  R.wise = function (G, list) {
    if (!on(G)) return list; var s = sc(G), me = s.arena && G.act && E.fig(G, G.act.id); if (s.arena) list = list.filter(function (o) { return (o.tag === 'fan') === !!(me && me.cls !== 'ringer'); }); var only = function (f) { var l = list.filter(f); return l.length ? l : list; };
    if (s.drink && list.some(function (o) { return o.kind === 'boss'; })) return only(function (o) { return o.kind === 'boss'; });
    if (s.ward) { var shut = keys(G, function (h) { return h.t === 'door' && !h.open; }).length; return shut || list.some(function (o) { return !s.ward[o.type]; }) ? list.filter(function (o) { return !s.ward[o.type]; }) : list; }   // nothing hurts him yet: leave him, open the next door
    if (s.hard) { var P = things(G, 'pillar'), back = Math.max.apply(null, [0].concat([1, 2, 3, 4].filter(function (n) { return Q(G).left('pillar') && (!Q(G).open(n) || P.some(function (o) { return rooms(G, n).indexOf(o.rm) >= 0; })); }))); return list.filter(function (o) { return !s.hard[o.type] && (o.kind !== 'obj' || rooms(G, back).indexOf(o.rm) >= 0); }); }
    if (R.alone(G) || s.id === 306 || s.id === 312 || s.id === 319) {   // only the boss or the things count: the rest only when it stands in the way. None in sight: on to the next door
      var l = list.filter(function (o) { return o.kind === 'boss' || o.kind === 'obj' || E.liveHeroes(G).some(function (h) { return h.pos && E.dist(h.pos, o.pos) <= 2; }); });
      return l.length || keys(G, function (h, k) { return h.t === 'door' && !h.open && !h.lock && E.seen(G, k); }).length ? l : list;
    }
    return list;
  };
  // what the helper heads for when no foe is near: the goal in the words of the older goals
  R.aim = function (G) {
    var gl = E.goal(G); if (gl.t !== 'pub' || !on(G)) return gl; var q = Q(G), ch = keys(G, function (h, k) { return h.tr && E.seen(G, k); }).length;
    if (gl.t === 'pub' && G.pr.f && sc(G).id === 318) return q.chests() < q.C ? { t: 'loot', n: 9 } : { t: 'escape' };
    if (sc(G).id === 311) return q.fired(0) ? { t: 'escape' } : { t: 'pull' }; if (sc(G).id === 325) return q.gone('pillar') >= 12 ? { t: 'escape' } : gl; if (sc(G).id === 320) return { t: 'look' }; if (sc(G).id === 319 && ch) return { t: 'loot', n: 9 }; return gl;
  };
})(typeof window !== 'undefined' ? window : globalThis);
