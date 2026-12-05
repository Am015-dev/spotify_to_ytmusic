// Wildhaven computer players: easy / normal / hard for any seat (also the solo player). Deterministic per seed.
//   WHAI.choose(G, level) -> one legal move for the seat that must decide now.
var WHAI = (function () {
  var WH_ = (typeof module !== 'undefined' && typeof require === 'function') ? require('./engine.js') : WH;
  var CFG = {
    easy: { noise: 0.55, roll: 0, cand: 6, depth: 0 },
    normal: { noise: 0, roll: 5, cand: 14, depth: 8 },
    hard: { noise: 0, roll: 10, cand: 30, depth: 14 },
  };
  function hash(G) { var h = (G.seed * 2654435761 + G.turn * 40503 + G.pend.length * 977 + G.log.length * 131) >>> 0; return h; }
  function rng(st) { st.v = (st.v * 1103515245 + 12345) % 2147483648; return st.v / 2147483648; }
  function lite(G) { var l = G.log; G.log = []; var c = JSON.parse(JSON.stringify(G)); G.log = l; return c; }
  function evalSeat(G, s, hard) {
    var p = G.pl[s], left = G.solo ? Math.max(0, 5 - G.soloRound) : Math.max(0, 7 - G.breaks);
    var v = WH_.vp(G, s);
    if (G.over) return v * 10;
    var inc = WH_.incomeOf(G, s) + WH_.kioskIncome(G, s);
    v += Math.min(p.money, 30) * 0.4 + Math.max(0, p.money - 30) * 0.15 + inc * 0.25 * left + p.x * 0.9 + p.rep * 0.6;
    v += Object.keys(p.up).length * 2.5 + p.wTotal * 1.5 + p.partners.length * 2.2 + p.unis.length * 1.8;
    var ha = 0; p.hand.forEach(function (c) { var a = WH_.CARD[c]; ha += a && a.type === 'animal' && WH_.reqOk(G, s, a) ? 1.3 : 0.5; });
    v += Math.min(ha, 6);
    var empty = 0; p.bld.forEach(function (b) { if (/^enc/.test(b.type) && !b.occ) empty += b.cells.length; });
    v += Math.min(empty, 8) * 0.35 * (left > 1 ? 1 : 0.3);
    v -= Math.max(0, p.hand.length - p.handLimit) * 0.4;
    if (hard) {
      v += p.leftUsed.filter(Boolean).length * 0.5;
      p.finals.forEach(function (f) { v += WH_.finalPoints(G, s, f) * 1.5; });
    }
    return v;
  }
  function sample(L, n, st) {
    if (L.length <= n) return L.slice();
    var keep = L.filter(function (m) { return m.t === 'done' || m.t === 'skip' || m.t === 'stop' || m.t === 'act' || m.t === 'xtok'; }).slice(0, n);
    var rest = L.filter(function (m) { return keep.indexOf(m) < 0; });
    while (keep.length < n && rest.length) keep.push(rest.splice(Math.floor(rng(st) * rest.length), 1)[0]);
    return keep;
  }
  // play out the rest of this seat's own decisions greedily (1-step), then evaluate
  function rollout(G, s, cfg, st, depth) {
    var d = 0;
    while (!G.over && G.pend.length && d < depth) {
      var e = G.pend[G.pend.length - 1];
      if (e.seat !== s || e.k === 'turn') break;
      var L = sample(WH_.legal(G), cfg.roll, st), best = null, bv = -1e9;
      for (var i = 0; i < L.length; i++) { var c = lite(G); WH_.apply(c, L[i]); var v = evalSeat(c, s, cfg === CFG.hard); if (v > bv) { bv = v; best = L[i]; } }
      if (!best) break;
      WH_.apply(G, best); d++;
    }
    return evalSeat(G, s, cfg === CFG.hard);
  }
  function choose(G, level) {
    var cfg = CFG[level] || CFG.normal, L = WH_.legal(G), st = { v: hash(G) || 1 };
    if (L.length === 1) return L[0];
    var e = G.pend[G.pend.length - 1], s = e.seat;
    if (cfg.noise && rng(st) < cfg.noise) {   // easy: often a plain random choice (but never a silly pass when something else exists)
      var nz = L.filter(function (m) { return m.t !== 'skip' && m.t !== 'stop' && m.t !== 'xtok'; });
      var pool = nz.length ? nz : L; return pool[Math.floor(rng(st) * pool.length)];
    }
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
