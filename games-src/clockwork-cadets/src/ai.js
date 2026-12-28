// A partner for every cadet without a person. It thinks only on a copy of the open table: the dice to come and the order of the decks are shuffled anew
// in every thought. choose(g, level) returns the index of an answer to g.q.
const CC_AI = (() => {
const E = typeof CC_ENGINE !== 'undefined' ? CC_ENGINE : require('./engine.js'), S = E.see, { DR, DC, K, RC } = E;
const LEVEL = { easy: { n: 60, wild: 0.12, far: 0 }, normal: { n: 160, wild: 0, far: 1 }, hard: { n: 420, wild: 0, far: 1 } };
let seed = 7; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return ((seed >>> 8) & 0xffff) / 65536; };
const man = (a, b, c, d) => Math.abs(a - c) + Math.abs(b - d);
const mapOf = (G, id, L) => { const c = CACHE[id + G.m + (G.wall < 99 ? '/' + G.wall : '')]; if (c) return c; return CACHE[id + G.m + (G.wall < 99 ? '/' + G.wall : '')] = S.flood(G, L); }, CACHE = {};

// Steps for a suit from every space to the nearest of L: round rocks, a shut rune gate counts as 5 more, lava as 2 more.
const FAR = new Map();
function far(G, L) {
  const id = G.m + '|' + (G.wall < G.H ? G.wall : '') + '|' + G.rune.R + G.rune.G + G.rune.B + G.rune.Y + '|' + L.join(';'); let m = FAR.get(id); if (m) return m;
  m = new Int16Array(G.H * G.W).fill(99); const Q = [L.map(([r, c]) => r * G.W + c)]; Q[0].forEach(k => { m[k] = 0; });
  for (let n = 0; n < Q.length; n++) for (const k of Q[n] || []) { if (m[k] !== n) continue; const r = Math.floor(k / G.W), c = k % G.W;
    for (let d = 0; d < 4; d++) { const a = r + DR[d], b = c + DC[d]; if (S.solid(G, a, b)) continue; const g = S.gateAt(G, r, c, d), v = n + 1 + (g && G.rune[g] ? 5 : 0) + (S.cell(G, r, c) === 'L' ? 2 : 0), z = a * G.W + b; if (v < m[z]) { m[z] = v; (Q[v] = Q[v] || []).push(z); } } }
  if (FAR.size > 4000) FAR.clear(); FAR.set(id, m); return m;
}

// How good the table looks for the team. Bigger is better.
function value(G) {
  if (G.over) return G.over.win ? 500 : -400;
  let v = 0; const m = G.m, B = Object.keys(G.bt).map(RC);
  for (const s of G.suits) {
    for (const x of s.line) { if (x.dmg) v -= 2.2 + x.st.length; else if (x.st.length) v += 0.5 + 0.7 * x.st.length + (S.top(x).held ? 0.8 : 0); }
    v -= 1.2 * s.sys.length + 1.1 * S.beside(G, s.r, s.c, s.sys.includes('crack'));
  }
  v += m ? 0.9 * (G.gears * 5 + G.kills) - 0.35 * B.length : -2 * B.length;
  const suitTo = (r, c) => G.suits.map(s => man(s.r, s.c, r, c)).sort((a, b) => a - b);
  if (G.bomb) {
    const b = G.bomb, goal = m === 1 ? [3, 9] : m === 5 ? E.D.MISSION[5].pads[Math.min(G.pads, 2)] : [10, 15];
    const F = m === 8 ? mapOf(G, 'dep', [goal]) : null, dist = (r, c) => F ? (F[K(r, c)] === undefined ? 60 : F[K(r, c)]) + (S.cell(G, r, c) === 'L' ? 1 : 0) : man(r, c, goal[0], goal[1]) + (r !== goal[0] && c !== goal[1] ? 0.5 : 0);
    const now = dist(b.r, b.c), T = { 1: [5, 6], 5: G.easy && G.pads < 2 && G.round < 25 ? [14, 2] : [8, 5], 8: [4, 9] }[m]; v += T[0] * b.hp - (b.hp < 3 ? T[0] * (3 - b.hp) * 0.6 : 0) - T[1] * now + 60 * G.pads;
    let best = 0; for (let d = 0; d < 4; d++) {   // somebody should stand behind the heart, looking the right way
      const nr = b.r + DR[d], nc = b.c + DC[d]; if (S.solid(G, nr, nc) || dist(nr, nc) >= now) continue;
      const hr = b.r - DR[d], hc = b.c - DC[d]; let q = 0;
      const W = m === 8 ? far(G, [[hr, hc]]) : null; if (!S.solid(G, hr, hc)) for (const s of G.suits) { const n = W ? W[s.r * G.W + s.c] : man(s.r, s.c, hr, hc); if (W) v -= 0.25 * Math.min(n, 30); q += Math.max(0, 5 - n) * (s.f === d ? 1 : 0.55); }
      for (const s of G.suits) if (man(s.r, s.c, b.r, b.c) === 1 && s.f === d) q += 1.5;
      best = Math.max(best, q);
    }
    if (F) { let [r, c] = [b.r, b.c]; for (let n = 0; n < 6; n++) { const d = [1, 3, 0, 2].find(q => F[K(r + DR[q], c + DC[q])] < F[K(r, c)]); if (d === undefined) break; const g = S.gateAt(G, r, c, d); if (g && G.rune[g]) v -= 7 - n; r += DR[d]; c += DC[d]; } }   // shut gates ahead: the heart passes, the one who shoves does not
    v += Math.min(best, 14) * (m === 8 ? 1.5 : 0.8);
    for (const [r, c] of B) { const n = man(r, c, b.r, b.c); if (n < 5) v -= [0, 5, 2.6, 1.4, 0.7][n] * (m === 5 ? 1.7 : 0.9); }
    if (m === 5) v -= Math.max(0, 5 - (G.wall - b.r)) * 4;
  }
  if (m === 0) { const L = G.shards.filter(s => s.st === 'board'); v -= 9 * L.length; const T = L.length ? L.map(s => [s.r, s.c]) : B; for (const s of G.suits) if (T.length) v -= 0.4 * Math.min(...T.map(t => man(t[0], t[1], s.r, s.c))); }
  if (m === 2) {
    v += 40 * G.hp + 45 * G.home; for (const [r, c] of B) v -= [14, 14, 7, 3.6, 2, 1, 0.5][S.siegeFar(r, c)] || 0;
    for (const g of G.shards) { if (g.st === 'board') { const L = suitTo(g.r, g.c); v -= 1.1 * L[0]; } if (g.st === 'carry') { const s = G.suits[g.by]; v += 16 - 1.5 * S.siegeFar(s.r, s.c); } }
  }
  if (G.boss) {
    const b = G.boss; if (m !== 6) v -= 11 * b.hp; else v -= 4 * b.hp; const off = 'RGBY'.split('').filter(c => !G.rune[c]); v += 2.2 * off.length;
    for (const e in b.line) v -= [0, 2, 9, 40][Math.min(3, b.line[e].length)];
    for (const s of G.suits) {
      const n = S.kingCheb(G, s.r, s.c); if (m !== 6 && S.superOff(G)) v -= 0.7 * Math.max(0, n - 2);
      if (S.superOff(G) && m !== 6) for (const x of s.line) if (!x.dmg && x.st.length) { const k = S.top(x).k, C = E.D.CARD[k]; if (C && (C.kind === 'attack' || k === 'sickle' || k === 'coil' || k === 'dash') && !G.rune[E.COL[C.el]] && n <= 3) v += 1.6; }
    }
  }
  if (m === 6 || m === 10) { const L = G.shards.filter(s => s.st === 'board'); v -= 17 * L.length; const free = G.suits.slice(); for (const g of L) { let j = 0; free.forEach((s, q) => { if (man(s.r, s.c, g.r, g.c) < man(free[j].r, free[j].c, g.r, g.c)) j = q; }); if (free.length) v -= 1.1 * man(free[j].r, free[j].c, g.r, g.c), free.splice(j, 1); } }
  if (m === 4 || m === 6 || m === 9) {
    const F = far(G, Array.from({ length: G.W }, (_, c) => [0, c])), w = m === 6 ? (G.shards.some(s => s.st === 'board') ? 0.35 : 1.6) : m === 9 ? 2.4 : 1.3;
    let most = 0; for (const s of G.suits) { const n = F[s.r * G.W + s.c]; most = Math.max(most, n); v -= w * n + (n > 0 ? w : 0); if (m === 9) v -= 4 * Math.max(0, 3 + 2 * G.speed - (G.wall - s.r)); } if (m !== 6) v -= 1.5 * most;
  }
  if (m === 4) { const step = G.easy ? 2 : 3; for (const [r] of B) { const t = Math.ceil((17 - r) / step); v -= [60, 16, 6, 2.5, 1, 0.4][t] || 0; } }
  if (m === 7) {
    const free = [[2, 8], [2, 9], [3, 8], [3, 9]].filter(([r, c]) => S.shardAt(G, r, c, 'locked') < 0), F = mapOf(G, 'zone' + free, free); v += 5 * G.hp + 50 * G.home;
    for (const g of G.shards) if (g.st === 'carry') { const s = G.suits[g.by]; v += 14 - 1.2 * far(G, free)[s.r * G.W + s.c]; } else if (g.st === 'board') v -= 1.2 * suitTo(g.r, g.c)[0];
    for (const [r, c] of B) v -= [0, 5, 5, 2, 2, 1, 1][F[K(r, c)]] || 0;
  }
  return v;
}

// quick answers inside a thought
function quick(q) {
  const o = q.opts, n = o.length;
  if (q.k === 'before' || q.k === 'after') { if (rnd() < 0.55) return 0; return Math.floor(rnd() * n); }
  if (q.k === 'repair') return n > 1 ? 1 + Math.floor(rnd() * (n - 1)) : 0;
  if (q.k === 'tow') return rnd() < 0.5 ? 0 : Math.floor(rnd() * n);
  if (q.k === 'place') { if (o[0].done) return Math.floor(rnd() * n); const p = o.map((x, i) => i).filter(i => o[i].put !== undefined); return p.length && rnd() < 0.85 ? p[Math.floor(rnd() * p.length)] : Math.floor(rnd() * n); }
  return Math.floor(rnd() * n);
}
const GEN = { line: (H, i) => E.gen.line(H, i), programme: (H, i) => E.gen.programme(H, i), draft: H => E.gen.draft(H, H.round === 1 && H.m > 0), beetles: H => E.gen.beetles(H), king: H => E.gen.king(H), slag: H => E.gen.slag(H) };
const free = H => { H.rng = Math.floor(rnd() * 1e9); E.shuffle(H, H.deck); E.shuffle(H, H.ddeck); E.shuffle(H, H.bdeck); };

// one thought: from the start of this stretch, the answers given since, then answer a, then quick answers, then what follows
function thought(g, a, L) {
  const M = g.mark, H = E.clone(M.G), past = g.ans.slice(M.at); let n = 0; const me = g.q.who;
  const pick = (q, G) => { if (n < past.length) return past[n++]; if (n++ === past.length) { free(G); return a; } return quick(q); };
  let r = E.think(H, GEN[M.seg](H, M.i), pick); if (n <= past.length) return -1e6;   // cannot happen: the question is asked again
  if (r === 'boom') return value(H) + 20; if (r === 'end') return value(H);
  return after(H, M.seg, me, L);
}
function after(H, seg, me, L) {
  if (seg === 'programme' && E.think(H, E.gen.line(H, me), quick) !== 'done') return value(H);
  if (seg === 'programme' || seg === 'line') {
    const v1 = value(H), left = (H.first - me - 1 + 2 * H.suits.length) % H.suits.length; if (!L.far) return v1;
    if (H.m > 0 || H.waves) if (E.think(H, E.gen.beetles(H), quick) === 'end') return H.over.win ? 500 : v1 - (left ? 40 : 300);
    const v2 = value(H); if (E.think(H, E.gen.line(H, me), quick) === 'end') return H.over.win ? v2 + 60 : v2 - 30;
    return 0.45 * v1 + 0.3 * v2 + 0.25 * value(H);
  }
  return value(H);
}
// spends n thoughts on the options: a few on each, more on the better half
function weigh(n, count, f) {
  let L = Array.from({ length: count }, (_, i) => ({ i, v: [] })), k = Math.max(2, Math.floor(n / count / 3));
  for (;;) {
    for (const x of L) { for (let j = 0; j < k; j++) x.v.push(f(x.i)); x.v.sort((a, b) => b - a); const t = x.v.slice(0, Math.max(1, Math.ceil(x.v.length / 3))); x.s = 0.7 * t.reduce((a, b) => a + b, 0) / t.length + 0.3 * x.v.reduce((a, b) => a + b, 0) / x.v.length; n -= k; }
    L.sort((a, b) => b.s - a.s); if (L.length <= 2 || n <= 0) return L; L = L.slice(0, Math.max(2, L.length >> 1)); k = Math.max(2, Math.floor(n / L.length / 2));
  }
}
function pickCard(g, L) {
  const G = g.G, me = g.q.who, o = [];
  g.q.opts.forEach((x, i) => { for (const p of S.putOpts(G, me, x.k)) o.push({ i, k: x.k, p }); if (!(G.m === 0 && !G.waves)) for (const p of S.scrapOpts(G, me, x.k)) if (p.fix !== undefined || p.sys) o.push({ i, k: x.k, p }); });
  if (!o.length) return 0;
  return o[weigh(L.n * 1.5, o.length, j => {
    const H = E.dream(G, Math.floor(rnd() * 1e9)), x = o[j]; let hand = H.hands[me].slice(); H.hands[me] = [];
    const place = function* () { yield* x.p.put !== undefined ? E.gen.put(H, me, x.k, x.p) : E.gen.scrap(H, me, x.k, x.p, 'draft'); H.hands[me] = hand; yield* E.gen.programme(H, me); };
    if (E.think(H, place(), quick) !== 'done') return value(H); return after(H, 'programme', me, L);
  })[0].i].i;
}
// where to begin and which plans to bring
const WISH = { 3: ['roll', 'ace', 'wrench', 'memory', 'kaboom', 'charge', 'hitme', 'scoops'] };
function begin(g) {
  const G = g.G, q = g.q, o = q.opts, i = q.who;
  if (q.k === 'plan') { const w = [...(WISH[3]), 'bombs', 'hex', 'tower', 'inject', 'burn', 'six', 'point', 'fuse', 'compass', 'support', 'again', 'burner', 'copy']; let b = 0, bs = -1; o.forEach((x, j) => { const P = E.D.PLAN[x.id], s = 12 - P.gear + (w.includes(x.id) ? 3 : 0) + (P.kind === 'slot' ? 2 : 0); if (s > bs) { bs = s; b = j; } }); return b; }
  const m = G.m, aim = m === 1 || m === 5 || m === 8 ? [G.bomb.r, G.bomb.c] : m === 2 ? [[1, 3], [2, 15], [10, 10], [5, 8]][i] : m === 0 ? [3, 2 + i % 2] : m === 3 ? [5, 5] : m === 10 ? [[4, 3], [5, 9], [7, 2], [7, 8]][i] : m === 6 ? [[4, 3], [4, 9], [10, 1], [11, 10]][i] : m === 7 ? [3, 8] : [0, i];
  if (q.k === 'start') { if (m === 4 || m === 9) return (i * 2) % o.length; let b = 0, bs = 1e9; o.forEach((x, j) => { const near = m === 1 && i > 1 ? 0 : man(x.r, x.c, aim[0], aim[1]); if (near < bs) { bs = near; b = j; } }); return b; }
  const s = G.suits[i], dr = aim[0] - s.r, dc = aim[1] - s.c, d = m === 1 ? 1 : m === 8 ? 1 : Math.abs(dr) > Math.abs(dc) ? (dr < 0 ? 0 : 2) : dc > 0 ? 1 : 3; return Math.max(0, o.findIndex(x => x.face === d));
}
function choose(g, level = 'normal') {
  const L = LEVEL[level], q = g.q, n = q.opts.length;
  if (q.k === 'plan' || q.k === 'start' || q.k === 'face' && q.why === 'start') return begin(g);
  if (L.wild && rnd() < L.wild && q.k !== 'pick') return quick(q);
  if (q.k === 'pick') return pickCard(g, L);
  if (!g.mark) return quick(q);
  return weigh(L.n, n, a => thought(g, a, L))[0].i;
}
return { choose, value, LEVEL, seed: n => { seed = n | 0; } };
})();
if (typeof module !== 'undefined') module.exports = CC_AI;
