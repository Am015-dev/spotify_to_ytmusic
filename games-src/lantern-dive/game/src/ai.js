// ===================== Lantern Dive computer divers =====================
// Every computer diver decides from ITS OWN VIEW only: LD.stripView(G, seat) = its own hand, the cards played, the job cards, the shown
// (pinged) cards and its own memory of a card it passed or received. It never reads another hand, the order of the job deck or the seed.
// Method (determinised Monte Carlo, "perfect information Monte Carlo"): sample worlds for the hidden hands that fit everything it has seen
// (follow-suit voids, ping marks, passed cards), play each candidate card and finish the dive with a cheap cooperative greedy policy for
// every seat, and keep the card that finishes the dive most often. The same machinery rates job cards (how well do I fit this job compared
// with the others?), picks cards to pass and predictions, and decides when a ping helps the team.
// Randomness is seeded from the view itself, so the same view always gives the same decision (tests prove it with poisoned states).
(function (g) {
'use strict';
const LD = g.LD || require('./engine.js');
const AI = LD.AI = {};
if (!LD.jobClash && typeof require === 'function') require('./jobclash.js');
const D = LD.DATA, TASKS = D.tasks, KIND = LD._.KIND;
const suit = LD.suit, val = LD.val, LAN = 4;
const P = AI.params = { easy: { K: 2, noise: .22, ping: 0, dist: 99, roll: 1 }, normal: { K: 16, noise: 0, ping: 1.6, dist: 3, roll: 1 }, hard: { K: 9, noise: 0, ping: 1.2, dist: 2, roll: 1 } };
const lvl = l => P[l] || P.normal;
// ---------- seeded rng from the view ----------
function hash(V, me, extra) {
  let h = 2166136261 ^ (me + 1) * 977;
  const mix = x => { h = Math.imul(h ^ (x + 0x9e37), 16777619); };
  V.players[me].hand.forEach(mix); mix(V.tricks.length); mix(V.att); mix(V.trick ? V.trick.plays.length : 7);
  if (V.trick) V.trick.plays.forEach(p => { mix(p.c); mix(p.s); });
  V.tricks.forEach(k => mix(k.wc)); G_mix(V, mix); if (extra) mix(extra);
  return h >>> 0;
}
function G_mix(V, mix) { V.tasks.forEach(t => { mix(t.id); mix(t.owner + 3); }); mix(V.cap); }
function mkrng(seed) { let t = seed >>> 0; return () => { t = (t + 0x6D2B79F5) | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
// ---------- what I know about the other hands ----------
function belief(V, me) {
  const np = V.np, pl = V.pl, hnd = V.players[me].hand;
  const B = { me, np, mine: hnd.slice(), void: [], known: [], cnt: [], hidden: [], cons: [], helperBottoms: 0 };
  for (let s = 0; s < np; s++) { B.void.push(new Set()); B.known.push([]); B.cons.push([]); B.cnt.push(0); }
  const note = pl2 => { for (const p of pl2) { }; };
  const trickLists = V.tricks.map(k => ({ ls: k.ls, plays: k.plays })); if (V.trick && V.trick.plays.length) trickLists.push({ ls: V.trick.ls, plays: V.trick.plays });
  for (const k of trickLists) for (const p of k.plays) if (suit(p.c) !== k.ls && !V.players[p.s].helper) B.void[p.s].add(k.ls);
  const located = new Set(hnd);
  for (let s = 0; s < np; s++) {
    const p = V.players[s];
    if (s === me) continue;
    if (p.helper) {
      for (const st of p.stacks) { if (st[0] >= 0) { B.known[s].push(st[0]); located.add(st[0]); } if (st[1] !== -1) B.helperBottoms++; }
      B.cnt[s] = p.stacks.reduce((a, st) => a + (st[0] >= 0 ? 1 : 0), 0);
    } else B.cnt[s] = p.hand.length;
  }
  // own controller also plays the drone: its face-up cards are known to everybody, nothing more
  for (const pg of V.pings) { if (pg.seat === me || pl[pg.c]) continue; if (!located.has(pg.c)) { B.known[pg.seat].push(pg.c); located.add(pg.c); } }
  const mem = V.players[me].mem || {};
  if (mem.gave && !pl[mem.gave.c] && !located.has(mem.gave.c) && !V.players[mem.gave.to].helper) { B.known[mem.gave.to].push(mem.gave.c); located.add(mem.gave.c); }
  // ping constraints on what the pinger still holds of that suit
  for (const pg of V.pings) { if (pg.seat === me) continue; B.cons[pg.seat].push({ su: suit(pg.c), v: val(pg.c), k: pg.k }); }
  B.unseen = []; for (let c = 0; c < 40; c++) if (!pl[c] && !located.has(c)) B.unseen.push(c);
  // seats that need cards: count minus known located ones
  B.need = []; let helperSeat = -1;
  for (let s = 0; s < np; s++) {
    if (s === me) { B.need.push(0); continue; }
    const p = V.players[s];
    if (p.helper) { helperSeat = s; B.need.push(B.helperBottoms); continue; }
    B.need.push(Math.max(0, p.hand.length - B.known[s].length));
  }
  B.helperSeat = helperSeat; return B;
}
function allowed(B, s, c, rngPick) {
  if (B.void[s].has(suit(c))) return false;
  for (const k of B.cons[s]) {
    if (suit(c) !== k.su) continue;
    let kk = k.k; if (kk === '') kk = rngPick ? rngPick(s, k) : 'high';
    if (kk === 'high' && val(c) > k.v) return false;
    if (kk === 'low' && val(c) < k.v) return false;
    if (kk === 'only' && c !== k.c) return false;
  }
  return true;
}
function sampleHands(V, B, rng) {
  const np = B.np;
  for (let attempt = 0; attempt < 12; attempt++) {
    const murk = {}; const rp = (s, k) => { const key = s + ':' + k.su + ':' + k.v; if (murk[key] === undefined) murk[key] = rng() < .5 ? 'high' : 'low'; return murk[key]; };
    const relax = attempt >= 9;
    const seats = []; for (let s = 0; s < np; s++) if (s !== B.me && B.need[s] > 0) seats.push(s);
    const pool = B.unseen.slice(); const out = []; for (let s = 0; s < np; s++) out.push(B.known[s].slice());
    // forced cards: only one seat can hold them
    const left = {}; seats.forEach(s => { left[s] = B.need[s]; });
    const can = c => seats.filter(s => left[s] > 0 && (relax || s === B.helperSeat || allowed(B, s, c, rp)));
    // order the pool: cards with the fewest possible holders first
    const items = pool.map(c => ({ c, k: can(c).length, r: rng() })).sort((a, b) => a.k - b.k || a.r - b.r);
    let ok = true; const bag = [];
    for (const it of items) {
      const cs = can(it.c); if (!cs.length) { bag.push(it.c); continue; }
      // prefer the seat with the most room (keeps the deal even); random among those
      let best = cs[0], bw = -1; for (const s of cs) { const w = left[s] * (.6 + rng()); if (w > bw) { bw = w; best = s; } }
      out[best].push(it.c); left[best]--;
    }
    for (const c of bag) { const s = seats.find(s => left[s] > 0); if (s === undefined) { ok = false; break; } out[s].push(c); left[s]--; }
    if (ok && seats.every(s => left[s] === 0)) return out;
  }
  return null;
}
// ---------- a simulation state shaped like G (so the real rules run unchanged) ----------
function simBase(V) {
  const W = {
    v: 1, step: V.step, boss: V.boss || null, np: V.np, hn: V.hn, two: V.two, helper: V.helper, mission: V.mission, comm: V.comm, cap: V.cap, ntr: V.ntr, nolog: true, phase: 'play', att: V.att, logN: 0, evN: 0, log: [], events: [], pool: 0,
    pl: V.pl.slice(), tricks: V.tricks.slice(), pings: V.pings, firstW: V.firstW, lastCard: V.lastCard, offered: V.offered, result: null, rng: 1, seed: 1,
    tasks: V.tasks.map(t => ({ id: t.id, owner: t.owner, pn: t.pn, st: 0 })),
    players: V.players.map(p => ({ seat: p.seat, helper: p.helper, hand: [], stacks: null })), trick: null
  };
  return W;
}
function fillWorld(W, V, B, hands) {
  W.players.forEach((p, s) => {
    const vp = V.players[s];
    if (s === B.me) { p.hand = vp.hand.slice(); if (vp.helper) { p.stacks = vp.stacks.map(x => x.slice()); } return; }
    if (vp.helper) {
      // known tops + sampled bottoms
      const bots = hands[s].filter(c => !B.known[s].includes(c)); let bi = 0;
      p.stacks = vp.stacks.map(st => [st[0], st[1] !== -1 ? (bots[bi++] != null ? bots[bi - 1] : -1) : -1]);
      p.hand = []; p.stacks.forEach(st => { if (st[0] >= 0) p.hand.push(st[0]); if (st[1] >= 0) p.hand.push(st[1]); }); return;
    }
    p.hand = hands[s].slice().sort((a, b) => a - b);
  });
  // the Captain's helper in a 2-diver game when I am the Captain: I can see the face-up cards and not the others (handled above)
  W.trick = V.trick ? { n: V.trick.n, lead: V.trick.lead, turn: V.trick.turn, plays: V.trick.plays.map(p => ({ s: p.s, c: p.c })), ls: V.trick.ls, cu: V.trick.cu || '' } : null;
}
function cloneW(W) {
  return Object.assign({}, W, {
    pl: W.pl.slice(), tricks: W.tricks.slice(), tasks: W.tasks.map(t => ({ id: t.id, owner: t.owner, pn: t.pn, st: t.st })), phase: W.phase, result: null,
    players: W.players.map(p => ({ seat: p.seat, helper: p.helper, hand: p.hand.slice(), stacks: p.stacks ? p.stacks.map(s => s.slice()) : null })),
    trick: W.trick ? { n: W.trick.n, lead: W.trick.lead, turn: W.trick.turn, plays: W.trick.plays.map(p => ({ s: p.s, c: p.c })), ls: W.trick.ls, cu: W.trick.cu || '' } : null
  });
}
// ---------- soft progress of a job (0..1) and its orientation ----------
function soft(S, ti) {
  const t = S.tasks[ti], d = TASKS[t.id], o = t.owner, end = S.tricks.length >= S.ntr;
  const st = KIND[d.k](S, t, d, o, end); if (st > 0) return 1; if (st < 0) return 0;
  const W = LD._;
  const won = () => W.cardsWon(S, o);
  switch (d.k) {
    case 'cmp': { const w = W.tw(S), c = S.cap, oth = w.filter((x, i) => i !== o); let diff;
      if (d.vs === 'each' && d.op === 'more') diff = w[o] - Math.max(...oth); else if (d.vs === 'all') diff = w[o] - oth.reduce((a, b) => a + b, 0); else if (d.vs === 'each') diff = Math.min(...oth) - w[o];
      else if (d.op === 'more') diff = w[o] - w[c]; else if (d.op === 'fewer') diff = w[c] - w[o]; else diff = -Math.abs(w[o] - w[c]);
      return 1 / (1 + Math.exp(-(diff - .5) * 1.2)) * .9; }
    case 'cards': { let n = 0; for (const c of d.cs) if (W.wonBy(S, c) === o) n++; return n / d.cs.length * .9; }
    case 'valn': { const c = won().filter(x => suit(x) < 4 && val(x) === d.v).length; return d.op === 'ge' ? Math.min(1, c / d.n) * .9 : (c <= d.n ? c / d.n : 0) * .9; }
    case 'coln': { const c = won().filter(x => suit(x) === d.c).length; return d.op === 'ge' ? Math.min(1, c / d.n) * .9 : (c <= d.n ? c / Math.max(1, d.n) : 0) * .9; }
    case 'colx': { let a = 0; for (const p of d.parts) { const c = won().filter(x => suit(x) === p.c).length; a += c <= p.n ? c / p.n : 0; } return a / d.parts.length * .9; }
    case 'pos': { const need = []; for (let i = 0; i < (d.first || 0); i++) need.push(i); if (d.last) need.push(S.ntr - 1); let n = 0; for (const i of need) if (i < S.tricks.length && S.tricks[i].w === o) n++; return Math.max(.3, n / need.length) * .9; }
    case 'run': { const w = []; S.tricks.forEach((k, i) => { if (k.w === o) w.push(i); }); return Math.min(1, W.longestRun(w) / d.n) * .8 + (d.m === 'no' || d.m === 'ex' ? .1 : 0); }
    case 'ntr': case 'pred': case 'clean': case 'blind': { const n = d.k === 'pred' ? t.pn : d.k === 'blind' ? S.tasks.reduce((a, x) => a + (x.owner === o ? TASKS[x.id].d[0] : 0), 0) : d.n, w = W.tw(S)[o]; return Math.max(0, 1 - Math.abs(w - n) / Math.max(1, n)) * .8; }
    case 'allcol': { const w = won(); let n = 0; for (let s = 0; s < 4; s++) if (w.some(x => suit(x) === s)) n++; return n / 4 * .9; }
    case 'onecol': { let b = 0; for (let s = 0; s < 4; s++) { let n = 0; for (let v = 0; v < 9; v++) if (W.wonBy(S, s * 9 + v) === o) n++; b = Math.max(b, n); } return b / 9 * .9; }
    case 'subx': { const n = won().filter(x => suit(x) === LAN).length; return Math.min(1, n / Math.max(1, d.n)) * .8; }
    case 'eqcol': case 'morecol': { const w = won(), a = w.filter(x => suit(x) === d.a).length, b = w.filter(x => suit(x) === d.b).length; return Math.max(0, 1 - Math.abs(a - b) / 4) * .6 + (d.k === 'morecol' && a > b ? .3 : 0); }
    default: return .5 + .4 * S.tricks.length / S.ntr;
  }
}
const WINK = new Set(['cards', 'valn', 'coln', 'colx', 'with', 'pos', 'run', 'trick', 'wsub', 'allcol', 'onecol', 'subx', 'eqcol', 'morecol']);
function orient(S) {
  let o = 0;
  S.tasks.forEach((t, i) => { const d = TASKS[t.id]; if (KIND[d.k](S, t, d, t.owner, false) !== 0) return; if (WINK.has(d.k) && !(d.k === 'run' && d.m === 'no') && !(d.k === 'colx')) o++; else if (['avoidc', 'avoidv', 'avoidsub', 'nolead', 'skip', 'none'].includes(d.k) || (d.k === 'ntr' && d.n <= 2) || (d.k === 'cmp' && d.op === 'fewer') || (d.k === 'run' && d.m === 'no')) o--; });
  return Math.max(-1, Math.min(1, o / 3));
}
const powerOf = c => suit(c) === LAN ? 1.2 + val(c) / 8 : val(c) / 9;
// ---------- the cheap cooperative policy used for everybody inside a simulation ----------
function lowestLegal(W, s, ls, cur) {
  const p = W.players[s]; let cards = p.helper ? p.stacks.map(st => st[0]).filter(x => x >= 0) : p.hand;
  if (!cards.length) return -1;
  if (ls >= 0) { const f = cards.filter(x => suit(x) === ls); if (f.length) cards = f; }
  else if (W.mission.m12) { const ok = cards.filter(x => suit(x) !== 0 && suit(x) !== LAN); if (ok.length) cards = ok; }
  let b = cards[0], bk = 1e9;
  for (const c of cards) { const k = (suit(c) === LAN ? 100 : 0) + val(c); if (k < bk) { bk = k; b = c; } }
  return b;
}
// a dive without jobs: how much does this trick help the dive's own rule? (W.tricks already holds the trick)
function ruleU(W, T, w, cur, last) {
  const m = W.mission, np = W.np; let u = 0;
  const left = q => { const p = W.players[q]; return (p.helper ? p.stacks.map(st => st[0]) : p.hand).filter(x => x >= 0 && !cur.some(y => y.c === x)); };
  if (m.gap) {   // spread the cards of the rule: whoever has none yet wins the next one, one at a time
    const n = new Array(np).fill(0); for (const k of W.tricks) for (const p of k.plays) if (suit(p.c) < 4 && val(p.c) === m.gap.v) n[k.w]++;
    const here = cur.filter(p => suit(p.c) < 4 && val(p.c) === m.gap.v).length; if (here) u += here > 1 ? -12 : n[w] === 1 ? 5 : -5;
  }
  if (m.m12 && !last) {   // the winner leads next and needs a Tide, Kelp or Sunstar card; Coral and Lanterns are best thrown off early
    const safe = left(w).filter(x => suit(x) !== 0 && suit(x) !== LAN).length; if (!left(w).includes(-1)) u += safe ? Math.min(3, safe) : -40;
    cur.forEach((p, i) => { if (i && (suit(p.c) === 0 || suit(p.c) === LAN)) u += 1; });
  }
  if (m.m23) {   // the first winner must stay ahead: a strong hand wins trick 1 and the next ones, then the team may share
    const w0 = W.tricks[0].w, t = LD._.tw(W); let o = 0; t.forEach((x, i) => { if (i !== w0) o = Math.max(o, x); });
    if (W.tricks.length === 1) u += left(w).reduce((a, x) => a + (x >= 0 ? powerOf(x) : 0), 0); else u += Math.min(4, t[w0] - o) * 2;
  }
  if (m.m27) {   // the Sunstar 5 must be the very last card: its owner sits last in the final trick, so the next diver wins the one before
    const S5 = 3 * 9 + 4, own = W.players.findIndex(p => (p.helper ? p.stacks.some(st => st[0] === S5 || st[1] === S5) : p.hand.includes(S5)));
    if (own >= 0) { if (T.n === W.ntr - 2) u += w === LD.nxt(W, own) ? 30 : -30; const mine = cur.find(p => p.s === own); if (mine && suit(mine.c) === 3 && T.ls !== 3 && T.plays.length) u -= 2; if (!last && w !== own && suit(cur[0].c) === 3) u -= 1; }
  }
  return u;
}
function trickU(W, s, c, ori) {
  const T = W.trick, np = W.np; const cur = T.plays.map(p => ({ s: p.s, c: p.c })); cur.push({ s, c }); const ls = T.plays.length ? T.ls : suit(c);
  let turn = LD.nxt(W, s); const added = [c];
  while (cur.length < np) { const lc = lowestLegal(W, turn, ls, cur); if (lc < 0) return -99; cur.push({ s: turn, c: lc }); added.push(lc); turn = LD.nxt(W, turn); }
  const w = LD.trickWinner(cur, ls, T.cu), wc = cur.find(p => p.s === w).c;
  const k = { n: T.n, lead: T.lead, ls, plays: cur, w, wc };
  const before = W.tasks.map((t, i) => soft(W, i));
  W.tricks.push(k); const prev = []; for (const x of cur) { prev.push(W.pl[x.c]); W.pl[x.c] = 1; }
  let u = 0; const last = W.tricks.length >= W.ntr;
  W.tasks.forEach((t, i) => { const st = LD.jobStatus(W, i); if (st < 0) u -= 50; else if (st > 0 && t.st !== 1) u += 8; u += (soft(W, i) - before[i]) * 3; });
  if (LD.condBroken(W)) u -= 50;
  if (!W.tasks.length) u += ruleU(W, T, w, cur, last);
  if (W.mission.m27 && cur.some(x => x.c === 3 * 9 + 4) && !(last && cur[cur.length - 1].c === 3 * 9 + 4)) u -= 50;
  if (W.mission.m12 && T.plays.length === 0 && (suit(c) === 0 || suit(c) === LAN)) u -= 50;
  cur.forEach((x, i) => { W.pl[x.c] = prev[i]; }); W.tricks.pop();
  // spending power: keep winners when the team needs wins, dump them when it needs to avoid tricks
  u -= .15 * ori * powerOf(c) * (w === s ? 0 : 1);
  return u;
}
function cands(W, s, L, many) {
  if (L.length <= (many ? 6 : 4)) return L;
  const out = new Set(); const bySuit = {};
  for (const c of L) (bySuit[suit(c)] = bySuit[suit(c)] || []).push(c);
  for (const k in bySuit) { const a = bySuit[k].sort((x, y) => val(x) - val(y)); out.add(a[0]); out.add(a[a.length - 1]); if (many && a.length > 2) out.add(a[a.length >> 1]); }
  const T = W.trick;
  if (T && T.plays.length) { const w = LD.trickWinner(T.plays, T.ls, T.cu); const wc = T.plays.find(p => p.s === w).c; const win = L.filter(c => LD.trickWinner(T.plays.concat([{ s, c }]), T.ls, T.cu) === s).sort((a, b) => powerOf(a) - powerOf(b)); if (win.length) out.add(win[0]); }
  return [...out];
}
function greedyCard(W, s) {
  const L = LD._.playable(W, s); if (L.length === 1) return L[0];
  const ori = orient(W); let best = -1e9, bc = L[0];
  for (const c of cands(W, s, L, false)) { const u = trickU(W, s, c, ori); if (u > best) { best = u; bc = c; } }
  return bc;
}
function roll(W) {
  let guard = 0;
  while (W.phase === 'play' && guard++ < 200) { const s = W.trick.turn; const c = greedyCard(W, s); LD._.doPlay(W, s, c); }
  return W;
}
const doneFrac = W => { if (!W.tasks.length) return W.result && W.result.ok ? 1 : W.tricks.length / W.ntr; let n = 0; W.tasks.forEach((t, i) => { if (LD.jobStatus(W, i) > 0) n++; }); return n / Math.max(1, W.tasks.length); };
// ---------- sampling worlds from a view ----------
function worlds(V, me, K, extra) {
  const B = belief(V, me), rng = mkrng(hash(V, me, extra)), out = [];
  for (let k = 0; k < K; k++) { const h = sampleHands(V, B, rng); if (!h) continue; const W = simBase(V); fillWorld(W, V, B, h); out.push(W); }
  return { B, rng, W: out };
}
// ---------- playing a card ----------
function evalCards(V, me, cs, K, who, ori) {
  const wl = worlds(V, me, K, cs.length * 31).W; const res = cs.map(() => ({ ok: 0, df: 0, n: 0, u: 0 }));
  for (const W0 of wl) {
    cs.forEach((c, i) => { res[i].u += Math.max(-60, trickU(W0, who, c, ori)); const W = cloneW(W0); LD._.doPlay(W, who, c); roll(W); res[i].n++; if (W.result && W.result.ok) res[i].ok++; res[i].df += doneFrac(W); });
  }
  return res;
}
function choosePlay(V, me, level, who) {
  const L = LD._.playable(V, who);
  if (L.length === 1) return L[0];
  const lv = lvl(level), rng = mkrng(hash(V, me, 5));
  if (lv.noise && rng() < lv.noise) return L[Math.floor(rng() * L.length)];
  const cs = cands(V, who, L, level === 'hard');
  const ori = orient(V);
  const res = evalCards(V, me, cs, lv.K, who, ori);
  let best = -1e9, bc = cs[0];
  cs.forEach((c, i) => {
    const r = res[i]; const n = Math.max(1, r.n);
    const sc = r.ok / n + .08 * r.df / n + .0008 * r.u / n;
    if (sc > best) { best = sc; bc = c; }
  });
  return bc;
}
// ---------- job cards: how well do I fit a job compared with the others? ----------
function fit(V, me, ti, owner, K, base) {
  const wl = worlds(V, me, K, ti * 7 + owner + 101).W; if (!wl.length) return .3;
  let ok = 0, df = 0;
  for (const W0 of wl) {
    const W = cloneW(W0); W.tasks.forEach((t, i) => { if (i === ti) t.owner = owner; else if (base && base.includes(i) && V.tasks[i].owner >= 0) t.owner = V.tasks[i].owner; else t.owner = -9; });
    W.tasks = W.tasks.filter(t => t.owner !== -9 && t.owner !== -1 || false);
    if (!W.tasks.length) continue;
    W.phase = 'play'; W.cap = V.cap; W.trick = { n: 0, lead: V.cap, turn: V.cap, plays: [], ls: -1, cu: LD.curseAt(W, 0) }; W.tricks = []; W.pl = new Array(40).fill(0);
    roll(W); if (W.result && W.result.ok) ok++; df += doneFrac(W);
  }
  return (ok + .25 * df) / wl.length;
}
function owned(V) { return V.tasks.map((t, i) => t.owner >= 0 ? i : -1).filter(i => i >= 0); }
const RC = new Map();
function stable(V, me) { let h = 2166136261 ^ me; const mix = x => { h = Math.imul(h ^ (x + 0x9e37), 16777619); }; V.players[me].hand.forEach(mix); mix(V.att); mix(V.cap); V.tasks.forEach(t => mix(t.id)); mix(V.np); mix(V.mission.id); return h >>> 0; }
function rate(V, me, ti, level, actor) {
  const lv = lvl(level), K = Math.max(2, Math.round(lv.K * .8));
  const key = stable(V, me) + '|' + ti + '|' + actor + '|' + level; if (RC.has(key)) return RC.get(key);
  if (RC.size > 4000) RC.clear();
  const mine = fit(V, me, ti, actor, K, null);
  const others = LD.orderFrom(V, LD.nxt(V, actor)).filter(s => s !== actor && !V.players[s].helper).slice(0, 2);
  let oth = 0; for (const s of others) oth += fit(V, me, ti, s, Math.max(2, K >> 1), null); oth /= Math.max(1, others.length);
  const r = { mine, oth }; RC.set(key, r); return r;
}
function chooseAssign(V, me, level, moves) {
  const lv = lvl(level), rng = mkrng(hash(V, me, 9)), act = V.as.actor;
  const A = V.as;
  let takes = moves.filter(m => m.t === 'take');
  const find = t => moves.find(m => m.t === t);
  if (A.mode === 'vote') {
    // vote for myself when the jobs fit my hand better than an average seat; otherwise for the Captain
    const all = V.tasks.map((t, i) => i); const sc = rateAll(V, me, level);
    const f = sc.mine >= Math.max(.3, sc.oth) ? me : V.cap; return moves.find(m => m.f === f) || moves[0];
  }
  if (A.mode === 'cmd') {
    if (A.stage === 'keep') { const sc = rateAll(V, me, level); return sc.mine >= .2 && find('keep') ? find('keep') : find('offer') || find('keep'); }
    const sc = rateAll(V, me, level, true); return sc.mine >= .45 ? find('accept') : find('decline');
  }
  if (A.mode === 'vol') { const sc = rateAll(V, me, level); const forced = !find('no'); return forced || sc.mine >= .3 ? find('yes') : find('no'); }
  if (A.mode === 'hardfirst') { return takes.sort((a, b) => a.i - b.i)[0]; }
  if (!takes.length) return find('pass') || find('done') || moves[0];
  // never pair "win no tricks" with a job that needs a trick while there is another legal move
  if (A.mode === 'draft' || A.mode === 'free') { const safe = takes.filter(m => !/held|strand/.test(LD.jobClash(V, act, m.i))); if (safe.length) takes = safe; else if (find('pass') || find('done')) return find('pass') || find('done'); }
  // x1 16b: only numbers count. Aim for the tricks my hand can expect (Lanterns and high cards), less what I already hold.
  if (V.mission.blind) {
    const num = i => TASKS[V.tasks[i].id].d[0], mine = V.tasks.reduce((s, t, i) => s + (t.owner === act ? num(i) : 0), 0), P = V.players[act], cards = P.helper ? P.stacks.map(st => st[0]).filter(x => x >= 0) : P.hand;
    const str = c => suit(c) === LAN ? 1 : val(c) === 9 ? .8 : val(c) === 8 ? .55 : val(c) === 7 ? .3 : .08, est = V.ntr * cards.reduce((s, c) => s + str(c), 0) / 12 * (P.helper ? 2 : 1);
    const want = Math.max(0, Math.min(V.ntr, est)) - mine, best = takes.reduce((b, m) => Math.abs(num(m.i) - want) < Math.abs(num(b.i) - want) ? m : b, takes[0]);
    return find('pass') && num(best.i) > want + 1 ? find('pass') : best;
  }
  if (lv.noise && rng() < lv.noise * 2) return takes[Math.floor(rng() * takes.length)];
  // rate every job I may take
  let best = null, bs = -1e9; const rated = [];
  for (const m of takes) {
    const r = rate(V, me, m.i, level, act); const sc = r.mine - .55 * r.oth + .1 * r.mine; rated.push({ m, r, sc });
    if (sc > bs) { bs = sc; best = { m, r, sc }; }
  }
  if (A.mode === 'free') {
    // what was said in the briefing counts: a job I agreed to is mine, a job a team mate spoke for is his while there is another choice
    const w = i => V.tasks[i].want || {}, agreed = rated.find(x => w(x.m.i)[me] === 2); if (agreed) return agreed.m;
    const spoken = x => Object.keys(w(x.m.i)).some(q => +q !== me && (w(x.m.i)[q] === 2 || (w(x.m.i)[q] === 1 && !V.players[q].ai)));
    const open = rated.filter(x => !spoken(x)); if (!open.length && find('done')) return find('done');
    if (open.length) { rated.splice(0, rated.length, ...open); best = open.reduce((a, b) => b.sc > a.sc ? b : a); }
    // take every job where I am the better fit; otherwise finish my turn
    const good = rated.filter(x => x.r.mine >= x.r.oth - .02 && x.r.mine > .05).sort((a, b) => b.sc - a.sc);
    if (good.length) return good[0].m;
    return find('done') || best.m;
  }
  if (A.mode === 'split') { return best.m; }
  const pass = LD.draftSafe(V, act, -1) ? find('pass') : null;
  // Descent (G.share): the computer divers leave a job for every human diver who has none yet, when passing is allowed
  if (pass && V.share) { const left = V.tasks.filter(t => t.owner < 0).length, need = V.players.filter(p => !p.ai && !p.helper && !V.tasks.some(t => t.owner === p.seat)).length; if (need && left <= need) return pass; }
  if (pass && (best.r.mine < .12 || best.r.mine + .15 < best.r.oth)) return pass;
  return best.m;
}
function rateAll(V, me, level, asOwner) {
  const lv = lvl(level), K = Math.max(2, Math.round(lv.K * .8));
  const wl = worlds(V, me, K, 77).W; let ok = 0, ok2 = 0, n = 0;
  for (const W0 of wl) {
    for (const who of [me, V.cap === me ? LD.nxt(V, me) : V.cap]) {
      const W = cloneW(W0); W.tasks.forEach(t => { t.owner = who; }); W.phase = 'play'; W.trick = { n: 0, lead: V.cap, turn: V.cap, plays: [], ls: -1, cu: LD.curseAt(W, 0) }; W.tricks = []; W.pl = new Array(40).fill(0); roll(W);
      if (who === me) { ok += W.result && W.result.ok ? 1 : 0; n++; } else ok2 += W.result && W.result.ok ? 1 : 0;
    }
  }
  return { mine: ok / Math.max(1, n), oth: ok2 / Math.max(1, n) };
}
// ---------- cards to pass, predictions, distress ----------
function choosePass(V, me, level, moves) {
  const ds = LD.diverSeats(V), dir = V.pass.dir, to = ds[(((ds.indexOf(me) + dir) % ds.length) + ds.length) % ds.length];
  const mineT = V.tasks.filter(t => t.owner === me), theirT = V.tasks.filter(t => t.owner === to);
  const rel = (tasks, c) => { let s = 0; for (const t of tasks) { const d = TASKS[t.id]; if (d.k === 'cards' || d.k === 'wsub') { if ((d.cs || [d.c]).includes(c)) s += 4; } if (d.k === 'valn' && val(c) === d.v) s += 2; if (d.k === 'with' && (val(c) === d.v || val(c) === d.cp)) s += 1.5; if (d.k === 'coln' && suit(c) === d.c) s += .7; if (d.k === 'avoidv' && d.vs.includes(val(c))) s -= 2; if (d.k === 'avoidc' && d.cs.includes(suit(c))) s -= 1; } return s; };
  let best = moves[0], bs = -1e9;
  for (const m of moves) { const c = m.c; let s = rel(theirT, c) - rel(mineT, c) * 1.2 + (mineT.length ? 0 : .02 * val(c)) - .1 * powerOf(c); if (s > bs) { bs = s; best = m; } }
  return best;
}
function choosePredict(V, me, level, moves) {
  const lv = lvl(level), ti = moves[0].i, K = Math.max(2, lv.K >> 1); let best = moves[0], bs = -1;
  const wl = worlds(V, me, K, 55).W;
  for (const m of moves) {
    if (m.n > Math.ceil(V.ntr * .7)) continue; let ok = 0;
    for (const W0 of wl) { const W = cloneW(W0); W.tasks.forEach((t, i) => { t.owner = i === ti ? V.tasks[ti].owner : -9; }); W.tasks = W.tasks.filter(t => t.owner !== -9); W.tasks[0].pn = m.n; W.phase = 'play'; W.trick = { n: 0, lead: V.cap, turn: V.cap, plays: [], ls: -1, cu: LD.curseAt(W, 0) }; W.tricks = []; W.pl = new Array(40).fill(0); roll(W); if (W.result && W.result.ok) ok++; }
    const sc = ok / Math.max(1, wl.length) - .001 * Math.abs(m.n - V.ntr / 3); if (sc > bs) { bs = sc; best = m; }
  }
  return best;
}
function chooseDistress(V, me, level, moves) {
  const lv = lvl(level); const on = moves.filter(m => m.on);
  if (V.distress && V.att > 1) return moves.find(m => m.on && m.dir === 1) || moves[0];
  if (V.att >= lv.dist && on.length && !V.distress) return on[0];
  return moves.find(m => !m.on);
}
// ---------- pings ----------
function pingScore(V, me, m) {
  const c = m.c, su = suit(c), v = val(c); let s = 0;
  if (!V.tasks.length) {   // no jobs: show what the dive's rule is about
    const r = V.mission; if (r.gap && v === r.gap.v) s += 2; if (r.m27 && c === 3 * 9 + 4) s += 4; if (r.m12 && su !== 0 && m.k !== 'low') s += 1; if (r.m23 && m.k === 'high' && v >= 8) s += 1.4;
  }
  for (const t of V.tasks) {
    const d = TASKS[t.id], mineT = t.owner === me;
    if ((d.k === 'cards' && d.cs.includes(c)) || (d.k === 'wsub' && d.c === c)) s += mineT ? 1 : 3;
    if (d.k === 'valn' && d.v === v) s += mineT ? 1 : 1.6;
    if (d.k === 'with' && (d.v === v || d.cp === v)) s += .8;
    if (d.k === 'coln' && d.c === su) s += .5;
    if (d.k === 'avoidv' && d.vs.includes(v)) s += mineT ? 1.2 : 1;
    if ((d.k === 'cards' || d.k === 'wsub') && !mineT && (d.cs || [d.c]).some(x => suit(x) === su)) s += .6;
  }
  if (m.k === 'high' && v >= 8) s += .5; if (m.k === 'only') s += .35; if (m.k === 'low' && v <= 2) s += .3;
  const cnt = V.players[me].hand.filter(x => suit(x) === su).length; s += .08 * cnt;
  return s;
}
function choosePing(V, me, level, moves) {
  const lv = lvl(level); if (!lv.ping) return null;
  const pings = moves.filter(m => m.t === 'ping'); if (!pings.length) return null;
  if (V.phase === 'play' && V.tricks.length > 0 && V.comm !== 'narc') { /* later pings only when strongly useful */ }
  let best = null, bs = -1; for (const m of pings) { const s = pingScore(V, me, m); if (s > bs) { bs = s; best = m; } }
  const thr = V.tricks.length ? lv.ping + .8 : lv.ping;
  return bs >= thr ? best : null;
}
// ---------- the public interface ----------
const cache = new WeakMap();
function choose(G, seat, level) {
  level = level || (G.players[seat] && G.players[seat].ai) || 'normal';
  const mv = LD.moves(G, seat); if (!mv.length) return null;
  const V = LD.stripView(G, seat);
  switch (G.phase) {
    case 'assign': return chooseAssign(V, seat, level, mv);
    case 'distress': return chooseDistress(V, seat, level, mv);
    case 'pass': return choosePass(V, seat, level, mv);
    case 'predict': return choosePredict(V, seat, level, mv);
    case 'signal': { const pm = choosePing(V, seat, level, mv); return pm || mv.find(m => m.t === 'nosig'); }
    case 'play': {
      const plays = mv.filter(m => m.t === 'play'); if (!plays.length) return null;
      const who = G.trick.turn;
      const pm = G.trick.plays.length === 0 && G.comm !== 'none' ? choosePing(V, seat, level, mv) : null;
      if (pm && pm.t === 'ping' && LD.canPing(G, seat)) return pm;
      const c = choosePlay(V, seat, level, who);
      return plays.find(m => m.c === c) || plays[0];
    }
  }
  return mv[0];
}
// open briefing: every computer diver says once which job it would like and which one it would rather not have (never a word about cards)
const talkDue = G => LD.talking(G) && !G.as.talked && G.players.some(p => p.ai && !p.helper);
function talk(G) {
  const evs = []; G.as.talked = 1;
  for (const p of G.players) {
    if (!p.ai || p.helper) continue; const V = LD.stripView(G, p.seat);
    const r = G.tasks.map((t, i) => i).filter(i => LD.canTake(G, p.seat, i)).map(i => { const x = rate(V, p.seat, i, p.ai, p.seat); return { i, mine: x.mine, sc: x.mine - .55 * x.oth }; }).sort((a, b) => b.sc - a.sc);
    if (!r.length) continue; const lo = r[r.length - 1];
    if (r[0].mine > .05) { LD.apply(G, p.seat, { t: 'wish', i: r[0].i, w: 1 }); evs.push(...G.events); }
    if (r.length > 1 && lo.mine < .5) { LD.apply(G, p.seat, { t: 'wish', i: lo.i, w: -1 }); evs.push(...G.events); }
  }
  G.events = evs;
}
// a team mate asks: "could you take this job?" The answer is 2 (agreed) or -1 (rather not)
function answer(G, seat, i) { const V = LD.stripView(G, seat), x = rate(V, seat, i, G.players[seat].ai || 'normal', seat); return x.mine >= .3 || x.mine >= x.oth - .05 ? 2 : -1; }
// a ping an AI seat wants to make right now, between tricks (null = none). The driver calls this for every AI seat before the leader plays.
function pingChoice(G, seat, level) {
  level = level || (G.players[seat] && G.players[seat].ai) || 'normal';
  if (G.phase !== 'play' || G.trick.plays.length) return null;
  if (!LD.canPing(G, seat)) return null;
  let c = cache.get(G); if (!c) { c = {}; cache.set(G, c); }
  const key = G.att + ':' + G.tricks.length + ':' + seat; if (key in c) return c[key];
  const V = LD.stripView(G, seat); const mv = LD.pingMoves(G, seat);
  const m = choosePing(V, seat, level, mv); c[key] = m; return m;
}
// one step for every computer seat that is pending; returns true when something happened
function step(G) {
  if (G.phase === 'over') return false;
  if (talkDue(G)) { talk(G); return true; }
  if (G.phase === 'play' && G.trick.plays.length === 0) {
    for (const p of G.players) { if (!p.ai || p.helper) continue; const m = pingChoice(G, p.seat); if (m) { const r = LD.apply(G, p.seat, m); const cc = cache.get(G); if (cc) cc[G.att + ':' + G.tricks.length + ':' + p.seat] = null; if (r.ok) return true; } }
  }
  for (const s of LD.pending(G)) {
    const p = G.players[s]; if (!p.ai) continue;
    const m = choose(G, s); if (!m) continue; const r = LD.apply(G, s, m); if (!r.ok) throw new Error('illegal AI move ' + JSON.stringify(m) + ' ' + r.error);
    return true;
  }
  return false;
}
// a short reason for a card: used by the hint button. Every sampled world finishes the current trick (the others play greedily),
// so there is always a likely winner, and the jobs that trick finishes or breaks are named. Never empty.
function why(G, seat, card) {
  const V = LD.stripView(G, seat); const wl = worlds(V, seat, 6, 3).W; const lines = { w: {} }; const who = G.trick.turn; const n0 = V.tricks.length;
  for (const W0 of wl) {
    const W = cloneW(W0); const before = W.tasks.map((t, i) => LD.jobStatus(W, i));
    LD._.doPlay(W, who, card); let g = 0;
    while (W.phase === 'play' && W.tricks.length === n0 && g++ < 12) { const s = W.trick.turn; LD._.doPlay(W, s, greedyCard(W, s)); }
    const k = W.tricks[n0]; if (k) lines.w[k.w] = (lines.w[k.w] || 0) + 1;
    W.tasks.forEach((t, i) => { const st = LD.jobStatus(W, i); if (st > 0 && before[i] <= 0) lines['d' + i] = (lines['d' + i] || 0) + 1; if (st < 0 && before[i] >= 0) lines['f' + i] = (lines['f' + i] || 0) + 1; });
  }
  const out = []; const n = Math.max(1, wl.length), nm = s => +s === seat ? 'you' : G.players[s].name;
  const jt = i => '“' + TASKS[G.tasks[i].id].t.replace(/\.$/, '') + '”';
  const wk = Object.keys(lines.w).sort((a, b) => lines.w[b] - lines.w[a])[0];
  for (const k in lines) if (k[0] === 'd' && lines[k] >= n / 2) out.push('it finishes ' + jt(+k.slice(1)));
  for (const k in lines) if (k[0] === 'f' && lines[k] >= n / 3) out.push('careful, it may break ' + jt(+k.slice(1)));
  if (wk != null) {
    const sure = lines.w[wk] >= n * .8 ? '' : 'probably ';
    const open = G.tasks.map((t, i) => i).filter(i => G.tasks[i].owner >= 0 && LD.ctl(G, G.tasks[i].owner) === LD.ctl(G, +wk) && LD.jobStatus(G, i) === 0);
    let s = (+wk === seat ? 'You ' + sure + 'win this trick' : nm(wk) + ' ' + sure + 'wins this trick');
    if (!out.length) {
      const mine = G.players[seat].hand.filter(c => suit(c) === suit(card)).map(val);
      if (+wk !== seat && open.length) s += ' (' + nm(wk) + ' still needs ' + jt(open[0]) + ')';
      else if (+wk !== seat) s += (mine.length > 1 && val(card) === Math.min(...mine) ? '; you give away your lowest ' + D.suits[suit(card)].name + ' and keep the strong cards' : '; nothing you need is in it');
      else if (!G.tasks.length) s += '; the dive rule still holds';
      else s += (G.tasks.some((t, i) => t.owner >= 0 && LD.ctl(G, t.owner) === seat && LD.jobStatus(G, i) === 0) ? ' and lead the next one' : '; it is safe for every job');
    }
    out.unshift(s);
  }
  if (!out.length) out.push('The safest card the team found');
  const t = out.join('; '); return t.charAt(0).toUpperCase() + t.slice(1) + '.';
}
// Does EVERY card the diver may play now break one of his or her own jobs (or the dive's rule)? Played out on sampled worlds (the fair view):
// only when it breaks in all of them for all legal cards. Returns { job: index | -1 for the dive rule } or null. Used for the prompt line.
function allBreak(G, seat) {
  if (G.phase !== 'play' || !G.trick) return null;
  const turn = G.trick.turn, V = LD.stripView(G, seat), cards = LD._.playable(G, turn); if (!cards.length) return null;
  const mine = G.tasks.map((t, i) => t.owner >= 0 && LD.ctl(G, t.owner) === seat ? i : -1).filter(i => i >= 0); if (!mine.length) return null;
  const wl = worlds(V, seat, 6, 11).W; if (wl.length < 3) return null; let common = null; const n0 = V.tricks.length;
  for (const c of cards) for (const W0 of wl) {
    const W = cloneW(W0); LD._.doPlay(W, turn, c); let g = 0;
    while (W.phase === 'play' && W.tricks.length === n0 && g++ < 12) { const s = W.trick.turn; LD._.doPlay(W, s, greedyCard(W, s)); }
    const br = new Set(); mine.forEach(i => { if (LD.jobStatus(W, i) < 0) br.add(i); }); if (!br.size && W.phase === 'over' && W.result && !W.result.ok && !W.tasks.some((t, i) => LD.jobStatus(W, i) < 0)) br.add(-1);
    common = common ? new Set([...common].filter(x => br.has(x))) : br; if (!common.size) return null;
  }
  return common && common.size ? { job: [...common][0] } : null;
}
Object.assign(AI, { talkDue, answer, allBreak, choose, step, pingChoice, why, belief, sampleHands, hash, mkrng, soft, worlds, simBase, fillWorld, cloneW, roll, rate, rateAll, fit, greedyCard });
if (typeof module === 'object' && module.exports) module.exports = AI;
})(typeof globalThis !== 'undefined' ? globalThis : this);
