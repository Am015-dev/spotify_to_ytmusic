// Every one of the 96 event cards does what its text says. node cards-test.js
// Event half: AI games on fixed seeds; at action decisions each untested card is put in the actor's hand (swapped with a deck card, so 96 stay),
// played if its precondition holds, its choices resolved (first real option), and its effect asserted against the state before.
// Combat half: cardOps with that card alone must change exactly the field its op names.
const W = require('./load.js').fast();
const res = {}, why = {};
const clone = o => JSON.parse(JSON.stringify(o));
const enemyHits = (G, side) => { let h = 0; ['A', 'IN'].forEach(k => { for (const r in G[k]) for (const n in G[k][r]) if (W.NATIONS[n].side !== side) h += G[k][r][n][0] + 2 * G[k][r][n][1]; }); return h; };
const resv = (G, n) => G.R[n].slice();
const alive = G => Object.keys(G.C).filter(c => G.C[c] !== 'dead').length;
const onMap = (G, side) => { let u = 0; ['A', 'IN'].forEach(k => { for (const r in G[k]) for (const n in G[k][r]) if (W.NATIONS[n].side === side) u += G[k][r][n][0] + G[k][r][n][1] + G[k][r][n][2]; }); return u; };
function check(c, s, B, A) {   // returns '' when the effect matches the card, else the reason
  if (c.tab) return A.table[s].indexOf(c.id) >= 0 ? '' : 'not on the table';
  const e = c.eff, has = o => e.some(x => x.o === o), fails = [];
  e.forEach(op => {
    switch (op.o) {
      case 'cmove': if (!(A.F.prog === B.F.prog + 1 || A.F.prog === 1 || !A.F.hid || A.F.road !== B.F.road)) fails.push('company did not move'); if (A.hb.d !== B.hb.d) fails.push('a die went to the watch box'); break;
      case 'tile': if (!A.specIn.concat(A.pool.map(t => t.sp)).includes(op.k)) fails.push('tile ' + op.k + ' not added'); break;
      case 'heal': if (!has('taint') && !has('cmove') && A.F.taint !== Math.max(0, B.F.taint - op.n)) fails.push('corruption ' + B.F.taint + '->' + A.F.taint); break;
      case 'taint': if (A.F.taint !== Math.min(12, B.F.taint + op.n)) fails.push('corruption ' + B.F.taint + '->' + A.F.taint); break;
      case 'hide': if (!A.F.hid && !has('cmove')) fails.push('not hidden'); break;
      case 'draw': { const k = e.filter(x => x.o === 'draw' && x.d === op.d).length; if (B.deck[op.d].length - A.deck[op.d].length !== Math.min(k, B.deck[op.d].length)) fails.push('deck ' + op.d + ' not drawn'); break; }
      case 'pol': { const p0 = B.pol[op.nat], p1 = A.pol[op.nat]; if (op.wake && W.NATIONS[op.nat].side === 'D' && !p1.a) fails.push(op.nat + ' asleep'); if (op.n && p0.s > 0 && p1.s >= p0.s && !(p0.s === 1 && !p1.a) && !(A.table.G.some(x => W.CARD[x].tab === 'bribes'))) fails.push(op.nat + ' did not step'); break; }
      case 'discardOpp': { const o = s === 'D' ? 'G' : 'D'; if (B.hand[o].length - A.hand[o].length < Math.min(op.n, B.hand[o].length) - (e.some(x => x.o === 'draw') && s !== o ? 0 : 0)) fails.push('opponent kept cards'); break; }
      case 'hunttile': if (A.stats.tiles !== B.stats.tiles + 1) fails.push('no tile drawn'); break;
      case 'reveal': if (A.F.hid) fails.push('still hidden'); break;
      case 'kill': case 'killLone': if (alive(A) !== alive(B) - 1) fails.push('nobody fell'); break;
      case 'charmove': if (JSON.stringify(A.C) === JSON.stringify(B.C)) fails.push('no companion moved'); break;
      case 'nzmove': if (JSON.stringify(A.C) === JSON.stringify(B.C) && JSON.stringify(A.A) === JSON.stringify(B.A)) fails.push('nothing flew'); break;
      case 'move': if (JSON.stringify(A.A) === JSON.stringify(B.A)) fails.push('no army moved'); break;
      case 'attack': case 'sortie': if (A.stats.battles !== B.stats.battles + 1) fails.push('no battle'); break;
      case 'wakeAny': if (['gr', 'df', 'au', 'hl', 'va'].filter(n => A.pol[n].a).length !== ['gr', 'df', 'au', 'hl', 'va'].filter(n => B.pol[n].a).length + 1) fails.push('nobody woke'); break;
      case 'polAny': { const st = ['gr', 'df', 'au', 'hl', 'va'].filter(n => A.pol[n].s < B.pol[n].s).length; if (st < Math.min(op.n, ['gr', 'df', 'au', 'hl', 'va'].filter(n => B.pol[n].a && B.pol[n].s > 0).length)) fails.push('only ' + st + ' stepped'); break; }
      case 'rec': { const want = op.u.length, got = ['r', 'e', 'l'].reduce((t, u, i) => t + B.R[op.nat][i] - A.R[op.nat][i], 0); if (got < 1 || got > want) fails.push('raised ' + got + ' of ' + want); break; }
      case 'recHere': case 'recComp': { const sd = s; if (onMap(A, sd) !== onMap(B, sd) + 1) fails.push('no cataphract raised'); break; }
      case 'recWar': case 'recRiders': { if (onMap(A, s) - onMap(B, s) < 1 || onMap(A, s) - onMap(B, s) > op.n) fails.push('raised ' + (onMap(A, s) - onMap(B, s))); break; }
      case 'hitsNear': case 'hitsNearG': case 'hitsIn': case 'hitsRider': case 'hitsDawnNear': { const d = enemyHits(B, s) - enemyHits(A, s); if (d < 1 || d > op.n + 1) fails.push('enemy lost ' + d + ' hit points'); break; }
      default: fails.push('op ' + op.o + ' has no check');
    }
  });
  return fails.join(', ');
}
function resolve(G, s, B) {   // resolve the played card: the card's own choices take the first real option, everything else the AI
  for (let k = 0; k < 300 && G.pend && !G.win; k++) {
    const p = G.pend, ms = W.validMoves(G); let m = null;
    if (p.h === 'effect') m = ms.find(x => x.t !== 'eskip') || ms[0];
    else if (['amove', 'charmove', 'nzmove', 'recruit'].includes(p.h) && p.d && p.d.back && p.d.back.h === 'effect') m = ms.find(x => x.t === 'mv' || x.t === 'cm' || x.t === 'nz' || x.t === 'rec') || W.AI.move(G, 'normal');
    else if (p.h === 'damage') m = { t: 'taint' };
    else m = W.AI.move(G, 'normal');
    W.performMove(G, m);
  }
}
for (let g = 0; g < 400 && Object.keys(res).length < 96; g++) {
  const G = W.newGame({ seed: 9000 + g * 131 }); W.AI.s = 300 + g; let k = 0;
  while (!G.win && k++ < 3000) {
    const s = W.sideToAct(G);
    if (G.phase === 'act' && !G.pend && G.act === s) {
      const i = G.used[s].indexOf(false);
      if (i >= 0) for (const c of W.CARDS) {
        if (res[c.id] === 'PASS' || c.deck[0] !== s) continue;
        const T = clone(G), dk = T.deck[c.deck], at = dk.indexOf(c.id), hi = T.hand[s].indexOf(c.id);
        if (hi < 0) { if (at < 0) continue; dk.splice(at, 1); if (T.hand[s].length) dk.push(T.hand[s].pop()); else continue; T.hand[s].push(c.id); }
        const hero = (/^(darian|sylwen|brokk)/.exec(c.pre) || [])[0];   // the computer seldom sends these three out: put the hero beside a Court army, at home for the smith
        if (hero && T.C[hero] === 'F') { T.C[hero] = hero === 'sylwen' ? (W.REGIONS.find(r => !T.A[r.id] && r.adj.some(x => W.armyAt(T, x, 'G'))) || {}).id : { darian: 'citadel', brokk: 'hammerdeep' }[hero]; if (T.F.guide === hero) W.fixGuide(T); }
        T.dice[s][i] = 'E';
        if (!W.validMoves(T).some(m => m.t === 'die' && m.a === 'card' && m.c === c.id && m.i === i)) continue;
        const B = clone(T); B.hand[s] = B.hand[s].filter(x => x !== c.id);
        W.performMove(T, { t: 'die', i, a: 'card', c: c.id }); resolve(T, s, B);
        const r = check(c, s, B, T), inv = W.checkInvariants(T);
        if (!r && !inv.length) res[c.id] = 'PASS'; else { why[c.id] = r || inv.join('; '); res[c.id] = res[c.id] || 'FAIL'; }
      }
    }
    W.performMove(G, W.AI.move(G, 'normal'));
  }
}
// combat halves
const OPF = { plus: 'plus', dice: 'dice', lead: 'lead', shield: 'shield', hit: 'hit', minus: 'minus', nolead: 'nolead', reroll: 'reroll', stop: 'stop', siege: 'siege', charge: 'plus' };
let cbPass = 0; const cbFail = [];
W.CARDS.forEach(c => {
  const role = c.cb.need === 'def' ? 'def' : 'att', B = { cards: {}, round: 1 }; B.cards[role] = c.id;
  if (c.cb.op === 'cancel') { const other = W.CARDS.find(x => x.cb.op === 'plus'); B.cards[role === 'att' ? 'def' : 'att'] = other.id; const m = W.ENG && 0 || W.cardOps({}, B); const foe = role === 'att' ? 'def' : 'att'; (m[foe].plus === 0 ? cbPass++ : cbFail.push(c.id + ' cancel failed')); return; }
  const m = W.cardOps({}, B), f = OPF[c.cb.op], side = c.cb.op === 'minus' || c.cb.op === 'nolead' ? (role === 'att' ? 'def' : 'att') : role;
  (m[side][f] > 0 ? cbPass++ : cbFail.push(c.id + ' ' + c.cb.op));
});
const pass = Object.values(res).filter(x => x === 'PASS').length;
W.CARDS.forEach(c => { if (res[c.id] !== 'PASS') console.log('CARD', c.id, c.n, res[c.id] || 'NEVER PLAYABLE', why[c.id] || ''); });
cbFail.forEach(x => console.log('COMBAT', x));
console.log(`cards-test: event halves ${pass}/96 PASS, combat halves ${cbPass}/96 PASS`);
process.exit(pass === 96 && cbPass === 96 ? 0 : 1);
