// node stage-test.js: real matches of engine.js through the adapter onto the stage; in the end both must agree who sits where. No page, no pictures.
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert'), E = require('../engine.js'), A = require('./adapter.js');
const box = { console, performance }; box.self = box.window = box; vm.createContext(box); const load = f => vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), box, f);
console.warn = () => { }; load('vendor/three.min.js'); ['clay.js', 'figures.js', ...['shore', 'kitchen', 'attic', 'orchestra', 'toybox', 'weather', 'garden', 'driftwood'].map(n => `fig-${n}.js`), 'set.js', 'knocks.js', 'stage.js'].forEach(load); vm.runInContext('this.O = { RC, RCS, RCF }', box); const { RC, RCS, RCF } = box.O;
let seed = 7; const rnd = n => (seed = seed * 16807 % 2147483647) % n, seen = {}, kinds = {}; let longest = 0, most = 0, events = 0; const ids = Object.keys(E.K);
for (const i of ids) { const f = A.figure(i); assert.equal(RCF.F[f] && RCF.F[f].name, E.K[i].name, 'the card ' + i + ' has its own figure'); assert((RC.KNOCKS[f] ? 1 : RCF.F[f].knock.say.length <= 45), 'line of ' + f); }
const all = A.crew(ids), knocks = {}; let row = 0;
for (let g = 0; g < 200; g++) {
  const G = E.newGame({ seats: 2, seed: g + 1 }); G.round = 1 + g % 7; for (const s of [0, 1]) { G.p[s].deck = []; for (let i = 0; i < 6 + rnd(12); i++) G.p[s].deck.push(E.inner.make(G, ids[rnd(ids.length)])); }
  const tell = () => A.fromEngine(M.ev, { me: g % 2, round: G.round, id: c => G.k[c], card: i => E.K[i] }), parts = [];
  const M = E.inner.match(G, 0, 1, 'G'); E.inner.run(G, M); while (!M.over) { parts.push(tell()); const L = E.inner.answers(M.ask); E.inner.answer(G, M, L[rnd(L.length)].cards); }
  const L = tell(); parts.forEach(q => assert.deepEqual(q, L.slice(0, q.length), 'told so far stays as told')); M.ev.forEach(e => seen[e.e] = 1); events += L.length;
  L.forEach(e => { if (e.e === 'enter') knocks[e.id] = e.fig; if (e.e === 'knock') knocks['!' + knocks[e.by]] = 1; }); for (const e of L) assert(!e.text || e.text.length <= 45, e.text);
  const tall = g % 3 > 0, X = RC.stage.build(L, tall ? RCS.PLAN.tall : RCS.PLAN.wide, tall, [0, 0]); longest = Math.max(longest, X.end);
  X.start.forEach((t, i) => assert(t >= (X.start[i - 1] || 0) && X.still[i] >= t - 1e-6, 'time runs forward'));
  for (const s of [0, 1]) {
    const side = s === g % 2 ? -1 : 1, tags = {}; X.tags.filter(t => t[1] === side).forEach(t => tags[t[2]] = t[3]); const mine = Object.values(tags).filter(Boolean).sort(), real = M.bench[s].map(b => b.c.length).sort(); assert.deepEqual(mine, real, 'bench of match ' + g);
    const sit = Object.keys(X.cast).filter(id => X.cast[id].side === side).map(id => RC.stage.pose(X, id, X.end)).filter(q => q.on && q.k === .58); assert.equal(sit.length, real.length, 'figures on the bench of match ' + g);
  }
  if (M.raft && !M.raft.gone && M.why === 'cards') { const q = RC.stage.pose(X, String(M.raft.x.c), X.end); assert(q.on && q.badge && Math.abs(Math.abs(q.x) - .62) < .01, 'holder of match ' + g); assert.equal(q.n, E.inner.pow(G, M, M.raft.side, M.raft.x, false), 'its number'); }
  for (let t = 0; t < X.end; t += 1.5) { let n = 0; for (const id of Object.keys(X.cast)) { const q = RC.stage.pose(X, id, t); for (const k of ['x', 'y', 'z', 'sx', 'sy', 'rz']) assert(Number.isFinite(q[k]), id + ' ' + k); n += !!q.on; if (q.badge === 2) row++; } most = Math.max(most, n); }
}
const never = all.filter(f => !knocks['!' + f]); assert.deepEqual(never, [], 'knocks never played');
console.log(`200 matches, ${all.length} figures, every knock played, ${row} looks at a small attacker with its number, ${events} stage events, longest ${longest.toFixed(0)} s, at most ${most} figures at once. Engine events met: ${Object.keys(seen).join(' ')}`);
