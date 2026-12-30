// x5, the firecracker: a raccoon the game runs. Every round it lays a cracker in its car; one of its plans sets them all off. Whoever flies off the train hands it a pass of 500 and needs a plan to get back in.
// State beside npc.js: G.x.npc.tnt = cars with a cracker, all = number of passes, won. A raccoon beside the train: out 'side', car = where it gets back in.
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : root.CREngine, N = node ? require('./npc.js') : root.CRNpc, { ev, meet, gain, range, inSight } = E.inner;
  const ORDER = ['tin', 'cherry', 'bag'], CRACKERS = 5, PASS = 500, X = G => G.x.npc, passes = (G, b) => b.loot.filter(t => G.tok[t].k === 'out');
  Object.assign(E.WHY, { bang: 'no firecracker lies on the train' });
  function off(G, i, j) { // thrown off beside its car: a pass goes to the raccoon that did it
    const b = G.b[j], t = passes(G, b)[0]; b.out = 'side'; ev(G, 'thrown', { b: j, by: i, car: b.car }); if (t === undefined) return;
    b.loot.splice(b.loot.indexOf(t), 1); gain(G, i, t); ev(G, 'badge', { b: i, from: j, tok: t }); if (passes(G, G.b[i]).length === X(G).all) X(G).won = true;
  }
  const push = (G, i, j, to, why) => { if (to < 0 || to >= G.train.length) off(G, i, j); else N.move(G, j, to, why, i); };
  function punch(G, i) {
    const L = N.here(G, i); if (!L.length) return N.nothing(G, i, 'shove', E.WHY.shove);
    for (const j of L) { const to = G.b[j].car + 1; ev(G, 'shove', { b: i, at: j, to: N.car(G, to) }); N.lose(G, j, ORDER); push(G, i, j, to, 'shoved'); }
  }
  function lay(G, i) { const x = X(G), car = G.b[i].car; if (x.tnt.length >= CRACKERS || x.tnt.includes(car)) return; x.tnt.push(car); ev(G, 'tnt', { b: i, car }); }
  function bang(G, i) {
    const x = X(G), cars = x.tnt; if (!cars.length) return N.nothing(G, i, 'bang', E.WHY.bang); x.tnt = []; ev(G, 'bang', { b: i, cars });
    for (const c of cars) { const t = G.train[c]; [t.in, t.on] = [t.on, t.in]; } for (const j of N.others(G, i)) if (cars.includes(G.b[j].car)) off(G, i, j);
  }
  function stop(G) { // all passes: the night is over, the plans still lying go back to their owners
    for (const q of G.stack.splice(G.step + 1)) G.p[q.s].deck.push(q.c); G.over = true; G.end = 2;
  }
  N.npc({ id: 'x5', fig: 'fuse', name: 'Fuse', about: 'Fuse runs itself. Its firecrackers throw raccoons off the train.', says: '8 plan cards, 5 firecrackers and 12 passes', news: 'Fuse joins: keep off its firecrackers.',
    rules: 'Fuse is one more raccoon run by the game, and it can win. Every round starts with a firecracker in its car. Bang sets all of them off: everybody inside and on the roof flies off, and the loot changes floor. You start with two train passes, 500 each. Thrown off, you lose one to Fuse, and your next plan only brings you back in. All passes, and Fuse wins at once. It never takes the Top Popper prize. Three corks on it stop its next plan.',
    text: { move: ['Dash', 'One car towards most raccoons, on a roof two.'], climb: ['Climb', 'Up to the roof, or back inside.'], fire: ['Pop', 'A cork for everybody in sight. They slide one car on, or off the train.'], punch: ['Shove', 'Everybody beside it drops loot, tin first, and goes one car back, or off the train.'], bang: ['Bang', 'All firecrackers go off. Everybody in those cars and on their roofs flies off the train.'] },
    cards: [['move', 2, 'dash'], ['climb', 1, 'climb'], ['fire', 2, 'pop'], ['punch', 2, 'shove'], ['bang', 1, 'bang']], bags: 0,
    ready(G, i) { const x = X(G); G.b[i].car = G.train.length - 3; x.tnt = []; x.all = 2 * G.seats; for (const b of G.b.slice(0, i)) for (let k = 0; k < (G.duel ? 1 : 2); k++) b.loot.push(N.tok(G, 'out', PASS, range(G.seats + 1))); lay(G, i); },
    after(G, i) { if (G.round < 4) lay(G, i); },   // nobody moves between the end of a round and the next one
    play(G, i, own) {
      const b = G.b[i]; if (own === 'move') N.go(G, i, b.car + N.way(G, i, N.crowd(G, i)) * (b.roof ? 2 : 1)); else if (own === 'climb') N.floor(G, i, !b.roof); else if (own === 'punch') punch(G, i); else if (own === 'bang') bang(G, i);
      else N.popAll(G, i, { neutral: true, then(G, i, j) { const x = G.b[j]; push(G, i, j, x.car + Math.sign(x.car - b.car), 'Kickback'); } }); if (X(G).won) stop(G);
    },
    other(G, st) { const i = G.c[st.c].b, b = G.b[i]; if (!b.out) return false; b.out = b.roof = false; ev(G, 'back', { b: i, car: b.car }); meet(G, i); return true; },
    win(G, R, me) { if (X(G).won) { R.winners = []; R.npcWins = R.passes = true; return R; } return N.richest(R, me); },
    // for the computer players: a car with a cracker is a bad place while its Bang is still to come
    worth(G, i) { const b = G.b[i]; return b.npc ? 0 : b.out ? -250 : X(G).tnt.includes(b.car) ? -160 : 0; },
    rate: (G, A, o, v) => o.car !== undefined && A.k === 'dash' && X(G).tnt.includes(o.car) ? v - 140 : v, value: (G, me, v) => X(G).won ? -4000 : v
  });
  const API = { passes, PASS }; if (node) module.exports = API; else root.CRX5 = API;
})(this);
