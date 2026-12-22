// One test per rule row of the add-on boxes (EXPANSION-RULES.md), the flight and strip tables, and: with every switch off the base game is move for move the same.
//   node boxes-test.js
const T = require('./tlib.js'); const { FA, D } = T; const crypto = require('crypto');
let pass = 0, fail = 0; const failed = [];
const t = (n, f) => { try { f(); pass++; } catch (e) { fail++; failed.push(n + ': ' + e.message); } };
const eq = (a, b, m) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x !== y) throw new Error((m || 'values differ') + ': got ' + x + ' expected ' + y); };
const ok = (c, m) => { if (!c) throw new Error(m || 'not true'); };
const play = (G, rnd, inv) => { let n = 0; while (!G.result && n++ < 900) { const s = FA.pending(G)[0], mv = FA.validMoves(G, s); if (!mv.length) throw new Error('no move'); const m = mv[Math.floor(rnd() * mv.length)], r = FA.performMove(G, m, s); if (!r.ok) throw new Error('refused ' + r.error); if (inv) T.inv(G); } if (!G.result) throw new Error('no end'); return G; };
const lcg = r => () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 4294967296; };
const box = id => FA.BOXES.find(b => b.id === id);
// every mandatory die down, nothing else, both seats out of dice
const close = G => T.finishRound(G);

t('base: 200 random flights end exactly as before the boxes existed', () => {
  const P = ['v', 'sid', 'round', 'phase', 'first', 'turn', 'ready', 'say', 'pl', 'planes', 'coffee', 'rrHand', 'rrTaken', 'dice', 'slots', 'keys', 'pend', 'fl', 'adaptUsed', 'intern', 'internUsed', 'speed', 'landSpeed', 'landBrake', 'result', 'logN', 'log', 'evN', 'used', 'abil', 'names', 'mods'], h = crypto.createHash('sha256'), ids = Object.keys(D.abilities);
  for (let i = 0; i < 200; i++) { const sc = D.scenarios[i % 21], ab = []; for (let k = 0; k < sc.ab; k++) ab.push(ids[(i + 3 * k) % 6]); const G = play(FA.newGame({ scenario: sc.id, seed: 1000 + i, abil: ab }), lcg((Math.imul(i + 1, 2654435761) + 12345) >>> 0)); h.update(JSON.stringify(P.map(k => G[k])) + '\n'); }
  eq(h.digest('hex'), 'aa725149936739f816ee0dd2c72c0375dfb5d0220c15d73c6aca7bebf590e014');
});
t('base: the 21 flights carry no box mark; flight r2 is the corrected printing (fuel + trainee, one plane at the airport)', () => {
  eq(D.scenarios.length, 21); ok(D.scenarios.every(s => !s.box)); const s = FA.scen('r2'); eq(s.mods, ['kero', 'intern']); eq(s.ab, 1); eq(D.tracks['sea-r'].sp[7][0], 1);
});
t('base: two strips compared with the printed ones, space by space', () => {
  eq(D.tracks['pad-g'].sp, [[0, 0, null], [0, 0, null], [1, 0, null], [2, 0, null], [1, 0, null], [3, 0, null], [2, 0, null]]);
  eq(D.tracks['bwr-y'].sp, [[0, 3, null], [1, 0, [-2, -1]], [1, 0, [-1, 0]], [1, 0, [-2, -1]], [1, 0, null]]);
});
t('boxes: unique ids, known airports, modules and strips, both altitude sides by colour, planes within the supply', () => {
  const all = [].concat(D.scenarios, ...FA.BOXES.map(b => b.scenarios)); eq(new Set(all.map(s => s.id)).size, all.length);
  for (const b of FA.BOXES) for (const s of b.scenarios) { eq(s.box, b.id); ok(D.airports[s.ap], s.ap); ok(D.tracks[s.trk], s.trk); ok(s.title && s.text); s.mods.forEach(m => ok(D.mods[m], m)); ok(D.alt[s.alt], s.alt); ok(D.tracks[s.trk].sp.reduce((a, x) => a + x[0], 0) <= 12); for (const x of D.tracks[s.trk].sp) if (x[2]) ok(x[2].every(a => a >= -2 && a <= 2)); }
});

