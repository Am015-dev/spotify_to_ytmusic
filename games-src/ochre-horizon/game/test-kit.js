// Shared by boxes-test.js and boxes-more-test.js: a table to order, cards laid as wished, moves with the rules checked after each one.
globalThis.OH_MAP = require('./src/map.js');
const OH = require('./src/engine.js'), D = require('./src/data.js'), M = OH.MAP, crypto = require('crypto'), ONLY = process.argv[2];
let pass = 0, fail = 0, BOX = '';
const eq = (a, b) => { const x = JSON.stringify(a), y = JSON.stringify(b); return x === y || x + ' instead of ' + y; };
const box = (k, f) => { BOX = k; if (!ONLY || ONLY === k) f(); };
function t(name, fn) { let r; try { r = fn(); } catch (e) { r = e.stack.split('\n').slice(0, 3).join(' '); } if (r === true) pass++; else { fail++; console.log('FAIL', BOX, name, r); } }
const all = (...l) => l.find(x => x !== true) || true;
const P = i => OH.G.pl[i || 0], pend = () => OH.G.pending && OH.G.pending.h, R = ['mc', 'steel', 'ti', 'plant', 'energy', 'heat'];
// n players in the action phase with the given switches: 100 credits each, no cards, a company without power (or the given ones)
function table(sw, n, corps) { OH.newGame(Object.assign({ seed: 5, players: n || 2 }, sw)); const G = OH.G; G.pl.forEach((Q, i) => { G.deck.push(...Q.offer.cards); Q.offer = null; Q.corp = (corps || [])[i] || 'c00'; Q.mc = 100; }); if (n === 1) G.tiles = {}; G.phase = 'action'; G.turn = 0; G.acts = 0; return G; }
const out = id => { const G = OH.G; [G.deck, G.discard].forEach(a => { const i = a.indexOf(id); if (i >= 0) a.splice(i, 1); }); if (G.openDeck) { const i = G.openDeck.indexOf(id); if (i >= 0) G.openDeck.splice(i, 1); } };
const hand = (p, ...ids) => ids.forEach(id => { out(id); P(p).hand.push(id); });
const lay = (p, ...ids) => ids.forEach(id => { out(id); P(p).played.push(id); });
const mv = m => { const ok = OH.performMove(m), e = OH.checkInvariants(); if (e.length) throw new Error(e.join()); return ok; };
const my = () => { const G = OH.G; if (G.phase === 'openers') { G.phase = 'action'; G.pl.forEach(Q => { Q.openers = []; }); } G.turn = 0; G.acts = 0; };
const go = (id, pay) => { my(); hand(0, id); if (!mv(Object.assign({ t: 'play', id }, pay ? { pay } : {}))) throw new Error(id + ' refused'); };
const can = id => { if (!P().hand.includes(id)) hand(0, id); return OH.playable(0, id); };
const toss = () => { OH.G.discard.push(...P().hand); P().hand = []; };
const act = (id, i) => { my(); return mv({ t: 'act', id, i: i || 0 }); };
const open = id => { out(id); const G = OH.G; G.phase = 'openers'; G.turn = 0; G.pl.forEach(Q => { Q.openers = []; }); P().openers = [id, 'keep']; if (!mv({ t: 'opener', id })) throw new Error('refused'); };
const auto = () => { let n = 0; while (OH.G.pending && n++ < 30) { const l = OH.validMoves(); if (!l.length || !mv(l.find(m => m.t === 'place' && M.spaces[m.s] && !M.spaces[m.s].bonus.length && !M.spaces[m.s].adj.some(a => (OH.G.tiles[a] || {}).t === 'ocean')) || l[0])) throw new Error('stuck ' + pend()); } };
const sea = n => { const G = OH.G; M.order.filter(s => M.spaces[s].ocean).slice(0, n).forEach(s => { G.tiles[s] = { t: 'ocean', o: -1 }; }); G.oceans = n; };
const prod = i => R.map(r => P(i).prod[r]), stock = i => R.map(r => P(i)[r]);
// random legal games with the switches given; the rules are checked after every move
function random(sw, games, n) {
  let r = 9; const rnd = k => { r = (r * 16807) % 2147483647; return r % k; };
  for (let g = 0; g < games; g++) { OH.newGame(Object.assign({ seed: g * 77 + 3, players: n || 1 + g % 5, draft: g % 2 === 1 }, sw)); let k = 0; while (!OH.G.over && k++ < 40000) { const l = OH.validMoves(); if (!l.length) return 'stuck ' + OH.G.phase + ' ' + JSON.stringify(OH.G.pending); let m = l[rnd(l.length)]; const Q = P(OH.sideToAct()); if (m.t === 'buy') m = { t: 'buy', ids: Q.research.slice(0, Math.min(rnd(4), Math.floor(Q.mc / 3))) }; if (m.t === 'setup') m = Object.assign({}, m, { buy: Q.offer.cards.slice(0, 5) }); if (!OH.performMove(m)) return 'refused ' + JSON.stringify(m); const e = OH.checkInvariants(); if (e.length) return e.join(); } if (!OH.G.over) return 'no end'; }
  return true;
}
const end = name => { console.log(`${name}: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };
module.exports = { OH, D, M, crypto, ONLY, eq, box, t, all, P, pend, R, table, out, hand, lay, mv, my, go, can, toss, act, open, auto, sea, prod, stock, random, end };
