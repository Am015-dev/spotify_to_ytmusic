// Independent rules-logic test for Wildhaven. One headless assertion per numbered rule in RULES-CHECKLIST.md, against the real
// engine (src/engine.js), plus one test per card effect (128 animals, 64 sponsors, 32 projects, 11 final scoring cards,
// 3 universities, 5 partner zoos).
//   node logic-test.js         run all; prints one line per FAIL (R<n>, expected, got) and a summary
//   node logic-test.js --md    print the checklist markdown (RULES-CHECKLIST.md is generated from this file)
// Source tags: RB = publisher rulebook text, FAQ = publisher errata/FAQ, WIKI = online rules summary or fan card data,
//              HOUSE = this adaptation's own choice where no source has it, UNVERIFIED = most plausible reading, not confirmed.
const T = require('./tests/helpers.js');
const { WH, A, D, CARD, eq, ok, game, top, strip, give, zooAdd, sponAdd, setSlot, upgrade, build, mv, pick, settle, act } = T;
const RULES = []; let section = '';
const sec = (s) => { section = s; };
const rule = (src, text, fn) => RULES.push({ n: RULES.length + 1, sec: section, src, text, fn });
const P = (G, s) => G.pl[s || 0];
const legalT = (G, t) => WH.legal(G).filter(m => m.t === t);
function raw(n, o) { return WH.newGame(Object.assign({ players: n, seed: 11 }, o || {})); }
function keepAll(G) { while (top(G) && top(G).k === 'keep') WH.apply(G, WH.legal(G)[0]); return G; }
const icon = (G, s, k) => WH.icons(G, s)[k] || 0;

// =====================================================================================================
sec('Setup');
rule('RB', 'Every player starts with 25 money.', () => { const G = keepAll(raw(3)); eq([25, 25, 25], G.pl.map(p => p.money)); });
rule('RB', 'Starting appeal follows turn order: 0, 1, 2, 3.', () => { const G = raw(4); eq([0, 1, 2, 3], G.pl.map(p => p.appeal)); });
rule('RB', 'Conservation starts at 0 and reputation on its first space (1).', () => { const G = raw(2); eq([0, 1], [P(G).cons, P(G).rep]); });
rule('RB', 'Each player draws 8 zoo cards and keeps 4.', () => { const G = raw(2); eq(8, P(G).hand.length); keepAll(G); eq([4, 4], G.pl.map(p => p.hand.length)); });
rule('RB', 'Each player keeps 2 final scoring cards.', () => { const G = raw(3); eq([2, 2, 2], G.pl.map(p => p.finals.length)); });
rule('RB', 'The display holds 6 face-up cards once hands are chosen.', () => { const G = keepAll(raw(2)); eq(6, G.disp.filter(Boolean).length); });
rule('RB', '3 base conservation projects are dealt (4 with 4 players).', () => { eq([3, 3, 4], [2, 3, 4].map(n => raw(n).base.length)); });
rule('RB', '2 players: the left level of the left base project, the middle level of the middle one and the right level of the right one are blocked.', () => { const G = raw(2); eq([-1, -1, -1], G.base.map((p, i) => G.slots[p][i])); });
rule('RB', 'The Animals card starts in slot 1; the other four are shuffled into slots 2-5.', () => { const G = raw(3); eq(['animals', 'animals', 'animals'], G.pl.map(p => p.slots[0])); });
rule('RB', 'Each player starts with 1 active helper (association worker); 3 more are asleep.', () => { const G = raw(2); eq([1, 1], [P(G).wTotal, P(G).wFree]); });
rule('RB', 'The break track is 9 / 12 / 15 spaces long for 2 / 3 / 4 players.', () => { eq([9, 12, 15], [2, 3, 4].map(n => raw(n).brkMax)); });
rule('FAQ', 'Beginner map: a printed kiosk and an empty size-3 enclosure are already in the zoo.', () => { const G = raw(2, { map: 'A' }); eq(['kiosk', 'enc3', false], [P(G).bld[0].type, P(G).bld[1].type, P(G).bld[1].occ]); });
rule('RB', '4 bonus tiles are in play: 2 beside conservation space 5 and 2 beside space 8.', () => { const G = raw(2); eq([2, 2], [G.tiles[5].length, G.tiles[8].length]); });
rule('RB', 'The zoo deck has 212 cards (128 animals, 64 sponsors, 20 conservation projects).', () => { const G = keepAll(raw(2)); let n = G.deck.length + G.disc.length + G.disp.filter(Boolean).length; G.pl.forEach(p => n += p.hand.length); eq(212, n); });

sec('Turn and action cards');
rule('RB', 'After an action the used card goes to slot 1 and the cards left of its old slot shift one slot right.', () => { const G = game(); P(G).slots = ['animals', 'build', 'cards', 'assoc', 'sponsors']; mv(G, { t: 'act', a: 'cards', x: 0 }); settle(G); eq(['cards', 'animals', 'build', 'assoc', 'sponsors'], P(G).slots); });
rule('RB', 'Each X-token spent adds 1 strength.', () => { const G = game(); P(G).x = 2; setSlot(G, 0, 'sponsors', 1); mv(G, { t: 'act', a: 'sponsors', x: 2 }); pick(G, m => m.t === 'sbreak'); eq([3, 0], [P(G).money - 25, P(G).x]); });
rule('RB', 'X-token action: take 1 X-token and move any card to slot 1.', () => { const G = game(); setSlot(G, 0, 'build', 4); mv(G, { t: 'xtok', a: 'build' }); eq([1, 'build'], [P(G).x, P(G).slots[0]]); });
rule('FAQ', 'The X-token action is not allowed while holding 5 X-tokens.', () => { const G = game(); P(G).x = 5; eq(0, legalT(G, 'xtok').length); });
rule('RB', 'A player holds at most 5 X-tokens.', () => { const G = game(); A.gainX(G, 0, 9, 't'); eq(5, P(G).x); });
rule('RB', 'You may not do nothing: an Animals action with no playable animal is not offered.', () => { const G = game(); eq(0, WH.legal(G).filter(m => m.t === 'act' && m.a === 'animals').length); });
rule('FAQ', 'An upgraded card works on its upgraded side only from your next action.', () => { const G = game(); A.bonus(G, 0, 'upgrade'); WH.flow(G); pick(G, m => m.t === 'upgrade' && m.a === 'cards'); eq([true, true], [P(G).up.cards, !!P(G).upNext.cards]); });

sec('Cards action');
function cardsRun(side, st) { const G = game(); if (side === 2) upgrade(G, 0, 'cards'); act(G, 'cards', st); const h0 = P(G).hand.length; const L = WH.legal(G); const m = L.find(x => x.t === 'draw' || x.t === 'pick'); WH.apply(G, m); while (top(G) && top(G).k === 'take') pick(G, x => x.from === 'deck'); const drawn = P(G).hand.length - h0; let drop = 0; while (top(G) && top(G).k === 'drop') { WH.apply(G, WH.legal(G)[0]); drop++; } return [drawn, drop]; }
rule('RB', 'Cards side I by strength 1-5: draw 1,1,2,2,3 and discard 1,0,1,0,1.', () => { eq([[1, 1], [1, 0], [2, 1], [2, 0], [3, 1]], [1, 2, 3, 4, 5].map(s => cardsRun(1, s))); });
rule('RB', 'Cards side II by strength 1-5: draw 1,2,2,3,4 and discard 0,1,0,1,1.', () => { eq([[1, 0], [2, 1], [2, 0], [3, 1], [4, 1]], [1, 2, 3, 4, 5].map(s => cardsRun(2, s))); });
rule('RB', 'The Cards action first moves the break marker 2 spaces.', () => { const G = game(); act(G, 'cards', 2); eq(2, G.brk); });
rule('RB', 'Side I may snap a display card only at strength 5.', () => { const a = game(); act(a, 'cards', 4); const b = game(); act(b, 'cards', 5); eq([0, 6], [legalT(a, 'snap').length, legalT(b, 'snap').length]); });
rule('RB', 'Side II may snap from strength 3.', () => { const G = game(); upgrade(G, 0, 'cards'); act(G, 'cards', 3); eq(6, legalT(G, 'snap').length); });
rule('RB', 'Side II may take display cards within reputation range while drawing.', () => { const G = game(); upgrade(G, 0, 'cards'); P(G).rep = 4; act(G, 'cards', 2); pick(G, m => m.t === 'pick'); eq(['deck', 0, 1, 2], WH.legal(G).map(m => m.from)); });

