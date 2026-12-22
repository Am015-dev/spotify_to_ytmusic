/* The campaigns: several games in a row with one purse. Node-safe, no drawing. One JSON state C:
   {adv, lvl, team, order: chamber cards, n: games won, purse, items: {hero: [ids]}, boons, lost, double, stall: [ids], done}
   Published: tokens instead of treasure, three things for sale (five with Odile's Friends), powers may be swapped for the same kind, fresh surges for every game. */
(function (root) { 'use strict';
var N = typeof require !== 'undefined' && typeof module !== 'undefined', D = N ? require('./data.js') : root.HBD, E = N ? require('./engine.js') : root.HBE, K = {};
function shuffle(a, rnd) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
// team = [{id, ctl, deck}]
K.start = function (adv, lvl, team, rnd) { var A = D.ADV[adv], all = D.ROOMS.map(function (r) { return r.id; }), L = A.camp.rooms ? shuffle(A.camp.rooms.slice(), rnd) : shuffle(all.filter(function (r) { return r !== 'hoard'; }), rnd); if (A.camp.deck) L.splice(10 + Math.floor(rnd() * 4), 0, 'hoard');   // the dragon is among the last four
  return { adv: adv, lvl: lvl, team: team, order: L, n: 0, purse: 0, items: null, boons: [], lost: 0, double: 0, stall: [], done: 0 }; };
K.length = function (C) { return C.order.indexOf('hoard') + 1 || C.order.length; };
// what E.newGame gets for the next game
K.game = function (C, seed) { return { seed: seed, adv: C.adv, lvl: C.lvl, heroes: C.team, room: C.order[C.n], boons: C.boons.filter(function (b) { return b !== 'shop'; }), camp: { items: C.items, double: C.double, surges: C.lost ? 1 : 0 } }; };
var CLAN = { 'den-captain': 'deep', 'den-chief': 'scale', 'den-caller': 'tusk' }, AFTER = { 1: 'map1', 3: 'map2', 5: 'shop' };
K.after = function (C, G, rnd) {   // a game is over: what it brings. Answers {boons: [new ones], done: 1 won | -1 lost | 0 goes on, first: 1 when a loss is forgiven}
  var win = !!(G.over && G.over.win), room = C.order[C.n], r = { boons: [], done: 0 }; if (!win) { if (D.ADV[C.adv].camp.deck && !C.lost) { C.lost = 1; r.first = 1; K.fill(C, rnd); return r; } C.done = r.done = -1; return r; }
  C.purse += G.purse; C.items = {}; G.heroes.forEach(function (h) { C.items[h.id] = h.items.map(function (i) { return i.id; }); }); C.n++; if (room === 'elite' && D.ADV[C.adv].camp.deck) C.double = 1;
  [CLAN[room], D.ADV[C.adv].camp.deck && AFTER[C.n]].forEach(function (b) { if (b && C.boons.indexOf(b) < 0) { C.boons.push(b); r.boons.push(b); } }); if (C.n >= K.length(C)) C.done = r.done = 1; else K.fill(C, rnd); return r; };
K.fill = function (C, rnd) { var own = [].concat.apply([], Object.keys(C.items || {}).map(function (h) { return C.items[h]; })), pool = []; D.ITEMS.forEach(function (i) { var n = i.n - own.filter(function (o) { return o === i.id; }).length; while (n-- > 0) pool.push(i.id); }); C.stall = shuffle(pool, rnd).slice(0, C.boons.indexOf('shop') >= 0 ? 5 : 3); };
// prices of the published cards, second hand (a public card index, not the cards themselves). sword1 and pearl were not to be found, helm, flask and horn are cards of ours: chosen by us
K.PRICE = { sword1: 1000, sword2: 1500, amulet: 1000, banner: 2000, buckler: 1000, boots: 1000, tacks: 1000, bracers: 1000, fang: 1500, hammer: 1500, cloak: 600, rug: 1000, gloves: 2000, charm: 600, pearl: 1500, salve: 600, salts: 300, tonic: 1000, swift: 300, ringstar: 2000, staff: 1500, picks: 600, discus: 2000, book: 1500, edge: 2000, frogs: 1500, helm: 1000, flask: 1000, horn: 600 };
K.price = function (id) { return D.ITEM[id].price || K.PRICE[id] || 1000; };
K.buy = function (C, i, hero) { var id = C.stall[i]; if (!id || K.price(id) > C.purse || !C.items || !C.items[hero]) return false; C.purse -= K.price(id); C.stall.splice(i, 1); C.items[hero].push(id); return true; };
// a saved campaign that no longer fits the cards of today is mended, never thrown away
K.fix = function (C) { if (!C || !D.ADV[C.adv] || !D.ADV[C.adv].camp || !Array.isArray(C.team) || !C.team.length || !Array.isArray(C.order)) return null; C.order = C.order.filter(function (r) { return !!D.ROOM[r]; }); if (!C.order.length || C.done) return null; var ok = function (i) { return !!D.ITEM[i]; }; C.stall = (C.stall || []).filter(ok); for (var h in C.items || {}) C.items[h] = C.items[h].filter(ok); C.boons = (C.boons || []).filter(function (b) { return !!D.BOON[b]; }); C.team.forEach(function (t) { if (!E.deckOk(t.id, t.deck)) t.deck = D.HEROES[t.id].cards.slice(); }); return C; };
if (N) module.exports = K; else root.HBK = K;
})(typeof window !== 'undefined' ? window : globalThis);
