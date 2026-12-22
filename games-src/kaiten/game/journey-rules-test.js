// journey-rules-test.js: house rules (KK.setHouse, alt 2) and the finer computer strength (skill). node journey-rules-test.js
const KK = require('./src/engine.js'); require('./src/ai.js');
const DATA = KK.DATA, NIG = KK._.NIGIRI, T = {}; KK.TYPES.forEach(t => { T[t.id] = t; });
let bad = 0, n = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('FAIL', t); } };
const ids = k => { const o = []; for (let i = 0; i < KK.NCARDS; i++) if (KK.cardKey(i) === k) o.push(i); return o; };
const PRINTED = { roll1: 'One roll icon. Most icons this round scores 6, second most scores 3.', egg: 'Worth 1 point, or 3 if it lands on Fire Paste.', pudding: 'Kept until the game ends. Most Custard Cups score 6, fewest lose 6 (nobody loses points in a 2-player game).' };
const L = ['easy', 'normal', 'hard'], t0 = Date.now();

// defaults restored after a house game
{ KK.newGame({ players: 2, seed: 1, house: { sun: 4, rolls: [10, 5], custard: 12 } });
  ok(DATA.makiFirst === 10 && DATA.makiSecond === 5 && DATA.puddingMost === 12 && DATA.puddingFewest === 12 && NIG.egg === 4, 'house values set');
  KK.newGame({ players: 2, seed: 1 });
  ok(DATA.makiFirst === 6 && DATA.makiSecond === 3 && DATA.puddingMost === 6 && DATA.puddingFewest === 6 && NIG.egg === 1, 'defaults restored after a house game');
  ok(T.egg.text === PRINTED.egg && T.roll1.text === PRINTED.roll1 && T.pudding.text === PRINTED.pudding, 'printed texts restored');
  ok(NIG.salmon === 2 && NIG.squid === 3, 'other nigiri untouched'); }

// sun 4: 4 points, 12 on Fire Paste
{ const G = KK.newGame({ players: 2, seed: 2, house: { sun: 4 } }), w = ids('wasabi')[0], e = ids('egg')[0];
  G.players[0].table = [{ id: e, w: -1 }]; ok(KK.roundScores(G)[0].nigiri === 4, 'sun 4 scores 4');
  G.players[0].table = [{ id: w, w: -1 }, { id: e, w }]; const s = KK.roundScores(G)[0];
  ok(s.nigiri + s.wasabi === 12, 'sun 4 on Fire Paste scores 12 (got ' + (s.nigiri + s.wasabi) + ')');
  ok(T.egg.text === 'Worth 4 points, or 12 if it lands on Fire Paste.', 'sun text: ' + T.egg.text);
  KK.newGame({ players: 2, seed: 2 }); }

// rolls [10,5]
{ KK.setHouse({ rolls: [10, 5] });
  ok(JSON.stringify(KK.makiPoints([3, 2, 1])) === '[10,5,0]', 'rolls 10 and 5: ' + JSON.stringify(KK.makiPoints([3, 2, 1])));
  ok(JSON.stringify(KK.makiPoints([2, 2, 0])) === '[5,5,0]', 'shared first splits 10 (rounded down)');
  ok(T.roll1.text === 'One roll icon. Most icons this round scores 10, second most scores 5.', 'rolls text: ' + T.roll1.text);
  KK.setHouse(null); ok(JSON.stringify(KK.makiPoints([3, 2, 1])) === '[6,3,0]', 'rolls default again'); }

// custard 12
{ KK.setHouse({ custard: 12 });
  ok(JSON.stringify(KK.puddingPoints([3, 1, 2], 3)) === '[12,-12,0]', 'custard 12: ' + JSON.stringify(KK.puddingPoints([3, 1, 2], 3)));
  ok(JSON.stringify(KK.puddingPoints([3, 1], 2)) === '[12,0]', 'custard 12 in 2 players: no loss');
  ok(T.pudding.text === 'Kept until the game ends. Most Custard Cups score 12, fewest lose 12 (nobody loses points in a 2-player game).', 'custard text');
  KK.setHouse(null); }

