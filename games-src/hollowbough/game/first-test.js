// The first game in four stages, pure part (src/first.js): deal, taught line, rival guards, every stage ends, the year ends with Summer.   node first-test.js [games]
const HB = require('./src/engine.js'); globalThis.HB = HB; HB.AI = require('./src/ai.js'); const F = require('./src/first.js'), D = HB.DATA, X = HB._;
const N = +process.argv[2] || 200, bad = [], note = t => { if (bad.length < 20) bad.push(t); };
const fresh = () => { const g = HB.newGame({ players: [{ name: 'You' }, { name: 'B', ai: 'easy' }], seed: F.SEED }); F.setup(g); return g; };
const inv = (g, w) => { const e = HB.checkInvariants(g); if (e && e.length) note(w + ': ' + e[0]); };
const pick = (g, f, w) => { const m = HB.moves(g, 0).find(f); if (!m) { note('no legal move: ' + w); return false; } return HB.apply(g, m).ok; }, basic = k => m => m.type === 'worker' && m.k === 'basic' && D.basic[m.i].key === k;
{ const g = fresh(); inv(g, 'deal'); if (g.players[0].hand.length !== 5 || g.players[1].hand.length !== 6) note('hand sizes'); if (new Set(g.meadow).size !== 8) note('meadow'); }
{ const g = fresh(); for (const k of ['chronicle_owl', 'tallyshop_mouse', 'mosswood_assize']) { let id; for (const l of [g.meadow, g.players[0].hand]) { const i = l.findIndex(x => HB.cardKey(x) === k); if (i >= 0) { id = l[i]; l === g.meadow ? l[i] = g.deck.pop() : l.splice(i, 1); } } X.withG(g, () => X.placeInCity(0, id)); } const q = F.goal(g); if (q.colour !== 'blue' || q.n !== 3 || !HB.moves(g, 0).some(m => m.k === 'event' && m.e === 'b' && m.i === q.i)) note('three blue cards: the goal counts ' + q.n + ' ' + q.colour); }
let goals = 0, mineG = 0, wins = 0, turns = 0, seen = { 1: 0, 2: 0, 3: 0 };
for (let k = 0; k < N; k++) {
  const g = fresh(), rng = HB.AI.mkRng(k * 7919 + 1), opt = { level: 'easy' }; let step = 0, n = 0, fb = 0;
  const twig = basic('basic_twig_heap'), res = [basic('basic_amber_weep'), basic('basic_resin_pool'), m => m.type === 'worker' && m.k === 'forest' && D.forest[g.forest[m.i]].key === 'forest_mixed_glade'][k % 3];
  const taught = [[twig, 'twigs'], [res, 'resin'], [m => m.type === 'play' && HB.cardKey(m.card) === 'bramble_allotment', 'allotment'], [m => m.how === 'occupy' && HB.cardKey(m.card) === 'goodwife_vole' && m.from === 'meadow', 'vole moves in']];
  while (g.phase !== 'over' && ++n < 400) {
    const a = HB.actor(g);
    if (a === 1) {
      let m = HB.AI.chooseEasy(g, 1, rng); m = F.rival(g, m); if (!g.q && F.barred(g, m)) note('rival breaks a guard: ' + m.label); const r = HB.apply(g, m); if (!r.ok) note('rival illegal ' + m.label);
    } else {
      if (!g.q && F.over(g)) { seen[g.fg.stage]++; g.fg = { stage: g.fg.stage + 1, s0: F.snap(g), told: {}, prod: null }; continue; }
      if (step < taught.length && !g.q) { let [f, w] = taught[step++]; if (step === 2 && !HB.moves(g, 0).some(f)) { f = basic('basic_amber_weep'); fb++; } if (!pick(g, f, w)) break; }
      else { let l = HB.moves(g, 0); if (g.players[0].season >= 2) l = l.filter(m => m.type !== 'prepare'); let m = HB.AI.chooseNormal(g, 0, rng); if (!m || m.type === 'prepare' && g.players[0].season >= 2 || m.type === 'pass' && g.players[0].season < 2) m = l.find(m => m.type === 'prepare') || l.find(x => x.type === 'play') || l.find(x => x.type === 'pass'); HB.apply(g, m); turns++; }
    }
    inv(g, 'game ' + k); if (bad.length > 5) break;
  }
  if (g.phase !== 'over') note('game ' + k + ' did not end'); else { if (g.players.some(p => p.season > 2)) note('Autumn reached'); if (g.fg.stage !== 4) note('ended in stage ' + g.fg.stage); wins += g.over.winner === 0; mineG += g.bev.some(e => e.o === 0); goals += g.bev.some(e => e.o >= 0); }
}
console.log('games ' + N + ', stages closed ' + JSON.stringify(seen) + ', won ' + wins + ', a colour goal claimed ' + goals + ' (by me ' + mineG + '), my moves per game after the taught ones ' + (turns / N).toFixed(1));
console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'PASS'); process.exit(bad.length ? 1 : 0);
