/* Hoardbreakers rules of the mountain: what the event cards of the first box do (E.event), and who or what the player names for them. The second box: duskrules.js. */
(function (root) { 'use strict';
var N = typeof require !== 'undefined' && typeof module !== 'undefined', D = N ? require('./dusk.js') : root.HBD, E = N ? require('./engine.js') : root.HBE, I = E.in;
var ev = I.ev, hurt = I.hurt, edgeTile = I.edgeTile, spawn = I.spawn, far = I.far, closer = I.closer, shift = I.shift, atHero = I.atHero, mark = I.mark, openFrom = I.openFrom, loseItem = I.loseItem, drawItem = I.drawItem, give = I.give, rnd = I.rnd, spot = I.spot, folk = I.folk, hk = I.hk, up = I.up, shuffle = I.shuffle, lose = I.lose, askFor = I.askFor, pass = I.pass, land = I.land, noise = I.noise, takeCard = I.takeCard, gone = I.gone, foeOf = I.foeOf;
E.event = function (G, c, h, d, k) { var a, m, e, i; if (E.FX[c.fx] && c.box) return E.FX[c.fx](G, h, d, k);
  switch (c.fx) {
    case 'ghost': a = []; G.heroes.forEach(function (o) { Object.keys(o.used).forEach(function (p) { if (o.used[p] && (D.POW[p].use === 'day' || D.POW[p].day)) a.push(o.i + ':' + p); }); }); which(G, h, 'ghost', a, 'list'); break;
    case 'fester': G.heroes.forEach(function (o) { if (o.poison) hurt(G, o, 1, 'poison'); }); break;
    case 'leap': if (G.mons.some(function (o) { return hk(o) === k; })) hurt(G, h, 2, 'a leaping monster'); else if ((e = edgeTile(G, k))) spawn(G, h, e); break;
    case 'heat': G.heroes.forEach(function (o) { hurt(G, o, 1, 'the heat'); }); break;
    case 'stray': a = Object.keys(G.tiles).filter(function (q) { return E.openSides(G, q).length; }).sort(function (p, q) { return (far(d, q) < 99 ? far(d, q) : -1) < (far(d, p) < 99 ? far(d, p) : -1) ? -1 : 1; }); if (a.length) G.todo.push({ k: 'wander', h: h.i, opts: a }); break;   // any tile with an open edge: he says; a companion takes the farthest
    case 'swap': G.heroes.map(function (o) { return pass(G, o); }).forEach(function (p) { land(G, p); }); break;
    case 'hurry': which(G, h, 'hurry', far1(G, d, function (o) { return !G.heroes.some(function (q) { return hk(q) === hk(o); }); })); break;
    case 'mend': which(G, h, 'mend', G.mons.filter(function (o) { return o.hp < (o.max || D.MON[o.k].hp); }).map(function (o) { return o.uid; })); break;
    case 'lands': m = G.mons.filter(function (o) { return o.k === 'dragon'; })[0]; e = edgeTile(G, k) || k; if (!m) E.newFoe(G, 'dragon', e); else if (hk(m) !== e && (a = spot(G, e, null, 1))) shift(G, m, a, 'jump'); break;
    case 'flames': m = G.mons.filter(function (o) { return o.k === 'dragon'; })[0]; if (m) { a = E.tileDist(G, hk(m)); G.heroes.concat(folk(G)).forEach(function (o) { if (up(o) && far(a, hk(o)) <= 1) atHero(G, o, [9, 3, 1], 'the fire'); }); } break;
    case 'candle': if (G.time) { G.time--; ev('time', { n: G.time }); if (!G.time) lose(G, 'The last candle went out, and the gate stands open.'); } break;
    case 'guest': e = Object.keys(G.tiles).filter(function (q) { return G.tiles[q].marker === 'opengate'; })[0]; a = G.mon.concat(G.monDis).filter(function (q) { return D.MON[q].fam === 'odd' && !h.cards.some(function (o) { return o.k === q; }); }); if (e && a.length) { a = a[Math.floor(rnd(G) * a.length)]; if (takeCard(G, a)) spawn(G, h, e, a); } break;
    case 'song': if (G.done < G.c.n && G.c.n < 4) { G.c.n++; ev('song', { n: G.c.n }); } break;
    case 'flare': e = E.lying(G, 'rift'); if (e) { a = E.tileDist(G, e); G.heroes.forEach(function (o) { if (far(a, hk(o)) <= 1) hurt(G, o, 1, 'the flaring gate'); }); } else if ((e = edgeTile(G, k))) spawn(G, h, e); break;
    case 'comes': m = foeOf(G); if (m) { a = closer(G, m, h); if (a) shift(G, m, a); } else noise(G, 2); break;
    case 'breath': m = foeOf(G); if (m) { a = E.tileDist(G, hk(m)); G.heroes.forEach(function (o) { if (up(o) && far(a, hk(o)) <= 1) atHero(G, o, [8, 2, 1], 'the hot wind'); }); } else noise(G, 1); break;
    case 'pack': a = Object.keys(G.tiles).filter(function (q) { return !G.tiles[q].marker && !G.heroes.some(function (o) { return hk(o) === q; }); }); if (a.length) G.todo.push({ k: 'packed', h: h.i, opts: a }); break;
    case 'lair': e = edgeTile(G, k); if (e && openFrom(G, h, e, true)) { a = E.around(G, G.last, 9).sort(function (p, q) { return E.tileDist(G, G.last)[p] - E.tileDist(G, G.last)[q]; }).filter(function (q) { return !G.tiles[q].marker; })[0]; if (a) mark(G, 'packed', a); } break;
    case 'trade': i = h.items.pop(); if (i) { G.trDis.push(i.id); ev('lostitem', { h: h.i, id: i.id }); if ((a = drawItem(G))) { ev('loot', { h: h.i, id: a }); give(G, h, a); } } break;
    case 'thief': loseItem(G, h); break;
    case 'lost': if (G.stack.length > 1) G.stack.unshift(G.stack.pop()); break;
    case 'call': case 'seen': a = []; for (i = 0; i < 5; i++) { if (!G.mon.length) { G.mon = shuffle(G, G.monDis); G.monDis = []; } if (G.mon.length) a.push(G.mon.pop()); } a.forEach(function (q) { if (c.fx === 'seen' ? D.MON[q].watch : D.MON[q].fam === c.fam) G.mon.push(q); else G.monDis.push(q); }); if (c.fx === 'seen' && (e = edgeTile(G, k))) openFrom(G, h, e, true); break;
    case 'scream': which(G, h, 'scream', far1(G, d)); break;
  } };
// the player says which; companions: the first
function which(G, h, w, L, of) { if (L.length) G.todo.push({ k: 'which', w: w, h: h.i, opts: L, of: of || 'mon' }); }
function far1(G, d, f) { var n = function (m) { var v = d[hk(m)]; return v === undefined ? -1 : v; }; return G.mons.filter(function (o) { return far(d, hk(o)) < 99 && (!f || f(o)); }).sort(function (a, b) { return n(b) - n(a); }).map(function (o) { return o.uid; }); }   // any of them may be named; the farthest stands first
var WHICH = {
  ghost: function (G, h, v) { var q = v.split(':'), o = G.heroes[+q[0]]; o.used[q[1]] = 0; ev('ready', { h: o.i, id: q[1] }); },
  mend: function (G, h, v, m) { if (m && m.hp < (m.max || D.MON[m.k].hp)) { m.hp++; ev('mend', { uid: m.uid, hp: m.hp }); } },
  hurry: function (G, h, v, m) { var a = m && closer(G, m, h); if (a) shift(G, m, a); },
  scream: function (G, h, v, m) { var e = m && edgeTile(G, hk(m)); if (e) openFrom(G, h, e, true); },
  lose: function (G, h, v) { var i = h.items.filter(function (o) { return o.id === v; })[0]; if (i) gone(G, h, i); }
};
I.ACT.which = function (G, t, h) { if (t.v === undefined) { if (t.opts.length > 1 && h.ctl === 'me' && !G.tut && !G.first && !(h.mute && h.mute[t.w])) return askFor(G, t, { of: t.of, who: h.i, card: t.w, opts: t.opts }); t.v = t.opts[0]; } WHICH[t.w](G, h, t.v, G.mons.filter(function (o) { return o.uid === t.v; })[0]); };
if (N) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