// alt 2: hands go right in every round (3 diners)
{ const G = KK.newGame({ players: 3, seed: 5, alt: 2, ai: ['normal', 'normal', 'normal'] });
  ok(G.alt === 2, 'alt 2 stored');
  for (const r of [1, 2, 3]) { G.round = r; ok(KK.dirOf(G) === -1 && KK.nextSeat(G, 0) === 2, 'alt 2 passes right in round ' + r); }
  G.round = 1;
  let bad2 = 0, passes = 0;
  for (let g = 0; g < 400 && G.phase === 'pick'; g++) {
    const h0 = G.players[0].hand.slice(), r = G.round; KK.AI.stepAll(G);
    const ps = G.events.find(e => e.t === 'pass'); if (!ps) continue;
    passes++; if (ps.dir !== -1) bad2++;
    // seat 0's hand after the turn (picks gone, Twin Sticks back in) must now sit at seat 2
    const rec = G.hist[G.hist.length - 1].picks.find(x => x.seat === 0), exp = h0.filter(x => !rec.ids.includes(x)); if (rec.chop >= 0) exp.push(rec.chop);
    if (JSON.stringify(G.players[2].hand.slice().sort((a, b) => a - b)) !== JSON.stringify(exp.sort((a, b) => a - b))) bad2++;
  }
  ok(passes > 0 && bad2 === 0 && G.phase === 'over', 'alt 2: every pass goes right, game ends (' + passes + ' passes)'); }
{ const G = KK.newGame({ players: 3, seed: 5, alt: 1 }); G.round = 1; ok(KK.dirOf(G) === 1, 'alt 1 stays left in round 1'); G.round = 2; ok(KK.dirOf(G) === -1, 'alt 1 right in round 2'); }

// skill: explicit level always wins; skill -1 with explicit level 'easy' still plays easy
{ const G = KK.newGame({ players: 3, seed: 8, skill: 2 }); ok(G.skill === 2, 'skill stored');
  const a = KK.AI.choose(G, 0, 'easy'), b = KK.AI.choose(G, 0, 'easy'); ok(JSON.stringify(a) === JSON.stringify(b) && a !== null, 'explicit level still deterministic'); }

// 40 full computer games with house and skill: invariants hold after every turn
{ const houses = [{ sun: 2, rolls: [8, 4], custard: 8 }, { sun: 4, rolls: [10, 5], custard: 12 }, null, { custard: 3 }];
  const skills = [-1, -0.5, 0, 0.5, 1, 1.5];
  let inv = 0, stuck = 0, done = 0;
  for (let g = 0; g < 40; g++) {
    const dummy = g % 5 === 0, np = dummy ? 2 : [2, 3, 4, 5][g % 4];
    const G = KK.newGame({ players: np, seed: g * 41 + 9, dummy: dummy ? 1 : 0, house: houses[g % houses.length], skill: skills[g % skills.length], alt: g % 3 === 0 ? 2 : 1, ai: Array.from({ length: np }, () => 'normal') });
    let k = 0;
    while (G.phase === 'pick' && k++ < 60) { if (!KK.AI.stepAll(G)) { stuck++; break; } inv += KK.checkInvariants(G).length; }
    if (G.phase === 'over') done++;
  }
  ok(inv === 0, 'invariants broken ' + inv + ' times in 40 games');
  ok(stuck === 0 && done === 40, 'all 40 games finish (' + done + ' finished, ' + stuck + ' stuck)');
  KK.newGame({ players: 2, seed: 1 }); }

// over 200 two-diner games: seat 0 is a 'normal' player; the rival (seat 1) is skill 1 or skill 0
{ const rate = sk => { let share = 0; for (let g = 0; g < 200; g++) {
    const G = KK.newGame({ players: 2, seed: g * 17 + 3, skill: sk });
    while (G.phase === 'pick') for (const s of KK.pending(G)) KK.apply(G, s, s === 0 ? KK.AI.choose(G, 0, 'normal') : KK.AI.choose(G, 1));
    if (G.winners.includes(1)) share += 1 / G.winners.length;
  } return share / 200; };
  const r1 = rate(1), r0 = rate(0);
  console.log('rival win rate vs normal: skill 1', r1.toFixed(3), 'skill 0', r0.toFixed(3));
  ok(r1 > r0 + 0.1, 'stronger rival (skill 1) wins clearly more: ' + r1.toFixed(3) + ' vs ' + r0.toFixed(3)); }

console.log(n - bad + ' passed, ' + bad + ' failed', ((Date.now() - t0) / 1000).toFixed(0) + 's'); process.exit(bad ? 1 : 0);
