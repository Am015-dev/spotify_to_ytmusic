// Win rates of the computer heroes for every scenario: 2, 3 and 4 heroes at Easier, Normal, Harder. Writes src/tune.js with "tune".
// ids: 12 = all three party sizes, 12:3 = only three heroes
// node balance.js [games=40] [ids|all] [tune]   (all cores)
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), path = require('path');
const { D, E, AI } = require('./test/load.js');
const LV = D.lvOf;
const PARTIES = { 2: [['warden', 'ringer'], ['warden', 'lamp'], ['ratter', 'ringer'], ['ratter', 'lamp'], ['warden', 'ratter'], ['ringer', 'lamp']], 3: [['warden', 'ringer', 'lamp'], ['warden', 'ratter', 'ringer'], ['warden', 'ratter', 'lamp'], ['ringer', 'ratter', 'lamp']], 4: [['warden', 'ringer', 'ratter', 'lamp']] };
// the story choices a party is likely to carry, both ways
const FL = [{ broom: 1, hobb: 1, tallow: 1, told: 1, free: 1, read: 1, chair: 1 }, { rest: 1, abbey: 1, snuffed: 1, hid: 1, smash: 1, burnt: 1, ended: 1 }];
function one(id, np, diff, seed) {
  const cls = PARTIES[np][seed % PARTIES[np].length], lvl = LV(id), items = lvl > 2 ? ['i01', 'i05', 'i11'] : [];
  const hand = c => D.HERO[c].cards.filter(k => k[2] >= 2 && k[2] <= lvl).filter((k, i) => i % 2 === seed % 2).map(k => k[0]).concat(D.defaultHand(c)).slice(0, D.HERO[c].hand);   // one card per level, the rest from the first hand
  const G = E.newScenario(id, cls.map(c => ({ cls: c, lvl, items: items.slice(), cards: hand(c), perks: Array.from({ length: lvl - 1 }, (_, i) => i) })), { seed: seed * 7919 + id, diff, knock: 1, hands: 1, flags: FL[seed % 2] }); let n = 0;
  while (!G.done) { if (++n > 9000 || G.round > 60) throw new Error('stuck ' + id + ' seed ' + seed); E.apply(G, AI.choose(G)); G.ev = []; }
  return [G.done.won ? 1 : 0, G.round];
}
function rate(id, np, diff, N, s0) { let w = 0, r = 0; for (let i = 0; i < N; i++) { const o = one(id, np, diff, (s0 || 1) + i); w += o[0]; r += o[1]; } return [w / N, r / N]; }
function tune(id, np, N) {   // how many extra foes of our own maps bring Normal nearest to 65 %. Published foe values and the level rule are never touched.
  const T = D.TUNE[id] = D.TUNE[id] || { x: [0, 0, 0] }, i = np - 2; let best = null;
  for (let x = 0; x < 10; x++) { T.x[i] = x; const w = rate(id, np, 0, N)[0], d = Math.abs(w - 0.65); if (!best || d < best.d - 0.001) best = { d, x }; if (w < 0.55) break; }
  T.x[i] = best.x; return best;
}
if (!isMainThread) { const { jobs, N, doTune } = workerData; if (doTune) Object.assign(D.TUNE, {}); jobs.forEach(([id, np]) => { let t = null; try { if (doTune) t = tune(id, np, Math.min(N, 24)); parentPort.postMessage({ id, np, t, r: [-1, 0, 1].map(d => rate(id, np, d, N, 500)) }); } catch (e) { parentPort.postMessage({ id, np, err: e.message }); } }); return; }
const N = +process.argv[2] || 40, pick = !process.argv[3] || process.argv[3] === 'all' ? null : process.argv[3].split(','), ids = pick ? [...new Set(pick.map(x => parseInt(x, 10)))] : D.SCEN_LIST.map(s => s.id), doTune = process.argv[4] === 'tune';
const all = []; ids.forEach(id => [2, 3, 4].forEach(np => { if (!pick || pick.includes('' + id) || pick.includes(id + ':' + np)) all.push([id, np]); })); const W = Math.min(all.length, +process.env.CORES || require('os').cpus().length), out = {}; let left = W, errs = 0;
for (let w = 0; w < W; w++) new Worker(__filename, { workerData: { jobs: all.filter((_, i) => i % W === w), N, doTune } }).on('message', m => { if (m.err) { errs++; console.log('ERROR', m.id, m.np, m.err); return; } (out[m.id] = out[m.id] || {})[m.np] = m; if (doTune) console.log(m.id, m.np, JSON.stringify(m.t), m.r.map(x => Math.round(x[0] * 100)).join('/')); }).on('exit', () => { if (--left) return;
  let off = 0; const p = x => String(Math.round(x * 100)).padStart(3);
  console.log('id name                    2 heroes E/N/H       3 heroes            4 heroes            rounds');
  ids.forEach(id => { const o = out[id]; if (!o) return; console.log(String(id).padStart(2), D.SCEN[id].n.padEnd(22), [2, 3, 4].map(n => o[n] ? o[n].r.map(x => p(x[0])).join('/') + (Math.abs(o[n].r[1][0] - 0.65) > 0.15 ? ' *' : '  ') : '').join('    '), [2, 3, 4].map(n => o[n] ? o[n].r[1][1].toFixed(0) : '').join('/')); [2, 3, 4].forEach(n => { if (o[n] && Math.abs(o[n].r[1][0] - 0.65) > 0.15) off++; }); });
  const avg = d => { let a = 0, c = 0; ids.forEach(id => [2, 3, 4].forEach(n => { if (out[id] && out[id][n]) { a += out[id][n].r[d][0]; c++; } })); return Math.round(a / c * 100); };
  console.log('average Easier ' + avg(0) + ' Normal ' + avg(1) + ' Harder ' + avg(2) + ' · Normal outside 50-80: ' + off + ' · errors ' + errs);
  if (doTune) { ids.forEach(id => [2, 3, 4].forEach(n => { const m = out[id][n]; if (m) { const T = D.TUNE[id]; T.x[n - 2] = m.t.x; } })); const f = path.join(__dirname, 'src/tune.js'), s = fs.readFileSync(f, 'utf8'); fs.writeFileSync(f, s.replace(/D\.TUNE = \{[\s\S]*?\};/, () => 'D.TUNE = {\n' + Object.keys(D.TUNE).map(k => '    ' + k + ': { x: [' + D.TUNE[k].x.join(', ') + '] }').join(',\n') + '\n  };')); }
});