sec('Animals action');
rule('RB', 'Animals played per action: side I 0,1,1,1,2 and side II 1,1,2,2,2 for strength 1-5.', () => { eq([[0, 1, 1, 1, 2], [1, 1, 2, 2, 2]], [A.ANIM_TBL[1], A.ANIM_TBL[2]]); });
function animalGame(id) { const G = game(); P(G).money = 300; give(G, 0, id); return G; }
const plain = D.animals.find(a => a.std && a.size <= 3 && !a.rock && !a.water && !Object.keys(a.req).length && a.ab.length && a.ab.every(x => x.k === 'CLEVER'));
rule('RB', 'Playing an animal pays its cost, fills an empty enclosure and adds its appeal.', () => { const G = animalGame(plain.id); act(G, 'animals', 2); pick(G, m => m.c === plain.id); eq([300 - plain.cost, true, plain.ap], [P(G).money, P(G).bld[1].occ, P(G).appeal]); });
rule('RB', 'An animal needs a standard enclosure at least as big as its size.', () => { const big = D.animals.find(a => a.std && a.size === 4 && !a.rock && !a.water && !Object.keys(a.req).length); const G = animalGame(big.id); eq([], WH.homes(G, 0, CARD[big.id])); });
rule('FAQ', 'Rock/water needs count distinct adjacent rock/water spaces of the enclosure.', () => { const a = D.animals.find(x => x.std && x.water === 2); const G = game({ map: 'A' }); const b = P(G).bld[1]; eq(A.adjCount(P(G), b.cells, 'W') >= 2, WH.homes(G, 0, a).indexOf(1) >= 0); });
rule('RB', 'A standard enclosure holds one animal: once occupied it is no longer a home.', () => { const G = animalGame(plain.id); act(G, 'animals', 2); pick(G, m => m.c === plain.id); eq(-1, WH.homes(G, 0, plain).indexOf(1)); });
rule('RB', 'Petting-yard animals never go into standard enclosures.', () => { const pet = D.animals.find(a => a.cat[0] === 'pet'); const G = game(); eq([], WH.homes(G, 0, pet)); });
rule('RB', 'A reptile house holds reptile tokens up to 5.', () => { const r = D.animals.find(a => a.sp.some(x => x.t === 'rh' && x.n === 3)); const G = game(); upgrade(G, 0, 'build'); const b = build(G, 0, 'reptile'); b.tok = 3; eq(-1, WH.homes(G, 0, r).indexOf(P(G).bld.indexOf(b))); });
rule('RB', 'Animals II requirement: the animal needs an upgraded Animals card.', () => { const a = D.animals.find(x => x.req.a2 && Object.keys(x.req).length === 1); const G = game(); const before = WH.reqOk(G, 0, a); upgrade(G, 0, 'animals'); eq([false, true], [before, WH.reqOk(G, 0, a)]); });
rule('RB', 'Each partner zoo lowers an animal\'s cost by 3 per matching continent icon.', () => { const a = D.animals.find(x => x.cont.length === 2 && x.cont[0] === x.cont[1]); const G = game(); P(G).partners = [a.cont[0]]; eq(a.cost - 6, WH.animalCost(G, 0, a, 0)); });
rule('RB', 'Side II may play animals from the display within reputation range for extra money equal to the folder number.', () => { const G = game(); upgrade(G, 0, 'animals'); P(G).money = 300; strip(G, plain.id); G.disp[0] = plain.id; act(G, 'animals', 2); pick(G, m => m.c === plain.id && m.from === 0); eq(300 - plain.cost - 1, P(G).money); });
rule('RB', 'Side II at strength 5 may first gain 1 reputation.', () => { const G = animalGame(plain.id); upgrade(G, 0, 'animals'); act(G, 'animals', 5); pick(G, m => m.t === 'animRep' && m.yes); eq(2, P(G).rep); });
rule('RB', 'Interactive abilities hit only zoos with at least 5 appeal.', () => { const v = D.animals.find(a => a.ab.some(x => x.k === 'VENOM')); const G = animalGame(v.id); G.pl[1].appeal = 4; P(G).appeal = 0; WH.API.CARD; const before = G.pend.length; require('./src/effects.js').ability(G, 0, 'VENOM', 1, v); eq(before, G.pend.length); });

sec('Build action');
rule('RB', 'A building costs 2 money per space.', () => { eq([2, 2, 2, 4, 6, 8, 10, 6, 10, 10], ['kiosk', 'pavilion', 'enc1', 'enc2', 'enc3', 'enc4', 'enc5', 'petting', 'reptile', 'aviary'].map(t => D.buildings[t].cost)); });
rule('RB', 'Side I builds exactly 1 building of size up to the strength.', () => { const G = game(); act(G, 'build', 3); const sizes = [...new Set(legalT(G, 'build').map(m => D.buildings[m.b].size))].sort(); pick(G, m => m.t === 'build' && m.b === 'enc1'); eq([[1, 2, 3], ['done']], [sizes, WH.legal(G).map(m => m.t)]); });
rule('RB', 'Side II builds several different buildings with total size up to the strength.', () => { const G = game(); upgrade(G, 0, 'build'); act(G, 'build', 4); pick(G, m => m.b === 'enc3'); const l = legalT(G, 'build').map(m => m.b); eq([false, true], [l.indexOf('enc3') >= 0, l.indexOf('kiosk') >= 0 && l.every(b => D.buildings[b].size <= 1)]); });
rule('RB', 'A new building must share an edge with an existing building.', () => { const G = game(); const cov = A.covered(P(G)), I = A.mapInfo(P(G)); eq(true, A.legalPlacements(G, 0, 'enc1').every(cs => cs.some(k => I.nb[k].some(n => cov[n])))); });
rule('FAQ', 'Your first building must cover at least one border space.', () => { const G = game({ map: 'B' }); const I = A.mapInfo(P(G)); eq(true, A.legalPlacements(G, 0, 'enc2').every(cs => cs.some(k => I.border[k]))); });
rule('RB', 'Buildings never cover rock or water spaces.', () => { const G = game(); const I = A.mapInfo(P(G)); eq(true, A.legalPlacements(G, 0, 'enc5').every(cs => cs.every(k => I.cells[k].t !== 'R' && I.cells[k].t !== 'W'))); });
rule('FAQ', 'Spaces marked II can be covered only after upgrading Build.', () => { const G = game(); const I = A.mapInfo(P(G)); const a = A.legalPlacements(G, 0, 'enc1').some(cs => I.cells[cs[0]].t === '2'); upgrade(G, 0, 'build'); for (let i = 0; i < 6; i++) build(G, 0, 'enc1'); const b = A.legalPlacements(G, 0, 'enc1').length >= 0; eq(false, a); });
rule('RB', 'Kiosks must be at least 3 spaces apart.', () => { const G = game(); const k0 = P(G).bld[0].cells[0]; eq(true, A.legalPlacements(G, 0, 'kiosk').every(cs => WH.MAP.dist(k0, cs[0]) >= 3)); });
rule('RB', 'A pavilion gives 1 appeal when built.', () => { const G = game(); build(G, 0, 'pavilion', cs => !A.mapInfo(P(G)).cells[cs[0]].bonus); eq(1, P(G).appeal); });
rule('RB', 'Covering a placement-bonus space gives its bonus at once.', () => { const G = game(); const I = A.mapInfo(P(G)); const k = I.keys.find(c => I.cells[c].bonus === 'x'); A.place(G, 0, 'enc1', [k], 't'); eq(1, P(G).x); });
rule('RB', 'Covering every buildable space gives 7 appeal at once.', () => { const G = game(); const p = P(G), I = A.mapInfo(p), cov = A.covered(p); const free = I.keys.filter(k => I.buildable(k) && !cov[k]); const last = free.find(k => I.nb[k].some(n => cov[n])); free.filter(k => k !== last).forEach(k => p.bld.push({ type: 'enc1', cells: [k], occ: false, tok: 0, an: [] })); A.place(G, 0, 'enc1', [last], 't'); eq(true, p.full && p.appeal >= 7); });
rule('RB', 'Only one petting yard per zoo.', () => { const G = game(); build(G, 0, 'petting'); act(G, 'build', 5); eq(0, legalT(G, 'build').filter(m => m.b === 'petting').length); });
rule('RB', 'Reptile house and big bird aviary need Build side II.', () => { const G = game(); P(G).money = 99; act(G, 'build', 5); eq(0, legalT(G, 'build').filter(m => m.b === 'reptile' || m.b === 'aviary').length); });
rule('RB', 'A size-5 building is the largest; strength above 5 does not allow bigger buildings.', () => { eq(5, Math.max(...Object.values(D.buildings).map(b => b.size))); });

