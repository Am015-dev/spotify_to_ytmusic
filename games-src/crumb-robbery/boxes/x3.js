// x3, the charmer: a raccoon the game runs. It wants the jewels (the cherries).
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : root.CREngine, N = node ? require('./npc.js') : root.CRNpc, { ev, meet, gain } = E.inner;
  const ORDER = ['cherry', 'tin', 'bag'], jewels = (G, c) => [...G.train[c].in, ...G.train[c].on].filter(t => G.tok[t].k === 'cherry').length;
  function walk(G, i) { // towards the side with most jewels on the floor (front on a tie); on the roof up to three cars, to the fullest one
    const b = G.b[i], d = N.way(G, i, c => jewels(G, c)); let to = b.car + d;
    if (b.roof) for (let k = 2; k <= 3; k++) { const c = b.car + d * k; if (c >= 0 && c < G.train.length && jewels(G, c) > jewels(G, N.car(G, to))) to = c; }
    N.go(G, i, to);
  }
  function charm(G, i) { // everybody comes one step nearer
    const me = G.b[i]; ev(G, 'npc', { b: i, say: 'Velvet charms: everybody comes one step closer.' });
    for (const j of N.others(G, i)) { const x = G.b[j]; if (x.car !== me.car) { x.car += Math.sign(me.car - x.car); ev(G, 'slide', { b: j, to: x.car, why: 'charmed' }); } else if (x.roof !== me.roof) { x.roof = me.roof; ev(G, 'climb', { b: j, car: x.car, roof: x.roof }); } }
    meet(G, i);
  }
  function theft(G, i) {
    let n = 0; for (const j of N.here(G, i)) { const x = G.b[j], t = x.loot.find(t => G.tok[t].k === 'cherry'); if (t === undefined) continue; x.loot.splice(x.loot.indexOf(t), 1); gain(G, i, t); n++; ev(G, 'snatch', { b: i, from: j, tok: t, why: 'Velvet' }); }
    if (!n) N.nothing(G, i, 'grab', 'nobody here has a cherry');
  }
  N.npc({ id: 'x3', name: 'Velvet', about: 'Velvet runs itself and wants the cherries. It charms you closer and takes them.',
    cards: [['move', 2, 'dash'], ['punch', 1, 'shove'], ['rob', 2, 'grab'], ['charm', 2, 'whistle'], ['theft', 1, 'grab']], bags: 0,
    ready(G, i) { G.b[i].loot.push(N.tok(G, 'cherry', 500, [G.seats])); G.train.slice(1).forEach(c => c.in.push(N.tok(G, 'cherry', 500))); },
    play(G, i, own) { if (own === 'move') walk(G, i); else if (own === 'punch') N.punchAll(G, i, ORDER); else if (own === 'rob') N.rob(G, i, ORDER); else if (own === 'charm') charm(G, i); else theft(G, i); },
    meet: (G, by, L) => L.filter(j => !G.b[j].npc)   // it stays beside the Inspector: no ticket, no flight
  });
})(this);
