// The published advanced rules, one test per rule (sources: rules-notes.md), every new card forced into 3 games, then many whole races and seasons.
// Run: node full-test.js [races] [shard/of]     e.g. node full-test.js 600   or   node full-test.js 600 1/4
const fs = require('fs'), vm = require('vm'), path = require('path');
const X = vm.createContext({ console, Math, Date, JSON });
['data', 'track', 'engine', 'ai'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8'), X, { filename: f }));
const J = JSON.stringify, fails = []; let done = 0;
const T = (name, got, want) => { done++; if (J(got) !== J(want)) fails.push(`${name}: expected ${J(want)} got ${J(got)}`); };
const cnt = (a, x) => a.filter(y => y === x).length, all = c => c.deck.concat(c.disc, c.hand);

/* one human car alone in front, the other far away; hand, deck and discard exactly as given */
function turn(o) {
  const G = X.newGame({ track: o.track || 'canyon', n: o.n || 2, humans: 1, seed: 3, garage: 'deal', event: o.event }), c = G.cars[0];
  G.weather = o.weather || null; G.roads = o.roads ? Object.assign({}, o.roads) : null; if (o.press) G.press = o.press;
  G.cars.forEach((k, i) => { if (i) k.pos = o.other != null ? o.other : 60; }); c.pos = o.pos || 0; c.gear = o.cards.length;
  c.hand = o.hand || []; c.deck = o.deck || Array(12).fill('1'); c.disc = o.disc || []; c.eng = o.eng == null ? 6 : o.eng; c.plan = { gear: c.gear, cards: o.cards.slice(), boost: false };
  G.phase = 'resolve'; G.order = [0, 1]; G.ri = 0; G.adr = o.adr ? [0] : []; const ev = X.resolveNext(G); return { G, c, ev, ids: () => (G.pend && G.pend.opts || []).map(y => y.id) };
}
const f = (...n) => n.map(x => 'u:' + (/^[gs]/.test(x) ? x : 'g' + x));

/* ---- counts ---- */
const reg = X.garageCards('regular'), adv = X.garageCards('advanced');
T('34 regular garage cards', reg.length, 34); T('62 advanced garage cards', adv.length, 62); T('two of each', new Set(reg.concat(adv)).size, 48);
T('12 families', new Set(X.GARAGE.map(g => g[1])).size, 12); T('35 sponsor cards, 7 of 5', [X.SPONSOR.length, X.SPONSOR_COPIES], [5, 7]);
T('6 weathers', Object.keys(X.WEATHERS).length, 6); T('12 road signs', Object.keys(X.ROADS).length * X.ROAD_COPIES, 12); T('10 rival cards', X.LEGEND_CARDS.length, 10); T('10 events', X.EVENTS.length, 10);
T('seasons of 3, 3 and 4', [1, 2, 3].map(s => X.EVENTS.filter(e => e.season === s).length), [3, 3, 4]);
T('season circuits', X.EVENTS.map(e => e.track), ['moor', 'canyon', 'lagoon', 'lagoon', 'moor', 'riviera', 'canyon', 'moor', 'riviera', 'lagoon']);
T('circuit lengths, laps, limits', ['canyon', 'moor', 'riviera', 'lagoon'].map(t => [X.TK[t].N, X.TRACKDEFS[t].laps, X.TK[t].list.map(q => q.limit)]), [[69, 2, [7, 3, 3, 2]], [63, 2, [10, 6, 5, 4, 3]], [60, 2, [5, 2, 4, 3, 4]], [54, 3, [5, 2, 3]]]);
T('corner lines on their published spaces', ['canyon', 'moor', 'riviera', 'lagoon'].map(t => X.TK[t].list.map(q => q.idx)), [[12, 33, 49, 57], [15, 30, 37, 43, 48], [12, 20, 27, 39, 47], [10, 19, 26]]);
T('rival lines on their published spaces', ['canyon', 'moor', 'riviera', 'lagoon'].map(t => X.TK[t].list.map((q, i) => q.idx - X.TRACKDEFS[t].legs[i])), [[2, 27, 43, 52], [2, 21, 30, 37, 43], [4, 15, 20, 33, 40], [2, 14, 20]]);
T('events: sponsor cards at the start, press corners', X.EVENTS.map(e => [e.spon].concat(e.press)), [[2, 0], [1, 1], [1, 2], [2, 1], [1, 2, 4], [1, 2], [3, 0], [1, 1, 3], [1, 3], [0, 0]]);
{ const u = n => { const g = X.GARAGE.find(q => q[0] === n); return [g[1], g[2]]; };   /* the seven that were ours until 22 Dec */
  T('garage 6 15 16 29 32 41 48 as published', [6, 15, 16, 29, 32, 41, 48].map(u), [['body', { sp: 1, calm: 3 }], ['rev', { sp: 2, slip: 2 }], ['rev', { sp: 3, slip: 2 }], ['rev', { plus: 1, slip: 3 }], ['spring', { sp: 2, back: 1, calm: 1 }], ['tyre', { plus: 1, lim: 1, slip: 1, cool: 1 }], ['heat', { hot: 1 }]]); }
T('points', X.CHAMP_PTS, [9, 6, 4, 3, 2, 1]);
X.LEGEND_CARDS.forEach((r, i) => T('rival card ' + (i + 1) + ': six colours, numbers 0 to 3, six different top speeds from 10 to 19', [r.length, r.every(q => q[0] >= 0 && q[0] <= 3 && q[1] >= 10 && q[1] <= 19), new Set(r.map(q => q[1])).size], [6, true, 6]));

/* ---- symbols ---- */
let t = turn({ cards: f(1), deck: ['2', '2', 'H', '3'].concat([]) }); T('flip adds the speed card', [t.c.pl2.speed, t.c.pos], [7, 7]);
t = turn({ cards: f(2), deck: ['4', 'u:g5', '3', '2'] }); T('three flips, other cards are discarded', [t.c.pl2.speed, t.c.disc], [9, ['u:g5']]);
t = turn({ cards: f(8), deck: ['1', '1'] }); T('brakes ask for the speed after the reveal', [t.G.pend.t, t.G.pend.vals, t.c.pos], ['value', [1, 3], 0]); X.fullValue(t.G, 3); T('brakes speed chosen', t.c.pos, 3);
t = turn({ cards: f(43) }); T('pay and scrap must be done', [t.G.pend.end, X.fullDo(t.G, 'end')], [false, 'must']);
X.fullDo(t.G, 'heat'); X.fullDo(t.G, 'scrap'); T('8 speed, 1 heat, 6 scrapped', [t.c.pos, t.c.eng, t.c.disc.length, t.G.pend.end], [8, 5, 7, true]);
t = turn({ cards: f(43), eng: 0, deck: ['1', '1', '4'] }); T('cannot pay: thrown away, a flip instead', [t.c.pos, t.ev[0].cards[0].lost], [4, 1]);
t = turn({ cards: f(11), eng: 0, hand: ['H'] }); T('any order: cool first, then pay', [t.ids().includes('cool'), X.fullDo(t.G, 'heat')], [true, 'heat']); X.fullDo(t.G, 'cool'); T('cooled, now payable', [t.c.eng, typeof X.fullDo(t.G, 'heat')], [1, 'object']);
t = turn({ cards: f(5).concat('X', '1'), hand: ['X', 'X', 'H'] }); T('calm throws stress away', [X.fullDo(t.G, 'calm').length > 0, cnt(t.c.hand, 'X')], [true, 1]);
t = turn({ cards: f(22), disc: ['4', '1', 'u:g5'] }); X.fullDo(t.G, 'dig', [0, 2]); T('salvage two chosen cards into the deck', [t.c.disc, t.c.deck.includes('u:g5'), t.c.deck.includes('4')], [['1'], true, true]);
t = turn({ cards: f(22), disc: ['4', '1'] }); T('salvage no more than two, none twice', [X.fullDo(t.G, 'dig', [0, 0]), X.fullDo(t.G, 'dig', [0, 1, 2])], ['card', 'card']);
t = turn({ cards: ['2'], hand: f(27) }); X.fullDo(t.G, 'now', 0); T('quick pedal from the hand: speed and its cost', [t.c.pos, t.c.pl2.heat, t.c.hand.length], [6, 1, 0]);
t = turn({ cards: f(47).concat('X'), deck: ['1', '1', '1', '1', '1'] }); X.fullDo(t.G, 'gas'); T('full gas: +1 for every flip', t.c.pl2.speed, 4);
t = turn({ cards: f(47), deck: Array(9).fill('1') }); X.fullDo(t.G, 'boost'); T('one boost a turn', X.fullDo(t.G, 'boost'), 'react'); X.fullDo(t.G, 'gas'); T('full gas counts the boost', t.c.pos, 4);
t = turn({ cards: f(34), deck: Array(9).fill('1'), hand: ['X'] }); X.fullDo(t.G, 'end'); T('come-back card asks', t.G.pend.t, 'back'); X.fullBack(t.G, t.G.pend.cards); T('and is in the next hand', t.c.hand.includes('u:g34'), true);
t = turn({ cards: f(37, 36), pos: 28, deck: Array(9).fill('1'), eng: 6 }); X.fullDo(t.G, 'scrap'); X.fullDo(t.G, 'boost'); X.fullDo(t.G, 'end'); T('tyres: no line crossed yet', t.c.pos, 32);
t = turn({ cards: f(46), pos: 31 }); X.fullDo(t.G, 'heat'); X.fullDo(t.G, 'end'); T('wings: limit 3 becomes 6', t.c.eng, 4);
t = turn({ cards: ['1', '1'], adr: true, hand: ['H', 'H'] }); T('last car: +1 speed and +1 cooling (own option), free order', [t.ids().includes('adr'), t.G.pend.opts.find(y => y.id === 'cool').n, t.ids().includes('adrcool')], [true, 1, true]); X.fullDo(t.G, 'adr'); X.fullDo(t.G, 'cool'); X.fullDo(t.G, 'adrcool'); T('both used', [t.c.pos, t.c.eng], [3, 8]);
/* last car's own extra cool-down: a separate option (adrcool), not part of the gear's cool */
t = turn({ cards: ['1'], adr: true, hand: ['H', 'H', 'H', 'H'], eng: 0 }); T('last car in gear 1 with 4 heat: cool 3 and adrcool 1 as separate options', [t.G.pend.opts.find(y => y.id === 'cool').n, t.G.pend.opts.find(y => y.id === 'adrcool').n], [3, 1]);
t = turn({ cards: ['1'], adr: true, hand: ['H', 'H', 'H', 'H'], eng: 0 }); X.fullDo(t.G, 'cool'); T('cool alone: 3 back, adrcool still offered', [t.c.eng, t.ids().includes('adrcool')], [3, true]); T('then adrcool: engine +4', typeof X.fullDo(t.G, 'adrcool') === 'object' && t.c.eng, 4);
t = turn({ cards: ['1'], adr: true, hand: ['H', 'H', 'H', 'H'], eng: 0 }); T('adrcool alone: engine +1, one heat left in hand', [typeof X.fullDo(t.G, 'adrcool'), t.c.eng, cnt(t.c.hand, 'H')], ['object', 1, 3]);
t = turn({ cards: ['1'], adr: true, hand: ['H', 'H', 'H', 'H'], eng: 0 }); T('adrcool then cool: engine +4', [typeof X.fullDo(t.G, 'adrcool'), typeof X.fullDo(t.G, 'cool'), t.c.eng], ['object', 'object', 4]);
t = turn({ cards: ['1'], adr: true, hand: ['H', 'H', 'H', 'H'], eng: 0 }); T('cool then adrcool: engine +4', [typeof X.fullDo(t.G, 'cool'), typeof X.fullDo(t.G, 'adrcool'), t.c.eng], ['object', 'object', 4]);
t = turn({ cards: ['1', '1', '1'], adr: true, hand: ['H', 'H'], eng: 0 }); T('last car in gear 3 with heat: only adrcool among cooling', t.ids().filter(id => id === 'cool' || id === 'adrcool'), ['adrcool']);
/* the inside spot: the car on the inside line is ahead on a shared space; C takes the spot that A left */
{ const G = X.newGame({ track: 'canyon', n: 3, humans: 0, seed: 3, sup: false }), [A, B, C] = G.cars;
  G.cars.forEach(k => { k.hand = []; k.deck = Array(12).fill('1'); k.disc = []; k.eng = 0; k.plan = null; });
  A.pos = 20; A.spot = 0; A.gear = 1; A.plan = { gear: 1, cards: ['4'], boost: false }; B.pos = 20; B.spot = 1; B.gear = 1;
  C.pos = 14; C.spot = undefined; C.gear = 2; C.human = true; C.plan = { gear: 2, cards: ['3', '3'], boost: false };
  G.phase = 'resolve'; G.order = [0, 2]; G.ri = 0; G.adr = [];
  X.resolveNext(G); X.resolveNext(G); const pend = G.pend && G.pend.t; X.fullSlip(G, 0); const rk = X.rankList(G);
  T('A leaves, C arrives on the space: C takes the inside spot, B stays outside, C ahead of B', [pend, C.pos, C.spot, B.spot, rk.indexOf(2) < rk.indexOf(1)], ['slip', 20, 0, 1, true]); }
/* boost and cooling in any order: after a boost the car has moved on, and the reaction goes on only while something is left */
t = turn({ cards: ['1'], hand: ['H', 'H'], eng: 1 }); T('boost first is allowed, then cooling', [t.ids().includes('boost'), t.ids().includes('cool')], [true, true]); X.fullDo(t.G, 'boost');
T('after the boost: moved on, still reacting, cooling offered', [t.c.pos, t.G.pend && t.G.pend.t, t.ids().includes('cool')], [2, 'react', true]); T('then cool: the turn goes on', [typeof X.fullDo(t.G, 'cool'), t.G.ri, t.G.pend], ['object', 1, null]);
t = turn({ cards: ['1'], hand: ['H', 'H'], eng: 1 }); T('cooling first is allowed, then boost', [typeof X.fullDo(t.G, 'cool'), t.ids().includes('boost')], ['object', true]); X.fullDo(t.G, 'boost');
T('after the boost: moved on, turn went on', [t.c.pos, t.G.ri, t.G.pend], [2, 1, null]);
/* ---- slipstream ---- */
t = turn({ cards: f(14), other: 1, deck: Array(9).fill('1') }); X.fullDo(t.G, 'end'); T('slipstream 2 or 4 with +2', t.G.pend.opts.map(y => y.n), [2, 4]); X.fullSlip(t.G, 4); T('moves 4', t.c.pos, 5);
/* ---- weather and road ---- */
const wx = (w, seed) => X.newGame({ track: 'canyon', n: 2, humans: 0, seed: seed || 1, weather: w, garage: 'regular' }).cars[0], sum = c => [c.eng, cnt(all(c), 'X'), cnt(c.disc, 'H')];
const hot = c => c.upg.filter(u => u === 'g17').length;
T('cold snap: 1 heat less', sum(wx('snow')).slice(0, 2), [5, 3]); T('downpour: 1 stress more', sum(wx('storm')).slice(0, 2), [6, 4]); T('fog: 1 heat more', sum(wx('fog'))[0], 7); T('overcast: 1 stress less', sum(wx('cloud'))[1], 2);
T('sun: 3 heat in the discard', sum(wx('sun')), [3, 3, 3]); { const c = wx('rain'); T('drizzle: 3 heat in the deck', [c.eng, cnt(c.deck.concat(c.hand), 'H') - hot(c)], [3, 3]); }
t = turn({ cards: ['4'], pos: 14, roads: { 12: 'sky' }, weather: 'snow', hand: ['H', 'H', 'H', 'H'] }); T('cold snap zone: cool 1 more', t.G.pend.opts.find(y => y.id === 'cool').n, 4);
t = turn({ cards: ['4'], pos: 14, roads: { 12: 'sky' }, weather: 'cloud', hand: ['H', 'H'] }); T('overcast zone: no cooling', t.ids().includes('cool'), false);
t = turn({ cards: ['4'], pos: 14, roads: { 12: 'sky' }, weather: 'fog', other: 18 }); X.fullDo(t.G, 'end'); T('fog zone: no slipstream starts', t.G.pend && t.G.pend.t !== 'slip' || !t.G.pend, true);
t = turn({ cards: ['4'], pos: 14, roads: { 12: 'sky' }, weather: 'sun', other: 18 }); X.fullDo(t.G, 'end'); T('sun zone: slipstream +2', t.G.pend.opts.map(y => y.n), [2, 4]);
t = turn({ cards: ['4'], pos: 14, roads: { 12: 'slip' }, other: 18 }); X.fullDo(t.G, 'end'); T('open straight: slipstream +1', t.G.pend.opts.map(y => y.n), [2, 3]);
t = turn({ cards: ['4'], pos: 14, roads: { 12: 'boost' }, eng: 0 }); X.fullDo(t.G, 'boost'); T('free boost costs nothing', [t.c.eng, t.c.pos], [0, 19]);
t = turn({ cards: ['4'], pos: 7, roads: { 57: 'boost' }, eng: 0 }); T('a sector runs over the start line', t.ids(), ['boost']);
const corner = (road, speed) => { const q = turn({ cards: speed, pos: 31, roads: road ? { 33: road } : null }); while (q.G.pend && q.G.pend.t === 'react') X.fullDo(q.G, 'end'); return 6 - q.c.eng; };
T('corner limit 3 at speed 5: none, higher, lower, oil', [corner(null, ['2', '3']), corner('high', ['2', '3']), corner('low', ['2', '3']), corner('over', ['2', '3'])], [2, 1, 3, 3]); T('oil below the limit costs nothing', corner('over', ['3']), 0);
/* ---- press corner: the booklet's own example: limit 3, sign +1 ---- */
const press = cards => { const q = turn({ cards, pos: 31, roads: { 33: 'high' }, event: 'e7', press: [33] }), n0 = q.c.stats.spon; while (q.G.pend && q.G.pend.t === 'react') { if (typeof X.fullDo(q.G, 'scrap') === 'string') X.fullDo(q.G, 'end'); } return [6 - q.c.eng, q.c.stats.spon - n0]; };
T('press: speed 6 pays 2, gets a card', press(['4', '2']), [2, 1]); T('press: tyres +2, speed 6 pays nothing, gets a card', press(f(36, 37).concat('2', '1')), [0, 1]); T('press: tyres -2, speed 5 pays 3, no card', press(f(38, 39)), [3, 0]);
t = turn({ cards: ['2'], pos: 30, event: 'e7', press: [33], other: 32, eng: 6 }); { const n0 = t.c.stats.spon; X.fullDo(t.G, 'end'); X.fullSlip(t.G, 2); T('press: over the line by slipstream', t.c.stats.spon - n0, 1); }
t = turn({ cards: ['4', '4', '4'], pos: 31, event: 'e7', press: [33], eng: 1 }); { const n0 = t.c.stats.spon; X.fullDo(t.G, 'end'); T('no sponsor after a spin; 2 stress in 3rd gear; gear 1; engine empty', [t.c.stats.spon - n0, t.c.pos, t.c.gear, t.c.eng, cnt(t.c.hand, 'X')], [0, 32, 1, 0, 2]); }
t = turn({ cards: f('s5'), event: 'e1' }); X.fullDo(t.G, 'end'); T('a sponsor card leaves the race when played', [t.G.spon.used.includes('s5'), all(t.c).includes('u:s5')], [true, false]);
/* ---- automated rivals: the booklet's own example: limit 3, line 6 before the corner at 33 ---- */
const rival = (col, pos, card) => { const G = X.newGame({ track: 'canyon', n: 1, humans: 1, legends: 5, seed: 1, sup: false }); G.cars.forEach((c, i) => { c.pos = 60 - i; }); const c = G.cars[col] || G.cars[1]; const L = Object.assign(c, { col, pos, legend: true }); G.leg = { deck: [card], card: null, round: 0 }; G.phase = 'resolve'; G.order = [L.i]; G.ri = 0; X.resolveNext(G); return L.pos; };
T('rivals: green clears it with 5', rival(2, 30, 0), 35); T('rivals: red stays short with 4', rival(0, 27, 0), 31); T('rivals: blue stops on corner space 3', rival(1, 25, 0), 29); T('rivals: yellow drives its top speed 11', rival(3, 19, 0), 30);
{ const G = X.newGame({ track: 'moor', n: 1, humans: 1, legends: 1, seed: 1, sup: false }), L = G.cars[1]; G.cars[0].pos = 0; L.pos = 42; L.col = 5; G.leg = { deck: [0], card: null, round: 0 }; G.phase = 'resolve'; G.order = [1]; G.ri = 0; X.resolveNext(G); T('rivals never cross two corner lines', L.pos, 47); }
{ const G = X.newGame({ track: 'canyon', n: 3, humans: 0, legends: 3, seed: 4 }); T('six cars; rivals count for the last-place bonus but get none', [G.cars.length, (G.cars.forEach((c, i) => { c.pos = 10 - i; }), X.adrenalineFor(G))], [6, []]); }
/* ---- the garage draft ---- */
{ const G = X.newGame({ track: 'canyon', n: 4, humans: 4, garage: 'regular', seed: 5 }), back = G.grid.slice().reverse(), seen = [], m = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { if (!i) m.push(G.garage.market.length); const ci = X.garageTurn(G); seen.push(ci); if (!i && !r) { T('not your turn', X.garagePick(G, (ci + 1) % 4, G.garage.market[0]), 'turn'); T('not on the table', X.garagePick(G, ci, 'g48'), 'pick'); } X.garagePick(G, ci, G.garage.market[0]); }
  T('draft: back to front, front to back, back to front', seen, back.concat(G.grid, back)); T('market: one per driver + 3', m, [7, 7, 7]); T('three cards each, no start cards, hand 7', [G.drafting, G.cars.map(c => c.upg.length), G.cars[0].sup.length, G.cars[0].hand.length], [false, [3, 3, 3, 3], 0, 7]); }
/* ---- season ---- */
{ const ch = X.seasonNew({ season: 1, n: 4, humans: 4, seed: 6 }); let G = X.seasonRace(ch, {}); T('season race: weather, a sign per corner, press, event', [!!G.weather, Object.keys(G.roads).length, G.press, G.event], [true, 5, [15], 'e1']);
  const last = G.grid[3]; for (let i = 0; i < 4; i++) X.garagePick(G, X.garageTurn(G), G.garage.market[0]); T('one pick, then the last on the grid may swap', [G.garage.swap, X.garageTurn(G), G.garage.market.length], [true, last, 3]);
  const a = G.cars[last].upg[0], b = G.garage.market[1]; X.garageSwap(G, last, a, b); T('swapped; leftovers back in the pile', [G.cars[last].upg, G.garage.pile.length, G.garage.pile.includes(a)], [[b], 30, true]);
  T('2 sponsor cards are part of the hand of 7', G.cars.map(c => [c.hand.length, c.hand.filter(x => x[2] === 's').length]), [[7, 2], [7, 2], [7, 2], [7, 2]]);
  G.rank = [2, 0, 1, 3]; X.seasonAward(ch, G); G = X.seasonRace(ch, {}); T('next grid by points, cards and unused sponsors kept', [G.grid, G.cars.map(c => c.upg.length), G.cars[0].spon0.length, G.event], [[2, 0, 1, 3], [1, 1, 1, 1], 2, 'e2']);
  const nx = X.seasonNext(ch, 2, {}); T('new season: one card kept, points start again', [nx.rows.map(r => r.upg.length), nx.rows.map(r => r.pts), nx.rows[2].before, nx.pool.length], [[1, 1, 1, 1], [0, 0, 0, 0], 9, 30]); }
const ev = id => X.newGame({ event: id, garage: 'regular', n: 3, humans: 0, seed: 9 });
T('strike: one lap less', ev('e3').laps, 2); T('bigger engines', ev('e4').cars[0].eng, 7); T('three sponsor cards', ev('e7').cars[0].stats.spon, 3); T('full house: one lap more, hand of 8', [ev('e5').laps, ev('e5').cars[0].hand.length], [3, 8]); T('final show: 1 stress more, no sponsor card', [cnt(all(ev('e10').cars[0]), 'X'), ev('e10').cars[0].stats.spon], [4, 0]); { const c = ev('e9').cars[0]; T('safety: 2 heat, 1 stress less, hand 6', [c.eng, cnt(all(c), 'X'), c.hand.length], [4, 2, 6]); }

/* ---- event rules during a race ---- */
const spon = q => { const n0 = q.c.stats.spon; while (q.G.pend && ['react', 'slip'].includes(q.G.pend.t)) q.G.pend.t === 'slip' ? X.fullSlip(q.G, 0) : X.fullDo(q.G, 'end'); return q.c.stats.spon - n0; };
{ const go = (...cards) => spon(turn({ cards, pos: 14, event: 'e2', deck: Array(30).fill('1') })); T('record: speed 15 gets a card, 14 does not', [go('4', '4', '4', '3'), go('4', '4', '4', '2')], [1, 0]);
  const q = turn({ cards: ['4', '4', '4', '3'], pos: 14, event: 'e2', deck: Array(30).fill('1') }); spon(q); q.G.pend = null; q.G.phase = 'resolve'; q.G.ri = 0; q.c.pos = 14; q.c.gear = 4; q.c.eng = 6; q.c.plan = { gear: 4, cards: ['4', '4', '4', '3'], boost: false }; X.resolveNext(q.G); T('record: every time, not only the first', spon(q), 1); }
{ const go = (n, cards) => { const G = X.newGame({ event: 'e8', garage: 'deal', n: 5, humans: 1, seed: 3 }), c = G.cars[0]; G.roads = G.weather = null; G.cars.forEach((k, i) => { k.pos = i && i <= n ? 2 + (i >> 1) : 50; }); c.pos = 0; c.hand = []; c.deck = Array(20).fill('1'); c.disc = []; c.eng = 6; c.gear = cards.length; c.plan = { gear: cards.length, cards, boost: false }; G.phase = 'resolve'; G.order = [0]; G.ri = 0; G.adr = []; X.resolveNext(G); return spon({ G, c }); };
  T('radio: passing 3 cars gets a card, 2 does not, stopping among them does not', [go(3, ['4', '4']), go(2, ['4', '4']), go(3, ['3'])], [1, 0, 0]); }
{ const q = turn({ cards: ['4', '4', '4'], pos: 5, track: 'lagoon', event: 'e10', n: 3, eng: 0 }); X.fullDo(q.G, 'end'); const { G, c } = q;   /* speed 12 in a 5 corner, engine empty */
  T('final show: a spin ends the race: off the track, no question left, last place', [!!c.out, c.fin, X.gone(G, c), G.pend, X.rankList(G)[2]], [true, 1, true, null, 0]);
  const ch = X.seasonNew({ season: 3, n: 3, humans: 1, seed: 2 }); ch.race = 3; const R = X.seasonRace(ch, {}); R.cars[0].out = 1; R.rank = [1, 2, 0]; X.seasonAward(ch, R); T('final show: 0 points', ch.rows.map(r => r.pts), [0, 9, 6]); }
{ const ch = X.seasonNew({ season: 2, n: 4, humans: 4, seed: 2 }); ch.race = 2; const R = X.seasonRace(ch, {}); R.rank = [0, 1, 2, 3]; X.seasonAward(ch, R); T('jury: 1 point more for the first three', ch.rows.map(r => r.pts), [10, 7, 5, 3]); }
{ const ch = X.seasonNew({ season: 2, n: 3, humans: 1, seed: 2 }); ch.pool = ch.pool.concat('g48', 'g41'); ch.rows[0].upg = ['g48', 'g15']; ch.race = 1; const G = X.seasonRace(JSON.parse(J(ch)), {}); while (G.drafting) G.garage.swap ? X.garageSwap(G, X.garageTurn(G), null) : X.garagePick(G, X.garageTurn(G), G.garage.market[0]); T('a season saved before 22 Dec still races', X.checkInvariants(G), []); }

/* ---- whole races ---- */
function race(o, force) {
  const G = o.ch ? X.seasonRace(o.ch, o) : X.newGame(o); let g = 0, bad = null;
  while (!G.over && !bad && g++ < 6000) {
    if (G.drafting) { const ci = X.garageTurn(G); if (G.garage.swap) X.garageSwap(G, ci, null); else X.garagePick(G, ci, X.garageBest(G, G.cars[ci], G.garage.market)); continue; }
    if (force && g < 3) force(G);
    if (G.phase === 'plan') { X.commitRivals(G); X.needPlans(G).forEach(i => { G.cars[i].plan = o.random ? rndPlan(G, G.cars[i]) : X.aiPlan(G, G.cars[i]); }); X.startResolve(G); continue; }
    if (G.pend) X.slipChoice(G, !!(G.rs & 1)); else X.resolveNext(G);
    const b = X.checkInvariants(G); if (b.length) bad = b[0];
  }
  return { G, bad, stuck: !G.over };
}
function rndPlan(G, c) { const go = X.gearOpts(c).filter(q => q.cost <= c.eng), o = go[Math.floor(X.rnd(G) * go.length)], idx = X.shuffle(G, c.hand.map((x, j) => j).filter(j => c.hand[j] !== 'H')).slice(0, o.g), cards = idx.map(j => c.hand[j]); c.hand = c.hand.filter((x, j) => !idx.includes(j)); return { gear: o.g, cards, boost: false }; }
const [sh, of] = (process.argv[3] || '1/1').split('/').map(Number), N = +process.argv[2] || 120, S = { n: 0, stuck: 0, bad: [], rounds: {}, human: 0, humanN: 0, legend: 0, legendN: 0, spins: 0, spon: 0, turns: 0, used: {} };
/* every kind of card in 3 games: swapped for one of car 0's own cards before the start, then played in its first turn. The checks of every card count stay on */
function force(id, G) {
  const c = G.cars[0], x = 'u:' + id, old = id[0] === 's' ? null : c.upg[0]; if (G.round > 1 || c.plan) return;
  if (old) { c.upg[0] = id; [c.hand, c.deck, c.disc].some(a => { const k = a.indexOf(X.UPG[old].hot ? 'H' : 'u:' + old); if (k >= 0) a.splice(k, 1); return k >= 0; }); if (X.UPG[old].hot) c.xh--; }
  else if (!c.hand.includes(x)) { const d = G.spon.deck, k = d.indexOf(id); if (k >= 0) d.splice(k, 1); else { const o = G.cars.find(q => all(q).includes(x)); [o.hand, o.deck, o.disc].some(a => { const w = a.indexOf(x); if (w >= 0) a.splice(w, 1); return w >= 0; }); } } else c.hand.splice(c.hand.indexOf(x), 1);
  c.plan = { gear: 1, cards: [x], boost: false };
}
if (sh === 1) X.GARAGE.map(q => 'g' + q[0]).filter(id => !X.UPG[id].hot).concat(X.SPONSOR.map(q => q[0])).forEach((id, i) => { for (let k = 0; k < 3; k++) {
  const r = race({ track: ['canyon', 'moor', 'riviera', 'lagoon'][(i + k) % 4], laps: 1, n: 3, humans: k === 2 ? 1 : 0, garage: 'all', event: id[0] === 's' ? 'e1' : null, weather: true, road: true, seed: 900 + i * 3 + k }, G => force(id, G));
  T(`card ${id} played in game ${k + 1}`, [r.stuck, r.bad], [false, null]); } });
for (let i = sh - 1; i < N; i += of) {
  const trk = ['canyon', 'moor', 'riviera', 'lagoon'][i % 4], leg = i % 3 === 0 ? 1 + i % 4 : 0, n = 2 + (i >> 2) % 3, who = i % 2;
  const rndSeat = i % 10 === 5, o = i % 5 === 4 ? { ch: X.seasonNew({ season: [1, 2, 3, 'own'][i % 4], n: 3 + i % 2, humans: who, legends: i % 3, set: 'all', seed: i }), diff: 'normal' } : { track: trk, n, humans: who, legends: leg, garage: ['regular', 'all', 'deal', null][i % 4], weather: i % 3 > 0, road: i % 2 > 0, seed: i + 1, diff: ['easy', 'normal', 'hard'][i % 3], laps: i % 7 === 0 ? 1 : undefined };
  if (!o.ch && !o.garage && !o.weather && !o.road && !o.legends) o.weather = true;
  if (rndSeat) Object.assign(o, { random: true, humans: 1, diff: 'normal' });   /* a player who taps anything */
  for (;;) {
    const { G, bad, stuck } = race(o); S.n++; if (stuck && !bad) S.stuck++; if (bad) S.bad.push(i + ': ' + bad); if (bad || stuck) break;
    const key = o.ch ? 'season' : G.track + ' ' + G.laps + ' laps'; (S.rounds[key] = S.rounds[key] || []).push(G.round);
    if (o.random) { S.rnd = (S.rnd || 0) + 1; S.rndW = (S.rndW || 0) + (G.rank[0] === 0 ? 1 : 0); }
    if (who && !o.random) { S.humanN += 1 / G.cars.length; S.human += G.rank[0] === 0 ? 1 : 0; } if (G.leg) { S.legendN += G.cars.filter(c => c.legend).length / G.cars.length; S.legend += G.cars[G.rank[0]].legend ? 1 : 0; }
    G.cars.forEach(c => { S.spins += c.stats.spins; S.spon += c.stats.spon; S.turns += G.round; });
    if (!o.ch) break; X.seasonAward(o.ch, G); if (X.seasonOver(o.ch)) break;
  }
}
const av = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
console.log(`races ${S.n} stuck ${S.stuck} invariant-fails ${S.bad.length}${S.bad.length ? ' first: ' + S.bad[0] : ''}; rounds ` + Object.keys(S.rounds).sort().map(k => `${k} ${av(S.rounds[k])} (${Math.min(...S.rounds[k])}-${Math.max(...S.rounds[k])})`).join(', '));
console.log(`automated rivals win ${S.legend} (fair share ${S.legendN.toFixed(0)}); seat 0 wins ${S.human} (fair share ${S.humanN.toFixed(0)}); random player wins ${S.rndW || 0} of ${S.rnd || 0}; spins per 100 car-rounds ${(100 * S.spins / S.turns).toFixed(1)}`);
fails.slice(0, 40).forEach(x => console.log('FAIL ' + x)); const ok = !fails.length && !S.stuck && !S.bad.length; console.log(`${ok ? 'PASS' : 'FAIL'} full-test: ${done} checks, ${fails.length} failed`); process.exit(ok ? 0 : 1);
