/* Hoardbreakers rules of the second box: what its encounters do. Added to the engine through E.FX (events), E.THEN (what follows an attack card), E.trap and E.in.ACT (tasks that ask).
   Where a card lets the players choose and the choice is small, the game takes what hurts least; where it matters it asks. */
(function (root) { 'use strict';
var N = typeof require !== 'undefined' && typeof module !== 'undefined', D = N ? require('./dusk.js') : root.HBD, E = N ? require('./engine.js') : root.HBE, I = E.in, FX = E.FX, THEN = E.THEN;
var tileOf = I.hk, far = I.far, up = I.up, ev = I.ev, near = function (G, h) { return E.tileDist(G, tileOf(h)); };
var live = function (G) { return G.mons.filter(function (m) { return !D.MON[m.k].obj; }); }, held = function (h) { return h.cards.filter(function (c) { return D.MON[c.k]; }); };
function farthest(G, k) { var d = E.tileDist(G, k); return Object.keys(d).sort(function (a, b) { return d[b] - d[a]; })[0]; }
function by(G, h, f) { var d = near(G, h); return live(G).filter(function (m) { return far(d, tileOf(m)) < 99 && (!f || f(m)); }).sort(function (a, b) { return d[tileOf(a)] - d[tileOf(b)] || Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y); }); }   // the monsters, nearest first
function carry(G, f, k) { var c = I.spot(G, k, null, f.k && D.MON[f.k].big); if (c) I.shift(G, f, c, 'jump'); return !!c; }
function opens(G, h, from) { var e = I.edgeTile(G, from), n = G.stat.tiles; if (!e || !I.openFrom(G, h, e, true)) return null; return G.stat.tiles > n ? G.last : null; }   // a tile from the bottom, with a monster
function harm(G, m) { var o = E.order(G, m); return !o || !o.o ? 0 : o.tg.reduce(function (s, h) { var b = E.blow(G, m, o.o) || [8, 1]; return s + E.chance(b[0], E.ac(G, h)) * (h.hp <= b[1] ? 4 : b[1]); }, 0); }
function mild(G, L) { return L.slice().sort(function (a, b) { return harm(G, a) - harm(G, b); })[0]; }
function actNow(G, m) { if (m) G.todo.push({ k: 'act', uid: m.uid, h: G.cur }); }
function rob(G, h) { if (h.items.length) I.loseItem(G, h); }
function treasure(G, h) { var it = I.drawItem(G); if (it) { ev('loot', { h: h.i, id: it }); I.give(G, h, it); } }
function fewest(G) { return G.heroes.filter(function (h) { return h.off !== 'left'; }).sort(function (a, b) { return held(a).length - held(b).length; })[0]; }
function edgeFar(G) { var L = Object.keys(E.tileDist(G, '0,0')).filter(function (k) { return E.openSides(G, k).length; }), s = function (k) { var d = E.tileDist(G, k); return Math.min.apply(null, G.heroes.filter(up).map(function (h) { return far(d, tileOf(h)); }).concat(98)); }; return L.sort(function (a, b) { return s(b) - s(a); })[0]; }   // "any open edge": the one farthest from all heroes
// ---------- events
THEN.prowl = function (G) { live(G).forEach(function (m) { var d = E.tileDist(G, tileOf(m)), h = G.heroes.filter(up).sort(function (a, b) { return far(d, tileOf(a)) - far(d, tileOf(b)); })[0], c = h && far(d, tileOf(h)) > 0 && I.closer(G, m, h); if (c) I.shift(G, m, c); }); };
FX.gather = function (G, h) { if (h.off) return; live(G).forEach(function (m) { var c = I.closer(G, m, h); if (c) I.shift(G, m, c); }); };
FX.trapdoor = function (G, h) { if (h.off) return; var L = E.around(G, tileOf(h), 1).filter(function (k) { return k !== tileOf(h) && I.spot(G, k); }); if (L.length) G.todo.push({ k: 'qdrop', h: h.i, opts: L }); };
FX.march = function (G, h, d, k) { var m = by(G, h)[0], n = opens(G, h, k); if (n && m && G.mons.indexOf(m) >= 0) carry(G, m, n); };
FX.wrongdoor = function (G, h, d, k) { if (h.off) return; var n = opens(G, h, k); if (!n) return; I.spawn(G, h, n); carry(G, h, n); G.heroes.forEach(function (o) { if (o !== h && up(o)) G.todo.push({ k: 'qfollow', h: o.i, at: n }); }); };
FX.frenzy = function (G) { G.twice = 1; };
FX.doubt = function (G, h) { var L = E.deck(h).filter(function (c) { return D.POW[c].use !== 'will' && !h.used[c]; }).sort(function (a, b) { return (D.POW[a].use === 'day') - (D.POW[b].use === 'day'); }); if (L.length) { h.used[L[0]] = 1; ev('used', { h: h.i, id: L[0] }); } else I.hurt(G, h, 1, 'doubt'); };
FX.quick = function (G) { actNow(G, mild(G, live(G).filter(function (m) { return G.heroes.some(function (h) { return up(h) && tileOf(h) === tileOf(m); }); }))); };
FX.mirrors = function (G, h) { if (h.off) return; var m = by(G, h, function (o) { return !D.MON[o.k].big; }).pop(); if (!m) return; var a = [h.x, h.y], b = [m.x, m.y]; I.shift(G, h, b, 'jump'); I.shift(G, m, a, 'jump'); };
FX.coffer = function (G, h, d, k) { var r = I.d20(G); ev('lot', { h: h.i, r: r }); if (r > 10) treasure(G, h); else if (!h.off) I.spawn(G, h, k); };
FX.roots = function (G) { G.heroes.forEach(function (o) { if (!up(o)) return; var r = I.d20(G); ev('lot', { h: o.i, r: r }); if (r < 6) { I.hurt(G, o, 1, 'cold hands'); I.cond(G, o, 'held'); } }); };
FX.behind = function (G, h) { opens(G, h, '0,0'); };
FX.eyes = function (G) { G.heroes.forEach(function (o) { I.hurt(G, o, held(o).length, 'all those eyes'); }); };
FX.panic = function (G) { G.heroes.forEach(function (o) { if (!up(o)) return; var k = tileOf(o); for (var i = 0; i < 2; i++) { var d = E.tileDist(G, '0,0'), n = [0, 1, 2, 3].filter(function (s) { return E.linked(G, k, s) && far(d, I.nb(k, s)) < far(d, k); }).map(function (s) { return I.nb(k, s); }).filter(function (q) { return I.spot(G, q); })[0]; if (!n) break; k = n; } if (k !== tileOf(o)) carry(G, o, k); if (live(G).some(function (m) { return tileOf(m) === k; })) I.cond(G, o, 'web'); }); };
FX.chill = function (G) { G.heroes.forEach(function (o) { I.hurt(G, o, 1, 'the cold'); }); };
FX.toll = function (G, h) { rob(G, h); };
FX.guest = function (G) { var o = fewest(G), e = edgeFar(G); if (o && e) I.spawn(G, o, e); };
FX.knock = function (G, h, d, k) { opens(G, h, k); };
FX.lull = function (G) { G.heroes.forEach(function (o) { if (up(o)) G.todo.push({ k: 'qwalk', h: o.i }); }); G.todo.push({ k: 'qquiet' }); };
FX.mark = function (G) { var o = G.heroes.filter(up).sort(function (a, b) { return b.hp - a.hp; })[0]; if (o) { I.hurt(G, o, 1, 'the first bite'); I.cond(G, o, 'held'); } };
FX.coach = function (G, h) { if (h.off) return; var k = farthest(G, tileOf(h)); if (k === tileOf(h)) return; var L = by(G, h).slice(0, 2); [h].concat(L).forEach(function (f) { carry(G, f, k); }); if (live(G).length < 2) I.spawn(G, h, tileOf(h), null, [h.x, h.y]); };
FX.slide = function (G, h, d, k) { if (h.off) return; var t = farthest(G, k); if (t === k) return; [h].concat(live(G).filter(function (m) { return tileOf(m) === k; })).forEach(function (f) { carry(G, f, t); }); };
FX.whisper = function (G, h, d, k) { if (h.off) return; var n = function (q) { return live(G).filter(function (m) { return tileOf(m) === q; }).length; }, t = E.around(G, k, 1).filter(n).sort(function (a, b) { return n(b) - n(a) || (b === k) - (a === k); })[0]; if (!t) I.hurt(G, h, 1, 'your own name'); else if (t !== k) carry(G, h, t); };
FX.puppet = function (G, h) { if (h.off) return; var d = near(G, h), o = G.heroes.filter(function (q) { return q !== h && up(q) && far(d, tileOf(q)) < 99; }).sort(function (a, b) { return d[tileOf(a)] - d[tileOf(b)] || b.hp - a.hp; })[0], c = E.deck(h).filter(function (q) { return D.POW[q].use === 'will'; }).sort(function (a, b) { return D.POW[a].atk * D.POW[a].dmg - D.POW[b].atk * D.POW[b].dmg; })[0]; if (!o) return; if (!E.adj(G, h, o)) { var b = I.beside(G, o, h); if (b) I.shift(G, h, b, 'jump'); } I.atHero(G, o, [D.POW[c].atk, D.POW[c].dmg], D.POW[c].nm); };
FX.shoulder = function (G, h, d, k) { if (!h.off) I.spawn(G, h, k, null, [h.x, h.y]); };
FX.chest = function (G, h) { var r = I.d20(G); ev('lot', { h: h.i, r: r }); if (r < 11) I.hurt(G, h, 2, 'the biting chest'); else if (r < 16) { I.hurt(G, h, 1, 'the biting chest'); treasure(G, h); } else treasure(G, h); };
FX.hunt = function (G, h) { var n = G.heroes.length, once = 0; for (var i = 1; i < n; i++) { var o = G.heroes[(h.i + i) % n], e; if (o.off === 'left') continue; var L = G.mons.filter(function (m) { return o.cards.some(function (c) { return c.k === m.k; }); }); if (L.length) actNow(G, mild(G, L)); else if (!once++ && (e = edgeFar(G))) I.spawn(G, o, e); } };
// ---------- what follows an attack card
THEN.undead = function (G, t) { G.mons.forEach(function (m) { if (tileOf(m) === t.at && D.MON[m.k].fam === 'dead' && m.hp < (m.max || D.MON[m.k].hp)) { m.hp++; ev('mend', { uid: m.uid, hp: m.hp }); } }); };
THEN.below = function (G, t, h) { if (up(h)) I.vanish(G, h, 'time'); };
THEN.chute = function (G, t, h) { if (h.off) return; var n = opens(G, h, t.at); if (n) carry(G, h, n); };
// ---------- treasures. A piece of luck works at once and goes away; a blessing lies there for all
E.moss = function (G, h) { if (!up(h) || h.hp >= E.maxhp(h) || !h.items.some(function (i) { return D.ITEM[i.id].moss; })) return false; if (h.ctl === 'me' && !(h.mute && h.mute.qmossring)) { G.todo.push({ k: 'qmoss', h: h.i }); return true; } if (h.hp > 3) return false; ev('used', { h: h.i, id: 'qmossring' }); I.heal(G, h, 1); return true; };
E.unbless = function (G) { G.trDis.push(G.bless.id); ev('bless', { id: G.bless.id, on: 0 }); G.bless = null; G.heroes.forEach(function (o) { o.fleet = 0; }); };
E.blessed = function (G, h) { var b = G.bless.id; return b === 'qhand' ? 2 : b === 'qcourage' ? G.mons.filter(function (m) { return tileOf(m) === tileOf(h); }).length : b === 'qfriends' ? G.heroes.filter(function (o) { return up(o) && tileOf(o) === tileOf(h); }).length : 0; };
E.luck = function (G, h, id) { var t = D.ITEM[id]; if (!t.luck && !t.bless) return false; ev('luck', { h: h.i, id: id });
  if (t.bless) { if (G.bless) E.unbless(G); G.bless = { id: id, by: h.i, fresh: h.i === G.cur && G.phase === 'hero' ? 1 : 0 }; ev('bless', { id: id, on: 1 }); G.heroes.forEach(function (o) { o.fleet = id === 'qwind' ? 2 : 0; }); return true; }
  G.trDis.push(id); LUCK[t.luck](G, h); return true; };
var val = function (G, c) { c = D.E[c]; return c.b ? c.b[1] * (c.who === 'all' ? 1.5 : 1) + (c.times || 1) * .5 : c.k === 'trap' ? 2 : c.k === 'env' ? 1.2 : /coffer|toll|frenzy|guest|knock|behind|shoulder|hunt|wrongdoor|march/.test(c.id) ? 1.3 : 1; };
function sortTop(D1, f) { var n = Math.min(3, D1.length), L = D1.splice(D1.length - n, n).sort(function (a, b) { return f(b) - f(a); }); L.forEach(function (x) { D1.push(x); }); }   // the end of a pile is its top
var LUCK = {
  burst: function (G, h) { if (h.i !== G.cur || G.phase !== 'hero') return; if (h.ctl === 'me') G.todo.push({ k: 'qburst', h: h.i }); else if (G.mons.some(function (m) { return E.adj(G, h, m); })) G.act.atk = 0; else G.act.free++; }, sprint: function (G, h) { if (h.i === G.cur && G.phase === 'hero') G.act.free++; }, bread: function (G, h) { I.heal(G, h, 1); },
  steps: function (G) { sortTop(G.mon, function (k) { return D.MON[k].xp; }); }, cards: function (G) { sortTop(G.encD, function (c) { return val(G, c); }); }, window: function (G) { if (G.env) { G.encDis.push(G.env); G.env = null; G.heroes.forEach(function (o) { o.mire = 0; }); ev('env', { id: null }); } },
  yawn: function (G) { var m = live(G).filter(function (o) { return !o.stun; }).sort(function (a, b) { return harm(G, b) - harm(G, a); })[0]; if (m) { m.stun = 1; ev('stun', { uid: m.uid, on: 1 }); } }, peek: function (G, h) { var e = I.edgeTile(G, h.off ? '0,0' : tileOf(h)); if (e && G.stack.length) I.openFrom(G, h, e, false); },
  lesson: function (G) { G.xp.push({ k: 'lesson', xp: 1 }); ev('xp', { k: 'lesson', n: 1, h: G.cur }); }, roar: function (G, h) { var m = live(G).filter(function (o) { return !D.MON[o.k].big; }).sort(function (a, b) { return harm(G, b) - harm(G, a); })[0], L; if (!m) return; var d = E.tileDist(G, tileOf(m)); L = Object.keys(d).filter(function (k) { return d[k] === 2 && I.landing(G, m, k); }); if (!L.length) return; if (h.ctl === 'me') G.todo.push({ k: 'qroar', h: h.i, uid: m.uid, opts: L }); else carry(G, m, L[0]); },
  master: function (G, h) { if (h.lvl === 1 && E.xp(G) >= 5) G.todo.push({ k: 'lvl', h: h.i }); }, drawer: function (G, h) { var L = []; for (var i = 0; i < 3; i++) { var x = I.drawItem(G); if (x) L.push(x); } L.sort(function (a, b) { return (D.ITEM[b].gp || 0) - (D.ITEM[a].gp || 0); }); if (!L.length) return; L.slice(1).forEach(function (x) { G.trDis.push(x); }); ev('loot', { h: h.i, id: L[0] }); I.give(G, h, L[0]); },
  quiet: function (G) { G.hush = 1; }, shake: function (G) { var o = G.heroes.filter(E.ill).sort(function (a, b) { return a.hp - b.hp; })[0]; if (o) { var c = E.ill(o); o[c] = 0; ev('cond', { h: o.i, c: c, on: 0 }); } }, nap: function (G, h) { I.flipUp(G, h); } };
var USE = E.USE;
USE.globe = { legal: function (G, h, put) { ['enc', 'mon', 'tr', 'tile'].forEach(function (c) { if ((c === 'enc' ? G.encD : c === 'mon' ? G.mon : c === 'tr' ? G.tr : G.stack).length) put({ c: c }); }); }, use: function (G, h, m) { var L = m.c === 'enc' ? G.encD : m.c === 'mon' ? G.mon : G.tr; ev('peek', { w: m.c, id: m.c === 'tile' ? G.stack[0] : L[L.length - 1] }); } };
USE.chalk = { legal: function (G, h, put) { if (!G.tiles[tileOf(h)].marker) put(); }, use: function (G, h) { I.mark(G, 'qsign', tileOf(h)); } };
USE.water = { legal: function (G, h, put) { var d = near(G, h); live(G).forEach(function (m) { if (D.MON[m.k].fam === 'dead' && far(d, tileOf(m)) <= 1) put({ tg: [m.uid] }); }); }, use: function (G, h, m) { var o = G.mons.filter(function (q) { return q.uid === m.tg[0]; })[0]; if (o) I.bite(G, o, 1, h, 'water'); } };
USE.ticket = { legal: function (G, h, put) { Object.keys(G.tiles).forEach(function (k) { if (k !== tileOf(h) && far(near(G, h), k) < 99 && I.spot(G, k)) put({ at: k }); }); }, use: function (G, h, m) { I.onTile(G, tileOf(h)).sort(function (a, b) { return (b === h) - (a === h); }).forEach(function (o) { carry(G, o, m.at); }); } };
USE.fan = { legal: function (G, h, put) { E.around(G, tileOf(h), 1).forEach(function (k) { if (I.beat(G, k).filter(function (m) { return !D.MON[m.k].obj; }).length) put({ at: k }); }); }, use: function (G, h, m) { G.todo.push({ k: 'qfan', h: h.i, at: m.at }); } };
// ---------- traps
E.trap = function (G, T, q, k, h) { var on = function (n) { return G.heroes.filter(function (o) { return up(o) && far(E.tileDist(G, k), tileOf(o)) <= n; }); };
  if (T.calls) { var e = I.edgeTile(G, k); if (e) I.spawn(G, h, e); return true; }
  if (T.spin) { on(0).forEach(function (o) { var s = Math.floor((I.d20(G) - 1) / 5), n = I.nb(k, s), c = E.linked(G, k, s) && I.spot(G, n); if (c) I.shift(G, o, c, 'jump'); else I.hurt(G, o, 1, 'a wall'); }); return true; }
  if (T.wide) { on(1).forEach(function (o) { I.atHero(G, o, T.b, T.nm, undefined, { trap: q.trap }); }); return true; } return false; };
// ---------- questions
var ACT = I.ACT;
ACT.qdrop = function (G, t, h) { if (!t.v) { if (t.opts.length > 1) return I.askFor(G, t, { of: 'tile', who: h.i, card: 'qtrapdoor', opts: t.opts }); t.v = t.opts[0]; } if (!carry(G, h, t.v)) return; var r = I.d20(G); ev('lot', { h: h.i, r: r }); if (r < 16) I.spawn(G, h, tileOf(h)); else I.flipUp(G, h); };
ACT.qfollow = function (G, t, h) { if (!up(h) || !I.spot(G, t.at)) return; if (t.v === undefined) return I.askFor(G, t, { of: 'yes', who: h.i, card: 'qwrongdoor' }); if (t.v) carry(G, h, t.at); };
ACT.qwalk = function (G, t, h) { if (!up(h)) return; if (t.v === undefined) { var L = I.legsOf(G, h, E.speed(h)); if (L.length) return I.askFor(G, t, { of: 'space', who: h.i, mv: h.i, card: 'qlull', opts: L, may: 1 }); return; } if (t.v) I.stroll(G, h, t.v); };
ACT.qquiet = function (G) { G.heroes.forEach(function (o) { if (up(o) && !G.mons.some(function (m) { return tileOf(m) === tileOf(o); })) I.hurt(G, o, 1, 'the silence'); }); };
// ---------- villains. PLAN = which line fits now (also what the brain and the screen ask), GO = what only this figure does
function strongest(L, d) { return L.filter(function (h) { return far(d, tileOf(h)) < 99; }).sort(function (a, b) { return b.hp - a.hp || far(d, tileOf(a)) - far(d, tileOf(b)); })[0] || L[0]; }
function close(L, d) { return L.slice().sort(function (a, b) { return far(d, tileOf(a)) - far(d, tileOf(b)); })[0]; }
function crypt(G) { return Object.keys(G.tiles).filter(function (k) { return G.tiles[k].id === 'q02'; })[0]; }
E.PLAN.host = function (G, m, L, d) { var O = D.MON.host.o, s = strongest(L, d), n = close(L, d), low = m.hp <= 5;
  if (low && !m.mist && crypt(G)) return { i: 0, o: O[0], tg: [], go: 'mist' }; if (far(d, tileOf(s)) <= 1) return { i: 1, o: O[1], tg: [s] };
  if (far(d, tileOf(n)) <= 1) return { i: 2, o: O[2], tg: L.filter(function (h) { return tileOf(h) === tileOf(n); }), go: 'stalk', to: s }; if (low) return { i: 3, o: O[3], tg: [], go: 'call' }; return { i: 4, o: null, tg: [s] }; };
E.GO.mist = function (G, m) { m.mist = 1; var k = crypt(G); if (k !== tileOf(m)) carry(G, m, k); };
E.GO.stalk = function (G, m, A) { var c = I.closer(G, m, A.to); if (c) I.shift(G, m, c); var L = G.heroes.filter(up), n = close(L, E.tileDist(G, tileOf(m))); L.filter(function (h) { return tileOf(h) === tileOf(n); }).forEach(function (h) { I.atHero(G, h, A.o.b, D.MON[m.k].nm, m.uid); }); };
E.GO.call = function (G, m) { var o = fewest(G); if (o) I.spawn(G, o, tileOf(m)); };
E.PLAN.thimble = function (G, m, L, d) { var O = D.MON.thimble.o, on = L.filter(function (h) { return tileOf(h) === tileOf(m); }), n; if (G.stack.length && E.openSides(G, tileOf(m)).length) return { i: 0, o: O[0], tg: [] }; if (on.length) return { i: 1, o: O[1], tg: on };
  n = live(G).filter(function (o) { return o !== m && tileOf(o) === tileOf(m) && !D.MON[o.k].villain; }); if (n.length) return { i: 2, o: O[2], tg: [], go: 'wind' }; return { i: 3, o: { do: 'hop' }, tg: [], go: 'hop' }; };
E.GO.wind = function (G, m) { actNow(G, mild(G, live(G).filter(function (o) { return o !== m && tileOf(o) === tileOf(m) && !D.MON[o.k].villain; }))); };
E.GO.hop = function (G, m) { var e = G.stack.length && I.edgeTile(G, tileOf(m)); if (e) carry(G, m, e); };
// ---------- the places
var AT = E.AT, haul = E.haul = function (G) { return G.heroes.reduce(function (a, h) { return a + h.items.filter(function (i) { return !i.used; }).length; }, 0); };   // treasures that still count
AT.start = function (G) { if (G.c.sun) G.sun = 0; };
AT.tile = function (G, h, n, black) { var c = G.c;
  if (c.sun && !black && G.sun < c.sun) { G.sun++; ev('sun', { n: G.sun, of: c.sun }); if (G.sun === c.sun) { if (c.win === 'haul') { G.haunt = 1; ev('alarm', {}); } else if (c.foe) { E.newFoe(G, c.foe, '0,0'); ev('wake', { k: c.foe }); } } }
  if (c.deal && !black && G.phase === 'explore' && h.items.length && unused(h).length) G.todo.push({ k: 'qdeal', h: h.i }); };
function unused(h) { return E.pool(h.id, h.extra).filter(function (p) { return E.deck(h).indexOf(p) < 0; }); }
AT.fill = function (G, h, n) { var c = G.c, id = G.tiles[n].id, u = G.uid, a, b; if (id !== c.tile || G.room) return false;
  if (id === 'q05' && c.win === 'fetch') { for (a = 0; a < G.heroes.length; a++) I.spawn(G, G.heroes[(h.i + a) % G.heroes.length], n); G.room = { id: 'chapel', at: [n], n: n }; G.mons.forEach(function (m) { if (m.uid >= u) m.room = 1; }); I.token(G, 'holylamp', n); G.haunt = 1; ev('room', { id: 'chapel', at: [n] }); return true; }
  if (id === 'q06' && c.win === 'room') { a = E.newFoe(G, 'machine', n); b = E.newFoe(G, 'thimble', n); G.room = { id: 'lab', at: [n], n: n, foe: b.uid, obj: a.uid }; ev('room', { id: 'lab', at: [n] }); } return false; };
AT.dawn = function (G, h) { if (G.c.win === 'stair' && up(h) && G.tiles[tileOf(h)].id === G.c.tile) { I.win(G); return true; } return false; };
AT.leave = function (G) { return G.c.win === 'haul' && haul(G) >= G.c.n ? ['start'] : null; };
AT.progress = function (G) { var c = G.c, f = E.foe(G); if (c.win === 'haul') return { t: 'Treasures', n: Math.min(haul(G), c.n), of: c.n }; if (c.sun && !f) return { t: 'The sun', n: G.sun, of: c.sun }; return null; };
ACT.qdeal = function (G, t, h) { if (!h.items.length || !unused(h).length) return; if (t.v === undefined) return I.askFor(G, t, { of: 'yes', who: h.i, card: 'qdeal' }); if (!t.v) return; I.loseItem(G, h); G.pend = { k: 'daily', who: h.i, opts: unused(h), deal: 1 }; };
ACT.qmoss = function (G, t, h) { if (t.v === undefined) return I.askFor(G, t, { of: 'yes', who: h.i, card: 'qmossring' }); if (t.v) { ev('used', { h: h.i, id: 'qmossring' }); return I.heal(G, h, 1); } treasure(G, h); };
ACT.qburst = function (G, t, h) { if (t.v === undefined) return I.askFor(G, t, { of: 'yes', who: h.i, card: 'qburst' }); if (t.v) G.act.atk = 0; else G.act.free++; };
ACT.qroar = function (G, t, h) { var m = G.mons.filter(function (o) { return o.uid === t.uid; })[0]; if (!m) return; if (!t.v) return I.askFor(G, t, { of: 'tile', who: h.i, card: 'qroar', uid: t.uid, opts: t.opts }); carry(G, m, t.v); };
ACT.qfan = function (G, t, h) { var L = I.beat(G, t.at).filter(function (m) { return !D.MON[m.k].obj; }), d = E.around(G, tileOf(h), 3).filter(function (k) { return k !== t.at && L.some(function (m) { return I.landing(G, m, k); }); }); if (!L.length || !d.length) return; if (!t.v) return I.askFor(G, t, { of: 'tile', who: h.i, card: 'qfan', opts: d }); L.forEach(function (m) { if (I.landing(G, m, t.v)) carry(G, m, t.v); }); };
if (N) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