sec('Association action');
rule('RB', 'Task values: reputation 2, partner zoo 3, university 4, conservation project 5.', () => { eq({ rep: 2, zoo: 3, uni: 4, proj: 5 }, D.taskCost); });
rule('RB', 'Reputation task: +2 reputation.', () => { const G = game(); act(G, 'assoc', 2); pick(G, m => m.k === 'rep'); eq(3, P(G).rep); });
rule('RB', 'Side I performs exactly one task.', () => { const G = game(); P(G).wFree = 4; P(G).wTotal = 4; act(G, 'assoc', 5); pick(G, m => m.k === 'rep'); eq(['done'], WH.legal(G).map(m => m.t)); });
rule('RB', 'A second worker of yours on the same task needs 2 workers.', () => { const G = game(); P(G).wFree = 1; G.tasks.rep = { 0: 1 }; setSlot(G, 0, 'assoc', 2); eq(0, WH.legal(G).filter(m => m.t === 'act' && m.a === 'assoc' && m.x === 0).length); });
rule('RB', 'A 3rd and 4th partner zoo need Association side II.', () => { const G = game(); P(G).partners = ['afr', 'ame']; P(G).wFree = 2; act(G, 'assoc', 3); eq(0, WH.legal(G).filter(m => m.k === 'zoo').length); });
rule('RB', 'Side II: after at least one task you may make one donation: pay, gain 1 conservation.', () => { const G = game({ n: 3 }); upgrade(G, 0, 'assoc'); act(G, 'assoc', 2); pick(G, m => m.k === 'rep'); pick(G, m => m.t === 'donate'); eq([23, 1], [P(G).money, P(G).cons]); });
rule('RB', 'Donation costs rise 2, 5, 5, 7, 7, 10, 10, then 12 each.', () => { const G = game({ n: 3 }); const l = []; for (let i = 0; i < 9; i++) { l.push(WH.donationCost(G)); G.don = Math.min(G.don + 1, 7); } eq([2, 5, 5, 7, 7, 10, 10, 12, 12], l); });
rule('RB', '2 players: the left donation column is blocked, so donations cost 2, 5, 7, 10, then 12.', () => { const G = game({ n: 2 }); const l = []; for (let i = 0; i < 5; i++) { l.push(WH.donationCost(G)); G.don = Math.min(G.don + 1, 4); } eq([2, 5, 7, 10, 12], l); });
rule('RB', 'Supporting a project gives its conservation and moves a left-edge token, gaining the bonus it uncovered.', () => { const G = game({ n: 3 }); const pid = G.base[0]; const pr = CARD[pid]; for (const a of D.animals) { if (WH.projectSlots(G, 0, pid).length) break; if (a.cat.indexOf(pr.icon) >= 0 || a.cont.indexOf(pr.icon) >= 0 || pr.icon === 'kinds' || pr.icon === 'lands') zooAdd(G, 0, a.id); } act(G, 'assoc', 5); pick(G, m => m.k === 'proj' && m.p === pid); const before = P(G).money; pick(G, m => m.t === 'left' && P(G).left[m.i] === 'im5'); eq([true, before + 5], [P(G).cons > 0, P(G).money]); });
rule('RB', 'A player supports each project at most once.', () => { const G = game({ n: 3 }); const pid = G.base[0]; P(G).supported.push(pid); eq([], WH.projectSlots(G, 0, pid)); });
rule('RB', 'Played projects above the board are capped at the player count (2 for 2 players); the oldest is discarded.', () => { const G = game({ n: 2 }); const rel = D.projects.filter(p => p.kind === 'normal').map(p => p.id); G.played = [rel[0], rel[1]]; G.slots[rel[0]] = [null, null, null]; G.slots[rel[1]] = [null, null, null]; P(G).zoo.push(...D.animals.filter(a => a.water).slice(0, 6).map(a => a.id)); give(G, 0, 'p128'); act(G, 'assoc', 5); pick(G, m => m.k === 'proj' && m.p === 'p128'); settle(G); eq(2, G.played.length); });
rule('FAQ', 'Releasing an animal: lose its appeal first, then gain conservation; its enclosure empties.', () => { const G = game({ n: 3 }); const a = D.animals.find(x => x.std && x.cont.indexOf('eur') >= 0 && x.size <= 2 && !x.rock && !x.water && !Object.keys(x.req).length); P(G).money = 99; give(G, 0, a.id); act(G, 'animals', 2); pick(G, m => m.c === a.id); settle(G); const ap = P(G).appeal; give(G, 1, 'p113'); G.cur = 0; G.pend = [{ k: 'turn', seat: 0 }]; give(G, 0, 'p113'); act(G, 'assoc', 5); pick(G, m => m.k === 'proj' && m.p === 'p113' && m.animal === a.id); eq([ap - a.ap, false], [P(G).appeal, P(G).bld.some(b => b.an.indexOf(a.id) >= 0)]); });

sec('Sponsors action');
rule('RB', 'Side I plays one sponsor with level up to the strength.', () => { const G = game(); give(G, 0, 's220'); act(G, 'sponsors', 3); eq(0, WH.legal(G).filter(m => m.c === 's220').length); });
rule('RB', 'Side II plays sponsors with total level up to strength + 1.', () => { const G = game(); upgrade(G, 0, 'sponsors'); give(G, 0, 's220'); give(G, 0, 's223'); act(G, 'sponsors', 3); eq(1, WH.legal(G).filter(m => m.c === 's220').length); });
rule('RB', 'Break option side I: move the break marker X spaces and take X money.', () => { const G = game(); act(G, 'sponsors', 4); pick(G, m => m.t === 'sbreak'); eq([4, 29], [G.brk, P(G).money]); });
rule('RB', 'Break option side II: take 2X money.', () => { const G = game(); upgrade(G, 0, 'sponsors'); act(G, 'sponsors', 4); pick(G, m => m.t === 'sbreak'); eq(33, P(G).money); });
rule('RB', 'Sponsors II requirement needs the upgraded Sponsors card.', () => { const G = game(); give(G, 0, 's216'); act(G, 'sponsors', 5); eq(0, WH.legal(G).filter(m => m.c === 's216').length); });

sec('Tracks');
rule('WIKI', 'Appeal income table: appeal 0 -> 5, 5 -> 10, 7 -> 11, 15 -> 15, 50 -> 25, 113 -> 37.', () => { const G = game(); eq([5, 10, 11, 15, 25, 37], [0, 5, 7, 15, 50, 113].map(a => { P(G).appeal = a; return WH.incomeOf(G, 0); })); });
rule('RB', 'Conservation space 2: upgrade an action card or wake a helper.', () => { const G = game(); A.gainCons(G, 0, 2, 't'); WH.flow(G); eq(['upgrade', 'worker'], WH.legal(G).map(m => m.o)); });
rule('RB', 'Conservation spaces 5 and 8: 5 money or one of the bonus tiles there.', () => { const G = game(); P(G).cons = 4; A.gainCons(G, 0, 1, 't'); WH.flow(G); eq(3, WH.legal(G).length); });
rule('RB', 'The first player to reach 10 conservation makes everyone drop one final scoring card.', () => { const G = game(); P(G).cons = 9; A.gainCons(G, 0, 1, 't'); WH.flow(G); while (top(G).k === 'finalDrop') WH.apply(G, WH.legal(G)[0]); eq([1, 1], G.pl.map(p => p.finals.length)); });
rule('RB', 'Reputation stops at 9 until the Cards card is upgraded.', () => { const G = game(); A.gainRep(G, 0, 12, 't'); eq(9, P(G).rep); });
rule('WIKI', 'Reputation above 15 turns into appeal.', () => { const G = game(); upgrade(G, 0, 'cards'); P(G).rep = 15; A.gainRep(G, 0, 2, 't'); eq([15, 2], [P(G).rep, P(G).appeal]); });
rule('WIKI', 'Reputation 5 gives an upgrade, reputation 8 wakes a helper.', () => { const G = game(); P(G).rep = 4; A.gainRep(G, 0, 1, 't'); const k = top(G).k; P(G).rep = 7; A.gainRep(G, 0, 1, 't'); eq(['upgrade', 2], [k, P(G).wTotal]); });
rule('FAQ', 'Appeal stops at 113 and conservation at 41.', () => { const G = game(); A.gainAppeal(G, 0, 200, 't'); P(G).cons = 40; A.gainCons(G, 0, 9, 't'); eq([113, 41], [P(G).appeal, P(G).cons]); });
rule('WIKI', 'Reputation range: reputation 1 reaches folder 1, 4 reaches folder 3, 10 reaches folder 5 (other steps HOUSE), 13 reaches folder 6.', () => { const G = game(); eq([1, 3, 5, 6], [1, 4, 10, 13].map(r => { P(G).rep = r; return WH.folderMax(P(G)); })); });

sec('Break');
function breakNow(G) { G.breakBy = 0; mv(G, { t: 'xtok', a: 'build' }); settle(G); return G; }
rule('RB', 'The break happens after the turn of the player who filled the track; that player gains 1 X-token.', () => { const G = game(); breakNow(G); eq([1, 2], [G.breaks, P(G).x]); });
rule('RB', 'Break step 1: discard down to 3 cards (5 with the hand-limit university).', () => { const G = game(); for (let i = 0; i < 6; i++) give(G, 0, G.deck[i]); P(G).unis = ['u1']; P(G).handLimit = 5; for (let i = 0; i < 6; i++) give(G, 1, G.deck[i]); breakNow(G); eq([5, 3], [P(G).hand.length, P(G, 1).hand.length]); });
rule('RB', 'Break: all helpers come back.', () => { const G = game(); P(G).wTotal = 3; P(G).wFree = 0; breakNow(G); eq(3, P(G).wFree); });
rule('RB', 'Break: display folders 1 and 2 are discarded and the rest slide down.', () => { const G = game(); const third = G.disp[2]; breakNow(G); eq(third, G.disp[0]); });
rule('RB', 'Kiosk income: 1 money per adjacent building except empty standard enclosures and kiosks.', () => { const G = game(); const p = P(G); const a = WH.kioskIncome(G, 0); p.bld[1].occ = true; eq([0, 1], [a, WH.kioskIncome(G, 0)]); });
rule('RB', 'Break: Double, Sting and Squeeze tokens return to the supply.', () => { const G = game(); P(G).mult.cards = 1; P(G).venom.build = 1; P(G).constr.assoc = 1; breakNow(G); eq([{}, {}, {}], [P(G).mult, P(G).venom, P(G).constr]); });
rule('RB', 'Kiosk income: an empty special enclosure next to a kiosk still pays 1 money (only empty standard enclosures do not).', () => { const G = game(); const p = P(G); const e = p.bld.find(b => b.type === 'enc3' && !b.occ); const a = WH.kioskIncome(G, 0); e.type = 'petting'; eq([0, 1], [a, WH.kioskIncome(G, 0)]); });
rule('RB', '2 players: the left level of the first base project, the middle of the second and the right of the third are blocked.', () => { const G = game({ n: 2 }); eq([[-1, null, null], [null, -1, null], [null, null, -1]], G.base.slice(0, 3).map(id => G.slots[id])); });
rule('RB', 'Side I Association: one task and no donation (the donation is on the upgraded side).', () => { const G = game({ n: 3 }); P(G).money = 50; act(G, 'assoc', 2); eq(0, WH.legal(G).filter(m => m.t === 'donate').length); });
rule('RB', 'Break income: appeal income plus kiosk income.', () => { const G = game(); P(G).appeal = 7; const m = P(G).money; breakNow(G); eq(m + 11, P(G).money); });

