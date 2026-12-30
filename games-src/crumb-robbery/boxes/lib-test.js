// A table with set places for a box with a game-run raccoon (me = the last raccoon). at: raccoon -> [car, roof]; me: [car, roof]; run: [[raccoon or 'me', card], ...]
const E = require('../engine.js'), I = E.inner, J = JSON.stringify; let ok = 0, bad = 0;
const t = (n, f) => { try { f(); ok++; } catch (e) { bad++; console.log('FAILED', n, '|', e.message); } }, is = (a, b, w = '') => { if (J(a) !== J(b)) throw new Error(`${w} got ${J(a)} want ${J(b)}`); };
function table(box, o) {
  const names = Object.keys(o.at), G = E.newGame({ seats: names.length, who: names, seed: 5, cars: ['parlour', 'fruit', 'dining', 'coats', 'tea', 'mail'].slice(0, E.T.carsFor[names.length]), boxes: [box], rounds: ['s-tunnels', 's-tunnels', 's-tunnels', 's-tunnels', 'e-tip'] });
  const x = G.x.npc, i = x.i; G.train.forEach(c => { c.in = []; c.on = []; }); G.insp = o.insp ?? 0;
  const make = q => { const [k, v] = q.split(':'); return G.tok.push({ k, v: +v || { bag: 250, cherry: 500, tin: 1000, out: 500 }[k] || 0, seen: [] }) - 1; };
  names.forEach((w, j) => { const b = G.b[j]; [b.car, b.roof] = [o.at[w][0], !!o.at[w][1]]; b.loot = ((o.loot || {})[w] || []).map(make); });
  [G.b[i].car, G.b[i].roof] = [o.me[0], !!o.me[1]]; if (o.mine) G.b[i].loot = o.mine.map(make);
  for (const k in o.floor || {}) G.train[parseInt(k)][k.endsWith('R') ? 'on' : 'in'] = o.floor[k].map(make);
  G.ev = []; const id = w => w === 'me' ? i : names.indexOf(w);
  G.stack = (o.run || []).map(([w, k]) => { const b = id(w), s = G.b[b].seat, P = G.p[s]; for (const L of [P.deck, P.hand]) { const n = L.findIndex(c => (w === 'me' ? G.c[c].own : G.c[c].k) === k && G.c[c].b === b); if (n >= 0) return { c: L.splice(n, 1)[0], s, t: 0, down: false }; } throw new Error('no card ' + k); });
  if (o.before) o.before(G, i); G.sim = true; G.step = 0; I.run(G);
  const B = w => G.b[id(w)]; return { G, i, B, at: w => [B(w).car, +B(w).roof], loot: w => B(w).loot.map(t => G.tok[t].k), floor: (c, r) => G.train[c][r ? 'on' : 'in'].map(t => G.tok[t].k), ev: e => G.ev.filter(q => q.e === e), why: () => G.ev.filter(q => q.e === 'nothing').map(q => q.why) };
}
// whole games with computer players, the box in: every game ends, every piece stays in one place
function games(box, n, seats = [3, 4, 5], level) {
  const A = require('../ai.js'); let used = 0, wins = 0;
  for (let k = 0; k < n; k++) {
    const G = E.newGame({ seats: seats[k % seats.length], seed: 100 + k, boxes: [box], expert: k % 7 === 0 }); let guard = 0;
    while (G.phase !== 'over') { const s = E.toMove(G), L = E.legal(G, s), m = level ? A.choose(E.view(G, s), level[s % level.length], G.rng ^ guard) : L[Math.floor(I.rnd(G) * L.length)]; if (!m) throw new Error('no move, seed ' + (100 + k)); E.act(G, s, m); const c = E.check(G); if (c.length) throw new Error('seed ' + (100 + k) + ': ' + c); if (++guard > 2000) throw new Error('stuck, seed ' + (100 + k)); used += G.ev.filter(e => e.e === 'step' && e.s === G.seats).length; G.ev.length = 0; }
    if (G.result.npcWins) wins++;
  }
  return { used, wins };
}
const done = () => { console.log(ok, 'passed,', bad, 'failed'); if (bad) process.exitCode = 1; };
module.exports = { E, t, is, table, games, done };
