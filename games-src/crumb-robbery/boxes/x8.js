// x8, the outlaw: a raccoon the game runs. It pops at everybody with twelve corks, 250 crumbs for each, and hates to meet the Inspector: who brings them together earns a poster (500).
// State: G.x.npc.stock = posters of the box that are not in this game.
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : root.CREngine, N = node ? require('./npc.js') : root.CRNpc, { ev, meet, gain } = E.inner, ORDER = ['tin', 'cherry', 'bag'], CORKS = 12;
  const poster = (G, b) => b.loot.find(t => t >= 0 && G.tok[t].k === 'wanted'), earned = left => 250 * (CORKS - left);
  function run(G, i) { // towards most raccoons; on a roof up to three cars, to the fullest one
    const b = G.b[i], n = N.crowd(G, i), d = N.way(G, i, n); let to = b.car + d; if (b.roof) for (let k = 2; k <= 3; k++) { const c = b.car + d * k; if (c >= 0 && c < G.train.length && n(c) > n(N.car(G, to))) to = c; } N.go(G, i, to);
  }
  function swap(G, i) {
    const b = G.b[i], f = G.insp, to = b.car; if (f === to) return N.nothing(G, i, 'whistle', 'the Inspector is in this car already');
    ev(G, 'npc', { b: i, say: 'Bramble and the Inspector swap places!' }); inside(G, b, i); G.insp = to; b.car = f; ev(G, 'slide', { b: i, to: f, why: 'bolt' }); ev(G, 'inspector', { b: i, from: f, to, why: 'swap' }); meet(G, i);
  }
  const inside = (G, b, i) => { if (b.roof) { b.roof = false; ev(G, 'climb', { b: i, car: b.car, roof: false }); } };   // without meeting anybody: the swap is one move
  N.npc({ id: 'x8', name: 'Bramble', fig: 'bramble', about: 'Bramble runs itself and pops at everybody. Bring it to the Inspector and earn a poster worth 500.', says: '8 plan cards, 12 corks and 6 posters', news: 'Bramble joins: whistle the Inspector to it.', corks: CORKS, earned,
    rules: 'Bramble is run by the game, and it can win: 250 crumbs for every cork it pops, 500 for every poster it still has. Your whistle or shove that brings it and the Inspector together earns you one poster. Then Bramble bolts to the engine, or from the engine to the last car. It takes no ticket and never the Top Popper prize. Three corks on it stop its next plan.',
    text: { run: ['Run', 'Towards the most raccoons, to the front on a tie. On a roof up to three cars.'], shove: ['Shove all', 'Everybody beside it drops loot, tin first, then cherry, then bag, and slides one car back.'], pop: ['Pop all', 'Everybody in sight gets a cork, also through the roof.'], shoo: ['Shoo', 'The Inspector walks one car away from Bramble.'], swap: ['Swap', 'Bramble and the Inspector change places.'] },
    cards: [['run', 2, 'dash'], ['shove', 1, 'shove'], ['pop', 3, 'pop'], ['shoo', 1, 'whistle'], ['swap', 1, 'whistle']], bags: 0,
    ready(G, i) { const L = E.inner.range(6).map(() => N.tok(G, 'wanted', 500)); G.b[i].loot = L.splice(0, i); G.x.npc.stock = L; },   // one for every other raccoon
    stock: G => G.x.npc.stock,
    play(G, i, own) { if (own === 'run') run(G, i); else if (own === 'shove') N.punchAll(G, i, ORDER); else if (own === 'pop') N.popAll(G, i, { neutral: true }); else if (own === 'shoo') N.shoo(G, i, G.b[i].car); else swap(G, i); },
    inSight: (G, i, L) => G.b[i].npc ? L.concat(N.others(G, i).filter(j => G.b[j].car === G.b[i].car && G.b[j].roof !== G.b[i].roof)) : L,
    meet(G, by, L) { // no ticket, no flight to the roof: it bolts. by -2: only a check
      const i = G.x.npc.i, b = G.b[i]; if (by === -2 || !L.includes(i)) return L;
      ev(G, 'npc', { b: i, say: 'Bramble bolts from the Inspector!' }); const to = G.insp ? 0 : G.train.length - 1; b.car = to; ev(G, 'slide', { b: i, to, why: 'bolt' });
      const x = by >= 0 && by !== i && G.b[by], t = x && poster(G, x) === undefined ? poster(G, b) : undefined; if (t !== undefined) { b.loot.splice(b.loot.indexOf(t), 1); gain(G, by, t); ev(G, 'snatch', { b: by, from: i, tok: t, k: 'wanted', why: 'poster' }); }
      return L.filter(j => j !== i);
    },
    bonus: (G, i) => earned(G.b[i].corks.length),
    // for ai.js: what it has is everybody's loss
    value(G, me, v) { const b = G.b[G.x.npc.i]; return v - .35 * (earned(b.corks.length) + N.sum(G, b.loot)) + 60 * G.x.npc.front.length; },
    // bring the two together while a poster is to be had
    rate(G, ask, o, v) { const i = G.x.npc.i, him = G.b[i], me = G.b[ask.b]; if (!me || poster(G, me) !== undefined || poster(G, him) === undefined || him.roof) return v; return ask.k === 'whistle' && o.car === him.car || ask.k === 'shove' && o.b === i && o.car === G.insp ? v + 500 : v; }
  });
})(this);