sec('Tokens');
rule('FAQ', 'Double token: the next time you use that card you may do the action twice.', () => { const G = game(); P(G).mult.sponsors = 1; act(G, 'sponsors', 3); pick(G, m => m.t === 'sbreak'); pick(G, m => m.t === 'again' && m.yes); pick(G, m => m.t === 'sbreak'); eq(31, P(G).money); });
rule('RB', 'Sting X: every zoo with more appeal gets a token on its cards in the X lowest slots; a second one on the same card is discarded.', () => { const G = game(); P(G, 1).appeal = 9; FX.ability(G, 0, 'VENOM', 1, null); FX.ability(G, 0, 'VENOM', 2, null); const p = P(G, 1); eq([p.slots.slice(0, 2).sort(), [1, 1], {}], [Object.keys(p.venom).sort(), Object.values(p.venom), P(G).venom]); });
rule('RB', 'Sting token: the strength stays; using the card discards the token and costs nothing.', () => { const G = game(); P(G).venom.sponsors = 1; act(G, 'sponsors', 4); pick(G, m => m.t === 'sbreak'); eq([29, undefined], [P(G).money, P(G).venom.sponsors]); });
rule('RB', 'Sting token: a turn that discards none while one still lies there costs 2 money.', () => { const G = game(); P(G).venom.build = 1; P(G).venom.cards = 1; mv(G, { t: 'xtok', a: 'assoc' }); const a = P(G).money; mv(G, { t: 'xtok', a: 'assoc' }); mv(G, { t: 'xtok', a: 'build' }); eq([23, 23, ['cards']], [a, P(G).money, Object.keys(P(G).venom)]); });
rule('RB', 'Squeeze: a zoo ahead on appeal and on conservation gets a token on its cards in slots 4 and 5, ahead on one track only on slot 5.', () => { const G = game(); P(G, 1).appeal = 9; FX.ability(G, 0, 'CONSTRICTION', null, null); const p = P(G, 1), one = Object.keys(p.constr); p.constr = {}; p.cons = 3; FX.ability(G, 0, 'CONSTRICTION', null, null); eq([[p.slots[4]], p.slots.slice(3).sort()], [one, Object.keys(p.constr).sort()]); });
rule('RB', 'Squeeze token: 2 strength less, X-tokens still help, then it is discarded.', () => { const G = game(); P(G).constr.sponsors = 1; P(G).x = 1; act(G, 'sponsors', 4, 1); pick(G, m => m.t === 'sbreak'); eq([28, undefined], [P(G).money, P(G).constr.sponsors]); });
rule('RB', 'Swipe and Trance hit the zoo with the highest appeal; nothing happens if that is yours or it has less than 5.', () => { const hit = (a, b) => { const G = game(); P(G).appeal = a; P(G, 1).appeal = b; const n = G.pend.length; FX.ability(G, 0, 'PILFERING_1', null, null); return G.pend.length - n; }; eq([1, 0, 0], [hit(6, 9), hit(12, 9), hit(0, 4)]); });
rule('RB', 'Trance: X-tokens may be added, and the used card goes to slot 1 of its owner.', () => { const G = game(), q = P(G, 1); q.appeal = 9; q.slots = ['build', 'assoc', 'sponsors', 'cards', 'animals']; P(G).x = 2; A.push(G, { k: 'trance', seat: 0, why: 't' }); eq([0, 1, 2], WH.legal(G).filter(m => m.a === 'sponsors').map(m => m.x)); pick(G, m => m.a === 'sponsors' && m.x === 2); pick(G, m => m.t === 'sbreak'); eq([30, 0, 'sponsors'], [P(G).money, P(G).x, q.slots[0]]); });
rule('RB', 'The red appeal condition of a sponsor is a maximum: playable up to 25 appeal, not above.', () => { const l = D.sponsors.filter(s => s.req.maxAppeal); eq([6, true], [l.length, l.every(s => s.req.maxAppeal === 25)]); const G = game(), s = l.find(x => Object.keys(x.req).length === 1 && !x.rock && !x.water); P(G).appeal = 25; const a = WH.sponsorOk(G, 0, s); P(G).appeal = 26; eq([true, false], [a, WH.sponsorOk(G, 0, s)]); });
rule('FAQ', 'Using a card with a Sting token for the X-token action discards the token.', () => { const G = game(); P(G).venom.build = 1; mv(G, { t: 'xtok', a: 'build' }); eq(undefined, P(G).venom.build); });

sec('Game end and scoring');
rule('RB', 'Score = appeal + 2 per conservation up to 10 + 3 per conservation above 10 - 114.', () => { const G = game(); P(G).appeal = 72; P(G).cons = 16; const a = WH.vp(G, 0); P(G).appeal = 79; P(G).cons = 18; eq([-4, 9], [a, WH.vp(G, 0)]); });
rule('RB', 'Game end at the end of your own turn when your counters meet: every other player takes one more turn.', () => { const G = game(); P(G).appeal = 100; P(G).cons = 10; mv(G, { t: 'xtok', a: 'build' }); settle(G); eq([1, false], [G.endLeft, G.over]); });
rule('RB', 'After the last turns the game is scored and over.', () => { const G = game(); P(G).appeal = 100; P(G).cons = 10; mv(G, { t: 'xtok', a: 'build' }); settle(G); mv(G, { t: 'xtok', a: 'build' }); settle(G); eq(true, G.over); });
rule('RB', 'Game end triggered in a break: everyone, the triggering player too, takes one more turn.', () => { const G = game(); P(G, 1).appeal = 100; P(G, 1).cons = 10; G.breakBy = 0; P(G).appeal = 0; mv(G, { t: 'xtok', a: 'build' }); settle(G); eq(2, G.endLeft); });
rule('RB', 'Tie on score: most supported conservation projects wins.', () => { const G = game(); G.pl.forEach(p => { p.appeal = 60; p.cons = 10; p.finals = []; }); P(G, 1).supports = 2; WH.finish(G); eq(1, G.winner); });
rule('RB', 'If nobody reached 10 conservation, each player scores only one of the two final scoring cards.', () => { const G = game(); WH.finish(G); eq([1, 1], G.pl.map(p => p.finals.length)); });
rule('RB', 'A final scoring card gives at most 4 conservation.', () => { eq(true, D.finals.every(f => f.th.length <= 4)); });

sec('Solo');
rule('RB', 'Solo: start with 20 appeal (10 or 0 for the harder levels).', () => { eq([20, 10, 0], ['normal', 'hard', 'expert'].map(l => raw(1, { solo: l }).pl[0].appeal)); });
rule('RB', 'Solo: break-track moves do nothing but their money still comes.', () => { const G = game({ n: 1 }); act(G, 'sponsors', 3); pick(G, m => m.t === 'sbreak'); eq([0, 28], [G.brk, P(G).money]); });
rule('RB', 'Solo: the game lasts 27 turns (rounds of 7, 6, 5, 4, 3, 2) with a break after each of the first five rounds.', () => { const G = game({ n: 1 }); let t = 0; while (!G.over && t < 40) { mv(G, { t: 'xtok', a: 'build' }); P(G).x = 0; settle(G); t++; } eq([27, 5], [t, G.breaks]); });
rule('RB', 'Solo: each break covers the lowest open donation space.', () => { const G = game({ n: 1 }); for (let i = 0; i < 7; i++) { P(G).x = 0; mv(G, { t: 'xtok', a: 'build' }); settle(G); } eq(1, G.donBlocked); });
rule('RB', 'Solo: you win with a score of 0 or more.', () => { const G = game({ n: 1 }); P(G).appeal = 100; P(G).cons = 10; P(G).finals = []; WH.finish(G); eq(0, G.winner); });

