// How a race on the real circuits goes: who wins, how long it takes, which gears are used. Usage: node sim-race.js [races] [track] [cars] [level] [laps]
// node sim-race.js check = the limits: a careful person wins about a fair share against normal rivals, random play under 10 %, always the hint under 60 %,
// easy < normal < hard, gears 3 and 4 used often. Exit 1 on any fail. About a minute.
// EXP=1,3 = added boxes in use, GARAGE=advanced = a full race with weather and signs, PREFER=draft = always picks cards with that symbol; e.g. EXP=2 GARAGE=advanced ME=hint node sim-race.js 100 pass
// me = 'sense' (a careful person: looks one corner ahead, written without the computer driver's code), 'random' (any legal move), 'hint' (always takes the hint).
const fs = require('fs'), vm = require('vm'), path = require('path');
if (process.argv[2] === 'check') {
  const run = (me, n, lv, cars = 4, track = 'canyon') => new Promise((ok, no) => require('child_process').execFile(process.execPath, [__filename, n, track, cars, lv], { env: Object.assign({}, process.env, { ME: me }) }, (e, out) => { if (e) return no(e); process.stdout.write(out); ok({ win: +out.match(/wins (\d+)%/)[1], g: out.match(/gears 1-4 me (\d+)% (\d+)% (\d+)% (\d+)%/).slice(1).map(Number) }); }));
  (async () => {
    const [n, r, h] = await Promise.all([run('sense', 300, 'normal'), run('random', 60, 'normal'), run('hint', 200, 'normal')]), [e, d, six] = await Promise.all([run('sense', 120, 'easy'), run('sense', 200, 'hard'), run('sense', 150, 'normal', 6)]);
    const bad = [[n.win >= 18 && n.win <= 36, 'careful person against 3 normal rivals: 18 to 36 %'], [six.win >= 9 && six.win <= 26, 'against 5 normal rivals: 9 to 26 %'], [r.win < 10, 'random under 10 %'], [h.win < 60, 'hint under 60 %'], [e.win > n.win && n.win > d.win, 'easy, normal, hard in order'], [n.g[2] + n.g[3] >= 30, 'gears 3 and 4 in 30 % of the turns']].filter(x => !x[0]);
    bad.forEach(x => console.log('FAIL', x[1])); console.log(bad.length ? 'FAIL sim-race' : 'PASS sim-race'); process.exit(bad.length ? 1 : 0);
  })(); return;
}
if (process.argv[2] === 'journey' && !process.env.CH) {   // node sim-race.js journey [races=300] [c6,n1 | all] [easy,medium,hard]: how often a careful beginner reaches the goal of each stop. EASY=1: the easier offer after two losses
  // Medium: region 1 70 to 85 %, last boss 35 to 45, neighbours at most 10 apart, Easy above and Hard below it at every stop. 300 races swing by about 3 points
  const C = JSON.parse(fs.readFileSync(path.join(__dirname, 'campaign.json'), 'utf8')).chapters, all = C.map(c => c.id), ids = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',') : all, n = process.argv[3] || 300, LV = (process.argv[5] || 'easy,medium,hard').split(',');
  const one = (id, lv) => new Promise((ok, no) => require('child_process').execFile(process.execPath, [__filename, 'journey', n], { env: Object.assign({}, process.env, { CH: id, LEVEL: lv }) }, (e, out) => { if (e) return no(e); if (process.env.V) process.stdout.write(lv + ' ' + out); ok({ g: +out.match(/goal (\d+)%/)[1], r: out.match(/rounds ([\d.]+)/)[1] }); }));
  (async () => { const q = ids.flatMap(id => LV.map(lv => [id, lv])), res = {}; await Promise.all([...Array(Math.min(6, require('os').cpus().length))].map(async () => { for (let j; (j = q.shift());) res[j.join()] = await one(...j); }));
    const bad = []; console.log('| Stop | ' + LV.join(' | ') + ' | rounds |\n|' + '---|'.repeat(LV.length + 2)); ids.forEach(id => console.log('| ' + (all.indexOf(id) + 1) + ' ' + id + ' | ' + LV.map(l => res[id + ',' + l].g + ' %').join(' | ') + ' | ' + res[id + ',' + LV[0]].r + ' |'));
    const m = id => (res[id + ',medium'] || {}).g; if (LV.includes('medium') && !process.env.EASY) ids.forEach((id, k) => { const i = all.indexOf(id), v = m(id), w = i && m(all[i - 1]); if (C[i].act === 1 && (v < 70 || v > 85)) bad.push(id + ' ' + v + ' %, not 70 to 85'); if (i === all.length - 1 && (v < 35 || v > 45)) bad.push(id + ' ' + v + ' %, not 35 to 45'); if (w && Math.abs(v - w) > 10) bad.push(id + ' ' + v + ' % after ' + w + ' %'); if (LV.length === 3 && !(res[id + ',easy'].g > v && v > res[id + ',hard'].g)) bad.push(id + ' levels not in order'); });
    bad.forEach(x => console.log('FAIL', x)); console.log(bad.length ? 'FAIL journey' : 'PASS journey'); process.exit(bad.length ? 1 : 0); })(); return;
}
const DIR = process.env.DIR || __dirname, X = vm.createContext({ console, Math, Date, JSON });
['data', 'exp-data', 'track', 'engine', 'ai'].forEach(f => vm.runInContext(fs.readFileSync(path.join(DIR, 'src', f + '.js'), 'utf8'), X, { filename: f }));
const [N = 150, TRACK = 'canyon', CARS = 4, LV = 'normal', LAPS = 0] = process.argv.slice(2);
if (process.env.AIP) Object.assign(X.AIP[LV], JSON.parse(process.env.AIP));   // try other driver settings: AIP='{"noise":3}'
let s = 1; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
const val = x => { const u = X.upgId(x); return u ? X.UPG[u].sp + (X.UPG[u].plus || 0) * 2.5 : x === 'X' ? 2.5 : +x; };
const count = (c, x) => c.hand.filter(y => y === x).length;
function sensePlan(G, c) {
  const play = c.hand.map((x, j) => j).filter(j => c.hand[j] !== 'H'); let best = null;
  X.gearOpts(c, G).forEach(o => X.combos(play, X.needCards(c, o.g)).forEach(idx => {
    const sp = Math.round(idx.reduce((a, j) => a + val(c.hand[j]), 0)), ks = X.cornersIn(G, c.pos, c.pos + sp), us = idx.map(j => X.UPG[X.upgId(c.hand[j])]).filter(Boolean), lim = us.reduce((a, u) => a + u.lim, 0), pay = ks.reduce((a, k) => a + Math.max(0, sp - k.limit - lim), 0) + o.cost + us.reduce((a, u) => a + (u.heat || 0) - (u.cool && count(c, 'H') ? u.cool * .8 : 0), 0);
    const next = X.cornersIn(G, c.pos + sp, c.pos + sp + 8)[0], near = next ? next.p - c.pos - sp : 99;
    let v = sp - 1.4 * pay + 1.2 * Math.min(count(c, 'H'), X.COOL[o.g]); if (pay > c.eng) v -= 30; if (next && near <= 6) v -= 2 * Math.max(0, (o.g - 1) * 1.8 - next.limit);   // too fast a gear in front of a slow corner
    if (!best || v > best.v) best = { v, plan: { gear: o.g, idx, boost: false } };
  })); return best.plan;
}
const owed = (G, c, add) => X.cornerCost(G, c.pl2.from, c.pos + add, c.pl2.speed + add, c.pl2.lim);
const ME = {
  sense: { plan: sensePlan, react(G, c, o) {
    const has = i => o.some(y => y.id === i); if (has('cool')) return 'cool'; const must = o.find(y => y.ok && ['heat', 'scrap', 'calm'].includes(y.id)); if (must) return must.id; const gas = o.find(y => y.ok && y.id === 'gas'); if (gas && owed(G, c, gas.n) <= owed(G, c, 0)) return 'gas'; if (has('adrcool')) return 'adrcool';
    if (has('adr') && owed(G, c, 1) <= owed(G, c, 0)) return 'adr'; if (has('boost') && c.eng >= 3 && owed(G, c, 4) === 0) return 'boost'; return 'end'; }, slip: (G, c, p) => X.cornerCost(G, p.from, p.opts[0].L, p.speed) - X.cornerCost(G, p.from, p.L0, p.speed) <= 1 && X.cornerCost(G, p.from, p.opts[0].L, p.speed) <= c.eng },
  random: { plan(G, c) { const o = pick(X.gearOpts(c, G)), play = c.hand.map((x, j) => j).filter(j => c.hand[j] !== 'H'); return { gear: o.g, idx: pick(X.combos(play, X.needCards(c, o.g))), boost: false }; }, react: (G, c, o) => { const y = pick(o.filter(q => q.ok).concat(G.pend.end ? { id: 'end' } : [])); return [y.id, y.id === 'dig' ? [0] : y.j]; }, slip: () => rnd() < .5 },
  hint: { plan(G, c) { const p = X.suggestPlan(G, c); return { gear: p.gear, idx: p.idx, boost: false }; }, react(G, c) { const a = X.suggestReact(G, c); return a || (G.pend.end ? 'end' : 'heat'); }, slip: (G, c) => { const g = JSON.parse(JSON.stringify(G)); g.cars[c.i].lvl = 'pro'; return !!X.aiSlipN(g, g.cars[c.i], G.pend.opts); } }
};
function race(me, seed, o) {
  s = seed + 1; const G = X.newGame(Object.assign({ track: TRACK, laps: +LAPS || undefined, n: +CARS, humans: 1, seed, diff: LV, exp: process.env.EXP ? process.env.EXP.split(',').map(Number) : undefined, garage: process.env.GARAGE, weather: !!process.env.GARAGE, road: !!process.env.GARAGE }, o)), h = G.cars[0], P = ME[me], st = { gears: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], first: 0, mine: 0, stall: 0 };
  while (G.drafting) X.garagePick(G, 0, G.garage.market.map(id => [X.garageWorth(G, h, id) + (X.UPG[id][process.env.PREFER] ? 50 : 0), id]).sort((a, b) => b[0] - a[0])[0][1]);   // the garage: the card that looks best
  for (let g = 0; g < 4000 && !G.over; g++) {
    if (G.phase === 'plan') { X.commitRivals(G); if (!h.fin) { const e = X.submitPlan(G, 0, P.plan(G, h)); if (e) throw Error(me + ' ' + e); } G.cars.forEach(c => { if (c.plan) st.gears[c.human ? 0 : 1][c.plan.gear]++; }); X.startResolve(G); continue; }
    const p = G.pend; let r; if (!p) r = X.resolveNext(G); else if (p.t === 'react') r = X.fullDo(G, ...[].concat(P.react(G, h, p.opts))); else if (p.t === 'slip') r = X.fullSlip(G, P.slip(G, h, p) ? p.opts[0].n : 0); else if (p.t === 'value') r = X.fullValue(G, p.vals.slice().sort((a, b) => b - a).find(v => owed(G, h, v) <= 1) ?? Math.min(...p.vals)); else if (p.t === 'back') r = X.fullBack(G, p.cards); else r = X.discardChoice(G, 0, []);
    if (typeof r === 'string') throw Error(me + ' ' + p.t + ' ' + r); const bad = X.checkInvariants(G); if (bad.length) throw Error(bad[0]);
    if (!st.first && G.cars.some(c => c.fin)) st.first = G.round; if (!st.mine && h.fin) st.mine = h.fin;
  }
  if (!G.over) throw Error('stuck'); return Object.assign(st, { place: G.rank.indexOf(0) + 1, G });
}
if (process.env.CH) {   // one journey race, set up as camp.js does. OV='{"opp":3,"diff":"normal"}' tries other settings
  const d = JSON.parse(fs.readFileSync(path.join(DIR, 'campaign.json'), 'utf8')).chapters.find(c => c.id === process.env.CH); if (process.env.EASY) { d.twist = null; d.opponent.aiLevel = d.easier.aiLevel; Object.assign(d.setup, d.easier.setup); }
  // Chapter setup (all optional, old chapters have none of them): mix = {easy, medium, hard} strings, first letter = the rival of the stop (LEVEL picks the set, default medium);
  // weather, road (signs), event, garage ('regular' | 'all'), kitSet and kit (true: the human brings g8, g13, g4). Styles are always on.
  // goal = {place: k} or {beat: driverId} (finish in front of that driver); old chapters: goal.value = place.
  const tw = d.twist && d.twist.id, q = Object.assign({}, d.setup, { diff: d.setup.field || d.opponent.aiLevel, lvl: d.opponent.aiLevel }, JSON.parse(process.env.OV || '{}'));
  const LEVEL = process.env.LEVEL || 'medium', mix = q.mix ? (q.mix[LEVEL] != null ? q.mix[LEVEL] : q.mix.medium) : undefined, goal = d.goal || {}, beat = goal.beat || null, place = goal.place || (beat ? 0 : goal.value);
  const o = { track: q.track, laps: q.laps, n: q.opp + 1, diff: q.diff, rival: { drv: d.opponent.cast, lvl: q.lvl, without: d.opponent.cast === 'bex' ? '' : 'bex' }, climit: tw === 'tight' ? d.twist.param : 0, lowheat: tw === 'lowheat', garage: q.garage || (q.upg ? 'regular' : undefined), styles: true,
    mix, weather: q.weather || undefined, road: q.road || undefined, event: q.event || undefined, kitSet: q.kitSet || undefined, kit: q.kit ? ['g8', 'g13', 'g4'] : undefined }, n = +process.argv[3], cars = q.opp + 1;
  const hit = r => { if (!beat) return r.place <= place; const b = r.G.cars.find(c => c.i && c.drv === beat); if (!b) throw Error('goal: no driver ' + beat + ' in ' + d.id); return r.G.rank.indexOf(0) < r.G.rank.indexOf(b.i); };
  const label = beat ? 'in front of ' + beat : 'top ' + place;
  for (const me of (process.env.ME || 'sense').split(',')) { const R = []; for (let i = 0; i < n; i++) R.push(race(me, 7000 + i, o)); const top = k => Math.round(100 * R.filter(r => r.place <= k).length / n), av = f => (R.reduce((a, r) => a + f(r), 0) / n).toFixed(1);
    console.log(`${d.id} ${o.track} x${o.laps}, ${cars} cars ${q.lvl}/${q.diff} ${mix ? 'mix ' + mix + ' ' : ''}${tw || ''} ${me}: goal ${Math.round(100 * R.filter(hit).length / n)}% (${label}); top 1..${cars}: ${[...Array(cars)].map((_, k) => top(k + 1)).join(' ')}; heat ${av(r => r.G.cars[0].stats.heat)}, spins ${av(r => r.G.cars[0].stats.spins)}, rounds ${av(r => r.mine)}`); }
  return;
}
for (const me of (process.env.ME || 'sense,random,hint').split(',')) {
  const R = []; for (let i = 0; i < +N; i++) R.push(race(me, 7000 + i)); const av = f => (R.reduce((a, r) => a + f(r), 0) / R.length).toFixed(1), pct = k => { const t = [1, 2, 3, 4].map(g => R.reduce((a, r) => a + r.gears[k][g], 0)), n = t.reduce((a, b) => a + b); return t.map(x => Math.round(100 * x / n) + '%').join(' '); };
  console.log(`${TRACK} ${CARS} cars ${LV}, ${me}: wins ${(100 * R.filter(r => r.place === 1).length / R.length).toFixed(0)}% (fair ${Math.round(100 / CARS)}%), place ${av(r => r.place)}; rounds: winner ${av(r => r.first)}, me ${av(r => r.mine)}, last ${av(r => r.G.round)}; gears 1-4 me ${pct(0)}, rivals ${pct(1)}; per race me: spins ${av(r => r.G.cars[0].stats.spins)}, heat ${av(r => r.G.cars[0].stats.heat)}, slipstreams ${av(r => r.G.cars[0].stats.slips)}, boosts ${av(r => r.G.cars[0].stats.boosts)}; rival spins ${av(r => r.G.cars.slice(1).reduce((a, c) => a + c.stats.spins, 0) / (CARS - 1))}`);
}
