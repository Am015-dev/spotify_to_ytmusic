// Computer against computer and against simple players: rules checked after every move, playbook gate B numbers (3.13).
// node gauntlet.js [games=40] [what: ai|random|hint|plans|table|solo|all]   SW=x4,x2:a,basic turns switches on; FROM=100 starts at game 100 (several processes at once)
globalThis.OH_MAP = require('./src/map.js'); const OH = require('./src/engine.js'), AI = globalThis.OHAI = require('./src/ai.js');
const N = +process.argv[2] || 40, WHAT = process.argv[3] || 'all', SW = {}, FROM = +process.env.FROM || 0;
(process.env.SW || '').split(',').filter(Boolean).forEach(k => { const [a, b] = k.split(':'); SW[a] = b || true; });
let seed = 7 + FROM; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const rnd = a => a[Math.floor(Math.random() * a.length)];
function randomMove() {
  const p = OH.sideToAct(), P = OH.G.pl[p]; let m = rnd(OH.validMoves());
  if (m.t === 'buy') m = { t: 'buy', ids: P.research.slice(0, Math.min(Math.floor(Math.random() * 5), Math.floor(P.mc / 3))) };
  if (m.t === 'setup') m = Object.assign({}, m, { buy: P.offer.cards.slice(0, 4) });
  if (m.t === 'pass' && Math.random() < .7) { const o = OH.validMoves().filter(x => x.t !== 'pass' && x.t !== 'sell'); if (o.length) m = rnd(o); }
  return m;
}
function play(seedNo, seats, o) {   // seats[i] = function returning a move
  OH.newGame(Object.assign({ seed: 1000 + (FROM + seedNo) * 7919, players: seats.length }, SW, o)); const G = OH.G; if (o && o.plans) o.plans.forEach((k, i) => { if (k) G.pl[i].plan = k; });
  let n = 0; while (!OH.G.over && n++ < 9000) { const p = OH.sideToAct(), m = seats[p](); if (!m || !OH.performMove(m)) throw new Error('illegal ' + JSON.stringify(m) + ' ' + OH.G.phase); const e = OH.checkInvariants(); if (e.length) throw new Error(e.join()); }
  if (!OH.G.over) throw new Error('no end'); return OH.G;
}
const lv = l => () => AI.decide(l), avg = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1), pct = (a, b) => Math.round(100 * a / b) + '%';
function duel(name, mine, o, n) {   // seat changes every game
  let w = 0, gens = [], st = { tr: [], city: [], green: [], cities: [], cards: [], mile: [], award: [], played: [], prod: [], total: [] }, all = [];
  for (let i = 0; i < n; i++) { const me = i % 2, seats = me ? [lv('normal'), mine] : [mine, lv('normal')], pl = o && o.plan ? (me ? [null, o.plan] : [o.plan, null]) : null; const G = play(i, seats, { plans: pl }); if (G.winners.includes(me)) w += G.winners.length > 1 ? .5 : 1; gens.push(G.gen);
    G.pl.forEach((P, k) => { const f = G.final[k], q = k === me ? st : null; const r = { tr: f.tr, city: f.city, green: f.green, cards: f.cards, mile: f.mile, award: f.award, total: f.total, cities: OH.cities(k), played: P.played.length, prod: P.prod.mc }; all.push(r); if (q) for (const z in q) q[z].push(r[z]); }); }
  console.log(name.padEnd(18), 'wins', pct(w, n).padStart(4), ' gens', avg(gens), ' me', Object.keys(st).map(k => k + ' ' + avg(st[k])).join(', '));
  return { w: w / n, all };
}
const T0 = Date.now();
if (/ai|all/.test(WHAT)) { const r = duel('normal v normal', lv('normal'), null, N); console.log('  both seats: cities', avg(r.all.map(x => x.cities)), 'greeneries', avg(r.all.map(x => x.green)), 'cards played', avg(r.all.map(x => x.played)), 'credit production', avg(r.all.map(x => x.prod)), 'games with 3+ cities in a seat', pct(r.all.filter(x => x.cities >= 3).length, r.all.length)); }
if (/random|all/.test(WHAT)) duel('random v normal', randomMove, null, N);
if (/hint|all/.test(WHAT)) duel('hint v normal', () => AI.suggest(), null, N);
if (/level|all/.test(WHAT)) { duel('easy v normal', lv('easy'), null, N); duel('hard v normal', lv('hard'), null, N); }
if (/plans|all/.test(WHAT)) { const r = (process.argv[4] ? [process.argv[4]] : Object.keys(AI.PLANS)).map(k => duel('plan ' + k, lv('normal'), { plan: k }, N).w); console.log('  plans apart: ' + Math.round(100 * (Math.max(...r) - Math.min(...r))) + ' points'); }
if (/table|all/.test(WHAT)) [3, 4, 5].forEach(n => { const w = Array(n).fill(0), g = []; for (let i = 0; i < Math.ceil(N / 3); i++) { const G = play(i, Array(n).fill(lv('normal')), { draft: true }); w[G.winner]++; g.push(G.gen); } console.log(n + ' players: wins by seat', w.join('-'), 'gens', avg(g)); });
if (/solo|all/.test(WHAT)) { let w = 0; for (let i = 0; i < N; i++) if (play(i, [lv('normal')]).won) w++; console.log('solo, computer player: planet ready in time', pct(w, N)); }
console.log(((Date.now() - T0) / 1000).toFixed(0) + ' s, no rule broken');