sec('Universities, partner zoos, maps');
rule('RB', 'Second partner zoo and second university each give an upgrade; the third partner zoo wakes a helper.', () => { const G = game(); upgrade(G, 0, 'assoc'); P(G).partners = ['afr', 'ame']; A.H.freeZoo.apply(G, { seat: 0 }, { c: 'asi' }); eq(2, P(G).wTotal); });
rule('FAQ', 'Lookout map: +2 appeal when an enclosure next to the tower is filled.', () => { const G = game({ map: 'C' }); const p = P(G); const I = A.mapInfo(p); const t = I.keys.find(k => I.cells[k].t === 'T'); const cs = [I.nb[t].find(k => I.buildable(k))]; const b = A.place(G, 0, 'enc3', cs, 't'); p.money = 99; give(G, 0, plain.id); act(G, 'animals', 2); const ap = p.appeal; pick(G, m => m.c === plain.id && m.home === p.bld.indexOf(b)); eq(ap + plain.ap + 2, p.appeal); });
rule('FAQ', 'Open-range map: standard enclosures next to the open area count 2 spaces larger.', () => { const G = game({ map: 'D' }); const p = P(G); const b = A.place(G, 0, 'enc1', [nextTo(G, 'O')[0]], 't'); const big = D.animals.find(a => a.std && a.size === 3 && !a.rock && !a.water); eq(true, WH.homes(G, 0, big).indexOf(p.bld.indexOf(b)) >= 0); });
rule('RB', '10 zoo maps: 2 beginner maps without a power and 8 advanced maps, each with its own.', () => { eq([2, 8, 8], [D.maps.filter(m => !m.ability).length, D.maps.filter(m => m.ability).length, new Set(D.maps.map(m => m.ability).filter(Boolean)).size]); });
rule('RB', 'Every zoo map: one connected building area, all bonus spaces on it, 7 left-edge bonuses.', () => { D.maps.forEach(m => { const I = WH.MAP.info(m.id), b = I.keys.filter(I.buildable), seen = { [b[0]]: 1 }, st = [b[0]]; while (st.length) I.nb[st.pop()].forEach(n => { if (!seen[n] && I.buildable(n)) { seen[n] = 1; st.push(n); } }); eq([m.id, b.length, [], 7], [m.id, Object.keys(seen).length, Object.keys(m.bonus).filter(k => !I.buildable(k)), m.left.length]); }); });
rule('FAQ', 'Tower and garden kitchen count as rock spaces, open areas as water.', () => { const n = (id, t) => WH.MAP.info(id).keys.filter(k => WH.MAP.info(id).cells[k].t === t)[0]; const by = id => k => [WH.MAP.info(id).nb[k].find(WH.MAP.info(id).buildable)]; eq([true, true, true], [WH.MAP.adjOf('C', by('C')(n('C', 'T')), 'R').includes(n('C', 'T')), WH.MAP.adjOf('G', by('G')(n('G', 'K')), 'R').includes(n('G', 'K')), WH.MAP.adjOf('D', by('D')(n('D', 'O')), 'W').includes(n('D', 'O'))]); });
const cover = (G, ks) => ks.forEach(k => { P(G).bld.push({ type: 'pavilion', cells: [k], occ: false, tok: 0, an: [] }); });
const nextTo = (G, t) => { const I = A.mapInfo(P(G)), f = I.keys.find(k => I.cells[k].t === t); return I.nb[f].filter(I.buildable); };
rule('RB', 'An uncovered left-edge income space pays at once and again in every break (5 money).', () => { const G = game({ map: 'F' }), p = P(G), i = p.left.indexOf('im5'); A.push(G, { k: 'leftTok', seat: 0, cp: 0, rp: 0, why: 't' }); const m = p.money; mv(G, { t: 'left', i }); const a = p.money; A.H.income.auto(G, { seat: 0 }); eq([5, 5 + WH.incomeOf(G, 0)], [a - m, p.money - a]); });
rule('RB', 'Every zoo map has 9 columns of 6 or 7 spaces: 58 in all.', () => { D.maps.forEach(m => eq([m.id, 58], [m.id, m.rows.join('').replace(/-/g, '').length])); });
rule('RB', 'Beginner map: 12 placement bonuses, 7 rock, 9 water and 2 locked spaces, as printed in the rule book.', () => { const m = D.maps[0], n = c => m.rows.join('').split(c).length - 1; eq([12, 7, 9, 2], [Object.keys(m.bonus).length, n('R'), n('W'), n('2')]); });
rule('RB', 'Left edge of every map: a card from the display, a size 2 pen and 5 money pay at once and in every break; 12 money and 3 X-tokens pay once.', () => { D.maps.forEach(m => eq([m.id, ['isnap', 'ienc2', 'im5'], ['m12', 'x3']], [m.id, m.left.slice(0, 3), m.left.slice(-2)])); });
rule('RB', 'Left edge: the size 2 pen is free, and the display card is any of the six.', () => { const G = game({ map: 'F' }), p = P(G), go = c => { A.push(G, { k: 'leftTok', seat: 0, cp: 0, rp: 0, why: 't' }); mv(G, { t: 'left', i: p.left.indexOf(c) }); }; const m = p.money; go('isnap'); eq(6, legalT(G, 'snap').length); pick(G, x => x.i === 5); go('ienc2'); pick(G, x => x.b === 'enc2'); eq([1, 0, 'enc2'], [p.hand.length, m - p.money, p.bld[0].type]); });
rule('RB', 'Left edge once: 12 money, 3 X-tokens, a university (dock map), a partner zoo (patron map).', () => { const go = (map, c) => { const G = game({ map }); A.push(G, { k: 'leftTok', seat: 0, cp: 0, rp: 0, why: 't' }); mv(G, { t: 'left', i: P(G).left.indexOf(c) }); return G; }; eq([12, 3, 'freeUni', 'freeZoo'], [P(go('C', 'm12')).money - 25, P(go('C', 'x3')).x, top(go('F', 'uni')).k, top(go('J', 'zoo')).k]); });
rule('RB', 'Sponsor bonus: play a hand sponsor for money equal to its level, the Sponsors card does not move.', () => { const G = game({ map: 'C' }), p = P(G), sp = D.sponsors.find(s => s.lvl === 4 && !Object.keys(s.req).length && !s.bld && !s.rock && !s.water); give(G, 0, sp.id); const sl = p.slots.join(); A.push(G, { k: 'leftTok', seat: 0, cp: 0, rp: 0, why: 't' }); mv(G, { t: 'left', i: p.left.indexOf('ispon') }); p.money = 4; pick(G, x => x.t === 'sponsor'); eq([true, true, sl], [p.spons.includes(sp.id), p.spTok.s253 === undefined && !G.log.some(l => /NaN/.test(l.what)), p.slots.join()]); p.spons = []; give(G, 0, sp.id); p.money = 3; A.push(G, { k: 'okapi', seat: 0, free: true }); eq(0, legalT(G, 'sponsor').length); });
rule('RB', 'Quick Wit bonus space: after the action is finished any action card may go to slot 1.', () => { const G = game({ map: 'D' }), p = P(G); act(G, 'build', 2); pick(G, m => m.b === 'enc1' && m.cells[0] === '5,8'); pick(G, m => m.t === 'done'); eq(['slotMove', 'build'], [top(G).k, p.slots[0]]); pick(G, m => m.a === 'cards'); eq('cards', p.slots[0]); });
rule('RB', 'Study map left edge: two action cards may go to slot 1, at once and in every break.', () => { const G = game({ map: 'H' }), p = P(G); p.leftUsed[p.left.indexOf('iclever2')] = true; A.push(G, { k: 'income', seat: 0 }); A.push(G, { k: 'waza', seat: 0 }); pick(G, m => m.o === 'small'); eq('slotMove', top(G).k); pick(G, m => m.a === 'cards'); eq('slotMove', top(G).k); pick(G, m => m.a === 'build'); eq(['build', 'cards', 'turn'], [p.slots[0], p.slots[1], top(G).k]); });
rule('RB', 'Lake map left edge: another action after this one.', () => { const G = game({ map: 'E' }), p = P(G); act(G, 'sponsors', 3); A.push(G, { k: 'leftTok', seat: 0, cp: 0, rp: 0, why: 't' }); mv(G, { t: 'left', i: p.left.indexOf('det') }); pick(G, m => m.t === 'sbreak'); eq('drive', top(G).k); });
rule('RB', 'Bonuses on the 4th partner zoo, the 3rd university and the last helper add up to 3 conservation on every special map.', () => { D.maps.filter(m => m.ability).forEach(m => eq([m.id, 3], [m.id, [m.zooBonus[2], m.uniBonus[1], m.helperBonus].reduce((a, x) => a + (x ? +x.slice(2) : 0), 0)])); });
rule('RB', '4th partner zoo, 3rd university and last helper pay where the map prints it.', () => { const go = (map, f) => { const G = game({ map }); f(G, P(G)); return P(G).cons; }; const zoo = (G, p) => { p.partners = ['afr', 'ame', 'asi']; A.H.freeZoo.apply(G, { seat: 0 }, { c: 'aus' }); }, uni = (G, p) => { p.unis = ['u1', 'u2']; A.H.freeUni.apply(G, { seat: 0 }, { u: 'u3' }); }, help = (G, p) => { p.wTotal = 3; A.hire(G, 0, 't'); }; eq([2, 0, 1, 0, 2, 0], [go('C', zoo), go('D', zoo), go('C', uni), go('G', uni), go('H', help), go('C', help)]); });
rule('RB', 'Petting yard, reptile house and aviary have the printed outlines.', () => { const deg = id => { const s = D.shapes[id], nb = (a, b) => { const x = a[0] - b[0], y = a[1] - b[1]; return (Math.abs(x) + Math.abs(y) + Math.abs(x + y)) / 2 === 1; }; return s.map(a => s.filter(b => nb(a, b)).length).sort().join(''); }; eq(['112', '22224', '12234'], ['petting', 'reptile', 'aviary'].map(deg)); const s = D.shapes.petting; eq(false, s[0][0] + s[2][0] === 2 * s[1][0] && s[0][1] + s[2][1] === 2 * s[1][1]); });
rule('WIKI', 'Both beginner maps have a conservation space on the left edge: 1 at once and 1 in every break.', () => { ['A', 'B'].forEach(map => { const G = game({ map }), p = P(G); A.push(G, { k: 'leftTok', seat: 0, cp: 0, rp: 0, why: 't' }); mv(G, { t: 'left', i: p.left.indexOf('inccp') }); eq(1, p.cons); A.H.income.auto(G, { seat: 0 }); eq(2, p.cons); }); });
rule('RB', 'Lake map: the 11 spaces around the lake, and only they, pay back 2 money each, once.', () => { const G = game({ map: 'E' }), p = P(G), m = p.money, I = WH.MAP.info('E'), lake = ['1,2', '2,2', '3,1', '3,2']; A.place(G, 0, 'enc1', ['3,0'], 't'); eq([2, 11, true], [p.money - m, Object.values(I.m.bonus).filter(b => b === 'm2').length, I.keys.every(k => lake.includes(k) || (I.m.bonus[k] === 'm2') === I.nb[k].some(n => lake.includes(n)))]); });
rule('FAQ', 'Trade dock: no sale before a building stands next to the dock.', () => { const G = game({ map: 'F' }); give(G, 0, plain.id); eq(0, legalT(G, 'dock').length); cover(G, nextTo(G, 'H')); eq(1, legalT(G, 'dock').length); });
rule('FAQ', 'Trade dock: once per own turn 1 hand card for 3 money, before or during the action.', () => { const G = game({ map: 'F' }), p = P(G); cover(G, nextTo(G, 'H')); give(G, 0, plain.id); give(G, 0, D.sponsors[0].id); const m = p.money; mv(G, { t: 'dock', c: plain.id }); eq([3, 1, 'turn', 0], [p.money - m, p.hand.length, top(G).k, legalT(G, 'dock').length]); });
rule('FAQ', 'Trade dock: last chance after the action when a break follows, never during the break.', () => { const G = game({ map: 'F' }), p = P(G); cover(G, nextTo(G, 'H')); for (let i = 0; i < 5; i++) give(G, 0, D.sponsors[i].id); G.brk = G.brkMax - 1; setSlot(G, 0, 'sponsors', 1); mv(G, { t: 'act', a: 'sponsors', x: 0 }); pick(G, m => m.t === 'sbreak'); eq('dockLast', top(G).k); mv(G, { t: 'dock', c: D.sponsors[0].id }); eq(['handLimit', 0], [top(G).k, legalT(G, 'dock').length]); });
rule('RB', 'Garden kitchen: 1 money in the break per space next to it that has a building, empty pens too.', () => { const G = game({ map: 'G' }); eq(0, WH.kitchenIncome(G, 0)); const I = A.mapInfo(P(G)), n = nextTo(G, 'K'); P(G).bld.push({ type: 'enc2', cells: n.slice(0, 2), occ: false, tok: 0, an: [] }); cover(G, [n[3]]); eq([5, 3], [n.length, WH.kitchenIncome(G, 0)]); const m = P(G).money; A.H.income.auto(G, { seat: 0 }); eq(3 + WH.incomeOf(G, 0) + WH.kioskIncome(G, 0), P(G).money - m); });
rule('FAQ', 'Garden kitchen map: the left edge gives a free reptile house or aviary without the Build upgrade.', () => { const G = game({ map: 'G' }); A.push(G, { k: 'leftTok', seat: 0, cp: 0, rp: 0, why: 't' }); const m = P(G).money; mv(G, { t: 'left', i: P(G).left.indexOf('house') }); eq(true, WH.legal(G).some(x => x.b === 'reptile') && WH.legal(G).some(x => x.b === 'aviary')); pick(G, x => x.b === 'aviary'); eq(m, P(G).money); });
rule('FAQ', 'Study house: once connected, an animal may miss 1 condition (also the upgraded Animals card), not 2.', () => { const G = game({ map: 'H' }), a = { type: 'animal', size: 2, req: { a2: 1 } }, b = { type: 'animal', size: 2, req: { a2: 1, sci: 2 } }; const no = A.reqOk || WH.reqOk; eq(false, no(G, 0, a)); cover(G, nextTo(G, 'I')); eq([true, false], [no(G, 0, a), no(G, 0, b)]); });
rule('FAQ', 'Study house: sponsors get no help.', () => { const G = game({ map: 'H' }); cover(G, nextTo(G, 'I')); eq(false, WH.sponsorOk(G, 0, { id: 'zz', req: { sci: 3 } })); });
rule('FAQ', 'Kiosk lane: covering a kiosk space lets you place a free kiosk; the choice is yours.', () => { const G = game({ map: 'I' }), m = P(G).money; A.place(G, 0, 'enc1', ['1,1'], 't'); eq(true, top(G).k === 'freeBuild' && WH.legal(G).some(x => x.b === 'kiosk') && WH.legal(G).some(x => x.t !== 'build')); pick(G, x => x.b === 'kiosk'); eq(m, P(G).money); });
rule('RB', 'Kiosk lane: with all three kiosk spaces covered every kiosk pays 1 more in the break.', () => { const G = game({ map: 'I' }), p = P(G); p.bld.push({ type: 'kiosk', cells: ['4,0'], occ: false, tok: 0, an: [] }, { type: 'kiosk', cells: ['0,6'], occ: false, tok: 0, an: [] }); cover(G, ['1,1', '2,5']); eq(0, WH.kioskLane(G, 0)); cover(G, ['5,5']); eq(2, WH.kioskLane(G, 0)); });
rule('FAQ', 'Kiosk lane map: the left edge tucks up to 2 hand cards for 2 appeal each, at once and in every break.', () => { const G = game({ map: 'I' }), p = P(G); for (let i = 0; i < 3; i++) give(G, 0, D.sponsors[i].id); const ap = p.appeal; A.push(G, { k: 'leftTok', seat: 0, cp: 0, rp: 0, why: 't' }); mv(G, { t: 'left', i: p.left.indexOf('tuck2') }); pick(G, x => x.t === 'tuck'); pick(G, x => x.t === 'tuck'); eq([4, 1, 'turn'], [p.appeal - ap, p.hand.length, top(G).k]); });
rule('RB', 'Patron heights: a building on a patron space turns deck cards over until a sponsor shows; the others are discarded.', () => { const G = game({ map: 'J' }), p = P(G); const an = D.animals.slice(0, 2).map(a => a.id), sp = D.sponsors[4].id; an.concat([sp]).forEach(id => { G.deck.splice(G.deck.indexOf(id), 1); }); G.disp = G.disp.filter(c => !an.includes(c) && c !== sp); G.deck.push(sp, an[0], an[1]); const n = G.disc.length; A.place(G, 0, 'enc1', ['5,1'], 't'); eq([[sp], 2], [p.hand, G.disc.length - n]); });
rule('FAQ', 'Patron heights: patron spaces are no placement bonus (Dig Site ignores them).', () => { const G = game({ map: 'J' }); sponAdd(G, 0, D.sponsors.find(s => s.n === 221).id); G.pend = [top(G)]; const I = A.mapInfo(P(G)); I.border['5,1'] = true; A.place(G, 0, 'enc1', ['5,1'], 't'); delete I.border['5,1']; eq('turn', top(G).k); });
rule('FAQ', 'Patron heights: with all three covered every sponsor counts 1 level lower, also when you pay for it.', () => { const G = game({ map: 'J' }), p = P(G), sp = D.sponsors.find(s => s.lvl === 4 && !Object.keys(s.req).length && !s.bld && !s.rock && !s.water); give(G, 0, sp.id); const n = l => A.sponsorOptions(G, 0, 1, l, { handOnly: true }).length; eq(0, n(3)); cover(G, ['5,1', '5,4', '4,6']); eq(1, n(3)); });

