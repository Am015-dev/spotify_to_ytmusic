/* Hoardbreakers rules of six adventures of the second box that are not in its book: two from the web, one demo, three of a contest (B.ROADS, web: 1). They hang on the same hooks as the others (E.AT);
   each function here does its own part and hands on to the one in duskrules.js (b). Also the three last treasures of the adventures. */
(function (root) { 'use strict';
var N = typeof require !== 'undefined' && typeof module !== 'undefined', D = N ? require('./dusk.js') : root.HBD, E = N ? require('./engine.js') : root.HBE, I = E.in, AT = E.AT, ACT = I.ACT, USE = E.USE;
var kOf = I.hk, far = I.far, up = I.up, ev = I.ev, NOOK = '15,0';
function over(name, f) { var b = AT[name]; AT[name] = function () { return f.apply(null, [b].concat([].slice.call(arguments))); }; }
function placeOf(G, id) { return Object.keys(G.tiles).filter(function (k) { return G.tiles[k].id === id; })[0]; }
function part(G, k, n) { (G.apart = G.apart || {})[k] = n; while (n--) G.mon.splice(G.mon.indexOf(k), 1); }   // these monster cards lie beside the pile
function sv(h) { return D.HEROES[h.id].sv + h.lvl - 1; }
function open(h) { return E.deck(h).filter(function (c) { return !h.used[c]; }); }
// who goes in: never fewer than the adventure asks for, and the one it is about comes along
E.party = function (adv, L) { var A = D.ADV[adv] || {}, i; if (A.not) L = L.filter(function (h) { return h.id !== A.not; }).slice(0, A.max || 5); var add = function (id) { L.push({ id: id, ctl: 'ai', deck: D.HEROES[id].strong.slice() }); }; L = L.slice(); if (A.who && !L.some(function (h) { return h.id === A.who; })) { if (L.length > 4) { for (i = L.length - 1; i > 0 && L[i].ctl === 'me'; i--); L.splice(i, 1); } add(A.who); }
  D.CREW[/[cdf]/.test(A.box || '') ? A.box : 'b'].forEach(function (id) { if (id !== A.not && L.length < (A.min || 1) && !L.some(function (h) { return h.id === id; })) add(id); }); return L; };
over('start', function (b, G) { var c = G.c, L, T; b(G); if (c.undying) part(G, c.undying, 3); if (c.wake) part(G, 'gargoyle', 3); if (c.shades) part(G, 'wraith', 1);
  if (c.curse) { G.marked = G.heroes.filter(function (h) { return h.id === D.ADV[G.adv].who; })[0].i; L = [c.tile, c.tile2]; T = G.stack.filter(function (id) { return L.indexOf(id) < 0; }); G.stack = T.slice(0, 8).concat(I.shuffle(G, T.slice(8, 13).concat(L)), T.slice(13)); }   // den and chapel together among tiles 9 to 15
  if (c.win === 'cure') { T = G.stack.splice(-7); G.path = T.slice(0, 4).concat(I.shuffle(G, T.slice(4).concat('q01'))); G.tiles[NOOK] = E.make('q10', 15, 0, 0); G.stat.tiles++; G.encD.splice(G.encD.indexOf('qgrave'), 1); G.alarm = {}; G.todo.push({ k: 'qsick', h: 0 }); } });
// ---------- guards: three that come back. curse: Nela and the wolves. relic: things on black tiles. tunnel: the alarm
over('tile', function (b, G, h, n, black) { var c = G.c, id = G.tiles[n].id, skull = D.TILE[id].skull; b(G, h, n, black);
  if (G.path) { G.near = G.near || {}; G.near[E.tileDist(G, NOOK)[n] === undefined ? 'a' : 'b'] = n; } if (c.undying && skull && G.apart.zombie > 0) { G.apart.zombie--; I.spawn(G, h, n, 'zombie'); }
  if (c.curse && skull) { G.heroes.forEach(function (o) { if (o.wolf) o.howl = 1; }); if (up(G.heroes[G.marked])) I.hurt(G, G.heroes[G.marked], 1, 'the scratch'); }
  if (c.shades && black && G.phase === 'explore' && id !== c.tile && G.gear.length) I.token(G, G.gear.pop(), n); if (G.alarm && G.alarm.on && !G.alarm.at && id !== 'q01' && I.mark(G, 'qgrave', n)) G.alarm.at = n; });
over('fill', function (b, G, h, n) { var c = G.c, id = G.tiles[n].id, N0 = G.heroes.length, i, d, e, s;
  if (c.win === 'blade' && id === c.tile) { ev('loot', { h: h.i, id: 'qblade' }); I.give(G, h, 'qblade'); return false; }
  if (c.curse && id === c.tile) { E.newFoe(G, 'forester', n).key = 1; return true; } if (c.curse && id === c.tile2) { I.token(G, 'qknife', n); return false; }
  if (c.wake && id === c.tile) { G.found = n; G.stack = []; G.haunt = 1; for (i = 0; i < (N0 < 4 ? 2 : 3); i++) { G.apart.gargoyle--; I.spawn(G, G.heroes[(h.i + i) % N0], n, 'gargoyle'); G.mons[G.mons.length - 1].key = 1; } return true; }
  if (c.win === 'cure' && id === 'q01') { I.spawn(G, h, n); G.alarm.on = 1; join(G); return true; } if (c.win === 'cure' && id === c.tile) { E.newFoe(G, 'kasper', n); return true; }
  if (c.shades && id === c.tile) { d = E.tileDist(G, n); e = Object.keys(d).filter(function (k) { return E.openSides(G, k).length; }).sort(function (x, y) { return d[y] - d[x]; })[0]; if (e) { s = E.openSides(G, e)[0]; I.lay(G, e, s, 'q02'); G.last = n; } I.token(G, 'qrelic', n); E.newFoe(G, 'host', n); return true; }
  return b(G, h, n); });
over('card', function (b, G, m) { var c = G.c; if (c.undying === m.k || c.noxp && m.k === 'gargoyle') { G.apart[m.k]++; return true; } if (c.noxp) { G.monDis.push(m.k); return true; } return false; });   // where the card of a beaten monster goes when it brings no experience
over('won', function (b, G) { return G.c.wake ? !!G.found && !G.mons.some(function (m) { return m.k === 'gargoyle'; }) : b(G); });
over('barred', function (b, G, t) { return t.id === 'qrelic' && G.mons.some(function (m) { return m.k === 'host' && kOf(m) === E.key(t.x, t.y); }); });
over('leave', function (b, G) { return G.c.shades && G.over ? null : b(G); });
// ---------- the start of a turn
over('dawn', function (b, G, h) { var c = G.c, k = kOf(h), p, a, q;
  if (c.curse && h.i === G.marked && h.hp <= 0 && !h.off && !h.risen) { h.risen = 1; I.heal(G, h, sv(h)); return bitten(G, h); }   // her first fall costs no surge
  if (c.shades && !h.off && h.hp <= 0 && G.surges > 0) { if (G.heroes.some(function (o) { return o.ghost; })) { I.lose(G, 'Two of you haunt the castle now.'); return true; }
    if (h.prize) { I.token(G, h.prize, k); h.prize = ''; } p = [h.x, h.y]; h.off = 'shade'; h.x = h.y = -400 - 8 * h.i; ev('off', { h: h.i, why: 'shade', at: p }); q = h.cards.some(function (o) { return o.k === 'wraith'; }); if (G.apart.wraith) G.apart.wraith--; I.spawn(G, h, k, 'wraith', p); a = G.mons[G.mons.length - 1]; a.shade = h.i; a.key = 1; h.ghost = a.uid; if (!G.heroes.some(up)) I.lose(G, 'Nobody is left to pray for you.'); return skip(G); }
  return b(G, h); });
function skip(G) { if (!G.over) { G.enc = 0; G.todo.push({ k: 'dark2' }); } return true; }   // no hero phase, no new tile, no encounter: only what acts after this hero
function bitten(G, h) { h.wolf = 1; ev('bitten', { h: h.i }); if (G.heroes.every(function (o) { return o.wolf; })) { I.lose(G, 'All of you howl at the moon now.'); return true; } return false; }
var back = ACT.back; ACT.back = function (G, t, h) { if (h.off !== 'shade') back(G, t, h); };
var dawn = ACT.dawn; ACT.dawn = function (G, t, h) { if (h.off === 'shade') { if (h.ghost || !G.prayed) return skip(G); var a = altar(G), p = I.spot(G, a.k, [a.x, a.y]) || I.away(G, a.k, a.k); h.off = ''; h.x = p[0]; h.y = p[1]; G.prayed = 0; ev('on', { h: h.i, x: p[0], y: p[1] }); G.surges--; G.stat.surges++; ev('surge', { h: h.i, left: G.surges }); I.heal(G, h, sv(h)); }
  dawn(G, t, h); if (G.over || G.pend || G.phase !== 'hero' || !up(h)) return; var k = kOf(h);
  if (G.c.win === 'cure' && h.i === G.sick && G.tiles[k].id === G.c.tile && h.items.some(function (i) { return i.id === 'qvial'; })) return I.win(G);
  if (G.c.win === 'blade') { if (I.isStart(G, k) && h.items.some(function (i) { return i.id === 'qblade'; })) return I.win(G); if (G.stat.surges && !G.called) { G.called = 1; E.newFoe(G, 'kasper', k); ev('wake', { k: 'kasper' }); } } };
// ---------- curse: a hero who is a wolf for one round
over('bitten', function (b, G, t, h, was, m) { var half = E.maxhp(h) / 2; if (G.c.curse && !h.wolf && (t.wolf !== undefined || m && m.k === 'forester') && was >= half && h.hp < half) bitten(G, h); });
over('wake', function (b, G) { var h = G.heroes[G.cur], e; b(G); if (h.howl) { h.howl = 0; if (up(h)) G.todo.push({ k: 'qhowl', h: h.i }); }
  if (G.alarm && G.alarm.on) { if (!G.joined) join(G); if (G.alarm.at && G.tiles[G.alarm.at].marker !== 'qgrave') return delete G.alarm; e = I.edgeTile(G, G.alarm.at || (up(h) ? kOf(h) : '0,0')); if (G.alarm.at) ev('trap', { id: 'qgrave', at: G.alarm.at }); if (e) I.spawn(G, h, e); } });
ACT.qhowl = function (G, t, h) { var O = D.MON.forester.o, L = G.heroes.filter(function (o) { return o !== h && up(o); }), d = E.tileDist(G, kOf(h)), n, a, c, to; if (!up(h) || !L.length) return; ev('howl', { h: h.i }); I.heal(G, h, 1); G.howler = h.i;
  L.sort(function (x, y) { return far(d, kOf(x)) - far(d, kOf(y)) || E.chance(7, E.ac(G, x)) / x.hp - E.chance(7, E.ac(G, y)) / y.hp; }); a = L.filter(function (o) { return E.adj(G, h, o); })[0]; to = a || L[0];
  var hit = function (o) { I.atHero(G, to, o.b.slice(0, 5).concat(o.b[5] ? 'flung' : []), D.HEROES[h.id].nm + ' the wolf', undefined, { wolf: h.i }); }; if (a) return hit(O[0]);
  if (far(d, kOf(to)) <= 2) { c = I.beside(G, to, h); if (c) { I.shift(G, h, c, 'jump'); hit(O[1]); } return; }
  for (n = 0; n < 2; n++) { d = E.tileDist(G, kOf(to)); c = [0, 1, 2, 3].filter(function (s) { return E.linked(G, kOf(h), s) && far(d, I.nb(kOf(h), s)) < far(d, kOf(h)); }).map(function (s) { return I.spot(G, I.nb(kOf(h), s)); }).filter(Boolean)[0]; if (!c) return; I.shift(G, h, c, 'jump'); } };
E.GO.flung = function (G, h) { var n = 2, d, c; while (n--) { d = E.tileDist(G, kOf(G.heroes[G.howler])); c = [0, 1, 2, 3].filter(function (s) { return E.linked(G, kOf(h), s) && far(d, I.nb(kOf(h), s)) > far(d, kOf(h)); }).map(function (s) { return I.spot(G, I.nb(kOf(h), s)); }).filter(Boolean)[0]; if (!c) return; I.shift(G, h, c, 'jump'); } };
// ---------- relic: the lamp in the chapel brings back who was beaten as a draught
function altar(G) { var k = placeOf(G, 'q05'), t = k && G.tiles[k], f, x, y, i, q; if (!t) return null; f = D.TILE.q05.feat[0]; x = f[1]; y = f[2]; for (i = 0; i < t.rot; i++) { q = x; x = 3 - y; y = q; } return { k: k, x: t.tx * 4 + x, y: t.ty * 4 + y }; }
function waiting(G) { return G.heroes.some(function (o) { return o.off === 'shade' && !o.ghost; }); }
over('rest', function (b, G, h) { var a = G.c.shades && up(h) && waiting(G) && !G.prayed && altar(G); if (a && E.near(G, h, a)) { G.prayed = 1; ev('pray', { h: h.i }); } b(G, h); });
over('fell', function (b, G, m, who) { var h, i, k; if (m.shade === undefined) return b(G, m, who); h = G.heroes[m.shade]; k = kOf(m); G.mons.splice(G.mons.indexOf(m), 1); h.ghost = 0; i = h.cards.findIndex(function (c) { return c.k === 'wraith'; }); if (i >= 0) { h.cards.splice(i, 1); G.apart.wraith++; } ev('die', { uid: m.uid, k: m.k, h: who && who.i, x: m.x, y: m.y });
  G.heroes.forEach(function (o) { if (up(o) && kOf(o) === k) I.hurt(G, o, 1, D.MON.wraith.nm); }); return true; });   // no experience and no treasure
// ---------- tunnel: two ways that find each other
ACT.qsick = function (G, t) { var me = G.heroes.filter(function (h) { return h.ctl === 'me'; })[0], h, p, L; if (t.v === undefined && me) return I.askFor(G, t, { of: 'who', who: me.i, card: 'qsick', opts: G.heroes.map(function (o) { return o.i; }) }); if (t.v === undefined) t.v = strong(G);
  G.sick = t.v; h = G.heroes[t.v]; p = I.spot(G, NOOK); I.shift(G, h, p, 'jump'); h.lvl = 2; h.hp += 2; ev('level', { h: h.i }); L = [{ k: 'daily', h: h.i }, { k: 'qhelp', h: h.i }, { k: 'qvialto', h: (me || h).i }]; G.todo = L.concat(G.todo); };
function strong(G) { return G.heroes.slice().sort(function (a, b) { return E.maxhp(b) - E.maxhp(a); })[0].i; }
ACT.qhelp = function (G, t, h) { var L = E.pool(h.id, h.extra).filter(function (c) { return E.kind(c) === 'help' && E.deck(h).indexOf(c) < 0; }); if (L.length) G.pend = { k: 'daily', who: h.i, opts: L }; };
ACT.qvialto = function (G, t, h) { var L = G.heroes.filter(function (o) { return o.i !== G.sick; }).map(function (o) { return o.i; }); if (t.v === undefined && L.length > 1 && h.ctl === 'me') return I.askFor(G, t, { of: 'who', who: h.i, card: 'qvialto', opts: L }); t.v = t.v === undefined ? L[0] : t.v; G.heroes[t.v].items.push({ id: 'qvial' }); ev('give', { h: t.v, id: 'qvial' }); };
USE.vial = { legal: function (G, h, put) { G.heroes.forEach(function (o) { if (o !== h && up(o) && E.adj(G, h, o)) put({ on: o.i }); }); }, use: function (G, h, m) { var o = G.heroes[m.on]; h.items.splice(m.i, 1); o.items.push({ id: 'qvial' }); ev('handed', { from: h.i, h: o.i }); } };
var edge = ACT.edge; ACT.edge = function (G, t, h) { var S = G.stack; if (!G.path || !G.path.length || t.d === undefined || !up(h)) return edge(G, t, h);
  if (t.v === undefined) return I.askFor(G, t, { of: 'list', who: h.i, card: 'qpath', q: 'Which stack does the new tile come from?', opts: ['a', 'b'], names: ['The big stack: ' + S.length, 'The small stack: ' + G.path.length] });
  if (t.v !== 'b') return edge(G, t, h); G.stack = G.path; edge(G, t, h); G.path = G.stack; G.stack = S; G.laid--; };   // laid counts the big stack: the fountain is its 7th to 10th tile
var dark = ACT.dark; ACT.dark = function (G, t) { var h = G.heroes[G.cur], n; dark(G, t); if (G.sick !== h.i || h.off) return; n = G.enc; G.enc = 0; while (n--) G.todo.unshift({ k: 'qwane', h: h.i }); if (!open(h).length) I.hurt(G, h, sv(h), 'the fever'); };
ACT.qwane = function (G, t, h) { var L = open(h); if (!L.length) return; if (t.v === undefined && L.length > 1) return I.askFor(G, t, { of: 'list', who: h.i, card: 'qwane', q: 'The fever: which card is turned down?', opts: L, names: L.map(function (c) { return D.POW[c].nm; }) }); t.v = t.v || L[0]; h.used[t.v] = 1; ev('used', { h: h.i, id: t.v }); };
function join(G) {   // the way of the sick hero is moved, as it lies, until an open edge meets one of the others: as near as can be to the newest tile on each side
  var A = E.tileDist(G, NOOK), B = E.tileDist(G, '0,0'), g = G.near || {}, da = E.tileDist(G, A[g.b] !== undefined ? g.b : NOOK), db = E.tileDist(G, B[g.a] !== undefined ? g.a : '0,0'), best = null, a, b, move, T = {};
  for (a in A) E.openSides(G, a).forEach(function (d) { for (b in B) if (E.openSides(G, b).indexOf((d + 2) % 4) >= 0) { var to = E.xy(I.nb(b, (d + 2) % 4)), at = E.xy(a), dx = to[0] - at[0], dy = to[1] - at[1], s = far(da, a) + far(db, b); if (best && s >= best.s) continue;
    if (Object.keys(A).some(function (k) { var q = E.xy(k); return B[(q[0] + dx) + ',' + (q[1] + dy)] !== undefined; })) continue; best = { s: s, dx: dx, dy: dy, a: a, d: d }; } });
  if (!best) return; move = function (o) { if (o && A[E.key(o.x, o.y)] !== undefined) { o.x += best.dx * 4; o.y += best.dy * 4; } }; [G.heroes.filter(function (h) { return !h.off; }), G.mons, G.toks, G.pins, G.folk].forEach(function (L) { L.slice().forEach(move); });
  var key = function (k) { var q = E.xy(k); return (q[0] + best.dx) + ',' + (q[1] + best.dy); }; [G.cloud, G.fire, G.eye].concat([].concat.apply([], G.heroes.map(function (h) { return h.cards; }))).forEach(function (o) { if (o && o.at && A[o.at] !== undefined) o.at = key(o.at); });
  Object.keys(G.tiles).forEach(function (k) { var t = G.tiles[k]; if (A[k] === undefined) return void (T[k] = t); t.tx += best.dx; t.ty += best.dy; T[key(k)] = t; }); if (A[G.last] !== undefined) G.last = key(G.last); G.tiles = T; G.stat.tiles++; G.joined = 1; ev('join', {}); }
E.join = join;
// ---------- the silver doorplate
USE.sigil = { legal: function (G, h, put) { I.beat(G, kOf(h)).forEach(function (m) { if (D.MON[m.k].fam === 'dead' && !D.MON[m.k].obj) put({ tg: [m.uid] }); }); }, use: function (G, h, m) { var o = G.mons.filter(function (q) { return q.uid === m.tg[0]; })[0]; if (o) I.bite(G, o, 2, h, 'sigil'); } };
// ---------- what a companion looks for and answers
over('aims', function (b, G, h) { var c = G.c, L, s, v, F, a; if (c.wake && G.found) { L = G.mons.filter(function (m) { return m.k === 'gargoyle'; }); return { L: L.map(kOf), w: 'They must go, all of them.', all: 1, fight: 1 }; }
  if (c.win === 'blade' && G.heroes.some(function (o) { return o.items.some(function (i) { return i.id === 'qblade'; }); })) return { L: Object.keys(G.tiles).filter(function (k) { return I.isStart(G, k); }), w: 'We have it. Back to the stairs!', all: 1, go: 1 };
  if (c.win === 'cure') { if (!G.joined) return null; s = G.heroes[G.sick]; v = G.heroes.filter(function (o) { return o.items.some(function (i) { return i.id === 'qvial'; }); })[0]; F = placeOf(G, c.tile); if (G.alarm && G.alarm.at && !F) { a = E.tileDist(G, G.alarm.at); L = G.heroes.filter(function (o) { return up(o) && far(a, kOf(o)) < 99; }).sort(function (x, y) { return far(a, kOf(x)) - far(a, kOf(y)); }); if (L[0] === h) return { L: [G.alarm.at], w: 'First that bell must stop.', go: 1 }; } if (v === s) return F ? { L: [F], w: 'To the fountain, and stay there.', all: 1, go: 1 } : null; if (h === v && up(s)) return { L: [kOf(s)], at: [[s.x, s.y]], near: 1, go: 1, w: 'The water, quick!' }; if (h === s && up(v)) return { L: [kOf(v)], at: [[v.x, v.y]], near: 1, go: 1, w: 'Where is that water?' }; return null; }
  if (c.shades) { L = G.mons.filter(function (m) { return m.shade !== undefined; }); if (L.length) return { L: L.map(kOf), w: 'That is one of us. Sorry, friend.', all: 1, fight: 1 }; a = altar(G); if (a && waiting(G) && !G.prayed) return { L: [a.k], at: [[a.x, a.y]], near: 1, go: 1, w: 'To the lamp in the chapel.' }; v = G.heroes.filter(function (o) { return o.prize; })[0]; if (v && v !== h && up(v)) return { L: [kOf(v)], w: 'I stay with the skull.', go: 1 }; }
  return b(G, h); });
over('pick', function (b, G, P) { var h = G.heroes[P.who], O = P.opts, n = function (c) { var p = D.POW[c]; return p.use === 'help' ? 0 : p.use === 'day' ? 2 : O.filter(function (q) { return D.POW[q].use === 'will'; }).length > 1 ? 1 : 3; }; if (P.card === 'qsick') return strong(G); if (P.card === 'qvialto') return O[0]; if (P.card === 'qpath') return G.path.indexOf('q01') >= 0 ? 'b' : 'a';
  if (P.card === 'qwane') return O.slice().sort(function (x, y) { return n(x) - n(y) || (D.POW[x].dmg || 0) - (D.POW[y].dmg || 0); })[0]; return b(G, P); });
over('progress', function (b, G) { var c = G.c, L; if (c.wake) { L = G.found ? G.mons.filter(function (m) { return m.k === 'gargoyle'; }).length : 0; return G.found ? { t: 'Gargoyles left', n: L, of: G.heroes.length < 4 ? 2 : 3 } : null; } if (c.win === 'cure' && !E.foe(G)) return { t: 'Cards the fever took', n: G.sick === undefined ? 0 : E.deck(G.heroes[G.sick]).length - open(G.heroes[G.sick]).length, of: G.sick === undefined ? 7 : E.deck(G.heroes[G.sick]).length }; return b(G); });
over('veil', function (b, C, mix) { b(C, mix); var i, k; if (!C.path || !C.path.length) return; i = C.path.indexOf('q01'); if (i < 0) return void mix(C.path); k = C.path.length; C.path.splice(i, 1); mix(C.path); C.path.splice(Math.max(0, k - 4) + Math.floor(Math.random() * Math.min(4, k)), 0, 'q01'); });
if (N) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
