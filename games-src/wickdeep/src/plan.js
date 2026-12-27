// Wickdeep: the helper that plans a whole round (the Hint button and the test parties). It plays candidate rounds to their end on copies of the game and keeps the best.
// It never peeks: in every copy the piles nobody has seen are shuffled again. No DOM. Loads after ai.js, whose quick player moves everybody else in the copies.
(function (g) {
  'use strict';
  var D = g.WDD, E = g.WD, W = g.WDR, AI = g.WDAI, PL = {};
  var now = function () { return typeof performance !== 'undefined' ? performance.now() : Date.now(); };

  // ---------- copies ----------
  function shuffle(a, r) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rng(seed) { var s = (seed % 2147483646) + 1; return function () { return (s = (s * 16807) % 2147483647) / 2147483647; }; }
  // flat: every luck card is +0, so two plans are compared by what they do and not by luck
  function clone(o) {   // half the time of going through JSON
    if (o === null || typeof o !== 'object') return o; var c, k; if (Array.isArray(o)) { c = new Array(o.length); for (k = 0; k < o.length; k++) c[k] = clone(o[k]); return c; }
    c = {}; for (k in o) if (o[k] !== undefined) c[k] = clone(o[k]); return c;
  }
  function copy(G) { var l = G.log, e = G.ev; G.log = []; G.ev = []; var c = clone(G); G.log = l; G.ev = e; return c; }
  function fresh(a, r) { return shuffle(a.sort(function (x, y) { x = JSON.stringify(x); y = JSON.stringify(y); return x < y ? -1 : x > y ? 1 : 0; }), r); }   // sorted first: the order they really lie in leaves no trace
  function peek(G, seed, flat) {
    var c = copy(G), r = rng(seed); c.rs = 1 + Math.floor(r() * 2e9);
    Object.keys(c.md).forEach(function (t) { fresh(c.md[t].draw, r); });
    [c.mamd].concat(c.figs.map(function (f) { return f.amd; })).forEach(function (d) { if (!d) return; if (flat) { d.draw = []; d.disc = []; for (var i = 0; i < 6; i++) d.draw.push({ v: 0 }); d.resh = false; } else fresh(d.draw, r); });
    return c;
  }
  function step(G, m) { E.apply(G, m); G.ev.length = 0; G.log.length = 0; }

  // ---------- what a position is worth ----------
  // whom to beat first where the place itself sends more foes: 1 = as usual. A, B, C = things that send foes from 2, 3, 4 heroes on
  // '*' = every other foe: where only things or the boss count, the rest is only in the way
  var FIRST = { 306: { obj: 2.4, '*': 0.6 }, 312: { obj: 2.2, '*': 0.6 }, 319: { obj: 2.4, '*': 0.6 }, 309: { acolyte: 0.7, shut: 60 }, 313: { ooze: 1.7 }, 315: { obj: 1.4, A: 3, B: 3, C: 3, hush: 0.8, acolyte: 2.2 }, 317: { unlit: 1.7, ghoul: 0.5, bat: 0.6 } };
  function firstOf(G) { return FIRST[G.sc] || (W.pub.alone(G) ? (FIRST[G.sc] = Object.assign({ '*': 0.5 }, Object.fromEntries([[D.SCEN[G.sc].boss, 2]]))) : {}); }
  // a foe weighs the same behind the door as in front of us: opening a door or a chest shows work that was there all along, it never makes it more
  function weight(G, type) { var F = firstOf(G); return F[type] || F['*'] || 1; }
  var HID = 4, FAR = 14;   // how near a hidden foe counts as; how far a walk still costs more with every step
  // turns a hero still has with h cards in hand and d played ones, one card lost per rest
  function turns(h, d) { var t = h >> 1, n = (h % 2) + (h >> 1) * 2 + d - 1; for (; n >= 2; n--) t += n >> 1; return t; }
  // the waves still to come, as the adventure page tells them: they are work ahead, so ending a wave never looks like a loss
  var AHEAD = {};
  function ahead(G) {
    var s = D.SCEN[G.sc], P = G.pr; if (!P || !s.rules || s.id === 320) return { hp: 0, w: 0, n: 0, fear: 0 };   // 320: nobody has to open the wrong crates
    var key = [G.sc, G.np, G.L, Object.keys(P.f)].join(), o = AHEAD[key]; if (o) return o; o = AHEAD[key] = { hp: 0, w: 0, n: 0, sh: 0, fear: 0 };
    var add = function (t) { W.pub.foes(t, G.np).forEach(function (x) { var st = D.monStats(x.m, G.L, x.e); var h = st.hp * (1 + 0.3 * (st.shd || 0)); o.hp += h; o.w += h * weight(G, x.m); o.fear += threat(G, x.m, x.e, 0, HID); o.n++; o.sh = Math.max(o.sh, st.shd || 0); }); }, q = new Proxy({}, { get: function (_, k) { return k === 'place' ? add : k === 'each' ? function (t, m) { Object.keys(G.hex).forEach(function (x) { if (G.hex[x].mark === m) add(t); }); } : k === 'C' ? G.np : k === 'L' ? G.L : function () { return 0; }; } });
    s.rules.forEach(function (r, i) { if (!r.every && P.f[i] == null) r.do(q); }); return o;
  }
  // what a foe does on average next round to somebody d hexes away: its whole deck, card by card
  var THREAT = {};
  function threat(G, type, elite, boss, d) {
    var key = [type, elite ? 1 : 0, G.L, G.np, d > 12 ? 12 : d].join(), t = THREAT[key]; if (t != null) return t; t = 0;
    var st = boss ? D.bossStats(type, G.L, G.np) : D.monStats(type, G.L, elite), deck = D.MDECK[W.pub.deck ? (boss ? D.BOSS[type].deck : W.pub.deck(G, type)) : D.MON[type].deck] || [];
    deck.forEach(function (c) { var mv = 0; E.parse(c.a).forEach(function (a) { if (a.t === 'move') mv = Math.max(0, a.rel ? (st.mv || 0) + a.v : a.v); else if (a.t === 'atk' && mv + (a.r || 1) >= d) t += Math.max(0, a.rel ? st.atk + a.v : a.v) + (st.poi || st.wnd ? 0.7 : 0); else if (a.t === 'special' && d <= 6) t += st.atk; }); });
    return (THREAT[key] = t / Math.max(1, deck.length));
  }
  function big(c) { return /(^|, )a[5-9]/.test(D.CARD[c].top + ', ' + D.CARD[c].bot); }   // the blows that go through a thick shell
  function near(G, F, k) { var v = F[k]; return v == null ? 30 : v; }
  function value(G) {
    if (G.done) return G.done.won ? 1e5 - G.round * 10 : -1e5;
    var P = G.pr, s = D.SCEN[G.sc], v = 0, left = 0, first = firstOf(G), back = 0, live = E.liveHeroes(G), boss = null, foes = [], aim = W.pub.aim(G), T = PL.W;
    G.figs.forEach(function (f) { if (f.kind === 'boss' && f.pos) boss = f; });
    if (s.hard) { var wise = AI.foes(G, { team: 'h' }); back = 1; }   // the house falls room by room: only the pillars at the back count in full
    G.figs.forEach(function (f) {
      if (f.team === 'h') { if (f.ours) v += 6 * f.hp; return; } if (!f.pos) return;
      var sh = E.shieldOf(G, f), hard = (s.hard || {})[f.type], w = f.kind === 'obj' ? (first[f.tag] && G.np >= 2 + 'ABC'.indexOf(f.tag) ? first[f.tag] : first.obj || 1.4) * (back && wise.indexOf(f) < 0 ? 0.3 : 1) : hard ? 0 : s.drink && f !== boss ? 0.15 : s.drink ? 2.2 : first[f.type] || first['*'] || 1, eff = f.hp * (1 + 0.3 * Math.min(4, f.kind === 'obj' ? 0 : sh));
      left += eff * Math.min(1, w < 0.3 ? 0 : w); v -= w * T.foe * eff; if (f.kind !== 'obj' && !hard) { v -= (s.drink && f !== boss ? 0.3 : 1) * T.kill; foes.push(f); if (f.cond.stn) v += 3; if (f.cond.dis) v += 2; if (f.cond.imm) v += 1; if (f.cond.poi) v += 1.5; if (f.cond.wnd) v += 1.5; if (f.cond.mud) v += 0.7; }
    });
    if (boss && s.ward) (G.dead || []).forEach(function (d) { v -= (G.hex[d.k].room === G.hex[boss.pos].room ? 0.6 : 0.15) * (T.foe * (first[d.type] || 1) * D.monStats(d.type, G.L, d.elite).hp + T.kill); });   // he calls them back up, all of them in his own room
    var crowd = foes.reduce(function (n, f) { return n + (f.elite ? 1.4 : 1); }, 0); v -= T.crowd * crowd * crowd / Math.max(1, live.length);   // one room after the other
    G.place.forEach(function (p) {
      if (G.rev[G.hex[p.k].room]) return;
      if (p.L.m) { if ((s.hard || {})[p.L.m]) return; var st = D.monStats(p.L.m, G.L, p.elite), e2 = st.hp * (1 + 0.3 * (st.shd || 0)); if (!s.drink) { left += e2 * (first['*'] || 1); v -= weight(G, p.L.m) * T.foe * e2 + T.kill; } }
      else if (p.L.boss) { var bh = D.bossHp(p.L.boss, G.L, G.np) * (1 + 0.3 * (D.bossStats(p.L.boss, G.L, G.np).shd || 0)); left += bh; v -= (s.drink ? 2.2 : weight(G, p.L.boss)) * T.foe * bh + T.kill; }
      else if (p.L.obj) { var oh = p.L.obj.hp || 0; left += oh; v -= (first.obj || 1.4) * T.foe * oh; }
    });
    var A0 = ahead(G); left += A0.hp; v -= T.foe * A0.w + T.kill * A0.n;
    if (s.drink && boss) v -= T.whole * Math.max(0, 4 * G.np - (boss.max - boss.hp));
    var clear = T.door * FAR + T.dist * FAR;   // what each hero gains when a room is won. Opening the next door shows a room still to win, so it costs nothing but the danger
    var rooms = {}; G.figs.forEach(function (f) { if (f.team !== 'm' || !f.pos || (s.hard || {})[f.type]) return; var n = f.born || f.rm != null && Object.keys(G.rm || {}).filter(function (x) { return G.rm[x].indexOf(f.rm) >= 0; })[0]; if (n) rooms[n] = 1; }); v -= clear * live.length * Object.keys(rooms).length;
    v -= ((first.shut || T.shut) + clear * live.length) * Object.keys(G.hex).filter(function (k) { return G.hex[k].t === 'door' && !G.hex[k].open; }).length;   // standing before a door wins nothing
    if (s.hard) { var QQ = W.pub.Q(G); [1, 2, 3].forEach(function (n) { if (QQ.fired(n - 1) && [2, 3, 4].some(function (m) { return m > n && !QQ.fired(m - 1); })) v -= 800; }); }   // a front room down while there is work behind it: the way is cut
    if (P) v += 26 * Object.keys(P.f).length + 16 * P.looked.length + 14 * P.chests.length + 26 * P.pulled.length; if (G.goalMet) v += 400;
    // stamina: turns count as long as there is work for them
    var need = Math.max(3, left / Math.max(1, live.length) / T.rate + 1.5 * Object.keys(G.hex).filter(function (k) { return G.hex[k].t === 'door' && !G.hex[k].open; }).length + 1);
    var last = /311|313|318|325/.test(s.id) ? 5 : 1, all = last > 1 ? 1.4 : 1;   // where nobody may drop out, everybody is worth more
    E.heroes(G).forEach(function (h) {
      if (h.away) { v += 300; return; } if (h.exh) { v -= T.out * last; return; }
      var t = turns(h.hand.length, h.disc.length), low = Math.min(h.hp, 5);
      v += T.turn * Math.min(t, need) + T.spare * Math.max(0, t - need) + all * (T.hp * h.hp + T.low * low) + T.pers * h.pers.length;
      if (A0.sh > 1) v += T.save * h.hand.concat(h.disc).filter(big).length;   // a shelled foe is still to come: keep them for it
      if (h.cond.poi) v -= 3; if (h.cond.wnd) v -= 3; if (h.cond.stn) v -= 8; if (h.cond.dis) v -= 4; if (h.cond.imm) v -= 2; if (h.cond.mud) v -= 1.5; if (h.cond.str) v += 1.5; if (h.cond.inv) v += 2;
      h.items.forEach(function (it) { if (it.st === 'ok') v += 1; });
    });
    var on = live.filter(function (h) { return h.pos && !h.cond.inv; }), fear = 0;
    G.figs.forEach(function (f) { if (f.team !== 'm' || f.kind === 'obj' || !f.pos || f.cond.stn || f.cond.dis) return; var d = 99; on.forEach(function (h) { d = Math.min(d, E.rdist(G, f.pos, h.pos)); }); if (d < 20) fear += threat(G, f.type, f.elite, f.kind === 'boss', f.cond.imm ? d + 3 : d); });
    G.place.forEach(function (p) { var m = p.L.m || p.L.boss; if (m && !G.rev[G.hex[p.k].room] && !(s.hard || {})[m]) fear += threat(G, m, p.elite, !!p.L.boss, HID); }); v -= T.fear * (fear + A0.fear);
    // where to: foes in sight, else the goal and the doors
    var A = AI.foes(G, live[0] || { team: 'h' }), run = /escape|reach|loot|look|pull|light|free/.test(aim.t), goal = AI.goalHexes(G), flee = aim.t === 'escape';
    if (/311|318|325/.test(s.id) && !flee) v -= 7 * 30 * live.length; if (P && /loot|pull/.test(aim.t)) v += 3 * 30 * live.length * (P.chests.length + P.pulled.length);   // the next chest is far when one is done: that walk was ahead anyway
    if (run && goal.length) { var GF = AI.field(G, goal); live.forEach(function (h) { if (h.pos) v -= (flee ? 7 : 3) * Math.min(30, near(G, GF, h.pos)); }); }
    if (!flee) {
      if (A.length) { var F = AI.field(G, AI.spots(A)), ds = live.filter(function (h) { return h.pos; }).map(function (h) { return near(G, F, h.pos); }); if (!run && foes.length && Math.min.apply(null, ds) <= 4) v -= T.split * ds.filter(function (d) { return d > 6; }).length;   // nobody meets a new room alone: a friend two rounds behind is missing in this fight
        live.forEach(function (h) { if (h.pos) v -= T.dist * Math.min(FAR, Math.max(0, near(G, F, h.pos) - (h.cls === 'warden' || h.cls === 'ratter' ? 1 : 2))); }); }
      else if (!run && goal.length) { var DF = AI.field(G, goal); live.forEach(function (h) { if (h.pos) v -= T.door * Math.min(FAR, near(G, DF, h.pos)) + T.dist * FAR; }); }   // never worse than with the last foe still standing: a cleared room is a gain
    }
    live.forEach(function (h) { v += 0.4 * h.coins; });
    return v;
  }
  PL.W = { foe: 2, kill: 9, rate: 3, turn: 5, hp: 0.8, low: 1.2, out: 60, dist: 1.1, door: 2.2, pers: 3, shut: 25, rest: 5, crowd: 2.5, whole: 3, fear: 1, split: 30, save: 6, spare: 1.5 };

  // ---------- one hero's turn: every sensible way to play it ----------
  function mine(G, id) { return !G.done && G.phase === 'turns' && G.cur === id && G.ask && G.ask.id === id && G.ask.h !== 'block' && G.ask.h !== 'guard'; }
  function top(l, n, f) { return l.map(function (x) { return [f(x), x]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, n).map(function (x) { return x[1]; }); }
  function text(m) { var c = D.CARD[m.c]; return m.basic ? (m.h === 'top' ? 'a2' : 'm2') : m.h === 'top' ? c.top : c.bot; }
  function hexes(G, f, A, n) {   // where a move may end: the quick player's spot, the best spots to strike from, the safest of them
    var q = AI.choose(G), l = q.t === 'hex' ? [q.k] : [], foes = AI.foes(G, f), F = AI.field(G, AI.spots(foes)), all = G.figs.filter(function (o) { return o.team === 'm' && o.kind !== 'obj' && o.pos; });
    var gl = AI.goalHexes(G), GF = gl.length ? AI.field(G, gl) : {}, reach = [];
    f.hand.forEach(function (c) { if (f.sel && f.sel.indexOf(c) >= 0) reach.push(D.CARD[c]); });
    var rs = {}; rs[1] = 1; reach.forEach(function (c) { E.parse(c.top + ',' + c.bot).forEach(function (a) { if (a.t === 'atk' || a.t === 'aff' || a.t === 'force') rs[a.r || a.reach || 1] = 1; }); }); rs = Object.keys(rs).map(Number);
    var info = A.hexes.map(function (k) {
      var h = G.hex[k], bad = (h.t === 'trap' ? 20 : 0) + (h.t === 'haz' ? 6 : 0), risk = 0, d = 99;
      all.forEach(function (o) { var x = E.dist(k, o.pos, G); if (x < d) d = x; risk += x <= 1 ? 1 : x <= 3 ? 0.6 : x <= 5 ? 0.25 : 0; });
      return { k: k, bad: bad, risk: risk, d: d, hit: rs.map(function (r) { return foes.filter(function (o) { var p = W.at(G, k, o); return E.rdist(G, k, p) <= r && E.los(G, k, p); }).length; }), f: F[k] == null ? 30 : F[k], g: GF[k] == null ? 30 : GF[k], c: h.coin || 0 };
    });
    var add = function (list) { list.forEach(function (x) { if (l.indexOf(x.k) < 0) l.push(x.k); }); };
    rs.forEach(function (r, i) { add(top(info.filter(function (x) { return x.hit[i]; }), r > 1 ? 2 : 1 + (n > 4), function (x) { return Math.min(2, x.hit[i]) * 1.2 - x.risk - x.bad + 0.3 * x.c - (r > 1 && x.d <= 1 ? 1.5 : 0); })); });
    if (gl.length) add(top(info, 1, function (x) { return -x.g - x.bad; }));
    add(top(info, 1, function (x) { return -3 * x.risk - x.bad - 0.2 * x.f; })); add(top(info, 1, function (x) { return -x.f - x.bad - x.risk * 0.1; }));
    return l.slice(0, n);
  }
  function options(G, w) {
    var A = G.ask, f = E.fig(G, A.id), mv = E.validMoves(G), q = null, out;
    switch (A.h) {
      case 'first': case 'second': {
        q = AI.choose(G); out = q && q.t !== 'half' ? [q] : [];
        var hs = mv.filter(function (m) { return m.t === 'half'; }), seen = {};
        hs = hs.filter(function (m) { var k = m.basic ? 'b' + m.h + (A.h === 'first' ? m.c : '') : m.c + m.h; if (seen[k]) return 0; return (seen[k] = 1); });
        return out.concat(top(hs, A.h === 'first' ? w.first : w.second, function (m) { return AI.halfValue(G, f, text(m), m.h === 'top') - (m.basic ? 0.3 : 0) + (q && q.t === 'half' && q.c === m.c && q.h === m.h && !q.basic === !m.basic ? 50 : 0); }));
      }
      case 'move': q = AI.choose(G); if (q.t === 'item') return [q]; return hexes(G, f, A, w.hex).map(function (k) { return { t: 'hex', k: k }; }).concat([{ t: 'skip' }]);
      case 'target': {
        q = AI.choose(G); if (q.t !== 'tgt') return [q]; if (A.set) return [q];
        return [q].concat(top(A.ids.filter(function (i) { return i !== q.id; }), w.tgt - 1, function (i) { var o = E.fig(G, i); return -o.hp + (o.elite ? 3 : 0) + (o.kind === 'boss' ? 5 : 0) - E.dist(f.pos, o.pos); }).map(function (i) { return { t: 'tgt', id: i }; })).concat(mv.filter(function (m) { return m.t === 'skip' && A.ids.length; }));
      }
      case 'aoe': return mv.filter(function (m) { return m.t === 'aoe'; }).slice(0, w.tgt + 1);
      case 'cmd': case 'cmdtgt': case 'heal': q = AI.choose(G); return [q].concat(mv.filter(function (m) { return m.t === 'tgt' && m.id !== q.id; }).slice(0, w.tgt - 1));
      case 'consume': return mv.length > 2 ? [AI.choose(G)] : mv;
      case 'push': return top(mv, 2, function (m) { return m.k === AI.choose(G).k ? 1 : 0; });
      case 'cmdhex': case 'summon': case 'dig': { q = AI.choose(G); return [q].concat(mv.filter(function (m) { return m.t === 'hex' && m.k !== q.k; }).slice(0, w.tgt - 1)); }
    }
    return [AI.choose(G)];
  }
  // all lines of the turn, at most `cap` positions looked at. Each: { m: first move, line, G, v }
  function lines(G, id, w, stop) {
    var out = [], n = 0, seen = {};
    (function go(S, first, line, cap) {
      if (n >= w.cap || stop && now() > stop) return;
      if (!mine(S, id) || S.ask.h === 'end' && line.length) { var T = S; var i = 0; while (mine(T, id) && i++ < 6) { var e = AI.choose(T); line = line.concat([e]); step(T, e); } out.push({ m: first, line: line, G: T, v: value(T) }); return; }
      var os = options(S, w), share = Math.max(3, Math.floor((cap) / os.length));
      os.forEach(function (m, i) { if (!m) return; var from = n; if (n >= w.cap) return; var c = i === os.length - 1 ? S : copy(S); n++; try { step(c, m); } catch (x) { return; }
        var sig = c.ask && c.act ? JSON.stringify([c.ask, c.act.used, c.figs.map(function (f) { return [f.id, f.pos, f.hp, f.cond, f.rnd, f.armed]; }), c.el, c.infq]) : null; if (sig) { if (seen[sig]) return; seen[sig] = 1; }
        go(c, first || m, line.concat([m]), share); });
    })(G, null, [], w.cap);
    out.sort(function (a, b) { return b.v - a.v; }); return out;
  }
  function finish(G, round, stop) {   // everybody else plays the round out
    var n = 0; while (!G.done && G.ask && G.round === round && n++ < 400) step(G, quick(G)); return G;
  }
  // the boss that drinks every wound: what n damage to anybody else gives him, and how close he is to being whole again
  function drunk(G, n) { var b = D.SCEN[G.sc].drink && G.figs.filter(function (f) { return f.kind === 'boss' && f.pos; })[0]; if (!b) return 0; return b.hp + n >= b.max ? 1000 : 2.2 * PL.W.foe * n; }
  // hit: take it, or lose cards. Compared with the same measure as everything else.
  function block(G) {
    var A = G.ask, f = E.fig(G, A.id), mv = E.validMoves(G), q = AI.choose(G); if (q.t === 'item' || A.ward) return q;
    var T = PL.W, h = f.hand.length, d = f.disc.length, val = function (hp, a, b) { return hp <= 0 ? -T.out : T.turn * Math.min(12, turns(a, b)) + 0.5 * T.turn * Math.max(0, turns(a, b) - 12) + T.hp * hp + T.low * Math.min(5, hp); };
    var one = mv.filter(function (m) { return m.t === 'block'; }), two = mv.filter(function (m) { return m.t === 'block2'; }), used = f.sel && G.phase === 'turns' && f.hand.indexOf(f.sel[0]) >= 0 ? 2 : 0;
    var worst = function (c) { var C = D.CARD[c]; return AI.halfValue(G, f, C.top, 1, 1) + AI.halfValue(G, f, C.bot, 0, 1); }, o = [[val(f.hp - A.n, h, d) - drunk(G, A.n), { t: 'take' }]];
    if (one.length) o.push([val(f.hp, h - 1, d), top(one, 1, function (m) { return -worst(m.c); })[0]]);
    if (two.length) o.push([val(f.hp, h, d - 2), top(two, 1, function (m) { return -worst(m.cs[0]) - worst(m.cs[1]); })[0]]);
    return top(o, 1, function (x) { return x[0]; })[0][1];
  }
  function quick(G) { return G.ask.h === 'block' ? block(G) : AI.choose(G); }

  // ---------- answers ----------
  var WIDE = { first: 8, second: 4, hex: 6, tgt: 3, cap: 500, fin: 8, luck: 2 }, SLIM = { first: 4, second: 2, hex: 3, tgt: 2, cap: 45 };
  function turn(G, o) {
    var id = G.ask.id, w = Object.assign({}, WIDE, o.wide), stop = o.ms ? now() + o.ms : 0, r0 = G.round, seed = o.seed || G.rs >>> 1, base = peek(G, seed, 1);
    var ls = lines(base, id, w, stop && now() + o.ms * 0.6), ok = gets(G, id), on = ok ? ls.filter(function (l) { return ok(l.G); }) : ls; ls = (on.length ? on : ls).slice(0, w.fin); if (!ls.length) return null; if (ls.length === 1) return ls[0];
    ls.forEach(function (l, i) {
      l.s = value(finish(copy(l.G), r0)); l.n = 1; if (stop && now() > stop) return;
      for (var k = 1; k <= w.luck; k++) { var c = peek(G, seed + k * 7717, 0), ok = 1; for (var j = 0; j < l.line.length && ok; j++) { if (!mine(c, id)) break; try { step(c, legal(c, l.line[j]) || AI.choose(c)); } catch (x) { ok = 0; } } var z = 0; while (mine(c, id) && z++ < 12) step(c, AI.choose(c)); l.s += value(finish(c, r0)); l.n++; }
    });
    ls.forEach(function (l) { l.s = l.s / (l.n || 1); }); ls = ls.filter(function (l) { return l.n; }); ls.sort(function (a, b) { return b.s - a.s; }); return ls[0];
  }
  // on an empty floor a turn must lead somewhere: something opened, or nearer to the next door, chest, lever or exit. Only standing before a door for a friend who is still behind is allowed
  function gets(G, id) {
    if (!AI.calm(G)) return null; var P = G.pr || {}, n = function (S) { var p = S.pr || {}; return (p.chests || []).length + (p.looked || []).length + (p.pulled || []).length + Object.keys(S.hex).filter(function (k) { var h = S.hex[k]; return h.t === 'door' && h.open || h.ob && h.ob.lit > 0; }).length; }, F = AI.field(G, AI.goalHexes(G)), was = n(G), f = E.fig(G, id), d0 = near(G, F, f.pos);
    if (F[f.pos] == null) return null; var wait = d0 <= 1 && Object.keys(F).some(function (k) { return !F[k] && G.hex[k].t === 'door' && E.dist(k, f.pos) <= 1 && AI.behind(G, f, k); });
    return function (S) { var o = E.fig(S, id); return S.done ? S.done.won : wait || !AI.calm(S) || n(S) > was || !d0 && G.hex[f.pos].t !== 'door' || o && o.away || o && o.pos && near(G, F, o.pos) < d0; };
  }

  function legal(G, m) { if (!G.ask) return null; var s = JSON.stringify(m); return E.validMoves(G).filter(function (x) { return JSON.stringify(x) === s; })[0] || null; }
  // cards for one hero: candidate pairs, and resting, each played through a round with the same foe cards
  function pick(G, id, o) {
    var h = E.fig(G, id), mv = E.validMoves(G).filter(function (m) { return m.id === id; }), sel = mv.filter(function (m) { return m.t === 'sel'; }), lr = mv.filter(function (m) { return m.t === 'lrest'; })[0], sr = mv.filter(function (m) { return m.t === 'srest'; })[0], c = [];
    var N = o.pairs || 10, stop = o.ms ? now() + o.ms : 0, seed = o.seed || G.rs >>> 1, half = {};
    if (sel.length < 1) { c = [lr, sr].filter(Boolean); if (c.length < 2) return c[0] || mv[0]; }
    else {
      var p = sel.map(function (m) { return [AI.pairValue(G, h, m.cards[0], m.cards[1]), m]; }).sort(function (a, b) { return b[0] - a[0]; }), got = {};
      p.forEach(function (x) { var a = x[1].cards.slice().sort().join(), i = D.CARD[x[1].cards[0]].i, slot = c.length < N; if (!slot || got[a] > 1) return; got[a] = (got[a] || 0) + 1; c.push(x[1]); });
      if (lr && h.hand.length <= 3 && !AI.calm(G)) c.push(lr);   // cards are the clock: nobody rests on an empty floor while he can still walk
    }
    var tally = c.map(function (m) { return { m: m, s: 0, n: 0 }; }), play = function (t, k) {
      var g2 = peek(G, seed + k * 991, 1), r0 = g2.round, n = 0; step(g2, t.m); if (t.m.t === 'srest') { var g3 = 0; while (g2.ask && g2.ask.h !== 'sel' && g3++ < 5) step(g2, AI.choose(g2)); }
      while (!g2.done && g2.ask && g2.round === r0 && n++ < 400) {
        if (g2.ask.h === 'first' && g2.ask.id === id && g2.act && !g2.act.used.length) { var l = lines(copy(g2), id, SLIM)[0]; if (l) { g2 = l.G; continue; } }
        step(g2, quick(g2));
      }
      t.s += value(g2) - (t.m.t === 'lrest' ? PL.W.rest : 0); t.n++;
    };
    var K = o.samples || 2, out = 0;
    tally.forEach(function (t) { if (out) return; play(t, 0); if (stop && now() > stop) out = 1; });
    tally = tally.filter(function (t) { return t.n; }).sort(function (a, b) { return b.s - a.s; });
    if (!out) tally.slice(0, 4).forEach(function (t, i) { for (var k = 1; k <= K; k++) if (!(stop && now() > stop * 1)) play(t, k); });
    var full = tally.filter(function (t) { return t.n > K; }); if (full.length) tally = full;
    tally.sort(function (a, b) { return b.s / b.n - a.s / a.n; }); return tally[0].m;
  }
  // the rest of a plan stays good as long as the table looks as foreseen: then the next answer is ready at once
  function look(G) { return JSON.stringify([G.sc, G.round, G.cur, G.ask, G.act && G.act.used, G.figs.map(function (f) { return [f.id, f.pos, f.hp, f.cond, f.armed, f.items && f.items.map(function (i) { return i.st; })]; })]); }
  var kept = {};
  function keep(G, line) { kept = {}; var c = peek(G, 1, 1); for (var i = 0; i < line.length; i++) { if (!mine(c, G.ask.id) || !legal(c, line[i])) return; kept[look(c)] = line[i]; step(c, line[i]); } }
  // the answer to the question on the table. o: { ms: time to think, id: which hero picks cards, pairs, samples, seed }
  PL.choose = function (G, o) {
    o = o || {}; var A = G.ask; if (!A || G.done) return null;
    if (A.h === 'sel') { var id = o.id || (E.validMoves(G)[0] || {}).id; return id ? pick(G, id, o) : null; }
    if (A.h === 'block') return block(G);
    if (mine(G, A.id) && /^(first|second|move|target|aoe|cmd|cmdtgt|cmdhex|heal|consume|push|summon|dig)$/.test(A.h)) { var k = kept[look(G)]; if (k && legal(G, k)) return k; var l = turn(G, o); if (l && legal(G, l.m)) { keep(G, l.line); return l.m; } }
    return AI.choose(G);
  };
  PL.FIRST = FIRST; PL.value = value; PL.ahead = ahead; PL.turns = turns; PL.peek = peek; g.WDPLAN = PL;
})(typeof window !== 'undefined' ? window : globalThis);