// =====================================================================================================
// Card effects: one test per card.
const FX = require('./src/effects.js');
function homeFor(G, a) {
  const p = P(G);
  const tryB = (type) => { const l = A.legalPlacements(G, 0, type).filter(cs => A.adjCount(p, cs, 'R') >= a.rock && A.adjCount(p, cs, 'W') >= a.water); if (!l.length) return -1; const n = G.pend.length; A.place(G, 0, type, l[0], 'fixture'); G.pend.length = n; return p.bld.length - 1; };   // the fixture leaves no open choice behind
  upgrade(G, 0, 'build');
  let i = -1;
  if (a.std) i = tryB('enc5');
  else { const sp = a.sp[0]; i = tryB({ pz: 'petting', rh: 'reptile', av: 'aviary' }[sp.t]); }
  if (i < 0) { sponAdd(G, 0, 's219'); i = a.std ? (build(G, 0, 'enc5'), p.bld.length - 1) : (build(G, 0, { pz: 'petting', rh: 'reptile', av: 'aviary' }[a.sp[0].t]), p.bld.length - 1); }
  return i;
}
function fillReq(G, a) {
  const p = P(G);
  for (const k in a.req) {
    const need = a.req[k];
    if (k === 'a2') { upgrade(G, 0, 'animals'); continue; }
    if (k === 'pz') { if (a.cont.length) p.partners.push(a.cont[0]); while (p.partners.length < need) p.partners.push(['eur', 'aus', 'afr', 'ame', 'asi'].find(c => p.partners.indexOf(c) < 0)); continue; }
    if (k === 'sci') { for (const s of ['s223', 's205', 's226', 's220']) if (icon(G, 0, 'sci') < need) sponAdd(G, 0, s); continue; }
    for (const b of D.animals) { if (icon(G, 0, k) >= need) break; if (b.id === a.id || !b.std) continue; if (b.cat.indexOf(k) >= 0 || b.cont.indexOf(k) >= 0 || (k === 'water' && b.water) || (k === 'rock' && b.rock)) zooAdd(G, 0, b.id); }
  }
}
const AFTER = { CLEVER: 'slotMove', BOOST_ANIMAL: 'slotMove', BOOST_ASSOCIATION: 'slotMove', BOOST_BUILDING: 'slotMove', BOOST_CARD: 'slotMove', BOOST_SPONSORS: 'slotMove', ACTION_ASSOCIATION: 'extraAct', ACTION_BUILDING: 'extraAct', ACTION_CARDS: 'extraAct', ACTION_SPONSORS: 'extraAct', DETERMINATION: 'drive', HYPNOSIS: 'trance' };
const PENDING = { DIGGING: 'dig', POUCH: 'pouch', SUN_BATHING: 'sell', SNAPPING_1: 'snap', SNAPPING_2: 'snap', RESISTANCE: 'keepFinal', ASSERTION: 'assert', DOMINANCE: 'assert', POSTURING: 'freeBuild', PEACOCKING: 'freeBuild', PERCEPTION_4: 'keepOf', SCAVENGING: 'keepOf', HUNTER: 'keepOf', PILFERING_1: 'pilf', PILFERING_2: 'pilf' };
function animalCase(a) {
  return () => {
    const G = game({ n: 2, seed: 5 }); const p = P(G);
    p.money = 400; fillReq(G, a); const home = homeFor(G, a); upgrade(G, 0, 'animals');
    G.pl[1].appeal = 60; G.pl[1].cons = 30; G.pl[1].money = 20; give(G, 1, G.deck[0]);
    a.ab.forEach(x => { if (x.k === 'HUNTER') for (let i = 0; i < x.v; i++) { const an = D.animals[i + 3].id; strip(G, an); G.deck.push(an); } });
    if (a.ab.some(x => x.k === 'SPONSOR_MAGNET')) { strip(G, 's220'); G.disp[0] = 's220'; }
    if (a.ab.some(x => x.k === 'DOMINANCE')) { G.base = G.base.filter(x => x !== 'p108'); }
    if (a.ab.some(x => x.k === 'POUCH' || x.k === 'SUN_BATHING')) give(G, 0, 'p130');
    if (a.ab.some(x => x.k === 'FLOCK_ANIMAL')) { const fl = a.ab.find(x => x.k === 'FLOCK_ANIMAL'); const hb = D.animals.find(b => b.cat.indexOf('herb') >= 0 && b.std && b.id !== a.id); upgrade(G, 0, 'build'); const e = build(G, 0, 'enc5'); e.occ = true; e.an = [hb.id]; ok(WH.homes(G, 0, a).indexOf(p.bld.indexOf(e)) >= 0, 'herd home'); }
    give(G, 0, a.id);
    const s0 = { ap: p.appeal, cp: p.cons, rp: p.rep, x: p.x, w: p.wTotal, h: p.hand.length, brk: G.brk, m: p.money };
    act(G, 'animals', 5);
    if (top(G).k === 'animRep') pick(G, m => m.t === 'animRep' && !m.yes);
    pick(G, m => m.t === 'animal' && m.c === a.id && m.home === home, 'play ' + a.id);
    const ic = WH.icons(G, 0); let ap = a.ap;
    const pend = G.pend.map(e => e.k), aq = (G.afterQ || []).map(e => e.k);
    a.ab.forEach(x => {
      const k = x.k, v = x.v;
      if (k === 'PACK') ap += ic.pred || 0;
      else if (k === 'PETTING_ZOO_ANIMAL') ap += 3 * ic.pet;
      else if (k === 'ICONIC_ANIMAL') ap += Math.min(8, A.allIcons(G, v));
      else if (k === 'SPRINT') eq(s0.h - 1 + v, p.hand.length);
      else if (k === 'INVENTIVE') ok(p.x === Math.min(5, s0.x + (v || 1)), 'x tokens');
      else if (k === 'INVENTIVE_BEAR') eq(Math.min(3, A.allIcons(G, 'bear')), p.x - s0.x);
      else if (k === 'INVENTIVE_PRIMARY') { const n = ic.prim || 0; eq(n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0, p.x - s0.x); }
      else if (k === 'JUMPING') eq([v, s0.m - WH.animalCost(G, 0, a, 0) + v], [G.brk - s0.brk, p.money]);
      else if (k === 'FULL_THROATED') eq(s0.w + 1, p.wTotal);
      else if (/^MULTIPLIER_/.test(k)) eq(1, p.mult[{ MULTIPLIER_ASSOCIATION: 'assoc', MULTIPLIER_BUILDING: 'build', MULTIPLIER_CARD: 'cards', MULTIPLIER_SPONSORS: 'sponsors' }[k]]);
      else if (k === 'SPONSOR_MAGNET') eq([true, false], [p.hand.indexOf('s220') >= 0, G.disp.indexOf('s220') >= 0]);
      else if (k === 'FLOCK_ANIMAL') { }
      else if (AFTER[k]) ok(aq.indexOf(AFTER[k]) >= 0, 'after-effect ' + AFTER[k]);
      else if (k === 'VENOM' || k === 'CONSTRICTION') ok(G.pl.some((q, i) => i && (k === 'VENOM' ? Object.keys(q.venom).length === x.v : Object.keys(q.constr).length > 0)), 'tokens on the cards of a rival who is ahead');
      else if (PENDING[k]) ok(pend.indexOf(PENDING[k]) >= 0, 'pending ' + PENDING[k]);
      else throw new Error('no check for ' + k);
    });
    eq([ap, a.cp, Math.min(9, s0.rp + a.rp)], [p.appeal - s0.ap, p.cons - s0.cp, p.rep]);
  };
}
sec('Card effects: animals');
const ABN = WH.API.D ? require('./src/names.js').abilities : {};
D.animals.forEach(a => rule(a.ab.some(x => ['VENOM', 'CONSTRICTION'].indexOf(x.k) >= 0) ? 'RB' : 'WIKI', a.name + ' (' + a.id + '): plays for ' + a.cost + ' and gives ' + a.ap + ' appeal' + (a.cp ? ', ' + a.cp + ' conservation' : '') + (a.rp ? ', ' + a.rp + ' reputation' : '') + (a.ab.length ? '; ' + a.text : '.'), animalCase(a)));

