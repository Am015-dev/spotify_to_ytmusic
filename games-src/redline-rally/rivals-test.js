// Box 4, the rivals (EXPANSION-RULES.md): one check per rule, then whole races and seasons at every level.
// node rivals-test.js [races per level, 40]      WIN=1 also counts who wins
const fs = require('fs'), vm = require('vm'), path = require('path'), X = vm.createContext({ console, Math, Date, JSON });
['data', 'exp-data', 'track', 'engine', 'ai'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8'), X, { filename: f }));
const J = JSON.stringify, fails = []; let done = 0; const T = (name, got, want) => { done++; if (J(got) !== J(want)) fails.push(`${name}: expected ${J(want)} got ${J(got)}`); };
const R = X.RIVAL_ROWS, st = X.RIVAL_STARS;

/* the things in the box */
T('12 rows of 12 colours', [R.length, R.every(r => r.length === 12), X.COLS.length], [12, true, 12]);
T('every colour has every number 9 to 20 once', R[0].map((_, c) => R.map(r => r[c]).sort((a, b) => a - b).join()).every(x => x === '9,10,11,12,13,14,15,16,17,18,19,20'), true);
T('every row has every number once', R.every(r => new Set(r).size === 12), true);
T('stars on a row: green 2, yellow 4, red 6', st.map(s => s.length), [2, 4, 6]);
const ab = Array.from({ length: 36 }, (_, k) => X.abilityCard(k)), cnt = (a, f) => a.reduce((m, x) => (m[f(x)] = (m[f(x)] || 0) + 1, m), {});
T('star abilities 12 each', cnt(ab, x => x[0]), { throttle: 12, draft: 12, slip: 12 }); T('seven arch abilities, 5 or 6 each', Object.values(cnt(ab, x => x[1])).sort(), [5, 5, 5, 5, 5, 5, 6]);
T('the six pairs seen in photos', ['throttle,throttle', 'throttle,speed2', 'throttle,nimble', 'throttle,slip', 'draft,impede', 'draft,reckless'].every(p => ab.some(x => x.join() === p)), true);
T('sponsor cards', ['s9', 's10', 's11'].map(k => { const u = X.UPG[k]; return [u.sp, u.now || 0, u.dig || 0, u.lim, u.once]; }), [[2, 1, 0, 0, 1], [4, 0, 2, 0, 1], [7, 0, 0, -1, 1]]);
const mk = o => X.newGame(Object.assign({ track: 'moor', n: 1, legends: 4, exp: [4], rlvl: 2, seed: 7 }, o));
T('packs of the six levels', [1, 2, 3, 4, 5, 6].map(l => { const g = mk({ rlvl: l }); return [g.leg.deck.length, Object.keys(cnt(g.leg.deck, x => Math.floor(x / 12))).join('')]; }), [[12, '0'], [12, '0'], [24, '01'], [12, '1'], [24, '12'], [12, '2']]);
T('up to 12 cars, 12 colours', (g => [g.cars.length, new Set(g.cars.map(c => c.col)).size])(mk({ legends: 11 })), [12, 12]); T('without the box at most 5 of them', mk({ legends: 11, exp: [1, 2, 3] }).cars.length, 6);
T('9 drivers and 3 rivals with all boxes', (g => [g.cars.filter(c => !c.legend).length, g.cars.length, new Set(g.cars.map(c => c.col)).size])(mk({ n: 9, legends: 3, exp: [1, 2, 3, 4] })), [9, 12, 12]);
const sea = X.seasonNew({ season: 1, n: 2, legends: 3, exp: [4], rlvl: 3, arch: true, seed: 5 }), sg = X.seasonRace(sea);
T('21 sponsor cards more in a season', [sg.spon.deck.concat(...sg.cars.map(c => c.deck.concat(c.hand).map(X.upgId))).filter(x => /^s(9|10|11)$/.test(x)).length <= 21, X.SPONSOR.filter(q => q[4] === 4).length * X.SPONSOR_COPIES], [true, 21]);

/* one rival's move from an exact place. Moor: corner lines and rival lines from the data */
const tk = X.TK.moor, D = X.TRACKDEFS.moor, L0 = tk.list[0], line0 = L0.idx - D.legs[0];
function move(o) {   /* top = number of the car's colour; others = places [pos, flags] of the other cars */
  const G = mk({ n: 1, legends: 4, rlvl: o.lvl || 6, weather: o.weather, arch: true, event: o.event }), c = G.cars[1], g = G.leg; g.round = G.round; g.arch = o.arch ? [1] : []; g.ab = null; G.laps = 3; if (o.roads) G.roads = o.roads;
  const r = R.findIndex(x => x[c.col] === o.top); g.card = r + 12 * (o.pack == null ? 0 : o.pack);
  if (o.ab) { const k = ab.findIndex(x => (!o.ab[0] || x[0] === o.ab[0]) && (!o.ab[1] || x[1] === o.ab[1])); if (k < 0) throw Error('no card ' + o.ab); g.ab = k; }
  G.cars.forEach((k, i) => { if (i !== 1) { const q = (o.others || [])[i > 1 ? i - 1 : 0]; k.pos = q ? q[0] : 400 + i * 5; k.spot = q && q[1] && q[1].spot || 0; if (q) Object.assign(k, q[1]); } }); c.pos = o.pos;
  G.phase = 'resolve'; G.order = [1, 0, 2, 3, 4]; G.ri = 0; G.adr = o.last ? [1] : []; const ev = X.resolveNext(G); return { G, c, ev, d: c.pos - o.pos, ids: ev.filter(e => e.t === 'abil').map(e => e.id), has: t => ev.filter(e => e.t === t) };
}
const A = line0 - 11, C = line0, lim = L0.limit;   /* A = well before the line, C = on it: the corner counts */
T('before the line: its number', move({ pos: A, top: 10 }).d, Math.min(10, L0.idx - 1 - A)); T('corner number follows from the top speed', [10, 12, 16, 20].map(t => move({ pos: C, top: t }).c.pos - C - lim), [0, 1, 2, 3]);
T('up to the corner: the place with its number', [12, 16, 20].map(t => L0.idx - 1 - move({ pos: line0 - 1, top: t }).c.pos), [1, 2, 3]);
T('level 1: a star does nothing', move({ lvl: 1, pos: C, top: 11, ab: ['throttle', 'throttle'] }).d, lim + 1); T('green pack: a star on 11, none on 13', [11, 13].map(t => move({ pos: C, top: t, ab: ['throttle', 'throttle'] }).d), [lim + 2, lim + 1]);
T('yellow pack: a star on 13', move({ pos: C, top: 13, pack: 1, ab: ['throttle', 'throttle'] }).d, lim + 2);
T('last car: 1 further', move({ pos: C, top: 10, last: 1 }).d, lim + 1); T('last car: can be blocked', move({ pos: C, top: 10, last: 1, others: [[C + lim + 1, {}], [C + lim + 1, { spot: 1 }]] }).d, lim);
T('throttle: 20, not over the corner', [move({ pos: line0 - 1, top: 11, ab: ['throttle'] }).c.pos, move({ pos: line0 - 1, top: 11, ab: ['throttle'] }).ids], [L0.idx - 1, ['throttle']]);
T('throttle used up to the corner: no single step', move({ pos: line0 - 1, top: 11, ab: ['throttle'] }).has('step').length, 0);
const drf = n => move({ pos: C, top: 11, ab: ['draft', 'impede'], others: [[C + lim + 1 + n, {}]] });
T('draft: 1 to 3 further, to right behind a car', [2, 3, 4, 5].map(n => drf(n).d - lim - 1), [1, 2, 3, 1]);
T('draft: nobody there: 1 further', drf(9).d, lim + 2);
T('arch-rival: speed 2 higher in a corner', [move({ pos: C, top: 10, arch: 1, ab: ['throttle', 'speed2'] }).d, move({ pos: C, top: 10, ab: ['throttle', 'speed2'] }).d], [lim + 2, lim]);
T('same ability twice counts once', move({ pos: C, top: 11, arch: 1, ab: ['throttle', 'throttle'] }).d, lim + 2);
T('a lost star and the arch ability together', move({ pos: C, top: 11, arch: 1, ab: ['throttle', 'speed2'] }).d, lim + 1 + 2 + 1);
const end = C + lim + 1;
T('slipstream: 2 further beside or behind a car', [0, 1].map(n => move({ pos: C, top: 11, ab: ['slip'], others: [[end + n, {}]] }).d), [lim + 3, lim + 3]); T('slipstream: nobody there: 1 further', move({ pos: C, top: 11, ab: ['slip'] }).d, lim + 2);
T('slipstream: a full space stops it', move({ pos: C, top: 11, ab: ['slip'], others: [[end + 1, {}], [end + 2, {}], [end + 2, { spot: 1 }]] }).d, lim + 2);
const imp = move({ pos: C, top: 10, arch: 1, ab: ['draft', 'impede'] }); T('impede: stands across, the space is full', [imp.c.across, X.occ(imp.G, imp.c.pos), imp.ids], [true, 2, ['impede']]);
T('impede: no slipstream from right behind', move({ pos: C, top: 11, ab: ['slip'], others: [[end + 1, { across: true }]] }).has('slip').length, 0);
T('impede: with one spot free it takes that one', (q => [q.d, q.c.across])(move({ pos: C, top: 10, arch: 1, ab: ['draft', 'impede'], others: [[C + lim, {}]] })), [lim, true]);
const full = [[C + lim, {}], [C + lim, { spot: 1 }]], nim = move({ pos: C, top: 10, arch: 1, ab: ['throttle', 'nimble'], others: full });
T('nimble: beside the road on a full space, and first in the next round', [nim.d, nim.c.side, X.rankList(nim.G).filter(i => nim.G.cars[i].pos === C + lim)[0], X.checkInvariants(nim.G)], [lim, 1, 1, []]); T('without it: one space behind', move({ pos: C, top: 10, others: full }).d, lim - 1);
T('nimble: the later one leaves first', move({ pos: C, top: 10, arch: 1, ab: ['throttle', 'nimble'], others: full.concat([[C + lim, { side: 1 }]]) }).c.side, 2);
T('nimble: one spot free: the inside one, the other moves over', (q => [q.c.spot, q.c.side, q.G.cars[0].spot])(move({ pos: C, top: 10, arch: 1, ab: ['throttle', 'nimble'], others: [[C + lim, {}]] })), [0, 0, 1]);
/* reckless needs two corners close together: Cactus Bend, exit pair at 50 and 51 */
{ const at = (arch, top) => { const G = mk({ track: 'cactus', exp: [1, 4], legends: 4, rlvl: 6 }), c = G.cars[1], g = G.leg, k = ab.findIndex(x => x[1] === 'reckless'), l = X.TK.cactus.list; g.round = G.round; g.ab = k; g.arch = arch ? [1] : []; g.card = R.findIndex(x => x[c.col] === top); G.cars.forEach((q, i) => { q.pos = 400 + i * 5; }); c.pos = l[3].idx - 1; G.phase = 'resolve'; G.order = [1]; G.ri = 0; G.adr = []; delete X.TRACKDEFS.cactus.aggr[c.pos]; X.TRACKDEFS.cactus.aggr = {}; X.resolveNext(G); return c.pos; };
  const L = X.TK.cactus.list; T('limit 4 corner with number 3 reaches space ' + (L[3].idx - 1 + 7), [at(0, 20), at(1, 20)], [L[4].idx - 1, L[3].idx - 1 + 7].map(x => Math.min(x, L[3].idx - 1 + 7))); }
T('arch-rivals of a race: the two in front on the grid', (g => [g.leg.arch, g.grid.filter(i => g.cars[i].legend).slice(0, 2)])(mk({ arch: true })).map(J).filter((x, i, a) => a.indexOf(x) === i).length, 1); T('no arch-rivals at level 1', mk({ rlvl: 1, arch: true }).leg.arch, []); T('off: none', mk({}).leg.arch, []);
T('arch-rivals of a season: none in race 1', sg.leg.arch, []); sea.race = 1; sea.rows[3].pts = 9; sea.rows[2].pts = 6; sea.rows[0].pts = 4; T('then the two with the most points', X.seasonRace(sea).leg.arch, [3, 2]);
T('the level goes on into the next season', (s => [s.rlvl, s.arch])(X.seasonNext(sea, 2)), [3, true]);

T('softer drivers (ours): top speed 2 lower a step, corner number 1 lower; Hard is as printed', [0, 2, 3].map(s => { const G = mk({ soft: s }); G.leg.card = 0; const r = X.rivalOn(G, 4); return [r.top, r.c, r.star]; }), [[14, 1, false], [10, 0, false], [8, 0, false]]); T('no softening without the box', mk({ exp: [], soft: 2 }).soft, 0);

/* whole races: o.hint = the driver of car 0: 'pro' the hint, 'random' */
const N = +process.argv[2] || 40, TR = ['canyon', 'moor', 'riviera', 'lagoon', 'storm', 'cactus', 'pass', 'dune', 'ochre', 'wood'], seen = {};
function race(o, who) {
  const G = X.newGame(o), c = G.cars[0]; let i = 0, bad = ''; c.lvl = 'pro'; const rnd = () => X.rnd(G), rd = () => { const m = X.validMoves(G, 0), pl = m[Math.floor(rnd() * m.length)], ok = c.hand.map((x, j) => x === 'H' ? -1 : j).filter(j => j >= 0); ok.sort(() => rnd() - .5); X.submitPlan(G, 0, { gear: pl.gear, boost: pl.boost, idx: ok.slice(0, pl.n) }); };
  while (!G.over && i++ < 9000 && !bad) { if (G.phase === 'plan') { if (who === 'random' && !c.fin) { if (!c.plan) rd(); } X.startResolve(G); } X.resolveNext(G).forEach(e => { seen[e.t] = (seen[e.t] || 0) + 1; if (e.t === 'abil') seen[e.id] = (seen[e.id] || 0) + 1; }); if (G.pend) X.slipChoice(G, true); bad = X.checkInvariants(G).join(); }
  if (!G.over) bad = bad || 'stuck'; return { G, bad };
}
const win = {}, play = who => { let b = 0; for (let l = 1; l <= 6; l++) for (let k = 0; k < N; k++) { const nl = [1, 3, 5, 11][k % 4], q = race({ track: TR[k % 10], n: 1 + k % 2, humans: 0, legends: nl, exp: [1, 2, 3, 4], rlvl: l, arch: k % 3 > 0, garage: k % 2 ? 'regular' : undefined, weather: k % 2 > 0, road: k % 2 > 0, laps: 1 + k % 2, seed: 1000 * l + k }, who); if (q.bad) { b++; if (b < 4) fails.push(`race level ${l} no ${k}: ${q.bad}`); } } return b; };
T(6 * N + ' whole races, none stuck, table right after every step', play('pro'), 0); T('and with random moves', play('random'), 0);
for (const s of [1, 2, 3, 4, 'own']) { const ch = X.seasonNew({ season: s, n: 2, humans: 0, legends: 5, exp: [1, 2, 3, 4], rlvl: 5, arch: true, seed: 3 }); while (!X.seasonOver(ch)) { const G = X.seasonRace(ch); let i = 0; while (!G.over && i++ < 9000) { if (G.phase === 'plan') X.startResolve(G); X.resolveNext(G); if (G.pend) X.slipChoice(G, true); } T('season ' + s + ' race ' + ch.race, [G.over, X.checkInvariants(G)], [true, []]); X.seasonAward(ch, G); } }
['throttle', 'speed2', 'reckless', 'impede', 'nimble', 'step', 'draft', 'slip'].forEach(k => T('seen in the races: ' + k, seen[k] > 20, true));
if (process.env.WIN) for (const nl of [1, 3, 5]) { console.log((nl + 1) + ' cars, share of wins: ' + ['random', 'pro'].map(who => who + ' ' + [0, 1, 2, 3, 4, 5, 6].map(l => { let w = 0; for (let k = 0; k < 40; k++) { const q = race({ track: TR[k % 4], n: 1, humans: 0, legends: nl, legTop: 1, exp: l ? [4] : [], rlvl: l, soft: +process.env.SOFT || 0, arch: l > 1, garage: 'regular', weather: true, road: true, seed: 77 * k + 5 }, who); w += q.G.rank[0] === 0; } return (l ? 'L' + l : 'base cards') + ' ' + Math.round(w / .4) + '%'; }).join(', ')).join(' | ')); }
console.log('events ' + J(seen)); fails.forEach(f => console.log('FAIL ' + f)); console.log((fails.length ? 'FAIL' : 'PASS') + ' rivals-test: ' + done + ' checks, ' + fails.length + ' failed'); process.exit(fails.length ? 1 : 0);
