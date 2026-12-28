// A partner for every cadet without a person. It thinks only on a copy of the open table: the dice to come and the order of the decks are shuffled anew
// in every thought. choose(g, level) returns the index of an answer to g.q.
const CC_AI = (() => {
const E = typeof CC_ENGINE !== 'undefined' ? CC_ENGINE : require('./engine.js'), S = E.see, { DR, DC, K, RC } = E;
// n: thoughts for one choice. wild: how often a partner answers on impulse. learn: how often a quick answer follows the best result so far
const LEVEL = { easy: { n: 30, wild: 0.12, far: 0, learn: 0.65 }, normal: { n: 150, wild: 0, far: 1, learn: 0.8 }, hard: { n: 180, wild: 0, far: 1, learn: 0.8 }, guard: { n: 60, wild: 0, far: 0, learn: 0.8 } };   // guard: the steadiest helpers, for the first game and the easier offer
// Easy partners in missions 1 to 3, set by measuring: with one careful player the team wins about 60 % there on Easy
const EASY = { 1: { wild: 0.75 }, 2: { n: 40, wild: 0.1 }, 3: { n: 20, wild: 0.9 } };
const HELP = { easy: { 1: { wild: 0.6 }, 2: { n: 60, wild: 0.15, far: 1 }, 3: { wild: 0.75 }, 7: { n: 150, wild: 0, far: 1 }, 8: { n: 150, wild: 0, far: 1 } }, normal: { 1: { wild: 0.86 }, 3: { wild: 0.4 } }, guard: { 1: { wild: 0.15 } } };   // the same for the helpers of a person, by level and mission: set by measuring with sim.js careful+easy, random+easy and so on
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

// the next spaces of the heart on its way to the goal, itself first, and the legs: where it turns and which way it goes on
function road(G, b, goal) {
  const F = mapOf(G, 'dep' + goal, [goal]), L = [[b.r, b.c]], legs = []; let [r, c] = L[0], was = -1;
  while (L.length < 14 && F[K(r, c)] > 0) { let d = -1; for (let q = 0; q < 4; q++) if (F[K(r + DR[q], c + DC[q])] < F[K(r, c)] && (d < 0 || q === was)) d = q; if (d < 0) break; if (d !== was) legs.push([r, c, d]); was = d; r += DR[d]; c += DC[d]; L.push([r, c]); }
  return { L, legs };
}
const TURN = { sickle: 1, drum: 1, boiler: 1, coil: 1, side: 1 };
const WALK = { lance: 1, side: 1.3, dash: 1, tilt: 1.7, burner: 3, engine: 2 };
// ---------- partners of a person: helpers, not winners ----------
// LEAD: the seat of the person while a partner thinks on Easy or Normal, else -1. The deed that wins the mission is left to that seat:
// 0 the glass hearts and the last 3 beetles; 1 shove or tow the heart; 5 the way to the last pad; 8 the last 6 spaces; 2, 7 the last glass piece; 3, 10 the last hits on the king; 6 the last glass heart (and the last step into the top row); 4, 9 need every suit, so nothing to leave.
let LEAD = -1, PEN = 0;
const TOLL = { 0: 60, 1: 14, 2: 90, 3: 26, 5: 14, 6: 40, 7: 90, 8: 24, 10: 26 }, KEEP = { 2: 1, 3: 3, 5: 48, 6: 1, 7: 1, 8: 6, 10: 3 };
function left(G) {   // how much of the deed is still to be done
  if (G.bomb) { const [r, c] = goalOf(G); return (G.m === 5 ? 40 * (3 - G.pads) : 0) + (G.m === 8 ? mapOf(G, 'dep' + [r, c], [[r, c]])[K(G.bomb.r, G.bomb.c)] || 0 : man(G.bomb.r, G.bomb.c, r, c)); }
  if (G.m === 2 || G.m === 7) return G.shards.filter(s => s.st === 'board' || s.st === 'carry' && s.by === LEAD).length;
  if (G.m === 3) return G.boss.hp; if (G.m === 0) return G.waves ? Object.keys(G.bt).length : 100 + G.shards.filter(s => s.st === 'board').length; if (G.m === 6) return G.shards.filter(s => s.st === 'board').length; if (G.m === 10) return G.boss.hp + G.shards.filter(s => s.st === 'board').length; return 0;
}
// the mission is about to be lost: now everybody does what helps
const alarm = G => G.bomb ? G.bomb.hp <= 1 : G.boss ? Object.values(G.boss.line).some(x => x.length > 2) : false;
// one stretch of partner i inside a thought: what it takes away from the person costs PEN
function lineBy(H, i, f) {
  if (LEAD < 0 || i === LEAD || !TOLL[H.m]) return f(); const a = left(H), free = alarm(H), king = free && H.boss;   // in need the partners too hit the king, only the very last hit stays mine
  try { return f(); } finally { if (!free || king) { const b = left(H), k = king ? 1 : H.m === 0 && H.waves ? 3 : H.m === 3 && H.easy ? 4 : KEEP[H.m]; PEN += TOLL[H.m] * (H.over && H.over.win ? 40 : Math.max(0, k === undefined ? a - b : Math.min(a, k) - b)); } }
}
// How good the table looks for the team. Bigger is better.
function value(G) {
  if (G.over) return G.over.win ? 500 : -400;
  let v = 0; const m = G.m, B = Object.keys(G.bt).map(RC);
  for (const s of G.suits) {
    for (const x of s.line) { if (x.dmg) v -= 2.2 + x.st.length; else if (x.st.length) v += 0.5 + 0.7 * x.st.length + 2 * (x.st.length - 1) + (S.top(x).held ? 0.8 : 0); }
    v -= 1.2 * s.sys.length + 1.1 * S.beside(G, s.r, s.c, s.sys.includes('crack'));
  }
  if (G.bomb || m === 2 || m === 7) for (const s of G.suits) { let w = 0, t = 0; for (const x of s.line) if (!x.dmg && x.st.length) { const k = S.top(x).k; w += WALK[k] ? WALK[k] * x.st.length : 0; if (TURN[k]) t += x.st.length; } v += 3 * Math.sqrt(w) + (t && w ? 3 : 0); }
  v += m ? 0.9 * (G.gears * 5 + G.kills) - 0.35 * B.length : -2 * B.length;
  const suitTo = (r, c) => G.suits.map(s => man(s.r, s.c, r, c)).sort((a, b) => a - b);
  if (G.bomb) {
    const b = G.bomb, goal = m === 1 ? [3, 9] : m === 5 ? E.D.MISSION[5].pads[Math.min(G.pads, 2)] : [10, 15];
    const F = m === 8 ? mapOf(G, 'dep', [goal]) : null, dist = (r, c) => F ? (F[K(r, c)] === undefined ? 60 : F[K(r, c)]) + (S.cell(G, r, c) === 'L' ? 1 : 0) : man(r, c, goal[0], goal[1]) + (r !== goal[0] && c !== goal[1] ? 0.5 : 0);
    const now = dist(b.r, b.c), T = { 1: [5, 6], 5: G.easy && G.pads < 2 && G.round < 25 ? [14, 2] : [16, 5], 8: [20, 9] }[m]; v += T[0] * b.hp - (b.hp < 3 ? T[0] * (3 - b.hp) * 0.6 : 0) - (m === 8 ? HURRY : 1) * T[1] * now + 60 * G.pads;
    let best = 0; for (let d = 0; d < 4; d++) {   // somebody should stand behind the heart, looking the right way
      const nr = b.r + DR[d], nc = b.c + DC[d]; if (S.solid(G, nr, nc) || dist(nr, nc) >= now) continue;
      const hr = b.r - DR[d], hc = b.c - DC[d]; let q = 0;
      const W = m === 8 ? far(G, [[hr, hc]]) : null; if (!S.solid(G, hr, hc)) for (const s of G.suits) { if (LEAD >= 0 && s !== G.suits[LEAD]) continue; const n = W ? W[s.r * G.W + s.c] : man(s.r, s.c, hr, hc); if (W) v -= 0.25 * Math.min(n, 30); q += Math.max(0, 5 - n) * (s.f === d ? 1 : 0.55); }
      for (const s of G.suits) if ((LEAD < 0 || s === G.suits[LEAD]) && man(s.r, s.c, b.r, b.c) === 1 && s.f === d) q += 1.5;
      best = Math.max(best, q);
    }
    if (F) { let [r, c] = [b.r, b.c]; for (let n = 0; n < 6; n++) { const d = [1, 3, 0, 2].find(q => F[K(r + DR[q], c + DC[q])] < F[K(r, c)]); if (d === undefined) break; const g = S.gateAt(G, r, c, d); if (g && G.rune[g]) v -= 7 - n; r += DR[d]; c += DC[d]; } }   // shut gates ahead: the heart passes, the one who shoves does not
    v += Math.min(best, 14) * (m === 8 ? 1.5 : 0.8);
    for (const [r, c] of B) { const n = man(r, c, b.r, b.c); if (n < 5) v -= [0, 5, 2.6, 1.4, 0.7][n] * (m === 5 ? 1.7 : 0.9); }
    const { L: way, legs } = road(G, b, goal), near = far(G, way), idle = G.suits.slice();
    legs.slice(0, 3).forEach(([r, c, d], j) => {   // one suit for each of the next three legs: it should wait behind the corner, looking along the leg
      const back = !S.solid(G, r - DR[d], c - DC[d]), M = far(G, [back ? [r - DR[d], c - DC[d]] : [r + DR[d], c + DC[d]]]); let at = 0, m0 = 1e9;
      idle.forEach((s, q) => { if (LEAD >= 0 && !j !== (s === G.suits[LEAD])) return; const n = Math.min(M[s.r * G.W + s.c], 15) + (s.f === d ? 0 : 1.5); if (n < m0) { m0 = n; at = q; } }); if (m0 < 1e9) { idle.splice(at, 1); v -= [1.5, 1.05, 0.7][j] * m0; } });
    if (LEAD >= 0) { const nx = way.slice(1, 4).map(([r, c]) => K(r, c)); if (legs[0]) nx.push(K(legs[0][0] - DR[legs[0][2]], legs[0][1] - DC[legs[0][2]])); G.suits.forEach((s, i) => { if (i !== LEAD && nx.includes(K(s.r, s.c))) v -= 5; }); }   // make way for the person
    for (const s of idle) v -= 0.8 * Math.min(near[s.r * G.W + s.c], 25);
    way.forEach(([r, c], j) => { if (j && G.bt[K(r, c)]) v -= 4 * Math.max(0, 1 - j / 10); });
    if (m === 5 && !G.easy) { let n = now, w = G.wall, sp = G.speed, t = Math.max(0, 3 - G.round); const PD = E.D.MISSION[5].pads; for (let j = G.pads; j < 3; j++) { if (j > G.pads) n += man(...PD[j - 1], ...PD[j]); let k = t; for (let a = w, z = sp; a > PD[j][0] && k < 40; k++) { const o = a; a -= z; for (const y of [20, 12, 9, 1]) if (y < o && y >= a) z++; } v -= 10 * Math.max(0, n / 2.2 + 1.5 - k); } }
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

// quick answers inside a thought. MAST, kept for one round and fading: key -> option -> [sum, count] of the results of the rollouts that used it
let ROOT = '', HURRY = 1, CRN = 0, ROUND = null, MAST = new Map(), ASKED = new Map(), USED = [], ST = 0;
// option identity: the fields that say what it does, not where it sits
const opt = x => { let s = ''; for (const k in x) if (k !== 'r' && k !== 'c') { const v = x[k]; s += k + (typeof v === 'object' ? Object.values(v).join(':') : v) + ';'; } return s; };
const asked = (q, H) => { const b = [H.round, q.who, q.k, q.why].join('|'), t = ASKED.get(b) || 0; ASKED.set(b, t + 1); return b + '|' + t; };
function quick(q, H, L) {
  const o = q.opts, n = o.length, id = asked(q, H), seen = MAST.get(id) || new Map(); MAST.set(id, seen); let best = -1, bv = -1e9;
  if (rnd() < L.learn) for (let i = 0; i < n; i++) { const s = seen.get(opt(o[i])); if (s && s[0] / s[1] > bv) { bv = s[0] / s[1]; best = i; } }   // untried options are left to the rules
  const i = best >= 0 ? best : rules(q, n, H); USED.push([seen, opt(o[i])]); return i;
}
function goalOf(G) { const m = G.m; return m === 1 ? [3, 9] : m === 5 ? E.D.MISSION[5].pads[Math.min(G.pads, 2)] : [10, 15]; }
// the way a sensible cadet would go in a heart mission: to the space behind the heart, then along the leg
function wish(G, i) {
  const s = G.suits[i], [r, c, d] = road(G, G.bomb, goalOf(G)).legs[0] || []; if (d === undefined) return -1;
  const br = G.bomb.r - DR[d], bc = G.bomb.c - DC[d]; if (s.r === br && s.c === bc) return d; if (S.solid(G, br, bc)) return -1;
  const M = far(G, [[br, bc]]); let w = -1, m0 = M[s.r * G.W + s.c]; for (let q = 0; q < 4; q++) { const a = s.r + DR[q], b = s.c + DC[q]; if (S.solid(G, a, b) || S.bombAt(G, a, b)) continue; const n = M[a * G.W + b]; if (n < m0) { m0 = n; w = q; } } return w;
}
function rules(q, n, H) {
  const o = q.opts, mine = LEAD < 0 || q.who === LEAD;
  if (mine && H.bomb && H.bomb.hp && q.who >= 0 && (q.k === 'turn' || q.k === 'way' || q.k === 'face') && rnd() < 0.4) { const w = wish(H, q.who), i = o.findIndex(x => (q.k === 'way' ? x.way : x.face) === w); if (i >= 0) return i; }
  if (mine && H.bomb && q.k === 'tow') { const j = o.findIndex(x => x.tow && x.tow.bomb), s = H.suits[q.who]; if (j > 0 && rnd() < 0.4) { const F = mapOf(H, 'dep' + goalOf(H), [goalOf(H)]); if (F[K(s.r, s.c)] < F[K(H.bomb.r, H.bomb.c)]) return j; } }
  if (q.k === 'before' || q.k === 'after') { if (rnd() < 0.55) return 0; return Math.floor(rnd() * n); }
  if (q.k === 'repair') return n > 1 ? 1 + Math.floor(rnd() * (n - 1)) : 0;
  if (q.k === 'tow') return rnd() < 0.5 ? 0 : Math.floor(rnd() * n);
  if (q.k === 'place') { if (o[0].done) return Math.floor(rnd() * n); const p = o.map((x, i) => i).filter(i => o[i].put !== undefined); return p.length && rnd() < 0.85 ? p[Math.floor(rnd() * p.length)] : Math.floor(rnd() * n); }
  return Math.floor(rnd() * n);
}
const GEN = { line: (H, i) => E.gen.line(H, i), programme: (H, i) => E.gen.programme(H, i), draft: H => E.gen.draft(H, H.round === 1 && H.m > 0), beetles: H => E.gen.beetles(H), king: H => E.gen.king(H), slag: H => E.gen.slag(H) };
const free = H => { H.rng = Math.floor(CRN * 1e9); E.shuffle(H, H.deck); E.shuffle(H, H.ddeck); E.shuffle(H, H.bdeck); };
// one rollout: its result is added to every (key, option) it used. ST counts the stretches played, a win comes less good the later it is
const rollout = f => { ASKED = new Map(); USED = []; ST = 0; PEN = 0; let v; try { v = f(); } catch (e) { if (e && e.v !== undefined) v = e.v; else throw e; } v -= PEN; for (const [seen, k] of USED) { const s = seen.get(k) || [0, 0]; s[0] += v; s[1]++; seen.set(k, s); } USED = []; return v; };
// the game ended inside the rollout: the result is thrown to rollout(); a win is less good the later it comes
const stop = (H, r) => { if (r === 'boom') throw { v: value(H) + 20 }; if (r === 'end') throw { v: end(H) }; return r; };
const run = (H, gen, L) => { ST++; return stop(H, E.think(H, gen, (q, G) => quick(q, G, L))); };
const end = H => value(H) - (H.over && H.over.win ? 20 * ST : 0);

// one thought: from the start of this stretch, the answers given since, then answer a, then quick answers, then what follows
function thought(g, a, L) {
  const M = g.mark, H = E.clone(M.G), past = g.ans.slice(M.at), me = g.q.who; let n = 0;
  const pick = (q, G) => { if (n < past.length) { asked(q, G); return past[n++]; } if (n++ === past.length) { ROOT = asked(q, G); free(G); return a; } return quick(q, G, L); };
  return rollout(() => {
    ST++; const r = M.seg === 'line' ? lineBy(H, M.i, () => E.think(H, GEN.line(H, M.i), pick)) : E.think(H, GEN[M.seg](H, M.i), pick); if (n <= past.length) return -1e6;   // cannot happen: the question is asked again
    stop(H, r); if (M.seg === 'beetles' || M.seg === 'king' || M.seg === 'slag') return value(H);
    return after(H, M.seg, me, L);
  });
}
// the rest of the round after a stretch. The whole team: programme of the suits after me (all suits for draft), then every line in turn order, then the danger part, then the next round
function after(H, seg, me, L) {
  const N = H.suits.length, D = E.D.MISSION[H.m]; let ord = E.see.order(H);
  if (seg === 'programme' || seg === 'draft' || seg === 'line') {
    const at = seg === 'draft' ? -1 : ord.indexOf(me);
    if (seg !== 'line') for (const i of ord.slice(at + 1)) if (H.hands[i].length && run(H, E.gen.programme(H, i), L) === 'end') return end(H);
    for (const i of seg === 'line' ? ord.slice(at + 1) : ord) if (lineBy(H, i, () => run(H, E.gen.line(H, i), L)) === 'end') return end(H);
    if (H.m === 6 && H.shards.every(s => s.st === 'gone') && H.suits.every(s => s.r === 0)) { H.over = { win: true, why: 'door' }; return end(H); }   // the wins of the engine's player phase
    if (H.m === 7 && H.home === 4) { H.over = { win: true, why: 'forge' }; return end(H); }
  }
  const v1 = value(H);
  if (H.m > 0 || H.waves) if (run(H, E.gen.beetles(H), L) === 'end') return end(H);
  if (H.boss && run(H, E.gen.king(H), L) === 'end') return end(H);
  if (D.wall && (H.m === 5 ? !H.easy && H.round >= 3 : H.round >= (H.easy ? 3 : 1))) H.flow = true;
  if (run(H, E.gen.slag(H), L) === 'end') return end(H);
  const v2 = value(H); if (!L.far) return v2;
  H.first = (H.first + 1) % N; H.round++; H.depth = 0; ord = E.see.order(H);
  for (const i of ord) if (lineBy(H, i, () => run(H, E.gen.line(H, i), L)) === 'end') return end(H);
  return 0.25 * v1 + 0.4 * v2 + 0.35 * value(H);
}
// spends n thoughts on the options: a few on each, more on the better half
function weigh(n, count, f, prior, group) {
  const CR = Array.from({ length: 512 }, rnd);
  let L = Array.from({ length: count }, (_, i) => ({ i, v: [] })), k = Math.max(2, Math.floor(n / count / 3));
  for (;;) {
    for (const x of L) { for (let j = 0; j < k; j++) { CRN = CR[x.v.length % 512]; x.v.push(f(x.i)); } const t = x.v.slice().sort((a, b) => b - a).slice(0, Math.max(1, Math.ceil(x.v.length / 3))); x.s = 0.7 * t.reduce((a, b) => a + b, 0) / t.length + 0.3 * x.v.reduce((a, b) => a + b, 0) / x.v.length; n -= k; }
    if (group) for (const j of [0, 1]) { const M = new Map(); for (const x of L) { const k = group(x.i)[j], m = M.get(k) || [0, 0]; m[0] += x.s; m[1]++; M.set(k, m); } for (const x of L) { const m = M.get(group(x.i)[j]); x['g' + j] = m[0] / m[1] - x.s; } }
    if (group) for (const x of L) x.s += (x.g0 + x.g1) / (2 + x.v.length);
    if (prior) { const Q = L.map(x => prior(x.i)), A = Q.filter(Boolean); if (A.length > 1) { const mean = A.reduce((a, q) => a + q[0] / q[1], 0) / A.length; L.forEach((x, j) => { const q = Q[j]; if (q) x.s += 0.5 * q[1] / (q[1] + x.v.length) * (q[0] / q[1] - mean); }); } }
    L.sort((a, b) => b.s - a.s); if (L.length <= 2 || n <= 0) return L; L = L.slice(0, Math.max(2, L.length >> 1)); k = Math.max(2, Math.floor(n / L.length / 2));
  }
}
function pickCard(g, L) {
  const G = g.G, me = g.q.who, o = [];
  g.q.opts.forEach((x, i) => { for (const p of S.putOpts(G, me, x.k)) o.push({ i, k: x.k, p }); if (!(G.m === 0 && !G.waves)) for (const p of S.scrapOpts(G, me, x.k)) if (p.fix !== undefined || p.sys) o.push({ i, k: x.k, p }); });
  if (!o.length) return 0;
  return o[weigh(L.n * 1.5, o.length, j => rollout(() => {
    const H = E.dream(G, Math.floor(CRN * 1e9)), x = o[j]; let hand = H.hands[me].slice(); H.hands[me] = [];
    const place = function* () { yield* x.p.put !== undefined ? E.gen.put(H, me, x.k, x.p) : E.gen.scrap(H, me, x.k, x.p, 'draft'); H.hands[me] = hand; yield* E.gen.programme(H, me); };
    const r = run(H, place(), L); if (r === 'end') return end(H); if (r !== 'done') return value(H); return after(H, 'programme', me, L);
  }), null, j => [o[j].k, o[j].p.put === undefined ? 'x' : o[j].p.put])[0].i].i;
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
// lead: the seat of a person. Partners on Easy and Normal then leave the deed to that seat; without it, and on Hard, they play as well as they can
function choose(g, level = 'normal', lead = -1) {
  LEAD = level !== 'hard' && lead !== g.q.who ? lead : -1;
  // mission 8: patience while the lines are weak, haste once they are strong. Set here, not inside a thought, or nobody would want gears
  HURRY = 1 + 2.5 * Math.max(g.G.gears / 15, (g.G.round - 10) / 10); const L = { ...LEVEL[level], ...(LEAD < 0 ? level === 'easy' && EASY[g.G.m] : HELP[level][g.G.m]) }, q = g.q, n = q.opts.length;
  const id = g.opt.seed + '/' + g.opt.mission + '/' + g.G.round; if (id !== ROUND) { ROUND = id; MAST = new Map(); } else for (const m of MAST.values()) for (const s of m.values()) { s[0] *= 0.8; s[1] *= 0.8; }
  if (q.k === 'plan' || q.k === 'start' || q.k === 'face' && q.why === 'start') return begin(g);
  if (L.wild && rnd() < L.wild && q.k !== 'pick') return quick(q, g.G, L);
  if (q.k === 'pick') return pickCard(g, L);
  if (!g.mark) return quick(q, g.G, L);
  return weigh(q.k === 'place' ? L.n * 1.3 : L.n * 1.2, n, a => thought(g, a, L), i => { const m = MAST.get(ROOT); return m && m.get(opt(q.opts[i])); })[0].i;
}
// what partner i means to do with the line as it lies now, in one short sentence: the best of a few walks through it on a copy of the open table
function plan(g, i, lead = -1) {
  LEAD = g.opt.level !== 'hard' ? lead : -1; const L = LEVEL.normal, keep = MAST, near = G => G.bomb ? man(G.suits[i].r, G.suits[i].c, G.bomb.r, G.bomb.c) : 99; let best = null; MAST = new Map(); ASKED = new Map();
  for (let n = 0; n < 14; n++) { const H = E.clone(g.G); CRN = rnd(); free(H); PEN = 0; let r = null; lineBy(H, i, () => { r = E.record(E.gen.line(H, i), (q, G) => rules(q, q.opts.length, G), H); }); const v = value(H) - PEN; if (!best || v > best.v) best = { v, H, L: r.L }; }
  MAST = keep; const M = best.L, H = best.H, has = f => M.some(f), n = M.filter(e => e.who === i && (e.e === 'hit' || e.e === 'trample')).length, b = n > 1 ? n + ' beetles' : 'a beetle', G = g.G;
  if (has(e => e.e === 'kinghit' && e.who === i)) return 'I hit the king.';
  if (has(e => e.whom === 'heart' && e.who === i)) return left(H) < left(G) ? 'I push the heart a little.' : 'I pull the heart out of trouble.';
  if (has(e => e.e === 'smash' && e.who === i)) return 'I break a glass heart.'; if (has(e => e.e === 'deliver' && e.who === i)) return 'I bring my glass home.'; if (has(e => e.e === 'take' && e.who === i)) return 'I fetch a piece of glass.';
  if (has(e => e.e === 'shieldrune' && e.who === i && !e.on)) return 'I switch off a rune.';
  if (n) return 'I hit ' + b + (near(H) < 4 ? ' near the heart.' : G.m === 2 ? ' before the school.' : G.m === 7 ? ' before the zone.' : '.');
  if (G.suits[i].carry) return 'I carry my glass on.'; if (near(H) < 3) return 'I guard the heart.'; if (near(H) < near(G)) return 'I come to the heart.';
  if ((G.m === 4 || G.m === 9) && H.suits[i].r < G.suits[i].r) return 'I go up.'; if (has(e => e.e === 'move' && e.who === i)) return 'I find a better place.'; return 'I build up my line.';
}
return { choose, plan, value, LEVEL, HELP, seed: n => { seed = n | 0; ROUND = null; } };
})();
if (typeof module !== 'undefined') module.exports = CC_AI;
