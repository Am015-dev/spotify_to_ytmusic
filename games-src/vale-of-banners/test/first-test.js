// The first game without a page: node test/first-test.js. 200 deals of the real two-season game, stage by stage: the tiles of a normal game, the taught moves are
// always there (close a field for 11, build a castle with a worker and get the free action, sell, buy, load a barge), the neighbour leaves them, never stuck.
const VB = require('../load.js')(), assert = require('assert'), F = VB.FIRST, N = 200, c = F.key(), ends = { 1: 0, 2: 0, 3: 0 }; let ship = 0, buys = 0, wins = 0, free = 0;
const all = G => [].concat(G.bagB, G.black, ...Object.values(G.bag), ...Object.values(G.depots), ...G.P.map(p => p.store.concat(Object.values(p.estate)))).filter(Boolean).map(t => t.id).sort();
const crates = G => [].concat(G.gbag, G.rg, ...Object.values(G.goodsAt), ...G.P.map(p => Object.entries(p.goods).flatMap(([g, n]) => Array(n).fill(+g)))).filter(Boolean).sort().join('');
for (let seed = 1; seed <= N; seed++) {
  const G = F.newGame(seed), R = VB.newGame({ n: 2, seed }), p = G.P[0], where = 'seed ' + seed + ' '; let stage = 1, turns = 0, sold = 0, bought = 0, kept = 0, guard = 0;
  assert.deepEqual(all(G), all(R), 'the tiles of a normal game'); assert.equal(crates(G), crates(R), 'the crates of a normal game'); assert.deepEqual([G.nPhases, p.workers, G.P[1].workers, VB.actor(G)], [2, 1, 2, 0]); assert(p.goods[F.most(p)] >= 2);
  const go = m => { const r = VB.performMove(G, m); assert(r.ok, where + JSON.stringify(m)); assert.equal(VB.checkInvariants(G).length, 0); if (m.k === 'end') { if (r.ev.some(e => e.p === 0)) turns++; if (G.ti === 0 && !G.over) { while (F.over(G, stage, turns)) { ends[stage]++; stage++; turns = 0; } F.deal(G, stage, turns); } } return r; };
  const find = f => VB.validMoves(G).filter(f)[0], tile = m => m.k === 'take' ? G.depots[m.v][m.slot] : m.k === 'place' ? p.store[m.s] : null;
  const taught = () => {   /* what the line points at, else what the easy player would do */
    if (G.pend.length) return null; let m;
    if (stage === 1 && !turns) return find(m => !m.w && m.k === 'take' && m.die === 0 && tile(m).k === 'inn') || find(m => m.k === 'place' && m.cell === c.i && !m.w);
    if (stage === 1) { if (!p.used[0] && !p.used[1]) return find(m => !m.w && m.k === 'take' && m.die === 0 && tile(m).t !== 'castle'); return !p.used[1] ? find(m => m.k === 'place' && m.die === 1 && !m.w) : null; }
    if (stage === 2 && !kept) { m = find(m => m.k === 'place' && tile(m).t === 'castle' && m.w <= 1) || find(m => m.k === 'take' && tile(m).t === 'castle' && !m.w); assert(m, where + 'a way to the castle'); return m; }
    if (stage === 3) return !sold && find(m => m.k === 'sell' && !m.w) || !bought && find(m => m.k === 'buy') || find(m => !m.w && m.k === 'place' && tile(m).t === 'ship') || !p.pos && !F.stored(p, 'ship') && find(m => !m.w && m.k === 'take' && tile(m).t === 'ship');
  };
  while (!G.over && guard++ < 400) {
    if (VB.actor(G) === 1) { const g = F.guarded(G, stage), m = F.rival(G, stage); assert(!g.some(x => m.v === x[0] && m.slot === x[1] && /take|grab|buy/.test(m.k)), where + 'he leaves what is taught'); go(m); continue; }
    const m = taught() || VB.aiMove(G, 'easy'), t = tile(m), was = { stage, turns }, r = go(m);
    if (m.k === 'sell' && was.stage === 3) sold++; if (m.k === 'buy' && was.stage === 3) bought++;
    if (was.stage === 1 && !was.turns && m.k === 'place') { const e = r.ev.filter(e => e.e === 'score'); assert.deepEqual([e.length, e[0].n, p.workers], [1, 11, 5], 'the first field: 11 points, 4 workers'); }
    if (t && m.k === 'place' && t.t === 'castle') { if (was.stage === 2) { kept = 1; assert.equal(m.w, 1, where + 'the worker is needed'); } assert(G.pend.length, 'free action'); free++; }
  }
  assert(sold && kept, where + 'sold ' + sold + ', castle ' + kept); if (bought) buys++; if (p.pos) ship++;
  assert(G.over, 'it ends'); assert.equal(stage, 4); assert.equal(new Set(all(G)).size, all(G).length); if (G.winner === 0) wins++;
}
assert.deepEqual(ends, { 1: N, 2: N, 3: N }); assert(ship > N * .8 && buys > N * .8, 'barge ' + ship + ', bought ' + buys);
console.log('PASS ' + N + ' first games: castle, free action and a sale in every one, bought in ' + buys + ', barge built in ' + ship + ', won ' + wins);
