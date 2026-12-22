// Win rates of the journey: node campsim.js [N=100] [levels=easy,medium,hard] [stops=all|1,5-8] [noise=... overrides the campaign's numbers]
// Runs on all cores. My seat is a sensible beginner: goes for the points the screen shows now, looks a little loosely, plans nothing ahead.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), os = require('os'), path = require('path');
const SEED = +(process.env.SEED || 90000);
const BEGINNER = { noise: 1.2, tok: 0.08, pot: 0.1 };
if (!isMainThread) {
  global.window = global; ['data', 'engine', 'cards', 'scenarios', 'ai'].forEach(f => require('./src/' + f + '.js'));
  const C = require('./src/campaign.js'), D = require('./campaign.json');
  parentPort.on('message', j => {
    const def = JSON.parse(JSON.stringify(D.chapters[j.stop])); C.campLevel(def, j.lv); if (j.noise != null) def.setup.play = j.noise;
    const o = C.campOpts(def); o.seed = SEED + j.g * 13 + j.stop * 1009; o.ai = o.names.map(() => 'normal'); o.skills[0] = BEGINNER; if (global.WM.TILES.length < 1) throw 0;
    const G = WM.newGame(o); for (let c = 0; !G.over && c < 2000; c++) WM.apply(G, WM.AI.choose(G));
    const bad = WM.check(G); parentPort.postMessage({ key: j.key, won: G.over && C.campIsWon(G, def) ? 1 : 0, me: G.res[0].total, riv: Math.max(0, ...G.res.slice(1).map(r => r.total)), bad: bad.length || !G.over ? 1 : 0 });
  });
} else if (require.main === module) {
  const D = require('./campaign.json'), N = +process.argv[2] || 100, LV = (process.argv[3] || 'easy,medium,hard').split(','), all = D.chapters.map((c, i) => i), NO = process.argv[5] ? process.argv[5].split(',').map(Number) : null;
  const ST = !process.argv[4] || process.argv[4] === 'all' ? all : process.argv[4].split(',').flatMap(s => { const [a, b] = s.split('-').map(Number); return all.slice(a - 1, b || a); });
  const jobs = [], R = {}; ST.forEach(stop => (NO || LV).forEach(x => { const key = stop + '|' + x; R[key] = { n: 0, won: 0, me: 0, riv: 0, bad: 0 }; for (let g = 0; g < N; g++) jobs.push(NO ? { stop, lv: 'medium', noise: x, g, key } : { stop, lv: x, g, key }); }));
  let left = jobs.length; const done = () => {
    ST.forEach(s => console.log(String(s + 1).padStart(2) + ' ' + D.chapters[s].title.padEnd(24) + (NO || LV).map(x => { const r = R[s + '|' + x]; return `${x} ${String(Math.round(100 * r.won / r.n)).padStart(3)}% (${Math.round(r.me / r.n)}:${Math.round(r.riv / r.n)})${r.bad ? ' BROKEN ' + r.bad : ''}`; }).join('   ')));
    process.exit(Object.values(R).some(r => r.bad) ? 1 : 0);
  };
  for (let i = 0; i < os.cpus().length; i++) { const w = new Worker(__filename), next = () => { const j = jobs.shift(); if (j) w.postMessage(j); }; w.on('message', m => { const r = R[m.key]; r.n++; r.won += m.won; r.me += m.me; r.riv += m.riv; r.bad += m.bad; if (!--left) done(); else next(); }); w.on('error', e => { console.error(e); process.exit(2); }); next(); next(); }
}
