// ===================== Cauldron Fair computer players =====================
// CF.AI.choose(G, seat, level?) -> a legal move for that seat (level: 'easy' | 'normal' | 'hard', default the seat's own level).
// The AI reads only what its seat may know: its own bag CONTENTS (never the order), the pots, scores and the shop. It works on a stripped
// copy of the state in the online tests (net-strip-test.js) and must give a legal move there too.
//   Brewing: expectimax over the kinds of chips still in the bag (depth 0 = random-ish, 1 = normal, 3 = hard) with a value function in
//   "victory-point equivalents": space VP, coins, rubies, the bonus-die chance and the end-of-brew chip powers; flask use is part of the search.
//   Shopping: a per-book-set table of how good each colour is by round (STRAT), with diminishing returns for colours already owned;
//   on hard the best few options are then re-ranked by simulating a whole brew with the new bag (Monte Carlo, common random numbers).
(function (g) {
'use strict';
const CF = g.CF = g.CF || {};
const D = CF.DATA || (typeof require === 'function' ? require('./data.js') : null);
const E = CF;
const AI = CF.AI = { params: {} };
const SPOON = D.SPOON, LASTC = D.LAST_CHIP;
const CW = [0.55, 0.52, 0.48, 0.44, 0.40, 0.35, 0.30, 0.25, 0.20];
const RW = [1.2, 1.15, 1.1, 1.05, 1.0, 0.9, 0.8, 0.65, 0.5];
const DW = [3.0, 2.7, 2.4, 2.1, 1.8, 1.5, 1.1, 0.7, 0];
const OW = [1.6, 1.45, 1.3, 1.15, 1.0, 0.8, 0.6, 0.35, 0];
const FV = [1.4, 1.4, 1.4, 1.4, 1.3, 1.2, 1.0, 0.5, 0];                       // what a full flask is worth to keep
const OPP_MEAN = [9, 11, 13, 15, 18, 21, 26, 31, 36];                           // coin number the best opponent tends to reach
const ck = c => c.c + c.v;
const lerp = (arr, x) => { x = Math.max(0, Math.min(arr.length - 1, x)); const i = Math.floor(x), f = x - i; return i + 1 < arr.length ? arr[i] * (1 - f) + arr[i + 1] * f : arr[i]; };
const ecoins = c => c <= 24 ? c : 24 + (c - 24) * 0.5;
function ncdf(z) { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
function rngOf(G, seat) { let s = (G.round * 7919 + seat * 104729 + G.logN * 31 + 17) | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- a light copy of a seat's brew, used for lookahead ----------
function mkSim(G, p) {
  const cnt = {}; let n = 0; for (const c of p.bag) { if (!c || !c.c) continue; cnt[ck(c)] = (cnt[ck(c)] || 0) + 1; n++; }
  const counts = {}; for (const k of Object.keys(cnt).sort()) counts[k] = cnt[k];   // canonical key order: the bag's ORDER must never matter
  return { G, seat: p.seat, pot: p.pot.map(c => c.as || c.o ? { c: c.c, v: c.v, pos: c.pos, as: c.as, o: c.o } : { c: c.c, v: c.v, pos: c.pos }), f: Object.assign({}, p.f), rat: p.rat, droplet: p.droplet, rubies: p.rubies, ws: CF.whiteSum(p) + (p.aside || []).concat(p.open || []).reduce((a, c) => a + (c.c === 'W' ? c.v : 0), 0), lim: CF.limitOf(G, p), start: CF.startPos(p), counts, n, flask: p.flask, boom: p.boom, prot: p.prot, safe: p.f.safe || 0,
    vpG: 0, ruG: 0, sideMove: 0, extra: 0, round: G.round };
}
function cloneSim(S) { return Object.assign({}, S, { pot: S.pot.slice(), f: Object.assign({}, S.f), counts: Object.assign({}, S.counts) }); }
function lastPosS(S) { return S.pot.length ? S.pot[S.pot.length - 1].pos : S.start; }
function drawSim(S, key) {                 // draw a chip of `key` out of the bag counts and place it
  const T = cloneSim(S), G = S.G; T.counts[key]--; T.n--; if (T.counts[key] === 0) delete T.counts[key];
  const c = key[0], as = c === 'T' && CF.effOf(G, 'T') === 't2' ? CF.copyOf(T) : null, v = as ? +as.slice(1) : +key.slice(1), eff = as && as[0] === 'O' ? 'none' : CF.effOf(G, as ? as[0] : c), prev = T.pot[T.pot.length - 1] || null, covered = T.safe > 0;
  const chip = as ? { c, v: 1, as } : { c, v }; if (G.opts.aunts && prev && prev.pos >= LASTC) { chip.pos = LASTC; chip.o = 1; T.pot.push(chip); T.lastWhite = c === 'W'; if (c === 'W') { T.ws += v; if (T.ws > CF.limitOf(G, { pot: T.pot })) { T.boom = true; T.prot = covered; } } return T; }
  if (T.safe > 0) T.safe--;
  if (c === 'R' && eff === 'r2') { T.sideMove += v; T.sideChips = (T.sideChips || 0) + 1; return T; }
  const fake = { pot: T.pot, f: T.f, rat: T.rat, droplet: T.droplet }; let mv = CF.moveOf(G, fake, chip); T.f.dbl = false;
  if (eff === 'y5') mv += avgChip(T); else if (eff === 'y6' && T.rubies > 0 && leaps(S.round - 1)) { mv += 3; T.rubies--; T.ruG--; }
  chip.pos = Math.min(LASTC, lastPosS(T) + mv + T.extra); T.extra = 0; T.pot.push(chip);
  if (c === 'W') { T.ws += v; T.f.whites = (T.f.whites || 0) + 1; T.lastWhite = true; if (T.ws > CF.limitOf(G, { pot: T.pot })) { T.boom = true; T.prot = covered; } return T; }
  T.lastWhite = false;
  if (c === 'O') return T;
  if (eff === 'y2') T.f.dbl = true;
  else if (eff === 'y1') { if (prev && prev.c === 'W') { const i = T.pot.length - 2; const w = T.pot.splice(i, 1)[0]; T.ws -= w.v; const k = 'W' + w.v; T.counts[k] = (T.counts[k] || 0) + 1; T.n++; } }
  else if (eff === 'b1') { T.extra += [0, 0.9, 2.0, 2.8, 3.4][Math.min(4, v)] * (T.n > 0 ? 1 : 0); }
  else if (eff === 'b2') T.safe = Math.max(T.safe, v);
  else if (eff === 'b3') { if (D.RUBY[chip.pos]) T.ruG++; }
  else if (eff === 'b4') { if (D.RUBY[chip.pos]) T.vpG += v; }
  else if (eff === 'b5') { if (T.pot.filter(x => x.c === 'O').length >= v) T.vpG += v; }
  else if (eff === 'b6') T.ruG += T.pot.slice(0, -1).slice(-v).filter(x => x.c === 'W' && x.v === 1).length;
  else if (eff === 'r6') T.extra += T.n > 0 ? avgChip(T) * 0.8 : 0;
  return T;
}
function avgChip(S) { let t = 0; for (const k in S.counts) t += S.counts[k] * +k.slice(1); return S.n > 0 ? t / S.n : 0; }
const leaps = r => 3 * (CW[r] + 0.25) > RW[r];     // is a ruby for 3 spaces worth it on this day
function powerValue(S, space, pos) {
  const G = S.G, r = S.round - 1; let val = 0; const last2 = S.pot.slice(-2);
  const gs = last2.filter(c => CF.cOf(c) === 'G'), ng = gs.length, ge = D.BOOKS.G[G.sets.G].eff;
  if (ng) { if (ge === 'g1') val += ng * RW[r]; else if (ge === 'g2') val += ng * 0.8; else if (ge === 'g6') val += ng * (3 + 2 * RW[r] + DW[r] + OW[r]) / 6; else if (ge === 'g5') val += r < 8 ? 0.6 * gs.reduce((a, c) => Math.max(a, CF.vOf(c)), 0) : 0; else if (ge === 'g4') val += ng * Math.max(0, DW[r] - 2 * RW[r]) * 0.5; }
  if (ge === 'g3' && S.ws === 7) { const s = S.pot.filter(c => c.c === 'G').reduce((a, c) => a + c.v, 0); val += s * (CW[r] + 0.25) * 0.9; }
  const np = CF.pcount(S.pot, 'P'), pe = D.BOOKS.P[G.sets.P].eff;
  if (np) {
    if (pe === 'p1') val += np === 1 ? 1 : np === 2 ? 1 + RW[r] : 2 + DW[r];
    else if (pe === 'p2') val += np === 1 ? 1 + RW[r] + 0.6 : np === 2 ? 3 + DW[r] + 2.2 : 6 + RW[r] + 2 * DW[r] + 3.2;
    else if (pe === 'p3') { for (const c of S.pot) if (c.c === 'P') { const n = D.COINS[c.pos]; val += n >= 30 ? 3 : n >= 20 ? 2 : n >= 10 ? 1 : 0; } }
    else if (pe === 'p4') val += 0.9 * Math.min(np, 3);
    else if (pe === 'p5') val += S.pot.reduce((a, c) => a + (CF.cOf(c) === 'P' && !c.o ? D.VP[Math.round(c.pos)] : 0), 0) * CW[r] * 0.8;
    else if (pe === 'p6') S.pot.forEach((c, i) => { if (CF.cOf(c) === 'P' && S.pot[i + 1]) val += S.pot[i + 1].v; });
  }
  const nk = S.pot.filter(c => c.c === 'K').length; if (nk) val += (G.np === 2 ? 0.55 : 0.5) * (DW[r] * 0.5 + RW[r] * 0.3) * Math.min(nk, 2);
  const fc = G.fcard; const rub = D.RUBY[Math.round(space)] ? 1 : 0;
  if (fc === 'whiteluck' && !S.boom && last2.length && last2[last2.length - 1].c === 'W') val += last2[last2.length - 1].v;
  if (fc === 'lucky7' && S.ws === 7) val += DW[r]; if (fc === 'glint' && rub) val += 2; if (fc === 'spark' && rub) val += RW[r];
  return val;
}
function valueStop(S) {
  const r = S.round - 1; let pos = lastPosS(S) + S.sideMove + S.extra;
  const G = S.G;
  if (G.sets.G === 3 && S.ws === 7) { pos += S.pot.filter(c => c.c === 'G').reduce((a, c) => a + c.v, 0); }
  pos = Math.min(LASTC, pos); const space = Math.min(pos + 1, SPOON);
  const coins = lerp(D.COINS, space), vp = lerp(D.VP, space), ruby = D.RUBY[Math.min(SPOON, Math.round(space))] ? 1 : 0;
  const cw = CW[r], rw = RW[r];
  const coinV = S.round === 9 ? coins / 5 : ecoins(coins) * cw;
  const pw = powerValue(S, space, pos) + S.vpG + S.ruG * rw;
  if (S.boom && !S.prot) return Math.max(vp, coinV) + ruby * rw + pw * 0.9;
  const pd = S.boom ? 0 : (S.round === 9 ? 0.5 : ncdf((coins - (OPP_MEAN[r] + (G.np - 2) * 1.5)) / 5.5));
  const dieV = pd * (1 + 2 + 2 * rw + DW[r] + OW[r]) / 6;
  return vp + coinV + ruby * rw + dieV + pw + (G.opts.aunts ? Math.floor(CF.bowlSum(S) / 2) : 0);
}
// value of the best play from here (stop, or keep drawing `depth` more levels)
function best(S, depth) {
  const vs = valueStop(S); if (S.boom || depth <= 0 || S.n <= 0) return { v: vs, draw: false, vs, vd: vs - 1 };
  let vd = 0;
  for (const k in S.counts) {
    const pr = S.counts[k] / S.n; let T = drawSim(S, k); let tv;
    if (T.boom) tv = valueStop(T);
    else {
      tv = best(T, depth - 1).v;
      if (S.flask && T.lastWhite && depth >= 2) { const U = cloneSim(T); const w = U.pot.pop(); U.ws -= w.v; U.counts['W' + w.v] = (U.counts['W' + w.v] || 0) + 1; U.n++; U.flask = false; U.lastWhite = false; const uv = best(U, depth - 1).v - FV[S.round - 1]; if (uv > tv) tv = uv; }
    }
    vd += pr * tv;
  }
  return { v: Math.max(vs, vd), draw: vd > vs, vs, vd };
}
// level table (tests may add their own keys): depth = brew lookahead, margin = how much better drawing must look, shop = shop method, base = shop table level
AI.levels = { easy: { depth: 0, margin: 0, shop: 'easy', base: 'easy', simple: true, noise: 0.25 }, normal: { depth: 1, margin: -0.3, shop: 'normal', base: 'normal' }, hard: { depth: 3, margin: -0.2, shop: 'hard', base: 'normal' }, deep: { depth: 3, margin: -0.2, shop: 'normal', base: 'normal' } };   // deep: brews like hard, shops like normal; for the journey, as strong against a beginner and ten times as fast

// ---------- shop ----------
// How good is each colour by book set (1 = average). Timing: purple late, 4-chips later, 1-chips early.
const STRAT = {
  1: { O: 0.8, G: 1.0, B: 1.25, R: 1.0, Y: 1.45, P: 1.1, K: 0.8 },
  2: { O: 0.8, G: 0.9, B: 1.25, R: 1.1, Y: 1.2, P: 1.2, K: 0.8 },
  3: { O: 0.8, G: 1.0, B: 1.05, R: 1.15, Y: 1.5, P: 1.25, K: 0.8 },
  4: { O: 0.8, G: 1.05, B: 1.15, R: 1.2, Y: 1.2, P: 1.0, K: 0.8 },
  5: { G: 1.0, B: 0.8, R: 1.15, Y: 1.1, P: 1.1, K: 1.0 },
  6: { G: 1.1, B: 1.1, R: 1.05, Y: 1.35, P: 0.9, K: 0.9 }
};
const STRAT_T = { t1: 1.0, t2: 1.1, t3: 0.9, t4: 1.0, t5: 0.9, t6: 1.35 };
function stratOf(G, c) { if (c === 'T') return STRAT_T[CF.effOf(G, 'T')]; const set = c === 'O' ? 1 : c === 'K' ? G.sets.K || 1 : G.sets[c]; return STRAT[set][c]; }
function timing(c, v, round) {
  let t = 1;
  if (v >= 4) t *= round <= 2 ? 0.7 : round <= 4 ? 1.0 : 1.2; else if (v === 2) t *= round <= 1 ? 1 : 1.1; else t *= round >= 7 ? 0.6 : 1;
  if (c === 'P') t *= round <= 4 ? 0.75 : round >= 8 ? 0.7 : 1.1;
  if (c === 'O' && v === 1) t *= round <= 2 ? 1.15 : round >= 6 ? 0.6 : 0.9;
  if (c === 'K') t *= G_NP > 2 ? 1.0 : 0.9;
  return t;
}
let G_NP = 3;
// the style of the graded player being decided right now (set by choose, restored after it); null = none
let STY = null;
function chipUtil(G, p, key, level) {
  const c = key[0], v = +key.slice(1);
  if (c === 'W') return -3 * v;
  const pr = CF.price(G, c, v);
  let u = pr * (level === 'easy' ? 1 : stratOf(G, c) * timing(c, v, G.round));
  if (level !== 'easy') {
    const own = p.bag.filter(x => x && x.c === c).length + p.newChips.filter(x => x.c === c).length;
    u *= 1 / (1 + 0.28 * own); if (v === 6) u *= 1.35;
    // too many whites in the bag: movers / safe chips are worth more
    const whites = p.bag.filter(x => x && x.c === 'W').reduce((a, x) => a + x.v, 0);
    if (c !== 'W' && whites >= 14) u *= 1.1;
    if (G.round >= 8 && v < 4 && c !== 'P') u *= 0.8;
  }
  if (STY && STY.fav === c) u *= 1.35;
  return u;
}
function shopChoice(G, p, coins, level, rnd, weak) {
  G_NP = G.np;
  const opts = CF.buyOptions(G, p, coins).filter(o => o.length);
  if (!opts.length) return [];
  if (weak) return rnd() < 0.45 ? [] : opts[Math.floor(rnd() * opts.length)];
  const sc = o => o.reduce((a, k) => a + chipUtil(G, p, k, level), 0);
  let scored = opts.map(o => ({ o, s: sc(o) })).sort((a, b) => b.s - a.s);
  if (level === 'easy') { const top = scored.slice(0, 4); const pick = top[Math.floor(rnd() * top.length)]; return rnd() < 0.15 ? [] : pick.o; }
  if (level === 'normal') return scored[0].o;
  // hard: re-rank the best few by simulating whole brews with the new bag
  const cand = scored.slice(0, 7).map(x => x.o);
  const bagNow = p.bag.filter(x => x && x.c).sort((a, b) => ck(a) < ck(b) ? -1 : ck(a) > ck(b) ? 1 : 0).concat(p.newChips).concat(p.pot.map(c => ({ c: c.c, v: c.v })));
  const base = bagNow.map(ck);
  let bestO = cand[0], bestV = -1e9; const sims = 70;
  const seeds = []; for (let i = 0; i < sims; i++) seeds.push(Math.floor(rnd() * 1e9));
  for (const o of cand) {
    const keys = base.concat(o); let tot = 0;
    for (let i = 0; i < sims; i++) tot += rollout(G, p, keys, seeds[i]);
    const v = tot / sims + 0.04 * sc(o) * 0.1; if (v > bestV) { bestV = v; bestO = o; }
  }
  return bestO;
}
// one simulated brew with a bag of chip keys, greedy one-step stopping rule on the contents; returns the value of where it ends
function rollout(G, p, keys, seed, rd) {
  let s = seed | 0; const rr = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const arr = keys.slice(); for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rr() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
  const counts = {}; for (const k of arr) counts[k] = (counts[k] || 0) + 1;
  let S = { G, seat: p.seat, pot: [], f: { dbl: false, safe: 0, whites: 0 }, ws: 0, lim: CF.limitOf(G, { pot: [], f: {} }), start: Math.min(LASTC, p.droplet + (G.round >= 2 ? 0 : 0)), counts, n: arr.length, flask: false, boom: false, prot: false, safe: 0, vpG: 0, ruG: 0, sideMove: 0, extra: 0, round: rd || Math.min(9, G.round + 1) };
  S.start = p.droplet; S.rat = 0; S.droplet = p.droplet; S.rubies = p.rubies; let i = arr.length;
  while (i > 0 && !S.boom) {
    const b = best(S, 1); if (!b.draw && S.pot.length > 0) break;
    const k = arr[--i]; S = drawSim(S, k);
  }
  return valueStop(S);
}

// the test tubes: what the next k steps there pay (a chip counts from the next day on), and the better home for n droplet steps
function tubeVal(G, p, k) {
  if (G.opts.rack) return rackVal(G, p, k);
  let v = 0; const r = G.round - 1, last = G.round === CF.lastOf(G);
  for (let i = p.tube + 1; i <= p.tube + k; i++) { const t = D.TUBES[i]; v += t === 'ruby' ? RW[r] : t.slice(0, 2) === 'vp' ? +t[2] : last && G.phase !== 'prep' ? 0 : chipUtil(G, p, t, 'normal') / 7.5; v += r < 8 ? TUBE_AHEAD : 0; }   // each step also brings the richer glasses nearer
  return v;
}
// the rack: k steps of the way to the glass this maker can still reach, with the chips the bag will hold at the end
AI.RACK = { chips: 4.5, steps: 1.3, w: 1.9, left: 5 };
function rackVal(G, p, k) {
  const days = Math.max(0, CF.lastOf(G) - G.round), all = p.bag.concat(p.pot, p.hold, p.newChips, p.side).reduce((a, c) => a + (c && c.v || 0), 0) + AI.RACK.chips * days, v = i => G.opts.rackShop ? days * AI.RACK.left / D.RACK2[i] : all / D.RACK[i];
  const end = Math.min(12, p.tube + Math.max(k, Math.round(AI.RACK.steps * days))); return end > p.tube ? AI.RACK.w * k * (v(end) - v(p.tube)) / (end - p.tube) : 0;
}
AI.TUBE_AHEAD = 0.8; let TUBE_AHEAD = AI.TUBE_AHEAD; AI.setTubeAhead = x => { TUBE_AHEAD = x; };
function stepVal(G, p) { const r = G.round - 1; return (G.opts.tubes || G.opts.rack) && p.tube < D.TUBES.length - 1 ? Math.max(DW[r], tubeVal(G, p, 1)) : DW[r]; }

// ---------- the choosing ----------
function sigOf(m) { const o = {}; for (const k of Object.keys(m)) if (k !== 'label') o[k] = m[k]; return JSON.stringify(o); }
function pickMove(G, seat, want) {
  const legal = CF.moves(G, seat); if (!legal.length) return null;
  if (want) { const w = sigOf(want); const f = legal.find(m => sigOf(m) === w); if (f) return f; }
  return null;
}
function chipVal(G, p, key, level) { const c = key[0], v = +key.slice(1); return chipUtil(G, p, key, level === 'easy' ? 'easy' : 'normal') / 7.5; }   // rough VP-equivalent of owning one more chip
// graded level "s<skill>:<style>": skill 0-50 weak..easy, 50-100 easy..normal, 100-150 normal..deep; the better one with the band position
const STYLES = { odo: { shift: 0.12, fav: 'Y' }, wynne: { shift: -0.08, fav: 'G' }, tamsin: { shift: 0, fav: 'B' }, mirabel: { shift: 0.16, fav: 'R' }, vesper: { shift: 0, fav: '' }, hask: { shift: -0.04, fav: 'O' }, rat: { shift: 0.05, fav: 'O' }, duke: { shift: -0.06, fav: 'P' } };
const clamp01 = x => Math.max(0, Math.min(1, x));
function gradeOf(skill, u) {
  if (skill <= 50) return clamp01(skill / 50) > u ? { level: 'easy' } : { level: 'easy', weak: true };
  if (skill <= 100) return { level: (skill - 50) / 50 > u ? 'normal' : 'easy' };
  return { level: clamp01((skill - 100) / 50) > u ? 'deep' : 'normal' };
}
function styleOf(name) { return name && Object.prototype.hasOwnProperty.call(STYLES, name) ? STYLES[name] : null; }
function choose(G, seat, level) {
  level = level || G.players[seat].ai || 'normal';
  const gr = /^s(\d+(?:\.\d+)?)(?::(.*))?$/.exec(level);
  if (!gr) return decide(G, seat, level, null);
  const rnd = rngOf(G, seat), g = gradeOf(+gr[1], rnd()), style = styleOf(gr[2]), prev = STY;
  STY = style;
  try { return decide(G, seat, g.level, { rnd, weak: !!g.weak, style }); } finally { STY = prev; }
}
function decide(G, seat, level, o) {
  const p = G.players[seat]; level = level || p.ai || 'normal'; const LV = AI.levels[level] || AI.levels.normal; const depth = LV.depth;
  const rnd = (o && o.rnd) || rngOf(G, seat), weak = !!(o && o.weak), style = o && o.style; G_NP = G.np; const easy = !!LV.simple;
  const legal = CF.moves(G, seat); if (!legal.length) return null;
  const by = t => legal.filter(m => m.t === t);
  const done = m => pickMove(G, seat, m) || legal[0];
  const r = G.round - 1;
  // ---- brewing
  if (G.phase === 'brew' && p.st === 'draw' && !p.q) {
    const S = mkSim(G, p);
    // rat stone: always the full distance (more is never worse), nothing to choose
    const draw = by('draw')[0], stop = by('stop')[0], flask = by('flask')[0], froth = by('froth')[0], restart = by('restart')[0];
    const opn = by('open'); if (opn.length && draw && (easy ? rnd() < 0.5 : E.risk(G, seat).pBoom < 0.12)) return draw;
    if (opn.length) return opn.reduce((a, m) => { const v = x => { const c = p.open.find(y => y.i === x.i); return c.v + (c.c === 'O' ? 0.5 : 0); }; return v(m) > v(a) ? m : a; });   // draw while it is safe, then the open chips, best first
    const lay = by('aside').find(m => p.aside.some(c => c.i === m.i && c.c !== 'W')); if (lay) return lay;
    if (!stop && draw) return draw;
    if (!draw && stop) return stop;
    if (restart && !easy) { const cur = best(S, depth).v; const base = baselineValue(G, p); if (cur < base - 0.6) return restart; }
    if (flask && depth >= 1) {
      const U = cloneSim(S); const w = U.pot.pop(); U.ws -= w.v; U.counts['W' + w.v] = (U.counts['W' + w.v] || 0) + 1; U.n++; U.flask = false;
      const vNow = best(S, depth).v, vFl = best(U, depth).v - FV[r];
      if (vFl > vNow + 0.05) return flask;
    } else if (flask && depth === 0) { if (S.ws >= 6 && rnd() < 0.8) return flask; }
    const kind = by('kindback')[0];
    if (kind) { const U = cloneSim(S); let i = U.pot.length - 1; while (i >= 0 && !(U.pot[i].c === 'W' && U.pot[i].v === 3)) i--; if (i >= 0) { U.pot.splice(i, 1); U.ws -= 3; U.counts.W3 = (U.counts.W3 || 0) + 1; U.n++; if (best(U, Math.max(1, depth)).v - 2 * RW[r] * 0.35 > best(S, Math.max(1, depth)).v) return kind; } }
    if (froth) { const U = cloneSim(S); const w = U.pot.pop(); U.ws -= w.v; U.counts['W' + w.v] = (U.counts['W' + w.v] || 0) + 1; U.n++; if (best(U, depth).v > best(S, depth).v + 0.02 || depth === 0) return froth; }
    if (easy) {
      const rk = E.risk(G, seat); const lim = (weak ? 0.08 + rnd() * 0.47 : 0.30 + (rnd() - 0.5) * 0.2) + (style ? style.shift : 0);
      const am = by('aunt'); if (am.length && G.round >= 5 && rk.pBoom > lim) return am[am.length - 1];
      if (p.pot.length >= 2 && (rk.pBoom > lim || rnd() < 0.05)) return stop; return draw || stop;
    }
    const thr = by('lost'); if (thr.length && !easy && G.round < CF.lastOf(G) + 1 && S.ws >= 4 && p.pot.length > 2) { const l2 = p.pot.slice(-2).map(ck), m = thr.filter(x => l2.indexOf(x.o) < 0 && 'YPK'.indexOf(x.o[0]) < 0).sort((a, c) => +c.o.slice(1) - +a.o.slice(1))[0]; if (m) return m; }   // the chip has done its work: back in the bag it thins the white ones
    const b = best(S, depth);
    const margin = LV.margin - (style ? 4 * style.shift : 0);
    if (b.vd > b.vs + margin) return draw;
    return auntBrew(G, p, S, b, depth, by('aunt')) || stop;
  }
  const q = p.q; if (!q) return legal[0];
  const d = q.d; const S0 = () => mkSim(G, p);
  const bestBy = (list, f) => { let bi = list[0], bv = -1e18; for (const m of list) { const v = f(m); if (v > bv) { bv = v; bi = m; } } return bi; };
  if (AUNT[q.h]) return AUNT[q.h](G, p, d, legal, { bestBy, S0, depth, LV, r }) || legal[0];
  const noisy = (LV.noise || 0) > 0 && rnd() < LV.noise;
  if (noisy) return legal[Math.floor(rnd() * legal.length)];
  switch (q.h) {
    case 'pick': return bestBy(legal, m => m.o === 'rubies' ? 3 * RW[r] : chipVal(G, p, m.o, LV.base) * 1.0);
    case 'redoffer': return bestBy(legal, m => m.o === 'R2' ? chipVal(G, p, 'R2', LV.base) : RW[r] + 1.3 + 3 * (CW[r] * 0.9 + 0.35));
    case 'nosy': { const l = G.players[(seat + 1) % G.np], white = G.round <= 3 ? 4.6 : 2.2, gift = Math.max.apply(null, [0].concat(CF._.anyChip(G).map(k => chipVal(G, l, k, LV.base)))); return legal.find(m => m.o === (gift < white ? 'gift' : 'white')) || legal[0]; }
    case 'anychip': return bestBy(legal, m => chipVal(G, p, m.o, LV.base));
    case 'rattrade': return bestBy(legal, m => m.o === '' || G.round === CF.lastOf(G) ? (m.o === '' ? 0 : -1) : chipVal(G, p, m.o, LV.base) - ({ 1: 2, 2: 4, 4: 6 }[+m.o.slice(1)]) * (CW[r] * 0.45 + 0.17));
    case 'rathire': return bestBy(legal, m => m.n * (CW[r] * 0.9 + 0.35) - m.n * RW[r]);
    case 'swap': return bestBy(legal, m => m.o === '' ? RW[r] : chipVal(G, p, m.o, LV.base));
    case 'clear': return bestBy(legal, m => m.o === 'vp' ? 4 : (G.round <= 3 ? 4.6 : 2.2));
    case 'bribe': { const spaceV = 0.3 + CW[r] * 0.9; return bestBy(legal, m => m.n * (RW[r] - 0 * spaceV) - m.n * spaceV * 0.6 * 0 + (m.n ? 0 : 0) + (RW[r] > spaceV ? m.n : -m.n * 0.01)); }
    case 'bounty': return bestBy(legal, m => m.o === 'vp' ? (p.ratTails || 0) : chipVal(G, p, m.o, LV.base));
    case 'tube': case 'tubep': return bestBy(legal, m => tubeVal(G, p, m.k) + (d.n - m.k) * (p.droplet < LASTC ? DW[r] : 0));
    case 'fork': return bestBy(legal, m => m.o === 'drop' ? 2 * stepVal(G, p) : chipVal(G, p, m.o, LV.base) * 1.2);
    case 'haggle': return bestBy(legal, m => m.idx < 0 ? 0 : chipVal(G, p, p.hold[m.idx].c + (CF.upgrades(G, p.hold, true).find(u => u.idx === m.idx).to.slice(1)), LV.base) - chipVal(G, p, ck(p.hold[m.idx]), LV.base) - (p.hold[m.idx].c === 'W' ? 5 : 0));
    case 'crow': case 'peek': {
      const S = S0(); S.counts = Object.assign({}, S.counts); const dep = Math.max(depth - 1, 0);
      const bagCounts = S.counts;
      return bestBy(legal, m => {
        if (m.idx < 0) { return q.h === 'crow' ? best(withReturn(S, p.hold), dep).v : valueStop(withReturn(S, p.hold)); }
        const T = withReturn(S, p.hold.filter((c, i) => i !== m.idx)); const chip = p.hold[m.idx];
        if (q.h === 'peek') return valueStop(peekPlace(T, ck(chip)));
        const U = placeFrom(T, ck(chip));
        return U.boom ? valueStop(U) : best(U, dep).v;
      });
    }
    case 'y1': { return legal.find(m => m.yes === true) || legal[0]; }
    case 'restart': { if (p.boom) return legal.find(m => m.yes === true) || legal[0]; const S = S0(); const cur = valueStop(S); const base = baselineValue(G, p); return (cur < base - 0.6 ? legal.find(m => m.yes === true) : legal.find(m => m.yes === false)) || legal[0]; }
    case 'side': {
      const c = p.side.find(x => x.i === d.id); if (!c) return legal[0]; const S = S0(); const before = valueStop(S);
      const T = cloneSim(S); T.sideMove += c.v; const after = valueStop(T);
      return legal.find(m => m.o === (after > before + 0.01 ? 'place' : 'keep')) || legal[0];
    }
    case 'gift': return bestBy(legal, m => chipVal(G, p, m.o, LV.base));
    case 'g2': return bestBy(legal, m => m.o === '' ? -1 : chipVal(G, p, m.o, LV.base));
    case 'g4': return bestBy(legal, m => m.n * (stepVal(G, p) - 2 * RW[r] * 0.5 - 0.2 * 0) * (stepVal(G, p) > RW[r] * 1.2 ? 1 : -1) - 0.0001 * m.n);
    case 'p1': return bestBy(legal, m => m.k === 1 ? 1 : m.k === 2 ? 1 + RW[r] : 2 + stepVal(G, p));
    case 'g3': { const D0 = CF.DATA, s0 = p.res.space, s1 = Math.min(d.to + 1, D0.SPOON); return legal.find(m => m.yes === ((D0.COINS[s1] - D0.COINS[s0]) * CW[r] + (D0.VP[s1] - D0.VP[s0]) > RW[r])) || legal[0]; }
    case 'p2': return bestBy(legal, m => m.set.reduce((a, k) => a + (k === 1 ? 1 + RW[r] + 0.6 : k === 2 ? 3 + DW[r] + 2.2 : 6 + RW[r] + 2 * DW[r] + 3.2), 0));
    case 'p4': return bestBy(legal, m => m.from === '' ? 0 : chipVal(G, p, m.to, LV.base) - chipVal(G, p, m.from, LV.base) + 0.3);
    case 'de': {
      const coins = d.coins, vp = d.vp;
      const buy = shopChoice(G, p, coins, easy ? 'easy' : 'normal', rnd, weak); const bv = buy.reduce((a, k) => a + chipVal(G, p, k, LV.base), 0) + 0.1;
      return legal.find(m => m.o === (bv * (LV.shop === 'hard' ? 1.05 : 1) > vp ? 'buy' : 'vp')) || legal[0];
    }
    case 'shop': {
      if (d.one) return bestBy(legal, m => m.items.length ? chipUtil(G, p, m.items[0], 'normal') : 0);
      let items = shopChoice(G, p, d.coins, LV.shop, rnd, weak);
      if (G.fcard === 'twofold' && !easy) { const util = o => o.reduce((a, k) => a + chipUtil(G, p, k, 'normal'), 0) + (o.length === 2 ? chipUtil(G, p, CF.price(G, o[1][0], +o[1].slice(1)) < CF.price(G, o[0][0], +o[0].slice(1)) ? o[1] : o[0], 'normal') * 0.8 : 0); items = bestBy(legal.filter(m => !m.vp), m => util(m.items)).items; }
      const all = legal.filter(m => sigOf({ items: m.items }) === sigOf({ items })), mv = all.find(m => m.vp) || all[0];
      if (G.opts.rackShop) {   // points at the rack compete with chips: a chip bought late has few days left to work
        const worth = m => m.items.reduce((a, k) => a + chipVal(G, p, k, LV.base), 0) * Math.max(0, CF.lastOf(G) - G.round) / 5 + (m.vp || 0);
        const only = legal.find(m => !m.items.length && m.vp); if (only && (!mv || worth(only) > worth(mv))) return only;
      }
      return mv || bestBy(legal, m => m.items.length); }
    case 'ruby': {
      const rub = p.rubies, mx = Math.floor(rub / CF.rubyCost(p)); let want = { drop: 0, flask: false };
      if (G.round <= 8) {
        let n = mx; let fl = false; const dropVal = stepVal(G, p);
        if (!p.flask && mx >= 1 && FV[r] > 0.9) { fl = true; n -= 1; }
        let dr = 0; if (dropVal > 1.0 + 0.0) dr = n;
        if (easy) { dr = Math.min(dr, 1); }
        want = { drop: dr, flask: fl };
      }
      return pickMove(G, seat, { t: 'ruby', drop: want.drop, flask: want.flask }) || legal.find(m => m.drop === 0 && !m.flask) || legal[0];
    }
    default: return legal[0];
  }
}
// ---- box x2: when to pay a penny. It is worth 2 points at the end, so early days ask for more.
const need = r => r >= 8 ? 2.05 : r >= 6 ? 2.6 : r >= 4 ? 3.5 : 5;
// what a visit costs: the visiting aunt is free today
const cost = (G, p, k, n) => p.guest && G.guest && G.guest.k === k && G.guest.n === n ? 0.05 : need(G.round - 1);
const yesIf = (legal, x) => legal.find(m => m.yes === !!x);
function auntBrew(G, p, S, b, depth, ms) {
  if (!ms.length) return null; const r = G.round - 1;
  const two = ms.find(m => m.n === 2);
  if (two) { let t = 0, n = 0; for (const k in S.counts) if (k[0] !== 'W') { t += S.counts[k] * +k.slice(1); n += S.counts[k]; } const got = S.n ? t / S.n * Math.min(6, S.n) : 0; if (got * (CW[r] * 0.55 + 0.28) > cost(G, p, 's', 2)) return two; }
  let bm = null, bv = b.vs + cost(G, p, 's', 3) * 0.75;
  for (const m of ms.filter(x => x.n === 3)) { const U = cloneSim(S), w = U.pot.map((c, i) => c.c === 'W' ? i : -1).filter(i => i >= 0).slice(-2), idx = m.w === 'both' ? w : m.w === 'prev' ? [w[0]] : [w[w.length - 1]]; for (const i of idx.slice().reverse()) { const c = U.pot.splice(i, 1)[0], k = ck(c); U.ws -= c.v; U.counts[k] = (U.counts[k] || 0) + 1; U.n++; } U.lastWhite = false; const v = best(U, Math.max(2, depth)).v; if (v > bv) { bv = v; bm = m; } }
  return bm;
}
const PATIENT = { goose: 5, tooth: 4.5, tune: 4, camel: 3, thread: 3, kite: 2.5, jitters: 3.5, root: 2.5 };
const AUNT = {
  patient: (G, p, d, legal, o) => { const rnd = rngOf(G, p.seat); return o.bestBy(legal, m => PATIENT[m.o] + rnd() * 3); },
  ess: (G, p, d, legal, o) => { const val = { rat: CW[o.r] + 0.35, ruby: RW[o.r], ruby3: 3 * RW[o.r], O1: 0.5, R1: 0.8, up2: 0.8, up4: 2.2, die2: 2.6, die4: 5.2, drop2: 2 * DW[o.r], vp1: 1, vp2: 2 };
    return o.bestBy(legal, m => CF.PAT[p.pat].glass[m.n].split(' ').filter(Boolean).reduce((a, x) => a + (x === 'flask' ? (p.flask ? 0 : FV[o.r]) : x[0] === 'n' ? +x.slice(1) * (p.pat === 'tune' ? 1.1 : p.pat === 'tooth' ? 0.16 : 0.5) : val[x]), 0) + 0.12 * m.n); },
  kite: (G, p, d, legal, o) => { const c = p.pot[p.pot.length - 1], w = CF.whiteSum(p); return legal.find(m => m.o === (w >= 5 && c.v >= 2 ? 'back' : '')) && w >= 5 && c.v >= 2 ? legal.find(m => m.o === 'back') : legal.find(m => m.o === (c.v >= 2 || p.ess >= 4 ? 'double' : '')); },
  root: (G, p, d, legal) => yesIf(legal, d.to - p.pot[p.pot.length - 1].pos >= 1),
  camel: (G, p, d, legal) => yesIf(legal, true),
  t5: (G, p, d, legal, o) => { const l2 = p.pot.slice(-2).map(ck); return o.bestBy(legal, m => m.o === '' ? 0.5 : l2.indexOf(m.o) >= 0 || 'YPK'.indexOf(m.o[0]) >= 0 ? 0 : +m.o.slice(1)); },
  nose: (G, p, d, legal, o) => legal.find(m => m.o === (FV[o.r] > 1.1 ? 'flask' : 'die')),
  pennyw: (G, p, d, legal, o) => o.bestBy(legal, m => m.o === '' ? need(o.r) * 0.75 : chipVal(G, p, m.o, o.LV.base)),
  givetake: (G, p, d, legal, o) => o.bestBy(legal, m => m.o === 'rubies' ? 2 * RW[o.r] : chipVal(G, p, m.o, o.LV.base) - +m.o.slice(1) * RW[o.r]),
  basket: (G, p, d, legal, o) => o.bestBy(legal, m => m.o === 'drop' ? 3 * stepVal(G, p) : m.o === 'die' ? 4 * (3 + 2 * RW[o.r] + stepVal(G, p) + OW[o.r]) / 6 : 8 * (CW[o.r] * 0.9 + 0.35)),
  strong: (G, p, d, legal, o) => o.bestBy(legal, m => m.o === '' ? 0 : chipVal(G, p, m.o, o.LV.base) - +m.o.slice(1) / 2 * DW[o.r]),
  trade: (G, p, d, legal, o) => { const l2 = p.pot.slice(-2).map(c => c.i); return o.bestBy(legal, m => { if (!m.o) return 0; const f = p.pot.find(c => c.i === m.i); return chipVal(G, p, m.o, o.LV.base) - chipVal(G, p, ck(f), o.LV.base) - 0.2 + (l2.indexOf(m.i) >= 0 ? (m.o[0] === 'G') - (f.c === 'G') : 0); }); },
  penback: (G, p, d, legal, o) => legal.find(m => m.k === 'g') || legal[0],
  s1: (G, p, d, legal, o) => { const S = o.S0(), v0 = valueStop(S), U = cloneSim(S), w = U.pot.pop(); U.boom = false; U.prot = false; U.ws -= w.v; U.counts['W' + w.v] = (U.counts['W' + w.v] || 0) + 1; U.n++; U.flask = false; return yesIf(legal, best(U, 1).v - FV[o.r] - v0 > cost(G, p, 's', 1)); },
  s4: (G, p, d, legal, o) => { const s = p.res.space, v = D.VP[s], c = o.r === 8 ? D.COINS[s] / 5 : ecoins(D.COINS[s]) * CW[o.r]; return yesIf(legal, Math.min(v, c) + 0.6 > cost(G, p, 's', 4)); },
  six: (G, p, d, legal, o) => { const S = o.S0(), v0 = valueStop(S); let bm = legal[0], bv = v0 + 0.01; for (const m of legal) if (m.i >= 0) { const c = p.six.find(x => x.i === m.i), U = placeFrom(S, ck(c)), v = valueStop(U) - (c.c === 'W' ? 0.7 * c.v : 0); if (v > bv) { bv = v; bm = m; } } return bm; },
  asidep: (G, p, d, legal) => legal.find(m => p.aside.some(c => c.i === m.i && c.c !== 'W')),
  y6: (G, p, d, legal, o) => yesIf(legal, leaps(o.r)),
  g5: (G, p, d, legal, o) => o.bestBy(legal, m => m.o === '' ? 0 : m.o[0] === 'W' ? -1 : +m.o.slice(1)),
  gold: (G, p, d, legal, o) => { const c = cost(G, p, 'g', d.k); return yesIf(legal, d.k < 3 ? d.n >= Math.min(7, c + 1) || (o.r === 8 && d.n > 2) : d.k === 3 ? (d.n - 1) * RW[o.r] > c : o.r < 8 && Math.floor(p.rubies / 2) * DW[o.r] > c); },
  coins: (G, p, d, legal, o) => { const c = d.own ? 0 : p.res.coins; return yesIf(legal, o.r === 8 ? Math.floor((c + d.n) / 5) - Math.floor(c / 5) > 2 : (ecoins(c + d.n) - ecoins(c)) * CW[o.r] > cost(G, p, 'b', d.b)); },
  polish: (G, p, d, legal, o) => { const up = k => chipVal(G, p, k[0] + k[1] * 2, o.LV.base) - chipVal(G, p, k, o.LV.base), l2 = p.pot.filter(c => !c.o).slice(-2).map(ck), val = m => m.o === '' ? cost(G, p, 'b', 1) * 0.6 : m.o === 'both' ? up(l2[0]) + up(l2[1]) : up(m.o); return o.r > 7 ? legal[0] : o.bestBy(legal, val); },
  again: (G, p, d, legal, o) => o.r > 7 ? legal[0] : o.bestBy(legal, m => m.o === '' ? cost(G, p, 'b', 3) * 0.6 : chipVal(G, p, m.o, o.LV.base))
};
function withReturn(S, chips) { const T = cloneSim(S); for (const c of chips) { const k = ck(c); T.counts[k] = (T.counts[k] || 0) + 1; T.n++; } return T; }
function placeFrom(T, key) { const U = cloneSim(T); U.counts[key] = (U.counts[key] || 0) + 1; U.n++; return drawSim(U, key); }
// Peek and Pick: the chosen chip only takes its number; no power and no explosion
function peekPlace(T, key) { const U = cloneSim(T), v = +key.slice(1); U.pot.push({ c: key[0], v, pos: Math.min(LASTC, lastPosS(U) + v) }); if (key[0] === 'W') U.ws += v; U.lastWhite = false; return U; }
// what a brew from scratch with this bag is worth on average (for the do-over decision)
const baseCache = {};
function baselineValue(G, p) {
  const keys = p.bag.filter(c => c && c.c).map(ck).sort().concat(p.pot.map(ck)); let tot = 0; const n = 40;
  for (let i = 0; i < n; i++) tot += rollout(G, p, keys, 1234 + i * 77, G.round);
  return tot / n;
}
AI.choose = choose; AI.shopChoice = shopChoice; AI.valueStop = valueStop; AI.best = best; AI.mkSim = mkSim; AI.STRAT = STRAT;
if (typeof module === 'object' && module.exports) module.exports = AI;
})(typeof globalThis !== 'undefined' ? globalThis : this);
