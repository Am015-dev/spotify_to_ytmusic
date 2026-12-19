// Strategy check (owner 19 Dec "no strategy"): in real act-phase positions of AI-vs-AI games, count the meaningfully different actions on offer
// (distinct action kinds of the dice in hand, skip/pass excluded) and how often the AI's pick is NOT the first legal move. node tools/choice-test.js
const W = require('../load.js')();
let tmin = 99, tpos = 0, pos = 0, kinds = 0, min = 99, notFirst = 0, diffKinds = {};
for (let seed = 1; seed <= 12; seed++) {
  const G = W.newGame({ seed: seed * 101 }); let k = 0;
  while (!G.win && k++ < 900 && G.turn <= 6) {
    const s = W.sideToAct(G), ms = W.validMoves(G), m = W.AI.move(G, 'hard');
    if (G.phase === 'act' && !G.pend && ms.some(x => x.t === 'die')) {
      const ks = new Set(ms.filter(x => x.t === 'die' && x.a !== 'skip').map(x => x.a === 'lattack' ? 'attack' : x.a === 'lmove' ? 'amove' : x.a));
      if (!G.used[s].some(u => u)) { tpos++; tmin = Math.min(tmin, ks.size); }
      pos++; kinds += ks.size; min = Math.min(min, ks.size); if (JSON.stringify(m) !== JSON.stringify(ms[0])) notFirst++;
      if (m && m.t === 'die') diffKinds[m.a] = (diffKinds[m.a] || 0) + 1;
    }
    W.performMove(G, m); G.ev = [];
  }
}
console.log('act positions', pos, '| distinct action kinds: avg', (kinds / pos).toFixed(1), 'min', min, '| AI pick != first legal move', Math.round(notFirst / pos * 100) + '%');
console.log('first decision of each turn:', tpos, 'positions, fewest kinds on offer', tmin);
console.log('AI picks by kind', JSON.stringify(diffKinds));
