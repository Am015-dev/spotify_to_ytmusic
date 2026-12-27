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

// ---------- x3 ----------
const X = (id, seed, p, c, o) => T.round(id, seed === undefined ? 5 : seed, p, c, o), at = (G, r) => { T.toRound(G, r); return G; };
// a flight of x3 at round r (0 = first), dice rolled, hands set
const wx = (id, r, p, c) => { const G = at(T.game(id, 5), r); T.roll(G); if (p) p.forEach((v, i) => G.dice[0][i].v = v); if (c) c.forEach((v, i) => G.dice[1][i].v = v); G.turn = 0; return G; };
const open = (G, id) => { const a = G.alarm; a.down = a.down.filter(x => x !== id); if (!a.up.includes(id)) a.up.push(id); return G; };
const fresh = (id, alarm) => { const G = X(id, 5, [4, 5, 6, 1], [2, 3, 5, 1]); G.alarm.down = G.alarm.down.concat(G.alarm.up); G.alarm.up = []; return alarm === undefined ? G : open(G, alarm); };

t('x3: 20 flights on 10 airports: green 3, yellow 6, red 6, black 5; modules, tracks, abilities, late starts', () => {
  const f = box('x3').scenarios, c = {}; f.forEach(s => c[s.col] = (c[s.col] || 0) + 1); eq(c, { green: 3, yellow: 6, red: 6, black: 5 }); eq(new Set(f.map(s => s.ap)).size, 10);
  eq(f.map(s => [s.id, s.alt, s.mods.join('+') || '-', s.ab, s.start || '', s.penguin ? 'P' : ''].join(' ').trim()), ['x3fg B kero 1', 'x3cg gy alarm 1', 'x3jg A - 1', 'x3dy gy - 2', 'x3zy gy glide+ice 2', 'x3wy gy belly+alarm+kero 1', 'x3oy B intern 0 5000', 'x3ay A leak 2', 'x3sy gy intern 1 5000', 'x3or D kero+intern 0 5000', 'x3cr C alarm 2', 'x3wr rb belly+alarm+kero+wind 1', 'x3ar C leak+real 1', 'x3nr rb head+ice 1  P', 'x3jr C wind 1', 'x3fb D alarm+wind+intern 0', 'x3sb rb kero+real 1 5000', 'x3zb rb glide+ice 1', 'x3db rb alarm 2', 'x3nb rb kero+head+ice+intern 0  P']);
});
// ---------- every strip side and altitude track against content/<box>.json (read from the pictures) ----------
const C = id => require('../content/' + id + '.json');
for (const id of ['base', 'x1', 'x3']) for (const s of C(id).strips) t('strip ' + id + ' ' + s.side + ': planes (sum and place), dice, turns, signs', () => {
  const sp = D.tracks[s.track].sp, str = f => sp.map(f).join(''), n = c => (x => (x[3] || '').split(c).length - 1);
  eq(sp.length, s.planes.length, 'spaces'); eq(sp.reduce((a, x) => a + x[0], 0), [...s.planes].reduce((a, c) => a + +c, 0), 'sum of planes'); eq(str(x => x[0]), s.planes, 'planes'); eq(str(x => x[1]), s.dice, 'dice');
  eq(Object.fromEntries(sp.map((x, i) => [i + 1, x[2]]).filter(x => x[1])), s.turns, 'turns'); eq(str(n('a')), s.bells || s.planes.replace(/./g, '0'), 'bells'); eq(str(n('t')), s.trust || s.planes.replace(/./g, '0'), 'total trust');
});
t('content: a table for every strip a flight uses', () => { for (const [id, list] of [['base', D.scenarios], ['x1', box('x1').scenarios], ['x2', box('x2').scenarios], ['x3', box('x3').scenarios]]) { const have = C(id === 'x2' ? 'base' : id).strips.map(s => s.track); eq(list.map(s => s.trk).filter(k => !have.includes(k)), [], id); } });
t('x3: altitude tracks A to D as printed', () => { for (const [k, v] of Object.entries(C('x3').altitude)) eq(D.alt[k].map(r => r[0] + (r[3] ? ' ' + r[3] : '') + (r[2] ? ' reroll' : '')).join('; '), v.rows, k); });
t('content: every flight card as printed (colour, modules, ability cards, altitude side, late start, extra planes, strip)', () => {
  for (const [id, list] of [['base', D.scenarios], ['x1', box('x1').scenarios], ['x2', box('x2').scenarios], ['x3', box('x3').scenarios]]) {
    eq(C(id).flights.map(f => f.key), list.map(s => s.id), id);
    for (const f of C(id).flights) { const s = FA.scen(f.key), m = a => a.slice().sort();
      eq([s.col, m(s.mods), s.ab, s.alt, s.start || 0, s.add || []], [f.level, m(f.modules), f.abilities, f.altitude || (/green|yellow/.test(f.level) ? 'gy' : 'rb'), f.start || 0, f.add || []], f.key); if (f.strip) eq(s.trk, f.strip, f.key); }
  }
});
t('content: ability cards, control panel and module boards as printed', () => {
  const c = C('base'), P = c.panel, B = c.boards;
  eq(c.abilities.map(a => a.key), Object.keys(D.abilities));
  eq([D.gear, D.flaps, D.brakes], [P.spaces.gear, P.spaces.flaps, P.spaces.brakes]);
  const G = T.game('g1', 1); eq(G.keys.filter(k => /^ra/.test(k)).map(k => FA.SLOT[k].s), [0, 1, 1]); eq(G.keys.filter(k => /^co/.test(k)).map(k => FA.SLOT[k].s), [null, null, null]);
  eq([D.coffeeMax, G.pl.aeroB, G.pl.aeroO], [P.spaces.coffee_tokens, P.speed_gauge.blue_marker_starts_after, P.speed_gauge.orange_marker_starts_after]);
  eq(D.windMod.map((v, i) => D.windMod[(D.windStart + i) % 20]), B.wind_dial); eq([D.keroStart, -D.keroSkip, D.iceBrakes], [B.fuel.start, B.fuel.unused_round, B.ice_brakes.columns]);
  eq([0, 1, 2, 3].map(i => FA.SLOT['it' + i].s + ' ' + FA.SLOT['ib' + i].s), ['0 null', '0 null', '0 null', '0 null']);
  for (const k of ['gy', 'rb']) eq(D.alt[k].map((r, i) => (eq(r[1], i % 2, 'who is first'), r[0] + (r[2] ? ' reroll' : ''))).join('; '), B.standard_altitude[k], k);
  eq(C('x3').alarms.map(a => [a.system, a.die, a.colour]), FA.ALARMS.map(a => [a.sys, a.v, a.s === null ? 'either' : a.s ? 'orange' : 'blue'])); eq(FA.supply(T.game('x3nr', 1)), C('x3').penguins);
});
t('flip side: once per game for each seat; the card says so', () => { const G = T.round('g6', 5, [1, 2, 3, 4], [1, 2, 3, 4], { abil: ['adapt'] }); for (const s of [0, 1]) { G.turn = s; ok(FA.performMove(G, { t: 'adapt', d: 0 }, s).ok); eq(G.dice[s][0].v, 6); ok(!FA.validMoves(G, s).some(m => m.t === 'adapt')); } ok(/each of you/.test(D.abilities.adapt.text)); });
t('cross-check die: the co-pilot may place it on a space of either colour', () => { const G = T.round('g6', 5, [1, 3, 3, 3], [1, 3, 3, 3], { abil: ['sync'] }); T.put(G, 0, 1, 'lg0'); T.put(G, 1, 1, 'fl0'); eq(G.pend.h, 'sync'); ok(FA.validMoves(G, 1).some(m => /^(ax0|en0|br0|lg1|ra0)$/.test(m.to))); ok(/either colour/.test(D.abilities.sync.text)); });
const computer = ids => ids.forEach(id => { for (let i = 0; i < 20; i++) { const G = FA.newGame({ scenario: id, seed: 500 + i, abil: ['sync', 'adapt'].slice(0, FA.scen(id).ab), ai: ['easy', 'normal'] }); let n = 0; while (!G.result && n++ < 900) { const s = FA.pending(G)[0]; const r = FA.performMove(G, FA.AI.move(G, s, G.ai[s], {}), s); if (!r.ok) throw new Error(id + ' ' + r.error); T.inv(G); } ok(G.result, id + ' no end'); } });
for (const c of ['green', 'yellow', 'red', 'black']) t('x3 ' + c + ': 20 computer flights each end without an error', () => { require('./src/ai.js'); computer(box('x3').scenarios.filter(s => s.col === c).map(s => s.id)); });
t('x1 Amberley, black (strip corrected): 20 computer flights end without an error', () => { require('./src/ai.js'); computer(['x1ab']); });
t('x3 alarms: two bells on my space open two tokens', () => { const G = T.game('x3cr', 5); eq(G.alarm.up.length, 2); eq(G.alarm.down.length, 4); T.inv(G); });
t('x3 alarms: six tokens in random order; only the bells on the first space open at the start', () => { const o = new Set(); for (let i = 0; i < 20; i++) { const G = T.game('x3cg', i); eq(G.alarm.down.concat(G.alarm.up).sort(), [0, 1, 2, 3, 4, 5]); eq(G.alarm.up.length, 1); o.add(G.alarm.up.concat(G.alarm.down).join()); eq(T.game('x3jg', i).alarm, undefined); } ok(o.size > 10); });
t('x3 alarms: a bell on my space at the start of a round opens one token; no token left: nothing', () => { const G = T.game('x3cg', 5); G.pl.pos = 4; G.round++; FA._.startRound(G); eq(G.alarm.up.length, 1, 'no bell on this space'); G.pl.pos = 5; G.round++; FA._.startRound(G); eq(G.alarm.up.length, 2); eq(G.alarm.down.length, 4); G.alarm.out = G.alarm.out.concat(G.alarm.down); G.alarm.down = []; G.pl.pos = 6; G.round++; FA._.startRound(G); eq(G.alarm.up.length, 2); T.inv(G); });
t('x3 alarms: a die on a stopped system is spent without any effect', () => {
  let G = fresh('x3cg', 3); G.pl.sw.fl = [0, 0, 0, 0]; T.put(G, 1, 2, 'fl0'); eq(G.pl.sw.fl[0], 0); eq(G.pl.aeroO, 8);
  G = fresh('x3cg', 2); G.dice[0][0].v = 1; T.put(G, 0, 1, 'lg0'); eq(G.pl.sw.lg[0], 0); G = fresh('x3cg', 1); G.dice[0][0].v = 2; T.put(G, 0, 2, 'br0'); eq(FA.brakeVal(G), 0);
  G = fresh('x3cg', 4); G.planes.fill(1); T.put(G, 0, 1, 'ra0'); eq(G.planes[0], 1, 'pilot radio stopped'); T.put(G, 1, 1, 'ra1'); eq(G.planes[0], 0, 'the other radio works'); G = fresh('x3cg', 5); G.planes.fill(1); T.put(G, 1, 1, 'ra2'); eq(G.planes[0], 1);
});
t('x3 alarms: the right number and colour resets it, token and die are gone, the system works in the same round', () => {
  const G = fresh('x3cg', 3); ok(!T.can(G, 1, 2, 'al3')); ok(!T.can(G, 0, 5, 'al3')); ok(T.can(G, 0, 4, 'al3')); T.put(G, 0, 4, 'al3'); eq(G.alarm.up, []); eq(G.alarm.out, [3]); ok(!G.slots.al3); eq(FA.unusedDice(G, 0).length, 3); T.put(G, 1, 2, 'fl0'); eq(G.pl.sw.fl[0], 1); T.inv(G);
  eq(FA.ALARMS.map(a => a.sys + ' ' + a.s + ' ' + a.v), ['conc null 1', 'brakes 1 2', 'gear 1 3', 'flaps 0 4', 'radio0 1 5', 'radio1 0 6']); for (const s of [0, 1]) ok(T.can(fresh('x3cg', 0), s, 1, 'al0'), 'either seat resets the coffee');
});
t('x3 alarms: coffee may change the die that resets; a closed token cannot be reset', () => { const G = fresh('x3cg', 3); G.coffee = 1; ok(T.can(G, 0, 5, 'al3', -1)); ok(!T.can(fresh('x3cg'), 0, 4, 'al3')); });
t('x3 alarms: an open alarm does not stop a landing', () => { const G = open(T.game('x3cg', 5), 3); T.toRound(G, 6); G.pl.pos = 7; G.pl.sw.lg = [1, 1, 1]; G.pl.sw.fl = [1, 1, 1, 1]; G.pl.sw.br = [1, 1, 1]; T.roll(G); G.planes.fill(0); G.landSpeed = 2; G.landBrake = 6; G.slots.en0 = { s: 0, v: 1, k: 'd' }; G.slots.en1 = { s: 1, v: 1, k: 'd' }; close(G); ok(G.result.win, JSON.stringify(G.result)); });
t('x3 alarms + concentration: no new coffee in any way, held coffee still works', () => { const G = X('x3cr', 5, [3, 4, 1, 1], [3, 2, 2, 2], { abil: ['control'] }); G.alarm.up = []; G.alarm.down = [1, 2, 3, 4, 5, 0]; open(G, 0); G.coffee = 1; T.put(G, 0, 4, 'co0'); eq(G.coffee, 1); T.put(G, 0, 3, 'ax0'); T.put(G, 1, 3, 'ax1'); eq(G.coffee, 1, 'Steady Hands earns nothing'); ok(FA.validMoves(G, 1).some(m => m.c === 1) || (G.turn = 1, FA.validMoves(G, 1).some(m => m.c === 1))); });
t('x3 total trust: a crossed speaker under the plane at the end of a round skips the next talk', () => { const G = T.game('x3dy', 5); G.pl.pos = 6; G.planes.fill(0); G.round++; FA._.startRound(G); eq(G.phase, 'place'); eq(G.say, [[], []]); const H = T.game('x3dy', 5); H.pl.pos = 2; H.round++; FA._.startRound(H); eq(H.phase, 'brief'); });
t('x3 turbulence: after a placed die all my other dice are rolled again, the partner keeps theirs', () => { let ch = 0; for (let i = 0; i < 12; i++) { const G = at(T.game('x3fg', i), 1); T.roll(G); eq(FA.weather(G), 't'); T.dice(G, 0, [3, 3, 3, 3]); T.dice(G, 1, [2, 2, 2, 2]); T.put(G, 0, 3, 'ax0'); eq(FA.unusedDice(G, 0).length, 3); if (G.dice[0].some((d, k) => !d.u && d.v !== 3)) ch++; eq(G.dice[1].map(d => d.v), [2, 2, 2, 2]); } ok(ch > 9); const H = X('x3fg', 5, [3, 3, 3, 3]); T.put(H, 0, 3, 'ax0'); eq(H.dice[0].map(d => d.v), [3, 3, 3, 3], 'round 1 is calm'); });
t('x3 turbulence: a die put aside (no legal place) does not roll the others again', () => { const G = at(T.game('x3fg', 3), 1); T.roll(G); T.dice(G, 0, [1, 2, 3, 4]); G.slots = {}; for (const k of G.keys) G.slots[k] = { s: 0, v: 1, k: 'd' }; G.turn = 0; T.mv(G, 0, { t: 'toss', d: 0 }); eq(G.dice[0].slice(1).map(d => d.v), [2, 3, 4]); });
t('x3 bad visibility: roll 2, 2 wait; one waiting die comes in after each of the next two; the other die keeps its value; never more than 2', () => {
  const G = wx('x3jg', 2, [3, 5], [2, 4]); eq(FA.weather(G), 'v'); eq(FA.unusedDice(G, 0), [0, 1]); eq(FA.leftDice(G, 0), 4); T.put(G, 0, 3, 'ax0'); eq(FA.unusedDice(G, 0), [1, 2]); eq(G.dice[0][1].v, 5); eq(FA.leftDice(G, 0), 3); T.put(G, 0, 5, 'co0'); eq(FA.unusedDice(G, 0), [2, 3]); const v = G.dice[0][3].v; T.put(G, 0, G.dice[0][2].v, 'co1'); eq(FA.unusedDice(G, 0), [3]); eq(G.dice[0][3].v, v); T.inv(G);
});
t('x3 both together: when a waiting die comes in, both dice in hand are rolled; without one nothing is rolled', () => { let ch = 0; for (let i = 0; i < 12; i++) { const G = at(T.game('x3fb', i), 3); T.roll(G); eq(FA.weather(G), 'tv'); G.dice[0][0].v = 3; G.dice[0][1].v = 3; T.put(G, 0, 3, 'ax0'); eq(FA.unusedDice(G, 0), [1, 2]); if (G.dice[0][1].v !== 3) ch++; T.put(G, 0, G.dice[0][1].v, 'co0'); const v = G.dice[0][3].v; T.put(G, 0, G.dice[0][2].v, 'co1'); eq(G.dice[0][3].v, v); } ok(ch > 6); });
t('x3 lettered altitude tracks replace the standard one, with their own reroll rows', () => { eq(FA.altRow(T.game('x3jg', 1))[0], 6000); const G = at(T.game('x3jg', 1), 4); eq(G.rrHand, 2, '6000 and 2000'); eq(at(T.game('x3cr', 1), 4).rrHand, 1); });
t('x3 start at 5000: no starting reroll token, one round less', () => { const G = T.game('x3or', 1); eq(FA.altRow(G)[0], 5000); eq(G.rrHand, 0); eq(D.rounds - G.row0, 6); });
t('x3 engines out: spaces closed, 3 of 4 dice, 1 space a round, emergency brakes', () => { const G = X('x3zb', 5, [3, 2, 1, 6], [2, 2, 2, 6]); ok(!G.keys.includes('en0') && G.keys.includes('it0')); eq(FA.leftDice(G, 0), 3); G.planes.fill(0); G.slots.ax0 = { s: 0, v: 3, k: 'd' }; G.slots.ax1 = { s: 1, v: 2, k: 'd' }; G.pl.axis = -1; close(G); eq(G.pl.pos, 2); eq(G.round, 1); });
t('x3 stuck gear: gear spaces closed, blue marker stays, no gear needed to land, normal brakes', () => { const G = T.game('x3wy', 5); ok(!G.keys.some(k => /^lg/.test(k)) && G.keys.includes('br0')); ok(FA.checklist(G).every(c => c.k !== 'gear')); T.toRound(G, 6); ok(!('gear' in FA.landingChecks(G))); eq(G.pl.aeroB, 4); });
t('x3 stuck gear + alarms: only the two blue tokens and the coffee token are in the game', () => { const G = T.game('x3wr', 5); eq(G.alarm.down.concat(G.alarm.up).sort(), [0, 3, 5]); ok(!G.keys.includes('al2')); });
t('x3 head wind and penguins: dial at -3; 6 tokens instead of 12, same rules', () => { const G = T.game('x3nr', 5); eq(FA.windMod(G), -3); eq(FA.supply(G), 6); eq(FA.supply(T.game('x1nr', 5)), 12); for (let i = 0; i < 30; i++) ok(FA.planesOnTrack(T.game('x3nr', i)) <= 6); });
t('x3: nobody sees face-down tokens or waiting dice (screen view and online copy)', () => { const net = require('./src/netstrip.js'); const G = at(T.game('x3cr', 5), 3); T.roll(G); for (const s of [0, 1]) for (const V of [FA.stripView(G, s), net(G, s)]) { ok(V.alarm.down.every(x => x === -1)); eq(V.alarm.up, G.alarm.up); ok(V.dice[s].filter(d => d.w).length === 2 && V.dice[s].filter(d => d.w).every(d => d.v === 0)); ok(V.dice[1 - s].every(d => d.v === 0)); } });
t('x3: 40 random flights each keep every invariant', () => { for (const s of box('x3').scenarios) for (let i = 0; i < 40; i++) play(FA.newGame({ scenario: s.id, seed: 70 + i, abil: ['sync', 'together', 'adapt', 'antic', 'control'].slice(i % 4, i % 4 + s.ab) }), lcg(i * 977 + 5), true); });

console.log('boxes-test: ' + pass + ' passed, ' + fail + ' failed'); if (fail) { console.log(failed.join('\n')); process.exit(1); }
