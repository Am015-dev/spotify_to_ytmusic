// One piece of the balance run for sim.js: node tune.js <seat 0,the others: easy|normal|hard|random> <games> <first seed> <seats>. Every seat takes the special place in turn.
const E = require('./engine.js'), A = require('./ai.js'), [, , kind, N, S0, seats] = process.argv, [me, rest] = kind.split(','), n = +seats, R = { n: 0, win: 0, bad: 0, turns: 0, asks: 0, manual: 0, folk: 0, mishap: 0, first: 0, slow: 0, err: '' };
let r = +S0; const rnd = () => { r = (r + 0x6D2B79F5) | 0; let t = Math.imul(r ^ r >>> 15, 1 | r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function sound(G) { // every plan in one place, nothing below zero
  const L = [...G.plans, ...G.bin]; for (const p of G.p) { L.push(...p.hand, ...p.under, ...p.first, ...p.b.map(b => b.c)); if (p.pass !== undefined) L.push(p.pass); for (const t of p.q) if (t.d[0] === 'raise') L.push(t.d[1]); if (Math.min(p.people, p.coins, p.meals, ...p.b.map(b => b.cr)) < 0) throw new Error('below zero'); }
  if (L.length !== 90 || new Set(L).size !== 90) throw new Error('plans: ' + L.length); if (E.asked(G).some(s => !E.legal(G, s).length)) throw new Error('question without an answer');
}
for (let i = 0; i < +N; i++) {
  const seed = +S0 + i, hero = i % n; try {
    const G = E.newGame({ seats: n, seed }); let k = 0;
    while (!G.over) { if (++k > 5000) throw new Error('endless'); const s = E.asked(G)[0], L = E.legal(G, s), who = s === hero ? me : rest, t = Date.now(), x = who === 'random' ? L[Math.floor(rnd() * L.length)] : A.choose(E.view(G, s), who, seed); R.slow = Math.max(R.slow, Date.now() - t); E.act(G, s, x); sound(G); E.drain(G); R.asks += s === hero; }
    R.n++; const w = G.over.win; if (w.includes(hero)) R.win += 1 / w.length; if (w.includes(0)) R.first += 1 / w.length; R.turns += G.turn; R.manual += G.over.why === 'readme'; R.folk += G.over.people[hero]; R.mishap += G.mishap;
  } catch (e) { R.bad++; R.err = `seed ${seed}: ${e.message}`; }
}
console.log(JSON.stringify(R));
