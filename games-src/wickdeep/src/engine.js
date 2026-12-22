// Wickdeep engine: the rules, no DOM. One JSON-safe state G; validMoves(G) lists what the player may do now, apply(G, move) does it.
// Round: every hero picks 2 ability cards (or a long rest) -> monsters reveal one ability card per type -> everyone acts by initiative
// -> end of round (elements wane, short rests, decks reshuffle). A hero plays the top half of one card and the bottom half of the other.
(function (g) {
  'use strict';
  var D = g.WDD, W = g.WDR;   // data.js, regions.js (places, things to use, surprises)
  var DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  var EL = ['fire', 'ice', 'air', 'earth', 'light', 'dark'];
  var CONDS = ['poi', 'wnd', 'imm', 'dis', 'stn', 'mud', 'inv', 'str'];
  var TIMED = { imm: 1, dis: 1, stn: 1, mud: 1, inv: 1, str: 1 };
  function K(q, r) { return q + ',' + r; }
  function P(k) { var i = k.indexOf(','); return [+k.slice(0, i), +k.slice(i + 1)]; }
  function nb(k) { var p = P(k); return DIRS.map(function (d) { return K(p[0] + d[0], p[1] + d[1]); }); }
  function dist(a, b) { var A = P(a), B = P(b), dq = A[0] - B[0], dr = A[1] - B[1]; return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // ---------- seeded random (state lives in G.rs) ----------
  function rnd(G) { var t = (G.rs = (G.rs + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(G) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---------- card text (DSL) -> actions ----------
  // Actions are separated by ','; tokens by spaces. m3 move, j3 jump, a3 attack, h2 heal, s1 shield, R1 retaliate, L1 loot,
  // I:fire infuse, xp2, lost, sum:<id>, self:str, p:atk:1:3 persistent bonus (kind:value:charges), rec:1 recover a discarded card.
  // Attack/heal modifiers: r3 range, t2 targets, P2 pierce, push2, pull2, poi wnd imm dis stn mud crs, all, splash, adv, bless.
  // Signature tricks: cl+2 (+2 if the target carries the Clapper), fetch (the Clapper comes back after this attack), call (it flies back);
  // drag2 r3 (pull every foe in range 2), +shd (add my Shield), p:spk (foes that hit me from next to me suffer my Shield);
  // give:3 r3 w1 (a friend attacks 3 within w hexes), force:2 r3 (a foe hits a foe next to it with my modifier deck), fmove:2 r3 (I walk a foe), hexes:2 (curses);
  // dig1 (break an obstacle within 1; bless / blast2 = foes next to it suffer 2), br+2 (+2 if I broke one this turn), heap (raise an obstacle next to me).
  // C:fire:+2 / C:fire:+1r / C:fire:stn / C:fire:xp1 / C:any:... = consume that element for a bonus on this action.
  var CACHE = {};
  function parse(s) {
    if (CACHE[s]) return CACHE[s];
    var out = [];
    String(s || '').split(',').forEach(function (part) {
      var tk = part.trim().split(/\s+/).filter(Boolean); if (!tk.length) return;
      var h = tk[0], a = { t: '?' }, m;
      if ((m = /^([mjahsRL])([+-]?\d+)$/.exec(h))) { a.t = { m: 'move', j: 'move', a: 'atk', h: 'heal', s: 'shield', R: 'retal', L: 'loot' }[m[1]]; a.v = +m[2]; if (m[1] === 'j') a.jump = 1; if (/^[+-]/.test(m[2])) a.rel = 1; }
      else if ((m = /^I:(\w+)$/.exec(h))) { a.t = 'infuse'; a.e = m[1]; }
      else if ((m = /^xp(\d+)$/.exec(h))) { a.t = 'xp'; a.v = +m[1]; }
      else if (h === 'lost') a.t = 'lost';
      else if ((m = /^sum:(\w+)$/.exec(h))) { a.t = 'summon'; a.id = m[1]; }
      else if ((m = /^self:(\w+)$/.exec(h))) { a.t = 'selfc'; a.c = m[1]; }
      else if ((m = /^p:(\w+):(\d+):(\d+)$/.exec(h))) { a.t = 'pers'; a.k = m[1]; a.v = +m[2]; a.n = +m[3]; }
      else if ((m = /^rec:(\d+)$/.exec(h))) { a.t = 'recover'; a.v = +m[1]; }
      else if ((m = /^sp(\d)$/.exec(h))) { a.t = 'special'; a.v = +m[1]; }
      else if (h === 'bless') { a.t = 'blessall'; }
      else if (h === 'call' || h === 'heap') a.t = h;
      else if ((m = /^(give|force|fmove|hexes):(\d+)$/.exec(h))) { a.t = m[1]; a.v = +m[2]; }
      else if ((m = /^(drag|dig)(\d+)$/.exec(h))) { a.t = m[1]; a.v = +m[2]; }
      for (var i = 1; i < tk.length; i++) {
        var x = tk[i];
        if ((m = /^r([+-]?\d+)$/.exec(x))) { a.r = +m[1]; if (/^[+-]/.test(m[1])) a.rrel = 1; }
        else if ((m = /^t(\d+)$/.exec(x))) a.tg = +m[1];
        else if ((m = /^P(\d+)$/.exec(x))) a.pierce = +m[1];
        else if ((m = /^push(\d+)$/.exec(x))) a.push = +m[1];
        else if ((m = /^pull(\d+)$/.exec(x))) a.pull = +m[1];
        else if (CONDS.indexOf(x) >= 0 || x === 'crs') (a.cond = a.cond || []).push(x);
        else if (x === 'all') a.all = 1;
        else if (x === 'splash') a.splash = 1;
        else if (x === 'adv') a.adv = 1;
        else if (x === 'fetch') a.fetch = 1;
        else if (x === '+shd') a.addShd = 1;
        else if ((m = /^(cl|br)\+(\d+)$/.exec(x))) a[m[1]] = +m[2];
        else if ((m = /^blast(\d+)$/.exec(x))) a.blast = +m[1];
        else if ((m = /^w(\d+)$/.exec(x))) a.w = +m[1];
        else if (x === 'self') a.self = 1;
        else if (x === 'bless') a.bless = 1;
        else if (x === 'fly') a.fly = 1;
        else if ((m = /^C:(\w+):(.+)$/.exec(x))) a.use = { e: m[1], b: m[2] };
        else if ((m = /^aoe:(\w+)$/.exec(x))) a.aoe = m[1];
      }
      out.push(a);
    });
    return (CACHE[s] = out);
  }

  // ---------- modifier decks ----------
  function baseAmd() { var d = []; var add = function (v, n) { for (var i = 0; i < n; i++) d.push({ v: v }); }; add(0, 6); add(1, 5); add(-1, 5); add(2, 1); add(-2, 1); d.push({ v: 'x2', sh: 1 }); d.push({ v: 'null', sh: 1 }); return d; }
  function applyPerk(deck, pk) {
    // pk: {rm:[{v,n}], add:[{v, n, roll, e, c}]}
    (pk.rm || []).forEach(function (r) { for (var i = 0; i < r.n; i++) { var j = deck.findIndex(function (c) { return String(c.v) === String(r.v) && !c.roll && !c.e && !c.c && !c.tmp; }); if (j >= 0) deck.splice(j, 1); } });
    (pk.add || []).forEach(function (a) { for (var i = 0; i < (a.n || 1); i++) { var c = { v: a.v }; if (a.roll) c.roll = 1; if (a.e) c.e = a.e; if (a.c) c.c = a.c; if (a.heal) c.heal = a.heal; deck.push(c); } });
  }
  function mkAmd(G, perks) { var d = baseAmd(); (perks || []).forEach(function (p) { applyPerk(d, p); }); return { draw: shuffle(G, d), disc: [], resh: false }; }
  function drawOne(G, deck) {
    if (!deck.draw.length) { deck.draw = shuffle(G, deck.disc); deck.disc = []; }
    var c = deck.draw.pop(); deck.last = c;
    if (c.tmp) { /* bless / curse leave the deck */ } else deck.disc.push(c);
    if (c.sh) deck.resh = true;
    return c;
  }
  function drawResult(G, deck) {   // rolling cards add up until a non-rolling card
    var cards = [], c;
    do { c = drawOne(G, deck); cards.push(c); } while (c.roll && cards.length < 12);
    return cards;
  }
  // mode 0 plain, 1 advantage, -1 disadvantage. Advantage: two cards, better counts; a rolling card adds to the other, two rolling keep
  // drawing and everything adds. Disadvantage: rolling cards are ignored (draw until two plain cards), worse counts. Ties: first drawn.
  function drawFor(G, deck, mode, base) {
    if (!mode) { var r = drawResult(G, deck); return { pick: r, other: null, m: modValue(r, base) }; }
    var a = drawOne(G, deck), b = drawOne(G, deck), n = 0;
    if (mode > 0) {
      if (a.roll || b.roll) { var all = [a, b], c = b; if (a.roll && b.roll) { do { c = drawOne(G, deck); all.push(c); } while (c.roll && ++n < 12); } return { pick: all, other: null, m: modValue(all, base) }; }
      var ma = modValue([a], base), mb = modValue([b], base);
      return mb.v > ma.v ? { pick: [b], other: [a], m: mb } : { pick: [a], other: [b], m: ma };
    }
    var plain = [a, b].filter(function (x) { return !x.roll; }), ign = [a, b].filter(function (x) { return x.roll; });
    while (plain.length < 2 && ++n < 20) { var d = drawOne(G, deck); (d.roll ? ign : plain).push(d); }
    if (plain.length < 2) plain.push(plain[0] || { v: 0 });
    var m1 = modValue([plain[0]], base), m2 = modValue([plain[1]], base);
    return m2.v < m1.v ? { pick: [plain[1]], other: [plain[0]].concat(ign), m: m2 } : { pick: [plain[0]], other: [plain[1]].concat(ign), m: m1 };
  }
  // bless / curse supply: 10 of each across all decks (truth COND-18)
  function tmpCount(G, kind) { var n = 0; [G.mamd].concat(G.figs.map(function (f) { return f.amd; })).forEach(function (d) { if (d) d.draw.forEach(function (c) { if (c[kind]) n++; }); }); return n; }
  function addTmp(G, deck, kind) {
    if (!deck || tmpCount(G, kind) >= 10) return false;
    deck.draw.splice(Math.floor(rnd(G) * (deck.draw.length + 1)), 0, kind === 'bless' ? { v: 'x2', tmp: 1, bless: 1 } : { v: 'null', tmp: 1, curse: 1 });
    return true;
  }
  function modValue(cards, base) {
    var v = base, nul = false, x2 = false, conds = [], elems = [], heal = 0;
    cards.forEach(function (c) { if (c.v === 'null') nul = true; else if (c.v === 'x2') x2 = true; else v += c.v; if (c.c) conds.push(c.c); if (c.e) elems.push(c.e); if (c.heal) heal += c.heal; });
    if (x2) v = v * 2;
    if (nul) v = 0;
    return { v: Math.max(0, v), nul: nul, x2: x2, conds: conds, elems: elems, heal: heal };
  }

  // ---------- map ----------
  function parseMap(sc, np, flags) {
    var hex = {}, starts = [], place = [], legend = sc.legend || {}, colKey = np <= 2 ? 0 : np - 2;
    sc.map.forEach(function (row, r) {
      for (var c = 0; c < row.length; c++) {
        var ch = row[c]; if (ch === ' ' || ch === '#') continue;
        var q = c - (r - (r & 1)) / 2, k = K(q, r), h = { t: 'f' };
        if (ch === 'o') h.t = 'o'; else if (ch === '^') h.t = 'trap'; else if (ch === '~') h.t = 'haz'; else if (ch === ':') h.t = 'diff';
        else if (ch === 'D') { h.t = 'door'; h.open = false; }
        else if (ch === 'L') { h.t = 'door'; h.open = false; h.lock = 1; }   // a barred door: only a floor plate (P) opens it
        else if (ch === 'P') h.plate = 1;
        else if (ch === 'S') starts.push(k);
        else if (ch === '$') h.coin = 1;
        else if (ch === 'T') h.tr = 1;
        else if (ch === 'X') h.ex = 1;
        else if (legend[ch] && !W.off(legend[ch], flags || {})) {
          var L = legend[ch]; W.hex(h, L);
          if (L.boss || L.obj || L.ally) place.push({ k: k, L: L, kind: L.boss ? 'boss' : L.ally ? 'ally' : 'obj' });
          else if (L.n) { var w = L.n[colKey] || L.n[0]; if (w && w !== '-') place.push({ k: k, L: L, elite: w === 'e' }); }
          if (L.t) h.t = L.t;
          if (L.tc) h.tc = L.tc; if (L.td != null) h.td = L.td;   // condition traps: {t:'trap', tc:'poi'} (td = damage, 0 for condition only)
        }
        hex[k] = h;
      }
    });
    // rooms: flood fill over non-door hexes
    var room = 0;
    Object.keys(hex).forEach(function (k) {
      if (hex[k].room != null || hex[k].t === 'door') return;
      var st = [k]; hex[k].room = room;
      while (st.length) { var x = st.pop(); nb(x).forEach(function (y) { if (hex[y] && hex[y].room == null && hex[y].t !== 'door') { hex[y].room = room; st.push(y); } }); }
      room++;
    });
    Object.keys(hex).forEach(function (k) { if (hex[k].t === 'door') { var rs = []; nb(k).forEach(function (y) { if (hex[y] && hex[y].room != null && rs.indexOf(hex[y].room) < 0) rs.push(hex[y].room); }); hex[k].rooms = rs; } });
    return { hex: hex, starts: starts, place: place, rooms: room };
  }
  function stand(h) { return h.t !== 'o' && h.t !== 'pit'; }   // a figure may end its move here
  function goal(G) { return W.goal(G); }
  function seen(G, k) { var h = G.hex[k]; if (!h) return false; if (h.t === 'door') return h.rooms.some(function (r) { return G.rev[r]; }); return !!G.rev[h.room]; }

  // ---------- figures ----------
  function fig(G, id) { for (var i = 0; i < G.figs.length; i++) if (G.figs[i].id === id) return G.figs[i]; return null; }
  function figAt(G, k) { for (var i = 0; i < G.figs.length; i++) if (G.figs[i].pos === k) return G.figs[i]; return null; }
  function heroes(G) { return G.figs.filter(function (f) { return f.kind === 'hero'; }); }
  function liveHeroes(G) { return heroes(G).filter(function (f) { return !f.exh; }); }
  function enemiesOf(G, f) { return G.figs.filter(function (o) { return o.team !== f.team && o.pos && !o.exh && o.kind !== 'obj' || (o.kind === 'obj' && f.team === 'h'); }); }
  function monStats(type, L, elite) { return D.monStats(type, L, elite); }
  function foeSheet(G, type, elite) { var s = monStats(type, G.L, elite); s.hp = Math.max(1, Math.round(s.hp * (G.hf || 1))); return s; }   // what a foe has in this game: the board and every stat sheet read it here
  function ev(G, e) { G.ev.push(e); G.log.push(e); if (G.log.length > 400) G.log.splice(0, G.log.length - 400); tally(G, e); }
  // what each hero did, counted for the secret goals (f.st)
  function tally(G, e) {
    var f = fig(G, e.id), a = e.e === 'atk' ? fig(G, e.a) : e.e === 'die' ? fig(G, e.by) : e.e === 'infuse' || e.e === 'door' ? fig(G, G.cur) : e.e === 'cond' ? fig(G, G.cur) : f;
    if (!a || a.kind !== 'hero') return; var s = a.st = a.st || {}, up = function (k, n) { s[k] = (s[k] || 0) + (n == null ? 1 : n); };
    switch (e.e) {
      case 'atk': if (e.dmg > (s.big || 0)) s.big = e.dmg; break;
      case 'die': if (e.elite) up('elites'); if (!G.firstKill) { G.firstKill = 1; s.first = 1; } heroes(G).forEach(function (h) { if (h.st) delete h.st.last; }); s.last = 1; break;
      case 'infuse': up('infus'); break; case 'door': up('doors'); break; case 'item': up('items'); break; case 'block': up('blocks'); break; case 'srest': up('srests'); break;
      case 'move': if (G.cur === a.id) up('steps', e.path.length - 1); break;
      case 'cond': if (f && f.team !== 'h') up('conds'); break;
      case 'healed': up('healed', e.n); break;
    }
  }

  function spawn(G, p) {
    var L = p.L, hf = G.hf || 1;
    if (p.kind === 'boss') {
      var bs = D.BOSS[L.boss], C = G.np;
      var hp = Math.max(1, Math.round(D.bossHp(L.boss, G.L, C) * (L.hpx || 1) * hf));   // hpx: per-scenario story tuning
      G.figs.push({ id: 'b' + (G.uid++), kind: 'boss', team: 'm', type: L.boss, pos: p.k, hp: hp, max: hp, cond: {}, rnd: {}, num: 1 });
      ensureDeck(G, L.boss, bs.deck);
      return;
    }
    if (p.kind === 'ally' && D.SUMMON[p.L.ally].act) { W.ally(G, p.L.ally, p.k); return; }   // a story ally who fights
    if (p.kind === 'ally') {   // story ally (escort / protect): fights for nobody, monsters hunt it, never takes a turn
      var A = D.SUMMON[L.ally], ahp = A.hp + (A.hpL || 0) * G.L + 3 * (G.np - 2) + (G.flags && G.flags.told && L.ally === 'wren' ? 4 : 0);
      G.figs.push({ id: 'a' + (G.uid++), kind: 'sum', team: 'h', type: L.ally, owner: null, ally: 1, pos: p.k, hp: ahp, max: ahp, cond: {}, rnd: {} });
      return;
    }
    if (p.kind === 'obj') {
      var ohp = (L.obj.hp || 4) + (L.obj.per || 2) * G.np + G.L;
      G.figs.push({ id: 'o' + (G.uid++), kind: 'obj', team: 'm', type: 'obj', name: L.obj.n || 'Seal', pos: p.k, hp: ohp, max: ohp, cond: {}, rnd: {} });
      return;
    }
    var st = foeSheet(G, L.m, p.elite);
    var used = G.figs.filter(function (f) { return f.type === L.m; }).map(function (f) { return f.num; });
    var free = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(function (x) { return used.indexOf(x) < 0; }), n = free.length ? free[Math.floor(rnd(G) * free.length)] : used.length + 1;
    G.figs.push({ id: 'm' + (G.uid++), kind: 'mon', team: 'm', type: L.m, elite: !!p.elite, pos: p.k, hp: st.hp, max: st.hp, cond: {}, rnd: {}, num: n });
    ensureDeck(G, L.m, D.MON[L.m].deck);
  }
  function ensureDeck(G, type, fam) {
    if (G.md[type]) return;
    var ids = D.MDECK[fam].map(function (c, i) { return i; });
    G.md[type] = { fam: fam, draw: shuffle(G, ids.slice()), disc: [], cur: null, resh: false, acted: false };
  }
  function reveal(G, room) {
    if (G.rev[room]) return;
    G.rev[room] = true;
    ev(G, { e: 'reveal', room: room });
    G.place.filter(function (p) { return G.hex[p.k].room === room; }).forEach(function (p) {
      if (figAt(G, p.k)) return; spawn(G, p);
      var f = G.figs[G.figs.length - 1]; if (f.guest) return; W.placed(G, f, p.L); ev(G, { e: 'spawn', id: f.id, f: clone(f) });
      if (G.phase === 'turns' && (f.kind === 'mon' || f.kind === 'boss')) lateJoin(G, f.type);
    });
  }
  // monsters revealed mid-round: draw a card if their type has none; they act in initiative order (right after the current figure if already passed)
  function lateJoin(G, type) {
    var d = G.md[type]; if (!d || d.acted) return;
    if (d.cur == null) { drawMon(G, type); }
    if (G.order.some(function (o) { return o.mt === type; })) return;
    var init = D.MDECK[d.fam][d.cur].i, cur = G.order[G.ti], pos = G.ti + 1;
    if (cur && init < cur.init) return;   // its initiative has already passed: it waits for next round (truth TERR-11/12)
    while (pos < G.order.length && G.order[pos].init <= init) pos++;
    G.order.splice(pos, 0, { mt: type, init: init });
  }
  function drawMon(G, type) {
    var d = G.md[type]; if (!d.draw.length) { d.draw = shuffle(G, d.disc); d.disc = []; }
    d.cur = d.draw.pop(); var c = D.MDECK[d.fam][d.cur]; if (c.sh) d.resh = true;
    ev(G, { e: 'mcard', type: type, card: d.cur });
  }

  // ---------- new scenario ----------
  // party: [{cls, lvl, xp, gold, cards:[ids in hand], perks:[perk index], items:[item ids]}]
  function hpF(T, i, d) { return !T ? 1 : d > 0 && T.hd ? T.hd[i] : T.h[i] * (d < 0 ? 0.9 : 1); }   // factor on foe HP (tune.js)
  function newScenario(scId, party, o) {
    o = o || {};
    var sc = D.SCEN[scId], np = Math.max(2, party.length);
    if (o.tut && sc.map) { sc = Object.assign({}, sc, { map: sc.map.map(function (r, i) { return i === 3 ? '...o.a.' : r; }) }); }  // tutorial: a rat in the first room, two steps away
    var avg = party.reduce(function (s, p) { return s + (p.lvl || 1); }, 0) / party.length;
    var L = Math.max(0, Math.min(7, Math.ceil(avg / 2) + (o.diff || 0) + (party.length === 1 ? 1 : 0)));   // the published rule; tune.js never touches it
    var G = { v: 1, sc: scId, np: np, nh: party.length, flags: o.flags || {}, hf: hpF(D.TUNE[scId], np - 2, o.diff || 0), L: L, rs: (o.seed || 1) | 0, round: 0, phase: 'select', figs: [], md: {}, el: {}, ev: [], log: [], uid: 1, order: [], ti: 0, ask: null, act: null, done: null, sel: {}, mamd: null, hexes: 0, tut: !!o.tut };
    if (o.hands) G.hands = 1;   // the player answers every open question himself (end of turn, foes' ties, order of targets, rests while picking cards)
    EL.forEach(function (e) { G.el[e] = 0; });
    var m = parseMap(sc, np, G.flags); G.hex = m.hex; G.place = m.place; G.starts = m.starts; G.rooms = m.rooms; G.rev = {}; W.setup(G, D.extra(scId, party, o.diff || 0));
    G.mamd = mkAmd(G, []);
    party.forEach(function (p, i) {
      var C = D.HERO[p.cls], lvl = p.lvl || 1, hp = C.hp[lvl - 1];
      var perks = (p.perks || []).map(function (pi) { return C.perks[pi].fx; });
      var f = { id: 'h' + i, kind: 'hero', team: 'h', cls: p.cls, lvl: lvl, pos: null, hp: hp, max: hp, cond: {}, rnd: {}, pers: [], st: {},
        hand: (p.cards && p.cards.length ? p.cards : D.defaultHand(p.cls)).slice(0, C.hand), disc: [], lost: [], active: [], sel: null, lrest: false, exh: false,
        sxp: 0, coins: 0, amd: mkAmd(G, perks), items: (p.items || []).map(function (id) { return { id: id, st: 'ok' }; }), sums: [], kills: 0, dealt: 0, goal: p.goal || null, ctext: p.ctext || null };
      if (p.cls === 'ringer') f.clap = { in: 1 };   // the Clapper starts in her hand
      G.figs.push(f);
      for (var bi = 0; bi < (p.bless || 0); bi++) addTmp(G, f.amd, 'bless');
    });
    // place heroes on the first start hexes
    heroes(G).forEach(function (f, i) { f.pos = G.starts[i] || G.starts[0]; });
    var r0 = G.hex[G.starts[0]].room; reveal(G, r0);
    if (sc.goal.t === 'survive' || sc.goal.t === 'protect') Object.keys(G.hex).forEach(function (k) { if (G.hex[k].t === 'door') { G.hex[k].open = true; G.hex[k].rooms.forEach(function (r) { reveal(G, r); }); } });   // hold-outs: the doors are already open
    if (o.knock) G.knock = firstDoor(G);   // the page and balance.js
    // start penalties and gifts: the scenario's own (sc.start) and what the last town event left behind (o.start)
    G.startFx = (sc.start || []).concat(o.start || []);
    G.startFx.forEach(function (x) { heroes(G).forEach(function (f) { if (x.dmg) { f.hp = Math.max(1, f.hp - x.dmg); f.minhp = f.hp; } if (x.crs) for (var i = 0; i < x.crs; i++) addTmp(G, f.amd, 'curse'); if (x.bless) for (var j = 0; j < x.bless; j++) addTmp(G, f.amd, 'bless'); if (x.cond) f.cond[x.cond] = TIMED[x.cond] ? 'go' : 1; }); });
    G.ev = [];
    if (o.pickStart && G.starts.length > heroes(G).length) { heroes(G).forEach(function (f) { f.pos = null; }); G.round = 0; G.phase = 'start'; G.ask = { h: 'start', id: 'h0' }; return G; }
    beginSelect(G);
    return G;
  }

  // ---------- round flow ----------
  function canPlay(f) { return f.hand.length >= 2; }
  function canRest(f) { return f.disc.length >= 2; }
  function beginSelect(G) {
    G.round++; G.phase = 'select'; G.sel = {}; G.order = []; G.ti = 0; G.act = null;
    liveHeroes(G).forEach(function (f) {
      f.sel = null; f.lrest = false; f.acted = false;
      if (!canPlay(f) && !canRest(f)) exhaust(G, f, 'cards');
    });
    ev(G, { e: 'round', n: G.round }); W.fire(G, 'round', G.round); W.flush(G);
    if (G.round === 1 && G.knock) { ev(G, { e: 'door', k: G.knock, self: 1 }); W.door(G); W.flush(G); }   // it counts as the first door: its line, its surprise
    if (checkEnd(G)) return;
    G.ask = { h: 'sel' };
  }
  // nobody waits in the first room: then the nearest door stands open from the set-up on, so I place my heroes and pick my first cards against somebody
  function firstDoor(G) {
    if (G.figs.some(function (f) { return f.team === 'm' && f.pos; })) return 0;
    var ds = Object.keys(G.hex).filter(function (k) { return G.hex[k].t === 'door' && !G.hex[k].open && !G.hex[k].lock && seen(G, k); }), far = function (k) { return G.starts.reduce(function (s, x) { return s + dist(x, k); }, 0); };
    if (!ds.length) return 0; ds.sort(function (a, b) { return far(a) - far(b); });
    G.hex[ds[0]].open = true; G.hex[ds[0]].rooms.forEach(function (r) { reveal(G, r); }); return ds[0];
  }
  function exhaust(G, f, why) {
    if (f.exh) return;
    f.exh = true; f.lost = f.lost.concat(f.hand, f.disc, f.active.map(function (a) { return a.c; })); f.hand = []; f.disc = []; f.active = []; f.pers = [];
    ev(G, { e: 'exh', id: f.id, why: why, pos: f.pos }); f.pos = null;
    G.figs.filter(function (s) { return s.kind === 'sum' && s.owner === f.id; }).forEach(function (s) { removeFig(G, s); });
  }
  function removeFig(G, f) { var i = G.figs.indexOf(f); if (i >= 0) G.figs.splice(i, 1); }
  function cardInit(c) { return D.CARD[c].i; }
  function startRound(G) {
    // monster ability cards for every type on the board
    Object.keys(G.md).forEach(function (t) { G.md[t].cur = null; G.md[t].acted = false; });
    var types = {};
    G.figs.forEach(function (f) { if ((f.kind === 'mon' || f.kind === 'boss') && f.pos) types[f.type] = 1; });
    Object.keys(types).forEach(function (t) { drawMon(G, t); });
    var order = [];
    liveHeroes(G).forEach(function (f) {
      var i1, i2;
      if (f.lrest) { i1 = 99; i2 = 99; } else { var a = cardInit(f.sel[0]), b = cardInit(f.sel[1]); i1 = a; i2 = b; }
      order.push({ id: f.id, init: i1, tie: i2, hero: 1 });
    });
    Object.keys(types).forEach(function (t) { var d = G.md[t]; order.push({ mt: t, init: D.MDECK[d.fam][d.cur].i, tie: 100 }); });
    order.sort(function (x, y) { return x.init - y.init || (y.hero || 0) - (x.hero || 0) || x.tie - y.tie; });
    G.order = order; G.ti = -1; G.phase = 'turns';
    if (G.hands) for (var i = 1; i < order.length; i++) if (order[i].mt && order[i - 1].mt && order[i].init === order[i - 1].init) { G.ask = { h: 'mtie', ts: [order[i - 1].mt, order[i].mt], at: i - 1 }; return; }   // two foe groups at the same number: the players choose (truth TURN-13)
    nextTurn(G);
  }
  function nextTurn(G) {
    G.ask = null; G.act = null;
    while (true) {
      W.flush(G); if (checkEnd(G)) return;
      G.ti++;
      if (G.ti >= G.order.length) { endRound(G); return; }
      var o = G.order[G.ti];
      if (o.id) {
        var f = fig(G, o.id); if (!f || f.exh) continue;
        if (startHeroTurn(G, f)) return;   // waits for input
      } else {
        G.md[o.mt].acted = true;
        if (startMonTurn(G, o.mt)) return;
      }
    }
  }
  function startTurnFx(G, f) {
    // wound: 1 damage at the start of the turn
    if (f.cond.wnd) { ev(G, { e: 'wound', id: f.id }); damage(G, f, 1, null); }   // a hero may lose cards to negate it (truth DMG-7)
  }
  // ---------- hero turn ----------
  function startHeroTurn(G, f) {
    G.cur = f.id; f.acted = true; ev(G, { e: 'turn', id: f.id });
    // summons act first (owner's initiative, just before them)
    var sums = G.figs.filter(function (s) { return s.kind === 'sum' && s.owner === f.id; });
    sums.forEach(function (s) { if (G.done) return; startTurnFx(G, s); if (fig(G, s.id) && !s.cond.stn) summonTurn(G, s); endFigTurn(G, s); });
    if (G.done || checkEnd(G)) return true;
    startTurnFx(G, f);
    if (G.pend) { G.ask = G.pend; G.pend = null; G.resume = 'hstart'; return true; }
    if (f.exh) return false;
    return heroTurnBody(G, f);
  }
  function heroTurnBody(G, f) {
    if (f.lrest) {
      if (f.disc.length) { G.ask = { h: 'lrest', id: f.id }; return true; }
      finishLongRest(G, f, null); endHeroTurn(G, f); return true;   // endHeroTurn already moved on
    }
    G.act = { id: f.id, step: 'first', used: [], q: [], i: 0 };
    G.ask = { h: 'first', id: f.id };
    if (f.cond.stn) { ev(G, { e: 'stunned', id: f.id }); G.ask = { h: 'stunned', id: f.id }; }
    return true;
  }
  function finishLongRest(G, f, lose) {
    if (lose != null) { var i = f.disc.indexOf(lose); if (i >= 0) f.disc.splice(i, 1); f.lost.push(lose); }
    f.hand = f.hand.concat(f.disc); f.disc = [];
    f.lrests = (f.lrests || 0) + 1; healFig(G, f, 2, f); f.items.forEach(function (it) { if (it.st === 'spent') it.st = 'ok'; });
    ev(G, { e: 'lrest', id: f.id, lost: lose });
  }
  function endHeroTurn(G, f) {
    if (f.pos && G.hex[f.pos]) {
      var h = G.hex[f.pos];
      if (h.coin) { f.coins += h.coin; ev(G, { e: 'coin', id: f.id, n: h.coin, k: f.pos }); h.coin = 0; }
      if (h.tr) lootTreasure(G, f, f.pos);
    }
    W.turnEnd(G, f); endFigTurn(G, f);
    // infusions become strong at the end of the turn
    flushInf(G); G.cur = null;
    G.act = null; G.ask = null;
    if (checkEnd(G)) return;
    nextTurn(G);
  }
  function flushInf(G) { (G.infq || []).forEach(function (e) { G.el[e] = 2; ev(G, { e: 'infuse', el: e }); }); G.infq = []; }
  function endFigTurn(G, f) {
    Object.keys(f.cond).forEach(function (c) { if (!TIMED[c]) return; if (f.cond[c] === 'keep') f.cond[c] = 'go'; else delete f.cond[c]; });
  }
  function addCond(G, f, c) {
    if (c === 'crs') { var deck = f.team === 'h' ? (f.amd || (f.owner && fig(G, f.owner) && fig(G, f.owner).amd)) : G.mamd; if (f.kind === 'boss' && (D.BOSS[f.type].imm || []).indexOf(c) >= 0) { ev(G, { e: 'immune', id: f.id, c: c }); return; } if (addTmp(G, deck, 'curse')) ev(G, { e: 'cond', id: f.id, c: c }); return; }
    if (f.kind === 'obj') return;
    if (f.kind === 'boss' && (D.BOSS[f.type].imm || []).indexOf(c) >= 0) { ev(G, { e: 'immune', id: f.id, c: c }); return; }
    f.cond[c] = (G.cur === f.id || (G.curMon && G.curMon === f.id)) ? 'keep' : (TIMED[c] ? 'go' : 1);
    ev(G, { e: 'cond', id: f.id, c: c });
  }

  // which halves may be played first/second
  function halfOptions(G, f) {
    var opts = [], sel = f.sel, used = G.act.used;
    var left = sel.filter(function (c) { return used.indexOf(c) < 0; });
    var halves = G.act.step === 'first' ? ['top', 'bot'] : [G.act.firstHalf === 'top' ? 'bot' : 'top'];
    left.forEach(function (c) { halves.forEach(function (h) { opts.push({ t: 'half', c: c, h: h }); opts.push({ t: 'half', c: c, h: h, basic: 1 }); }); });
    return opts;
  }
  function playHalf(G, f, mv) {
    var A = G.act;
    A.used.push(mv.c); delete A.more;
    if (A.step === 'first') A.firstHalf = mv.h;
    var card = D.CARD[mv.c];
    var text = mv.basic ? (mv.h === 'top' ? 'a2' : 'm2') : ((f.ctext && f.ctext[mv.c + ':' + mv.h]) || (mv.h === 'top' ? card.top : card.bot));
    A.cur = { c: mv.c, h: mv.h, basic: !!mv.basic, did: false, lost: false, persist: false };
    A.q = clone(parse(text)); A.i = 0;
    ev(G, { e: 'half', id: f.id, c: mv.c, h: mv.h, basic: !!mv.basic });
    runActions(G, f);
  }
  function cardDone(G, f) {
    var A = G.act, cur = A.cur, c = cur.c;
    if (f.exh) { A.cur = null; G.act = null; G.ask = null; return nextTurn(G); }
    var hi = f.hand.indexOf(c); if (hi >= 0) f.hand.splice(hi, 1);
    if (cur.persist) { f.active.push({ c: c, pid: cur.pid }); }
    else if (cur.lost && !cur.basic) f.lost.push(c); else f.disc.push(c);
    if (cur.xp && cur.did && !cur.basic) { f.sxp += cur.xp; ev(G, { e: 'xp', id: f.id, n: cur.xp }); }
    A.cur = null;
    if (A.step === 'first') { A.step = 'second'; G.ask = { h: 'second', id: f.id }; if (f.exh) return endHeroTurn(G, f); }
    else turnOver(G, f, cur.struck);
  }
  function canConsume(G, e) { return e === 'any' ? EL.filter(function (x) { return G.el[x] > 0; })[0] || null : (G.el[e] > 0 ? e : null); }
  function useConsume(G, a, shared) {
    if (!a.use) return;
    var e = a.use.e, have = canConsume(G, e);
    if (shared && !have) have = e === 'any' ? Object.keys(shared)[0] : (shared[e] ? e : null);
    if (!have) return;
    if (G.el[have] > 0) { G.el[have] = 0; ev(G, { e: 'consume', el: have }); if (shared) shared[have] = 1; }
    var b = a.use.b, m;
    if ((m = /^\+(\d+)$/.exec(b))) a.v = (a.v || 0) + +m[1];
    else if ((m = /^\+(\d+)r$/.exec(b))) a.r = (a.r || 0) + +m[1];
    else if ((m = /^\+(\d+)t$/.exec(b))) a.tg = (a.tg || 1) + +m[1];
    else if ((m = /^xp(\d+)$/.exec(b))) a.xpb = +m[1];
    else if ((m = /^h(\d+)$/.exec(b))) a.healSelf = +m[1];
    else if (CONDS.indexOf(b) >= 0 || b === 'crs') (a.cond = a.cond || []).push(b);
    else if ((m = /^push(\d+)$/.exec(b))) a.push = +m[1];
    a.used = 1;
  }
  // run actions of the current half until one needs a choice
  function runActions(G, f) {
    var A = G.act;
    if (A.wait) { var w = A.wait; delete A.wait; if (w === 'end') return turnOver(G, f); G.ask = { h: w, id: f.id }; return; }
    while (A.i < A.q.length) {
      var a = A.q[A.i];
      if (f.exh) return cardDone(G, f);
      if (!a.done0) {
        if (a.use && a.useOk == null && canConsume(G, a.use.e)) { G.ask = { h: 'consume', id: f.id, e: canConsume(G, a.use.e), b: a.use.b, any: a.use.e === 'any' }; return; }
        a.done0 = 1; if (a.useOk === 0) a.use = null; useConsume(G, a); if (a.xpb) A.cur.xp = (A.cur.xp || 0) + a.xpb;
      }
      var need = heroAction(G, f, a);
      if (need) { G.ask = need; return; }
      if (a.ok && !/^(xp|lost|infuse)$/.test(a.t)) delete A.more;
      A.i++;
    }
    cardDone(G, f);
  }
  function itemBonus(f, kind) { var v = 0; (f.armed || []).forEach(function (x) { if (x.k === kind) v += x.v; }); return v; }
  function persBonus(G, f, kind, spend) {
    var v = 0;
    f.pers.forEach(function (p) { if (p.k === kind && p.n > 0) { v += p.v; if (spend) p.n--; } });
    if (spend) cleanPers(G, f);
    return v;
  }
  function cleanPers(G, f) {
    f.pers.filter(function (p) { return p.n <= 0; }).forEach(function (p) {
      var j = f.active.findIndex(function (x) { return x.pid === p.pid; });
      if (j >= 0) { f.lost.push(f.active[j].c); f.active.splice(j, 1); ev(G, { e: 'persgone', id: f.id, c: p.c }); }
    });
    f.pers = f.pers.filter(function (p) { return p.n > 0; });
  }
  // a walk may be done in pieces: the steps left stay usable until the next ability starts (one ability, never between two targets)
  function moreHexes(G, f) {
    var M = G.act && G.act.more; if (!M || !f || f.exh || f.pos !== M.pos || f.cond.imm) return {};
    var R = reach(G, f, M.v, { hero: 1 }), o = {}; Object.keys(R).forEach(function (k) { if (k !== f.pos && !figAt(G, k) && R[k].c <= M.v && stand(G.hex[k])) o[k] = R[k].c; }); return o;
  }
  function moreMoves(G) { var A = G.ask, f = A && A.id && fig(G, A.id); return G.act && G.act.more ? Object.keys(moreHexes(G, f)).map(function (k) { return { t: 'more', k: k }; }) : []; }
  function targetsFrom(G, f, a, k) { var p = f.pos; f.pos = k; var n = attackTargets(G, f, a).length; f.pos = p; return n; }
  // the turn passes by itself only when nothing is left to choose, and either the blow is struck or the next in line is another hero (nothing is revealed: undo still works)
  function friendNext(G) { var o = G.order[G.ti + 1], n = o && o.id && fig(G, o.id); return !!n && !n.exh && !n.cond.wnd && !G.figs.some(function (s) { return s.owner === n.id; }); }
  var LATE = { heal: 1, cure: 1, shd: 1, ret: 1, inv: 1, str: 1, inf: 1, bls: 1, stamina: 1 };
  function turnOver(G, f, struck) {
    if (!G.hands || f.exh || !f.pos || G.done || ((struck || friendNext(G)) && !moreMoves0(G, f) && !W.uses(G, f).length && !f.items.some(function (it) { return it.st === 'ok' && LATE[D.ITEM_BY[it.id].k]; }))) return endHeroTurn(G, f);
    G.act.step = 'end'; G.ask = { h: 'end', id: f.id };
  }
  function moreMoves0(G, f) { return Object.keys(moreHexes(G, f)).length; }
  // returns an ask when the player must choose, else performs the action and returns null
  function heroAction(G, f, a) {
    var A = G.act;
    switch (a.t) {
      case 'move': {
        if (f.cond.imm) return null;
        var mv = a.v + itemBonus(f, 'mov') + persBonus(G, f, 'mov', false);
        if (mv <= 0) return null;
        if (itemBonus(f, 'jmp')) a.jump = 1;
        var R = reach(G, f, mv, { jump: a.jump, hero: 1 });
        var ks = Object.keys(R).filter(function (k) { return k !== f.pos && !figAt(G, k) && R[k].c <= mv && stand(G.hex[k]); });
        if (!ks.length) { ev(G, { e: 'noop', id: f.id, why: 'No room to move' }); return null; }
        return { h: 'move', id: f.id, v: mv, hexes: ks, jump: !!a.jump };
      }
      case 'atk': {
        if (f.cond.dis) return null;
        if (a.ids) {   // everybody the blow reaches, one after another in the player's order
          var on = a.ids.filter(function (id) { var o = fig(G, id); return o && o.pos && !o.exh && a.hits.indexOf(id) < 0; });
          if (on.length) return { h: 'target', id: f.id, ids: on, a: a, left: on.length, set: 1 };
          spendAtk(G, f); return null;
        }
        if (a.aoe && D.AOE[a.aoe]) { var ops = aoeOptions(G, f, a); if (!ops.length) { ev(G, { e: 'noop', id: f.id, why: 'No foe in the area' }); return null; } return { h: 'aoe', id: f.id, a: a, opts: ops }; }
        if (a.all) { var adj = enemiesOf(G, f).filter(function (o) { return o.pos && dist(o.pos, f.pos) === 1; }); if (!adj.length) return null; if (G.hands) { a.ids = adj.map(function (o) { return o.id; }); a.hits = []; return heroAction(G, f, a); } adj.forEach(function (o) { if (!f.exh && f.pos) doAttack(G, f, o, a); }); A.cur.did = a.ok = true; spendArmed(f, 'atk'); persBonus(G, f, 'atk', true); return null; }
        a.hits = a.hits || [];
        if (a.hits.length >= (a.tg || 1)) return null;
        var tg = attackTargets(G, f, a).filter(function (o) { return a.hits.indexOf(o.id) < 0; });
        if (!tg.length && !a.hits.length && G.act.more && Object.keys(moreHexes(G, f)).some(function (k) { return targetsFrom(G, f, a, k); })) return { h: 'target', id: f.id, ids: [], a: a, left: a.tg || 1 };   // not in reach yet: the steps left can close the gap
        if (!tg.length) { if (!a.hits.length) ev(G, { e: 'noop', id: f.id, why: 'No foe in reach' }); return null; }
        return { h: 'target', id: f.id, ids: tg.map(function (o) { return o.id; }), a: a, left: (a.tg || 1) - a.hits.length };
      }
      case 'heal': {
        var amt = a.v;
        if (a.self || !a.r) { healFig(G, f, amt, f); A.cur.did = a.ok = true; return null; }
        var al = G.figs.filter(function (o) { return o.team === 'h' && o.pos && !o.exh && o.kind !== 'obj' && rdist(G, f.pos, o.pos) <= a.r && los(G, f.pos, o.pos); });
        if (a.all) { al.forEach(function (o) { healFig(G, o, amt, f); }); A.cur.did = a.ok = true; return null; }
        if (a.healed) return null;
        if (al.length === 1) { healFig(G, al[0], amt, f); A.cur.did = a.ok = true; return null; }
        return { h: 'heal', id: f.id, ids: al.map(function (o) { return o.id; }), a: a };
      }
      case 'shield': if (a.r) { G.figs.filter(function (o) { return o.team === 'h' && o.pos && dist(o.pos, f.pos) <= a.r; }).forEach(function (o) { o.rnd.shd = (o.rnd.shd || 0) + a.v; }); } else f.rnd.shd = (f.rnd.shd || 0) + a.v; A.cur.did = a.ok = true; ev(G, { e: 'shield', id: f.id, v: a.v }); return null;
      case 'retal': f.rnd.ret = (f.rnd.ret || 0) + a.v; f.rnd.retr = Math.max(f.rnd.retr || 1, a.r || 1); A.cur.did = a.ok = true; ev(G, { e: 'retal', id: f.id, v: a.v }); return null;
      case 'call': if (!f.clap || f.clap.in) return null; f.clap = { in: 1 }; ev(G, { e: 'clap', id: f.id, s: 'in' }); A.cur.did = a.ok = true; return null;
      case 'drag': {
        var dr = attackTargets(G, f, { r: a.r || 2 }).filter(function (o) { return o.kind !== 'obj' && dist(o.pos, f.pos) > 1; }).sort(function (x, y) { return dist(x.pos, f.pos) - dist(y.pos, f.pos); });
        if (!dr.length) { ev(G, { e: 'noop', id: f.id, why: 'No foe to pull' }); return null; }
        dr.forEach(function (o) { pushPull(G, f, o, a.v, -1); }); A.cur.did = a.ok = true; return null;
      }
      case 'hexes': for (var hx = 0; hx < a.v; hx++) addTmp(G, G.mamd, 'curse'); ev(G, { e: 'hexed', id: f.id, n: a.v }); A.cur.did = a.ok = true; return null;
      case 'give': case 'force': case 'fmove': {
        if (a.fin) return null;
        if (!a.who) { var wh = cmdFigs(G, f, a); if (!wh.length) { ev(G, { e: 'noop', id: f.id, why: a.t === 'give' ? 'No friend can hit anybody' : a.t === 'force' ? 'No foe stands next to another' : 'No foe in reach' }); return null; } return { h: 'cmd', id: f.id, a: a, ids: wh.map(function (o) { return o.id; }) }; }
        var wf = fig(G, a.who); if (!wf || !wf.pos) return null;
        if (a.t === 'fmove') { var RR = reach(G, wf, a.v, { fly: monFly(G, wf) }), mk = Object.keys(RR).filter(function (k) { return k !== wf.pos && RR[k].c <= a.v && !figAt(G, k) && stand(G.hex[k]) && G.hex[k].t !== 'door'; }); return mk.length ? { h: 'cmdhex', id: f.id, a: a, hexes: mk } : null; }
        var ct = cmdTargets(G, wf, a); return ct.length ? { h: 'cmdtgt', id: f.id, a: a, ids: ct.map(function (o) { return o.id; }) } : null;
      }
      case 'dig': { if (a.got) return null; var dg = digHexes(G, f, a.v); if (!dg.length) { ev(G, { e: 'noop', id: f.id, why: 'No obstacle to break' }); return null; } return { h: 'dig', id: f.id, a: a, hexes: dg }; }
      case 'heap': { if (a.got) return null; var hp = heapHexes(G, f); return hp.length ? { h: 'heap', id: f.id, a: a, hexes: hp } : null; }
      case 'loot': lootAround(G, f, a.v); A.cur.did = a.ok = true; return null;
      case 'infuse': (G.infq = G.infq || []).push(a.e === 'any' ? 'fire' : a.e); A.cur.did = a.ok = true; return null;
      case 'xp': if (A.q.slice(0, A.i).some(function (x) { return x.ok && x.t !== 'infuse'; }) || A.i === 0) A.cur.xp = (A.cur.xp || 0) + a.v; return null;   // XP only when the half's ability was really performed (truth ACT-40)
      case 'lost': A.cur.lost = true; return null;
      case 'selfc': addCond(G, f, a.c); A.cur.did = a.ok = true; return null;
      case 'blessall': G.figs.filter(function (o) { return o.kind === 'hero' && !o.exh; }).forEach(function (o) { addTmp(G, o.amd, 'bless'); }); ev(G, { e: 'bless' }); A.cur.did = a.ok = true; return null;
      case 'pers': {
        var pid = 'p' + (G.uid++);
        f.pers.push({ pid: pid, k: a.k, v: a.v, n: a.n, c: A.cur.c }); A.cur.persist = !A.cur.basic; A.cur.pid = pid; A.cur.did = a.ok = true;
        ev(G, { e: 'pers', id: f.id, k: a.k, v: a.v, n: a.n }); return null;
      }
      case 'recover': {
        if (a.got == null) a.got = 0;
        if (a.got >= a.v || !f.disc.length) return null;
        return { h: 'recover', id: f.id, cs: f.disc.slice() };
      }
      case 'summon': {
        var spots = nb(f.pos).filter(function (k) { return passable(G, k, f) && !figAt(G, k) && seen(G, k) && G.hex[k].t !== 'door'; });
        if (!spots.length) return null;
        return { h: 'summon', id: f.id, hexes: spots, sid: a.id };
      }
    }
    return null;
  }
  function spendAtk(G, f) { spendArmed(f, 'atk'); spendArmed(f, 'adv'); spendArmed(f, 'rng'); persBonus(G, f, 'atk', true); }
  // ---------- commands, broken and raised obstacles ----------
  function monFly(G, m) { var s = m.kind === 'mon' ? monStats(m.type, G.L, m.elite) : D.BOSS[m.type] || {}; return !!s.fly; }
  function cmdTargets(G, w, a) {   // give: the friend's foes within its reach; force: any other foe next to the foe
    if (a.t === 'give') return attackTargets(G, w, (a.w || 1) > 1 ? { r: a.w } : {});
    return G.figs.filter(function (o) { return o !== w && o.team === 'm' && o.pos && dist(o.pos, w.pos) === 1; });
  }
  function cmdFigs(G, f, a) {
    var ok = function (o) { return o.pos && !o.exh && o.kind !== 'obj' && rdist(G, f.pos, o.pos) <= a.r && los(G, f.pos, o.pos); };
    if (a.t === 'give') return G.figs.filter(function (o) { return o.team === 'h' && o !== f && !o.ally && ok(o) && cmdTargets(G, o, a).length; });
    return G.figs.filter(function (o) { return o.team === 'm' && !o.cond.inv && ok(o) && (a.t === 'fmove' ? o.kind === 'mon' : cmdTargets(G, o, a).length); });
  }
  function digHexes(G, f, r) { return Object.keys(G.hex).filter(function (k) { return G.hex[k].t === 'o' && seen(G, k) && dist(f.pos, k) <= r && (r === 1 || los(G, f.pos, k)); }); }
  // an obstacle may never cut the room in two (published rule for placed obstacles)
  function heapHexes(G, f) {
    var free = function (k) { var h = G.hex[k]; return h && seen(G, k) && stand(h) && !(h.t === 'door' && h.lock); };
    return nb(f.pos).filter(function (k) {
      var h = G.hex[k]; if (!h || !seen(G, k) || h.t !== 'f' || h.coin || h.tr || h.ex || h.plate || figAt(G, k)) return false;
      var st = [f.pos], got = {}; got[f.pos] = 1; while (st.length) nb(st.pop()).forEach(function (n) { if (n !== k && !got[n] && free(n)) { got[n] = 1; st.push(n); } });
      return Object.keys(G.hex).every(function (x) { return x === k || !free(x) || got[x]; });
    });
  }
  var ON_HIT = { atk: 1, prc: 1, cnd: 1, psh: 1, pll: 1 };   // item effects that ride on the next attack and are spent with it
  function spendArmed(f, kind) { f.armed = (f.armed || []).filter(function (x) { return kind === 'atk' ? !ON_HIT[x.k] : x.k !== kind; }); }

  // ---------- movement ----------
  function passable(G, k, f, o) {
    var h = G.hex[k]; if (!h) return false;
    if (!seen(G, k)) return false;
    if (!stand(h) && (W.solid(h) || !(o && (o.jump || o.fly)))) return false;
    if (h.t === 'door' && !h.open && (f.team !== 'h' || h.lock)) return false;
    return true;
  }
  // Dijkstra: cost to reach each hex. Enemies block (unless jump/fly), allies can be passed. Traps cost a lot for monsters (they avoid them).
  function reach(G, f, maxc, o) {
    o = o || {};
    var fly = o.fly || o.jump, R = {}, q = [{ k: f.pos, c: 0, p: 0 }]; R[f.pos] = { c: 0, from: null, pen: 0 };
    var key = o.hero ? function (c, p) { return c + p * 0.001; } : function (c, p) { return p * 1000 + c; };
    while (q.length) {
      q.sort(function (x, y) { return key(x.c, x.p) - key(y.c, y.p); });
      var cur = q.shift(); if (key(cur.c, cur.p) > key(R[cur.k].c, R[cur.k].pen)) continue;
      nb(cur.k).forEach(function (k) {
        if (!passable(G, k, f, { fly: fly })) return;
        var occ = figAt(G, k);
        if (occ && occ.team !== f.team && !fly) return;
        if (occ && occ.kind === 'obj' && !fly) return;
        var h = G.hex[k], step = (!fly && (h.t === 'diff' || W.slow(G, h, f))) ? 2 : 1, pen = cur.p;
        if (!fly && (h.t === 'trap' || h.t === 'haz')) pen += 1;
        if (h.t === 'door' && !h.open && f.team === 'h') { /* a hero may step into a closed door: it opens */ }
        var c = cur.c + step;
        if (maxc != null && c > maxc) return;
        if (!R[k] || key(c, pen) < key(R[k].c, R[k].pen)) { R[k] = { c: c, from: cur.k, pen: pen }; q.push({ k: k, c: c, p: pen }); }
      });
    }
    return R;
  }
  function pathTo(R, k) { var p = []; while (k && R[k] && R[k].from != null) { p.unshift(k); k = R[k].from; } return p; }
  function walk(G, f, path, o) {
    o = o || {};
    var from = f.pos;
    for (var i = 0; i < path.length; i++) {
      var k = path[i], last = i === path.length - 1;
      f.pos = k;
      var h = G.hex[k];
      if (f.clap && f.clap.at === k) { f.clap = { in: 1 }; ev(G, { e: 'clap', id: f.id, s: 'in' }); }
      if (h.plate && f.team === 'h' && last) pressPlate(G, f, k);
      if (o.jump && !last) continue;
      if (h.t === 'door' && !h.open) { h.open = true; G.dopen = null; ev(G, { e: 'door', k: k }); h.rooms.forEach(function (r) { reveal(G, r); }); W.door(G); }
      W.enter(G, f, k);
      if (!o.fly) {
        if (h.t === 'trap') { var td = h.td != null ? h.td : D.trapDmg(G.L), tc = h.tc; ev(G, { e: 'trap', id: f.id, k: k, v: td, c: tc }); h.t = 'f'; delete h.tc; delete h.td; if (tc) addCond(G, f, tc); damage(G, f, td, null); if (!fig(G, f.id) || f.exh) { ev(G, { e: 'move', id: f.id, path: [from].concat(path.slice(0, i + 1)) }); return; } }
        else if (h.t === 'haz') { var hd = Math.floor(D.trapDmg(G.L) / 2); ev(G, { e: 'haz', id: f.id, k: k, v: hd }); damage(G, f, hd, null); if (!fig(G, f.id) || f.exh) { ev(G, { e: 'move', id: f.id, path: [from].concat(path.slice(0, i + 1)) }); return; } }
      }
    }
    ev(G, { e: 'move', id: f.id, path: [from].concat(path), jump: !!o.jump });
  }

  // a floor plate: when a hero or friend ends a walk on it, every barred door opens (once)
  function pressPlate(G, f, k) {
    var L = Object.keys(G.hex).filter(function (x) { return G.hex[x].lock; }); if (!L.length) return;
    ev(G, { e: 'plate', id: f.id, k: k });
    L.forEach(function (x) { var d = G.hex[x]; delete d.lock; d.open = true; G.dopen = null; ev(G, { e: 'door', k: x }); d.rooms.forEach(function (r) { reveal(G, r); }); });
  }

  // ---------- line of sight ----------
  function cubeRound(x, z) { var y = -x - z, rx = Math.round(x), ry = Math.round(y), rz = Math.round(z); var dx = Math.abs(rx - x), dy = Math.abs(ry - y), dz = Math.abs(rz - z); if (dx > dy && dx > dz) rx = -ry - rz; else if (dy <= dz) rz = -rx - ry; return K(rx, rz); }
  function blocksLos(G, k) { var h = G.hex[k]; if (!h) return true; if (!seen(G, k)) return true; if ((h.t === 'door' && !h.open) || W.solid(h)) return true; return false; }
  // walls change only when a room is revealed or a door opens: caches are keyed by that signature (kept outside G, which stays JSON)
  function wsig(G) { if (G.dopen == null) G.dopen = Object.keys(G.hex).filter(function (k) { return G.hex[k].t === 'door' && G.hex[k].open; }).join(';'); var hk = Object.keys(G.hex); return G.sc + '|' + hk.length + hk[0] + hk[hk.length - 1] + (G.tut ? 't' : '') + Object.keys(G.rev).join(',') + '|' + G.dopen + '|' + (G.wv || 0) + (G.wv ? Object.keys(G.hex).filter(function (k) { return W.solid(G.hex[k]); }).join(';') : ''); }
  var WC = { sig: null, los: {}, rng: {} };
  function wcache(G) { var sg = wsig(G); if (WC.sig !== sg) WC = { sig: sg, los: {}, rng: {} }; return WC; }
  // range = hexes on the shortest path counted around walls, through figures, obstacles and traps (truth LOS-3/4)
  function rangeMap(G, from) {
    var C = wcache(G), M = C.rng[from]; if (M) return M;
    M = {}; M[from] = 0; var q = [from];
    for (var i = 0; i < q.length; i++) nb(q[i]).forEach(function (k) { if (M[k] == null && !blocksLos(G, k)) { M[k] = M[q[i]] + 1; q.push(k); } });
    return (C.rng[from] = M);
  }
  function rdist(G, a, b) { if (a === b) return 0; var d = rangeMap(G, a)[b]; return d == null ? 99 : d; }
  // line of sight: any corner of one hex to any corner of the other without touching a wall (truth LOS-1); figures and obstacles never block
  var S3 = Math.sqrt(3);
  function px(k) { var p = P(k); return [S3 * (p[0] + p[1] / 2), 1.5 * p[1]]; }
  function hexOfPx(x, y) { return cubeRound(S3 / 3 * x - y / 3, 2 / 3 * y); }
  function segClear(G, x1, y1, x2, y2, a, b) {
    var n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 8) + 2;
    for (var i = 1; i < n; i++) { var t = i / n, k = hexOfPx(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t); if (k !== a && k !== b && blocksLos(G, k)) return false; }
    return true;
  }
  function los(G, a, b) {
    if (a === b) return true;
    if (dist(a, b) > 3 && (D.SCEN[G.sc] || {}).reg === 'ink') return false;   // the ink library: nobody sees further than 3
    var C = wcache(G), key = a < b ? a + '>' + b : b + '>' + a; if (C.los[key] != null) return C.los[key];
    var A = px(a), B = px(b), ok = segClear(G, A[0], A[1], B[0], B[1], a, b);
    for (var i = 0; i < 6 && !ok; i++) for (var j = 0; j < 6 && !ok; j++) {
      var ai = Math.PI / 180 * (60 * i - 30), bj = Math.PI / 180 * (60 * j - 30), sh = 0.92;
      ok = segClear(G, A[0] + Math.cos(ai) * sh, A[1] + Math.sin(ai) * sh, B[0] + Math.cos(bj) * sh, B[1] + Math.sin(bj) * sh, a, b);
    }
    return (C.los[key] = ok);
  }
  function attackTargets(G, f, a) {
    var range = a.r ? a.r + (f.kind === 'hero' ? itemBonus(f, 'rng') : 0) : 1;
    return enemiesOf(G, f).filter(function (o) { return o.pos && !o.cond.inv && rdist(G, f.pos, o.pos) <= range && los(G, f.pos, o.pos); });
  }
  // printed area shapes (D.AOE): rotate by 60 degrees; melee shapes start next to the attacker, ranged shapes need one red hex in range
  function rot60(o, n) { var q = o[0], r = o[1]; for (var i = 0; i < n; i++) { var t = q; q = -r; r = t + r; } return [q, r]; }
  function aoePlacements(G, from, name, range) {
    var S = D.AOE[name], out = [], seenP = {}, F = P(from);
    var add = function (hs) { var ks = hs.filter(function (k) { return G.hex[k] && seen(G, k); }); var id = ks.slice().sort().join(';'); if (!ks.length || seenP[id]) return; seenP[id] = 1; out.push(ks); };
    for (var r = 0; r < 6; r++) {
      var cells = S.h.map(function (o) { return rot60(o, r); });
      if (S.melee) add(cells.map(function (c) { return K(F[0] + c[0], F[1] + c[1]); }));
      else { var RM = rangeMap(G, from); Object.keys(RM).forEach(function (k) { if (RM[k] > range || k === from) return; var T = P(k); cells.forEach(function (c0) { add(cells.map(function (c) { return K(T[0] + c[0] - c0[0], T[1] + c[1] - c0[1]); }).filter(function (x) { return x !== from; })); }); }); }
    }
    return out;
  }
  function aoeOptions(G, f, a) {
    var range = (a.r || 0) + (f.kind === 'hero' && a.r ? itemBonus(f, 'rng') : 0), foes = enemiesOf(G, f).filter(function (o) { return o.pos && !o.cond.inv; }), opts = [], byIds = {};
    aoePlacements(G, f.pos, a.aoe, range).forEach(function (hs) {
      var ids = foes.filter(function (o) { return hs.indexOf(o.pos) >= 0 && los(G, f.pos, o.pos); }).map(function (o) { return o.id; });
      if (!ids.length) return; var key = ids.slice().sort().join(','); if (byIds[key]) return; byIds[key] = 1; opts.push({ hexes: hs, ids: ids });
    });
    opts.sort(function (x, y) { return y.ids.length - x.ids.length; });
    return opts;
  }

  // ---------- attacks and damage ----------
  function shieldOf(G, t) {
    var s = (t.rnd.shd || 0);
    if (t.kind === 'mon' || t.kind === 'boss') s += (t.kind === 'boss' ? (D.BOSS[t.type].shd || 0) : monStats(t.type, G.L, t.elite).shd || 0);
    if (t.kind === 'hero') { s += persBonus(G, t, 'shd', false); }
    if (t.kind === 'sum') s += D.SUMMON[t.type].shd || 0;
    return s;
  }
  function retalOf(G, t) {
    var r = (t.rnd.ret || 0), rr = t.rnd.retr || 1;
    if (t.kind === 'mon') { var st = monStats(t.type, G.L, t.elite); if (st.ret) { r += st.ret; rr = Math.max(rr, 1); } }
    if (t.kind === 'boss' && D.BOSS[t.type].ret) r += D.BOSS[t.type].ret;
    if (t.kind === 'hero') r += persBonus(G, t, 'ret', false);
    return { v: r, r: rr };
  }
  function deckOf(G, f) { if (f.kind === 'hero') return f.amd; if (f.kind === 'sum') { var o = fig(G, f.owner); return o ? o.amd : G.mamd; } return G.mamd; }
  function doAttack(G, att, tgt, a) {
    var base = a.v + (att.kind === 'hero' ? itemBonus(att, 'atk') + persBonus(G, att, 'atk', false) : 0);
    var ringer = clapOn(G, tgt); if (a.cl && ringer) base += a.cl; if (a.br && G.act && G.act.broke) base += a.br; if (a.addShd && att.kind === 'hero') base += shieldOf(G, att);
    if (a.clapOn && att.clap && att.clap.in) { base += 3; delete a.clapOn; att.clap = { on: tgt.id }; ev(G, { e: 'clap', id: att.id, t: tgt.id, s: 'on' }); }
    if (tgt.cond.poi) base += 1;
    base += W.bonus(G, att, tgt);
    var adv = !!att.cond.str || !!a.adv || (att.kind === 'hero' && itemBonus(att, 'adv') > 0);
    var dis = !!att.cond.mud || (a.r && dist(att.pos, tgt.pos) === 1);
    if (adv && dis) adv = dis = false;
    var deck = a.deck ? deckOf(G, fig(G, a.deck)) : deckOf(G, att), dr = drawFor(G, deck, adv ? 1 : dis ? -1 : 0, base), pick = dr.pick, m = dr.m, other = dr.other;
    var hi = att.kind === 'hero', sh = Math.max(0, shieldOf(G, tgt) - (a.pierce || 0) - (hi ? itemBonus(att, 'prc') : 0));
    var dmg = m.nul ? 0 : Math.max(0, m.v - sh);
    var e = { e: 'atk', a: att.id, t: tgt.id, base: base, mod: pick.map(function (c) { return c.v; }), other: other ? other.map(function (c) { return c.v; }) : null, adv: adv, dis: dis, near: dis && a.r && dist(att.pos, tgt.pos) === 1 ? 1 : 0, dk: a.deck || null, sh: sh, dmg: dmg, nul: m.nul, x2: m.x2 };
    ev(G, e);
    if (att.kind === 'hero') att.dealt += dmg;
    if (tgt.asleep) W.wake(G, tgt);
    W.struck(G, att);
    m.elems.forEach(function (x) { (G.infq = G.infq || []).push(x); });
    var pend0 = G.pend, alive = damage(G, tgt, dmg, att);
    var rest = { a: att.id, t: tgt.id, spec: a, conds: m.conds, heal: m.heal };
    if (G.pend && G.pend !== pend0 && G.pend.id === tgt.id) { G.pend.after = clone(rest); G.pend.prc = Math.max(0, (a.pierce || 0) + (hi ? itemBonus(att, 'prc') : 0) - shieldOf(G, tgt)); return; }
    attackRest(G, rest, alive);
  }
  // the part of an attack after its damage: conditions and push/pull (target still standing), modifier heal, retaliate
  function attackRest(G, R0, alive) {
    var att = fig(G, R0.a), tgt = fig(G, R0.t), a = R0.spec, m = { conds: R0.conds || [], heal: R0.heal }, hi = att && att.kind === 'hero';
    if (!att) return;
    if (a.fetch && att.clap && !att.clap.in && (att.clap.on === R0.t || att.clap.at)) { att.clap = { in: 1 }; ev(G, { e: 'clap', id: att.id, s: 'in' }); }
    if (tgt && tgt.kind === 'hero' && tgt.pos && att.pos && att.team !== tgt.team && dist(att.pos, tgt.pos) === 1) {   // barbed shield: my Shield hits back, armour does not help
      var bk = tgt.pers.filter(function (p) { return p.k === 'spk' && p.n > 0; })[0], bv = bk ? shieldOf(G, tgt) : 0;
      if (bk && bv > 0) { bk.n--; cleanPers(G, tgt); ev(G, { e: 'spikes', a: tgt.id, t: att.id, v: bv }); damage(G, att, bv, tgt); if (!fig(G, att.id)) return; }
    }
    if (alive && tgt && tgt.pos && !tgt.exh) {
      (a.cond || []).concat(m.conds, hi ? (att.armed || []).filter(function (x) { return x.k === 'cnd'; }).map(function (x) { return x.v; }) : []).forEach(function (c) { addCond(G, tgt, c); });
      var psh = (a.push || 0) + (hi ? itemBonus(att, 'psh') : 0);
      if (psh) shove(G, att, tgt, psh + W.push(G), 1);
      var pll = (a.pull || 0) + (hi ? itemBonus(att, 'pll') : 0); if (pll) shove(G, att, tgt, pll + W.push(G), -1);
    }
    if (m.heal && att.pos) healFig(G, att, m.heal, att);
    if (a.healSelf && att.pos) healFig(G, att, a.healSelf, att);
    // retaliate (only when the attacker is within the retaliate range)
    if (tgt && fig(G, tgt.id) && tgt.pos && !tgt.exh && fig(G, att.id) && att.pos && !att.exh) {
      var rt = retalOf(G, tgt);
      if (rt.v > 0 && rdist(G, tgt.pos, att.pos) <= rt.r) { ev(G, { e: 'retal-hit', a: tgt.id, t: att.id, v: rt.v }); damage(G, att, rt.v, tgt); }
    }
  }
  // returns true if the figure is still on the board afterwards
  function damage(G, t, n, src, noBlock) {
    if (n <= 0) return true;
    if (t.kind === 'hero') {
      // persistent "shield N vs next hits" charges are spent by hits that would deal damage
      persBonus(G, t, 'shd', true);
      // a lethal hit: the player may lose cards to ignore it (asked through G.pend when allowed)
      if (!noBlock && !G.pend && (t.hand.length >= 1 || t.disc.length >= 2) && G.blockAsk !== false) {
        G.pend = { h: 'block', id: t.id, n: n, src: src ? src.id : null };
        return true;
      }
    }
    if (t.asleep) W.wake(G, t);
    t.hp -= n; if (t.kind === 'hero') { t.taken = (t.taken || 0) + n; t.minhp = Math.min(t.minhp == null ? t.max : t.minhp, Math.max(0, t.hp)); } ev(G, { e: 'dmg', id: t.id, n: n, hp: t.hp }); if (t.kind === 'boss') W.fire(G, 'bosshp', t.hp * 100 / t.max);
    if (t.hp <= 0) { kill(G, t, src); return false; }
    return true;
  }
  function clapOn(G, t) { return heroes(G).filter(function (h) { return h.clap && h.clap.on === t.id; })[0] || null; }   // the Bellringer whose Clapper sticks in t
  function kill(G, t, src) {
    if (t.kind === 'hero') { t.hp = 0; exhaust(G, t, 'hp'); return; }
    var by = src && src.kind === 'sum' ? src.owner : src && src.team === 'h' ? src.id : G.act && G.act.force ? G.act.id : null;
    ev(G, { e: 'die', id: t.id, type: t.type, pos: t.pos, kind: t.kind, by: by, elite: t.elite ? 1 : 0 });
    if (G.act && G.act.force && by && !(src && src.kind === 'hero')) fig(G, by).kills++;
    var rg = clapOn(G, t); if (rg) { rg.clap = { at: t.pos }; ev(G, { e: 'clap', id: rg.id, k: t.pos, s: 'at' }); }
    if (src && src.kind === 'hero') src.kills++;
    if (src && src.kind === 'sum') { var ow = fig(G, src.owner); if (ow) ow.kills++; }
    if (t.kind === 'mon' && !t.summoned && G.hex[t.pos] && !G.nocoin) { G.hex[t.pos].coin = (G.hex[t.pos].coin || 0) + 1; }
    if (t.kind === 'sum') { var o = fig(G, t.owner); if (o) { var j = o.active.findIndex(function (x) { return x.sum === t.id; }); if (j >= 0) { o.lost.push(o.active[j].c); o.active.splice(j, 1); } } }
    if (t.kind === 'obj') { G.objKilled = (G.objKilled || 0) + 1; W.fire(G, 'obj', G.objKilled); }
    if (t.kind === 'mon') { G.nk = (G.nk || 0) + 1; W.fire(G, 'kills', G.nk); }
    if (t.prey) G.preyDown = 1;
    if (t.ally) G.allyLost = 1;
    if (t.kind === 'boss') G.bossKilled = (G.bossKilled || 0) + 1;
    removeFig(G, t);
  }
  function healFig(G, t, n, src) {
    if (t.cond.wnd || t.cond.poi) { var had = !!t.cond.poi; delete t.cond.wnd; delete t.cond.poi; ev(G, { e: 'cure', id: t.id }); if (had) { ev(G, { e: 'heal', id: t.id, n: 0 }); return; } }
    var h = Math.min(n, t.max - t.hp); t.hp += h; ev(G, { e: 'heal', id: t.id, n: h }); if (src && h) tally(G, { e: 'healed', id: src.id, n: h });
  }
  // hexes one step farther from (push) or closer to (pull) the attacker that the target can be moved into
  function shoveOpts(G, att, tgt, dir) {
    if (!att.pos || !tgt.pos) return [];
    var d0 = dist(att.pos, tgt.pos);
    return nb(tgt.pos).filter(function (k) { if (!(passable(G, k, tgt) || W.pit(G, k, tgt)) || figAt(G, k) || G.hex[k].t === 'door') return false; var d1 = dist(att.pos, k); return dir > 0 ? d1 > d0 : (d1 < d0 && k !== att.pos); });
  }
  // a hero attacker chooses each step (truth ACT-21/22); monsters and summons take the farthest / closest hex
  function shove(G, att, tgt, n, dir) {
    if (tgt.kind === 'obj') return;
    if (att.kind === 'hero' && !G.pend && G.pushAsk !== false) { var o = shoveOpts(G, att, tgt, dir); if (o.length > 1) { G.pend = { h: 'push', id: att.id, t: tgt.id, n: n, dir: dir, hexes: o }; return; } }
    pushPull(G, att, tgt, n, dir);
  }
  function pushPull(G, att, tgt, n, dir) {
    if (tgt.kind === 'obj') return;   // altars and idols stand fast
    for (var i = 0; i < n; i++) {
      if (!att.pos || !tgt.pos) return;   // attacker fell to retaliate / target died: nothing to push from
      var d0 = dist(att.pos, tgt.pos), best = null;
      nb(tgt.pos).forEach(function (k) {
        if (!(passable(G, k, tgt) || W.pit(G, k, tgt)) || figAt(G, k) || G.hex[k].t === 'door') return;
        var d1 = dist(att.pos, k);
        if (dir > 0 ? d1 > d0 : (d1 < d0 && k !== att.pos)) { if (!best || (dir > 0 ? d1 > best.d : d1 < best.d)) best = { k: k, d: d1 }; }
      });
      if (!best) break;
      if (W.pit(G, best.k, tgt)) { W.fall(G, tgt, best.k, att); return; }
      walk(G, tgt, [best.k], {});
      if (!fig(G, tgt.id)) break;
    }
  }
  function lootAround(G, f, r) {
    Object.keys(G.hex).forEach(function (k) {
      var h = G.hex[k]; if (!seen(G, k) || rdist(G, f.pos, k) > r) return;
      if (h.coin) { f.coins += h.coin; ev(G, { e: 'coin', id: f.id, n: h.coin, k: k }); h.coin = 0; }
      if (h.tr) lootTreasure(G, f, k);
    });
  }
  function lootTreasure(G, f, k) {
    var h = G.hex[k]; h.tr = 0; G.treasure = (G.treasure || 0) + 1;
    var sc = D.SCEN[G.sc], t = (sc.treasure || [])[G.treasure - 1] || { gold: 10 };
    if (t.rand) { var have = (G.trItems || []).map(function (x) { return x.item; }); heroes(G).forEach(function (x) { x.items.forEach(function (y) { have.push(y.id); }); }); var pool = D.ITEM.filter(function (x) { return have.indexOf(x.id) < 0; }); t = { item: pool[Math.floor(rnd(G) * pool.length)].id, rand: 1 }; }   // the random item deck (truth LOOT-7)
    if (t.gold) f.coins += 0, (G.trGold = G.trGold || {}), G.trGold[f.id] = (G.trGold[f.id] || 0) + t.gold;
    if (t.item) (G.trItems = G.trItems || []).push({ id: f.id, item: t.item });
    if (t.xp) f.sxp += t.xp;
    if (t.heal) healFig(G, f, t.heal, f);
    ev(G, { e: 'treasure', id: f.id, k: k, t: t }); W.fire(G, 'chest', G.treasure);
  }

  // ---------- monster turn ----------
  function startMonTurn(G, type) {
    var d = G.md[type]; var card = D.MDECK[d.fam][d.cur];
    var mons = G.figs.filter(function (f) { return f.type === type && f.pos && (f.kind === 'mon' || f.kind === 'boss'); });
    mons.sort(function (a, b) { return (b.elite ? 1 : 0) - (a.elite ? 1 : 0) || a.num - b.num; });
    if (!mons.length) return false;
    ev(G, { e: 'mturn', type: type, card: d.cur });
    G.mq = { type: type, ids: mons.map(function (m) { return m.id; }), i: 0, card: d.cur };
    return runMonQueue(G);
  }
  // returns true if we stopped for input (a block choice)
  function runMonQueue(G) {
    var Q = G.mq;
    while (Q && Q.i < Q.ids.length) {
      var m = fig(G, Q.ids[Q.i]);
      if (!m) { Q.i++; Q.started = 0; Q.ai = 0; continue; }
      if (!Q.started) { Q.started = 1; G.curMon = m.id; startTurnFx(G, m); if (!fig(G, m.id)) { Q.i++; Q.started = 0; continue; } Q.ai = 0; }
      var card = D.MDECK[G.md[Q.type].fam][Q.card];
      if (m.asleep) { endFigTurn(G, m); G.curMon = null; Q.i++; Q.started = 0; continue; }
      if (!m.cond.stn) {
        var acts = parse(card.a);
        while (Q.ai < acts.length) {
          var a = clone(acts[Q.ai]);
          Q.ai++;
          monsterStep(G, m, a, acts, Q);
          if (G.pend) { G.ask = G.pend; G.pend = null; G.resume = 'mon'; return true; }
          if (G.done || checkEnd(G)) return true;
          if (!fig(G, m.id)) break;
        }
      } else ev(G, { e: 'stunned', id: m.id });
      if (fig(G, m.id)) { W.turnEnd(G, m); endFigTurn(G, m); }
      G.curMon = null; Q.i++; Q.started = 0;
    }
    G.mq = null; G.curMon = null; flushInf(G);
    return false;
  }
  function monInfo(G, m) {
    if (m.kind === 'boss') { var b = D.BOSS[m.type]; return { mv: b.mv, atk: D.bossAtk(m.type, G.L), rng: b.rng || 0, fly: !!b.fly, poi: false, pierce: 0, tg: 1 }; }
    if (m.kind === 'sum') { var s = D.SUMMON[m.type]; return { mv: s.mv, atk: s.atk, rng: s.rng || 0, fly: !!s.fly, tg: 1 }; }
    var st = monStats(m.type, G.L, m.elite); return { mv: st.mv, atk: st.atk, rng: st.rng || 0, fly: !!st.fly, poi: !!st.poi, wnd: !!st.wnd, pierce: st.pierce || 0, tg: st.tg || 1, mud: !!st.mud };
  }
  function monsterAttackSpec(G, m, a, info) {
    var x = { v: (a.rel ? info.atk + a.v : a.v), r: (a.r != null && !a.rrel) ? a.r : (info.rng ? info.rng + (a.r || 0) : 0), tg: a.tg || info.tg, pierce: (a.pierce || 0) + (info.pierce || 0), cond: (a.cond || []).slice(), push: a.push, pull: a.pull, all: a.all, adv: a.adv, aoe: a.aoe };
    if (info.poi) x.cond.push('poi'); if (info.wnd) x.cond.push('wnd'); if (info.mud) x.cond.push('mud');
    if (a.use) { x.use = a.use; useConsume(G, x, G.mq ? (G.mq.cons = G.mq.cons || {}) : null); }
    return x;
  }
  // one action of a monster ability card. Move uses the NEXT attack on the card to pick where to go.
  function monsterStep(G, m, a, acts, Q) {
    var info = monInfo(G, m);
    if (a.t === 'move') {
      if (m.cond.imm || info.mv == null) return;   // a dash for move: it never moves (truth MON-3)
      var nextAtk = null; for (var j = Q.ai; j < acts.length && info.atk != null; j++) if (acts[j].t === 'atk') { nextAtk = monsterAttackSpec(G, m, clone(acts[j]), info); break; }
      var mv = a.rel ? info.mv + a.v : a.v; if (mv <= 0) return;
      monMove(G, m, mv, nextAtk || { r: 0, tg: 1 }, info);
    } else if (a.t === 'atk') {
      if (m.cond.dis || info.atk == null) return;   // a dash for attack: it never attacks (truth MON-3)
      var spec = monsterAttackSpec(G, m, a, info);
      monAttack(G, m, spec, Q);
    } else if (a.t === 'heal') {   // h2 = self; h2 r3 = the most hurt ally (or self) within range 3 and line of sight
      var ht = m; if (a.r) G.figs.forEach(function (o) { if (o.team === m.team && o.pos && o.kind !== 'obj' && o.hp < o.max && rdist(G, m.pos, o.pos) <= a.r && los(G, m.pos, o.pos) && o.max - o.hp > ht.max - ht.hp) ht = o; });
      healFig(G, ht, a.v, m);
    }
    else if (a.t === 'shield') { m.rnd.shd = (m.rnd.shd || 0) + a.v; ev(G, { e: 'shield', id: m.id, v: a.v }); }
    else if (a.t === 'retal') { m.rnd.ret = (m.rnd.ret || 0) + a.v; m.rnd.retr = a.r || 1; ev(G, { e: 'retal', id: m.id, v: a.v }); }
    else if (a.t === 'infuse') { (G.infq = G.infq || []).push(a.e === 'any' ? 'dark' : a.e); }
    else if (a.t === 'selfc') addCond(G, m, a.c);
    else if (a.t === 'summon') monSummon(G, m, a.id);
    else if (a.t === 'special') bossSpecial(G, m, a.v, Q);
  }
  function summonTurn(G, s) {
    var acts = parse(D.SUMMON[s.type].act), Q = { i: 0, ai: 0 };
    G.curMon = s.id;
    for (var i = 0; i < acts.length; i++) { Q.ai = i + 1; monsterStep(G, s, clone(acts[i]), acts, Q); if (!fig(G, s.id) || G.done) break; }
    G.curMon = null;
  }
  function monSummon(G, m, type) {
    var info = monInfo(G, m), foc = findFocus(G, m, { r: 0, tg: 1 }, info);
    var spot = nb(m.pos).filter(function (k) { return passable(G, k, m) && !figAt(G, k) && G.hex[k].t !== 'door'; }).sort(function (a, b) { return foc ? rdist(G, a, foc.pos) - rdist(G, b, foc.pos) : 0; })[0];   // nearest the focus (truth MON-13)
    if (!spot) return;
    var st = foeSheet(G, type, false);
    var used = G.figs.filter(function (f) { return f.type === type; }).map(function (f) { return f.num; }), n = 1; while (used.indexOf(n) >= 0) n++;
    var f = { id: 'm' + (G.uid++), kind: 'mon', team: 'm', type: type, elite: false, pos: spot, hp: st.hp, max: st.hp, cond: {}, rnd: {}, num: n, summoned: 1 };
    G.figs.push(f); ensureDeck(G, type, D.MON[type].deck); ev(G, { e: 'spawn', id: f.id, summoned: 1, f: clone(f) });
    // summoned this round: it does not act this round (it was not on the board when cards were drawn)
  }
  function bossSpecial(G, m, n, Q) {
    var sp = D.BOSS[m.type].sp[n - 1]; ev(G, { e: 'special', id: m.id, n: n, text: sp.text }); if (G.mq) G.mq.asked = 1;   // a special runs through in one go
    parse(sp.a).forEach(function (a) { if (G.pend) return; if (!fig(G, m.id)) return; monsterStep(G, m, clone(a), parse(sp.a), { ai: 99 }); });
  }
  // focus: the enemy the monster can attack with the least movement; ties -> closest -> lowest initiative
  function initOf(G, f) {
    if (f.kind === 'hero') { var o = G.order.filter(function (x) { return x.id === f.id; })[0]; return o ? o.init : 99; }
    if (f.kind === 'sum') { var ow = fig(G, f.owner); return ow ? initOf(G, ow) - 0.5 : 99; }
    var d = G.md[f.type]; return d && d.cur != null ? D.MDECK[d.fam][d.cur].i : 99;
  }
  function attackHexes(G, m, tgt, r) {
    var range = r || 1, RM = rangeMap(G, tgt.pos);
    return Object.keys(RM).filter(function (k) { return RM[k] <= range && G.hex[k] && stand(G.hex[k]) && los(G, k, tgt.pos); });
  }
  function findFocus(G, m, spec, info) {
    var Q = G.mq; if (Q && Q.foc && Q.foc[m.id] !== undefined) { var fx = Q.foc[m.id] && fig(G, Q.foc[m.id]); if (fx && fx.pos && !fx.cond.inv) return fx; if (Q.foc[m.id] === null) return null; }
    var r = findFocus0(G, m, spec, info); if (Q && Q.ids && Q.ids.indexOf(m.id) >= 0) { Q.foc = Q.foc || {}; Q.foc[m.id] = r ? r.id : null; } return r;
  }
  function findFocus0(G, m, spec, info) {
    var R = reach(G, m, null, { fly: info.fly }), best = null;
    var foes = G.figs.filter(function (o) { return o.team !== m.team && o.pos && !o.exh && !o.cond.inv && o.kind !== 'obj'; });
    foes.forEach(function (o) {
      var range = spec.r || 1, bc = null;
      attackHexes(G, m, o, range).forEach(function (k) { var x = R[k]; if (!x) return; var oc = figAt(G, k); if (oc && oc !== m) return; var c = x.c + x.pen * 1000; if (bc === null || c < bc) bc = c; });
      if (bc === null) return;
      var key = [bc, dist(m.pos, o.pos), initOf(G, o)];
      if (!best || key[0] < best.key[0] || (key[0] === best.key[0] && (key[1] < best.key[1] || (key[1] === best.key[1] && key[2] < best.key[2])))) best = { f: o, key: key };
    });
    return best ? best.f : null;
  }
  function monMove(G, m, mv, spec, info) {
    var focus = findFocus(G, m, spec, info); if (!focus) return;
    var R = reach(G, m, null, { fly: info.fly }), range = spec.r || 1;
    var good = function (k) { return rdist(G, k, focus.pos) <= range && los(G, k, focus.pos) && (!figAt(G, k) || figAt(G, k) === m); };
    // hexes it can stop on this turn
    var stops = Object.keys(R).filter(function (k) { return R[k].c <= mv && stand(G.hex[k]) && (!figAt(G, k) || figAt(G, k) === m); });
    var ranged = range > 1;
    // walking distance from every hex to the nearest free hex it could attack the focus from (enemies block, traps cost extra)
    var FLD = {}, fq = attackHexes(G, m, focus, range).filter(function (h) { return R[h] && (!figAt(G, h) || figAt(G, h) === m); });
    fq.forEach(function (h) { FLD[h] = 0; });
    for (var qi = 0; qi < fq.length; qi++) nb(fq[qi]).forEach(function (k) { if (FLD[k] != null || !R[k]) return; FLD[k] = FLD[fq[qi]] + 1; fq.push(k); });
    var score = function (k) {
      var x = R[k], s = 0;
      if (good(k)) {
        s += 10000;
        if (ranged && dist(k, focus.pos) === 1) s -= 3000;   // ranged monsters avoid being adjacent (disadvantage)
        var extra = G.figs.filter(function (o) { return o.team !== m.team && o.pos && o !== focus && !o.cond.inv && rdist(G, k, o.pos) <= range && los(G, k, o.pos); }).length;
        s += Math.min(extra, (spec.tg || 1) - 1) * 500;
      } else {
        // get as close as possible to a hex it could attack from
        s -= (FLD[k] == null ? 999 : FLD[k]) * 10;
      }
      s -= x.pen * 100000; s -= x.c;
      return s;
    };
    var bestK = m.pos, bestS = score(m.pos);
    stops.forEach(function (k) { var s = score(k); if (s > bestS) { bestS = s; bestK = k; } });
    if (bestK === m.pos) return;
    if (G.hands && m.team === 'm' && G.mq && !G.mq.asked && !G.pend) {   // equally good for the foe: the players decide (truth AI-18), once per foe group
      var tie = stops.filter(function (k) { return score(k) === bestS; }), own = focus.kind === 'hero' ? focus : fig(G, focus.owner); if (!own || own.exh) own = liveHeroes(G)[0];
      if (tie.length > 1 && own) { G.mq.asked = 1; G.pend = { h: 'place', id: own.id, m: m.id, hexes: tie, foc: focus.id }; return; }
    }
    walk(G, m, pathTo(R, bestK), { fly: info.fly });
  }
  function monAttack(G, m, spec, Q) {
    Q.hits = Q.hits || {};
    var key = Q.i + ':' + Q.ai;
    if (spec.all) { G.figs.filter(function (o) { return o.team !== m.team && o.pos && dist(o.pos, m.pos) === 1 && !o.cond.inv; }).forEach(function (o) { if (fig(G, m.id)) doAttack(G, m, o, spec); }); return; }
    var info = monInfo(G, m);
    var focus = findFocus(G, m, spec, info);
    if (spec.aoe && D.AOE[spec.aoe]) {
      var ops = aoeOptions(G, m, { aoe: spec.aoe, r: spec.r }).filter(function (o) { return !focus || o.ids.indexOf(focus.id) >= 0; });
      if (ops.length) ops[0].ids.forEach(function (id) { var t = fig(G, id); if (t && t.pos && fig(G, m.id)) doAttack(G, m, t, spec); });
      return;
    }
    var range = spec.r || 1;
    var cands = G.figs.filter(function (o) { return o.team !== m.team && o.pos && !o.exh && !o.cond.inv && o.kind !== 'obj' && rdist(G, m.pos, o.pos) <= range && los(G, m.pos, o.pos); });
    if (!cands.length) return;
    if (focus && cands.indexOf(focus) < 0) return;   // no attack unless the focus can be attacked; extra targets only with it (truth AI-15)
    cands.sort(function (a, b) { return (a === focus ? -1 : 0) - (b === focus ? -1 : 0) || dist(a.pos, m.pos) - dist(b.pos, m.pos) || initOf(G, a) - initOf(G, b); });
    cands.slice(0, spec.tg || 1).forEach(function (o) { if (!fig(G, m.id) || !o.pos) return; doAttack(G, m, o, spec); });
  }

  // ---------- end of round / end of scenario ----------
  function endRound(G) {
    G.phase = 'endround';
    EL.forEach(function (e) { if (G.el[e] > 0) G.el[e]--; });
    G.figs.forEach(function (f) { f.rnd = {}; f.armed = []; });
    Object.keys(G.md).forEach(function (t) { var d = G.md[t]; if (d.cur != null) { d.disc.push(d.cur); d.cur = null; } if (d.resh) { d.draw = shuffle(G, d.draw.concat(d.disc)); d.disc = []; d.resh = false; } });
    var decks = [G.mamd].concat(heroes(G).map(function (f) { return f.amd; }));
    decks.forEach(function (dk) { if (dk.resh) { dk.draw = shuffle(G, dk.draw.concat(dk.disc)); dk.disc = []; dk.resh = false; dk.last = null; } });
    W.flush(G); W.roundEnd(G);
    if (goal(G).t === 'escort') allyWalk(G);
    reinforce(G);
    ev(G, { e: 'endround', n: G.round });
    if (checkEnd(G, true)) return;
    G.srq = G.hands ? [] : liveHeroes(G).filter(function (f) { return f.disc.length >= 2 && !f.lrest; }).map(function (f) { return f.id; });
    nextShortRest(G);
  }
  // scenario special rule for hold-out goals (survive / protect): from round 2 on, reinforcements arrive at the end of each round,
  // each round one normal monster (two with 3+ heroes) of a type already in the scenario, on the free revealed hex farthest from the heroes
  function reinforce(G) {
    var gl = goal(G); if ((gl.t !== 'survive' && gl.t !== 'protect') || G.round < 2 || !gl.reinf) return;
    var types = []; G.place.forEach(function (p) { if (p.L && p.L.m && types.indexOf(p.L.m) < 0) types.push(p.L.m); }); if (!types.length) return;
    var hs = liveHeroes(G).filter(function (f) { return f.pos; }); if (!hs.length) return;
    for (var n = 0; n < (gl.reinf || 1) * (G.np - 1); n++) {
      var free = Object.keys(G.hex).filter(function (k) { var h = G.hex[k]; return seen(G, k) && h.t === 'f' && !figAt(G, k) && !h.ex; });
      if (!free.length) return;
      var md = function (k) { var d = Math.min.apply(null, hs.map(function (f) { return dist(k, f.pos); })); return d >= 3 ? d : 99; };   // 3 hexes from the nearest hero, else as close as allowed
      free.sort(function (a, b) { return md(a) - md(b) || (a < b ? -1 : 1); });
      var type = types[(G.round + n) % types.length]; spawn(G, { k: free[0], L: { m: type }, elite: false });
      var f = G.figs[G.figs.length - 1]; f.summoned = 1; ev(G, { e: 'spawn', id: f.id, f: clone(f), reinf: 1 });
    }
  }
  // escort: at the end of each round the ally walks (move 2, its own speed) toward the nearest free exit it can see; closed doors stop it
  function allyWalk(G) {
    G.figs.filter(function (f) { return f.ally && f.pos; }).forEach(function (a) {
      if (G.hex[a.pos].ex) return;
      var ok = function (k) { var h = G.hex[k]; return h && seen(G, k) && stand(h) && h.t !== 'trap' && !(h.t === 'door' && !h.open); };
      var F = {}, q = Object.keys(G.hex).filter(function (k) { return G.hex[k].ex && ok(k) && !figAt(G, k); });
      q.forEach(function (k) { F[k] = 0; });
      for (var i = 0; i < q.length; i++) nb(q[i]).forEach(function (n) { if (F[n] == null && ok(n)) { F[n] = F[q[i]] + 1; q.push(n); } });
      var from = a.pos, path = [], mv = (D.SUMMON[a.type].mv || 2);
      for (var s2 = 0; s2 < mv; s2++) {
        var cur = path.length ? path[path.length - 1] : from, best = null;
        nb(cur).forEach(function (n) { if (F[n] != null && (F[cur] == null || F[n] < F[cur]) && !figAt(G, n) && (!best || F[n] < F[best])) best = n; });
        if (!best) break; path.push(best);
        if (G.hex[best].ex) break;
      }
      if (!path.length) return;
      a.pos = path[path.length - 1];
      ev(G, { e: 'move', id: a.id, path: [from].concat(path) });
    });
  }
  // hands: a short rest is taken while picking cards (the moment between two rounds), then the picking goes on
  function backToSel(G, f) {
    G.ask = { h: 'sel' }; if (!f.exh && !canPlay(f) && !canRest(f)) exhaust(G, f, 'cards');
    if (checkEnd(G)) return; if (liveHeroes(G).every(function (h) { return G.sel[h.id]; })) { G.ask = null; startRound(G); }
  }
  function nextShortRest(G) {
    while (G.srq && G.srq.length) {
      var f = fig(G, G.srq[0]);
      if (f && !f.exh && f.disc.length >= 2) { G.ask = { h: 'srest', id: f.id, must: false }; return; }
      G.srq.shift();
    }
    G.srq = null; beginSelect(G);
  }
  function shortRest(G, f, mv) {
    if (!f.sr) { f.sr = { pick: f.disc[Math.floor(rnd(G) * f.disc.length)], re: false }; G.ask = { h: 'srest2', id: f.id, pick: f.sr.pick }; return; }
    if (mv.t === 'srest-redo' && !f.sr.re) {
      f.sr.re = true; damage(G, f, 1, null, true);
      var others = f.disc.filter(function (c) { return c !== f.sr.pick; }); if (others.length) f.sr.pick = others[Math.floor(rnd(G) * others.length)];
      if (f.exh) { f.sr = null; if (G.hands) return backToSel(G, f); G.srq.shift(); return nextShortRest(G); }
      G.ask = { h: 'srest2', id: f.id, pick: f.sr.pick }; return;
    }
    var c = f.sr.pick; f.disc.splice(f.disc.indexOf(c), 1); f.lost.push(c); f.hand = f.hand.concat(f.disc); f.disc = [];
    ev(G, { e: 'srest', id: f.id, lost: c }); f.sr = null; if (G.hands) return backToSel(G, f); G.srq.shift(); nextShortRest(G);
  }
  function goalState(G) {
    var gl = goal(G), foes = G.figs.filter(function (f) { return f.team === 'm' && f.kind !== 'obj'; });
    var allRev = Object.keys(G.hex).every(function (k) { var h = G.hex[k]; return h.t !== 'door' || h.open; });
    switch (gl.t) {
      case 'light': case 'free': case 'hunt': return W.reached(G, gl);
      case 'kill': return allRev && !(G.evq || []).length && !foes.length && G.place.every(function (p) { return G.rev[G.hex[p.k].room]; });
      case 'boss': return (G.bossKilled || 0) >= (gl.n || 1);
      case 'loot': return (G.treasure || 0) >= gl.n;
      case 'escape': { var lh = liveHeroes(G); return lh.length > 0 && lh.every(function (f) { return f.pos && G.hex[f.pos].ex; }); }
      case 'survive': return G.phase === 'endround' && G.round >= gl.n;
      case 'objs': return (G.objKilled || 0) >= gl.n;
      case 'escort': return G.figs.some(function (f) { return f.ally && f.pos && G.hex[f.pos].ex; });
      case 'protect': return G.phase === 'endround' && G.round >= gl.n && !G.allyLost;
      case 'reach': return liveHeroes(G).some(function (f) { return f.pos && G.hex[f.pos].ex; }) && (!gl.kill || !foes.length);
    }
    return false;
  }
  function checkEnd(G, roundEnd) {
    if (G.done) return true;
    if (!liveHeroes(G).length) { finish(G, false); return true; }
    var gl = goal(G);
    if (W.lost(G, gl) || G.allyLost && (gl.t === 'escort' || gl.t === 'protect')) { finish(G, false); return true; }
    // published rule: the scenario is won at the END of the round in which its goal is met (heroes still finish the round)
    if (!G.goalMet && goalState(G)) { G.goalMet = G.round; ev(G, { e: 'goalmet', n: G.round }); }
    if (G.goalMet && roundEnd) { finish(G, true); return true; }
    if (roundEnd && gl.limit && G.round >= gl.limit) { finish(G, false); return true; }
    return false;
  }
  function finish(G, won) {
    G.done = { won: won, round: G.round }; G.phase = 'over'; G.ask = null;
    var gold = D.goldPerCoin(G.L), bonus = won ? D.bonusXp(G.L) : 0;
    G.done.res = heroes(G).map(function (f) { return { id: f.id, cls: f.cls, xp: f.sxp + bonus, sxp: f.sxp, gold: f.coins * gold + ((G.trGold || {})[f.id] || 0), coins: f.coins, kills: f.kills, exh: f.exh, goal: f.goal, minhp: f.minhp == null ? f.max : f.minhp, max: f.max, taken: f.taken || 0, dealt: f.dealt, lostCount: f.lost.length, lrests: f.lrests || 0, items: f.items.map(function (i) { return i.id; }), rounds: G.round, hp: f.hp, hand: f.hand.length, blocks: 0, elites: 0, srests: 0, infus: 0, doors: 0, steps: 0, big: 0, conds: 0, healed: 0, used: (f.st.items || 0) }; });
    G.done.res.forEach(function (r) { var s = fig(G, r.id) && fig(G, r.id).st || {}; ['blocks', 'elites', 'srests', 'infus', 'doors', 'steps', 'big', 'conds', 'healed', 'first', 'last', 'dug'].forEach(function (k) { r[k] = s[k] || 0; }); });
    G.done.items = (G.trItems || []).slice();
    ev(G, { e: 'over', won: won });
  }

  // ---------- the move interface ----------
  function validMoves(G) {
    if (G.done) return [];
    var A = G.ask; if (!A) return [];
    var f = A.id ? fig(G, A.id) : null, out = [];
    switch (A.h) {
      case 'sel':
        liveHeroes(G).forEach(function (h) {
          if (G.sel[h.id]) return;
          if (h.hand.length >= 2) for (var i = 0; i < h.hand.length; i++) for (var j = 0; j < h.hand.length; j++) if (i !== j) out.push({ t: 'sel', id: h.id, cards: [h.hand[i], h.hand[j]] });
          if (h.disc.length >= 2) { out.push({ t: 'lrest', id: h.id }); if (G.hands) out.push({ t: 'srest', id: h.id }); }
        });
        return out;
      case 'first': case 'second': return halfOptions(G, f).concat(itemMoves(G), moreMoves(G), lastMoves(G, f), W.uses(G, f).map(function (k) { return { t: 'use', k: k }; }));
      case 'mtie': return A.ts.map(function (x) { return { t: 'mt', mt: x }; });
      case 'end': return [{ t: 'endturn' }].concat(itemMoves(G), moreMoves(G), lastMoves(G, f), W.uses(G, f).map(function (k) { return { t: 'use', k: k }; }));
      case 'stunned': return [{ t: 'ok' }];
      case 'start': return G.starts.filter(function (k) { return !figAt(G, k); }).map(function (k) { return { t: 'hex', k: k }; });
      case 'push': case 'place': return A.hexes.map(function (k) { return { t: 'hex', k: k }; });
      case 'consume': return (A.any ? EL.filter(function (x) { return G.el[x] > 0; }).map(function (x) { return { t: 'consume', e: x }; }) : [{ t: 'consume' }]).concat([{ t: 'noconsume' }]);
      case 'aoe': return A.opts.map(function (o, i) { return { t: 'aoe', o: i }; }).concat([{ t: 'skip' }], itemMoves(G), moreMoves(G));
      case 'move': return A.hexes.map(function (k) { return { t: 'hex', k: k }; }).concat([{ t: 'skip' }], itemMoves(G));
      case 'target': return A.ids.map(function (id) { return { t: 'tgt', id: id }; }).concat([{ t: 'skip' }], itemMoves(G), moreMoves(G), canClap(G, f) ? [{ t: 'clap' }] : []);
      case 'heal': return A.ids.map(function (id) { return { t: 'tgt', id: id }; }).concat([{ t: 'skip' }], moreMoves(G));
      case 'summon': return A.hexes.map(function (k) { return { t: 'hex', k: k }; }).concat([{ t: 'skip' }]);
      case 'cmd': case 'cmdtgt': return A.ids.map(function (id) { return { t: 'tgt', id: id }; }).concat([{ t: 'skip' }]);
      case 'cmdhex': case 'dig': case 'heap': return A.hexes.map(function (k) { return { t: 'hex', k: k }; }).concat([{ t: 'skip' }]);
      case 'recover': return A.cs.map(function (c) { return { t: 'card', c: c }; }).concat([{ t: 'skip' }]);
      case 'lrest': return f.disc.map(function (c) { return { t: 'lose', c: c }; });
      case 'srest': return (A.must ? [] : [{ t: 'nosrest' }]).concat([{ t: 'srest' }]);
      case 'srest2': return f.sr && !f.sr.re && f.hp > 1 ? [{ t: 'srest' }, { t: 'srest-redo' }] : [{ t: 'srest' }];
      case 'block':
        out.push({ t: 'take' });
        if (!f.cond.stn) f.items.forEach(function (it, i) { if (it.st === 'ok' && D.ITEM_BY[it.id].k === 'neg') out.push({ t: 'item', i: i }); });   // a ward swallows the whole hit, before any card is lost (truth DMG-9)
        if (A.after && !f.cond.stn) f.items.forEach(function (it, i) { if (it.st === 'ok' && D.ITEM_BY[it.id].k === 'shd') out.push({ t: 'item', i: i }); });   // armour as a reaction (truth ITEM-8)
        f.hand.forEach(function (c) { if (!f.sel || f.sel.indexOf(c) < 0 || G.phase !== 'turns') out.push({ t: 'block', c: c }); });
        for (var b1 = 0; b1 < f.disc.length; b1++) for (var b2 = b1 + 1; b2 < f.disc.length; b2++) out.push({ t: 'block2', cs: [f.disc[b1], f.disc[b2]] });
        return out;
    }
    return out;
  }
  // the Clapper may ride on any ranged attack at single foes (+3, then it sticks in the foe)
  function canClap(G, f) { var a = G.ask && G.ask.a; return !!(f && f.clap && f.clap.in && a && a.t === 'atk' && a.r && !a.clapOn && !a.ids); }
  // once per turn step: put away a lasting card (truth ACT-38), or close the round early when the goal is met and no foe is left
  function lastMoves(G, f) {
    var out = f ? f.active.map(function (x) { return { t: 'drop', c: x.c }; }) : [];
    if (G.goalMet && !G.figs.some(function (o) { return o.team === 'm'; })) out.push({ t: 'finish' });
    return out;
  }
  function dropCard(G, f, c) {
    var j = f.active.findIndex(function (x) { return x.c === c; }); if (j < 0) throw new Error('that card is not lasting'); var x = f.active[j]; f.active.splice(j, 1);
    if (x.pid) f.pers = f.pers.filter(function (p) { return p.pid !== x.pid; }); if (x.sum) { var s = fig(G, x.sum); if (s) removeFig(G, s); }
    var T = D.CARD[c].top + ',' + D.CARD[c].bot; (/\blost\b/.test(T) ? f.lost : f.disc).push(c); ev(G, { e: 'dropped', id: f.id, c: c });
  }
  var TURN_ASKS = { first: 1, second: 1, move: 1, target: 1, heal: 1, aoe: 1, end: 1 };
  function itemMoves(G) {
    var A = G.ask; if (!A || !TURN_ASKS[A.h]) return [];
    var f = fig(G, A.id); if (!f || f.kind !== 'hero') return [];
    var out = []; f.items.forEach(function (it, i) { if (it.st === 'ok') out.push({ t: 'item', i: i }); });
    return out;
  }
  function useItem(G, f, i) {
    var it = f.items[i], d = D.ITEM_BY[it.id];
    if (d.use === 'charge') { it.n = (it.n == null ? d.ch : it.n) - 1; it.st = it.n > 0 ? 'ok' : 'lost'; } else it.st = d.use === 'lost' ? 'lost' : 'spent';   // charged items: n uses, then gone for this scenario (truth ITEM-13)
    ev(G, { e: 'item', id: f.id, item: it.id });
    switch (d.k) {
      case 'atk': case 'adv': case 'mov': case 'rng': case 'prc': case 'cnd': case 'psh': case 'pll': case 'jmp': (f.armed = f.armed || []).push({ k: d.k, v: d.v }); break;
      case 'loo': lootAround(G, f, d.v); break;
      case 'rfr': f.items.forEach(function (x) { if (x !== it && x.st === 'spent') x.st = 'ok'; }); break;
      case 'unc': f.amd.draw = f.amd.draw.filter(function (c) { return !c.tmp || c.v !== 'null'; }); f.amd.disc = f.amd.disc.filter(function (c) { return !c.tmp || c.v !== 'null'; }); break;
      case 'bls': for (var b = 0; b < d.v; b++) addTmp(G, f.amd, 'bless'); break;
      case 'shd': f.rnd.shd = (f.rnd.shd || 0) + d.v; break;
      case 'ret': f.rnd.ret = (f.rnd.ret || 0) + d.v; f.rnd.retr = 1; break;
      case 'heal': healFig(G, f, d.v, f); break;
      case 'cure': healFig(G, f, 1, f); break;
      case 'stamina': for (var n = 0; n < d.v && f.disc.length; n++) f.hand.push(f.disc.pop()); break;
      case 'str': addCond(G, f, 'str'); break;
      case 'inv': addCond(G, f, 'inv'); break;
      case 'inf': (G.infq = G.infq || []).push(d.v); break;
    }
    // refresh the current question (a boot may reach further, a hood may reach further foes)
    if (G.act && G.act.cur && (G.ask.h === 'move' || G.ask.h === 'target')) { var a = G.act.q[G.act.i]; var nx = heroAction(G, f, a); if (nx) G.ask = nx; }
  }
  function sideToAct(G) { return G.ask ? (G.ask.id || 'party') : null; }
  function apply(G, mv) {
    var A = G.ask, f = A && A.id ? fig(G, A.id) : null;
    if (!A) throw new Error('no question pending');
    switch (mv.t) {
      case 'sel': { var h = fig(G, mv.id); h.sel = mv.cards.slice(); h.lrest = false; G.sel[h.id] = 1; ev(G, { e: 'sel', id: h.id }); break; }
      case 'lrest': { var h2 = fig(G, mv.id); h2.sel = null; h2.lrest = true; G.sel[h2.id] = 1; ev(G, { e: 'sel', id: h2.id, lrest: 1 }); break; }
      case 'half': if (!f || !f.sel || f.sel.indexOf(mv.c) < 0 || G.act.used.indexOf(mv.c) >= 0) throw new Error('card not in play'); if (G.act.step === 'second' && mv.h === G.act.firstHalf) throw new Error('play the other half'); playHalf(G, f, mv); return G;
      case 'use': if (A.h !== 'first' && A.h !== 'second' && A.h !== 'end') throw new Error('not now'); W.use(G, f, mv.k); if (!checkEnd(G) && (f.exh || !f.pos)) { G.act = null; nextTurn(G); } return G;
      case 'mt': if (A.ts.indexOf(mv.mt) < 0) throw new Error('bad group'); if (G.order[A.at].mt !== mv.mt) { var o1 = G.order[A.at]; G.order[A.at] = G.order[A.at + 1]; G.order[A.at + 1] = o1; } nextTurn(G); return G;
      case 'endturn': endHeroTurn(G, f); return G;
      case 'clap': if (!canClap(G, f)) throw new Error('no Clapper to throw'); A.a.clapOn = 1; G.act.q[G.act.i].clapOn = 1; return G;
      case 'drop': dropCard(G, f, mv.c); if (G.ask.h === 'end' && !validMoves(G).some(function (m) { return m.t !== 'endturn' && m.t !== 'finish'; })) endHeroTurn(G, f); return G;
      case 'finish': if (!lastMoves(G, f).some(function (m) { return m.t === 'finish'; })) throw new Error('not yet'); G.ask = null; G.act = null; G.cur = null; flushInf(G); endRound(G); return G;
      case 'more': {
        var MH = moreHexes(G, f), M0 = G.act.more; if (MH[mv.k] == null) throw new Error('too far');
        delete G.act.more; walk(G, f, pathTo(reach(G, f, M0.v, { hero: 1 }), mv.k), {});
        if (f.pos && !f.exh && M0.v - MH[mv.k] > 0) G.act.more = { v: M0.v - MH[mv.k], pos: f.pos };
        if (A.h === 'second' || A.h === 'end') { G.act.wait = A.h; } afterHeroStep(G, f); return G;
      }
      case 'ok': G.act.used = f.sel.slice(); f.hand = f.hand.filter(function (c) { return f.sel.indexOf(c) < 0; }); f.disc = f.disc.concat(f.sel); endHeroTurn(G, f); return G;
      case 'hex':
        if (A.h === 'move') {
          var a = G.act.q[G.act.i], R = reach(G, f, A.v, { jump: A.jump, hero: 1 }), pth = pathTo(R, mv.k), dr = pth.some(function (k) { return G.hex[k].t === 'door' && !G.hex[k].open; });
          walk(G, f, pth, { jump: A.jump });
          var left = A.v - (R[mv.k] ? R[mv.k].c : A.v);
          if (G.hands && left > 0 && !A.jump && f.pos && !f.exh) G.act.more = { v: left, pos: f.pos };
          if (!G.hands && dr && left > 0 && fig(G, f.id) && !f.exh && !G.pend && !checkEnd(G)) {
            var R2 = reach(G, f, left, { jump: A.jump, hero: 1 }), ks2 = Object.keys(R2).filter(function (k) { return k !== f.pos && !figAt(G, k) && R2[k].c <= left && stand(G.hex[k]); });
            if (ks2.length) { G.act.cur.did = true; G.ask = { h: 'move', id: f.id, v: left, hexes: ks2, jump: A.jump }; return G; }
          } G.act.cur.did = true; spendArmed(f, 'mov'); spendArmed(f, 'jmp'); persBonus(G, f, 'mov', true); a.done = a.ok = 1; G.act.i++; afterHeroStep(G, f); return G; }
        if (A.h === 'start') { if (G.starts.indexOf(mv.k) < 0 || figAt(G, mv.k)) throw new Error('bad start hex'); f.pos = mv.k; var nxt = heroes(G).filter(function (h) { return !h.pos; })[0]; if (nxt) G.ask = { h: 'start', id: nxt.id }; else { G.ask = null; beginSelect(G); } return G; }
        if (A.h === 'dig' || A.h === 'heap') {
          if (A.hexes.indexOf(mv.k) < 0) throw new Error('bad hex'); var aq = G.act.q[G.act.i]; delete G.act.more; aq.got = 1; aq.ok = 1; G.act.cur.did = true;
          if (A.h === 'heap') { G.hex[mv.k].t = 'o'; ev(G, { e: 'heap', id: f.id, k: mv.k }); }
          else {
            G.hex[mv.k].t = 'f'; G.act.broke = 1; f.st.dug = (f.st.dug || 0) + 1; ev(G, { e: 'dig', id: f.id, k: mv.k });
            if (aq.bless) { addTmp(G, f.amd, 'bless'); ev(G, { e: 'bless1', id: f.id }); }
            if (aq.blast) G.figs.filter(function (o) { return o.team === 'm' && o.pos && dist(o.pos, mv.k) === 1; }).forEach(function (o) { f.dealt += aq.blast; damage(G, o, aq.blast, f); });
          }
          G.act.i++; afterHeroStep(G, f); return G;
        }
        if (A.h === 'cmdhex') { if (A.hexes.indexOf(mv.k) < 0) throw new Error('bad hex'); var am = G.act.q[G.act.i], wm = fig(G, am.who); G.act.force = 1; walk(G, wm, pathTo(reach(G, wm, am.v, { fly: monFly(G, wm) }), mv.k), { fly: monFly(G, wm) }); delete G.act.force; am.fin = am.ok = 1; G.act.cur.did = true; G.act.i++; afterHeroStep(G, f); return G; }
        if (A.h === 'summon') { delete G.act.more; summonAt(G, f, A.sid, mv.k); G.act.q[G.act.i].ok = 1; G.act.i++; afterHeroStep(G, f); return G; }
        if (A.h === 'place') {
          if (A.hexes.indexOf(mv.k) < 0) throw new Error('bad hex for the foe');
          var mm = fig(G, A.m), inf = monInfo(G, mm); G.ask = null; walk(G, mm, pathTo(reach(G, mm, null, { fly: inf.fly }), mv.k), { fly: inf.fly }); resume(G); return G;
        }
        if (A.h === 'push') {
          var tg7 = fig(G, A.t); G.ask = null; if (A.hexes.indexOf(mv.k) < 0) throw new Error('bad push hex');
          var fell = W.pit(G, mv.k, tg7); if (fell) W.fall(G, tg7, mv.k, f); else walk(G, tg7, [mv.k], {});
          if (!fell && fig(G, A.t) && tg7.pos && A.n > 1) { var o7 = shoveOpts(G, f, tg7, A.dir); if (o7.length > 1) { G.ask = { h: 'push', id: f.id, t: A.t, n: A.n - 1, dir: A.dir, hexes: o7 }; return G; } pushPull(G, f, tg7, A.n - 1, A.dir); }
          if (G.pend) { G.ask = G.pend; G.pend = null; return G; }
          resume(G); return G;
        }
        break;
      case 'tgt':
        if (A.h === 'cmd' || A.h === 'cmdtgt') {
          if (A.ids.indexOf(mv.id) < 0) throw new Error('not that one'); var ac = G.act.q[G.act.i]; delete G.act.more;
          if (A.h === 'cmd') { ac.who = mv.id; ev(G, { e: 'command', id: f.id, t: mv.id, k: ac.t }); afterHeroStep(G, f); return G; }
          var wa = fig(G, ac.who), wt = fig(G, mv.id), spec = ac.t === 'give' ? { v: ac.v } : { v: ac.v, deck: f.id }; if (ac.t === 'give' && (ac.w || 1) > 1) spec.r = ac.w;
          ac.fin = ac.ok = 1; G.act.cur.did = true; G.act.force = 1; doAttack(G, wa, wt, spec); if (G.act) delete G.act.force; if (ac.t === 'force') f.dealt += 0; if (G.act) G.act.i++; afterHeroStep(G, f); return G;
        }
        if (A.h === 'target') {
          var a2 = G.act.q[G.act.i], t = fig(G, mv.id);
          delete G.act.more; a2.hits.push(mv.id); a2.ok = 1; doAttack(G, f, t, a2); G.act.cur.did = true; G.act.cur.struck = 1;
          if (a2.ids) { if (f.exh || !f.pos) G.act.i++; afterHeroStep(G, f); return G; }
          if (a2.splash && t && t.pos && fig(G, t.id) && !f.exh) G.figs.filter(function (o) { return o.team !== f.team && o.pos && o !== t && dist(o.pos, t.pos) === 1 && a2.hits.indexOf(o.id) < 0; }).forEach(function (o) { if (!f.pos || f.exh || !o.pos || !fig(G, o.id)) return; a2.hits.push(o.id); doAttack(G, f, o, a2); });   // the hero may fall to retaliation mid-splash
          if (f.exh || !f.pos || a2.hits.length >= (a2.tg || 1) || !attackTargets(G, f, a2).some(function (o) { return a2.hits.indexOf(o.id) < 0; })) { spendArmed(f, 'atk'); spendArmed(f, 'adv'); spendArmed(f, 'rng'); persBonus(G, f, 'atk', true); G.act.i++; }
          afterHeroStep(G, f); return G;
        }
        if (A.h === 'heal') { var a3 = G.act.q[G.act.i]; delete G.act.more; healFig(G, fig(G, mv.id), a3.v, f); a3.healed = a3.ok = 1; G.act.cur.did = true; G.act.i++; afterHeroStep(G, f); return G; }
        break;
      case 'card': { var a4 = G.act.q[G.act.i]; f.disc.splice(f.disc.indexOf(mv.c), 1); f.hand.push(mv.c); a4.got++; a4.ok = 1; ev(G, { e: 'recover', id: f.id, c: mv.c }); G.act.cur.did = true; afterHeroStep(G, f); return G; }
      case 'skip':
        if (A.h === 'target') { var a5 = G.act.q[G.act.i]; if (a5.hits.length) { if (a5.ids) spendAtk(G, f); else { spendArmed(f, 'atk'); persBonus(G, f, 'atk', true); } } }
        delete G.act.more; G.act.i++; afterHeroStep(G, f); return G;
      case 'lose': finishLongRest(G, f, mv.c); endHeroTurn(G, f); return G;
      case 'srest': case 'srest-redo': if (A.h === 'sel') f = fig(G, mv.id); shortRest(G, f, mv); return G;
      case 'nosrest': G.srq.shift(); nextShortRest(G); return G;
      case 'take': case 'block': case 'block2': resolveBlock(G, f, mv); return G;
      case 'item':
        if (A.h === 'block' && f.items[mv.i] && D.ITEM_BY[f.items[mv.i].id].k === 'neg') { if (f.items[mv.i].st !== 'ok') throw new Error('item not usable now'); useItem(G, f, mv.i); G.ask = A; A.n = 0; resolveBlock(G, f, { t: 'take' }); return G; }
        if (A.h === 'block') {   // armour used when hit: its shield cuts this hit (less any pierce left) and lasts the round
          var it9 = f.items[mv.i], d9 = it9 && D.ITEM_BY[it9.id]; if (!d9 || it9.st !== 'ok' || d9.k !== 'shd' || !A.after) throw new Error('item not usable now');
          useItem(G, f, mv.i); var cut = Math.max(0, d9.v - (A.prc || 0)); A.prc = Math.max(0, (A.prc || 0) - d9.v); A.n -= cut;
          if (A.n <= 0) resolveBlock(G, f, { t: 'take' }); return G;
        }
        useItem(G, f, mv.i); return G;
      case 'concede': ev(G, { e: 'concede' }); finish(G, false); return G;
      case 'consume': case 'noconsume': { var a8 = G.act.q[G.act.i]; delete G.act.more; a8.useOk = mv.t === 'consume' ? 1 : 0; if (mv.e && a8.use) a8.use = { e: mv.e, b: a8.use.b }; afterHeroStep(G, f); return G; }
      case 'aoe': {
        var a6 = G.act.q[G.act.i], op = A.opts[mv.o]; if (!op) throw new Error('bad area option'); delete G.act.more; G.act.cur.struck = 1;
        if (G.hands) { a6.ids = op.ids.slice(); a6.hits = []; a6.hexes = op.hexes; afterHeroStep(G, f); return G; }
        op.ids.forEach(function (id) { var t6 = fig(G, id); if (!t6 || !t6.pos || f.exh || !f.pos) return; doAttack(G, f, t6, a6); });
        a6.ok = 1; G.act.cur.did = true; spendArmed(f, 'atk'); spendArmed(f, 'adv'); spendArmed(f, 'rng'); persBonus(G, f, 'atk', true); G.act.i++; afterHeroStep(G, f); return G;
      }
      default: throw new Error('bad move ' + mv.t);
    }
    if (A.h === 'sel' && liveHeroes(G).every(function (h) { return G.sel[h.id]; })) { G.ask = null; startRound(G); }
    return G;
  }
  function afterHeroStep(G, f) {
    G.ask = null;
    if (G.pend) { G.ask = G.pend; G.pend = null; G.resume = 'hero'; return; }
    if (checkEnd(G)) return;
    if (f.exh) { G.act = null; return nextTurn(G); }
    runActions(G, f);
  }
  function summonAt(G, f, sid, k) {
    var s = D.SUMMON[sid], id = 's' + (G.uid++);
    G.figs.push({ id: id, kind: 'sum', team: 'h', type: sid, owner: f.id, pos: k, hp: s.hp + (s.hpL || 0) * (f.lvl - 1), max: s.hp + (s.hpL || 0) * (f.lvl - 1), cond: {}, rnd: {} });
    G.act.cur.persist = true; G.act.cur.did = true; G.act.cur.pid = null;
    G.act.cur.sumId = id;
    ev(G, { e: 'summon', id: id, owner: f.id, k: k, f: clone(fig(G, id)) });
    // the card stays active until the summon dies
    var cur = G.act.cur, oldDone = cur; cur.sum = id;
  }
  // patch cardDone to remember summons on active cards
  var _cardDone = cardDone;
  cardDone = function (G, f) { var cur = G.act.cur; if (cur && cur.sum && !f.exh) { var hi = f.hand.indexOf(cur.c); if (hi >= 0) f.hand.splice(hi, 1); f.active.push({ c: cur.c, sum: cur.sum }); if (cur.xp && cur.did) { f.sxp += cur.xp; ev(G, { e: 'xp', id: f.id, n: cur.xp }); } G.act.cur = null; if (G.act.step === 'first') { G.act.step = 'second'; G.ask = { h: 'second', id: f.id }; } else turnOver(G, f); return; } return _cardDone(G, f); };
  function resolveBlock(G, f, mv) {
    var A = G.ask; G.ask = null;
    var alive = true;
    if (mv.t === 'take' && A.n > 0) { f.hp -= A.n; f.taken = (f.taken || 0) + A.n; f.minhp = Math.min(f.minhp == null ? f.max : f.minhp, Math.max(0, f.hp)); ev(G, { e: 'dmg', id: f.id, n: A.n, hp: f.hp }); if (f.hp <= 0) { kill(G, f, A.src ? fig(G, A.src) : null); alive = false; } }
    else if (mv.t === 'block') { f.hand.splice(f.hand.indexOf(mv.c), 1); f.lost.push(mv.c); ev(G, { e: 'block', id: f.id, n: A.n, cards: [mv.c] }); }
    else if (mv.t === 'block2') { var two = mv.cs && mv.cs.length === 2 && mv.cs.every(function (c) { return f.disc.indexOf(c) >= 0; }) ? mv.cs.slice() : f.disc.slice(0, 2); f.disc = f.disc.filter(function (c) { return two.indexOf(c) < 0; }); f.lost = f.lost.concat(two); ev(G, { e: 'block', id: f.id, n: A.n, cards: two }); }
    if (A.after) { attackRest(G, A.after, alive); if (G.pend) { G.ask = G.pend; G.pend = null; return; } }
    resume(G);
  }
  function resume(G) {
    var r = G.resume; G.resume = null;
    if (checkEnd(G)) return;
    if (r === 'mon') { if (!runMonQueue(G)) nextTurn(G); return; }
    if (r === 'hstart') { var h = fig(G, G.cur); if (!h || h.exh || !h.pos) return nextTurn(G); heroTurnBody(G, h); return; }
    if (r === 'hero') { var f = fig(G, G.act && G.act.id); if (!f || f.exh) { G.act = null; return nextTurn(G); } return runActions(G, f); }
  }

  // ---------- invariants (tests) ----------
  function checkInvariants(G) {
    var errs = [], pos = {};
    G.figs.forEach(function (f) {
      if (!f.pos) { if (f.kind !== 'hero' || !(f.exh || G.phase === 'start')) errs.push('no pos ' + f.id); return; }
      if (pos[f.pos]) errs.push('two figures on ' + f.pos); pos[f.pos] = 1;
      if (!G.hex[f.pos]) errs.push('off map ' + f.id);
      if (G.hex[f.pos] && !stand(G.hex[f.pos])) errs.push('on obstacle ' + f.id);
      if (f.hp > f.max) errs.push('hp>max ' + f.id);
      if (f.kind !== 'hero' && f.hp <= 0) errs.push('dead on board ' + f.id);
    });
    heroes(G).forEach(function (f) {
      var C = D.HERO[f.cls], all = f.hand.concat(f.disc, f.lost, f.active.map(function (a) { return a.c; }));
      if (G.act && G.act.id === f.id && G.act.cur && all.indexOf(G.act.cur.c) < 0) all.push(G.act.cur.c);
      var uniq = {}; all.forEach(function (c) { if (uniq[c]) errs.push('card twice ' + c); uniq[c] = 1; });
      if (all.length !== C.hand) errs.push(f.id + ' has ' + all.length + ' cards, hand size ' + C.hand);
    });
    EL.forEach(function (e) { if (!(G.el[e] >= 0 && G.el[e] <= 2)) errs.push('element ' + e); });
    return errs;
  }

  g.WD = { K: K, P: P, nb: nb, dist: dist, parse: parse, parseMap: parseMap, newScenario: newScenario, foeSheet: foeSheet, validMoves: validMoves, apply: apply, sideToAct: sideToAct,
    checkInvariants: checkInvariants, goal: goal, stand: stand, itemMoves: itemMoves, fig: fig, figAt: figAt, heroes: heroes, liveHeroes: liveHeroes, reach: reach, pathTo: pathTo, los: los, attackTargets: attackTargets,
    seen: seen, shieldOf: shieldOf, monInfo: monInfo, findFocus: findFocus, baseAmd: baseAmd, applyPerk: applyPerk, rnd: rnd, shuffle: shuffle, clone: clone, EL: EL, DIRS: DIRS, goalState: goalState, initOf: initOf,
    modValue: modValue, monsterStep: monsterStep, rdist: rdist, aoeOptions: aoeOptions, cmdFigs: cmdFigs, cmdTargets: cmdTargets, digHexes: digHexes, heapHexes: heapHexes, canClap: canClap, drawFor: drawFor, addTmp: addTmp, tmpCount: tmpCount,
    _t: { spawn: spawn, startMonTurn: startMonTurn, startHeroTurn: startHeroTurn, nextTurn: nextTurn, doAttack: doAttack, damage: damage, addCond: addCond, endRound: endRound, startRound: startRound, healFig: healFig, mkAmd: mkAmd, drawOne: drawOne, endFigTurn: endFigTurn, walk: walk, kill: kill, lateJoin: lateJoin, reveal: reveal, finish: finish, checkEnd: checkEnd, beginSelect: beginSelect, flushInf: flushInf, useConsume: useConsume, shoveOpts: shoveOpts, exhaust: exhaust } };
})(typeof window !== 'undefined' ? window : globalThis);
