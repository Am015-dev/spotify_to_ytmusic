// What the cards DO, checked against the published effects (numbers typed in from card pictures and the public glossary, not from our data). Used by logic-test.js.
const T = require('./helpers.js'), PUB = require('./published.js'), FX = require('../src/effects.js');
const { WH, A, D, CARD, eq, ok, game, top, give, zooAdd, sponAdd, setSlot, upgrade, pick, act } = T;
const C = [], c = (src, text, fn) => C.push({ src, text, fn });
const P = (G, s) => G.pl[s || 0];
// a stand-in animal with exactly the icons a test needs (never in the deck)
let nx = 0;
function icons(G, s, o) {
  const id = 'tx' + (++nx); CARD[id] = { id, type: 'animal', name: 'Test animal', cost: 0, size: o.size || 3, rock: o.rock || 0, water: o.water || 0, req: {}, cat: o.cat || [], cont: o.cont || [], sp: [], std: true, ap: 0, cp: 0, rp: 0, ab: [] };
  P(G, s).zoo.push(id); return id;
}
const many = (k, n) => Array(n).fill(k), CONT = ['afr', 'ame', 'asi', 'aus', 'eur'];
const iconSet = (k, n) => k === 'water' || k === 'rock' ? { [k]: n } : CONT.includes(k) ? { cont: many(k, n) } : { cat: many(k, n) };
const snapOf = G => ({ money: P(G).money, appeal: P(G).appeal, cons: P(G).cons, rep: P(G).rep, x: P(G).x, rival: G.pl[1] ? P(G, 1).money : 0 });
function diff(G, fn) { const a = snapOf(G); fn(); const b = snapOf(G), o = {}; for (const k in a) if (b[k] !== a[k]) o[k] = b[k] - a[k]; return o; }
const S = n => D.sponsors.find(s => s.n === n);
// "now" of sponsor n in a zoo prepared by set; the sponsor itself lies in the zoo already, as in play
function now(n, set) { const G = game(); if (set) set(G, P(G)); sponAdd(G, 0, 's' + n); G.pend = []; return diff(G, () => FX.sponsor(A, G, 0, S(n))); }
function end(n, set) { const G = game({ map: 'B' }); if (set) set(G, P(G)); sponAdd(G, 0, 's' + n); G.pend = []; return diff(G, () => FX.endgame(A, G, 0)); }

const byN = (l, n) => l.find(x => x.n === n);
PUB.animals.forEach(e => c('WIKI', 'Published values of animal ' + e.n + ': size, cost, needs, rock and water, icons, gains and ability numbers.', () => eq(e, PUB.animalOf(CARD['a' + e.n]))));
PUB.sponsors.forEach(e => c('WIKI', 'Published values of sponsor ' + e.n + ': level, needs, icons, printed gains' + (e.out ? ' and the outline of its building.' : '.'), () => eq(e, PUB.sponsorOf(S(e.n), D.shapes))));
PUB.projects.forEach(e => c('WIKI', 'Published levels and rewards of project ' + e.n + '.', () => eq(e, PUB.projectOf(CARD['p' + e.n]))));
c('WIKI', 'The published card counts: 128 animals, 64 sponsors, 32 projects.', () => eq([128, 64, 32], [PUB.animals.length, PUB.sponsors.length, PUB.projects.length]));
Object.keys(PUB.FINALS).forEach(f => c('WIKI', 'Published thresholds of final card ' + f.slice(1) + '.', () => eq(PUB.FINALS[f], D.finals.find(x => x.id === f).th.join(' '))));
c('WIKI', 'The 9 bonus tiles do what the published ones do (one lets you pay a hand sponsor with money; none upgrades a card).', () => eq(PUB.TILES, D.bonusTiles.slice().sort().join(' ')));
['A', 'B'].forEach(m => c('WIKI', 'First-game board ' + m + ': every space, every bonus and all three edges as printed.', () => { const x = D.maps.find(y => y.id === m), e = PUB.MAPS[m]; eq([e.rows, e.left, e.zoo, e.uni, e.helper], [x.rows, x.left.join(' '), x.zooBonus.join(' '), x.uniBonus.join(' '), x.helperBonus]); eq(Object.entries(e.bonus).sort(), Object.entries(x.bonus).sort()); }));
c('WIKI', 'First-game board: waking the last helper gives 2 conservation.', () => { const G = game(), p = P(G); p.wTotal = 3; eq({ cons: 2 }, diff(G, () => A.hire(G, 0, 't'))); });
[1, 2, 3, 4].forEach(n => c('RB', 'Donation prices with ' + n + ' player' + (n > 1 ? 's' : '') + ': ' + PUB.DONATIONS[n].join(', ') + ' and 12 for ever.', () => { const G = game({ n }), l = []; for (let i = 0; i < PUB.DONATIONS[n].length; i++) { l.push(WH.donationCost(G)); G.don = Math.min(G.don + 1, PUB.DONATIONS[n].length - 1); } eq(PUB.DONATIONS[n], l); }));