// ---------- x1 ----------
t('x1: 7 airports, 14 flights: 1 green, 5 yellow, 4 red, 4 black', () => {
  const f = box('x1').scenarios; eq(f.length, 14); eq(new Set(f.map(s => s.ap)).size, 7); const c = {}; f.forEach(s => c[s.col] = (c[s.col] || 0) + 1); eq(c, { yellow: 5, black: 4, red: 4, green: 1 }, 'colours');
  eq(['gul-y', 'amb-y', 'mon-y', 'nun-r', 'azu-y', 'bel-g', 'dan-y'].map(k => D.tracks[k].size), [7, 8, 8, 8, 7, 6, 6], 'strip lengths');
});
t('x1: modules and ability cards of every flight', () => {
  eq(box('x1').scenarios.map(s => s.id + ' ' + s.mods.join('+') + ' ' + s.ab + (s.start ? ' ' + s.start : '')), ['x1gy ice 2', 'x1gb kero+ice 1', 'x1ay leak 2', 'x1ab real+leak 1', 'x1my wind+intern 0', 'x1mr kero+wind+intern 0', 'x1nr head+ice 1', 'x1nb head+ice+kero+intern 0', 'x1zy glide+ice 2', 'x1zb glide+ice 1', 'x1bg leak 0', 'x1br kero 1', 'x1dy wind 0', 'x1dr wind 2 5000']);
});
t('x1 head wind: the dial starts at -3 and turns by the axis like the tail wind', () => {
  const G = T.round('x1nr', 5, [4, 5, 1, 1], [3, 5, 1, 1]); eq(FA.windMod(G), -3); const H = T.round('y3', 5, [4, 5, 1, 1], [3, 5, 1, 1]); eq(FA.windMod(H), 3);
  T.put(G, 0, 4, 'ax0'); T.put(G, 1, 3, 'ax1'); T.put(H, 0, 4, 'ax0'); T.put(H, 1, 3, 'ax1'); eq(G.pl.wind, 19); eq(H.pl.wind, 9);
  G.pl.wind = 0; T.put(G, 0, 5, 'en0'); T.put(G, 1, 5, 'en1'); eq(G.speed, 7, '5 + 5 - 3');
});
t('x1 start at 5000: no starting reroll token, one round less, the co-pilot places first', () => {
  const G = T.game('x1dr', 3); eq(FA.altRow(G)[0], 5000); eq(G.rrHand, 0); eq(G.first, 1); eq(D.rounds - G.row0, 6); eq(T.game('x1mr', 3).rrHand, 1);
});
t('x1 engines out: the engine spaces are closed and nobody needs them', () => {
  const G = T.round('x1zy', 5, [3, 3, 2, 2], [2, 2, 2, 2]); ok(!G.keys.includes('en0') && !G.keys.includes('en1')); ok(!T.can(G, 0, 3, 'en0')); ok(FA.checklist(G).every(c => c.k !== 'speed') && FA.checklist(G).some(c => c.k === 'ice'));
});
t('x1 engines out: roll 4 dice, place 3; the last one is set aside by itself', () => {
  const G = T.round('x1zy', 5, [3, 2, 1, 6], [2, 2, 2, 6]); eq(FA.leftDice(G, 0), 3); eq(FA.leftDice(T.round('g1', 1), 0), 4);
  T.put(G, 0, 3, 'ax0'); T.put(G, 1, 2, 'ax1'); T.put(G, 0, 2, 'co0'); T.put(G, 1, 2, 'co1'); eq(G.round, 0); T.put(G, 0, 1, 'lg0'); eq(FA.unusedDice(G, 0).length, 0, 'the pilot is done'); T.put(G, 1, 2, 'fl0'); eq(G.round, 1, 'six dice end the round'); T.inv(G);
});
t('x1 engines out: strip and altitude each move 1 space after every round; tab and planes count for the space left', () => {
  const go = (f, a, b) => { const G = T.round('x1zy', 5); G.planes.fill(0); if (f) f(G); G.slots.ax0 = { s: 0, v: a, k: 'd' }; G.slots.ax1 = { s: 1, v: b, k: 'd' }; G.pl.axis = b - a; close(G); return G; };
  const A = go(null, 3, 2); eq(A.pl.pos, 2); eq(A.round, 1); eq(go(null, 3, 3).result.why, 'corridor'); eq(go(G => G.planes[0] = 1, 3, 2).result.why, 'collision');
});
t('x1 engines out: the plane stands on the airport in the last round and lands without a speed, but only with all four icy columns', () => {
  const end = ice => { const G = T.game('x1zy', 5); T.toRound(G, 6); G.pl.pos = 7; G.planes.fill(0); G.pl.sw.lg = [1, 1, 1]; G.pl.sw.fl = [1, 1, 1, 1]; G.pl.ice = ice; T.roll(G); G.planes.fill(0); close(G); return G.result; };
  const w = end(4); ok(w.win, JSON.stringify(w)); ok(!('speed' in w.checks)); const l = end(3); ok(!l.win); eq(l.checks.ice, false);
});
t('x1: 40 random flights each keep every invariant', () => { for (const s of box('x1').scenarios) for (let i = 0; i < 40; i++) play(FA.newGame({ scenario: s.id, seed: 50 + i, abil: Object.keys(D.abilities).slice(i % 4, i % 4 + s.ab) }), lcg(i * 977 + 5), true); });

// ---------- x2 ----------
t('x2: four flights on base strips with other modules and the red / black altitude side', () => {
  eq(box('x2').scenarios.map(s => [s.id, s.col, s.trk, s.alt, s.mods.join('+'), s.ab, s.start || 0, (s.add || []).join()].join(' ')), ['x2p red pad-g rb ice+intern 1 0 ', 'x2f red fox-g rb  1 5000 1', 'x2c red cas-g rb kero+wind 1 0 1,2', 'x2g black gcx-g rb kero 1 0 ']);
  ok(box('x2').scenarios.every(s => D.scenarios.some(b => b.trk === s.trk)));
});
t('x2: extra planes stand on the named spaces; the base flight on the same strip keeps its own', () => { const n = id => T.game(id, 1).planes; eq(n('x2f')[0], n('g2')[0] + 1 + (T.game('x2f', 1).events.filter(e => e.t === 'traffic' && e.added && e.at === 1).length)); T.game('x2c', 1); eq(D.tracks['cas-g'].sp.slice(0, 2).map(x => x[0]), [0, 0]); const G = T.game('x2c', 1), extra = G.events.filter(e => e.t === 'traffic' && e.added && e.at <= 2).length; eq(G.planes[0] + G.planes[1], 2 + extra); });
t('x2: a start at 5000 feet has no starting reroll token and six rounds', () => { const G = T.game('x2f', 1); eq(FA.altRow(G)[0], 5000); eq(G.rrHand, 0); eq(D.rounds - G.row0, 6); eq(T.game('x2p', 1).rrHand, 1); });
t('x2: 40 random flights each keep every invariant', () => { for (const s of box('x2').scenarios) for (let i = 0; i < 40; i++) play(FA.newGame({ scenario: s.id, seed: 90 + i, abil: ['sync'] }), lcg(i * 977 + 5), true); });

console.log('boxes-test: ' + pass + ' passed, ' + fail + ' failed'); if (fail) { console.log(failed.join('\n')); process.exit(1); }
