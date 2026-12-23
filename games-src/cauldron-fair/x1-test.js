// Rules tests of box x1, the Exchange Rack (switch rack).   node x1-test.js     one line per test, exit 1 on a failure
const T = require('./tlib.js'); const CF = T.CF, D = CF.DATA;
const tests = []; const test = (n, f) => tests.push([n, f]);
const eq = (a, b, m) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((m || 'expected') + ': got ' + JSON.stringify(a) + ' want ' + JSON.stringify(b)); };
const yes = (c, m) => { if (!c) throw new Error(m || 'expected true'); };
const P = (G, s) => G.players[s], R = (np, o) => T.game(np || 2, Object.assign({ rack: true, round: 4 }, o));
const card = (G, id) => { G.force = id; CF._.startRound(G); CF._.adv(G); };
const sum = p => p.bag.concat(p.side).reduce((a, c) => a + c.v, 0);
const play = (G, pick) => { let n = 0; while (G.phase !== 'over' && n++ < 9000) for (const s of CF.pending(G)) { const l = CF.moves(G, s), m = Object.assign({}, (pick && pick(G, s, l)) || CF.AI.choose(G, s)); delete m.label; T.ok(G, s, m); T.inv(G); } yes(G.phase === 'over', 'stuck'); return G; };

test('rack: 13 glasses, 15 down to 2, everybody starts on 15', () => { eq(D.RACK, [15, 13, 11, 9, 7, 6, 5, 5, 4, 4, 3, 3, 2]); const G = CF.newGame({ players: 3, seed: 2, rack: true }); eq(G.players.map(p => D.RACK[p.tube]), [15, 15, 15]); });
test('a droplet step goes to the pot or one glass to the right, nothing is paid', () => {
  for (const k of [0, 1]) { const G = R(); const v = [P(G, 0).vp, P(G, 0).rubies]; card(G, 'slide'); eq([P(G, 0).q.h, CF.moves(G, 0).map(m => m.k)], ['tubep', [0, 1]]); T.answer(G, 0, { k }); eq([P(G, 0).droplet, P(G, 0).tube, P(G, 0).vp, P(G, 0).rubies], [1 - k, k, ...v]); }
});
test('several steps may be shared between pot and rack', () => { const G = R(); card(G, 'fork'); T.answer(G, 0, { o: 'drop' }); eq(CF.moves(G, 0).map(m => m.k), [0, 1, 2]); T.answer(G, 0, { k: 1 }); eq([P(G, 0).droplet, P(G, 0).tube], [1, 1]); });
test('2 rubies move the rack droplet too', () => { const G = R(2, { rubies: 2 }); T.order(G, 0, ['O1']); T.draw(G, 0, 1); T.stop(G, 0); T.stopOthers(G, 0); let asked = 0; T.finish(G, (s, q, ms) => { if (s === 0 && q.h === 'ruby') return ms.find(m => m.drop === 1 && !m.flask); if (s === 0 && q.h === 'tube') { asked++; return ms.find(m => m.k === 1); } }); eq([asked, P(G, 0).tube], [1, 1]); });
test('the last glass is the end: then every step goes to the pot', () => { const G = R(); P(G, 0).tube = 12; P(G, 1).tube = 12; card(G, 'slide'); eq([P(G, 0).droplet, P(G, 0).tube, G.phase], [1, 12, 'brew']); });
test('end: all own chip numbers, white too, divided by the glass, rounded down', () => {
  for (const [glass, want] of [[0, 15], [4, 7], [12, 2]]) { const G = R(2, { round: 9 }); P(G, 0).tube = glass; T.order(G, 0, ['O1', 'W3', 'B4', 'W2']); T.order(G, 1, ['O1']); T.run9(G, [2, 1]); T.finish(G); eq(G.phase, 'over'); const t = sum(P(G, 0)); yes(t >= 10, 'pot and bag count'); eq([D.RACK[glass], P(G, 0).rackVp], [want, Math.floor(t / want)]); T.inv(G); }
});
test('example of the book: 60 on 15 is 4 points, 60 on 2 is 30', () => { eq([Math.floor(60 / D.RACK[0]), Math.floor(60 / D.RACK[12])], [4, 30]); });
test('the rack points are counted before the winner is found', () => { const G = play(CF.newGame({ players: 2, seed: 11, rack: true, ai: ['normal', 'normal'] })); eq(G.players[G.winners[0]].vp, Math.max(...G.players.map(p => p.vp))); yes(G.players.every(p => p.rackVp >= 1) && G.log.some(l => /the rack: \d+ divided by/.test(l.t))); });
test('never together with the test tubes', () => { const G = CF.newGame({ players: 2, seed: 1, rack: true, tubes: true }); eq([!!G.opts.rack, G.opts.tubes], [false, true]); });
test('switch off: nothing of the rack is there', () => { const G = play(CF.newGame({ players: 2, seed: 5, ai: ['normal', 'normal'] })); eq([G.opts.rack, P(G, 0).rackVp, P(G, 0).tube, G.log.some(l => /rack/.test(l.t))], [undefined, undefined, 0, false]); });
test('last day: a droplet step of a card still counts, for the rack', () => { const G = R(2, { round: 9 }); card(G, 'fork'); eq(P(G, 0).q.h, 'fork'); });
test('with the aunts, the distillers and five makers', () => { const G = play(CF.newGame({ players: 5, seed: 8, rack: true, aunts: true, still: true, setMode: 'random', ai: Array(5).fill('normal') }), (g, s, l) => l[0].t.indexOf('tube') === 0 ? l[l.length - 1] : null); yes(G.players.some(p => p.tube > 3)); });
test('40 computer games on every number of players: none stuck, rules checked after every move', () => { for (let g = 0; g < 40; g++) play(CF.newGame({ players: 2 + g % 3, seed: 300 + g, rack: true, setMode: 1 + g % 4, ai: Array(4).fill('normal') })); });

let bad = 0; for (const [n, f] of tests) { try { f(); console.log('PASS ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n     ' + e.message); } }
console.log('\n' + (tests.length - bad) + ' passed, ' + bad + ' failed (' + tests.length + ' tests)'); process.exit(bad ? 1 : 0);
