// deal.js: what the first three rounds deal me (RCDeal), so that my cards ask me something. Printed cards and rules stay: only the order in a pile and the shuffle of my match are chosen. Also for rules-test.js.
(function (root) { 'use strict';
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : root.RCEngine, ASK = ['lookout', 'mole', 'blocks', 'soloist', 'broom'];
  // on top of pile A: four cards that ask and one that does not, so any two of the five hold one that asks
  function offer(G, l) {
    if (G.round > 3 || l !== 'A') return; const P = G.pile.A, ids = i => G.k[P[i]], want = [], take = f => { for (let i = P.length - 1; i >= 0 && want.length < 5; i--) if (!want.includes(P[i]) && f(ids(i), P[i])) { want.push(P[i]); return true; } return false; };
    for (const a of ASK) if (want.length < 4) take(x => x === a);
    while (want.length < 4 && take(x => ASK.includes(x)));
    take(x => !ASK.includes(x));
    let top = P.length - 1; for (const c of want) { const i = P.indexOf(c); P[i] = P[top]; P[top--] = c; }
  }
  // L = the rivals' choices that are still to come. A shuffle in which my match asks me something
  function question(G, L, pump) {
    if (G.round > 3 || !L.length) return false; const s0 = G.rng, base = JSON.stringify(G);
    for (let n = 0; n < 150; n++) { const H = JSON.parse(base); H.rng = s0 + n * 7919 | 0; for (const x of L) E.act(H, x[0], x[1]); const m = H.m.find(m => m.seat.indexOf(0) > -1); if (!m) return false; if (m.ask && m.seat[m.ask.side] === 0) { G.rng = s0 + n * 7919 | 0; return true; } pump(H); if (m.ask && m.seat[m.ask.side] === 0) { G.rng = s0 + n * 7919 | 0; return true; } }
    return false;
  }
  const API = { ASK, offer, question }; if (node) module.exports = API; else root.RCDeal = API;
})(this);
