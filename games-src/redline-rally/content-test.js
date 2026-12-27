// The card data against content/*.json (the printed cards): rival rows, ability pairs, circuit cards and their corner letters.
const fs = require('fs'), vm = require('vm'), path = require('path'), X = vm.createContext({ console, Math, Date, JSON });
['data', 'exp-data', 'track', 'engine', 'ai'].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, 'src', f + '.js'), 'utf8'), X, { filename: f }));
const C = ['base', 'x1', 'x2', 'x3', 'x4'].map(b => require('./content/' + b + '.json')), cards = C.flatMap(b => b.cards), J = JSON.stringify, fails = []; let done = 0;
const T = (name, got, want) => { done++; if (J(got) !== J(want)) fails.push(`${name}: expected ${J(want)} got ${J(got)}`); };
T('rival rows', X.RIVAL_ROWS, C[4].rival_rows);
cards.filter(c => c.kind === 'rival card').forEach(c => { const p = X.RIVAL_PACK.indexOf(c.pack); T(c.key, [X.RIVAL_ROWS[c.row - 1], X.RIVAL_STARS[p]], [C[4].colour_order.map(n => c.numbers[n]), c.stars_on_numbers]); });
const pairs = {}; for (let k = 0; k < 36; k++) { const a = X.abilityCard(k).join(); pairs[a] = (pairs[a] || 0) + 1; }
const want = {}; cards.filter(c => c.kind === 'ability card').forEach(c => want[c.star + ',' + c.arch] = c.copies);
T('ability pairs', Object.entries(pairs).sort(), Object.entries(want).sort());
const circ = cards.filter(c => c.kind === 'circuit card'); T('ten circuit cards', circ.length, 10);
circ.forEach(c => {
  const id = c.key.slice(8), d = X.TRACKDEFS[id], L = X.TK[id].list;
  const gaps = L.map((q, i) => i ? q.idx - L[i - 1].idx : d.N - L[L.length - 1].idx + q.idx);   /* first: over the line */
  T(id + ' laps, spaces, corners', [d.laps, d.N, L.length], [c.laps, c.spaces, c.corners]);
  T(id + ' corner distances', gaps.slice().sort((a, b) => a - b), c.gaps.slice().sort((a, b) => a - b));
  const got = {}; L.forEach((q, i) => (d.post ? d.post[i] : String.fromCharCode(65 + i)).split('/').filter(Boolean).forEach(l => got[l] = q.limit));
  T(id + ' letters', Object.entries(got).sort(), Object.entries(c.letters).sort());
});
X.EVENTS.forEach(e => e.press.forEach(k => { const p = X.TRACKDEFS[e.track].post; T(e.id + ' press corner has a letter', !p || !!p[k], true); }));
/* board marks (content/boards.json): start line, flood, tunnel, gravel, arrows. The arrows of moor are on no board photo. */
require('./content/boards.json').cards.forEach(c => {
  const id = c.key.slice(6), d = X.TRACKDEFS[id], sorted = o => Object.entries(o || {}).sort();
  T(id + ' start line', X.TK[id].list[0].idx, c.spaces_start_line_to_first_corner);
  if (c.flooded) T(id + ' flood', d.flood, c.flooded); if (c.tunnel) T(id + ' tunnel', d.tunnel, c.tunnel);
  if (c.gravel) T(id + ' gravel', [d.gravel.both, d.gravel.out], [c.gravel.both, c.gravel.out]);
  if (id !== 'moor') T(id + ' arrows', sorted(d.aggr), sorted(c.arrows));
});
/* 40 whole races with automated rivals on the five circuits whose letters changed, hint driver in car 0 */
let races = 0;
for (let k = 0; k < 40; k++) {
  const track = ['storm', 'cactus', 'pass', 'dune', 'wood'][k % 5], G = X.newGame({ track, n: 1, humans: 0, legends: [1, 3, 5, 11][k % 4], exp: [1, 2, 3, 4], rlvl: 1 + k % 6, arch: k % 3 > 0, seed: 100 + k });
  let i = 0, bad = ''; G.cars[0].lvl = 'pro';
  while (!G.over && i++ < 9000 && !bad) { if (G.phase === 'plan') X.startResolve(G); X.resolveNext(G); bad = X.checkInvariants(G).join(); }
  T('race ' + k + ' on ' + track, [G.over ? 'over' : 'stuck', bad], ['over', '']); if (G.over) races++;
}
console.log('races finished ' + races + '/40');
fails.forEach(f => console.log('FAIL ' + f)); console.log((fails.length ? 'FAIL' : 'PASS') + ' content-test: ' + done + ' checks, ' + fails.length + ' failed'); process.exit(fails.length ? 1 : 0);
