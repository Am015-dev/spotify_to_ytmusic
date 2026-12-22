// First game, rules side: node first-test.js. Plays 400 games per player style and checks every deal, sentence and claim against the engine.
const KK = require('./src/engine.js'); require('./src/ai.js'); const F = require('./src/first.js');
const bad = []; const ok = (c, m) => { if (!c && bad.length < 20) bad.push(m); }; const words = t => t.trim().split(/\s+/).length;
const kinds = {}, longest = { n: 0 }; let choices = 0, turns = 0;
for (const s in F.RULES) { ok(F.RULES[s].length <= 2, 'stage ' + s + ' has more than 2 rule texts'); F.RULES[s].forEach(r => ok(words(r.text) <= 12, 'long rule: ' + r.text)); }
// a stage never shows a dish whose rule was not told in this stage or before
{ let q = 9; Math.random = () => (q = (q * 16807) % 2147483647) / 2147483647; }
{ const known = new Set(['egg']); F.DEALS.forEach((d, i) => { F.RULES[i + 1].forEach(r => r.of.forEach(k => known.add(k))); ok(d[0].length === d[1].length, 'uneven hands'); d.flat().forEach(k => ok(known.has(k), 'stage ' + (i + 1) + ' shows unexplained ' + k)); }); }
function play(style, seed) {
  const G = KK.newGame({ players: 2, seed, names: ['You', 'Odile'], ai: [null, 'easy'], deals: F.deals(seed) });
  let told = {}, last = '', said = [], round = 1; const rnd = n => KK._.rnd(G, n);
  while (G.phase === 'pick') {
    if (G.round !== round) { round = G.round; said = []; last = ''; }
    ok(!KK.checkInvariants(G).length, 'invariants: ' + KK.checkInvariants(G)[0]);
    const d = F.due(G, G.round, told); let line, want = d && d.type;
    if (d) { told[d.k] = 1; line = d.text; } else { const r = F.reason(G, last, said); last = r.k; said.push(r.text); line = r.text; want = r.type; kinds[r.k] = (kinds[r.k] || 0) + 1; }
    if (words(line) > longest.n) { longest.n = words(line); longest.t = line; }
    const mv = KK.moves(G, 0); turns++; if (new Set(mv.map(m => KK.cardKey(m.ids[0]))).size > 1) choices++;
    const before = KK.clone(G), plan = /the next hand has (another|the third|a nigiri)/.exec(line);
    let m = mv[rnd(mv.length)];
    if (style === 'greedy') { let b = -1; for (const x of mv) { const v = F.gain(G, x.ids); if (v > b) { b = v; m = x; } } }
    if (style === 'follow') m = mv.find(x => KK.cardKey(x.ids[0]) === want) || m;
    if (style === 'normal') m = KK.AI.choose(G, 0, 'normal');
    const c = F.comment(G, m.ids); if (c) ok(words(c) <= 8, 'long comment ' + c);
    KK.apply(G, 1, F.rival(G, 1)); KK.apply(G, 0, m);
    if (plan && G.round === before.round) { const h = G.players[0].hand.map(KK.cardKey); ok(h.some(k => plan[1] === 'another' ? k === 'tempura' : plan[1] === 'the third' ? k === 'sashimi' : /squid|salmon|egg/.test(k)), 'false promise: ' + line); }
  }
  ok(Object.keys(told).length >= 5, 'rules told: ' + Object.keys(told)); ok(G.round === 3 && G.rs.length === 3, 'not three rounds');
  ok(words(F.verdict(G)) <= 16, 'long verdict ' + F.verdict(G)); return G.final.totals;
}
for (const st of ['random', 'greedy', 'follow', 'normal']) { let w = 0, a = 0, b = 0; const N = st === 'normal' ? 100 : 400; for (let i = 0; i < N; i++) { const t = play(st, i * 7 + 1 + (i & 1)); a += t[0]; b += t[1]; if (t[0] > t[1]) w++; } console.log(st + ': wins ' + Math.round(100 * w / N) + '%, ' + (a / N).toFixed(1) + ' to ' + (b / N).toFixed(1)); }
console.log('turns with a real choice ' + Math.round(100 * choices / turns) + '%; reasons', JSON.stringify(kinds), '; longest line', longest.n, longest.t);
{ const G = KK.newGame({ players: 2, seed: 3, names: ['You', 'Odile'], ai: [null, 'easy'], deals: F.deals(3) }); F.playOut(G, 1); ok(G.round === 2 && G.turn === 1, 'playOut stops at the next stage'); F.playOut(G, 3); ok(G.phase === 'over', 'playOut ends the game'); console.log(F.verdict(G)); }
console.log(bad.length ? 'FAIL\n  ' + bad.join('\n  ') : 'PASS first game'); process.exit(bad.length ? 1 : 0);
