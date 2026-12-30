// node boxes/x1-show-test.js: the table's own picture of the game (src/model.js) follows the coach box event by event and equals the engine at every round; every sentence has at most 8 words
const fs = require('fs'), vm = require('vm'), E = require('../engine.js'), box = { CREngine: E, console }; vm.createContext(box); vm.runInContext('const X2 = { line() {}, from() {}, apply() {} }, PACK = X2;' /* src/x2.js and src/packs.js do nothing without their box */ + ['model', 'words'].map(f => fs.readFileSync(__dirname + '/../src/' + f + '.js', 'utf8').replace(/^const (SHOW|SAY)/m, 'this.$1')).join('\n'), box);
let bad = 0, n = 0; const say = new Set(), SHOW = box.SHOW, SAY = box.SAY;
for (let g = 0; g < 150; g++) {
  const G = E.newGame({ seats: 2 + g % 5, seed: 50 + g, boxes: ['x1'] }), start = E.newGame({ seats: 2 + g % 5, seed: 50 + g, boxes: ['x1'] }); start.ev = []; let V = SHOW.from(start); G.ev = []; SAY.set(V, i => G.b[i].seat === 0);
  while (G.phase !== 'over') { const s = E.toMove(G), L = E.legal(G, s), m = L[Math.floor(E.inner.rnd(G) * L.length)], x = m.a === 'play' ? { c: m.c, s, k: G.c[m.c].k, b: G.c[m.c].b } : null; E.act(G, s, m);
    for (const e of G.ev.splice(0)) { if (e.e === 'play') { V.stack.push({ ...x, t: e.t, down: e.down, seen: !e.down }); continue; } SHOW.apply(V, e, G); try { const t = SAY.event([e]); if (t) say.add(t); } catch (q) { bad++; console.log('no sentence', JSON.stringify(e), q.message); } }
    const N = SHOW.from(G), d = SHOW.same(V, N); n++; if (d.length) { if (bad++ < 5) console.log('FAILED game', g, 'round', G.round, G.phase, d.join(), JSON.stringify(V.x1), JSON.stringify(N.x1)); V = N; SAY.set(V, i => G.b[i].seat === 0); } }
}
const long = [...say].filter(t => t.split(/\s+/).length > 8 || /undefined|NaN/.test(t)); if (long.length) { bad += long.length; console.log('FAILED sentences', long.slice(0, 8)); }
console.log(n, 'steps compared,', say.size, 'sentences,', bad, 'failed'); if (bad) process.exitCode = 1;
