/* Hoardbreakers: the villagers of Emberhold. After a hero's move a die says who of them does something; monsters strike at them as at heroes. */
(function (root) { 'use strict';
var N = typeof require !== 'undefined' && typeof module !== 'undefined', D = N ? require('./dusk.js') : root.HBD, E = N ? require('./engine.js') : root.HBE, I = E.in;
E.folkAct = function (G) { if (!I.folk(G).some(function (f) { return !f.crowd && !f.ally; }) || G.c.win === 'home') return; var h = G.heroes[G.cur], r = I.d20(G), v = D.VILL.findIndex(function (q) { return r <= q.to; }), f = E.unit(G, 10 + v); I.ev('folk', { r: r, h: 10 + v, here: !!f }); if (f) E.folkMove(G, h, f); };
E.folkMove = I.folkMove = function (G, h, f) {
  var d = E.tileDist(G, I.hk(f)), M = G.mons.filter(function (m) { return !D.MON[m.k].obj && I.far(d, I.hk(m)) < 99; }).sort(function (a, b) { return d[I.hk(a)] - d[I.hk(b)] || Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y); }), by = M.filter(function (m) { return E.adj(G, f, m); })[0];
  var to = function (k) { if (!k || k === I.hk(f)) return false; var e = E.tileDist(G, k); for (var s = 0; s < 4; s++) if (E.linked(G, I.hk(f), s) && I.far(e, I.nb(I.hk(f), s)) < I.far(e, I.hk(f))) { var c = E.byStairs(G, I.nb(I.hk(f), s)); if (c) { I.shift(G, f, c); return true; } } return false; }, hero = I.up(h) ? h : G.heroes.filter(I.up)[0], home = function () { return hero && to(I.hk(hero)); };
  var punch = function (m) { var x = I.d20(G), a = E.armour(m), hit = x + 2 >= a; I.ev('froll', { h: f.i, uid: m.uid, r: x, atk: 2, ac: a, hit: hit }); if (hit) { m.hp--; I.ev('wound', { uid: m.uid, n: 1, hp: Math.max(0, m.hp) }); if (m.hp <= 0) I.kill(G, m); } };
  var near = G.heroes.filter(I.up).sort(function (a, b) { return I.far(d, I.hk(a)) - I.far(d, I.hk(b)); })[0], close = near && I.far(d, I.hk(near)) <= 1, join = function (t) { if (E.adj(G, f, t)) return true; var c = I.beside(G, t, f); if (c) I.shift(G, f, c); return !!c; }, follow = function () { return near && to(I.hk(near)); };
  if (f.id === 'bram') { if (close) join(near); else if (by) punch(by); else follow(); }
  else if (f.id === 'tilda') { if (close) join(near); else if (E.openSides(G, I.hk(f)).length && G.stack.length) I.openFrom(G, h, I.hk(f), true); else to(I.edgeTile(G, I.hk(f))); }
  else if (f.id === 'osk') { if (close) join(near); else to(Object.keys(G.tiles).filter(function (k) { return I.isStart(G, k) || D.TILE[G.tiles[k].id].kind === 'exit'; }).sort(function (a, b) { return I.far(d, a) - I.far(d, b); })[0]); }
  else if (f.id === 'marta') { if (M[0] && I.far(d, I.hk(M[0])) <= 1) { join(M[0]); by = G.mons.filter(function (m) { return !D.MON[m.k].obj && E.adj(G, f, m); })[0]; if (by) punch(by); } else follow(); }
  else if (!(M[0] && I.far(d, I.hk(M[0])) <= 1)) follow(); };
E.folkHit = function (G, t) { var f = E.unit(G, t.h), b = t.b, r, hit, n; if (!f) return; r = I.d20(G); hit = r + b[0] >= E.ac(G, f); n = hit ? b[1] : b[2] || 0; I.ev('mroll', { h: f.i, uid: t.uid, why: t.why, r: r, atk: b[0], ac: E.ac(G, f), hit: hit, dmg: b[1], miss: b[2] || 0, c: '' }); if (n <= 0) return;
  f.hp = Math.max(0, f.hp - n); I.ev('hurt', { h: f.i, n: n, hp: f.hp, why: t.why, down: f.hp <= 0 }); if (f.hp > 0) { if (hit && b[5] && b[5] !== 'drop') I.moved(G, f, b[5], t.uid); return; }
  if (f.ally) { G.folk.splice(G.folk.indexOf(f), 1); return; }
  G.folk.splice(G.folk.indexOf(f), 1); if (f.crowd) return; if (G.c.win === 'home') E.AT.mourn(G, f); if (!G.folk.some(function (q) { return !q.crowd; })) I.lose(G, 'The last of the villagers has fallen.'); };
if (N) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