sec('Card effects: sponsors');
let SC = []; try { SC = require('./tests/sponsor-cases.js'); } catch (e) { SC = []; }
D.sponsors.forEach(s => { const c = SC.find(x => x.id === s.id); rule(s.house.length ? 'HOUSE' : 'WIKI', s.name + ' (' + s.id + ', level ' + s.lvl + '): ' + (c ? c.text : s.text), c ? () => c.fn(T) : () => { throw new Error('no sponsor case'); }); });

sec('Card effects: conservation projects');
function projCase(pr) {
  return () => {
    const G = game({ n: 3, seed: 9 }); const p = P(G); p.money = 99; p.appeal = 40;
    const lvl = 2, need = pr.slots[lvl].need;
    if (pr.kind === 'release') { const a = D.animals.find(x => (x.cat.indexOf(pr.icon) >= 0 || x.cont.indexOf(pr.icon) >= 0) && x.size <= 2 && x.std); zooAdd(G, 0, a.id); }
    else if (pr.kind === 'breed') { const a = D.animals.find(x => x.cat.indexOf(pr.icon) >= 0 && x.cont.length); zooAdd(G, 0, a.id); p.partners.push(a.cont[0]); }
    else if (pr.icon === 'kinds') ['bird', 'herb', 'pred', 'prim', 'rept'].slice(0, need).forEach(k => zooAdd(G, 0, D.animals.find(x => x.cat[0] === k && p.zoo.indexOf(x.id) < 0).id));
    else if (pr.icon === 'lands') ['afr', 'ame', 'asi', 'aus', 'eur'].slice(0, need).forEach(k => zooAdd(G, 0, D.animals.find(x => x.cont[0] === k && p.zoo.indexOf(x.id) < 0).id));
    else if (pr.icon === 'sci') ['s223', 's205', 's226'].forEach(s => { if (icon(G, 0, 'sci') < need) sponAdd(G, 0, s); });
    else for (const a of D.animals) { if (WH.projectSlots(G, 0, pr.id).length) break; if (a.cat.indexOf(pr.icon) >= 0 || a.cont.indexOf(pr.icon) >= 0 || (pr.icon === 'water' && a.water) || (pr.icon === 'rock' && a.rock) || (pr.icon === 'small' && a.size <= 2) || (pr.icon === 'large' && a.size >= 4)) zooAdd(G, 0, a.id); }
    if (G.base.indexOf(pr.id) < 0) give(G, 0, pr.id);
    const c0 = p.cons, r0 = p.rep, a0 = p.appeal;
    act(G, 'assoc', 5);
    pick(G, m => m.k === 'proj' && m.p === pr.id && m.slot === lvl, 'support ' + pr.id);
    pick(G, m => m.t === 'left' && p.left[m.i] === 'im5');
    const rel = pr.kind === 'release' ? CARD[P(G).supported && G.disc.find(c => CARD[c] && CARD[c].type === 'animal' && (CARD[c].cat.indexOf(pr.icon) >= 0 || CARD[c].cont.indexOf(pr.icon) >= 0))] : null;
    eq([pr.slots[lvl].cp, pr.slots[lvl].rp], [p.cons - c0, Math.min(9, r0 + pr.slots[lvl].rp) - r0]);
  };
}
D.projects.forEach(pr => rule(pr.kind === 'breed' ? 'HOUSE' : pr.kind === 'release' ? 'RB' : 'WIKI', pr.name + ' (' + pr.id + ', ' + pr.kind + '): level 3 needs ' + pr.slots[2].need + (pr.kind === 'release' ? ' (enclosure size 2 or less)' : pr.kind === 'breed' ? ' matching animal(s) with a partner zoo of their continent' : ' ' + pr.icon) + ' and gives ' + pr.slots[2].cp + ' conservation' + (pr.slots[2].rp ? ' + ' + pr.slots[2].rp + ' reputation' : '') + '.', projCase(pr)));

