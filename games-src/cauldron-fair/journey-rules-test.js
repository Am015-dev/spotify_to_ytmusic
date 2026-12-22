// Journey rules and the graded, styled computer player.   node journey-rules-test.js   (prints PASS/FAIL per check; exit 1 on any failure)
const CF = require('./src/engine.js'); require('./src/ai.js');
const D = CF.DATA;
const results = []; const check = (name, f) => { let err = null; try { f(); } catch (e) { err = e; } results.push([name, !err, err ? err.message : '']); console.log((err ? 'FAIL ' : 'PASS ') + name + (err ? ' :: ' + err.message : '')); };
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || 'expected') + ': got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b)); };
const yes = (c, m) => { if (!c) throw new Error(m || 'expected true'); };
const FORT_KIND = id => (D.FORTUNE.find(f => f.id === id) || {}).kind;
const bagCount = (p, k) => p.bag.filter(c => c.c + c.v === k).length;

// play one whole game; levelOf(seat) gives the level string; every move is checked against the invariants
function playGame(G, levelOf) {
  let n = 0;
  while (G.phase !== 'over' && n++ < 6000) {
    for (const s of CF.pending(G)) {
      const m = Object.assign({}, CF.AI.choose(G, s, levelOf(s))); delete m.label;
      const r = CF.apply(G, s, m); if (!r.ok) throw new Error('illegal move ' + JSON.stringify(m) + ': ' + r.error);
      const bad = CF.checkInvariants(G); if (bad.length) throw new Error('invariants after ' + JSON.stringify(m) + ': ' + bad.join('; '));
    }
  }
  if (G.phase !== 'over') throw new Error('game did not finish');
}
const ALL_RULE = { rubies: 3, white: 1, deck: 'day', days: { '2': 'bribe', '4': 'pick' }, cheap: 1 };

// ---------- one check per rule ----------
check('no rule: G has no rule key, the game is unchanged', () => {
  const G = CF.newGame({ players: 3, seed: 9 }); yes(!('rule' in G), 'rule key present');
  const H = CF.newGame({ players: 3, seed: 9, rule: {} }); const a = JSON.stringify(G), b = JSON.stringify(H).replace(',"rule":{}', '');
  eq(b, a, 'an empty rule changes nothing else');
});
check('rule is JSON-safe and stored only when given', () => {
  const r = { rubies: 2, days: { '3': 'odo' } }; const G = CF.newGame({ players: 2, seed: 4, rule: r }); eq(G.rule, r);
  eq(JSON.parse(JSON.stringify(G.rule)), r); r.rubies = 99; eq(G.rule.rubies, 2, 'G keeps its own copy');
});
check('rule.rubies: every player starts with that many rubies', () => {
  const G = CF.newGame({ players: 4, seed: 3, rule: { rubies: 5 } }); eq(G.players.map(p => p.rubies), [5, 5, 5, 5]);
  const H = CF.newGame({ players: 2, seed: 3 }); eq(H.players.map(p => p.rubies), [D.startRubies, D.startRubies]);
});
check('rule.white: that many extra W1 in every starting bag, taken from the supply', () => {
  const G = CF.newGame({ players: 3, seed: 5, rule: { white: 2 } });
  for (const p of G.players) { eq(bagCount(p, 'W1'), 4 + 2, 'W1 in bag'); eq(p.bag.length, 4 + 2 + 2 + 1 + 1 + 1, 'bag size'); }
  eq(G.supply.W1, D.SUPPLY.W1 - 3 * (4 + 2)); CF.checkInvariants(G).forEach(e => { throw new Error(e); });
});
check('rule.white is added before the first shuffle (same chips, bag order differs)', () => {
  const G = CF.newGame({ players: 2, seed: 8 }), H = CF.newGame({ players: 2, seed: 8, rule: { white: 1 } });
  eq(G.players[0].bag.length + 1, H.players[0].bag.length, 'one more chip');
  eq(bagCount(H.players[0], 'W1'), bagCount(G.players[0], 'W1') + 1, 'the extra chip is a white 1');
});
check('rule.deck "day": the fortune deck holds only blue cards, and every day shows one', () => {
  const G = CF.newGame({ players: 2, seed: 12, rule: { deck: 'day' } });
  const blue = D.FORTUNE.filter(f => f.kind === 'blue').map(f => f.id);
  eq(G.fdeck.concat(G.fdisc).sort(), blue.slice().sort(), 'deck');
  eq(CF.checkInvariants(G), []);
  playGame(G, () => 'easy');
  eq(G.hist.length, 2 * D.rounds, 'one entry per seat per day');
  for (const h of G.hist) yes(FORT_KIND(h.fortune) === 'blue', 'day card ' + h.fortune + ' is not blue');
});
check('rule.days: the given round turns up the given fortune card (o.firstCard wins on round 1)', () => {
  const G = CF.newGame({ players: 2, seed: 21, rule: { days: { '1': 'clear', '2': 'bribe' } } });
  eq(G.fcard, 'clear', 'day 1 from days'); const F = CF.newGame({ players: 2, seed: 21, firstCard: 'lucky7', rule: { days: { '1': 'clear' } } });
  eq(F.fcard, 'lucky7', 'firstCard wins on round 1');
  let n = 0; while (G.round < 2 && G.phase !== 'over' && n++ < 4000) for (const s of CF.pending(G)) { const m = Object.assign({}, CF.AI.choose(G, s, 'easy')); delete m.label; CF.apply(G, s, m); }
  eq(G.round, 2, 'reached day 2'); eq(G.fcard, 'bribe', 'day 2 card');
  yes(G.force === null, 'force consumed');
});
check('rule.cheap: every price is lower, never under 1', () => {
  const G = CF.newGame({ players: 2, seed: 2, rule: { cheap: 2 } }), H = CF.newGame({ players: 2, seed: 2 });
  G.round = 9; H.round = 9;
  eq(CF.price(G, 'O', 1), 1, 'O 3 -> 1'); eq(CF.price(H, 'O', 1), 3, 'plain O');
  eq(CF.price(G, 'K', 1), 8, 'K 10 -> 8');
  const big = CF.newGame({ players: 2, seed: 2, rule: { cheap: 99 } });
  for (const c of D.SHOP_COLORS) for (const v of D.COLORS[c].vals) { const x = CF.price(big, c, v); yes(x >= 1 && x <= 3, 'price ' + c + v + ' = ' + x); }
  for (const c of D.SHOP_COLORS) for (const v of D.COLORS[c].vals) yes(CF.price(G, c, v) <= CF.price(H, c, v), 'not lower for ' + c + v);
});
check('rule.cheap shows in the shop list', () => {
  const G = CF.newGame({ players: 2, seed: 2, rule: { cheap: 2 } }); const list = CF.buyList(Object.assign(G, { round: 9 }), G.players[0], 3);
  yes(list.some(x => x.key === 'O1' && x.price === 1), 'an orange at 1 coin is offered');
});

