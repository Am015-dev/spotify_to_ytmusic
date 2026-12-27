// craft.js: what the published cards do beyond a plain move, attack or heal. No DOM. Loads before engine.js, which calls these hooks (window.WDX).
// Card words (engine.js reads the plain ones; everything here is read by X.word):
//  dN   N damage without a modifier card, and / or conditions, push, pull. Aim: next to me, or r3; t2 two of them; all; friend / both; me (I count too);
//       same / other (the figure I just commanded / anybody else); at:dz (around the obstacle I broke), at:room, at:tok (around rubble I made); wall, small (no boss), obj, carrier.
//  W:cond:+2;xp1   the attack gets this when: clap, wall, neg, same, same2, obj, near (once per thing around it), pal, killed (also on moves and heals).
//  C:fire:+1;xp1   use up the element for all of this (two of them may stand on one ability). N:fire:xp1 only with the element. U:dark not if I use it up.
//  ifd / ifdoor / ifgo / ifkill / ifcl / ifmv / ifatk   only if: broke an obstacle, opened a door, chose so, killed this round, Clapper near, moved, attacked.
//  p:kind:v:n:01001   lasting: n uses, a 1 = that use gives 1 XP. rnd: / turn: until the end of the round / of my turn.
(function (g) {
  'use strict';
  var D = g.WDD, W = g.WDR, X = g.WDX = {}, E, T;
  function init() { if (!E) { E = g.WD; T = E._t; } }
  function ev(G, e) { T.ev(G, e); }
  function A(G) { return G.act || {}; }

  // ---------- words ----------
  var NUM = { ring: 1, mark: 1, thru: 1, within: 1, reach: 1, pay: 1, each: 1, shd: 1, w: 1, n: 1 }, FLAG = {};
  'friend both me same other onlast atlast any allt leech mirror full small obj wall carrier lull clr rico over nosh noheal crack grab smash free charge wreck tok ifd ifdoor ifgo ifkill ifcl ifmv ifatk'.split(' ').forEach(function (x) { FLAG[x] = 1; });
  X.word = function (a, x) {
    var m;
    if (FLAG[x]) { a[x] = 1; return true; }
    if ((m = /^([a-z]+)(\d+)$/.exec(x)) && NUM[m[1]]) { a[m[1]] = +m[2]; return true; }
    if ((m = /^at:(\w+)$/.exec(x))) { a.at = m[1]; return true; }
    if ((m = /^by:(\w+)$/.exec(x))) { a.by = m[1]; return true; }
    if (x === 'thrucrs') { a.thruc = 'crs'; return true; }
    if ((m = /^gets:(\w+)$/.exec(x))) { a.gets = m[1]; return true; }
    if ((m = /^W:(\w+):(.+)$/.exec(x))) { a.when = { c: m[1], b: m[2] }; return true; }
    if ((m = /^N:(\w+)(?::(.+))?$/.exec(x))) { a.need = { e: m[1], b: m[2] || '' }; return true; }
    if ((m = /^U:(\w+)$/.exec(x))) { a.unless = m[1]; return true; }
    return false;
  };
  X.head = function (a, h) {
    var m;
    if ((m = /^d(\d+)$/.exec(h))) { a.t = 'aff'; a.v = +m[1]; return true; }
    if ((m = /^(rnd|turn):(\w+)(?::(\d+))?$/.exec(h))) { a.t = m[1]; a.k = m[2]; a.v = +(m[3] || 1); return true; }
    if ((m = /^trap(\d+)$/.exec(h))) { a.t = 'mktrap'; a.v = +m[1]; return true; }
    if ((m = /^tok:(\w+)$/.exec(h))) { a.t = 'token'; a.k = m[1]; return true; }
    if ((m = /^sum2:(\w+)$/.exec(h))) { a.t = 'summon2'; a.id = m[1]; return true; }
    if (/^(mtrap|mbless|eye|leap|raise)$/.test(h)) { a.t = h; return true; }
    return false;
  };
  // one bonus string: "+1;+2r;push2;wnd;xp1;aoe=pair"
  X.gain = function (a, str) {
    String(str || '').split(';').forEach(function (b) {
      var m; if (!b) return;
      if ((m = /^([+-]\d+)$/.exec(b))) a.v = (a.v || 0) + +m[1];
      else if ((m = /^\+(\d+)([rtw])$/.exec(b))) { var k = { r: 'r', t: 'tg', w: 'w' }[m[2]]; a[k] = (a[k] || (k === 'tg' ? 1 : 0)) + +m[1]; }
      else if ((m = /^xp(\d+)$/.exec(b))) a.xpb = (a.xpb || 0) + +m[1];
      else if ((m = /^h(\d+)$/.exec(b))) a.healSelf = +m[1];
      else if ((m = /^(push|pull|ring|mark|thru)(\d+)$/.exec(b))) a[m[1]] = (a[m[1]] || 0) + +m[2];
      else if ((m = /^aoe=(\w+)$/.exec(b))) a.aoe = m[1];
      else if (b === 'adv' || b === 'nosh') a[b] = 1;
      else if (b === 'go') a.go = 1;
      else if (D.COND_NAME[b]) (a.cond = a.cond || []).push(b);
    });
  };
  function xp(G, f, n) { if (n && f && f.kind === 'hero') { f.sxp += n; ev(G, { e: 'xp', id: f.id, n: n }); } }
  X.xp = xp;

  // ---------- should this ability happen at all ----------
  X.off = function (G, f, a) {
    var c = A(G);
    if (a.ifd && !c.dz) return true; if (a.ifdoor && !c.opened) return true; if (a.ifgo && !c.go) return true; if (a.ifkill && !(f.rnd.kill > 0)) return true;
    if (a.ifcl && !(f.clap && (f.clap.at ? E.dist(f.clap.at, f.pos, G) <= 1 : f.clap.on ? E.dist(E.fig(G, f.clap.on).pos, f.pos, G) <= 1 : false))) return true;
    return false;
  };
  // conditions that do not look at the target
  X.start = function (G, f, a) { if (a.when && a.when.c === 'killed') { if (f.rnd.kill > 0) X.gain(a, a.when.b); a.when = null; } };

  // ---------- lasting effects ----------
  function P(f, k) { return (f.pers || []).filter(function (p) { return p.k === k && p.n > 0; }); }
  X.has = function (f, k) { return P(f, k).length > 0; };
  X.spend = function (G, f, p) { if (p.n >= 99) return; var i = p.u = (p.u || 0) + 1; if (p.x && p.x[i - 1] === '1') xp(G, f, 1); p.n--; T.cleanPers(G, f); };
  function use(G, f, k) { var p = P(f, k)[0]; if (!p) return 0; var v = p.v; X.spend(G, f, p); return v; }
  X.play = function (G, f, a) {   // a lasting card comes into play
    if (a.k === 'fav' || a.k === 'fv2') { T.dropKind(G, f, a.k === 'fav' ? 'fv2' : 'fav'); f.clap = { in: 1, k: a.k === 'fv2' ? 2 : 1 }; }
    if (a.k === 'mch') { f.max += a.v; }
  };
  X.gone = function (G, f, p) {   // and leaves it
    if ((p.k === 'fav' || p.k === 'fv2') && !X.has(f, 'fav') && !X.has(f, 'fv2')) delete f.clap;
    if (p.k === 'mch') { f.max -= p.v; f.hp = Math.min(f.hp, f.max); }
    if (p.k === 'ward') Object.keys(G.hex).forEach(function (k) { if (G.hex[k].ward === f.id) { G.hex[k].t = 'f'; delete G.hex[k].ward; } });
    if (p.k === 'devil' && G.devil && G.devil.o === f.id) delete G.devil;
  };
  // what happens at the start of my turn: a small list of abilities, played like a half
  X.opening = function (G, f) {
    var q = [];
    P(f, 'tcr').forEach(function (p) { q.push('d0 crs r2'); X.spend(G, f, p); }); P(f, 'tgv').forEach(function (p) { q.push('give:' + p.v + ' r3'); X.spend(G, f, p); });
    if (G.devil && G.devil.o === f.id) q.push('devil'); return q.join(', ');
  };

  // ---------- one attack: what is added to it ----------
  function neg(t) { return ['poi', 'wnd', 'imm', 'dis', 'stn', 'mud'].some(function (c) { return t.cond[c]; }); }
  X.atWall = function (G, k) { return E.nb(k, G).length < 6 || E.nb(k).some(function (n) { return !G.hex[n]; }); };
  function around(G, t) {   // walls, obstacles, objectives, figures, traps next to it
    return E.nb(t.pos).filter(function (k) { var h = G.hex[k]; return !h || E.dist(t.pos, k, G) > 1 || h.t === 'o' || h.t === 'trap' || E.figAt(G, k); }).length;
  }
  X.clapOf = function (G, t) { return E.heroes(G).filter(function (h) { return h.clap && h.clap.on === t.id; })[0] || null; };
  X.when = function (G, a, t, c) {
    var H = A(G).hist || [], n = H.length, hit = function (i) { return i >= 0 && H[i].indexOf(t.id) >= 0; };
    switch (c) {
      case 'clap': return !!(a.clap && a.clap.on === t.id); case 'wall': return X.atWall(G, t.pos); case 'neg': return neg(t); case 'obj': return t.kind === 'obj';
      case 'same': return hit(n - 2); case 'same2': return hit(n - 2) && hit(n - 3);
      case 'pal': return G.figs.some(function (o) { return o !== a && o !== t && o.team === a.team && o.pos && o.kind !== 'obj' && E.dist(o.pos, t.pos, G) === 1; });
    }
    return false;
  };
  // s: a copy of the attack that may be changed; returns what is added to its value
  X.boost = function (G, a, t, s) {
    var v = 0, R = a.rnd || {}, N = a.tn || {}, own = A(G).id === a.id;
    if (s.when) { if (s.when.c === 'near') v += around(G, t); else if (X.when(G, a, t, s.when.c)) { var b = { v: 0 }; X.gain(b, s.when.b); v += b.v; s.push = (s.push || 0) + (b.push || 0); if (b.nosh) s.nosh = 1; s.cond = (s.cond || []).concat(b.cond || []); xp(G, a, b.xpb); } }
    if (a.kind !== 'hero') return v;
    v += R.atk || 0; if (!s.r) v += R.matk || 0; v += N.atk || 0;
    if (R.imm) { s.cond = (s.cond || []).concat(['imm'], R.mud ? ['mud'] : []); }
    if (own && N.ally && E.liveHeroes(G).some(function (h) { return h !== a && h.pos && E.dist(h.pos, a.pos, G) === 1; })) { v += N.ally; delete N.ally; }
    P(a, 'hit').forEach(function (p) { v += p.v; X.spend(G, a, p); });
    P(a, 'htw').forEach(function (p) { v += p.v; s.cond = (s.cond || []).concat('wnd'); X.spend(G, a, p); });
    if (X.when(G, a, t, 'clap')) P(a, 'cla').forEach(function (p) { v += p.v; X.spend(G, a, p); });
    if (X.atWall(G, t.pos)) P(a, 'wal').forEach(function (p) { v += p.v; X.spend(G, a, p); });
    if ((R.hit || []).indexOf(t.id) >= 0) P(a, 'agn').forEach(function (p) { v += p.v; X.spend(G, a, p); });
    return v;
  };
  // advantage / disadvantage beyond Strong, Muddle and range
  X.odds = function (G, a, t, s) {
    var st = t.kind === 'mon' ? D.monStats(t.type, G.L, t.elite) : {}, me = a.kind === 'mon' ? D.monStats(a.type, G.L, a.elite) : {};
    var ward = a.team === 'm' && !s.granted && Object.keys(G.hex).some(function (k) { return G.hex[k].ward && E.dist(k, a.pos) <= 3; });
    return { adv: !!me.adv, dis: !!((t.rnd || {}).dis || st.hard || s.duck || ward) };
  };
  X.shield = function (G, a, t, s) {   // shield against this one attack
    if (s.nosh || (t.rnd.nosh && a.team === 'h')) return -99;
    return (s.duck ? 1 : 0) + (t.rnd.xshd ? Math.min(t.rnd.xshd, G.figs.filter(function (o) { return o.team !== t.team && o.pos && o.kind !== 'obj' && E.dist(o.pos, t.pos, G) === 1; }).length) : 0);
  };
  function hurtAll(G, list, n, src) { list.map(function (o) { return o.id; }).forEach(function (id) { var o = E.fig(G, id); if (o && o.pos && !o.exh) { if (src && src.kind === 'hero') src.dealt += n; T.damage(G, o, n, src); } }); }
  X.hurtAll = hurtAll;
  function foesAt(G, team, k, r) { return G.figs.filter(function (o) { return o.team !== team && o.pos && !o.exh && o.kind !== 'obj' && E.dist(o.pos, k, G) <= r && o.pos !== k; }); }
  // after the damage: R0 = { a, t, spec, dmg, hp0, k (where the target stood) }
  X.after = function (G, R0) {
    var a = E.fig(G, R0.a), t = E.fig(G, R0.t), s = R0.spec, k = R0.k, on = !!(t && t.pos);
    if (!a) return;
    if (a.kind === 'hero') { (a.rnd.hit = a.rnd.hit || []).push(R0.t); }
    if (on && t.rnd.mark && a.team !== t.team) hurtAll(G, [t], t.rnd.mark, a);
    if (s.mark && (t = E.fig(G, R0.t))) t.rnd.mark = (t.rnd.mark || 0) + s.mark;
    if (s.noheal && t && t.pos) t.rnd.noheal = 1;
    if (s.ring) hurtAll(G, foesAt(G, a.team, k, 1), s.ring, a);
    if (s.over && !E.fig(G, R0.t) && R0.dmg > R0.hp0) { var o = foesAt(G, a.team, k, 1).sort(function (x, y) { return y.hp - x.hp; })[0]; if (o) hurtAll(G, [o], R0.dmg - R0.hp0, a); }
    if (a.kind === 'hero' && P(a, 'sp2').length) { var o2 = foesAt(G, a.team, k, 1).filter(function (x) { return x.id !== R0.t; }).sort(function (x, y) { return x.hp - y.hp; })[0]; if (o2) { var n2 = use(G, a, 'sp2'); hurtAll(G, [o2], n2, a); } }
    if (s.leech && R0.dmg > 0 && a.pos) T.healFig(G, a, R0.dmg, a);
    if (s.mirror && R0.dmg > 0 && a.pos) hurtAll(G, [a], Math.min(R0.dmg, R0.hp0), E.fig(G, A(G).id) || null);
    if (a.team === 'h' && a.kind === 'hero' && R0.poi) E.liveHeroes(G).forEach(function (h) { if (h !== a && X.has(h, 'pal') && (a.hp < a.max || a.cond.poi || a.cond.wnd)) { use(G, h, 'pal'); T.healFig(G, a, 1, h); } });
    t = E.fig(G, R0.t);   // who attacks a thorny foe suffers for it, even if the foe fell
    if (R0.thorn && E.fig(G, R0.a) && a.pos && !a.exh) hurtAll(G, [a], R0.thorn, t || null);
  };
  X.kill = function (G, t, by) {   // by = the hero whose kill it is
    var h = by && E.fig(G, by), k = t.pos;
    if (h && h.kind === 'hero' && t.team === 'm') {
      h.rnd.kill = (h.rnd.kill || 0) + 1;
      if (X.has(h, 'kb') && !G.inburst) { var n = use(G, h, 'kb'); G.inburst = 1; hurtAll(G, foesAt(G, 'h', k, 1), n, h); delete G.inburst; }
      if (X.has(h, 'kh')) { var v = use(G, h, 'kh'), c = E.liveHeroes(G).filter(function (x) { return x.pos && E.rdist(G, h.pos || k, x.pos) <= 2; }).sort(function (x, y) { return (y.max - y.hp) - (x.max - x.hp); })[0]; if (c) { T.healFig(G, c, v, h); T.addCond(G, c, 'bls'); } }
    }
    if (t.kind === 'mon') { var b = D.monStats(t.type, G.L, t.elite).boom; if (b) { ev(G, { e: 'burst', k: k, n: b }); hurtAll(G, G.figs.filter(function (o) { return o !== t && o.pos && !o.exh && o.kind !== 'obj' && E.dist(o.pos, k, G) === 1; }), b, t); } }
    if (t.kind === 'mon' && G.figs.some(function (o) { return o.kind === 'boss' && D.BOSS[o.type].raise === t.type; })) (G.dead = G.dead || []).push({ type: t.type, elite: !!t.elite, k: k });
  };

  // ---------- somebody steps onto a hex ----------
  X.stepped = function (G, f, k, o) {
    if (G.devil && G.devil.k === k && !(o && o.carried)) sting(G, f);
    if (!E.fig(G, f.id) || !f.pos || f.team !== 'm' || f.kind === 'obj') return;
    if (E.nb(k, G).some(function (n) { return G.hex[n] && G.hex[n].ward; })) T.addCond(G, f, 'poi');
    E.liveHeroes(G).forEach(function (h) {
      if (!h.pos || E.dist(h.pos, k, G) !== 1 || !E.fig(G, f.id)) return;
      if (X.has(h, 'enh')) T.healFig(G, h, use(G, h, 'enh'), h);
      if (X.has(h, 'end')) { use(G, h, 'end'); T.addCond(G, f, 'dis'); }
      if (X.has(h, 'en2')) hurtAll(G, [f], use(G, h, 'en2'), h);
    });
  };
  function sting(G, f) { if (f.kind === 'obj') return; T.addCond(G, f, 'mud'); T.damage(G, f, 1, null); }
  X.trapHex = function (G, k, f) { return !!(G.devil && G.devil.k === k && f.team === 'm'); };
  X.endMove = function (G, m) {   // a foe has walked: somebody may be watching
    if (!m || m.team !== 'm') return;
    E.liveHeroes(G).forEach(function (h) {
      if (!E.fig(G, m.id) || !m.pos || !h.pos || !X.has(h, 'ow') || h.cond.stn || h.cond.dis || m.cond.inv || E.rdist(G, h.pos, m.pos) > 5 || !E.los(G, h.pos, m.pos)) return;
      var v = use(G, h, 'ow'); T.doAttack(G, h, m, { t: 'atk', v: v, r: 5 });
    });
  };
  // my move is over: foes I passed, foes beside my way, coins on it, obstacles I went through
  X.moved = function (G, f, path, a) {
    var i;
    A(G).path = path;
    if (a.thru || a.thruc) path.slice(1, -1).forEach(function (k) { var o = E.figAt(G, k); if (o && o.team === 'm' && o.kind !== 'obj') { if (a.thru) hurtAll(G, [o], a.thru, f); if (a.thruc && E.fig(G, o.id)) T.addCond(G, o, a.thruc); } });
    if (a.by) G.figs.filter(function (o) { return o.team === 'm' && o.pos && o.kind !== 'obj' && path.slice(1).some(function (k) { return E.dist(k, o.pos, G) === 1; }); }).forEach(function (o) { T.addCond(G, o, a.by); });
    if (a.grab) for (i = 1; i < path.length; i++) T.lootHex(G, f, path[i]);
  };
  X.wreck = function (G, f, hexes) {
    hexes.forEach(function (k) { if (G.hex[k] && G.hex[k].t === 'o' && !G.hex[k].ob) X.smash(G, f, k); });
    hurtAll(G, G.figs.filter(function (o) { return o !== f && o.team === 'h' && o.pos && !o.exh && hexes.indexOf(o.pos) >= 0; }), 2, null);
  };
  X.smash = function (G, f, k) { var h = G.hex[k]; if (h.ward) { var o = E.fig(G, h.ward); if (o) T.dropKind(G, o, 'ward'); } h.t = 'f'; h.rub = 1; f.st.dug = (f.st.dug || 0) + 1; ev(G, { e: 'dig', id: f.id, k: k }); };

  // ---------- who can be meant ----------
  X.pool = function (G, f, a) {
    var c = A(G), z = c.dz, last = c.last, foe = f.team === 'h' ? 'm' : 'h';
    if (a.self) return [f];
    if (a.same) return [E.fig(G, c.who)].filter(function (o) { return o && o.pos && !o.exh; });
    return G.figs.filter(function (o) {
      var fan = a.friend && a.t === 'heal' && o.tag === 'fan' && o.team === 'm'; if (!o.pos || o.exh || (o.kind === 'obj' && !a.obj && !fan && !(o.ours && f.team === 'm'))) return false;
      if (a.obj && a.t === 'aff' && o.kind !== 'obj') return false;
      if (a.both ? o === f : a.friend ? !fan && (o.team !== f.team || (o === f && !a.me)) : o.team !== foe) return false;
      if (a.friend && o.kind === 'sum' && o.ally && !(a.t === 'heal')) return false;
      if (o.team !== f.team && o.cond.inv) return false;
      if (a.small && o.kind !== 'mon') return false; if (a.other && o.id === c.who) return false; if (a.wall && !X.atWall(G, o.pos)) return false;
      if (a.carrier) return !!(f.clap && f.clap.on === o.id) && E.dist(o.pos, f.pos, G) === 1;
      if (a.at === 'dz') return !!z && E.dist(o.pos, z, G) === 1; if (a.at === 'room') return !!z && G.hex[o.pos].room === G.hex[z].room;
      if (a.at === 'hex') return E.dist(o.pos, a.hex, G) <= 1;
      if (a.atlast) return !!last && E.dist(o.pos, last.k, G) === 1;
      if (a.rico) return !!last && o.id !== last.id && E.dist(o.pos, last.k, G) <= 2;
      if (o === f) return true;
      var r = a.within || a.r || (a.t === 'atk' ? a.reach : 0) || 1; var at = W.at(G, f.pos, o); return r === 1 ? E.dist(at, f.pos, G) === 1 : E.rdist(G, f.pos, at) <= r && E.los(G, f.pos, at);
    });
  };
  function hit1(G, f, a, o) {   // one figure gets it
    if (a.lull) { o.rnd.lull = 1; }
    if (a.full) { o.hp = o.max; ev(G, { e: 'heal', id: o.id, n: 0 }); }
    if (a.shd) { o.rnd.shd = (o.rnd.shd || 0) + a.shd; ev(G, { e: 'shield', id: o.id, v: a.shd }); }
    if (a.crack) { o.rnd.nosh = 1; ev(G, { e: 'cracked', id: o.id }); }
    if (a.carrier) { f.clap = Object.assign({}, f.clap, { on: null, in: 1 }); delete f.clap.on; ev(G, { e: 'clap', id: f.id, s: 'in' }); }
    (a.cond || []).forEach(function (c) { T.addCond(G, o, c); });
    if (a.v) hurtAll(G, [o], a.v, f);
    if ((a.push || a.pull) && E.fig(G, o.id) && o.pos && f.pos) T.shove(G, f, o, a.push || a.pull, a.push ? 1 : -1);
  }
  function emptyHex(G, k, tok) { var h = G.hex[k]; return !!h && E.seen(G, k) && h.t === 'f' && !h.coin && !h.tr && !h.ex && !h.plate && !h.ob && !E.figAt(G, k) && (!tok || h.rub) && !(G.devil && G.devil.k === k); }

  // ---------- the abilities ----------
  function noop(G, f, why) { ev(G, { e: 'noop', id: f.id, why: why }); return null; }
  function done(G, a) { a.ok = 1; if (A(G).cur) A(G).cur.did = true; }
  function pick(f, a, l, hex) { return hex ? { h: 'cmdhex', id: f.id, a: a, hexes: l } : { h: 'cmd', id: f.id, a: a, ids: l.map(function (o) { return o.id; }) }; }
  X.ask = {
    aff: function (G, f, a) {
      if (a.line && a.line.length) return X.ask.line(G, f, a);
      if (a.at === 'tok' && !a.hex) { var hs = Object.keys(G.hex).filter(function (k) { return G.hex[k].rub && E.seen(G, k) && E.dist(k, f.pos) <= a.r && (G.hex[k].t === 'f' || G.hex[k].t === 'trap'); }); return hs.length ? pick(f, a, hs, 1) : noop(G, f, 'No broken obstacle in reach'); }
      a.hits = a.hits || []; var l = X.pool(G, f, a).filter(function (o) { return a.hits.indexOf(o.id) < 0; });
      if (!l.length && !a.hits.length) return noop(G, f, a.friend ? 'No friend in reach' : 'No foe in reach');
      if (a.all || a.self || a.same) { if (a.fin) return null; a.fin = 1; done(G, a); if (a.push || a.pull) { a.hits = []; a.line = l.map(function (o) { return o.id; }); return X.ask.line(G, f, a); } l.map(function (o) { return o.id; }).forEach(function (id) { var o = E.fig(G, id); if (o && o.pos) hit1(G, f, a, o); }); return null; }
      return a.hits.length < (a.tg || 1) && l.length ? pick(f, a, l) : null;
    },
    line: function (G, f, a) { while (a.line && a.line.length && !G.pend) { var o = E.fig(G, a.line.shift()); if (o && o.pos && f.pos) hit1(G, f, a, o); } return null; },
    rnd: function (G, f, a) { f.rnd[a.k] = (f.rnd[a.k] || 0) + a.v; (a.cond || []).forEach(function (c) { f.rnd[c] = 1; }); done(G, a); ev(G, { e: 'mood', id: f.id, k: a.k, v: a.v }); return null; },
    turn: function (G, f, a) { f.tn = f.tn || {}; f.tn[a.k] = (f.tn[a.k] || 0) + a.v; done(G, a); ev(G, { e: 'mood', id: f.id, k: 't' + a.k, v: a.v }); return null; },
    mbless: function (G, f, a) { T.addTmp(G, G.mamd, 'bless'); done(G, a); return null; },
    mktrap: function (G, f, a) {
      a.hits = a.hits || []; if (a.hits.length >= (a.n || 1)) return null;
      var hs = Object.keys(G.hex).filter(function (k) { return emptyHex(G, k, a.tok) && (a.r ? E.rdist(G, f.pos, k) <= a.r && E.los(G, f.pos, k) : E.dist(f.pos, k, G) === 1); });
      return hs.length ? pick(f, a, hs, 1) : a.hits.length ? null : noop(G, f, 'No free hex for a trap');
    },
    mtrap: function (G, f, a) {
      if (a.fin) return null; var foes = X.pool(G, f, { t: 'aff' }), tr = E.nb(f.pos, G).filter(function (k) { return G.hex[k] && G.hex[k].t === 'trap'; });
      if (!foes.length || !tr.length) return noop(G, f, tr.length ? 'No foe next to you' : 'No trap next to you');
      return a.hex ? { h: 'cmdtgt', id: f.id, a: a, ids: foes.map(function (o) { return o.id; }) } : pick(f, a, tr, 1);
    },
    token: function (G, f, a) { if (a.fin) return null; var hs = a.k === 'ward' ? T.heapHexes(G, f) : E.nb(f.pos, G).filter(function (k) { return emptyHex(G, k); }); return hs.length ? pick(f, a, hs, 1) : noop(G, f, 'No free hex next to you'); },
    devil: function (G, f, a) { if (a.fin || !G.devil) return null; var R = whirl(G); return pick(f, a, Object.keys(R).filter(function (k) { return k !== G.devil.k; }), 1); }
  };
  function whirl(G) { var R = {}; R[G.devil.k] = null; var q = [[G.devil.k, 0]]; while (q.length) { var x = q.shift(); if (x[1] < 2) E.nb(x[0], G).forEach(function (k) { var h = G.hex[k]; if (h && R[k] === undefined && E.seen(G, k) && E.stand(h) && h.t !== 'door') { R[k] = x[0]; q.push([k, x[1] + 1]); } }); } return R; }
  X.act = function (G, f, a) { return X.ask[a.t] ? X.ask[a.t](G, f, a) : null; };
  // the player's answer to a question asked above. Returns true when the ability is used up.
  X.answer = function (G, f, a, mv) {
    var o = mv.id && E.fig(G, mv.id), k = mv.k; done(G, a);
    switch (a.t) {
      case 'aff': if (k) { a.hex = k; a.at = 'hex'; return; } a.hits.push(o.id); hit1(G, f, a, o); if (a.friend) A(G).who = o.id; A(G).last = { id: o.id, k: o.pos || (A(G).last || {}).k }; return;
      case 'mktrap': a.hits.push(k); G.hex[k].t = 'trap'; G.hex[k].td = a.v; if (a.cond) G.hex[k].tc = a.cond[0]; ev(G, { e: 'mktrap', id: f.id, k: k }); return;
      case 'mtrap': if (k) { a.hex = k; return; } a.fin = 1; var h = G.hex[a.hex], v = h.td != null ? h.td : D.trapDmg(G.L), c = h.tc; h.t = 'f'; delete h.td; delete h.tc; ev(G, { e: 'trap', id: o.id, k: o.pos, v: v, c: c }); if (c) T.addCond(G, o, c); if (v) hurtAll(G, [o], v, f); return;
      case 'token': a.fin = 1; T.addPers(G, f, { k: a.k, v: 1, n: 99 }); if (a.k === 'ward') { G.hex[k].t = 'o'; G.hex[k].ward = f.id; ev(G, { e: 'heap', id: f.id, k: k }); } else { G.devil = { k: k, o: f.id }; ev(G, { e: 'devil', id: f.id, k: k }); } return;
      case 'devil': {
        a.fin = 1; var R = whirl(G), path = [], x = k; while (x !== G.devil.k) { path.unshift(x); x = R[x]; }
        var ride = E.figAt(G, G.devil.k); if (ride && (ride.team === 'h' || ride.kind === 'obj' || E.figAt(G, k))) ride = null;   // it carries foes along, never friends
        path.forEach(function (p) { var w = E.figAt(G, p); G.devil.k = p; if (w && w !== ride) sting(G, w); });
        if (ride && E.fig(G, ride.id) && !E.figAt(G, k)) { var from = ride.pos; ride.pos = k; ev(G, { e: 'move', id: ride.id, path: [from, k] }); X.stepped(G, ride, k, { carried: 1 }); }
        ev(G, { e: 'devil', id: f.id, k: k }); return;
      }
    }
  };

  // ---------- foes: what their cards do beyond move, attack, shield, heal ----------
  X.foe = function (G, m, a, info, Q) {
    if (a.ifmv && !(Q.moved || {})[m.id]) return true; if (a.ifatk && !(Q.struck || {})[m.id]) return true;
    if (a.need) { if (!T.foeTake(G, a.need.e)) return true; }
    switch (a.t) {
      case 'aff': {
        if (a.use) { T.foeUse(G, a); }
        var l = X.pool(G, m, a);
        if (!a.all && !a.self) { var foc = E.findFocus(G, m, { r: a.r || 0, tg: 1 }, info); l = l.filter(function (o) { return o === foc; }); }
        l.map(function (o) { return o.id; }).forEach(function (id) { var o = E.fig(G, id); if (o && o.pos && E.fig(G, m.id)) hit1(G, m, a, o); }); return true;
      }
      case 'rnd': m.rnd[a.k] = (m.rnd[a.k] || 0) + a.v; ev(G, { e: 'mood', id: m.id, k: a.k, v: a.v }); return true;
      case 'loot': Object.keys(G.hex).forEach(function (k) { if (E.seen(G, k) && E.dist(k, m.pos) <= a.v && G.hex[k].coin) { ev(G, { e: 'foeloot', id: m.id, k: k, n: G.hex[k].coin }); G.hex[k].coin = 0; } }); return true;
      case 'mktrap': {   // next to it, nearest to one of us
        var hs = E.nb(m.pos, G).filter(function (k) { return emptyHex(G, k); }), us = E.liveHeroes(G).filter(function (h) { return h.pos; }), d = function (k) { return Math.min.apply(null, us.map(function (h) { return E.dist(h.pos, k); })); };
        hs.sort(function (x, y) { return d(x) - d(y) || (x < y ? -1 : 1); }); if (hs.length && us.length) { G.hex[hs[0]].t = 'trap'; G.hex[hs[0]].td = a.v; ev(G, { e: 'mktrap', id: m.id, k: hs[0] }); } return true;
      }
      case 'eye': {   // the nearest of us it can see, however far
        var c = G.figs.filter(function (o) { return o.team !== m.team && o.pos && !o.exh && o.kind !== 'obj' && !o.cond.inv && E.los(G, m.pos, o.pos); }).sort(function (x, y) { return E.dist(x.pos, m.pos) - E.dist(y.pos, m.pos) || E.initOf(G, x) - E.initOf(G, y); })[0];
        if (c) { ev(G, { e: 'eye', id: m.id, t: c.id }); hurtAll(G, [c], Math.ceil(1 + G.L / 2), m); } return true;
      }
      case 'summon2': if (Math.ceil(G.np / 2) > 1) T.monSummon(G, m, a.id); return true;
      case 'raise': raise(G, m, function (x) { return G.hex[x.k].room === G.hex[m.pos].room; }); return true;
      case 'leap': {
        var far = (G.dead || []).filter(function (x) { return E.seen(G, x.k); }).sort(function (x, y) { return E.dist(y.k, m.pos) - E.dist(x.k, m.pos); })[0];
        if (far) { hop(G, m, far.k); raise(G, m, function (x) { return x === far; }); return true; }
        var t = E.liveHeroes(G).filter(function (h) { return h.pos; }).sort(function (x, y) { return E.dist(y.pos, m.pos) - E.dist(x.pos, m.pos); })[0];
        if (t) { hop(G, m, t.pos); if (E.fig(G, m.id) && !m.cond.dis && E.dist(m.pos, t.pos, G) === 1) T.doAttack(G, m, t, { t: 'atk', v: info.atk }); } return true;
      }
    }
    return false;
  };
  function hop(G, m, k) { var s = E.nb(k, G).filter(function (x) { return G.hex[x] && E.seen(G, x) && E.stand(G.hex[x]) && G.hex[x].t !== 'door' && G.hex[x].t !== 'trap' && (!E.figAt(G, x) || E.figAt(G, x) === m); }).sort(function (a, b) { return E.dist(a, m.pos) - E.dist(b, m.pos) || (a < b ? -1 : 1); })[0]; if (!s || s === m.pos) return; var from = m.pos; m.pos = s; ev(G, { e: 'move', id: m.id, path: [from, s], jump: true }); X.stepped(G, m, s); }
  function raise(G, m, ok) {
    var back = (G.dead || []).filter(ok); G.dead = (G.dead || []).filter(function (x) { return back.indexOf(x) < 0; });
    back.forEach(function (x) { var k = !E.figAt(G, x.k) && E.stand(G.hex[x.k]) ? x.k : E.nb(x.k, G).filter(function (n) { return emptyHex(G, n); })[0]; if (!k) return; T.spawn(G, { k: k, L: { m: x.type }, elite: x.elite }); var f = G.figs[G.figs.length - 1]; f.summoned = 1; ev(G, { e: 'spawn', id: f.id, summoned: 1, f: E.clone(f) }); });
  }
  X.init = init;
})(typeof window !== 'undefined' ? window : globalThis);
