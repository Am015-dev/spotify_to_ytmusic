// node sim.js <mission> <level> <player: random|easy|normal|hard> <games> [cadets 2-4] [first seed] [seconds, default 50]
// Splits the games over 4 threads; no new game starts after the time is up, and the line says how many were played.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const C = ['okko', 'dorrit', 'fenja', 'wexley'];
if (isMainThread) {
  const [, , m = 1, lv = 'normal', who = 'random', n = 40, c = 4, s0 = 1, sec = 50] = process.argv, J = 4, t0 = Date.now(); let left = J; const R = [];
  for (let j = 0; j < J; j++) new Worker(__filename, { workerData: { m: +m, lv, who, c: +c, until: t0 + sec * 1000, seeds: Array.from({ length: +n }, (_, i) => +s0 + i).filter((_, i) => i % J === j) } }).on('message', x => R.push(x)).on('error', e => { console.log('ERROR', e.stack.split('\n').slice(0, 4).join(' | ')); process.exitCode = 1; }).on('exit', () => {
    if (--left) return; const why = {}, k = R.length, S = f => R.reduce((a, x) => a + f(x), 0); R.forEach(x => { why[x.why] = (why[x.why] || 0) + 1; });
    console.log(JSON.stringify({ m: +m, lv, who, cadets: +c, asked: +n, played: k, win: Math.round(100 * S(x => x.win) / k), rounds: +(S(x => x.rounds) / k).toFixed(1), most: Math.max(...R.map(x => x.rounds)), questions: Math.round(S(x => x.qs) / k), endless: S(x => x.why === 'endless'), why, sec: +((Date.now() - t0) / 1000).toFixed(1) }));
  });
} else {
  const E = require('./src/engine.js'), A = workerData.who === 'random' ? null : require('./src/ai.js'), { m, lv, who, c, seeds, until } = workerData;
  for (const seed of seeds) {
    if (Date.now() > until) break;
    let rs = seed * 7919 + 13; const rnd = k => { rs = (Math.imul(rs, 1103515245) + 12345) & 0x7fffffff; return (rs >>> 8) % k; }; if (A) A.seed(seed);
    const g = E.newGame({ mission: m, level: lv, seed, cadets: C.slice(0, c) }); let qs = 0;
    while (g.q && qs < 30000 && g.G.round < 100) { E.answer(g, A ? A.choose(g, who) : rnd(g.q.opts.length)); qs++; }
    parentPort.postMessage({ win: g.G.over && g.G.over.win ? 1 : 0, why: g.G.over ? g.G.over.why : 'endless', rounds: g.G.round, qs });
  }
}
