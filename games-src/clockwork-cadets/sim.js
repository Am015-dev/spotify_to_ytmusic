// node sim.js <mission> <level> <player: random|easy|normal|hard> <games> [cadets 2-4] [first seed]
const E = require('./src/engine.js'), A = (() => { try { return require('./src/ai.js'); } catch (e) { if (process.argv[4] !== 'random') throw e; return null; } })();
const [, , m = 1, lv = 'normal', who = 'random', n = 40, c = 4, s0 = 1] = process.argv, C = ['okko', 'dorrit', 'fenja', 'wexley'];
let win = 0, rounds = 0, qs = 0, long = 0; const why = {}, t0 = Date.now(); let rs = 12345; const rnd = k => { rs = (Math.imul(rs, 1103515245) + 12345) & 0x7fffffff; return (rs >>> 8) % k; };
for (let i = 0; i < +n; i++) {
  const g = E.newGame({ mission: +m, level: lv, seed: +s0 + i, cadets: C.slice(0, +c) }); let k = 0;
  while (g.q && k++ < 20000 && g.G.round < 80) E.answer(g, who === 'random' ? rnd(g.q.opts.length) : A.choose(g, who));
  if (!g.G.over) long++; else { win += g.G.over.win; why[g.G.over.why] = (why[g.G.over.why] || 0) + 1; }
  rounds += g.G.round; qs += k;
}
console.log(JSON.stringify({ m: +m, lv, who, n: +n, cadets: +c, win: Math.round(100 * win / n), rounds: +(rounds / n).toFixed(1), questions: Math.round(qs / n), long, why, sec: +((Date.now() - t0) / 1000).toFixed(1) }));
