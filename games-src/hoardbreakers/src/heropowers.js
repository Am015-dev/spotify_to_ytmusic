/* Hoardbreakers rules of the five heroes of the second box: their gifts and the powers that are more than a plain blow. Numbers: content/b.json (powers), words: dusk-heroes.js.
   E.CARD[id] = {legal, use} takes over a whole card; the small functions below are called by the engine at the moment a card waits for. */
(function (root) { 'use strict';
var N = typeof require !== 'undefined' && typeof module !== 'undefined', D = N ? require('./dusk-heroes.js') : root.HBD, E = N ? require('./engine.js') : root.HBE, I = E.in, ACT = I.ACT, CARD = E.CARD;
var keyOf = I.hk, far = I.far, up = I.up, ev = I.ev, same = function (a, b) { return keyOf(a) === keyOf(b); }, near = function (G, a, b) { return far(E.tileDist(G, keyOf(a)), keyOf(b)); };
var foeBy = function (G, u) { return G.mons.filter(function (m) { return m.uid === u; })[0]; }, others = function (G, h) { return G.heroes.filter(function (o) { return o !== h; }); };
var spaces = function (G, L) { return L.reduce(function (r, k) { return r.concat(E.cells(k).filter(function (c) { return I.free(G, c[0], c[1]); })); }, []); };
var ask = I.askFor, ids = function (L) { return L.map(function (o) { return o.i; }); };
// ---------- numbers: what the heroes round me add
var wards = function (G, h, f) { return (G.wards || []).reduce(function (s, w) { return s + (w.who.indexOf(h.i) >= 0 ? w[f] || 0 : 0); }, 0); };
E.guarded = function (G, h) { return wards(G, h, 'ac') + (G.heroes.some(function (o) { return o.id === 'ferry' && o !== h && up(o) && same(o, h); }) ? 1 : 0); };
E.helped = function (G, h, p, m) { return wards(G, h, 'hit') + (/^(host|kasper)$/.test(m.k) && G.heroes.some(function (o) { return !o.off && near(G, o, h) <= 1 && o.items.some(function (i) { return D.ITEM[i.id].psalm; }); }) ? 2 : 0) + (h.sneak ? 4 : 0) + (p.farPlus && near(G, h, m) === 1 ? p.farPlus : 0) + (G.heroes.some(function (o) { return o.id === 'clock' && o !== h && up(o) && same(o, h); }) ? 1 : 0); };
var pinched = function (G, h, m) { return others(G, h).some(function (o) { return up(o) && E.adj(G, o, m); }); };
var VAMP = /^(host|kasper)$/, holds = function (h, f) { return h.items.some(function (i) { return D.ITEM[i.id][f]; }); };
E.extra = function (G, h, p, m) { return (VAMP.test(m.k) && holds(h, 'slay') && E.adj(G, h, m) ? 1 : 0) + (h.sneak ? 1 : 0) + (p.dead && D.MON[m.k].fam === 'dead' ? p.dead : 0) + (p.backed && pinched(G, h, m) ? p.backed : 0); };   // more damage on a hit
E.pinch = function (G, h, p, m) { return p.pinch && pinched(G, h, m) ? p.pinch : 0; };   // hit or miss
E.edges = function (G, h) { return h.id === 'hunter' && up(h) ? E.openSides(G, keyOf(h)) : E.sidesAt(G, h.x, h.y); };   // where this hero may lay a tile now
function ward(G, by, who, what) { G.wards = (G.wards || []).concat([Object.assign({ by: by.i, who: ids(who), fresh: by.i === G.cur && G.phase === 'hero' ? 1 : 0 }, what)]); ev('wards', { L: E.clone(G.wards), h: by.i, ac: what.ac, hit: what.hit }); }
var circle = function (G, h) { return G.heroes.filter(function (o) { return !o.off && near(G, h, o) <= 1; }); };
E.moveEnds = function (G, h) {   // the end of my hero phase
  if (G.wards && G.wards.length) { var n = G.wards.length; G.wards = G.wards.filter(function (w) { return w.by !== h.i || w.fresh && w.fresh--; }); if (n !== G.wards.length) ev('wards', { L: E.clone(G.wards) }); }
  if (h.id === 'midwife' && up(h) && !G.act.blow) G.todo.push({ k: 'nurse', h: h.i, n: 1, on: 'tile' }); if (G.cloud && G.cloud.h === h.i) G.todo.push({ k: 'steam', h: h.i }); };
E.newMove = function (G, h) { if (h.sneak) { h.sneak = 0; ev('sneak', { h: h.i, on: 0 }); } };
// ---------- after a blow of mine
E.struck = function (G, t, h, p, m) {   // the die has fallen and the wound is counted
  var on = function () { return G.mons.indexOf(m) >= 0; }, L = [], c; if (t.pinch && on()) I.bite(G, m, t.pinch, h); if (G.over) return;
  if (p.draw && !t.hit && on() && !same(m, h)) { c = I.closer(G, m, h); if (c) I.shift(G, m, c); }
  if (p.away && t.hit) { if (on()) L.push({ k: 'sendoff', h: h.i, uid: m.uid, card: t.p }); L.push({ k: 'spring', h: h.i, p: t.p }); }
  if (p.second && t.hit) L.push({ k: 'second', h: h.i, not: m.uid, card: t.p }); if (p.nurse && t.hit) L.push({ k: 'nurse', h: h.i, n: p.nurse, on: 'near', card: t.p }); if (p.wash && t.hit) L.push({ k: 'wash', h: h.i, card: t.p }); G.todo = L.concat(G.todo); };
E.follow = function (G, t, h, p, L) {   // all blows of the card are done
  if (p.along) others(G, h).forEach(function (o) { if (up(o)) L.push({ k: 'along', o: o.i, card: t.p }); }); if (p.brush) L.push({ k: 'flee', at: t.at, card: t.p, n: 1 }); if (p.lit) G.heroes.forEach(function (o) { if (!o.off && keyOf(o) === t.at) I.heal(G, o, 1); }); };
ACT.sendoff = function (G, t, h) { var m = foeBy(G, t.uid), L = m ? E.around(G, keyOf(h), 1).filter(function (k) { return k !== keyOf(m) && I.landing(G, m, k); }) : []; if (!L.length) return; if (t.v === undefined) return ask(G, t, { of: 'tile', who: h.i, uid: m.uid, card: t.card, opts: L, may: same(m, h) ? 1 : 0 }); if (t.v) I.shift(G, m, I.spot(G, t.v, null, D.MON[m.k].big), 'jump'); };   // its own tile is within 1 as well
ACT.second = function (G, t, h) { var L = I.beat(G, keyOf(h)).filter(function (m) { return m.uid !== t.not; }), m, a;
  if (!t.s) { if (!L.length) return; t.s = 1; if (L.length > 1) return ask(G, t, { of: 'mon', who: h.i, card: t.card, opts: L.map(function (o) { return o.uid; }) }); t.v = L[0].uid; }
  if (t.s === 1) { m = foeBy(G, t.v); if (!m) return; a = E.adj(G, h, m); I.bite(G, m, 1, h); if (G.over || h.off) return; L = I.round1(G, m); t.s = 2; if (L.length) return ask(G, t, { of: 'space', who: h.i, mv: h.i, card: t.card, opts: L, may: a ? 1 : 0 }); return; }
  if (t.v) I.shift(G, h, t.v, 'jump'); };
ACT.nurse = function (G, t, h) { var L = G.heroes.filter(function (o) { return !o.off && o.hp < E.maxhp(o) && (t.on === 'tile' ? o !== h && same(o, h) : near(G, h, o) <= 1); }); if (!L.length) return; if (t.v === undefined) { if (L.length > 1) return ask(G, t, { of: 'who', who: h.i, card: t.card || 'nurse', opts: ids(L) }); t.v = L[0].i; } I.heal(G, G.heroes[t.v], t.n); };
ACT.wash = function (G, t, h) { var L = G.heroes.filter(function (o) { return !o.off && same(o, h) && E.ill(o); }); if (!L.length) return; if (t.v === undefined) { if (L.length > 1) return ask(G, t, { of: 'who', who: h.i, card: t.card, opts: ids(L) }); t.v = L[0].i; } I.cure(G, G.heroes[t.v]); };
ACT.along = function (G, t) { var o = G.heroes[t.o], L; if (!up(o)) return; if (t.v === undefined) { L = spaces(G, E.around(G, keyOf(o), 1).filter(function (k) { return k !== keyOf(o); })); if (L.length) return ask(G, t, { of: 'space', who: o.i, mv: o.i, card: t.card, opts: L, may: 1 }); return; } if (t.v) I.shift(G, o, t.v, 'jump'); };
// ---------- cards of my own move
var fresh = function (G) { var a = G.act; return !a.mv && !a.atk && !a.walk && !a.did; };   // nothing done yet
var goes = function (G) { return E.canMove(G) && !G.act.free; };
var hops = function (G, h, p) { var L = [], s = {}; if (!p.near) return spaces(G, E.around(G, keyOf(h), p.hop)); I.beat(G).forEach(function (m) { if (near(G, h, m) <= 2) I.round1(G, m).forEach(function (c) { if (!s[c]) { s[c] = 1; L.push(c); } }); }); return L; };
E.hops = hops;
['f-leap', 'o-leap', 'w-step'].forEach(function (id) { var p = D.POW[id]; CARD[id] = { legal: function (G, h, put) { if ((p.free || goes(G)) && hops(G, h, p).length) put({}); }, use: function (G, h) { if (!p.free) G.act.mv++; G.todo.push({ k: 'hop', h: h.i, card: id }); } }; });
ACT.hop = function (G, t, h) { if (t.v === undefined) { var L = hops(G, h, D.POW[t.card]); if (L.length) return ask(G, t, { of: 'space', who: h.i, mv: h.i, card: t.card, opts: L }); return; } if (t.v) { I.shift(G, h, t.v, 'jump'); I.fetch1(G, h); } };
CARD['f-second'] = { legal: function (G, h, put) { if (fresh(G) && h.hp < E.maxhp(h)) put({}); }, use: function (G, h) { I.heal(G, h, 2); } };
CARD['o-sneak'] = { legal: function (G, h, put) { if (fresh(G)) put({}); }, use: function (G, h) { h.sneak = 1; ev('sneak', { h: h.i, on: 1 }); } };
CARD['c-word'] = { legal: function (G, h, put) { G.heroes.forEach(function (o) { if (!o.off && o.hp < E.maxhp(o)) put({ on: o.i }); }); }, use: function (G, h, m) { var o = G.heroes[m.on]; I.heal(G, o, D.HEROES[o.id].sv + o.lvl - 1); } };
CARD['c-bless'] = { legal: function (G, h, put) { put({}); }, use: function (G, h) { ward(G, h, circle(G, h), { hit: 2 }); } };
var lies = function (G, k) { var e = G.tiles[k].marker && D.E[G.tiles[k].marker]; return e && (e.k === 'trap' || e.k === 'hazard') ? G.tiles[k].marker : null; };   // a marker that an encounter has put there
CARD['c-ground'] = { legal: function (G, h, put, can) { if (can) E.around(G, keyOf(h), 1).forEach(function (k) { if (!G.tiles[k].holy) put({ at: k }); }); },
  use: function (G, h, m) { var id = lies(G, m.at); G.act.atk = 1; if (id) { if (Object.keys(G.tiles).some(function (k) { return k !== m.at && G.tiles[k].marker === id; })) I.clear(G, m.at); else I.unmark(G, id); } if (G.cloud && G.cloud.at === m.at) { delete G.cloud; ev('pawn', { w: 'cloud', at: null, n: 0, h: h.i }); } G.tiles[m.at].holy = 1; ev('holy', { at: m.at, on: 1 }); } };
E.holy = function (G, k) { if (!G.tiles[k].holy) return false; delete G.tiles[k].holy; ev('holy', { at: k, on: 0 }); return true; };   // the next marker there goes away
CARD['w-cloud'] = { legal: function (G, h, put, can) { var d = E.tileDist(G, keyOf(h)); if (can) Object.keys(d).forEach(function (k) { if (d[k] === 1 && !G.tiles[k].marker && !G.tiles[k].holy) put({ at: k }); }); }, use: function (G, h, m) { G.cloud = { at: m.at, n: D.POW['w-cloud'].steam, h: h.i }; ev('pawn', { w: 'cloud', at: m.at, n: G.cloud.n, h: h.i }); } };
// the paper crowd: a marker on any tile where nothing lies. Every monster is put on that tile or one next to it (the maker's own answer in the rule book). It stands like a hero, armour 14, 1 hit point; on which space of the tile is ours
CARD['w-crowd'] = { legal: function (G, h, put) { Object.keys(G.tiles).forEach(function (k) { if (!G.tiles[k].marker && !G.tiles[k].holy && I.spot(G, k)) put({ at: k }); }); },
  use: function (G, h, m) { var c = I.spot(G, m.at); G.folk = (G.folk || []).filter(function (f) { return !f.crowd; }); G.folk.push({ i: 19, v: 1, crowd: 1, id: 'crowd', hp: 1, ac: 14, x: c[0], y: c[1] }); ev('mob', { h: 19 }); I.beat(G).forEach(function (o) { G.todo.push({ k: 'lure', h: h.i, uid: o.uid, at: m.at }); }); } };
ACT.lure = function (G, t, h) { var m = foeBy(G, t.uid), L = m ? E.around(G, t.at, 1).filter(function (k) { return k === keyOf(m) || I.landing(G, m, k); }) : []; if (!L.length || L.length === 1 && L[0] === keyOf(m)) return; if (t.v === undefined) return ask(G, t, { of: 'tile', who: h.i, uid: m.uid, card: 'w-crowd', opts: L }); if (t.v && t.v !== keyOf(m)) I.shift(G, m, I.spot(G, t.v, null, D.MON[m.k].big), 'jump'); };
ACT.steam = function (G, t, h) { var c = G.cloud; if (!c) return; c.n--; ev('pawn', { w: 'cloud', at: c.n ? c.at : null, n: c.n, h: h.i }); if (!c.n) delete G.cloud; I.beat(G, c.at).forEach(function (m) { if (!G.over && G.mons.indexOf(m) >= 0) I.bite(G, m, 1, h, 'steam'); }); };
CARD['f-come'] = { legal: function (G, h, put, can) { if (can) E.around(G, keyOf(h), 1).forEach(function (k) { if (I.beat(G, k).some(function (m) { return E.adj(G, h, m) || !D.MON[m.k].big && I.beside(G, h, m); })) put({ at: k }); }); },
  use: function (G, h, m) { I.beat(G, m.at).sort(function (a, b) { return Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y); }).forEach(function (o) { var c = !D.MON[o.k].big && !E.adj(G, h, o) && I.beside(G, h, o); if (c && !G.over) I.shift(G, o, c, 'jump'); }); if (!G.over) I.strike(G, h, 'f-come', []); } };
// first go, then strike: the space is asked first, only spaces from which there is something to strike
var stood = function (G, h, c, f) { var x = h.x, y = h.y; h.x = c[0]; h.y = c[1]; var r = f(); h.x = x; h.y = y; return r; };
var first = function (id, reach) { var can = function (G, h) { return reach(G, h).filter(function (c) { return stood(G, h, c, function () { return E.targets(G, h, id).length; }); }); };
  CARD[id] = { legal: function (G, h, put, ok) { if (ok && (E.targets(G, h, id).length || can(G, h).length)) put({}); }, use: function (G, h) { G.todo.push({ k: 'goFirst', h: h.i, card: id }); }, can: can }; };
first('r-bound', function (G, h) { return spaces(G, E.around(G, keyOf(h), 1)); }); first('o-deft', function (G, h) { return I.legsOf(G, h, 2); }); first('v-lunge', function (G, h) { return I.legsOf(G, h, 2); });
ACT.goFirst = function (G, t, h) { var L; if (!t.s) { t.s = 1; L = CARD[t.card].can(G, h); if (L.length) return ask(G, t, { of: 'space', who: h.i, mv: h.i, card: t.card, opts: L, may: E.targets(G, h, t.card).length ? 1 : 0 }); }
  if (t.s === 1) { t.s = 2; if (t.v) { if (/^(o-deft|v-lunge)$/.test(t.card)) I.stroll(G, h, t.v, 2); else I.shift(G, h, t.v, 'jump'); } if (G.over || !up(h)) return; L = E.targets(G, h, t.card); if (L.length) return ask(G, t, { of: 'mon', blow: 1, who: h.i, card: t.card, opts: L.map(function (q) { return q.uid; }) }); return; } I.strike(G, h, t.card, [t.v]); };
// a walk past monsters: {'x,y': {to, via, L: who was passed}}. Of all ways to a space the one that passes most
function runs(G, h) { var sp = E.speed(h), A = E.reach(G, h, sp), R = {}, foes = I.beat(G), pass = function (P) { return foes.filter(function (m) { return P.some(function (c) { return E.adj(G, { x: c[0], y: c[1] }, m); }); }).map(function (m) { return m.uid; }); };
  var add = function (to, via, L) { var k = to.x + ',' + to.y; if (L.length && (!R[k] || L.length > R[k].L.length)) R[k] = { to: [to.x, to.y], via: via, L: L }; }; for (var k in A) add(A[k], null, pass(A[k].path));
  for (k in A) { var a = A[k], p = pass(a.path); if (!p.length || a.d >= sp) continue; var B = stood(G, h, [a.x, a.y], function () { return E.reach(G, h, sp - a.d); }); for (var q in B) add(B[q], [a.x, a.y], pass(a.path.concat(B[q].path))); } return R; }
CARD['r-run'] = { legal: function (G, h, put, can) { if (can && (I.beat(G).some(function (m) { return near(G, h, m) <= 3; })) && Object.keys(runs(G, h)).length) put({}); }, use: function (G, h) { G.todo.push({ k: 'dash', h: h.i, card: 'r-run' }); } };
ACT.dash = function (G, t, h) { var R, r, L; if (!t.s) { t.s = 1; R = runs(G, h); L = Object.keys(R).map(function (k) { return R[k].to; }); if (L.length) return ask(G, t, { of: 'space', who: h.i, mv: h.i, card: t.card, opts: L }); return; }
  if (t.s === 1) { r = runs(G, h)[t.v[0] + ',' + t.v[1]]; t.L = r.L; t.n = 0; t.s = 2; delete t.v; if (r.via) { L = E.speed(h) - E.reach(G, h, E.speed(h))[r.via].d; I.stroll(G, h, r.via); } if (!G.over && up(h)) I.stroll(G, h, r.to, L); if (G.over) return; }
  if (t.v !== undefined) { t.L.splice(t.L.indexOf(t.v), 1); t.n++; G.todo.unshift({ k: 'hatk', h: h.i, p: t.card, uid: t.v, plus: 0 }, Object.assign(t, { v: undefined })); return; }
  var left = t.L.filter(function (u) { return foeBy(G, u); }); if (t.n > 1 || !left.length || !up(h)) return; return ask(G, t, { of: 'mon', blow: 1, who: h.i, card: t.card, opts: left }); };
// ---------- cards that wait. A hit on somebody: who can turn it away? [[hero, card]]
E.parries = function (G, t, h) { var m = t.uid && foeBy(G, t.uid), L = [], has = function (o, id) { if (I.holdsPow(G, o, id)) L.push([o.i, id]); }; if (t.uid) has(h, 'w-shield'); if (m && E.adj(G, m, h)) has(h, 'r-parry'); G.heroes.forEach(function (o) { if (same(o, h)) has(o, 'c-shield'); if (o !== h && near(G, o, h) <= 1) has(o, 'f-guard'); }); return L; };
E.parry = function (G, t, h, by, id) { I.spent(G, by, id); t.hit = false; ev('parried', { h: h.i, by: by.i, id: id }); if (id === 'w-shield') ward(G, by, [by], { ac: 2 }); if (id === 'c-shield') ward(G, by, circle(G, by), { ac: 2 }); if (id === 'r-parry') G.todo.unshift({ k: 'sendoff', h: h.i, uid: t.uid, card: id });
  if (id === 'f-guard') { var a = [by.x, by.y], b = [h.x, h.y]; I.shift(G, by, b, 'jump'); I.shift(G, h, a, 'jump'); } };
E.answers = function (G, t, h, m) { var y = I.holdsPow(G, h, 'r-yield'), r = E.adj(G, m, h) && I.holdsPow(G, h, 'o-riposte'); if (y || r) G.todo.unshift({ k: 'answer', h: h.i, uid: m.uid, hp: h.hp, card: y ? 'r-yield' : 'o-riposte' }); };   // looked at again when the blow is over
ACT.answer = function (G, t, h) { var m = foeBy(G, t.uid), L; if (!up(h) || !I.holdsPow(G, h, t.card)) return;
  if (t.card === 'r-yield') { if (t.v === undefined) { if (h.hp >= t.hp) return; L = I.legsOf(G, h, E.speed(h)); if (L.length) return ask(G, t, { of: 'space', who: h.i, mv: h.i, card: t.card, opts: L, may: 1 }); return; } if (t.v) { I.spent(G, h, t.card); I.stroll(G, h, t.v); } return; }
  if (!m || E.shut(G, m)) return; if (t.v === undefined) return ask(G, t, { of: 'yes', who: h.i, card: t.card, uid: m.uid }); if (t.v) { I.spent(G, h, t.card); I.strike(G, h, t.card, [m.uid], null, 0, 1); } };
E.aide = function (G, h, short) { return short <= 4 && G.heroes.filter(function (o) { return o !== h && I.holdsPow(G, o, 'r-aid'); })[0]; };   // +4 on a throw that has just failed
E.stealth = function (G, h, k, uid) { if (I.holdsPow(G, h, 'o-stealth')) G.todo.push({ k: 'stealth', h: h.i, m: k, uid: uid }); };
ACT.stealth = function (G, t, h) { var M = D.MON[t.m], L = G.mons.filter(function (o) { return o.k === t.m && o.uid >= t.uid && o.uid < t.uid + (M.trio ? 3 : 1); }), i; if (!L.length || !I.holdsPow(G, h, 'o-stealth')) return; if (t.v === undefined) return ask(G, t, { of: 'yes', who: h.i, card: 'o-stealth', uid: L[0].uid }); if (!t.v) return; I.spent(G, h, 'o-stealth');
  L.forEach(function (o) { G.mons.splice(G.mons.indexOf(o), 1); ev('gone', { uid: o.uid, why: 'stealth' }); }); i = h.cards.findIndex(function (c) { return c.k === t.m; }); if (i >= 0) h.cards.splice(i, 1); G.monDis.push(t.m); if (M.trio && !G.mons.some(function (o) { return o.k === t.m; })) delete G.stat.trio; I.judge(G); };
// an encounter is turned over: it may be cancelled by who drew it (not a card that cannot be bought off), and another hero may be gone before it works
var twoAway = function (G, h) { var d = E.tileDist(G, keyOf(h)); return spaces(G, Object.keys(d).filter(function (k) { return d[k] === 2; })); };
ACT.heed = function (G, t) { var o = G.heroes[G.cur], h;
  if (!t.s) { t.s = 1; if (!D.E[G.card].sure && I.holdsPow(G, o, 'w-dispel')) return ask(G, t, { of: 'yes', who: o.i, card: 'w-dispel', enc: G.card }); }
  if (t.s === 1) { t.s = 2; if (t.v) { I.spent(G, o, 'w-dispel'); (D.E[G.card].back ? G.backs : G.encDis).push(G.card); ev('buyoff', { id: G.card, free: 1 }); G.todo.push({ k: 'encEnd' }); return; } delete t.v; h = G.heroes.filter(function (q) { return q !== o && I.holdsPow(G, q, 'o-spring') && twoAway(G, q).length; })[0]; if (h) { t.f = h.i; return ask(G, t, { of: 'space', who: h.i, mv: h.i, card: 'o-spring', enc: G.card, opts: twoAway(G, h), may: 1 }); } }
  if (t.v) { I.spent(G, G.heroes[t.f], 'o-spring'); I.shift(G, G.heroes[t.f], t.v, 'jump'); } G.todo.push({ k: 'card' }); };
if (N) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
