// The box "smithy": its map and set-up on the switchboard (src/boxes.js), and the engine with it. Node: node smithy-test.js
const W = require('./load.js')(); let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m + ': got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b));
const base = {}; Object.keys(W.REG).forEach(r => { base[r] = { nat: W.REG[r].nat, set: W.REG[r].set }; });   // the map before any box
const S = () => W.newGame({ seed: 1, x: { smithy: 1 } }), ST = () => W.newGame({ seed: 1, x: { smithy: 1, towns: 1 } });
// map: nat and set of the changed regions
{ const G = S(); W.useMap(G); const at = r => ({ nat: W.REG[r].nat, set: W.REG[r].set });
  eq(at('hammerdeep'), { nat: 'pt', set: 'strong' }, 'Hammerdeep: Night Throne stronghold');
  eq(at('brightwater'), { nat: null, set: 'fort' }, 'Brightwater: neutral fort');
  eq(at('ironreach'), { nat: 'df', set: 'city' }, 'Ironreach: Chaldon city');
  eq(at('westdelve'), { nat: 'df', set: 'town' }, 'Westdelve: not changed by smithy alone'); }
{ const G = ST(); W.useMap(G); eq([W.REG.westdelve.set, W.REG.steppegate.set], ['city', 'city'], 'towns: Westdelve and Steppegate are cities'); eq(W.REG.hammerdeep.nat, 'pt', 'towns keeps smithy map'); }
// units in the five regions
{ const G = S(); const A = r => G.A[r] ? JSON.stringify(G.A[r]) : 'none';
  eq(A('hammerdeep'), '{"pt":[2,0,0]}', 'Hammerdeep: two Throne regulars');
  eq(A('brightwater'), 'none', 'Brightwater: no army');
  eq(A('ferrystone'), '{"hl":[2,0,1]}', 'Ferrystone: Anatol');
  eq(A('westdelve'), '{"df":[2,0,0]}', 'Westdelve: Chaldon');
  eq(A('ironreach'), '{"df":[2,0,1]}', 'Ironreach: Chaldon with leader'); }
// the Empire takes Hammerdeep; the Court has nothing at the start
{ const G = S(); G.ctl.hammerdeep = 'D'; eq(W.vpOf(G, 'D'), 2, 'Empire holds Hammerdeep: 2 points'); eq(W.vpOf(G, 'G'), 0, 'Court has 0 points at the start'); }
// Chaldon awake
{ const G = S(); ok(G.pol.df.a === true, 'df awake with smithy'); }
// the base map is back after a game without boxes
{ S(); W.newGame({ seed: 1 }); const back = {}; Object.keys(W.REG).forEach(r => { back[r] = { nat: W.REG[r].nat, set: W.REG[r].set }; }); eq(back, base, 'REG back to normal after newGame({seed:1})'); }
// the six cards: played with a die of their kind from a quiet position
const play = (id, pos, pick) => { const G = W.newGame({ seed: 9, x: { smithy: 1 } }), c = W.CARD[id], s = c.deck[0]; G.pend = null; G.phase = 'act'; G.hand = { D: [], G: [] }; Object.keys(G.deck).forEach(k => { G.deck[k] = W.deckIds(G, k).filter(x => x !== id); }); G.hand[s] = [id];
  pos && pos(G); G.act = s; G.dice = { D: s === 'D' ? [c.type, 'C'] : ['C'], G: s === 'G' ? [c.type, 'C'] : ['C'] }; G.used = { D: G.dice.D.map(() => false), G: G.dice.G.map(() => false) };
  const m = W.validMoves(G).find(x => x.a === 'card' && x.c === id); ok(!!m, id + ' can be played'); W.performMove(G, m); let k = 0; while (G.pend && k++ < 60) { const ms = W.validMoves(G); W.performMove(G, pick && pick(ms, G) || ms.find(x => /done|eskip/.test(x.t)) || ms[0]); } eq(W.checkInvariants(G), [], id + ' leaves a sound table'); return G; };
