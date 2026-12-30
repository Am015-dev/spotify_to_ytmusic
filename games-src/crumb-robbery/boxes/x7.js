// x7, the hunter of the Royal Cake: a raccoon the game runs. The cake (1500) stands on the engine in place of the first tin; whoever has it is hunted, and with it at the end the hunter wins.
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : root.CREngine, N = node ? require('./npc.js') : root.CRNpc, { ev, gain } = E.inner, ORDER = ['cake', 'tin', 'cherry', 'bag'];
  const cake = (G, L) => L.find(t => t >= 0 && G.tok[t].k === 'cake');
  function where(G) { // {car, roof, by: who holds it}
    for (let by = 0; by < G.b.length; by++) if (cake(G, G.b[by].loot) !== undefined) return { car: G.b[by].car, roof: G.b[by].roof, by };
    for (let car = 0; car < G.train.length; car++) for (const roof of [false, true]) if (cake(G, G.train[car][roof ? 'on' : 'in']) !== undefined) return { car, roof };
  }
  function run(G, i, at) { const b = G.b[i], d = at.car - b.car; if (!d) return N.nothing(G, i, 'dash', 'it is in the right car already'); N.go(G, i, b.car + Math.sign(d) * Math.min(b.roof ? 2 : 1, Math.abs(d))); }
  function grab(G, i, at) {
    if (at.by === i) return ev(G, 'npc', { b: i, say: 'Moth hugs the Royal Cake.' }); if (at.by !== undefined) return N.nothing(G, i, 'grab', 'somebody holds the Royal Cake');
    const b = G.b[i], L = N.loot(G, b), t = cake(G, L); L.splice(L.indexOf(t), 1); gain(G, i, t); ev(G, 'grab', { b: i, tok: t, k: 'cake', car: b.car, roof: b.roof });
  }
  const pop = (G, i) => N.popAll(G, i, { neutral: true, then: (G, i, j) => { if (cake(G, G.b[j].loot) !== undefined) N.lose(G, j, ['cake']); } }), shove = (G, i) => N.punchAll(G, i, ORDER);
  N.npc({ id: 'x7', name: 'Moth', fig: 'moth', about: 'Moth runs itself and hunts the Royal Cake. If it has the cake at the end, everybody else loses.', says: '8 plan cards and the Royal Cake', news: 'Moth joins: guard the Royal Cake.', hidden: true,
    rules: 'The Royal Cake, 1500 crumbs, stands on the engine in place of the Cake Tin. Moth is run by the game. If Moth has the cake at the end, it wins and all of you lose; if not, most crumbs wins. Its first plan of every round lies face down. Three corks on it stop its next plan.',
    text: { graborrun: ['Grab / Run', 'Beside the cake: takes it. Else one car closer to it, two on a roof.'], graborclimb: ['Grab / Climb', 'Beside the cake: takes it. Else up to the roof, or down.'], shoveorrun: ['Shove / Run', 'Beside the cake: shoves everybody there. Else runs closer to it.'], pop: ['Pop all', 'Everybody in sight gets a cork. Who has the cake drops it.'], shove: ['Shove all', 'Everybody beside it drops loot, the cake first, then tin, cherry, bag, and slides one car back.'], climbpop: ['Climb, Pop', 'Changes floor, then pops everybody in sight.'], shoo: ['Shoo', 'The Inspector walks one car away from the cake.'] },
    cards: [['graborrun', 2, 'grab'], ['graborclimb', 1, 'grab'], ['shoveorrun', 1, 'shove'], ['pop', 1, 'pop'], ['shove', 1, 'shove'], ['climbpop', 1, 'pop'], ['shoo', 1, 'whistle']], bags: 0,
    ready(G) { Object.assign(G.tok[G.train[0].in.find(t => G.tok[t].k === 'tin')], { k: 'cake', v: 1500 }); },
    play(G, i, own) {
      const at = where(G), b = G.b[i], here = at.car === b.car && at.roof === b.roof;
      if (own === 'pop') pop(G, i); else if (own === 'shove') shove(G, i); else if (own === 'climbpop') { N.floor(G, i, !b.roof); pop(G, i); } else if (own === 'shoo') N.shoo(G, i, at.car);
      else if (here) (own === 'shoveorrun' ? shove : grab)(G, i, at); else if (own === 'graborclimb') N.floor(G, i, !b.roof); else run(G, i, at);
    },
    win(G, res, me) { if (cake(G, G.b[G.x.npc.i].loot) !== undefined) { res.winners = []; res.npcWins = true; me.why = 'Moth has the Royal Cake. Crumbs do not count then.'; } return res; },
    // for ai.js: a cake in Moth's paws is everybody's loss, the more the later
    value: (G, me, v) => where(G).by === G.x.npc.i ? v - 350 * (G.round + 1) : v,
    rate: (G, ask, o, v) => ask.k === 'shove' && o.drop === 'cake' ? v + (G.b[o.b].seat === G.b[ask.b].seat ? -1500 : 1500) : v
  });
})(this);
