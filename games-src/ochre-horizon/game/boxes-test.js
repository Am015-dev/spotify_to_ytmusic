// The extra boxes: a check for every card group and every rule row of each box, exact numbers. node boxes-test.js [x4|x2|...]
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
const my = () => { OH.G.turn = 0; OH.G.acts = 0; };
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

box('all', () => {
  t('switches off: move for move the same game as before the boxes', () => {
    let r = 11; const rnd = k => { r = (r * 16807) % 2147483647; return r % k; }, h = crypto.createHash('md5');
    for (let g = 0; g < 12; g++) { OH.newGame({ seed: g * 31 + 7, players: 1 + g % 5, draft: g % 2 === 1 }); let k = 0; while (!OH.G.over && k++ < 30000) { const l = OH.validMoves(); let m = l[rnd(l.length)]; const Q = P(OH.sideToAct()); if (m.t === 'buy') m = { t: 'buy', ids: Q.research.slice(0, Math.min(rnd(4), Math.floor(Q.mc / 3))) }; if (m.t === 'setup') m.buy = Q.offer.cards.slice(0, 5); h.update(JSON.stringify(m)); if (!OH.performMove(m)) return 'refused'; } h.update(JSON.stringify([OH.G.tiles, OH.G.final, OH.G.gen])); }
    const now = h.digest('hex'); if (process.env.HASH) console.log(now); return eq(now, '13fe33601c44917fd9fef65ea9bdfdd7');
  });
  t('every extra card is the same in the second public list', () => { const c = require('../data/compare-ext.js'); return !c.diff.length || c.diff.join('; '); });
  t('old saves without the new fields still load', () => { OH.newGame({ seed: 3 }); const s = JSON.parse(JSON.stringify(OH.G)); delete s.x; delete s.gens; delete s.total; delete s.opts.goal63; OH.G = s; return OH.validMoves().length > 0 && OH.gens() === 14 && !OH.checkInvariants().length || 'bad'; });
});

