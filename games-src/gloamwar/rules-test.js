// Gloamwar rules test: component counts (COMPONENTS.md) and key rules (RULES-CHECKLIST.md). node rules-test.js
const W = require('./load.js')();
let pass = 0, fail = 0;
function ok(c, name) { if (c) pass++; else { fail++; console.log('FAIL', name); } }
function eq(a, b, name) { ok(JSON.stringify(a) === JSON.stringify(b), name + ' (got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b) + ')'); }
const R = W.REGIONS, REG = W.REG;
// ---------------- components
eq(R.length, 105, 'regions of the published board');
ok(R.every(r => r.adj.every(a => REG[a].adj.indexOf(r.id) >= 0)), 'adjacency symmetric');
eq(Object.keys(W.dist('lanternvale', 99)).length, 105, 'map connected');
const cnt = (side, set) => R.filter(r => r.nat && W.NATIONS[r.nat].side === side && r.set === set).length;
eq([cnt('D', 'strong'), cnt('D', 'city'), cnt('G', 'strong'), cnt('G', 'city')], [8, 4, 8, 2], 'strongholds and cities per side');
eq(R.filter(r => r.set === 'fort').length, 2, 'fortifications');
const vpAvail = side => R.filter(r => r.nat && W.NATIONS[r.nat].side === side).reduce((t, r) => t + (W.VP[r.set] || 0), 0);
eq([vpAvail('D'), vpAvail('G')], [20, 18], 'victory points on the map');
eq(Object.keys(W.NATIONS).filter(n => W.NATIONS[n].side === 'D').length, 5, 'Empire nations'); eq(Object.keys(W.NATIONS).filter(n => W.NATIONS[n].side === 'G').length, 3, 'Night Court nations');
eq(W.NAT_ORDER.map(n => W.NATIONS[n].pol), [3, 3, 2, 3, 3, 1, 1, 2], 'political start steps');
eq(W.NAT_ORDER.filter(n => W.NATIONS[n].act).sort(), ['cv', 'gr', 'pt', 'sh'], 'active at start: Mountain Monks + all Night Court');
const tot = {}; W.NAT_ORDER.forEach(n => { tot[n] = W.REINF[n].slice(); }); Object.values(W.SETUP).forEach(s => Object.keys(s).forEach(n => s[n].forEach((v, i) => tot[n][i] += v)));
const sum = (side, i) => W.NAT_ORDER.filter(n => W.NATIONS[n].side === side).reduce((t, n) => t + tot[n][i], 0);
eq([sum('D', 0), sum('D', 1), sum('D', 2)], [45, 30, 20], 'Empire skutatoi, cataphracts, strategoi');
eq([sum('G', 0), sum('G', 1), tot.pt[2]], [72, 18, 8], 'Night Court skutatoi, cataphracts, Lamp Wraiths');
eq(W.NAT_ORDER.map(n => tot[n][0] + tot[n][1]), [15, 10, 20, 15, 15, 42, 18, 30], 'units per nation');
const faces = s => W.FACES[s].slice().sort().join('');
eq([faces('D'), faces('G')], ['CCEMWX', 'ACEMXY'], 'action die faces');
eq([W.DICE0.D, W.DICE0.G, W.DICEMAX.D, W.DICEMAX.G], [4, 7, 6, 10], 'dice start and max');
eq(W.HUNT_STD.length, 16, 'standard watch tiles'); eq(Object.values(W.HUNT_SPECIAL).filter(t => !t.x).map(t => t.side).sort().join(''), 'DDDDGGGG', 'special watch tiles 4 + 4');
ok(Object.values(W.HUNT_SPECIAL).filter(t => t.side === 'G').every(t => t.stop), 'every Night Court special tile stops a step');
eq(W.CARDS.length, 96, 'event cards'); ['DC', 'DS', 'GC', 'GS'].forEach(d => eq(W.CARDS.filter(c => c.deck === d).length, 24, d + ' size'));
ok(W.CARDS.filter(c => c.deck[1] === 'C').every(c => c.type === 'C'), 'character decks hold character cards');
[['DS', 16, 8], ['GS', 13, 11]].forEach(([d, m, a]) => eq([W.CARDS.filter(c => c.deck === d && c.type === 'M').length, W.CARDS.filter(c => c.deck === d && c.type === 'A').length], [m, a], d + ' muster/army split as published (CARDS.md)'));
ok(W.CARDS.every(c => c.cb && c.cb.i >= 0 && c.cb.i <= 7 && c.cb.op), 'every card has a combat half');
eq(new Set(W.CARDS.map(c => c.n)).size >= 94, true, 'card titles nearly all unique');
eq(W.COMPANIONS.length, 7, 'companions'); eq(W.COMPANIONS.map(c => W.CHARS[c].lv), [3, 3, 2, 2, 2, 1, 1], 'companion levels'); eq(W.MINIONS.length, 3, 'minions');
eq(W.ROAD_STEPS, 5, 'Unlit Road steps'); eq(W.TAINT_MAX, 12, 'corruption limit'); eq([W.VPWIN.G, W.VPWIN.D], [10, 4], 'military thresholds');
// ---------------- rules
function fresh(seed) { const G = W.newGame({ seed: seed || 7 }); return G; }
let G = fresh();
eq([G.hand.D.length, G.hand.G.length], [2, 2], 'turn 1: one card from each deck');
eq(W.huntRange(G), [0, 7], 'hunt allocation 0..companions on turn 1');
G.retrieved = 1; eq(W.huntRange(G)[0], 1, 'at least 1 hunt die after the Empire retrieved one');
// passive nation stops one step short
G = fresh(); G.pol.au.s = 1; G.pol.au.a = false; W.polStep(G, 'au', 1, 'dip'); eq(G.pol.au.s, 1, 'sleeping nation cannot reach war');
G.pol.au.a = true; W.polStep(G, 'au', 1, 'dip'); eq(G.pol.au.s, 0, 'awake nation goes to war');
// attack wakes and steps the defender
G = fresh(); G.A.kettlecross = { hl: [1, 0, 0] }; G.A.wetherbarrow = { pt: [3, 0, 0] }; G.pol.pt.s = 0; G.phase = 'act'; G.dice.G = ['A']; G.used.G = [false];
W.startBattle(G, 'G', 'wetherbarrow', 'kettlecross', null, {}); ok(G.pol.hl.a && G.pol.hl.s === 2, 'attacked nation wakes and steps toward war');
// combat numbers with fixed dice
function fixed(v) { const old = W.d6; W.d6 = () => v; return () => { W.d6 = old; }; }
function battle(att, def, to, opts) { const G = fresh(); G.A = {}; G.IN = {}; G.A[opts && opts.from || 'wetherbarrow'] = att; if (opts && opts.inside) G.IN[to] = def; else G.A[to] = def; G.pol.pt.s = 0; G.pol.hl.s = 0; G.pol.hl.a = true; G.phase = 'act'; G.hand.D = []; G.hand.G = []; return G; }
let undo = fixed(5); G = battle({ pt: [3, 0, 0] }, { hl: [3, 0, 0] }, 'wrenhollow'); W.startBattle(G, 'G', 'wetherbarrow', 'kettlecross'.replace('kettlecross', 'tansytor'), null, {}); undo();
G = fresh(); G.A = { tansytor: { pt: [3, 0, 0] } }; G.A[W.REG.tansytor.adj[0]] = { hl: [3, 0, 0] }; G.pol.pt.s = 0; G.pol.hl.s = 0; G.pol.hl.a = true; G.hand.D = []; G.hand.G = []; G.phase = 'act';
undo = fixed(5); const tgt = W.REG.tansytor.adj[0]; W.startBattle(G, 'G', 'tansytor', tgt, null, {}); undo();
ok(!W.armyAt(G, tgt, 'D'), 'field battle: 5s hit (3 dice kill 3 skutatoi)');
G = fresh(); G.A = { wenhollow: null }; G.A = {}; const city = 'thistledown', from = W.REG.thistledown.adj[0]; G.A[from] = { pt: [3, 0, 0] }; G.A[city] = { hl: [3, 0, 0] }; G.pol.pt.s = 0; G.hand.D = []; G.hand.G = []; G.phase = 'act';
undo = fixed(5); W.startBattle(G, 'G', from, city, null, {}); undo(); eq(W.units(G.A[city]), 3, 'city: attacker needs 6 in round 1');
G = fresh(); G.A = {}; G.A.lanternvale = { pt: [4, 0, 0] }; G.IN = { lanternvale: { gr: [2, 0, 0] } }; G.pol.pt.s = 0; G.hand.D = []; G.hand.G = []; G.phase = 'act';
undo = fixed(5); W.startBattle(G, 'G', 'lanternvale', 'lanternvale', null, {}); undo(); eq(W.units(G.IN.lanternvale), 2, 'siege: attacker needs 6');
ok(G.pend && G.pend.h === 'battle' && G.pend.d.stage === 'extend', 'siege lasts one round unless an cataphract presses on');
// elite takes one hit -> regular
G = fresh(); const a = { va: [0, 1, 0] }; W.takeHits(G, a, 1, false, null, {}, false); eq(a.va, [1, 0, 0], 'one hit turns an cataphract into a skutatos');
const b2 = { va: [0, 1, 0] }; W.takeHits(G, b2, 2, false, null, {}, false); eq(b2.va, [0, 0, 0], 'two hits remove an cataphract');
// leader re-rolls capped at 5
G = fresh(); G.A = { mirelea: { pt: [7, 0, 0] }, belllea: { hl: [5, 0, 8] } }; G.pol.hl = { s: 0, a: true }; G.hand = { D: [], G: [] }; G.phase = 'x'; undo = fixed(4); W.startBattle(G, 'D', 'belllea', 'mirelea', null, {}); undo(); eq([G.pend.d.last.ra.r.length, G.pend.d.last.ra.rr.length], [5, 5], 'five dice and five strategos re-rolls at most');
// stack limit and siege capacity
G = fresh(); G.A.wenhollow = undefined; G.A = { tansytor: { pt: [8, 0, 0] } }; const nb = W.REG.tansytor.adj[1]; G.A[nb] = { pt: [6, 0, 0] }; W.moveArmy(G, 'G', nb, 'tansytor', { pt: [6, 0, 0] }); const rr0 = G.R.pt[0]; W.stackAsk(G); eq([W.units(G.A.tansytor), G.R.pt[0] - rr0], [10, 4], 'stack limit 10, the rest goes back to the reserves (p. 26)');
// company movement and the hunt
G = fresh(); G.phase = 'act'; G.hb = { g: 0, d: 0 }; W.companyMove(G); eq([G.F.prog, G.hb.d], [1, 1], 'a company move: one step, Empire die into the watch box');
G = fresh(); G.phase = 'act'; G.hb = { g: 3, d: 0 }; undo = fixed(6); G.pool = [{ v: 'eye', r: 0 }]; W.companyMove(G); undo(); ok(G.pend && G.pend.h === 'damage' && G.pend.d.dmg === 3, 'the Watch tile deals one corruption per hunt success');
G = fresh(); G.F.road = 0; G.F.loc = 'blackgate'; G.hb = { g: 2, d: 1 }; G.pool = [{ v: 'eye', r: 0 }]; W.companyMove(G); ok(G.pend && G.pend.d.dmg === 3 && G.hb.d === 2, 'on the last road the Watch tile counts the dice already in the box, not the one that moves now (p. 43)');
G = fresh(); G.F.road = 4; G.pool = [{ v: 0, r: 0 }]; W.companyMove(G); ok(G.win && G.win.side === 'D', 'fifth road step unmakes the Relic');
G = fresh(); G.F.taint = 11; G.F.taint += 1; W.checkRingWin(G); ok(G.win && G.win.side === 'G', '12 corruption: Night Court wins');
G = fresh(); G.F.loc = 'blackgate'; eq(W.validMoves(G).some(m => m.t === 'road'), true, 'the Unlit Road starts at a gate');
G = fresh(); G.F.prog = 2; ok(W.declareTargets(G).length > 2, 'declare within the unseen steps');
// military victory checked at end of turn
G = fresh(); ['lanternvale', 'silverbough', 'oakthrone', 'sailhaven', 'brightwater'].forEach(r => G.ctl[r] = 'G'); eq(W.vpOf(G, 'G'), 9, 'VP count'); G.ctl.thistledown = 'G'; W.checkMilitary(G); ok(G.win && G.win.why === 'vp', '10 VP wins');
G = fresh(); G.ctl.hollowdeep = 'D'; G.ctl.cragmaw = 'D'; W.checkMilitary(G); ok(G.win && G.win.side === 'D', 'Empire wins at 4 VP');
// recruitment only for nations at war, max per muster
G = fresh(); eq(W.recruitSpots(G, 'D', 'r').length, 0, 'no nation at war: no muster'); G.pol.au.s = 0; ok(W.recruitSpots(G, 'D', 'r').indexOf('citadel') >= 0, 'nation at war musters in its free settlements');
G.pend = { h: 'recruit', side: 'D', d: { got: [{ rid: 'citadel', k: 'e' }] } }; eq(W.recruitOpts(G, 'D', G.pend.d).length, 0, 'one cataphract ends the muster');
// non-belligerent borders
G = fresh(); const ta = W.moveArmyTargets(G, 'D', 'thistledown'); ok(ta.every(r => !W.REG[r].nat || W.REG[r].nat === 'hl'), 'nations not at war stay out of other nations');
// hand limit
G = fresh(); G.hand.D = ['dc01', 'dc02', 'dc03', 'dc04', 'dc05', 'dc06', 'dc07']; ok(W.handLimit(G, 'D') && G.pend.h === 'discard', 'hand limit 6');
// lamps
G = fresh(); G.phase = 'act'; G.dice.D = ['E']; G.used.D = [false]; G.act = 'D'; W.performMove(G, { t: 'lamp', i: 0, f: 'C' }); eq([G.dice.D[0], G.lamps.D, G.lamps.G], ['C', 2, 1], 'a used Lamp changes a die and passes to the Night Court');
ok(!W.validMoves(G).some(m => m.t === 'lamp'), 'one Lamp per turn');
// minion brings a die
G = fresh(); G.C.vael = 'corvel'; eq(W.diceCount(G, 'G'), 8, 'a minion adds a Night Court die');
// ---------------- audit additions (RULES-AUDIT.md rows)
const atk = (G) => { G.pol.pt.s = 0; G.pol.hl.s = 0; G.pol.hl.a = true; G.pol.gr.s = 0; G.hand.D = []; G.hand.G = []; G.phase = 'act'; return G; };
// walls: both sides storm on a 6, no card on the table changes that; battle cards: a cancel comes first, on equal numbers the defender's
G = atk(fresh()); G.A = { hollowdeep: { hl: [4, 0, 0] } }; G.IN = { hollowdeep: { pt: [2, 0, 0] } }; undo = fixed(5); W.startBattle(G, 'D', 'hollowdeep', 'hollowdeep', null, {}); undo(); eq(W.units(G.IN.hollowdeep), 2, 'an Empire stormer needs 6s too');
G = atk(fresh()); G.A = { lanternvale: { pt: [4, 0, 0] } }; G.IN = { lanternvale: { gr: [2, 0, 0] } }; undo = fixed(6); W.startBattle(G, 'G', 'lanternvale', 'lanternvale', null, {}); undo(); ok(!W.inAt(G, 'lanternvale'), 'a Night Court stormer hits on 6');
eq([W.CB.defy.i, W.CB.bats.i], [0, 0], 'the two cancel cards come before everything');
{ const st = W.cbSteps({ as: 'G', ds: 'D' }).filter(x => typeof x[0] === 'number'); ok(st.every((x, i) => !i || x[0] >= st[i - 1][0]) && st.filter((x, i) => i % 2 === 0).every(x => x[1] === 'D'), 'battle cards by initiative, the defender first on a tie'); }
G = atk(fresh()); { G.A = { corvel: { cv: [2, 0, 0] } }; G.IN = { corvel: { hl: [1, 0, 0] } }; const B = { siege: true, as: 'G', ds: 'D', from: 'corvel', to: 'corvel', round: 1 }; ok(W.combatOK(G, B, 'G', 'gs03'), 'the siphons work against walls'); B.siege = false; ok(!W.combatOK(G, B, 'G', 'gs03'), 'and not in a field battle'); ok(!W.combatOK(G, B, 'D', 'gs03'), 'nobody plays a card of the other side'); }
// Gloamriders and lone leaders
G = fresh(); G.A = { tansytor: { hl: [0, 0, 1] } }; ok(W.riderOK(G, 'tansytor') && !W.riderOK(G, 'citadel'), 'riders fly anywhere, Empire armies or not, but not into an unbesieged Empire stronghold (p. 24)');
G = fresh(); { const nb = W.REG.tansytor.adj[0]; G.A = { tansytor: { pt: [0, 0, 2] } }; G.A[nb] = { hl: [3, 0, 0] }; G.pol.hl.s = 0; const r0 = G.R.pt[2]; W.moveArmy(G, 'D', nb, 'tansytor', { hl: [3, 0, 0] }); eq([Object.keys(G.A.tansytor).join(), G.R.pt[2] - r0, W.ridersAt(G, 'tansytor')], ['hl', 0, 2], 'riders are untouched by an enemy army in their region (p. 8)'); ok(!W.checkInvariants(G).some(x => /mixed/.test(x)), 'one side per army object'); }
// sieges
G = fresh(); { G.A = { lanternvale: { pt: [3, 0, 0] } }; G.IN = { lanternvale: { gr: [2, 0, 0] } }; G.pol.pt.s = 0; W.moveArmy(G, 'G', 'lanternvale', 'kettlecross', { pt: [3, 0, 0] }); ok(!G.IN.lanternvale && G.A.lanternvale && G.A.lanternvale.gr, 'the garrison comes out when the besieger leaves'); }
G = atk(fresh()); { const nb = W.REG.lanternvale.adj[0]; G.A = { lanternvale: { gr: [6, 3, 1] } }; G.A[nb] = { pt: [8, 0, 0] }; W.startBattle(G, 'G', nb, 'lanternvale', null, {}); ok(G.pend.d.stage === 'choose', 'stronghold defender may fall back behind the walls'); W.performMove(G, { t: 'walls' }); ok(G.pend.h === 'trim' && G.pend.side === 'D', 'more than 5 behind the walls: the owner chooses who goes'); while (G.pend.h === 'trim') W.performMove(G, { t: 'trim', n: 'gr', k: 'r' }); ok(W.units(G.IN.lanternvale) === 5 && G.IN.lanternvale.gr[1] === 3, 'at most 5 units behind the walls (cataphracts first)'); }
G = atk(fresh()); { G.A = { lanternvale: { pt: [3, 0, 0] } }; G.IN = { lanternvale: { gr: [3, 0, 0] } }; undo = fixed(5); W.startBattle(G, 'D', 'lanternvale', 'lanternvale', null, { sortie: true }); undo(); ok(!W.armyAt(G, 'lanternvale', 'G'), 'sortie is a field battle: the garrison hits on 5'); }
// casualties: Dawn gone for good, Gloam back to reserve; leaders fall with the last unit
G = fresh(); { const d0 = G.dead.hl[0], r0 = G.R.pt[0]; W.takeHits(G, { hl: [1, 0, 0] }, 1, false, null, {}, false); W.takeHits(G, { pt: [1, 0, 0] }, 1, true, null, {}, false); eq([G.dead.hl[0] - d0, G.R.pt[0] - r0], [1, 1], 'Empire losses are gone, Night Court losses return to reserve'); }
G = fresh(); G.A = { tansytor: { hl: [0, 0, 2] } }; W.clean(G, 'tansytor'); ok(!G.A.tansytor && G.dead.hl[2] === 2, 'Empire strategoi without units fall');
// the hunt
G = fresh(); G.phase = 'act'; G.hb = { g: 1, d: 2 }; G.pool = [{ v: 1, r: 0 }]; undo = fixed(4); W.companyMove(G); undo(); ok(G.pend && G.pend.h === 'damage', 'each Empire die already in the watch box makes the hunt need 1 less (4 hits after 2 moves)');
G = fresh(); G.phase = 'act'; G.hb = { g: 1, d: 5 }; G.pool = [{ v: 1, r: 0 }]; undo = fixed(1); W.companyMove(G); undo(); ok(!G.pend, 'a hunt roll of 1 always misses');
G = fresh(); G.phase = 'act'; G.A[G.F.loc] = { pt: [2, 0, 0] }; G.F.guide = 'orrin'; eq(W.rerollReasons(G), ['army'], 'a Night Court army in the Company region gives the Watch a re-roll');
G = fresh(); G.F.prog = 3; G.pend = { h: 'damage', side: 'D', d: { dmg: 3, reveal: false, step: false, why: 'hunt', back: null } }; W.performMove(G, { t: 'absorb', c: 'orrin' }); eq([G.C.orrin, G.F.taint], ['dead', 0], 'a companion who falls cuts the damage by his level');
G = fresh(); W.COMPANIONS.forEach(c => G.C[c] = 'dead'); W.fixGuide(G); eq([G.C.wretch, W.guideOf(G)], ['F', 'wretch'], 'no companions left: the Hollow Wretch guides');
G = fresh(); G.phase = 'act'; G.F.road = 1; G.F.tried = false; G.used = { D: [], G: [] }; G.dice = { D: [], G: [] }; const t0 = G.F.taint; W.endActions(G); eq(G.F.taint, t0 + 1, 'on the Unlit Road without moving or hiding: +1 corruption');
G = fresh(); G.F.taint = 2; G.F.prog = 2; W.declare(G, 'lanternvale'); eq([G.F.taint, G.F.loc], [1, 'lanternvale'], 'declared in an Empire stronghold: heal 1');
G = fresh(); G.F.prog = 2; G.F.loc = 'kettlecross'; G.F.hid = true; G.pool = [{ v: 1, r: 1 }]; W.resolveTile(G, { v: 1, r: 1 }, 'hunt', 1); W.performMove(G, { t: 'taint' }); ok(!G.F.hid, 'a reveal tile reveals the Company');
// dice, actions and turn order
G = fresh(); G.phase = 'act'; G.act = 'D'; G.dice.D = ['C']; G.used.D = [false]; G.dice.G = ['C', 'C']; G.used.G = [false, false]; ok(W.validMoves(G).some(m => m.t === 'pass'), 'a side with fewer dice left may pass'); G.dice.D = ['C', 'C']; G.used.D = [false, false]; ok(!W.validMoves(G).some(m => m.t === 'pass'), 'no pass with as many dice');
G = fresh(); G.phase = 'act'; G.act = 'G'; G.dice.G = ['E']; G.used.G = [false]; G.lamps = { D: 2, G: 1 }; ok(W.validMoves(G).some(m => m.t === 'lamp' && m.f === 'Y') && W.validMoves(G).some(m => m.t === 'lamp' && m.f === 'C'), 'Night Court Lamp: any face, the Watch included');
G.dice.G = ['E', 'C']; G.used.G = [false, false]; W.performMove(G, { t: 'lamp', i: 0, f: 'Y' }); eq([G.dice.G.join(), G.hb.g], ['C', 1], 'a Lamp turned to the Watch puts that die in the Watch box');
G = fresh(); G.phase = 'act'; G.act = 'D'; G.dice.D = ['E']; G.used.D = [false]; ok(!W.validMoves(G).some(m => m.t === 'lamp' && m.f === 'A'), 'Empire Lamp: no plain March face (Empire dice have none)');
G = fresh(); G.phase = 'act'; G.act = 'D'; G.dice.D = ['E']; G.used.D = [false]; ok(!W.validMoves(G).some(m => m.t === 'lamp' && m.f === 'W'), 'Empire Lamp: never to Will of the Empire');
G = fresh(); G.phase = 'act'; G.act = 'D'; G.dice.D = ['E']; G.used.D = [false]; ok(W.dieActions(G, 'D', 0).some(m => m.a === 'draw'), 'Event die draws a card');
G = fresh(); G.phase = 'act'; G.act = 'D'; G.dice.D = ['W']; G.used.D = [false]; { const as = W.dieActions(G, 'D', 0); ok(['C', 'A', 'M', 'E'].every(f => as.some(m => m.as === f)), 'Will of the Empire is any face'); }
G = fresh(); G.phase = 'act'; G.C.kestrel = 'citadel'; ok(W.heroOK(G, 'queen'), 'Zoe in an Empire city of the south can be crowned (Will die)');
G = fresh(); G.C.queen = 'citadel'; eq(W.diceCount(G, 'D'), 5, 'Zoe Crowned adds an Empire die');
G = fresh(); G.phase = 'act'; G.act = 'D'; G.pol.hl.s = 0; G.A = { thistledown: { hl: [2, 0, 0] } }; G.dice.D = ['C']; G.used.D = [false]; ok(!W.dieActions(G, 'D', 0).some(m => m.a === 'lmove'), 'Character die moves only an army with a strategos'); G.A.thistledown.hl[2] = 1; ok(W.dieActions(G, 'D', 0).some(m => m.a === 'lmove'), 'Character die moves an army with a strategos');
G = fresh(); G.phase = 'act'; G.act = 'D'; G.pol.hl.s = 0; G.dice.D = ['A']; G.used.D = [false]; W.performMove(G, { t: 'die', i: 0, a: 'amove' }); eq([G.pend.h, G.pend.d.max], ['amove', 2], 'Army die moves up to two armies');
G = fresh(); G.pol.au.s = 0; G.pend = { h: 'recruit', side: 'D', d: { got: [{ rid: 'citadel', k: 'r' }] } }; { const o = W.recruitOpts(G, 'D', G.pend.d); ok(o.length && o.every(x => x.rid !== 'citadel' && (x.k === 'r' || x.k === 'l')), 'muster: second skutatos or strategos, in a different settlement'); }
G = fresh(); G.pol.pt.s = 0; ok(W.recruitSpots(G, 'G', 'l').every(r => W.REG[r].set === 'strong' && W.REG[r].nat === 'pt'), 'Lamp Wraiths only in Throne strongholds');
G = fresh(); G.A = {}; G.A.lanternvale = { gr: [3, 0, 0] }; G.A.kettlecross = { pt: [9, 0, 0] }; G.pol.pt.s = 0; { const B = { as: 'G', ds: 'D', from: 'kettlecross', to: 'lanternvale' }; ok(W.retreatTargets(G, B).every(r => r !== 'kettlecross'), 'retreat never into the enemy'); }
G = fresh(); G.C.marshal = 'blackgate'; G.C.voice = 'spire'; eq(W.diceCount(G, 'G'), 9, 'each minion adds a Night Court die (max 10)'); G.C.vael = 'corvel'; G.C.marshal = 'blackgate'; eq(W.diceCount(G, 'G'), 10, 'Night Court dice max 10');
G = atk(fresh()); { G.A = { silverbough: { pt: [3, 0, 0] } }; G.IN = { silverbough: { gr: [1, 0, 0] } }; W.hitArmy(G, 'in:silverbough', 1, 'G'); ok(!G.IN.silverbough && W.controller(G, 'silverbough') === 'G', 'a garrison destroyed by a card: the besieger takes the stronghold'); }
// a full game finishes without errors
G = fresh(31); W.AI.s = 5; let k = 0; while (!G.win && k++ < 5000) { W.performMove(G, W.AI.move(G, 'normal')); const inv = W.checkInvariants(G); if (inv.length) { ok(false, 'invariants ' + inv[0]); break; } } ok(!!G.win, 'AI game ends with a winner (' + (G.win && G.win.why) + ', turn ' + G.turn + ')');
// fidelity pass (REAL-GAME-DIFF.md)
{ const k = t => (t.v === 'eye' ? 'w' : t.v) + (t.r ? 'r' : ''); const c = {}; W.HUNT_STD.forEach(t => { c[k(t)] = (c[k(t)] || 0) + 1; });
  eq(c, { wr: 4, '0r': 2, '1': 2, '1r': 2, '2': 2, '2r': 1, '3': 3 }, 'standard watch tiles: Watch+reveal x4, 3 x3, 2 x2, 2+reveal, 1 x2, 1+reveal x2, 0+reveal x2'); }
G = fresh(); G.drawn = G.pool.splice(0, 4); { const n0 = G.pool.length; G.phase = 'act'; G.dice = { D: [], G: [] }; G.used = { D: [], G: [] }; W.nextActor(G); ok(G.turn === 2 && G.pool.length === n0, 'drawn Watch tiles stay out at the end of the turn'); }
G = fresh(); G.drawn = G.pool.filter(t => t.v === 'eye'); G.pool = G.pool.filter(t => t.v !== 'eye'); G.F.loc = 'blackgate'; W.enterRoad(G); eq(G.pool.filter(t => t.v === 'eye').length, 4, 'Watch tiles come back to the pool on the Furnace Road');
{ G = fresh(); const S = 'spire', X = W.REG.spire.adj.find(r => W.REG[r].set !== 'strong'); eq([W.strongPath(G, S, 0)[S], W.strongPath(G, S, 1)[X]], [1, 1], 'revealed path: leaving a Court stronghold counts');
  const A = W.REGIONS.find(r => !r.set && r.adj.some(a => !W.REG[a].set)), B = A.adj.find(a => !W.REG[a].set); eq(W.strongPath(G, A.id, 1)[B], 0, 'revealed path away from strongholds: no extra tile');
  G.F.loc = S; G.F.prog = 1; const t0 = G.stats.tiles; W.placeRevealed(G, X); eq(G.stats.tiles - t0, 1, 'a revealed Embassy leaving a Court stronghold draws one Watch tile'); }
{ G = fresh(); const to = 'citadel', from = W.REG.citadel.adj[0]; G.A[from] = { pt: [3, 0, 0] }; G.A[to] = { au: [2, 2, 1] }; G.pol.pt.s = 0;
  const B = { as: 'G', ds: 'D', from, to, round: 1, cards: {}, hits: { att: 0, def: 2 } }; G.pend = { h: 'battle', side: 'D', d: B }; W.casualties(G, B);
  eq([B.stage, W.validMoves(G).map(m => m.k + m.n).join(' ')], ['cas', 'rau eau Eau'], 'casualties: the owner chooses (skutatos, cataphract down, or a cataphract for 2 hits)');
  W.performMove(G, { t: 'cas', k: 'E' }); eq([G.A[to].au.join(), B.stage], ['2,1,1', 'cont'], 'two hits remove one cataphract when chosen');
  G = fresh(); G.A[to] = { au: [2, 2, 1] }; G.A[from] = { pt: [3, 0, 0] }; const B2 = { as: 'G', ds: 'D', from, to, round: 1, cards: {}, hits: { att: 0, def: 1 } }; G.pend = { h: 'battle', side: 'D', d: B2 }; W.casualties(G, B2); W.performMove(G, { t: 'cas', k: 'e' }); eq(G.A[to].au.join(), '3,1,1', 'one hit steps a cataphract down to skutatoi'); }
{ G = fresh(); G.A.thistledown = { hl: [3, 2, 1] }; const sp = W.splits(G, 'D', 'thistledown', G.A.thistledown).map(q => q.u); eq(sp.map(u => W.units(u)), [5, 4, 3, 1], 'army split: the usual parts are offered'); eq(sp[1].hl, [2, 2, 1], 'skutatoi stay behind first; strategoi march'); }
// hints: the highlighted next action is AI.move on a copy of G; it must be one of validMoves and leave the real state untouched
{ let H = fresh(77), bad = 0, n = 0, same = 0; W.AI.s = 9; for (let i = 0; i < 600 && !H.win; i++) { if (i % 7 === 0) { const before = JSON.stringify(H), hm = W.AI.move(JSON.parse(before), 'normal'), vm = W.validMoves(H).map(m => JSON.stringify(m)); n++; if (vm.indexOf(JSON.stringify(hm)) < 0) bad++; if (JSON.stringify(H) === before) same++; } W.performMove(H, W.AI.move(H, 'normal')); }
  eq(bad, 0, 'hint move is always a legal move (' + n + ' states)'); eq(same, n, 'hint leaves the game state untouched'); }
// a stale army move (a staged march landing after the step moved on) is ignored by a different pending decision, never thrown
{ const H = W.newGame({ seed: 5 }); H.pend = { h: 'recruit', side: 'D', d: { got: [] } }; const b = JSON.stringify([H.A, H.pend]); let thrown = false;
  try { W.performMove(H, { t: 'mv', from: 'citadel', to: 'nettlemoor', u: { au: [1, 0, 0] } }); } catch (e) { thrown = true; }
  ok(!thrown, 'stale army move does not throw in a recruit decision'); ok(JSON.stringify([H.A, H.pend]) === b, 'stale army move leaves the game unchanged'); }
{ const H = W.newGame({ seed: 5 }); H.pend = null; H.phase = 'act'; H.table.G = ['gc17']; H.F.loc = 'briarreach'; H.F.prog = 2; W.placeRevealed(H, 'quarryglen'); let n = 0; for (let p = H.pend; p; p = p.d && p.d.back) if (p.h === 'tileq' && p.d.k === 'thing') n++; eq(n, 1, 'a found Relic passes the hall of the thing below: asked once'); }
console.log(`rules-test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
