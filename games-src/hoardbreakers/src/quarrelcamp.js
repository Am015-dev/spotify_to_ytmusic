/* The long story of the Four Quarrels: thirteen adventures in their order, and the town between them. Node-safe, no drawing, no table. Facts: content/box-d.json, "campaign" and "aftermath".
   One JSON state C: {v, at: the adventure that comes next, done: {adv: 1}, team: {hero: {gold, lvl, day, items: [ids], tok: {re, dmg, heal, up}}}, mon / enc / tr: {card: copies} = the piles with everything in them,
   sold: {re, dmg, heal, up} = tokens bought so far by anybody, bearer, gift: things still to choose, news: [lines], lost: how often this one was lost} */
(function (root) { 'use strict';
var N = typeof require !== 'undefined' && typeof module !== 'undefined', D = N ? require('./quarrels-heroes.js') : root.HBD, E = N ? require('./engine.js') : root.HBE, Q = D.Q, K = E.Q.camp = {};
var FAMS = { gale: 'Feather Cloaks', flint: 'Stone Coats', cinder: 'Soot Hoods', tide: 'Wet Boots' }, copy = function (o) { return Object.assign({}, o); };
K.LEVEL = 1000; K.PRICE = Q.TOKEN; K.STOPS = Q.STOPS;
K.start = function () { return { v: 1, at: Q.STOPS[0], done: {}, team: {}, mon: copy(Q.FIRST.mon), enc: copy(Q.FIRST.enc), tr: copy(Q.FIRST.tr), sold: { re: 0, dmg: 0, heal: 0, up: 0 }, bearer: '', gift: 0, news: [], lost: 0 }; };
K.fix = function (C) { return C && C.v === 1 && (C.at === '' || D.ADV[C.at] && D.ADV[C.at].box === 'd') && C.team && C.tr && C.mon && C.enc && C.sold ? C : null; };
K.no = function (C) { return C.at ? Q.STOPS.indexOf(C.at) + 1 : 14; };
K.hero = function (C, id) { if (!C.team[id]) C.team[id] = { gold: 200 * Object.keys(C.done).length, lvl: 1, day: '', items: [], tok: { re: 0, dmg: 0, heal: 0, up: 0 } }; return C.team[id]; };   // 200 gold for every adventure won without this hero
// what E.newGame needs: the piles, and what these heroes own. What the others own is not in the piles
K.run = function (C, team) { var ids = team.map(function (t) { K.hero(C, t.id); return t.id; }), tr = copy(C.tr), r = { cards: { mon: copy(C.mon), enc: copy(C.enc), tr: tr }, items: {}, gold: {}, tok: {}, lvl: {}, day: {}, bearer: C.bearer };
  Object.keys(C.team).forEach(function (id) { var h = C.team[id], t = team.filter(function (q) { return q.id === id; })[0]; if (ids.indexOf(id) < 0) return h.items.forEach(function (i) { if (tr[i]) tr[i]--; }); r.items[id] = h.items.slice(); r.gold[id] = h.gold; r.tok[id] = copy(h.tok); r.lvl[id] = h.lvl; r.day[id] = h.day && (t.deck || []).indexOf(h.day) < 0 ? h.day : ''; }); return r; };
function swap(C, fam) { var a = 'd-' + fam + '-acolyte', z = 'd-' + fam + '-zealot'; if (!C.mon[a]) return false; C.mon[a] = 0; C.mon[z] = 3; return true; }
var LUCKY = function (id) { return !!D.ITEM[id].luck; };
// after a game: treasures and gold stay, won or lost. Won: the piles change by how many surges are left, everybody who was not there gets 200 gold
K.after = function (C, G) { var k = G.adv, A = D.ADV[k], w = G.over.win && !G.over.side, was = !!C.done[k], n = [], R, two, i, alive;
  if (k !== C.at) return C; G.heroes.forEach(function (h) { var t = K.hero(C, h.id); t.gold = h.gold || 0; t.items = h.items.map(function (x) { return x.id; }).filter(function (x) { return !D.ITEM[x].gear && D.ITEM[x].box === 'd'; }); });
  if (!w) { C.lost++; C.news = ['Not this time. What you have found stays yours.']; return C; }
  two = G.surges >= 2; R = [two ? A.two : A.few, A.always]; if (k === 'd6' && G.fled) R.push({ enc: A.fled }); if (k === 'd2' && G.tinder !== undefined && G.tinder !== 1) R.push({ enc: A.tinder });
  R.forEach(function (r) { if (!r) return; (r.swap || []).forEach(function (f) { if (swap(C, f)) n.push('The ' + FAMS[f] + ' send their higher ones from now on.'); }); (r.mon || []).forEach(function (m) { C.mon['d-' + m] = 1; n.push(D.MON['d-' + m].nm + ' is about.'); }); (r.enc || []).forEach(function (e) { if (!C.enc['d-' + e]) { C.enc['d-' + e] = 1; n.push('New among the encounters: ' + D.E['d-' + e].nm + '.'); } }); (r.tr || []).forEach(function (t) { C.tr['d-' + t] = (C.tr['d-' + t] || 0) + 1; n.push('New among the treasures: ' + D.ITEM['d-' + t].nm + '.'); });
    if (r.gold) { G.heroes.forEach(function (h) { K.hero(C, h.id).gold += r.gold; }); n.push('Each of you gets ' + r.gold + ' gold.'); } });
  if (A.saved) { alive = (G.saved || 0) + E.folk(G).filter(function (f) { return f.ally; }).length; for (i = 0; i < alive; i++) K.hero(C, G.heroes[i % G.heroes.length].id).gold += A.saved; if (alive) n.push(alive * A.saved + ' gold from the families in the town, for ' + alive + (alive === 1 ? ' neighbour' : ' neighbours') + '.'); }
  if (A.gift && (G.saved || 0) >= A.gift) { C.gift = 1; n.push('Aunt Irma lets you choose a treasure.'); }
  C.bearer = k === 'd9' ? (G.heroes.filter(function (h) { return h.items.some(function (x) { return x.id === 'd-ruin-orb'; }); })[0] || G.heroes[0]).id : k === 'd12' ? G.bearer || G.heroes[0].id : '';
  if (!was) { C.done[k] = 1; Object.keys(C.team).forEach(function (id) { if (!G.heroes.some(function (h) { return h.id === id; })) C.team[id].gold += 200; }); } C.lost = 0; C.at = Q.STOPS[Q.STOPS.indexOf(k) + 1] || ''; C.news = n; return C; };
// ---------- in the town
K.sell = function (C, id, i) { var h = C.team[id], x = h && h.items[i]; if (!x) return false; h.items.splice(i, 1); h.gold += D.ITEM[x].gp; return true; };   // for its printed price; the card goes back into the pile
K.give = function (C, id, i, to) { var h = C.team[id], x = h && h.items[i]; if (!x || id === to) return false; h.items.splice(i, 1); K.hero(C, to).items.push(x); return true; };
K.coins = function (C, id, to, n) { var h = C.team[id]; if (!h || h.gold < n || n <= 0 || id === to) return false; h.gold -= n; K.hero(C, to).gold += n; return true; };
K.level = function (C, id, day) { var h = C.team[id]; if (!h || h.lvl > 1 || h.gold < K.LEVEL) return false; h.gold -= K.LEVEL; h.lvl = 2; h.day = day || ''; return true; };
K.cost = function (C, w) { return Q.TOKEN[w].cost[C.sold[w]]; };   // undefined = all six are sold
K.token = function (C, id, w) { var h = C.team[id], p = K.cost(C, w); if (!h || h.lvl < 2 || p === undefined || h.gold < p) return false; h.gold -= p; h.tok[w]++; C.sold[w]++; return true; };
K.gifts = function (C) { return Object.keys(C.tr).filter(function (x) { var own = 0; if (LUCKY(x) || D.ITEM[x].gear) return false; for (var id in C.team) own += C.team[id].items.filter(function (i) { return i === x; }).length; return C.tr[x] > own; }); };   // what still lies in the pile of treasures
K.choose = function (C, x, id) { if (!C.gift || K.gifts(C).indexOf(x) < 0) return false; C.gift--; K.hero(C, id).items.push(x); return true; };
if (N) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