// ---- sponsors: once, when played. The card's own icon counts.
[[1, 2], [2, 5], [3, 10]].forEach(([u, m]) => c('WIKI', 'Sponsor 203 pays ' + m + ' money for ' + u + ' universities when played.', () => eq({ money: m }, now(203, (G, p) => { p.unis = ['u1', 'u2', 'u3'].slice(0, u); }))));
c('WIKI', 'Sponsor 204 pays 2 money per research icon, its own too.', () => eq({ money: 6 }, now(204, G => icons(G, 0, { cat: many('sci', 2) }))));
c('WIKI', 'Sponsor 206 gives 2 appeal per project supported so far.', () => eq({ appeal: 6 }, now(206, (G, p) => { p.supports = 3; })));
[[208, 'sci'], [210, 'ame'], [211, 'eur'], [212, 'aus'], [213, 'asi'], [214, 'afr'], [241, 'water']].forEach(([n, k]) => c('WIKI', 'Sponsor ' + n + ' gives 1 appeal per own ' + k + ' icon when played, its own too.', () => eq({ appeal: 3 }, now(n, G => icons(G, 0, iconSet(k, 2))))));
[[231, 'prim'], [232, 'rept'], [233, 'bird'], [234, 'pred'], [235, 'herb']].forEach(([n, k]) => {
  c('WIKI', 'Sponsor ' + n + ' gives 1 appeal per own ' + k + ' icon when played (no money yet).', () => eq({ appeal: 4 }, now(n, G => icons(G, 0, iconSet(k, 4)))));
  c('WIKI', 'Sponsor ' + n + ' pays 3 / 6 / 9 money in a break for 1 / 3 / 5 icons.', () => eq([0, 3, 3, 6, 6, 9, 9], [0, 1, 2, 3, 4, 5, 6].map(i => { const G = game(); if (i) icons(G, 0, iconSet(k, i)); sponAdd(G, 0, 's' + n); return diff(G, () => FX.income(A, G, 0)).money || 0; })));
});
[209, 224, 225].forEach(n => c('WIKI', 'Sponsor ' + n + ' gives 1 X-token when played.', () => eq({ x: 1 }, now(n))));
c('WIKI', 'Sponsor 220 pays 3 money when played.', () => eq({ money: 3 }, now(220)));
c('WIKI', 'Sponsor 219 pays 2 money per rock or water icon.', () => eq({ money: 10 }, now(219, G => icons(G, 0, { rock: 2, water: 3 }))));
[[1, 1], [3, 3], [5, 3]].forEach(([i, v]) => c('WIKI', 'Sponsor 222 gives ' + v + ' conservation for ' + i + ' research icons (3 at most), 2 money per point to each rival.', () => eq({ cons: v, rival: 2 * v }, now(222, G => icons(G, 0, { cat: many('sci', i) })))));
c('WIKI', 'Sponsor 207 gives 1 conservation per 2 different kinds and continents, 2 money per point to each rival.', () => eq({ cons: 2, rival: 4 }, now(207, G => icons(G, 0, { cat: ['pred', 'pred', 'bear', 'pet'], cont: ['afr', 'afr', 'eur'] }))));
[[228, { money: 4 }], [229, { appeal: 2 }], [230, { appeal: 6 }]].forEach(([n, e]) => c('WIKI', 'Sponsor ' + n + ' pays for the small (size 1-2) or large (4-5) animals already there: 2 money, 1 appeal or 2 appeal each.', () => eq(e, now(n, G => [1, 2, 3, 4, 5, 5].forEach(z => icons(G, 0, { size: z }))))));
[[1, 0], [3, 3], [5, 6]].forEach(([i, v]) => c('WIKI', 'Sponsor 242 gives 3 appeal per 2 rock icons: ' + (i + 1) + ' with its own give ' + (v + 3) + '.', () => eq({ appeal: v + 3 }, now(242, G => icons(G, 0, { rock: i })))));
c('WIKI', 'Sponsor 262 pays 2 money per different kind or continent.', () => eq({ money: 8 }, now(262, G => icons(G, 0, { cat: ['pred', 'bear', 'sci'], cont: ['afr', 'eur', 'eur'] }))));
[[255, 4, 0, 0], [256, 4, 0, 0], [261, 1, 1, 0], [205, 0, 1, 2], [254, 0, 1, 1], [226, 0, 0, 2]].forEach(([n, a, k, r]) => c('WIKI', 'Sponsor ' + n + ' brings ' + a + ' appeal, ' + k + ' conservation, ' + r + ' reputation.', () => eq([a, k, r], [S(n).ap, S(n).cp, S(n).rp])));
c('WIKI', 'Sponsors 241 and 242 need no rock or water to be played, their own icon counts once.', () => { const G = game({ map: 'B' }); eq([true, true], [WH.sponsorOk(G, 0, S(241)), WH.sponsorOk(G, 0, S(242))]); sponAdd(G, 0, 's241'); sponAdd(G, 0, 's242'); eq([1, 1], [WH.icons(G, 0).water, WH.icons(G, 0).rock]); });
// ---- sponsors: at the end
const endRow = (n, text, yes, no, gain) => { c('WIKI', 'End: sponsor ' + n + ', ' + text, () => eq(gain || { cons: 1 }, end(n, yes))); if (no) c('WIKI', 'End: sponsor ' + n + ' gives nothing just below that.', () => eq({}, end(n, no))); };
[203, 209].forEach(n => endRow(n, '1 conservation for 3 universities.', (G, p) => { p.unis = ['u1', 'u2', 'u3']; }, (G, p) => { p.unis = ['u1', 'u3']; }));
[216, 220].forEach(n => endRow(n, '1 conservation from 9 reputation on.', (G, p) => { p.rep = 9; }, (G, p) => { p.rep = 8; }));
[215, 218].forEach(n => endRow(n, '1 conservation for 5 project supports.', (G, p) => { p.supports = 5; }, (G, p) => { p.supports = 4; }));
const kio = (n, type, occ) => (G, p) => { for (let i = 0; i < n; i++) p.bld.push({ type, cells: [], occ, tok: 0, an: [] }); };
endRow(210, '1 conservation for 5 kiosks.', kio(5, 'kiosk'), kio(4, 'kiosk'));
endRow(211, '1 conservation for 5 size-1 enclosures with an animal.', kio(5, 'enc1', true), kio(5, 'enc1', false));
endRow(214, '1 appeal per X-token held.', (G, p) => { p.x = 4; }, null, { appeal: 4 });
[217, 257].forEach(n => endRow(n, '5 appeal for a fully covered map.', (G, p) => { p.full = true; }, (G, p) => { p.full = false; }, { appeal: 5 }));
[[2, 1, 2], [3, 3, 6], [5, 4, 6], [4, 0, 0]].forEach(([w, r, v]) => c('WIKI', 'End: sponsor 219 gives 2 appeal per pair of water and rock, at most 3 pairs: ' + w + ' and ' + r + ' give ' + v + '.', () => eq(v ? { appeal: v } : {}, end(219, G => icons(G, 0, { water: w, rock: r })))));
const cover = (G, p, l) => p.bld.push({ type: 'enc5', cells: l, occ: false, tok: 0, an: [] });
endRow(221, '1 conservation when every border space is built on.', (G, p) => cover(G, p, Object.keys(A.mapInfo(p).border)), (G, p) => cover(G, p, Object.keys(A.mapInfo(p).border).slice(1)));
[[243, 'herb', 5], [244, 'bird', 5], [245, 'water', 4], [246, 'rock', 4], [247, 'prim', 5]].forEach(([n, k, o]) => endRow(n, '1 conservation for 6 ' + k + ' icons, its own too.', G => icons(G, 0, iconSet(k, o)), G => icons(G, 0, iconSet(k, o - 1))));
[[1, 0], [2, 1], [4, 1], [5, 2]].forEach(([b, v]) => c('WIKI', 'End: sponsor 251 gives 1 / 2 conservation for 3 / 6 bears: ' + (b + 1) + ' give ' + v + '.', () => eq(v ? { cons: v } : {}, end(251, G => icons(G, 0, { cat: many('bear', b) })))));
[[1, 0], [2, 1], [5, 2]].forEach(([b, v]) => c('WIKI', 'End: sponsor 201 gives 1 / 2 conservation for 3 / 6 research icons: ' + (b + 1) + ' give ' + v + '.', () => eq(v ? { cons: v } : {}, end(201, G => icons(G, 0, { cat: many('sci', b) })))));
[208, 261].forEach(n => endRow(n, '1 conservation for 5 different animal kinds (bears and farm friends count).', G => icons(G, 0, { cat: ['bear', 'pet', 'bird', 'pred', 'rept'] }), G => icons(G, 0, { cat: ['bear', 'pet', 'bird', 'pred', 'pred'] })));
[225, 226].forEach(n => endRow(n, '1 conservation for all 5 continents.', G => icons(G, 0, { cont: CONT }), G => icons(G, 0, { cont: CONT.slice(1) })));
[[241, 'W'], [242, 'R']].forEach(([n, t]) => endRow(n, '1 conservation when every ' + (t === 'W' ? 'water' : 'rock') + ' space touches a building; built-over ones do not count.',
  (G, p) => { const I = A.mapInfo(p), l = I.keys.filter(k => I.cells[k].t === t); cover(G, p, I.keys.filter(k => I.buildable(k))); cover(G, p, l.slice(0, 1)); },
  (G, p) => { const I = A.mapInfo(p), l = I.keys.filter(k => I.cells[k].t === t); const away = [l[0]].concat(I.nb[l[0]]); cover(G, p, I.keys.filter(k => I.buildable(k) && !away.includes(k))); }));