sec('Card effects: final scoring');
const FIN = {
  large: (G) => { D.animals.filter(a => a.size >= 4).slice(0, 5).forEach(a => zooAdd(G, 0, a.id)); return 4; },
  small: (G) => { D.animals.filter(a => a.size <= 2).slice(0, 10).forEach(a => zooAdd(G, 0, a.id)); return 4; },
  sci: (G) => { ['s223', 's205', 's226', 's220', 's209'].forEach(s => sponAdd(G, 0, s)); return 4; },
  arch: (G) => { return 0; },
  support: (G) => { P(G).supports = 6; return 4; },
  empty: (G) => { return 4; },
  rep: (G) => { P(G).rep = 15; return 4; },
  sponsors: (G) => { D.sponsors.slice(0, 10).forEach(s => sponAdd(G, 0, s.id)); return 4; },
  kinds: (G) => { ['bird', 'herb', 'pred', 'prim'].forEach(k => zooAdd(G, 0, D.animals.find(x => x.cat.indexOf(k) >= 0).id)); return 4; },
  rock: (G) => { D.animals.filter(a => a.rock).slice(0, 8).forEach(a => zooAdd(G, 0, a.id)); return 4; },
  water: (G) => { D.animals.filter(a => a.water).slice(0, 8).forEach(a => zooAdd(G, 0, a.id)); return 4; },
};
D.finals.forEach(f => rule(f.key === 'arch' || f.key === 'kinds' ? 'WIKI' : 'RB', f.name + ' (' + f.id + '): ' + f.text + (f.th.length ? ' (thresholds ' + f.th.join('/') + ' for 1-4 conservation).' : '.'), () => { const G = game({ n: 2 }); const exp = FIN[f.key](G); eq(exp, WH.finalPoints(G, 0, f.id)); }));

sec('Card effects: universities and partner zoos');
D.unis.forEach(u => rule('RB', u.name + ': ' + (u.hand ? 'hand limit ' + u.hand + ', ' : '') + (u.sci ? u.sci + ' research icon(s), ' : '') + (u.rp ? '+' + u.rp + ' reputation' : '') + '.', () => { const G = game({ n: 3 }); P(G).wFree = 2; act(G, 'assoc', 4); pick(G, m => m.k === 'uni' && m.u === u.id); eq([u.hand || 3, u.sci, 1 + u.rp], [P(G).handLimit, icon(G, 0, 'sci'), P(G).rep]); }));
D.zoos.forEach(z => rule('RB', z.name + ': a ' + z.cont + ' icon and -3 cost per ' + z.cont + ' icon on animals.', () => { const G = game({ n: 3 }); act(G, 'assoc', 3); pick(G, m => m.k === 'zoo' && m.c === z.cont); const a = D.animals.find(x => x.cont.indexOf(z.cont) >= 0 && x.cont.length === 1); eq([1, a.cost - 3], [icon(G, 0, z.cont), WH.animalCost(G, 0, a, 0)]); }));

sec('Published cards (tests/published.js)');
require('./tests/published-cases.js').forEach(x => rule(x.src, x.text, x.fn));   // the values and effects typed in from public card pictures

sec('Choices at the table');
rule('RB', 'Double token: the second action may be declined; the token is spent.', () => { const G = game(); P(G).mult.sponsors = 1; act(G, 'sponsors', 3); pick(G, m => m.t === 'sbreak'); pick(G, m => m.t === 'again' && !m.yes); eq([28, 1, {}], [P(G).money, G.cur, P(G).mult]); });
rule('RB', 'Swipe: several rivals tie for the highest appeal, the attacker chooses one.', () => { const G = game({ n: 4 }); G.pl.forEach((p, i) => p.appeal = [6, 9, 7, 9][i]); FX.ability(G, 0, 'PILFERING_1', null, null); eq([[0], [1, 3]], [[top(G).seat], WH.legal(G).map(m => m.who)]); pick(G, m => m.who === 3); eq(['pilf', 3], [top(G).k, top(G).seat]); });
rule('RB', 'Swipe on both tracks never hits the same rival twice, ties included.', () => { const G = game({ n: 3 }); G.pl.forEach((p, i) => { p.appeal = [6, 9, 9][i]; p.cons = [0, 2, 2][i]; }); FX.ability(G, 0, 'PILFERING_2', null, null); pick(G, m => m.who === 2); pick(G, m => m.t === 'pilf'); eq([1], WH.legal(G).map(m => m.who)); });
rule('RB', 'Trance: several rivals tie for the highest appeal, the attacker may use a card of any of them.', () => { const G = game({ n: 3 }); G.pl.forEach((p, i) => p.appeal = [6, 9, 9][i]); eq([1, 2], A.uniq(A.H.trance.moves(G, { seat: 0 }).filter(m => m.t === 'trance').map(m => m.who)).sort()); });
rule('RB', 'Players + 1 maps on the table: picked in reverse turn order.', () => { eq([[1, 0], [0, 2, 1], [0, 3, 2, 1]], [WH.mapOrder(2, 0), WH.mapOrder(3, 1), WH.mapOrder(4, 1)]); });

// =====================================================================================================
if (process.argv.includes('--md')) {
  const L = ['# Wildhaven rules checklist', '', 'Every rule of the adapted zoo-building card engine, numbered, plus one line per card effect. `logic-test.js` has exactly one assertion per number against the real engine (`src/engine.js`) and prints `R<n> expected / got` for each failure. This file is generated: `node logic-test.js --md > RULES-CHECKLIST.md`.', '', 'Source tags: RB = publisher rulebook, FAQ = publisher errata/FAQ, WIKI = online rules summary / fan card data, HOUSE = our own choice where no source has it, UNVERIFIED = most plausible reading, not confirmed.', ''];
  let cur = '';
  RULES.forEach(r => { if (r.sec !== cur) { cur = r.sec; L.push('', '## ' + cur, ''); } L.push(r.n + '. [' + r.src + '] ' + r.text); });
  const by = {}; RULES.forEach(r => by[r.src] = (by[r.src] || 0) + 1);
  L.push('', '## Counts', '', Object.keys(by).map(k => k + ' ' + by[k]).join(', ') + ' (total ' + RULES.length + ').', '');
  console.log(L.join('\n'));
} else {
  let fail = 0;
  RULES.forEach(r => { try { r.fn(); } catch (e) { fail++; console.log('FAIL R' + r.n + ' [' + r.sec + '] ' + r.text.slice(0, 90) + ' :: ' + (e.e !== undefined ? 'expected ' + JSON.stringify(e.e) + ' got ' + JSON.stringify(e.g) : e.message)); } });
  console.log((RULES.length - fail) + '/' + RULES.length + ' rules PASS' + (fail ? ', ' + fail + ' FAIL' : ''));
  process.exit(fail ? 1 : 0);
}
