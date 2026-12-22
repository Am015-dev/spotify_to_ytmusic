// The Glassworks by itself: whole games with invariants after every move. node test/glass-sim.js [games=40] [levelA=normal] [levelB=normal] [plain]
// plain: seat B never touches the workshop (what the expansion is worth to a player who uses it). Seats and the first player alternate.
const { Worker, isMainThread, parentPort } = require('worker_threads'), os = require('os');
const E = require('../src/engine.js'), A = require('../src/ai.js');
function play(j) {
  const G = E.newGame(9000 + j.i * 7919, j.i & 1, true), a = (j.i >> 1) & 1, use = {}, t0 = Date.now(); let k = 0;   // seat a plays level A
  while (!G.over && k++ < 1500) {
    const lv = G.turn === a ? j.A : j.B, plain = j.plain && G.turn !== a; let seq;
    if (lv === 'random') { const v = E.validMoves(G); seq = [v[Math.floor(E.rnd(G) * v.length)]]; } else seq = A.pick(G, lv);
    if (plain && seq.some(m => m.t === 'shop')) { const H = E.clone(G); H.shop = H.shop.map(() => null); seq = A.pick(H, lv); }
    for (const m of seq) { const s = G.turn === a ? 0 : 1; const key = m.t === 'end' ? E.SHOP[m.id].k : m.t === 'shop' ? 'shop' : m.use ? 'discount' : m.t === 'gift' || m.t === 'many' || m.t === 'bag' || m.t === 'peek' || m.t === 'fav2' || m.t === 'keep' ? m.t : null; if (key) (use[key] = use[key] || [0, 0])[s]++; E.performMove(G, m); E.checkInvariants(G); }
  }
  return { over: G.over && G.over.how, win: G.over && G.over.winner === a, first: G.over && G.over.winner === G.first, n: G.n, use, ms: Date.now() - t0, shop: [G.pl[a].shop, G.pl[1 - a].shop], how: G.over && G.over.how, roy: G.pl[G.over ? G.over.winner : 0].roy };
}
if (!isMainThread) parentPort.on('message', j => { try { parentPort.postMessage(play(j)); } catch (e) { parentPort.postMessage({ err: e.message + ' game ' + j.i }); } });
else {
  const N = +process.argv[2] || 40, LA = process.argv[3] || 'normal', LB = process.argv[4] || 'normal', plain = process.argv[5] === 'plain', R = []; let i = 0;
  for (let w = 0; w < Math.min(+process.env.W || os.cpus().length, N); w++) { const W = new Worker(__filename), next = () => { if (i < N) W.postMessage({ i: i++, A: LA, B: LB, plain }); }; W.on('message', r => { R.push(r); if (R.length === N) end(); else next(); }); next(); }
  const end = () => {
    const bad = R.filter(r => r.err || !r.over), ok = R.filter(r => r.over), pc = f => (100 * ok.filter(f).length / ok.length).toFixed(0) + ' %', use = {}, how = {}, own = {};
    ok.forEach(r => { how[r.how] = (how[r.how] || 0) + 1; Object.keys(r.use).forEach(k => { use[k] = use[k] || [0, 0]; use[k][0] += r.use[k][0]; use[k][1] += r.use[k][1]; }); r.shop.forEach((l, s) => l.forEach(c => { const k = E.SHOP[c].k, o = own[k] = own[k] || [0, 0]; o[0]++; if ((s === 0) === r.win) o[1]++; })); });
    console.log(`glass: ${LA} vs ${LB}${plain ? ' (without the workshop)' : ''}: ${ok.length}/${N} ended, A wins ${pc(r => r.win)}, first player ${pc(r => r.first)}, ${(ok.reduce((s, r) => s + r.n, 0) / ok.length).toFixed(0)} turns, ${(ok.reduce((s, r) => s + r.ms, 0) / ok.length / 1000).toFixed(1)} s a game`, how);
    console.log('  used [A, B]:', JSON.stringify(use)); console.log('  owner wins:', Object.keys(own).map(k => `${k} ${own[k][1]}/${own[k][0]}`).join(', '));
    if (bad.length) console.log('  BAD', bad.slice(0, 5).map(r => r.err || 'no end')); process.exit(bad.length ? 1 : 0);
  };
}
