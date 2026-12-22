// One test per sponsor card (s201-s264) against the real engine. Used by logic-test.js; runnable alone: node tests/sponsor-cases.js
const T = require('./helpers.js');
const FX = require('../src/effects.js');
const { WH, A, D, CARD, eq, ok, game, top, give, zooAdd, sponAdd, upgrade, pick, settle } = T;
const P = (G, s) => G.pl[s || 0];
const SCI = ['s223', 's205', 's226', 's220', 's209', 's203'];
function ready(G, sp) {
  const p = P(G); p.money = 200;
  for (const k in sp.req) {
    const n = sp.req[k];
    if (k === 's2') upgrade(G, 0, 'sponsors');
    else if (k === 'rep') p.rep = Math.max(p.rep, n);
    else if (k === 'maxAppeal') p.appeal = Math.min(p.appeal, n);
    else if (k === 'pz') p.partners = ['afr', 'eur'].slice(0, n);
    else if (k === 'sci') { for (const s of SCI) if ((WH.icons(G, 0).sci || 0) < n && s !== sp.id) sponAdd(G, 0, s); }
    else { for (const a of D.animals) { if ((WH.icons(G, 0)[k] || 0) >= n) break; if (a.cat.indexOf(k) >= 0 || a.cont.indexOf(k) >= 0) zooAdd(G, 0, a.id); } }
  }
  if (!sp.bld && (sp.rock || sp.water)) { const I = A.mapInfo(p); const t = sp.rock ? 'R' : 'W'; const k = I.keys.find(c => I.buildable(c) && I.nb[c].some(n => I.cells[n].t === t) && !A.covered(p)[c]); A.place(G, 0, 'enc1', [k], 'fixture'); }
  if (sp.bld) { upgrade(G, 0, 'build'); }
}
// play sponsor id for seat 0 through a Sponsors action (side II strength 5 = level budget 6); returns snapshot before
function play(id, setup, o) {
  const G = game({ n: (o && o.n) || 2, map: (o && o.map) || 'A', seed: 3 }); const sp = CARD[id];
  upgrade(G, 0, 'sponsors'); ready(G, sp); if (setup) setup(G); G.pend = G.pend.slice(0, 1);   // fixtures leave no open choice behind
  const p = P(G); give(G, 0, id);
  const s0 = { m: p.money, ap: p.appeal, cp: p.cons, rp: p.rep, x: p.x, w: p.wTotal, h: p.hand.length - 1, m1: P(G, 1).money };
  T.act(G, 'sponsors', 5);
  pick(G, m => m.t === 'sponsor' && m.c === id, 'play ' + id);
  return { G, p, s0 };
}
const icon = (G, list, s) => { const before = WH.icons(G, s || 0); FX.gainedIcons(A, G, s || 0, list, before); WH.flow(G); };
const onTop = (G, k) => G.pend.some(e => e.k === k);
const income = (G) => { A.H.income.auto(G, { seat: 0 }); };
const fin = (G) => { G.pl.forEach(q => q.finals = []); WH.finish(G); };
const C = [];
const c = (id, text, fn) => C.push({ id, text, fn });
c('s201', 'Now takes 1 card; each break takes 1 card; end: 1/2 conservation for 3/6 research icons.', () => { const { G, p } = play('s201'); ok(onTop(G, 'take'), 'take now'); settle(G); sponAdd(G, 0, 's223'); sponAdd(G, 0, 's205'); const c0 = p.cons; fin(G); eq(1, p.cons - c0); });
c('s202', 'Each research icon added to your zoo gives 1 reputation (its own icon included).', () => { const { p, s0 } = play('s202'); eq(s0.rp + 1, p.rep); });
c('s203', 'Supporting a conservation project needs Association strength 4.', () => { const { G, p } = play('s203'); eq(4, p.spons.indexOf('s203') >= 0 ? 4 : 5); G.cur = 0; G.pend = [{ k: 'turn', seat: 0 }]; const pid = G.base[0]; for (const a of D.animals) { if (WH.projectSlots(G, 0, pid).length) break; zooAdd(G, 0, a.id); } T.setSlot(G, 0, 'assoc', 4); ok(WH.feasible(G, 0, 'assoc', 4), 'feasible'); T.mv(G, { t: 'act', a: 'assoc', x: 0 }); ok(WH.legal(G).some(m => m.k === 'proj'), 'project at 4'); });
c('s204', 'Each research icon added to your zoo gives 1 conservation.', () => { const { p, s0 } = play('s204'); eq(s0.cp + 1, p.cons); });
c('s205', 'Brings 1 conservation and 2 reputation.', () => { const { p, s0 } = play('s205'); eq([1, 2], [p.cons - s0.cp, p.rep - s0.rp]); });
c('s206', 'Each break: +1 conservation.', () => { const { G, p } = play('s206'); settle(G); const c0 = p.cons; income(G); eq(c0 + 1, p.cons); });
c('s207', 'Now: 1 conservation per 2 different continent/category icon types; rivals gain 2 money per point.', () => { const { G, p, s0 } = play('s207', G => { ['afr', 'ame', 'asi', 'eur'].forEach(k => zooAdd(G, 0, D.animals.find(a => a.cont[0] === k && a.cat[0] === 'pred').id)); }); const c = WH.icons(G, 0); const n = Math.floor((A.distinct(c, A.CATS) + A.distinct(c, A.CONTS)) / 2); eq([n, s0.m1 + 2 * n], [p.cons - s0.cp, P(G, 1).money]); });
c('s208', 'Each research icon added to any zoo: +2 money to the owner.', () => { const { G, p } = play('s208'); settle(G); const m = p.money; icon(G, ['sci'], 1); eq(m + 2, p.money); });
c('s209', 'Each break: +1 X-token.', () => { const { G, p } = play('s209'); settle(G); const x = p.x; income(G); eq(x + 1, p.x); });
c('s210', 'Each Americas icon added: you may place a free kiosk.', () => { const { G } = play('s210', null, { map: 'F' }); settle(G); icon(G, ['ame']); ok(top(G).k === 'freeBuild' && top(G).types[0] === 'kiosk', 'kiosk'); });
c('s211', 'Each Europe icon added: you may place a free size-1 enclosure.', () => { const { G } = play('s211'); settle(G); icon(G, ['eur']); ok(top(G).k === 'freeBuild' && top(G).types[0] === 'enc1', 'enc1'); });
c('s212', 'Each Oceania icon added: tuck 1 hand card for 2 appeal.', () => { const { G, p } = play('s212'); settle(G); give(G, 0, 'p130'); icon(G, ['aus']); const a = p.appeal; pick(G, m => m.t === 'tuck'); eq(a + 2, p.appeal); });
c('s213', 'Each Asia icon added: you may place a free pavilion.', () => { const { G } = play('s213'); settle(G); icon(G, ['asi']); ok(top(G).k === 'freeBuild' && top(G).types[0] === 'pavilion', 'pavilion'); });
c('s214', 'Each Africa icon added: move any action card to slot 1.', () => { const { G } = play('s214'); settle(G); G.afterQ = []; icon(G, ['afr']); eq('slotMove', G.afterQ[0].k); });
c('s215', 'Holds 2 tokens usable as a wild icon on base projects; end: 1 conservation for 5 supports.', () => { const { G, p } = play('s215'); eq(2, p.spTok.s215); settle(G); p.supports = 5; const c0 = p.cons; fin(G); eq(1, p.cons - c0); });
c('s216', 'Now: wake 1 more helper.', () => { const { p, s0 } = play('s216'); eq(s0.w + 1, p.wTotal); });
c('s217', 'After building with the Build action, build 1 more of the same kind at normal cost.', () => { const { G, p } = play('s217'); settle(G); G.cur = 0; G.pend = [{ k: 'turn', seat: 0 }]; T.act(G, 'build', 2); pick(G, m => m.b === 'enc1'); ok(WH.legal(G).some(m => m.eng && m.b === 'enc1'), 'extra enc1'); });
c('s218', 'Holds 2 tokens usable as a wild icon on base projects.', () => { const { p } = play('s218'); eq(2, p.spTok.s218); });
c('s219', 'Build over rock/water; now 2 money per rock/water need in your zoo.', () => { const { G, p, s0 } = play('s219', G => zooAdd(G, 0, D.animals.find(a => a.water === 2).id)); eq(s0.m + 4, p.money); settle(G); const I = A.mapInfo(p); const k = I.keys.find(x => I.buildable(x) && !A.covered(p)[x] && I.nb[x].some(n => I.cells[n].t === 'W')); A.place(G, 0, 'enc1', [k], 't'); ok(A.legalPlacements(G, 0, 'enc1').some(cs => I.cells[cs[0]].t === 'W'), 'over water'); });
c('s220', 'Each break: +3 money.', () => { const { G, p } = play('s220'); settle(G); const m = p.money; A.H.income.auto(G, { seat: 0 }); const base = WH.incomeOf(G, 0) + WH.kioskIncome(G, 0); eq(m + base + 3, p.money); });
c('s221', 'A border-space placement bonus gives 1 more bonus of your choice.', () => { const { G, p } = play('s221'); settle(G); const I = A.mapInfo(p); const k = I.keys.find(c => I.cells[c].bonus && I.border[c] && !A.covered(p)[c]); A.place(G, 0, 'enc1', [k], 't'); WH.flow(G); ok(G.pend.some(e => e.k === 'choose' && e.why === 'Dig Site'), 'extra bonus'); });
c('s222', 'Now: 1 conservation per research icon; rivals gain 2 money per point.', () => { const { G, p, s0 } = play('s222', G => sponAdd(G, 0, 's223')); eq([2, s0.m1 + 4], [p.cons - s0.cp, P(G, 1).money]); });
c('s223', 'Brings 2 research icons.', () => { const { G } = play('s223'); eq(2, WH.icons(G, 0).sci); });
c('s224', 'Return project supports give +1 conservation and may repeat.', () => { const { G, p } = play('s224'); settle(G); p.supported.push('p113'); G.slots.p113 = [null, null, null]; zooAdd(G, 0, D.animals.find(a => a.cont[0] === 'eur' && a.size <= 2).id); ok(WH.projectSlots(G, 0, 'p113').length > 0, 'repeat allowed'); });
c('s225', 'Sting and other interactive effects cannot hit you; end: 1 conservation for 5 continent types.', () => { const { G, p } = play('s225'); settle(G); p.appeal = 50; const n = G.pend.length; FX.ability(G, 1, 'VENOM', 1, D.animals[0]); eq(n, G.pend.length); });
c('s226', 'End: 1 conservation for 5 different continent icons.', () => { const { G, p } = play('s226'); settle(G); ['afr', 'ame', 'asi', 'aus', 'eur'].forEach(k => zooAdd(G, 0, D.animals.find(a => a.cont[0] === k).id)); const c0 = p.cons; fin(G); eq(1, p.cons - c0); });
c('s227', 'Choose small or large, find one from the deck; the other kind is barred.', () => { const { G, p } = play('s227'); pick(G, m => m.o === 'large'); const big = D.animals.find(a => a.size <= 2 && !Object.keys(a.req).length); eq([true, false], [CARD[p.hand[p.hand.length - 1]].size >= 4, WH.reqOk(G, 0, big)]); });
c('s228', 'An Animals action of only small animals may play 1 more small animal.', () => { const { G, p } = play('s228'); settle(G); const e = { seat: 0, st: 5, side: 2, small: true, n: 1 }; FX.animalsDone(A, G, e); ok(G.pend.some(x => x.k === 'animals' && x.onlySmall), 'extra small'); });
c('s229', 'Small animals cost 3 less.', () => { const { G } = play('s229'); const a = D.animals.find(x => x.size <= 2 && x.cont.length); eq(a.cost - 3, WH.animalCost(G, 0, a, 0)); });
c('s230', 'Large animals cost 4 less.', () => { const { G } = play('s230'); const a = D.animals.find(x => x.size >= 4); eq(a.cost - 4, WH.animalCost(G, 0, a, 0)); });
[['s231', 'prim'], ['s232', 'rept'], ['s233', 'bird'], ['s234', 'pred'], ['s235', 'herb']].forEach(([id, k]) => c(id, 'Income 3/6/9 money for 1/3/5 ' + k + ' icons; now 1 appeal per icon.', () => { const { G, p, s0 } = play(id); eq([s0.m, s0.ap + WH.icons(G, 0)[k]], [p.money, p.appeal]); }));
[['s236', 'prim'], ['s237', 'rept'], ['s238', 'bird'], ['s239', 'pred'], ['s240', 'herb']].forEach(([id, k]) => c(id, 'Each ' + k + ' icon added to any zoo: +3 money.', () => { const { G, p } = play(id); settle(G); const m = p.money; icon(G, [k], 1); eq(m + 3, p.money); }));
c('s241', '+1 money per covered space next to water; end: 1 conservation if all water touches your buildings.', () => { const { G, p } = play('s241'); settle(G); const I = A.mapInfo(p); const k = I.keys.find(x => I.buildable(x) && !A.covered(p)[x] && I.nb[x].some(n => I.cells[n].t === 'W') && !I.cells[x].bonus); const m = p.money; A.place(G, 0, 'enc1', [k], 't'); eq(m + 1, p.money); });
c('s242', '+1 money per covered space next to rock.', () => { const { G, p } = play('s242'); settle(G); const I = A.mapInfo(p); const k = I.keys.find(x => I.buildable(x) && !A.covered(p)[x] && I.nb[x].some(n => I.cells[n].t === 'R') && !I.cells[x].bonus); const m = p.money; A.place(G, 0, 'enc1', [k], 't'); eq(m + 1, p.money); });
[['s243', 'herb'], ['s244', 'bird'], ['s245', 'water'], ['s246', 'rock'], ['s247', 'prim']].forEach(([id, k]) => c(id, 'Unique building; each ' + k + ' icon you add: +2 appeal.', () => { const { G, p } = play(id, G => { const q = P(G), I = A.mapInfo(q); const sp = CARD[id]; const cell = I.keys.find(x => I.buildable(x) && !A.covered(q)[x] && I.nb[x].filter(n => I.cells[n].t === 'R').length >= sp.rock && I.nb[x].filter(n => I.cells[n].t === 'W').length >= sp.water); A.place(G, 0, 'enc1', [cell], 'fixture'); }); ok(p.bld.some(b => b.type === id), 'building placed'); settle(G); const a = p.appeal; icon(G, [k]); eq(a + 2, p.appeal); }));
c('s248', 'Unique building; each primate icon you add: +1 X-token.', () => { const { G, p } = play('s248'); settle(G); const x = p.x; icon(G, ['prim']); eq(x + 1, p.x); });
c('s249', 'Unique building; each bird icon you add: draw 2 keep 1.', () => { const { G } = play('s249'); settle(G); icon(G, ['bird']); ok(top(G).k === 'keepOf' && top(G).pool.length === 2, 'keep 1 of 2'); });
c('s250', 'Unique building; each reptile icon you add: sell up to 2 cards for 4 money.', () => { const { G } = play('s250'); settle(G); give(G, 0, 'p130'); icon(G, ['rept']); ok(top(G).k === 'sell' && top(G).n === 2, 'sell 2'); });
c('s251', 'Unique building; each bear icon added to any zoo: +2 appeal.', () => { const { G, p } = play('s251'); settle(G); const a = p.appeal; icon(G, ['bear'], 1); eq(a + 2, p.appeal); });
c('s252', 'Unique building; each predator icon you add: reveal cards = your predator icons, keep 1 animal.', () => { const { G } = play('s252'); settle(G); for (let i = 0; i < 3; i++) G.deck.push(D.animals[20 + i].id); zooAdd(G, 0, 'a417'); icon(G, ['pred']); ok(top(G).k === 'keepOf' && top(G).filter === 'animal', 'prowl'); });
c('s253', 'Unique building with 3 tokens; each grazer icon you add: play a hand sponsor paying its level in money.', () => { const { G, p } = play('s253'); eq(3, p.spTok.s253); settle(G); give(G, 0, 's220'); icon(G, ['herb']); const m = p.money; pick(G, m2 => m2.c === 's220'); eq([m - 4 + 3, 2], [p.money, p.spTok.s253]); });   // s220 itself pays 3 money when played
c('s254', 'Unique building on 2 border spaces; now take 1 card.', () => { const { G, p } = play('s254'); const b = p.bld.find(x => x.type === 's254'); eq([2, true], [b.cells.filter(k => A.mapInfo(p).border[k]).length, onTop(G, 'take')]); });
c('s255', 'Unique building next to rock; brings 4 appeal.', () => { const { p, s0 } = play('s255'); eq(4, p.appeal - s0.ap); });
c('s256', 'Unique building next to water.', () => { const { p } = play('s256'); const b = p.bld.find(x => x.type === 's256'); ok(A.adjCount(p, b.cells, 'W') >= 1, 'water'); });
c('s257', 'Back gate on 2 border spaces; break: 2 money per neighbouring building (not empty enclosures); end: +5 appeal if full.', () => { const { G, p } = play('s257'); settle(G); const b = p.bld.find(x => x.type === 's257'); const I = A.mapInfo(p); const k = b.cells.map(c => I.nb[c].find(n => I.buildable(n) && !A.covered(p)[n])).find(Boolean); A.place(G, 0, 'pavilion', [k], 't'); const m = p.money; income(G); eq(m + WH.incomeOf(G, 0) + WH.kioskIncome(G, 0) + 2, p.money); });
c('s258', 'Now +1 appeal per water space touching your buildings.', () => { const { G, p, s0 } = play('s258'); eq(WH.MAP.adjOf(p.map, [].concat(...p.bld.map(b => b.cells)), 'W').length, p.appeal - s0.ap); });
c('s259', 'Now +1 appeal per rock space touching your buildings.', () => { const { G, p, s0 } = play('s259'); eq(WH.MAP.adjOf(p.map, [].concat(...p.bld.map(b => b.cells)), 'R').length, p.appeal - s0.ap); });
c('s260', 'End: 1 conservation per 6 empty building spaces.', () => { const { G, p } = play('s260'); settle(G); const I = A.mapInfo(p), cov = A.covered(p); const n = Math.floor(I.keys.filter(k => I.buildable(k) && !cov[k]).length / 6); const c0 = p.cons; fin(G); eq(n, p.cons - c0); });
c('s261', 'End: 1 conservation for 5 different category icons.', () => { const { G, p } = play('s261'); settle(G); ['bird', 'herb', 'pred', 'prim', 'rept'].forEach(k => zooAdd(G, 0, D.animals.find(a => a.cat[0] === k).id)); const c0 = p.cons; fin(G); eq(1, p.cons - c0); });
c('s262', 'Now 2 money per different continent/category type; each new type later: +1 appeal and 2 money.', () => { const { G, p, s0 } = play('s262', G => zooAdd(G, 0, 'a417')); eq(s0.m + 4, p.money); settle(G); const a = p.appeal; icon(G, ['bird']); eq(a + 1, p.appeal); });
c('s263', 'A large animal may ignore 1 condition; now a free size-5 enclosure.', () => { const { G } = play('s263'); ok(onTop(G, 'freeBuild') && top(G).types[0] === 'enc5', 'free enc5'); const big = D.animals.find(a => a.size >= 4 && Object.keys(a.req).length === 1 && !a.req.a2 && !a.req.pz); ok(WH.reqOk(G, 0, big), 'ignore 1'); });
c('s264', 'Now +1 appeal per uncovered bonus space touching your buildings.', () => { const { G, p, s0 } = play('s264'); const I = A.mapInfo(p), cov = A.covered(p); const n = I.keys.filter(k => I.cells[k].bonus && !cov[k] && I.nb[k].some(x => cov[x])).length; eq(n, p.appeal - s0.ap); });
module.exports = C;
if (require.main === module) { let f = 0; C.forEach(c => { try { c.fn(T); } catch (e) { f++; console.log('FAIL', c.id, e.message); } }); console.log(C.length + ' cases, ' + f + ' fail'); process.exit(f ? 1 : 0); }
