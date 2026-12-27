// HP paid outside a fight; boards, map tokens and event decks against content/boards.json. HP never goes below 0: the Parasite takes the last 2 HP, then the fire asks 1 more. node boards-test.js
const path = require('path'); require('child_process').execFileSync('python3', [path.join(__dirname, 'build.py')], { stdio: 'ignore' });
const E = require('./core.js').E; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
E.newGame({ heroes: ['m'], seed: 1, acts: 3 }); let G = E.G(); G.blessing = null;
E.debug.event('bone-fire'); const h = G.hs[0]; h.hp = 2; h.deck.push({ id: 'parasite', uid: 9999, u: 0 });
E.performMove(E.validMoves().find(m => m.t === 'ev' && m.i === 0) || E.validMoves()[0]);
ok(G.td[0] && G.td[0].k === 'rem', 'no removal choice'); E.performMove({ t: 'td', i: h.deck.length - 1 });
ok(h.hp === 0 && h.dead, 'hp ' + h.hp); ok(!E.checkInvariants().length, E.checkInvariants().join());
ok(E.autoplay({ heroes: ['m'], seed: 7302, acts: 3, bless: 1, asc: 0 }, 12000, 0).bad === undefined, 'monk game 23');
const D = require('./core.js').D, B = require('./content/boards.json'), J = JSON.stringify, K = { fight: 'm', elite: 'e', event: 'v', campfire: 'r', merchant: 's' };
ok(J(D.MAPS) === J(B.maps), 'boards');
for (const [c, t] of [['dark', 'D'], ['light', 'L']]) ok(J(D.TOKENS[t].slice().sort()) === J([].concat(...Object.entries(B.tokens[c]).map(([k, n]) => Array(n).fill(K[k]))).sort()), c + ' tokens');
ok(J(Object.values(D.EVDECK).map(x => x.length)) === J([12, 14, 12, 6, 5, 3]) || [['1', 12], ['2', 14], ['3', 12], ['1a', 6], ['2a', 5], ['3a', 3]].every(([k, n]) => D.EVDECK[k].length === n), 'event decks');
// every room of every board can be reached and leads on
for (const vs of Object.values(D.MAPS)) for (const v of vs) v.slice(0, -1).forEach((r, f) => { const up = v[f + 1].split(' ').length, hit = new Set(); r.split(' ').forEach(x => { ok(x.length > 1, 'dead end ' + r); [...x.slice(1)].forEach(k => hit.add(+k)); }); ok(hit.size === up, 'unreached above ' + r); });
console.log(bad ? 'BOARDS TEST FAIL' : 'BOARDS TEST PASS'); process.exit(bad ? 1 : 0);
