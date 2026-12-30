// x4, the archer: a raccoon the game runs. Its stink arrows go into the cards like corks, but whoever still has one at the end cannot win. Perfume takes them off.
// State beside npc.js: G.x.npc.cure = seats still to be asked at the end of a round. A perfume token knows its home car.
(function (root) {
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : root.CREngine, N = node ? require('./npc.js') : root.CRNpc, { ev, meet, gain, range, rnd, hitBy, inSight } = E.inner;
  const ORDER = ['tin', 'cherry', 'bag', 'perfume'], X = G => G.x.npc, piles = (G, s) => [G.p[s].deck, G.p[s].hand, G.p[s].disc];
  const arrows = (G, s) => piles(G, s).reduce((n, L) => n + L.filter(c => G.c[c].k === 'arrow').length, 0), mine = (G, s) => G.b.filter(b => b.seat === s).flatMap(b => b.loot.filter(t => G.tok[t].k === 'perfume')), cures = (G, s) => Math.min(arrows(G, s), mine(G, s).length);
  Object.assign(E.WHY, { arrows: 'not enough arrows for everybody in sight' });
  function run(G, i, inside, roof, down) { // towards the crowd, then (dive) down, then one bag from everybody there
    const b = G.b[i], from = b.car, to = N.car(G, from + N.way(G, i, N.crowd(G, i)) * (b.roof ? roof : inside)); let did = to !== from || down && b.roof;
    if (down && b.roof) { if (to !== from) { b.car = to; ev(G, 'dash', { b: i, from, to, roof: true }); } N.floor(G, i, false); } else if (to !== from) N.go(G, i, to);
    for (const j of N.here(G, i)) { const x = G.b[j], L = x.loot.filter(t => G.tok[t].k === 'bag'); if (!L.length) continue; const t = L[Math.floor(rnd(G) * L.length)]; x.loot.splice(x.loot.indexOf(t), 1); gain(G, i, t); ev(G, 'snatch', { b: i, from: j, tok: t, k: 'bag', why: 'Whiff' }); did = true; }
    if (!did) N.nothing(G, i, 'dash', E.WHY.edge);
  }
  function bow(G, i) {
    const b = G.b[i], L = inSight(G, i); if (!L.length) return N.nothing(G, i, 'pop', E.WHY.pop); if (b.corks.length < L.length) return N.nothing(G, i, 'pop', E.WHY.arrows);
    for (const j of L) { hitBy(G, j, b.corks.pop(), i); ev(G, 'pop', { b: i, at: j, left: b.corks.length, ceiling: false, own: 'arrow' }); }
  }
  function choose(G, A, o) {
    if (!o.n) return; const me = X(G).i, L = piles(G, A.s), toks = mine(G, A.s).slice(0, o.n);
    for (let k = 0; k < o.n; k++) { const P = L.find(P => P.some(c => G.c[c].k === 'arrow')); G.b[me].corks.push(P.splice(P.findIndex(c => G.c[c].k === 'arrow'), 1)[0]); }
    for (const t of toks) { const b = G.b.find(b => b.loot.includes(t)); b.loot.splice(b.loot.indexOf(t), 1); G.train[G.tok[t].home].in.push(t); ev(G, 'cure', { b: G.b.indexOf(b), s: A.s, tok: t, car: G.tok[t].home }); }
  }
  const danger = (G, s) => Math.max(0, arrows(G, s) - mine(G, s).length);
  N.npc({ id: 'x4', soon: true, fig: 'whiff', name: 'Whiff', about: 'Whiff runs itself. Whoever still has a stink arrow at the end cannot win.', says: '8 plan cards, 6 stink arrows and 6 perfumes', news: 'Whiff joins: wash off its stink arrows.',
    rules: 'Whiff is one more raccoon run by the game, and it can win. A stink arrow is a dead card, and whoever has one at the end cannot win. Every car hides a perfume: grab it. At the end of a round each perfume takes off one arrow and goes back to its car. Whiff never takes the Top Popper prize. Three corks on it stop its next plan.',
    text: { swoop: ['Swoop', 'Two cars towards most raccoons, on a roof four. Then one bag from everybody there.'], dive: ['Dive', 'One car towards most raccoons, on a roof two and then down. Then one bag from everybody there.'], climb: ['Climb', 'Up to the roof, or back inside.'], rob: ['Grab', 'One piece from its place: tin first, then cherry, bag, perfume.'], bow: ['Bow', 'One stink arrow for everybody in sight. Too few arrows for all: no shot.'] },
    cards: [['swoop', 2, 'dash'], ['dive', 2, 'dash'], ['climb', 1, 'climb'], ['rob', 2, 'grab'], ['bow', 1, 'pop']],
    ready(G, i) { G.b[i].corks.forEach(c => { G.c[c].k = 'arrow'; }); G.train.slice(1).forEach((c, k) => { const t = N.tok(G, 'perfume', 0); G.tok[t].home = k + 1; c.in.push(t); }); },
    play(G, i, own) { if (own === 'swoop') run(G, i, 2, 4); else if (own === 'dive') run(G, i, 1, 2, true); else if (own === 'climb') N.floor(G, i, !G.b[i].roof); else if (own === 'rob') N.rob(G, i, ORDER); else bow(G, i); },
    after(G) { X(G).cure = range(G.seats).map(k => (G.first + k) % G.seats); },
    pending(G) { const Q = X(G).cure || []; while (Q.length) { const s = Q.shift(), n = cures(G, s); if (!n) continue; G.ask = { s, b: G.b.findIndex(b => b.seat === s), k: 'cure', hook: 'x4', free: true, opts: range(n + 1).map(n => ({ n })) }; return true; } return false; },
    choose,
    win(G, R, me) { // an arrow in the cards: out of the count
      const S = R.seats, ok = range(G.seats).filter(s => !(S[s].arrows = arrows(G, s))), top = Math.max(...ok.map(s => S[s].crumbs)), L = ok.filter(s => S[s].crumbs === top), few = Math.min(...L.map(s => S[s].hits)); R.winners = L.filter(s => S[s].hits === few); return N.richest(R, me);
    },
    // for the computer players: an arrow weighs more the later it is, perfume is worth something once arrows fly
    worth(G, i) { const s = G.b[i].seat; return s < G.seats && G.b.findIndex(b => b.seat === s) === i ? 160 * Math.min(2, Math.max(0, mine(G, s).length - arrows(G, s))) - 60 * cures(G, s) - (danger(G, s) ? 900 + 150 * G.round + 200 * danger(G, s) : 0) : 0; },
    rate(G, A, o, v) { const s = A.s; if (A.k === 'grab' && G.tok[o.tok].k === 'perfume') return v + (danger(G, s) ? 900 : 150); if (A.k === 'shove' && o.drop === 'perfume') return v + (danger(G, G.b[o.b].seat) || arrows(G, G.b[o.b].seat) ? 500 : 80); return v; },
    quick: G => G.ask.k === 'cure' ? G.ask.opts.length - 1 : undefined
  });
  const API = { arrows, cures, perfume: mine }; if (node) module.exports = API; else root.CRX4 = API;
})(this);