const un = (G, r, n) => (G.A[r] && G.A[r][n] || [0, 0, 0]).slice(), to = r => ms => ms.find(x => x.rid === r) || ms.find(x => x.to === r);
['DC', 'DS', 'GC', 'GS'].forEach(k => eq(W.deckIds(S(), k).length, 24, k + ' still has 24 cards')); eq(W.deckIds(S(), 'DS').filter(x => /ds04|ds19|ds22/.test(x) && x[0] !== 'x').length, 0, 'the replaced cards are out');
{ const G = play('xsmithy-dc17', G => { G.F.loc = 'haredowns'; }, ms => ms.find(x => x.t === 'sep' && x.cs[0] === 'brokk' && x.to === 'ironreach') || ms.find(x => x.t === 'sep' && x.cs.length === 1 && x.cs[0] === 'brokk' && x.to === 'ferrystone')); eq([G.pol.hl.s, G.pol.hl.a, G.pol.df.s, G.pol.gr.s], [2, true, 2, 2], 'dc17: three nations step, Anatol wakes'); }
{ const G = play('xsmithy-dc17', G => { G.F.loc = 'haredowns'; }, ms => ms.find(x => x.t === 'sep' && x.cs[0] === 'darian')); eq([G.pol.df.s, G.pol.gr.s], [3, 3], 'dc17: not with another companion'); }
{ const G = play('xsmithy-ds04', G => { G.C.pell = 'ironreach'; G.C.hobb = 'westdelve'; }, to('westdelve')); eq([G.pol.df.s, un(G, 'westdelve', 'df')[0]], [0, 3], 'ds04: the Smiths at war, one unit where the chosen companion stands'); }
{ const G = play('xsmithy-ds04', G => { G.C.pell = 'citadel'; }); eq(G.pol.df.s, 3, 'ds04: nobody there, nothing'); }
[['xsmithy-ds19', 'hl'], ['xsmithy-ds22', 'df']].forEach(([id, n]) => { let G = play(id, null, to('cinderwold')); eq([un(G, 'cinderwold', n), G.hand.D.length], [[1, 0, 1], 1], id + ': a unit and a leader beside the ruins, a card drawn');
  const spots = []; play(id, null, ms => { ms.forEach(x => x.t === 'erec' && spots.push(x.rid)); }); eq([spots.includes('brightwater'), spots.includes('hammerdeep')], [false, false], id + ': not in the ruins alone, not in the fallen smithy');
  G = play(id, G => { G.A.brightwater = { hl: [1, 0, 0] }; G.R.hl[0]--; }, to('brightwater')); eq(un(G, 'brightwater', n)[2], 1, id + ': in the ruins beside an army'); });
{ let G = play('xsmithy-gs20', null, to('hammerdeep')); eq([un(G, 'gallowmere', 'pt')[0], un(G, 'hammerdeep', 'pt')[0], un(G, 'cragmaw', 'pt')[0]], [8, 5, 2], 'gs20: three in the fallen smithy'); G = play('xsmithy-gs20', null, to('cragmaw')); eq(un(G, 'cragmaw', 'pt')[0], 5, 'gs20: or three at the peak'); }
{ let G = play('xsmithy-gs22', null, ms => ms.find(x => x.t === 'eopt' && x.v === 1) || ms.find(x => x.rid === 'cinderwold')); eq(['rookwold', 'ashhollow', 'cinderwold'].map(r => un(G, r, 'pt')), [[1, 0, 0], [1, 0, 0], [1, 1, 0]], 'gs22: the woods'); G = play('xsmithy-gs22', null, ms => ms.find(x => x.t === 'eopt' && x.v === 0)); eq([un(G, 'coldmoor', 'pt')[0], un(G, 'ottercrag', 'pt')[1], un(G, 'rookwold', 'pt')[0]], [1, 1, 0], 'gs22: or the hills'); }
// the smith calls his people in the two towns that are left
['ironreach', 'westdelve', 'hammerdeep'].forEach(r => { const G = S(); G.pend = null; G.phase = 'act'; G.act = 'D'; G.C.brokk = r; G.dice = { D: ['C'], G: ['C', 'C'] }; G.used = { D: [false], G: [false, false] }; eq(W.validMoves(G).some(m => m.a === 'dip' && m.n === 'df' && m.h === 'brokk'), r !== 'hammerdeep', 'gift of the smith in ' + r); });
{ const G = W.newGame({ seed: 1 }); G.pend = null; G.phase = 'act'; G.act = 'D'; G.C.brokk = 'ironreach'; G.pol.df.a = true; G.dice = { D: ['C'], G: ['C', 'C'] }; G.used = { D: [false], G: [false, false] }; eq(W.validMoves(G).some(m => m.a === 'dip' && m.h === 'brokk'), false, 'without the box only in his stronghold'); }
// six computer games with smithy, invariants after every move
for (let seed = 1; seed <= 6; seed++) {
  const G = W.newGame({ seed, x: { smithy: 1 } }); let n = 0, clean = true;
  while (!G.win && n < 3000) { const m = W.AI.move(G, 'normal'); if (!m) break; W.performMove(G, m); n++; const bad = W.checkInvariants(G); if (bad.length) { clean = false; console.log('seed', seed, 'move', n, bad); break; } }
  ok(clean, 'seed ' + seed + ' invariants after every move');
  ok(n > 0, 'seed ' + seed + ' played moves');
}
console.log(`smithy-test: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
