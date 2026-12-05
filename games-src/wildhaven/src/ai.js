// Wildhaven computer players: easy / normal / hard for any seat (also the solo player). Deterministic per seed.
//   WHAI.choose(G, level) -> one legal move for the seat that must decide now.
var WHAI = (function () {
  var WH_ = (typeof module !== 'undefined' && typeof require === 'function') ? require('./engine.js') : WH;
  var CFG = {
    easy: { noise: 0.55, roll: 0, cand: 6, depth: 0 },
    normal: { noise: 0, roll: 5, cand: 14, depth: 8 },
    hard: { noise: 0, roll: 12, cand: 60, depth: 14, fin: true },
  };
  function hash(G) { var h = (G.seed * 2654435761 + G.turn * 40503 + G.pend.length * 977 + G.log.length * 131) >>> 0; return h; }
  function rng(st) { st.v = (st.v * 1103515245 + 12345) % 2147483648; return st.v / 2147483648; }
  function lite(G) { var l = G.log; G.log = []; var c = JSON.parse(JSON.stringify(G)); G.log = l; return c; }
  // evaluation weights (tunable; WHW env override is for the tuning harness only)
  var W = { m: 0.15, m2: 0.05, inc: 0.12, occ: 5, x: 0.6, rep: 0.6, up: 2.5, wk: 1.5, pz: 2.2, un: 1.8, hb: 0.4, hcap: 6, fit: 0.3, fitCap: 14, unfit: 0.12,
    sl: 0.08, cell: 0.4, urg: 8, pace: 4, fin: 1, vpw: 1 };
  try { if (typeof process !== 'undefined' && process.env && process.env.WHW) { var o = JSON.parse(process.env.WHW); for (var k in o) W[k] = o[k]; } } catch (e) { }
  function freeCells(G, s) {
    var p = G.pl[s], I = WH_.MAP.info(p.map), used = {}, free = 0;
    p.bld.forEach(function (b) { b.cells.forEach(function (k) { used[k] = 1; }); });
    I.keys.forEach(function (k) { if (I.buildable(k) && !used[k]) free++; });
    return free;
  }
  // keep the map for real enclosures: 1-hex fillers only while there is room to spare, 1-hex enclosures only for a hand animal that needs one
  function prune(G, s, L) {
    if (!L.some(function (m) { return m.t === 'build'; })) return L;
    var p = G.pl[s], free = freeCells(G, s), v = WH_.vp(G, s), late = v > -22;
    var need1 = p.hand.some(function (c) { var a = WH_.CARD[c]; return a.type === 'animal' && a.std && a.size <= 1 && !WH_.homes(G, s, a).length; });
    var nk = 0, npv = 0; p.bld.forEach(function (b) { if (b.type === 'kiosk') nk++; else if (b.type === 'pavilion') npv++; });
    var R = L.filter(function (m) {
      if (m.t !== 'build') return true;
      if (m.b === 'enc1') return need1 || late;
      if (m.b === 'kiosk') return late || (nk < 2 && free > 14);
      if (m.b === 'pavilion') return late || (npv < 2 && free > 14);
      return true;
    });
    return R.length ? R : L;
  }
  function evalSeat(G, s, hard) {
    var p = G.pl[s], v = WH_.vp(G, s), v0 = v;
    if (G.over) return v * 10;
    // stock is worth less the closer the game is to its end
    var tl = G.solo ? G.soloLeft + Math.max(0, 5 - G.soloRound) * 3 : Math.max(1, -v0 / W.pace);
    var sc = Math.min(1, tl / W.urg), left = G.solo ? Math.max(0, 5 - G.soloRound) : Math.min(Math.max(0, 7 - G.breaks), tl / 6);
    var inc = WH_.incomeOf(G, s) + WH_.kioskIncome(G, s);
    var st = Math.min(p.money, 30) * W.m + Math.max(0, p.money - 30) * W.m2 + inc * W.inc * left + p.x * W.x;
    var dur = p.rep * W.rep + Object.keys(p.up).length * W.up + p.wTotal * W.wk + p.partners.length * W.pz + p.unis.length * W.un;   // lasting engine: not discounted near the end
    var occN = 0; p.bld.forEach(function (b) { if (b.occ) occN += (b.an ? b.an.length : 1); });
    dur += occN * W.occ;
    var ha = 0;   // hand: an animal that already has a home and can be paid is nearly points
    p.hand.forEach(function (c) {
      var a = WH_.CARD[c];
      if (a && a.type === 'animal') {
        var ok = WH_.reqOk(G, s, a), hm = ok && WH_.homes(G, s, a).length > 0, pay = p.money >= WH_.animalCost(G, s, a, 0);
        ha += hm ? Math.min(W.fitCap, W.fit * (a.ap + 2.5 * a.cp + 1.2 * a.rp + 2) * (pay ? 1 : 0.6)) : ok ? W.hb + a.ap * W.unfit : W.hb * 0.6;
      } else ha += W.hb;
    });
    st += Math.min(ha, W.fitCap * 1.5);
    st += Math.min(freeCells(G, s), 24) * W.cell;   // free map hexes are room for enclosures
    st -= Math.max(0, p.hand.length - p.handLimit) * 0.4;
    for (var i = 0; i < 5; i++) st += (i + 1) * W.sl * (p.slots[i] === 'animals' ? 1.4 : p.slots[i] === 'cards' ? 0.5 : 1);
    v = v * W.vpw + st * sc + dur;
    if (hard) p.finals.forEach(function (f) { v += WH_.finalPoints(G, s, f) * (p.finals.length > 1 ? 0.6 : 1.2) * W.fin; });
    return v;
  }
  function sample(L, n, st) {
    if (L.length <= n) return L.slice();
    var keep = L.filter(function (m) { return m.t === 'done' || m.t === 'skip' || m.t === 'stop' || m.t === 'act' || m.t === 'xtok'; }).slice(0, n);
    var rest = L.filter(function (m) { return keep.indexOf(m) < 0; });
    // build / sponsor placements: spread over the building types first (a few shapes each), then fill at random
    var seen = {};
    rest = rest.filter(function (m) {
      if (m.t !== 'build' && !(m.t === 'sponsor' && m.cells)) return true;
      var key = m.t + (m.b || m.c); seen[key] = (seen[key] || 0) + 1;
      if (seen[key] === 1 || (seen[key] < 4 && rng(st) < 0.3)) { if (keep.length < n) keep.push(m); return false; }
      return true;
    });
    while (keep.length < n && rest.length) keep.push(rest.splice(Math.floor(rng(st) * rest.length), 1)[0]);
    return keep;
  }
  // play out the rest of this seat's own decisions greedily (1-step), then evaluate
  function rollout(G, s, cfg, st, depth) {
    var d = 0;
    while (!G.over && G.pend.length && d < depth) {
      var e = G.pend[G.pend.length - 1];
      if (e.seat !== s || e.k === 'turn') break;
      var L = sample(prune(G, s, WH_.legal(G)), cfg.roll, st), best = null, bv = -1e9;
      for (var i = 0; i < L.length; i++) { var c = lite(G); WH_.apply(c, L[i]); var v = evalSeat(c, s, cfg.fin); if (v > bv) { bv = v; best = L[i]; } }
      if (!best) break;
      WH_.apply(G, best); d++;
    }
    return evalSeat(G, s, cfg.fin);
  }
  function choose(G, level) {
    var cfg = CFG[level] || CFG.normal, L = WH_.legal(G), st = { v: hash(G) || 1 };
    if (L.length === 1) return L[0];
    var e = G.pend[G.pend.length - 1], s = e.seat;
    if (cfg.noise && rng(st) < cfg.noise) {   // easy: often a plain random choice (but never a silly pass when something else exists)
      var nz = L.filter(function (m) { return m.t !== 'skip' && m.t !== 'stop' && m.t !== 'xtok'; });
      var pool = nz.length ? nz : L; return pool[Math.floor(rng(st) * pool.length)];
    }
    if (cfg.prune !== false) L = prune(G, s, L);
    var C = sample(L, cfg.cand, st), best = C[0], bv = -1e9;
    for (var i = 0; i < C.length; i++) {
      var c = lite(G); WH_.apply(c, C[i]);
      var v = cfg.depth ? rollout(c, s, cfg, st, cfg.depth) : evalSeat(c, s, false);
      v += rng(st) * 0.01;
      if (v > bv) { bv = v; best = C[i]; }
    }
    return best;
  }
  return { choose: choose, evalSeat: evalSeat, LEVELS: ['easy', 'normal', 'hard'] };
})();
if (typeof module !== 'undefined') module.exports = WHAI;
