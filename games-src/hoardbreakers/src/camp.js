/* The campaigns: several games in a row with one purse. Node-safe, no drawing. One JSON state C:
   {adv, lvl, team, order: chamber cards, n: games won, purse, items: {hero: [ids]}, boons, lost, double, stall: [ids], done}
   Published: tokens instead of treasure, three things for sale (five with Odile's Friends), powers may be swapped for the same kind, fresh surges for every game. */
(function (root) { 'use strict';
var N = typeof require !== 'undefined' && typeof module !== 'undefined', D = N ? require('./dusk.js') : root.HBD, E = N ? require('./engine.js') : root.HBE, K = {};
function stir(a, rnd) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
// team = [{id, ctl, deck}]
K.start = function (adv, lvl, team, rnd) { var A = D.ADV[adv], all = D.ROOMS.map(function (r) { return r.id; }), L = A.camp.rooms ? stir(A.camp.rooms.slice(), rnd) : stir(all.filter(function (r) { return r !== 'hoard' && r !== 'elite'; }), rnd); if (A.camp.deck) { var last = stir(L.splice(0, 3).concat('hoard'), rnd); L = stir(L.concat('elite'), rnd).concat(last); }   // printed: three cards and the dragon lie at the bottom, the Old Guard is in the pile above
  return { adv: adv, lvl: lvl, team: team, order: L, n: 0, won: 0, purse: 0, items: null, boons: [], lost: 0, double: 0, stall: [], done: 0 }; };
K.length = function (C) { return C.order.indexOf('hoard') + 1 || C.order.length; };
// what E.newGame gets for the next game
K.game = function (C, seed) { return { seed: seed, adv: C.adv, lvl: C.lvl, heroes: C.team, room: C.order[C.n], boons: C.boons.filter(function (b) { return b !== 'shop'; }), camp: { items: C.items, double: C.double, surges: C.lost ? 1 : 0 } }; };
var CLAN = { 'den-captain': 'deep', 'den-chief': 'scale', 'den-caller': 'tusk' }, AFTER = { 1: 'map1', 3: 'map2', 5: 'shop' };
K.after = function (C, G, rnd) {   // a game is over: what it brings. Answers {boons: [new ones], done: 1 won | -1 lost | 0 goes on, first: 1 when a loss is forgiven}
  var win = !!(G.over && G.over.win), room = C.order[C.n], r = { boons: [], done: 0 }; if (!win) { if (D.ADV[C.adv].camp.deck && !C.lost) { C.lost = 1; r.first = 1; if (room !== 'hoard') C.n++; K.fill(C, rnd); return r; } C.done = r.done = -1; return r; }
  C.purse += G.purse; C.items = {}; G.heroes.forEach(function (h) { C.items[h.id] = h.items.map(function (i) { return i.id; }); }); C.n++; C.won = (C.won || 0) + 1; if (room === 'elite' && D.ADV[C.adv].camp.deck) C.double = 1;
  [CLAN[room], D.ADV[C.adv].camp.deck && AFTER[C.won]].forEach(function (b) { if (b && C.boons.indexOf(b) < 0) { C.boons.push(b); r.boons.push(b); } }); if (C.n >= K.length(C)) C.done = r.done = 1; else K.fill(C, rnd); return r; };
K.fill = function (C, rnd) { var own = [].concat.apply([], Object.keys(C.items || {}).map(function (h) { return C.items[h]; })), pool = []; D.ITEMS.forEach(function (i) { var n = i.n - own.filter(function (o) { return o === i.id; }).length; while (n-- > 0) pool.push(i.id); }); C.stall = stir(pool, rnd).slice(0, C.boons.indexOf('shop') >= 0 ? 5 : 3); };
K.price = function (id) { return D.ITEM[id].gp || 1000; };   // the prices printed on the cards: D.GOLD
K.buy = function (C, i, hero) { var id = C.stall[i]; if (!id || K.price(id) > C.purse || !C.items || !C.items[hero]) return false; C.purse -= K.price(id); C.stall.splice(i, 1); C.items[hero].push(id); return true; };
// a saved campaign that no longer fits the cards of today is mended, never thrown away
K.fix = function (C) { if (!C || !D.ADV[C.adv] || !D.ADV[C.adv].camp || !Array.isArray(C.team) || !C.team.length || !Array.isArray(C.order)) return null; C.order = C.order.filter(function (r) { return !!D.ROOM[r]; }); if (!C.order.length || C.done) return null; if (C.won === undefined) C.won = C.n; var ok = function (i) { return !!D.ITEM[i]; }; C.stall = (C.stall || []).filter(ok); for (var h in C.items || {}) C.items[h] = C.items[h].filter(ok); C.boons = (C.boons || []).filter(function (b) { return !!D.BOON[b]; }); C.team.forEach(function (t) { if (!E.deckOk(t.id, t.deck)) t.deck = D.HEROES[t.id].cards.slice(); }); return C; };
if (N) module.exports = K; else root.HBK = K;
})(typeof window !== 'undefined' ? window : globalThis);
