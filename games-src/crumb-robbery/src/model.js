/* What the table shows (global SHOW): a small plain picture of the game that follows the events one by one, because the engine is always at the end of the run already. */
const SHOW = (() => {
  const E = CREngine, COACH = 9;   // the coach of box x1 is place 9 on the table, whatever car it stands beside
  function from(G) {
    const V = { cars: G.train.map(c => c.id), kind: {}, spot: {}, him: undefined, insp: G.insp, round: Math.min(4, G.round), step: G.step, tickets: G.tickets.length }; G.tok.forEach((t, i) => V.kind[i] = t.k);
    G.train.forEach((c, i) => { c.in.forEach(t => V.spot[t] = [i, false]); c.on.forEach(t => V.spot[t] = [i, true]); }); if (G.spare !== null) V.spot[G.spare] = 'side'; const x = G.x && G.x.x1; if (x) { x.in.forEach(t => V.spot[t] = [COACH, false]); x.on.forEach(t => V.spot[t] = [COACH, true]); V.x1 = { coach: x.coach, guard: x.guard, horses: x.horses.slice().sort(), guests: x.guests.slice() }; }
    V.b = G.b.map(b => { const n = { bag: 0, cherry: 0, tin: 0, ...(x ? { flask: 0 } : {}), sack: 0, perfume: 0, out: 0, arrow: 0, cake: 0, wanted: 0 }; b.loot.forEach(t => n[G.tok[t].k] = (n[G.tok[t].k] || 0) + 1); return { ...(x ? { guest: b.guest || '', off: b.out === 'gone' || b.out === 'horse' } : {}), who: b.who, seat: b.seat, car: b.out === 'coach' ? COACH : b.car, roof: b.roof, n, corks: b.corks.length, hit: b.hit, tip: b.tip || 0, sum: b.loot.reduce((a, t) => a + G.tok[t].v, 0) + (b.tip || 0) }; });
    V.stack = G.stack.map((x, i) => ({ ...x, k: G.c[x.c].k, b: G.c[x.c].b, seen: !x.down || i < G.step || (G.ask && i === G.step) })); X2.from(G, V); PACK.from(G, V);
    V.b.forEach((b, i) => { b.npc = G.b[i].npc; }); V.own = {}; G.c.forEach((c, i) => { const T = c.own && G.b[c.b] && (E.BOX[G.b[c.b].npc] || {}).text; if (T && T[c.own]) V.own[i] = T[c.own][0]; }); return V;   // own: the names on the plan cards of a raccoon the game runs
  }
  function apply(V, e, G) { plain(V, e, G); X2.apply(V, e, G); PACK.apply(V, e, G); }
  function plain(V, e, G) {
    const b = V.b[e.b], x = V.b[e.at], X = V.x1, to = e.coach ? COACH : e.to, horse = (c, d) => { X.horses.splice(X.horses.indexOf(c), 1, ...(d === undefined ? [] : [d])); X.horses.sort(); };
    switch (e.e) {
      case 'dash': b.car = to; break; case 'climb': b.roof = e.roof; break; case 'flee': b.roof = true; break; case 'slide': b.car = to; break; case 'inspector': V.insp = e.to; break;
      case 'grab': delete V.spot[e.tok]; b.n[e.k] = (b.n[e.k] || 0) + 1; b.sum += G.tok[e.tok].v; break; case 'pop': b.corks = e.left; x.hit++; x.stuck = (x.stuck || 0) + 1; break; case 'ticket': b.hit++; b.fined = 1; break;   // stuck, fined: what sticks on his face until the round ends
      case 'drop': b.n[e.k]--; b.sum -= G.tok[e.tok].v; V.spot[e.tok] = [e.coach ? COACH : e.car, e.roof]; break; case 'snatch': V.b[e.from].n[e.k || 'bag']--; b.n[e.k || 'bag']++; V.b[e.from].sum -= G.tok[e.tok].v; b.sum += G.tok[e.tok].v; break;
      case 'tin': V.spot[e.tok] = [e.car, false]; break; case 'fine': V.spot[e.tok] = [e.car, !e.inside]; b.n.bag--; b.sum -= G.tok[e.tok].v; break; case 'tip': b.tip = 250; b.sum += 250; break;
      case 'step': V.step = e.i; if (!V.stack[e.i]) V.stack[e.i] = { s: e.s, k: e.k, b: e.b, t: 9, seen: true }; if (V.stack[e.i]) { V.stack[e.i].seen = true; V.stack[e.i].k = e.k; V.stack[e.i].b = e.b; } break; case 'round': V.stack = []; V.step = 0; V.round = e.n - 1; break;
      case 'arrive': b.car = e.car; b.off = false; X.horses.push(e.car); X.horses.sort(); break; case 'gallop': V.b.forEach(q => { if (q.off) q.car = e.car - 1; }); break;
      case 'ride': b.car = to; b.roof = false; horse(e.from, e.to); break; case 'away': b.car = e.car; b.off = true; b.roof = false; horse(e.car); break; case 'tired': e.cars.forEach(c => horse(c)); break;
      case 'goose': X.guard = e.to; break; case 'coach': X.coach = e.to; X.guard = e.guard; X.horses = e.horses.slice().sort(); break; case 'guest': b.guest = e.guest; X.guests = X.guests.filter(g => g !== e.guest); break;
      case 'horses': X.horses = e.horses.slice().sort(); break; case 'drink': delete V.spot[e.tok]; break; case 'flask': if (e.empty) b.n.flask--; break; case 'reveal': V.stack.forEach((q, i) => { if (G.stack[i] && !G.stack[i].down) q.seen = true; }); break;
    }
  }
  const same = (A, B) => ['insp', 'round'].filter(k => A[k] !== B[k]).concat(A.b.flatMap((b, i) => ['car', 'roof', 'corks', 'hit', 'sum', 'guest', 'off'].filter(k => b[k] !== B.b[i][k]).map(k => i + k).concat(Object.keys(b.n).filter(k => b.n[k] !== B.b[i].n[k]).map(k => i + k))), JSON.stringify(Object.entries(A.spot).sort()) === JSON.stringify(Object.entries(B.spot).sort()) ? [] : ['spot'], JSON.stringify(A.x1) === JSON.stringify(B.x1) ? [] : ['x1']);
  return { from, apply, same, COACH };
})();
