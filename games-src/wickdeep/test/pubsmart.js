// A test player that thinks one round ahead: for every card choice it plays a few candidate pairs to the end of the next round on copies of the game, with new luck each time, and keeps the best.
// It proves that the road can be won with the published foes. node test/pubsmart.js [games=2] [ids|all] [party sizes=2,4] [tries=10]   (all cores)
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), { D, E, AI } = require('./load.js'), { party } = require('./pubsim.js');
const copy = G => { const g = JSON.parse(JSON.stringify(Object.assign({}, G, { ev: [], log: [] }))); return g; };
function value(G) {
  if (G.done) return G.done.won ? 1e4 - G.round : -1e4; const P = G.pr, boss = G.figs.find(f => f.kind === 'boss' && f.pos), drink = D.SCEN[G.sc].drink; let v = 0;
  G.figs.forEach(f => { if (f.kind === 'obj') v -= (f.ours ? -6 : 3) * f.hp + (f.ours ? 0 : 4); else if (f.team === 'm' && f.pos) v -= (drink && boss && f !== boss ? 0.2 : f === boss && drink ? 5 : 2) * f.hp + 3; });
  G.place.forEach(p => { if (p.L.m && !G.rev[G.hex[p.k].room]) v -= 2 * D.monStats(p.L.m, G.L, p.elite).hp + 3; });
  if (P) v += 25 * Object.keys(P.f).length + 14 * P.looked.length + 14 * P.chests.length + 20 * P.pulled.length; if (G.goalMet) v += 300;
  const aim = D.SCEN[G.sc].pub ? globalThis.WDR.pub.aim(G) : {}; if (aim.t === 'escape') { const ex = Object.keys(G.hex).filter(k => G.hex[k].ex && E.seen(G, k)); E.liveHeroes(G).forEach(h => { if (h.pos && ex.length) v -= 8 * Math.min(...ex.map(k => E.dist(k, h.pos))); }); }
  E.heroes(G).forEach(h => { if (h.exh) { v -= 45; return; } v += 1.6 * h.hp + 5 * (h.hand.length + h.disc.length); if (h.cond.poi || h.cond.wnd) v -= 3; });
  const near = G.figs.filter(f => f.team === 'm' && f.pos), doors = Object.keys(G.hex).filter(k => G.hex[k].t === 'door' && !G.hex[k].open && !G.hex[k].lock && E.seen(G, k)), T = near.length ? near.map(f => f.pos) : doors; if (T.length) E.liveHeroes(G).forEach(h => { if (h.pos) v -= 1.2 * Math.min(...T.map(k => E.dist(k, h.pos))); });
  return v;
}
function smart(G, R, tries) {
  const A = G.ask; if (A.h !== 'sel') return AI.choose(G); const mv = E.validMoves(G), id = mv[0].id, mine = mv.filter(m => m.id === id), base = AI.choose(G), c = [base], rest = mine.find(m => m.t === 'lrest'); if (rest) c.push(rest); for (let i = 0; i < tries; i++) c.push(mine[Math.floor(R() * mine.length)]);
  let best = null, bv = -1e9; c.forEach(m => { let s = 0; for (let k = 0; k < 2; k++) { const g = copy(G), to = G.round + 1; g.rs = 1 + Math.floor(R() * 2e9); E.apply(g, m); let n = 0; while (!g.done && n++ < 900 && !(g.ask.h === 'sel' && g.round >= to)) { E.apply(g, AI.choose(g)); g.ev = []; } s += value(g); } if (s > bv) { bv = s; best = m; } }); return best;
}
function one(id, np, seed, tries) {
  const s = D.SCEN[id], lvl = D.lvOf(id), items = s.pub > 6 ? ['i01', 'i03', 'i05', 'i11'] : s.pub > 2 ? ['i05', 'i11'] : []; let r = seed * 77 + id; const R = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const pick = c => s.pub <= 3 ? D.stageHand(c, s.pub) : D.HERO[c].cards.filter(k => k[2] >= 2 && k[2] <= lvl).filter((k, i) => i % 2 === seed % 2).map(k => k[0]).concat(D.defaultHand(c)).slice(0, D.HERO[c].hand);
  const G = E.newScenario(id, party(s, np, seed).map(c => ({ cls: c, lvl, items: items.slice(), cards: pick(c), perks: Array.from({ length: lvl + (s.pub > 9 ? 2 : s.pub > 3 ? 1 : 0) - 1 }, (_, i) => i) })), { seed: seed * 7919 + id, hands: 0 }); let n = 0;
  while (!G.done && n++ < 9000 && G.round < 60) { E.apply(G, smart(G, R, tries)); G.ev = []; } return G;
}
if (!isMainThread) { workerData.jobs.forEach(([id, np, seed]) => { const t = Date.now(); try { const G = one(id, np, seed, workerData.tries); parentPort.postMessage({ id, np, won: G.done && G.done.won ? 1 : 0, r: G.round, why: G.done ? G.done.why || '' : 'STUCK', f: Object.keys(G.pr.f).length, ms: Date.now() - t }); } catch (e) { parentPort.postMessage({ id, np, err: e.stack.split('\n').slice(0, 3).join(' ') }); } }); }
else if (require.main === module) {
  const N = +process.argv[2] || 2, ids = process.argv[3] && process.argv[3] !== 'all' ? process.argv[3].split(',').map(Number) : D.PUB_LIST.map(s => s.id), NP = (process.argv[4] || '2,4').split(',').map(Number), jobs = [], o = {}; ids.forEach(id => (D.SCEN[id].solo ? [2] : NP).forEach(np => { for (let i = 1; i <= N; i++) jobs.push([id, np, i]); }));
  const W = Math.min(jobs.length, require('os').cpus().length); let left = W; for (let i = 0; i < W; i++) new Worker(__filename, { workerData: { jobs: jobs.filter((_, k) => k % W === i), tries: +process.argv[5] || 10 } }).on('message', m => { if (m.err) console.log('ERROR', m.id, m.np, m.err); else (o[m.id] = o[m.id] || []).push(m); }).on('exit', () => { if (--left) return; ids.forEach(id => { const l = o[id] || []; console.log(id, D.SCEN[id].n.padEnd(26), 'won ' + l.reduce((a, m) => a + m.won, 0) + ' of ' + l.length, l.map(m => m.np + (m.won ? 'W' : 'L') + m.r).join(' '), [...new Set(l.map(m => m.why).filter(Boolean))].join(' '), Math.round(Math.max(...l.map(m => m.ms)) / 1000) + 's'); }); });
}
