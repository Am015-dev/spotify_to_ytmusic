/* What the table shows (global SHOW): a small plain picture of the game that follows the events one by one, because the engine is always at the end of the run already. */
const SHOW = (() => {
  const E = CREngine;
  function from(G) {
    const V = { cars: G.train.map(c => c.id), kind: {}, spot: {}, him: undefined, insp: G.insp, round: Math.min(4, G.round), step: G.step, tickets: G.tickets.length }; G.tok.forEach((t, i) => V.kind[i] = t.k);
    G.train.forEach((c, i) => { c.in.forEach(t => V.spot[t] = [i, false]); c.on.forEach(t => V.spot[t] = [i, true]); }); if (G.spare !== null) V.spot[G.spare] = 'side';
    V.b = G.b.map(b => { const n = { bag: 0, cherry: 0, tin: 0, sack: 0, cake: 0, wanted: 0 }; b.loot.forEach(t => n[G.tok[t].k]++); return { who: b.who, seat: b.seat, car: b.car, roof: b.roof, n, corks: b.corks.length, hit: b.hit, tip: b.tip || 0, sum: b.loot.reduce((a, t) => a + G.tok[t].v, 0) + (b.tip || 0) }; });
    V.stack = G.stack.map((x, i) => ({ ...x, k: G.c[x.c].k, b: G.c[x.c].b, seen: !x.down || i < G.step || (G.ask && i === G.step) })); X2.from(G, V);
    V.b.forEach((b, i) => { b.npc = G.b[i].npc; }); V.own = {}; G.c.forEach((c, i) => { const T = c.own && G.b[c.b] && (E.BOX[G.b[c.b].npc] || {}).text; if (T && T[c.own]) V.own[i] = T[c.own][0]; }); return V;   // own: the names on the plan cards of a raccoon the game runs
  }
  function apply(V, e, G) { plain(V, e, G); X2.apply(V, e, G); }
  function plain(V, e, G) {
    const b = V.b[e.b], x = V.b[e.at];
    switch (e.e) {
      case 'dash': b.car = e.to; break; case 'climb': b.roof = e.roof; break; case 'flee': b.roof = true; break; case 'slide': b.car = e.to; break; case 'inspector': V.insp = e.to; break;
      case 'grab': delete V.spot[e.tok]; b.n[e.k]++; b.sum += G.tok[e.tok].v; break; case 'pop': b.corks = e.left; x.hit++; x.stuck = (x.stuck || 0) + 1; break; case 'ticket': b.hit++; b.fined = 1; break;   // stuck, fined: what sticks on his face until the round ends
      case 'drop': b.n[e.k]--; b.sum -= G.tok[e.tok].v; V.spot[e.tok] = [e.car, e.roof]; break; case 'snatch': V.b[e.from].n[e.k || 'bag']--; b.n[e.k || 'bag']++; V.b[e.from].sum -= G.tok[e.tok].v; b.sum += G.tok[e.tok].v; break;
      case 'tin': V.spot[e.tok] = [e.car, false]; break; case 'fine': V.spot[e.tok] = [e.car, !e.inside]; b.n.bag--; b.sum -= G.tok[e.tok].v; break; case 'tip': b.tip = 250; b.sum += 250; break;
      case 'step': V.step = e.i; if (!V.stack[e.i]) V.stack[e.i] = { s: e.s, k: e.k, b: e.b, t: 9, seen: true }; if (V.stack[e.i]) { V.stack[e.i].seen = true; V.stack[e.i].k = e.k; V.stack[e.i].b = e.b; } break; case 'round': V.stack = []; V.step = 0; V.round = e.n - 1; break;
    }
  }
  const same = (A, B) => ['insp', 'round'].filter(k => A[k] !== B[k]).concat(A.b.flatMap((b, i) => ['car', 'roof', 'corks', 'hit', 'sum'].filter(k => b[k] !== B.b[i][k]).map(k => i + k).concat(Object.keys(b.n).filter(k => b.n[k] !== B.b[i].n[k]).map(k => i + k))), JSON.stringify(Object.entries(A.spot).sort()) === JSON.stringify(Object.entries(B.spot).sort()) ? [] : ['spot']);
  return { from, apply, same };
})();