c('WIKI', 'End: sponsor 260 counts every group of empty spaces for itself: 11 and 5 give 1 + 0, not 2.', () => {
  const G = game({ map: 'B' }), p = P(G), I = A.mapInfo(p), all = I.keys.filter(k => I.buildable(k));   // cut two groups of 11 and 5: alone 1 + 0, in one pile it would be 2
  const grow = (from, n, no) => { const g = [from]; for (let i = 0; i < g.length && g.length < n; i++) I.nb[g[i]].forEach(x => { if (g.length < n && I.buildable(x) && !g.includes(x) && !no.includes(x)) g.push(x); }); return g; };
  const a = grow('3,0', 11, []), edge = a.concat(...a.map(k => I.nb[k])), b = grow('1,8', 5, edge); eq([11, 5], [a.length, b.length]); eq(true, b.every(k => !I.nb[k].some(x => a.includes(x))));
  cover(G, p, all.filter(k => !a.includes(k) && !b.includes(k))); sponAdd(G, 0, 's260'); eq({ cons: 1 }, diff(G, () => FX.endgame(A, G, 0)));
});
// ---- sponsors: lasting effects
c('WIKI', 'Sponsor 221: a border bonus also gives any one bonus still open on the map, inside or outside, and that one stays open.', () => {
  const G = game({ map: 'B' }), p = P(G); sponAdd(G, 0, 's221'); G.pend = [top(G)]; A.place(G, 0, 'enc1', ['4,0'], 't');
  eq(['card', 'clever', 'm10', 'm5', 'rep2', 'x'], WH.legal(G).map(m => m.o).sort()); eq({ money: 10 }, diff(G, () => WH.apply(G, { t: 'choose', o: 'm10' }))); eq(undefined, p.got['2,4']);
});
c('WIKI', 'Sponsor 221 does nothing for a bonus inside the map.', () => { const G = game({ map: 'B' }); sponAdd(G, 0, 's221'); G.pend = [top(G)]; A.place(G, 0, 'enc1', ['2,4'], 't'); eq('turn', top(G).k); });
c('WIKI', 'Sponsor 214: the free move of an action card comes after the action is finished.', () => { const G = game(); sponAdd(G, 0, 's214'); G.afterQ = []; FX.gainedIcons(A, G, 0, ['afr'], WH.icons(G, 0), 'x'); eq([['slotMove'], 'turn'], [G.afterQ.map(e => e.k), top(G).k]); });
[['small', 1, 2], ['small', 3, 0], ['large', 5, 4]].forEach(([w, z, v]) => c('WIKI', 'Sponsor 227 marked ' + w + ': playing a size-' + z + ' animal gives ' + v + ' extra appeal.', () => {
  const a = D.animals.find(x => x.size === z && x.std && !x.rock && !x.water && !Object.keys(x.req).length && x.ab.every(y => /CLEVER|BOOST/.test(y.k)) && x.ap) || D.animals.find(x => x.size === z && x.std && !x.rock && !x.water && !Object.keys(x.req).length);
  const G = game(), p = P(G); p.money = 99; sponAdd(G, 0, 's227'); p.waza = w; T.build(G, 0, 'enc5'); give(G, 0, a.id); act(G, 'animals', 2); const base = a.ap + (a.id === 'a501' ? 0 : 0); eq(base + v, diff(G, () => pick(G, m => m.c === a.id && P(G).bld[m.home].type === 'enc5')).appeal);
}));
c('FAQ', 'Sponsor 228: the extra small animal comes from the hand; the display animal may be taken without it.', () => { const G = game(), p = P(G); p.money = 99; p.up.animals = true; p.rep = 9; sponAdd(G, 0, 's228'); T.build(G, 0, 'enc5'); T.strip(G, 'a404'); G.disp[0] = 'a404'; FX.animalsDone(A, G, { seat: 0, st: 5, side: 2, small: true, n: 1 }); WH.flow(G); eq(['done'], WH.legal(G).map(m => m.t)); pick(G, m => m.t === 'done'); ok(WH.legal(G).some(m => m.t === 'snap' && m.i === 0), 'snap'); });
// ---- animals
c('WIKI', 'Farm friends: the first gives 3 appeal, the second 6, the third 9.', () => {
  const G = game(), p = P(G); p.money = 99; T.build(G, 0, 'petting'); const got = [];
  ['a519', 'a520', 'a523'].forEach(id => { give(G, 0, id); G.cur = 0; G.pend = [{ k: 'turn', seat: 0 }]; act(G, 'animals', 2); got.push(diff(G, () => pick(G, m => m.c === id)).appeal); }); eq([3, 6, 9], got);
});
c('WIKI', 'An animal that asks for a partner zoo asks for one of its own continent.', () => { const G = game(), p = P(G); p.partners = ['eur']; eq(false, WH.reqOk(G, 0, CARD.a403)); p.partners = ['eur', 'afr']; eq(true, WH.reqOk(G, 0, CARD.a403)); });
c('WIKI', 'A sponsor that asks for partner zoos takes any continent.', () => { const G = game(), p = P(G); p.partners = ['eur', 'afr']; eq(true, WH.sponsorOk(G, 0, S(215))); });
c('WIKI', 'Animal 482 needs 1 water space beside it.', () => { const G = game({ map: 'B' }), p = P(G); T.build(G, 0, 'enc2', cs => !A.adjCount(p, cs, 'W')); eq(0, WH.homes(G, 0, CARD.a482).length); T.build(G, 0, 'enc2', cs => A.adjCount(p, cs, 'W')); eq(1, WH.homes(G, 0, CARD.a482).length); });
c('WIKI', 'A bonus action uses its card like a turn does: X-tokens count, a Double token too, then the card goes to slot 1.', () => { const G = game(), p = P(G); setSlot(G, 0, 'sponsors', 4); p.x = 2; p.mult.sponsors = 1; FX.ability(G, 0, 'ACTION_SPONSORS', null, CARD.a430); A.H.after.auto(G, { seat: 0 }); eq([undefined, 1, 2], WH.legal(G).filter(m => m.t === 'extra').map(m => m.x)); WH.apply(G, { t: 'extra', a: 'sponsors', x: 1 }); eq({ money: 5 }, diff(G, () => pick(G, m => m.t === 'sbreak'))); pick(G, m => m.t === 'again' && m.yes); pick(G, m => m.t === 'sbreak'); eq([0, 1], [p.slots.indexOf('sponsors'), p.x]); });
c('FAQ', 'A Double token on a card gives 2 X-tokens when that card is used for the X-token action.', () => { const G = game(), p = P(G); p.mult.build = 1; eq({ x: 2 }, diff(G, () => WH.apply(G, { t: 'xtok', a: 'build' }))); eq({}, p.mult); });
// ---- projects
c('WIKI', 'Putting out a release project gives 1 reputation; supporting one that lies there does not.', () => {
  const run = from => { const G = game({ n: 3 }), p = P(G); icons(G, 0, { cont: ['eur'], size: 1 }); if (from === 'hand') give(G, 0, 'p113'); else { T.strip(G, 'p113'); G.played.push('p113'); G.slots.p113 = [null, null, null]; } act(G, 'assoc', 5); return diff(G, () => pick(G, m => m.p === 'p113')).rep || 0; };
  eq([1, 0], [run('hand'), run('board')]);
});
c('WIKI', 'Breeding projects: one animal of the kind with a partner zoo of its continent opens all three levels.', () => { const G = game({ n: 3 }), p = P(G); icons(G, 0, { cat: ['bird'], cont: ['asi'] }); p.partners = ['eur']; eq(0, WH.projectSlots(G, 0, 'p123').length); p.partners = ['asi']; eq([0, 1, 2], WH.projectSlots(G, 0, 'p123').map(x => x.slot)); });
c('RB', 'A base project played from the hand lies above the board: it can be pushed off, and the any-icon tokens of 215 and 218 do not work on it.', () => { const G = game({ n: 3 }), p = P(G), id = A.BASE_PROJ.find(x => !G.base.includes(x) && CARD[x].icon === 'afr') || A.BASE_PROJ.find(x => !G.base.includes(x) && CARD[x].slots[2].need === 2), k = CARD[id].icon; icons(G, 0, iconSet(k, 2)); p.hand.push(id); act(G, 'assoc', 5); pick(G, m => m.p === id); eq([true, 3], [G.played.includes(id), G.base.length]); sponAdd(G, 1, 's215'); P(G, 1).spTok.s215 = 2; icons(G, 1, iconSet(k, 3)); eq([], WH.projectSlots(G, 1, id).filter(x => x.wild)); });
// ---- final cards
c('RB', 'An extra final card kept after somebody reached 10 conservation scores as well.', () => { const G = game(), p = P(G); G.tenDone = true; p.finals = ['f007', 'f008']; p.rep = 9; for (let i = 0; i < 3; i++) p.spons.push(['s223', 's240', 's239'][i]); WH.finish(G); eq(3, p.cons); });
c('RB', 'Nobody reached 10 conservation: only the weakest final card goes, all others score.', () => { const G = game(), p = P(G); p.finals = ['f007', 'f008', 'f001']; p.rep = 9; ['s223', 's240', 's239'].forEach(x => p.spons.push(x)); WH.finish(G); eq([3, 2], [p.cons, p.finals.length]); });
// ---- solo and the friendly game
const soloEff = (n, o) => { const G = game(o), p = P(G), a = CARD['a' + n]; if (G.pl[1]) { P(G, 1).appeal = 40; P(G, 1).cons = 5; } if (o.friendly) G.friendly = true; G.afterQ = []; const h = p.hand.length, d = diff(G, () => FX.ability(G, 0, a.ab[0].k, a.ab[0].v, a)); return p.hand.length > h ? 'draw ' + (p.hand.length - h) : d.x ? 'x ' + d.x : G.afterQ.length ? { slotMove: 'wit', drive: 'drive' }[G.afterQ[0].k] : 'nothing'; };
Object.keys(PUB.SOLO).forEach(n => c('RB', 'Solo, or a group that plays without attacks: animal ' + n + ' has its solo effect (' + PUB.SOLO[n] + ').', () => { eq([PUB.SOLO[n], PUB.SOLO[n]], [soloEff(n, { n: 1 }), soloEff(n, { n: 2, friendly: true })]); }));
c('RB', 'A friendly game leaves the rival alone: no token, no lost card or money.', () => { const G = game(); G.friendly = true; P(G, 1).appeal = 50; P(G, 1).cons = 5; give(G, 1, 's220'); const b = JSON.stringify(P(G, 1)); ['VENOM', 'CONSTRICTION', 'PILFERING_1', 'PILFERING_2', 'HYPNOSIS'].forEach(k => FX.ability(G, 0, k, 2, D.animals[0])); eq(b, JSON.stringify(P(G, 1))); });
c('RB', 'Solo: the final card that compares you with your neighbour is never dealt; another one is drawn.', () => { for (let s = 1; s < 60; s++) { const G = WH.newGame({ players: 1, seed: s, solo: 'normal' }); eq([2, false], [G.pl[0].finals.length, G.pl[0].finals.concat(G.finDeck).includes('f009')]); } });
c('RB', 'Solo challenge: cards, final cards, base projects and tiles of a finished game stay out of the next one; the third game takes 3 used tiles back.', () => {
  let box = null; const seen = {}, tiles = [];
  for (let g = 0; g < 3; g++) {
    const G = WH.newGame({ players: 1, seed: 5 + g, solo: 'normal', box }), mine = G.pl[0].hand.concat(G.pl[0].finals, G.base), t = G.tiles[5].concat(G.tiles[8]); ok(mine.every(x => !seen[x]), 'no used card in game ' + (g + 1)); tiles.push(t);
    let n = 0; while (!G.over && n++ < 4000) WH.apply(G, WH.legal(G)[0]);
    ok(G.over, 'game ' + (g + 1) + ' ends'); box = WH.leftover(G); mine.forEach(x => { seen[x] = 1; }); G.pl[0].zoo.concat(G.pl[0].spons, G.disc).forEach(x => { seen[x] = 1; });
  }
  eq([0, 1], [tiles[1].filter(x => tiles[0].includes(x)).length, tiles[2].filter(x => !tiles[0].concat(tiles[1]).includes(x)).length]); eq(4, new Set(tiles[2]).size);
});
// ---- three rules that had no test
c('RB', 'A new reptile house takes in each fitting animal by choice; the smallest enclosure that fits the animal is emptied.', () => {
  const G = game({ map: 'B' }), p = P(G), a = T.build(G, 0, 'enc3'), b = T.build(G, 0, 'enc2'); [[a, 'a470'], [b, 'a474']].forEach(([e, id]) => { T.strip(G, id); p.zoo.push(id); e.occ = true; e.an.push(id); });
  G.pend = [top(G)]; A.place(G, 0, 'reptile', A.legalPlacements(G, 0, 'reptile')[0], 't'); G.pend = G.pend.filter(e => e.k === 'turn' || e.k === 'moveIn'); eq(['a470', 'a474', null], WH.legal(G).map(m => m.c || null));
  WH.apply(G, { t: 'moveIn', c: 'a474' }); WH.apply(G, { t: 'skip' }); const h = p.bld.find(x => x.type === 'reptile'); eq([1, ['a474'], true, false], [h.tok, h.an, a.occ, b.occ]);
});
c('RB', 'Releasing an animal out of the reptile house frees its spaces there.', () => {
  const G = game({ map: 'B', n: 3 }), p = P(G), h = T.build(G, 0, 'reptile'); T.strip(G, 'a470'); p.zoo.push('a470'); h.an.push('a470'); h.tok = 1; p.appeal = 20; T.strip(G, 'p121'); G.played = ['p121']; G.slots.p121 = [null, null, null];
  act(G, 'assoc', 5); eq({ appeal: -6 }, diff(G, () => pick(G, m => m.animal === 'a470'))); eq([0, [], false], [h.tok, h.an, p.zoo.includes('a470')]);
});
c('RB', 'The display is refilled only after the whole turn.', () => { const G = game(), p = P(G); upgrade(G, 0, 'cards'); p.rep = 4; act(G, 'cards', 4); pick(G, m => m.t === 'pick'); pick(G, m => m.from === 0); eq(5, G.disp.filter(Boolean).length); pick(G, m => m.from === 1); eq(4, G.disp.filter(Boolean).length); T.settle(G); eq(6, G.disp.filter(Boolean).length); });
c('RB', 'Reputation 1, 2-3, 4-6, 7-9, 10-12 and 13-15 reach display places 1 to 6.', () => { const p = P(game()); eq([1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6], Array.from({ length: 15 }, (x, i) => { p.rep = i + 1; return WH.folderMax(p); })); });
module.exports = C;
if (require.main === module) { let f = 0; C.forEach(x => { try { x.fn(); } catch (e) { f++; console.log('FAIL', x.text.slice(0, 130), '::', e.message.slice(0, 220)); } }); console.log(C.length + ' cases, ' + f + ' fail'); process.exit(f ? 1 : 0); }
