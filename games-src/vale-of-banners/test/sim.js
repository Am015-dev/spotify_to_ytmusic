// Seeded computer games with any add-ons on. exports.play(opts) -> {G, moves, used}; stops with an error on a stuck game, an illegal move or a broken rule of the table.
const VB = exports.VB = require('../load.js')();
exports.play = (o, each) => {
  const G = VB.newGame(Object.assign({ n: 2, seed: 1 }, o, { seats: o.seats || Array.from({ length: 4 }, () => ({ human: false, ai: o.ai || 'normal' })) })); let k = 0; const used = {};
  while (!G.over) {
    if (k++ > 6000) throw Error('stuck: ' + VB.text(G)); const s = VB.actor(G), m = VB.aiMove(G); if (!m) throw Error('no move: ' + VB.text(G) + JSON.stringify(G.wait));
    const r = VB.performMove(G, m); if (!r.ok) throw Error('illegal ' + JSON.stringify(m)); used[m.k] = (used[m.k] || 0) + 1; r.ev.forEach(e => used['e:' + e.e + (e.e === 'score' ? ':' + e.why : '')] = (used['e:' + e.e + (e.e === 'score' ? ':' + e.why : '')] || 0) + 1);
    const bad = VB.checkInvariants(G).filter(x => !((G.solo || G.teams) && /goods types/.test(x))); if (bad.length) throw Error(bad.join() + ' after ' + JSON.stringify(m)); if (each) each(G, m, r, s);
  }
  return { G, moves: k, used };
};
