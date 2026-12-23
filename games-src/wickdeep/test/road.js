// Plays the road with a party that has grown as the campaign lets it grow: levels, cards, perks, things and gold of the adventures before.
// node test/road.js [games=6] [ids|all] [party sizes=2,3,4] [level -1 easy, 0 normal, 1 hard] [plan|quick|random] [fresh]   (all cores)
// plan = the helper behind the Hint button (src/plan.js) plays every hero. It never sees a face-down card.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), { D, E, AI, C, PLAN } = require('./load.js');
global.WDS = global.WDS || undefined; require('../src/pubevents.js'); require('../src/pubcamp.js');
if (process.env.WEIGHTS) Object.assign(PLAN.W, JSON.parse(process.env.WEIGHTS)); if (process.env.FIRST) Object.assign(PLAN.FIRST, JSON.parse(process.env.FIRST));   // to try other weights: WEIGHTS='{"turn":6}'
const ORDER = [['warden', 'ringer', 'lamp', 'ratter'], ['ratter', 'warden', 'ringer', 'lamp'], ['lamp', 'warden', 'ratter', 'ringer'], ['ringer', 'ratter', 'warden', 'lamp']];
const classes = (s, np, seed) => { const o = ORDER[seed % 4]; return (s.hero ? [s.hero].concat(o.filter(x => x !== s.hero)) : o).slice(0, np); };
// what was played before adventure n: the main road (one side of each fork), the side adventures after the sixth main one they open from
const BEFORE = n => { const main = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 13, 15, 16, 17]; if (n === 8) return [1, 2, 3, 4, 5, 6]; if (n === 12) return [1, 2, 3, 4, 5, 6, 7, 9, 10]; if (n === 14) return [1, 2, 3, 4, 5, 6, 7, 9, 10, 12]; if (n === 18) return [1, 2, 3, 4, 5, 6, 7, 9, 10, 12]; if (n > 18) return [1, 2, 3, 4, 5, 6, 7, 9, 10, 11]; return n < 15 || !process.env.SIDE ? main.filter(x => x < n) : main.filter(x => x < n).concat(19, 20, 21, 22); };   // SIDE=1: from adventure 15 on the way behind the lever and three town events have been played too (one hero level more)
const WISH = { warden: ['i03', 'i05', 'i11', 'i02', 'i07', 'i09', 'i17', 'i12'], ringer: ['i01', 'i05', 'i12', 'i08', 'i04', 'i13', 'i21', 'i11'], ratter: ['i04', 'i05', 'i11', 'i09', 'i02', 'i12', 'i20', 'i07'], lamp: ['i04', 'i05', 'i12', 'i08', 'i15', 'i11', 'i19', 'i13'] };
const EARN = { cardXp: 7, coins: 3 };   // per hero and won adventure: averages of the games this file plays (printed as xp and coins)
function camp(id, np, seed, diff) {
  const s = D.SCEN[id], c = C.newRoad(classes(s, s.solo ? 2 : np, seed), diff); c.town.next = [];
  BEFORE(s.pub).forEach(n => {
    const q = D.SCEN[300 + n], L = level(c, diff), res = c.party.map((h, i) => ({ xp: EARN.cardXp + D.bonusXp(L), sxp: EARN.cardXp, gold: EARN.coins * D.goldPerCoin(L), coins: EARN.coins, goal: null, check: n >= 4 && (n + i + seed) % 3 ? 1 : 0 }));
    C.result(c, q.id, { won: true, L, res, looted: [], items: [], round: 12 }); c.town.pending = null; c.town.next = []; c.town.off = 0; grow(c, seed);
  }); return c;
}
const level = (c, diff) => Math.max(0, Math.min(7, Math.ceil(c.party.reduce((a, h) => a + C.lvl(h), 0) / c.party.length / 2) + (diff || 0)));
function grow(c, seed) {
  c.party.forEach((h, i) => {
    while (C.cardPending(h)) { const l = C.levelChoices(h), t = Math.max(...l.map(x => D.CARD[x].lvl)), best = l.filter(x => D.CARD[x].lvl === t); C.pickCard(h, best[(seed + i) % best.length]); }
    for (let p = 0; p < 20 && C.perksLeft(h) > 0; p++) C.takePerk(h, p);
    WISH[h.cls].forEach(id => { if (c.shop.includes(id) && !C.canBuy(c, h, id)) C.buy(c, h, id); });
  });
}
function start(id, np, seed, diff, fresh) {
  const s = D.SCEN[id], c = fresh ? C.newRoad(classes(s, s.solo ? 2 : np, seed), diff) : camp(id, np, seed, diff), P = C.roadParty(c, id, null);
  return E.newScenario(id, P, { seed: seed * 7919 + id, hands: 1, diff, teach: s.pub < 3 ? s.pub : 0 });
}
// hit points still standing between the party and the end: how close a lost game was
const work = G => PLAN.ahead(G).hp + G.figs.reduce((a, f) => a + (f.team === 'm' && f.pos ? f.hp : 0), 0) + G.place.reduce((a, p) => a + (G.rev[G.hex[p.k].room] ? 0 : p.L.m ? D.monStats(p.L.m, G.L, p.elite).hp : p.L.boss ? D.bossHp(p.L.boss, G.L, G.np) : p.L.obj ? p.L.obj.hp : 0), 0);
function play(id, np, seed, diff, bot, fresh, opt) {
  const G = start(id, np, seed, diff, fresh); let n = 0, r = seed * 31 + 7, lv = G.figs.filter(f => f.kind === 'hero').map(f => f.lvl).join(''); const w0 = work(G);
  while (!G.done && n++ < 9000 && G.round < 60) {
    let m; if (bot === 'random') { const v = E.validMoves(G).filter(x => x.t !== 'concede'); r = (r * 16807) % 2147483647; m = v[r % v.length]; } else m = bot === 'quick' ? AI.choose(G) : PLAN.choose(G, Object.assign({ seed: G.rs >>> 1 }, opt));
    E.apply(G, m); G.ev = []; const e = E.checkInvariants(G).filter(x => !/hand size/.test(x)); if (e.length) throw new Error(e[0]);
  }
  return { G, lv, far: G.done && G.done.won ? 1 : Math.max(0, 1 - work(G) / w0) };
}
module.exports = { start, play, camp };
if (!isMainThread && workerData && workerData.road) {
  parentPort.on('message', j => { if (!j) return process.exit(0); const t = Date.now(); let o; try { const { G, lv, far } = play(j.id, j.np, j.seed, j.diff, j.bot, j.fresh, j.opt); const res = (G.done || {}).res || []; o = { won: G.done && G.done.won ? 1 : 0, r: G.round, L: G.L, lv, far, why: G.done ? G.done.why || '' : 'STUCK', xp: res.reduce((a, x) => a + x.sxp, 0) / (res.length || 1), coins: res.reduce((a, x) => a + x.coins, 0) / (res.length || 1), left: G.figs.filter(f => f.team === 'm').length + G.place.filter(p => !G.rev[G.hex[p.k].room]).length, prog: globalThis.WDR.pub.prog(G) }; } catch (e) { o = { err: e.stack.split('\n').slice(0, 4).join(' ') }; } parentPort.postMessage(Object.assign(o, j, { ms: Date.now() - t })); });
  parentPort.postMessage({ hi: 1 });
} else if (require.main === module) {
  const a = process.argv, N = +a[2] || 6, ids = a[3] && a[3] !== 'all' ? a[3].split(',').map(Number) : D.PUB_LIST.map(s => s.id), NP = (a[4] || '2,3,4').split(',').map(Number), diff = +a[5] || 0, bot = a[6] || 'plan', opt = process.env.OPT ? JSON.parse(process.env.OPT) : {}, from = +process.env.FROM || 1, jobs = [], out = {};
  for (let i = from; i < from + N; i++) ids.forEach(id => (D.SCEN[id].solo ? [2] : NP).forEach(np => jobs.push({ id, np, seed: i, diff, bot, fresh: a[7] === 'fresh', opt })));
  const W = Math.min(jobs.length, require('os').cpus().length), t0 = Date.now(); let left = W, done = 0;
  for (let i = 0; i < W; i++) { const w = new Worker(__filename, { workerData: { road: 1 } }); w.on('message', m => { if (!m.hi) { done++; if (m.err) console.log('ERROR', m.id, m.np, m.seed, m.err); else ((out[m.id] = out[m.id] || {})[m.np] = out[m.id][m.np] || []).push(m); if (process.env.LOG) console.log(m.id, m.np, m.seed, m.won ? 'WON' : 'lost', 'r' + m.r, 'left', m.left, m.prog, m.ms + 'ms', m.why); } w.postMessage(jobs.shift() || null); }).on('exit', () => { if (--left) return;
    let sw = 0, sn = 0, far = 0, xp = 0, co = 0; ids.forEach(id => { const o = out[id] || {}, all = Object.values(o).flat(), wn = all.reduce((x, m) => x + m.won, 0); sw += wn; sn += all.length; all.forEach(m => { far += m.far; xp += m.xp; co += m.coins; }); const why = {}; all.forEach(m => { if (!m.won) why[m.why || 'all out'] = (why[m.why || 'all out'] || 0) + 1; }); console.log(id, D.SCEN[id].n.padEnd(26), String(wn).padStart(3) + '/' + String(all.length).padEnd(3), String(Math.round(100 * wn / (all.length || 1))).padStart(3) + '%', Object.keys(o).map(n => n + ': ' + o[n].reduce((x, m) => x + m.won, 0) + '/' + o[n].length + ' r' + Math.round(o[n].reduce((x, m) => x + m.r, 0) / o[n].length) + ' lv' + o[n][0].lv + ' L' + o[n][0].L).join('  '), JSON.stringify(why), 'left', [...new Set(all.filter(m => !m.won).map(m => m.prog))].slice(0, 4).join(' | ')); });
    console.log(bot, 'level', diff, 'won', sw, 'of', sn, Math.round(100 * sw / sn) + '%', 'done', (100 * far / sn).toFixed(1) + '%', 'xp', (xp / sn).toFixed(1), 'coins', (co / sn).toFixed(1), Math.round((Date.now() - t0) / 1000) + 's'); }); }
}
