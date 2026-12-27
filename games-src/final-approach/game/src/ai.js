// ===================== Final Approach computer crew member =====================
// The computer plays FAIRLY: every decision starts from FA.stripView(G, seat), so it sees only its own dice plus everything public
// (placed dice, tracks, tokens, how many dice the partner still holds, what the partner said in the briefing). The partner's unplaced
// dice are unknown: every risk is an expectation over the partner holding k independent d6 (the partner uses its best die).
//   FA.AI.move(G, seat, level, opt)  -> one legal move for that seat   (level: 'easy' | 'normal' | 'hard')
//   FA.AI.say(G, seat)               -> up to 2 briefing phrases (codes from FA.SAYS), derived from public state only
// Method: apply each candidate to a light copy of the real engine, then judge the resulting state with a feature model
//   (schedule: can the remaining rounds still deliver the exact distance to the airport at the engine thresholds the markers will have; planes to
//   clear; gear / flaps / brakes still to deploy; dice budget of each seat; axis balance; fuel; trainee; coffee and reroll tokens; and the expected
//   cost of the mandatory axis and engine pairs that are still half done). Every feature is "nats of failure" (minus log of the probability that the
//   task still succeeds), so the scales are principled. The weights are the hand-set prior W0 (FA.AIW is empty): a logistic fit on self-play outcomes (fit.py)
//   and an SPSA search (tune.js) were both tried and neither beat the prior on a fresh 40-game-per-scenario check, so they are not shipped.
// 'hard' additionally samples the partner's unknown dice and plays the rest of the round out for the best few candidates.
(function (g) {
'use strict';
const FA = g.FA = g.FA || {};
const D = FA.DATA || (typeof require === 'function' ? require('./data.js') : null);
const AI = FA.AI = FA.AI || {};
if (!FA.AIW && typeof require === 'function') { try { require('./aiw.js'); } catch (e) { } }

// ---------- model constants (task success rates per round) ----------
const W = AI.W = {
  disaster: 7, choice: 2.6,
  planeS: 0.30, flapQ: 0.333, flapM: 3.0, gearM: 2.6, brakeM: 3.2, brakeP: 0.3, brk2: 0, brk4: 0.15, brk6: 0.5, brakeCoffee: 0.30, iceP: 0.30, internP: 0.8,
  ax0: 0.86, ax1: 0.66, ax2: 0.42, axR: 0.05, axCoffee: 0.05, axis1: 0.15, axis2: 0.5, tab: 0.5, fuelK: 1.1, leakAvg: 2.5, keroAvg: 2.8, eff: 0.8, lag: 1
};
const FN = ['pairA_n', 'pairA_f', 'pairE_n', 'pairE_f', 'sched', 'planes', 'imminent', 'flaps', 'gear', 'brake', 'intern', 'axisBal', 'fuel', 'tab', 'overload', 'coffee', 'coffeeLate', 'reroll', 'burn', 'bias'];
const W0 = { burn: 0.35, pairA_n: 1, pairA_f: 1, pairE_n: 1, pairE_f: 1, sched: 1, planes: 1, imminent: 0.5, flaps: 1, gear: 1, brake: 1, intern: 1, axisBal: 1, fuel: 1, tab: 1, overload: 0.9, coffee: -0.1, coffeeLate: -0.05, reroll: -0.15, bias: 0 };
AI.FN = FN; AI.W0 = W0;
AI.w = Object.assign({}, W0, (FA.AIW && FA.AIW.w) || {});
if (FA.AIW && FA.AIW.c) Object.assign(W, FA.AIW.c);
const PS = new Array(14).fill(0); for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) PS[a + b] += 1 / 36;
const cdf = x => { let s = 0; for (let i = 2; i <= Math.min(12, Math.floor(x)); i++) s += PS[i]; return s; };
const nats = p => -Math.log(Math.max(p, 1e-3));

// ---------- state readers ----------
const trk = S => D.tracks[S.tk];
const finalIdx = S => D.rounds - 1 - S.row0;
const hasEng = S => S.keys.includes('en0'), hasGear = S => S.keys.includes('lg0'), hasFlaps = S => S.keys.includes('fl0'), hasBrakes = S => S.keys.includes('br0') || S.mods.ice;
const enginesDone = S => !!(S.slots.en0 && S.slots.en1);
const axisDone = S => !!(S.slots.ax0 && S.slots.ax1);
function remAdv(S) { if (FA.isFinal(S)) return 0; return (enginesDone(S) ? 0 : 1) + Math.max(0, finalIdx(S) - 1 - S.round); }
const unplaced = (S, s) => FA.leftDice(S, s);   // what that seat can still place this round
const wm = S => FA.windMod(S);
function advProbs(blue, orange, w) {
  const bl = blue - w, orr = orange - w;
  const p0 = cdf(bl), p1 = Math.max(0, cdf(orr) - cdf(bl)), p2 = Math.max(0, 1 - cdf(orr));
  const f = p => 1 - Math.pow(1 - p, W.choice);
  return [f(p0), f(p1), f(p2)];
}
const cache = new Map();
// nats of failure of the schedule: the best plan of x two-step, y one-step and z standing rounds delivers exactly distance d
function schedCost(d, r, blue, orange, w) {
  if (r <= 0) return d === 0 ? 0 : W.disaster;
  if (d > 2 * r) return W.disaster;
  const key = d * 100000 + r * 10000 + blue * 400 + orange * 20 + (w + 5);
  let c = cache.get(key); if (c !== undefined) return c;
  const P = advProbs(blue, orange, w);
  let best = 0;
  for (let x = 0; x <= r; x++) { const y = d - 2 * x; if (y < 0) break; const z = r - x - y; if (z < 0) continue; const p = Math.pow(P[2], x) * Math.pow(P[1], y) * Math.pow(P[0], z); if (p > best) best = p; }
  c = Math.min(W.disaster, nats(best)); cache.set(key, c); if (cache.size > 20000) cache.clear(); return c;
}
function binAtLeast(n, p, k) { if (k <= 0) return 1; if (n < k) return 0; p = Math.max(1e-4, Math.min(0.9999, p)); let c = 0, t = Math.pow(1 - p, n); for (let i = 0; i < k; i++) { c += t; t *= (n - i) / (i + 1) * p / (1 - p); } return Math.max(0, Math.min(1, 1 - c)); }
function gearProb(gl, n, boost) { let dist = [0, 0, 0, 0]; dist[gl] = 1; for (let i = 0; i < n; i++) { const nd = [0, 0, 0, 0]; for (let k = 0; k <= 3; k++) { if (!dist[k]) continue; const p = Math.min(0.95, k / 3 + boost); if (k === 0) nd[0] += dist[0]; else { nd[k] += dist[k] * (1 - p); nd[k - 1] += dist[k] * p; } } dist = nd; } return dist[0]; }
function advOutcome(S, s) {
  const adv = s <= S.pl.aeroB ? 0 : s <= S.pl.aeroO ? 1 : 2, sp = trk(S).sp, size = sp.length;
  for (let i = 0; i < adv; i++) {
    const p = S.pl.pos + i; if (p >= size) return { ok: false, adv };
    const cur = sp[p - 1];
    if (S.mods.tabs && cur[2] && !cur[2].includes(S.pl.axis)) return { ok: false, adv };
    if (S.planes[p - 1] > 0) return { ok: false, adv };
  }
  return { ok: true, adv };
}
// engines out: the plane leaves its space after every round, so the tilt must also be able to reach the tab of the next space (its last space: level)
function glideNext(S, a) { const sp = trk(S).sp, n = sp[S.pl.pos], t = S.round + 1 >= finalIdx(S) ? [0] : n && n[2]; return t ? [0, .1, .3, .7, 1.4, 3][Math.min(5, Math.min(...t.map(x => Math.abs(x - a))))] : 0; }
function axisBase(S, a) {
  const A = Math.abs(a);
  if (A >= FA.spinAt(S)) return W.disaster;
  if (FA.isFinal(S)) return a === 0 ? 0 : W.disaster;
  let c = A === 0 ? 0 : A === 1 ? W.axis1 : W.axis2;
  if (S.mods.tabs) { const sp = trk(S).sp, cur = sp[Math.min(S.pl.pos, sp.length) - 1]; if (cur && cur[2] && !cur[2].includes(a)) { if (S.mods.glide) return W.disaster; c += W.tab; } if (S.mods.glide) c += glideNext(S, a); }
  return c;
}
// nats of the expected survival chance of the best of k unknown dice, given the nats cost of each face 1..6
function expMin(costs, k) {
  if (k <= 0) return W.disaster;
  const p = costs.map(c => c >= W.disaster ? 0 : Math.exp(-c)).sort((x, y) => y - x); let e = 0;
  for (let j = 0; j < 6; j++) e += p[j] * (Math.pow((6 - j) / 6, k) - Math.pow((5 - j) / 6, k));
  return Math.min(W.disaster, nats(e));
}
function faceCosts(costFn, coffee) { const o = []; for (let v = 1; v <= 6; v++) { let b = 1e9; for (let c = -Math.min(coffee, v - 1); c <= Math.min(coffee, 6 - v); c++) { const x = costFn(v + c) + Math.abs(c) * 0.12; if (x < b) b = x; } o.push(b); } return o; }

// ---------- last round: can the brakes still be raised to stop a landing speed s? (brakes only count if set BEFORE the second engine die) ----------
// returns the probability (1 = already slow enough, 0 = impossible). The pilot sets the brakes; seen from the pilot its own dice are known exactly.
function brakeFix(S, me, s) {
  if (S.landBrake >= 0) return FA.slowOk(S, s) ? 1 : 0;   // engines already down: the brake value was frozen then (published timing)
  const br = FA.brakeVal(S); if (br >= 2 && s <= br) return 1;
  if (S.mods.ice || S.autoBrake || !hasBrakes(S) || FA.dead(S, 'br0')) return 0;
  const nb = S.pl.sw.br[0] + S.pl.sw.br[1] + S.pl.sw.br[2], need = [];
  for (let i = nb; i < 3; i++) { need.push(D.brakes[i]); if (D.brakes[i] >= s && D.brakes[i] >= 2) break; }
  if (!need.length || need[need.length - 1] < s) return 0;
  const mand = (S.slots.ax0 ? 0 : 1) + (hasEng(S) && !S.slots.en0 ? 1 : 0);
  if (me === 0) {
    const dv = FA.unusedDice(S, 0).map(i => S.dice[0][i].v);
    if (dv.length - mand < need.length) return 0;
    // exact: pick distinct dice for each needed value, coffee spent as |die - value| (shared pool)
    const rec = (k, used, cof) => { if (k === need.length) return true; for (let i = 0; i < dv.length; i++) { if ((used >> i) & 1) continue; const c = Math.abs(dv[i] - need[k]); if (c <= cof && rec(k + 1, used | (1 << i), cof - c)) return true; } return false; };
    return rec(0, 0, S.coffee) ? 0.97 : 0;
  }
  const k = unplaced(S, 0) - mand; if (k < need.length) return 0;
  const q = Math.min(0.9, (1 + 2 * Math.min(S.coffee, 2)) / 6); let p = 1;
  for (let i = 0; i < need.length; i++) p *= 1 - Math.pow(1 - q, k - i);
  return p;
}
// a move that leaves the flight lost for sure (or already lost): the partner never plays one while a safe move exists
function doomed(S, me) {
  if (S.result) return !S.result.win;
  if (S.phase !== 'place') return false;
  for (let s = 0; s < 2; s++) { const need = (S.slots['ax' + s] ? 0 : 1) + (hasEng(S) && !S.slots['en' + s] ? 1 : 0); if (unplaced(S, s) < need) return true; }
  if (!FA.isFinal(S)) return false;
  if (axisDone(S) && S.pl.axis !== 0) return true;
  if (hasEng(S) && enginesDone(S) && S.landSpeed >= 0 && brakeFix(S, me, S.landSpeed) <= 0) return true;
  return false;
}
// ---------- pending mandatory pairs: expected nats of finishing axis and engines (my dice known, partner's k unknown) ----------
function pairsCost(S, me, dist, out) {
  const o = 1 - me, final = FA.isFinal(S), w = wm(S), a0 = S.pl.axis, kp = unplaced(S, o), coffee = S.coffee;
  const mine = FA.unusedDice(S, me).map(i => S.dice[me][i].v);
  const val = (kind, seat) => { const sl = S.slots[(kind === 'A' ? 'ax' : 'en') + seat]; return sl ? sl.v : 0; };
  const tA = {}, tE = {};
  for (let d = -5; d <= 5; d++) tA[d] = axisBase(S, a0 + d);
  const rAfter = remAdv(S) - 1;
  for (let t = 2; t <= 12; t++) {
    const s = t + w;
    if (final) { const p = brakeFix(S, me, s); tE[t] = p >= 1 ? 0 : p <= 0 ? W.disaster : Math.min(W.disaster, nats(p)); }
    else { const r = advOutcome(S, s); tE[t] = r.ok ? schedCost(dist - r.adv, rAfter, S.pl.aeroB, S.pl.aeroO, w) : W.disaster; }
  }
  const F = { A: (p, c) => tA[c - p], E: (e0, e1) => tE[e0 + e1] };
  if (S.open && coffee === 0) {
    // open dice (learning chapters): both hands are face up, so the pair of crews picks the best way to fill the empty Axis / Engines spaces together
    const need = [[], []]; for (let s = 0; s < 2; s++) { if (!S.slots['ax' + s]) need[s].push('A'); if (hasEng(S) && !S.slots['en' + s]) need[s].push('E'); }
    if (!need[0].length && !need[1].length) return;
    const assigns = s => { const d = FA.unusedDice(S, s).map(i => S.dice[s][i].v), n = need[s], out = [], rec = (k, used, cur) => { if (k === n.length) { out.push(cur.slice()); return; } for (let i = 0; i < d.length; i++) if (!((used >> i) & 1)) { cur.push(d[i]); rec(k + 1, used | (1 << i), cur); cur.pop(); } }; rec(0, 0, []); return out; };
    const a0 = assigns(0), a1 = assigns(1);
    if (a0.length && a1.length) {
      let bs = 1e9, bA = 0, bE = 0;
      for (const x of a0) for (const y of a1) {
        const V = { A: [0, 0], E: [0, 0] }; [x, y].forEach((as, s) => { let k = 0; for (const kind of ['A', 'E']) { const sl = S.slots[(kind === 'A' ? 'ax' : 'en') + s]; V[kind][s] = sl ? sl.v : (need[s].includes(kind) ? as[k++] : 0); } });
        const cA = tA[V.A[1] - V.A[0]] === undefined ? W.disaster : tA[V.A[1] - V.A[0]], cE = hasEng(S) ? (tE[V.E[0] + V.E[1]] === undefined ? 0 : tE[V.E[0] + V.E[1]]) : 0;
        if (cA + cE < bs) { bs = cA + cE; bA = cA; bE = cE; }
      }
      out[final ? 'pairA_f' : 'pairA_n'] += bA; out[final ? 'pairE_f' : 'pairE_n'] += bE;
    }
    return;
  }
  const f2 = (kind, vMe, vO) => me === 0 ? F[kind](vMe, vO) : F[kind](vO, vMe);
  const needMe = { A: !val('A', me), E: hasEng(S) && !val('E', me) }, needO = { A: !val('A', o), E: hasEng(S) && !val('E', o) };
  const bothO = needO.A && needO.E;
  const kEff = kind => { let k = kp; if (needMe[kind] && needO[kind]) k = Math.max(1, kp - W.lag); if (bothO && kind === 'E') k = Math.max(1, k - 1); return k; };
  const tot = { A: 0, E: 0 };
  for (const kind of ['A', 'E']) if (!needMe[kind] && needO[kind]) tot[kind] += expMin(faceCosts(y => f2(kind, val(kind, me), y), coffee), kEff(kind));
  const costMe = (kind, v) => !needO[kind] ? f2(kind, v, val(kind, o)) : expMin(faceCosts(y => f2(kind, v, y), coffee), kEff(kind));
  const best = (kind, v) => { let b = 1e9; for (let c = -Math.min(coffee, v - 1); c <= Math.min(coffee, 6 - v); c++) { const x = costMe(kind, v + c) + Math.abs(c) * 0.12; if (x < b) b = x; } return b; };
  const N = ['A', 'E'].filter(k => needMe[k]);
  const memo = {}; const bestM = (kind, v) => { const k = kind + v; return memo[k] !== undefined ? memo[k] : (memo[k] = best(kind, v)); };
  if (N.length === 1) { let b = W.disaster; for (const v of mine) { const c = bestM(N[0], v); if (c < b) b = c; } tot[N[0]] += b; }
  else if (N.length === 2) { let ba = W.disaster * 2, bA = 0, bE = 0; for (let i = 0; i < mine.length; i++) for (let j = 0; j < mine.length; j++) { if (i === j) continue; const a = bestM('A', mine[i]), e = bestM('E', mine[j]); if (a + e < ba) { ba = a + e; bA = a; bE = e; } } tot.A += bA; tot.E += bE; if (mine.length < 2) { tot.A += W.disaster; } }
  out[final ? 'pairA_f' : 'pairA_n'] += tot.A; out[final ? 'pairE_f' : 'pairE_n'] += tot.E;
}
const P2 = S => { let n = 0; for (let i = S.pl.pos - 1; i < S.planes.length; i++) n += S.planes[i]; return n; };

// ---------- feature vector of a state for the seat being advised ----------
function features(S, me) {
  const f = {}; for (const k of FN) f[k] = 0;
  const sp = trk(S).sp, size = sp.length, pos = S.pl.pos, dist = size - pos, inPlace = S.phase === 'place', final = FA.isFinal(S);
  if (inPlace) {
    for (let s = 0; s < 2; s++) { const need = (S.slots['ax' + s] ? 0 : 1) + (hasEng(S) && !S.slots['en' + s] ? 1 : 0); if (unplaced(S, s) < need) { f[final ? 'pairE_f' : 'pairE_n'] += W.disaster; } }
    pairsCost(S, me, dist, f);
    if (!hasEng(S)) { } else if (!enginesDone(S) && !final && !(S.slots.en0 || S.slots.en1)) f.sched += schedCost(dist, remAdv(S), S.pl.aeroB, S.pl.aeroO, wm(S)) * 0.7;
    else if (enginesDone(S) && !final) f.sched += schedCost(dist, remAdv(S), S.pl.aeroB, S.pl.aeroO, wm(S));
  } else if (!final && hasEng(S)) f.sched += schedCost(dist, remAdv(S), S.pl.aeroB, S.pl.aeroO, wm(S));
  const rem = D.rounds - S.row0 - S.round, idx = S.round;
  const Rf = Math.max(0, rem - (inPlace ? 0.5 : 0));
  const avgAdv = remAdv(S) > 0 ? Math.max(1, dist / remAdv(S)) : 1;
  for (let i = pos - 1; i < size; i++) {
    const n = S.planes[i]; if (!n) continue;
    const q = i - (pos - 1), avail = Math.max(1, Math.min(rem, Math.ceil((q + 1) / avgAdv)));
    f.planes += n * nats(1 - Math.pow(1 - W.planeS * (q > 5 ? 0.3 : 1), avail));
    if (q <= 1) f.imminent += n;
  }
  const gl = hasGear(S) ? 3 - S.pl.sw.lg[0] - S.pl.sw.lg[1] - S.pl.sw.lg[2] : 0, fl = hasFlaps(S) ? 4 - S.pl.sw.fl[0] - S.pl.sw.fl[1] - S.pl.sw.fl[2] - S.pl.sw.fl[3] : 0;
  const cb = Math.min(S.coffee, 2) * 0.04 + (S.rrHand ? 0.04 : 0);
  if (fl > 0 && hasFlaps(S)) f.flaps = nats(binAtLeast(Math.round(W.flapM * Rf), Math.min(0.9, W.flapQ + cb), fl));
  if (gl > 0 && hasGear(S)) f.gear = nats(gearProb(gl, Math.round(W.gearM * Rf), cb));
  let brLeft = 0;
  if (!hasBrakes(S)) { }
  else if (S.mods.ice) {
    brLeft = 4 - S.pl.ice;
    if (brLeft > 0) {
      const P = (n, R) => n <= 0 ? 1 : binAtLeast(Math.round(R * 2), W.iceP + cb, n);
      const k = S.pl.ice, tIn = !!S.slots['it' + k], bIn = !!S.slots['ib' + k], half = inPlace && (tIn !== bIn);
      if (half) {
        // one half of the current column is down: the other half must come from a die of exactly that value, this round
        const v = D.iceBrakes[k], reach = Math.min(S.coffee, 3), q = Math.min(0.9, 1 / 6 + 0.11 * reach);
        const mineHas = s => FA.unusedDice(S, s).some(i => Math.abs(S.dice[s][i].v - v) <= reach);
        const kOf = s => unplaced(S, s) - ((S.slots['ax' + s] ? 0 : 1) + (hasEng(S) && !S.slots['en' + s] ? 1 : 0));
        const tryS = s => s === me ? (mineHas(s) ? 0.97 : 0) : 1 - Math.pow(1 - q, Math.max(0, kOf(s)));
        const needPilot = !tIn;      // the top space is the pilot's
        const pc = needPilot ? tryS(0) : 1 - (1 - tryS(0)) * (1 - tryS(1));
        const after = Math.max(0, rem - 1);
        f.brake = nats(pc * P(brLeft - 1, after) + (1 - pc) * P(brLeft, after));
      } else f.brake = nats(P(brLeft, Rf));
    }
  }
  else {
    // all three brakes matter: the final engine pair must be no more than the brake value (2, 4 or 6)
    const nb = S.pl.sw.br[0] + S.pl.sw.br[1] + S.pl.sw.br[2]; brLeft = Math.max(0, 3 - nb);
    if (final && inPlace && hasEng(S) && enginesDone(S) && S.landSpeed >= 0) { const p = brakeFix(S, me, S.landSpeed); f.brake = p >= 1 ? 0 : p <= 0 ? W.disaster : Math.min(W.disaster, nats(p)); }
    else if (!(final && inPlace)) {
      const R = Math.max(0, Math.round(Rf)), pr = Math.min(0.6, W.brakeP + 0.05 * Math.min(S.coffee, 2) + (S.rrHand ? 0.03 : 0));
      const succ = [0, 0.06, 0.33, 0.55][0], sb = b => b >= 3 ? W.brk6 : b === 2 ? W.brk4 : b === 1 ? W.brk2 : 0;
      let e = 0, ways = [1]; const need = 3 - nb;
      // distribution of the number of extra brakes after R rounds, one attempt per round
      let dist = new Array(need + 1).fill(0); dist[0] = 1;
      for (let r = 0; r < R; r++) { const nd = new Array(need + 1).fill(0); for (let k = 0; k <= need; k++) { if (!dist[k]) continue; if (k === need) nd[k] += dist[k]; else { nd[k + 1] += dist[k] * pr; nd[k] += dist[k] * (1 - pr); } } dist = nd; }
      for (let k = 0; k <= need; k++) e += dist[k] * sb(nb + k);
      f.brake = nats(e);
    }
  }
  let internLeft = 0; if (S.mods.intern) { internLeft = S.intern.length; if (internLeft > 0) f.intern = nats(binAtLeast(Math.round(2 * Rf), W.internP, internLeft)); }
  { const after = Math.max(0, rem - 1), mand = s => (S.slots['ax' + s] ? 0 : 1) + (hasEng(S) && !S.slots['en' + s] ? 1 : 0);
    const free = s => Math.max(0, (inPlace ? unplaced(S, s) - mand(s) : 2) + 2 * after);
    const pF = free(0) * W.eff, cF = free(1) * W.eff, pN = gl + brLeft, cN = fl, sN = P2(S) + internLeft;
    f.overload = Math.max(0, pN - pF) + Math.max(0, cN - cF) + Math.max(0, pN + cN + sN - pF - cF);
    if (pN > free(0) || cN > free(1) || pN + cN + sN > free(0) + free(1)) f.overload += 4;
  }
  f.coffee = S.coffee; f.coffeeLate = S.coffee * Math.min(6, idx); f.reroll = S.rrHand;
  { const A = Math.abs(S.pl.axis); const base = A === 0 ? W.ax0 : A === 1 ? W.ax1 : W.ax2; const pa = Math.min(0.97, base + (A ? W.axR * Math.max(0, rem - 1) : 0) + W.axCoffee * S.coffee); f.axisBal = final ? (axisDone(S) ? (S.pl.axis === 0 ? 0 : W.disaster) : 0) : nats(pa); }
  if (S.mods.kero) {
    // burn still to come: this round (a low die goes on the fuel space, else 6 at the round end) plus about 2.8 in each later round
    const later = Math.max(0, rem - 1), mnd = s => (S.slots['ax' + s] ? 0 : 1) + (hasEng(S) && !S.slots['en' + s] ? 1 : 0);
    const freeT = inPlace ? Math.max(0, unplaced(S, 0) - mnd(0)) + Math.max(0, unplaced(S, 1) - mnd(1)) : 4;
    const cur = (S.fl.keroUsed) ? 0 : (!inPlace ? 2.8 : 2.8 + 3.2 * Math.pow(0.6, freeT));
    const mu = S.pl.kero - later * W.keroAvg - cur, sd = 1.5 + 0.9 * Math.sqrt(later + 1);
    f.fuel = nats(1 / (1 + Math.exp(-1.7 * mu / sd)));
    f.burn = S.fl.keroUsed ? (S.slots.ke ? S.slots.ke.v : 0) : cur;   // every unit of fuel burnt this round counts, however much is left
  }
  if (S.mods.leak) { const later = Math.max(0, rem - (enginesDone(S) ? 1 : 0)), mu = S.pl.kero - later * W.leakAvg, sd = 1.5 + 0.9 * Math.sqrt(later + 1); f.fuel = nats(1 / (1 + Math.exp(-1.7 * mu / sd))); }
  if (S.mods.tabs && !final) { const cur = sp[Math.min(pos, size) - 1]; if (cur && cur[2] && !cur[2].includes(S.pl.axis)) f.tab = 1; }
  // an open alarm on a system that is still needed: the chance that its die never comes, plus the die itself
  if (S.alarm) for (const id of S.alarm.up) {
    const y = FA.ALARMS[id].sys, need = y === 'flaps' ? fl > 0 : y === 'gear' ? gl > 0 : y === 'brakes' ? brLeft > 0 : y === 'conc' ? false : P2(S) > 0;
    f.overload += need ? 0.5 + nats(1 - Math.pow(0.5, Math.max(0.5, Rf))) : 0.1;
  }
  if (S.mods.glide && !final) {   // the space is left for sure at the end of this round
    const cur = sp[pos - 1]; if (axisDone(S) && cur && cur[2] && !cur[2].includes(S.pl.axis)) f.pairA_n += W.disaster;
    const n = S.planes[pos - 1]; if (n) f.imminent += 2 * n * nats(Math.min(.8, .2 + .1 * S.coffee + .06 * (unplaced(S, 0) + unplaced(S, 1))));
  }
  f.bias = 1;
  return f;
}
const dot = f => { let c = 0; const w = AI.w; for (const k of FN) c += (w[k] || 0) * f[k]; return c; };

// ---------- learned value: P(landing) from the public state + this seat's own dice (fitted on self-play, see vgen.js / vfit.py) ----------
const ABIL = ['antic', 'adapt', 'mastery', 'control', 'sync', 'together'];
function raw(S, me) {
  const sp = trk(S).sp, size = sp.length, pos = S.pl.pos, f = [], push = (...a) => { for (const x of a) f.push(x); };
  const inPlace = S.phase === 'place', rem = D.rounds - S.row0 - S.round, o = 1 - me, mand = s => (S.slots['ax' + s] ? 0 : 1) + (S.slots['en' + s] ? 0 : 1);
  push(S.round, rem, FA.isFinal(S) ? 1 : 0, inPlace ? 1 : 0, size - pos);
  for (let q = 0; q < 6; q++) push(S.planes[pos - 1 + q] || 0);
  let ptot = 0; for (let i = pos - 1; i < size; i++) ptot += S.planes[i]; push(ptot);
  const lg = S.pl.sw.lg.reduce((a, x) => a + x, 0), fl = S.pl.sw.fl.reduce((a, x) => a + x, 0), br = S.pl.sw.br.reduce((a, x) => a + x, 0);
  push(lg, fl, br, S.pl.ice, S.pl.axis, Math.abs(S.pl.axis), S.pl.aeroB, S.pl.aeroO, S.mods.wind ? wm(S) : 0, S.pl.kero, S.intern.length, S.coffee, S.rrHand, S.rrTaken);
  for (const k of ['ax0', 'ax1', 'en0', 'en1']) push(S.slots[k] ? 1 : 0, S.slots[k] ? S.slots[k].v : 0);
  push(mand(me), mand(o), inPlace ? unplaced(S, me) : 4, inPlace ? unplaced(S, o) : 4);
  const mine = inPlace ? FA.unusedDice(S, me).map(i => S.dice[me][i].v).sort((a, b) => a - b) : []; for (let i = 0; i < 4; i++) push(mine[i] || 0);
  for (let v = 1; v <= 6; v++) push(mine.filter(x => x === v).length);
  push(me, S.mods.kero ? 1 : 0, S.mods.leak ? 1 : 0, S.mods.wind ? 1 : 0, S.mods.intern ? 1 : 0, S.mods.ice ? 1 : 0, S.mods.tabs ? 1 : 0, S.mods.traffic ? 1 : 0, S.mods.real ? 1 : 0);
  const cur = sp[Math.min(pos, size) - 1]; push(S.mods.tabs && cur && cur[2] ? (cur[2].includes(S.pl.axis) ? 1 : -1) : 0, cur ? cur[1] : 0, (sp[pos] || [0, 0])[1]);
  push(S.fl.keroUsed ? 1 : 0, S.slots.ke ? S.slots.ke.v : 0, S.slots.it0 ? 1 : 0);
  for (const a of ABIL) push(S.abil.includes(a) ? 1 : 0);
  return f;
}
function netV(x) {
  const V = FA.AIW && FA.AIW.v; if (!V) return null;
  let h = new Array(x.length); for (let i = 0; i < x.length; i++) h[i] = (x[i] - V.mu[i]) / V.sd[i];
  for (let l = 0; l < V.W.length; l++) {
    const W = V.W[l], b = V.b[l], n = b.length, out = new Array(n), last = l === V.W.length - 1;
    for (let j = 0; j < n; j++) { let a = b[j]; const w = W[j]; for (let i = 0; i < h.length; i++) a += w[i] * h[i]; out[j] = last ? a : (a > 0 ? a : 0); }
    h = out;
  }
  return h[0];
}
AI.raw = raw; AI.netV = netV;
// cost (lower = better) of a state for seat `me`: nats of failure (minus log of the landing probability)
function cost(S, me) {
  if (S.result) return S.result.win ? -50 : 100;
  if (AI.useV !== false && FA.AIW && FA.AIW.v) { const f = features(S, me), z = netV(raw(S, me).concat(FN.map(k => f[k]))); return Math.log(1 + Math.exp(-z)); }
  return dot(features(S, me));
}

// ---------- candidate handling ----------
function distinct(moves, G, seat) {
  const seen = new Set(), out = [];
  for (const m of moves) {
    let k;
    if (m.t === 'place') { const v = m.d === 'p' ? (G.pend.d.val) : G.dice[seat][m.d].v; k = 'p|' + v + '|' + m.to + '|' + m.c; }
    else if (m.t === 'toss') k = 't|' + (m.d === 'p' ? 'p' : G.dice[seat][m.d].v);
    else if (m.t === 'adapt' || m.t === 'antic' || m.t === 'wt' || m.t === 'wt2') k = m.t + '|' + G.dice[seat][m.d].v;
    else k = m.t + (m.c || '');
    if (seen.has(k)) continue; seen.add(k); out.push(m);
  }
  return out;
}
// the judgement of a move; when the weather rolls dice after it, the mean over four fixed rolls (never the real future ones: rng is stripped)
function judge(G, m, seat) {
  if (G.phase !== 'place' || !FA.weather(G) || m.d === 'p') { const S = afterMove(G, m, seat); return { c: cost(S, seat), x: doomed(S, seat) }; }
  let c = 0, x = true; for (let k = 1; k <= 4; k++) { const W = FA.cloneLite(G); W.rng = k * 7919; FA.performMove(W, m, seat, true); c += cost(W, seat) / 4; x = x && doomed(W, seat); } return { c, x };
}
function afterMove(G, m, seat) { const S = FA.cloneLite(G); FA.performMove(S, m, seat, true); return S; }
// how much a die of value v is worth for this seat right now: the best cost reduction over its legal placements
function bestFor(G, seat, v, base) {
  const S0 = FA.cloneLite(G); const d = S0.dice[seat].findIndex(x => !x.u); if (d < 0) return 0;
  S0.dice[seat][d].v = v;
  const coffee = S0.coffee; let best = -1e9, any = false;
  for (let c = -Math.min(coffee, v - 1); c <= Math.min(coffee, 6 - v); c++) for (const key of S0.keys) if (FA.fits(S0, seat, key, v + c, 'die')) { any = true; const S = FA.cloneLite(S0); FA.performMove(S, { t: 'place', d, to: key, c }, seat, true); const sc = base - cost(S, seat); if (sc > best) best = sc; }
  return any ? best : -5;
}

// ---------- briefing talk ----------
function sayCodes(G, seat) {
  const V = FA.stripView(G, seat), out = [], size = trk(V).sp.length, pos = V.pl.pos, dist = size - pos, r = remAdv(V);
  if (hasEng(V) || !V.mods.glide) { const w = wm(V), P = [0, 1, 2].map(a => (dist - a < 0 || (V.planes[pos - 1] > 0 && a > 0)) ? 1e9 : schedCost(dist - a, r - 1, V.pl.aeroB, V.pl.aeroO, w));
  if (!FA.isFinal(V)) { const a = P.indexOf(Math.min(...P)); if (Math.min(...P) < W.disaster - 0.01) out.push('adv' + a); } }
  const near = V.planes.slice(pos - 1, pos + 1).reduce((s, x) => s + x, 0); if (near > 0) out.push('plane');
  if (Math.abs(V.pl.axis) >= 1) out.push('level');
  const rem = D.rounds - V.row0 - V.round;
  if (FA.isFinal(V)) { if (!V.mods.ice && !V.autoBrake && V.pl.sw.br.some(x => !x)) out.push('brakes'); if (!V.mods.glide) out.push('slow'); }
  else if (rem <= 3) { if (V.pl.sw.fl.some(x => !x)) out.push('flaps'); if (V.pl.sw.lg.some(x => !x)) out.push('gear'); if (V.pl.sw.br[0] + V.pl.sw.br[1] === 0 && !V.mods.ice) out.push('brakes'); }
  if (V.mods.intern && V.intern.length > rem * 1.5) out.push('trainee');
  if (V.mods.kero || V.mods.leak) if (V.pl.kero < 10) out.push('fuel');
  return out.filter((c, i, a) => a.indexOf(c) === i).slice(0, 2);
}

// ---------- chapter 1 (axis only, open dice): both hands are face up, so the crew plays the pair ----------
// The first placer picks the die whose best answer from the partner leaves the plane level (or nearest); the second placer answers with the die that does it.
function ladAxis(G, seat, level, rand) {
  const o = 1 - seat, un = FA.unusedDice(G, seat), a = G.pl.axis, last = FA.isFinal(G), mine = un.filter(i => G.keys.some(k => FA.fits(G, seat, k, G.dice[seat][i].v, 'die')));
  const axK = 'ax' + seat, oK = 'ax' + o, other = G.slots[oK];
  const after = (v, w) => a + (seat === 0 ? w - v : v - w);   // v = pilot's die, w = co-pilot's
  const tilt = (mv, ov) => seat === 0 ? after(mv, ov) : a + (mv - ov);
  const score = t => { const x = Math.abs(t); return (x >= 3 ? 50 : x) + (last ? 0 : 0); };
  const pool = [];
  if (G.slots[axK]) return null;
  for (const i of mine) {
    const mv = G.dice[seat][i].v; let best;
    if (other) best = score(a + (seat === 0 ? other.v - mv : mv - other.v));
    else { best = 99; for (const j of FA.unusedDice(G, o)) { const ov = G.dice[o][j].v; best = Math.min(best, score(a + (seat === 0 ? ov - mv : mv - ov))); } }
    pool.push({ i, best, v: mv });
  }
  pool.sort((x, y) => x.best - y.best || Math.abs(x.v - 3.5) - Math.abs(y.v - 3.5));
  let pick = pool[0]; if (level === 'easy' && !last && pool.length > 1 && rand() < 0.1) { const safe = pool.filter(x => x.best <= 1); if (safe.length > 1) pick = safe[1 + Math.floor(rand() * (safe.length - 1))]; }
  return { t: 'place', d: pick.i, to: axK, c: 0 };
}
// ---------- the move chooser ----------
function move(G0, seat, level, opt) {
  level = level || 'normal'; opt = opt || {}; const rand = opt.rand || Math.random;
  if (G0.lad === 1 && G0.phase === 'place' && !G0.pend) { const m = ladAxis(FA.stripView(G0, seat), seat, level, rand); if (m) return m; }
  const G = FA.stripView(G0, seat); G.nolog = true;               // fairness: only what this seat may know
  const all = FA.validMoves(G, seat); if (!all.length) return null;
  if (G.phase === 'brief') {
    const sg = sayCodes(G, seat).filter(c => all.some(m => m.t === 'say' && m.c === c) && !G.say[seat].includes(c));
    if (level !== 'easy' && sg.length && G.say[seat].length < 2) return { t: 'say', c: sg[0] };
    return { t: 'ready' };
  }
  if (G.pend) {
    const rr = all.find(m => m.t === 'rrpick'); if (rr) return rrMask(G, seat, level, rand);
    const w2 = all.filter(m => m.t === 'wt2'); if (w2.length) return wtPick(G, seat, w2);
    const base = cost(G, seat);
    let sc = distinct(all, G, seat).filter(m => m.t !== 'timeout').map(m => { const j = judge(G, m, seat); return { m, s: base - j.c, x: j.x }; });
    sc.sort((a, b) => b.s - a.s); if (sc.some(x => !x.x)) sc = sc.filter(x => !x.x);
    if (level === 'easy' && rand() < 0.2) { const top = sc[0].s, pool = sc.filter(x => x.s > top - 2.5); return pool[Math.floor(rand() * Math.min(pool.length, 3))].m; }
    return sc[0].m;
  }
  const cand = distinct(all.filter(m => m.t !== 'timeout'), G, seat);
  const base = cost(G, seat);
  let cand2 = cand;
  if (G.open) {   // learning chapters: never spend the last dice on extras while the Axis or Engines space of this seat is still empty
    const needN = (G.slots['ax' + seat] ? 0 : 1) + (G.keys.includes('en0') && !G.slots['en' + seat] ? 1 : 0), un = FA.unusedDice(G, seat).length;
    if (needN && un <= needN) { const keep = cand.filter(m => m.t !== 'place' || m.d === 'p' || /^(ax|en)/.test(m.to)); if (keep.length) cand2 = keep; }
  }
  let scored = cand2.filter(m => m.t === 'place' || m.t === 'toss').map(m => { const j = judge(G, m, seat); return { m, s: base - j.c, x: j.x }; });
  scored.sort((a, b) => b.s - a.s);
  if (scored.some(x => !x.x)) scored = scored.filter(x => !x.x);   // never a placement that loses for sure while a safe one exists
  if (level !== 'easy' || rand() < 0.6) { const free = freeAction(G, seat, cand, base); if (free) return free; }
  if (opt.eps && rand() < opt.eps && scored.length > 1) return scored[Math.min(scored.length - 1, 1 + Math.floor(rand() * 2))].m;   // exploration for training data
  if (level === 'easy') {
    // a beginner partner: usually the sensible move, now and then another sensible one (never one that is clearly a disaster)
    const top = scored[0].s, safe = scored.filter(x => x.s > top - 1.0), pool = safe.length ? safe : scored;
    if (rand() < 0.12) return pool[Math.min(pool.length - 1, Math.floor(rand() * 2))].m;
    return pool[0].m;
  }
  const mcp = level === 'hard' ? AI.HMC : AI.NMC;
  if ((level === 'hard' || level === 'normal') && scored.length > 1 && !opt.noMC && !G.open && mcp.samples > 0) return monteCarlo(G, seat, scored, rand, Object.assign(level === 'hard' ? { top: AI.HMC.top, samples: AI.HMC.samples, ms: AI.HMC.ms } : { top: AI.NMC.top, samples: AI.NMC.samples, ms: AI.NMC.ms }, opt));
  return scored[0].m;
}
function freeAction(G, seat, cand, base) {
  const mine = FA.unusedDice(G, seat); if (!mine.length) return null;
  const rem = D.rounds - G.row0 - G.round, can = t => cand.filter(m => m.t === t);
  if (!can('rr').length && !can('adapt').length && !can('antic').length && !can('wt').length) return null;
  const val = {}; for (let v = 1; v <= 6; v++) val[v] = bestFor(G, seat, v, base);
  const fresh = (val[1] + val[2] + val[3] + val[4] + val[5] + val[6]) / 6;
  let best = null;
  const consider = (m, gain, need) => { if (gain > need && (!best || gain > best.g)) best = { m, g: gain }; };
  for (const m of can('adapt')) { const v = G.dice[seat][m.d].v; consider(m, val[7 - v] - val[v], 1.2); }
  for (const m of can('antic')) { const v = G.dice[seat][m.d].v; consider(m, fresh - val[v], 0.5); }
  for (const m of can('wt')) { const v = G.dice[seat][m.d].v; consider(m, fresh - val[v], 1.0); }
  if (best) return best.m;
  if (can('rr').length) { const gain = mine.reduce((s, i) => s + Math.max(0, fresh - val[G.dice[seat][i].v] - 0.25), 0); if (gain > (rem <= 2 ? 0.8 : 1.6)) return can('rr')[0]; }
  return null;
}
function rrMask(G, seat, level, rand) {
  const mine = FA.unusedDice(G, seat), base = cost(G, seat), val = {}; for (let v = 1; v <= 6; v++) val[v] = bestFor(G, seat, v, base);
  const fresh = (val[1] + val[2] + val[3] + val[4] + val[5] + val[6]) / 6, m = [false, false, false, false];
  if (level === 'easy') { for (const i of mine) m[i] = G.dice[seat][i].v <= 2 && rand() < 0.7; return { t: 'rrpick', m }; }
  for (const i of mine) m[i] = val[G.dice[seat][i].v] < fresh - 0.25;
  return { t: 'rrpick', m };
}
function wtPick(G, seat, w2) {
  const base = cost(G, seat), val = {}; for (let v = 1; v <= 6; v++) val[v] = bestFor(G, seat, v, base);
  let best = w2[0], b = 1e9; for (const m of w2) { const v = val[G.dice[seat][m.d].v]; if (v < b) { b = v; best = m; } } return best;
}

// ---------- Monte Carlo over the partner's unknown dice (hard) ----------
function sampleWorld(G, seat, rand) {
  const W2 = FA.cloneLite(G); W2.rng = (Math.floor(rand() * 4294967296) | 0);
  const o = 1 - seat; for (const i of FA.unusedDice(W2, o)) W2.dice[o][i].v = 1 + Math.floor(rand() * 6);
  return W2;
}
function quickMove(S, seat) {
  const mv = FA.validMoves(S, seat).filter(m => m.t === 'place' || m.t === 'toss' || m.t === 'rrpick' || m.t === 'wt2');
  if (!mv.length) return null;
  const pl = distinct(mv, S, seat); if (pl.length === 1) return pl[0];
  let best = pl[0], b = 1e9;
  for (const m of pl) { const c = cost(afterMove(S, m, seat), seat); if (c < b) { b = c; best = m; } }
  return best;
}
function rollout(S, startRound) {
  let guard = 0;
  while (!S.result && S.round === startRound && S.phase === 'place' && guard++ < 24) {
    const seats = FA.pending(S); if (!seats.length) break; const s = seats[0];
    const m = quickMove(S, s); if (!m) break; FA.performMove(S, m, s, true);
  }
  return S;
}
function monteCarlo(G, seat, scored, rand, opt) {
  const K = Math.min(opt.top || 5, scored.length), N = opt.samples || 8, top = scored.slice(0, K), r0 = G.round, tot = top.map(() => 0);
  const t0 = Date.now(), budget = opt.ms || 0;   // time guard: on a slow phone fewer worlds are sampled instead of a long pause
  for (let n = 0; n < N; n++) {
    if (budget && n >= 2 && Date.now() - t0 > budget) break;
    const W0 = sampleWorld(G, seat, rand);
    for (let i = 0; i < K; i++) { const S = FA.cloneLite(W0); FA.performMove(S, top[i].m, seat, true); rollout(S, r0); tot[i] += cost(S, seat); }
  }
  let bi = 0; for (let i = 1; i < K; i++) if (tot[i] < tot[bi] - 1e-9) bi = i;
  return top[bi].m;
}

AI.NMC = AI.NMC || { top: 3, samples: 3, ms: 250 };   // normal: a small Monte Carlo over the partner's unknown dice
AI.HMC = AI.HMC || { top: 5, samples: 10, ms: 450 };   // hard: a bigger one
// ---------- advice for a person: the line's move, corrected ----------
// true when the move does not end the flight and this seat can still fill its Axis / Engines spaces without ending it
function lives(S, seat, m) {
  const T = FA.cloneLite(S); if (!FA.performMove(T, m, seat, true).ok) return false;
  if (T.result) return !!T.result.win; if (T.round !== S.round) return true;
  T.turn = seat;
  if (T.pend) { const next = FA.validMoves(T, seat); return !next.length || next.some(y => lives(T, seat, y)); }
  if (doomed(T, seat)) return false;
  const moves = FA.validMoves(T, seat);
  return ['ax', 'en'].every(k => !T.keys.includes(k + seat) || T.slots[k + seat] || !T.slots[k + (1 - seat)] || moves.some(y => y.t === 'place' && y.to === k + seat && lives(T, seat, y)));
}
const switches = S => ['lg', 'fl', 'br'].reduce((n, k) => n + S.pl.sw[k].reduce((a, x) => a + x, 0), S.pl.ice || 0);
// advise(G, seat, m) -> { m, crash }: never a move that ends the flight while another does not; no die wasted while one can lower gear,
// set flaps or brakes, or reset an alarm on a system still needed. crash = every move left ends the flight.
function advise(G, seat, m) {
  if (!m || m.t !== 'place' || G.phase !== 'place') return { m };
  const S = FA.stripView(G, seat); S.nolog = true; S.turn = seat;
  const all = FA.validMoves(S, seat), places = all.filter(x => x.t === 'place');
  const val = x => (x.d === 'p' ? S.pend.d.val : S.dice[seat][x.d].v) + (x.c || 0);
  const mand = x => x.to === 'ax' + seat || x.to === 'en' + seat;
  const ok = places.filter(x => lives(S, seat, x));
  if (!ok.length) { const rr = !S.pend && all.find(x => x.t === 'rr'); return rr ? { m: rr } : { m: places.find(mand) || m, crash: true }; }
  const rank = list => list.map(x => [x, Math.abs(x.c || 0) * 1000 + Math.min(999, cost(afterMove(S, x, seat), seat))]).sort((a, b) => a[1] - b[1]).map(a => a[0])[0];
  let pick = ok.find(x => x.d === m.d && x.to === m.to && (x.c || 0) === (m.c || 0)) || rank(ok.filter(mand)) || rank(ok);
  if (S.pend) return { m: pick };
  const need = ['ax', 'en'].filter(k => S.keys.includes(k + seat) && !S.slots[k + seat]).length, spare = FA.leftDice(S, seat) > need;
  if (!spare) return { m: pick };
  // another die (with the coffee left) can still make the value this mandatory space was to get
  const free = x => !mand(pick) || x.d !== pick.d || FA.unusedDice(S, seat).some(i => i !== x.d && Math.abs(S.dice[seat][i].v - val(pick)) <= S.coffee - Math.abs(x.c || 0));
  const gain = x => switches(afterMove(S, x, seat)) > switches(S);
  const full = x => x.to.slice(0, 2) === 'co' && S.coffee >= D.coffeeMax;
  const idle = x => full(x) || (x.to.slice(0, 2) === 'ra' && !S.planes[S.pl.pos + val(x) - 2]);
  const stopped = { gear: 'lg', flaps: 'fl', brakes: 'br' };
  const reset = x => { if (FA.SLOT[x.to].grp !== 'alarm') return false; const k = stopped[FA.ALARMS[FA.SLOT[x.to].ix].sys]; return !!k && S.pl.sw[k].some(v => !v); };
  if (!mand(pick) && !gain(pick) && !reset(pick)) { const a = rank(ok.filter(reset)); if (a) return { m: a }; }
  if (!gain(pick) && !reset(pick) && (FA.isFinal(S) || idle(pick))) { const g = rank(ok.filter(x => gain(x) && free(x))); if (g) return { m: g }; }
  if (full(pick)) { const o = rank(ok.filter(x => !full(x) && !mand(x))); if (o) return { m: o }; }
  return { m: pick };
}
AI.advise = advise;
AI.doomed = doomed; AI.brakeFix = brakeFix;
AI.move = move; AI.say = (G, seat) => sayCodes(G, seat); AI.cost = cost; AI.features = features; AI.schedCost = schedCost; AI.score = cost;
if (typeof module === 'object' && module.exports) module.exports = FA;
})(typeof globalThis !== 'undefined' ? globalThis : this);