box('x4', () => {
  const X = D.ext.x4, sw = { x4: true };
  t('35 openers, 7 projects, 5 companies', () => eq([X.openers.length, X.cards.length, X.corps.length], [35, 7, 5]));
  t('set-up: 4 openers dealt, 2 kept free, played by each player in turn after the companies', () => {
    OH.newGame({ seed: 4, players: 3, x4: true }); const G = OH.G; if (!G.pl.every(Q => Q.offer.openers.length === 4) || G.openDeck.length !== 23) return 'deal'; const all4 = P().offer.openers.slice();
    const no = [mv({ t: 'setup', corp: P().offer.corps[0], buy: [] }), mv({ t: 'setup', corp: P().offer.corps[0], buy: [], openers: [all4[0], all4[0]] })];
    for (let i = 0; i < 3; i++) { if (G.phase !== 'setup') return 'early'; mv(OH.validMoves()[0]); auto(); } const seq = []; while (G.phase === 'openers') { if (!G.pending) seq.push(G.turn); mv(OH.validMoves()[0]); }
    return all(eq(no, [false, false]), eq(seq, [0, 0, 1, 1, 2, 2]), eq([G.phase, G.gen, G.turn], ['action', 1, 0]), eq(G.pl.every(Q => Q.played.filter(id => OH.CARDS[id].type === 'opener').length <= 2), true)); });
  t('projects and companies without the openers', () => { OH.newGame({ seed: 4, players: 2, x4: 'cards' }); return eq([OH.G.total, !!P().offer.openers, OH.gens()], [215, false, 14]); });
  // every opener: production, stock, rating, steps and cards exactly as printed (own numbers here, not read from the card)
  const Z = { o01: 'P mc4, mc3', o02: 'P plant2 mc-1', o04: 'P steel1 heat2, heat2', o06: 'P energy1 plant1, plant2', o07: 'P energy3', o09: 'P steel2, steel4', o11: 'P mc2 plant1', o12: 'P mc6, mc-6', o13: ', mc21', o16: 'P energy2, steel4', o17: ', ti3 steel8 plant3', o20: 'P energy1 steel1, mc6', o23: 'P plant1 energy1 heat1 mc-1', o24: 'P ti2, mc-5', o26: 'P mc1 steel1 ti1', o27: 'P mc-2, mc30', o28: 'P heat3, heat3', o30: 'P ti1, ti4' };
  Object.keys(Z).forEach(id => t('opener ' + id, () => { table(sw); open(id); const [a, b = ''] = Z[id].split(','), f = s => R.map(r => +((s.match(new RegExp('\\b' + r + '(-?\\d+)')) || [0, 0])[1])); return all(eq(prod(), f(a)), eq(stock(), f(b).map((n, i) => n + (i ? 0 : 100))), eq([P().tr, P().hand.length], [20, 0])); }));
  t('openers with seas, cities, steps, rating and cards', () => { const f = (id, g) => { table(sw); open(id); auto(); return g(); }, G = () => OH.G; return all(
    eq(f('o03', () => [G().oceans, P().prod.energy, P().tr, P().mc]), [1, 2, 21, 97]), eq(f('o05', () => [OH.cities(0), P().prod.plant]), [1, 1]), eq(f('o08', () => [OH.cities(0), P().prod.mc]), [1, 2]), eq(f('o10', () => [P().tr, P().hand.length]), [23, 1]),
    eq(f('o14', () => [P().tr, P().prod.plant, P().mc]), [21, 1, 105]), eq(f('o15', () => [G().oxy, P().steel, P().tr]), [2, 5, 22]), eq(f('o18', () => [G().oceans, P().tr]), [2, 22]), eq(f('o19', () => [P().prod.plant, P().hand.length]), [1, 3]), eq(f('o21', () => [P().prod.ti, P().hand.length]), [1, 1]),
    eq(f('o22', () => [G().oceans, P().prod.heat]), [1, 2]), eq(f('o25', () => [G().temp, P().mc, P().tr, P().prod.heat]), [-24, 95, 23, 1]), eq(f('o29', () => [G().temp, P().ti, P().steel]), [-28, 4, 4]), eq(f('o32', () => [P().prod.mc, P().hand.length]), [1, 3])); });
  t('openers that look for cards with a tag: exactly two, the rest dropped', () => { const f = (id, tag) => { table(sw); open(id); auto(); return [P().hand.length, P().hand.every(x => OH.CARDS[x].tags.includes(tag)), OH.G.discard.every(x => !OH.CARDS[x].tags.includes(tag))]; }; return all(eq(f('o31', 'space'), [2, true, true]), eq(P().ti, 6), eq(f('o35', 'plant'), [2, true, true]), eq([OH.greeneries(0), OH.G.oxy], [1, 1])); });
  t('an opener plays a card 25 cheaper, or one that ignores the planet; or none', () => { table(sw); hand(0, 'p041', 'p082'); P().mc = 20; P().prod.energy = 1; OH.G.oxy = 12; open('o33'); const a = OH.validMoves().map(m => m.id || m.t); mv({ t: 'playno' }); const b = [P().next, OH.playable(0, 'p041')]; table(sw); hand(0, 'p037'); open('o34'); const c = pend(); mv({ t: 'play', id: 'p037' }); return all(eq(a, ['p082', 'playno']), eq(b, [null, false]), eq([c, P().played.includes('p037'), P().prod.plant, P().next], ['playhand', true, 4, null])); });
  t('25 less is the price of the played card', () => { table(sw); hand(0, 'p031'); open('o33'); mv({ t: 'play', id: 'p031' }); return eq([P().mc, P().prod.heat], [90, 7]); });
  t('an opener that cannot be carried out: dropped for 15 credits', () => { table(sw); P().mc = 3; open('o12'); return eq([P().mc, P().prod.mc, P().played.length], [18, 0, 0]); });
  t('projects h01 to h04', () => { table(sw); go('h01'); const a = [P().hand.length, P().mc, OH.cardVP(0, 'h01')]; go('h02'); const b = P().prod.steel; const no = can('h03'); toss(); lay(0, 'p095', 'p009'); go('h03'); const c = P().prod.mc; OH.G.oxy = 5; const no2 = can('h04'); OH.G.oxy = 4; const yes = can('h04'); return all(eq(a, [1, 93, 1]), eq([b, no, c, no2, yes], [1, false, 4, false, true])); });
  t('wild tag: for requirements once each, card counts and goals; not for prizes or points', () => { table(sw); go('h05'); lay(0, 'p007', 'p095'); const G = OH.G;
    return all(eq(OH.reqOk(0, { tags: { science: 1 } }), true), eq(OH.reqOk(0, { tags: { plant: 1, microbe: 1, animal: 1 } }), false), eq([OH.tagCount(0, 'earth'), OH.perCount(0, 'tag:earth')], [2, 2]), eq([OH.mileMetric(0, 'buildTags'), OH.awardMetric(0, 'sciTags')], [1, 0]), (() => { lay(0, 'p080'); return eq(OH.cardVP(0, 'p080'), 2 - (OH.CARDS.p007.tags.includes('jovian') ? 0 : 1)); })()); });
  t('a city on a volcano, beside another city too', () => { table(sw); P().prod.energy = 1; OH.G.tiles.s1_0 = { t: 'city', o: 1 }; go('h06'); const l = OH.G.pending.d.spaces; return eq([l.length, l.every(s => M.spaces[s].volcanic), l.includes('s1_1'), P().prod.mc, P().prod.energy], [4, true, true, 2, 0]); });
  t('microbes that pay for plant cards at 2 each', () => { table(sw); OH.G.temp = -18; const no = can('h07'); OH.G.temp = -20; toss(); go('h07'); act('h07'); P().res.h07 = 4; P().mc = 1; hand(0, 'p200'); my(); const can1 = OH.playable(0, 'p200'), bad = mv({ t: 'play', id: 'p200', pay: { mc: 1, 'on:h07': 3 } }), ok = mv({ t: 'play', id: 'p200', pay: { mc: 1, 'on:h07': 4 } }); P().res.h07 = 9; hand(0, 'p082'); my(); return eq([no, can1, bad, ok, P().mc, OH.playable(0, 'p082')], [false, true, false, true, 0, false]); });
  t('companies: start money, start and power', () => {
    const start = c => { OH.newGame({ seed: 2, x4: 'cards' }); P().offer.corps = [c]; mv({ t: 'setup', corp: c, buy: [] }); return [P().mc, prod(), P().hand.length]; };
    const a = eq(['hf1', 'hf2', 'hf3', 'hf4', 'hf5'].map(start), [[44, [3, 0, 0, 0, 0, 0], 0], [38, [0, 0, 1, 0, 0, 0], 1], [47, [0, 0, 0, 0, 0, 0], 0], [37, [0, 0, 0, 0, 0, 0], 0], [48, [0, 0, 0, 0, 0, 0], 0]]);
    table(sw, 2, ['hf1']); const b = eq([OH.cardCost(0, 'p082'), OH.cardCost(0, 'p200')], [2, 9]); table(sw, 2, ['hf2']); go('p095'); const c = eq(P().hand.length, 1);
    table(sw, 2, ['hf3']); P().prod = { mc: 1, steel: 0, ti: 1, plant: 1, energy: 1, heat: 1 }; act('hf3'); const d = eq([P().prod.steel, P().mc, pend()], [1, 96, null]); P().used = {}; P().prod.ti = 0; P().prod.steel = 0; act('hf3'); const e = eq([pend(), OH.validMoves().length], ['choose', 2]);
    table(sw, 2, ['hf4']); P().first = OH.CORPS.hf4.first; mv({ t: 'first' }); const f = eq([pend(), OH.validMoves().length, OH.cardCost(0, 'p072')], ['opener', 3, 4]); const id = OH.validMoves()[0].id; mv(OH.validMoves()[0]); const g = eq(P().played.includes(id) || P().mc > 100, true);
    table(sw, 2, ['hf5']); P().first = OH.CORPS.hf5.first; mv({ t: 'first' }); mv({ t: 'prize', k: 'heat' }); go('h05'); const m0 = P().mc; go('h01'); const m1 = P().mc; go('p062'); auto(); return all(a, b, c, d, e, f, g, eq([OH.G.awards, m0, m1 - m0], [['heat'], 96, -4])); });
  t('solo: 12 generations; the other aim is a rating of 63 with a project of 16 for 1 rating', () => { table({ x4: true, goal63: true }, 1); P().tr = 62; const ok = mv({ t: 'std', k: 'rating' }), a = [ok, P().tr, P().mc, OH.gens()]; let n = 0; while (!OH.G.over && n++ < 99) OH.performMove(OH.G.phase === 'research' ? { t: 'buy', ids: [] } : OH.G.phase === 'final' ? { t: 'done' } : { t: 'pass' }); const b = [OH.G.gen, OH.G.won]; table({}, 1); return all(eq(a, [true, 63, 84, 12]), eq(b, [12, true]), eq(OH.stdOk(0, 'rating'), false)); });
  t('60 random games, 1 to 5 players', () => random(sw, 60));
});
box('x2', () => {
  const A = { x2: 'a' }, B = { x2: 'b' }, sum = () => { const o = {}; M.order.forEach(s => M.spaces[s].bonus.forEach(b => { o[b] = (o[b] || 0) + 1; })); return [M.order.length, M.order.filter(s => M.spaces[s].ocean).length, M.order.filter(s => M.spaces[s].volcanic).length, M.order.filter(s => M.spaces[s].reserved).length, o]; };
  t('two maps: 61 spaces, 12 seas, volcanoes, bonuses as published', () => { table(A); const a = sum(); table(B); const b = sum(); table({}); const c = sum(); return all(eq(a, [61, 12, 0, 0, { plant: 27, steel: 13, card: 5, heat: 11, ti: 6, pole: 1 }]), eq(b, [61, 12, 4, 0, { ti: 6, card: 8, steel: 14, plant: 34 }]), eq(c.slice(0, 4), [61, 12, 4, 1])); });
  t('loading and taking back a move brings the right map', () => { table(A); const g = OH.G; table({}); const b = M.id; OH.G = g; return eq([b, M.id, M.MILESTONES.length, M.AWARDS.length], ['base', 'a', 5, 5]); });
  t('a map without volcanoes or kept site: those cards build on any land', () => { table(A); P().prod.energy = 1; go('p129'); const n = OH.G.pending.d.spaces.length; table(A); go('p171'); const v = OH.G.pending.d.spaces.length; table(B); go('p171'); return eq([n, v, OH.G.pending.d.spaces.length], [49, 49, 4]); });
  t('the pole: 6 credits for a sea with its rating; closed without the money', () => { table(A); P().mc = 31; mv({ t: 'std', k: 'city' }); mv({ t: 'place', s: 's8_2' }); const h = pend(), sp = OH.G.pending.d.t; const at = M.order.find(s => M.spaces[s].ocean && !M.spaces[s].bonus.length); mv({ t: 'place', s: at }); const a = [h, sp, P().mc, P().tr, OH.G.oceans]; table(A); P().mc = 30; mv({ t: 'std', k: 'city' }); return all(eq(a, ['place', 'ocean', 0, 21, 1]), eq(OH.G.pending.d.spaces.includes('s8_2'), false)); });
  t('heat spaces give heat', () => { table(A); mv({ t: 'std', k: 'city' }); mv({ t: 'place', s: 's7_2' }); return eq(P().heat, 2); });
  t('goals of the first map', () => { table(A); lay(0, 'p114', 'p077', 'p007', 'p078'); const k = OH.mileMetric(0, 'tagKinds'), q = OH.mileMetric(0, 'reqCards'), j = OH.mileMetric(0, 'jovTags'); P().prod.energy = 6; OH.G.tiles.s7_0 = { t: 'city', o: 0 }; OH.G.tiles.s8_0 = { t: 'greenery', o: 0 }; OH.G.tiles.s6_1 = { t: 'greenery', o: 0 }; OH.G.tiles.s8_1 = { t: 'greenery', o: 1 }; return eq([k, q, j, OH.mileOk(0, 'volts'), OH.mileMetric(0, 'southRows')], [new Set(['p114', 'p077', 'p007', 'p078'].flatMap(i => OH.CARDS[i].tags)).size, 3, ['p114', 'p077', 'p007', 'p078'].flatMap(i => OH.CARDS[i].tags).filter(x => x === 'jovian').length, true, 2]); });
  t('prizes of the first map', () => { table(A); lay(0, 'p007', 'p012', 'p156', 'p102', 'p099'); P().res = { p099: 3 }; OH.G.tiles.s7_0 = { t: 'greenery', o: 0 }; return eq(['greens', 'autoCards', 'spaceTags', 'cardRes', 'buildTags'].map(m => OH.awardMetric(0, m)), [1, 2, 1, 3, 1]); });
  t('goals of the second map; the simple start needs production 2 of each', () => { table(B); P().prod = { mc: 1, steel: 1, ti: 1, plant: 1, energy: 1, heat: 10 }; lay(0, 'p114', 'p200', 'p147', 'p156'); const a = [OH.mileOk(0, 'round'), OH.mileOk(0, 'peak'), OH.mileMetric(0, 'bioTags'), OH.mileMetric(0, 'laidCards'), OH.mileMetric(0, 'eventCards')]; table({ x2: 'b', basic: true }); return all(eq(a, [true, true, 4, 2, 2]), eq(OH.mileMetric(0, 'allProd'), 0)); });
  t('prizes of the second map; the rating prize looks at the rating alone', () => { table(B, 3); lay(0, 'p031', 'p075', 'p012', 'p147'); P().steel = 4; P().energy = 3; OH.G.tiles.s5_0 = { t: 'city', o: 0 }; OH.G.tiles.s4_4 = { t: 'greenery', o: 0 }; OH.G.tiles.s3_3 = { t: 'ocean', o: -1 }; OH.G.oceans = 1; P().tr = 30; P(1).tr = 29; P(2).tr = 20; OH.G.awards = ['rate']; P(1).res = {}; return all(eq(['dearCards', 'steelEnergy', 'southTiles', 'seaTiles', 'tr'].map(m => OH.awardMetric(0, m)), [2, 7, 1, 1, 30]), eq([0, 1, 2].map(i => OH.score(i).award), [5, 2, 0])); });
  t('60 random games on each map, 1 to 5 players', () => all(random(A, 60), random(B, 60)));
});
console.log(`boxes-test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
