// node tests/journey-rules-test.js: every stop's set-up is the same for all seats, breaks no invariant, and games without a rule are the old ones.
const PP = require('../src/engine.js'), AI = require('../src/ai.js'), R = require('../src/journey-rules.js'), C = require('../campaign.json').chapters, S = require('../journey-story.json');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL ' + m); } }, same = a => a.every(x => JSON.stringify(x) === JSON.stringify(a[0]));
function play(G) { let k = 0; while (G.phase !== 'over' && k++ < 6000) { const s = PP.sideToAct(G); if (!PP.performMove(G, AI.choose(G, s, G.pl[s].lvl), s).ok) break; const e = PP.checkInvariants(G); if (e.length) return e; } return G.phase === 'over' ? [] : ['stuck']; }
C.forEach(c => {
  const r = c.setup.rule || {}; ok(S.stops[c.id] && S.stops[c.id].before && S.stops[c.id].won && S.stops[c.id].lost, c.id + ': has its story');
  for (let g = 0; g < 4; g++) {
    const d = JSON.parse(JSON.stringify(c)), at = o => { o.skill = o.skill && o.skill[g % 3]; }; at(d.opponent); (d.setup.extra || []).forEach(at);
    const o = R.options(d); o.seats[0].kind = 'ai'; o.seed = 40 + g; const G = PP.newGame(o); o.prep(G); const P = G.pl.filter(p => !p.auto);
    ok(G.pl.length === c.setup.n, c.id + ': seats'); ok(!PP.checkInvariants(G).length, c.id + ': ' + PP.checkInvariants(G));
    ok(same(P.map(p => [p.board.map(b => b.length), PP.eggsOn(p), p.food, p.bonus.length, p.hand.length, p.offer.birds.length])), c.id + ': the same start for all');
    if (r.bird) ok(P.every(p => PP.birds(p).length === 1 && PP.eggsOn(p) === (r.eggs || 0)), c.id + ': one bird each');
    if (r.big) ok(P.every(p => p.offer.birds.every(id => PP.B[id].p >= r.big)) && G.deck.concat(G.tray).every(id => PP.B[id].p >= r.big), c.id + ': only big birds');
    if (r.cards) ok(P.every(p => p.hand.length === r.cards), c.id + ': cards'); if (r.bonus) ok(P.every(p => p.bonus.length === r.bonus), c.id + ': bonus cards'); if (r.food) ok(P.every(p => p.food.fish === r.food.fish), c.id + ': fish');
    const e = play(G); ok(!e.length, c.id + ': played to the end ' + e); ok(G.gres.length === (c.setup.rounds || 4), c.id + ': rounds');
  }
});
console.log((bad ? 'FAIL' : 'PASS') + ' journey-rules: ' + (n - bad) + ' of ' + n); process.exit(bad ? 1 : 0);
