// Strategy gate (PLAYBOOK-MISTAKES 3.13): who wins against Normal? Runs in about a minute, one process per core.
// BOX=x4|leaders|mimic|ember|x4all|x5|lead5|cascade|root|x5all|night|day node balance.js 60 : the same with a box on; the rows can also be leaders (marshal,hawker,...): that leader, played by Normal, against another one drawn
// node balance.js [games per row]      random legal play < 10 %, always the hint < 60 %, the three plans within 15 points of each other, scores like the real game (60 to 70)
const VG = require('./src/engine.js'), VAI = require('./src/ai.js'), V = VG.V, { fork } = require('child_process'), os = require('os');
const ROWS = ['random', 'hint', 'research', 'explore', 'cards', 'easy', 'hard'], KEYS = ['research', 'temple', 'idols', 'slots', 'guards', 'cards', 'fear'];
function mover(kind) {
  if (V.LEAD[kind]) return G => VAI.choose(G, 'normal', 'mixed');
  if (kind === 'random') { let x = 7; return G => { const M = VG.moves(G); x = (x * 48271) % 2147483647; return M[x % M.length]; }; }
  if (kind === 'easy' || kind === 'hard' || kind === 'normal') return G => VAI.choose(G, kind);
  if (kind === 'hint') return G => G.q ? VAI.choose(G, 'hint') : (P => P.length ? P[0].seq[0] : { t: 'pass' })(VAI.plan(G, VG.actor(G), 'mixed', 1));   // exactly the plan the lamp shows, step by step
  return G => VAI.choose(G, 'normal', kind);
}
function game(kind, g, W) {
  const B = { on: { x4: true, x5: true, x7: true, leaders: true, lead4: true, lead5: true, red: true }, x4: { x4: true }, leaders: { x4: true, leaders: true }, mimic: { x4: true, leaders: true, track: 'mimic' }, ember: { x4: true, leaders: true, track: 'ember' }, x5: { x5: true }, lead5: { lead5: true }, cascade: { track: 'cascade' }, root: { track: 'root' }, night: { x7: true, track: 'night' }, day: { x7: true, track: 'day' }, x5all: { x5: true, lead5: true, track: ['cascade', 'root'][(g >> 1) % 2] }, x4all: { x4: true, leaders: true, track: ['mimic', 'ember'][(g >> 1) % 2], red: true } }[process.env.BOX] || {}, me = g % 2, G = VG.newGame(Object.assign({ np: 2, side: +process.env.SIDE || 1, seed: 9000 + g, seats: [{ name: 'A', style: 'mixed' }, { name: 'B', style: 'mixed' }] }, B, V.LEAD[kind] ? { leaders: me ? [null, kind] : [kind] } : {})), a = mover(kind), b = mover('normal'); let n = 0;
  while (G.phase === 'play' && n++ < 900) { const s = VG.actor(G); let m = (s === me ? a : b)(G); if (!VG.apply(G, m).ok) throw new Error('illegal ' + JSON.stringify(m)); }
  const S = VG.score(G, me), R = VG.score(G, 1 - me), p = G.p[me]; return { win: G.winner === me ? 1 : G.winner === -1 ? .5 : 0, S, opp: R.total, glass: p.glass, note: p.note, guards: p.guards.length, found: p.found, helpers: p.helpers.length, bought: p.deck.concat(p.play, p.hand).filter(i => V.CARDS[i].cost).length, turns: G.turns / 2, over: G.phase };
}
module.exports = { game, mover };
if (process.send) process.on('message', ({ kind, from, to }) => { const o = []; for (let g = from; g < to; g++) o.push(game(kind, g)); process.send({ kind, o }); });
else if (require.main === module) {
  const N = +process.argv[2] || 60, only = process.argv[3], rows = only ? only.split(',') : ROWS, step = 6, jobs = [], got = {}, t0 = Date.now(); rows.forEach(k => { for (let i = 0; i < N; i += step) jobs.push({ kind: k, from: i, to: Math.min(N, i + step) }); }); let live = 0;
  const end = () => {
    const pc = {}, avg = (k, f) => (got[k].reduce((a, x) => a + f(x), 0) / got[k].length); console.log('| Plays against Normal | wins | points | Normal | ' + KEYS.join(' | ') + ' | glass/note | guards | ruins | helpers | bought | turns |\n|' + '---|'.repeat(17));
    rows.forEach(k => { pc[k] = 100 * avg(k, x => x.win); console.log(`| ${k} | ${pc[k].toFixed(0)} % | ${avg(k, x => x.S.total).toFixed(0)} | ${avg(k, x => x.opp).toFixed(0)} | ${KEYS.map(c => avg(k, x => x.S[c]).toFixed(1)).join(' | ')} | ${avg(k, x => x.glass).toFixed(1)}/${avg(k, x => x.note).toFixed(1)} | ${avg(k, x => x.guards).toFixed(1)} | ${avg(k, x => x.found).toFixed(1)} | ${avg(k, x => x.helpers).toFixed(1)} | ${avg(k, x => x.bought).toFixed(1)} | ${avg(k, x => x.turns).toFixed(0)} |`); });
    const bad = [], P = ['research', 'explore', 'cards'].map(k => pc[k]); if (pc.random >= 10) bad.push('random wins ' + pc.random.toFixed(0) + ' %'); if (pc.hint >= 60) bad.push('the hint wins ' + pc.hint.toFixed(0) + ' %'); if (P.every(x => x != null) && Math.max(...P) - Math.min(...P) > 15) bad.push('plans ' + (Math.max(...P) - Math.min(...P)).toFixed(0) + ' points apart');
    if (got.hint) { const a = avg('hint', x => x.S.total); if (a < 55 || a > 75) bad.push('typical score ' + a.toFixed(0) + ', the real game has 60 to 70'); }
    console.log(`${N} games a row, ${((Date.now() - t0) / 1000).toFixed(0)} s. ` + (bad.length ? 'FAIL balance: ' + bad.join('; ') : 'PASS balance')); process.exit(bad.length && !only ? 1 : 0);
  };
  for (let i = 0; i < Math.max(1, os.cpus().length); i++) { const c = fork(__filename); live++; const next = () => { const j = jobs.shift(); if (j) c.send(j); else { c.kill(); if (!--live) end(); } }; c.on('message', m => { (got[m.kind] = got[m.kind] || []).push(...m.o); next(); }); c.on('error', e => { throw e; }); next(); }
}
