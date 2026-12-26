// Computer games with boxes on together. node boxes-all-test.js all|pairs1|pairs2|packs  (each part under 80 seconds)
const { T, HB, X, eq } = require('./box-tlib.js');
const NEW = ['river', 'trail', 'jubilee', 'railway', 'mist'], PACKS = ['lodgers', 'players', 'plans', 'promos'];
const on = l => Object.fromEntries(l.map(b => [b, true])), ALL = HB.EXTRA.map(e => e.box);
const pairs = NEW.flatMap((a, i) => NEW.slice(i + 1).map(b => [a, b]));
const SETS = { all: [[ALL, 8], [ALL.filter(b => b !== 'mist'), 4]], pairs1: pairs.slice(0, 5).map(p => [p, 4]), pairs2: pairs.slice(5).map(p => [p, 4]), packs: NEW.map(b => [[b].concat(PACKS), 4]) };
const want = G => { let c = 0; for (let i = 0; i < HB.NALL; i++) if (HB.inPlay(G, i)) c++; return c; };
const part = process.argv[2] || 'all'; let n = 0, bad = 0;
for (const [list, seeds] of SETS[part]) for (let s = 1; s <= seeds; s++) for (const np of [2, 4]) {
  n++; const t0 = Date.now(); const name = (list === ALL ? 'all boxes' : list.join('+')) + ' seed ' + s + ' ' + np + 'p'; let G, k = 0, last = '';
  try {
    G = HB.newGame({ players: Array.from({ length: np }, (_, i) => ({ name: 'S' + i, ai: 'normal' })), seed: s, boxes: on(list) });
    while (G.phase !== 'over' && k++ < 6000) { last = G.q ? G.q.kind : 'turn'; HB.AI.step(G); T.inv(G); eq(HB.cardCount(G), want(G), 'card count'); }
    eq(G.phase, 'over', 'endless game'); if (process.env.VERBOSE) console.log(name, k + ' steps', Date.now() - t0 + ' ms');
  } catch (e) { bad++; console.log('FAIL ' + name + ' step ' + k + ' (' + last + '): ' + e.message.split('\n')[0] + '\n  ' + (e.stack || '').split('\n').filter(l => /game\/src/.test(l)).slice(0, 4).map(l => l.trim().replace(/\/home.*src\//, '')).join(' | ')); }
}
console.log('boxes-all-test ' + part + ': ' + (n - bad) + ' passed, ' + bad + ' failed (' + n + ' games)'); process.exit(bad ? 1 : 0);
