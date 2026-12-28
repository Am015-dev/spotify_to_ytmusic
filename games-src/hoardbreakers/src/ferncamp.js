/* The long story of the forest box: thirteen adventures in their order. The book-keeping is the one of the Peak (E.Z.story, peakcamp.js); here is only what this box does otherwise. Facts: content/box-e.json, "campaign".
   Places by what has been won: 0 the port (after 1 to 3), 1 the fort (4 to 6), 2 the bird people's top (7 to 9), 3 the tomb (10 to 13). C.more = one surge bought for the next adventure, C.once = who has bought in the tomb since the last win */
(function (root) { 'use strict';
var N = typeof require !== 'undefined' && typeof module !== 'undefined', D = N ? require('./fern-heroes.js') : root.HBD, E = N ? require('./engine.js') : root.HBE, W = D.FERN, C6 = E.Y.camp = E.Z.story(W, 'e'), was = Object.assign({}, C6), TOMB = 1500, SURGE = 1200;
C6.TOP = 2;   // this box has no third level
C6.stage = function (C) { var n = Object.keys(C.done).length; return n < 4 ? 0 : n < 7 ? 1 : n < 10 ? 2 : 3; };
C6.shop = function (C) { return C6.stage(C) < 1; }; C6.sells = function (C) { return C6.stage(C) < 3; };   // things are bought at the port only, and sold everywhere but in the tomb
C6.cards = function (C) { return Object.keys(C.done).length ? 6 : 4; };
C6.surges = function (C) { return was.surges(C) + (C.more || 0); };
C6.surge = function (C, id) { var h = C.team[id]; if (C6.stage(C) !== 1 || C.more || !h || h.gold < SURGE) return false; h.gold -= SURGE; C.more = 1; return true; };
var free1 = function (C, id) { return C6.stage(C) < 3 || !(C.once || {})[id]; }, once = function (C, id) { if (C6.stage(C) === 3) { C.once = C.once || {}; C.once[id] = 1; } };   // in the tomb each hero buys one thing between two adventures
C6.free = free1;
C6.fee = function (C, id) { return C.team[id].lvl > 1 || !free1(C, id) ? 0 : [0, 2000, 1500, TOMB][C6.stage(C)]; };
C6.choices = function (C, id, base) { return was.choices(C, id, base).slice(0, 1); };
C6.level = function (C, id, cards) { var ok = was.level(C, id, cards); if (ok) once(C, id); return ok; };
C6.full = function () { return false; };   // no limit by level here
C6.token = function (C, id, w) { var h = C.team[id], p = C6.cost(C, w); if (!free1(C, id) || p === undefined || C6.stage(C) === 3 && h.gold < TOMB) return false; if (C6.stage(C) === 3) { h.gold -= TOMB - p; if (!was.token(C, id, w)) { h.gold += TOMB - p; return false; } } else if (!was.token(C, id, w)) return false; once(C, id); return true; };
C6.price = function (C, w) { var p = C6.cost(C, w); return p === undefined ? p : C6.stage(C) === 3 ? TOMB : p; };
C6.sell = function (C, id, i) { var h = C.team[id], x = h && h.items[i]; if (!x || D.ITEM[x].gear || !C6.sells(C)) return false; h.items.splice(i, 1); h.gold += D.ITEM[x].gp; return true; };
C6.after = function (C, G, rnd) { if (G.adv === C.at) { delete C.more; } return was.after(C, G, rnd); };
C6.closed = function (C, G, rnd) { delete C.once; if (G.adv === 'j11') G.heroes.forEach(function (q) { var t = C.team[q.id], L = t.items.map(function (x, i) { return D.ITEM[x].gear ? -1 : i; }).filter(function (i) { return i >= 0; }), i; if (!L.length) return; i = L[Math.floor(rnd() * L.length)]; C.tr[t.items[i]]--; C.news.push(D.HEROES[q.id].nm + ' has lost something for good: ' + D.ITEM[t.items[i]].nm + '.'); t.items.splice(i, 1); }); };
if (N) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
