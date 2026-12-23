// Independent check of the extras: own lists from the rule books, every mix of switches, checked after each move. node extras-check-test.js [mixes per number of players]
const CF = require('./src/engine.js'), D = CF.DATA; require('./src/ai.js'); const N = +process.argv[2] || 100; let n = 0, bad = 0; const ok = (c, t) => { n++; if (!c) { bad++; if (bad < 20) console.log('FAIL', t); } }, J = x => JSON.stringify(x);
const BOX = { W1: 20, W2: 8, W3: 4, O1: 20, G1: 15, G2: 10, G4: 13, B1: 14, B2: 10, B4: 10, R1: 12, R2: 8, R4: 10, Y1: 13, Y2: 6, Y4: 10, P1: 15, K1: 18 };
const AUNTS = { W1: 5, W2: 2, W3: 1, R1: 6, R2: 5, R4: 5, Y1: 6, Y2: 5, Y4: 5, G1: 10, G2: 5, G4: 5, B1: 8, B2: 5, B4: 5, P1: 8, K1: 8, O1: 12, O6: 20, T1: 25 };
const COLPTS = [0, 3, 3, 3, 3, 4, 7, 10, 14], START = { root: 1, thread: 2 };
let s0 = 9; const rnd = k => { s0 = (Math.imul(s0, 1103515245) + 12345) >>> 0; return Math.floor(s0 / 4294967296 * k); }, st = { games: 0, bowl: 0, ess: 0, day9: 0, aunts: {}, pats: {}, five: 0, tubes: 0, moves: 0 };
const cnt = (o, c) => { const k = c.c + c.v; o[k] = (o[k] || 0) + 1; };
function play(o) {
  const G = CF.newGame(Object.assign({}, o)), A = !!o.aunts, S = !!o.still, box = Object.assign({}, BOX); if (A) for (const k in AUNTS) box[k] = (box[k] || 0) + AUNTS[k]; if (S) box.T1 = (box.T1 || 0) + 30;
  ok(G.np === Math.min(o.players, A ? 5 : 4), 'players'); ok(G.fdeck.length + G.fdisc.length === 24 + (S ? 9 + (A ? 2 : 0) : 0), 'fortune cards'); ok(!!G.opts.rack === (!!o.rack && !o.tubes), 'rack switch'); ok(A ? G.players.every(p => p.pen.s && p.pen.b && p.pen.g) && ['s', 'b', 'g'].every(k => G.aunts[k] >= 1 && G.aunts[k] <= 4) : !G.aunts && G.players.every(p => !('pen' in p)), 'pennies');
  ok(S ? G.patients.length === 3 && new Set(G.patients).size === 3 && G.players.every(p => p.q && p.q.h === 'patient') : !G.patients && G.players.every(p => !('ess' in p)), 'patients'); ok(A || !G.sets.K, 'black book'); ok(!A && !S ? !('T' in G.sets) : S && !A ? G.sets.T >= 3 : A && !S ? G.sets.T <= 2 : G.sets.T >= 1, 'bell book ' + G.sets.T);
  if (o.seed % 3 === 0) G.players.forEach(p => { p.droplet = 40; });   // far along, so that pots fill up
  let guard = 0, seen = 0, wasPat = S, rub = null;
  while (G.phase !== 'over' && guard++ < 9000) {
    const pend = CF.pending(G); if (!pend.length) { ok(false, 'stuck'); return; } const seat = pend[rnd(pend.length)], p = G.players[seat]; let ms = CF.moves(G, seat); if (!ms.length) { ok(false, 'no move'); return; }
    if (p.q && p.q.h === 'gold' && p.q.d.k < 3) { const w = p.q.d.k === 1 ? COLPTS[new Set(p.pot.filter(c => c.c !== 'W').map(c => c.c)).size] : 2 * p.bag.filter(c => c.c === 'P' || c.c === 'T' || ('GBRYO'.includes(c.c) && c.v > 1)).length; ok(p.q.d.n === w, 'gold aunt points'); }
    if (p.q && p.q.h === 'shop') ok(ms.every(m => m.items.every(k => (A || S || k[0] !== 'T') && (A || k !== 'O6'))), 'goods of a box that is off');
    if (!p.q && !p.lock) { const dr = ms.find(m => m.t === 'draw'), ws = p.pot.reduce((a, c) => a + (c.c === 'W' ? c.v : 0), 0); if (dr && (ws < 5 || rnd(4) === 0) && rnd(3)) ms = [dr]; }
    const m = Object.assign({}, ms[rnd(ms.length)]); delete m.label; const boom = G.players.map(q => q.boom), pots = G.players.map(q => q.pot.slice()), r = CF.apply(G, seat, m); ok(r.ok, r.error + J(m)); if (!r.ok) return; st.moves++;
    const c = {}; for (const q of G.players) [q.bag, q.pot, q.hold, q.side, q.newChips, q.open || [], q.aside || [], q.six || [], q.first ? [q.first] : []].forEach(l => l.forEach(x => cnt(c, x))); let good = Object.keys(G.supply).length === Object.keys(box).length; for (const k in box) if (G.supply[k] + (c[k] || 0) !== box[k]) good = false; ok(good, 'chips of the box');
    const e = CF.checkInvariants(G); ok(!e.length, e[0]);
    if (wasPat && !G.pre) { wasPat = false; G.players.forEach(q => { st.pats[q.pat] = 1; ok(q.bag.length + q.pot.length + q.hold.length >= 9 + (START[q.pat] || 0) - 1, 'start bag of ' + q.pat); }); }
    for (const v of G.events.filter(x => x.n > seen)) {
      if (v.t === 'essence') { const P = G.players, q = P[v.seat], b = pots[v.seat].concat(); st.ess++; ok(S, 'essence while off'); ok(v.ess >= 0 && v.ess <= 10, 'essence'); if (v.round === 9) st.day9++; if (G.round === v.round && G.ev && G.ev.step === 'ess' && q.pat !== 'tune' && G.fcard !== 'lastdrop' && G.fcard !== 'softland') { const L = P[(v.seat + 1) % G.np], R = P[(v.seat - 1 + G.np) % G.np]; let w = new Set(q.pot.filter(x => x.c !== 'W').map(x => x.c)).size + (q.pot.reduce((a, x) => a + (x.c === 'W' ? x.v : 0), 0) === 7 ? 1 : 0) + (L.boom ? 1 : 0) + (R !== L && R.boom ? 1 : 0) + (G.sets.T === 3 ? q.pot.filter(x => x.c === 'T').length : 0); ok(v.ess === Math.min(10, w), 'essence ' + v.ess + ' / ' + w); } }
      if (v.t === 'aunt') { ok(A, 'aunt while off'); if (v.who) st.aunts[v.k + v.who] = 1; }
      if (v.t === 'gain' && v.k === 'tube') { ok(o.tubes || o.rack, 'tube while off'); st.tubes++; }
      if (v.t === 'place' && v.bowl) { ok(A, 'bowl while off'); st.bowl++; }
    }
    if (G.events.length) seen = G.events[G.events.length - 1].n;
  }
  ok(G.phase === 'over' && G.round === 9, 'not finished'); st.games++; if (G.np === 5) st.five++;
  G.players.forEach(p => { const h = G.hist.filter(x => x.seat === p.seat), rk = G.opts.rack ? Math.floor([...p.bag, ...p.side].reduce((a, c) => a + c.v, 0) / [15, 13, 11, 9, 7, 6, 5, 5, 4, 4, 3, 3, 2][p.tube]) : 0; ok(G.opts.rack ? p.rackVp === rk : !('rackVp' in p), 'rack points'); ok(h.length === 9, 'nine days'); ok(p.vp === h[8].after + rk + p.endVp + (A ? 2 * (p.pen.s + p.pen.b + p.pen.g) : 0) || (!p.endVp && p.vp === h[8].after + rk + (A ? 2 * (p.pen.s + p.pen.b + p.pen.g) : 0)), 'end points ' + J([p.vp, h[8].after, p.endVp, p.pen])); });
  const mx = Math.max(...G.players.map(p => p.vp)), w = G.players.filter(p => p.vp === mx), f = Math.max(...w.map(p => p.last9)); ok(J(G.winners) === J(w.filter(p => p.last9 === f).map(p => p.seat)), 'winner');
  const words = J(G.log.map(l => l.t)); ok(A || !/Aunt|penny|bowl/i.test(words), 'words of the aunts'); ok(S || !/essence|patient|glass(?! \d)/i.test(words.replace(/tube droplet to glass \d+/g, '')), 'words of the distillers'); ok(A || S || !/Moonbell/.test(words), 'Moonbell'); ok(G.opts.rack || !/the rack|rack droplet/.test(words), 'words of the rack');
}
const mix = np => { const a = np === 5 ? 1 : rnd(2); return { players: np, aunts: !!a, still: !!rnd(2), tubes: !!rnd(2), rack: !!rnd(2), setMode: rnd(3) ? 'random' : 1 + rnd(a ? 6 : 4) }; };
const t0 = Date.now(); for (const [a, s, t] of [0, 1, 2].flatMap(t => [[0, 0, t], [1, 0, t], [0, 1, t], [1, 1, t]])) for (let i = 0; i < 6; i++) play({ players: 2 + i % (a ? 4 : 3), aunts: !!a, still: !!s, tubes: t === 1, rack: t === 2, setMode: i % 2 ? 'random' : 1 + i % 4, seed: 77 + i });
for (const np of [2, 3, 4, 5]) for (let i = 0; i < N; i++) { const o = mix(np); for (let g = 0; g < 2; g++) play(Object.assign({ seed: np * 10000 + i * 2 + g }, o)); }
{ const p = CF.newGame({ players: 5, seed: 1 }); ok(p.np === 4, 'five only with the aunts'); }
ok(Object.keys(st.aunts).length === 12 && Object.keys(st.pats).length === 8 && st.bowl && st.five && st.tubes && st.day9, 'everything was met');
console.log('extras-check: ' + J(Object.assign(st, { aunts: Object.keys(st.aunts).length, pats: Object.keys(st.pats).length })) + ' ' + ((Date.now() - t0) / 1000).toFixed(0) + 's; ' + (n - bad) + ' passed, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