// ---------- whole games ----------
check('whole games with every rule: 2, 3 and 4 players, with and without tubes; invariants after every move', () => {
  for (const np of [2, 3, 4]) for (const tubes of [false, true]) {
    const G = CF.newGame({ players: np, seed: 300 + np * 2 + (tubes ? 1 : 0), tubes, rule: ALL_RULE, setMode: 'random' });
    playGame(G, s => ['easy', 's80:odo', 's120:mirabel', 'normal'][s % 4]);
    yes(G.rule && G.rule.days, 'rule kept');
  }
});
check('whole games with each rule alone, 2 to 4 players, invariants after every move', () => {
  const rules = [{ rubies: 4 }, { white: 1 }, { deck: 'day' }, { days: { '3': 'swarm', '5': 'dice' } }, { cheap: 3 }];
  for (const r of rules) for (const np of [2, 3, 4]) { const G = CF.newGame({ players: np, seed: 500 + np, rule: r }); playGame(G, s => s % 2 ? 'normal' : 's90:tamsin'); }
});

// ---------- the graded, styled player ----------
check('graded level: the style is not kept after the call (no leak to other seats)', () => {
  const G = CF.newGame({ players: 2, seed: 77 }); const a = CF.AI.choose(G, 0, 'normal');
  CF.AI.choose(G, 1, 's150:odo'); const b = CF.AI.choose(G, 0, 'normal');
  eq(JSON.stringify(a), JSON.stringify(b), 'normal seat move unchanged');
});
check('unknown or missing style: no change to the moves of the band', () => {
  for (let i = 0; i < 6; i++) {
    const G = CF.newGame({ players: 3, seed: 600 + i }); const s = CF.pending(G)[0];
    eq(JSON.stringify(CF.AI.choose(G, s, 's70:nobody')), JSON.stringify(CF.AI.choose(G, s, 's70')), 'nobody vs none');
  }
});
check('mirabel explodes more often than wynne at skill 80 over 60 games', () => {
  const count = style => { let boom = 0; for (let g = 0; g < 60; g++) { const G = CF.newGame({ players: 3, seed: 900 + g, setMode: 1 + g % 4 }); let n = 0; while (G.phase !== 'over' && n++ < 6000) for (const s of CF.pending(G)) { const m = Object.assign({}, CF.AI.choose(G, s, 's80:' + style)); delete m.label; CF.apply(G, s, m); } boom += G.events.filter(e => e.t === 'boom').length; G.events = []; } return boom; };
  const m = count('mirabel'), w = count('wynne'); console.log('     explosions: mirabel ' + m + ', wynne ' + w);
  yes(m > w, 'mirabel ' + m + ' not more than wynne ' + w);
});
check('the favourite colour is bought more often', () => {
  const buys = style => { let n = 0; for (let g = 0; g < 60; g++) { const G = CF.newGame({ players: 3, seed: 1200 + g, setMode: 1 + g % 4 }); let k = 0; while (G.phase !== 'over' && k++ < 6000) for (const s of CF.pending(G)) { const m = Object.assign({}, CF.AI.choose(G, s, 's100:' + style)); delete m.label; CF.apply(G, s, m); } n += G.events.filter(e => e.t === 'buy' && e.chip.c === 'Y').length; } return n; };
  const fav = buys('odo'), other = buys('nobody'); console.log('     Sunroot buys: odo (favourite Y) ' + fav + ', no style ' + other);
  yes(fav > other, 'favourite ' + fav + ' not more than ' + other);
});
check('plain easy and normal games: hash unchanged from before the rules existed', () => {
  let h = 0x811c9dc5; const mix = s => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } };
  for (let g = 0; g < 40; g++) {
    const G = CF.newGame({ players: 2 + g % 3, seed: 100 + g, setMode: 1 + g % 4 }); const lv = g % 2 ? 'normal' : 'easy'; let n = 0;
    while (G.phase !== 'over' && n++ < 4000) for (const s of CF.pending(G)) { const m = CF.AI.choose(G, s, lv); const o = Object.assign({}, m); delete o.label; mix(JSON.stringify(o) + '@' + s); mix(CF.apply(G, s, o).ok ? '1' : '0'); }
    mix(JSON.stringify(G.players.map(p => [p.vp, p.rubies]))); mix(String(G.phase));
  }
  eq(h >>> 0, 3915147624, 'hash');
});

const failed = results.filter(r => !r[1]).length;
console.log('\n' + (results.length - failed) + ' passed, ' + failed + ' failed (' + results.length + ' checks)');
process.exit(failed ? 1 : 0);
