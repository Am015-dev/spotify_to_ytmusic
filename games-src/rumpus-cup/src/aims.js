// aims.js: what a stop of the journey asks for (RCAims), read from the finished cup; also for tools/journey-sim.js. met(aim, G, ids), text(aim, name), now(aim, G, ids) = how it stands
(function (root) { 'use strict';
  const node = typeof module !== 'undefined', E = node ? require('../engine.js') : root.RCEngine;
  const wins = G => G.hist.filter(h => h.win === 0).length, place = G => E.table(G).indexOf(0) + 1, beat = (G, ids, t) => G.hist.some(h => h.win === 0 && h.seat.some(s => ids[s] === t)) || G.phase === 'over' && G.champ === 0 && !!G.final && G.final.some(s => ids[s] === t), names = G => new Set(G.p[0].deck.map(c => E.K[G.k[c]].name)).size;
  function met(a, G, ids) { return a.k === 'champ' ? G.champ === 0 : a.k === 'final' ? !!G.final && G.final.includes(0) : a.k === 'place' ? place(G) <= a.n : a.k === 'wins' ? wins(G) >= a.n : a.k === 'early' ? G.champ === 0 && !!G.early : a.k === 'beat' ? beat(G, ids, a.team) : a.k === 'names' ? names(G) <= a.n : false; }
  function text(a, name) { return { champ: 'Win the cup', final: 'Reach the final', place: 'Finish among the first ' + { 3: 'three', 4: 'four' }[a.n], wins: 'Win ' + { 2: 'two', 3: 'three', 4: 'four', 5: 'five' }[a.n] + ' of the seven matches', early: 'Win early, eleven fans ahead', beat: 'Beat ' + (a.team ? name(a.team) : '') + ' once', names: 'End with six names or fewer' }[a.k]; }
  const API = { met, text, wins, place }; if (node) module.exports = API; else root.RCAims = API;
})(this);
