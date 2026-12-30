// The difficulty of the journey by simulation, no page. node journey-sim.js [games a stop and level] [c1 c2 ...] : table for JOURNEY.md; exit 1 if the curve is broken.
// The tried seat is a sensible beginner: judges a move about a coin wrong now and then (noise 1.2; Normal in the quick game has 0.5) and knows the goal of the stop. Same dice and rules for everybody.
const cp = require('child_process'), os = require('os'), C = require('./campaign.json'), J = require('./src/journey-rules.js'), LV = ['easy', 'medium', 'hard'], A = process.argv.slice(2);
const wish = g => (V, x) => (g.nap && V.j.nap < g.nap && x.a === 'napkin' ? 1.2 : 0) + (g.cam && V.j.cam < g.cam && x.a === 'photo' ? 1.2 : 0) - (g.wrong !== undefined && x.a === 'ticket' ? 1 : 0);   // plays for the goal: more napkins or photos, or fewer doubtful tickets
function game(c, noise, seed) {
  const E = require('./engine.js'), def = c, s = c.setup, g = c.goal, G = J.start(def, seed), r = { rng: seed * 31 + 7 }, rand = () => E.inner.rnd(r), foe = { n: noise, boss: c.boss ? 1 : -1, habit: s.habit }, me = { n: 1.2, wish: wish(g) }; let k = 0;
  while (!J.ended(G, g)) { const t = G.turn; E.act(G, J.choose(E.view(G, t), t ? foe : me, rand)); J.note(G, g.legs); if (++k > 5000) throw new Error('endless ' + c.id); if (G.p.some(p => p.coins < 0)) throw new Error('under 0'); }
  return G;
}
if (A[0] === 'piece') { const [, id, noise, from, n] = A, c = C.chapters.find(c => c.id === id); let w = 0; const star = [0, 0]; for (let i = +from; i < +from + +n; i++) { const G = game(c, +noise, i * 7919 + 1), won = J.won(G, c.goal); if (won) { w++; const m = J.metrics(G); c.stars.slice(1).forEach((s, q) => { const v = m[s.test.k]; if (s.test.op === '>=' ? v >= s.test.v : v <= s.test.v) star[q]++; }); } } console.log(JSON.stringify([w, ...star])); }
else {
  const N = +(A[0] || 100), ids = A.slice(1), list = C.chapters.filter(c => !ids.length || ids.includes(c.id)), P = 4, res = {}, jobs = list.flatMap(c => LV.flatMap(l => Array.from({ length: P }, (_, i) => [c.id, l, c.setup.noise[l], i * 100000, Math.ceil(N / P)]))); let on = 0;
  const done = () => {
    const pc = (id, l) => Math.round(100 * res[id + l][0] / (Math.ceil(N / P) * P)); let bad = [], last = null; console.log('| stop | rival | seats | goal | Easy | Medium | Hard |\n|---|---|---|---|---|---|---|');
    list.forEach(c => { const [e, m, h] = LV.map(l => pc(c.id, l)); console.log(`| ${c.id.slice(1)}${c.boss ? ' boss' : ''} | ${c.opponent.name} | ${c.setup.seats} | ${c.goal.text} | ${e} | ${m} | ${h} |`); if (last !== null && Math.abs(m - last) > 10) bad.push(c.id + ' is ' + (m - last) + ' from its neighbour'); last = m; if (!(e > m && m > h)) bad.push(c.id + ' levels out of order'); if (c.act === 1 && (m < 70 || m > 85)) bad.push(c.id + ' first region ' + m); if (c === C.chapters[C.chapters.length - 1] && (m < 35 || m > 45)) bad.push('last boss ' + m); });
    console.log('\nextra pancakes on Medium, of the won games: ' + list.map(c => c.id + ' ' + res[c.id + 'medium'].slice(1).map(v => Math.round(100 * v / res[c.id + 'medium'][0])).join('/')).join(', ')); console.log(bad.length ? 'NOT YET: ' + bad.join('; ') : 'the curve holds'); process.exit(bad.length ? 1 : 0);
  };
  const go = () => { while (on < os.cpus().length && jobs.length) { const [id, l, ...j] = jobs.shift(); on++; cp.execFile(process.execPath, [__filename, 'piece', id, ...j], (e, out, err) => { on--; if (e) { console.error(err); process.exit(2); } const r = JSON.parse(out), R = res[id + l] = res[id + l] || [0, 0, 0]; r.forEach((v, i) => { R[i] += v; }); jobs.length ? go() : on || done(); }); } }; go();
}
