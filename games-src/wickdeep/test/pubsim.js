// Win rates of the helper (or of a random player) on the road, at the level a party has there. node test/pubsim.js [games=12] [ids like 301,305|all] [greedy|random]   (all cores)
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), { D, E, AI } = require('./load.js');
const ORDER = [['warden', 'ringer', 'lamp', 'ratter'], ['ratter', 'warden', 'ringer', 'lamp'], ['lamp', 'warden', 'ratter', 'ringer'], ['ringer', 'ratter', 'warden', 'lamp']];
function party(s, np, seed) { const o = ORDER[seed % 4], c = s.hero ? [s.hero].concat(o.filter(x => x !== s.hero)) : o; return c.slice(0, s.solo ? 1 : np); }
function one(id, np, seed, bot) {
  const s = D.SCEN[id], lvl = D.lvOf(id), items = s.pub > 6 ? ['i01', 'i03', 'i05', 'i11'] : s.pub > 2 ? ['i05', 'i11'] : [], pick = c => s.pub <= 3 ? D.stageHand(c, s.pub) : D.HERO[c].cards.filter(k => k[2] >= 2 && k[2] <= lvl).filter((k, i) => i % 2 === seed % 2).map(k => k[0]).concat(D.defaultHand(c)).slice(0, D.HERO[c].hand);
  const G = E.newScenario(id, party(s, np, seed).map(c => ({ cls: c, lvl, items: items.slice(), cards: pick(c), perks: Array.from({ length: Math.min(9, lvl + (s.pub > 9 ? 2 : s.pub > 3 ? 1 : 0) - 1) }, (_, i) => i) })), { seed: seed * 7919 + id, hands: 1 }); let n = 0, r = seed * 31 + 7;
  while (!G.done) { if (++n > 9000 || G.round > 70) return { won: 0, round: G.round, why: 'STUCK' }; let m; if (bot === 'random') { const v = E.validMoves(G).filter(x => x.t !== 'concede'); r = (r * 16807) % 2147483647; m = v[r % v.length]; } else m = AI.choose(G); E.apply(G, m); G.ev = []; const e = E.checkInvariants(G).filter(x => !/hand size/.test(x) || s.pub > 3); if (e.length) throw new Error(e[0]); }
  return { won: G.done.won ? 1 : 0, round: G.round, why: G.done.why || '', G };
}
module.exports = { one, party };
if (require.main === module || workerData && workerData.bot) {
  if (workerData) { workerData.jobs.forEach(([id, np]) => { let w = 0, r = 0, why = {}, N = workerData.N; try { for (let i = 1; i <= N; i++) { const o = one(id, np, i, workerData.bot); w += o.won; r += o.round; if (!o.won) why[o.why || 'all out'] = (why[o.why || 'all out'] || 0) + 1; } parentPort.postMessage({ id, np, w: Math.round(w / N * 100), r: Math.round(r / N), why }); } catch (e) { parentPort.postMessage({ id, np, err: e.stack.split('\n').slice(0, 3).join(' ') }); } }); }
  else {
    const N = +process.argv[2] || 12, pick = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split(',').map(Number) : D.PUB_LIST.map(s => s.id), bot = process.argv[4] || 'greedy', jobs = [], out = {}; pick.forEach(id => (D.SCEN[id].solo ? [2] : [2, 3, 4]).forEach(np => jobs.push([id, np])));
    const W = Math.min(jobs.length, require('os').cpus().length); let left = W, bad = 0, sum = 0;
    for (let i = 0; i < W; i++) new Worker(__filename, { workerData: { jobs: jobs.filter((_, k) => k % W === i), N, bot } }).on('message', m => { if (m.err) { bad++; console.log('ERROR', m.id, m.np, m.err); return; } sum += m.w; (out[m.id] = out[m.id] || {})[m.np] = m; }).on('exit', () => { if (--left) return; pick.forEach(id => { const o = out[id] || {}; console.log(id, D.SCEN[id].n.padEnd(26), [2, 3, 4].map(n => o[n] ? String(o[n].w).padStart(3) + '% r' + o[n].r : '').join('   '), JSON.stringify(Object.assign({}, ...Object.values(o).map(x => x.why)))); }); console.log(bot, 'average', Math.round(sum / jobs.length) + '%', 'errors', bad); process.exit(bad ? 1 : 0); });
  }
}
