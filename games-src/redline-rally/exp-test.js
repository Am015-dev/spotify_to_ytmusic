// The three added boxes and the two expert rules: one check per rule (EXPANSIONS.md, coverage.json), every new card in 3 games, whole races and seasons.
// Run: node exp-test.js [races] [shard/of]     e.g. node exp-test.js 240 1/4
const fs = require('fs'), vm = require('vm'), path = require('path');
const X = vm.createContext({ console, Math, Date, JSON });
['data', 'exp-data', 'track', 'engine', 'ai'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8'), X, { filename: f }));
const J = JSON.stringify, fails = []; let done = 0;
const T = (name, got, want) => { done++; if (J(got) !== J(want)) fails.push(`${name}: expected ${J(want)} got ${J(got)}`); };
const cnt = (a, x) => a.filter(y => y === x).length, all = c => c.deck.concat(c.disc, c.hand), f = (...n) => n.map(x => 'u:' + (/^s/.test(x) ? x : 'g' + x)), XT = ['storm', 'cactus', 'pass', 'dune', 'ochre', 'wood'];

/* one person's turn from an exact position; others = places of the other cars */
function turn(o) {
  const ot = o.others || [500], G = X.newGame({ track: o.track, n: Math.max(2, ot.length + 1), humans: 1, seed: 3, garage: 'deal', event: o.event, exp: o.exp || [1, 2, 3] }), c = G.cars[0];
  G.weather = o.weather || null; G.roads = o.roads || null; if (o.press) G.press = o.press; if (o.laps) G.laps = o.laps;
  G.cars.forEach((k, i) => { if (i) { k.pos = ot[i - 1]; k.spot = 0; } }); c.pos = o.pos || 0; c.gear = o.from || o.cards.length;
  c.hand = o.hand || []; c.deck = o.deck || Array(12).fill('1'); c.disc = o.disc || []; c.eng = o.eng == null ? 6 : o.eng; c.plan = { gear: o.gear || o.cards.length, cards: o.cards.slice(), boost: false };
  G.phase = 'resolve'; G.order = G.cars.map(k => k.i); G.ri = 0; G.adr = o.adr ? [0] : []; const q = { G, c, ev: X.resolveNext(G) };
  q.pt = () => G.pend ? G.pend.t : 'none'; q.ids = () => (G.pend && G.pend.opts || []).map(y => y.id); q.opt = id => (G.pend.opts || []).find(y => y.id === id); q.do = (id, a) => { const r = X.fullDo(G, id, a); if (Array.isArray(r)) q.ev = q.ev.concat(r); return r; }; q.slip = n => { const r = X.fullSlip(G, n); if (Array.isArray(r)) q.ev = q.ev.concat(r); return r; };
  q.end = () => { while (G.pend && ['react', 'slip'].includes(G.pend.t)) G.pend.t === 'slip' ? q.slip(0) : q.do(q.ids().find(i => ['heat', 'scrap'].includes(i)) || 'end'); return q; }; q.has = t => q.ev.filter(e => e.t === t); return q;
}
let q;

/* ---- what is in the boxes ---- */
const TD = X.TRACKDEFS, idx = t => X.TK[t].list.map(k => k.idx);
T('spaces, laps, heat, stress', XT.map(t => [TD[t].N, TD[t].laps, TD[t].eng || 6, TD[t].x || 3]), [[60, 2, 7, 3], [60, 3, 6, 2], [109, 1, 6, 3], [55, 3, 6, 3], [71, 2, 7, 3], [62, 2, 5, 3]]);
T('corner lines', XT.map(idx), [[10, 12, 18, 45, 53], [14, 19, 38, 44, 50, 51], [11, 15, 29, 32, 44, 65, 85, 92, 95, 98, 103], [9, 13, 16, 26, 34], [11, 18, 24, 34, 46, 55, 62], [11, 23, 24, 37, 45, 52]]);
T('limits', XT.map(t => X.TK[t].list.map(k => k.limit).join('')), ['44253', '776422', '54442523443', '55384', '4326524', '522644']);
T('rival lines', XT.map(t => TD[t].legs.map((l, i) => idx(t)[i] - l)), [[3, 10, 13, 37, 47], [4, 14, 29, 38, 45, 50], [3, 11, 22, 29, 39, 57, 80, 86, 92, 95, 98], [1, 9, 13, 16, 27], [4, 12, 19, 25, 38, 50, 55], [3, 18, 23, 28, 38, 45]]);
const spaces = (t, k) => Array.from({ length: TD[t].N }, (_, p) => p).filter(p => X.inSpan({ track: t }, p, k)).length;
T('19 flooded, 36 tunnel spaces', [spaces('storm', 'flood'), spaces('pass', 'tunnel')], [19, 36]);
T('gravel: 9 whole spaces, 21 outside spots', [0, 1].map(s => Array.from({ length: 71 }, (_, p) => p).filter(p => X.onGravel({ track: 'ochre' }, p, s)).length), [9, 30]);
XT.forEach(t => { const k = X.TK[t], P = [0, .5].flatMap(h => Array.from({ length: k.N }, (_, i) => k.at((i + h) * k.seg))); T(t + ': the drawing stays on the board', P.every(p => p.x > 100 && p.x < 1900 && p.y > 70 && p.y < 1130), true); });
T('garage piles: each box 12 more, all advanced', [[], [1], [2], [3], [1, 2, 3]].map(e => ['regular', 'advanced', 'all'].map(s => X.garageCards(s, e).length)), [[34, 62, 96], [34, 74, 108], [34, 74, 108], [34, 74, 108], [34, 98, 132]]);
const spn = (e, id) => { const G = X.newGame({ event: id, exp: e, n: 2, humans: 0, garage: 'deal', seed: 1 }); return G.spon.deck.length + G.cars.reduce((s, c) => s + all(c).filter(x => /^u:s/.test(x)).length, 0); };
T('sponsor piles', [spn([], 'e1'), spn([1], 'e1'), spn([1, 2], 'e1'), spn([1, 2, 3], 'e1')], [35, 42, 49, 56]);
T('stress in the box', [[], [1], [2], [3], [1, 2, 3]].map(e => X.stressBox({ exp: e })), [37, 42, 43, 42, 53]);
const card = id => { const u = X.UPG[id], o = {}; ['sp', 'vals', 'plus', 'heat', 'scrap', 'cool', 'ice', 'draft', 'again', 'lim', 'slip', 'calm', 'back', 'dig', 'now', 'once'].forEach(k => { if (u[k] && !(k === 'sp' && u.vals)) o[k] = u[k]; }); return o; };
T('new garage cards', Array.from({ length: 18 }, (_, i) => card('g' + (49 + i))), [{ sp: 1, ice: 1, lim: -1, dig: 4 }, { ice: 1, slip: 1, calm: 1 }, { sp: 1, scrap: 1, cool: 1, ice: 1 }, { sp: 3, scrap: 3, ice: 1 }, { sp: 4, scrap: 4, ice: 1 }, { plus: 1, ice: 1, lim: -1, back: 1 },
  { plus: 1, draft: 3 }, { draft: 1, back: 1, now: 1 }, { sp: 2, scrap: 5, draft: 2, dig: 2 }, { sp: 3, scrap: 3, draft: 1, lim: 1 }, { sp: 4, scrap: 4, draft: 1, back: 1 }, { sp: 6, heat: 1, draft: 2 },
  { plus: 1, again: 1, lim: 1, calm: 1 }, { sp: 1, again: 1, slip: 1 }, { sp: 1, again: 1, back: 1 }, { sp: 2, again: 1, now: 1 }, { vals: [2, 3], again: 1 }, { vals: [4, 6], heat: 1, again: 1 }]);
T('new sponsor cards', ['s6', 's7', 's8'].map(card), [{ ice: 2, once: 1 }, { sp: 5, draft: 2, once: 1 }, { vals: [0, 4], again: 1, once: 1 }]);
T('events: circuit, sponsor cards, press', X.EVENTS.slice(10).map(e => [e.track, e.spon].concat(e.press).join(' ')), ['storm 0 2 3', 'riviera 1 1', 'cactus 1 3', 'storm 1', 'moor 2 3', 'canyon 0 2', 'pass 0 1 5', 'dune 1 2', 'riviera 1 4', 'wood 1 3', 'lagoon 0', 'ochre 1 1']);

/* ---- shared by the boxes ---- */
{ const G = o => X.newGame(Object.assign({ track: 'dune', humans: 1, seed: 2 }, o)), g9 = G({ n: 9, exp: [1, 2, 3], humans: 0 });
  T('6 to 9 cars', [[], [1], [1, 2], [1, 2, 3]].map(e => X.newGame({ track: 'canyon', n: 9, exp: e, seed: 1 }).cars.length), [6, 7, 8, 9]); T('9 cars: nine colours, nine drivers, two a row', [new Set(g9.cars.map(c => c.col)).size, new Set(g9.cars.map(c => c.name)).size, g9.cars.map(c => c.pos).sort().join('')], [9, 9, g9.cars.map(c => c.pos).sort().join('')]);
  T('9 cars: the last two get help', X.adrenalineFor(g9).length, 2); const L = G({ n: 3, legends: 5, exp: [2] }); /* box 2 also comes with the circuit */
  T('automated rivals keep a base colour', [L.cars.length, L.cars.filter(c => c.legend).every(c => c.col < 6), new Set(L.cars.map(c => c.col)).size, L.cars[1].col], [7, true, 7, 7]);
  T('a circuit brings its box', [G({}).exp, G({}).full], [[2], true]); }
q = turn({ track: 'dune', cards: ['4', '1', '1'], pos: 8 }).end(); T('chicane heat: 6 over two lines of limit 5 is 1 + 1', [q.has('corner').map(e => e.cost), q.c.eng], [[1, 1], 4]);
q = turn({ track: 'storm', cards: ['4', '1', '1'], pos: 9, eng: 3 }).end(); T('chicane heat: 3 heat for 2 + 2: paid the first, spin before the exit', [q.c.pos, q.c.gear, q.c.eng, q.has('corner').length], [11, 1, 0, 1]);
{ let one = 0, two = 0, bad = 0; for (let s = 0; s < 60; s++) { const G = X.newGame({ track: 'pass', road: true, weather: true, seed: s, n: 2 }), i = idx('pass'); [[2, 3], [8, 9]].forEach(([a, b]) => { const e = G.roads[i[a]], x = G.roads[i[b]]; if (X.ROADS[x].sector) { one++; if (e) bad++; if (J(X.zoneAt(G, i[a])) !== '{}') bad++; if (J(X.zoneAt(G, i[b])) !== J(x === 'sky' ? X.WEATHERS[G.weather].zone : X.ROADS[x])) bad++; } else { two++; if (e !== x) bad++; } }); if (new Set(Object.keys(G.roads)).size > 11) bad++; }
  T('chicane sign: one for both lines, a sector sign from the exit on, nothing inside', [one > 20, two > 20, bad], [true, true, 0]); }
const rival = (track, pos, num, o) => { const G = X.newGame(Object.assign({ track, n: 1, humans: 1, legends: 1, seed: 1 }, o)), L = G.cars[1]; G.cars[0].pos = 300; L.pos = pos; L.col = 0; L.gear = 1; const k = X.LEGEND_CARDS.findIndex(r => r[0][0] === num); G.leg = { deck: [k], card: null, round: 0 }; G.phase = 'resolve'; G.order = [1]; G.ri = 0; X.resolveNext(G); return L.pos; };
T('aggressive rivals: 5 + 3 from space 7 (one arrow) crosses two lines', rival('dune', 7, 3), 15); T('aggressive rivals: 5 + 3 from space 8 (two arrows) crosses three lines', rival('dune', 8, 3), 16); T('aggressive rivals: no arrow, never two lines', rival('dune', 5, 3), 12);
T('aggressive rivals: Foxmoor arrow only with a box', [rival('moor', 42, 3, { exp: [1] }), rival('moor', 42, 3)], [49, 47]);
q = turn({ track: 'pass', event: 'e17', cards: ['3', '3'], pos: 28, press: [32] }).end(); { const n = q.has('sponsor').length; T('press at a chicane: the exit line', [n, X.newGame({ event: 'e17', seed: 1 }).press], [1, [15, 65]]); }

/* ---- box 1: rain ---- */
{ const G = X.newGame({ track: 'storm', seed: 1, humans: 1 }), c = G.cars[0]; c.pos = 40; c.gear = 3; c.eng = 6; T('flooded road: down 1 costs 1, down 2 costs 2, up and stay as ever', X.gearOpts(c, G).map(o => o.g + ':' + o.cost), ['1:2', '2:1', '3:0', '4:0']);
  c.gear = 2; T('flooded road: two up is 1', X.gearOpts(c, G).map(o => o.cost), [1, 0, 0, 1]); c.gear = 3; c.eng = 1; T('flooded road: only what can be paid', X.gearOpts(c, G).map(o => o.g), [2, 3, 4]); c.eng = 0; T('flooded road: no heat, no lower gear', [X.gearOpts(c, G).map(o => o.g), (c.hand = ['1', '1', '1'], X.planError(c, { gear: 2, idx: [0, 1] }, G))], [[3, 4], 'gear']); c.pos = 45; T('dry again', X.gearOpts(c, G).map(o => o.cost), [0, 0, 0]); }
q = turn({ track: 'storm', cards: ['1'], from: 2, gear: 1, pos: 40 }); T('flooded road: paid at the shift, before any card', [q.ev[0].t, q.ev[0].cost, q.c.eng, cnt(q.c.disc, 'H')], ['shift', 1, 5, 1]);
q = turn({ track: 'storm', cards: ['4', '4'], pos: 36, eng: 6 }).end(); T('flooded road: landing on water is free', [q.c.pos, q.c.eng], [44, 6]);
T('heat and stress of the circuit', ['storm', 'cactus', 'ochre', 'wood'].map(t => { const c = X.newGame({ track: t, sup: false, seed: 1 }).cars[0]; return [c.eng, cnt(all(c), 'X')]; }), [[7, 3], [6, 2], [7, 3], [5, 3]]);
q = turn({ track: 'canyon', cards: f('s6'), disc: ['H', '2', 'H', 'H'], eng: 1, event: 'e1' }); T('deep cool 2: from the discard', [q.opt('ice').n, (q.do('ice'), q.c.eng), cnt(q.c.disc, 'H'), q.ids().includes('ice')], [2, 3, 1, false]);
q = turn({ track: 'canyon', cards: f(51), disc: ['3'] }); T('deep cool: no heat in the discard, nothing to do', q.ids().includes('ice'), false); q = turn({ track: 'canyon', cards: f('s6'), disc: ['H'], event: 'e1' }); T('deep cool: one heat there', q.opt('ice').n, 1);
q = turn({ track: 'canyon', cards: f(51), pos: 14, disc: ['H'], hand: ['H'], roads: { 12: 'sky' }, weather: 'cloud' }); T('deep cool works where cooling does not', [q.ids().includes('ice'), q.ids().includes('cool')], [true, false]);
q = turn({ track: 'canyon', cards: f(60, 51), disc: ['H'], eng: 0 }); T('deep cool can pay a card', [q.opt('heat').ok, (q.do('ice'), q.opt('heat').ok), (q.do('heat'), q.c.eng)], [false, true, 0]);
const pr = o => { const r = turn(o).end(); return r.has('sponsor').reduce((s, e) => s + e.n, 0); };
T('e11: the press gives 2', pr({ track: 'storm', event: 'e11', cards: ['4'], pos: 16 }), 2); q = turn({ track: 'riviera', event: 'e12', cards: ['1', '1'], others: [3] }); q.do('end'); T('e12: no slipstream in gear 2', q.pt(), 'none'); q = turn({ track: 'riviera', event: 'e12', cards: ['1', '1', '1'], others: [4] }); q.do('end'); T('e12: slipstream in gear 3', q.pt(), 'slip');
q = turn({ track: 'cactus', event: 'e13', cards: ['1'], hand: ['H', 'X', '2'] }).end(); T('e13: heat may be thrown away, stress not', [X.discardChoice(q.G, 0, [1]), typeof X.discardChoice(q.G, 0, [0]), cnt(q.c.disc, 'H')], ['card', 'object', 1]);
{ const G = X.newGame({ event: 'e14', n: 5, seed: 1 }); T('e14: no help for the last cars', X.adrenalineFor(G), []); }

/* ---- box 2: tunnels ---- */
q = turn({ track: 'pass', cards: ['1'], pos: 16, hand: ['2', '3'] }).end(); T('tunnel: no discard question', [q.G.pend, q.c.pos], [null, 17]); q = turn({ track: 'pass', cards: ['1'], pos: 23, hand: ['2', '3'] }).end(); T('tunnel: outside again', q.pt(), 'disc');
q = turn({ track: 'pass', cards: f(5), pos: 16, hand: ['X', 'H'] }); T('tunnel: no stress away, cooling works', [q.ids().includes('calm'), q.ids().includes('cool')], [false, true]); q = turn({ track: 'pass', cards: f(5), pos: 18, hand: ['X'] }); T('tunnel: a boost out of it, then stress away', [q.ids().includes('calm'), (q.do('boost'), q.c.pos), q.ids().includes('calm')], [false, 24, true]);
q = turn({ track: 'pass', cards: f(52), pos: 17, hand: ['2'] }); T('tunnel: scrap works', [typeof q.do('scrap'), q.c.disc.length], ['object', 3]);
q = turn({ track: 'dune', cards: ['4', ...f(57, 58)], others: [13, 14], pos: 0 }); T('draft, published: symbols 2 + 1 used as 3: from 4 behind to right behind', [q.c.pos, q.opt('draft').n, (q.do('draft'), q.c.pos), q.c.pl2.speed, q.ids().includes('draft')], [9, 3, 12, 9, false]);
q = turn({ track: 'dune', cards: ['4', '1', ...f(59, 57)], others: [14, 16], pos: 0, adr: true }); T('draft, published: 1, then the last car 1 further, then 2 over one space', [q.c.pos, q.opt('draft').n, (q.do('draft'), q.do('adr'), q.c.pos), q.opt('draft') && q.opt('draft').n, q.c.pl2.drafts], [11, 2, 14, 1, [1]]);
q = turn({ track: 'dune', cards: ['4', '1', ...f(59, 57)], others: [13, 16], pos: 0, adr: true }); q.do('draft'); q.do('adr'); T('draft, published: the cheaper symbol goes first, the other one is left', [q.c.pos, q.c.pl2.drafts, q.opt('draft').n], [13, [2], 2]); q.do('draft'); T('draft: both used, now right behind', q.c.pos, 15);
q = turn({ track: 'dune', cards: f(60), others: [8], pos: 0 }); T('draft: blocked by a car right in front of a shorter gap, too far, already behind', [q.ids().includes('draft'), turn({ track: 'dune', cards: f(60), others: [7] }).ids().includes('draft'), turn({ track: 'dune', cards: f(60), others: [10] }).ids().includes('draft')], [true, false, false]);
q = turn({ track: 'dune', cards: f(60), others: [6, 9] }); T('draft: beside a car is no reason against it', q.opt('draft').n, 2);
T('automated rivals: a base colour in every mix of cars and boxes', [[1], [2], [3], [1, 2], [2, 3], [1, 2, 3]].every(e => [1, 2, 3, 4, 5].every(l => [1, 2, 3, 4, 5, 6, 7, 8].every(n => { const s = X.seats(n, l, e), a = X.carCols(s.n, s.nl, e).slice(0, s.n + s.nl); return new Set(a).size === a.length && a.slice(s.n).every(c => c < 6); }))), true);
q = turn({ track: 'dune', cards: f(60), others: [57 + 110], pos: 158, laps: 3 }); q.do('heat'); T('draft: over the finish line', [q.c.pos, q.opt('draft').n, (q.do('draft'), q.c.pos), (q.end(), q.has('finish').length)], [164, 2, 166, 1]);
q = turn({ track: 'dune', cards: f(60), others: [10], pos: 1, eng: 4 }); q.do('heat'); q.do('draft'); T('draft: a corner line crossed by it is paid at the unchanged speed', (q.end(), [q.c.pos, q.has('corner').map(e => [e.speed, e.cost])]), [9, [[6, 1]]]);
q = turn({ track: 'moor', event: 'e15', cards: ['1'], hand: ['2', '3'] }).end(); T('e15: one card at most', [X.discardChoice(q.G, 0, [0, 1]), typeof X.discardChoice(q.G, 0, [0])], ['many', 'object']);
T('e16: only slower than the limit', [['2'], ['3'], ['4', '4']].map(c => pr({ track: 'canyon', event: 'e16', cards: c, pos: 48 })), [1, 0, 0]);
q = turn({ track: 'pass', event: 'e17', cards: ['1'], hand: ['H', 'X', '2'] }).end(); T('e17: stress may be thrown away, heat not', [X.discardChoice(q.G, 0, [0]), typeof X.discardChoice(q.G, 0, [1])], ['card', 'object']); q = turn({ track: 'pass', event: 'e17', cards: ['1'], pos: 17, hand: ['X'] }).end(); T('e17: never in a tunnel', q.G.pend, null);
T('e18: one lap more', X.newGame({ event: 'e18', seed: 1 }).laps, 4); q = turn({ track: 'dune', event: 'e18', cards: ['4'], pos: 53, hand: ['2'] }).end(); T('e18: a lap done: 1 heat leaves the race', [q.c.eng, q.has('lapheat').length, cnt(q.c.disc, 'H')], [5, 1, 0]); q = turn({ track: 'dune', event: 'e18', cards: ['4'], pos: -2 }).end(); T('e18: the start is no lap', q.has('lapheat').length, 0);
q = turn({ track: 'dune', event: 'e18', cards: ['4'], pos: 53, eng: 0, hand: ['H', '2'] }).end(); T('e18: engine empty: from the hand', cnt(q.c.hand, 'H'), 0);

/* ---- box 3: gravel ---- */
q = turn({ track: 'ochre', cards: ['3'], pos: 10, hand: ['1'] }).end(); X.discardChoice(q.G, 0, []); T('gravel: a whole space costs 1 when the cards go away', [q.c.pos, q.c.eng, cnt(q.c.disc.concat(q.c.hand, q.c.deck), 'H')], [13, 5, 1]);
const gr = (other, eng) => { const r = turn({ track: 'ochre', cards: ['3'], pos: 5, others: [other], eng, hand: ['1'] }).end(); X.discardChoice(r.G, 0, []); return [r.c.pos, r.c.spot, r.c.eng]; };
T('gravel: outside spot pays, inside spot does not, an empty engine does not', [gr(8), gr(500), gr(8, 0)], [[8, 1, 5], [8, 0, 6], [8, 1, 0]]);
q = turn({ track: 'ochre', cards: ['1'], gear: 2, from: 2, pos: 14, hand: ['H'] }); T('gravel: also after a turn without a move', q.has('gravel').length, 1);
q = turn({ track: 'wood', cards: ['1'].concat(f(64, 62)), pos: 40, others: [45, 48, 53], weather: 'sun', roads: { 37: 'high', 45: 'sky', 52: 'over' } }); q.do('end'); { const at = [q.c.pos], n = []; [3, 5, 3].forEach(k => { n.push(q.G.pend.opts.map(y => y.n).join('')); q.slip(k); at.push(q.c.pos); }); T('slipstream again, published: 2 + 1, then 2 + 1 + 2 in the weather zone, then 2 + 1; two corners, no heat', [at, n, q.has('corner').map(e => e.cost)], [[44, 47, 52, 55], ['23', '2345', '23'], [0, 0]]); }
q = turn({ track: 'wood', cards: f(64), others: [3, 5, 7], pos: 0 }); q.do('end'); q.slip(2); q.slip(2); T('slipstream again: once for one symbol', [q.c.pos, q.pt()], [6, 'none']);
q = turn({ track: 'wood', cards: f(64, 65), others: [5, 8], pos: 0 }); X.fullValue(q.G, 2); q.do('end'); q.slip(2); T('slipstream again: asked again after the first', [q.c.pos, q.pt()], [6, 'none']); q = turn({ track: 'wood', cards: f(64, 65), others: [5, 7, 9], pos: 0 }); X.fullValue(q.G, 2); q.do('end'); q.slip(2); q.slip(2); q.slip(2); T('slipstream again: two symbols, three jumps', [q.c.pos, q.has('slip').length], [10, 3]);
q = turn({ track: 'riviera', event: 'e19', cards: ['2'], others: [3] }); q.do('end'); T('e19: slipstream is 1', q.G.pend.opts.map(y => y.L), [3]);
{ const G = X.newGame({ event: 'e20', garage: 'deal', seed: 2, n: 3, humans: 0 }); T('e20: stress starts in the discard', G.cars.map(c => [cnt(c.disc, 'X'), cnt(c.hand.concat(c.deck), 'X')]), [[3, 0], [3, 0], [3, 0]]); }
{ const r = (got, pos) => { const w = turn({ track: 'lagoon', event: 'e21', cards: ['2'], pos }); w.G.got = got; w.end(); return [w.has('sponsor').length, w.G.got]; }; T('e21: the first two over corner 2, every lap anew', [r({}, 18), r({ B0: 1 }, 18), r({ B0: 2 }, 18), r({ B0: 2 }, 72)], [[1, { B0: 1 }], [1, { B0: 2 }], [0, { B0: 2 }], [1, { B0: 2, B1: 1 }]]); }
{ const G = X.newGame({ event: 'e22', garage: 'deal', n: 3, humans: 2, seed: 2 }), a = G.tune[0], b = G.tune[1]; T('e22: asked in grid order, before the deal', [G.drafting, G.garageTurn, X.garageTurn(G), G.tune, X.tuneSet(G, b, true)], [true, undefined, -1, G.grid.filter(i => i < 2), 'turn']); X.tuneSet(G, a, true); X.tuneSet(G, b, false); T('e22: 1 heat and 1 stress more, or less', [a, b].map(i => [G.cars[i].eng, cnt(all(G.cars[i]), 'X')]).concat([X.checkInvariants(G), G.drafting]), [[8, 4], [6, 2], [], false]); }

/* ---- seasons ---- */
[4, 5, 6].forEach((s, i) => { const ch = X.seasonNew({ season: s, n: 4, seed: 3 }); T(`season ${s}: its box, its four events`, [ch.exp, ch.events], [[i + 1], [1, 2, 3, 4].map(k => 'e' + (10 + i * 4 + k))]); });
{ let four = true, seen = {}; for (let s = 0; s < 80; s++) { const ch = X.seasonNew({ season: 'own', exp: [1, 3], n: 4, seed: s }), t = ch.events.map(id => X.EVENTS.find(e => e.id === id)); if (new Set(t.map(e => e.track)).size !== 4 || t.some(e => e.exp === 2)) four = false; t.forEach(e => { seen[e.id] = 1; }); } T('own season: four different circuits, only boxes in use', [four, !!seen.e11, !!seen.e20, !!seen.e15], [true, true, true, false]); }
{ const a = X.seasonNew({ season: 4, n: 7, exp: [1, 3], seed: 1 }); a.rows.forEach((r, i) => { r.upg = ['g' + (1 + i)]; }); const b = X.seasonNext(a, 6, {}); T('next season keeps the boxes and the colours', [b.exp, b.rows.map(r => r.col), b.pool.length], [[1, 3], a.rows.map(r => r.col), 27]); }

{ const top = t => { const G = X.newGame({ track: 'canyon', n: 1, humans: 1, legends: 1, legTop: t, seed: 1 }), L = G.cars[1]; G.cars[0].pos = 300; L.pos = 0; L.col = 0; G.leg = { deck: [2], card: null, round: 0 }; const a = 12 - 1 - 1 - X.LEGEND_CARDS[2][0][1]; L.pos = a - 2; G.phase = 'resolve'; G.order = [1]; G.ri = 0; X.resolveNext(G); return L.pos - (a - 2); }; T('tougher automated rivals: top speed 1 or 2 higher', [top(0), top(1), top(2)], [11, 12, 13]); }

/* ---- the two expert rules of the base box ---- */
{ const G = X.newGame({ track: 'canyon', less: 2, humans: 1, seed: 1, garage: 'deal' }); T('expert: 2 heat less for people only', [G.cars.map(c => c.eng), X.checkInvariants(G)], [[4, 6, 6, 6, 6], []]); T('expert: off is off', X.newGame({ track: 'canyon', seed: 1 }).less, undefined); }
{ const G = X.newGame({ track: 'canyon', tour: true, humans: 1, seed: 1 }), c = G.cars[0]; X.commitRivals(G); c.gear = 1; c.plan = { gear: 3, cards: ['1', '1', '1'], boost: false }; c.hand.splice(0, 3); const e0 = c.eng; X.startResolve(G); T('tournament: gears stay secret until the turn, two gears are paid at the reveal', [G.tour, c.gear, c.eng === e0], [true, 1, true]); while (G.cars[G.order[G.ri]] !== c) X.resolveNext(G); T('tournament: paid now', [X.resolveNext(G)[0].cost, c.gear], [1, 3]); }

{ const G = X.newGame({ track: 'canyon', garage: 'deal', humans: 0, n: 2, seed: 1 }), c = G.cars[0]; c.gear = 1; c.eng = 0; c.hand = f(43, 46, 42).concat('H'); G.adr = []; const p = X.aiPlan(G, c); T('a computer that can pay for nothing still lays a card', [p.gear, p.cards.length, c.hand.length], [1, 1, 3]); }

/* ---- whole races ---- */
function rndPlan(G, c) { const go = X.gearOpts(c, G), o = go[Math.floor(X.rnd(G) * go.length)], ix = X.shuffle(G, c.hand.map((x, j) => j).filter(j => c.hand[j] !== 'H')).slice(0, o.g), cards = ix.map(j => c.hand[j]); c.hand = c.hand.filter((x, j) => !ix.includes(j)); return { gear: o.g, cards, boost: false }; }
function rndAnswer(G) {   /* a person who taps anything that is offered */
  const p = G.pend, pick = a => a[Math.floor(X.rnd(G) * a.length)]; let r;
  if (p.t === 'value') return X.fullValue(G, pick(p.vals)); if (p.t === 'slip') return X.fullSlip(G, pick([0].concat(p.opts.map(y => y.n)))); if (p.t === 'back') return X.fullBack(G, X.rnd(G) < .5 ? p.cards : []); if (p.t === 'disc') { const ok = G.cars[p.car].hand.map((x, j) => j).filter(j => X.mayThrow(G, G.cars[p.car].hand[j]) && X.rnd(G) < .3); return X.discardChoice(G, p.car, ok.slice(0, X.evFx(G).discmax || 9)); }
  const ok = p.opts.filter(y => y.ok); if (!ok.length && !p.end) throw Error('no way on: ' + J(p)); const y = pick(p.end ? ok.concat({ id: 'end' }) : ok); r = X.fullDo(G, y.id, y.id === 'dig' ? [0] : y.j); if (typeof r === 'string') throw Error(y.id + ' ' + r); return r;
}
function race(o, force) {
  const G = o.ch ? X.seasonRace(o.ch, o) : X.newGame(o); let g = 0, bad = null;
  while (!G.over && !bad && g++ < 9000) {
    if (G.drafting) { if (G.garage.wait) { X.tuneSet(G, G.tune[0], !!(G.rs & 1)); continue; } const ci = X.garageTurn(G); if (G.garage.swap) X.garageSwap(G, ci, null); else X.garagePick(G, ci, X.garageBest(G, G.cars[ci], G.garage.market)); continue; }
    if (force && G.round === 1 && G.phase === 'plan') force(G);
    if (G.phase === 'plan') { X.commitRivals(G); X.needPlans(G).forEach(i => { G.cars[i].plan = o.random ? rndPlan(G, G.cars[i]) : X.aiPlan(G, G.cars[i]); }); X.startResolve(G); continue; }
    try { if (G.pend) o.random ? rndAnswer(G) : X.slipChoice(G, !!(G.rs & 1)); else X.resolveNext(G).forEach(e => { S.ev[e.t] = (S.ev[e.t] || 0) + 1; }); } catch (e) { bad = e.message; }
    const b = X.checkInvariants(G); if (b.length) bad = b[0];
  }
  return { G, bad, stuck: !G.over };
}
function force(id, G) {
  const c = G.cars[0], x = 'u:' + id, old = id[0] === 's' ? null : c.upg[0]; if (c.plan) return;
  if (old) { c.upg[0] = id; [c.hand, c.deck, c.disc].some(a => { const k = a.indexOf(X.UPG[old].hot ? 'H' : 'u:' + old); if (k >= 0) a.splice(k, 1); return k >= 0; }); if (X.UPG[old].hot) c.xh--; }
  else { const from = [G.spon.deck].concat(...G.cars.map(k => [k.hand, k.deck, k.disc])).find(a => a.includes(id) || a.includes(x)); from.splice(from.findIndex(y => y === id || y === x), 1); }
  c.plan = { gear: 1, cards: [x], boost: false };
}
const [sh, of] = (process.argv[3] || '1/1').split('/').map(Number), N = +process.argv[2] || 120, S = { n: 0, bad: [], rounds: {}, ev: {}, leg: 0, legN: 0, rnd: 0, rndW: 0 };
if (sh === 1) Array.from({ length: 18 }, (_, i) => 'g' + (49 + i)).concat('s6', 's7', 's8').forEach((id, i) => { for (let k = 0; k < 3; k++) { const r = race({ track: XT[(i + k) % 6], laps: 1, n: 3, humans: k === 2 ? 1 : 0, random: k === 2, garage: 'all', exp: [1, 2, 3], event: id[0] === 's' ? 'e1' : null, weather: true, road: true, seed: 700 + i * 3 + k }, G => force(id, G)); T(`card ${id} played in game ${k + 1}`, [r.stuck, r.bad], [false, null]); } });
const SETS = [[1], [2], [3], [1, 2], [1, 2, 3]];
for (let i = sh - 1; i < N; i += of) {
  const e = SETS[i % 5], who = i % 2, rnd = i % 6 === 5, o = i % 4 === 3 ? { ch: X.seasonNew({ season: ['own', 3 + e[0], 3 + e[e.length - 1]][(i >> 2) % 3], exp: e, n: 3 + i % 4, humans: who, legends: i % 3, set: 'all', seed: i }) }
    : { track: XT[(i >> 1) % 6], n: 2 + i % 8, humans: who, legends: i % 3 === 0 ? 1 + i % 5 : 0, garage: ['advanced', 'all', 'deal', null][i % 4], weather: i % 3 > 0, road: i % 3 > 0, exp: e, seed: i + 1, diff: ['easy', 'normal', 'hard'][i % 3], laps: i % 5 ? 1 : undefined };
  if (rnd) Object.assign(o, { random: true, humans: 1 }); if (o.ch && rnd) { o.ch.humans = 1; o.ch.rows[0].human = true; }
  for (;;) { const { G, bad, stuck } = race(o); S.n++; if (bad || stuck) { S.bad.push(`${i} ${G.track}: ${bad || 'stuck'}`); break; } (S.rounds[G.track + ' x' + G.laps] = S.rounds[G.track + ' x' + G.laps] || []).push(G.round); if (rnd) { S.rnd++; S.rndW += G.rank[0] === 0 ? 1 : 0; } if (!o.ch) break; X.seasonAward(o.ch, G); if (X.seasonOver(o.ch)) break; }
}
for (let i = sh - 1; i < 40; i += of) { const r = race({ track: XT.concat('canyon', 'moor', 'riviera', 'lagoon')[i % 10], n: 9, humans: 0, exp: [1, 2, 3], garage: 'all', weather: true, road: true, laps: 1, seed: 5000 + i }); S.n++; if (r.bad || r.stuck) S.bad.push(`all boxes ${i}: ${r.bad || 'stuck'}`); }
T('all boxes: whole races with 9 cars and every mix of boxes', S.bad.slice(0, 5), []);
if (N >= 100 && of === 1) T('computer drivers use the new things', ['ice', 'draft', 'gravel', 'slip'].filter(k => !S.ev[k]), []);
const av = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(0);
console.log(`races ${S.n}, broken ${S.bad.length}; random player wins ${S.rndW} of ${S.rnd}; rounds ${Object.keys(S.rounds).sort().map(k => k + ' ' + av(S.rounds[k])).join(', ')}; events ${J(S.ev)}`);
fails.slice(0, 40).forEach(x => console.log('FAIL ' + x)); console.log(`${fails.length ? 'FAIL' : 'PASS'} exp-test: ${done} checks, ${fails.length} failed`); process.exit(fails.length ? 1 : 0);
