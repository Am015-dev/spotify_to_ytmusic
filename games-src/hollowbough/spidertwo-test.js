// Two players against the spider (rule book: setup, breaking ties, end of the game): turn order, whom she turns to, moods, other boxes, whole games.   node spidertwo-test.js [1 = 10 games of each kind too]
const { T, HB, X, eq, test, own, hold, end } = require('./box-tlib.js'); require('./game/src/spider.js');
const Q = HB.SPIDER, D = HB.DATA, S = G => G.x.spider, R = G => G.grim, on = l => Object.fromEntries((l || []).map(b => [b, true]));
const run = (G, f) => { X.withG(G, () => { f(); X.flow(); }); };
const raw = (seed, sp, boxes) => HB.newGame({ players: [{ name: 'Ann' }, { name: 'Bob' }], seed, spider: Object.assign({ lv: 2 }, sp), boxes: on(boxes) });
const mk = (sp, boxes) => { const G = raw(5, sp, boxes), s = S(G); while (G.q) HB.apply(G, HB.moves(G, G.q.who)[0]);
  G.discard.push(...R(G).city, ...s.hand); R(G).city = []; R(G).pts = 0; s.hand = []; s.at = []; s.wk = 2; if (s.slot >= 0) { s.slot = -1; X.withG(G, () => X.refill()); }
  G.players.forEach((p, i) => { T.hand(G, i, []); p.city.forEach(e => G.discard.push(e.id)); p.city = []; T.res(G, i, {}); p.pts = 0; }); G.cur = 0; return G; };
const card = (G, k, season) => { const s = S(G), i = Q.acts.findIndex(a => a.key === k); if (season != null) s.season = season; s.deck = s.deck.filter(x => x !== i); s.played = s.played.filter(x => x !== i); s.deck.push(i); run(G, () => { X.now('spTurn', {}); X.now('spAfter', {}); }); };
const her = (G, ks) => ks.map(k => { const c = T.take(G, k); R(G).city.push(c); return c; });
const top = (G, k) => { const [c] = hold(G, 0, [k]); G.players[0].hand.splice(G.players[0].hand.indexOf(c), 1); S(G).hand = [c]; return c; };   // her next hand card
const pick = (G, re) => { const m = HB.moves(G, G.q.who).find(x => re.test(x.label)); if (!m) throw new Error('no option ' + re); HB.apply(G, m); };
const still = G => { S(G).done = true; }, place = G => T.act(G, G.cur, m => m.type === 'worker' && m.k === 'basic');

test('setup: as for 3: 4 forest places, 5 hand cards each, 2 cards for her, she goes first; no plan and no plots', () => {
  for (let seed = 1; seed < 30; seed++) { const G = raw(seed, { plan: 'glory', plots: true }), s = S(G); eq([G.np, G.forest.length, G.players.map(p => p.hand.length), s.plan, s.plots, s.played.length, !!Q.acts[s.played[0]].w, G.cur], [2, 4, [5, 5], null, false, 1, true, 0]); T.inv(G); }
  let n = -1; for (let seed = 1; seed < 9; seed++) { const G = raw(seed), a = Q.acts[S(G).played[0]]; if (a.w) n = S(G).hand.length; eq(n, 2); } });
test('turns: she, Ann, Bob, she; who has passed is left out; the game ends when all are done', () => {
  const G = mk({ lv: 1 }); const t = [], p0 = S(G).played.length; place(G); t.push(G.cur, S(G).played.length - p0); place(G); t.push(S(G).played.length + S(G).season > p0); while (G.q) HB.apply(G, HB.moves(G, G.q.who)[0]); t.push(G.cur); eq(t, [1, 0, true, 0]);
  T.act(G, 0, m => m.type === 'pass'); eq(G.cur, 1); T.act(G, 1, m => m.k === 'haven' || m.type === 'worker' || m.type === 'prepare'); while (G.q) HB.apply(G, HB.moves(G, G.q.who)[0]); eq([G.cur, G.phase], [1, 'play']);
  T.act(G, 1, m => m.type === 'pass'); let n = 0; while (G.q && n++ < 90) HB.apply(G, HB.moves(G, G.q.who)[0]); eq([G.phase, S(G).done, G.over.scores.length], ['over', true, 2]); T.inv(G); });
test('forest, 4 places: clockwise top left, top right, bottom right, bottom left; the other arrow backwards', () => {
  const at = G => S(G).at.filter(l => l.k === 'forest').map(l => l.i); let G = mk(); G.players[1].dep.push({ k: 'forest', i: 1 }); card(G, 'w4', 1); eq(at(G), [3], 'f1 taken, clockwise');
  G = mk(); G.players[0].dep.push({ k: 'forest', i: 0 }); card(G, 'w3', 1); eq(at(G), [2], 'f0 taken, counter-clockwise'); G = mk(); G.players[0].dep.push({ k: 'forest', i: 2 }); card(G, 'w4', 0); eq(at(G), [0], 'the example of the book'); });
test('open cards: clockwise Ann first, else Bob; the other arrow Bob first; the owner gets the token and chooses', () => {
  let G = mk(); own(G, 0, 'lantern_rest'); own(G, 1, 'lantern_rest'); card(G, 's2', 2); eq(G.players.map(p => p.pts), [1, 0]);
  G = mk(); own(G, 0, 'lantern_rest'); own(G, 1, 'lantern_rest'); card(G, 'p2', 2); eq(G.players.map(p => p.pts), [0, 1]); card(G, 'p2', 2); eq(G.players.map(p => p.pts), [1, 1], 'his is taken: hers');
  G = mk(); own(G, 1, 'lantern_rest'); own(G, 1, 'dovecote_depot'); card(G, 's2', 2); eq([G.q.who, G.q.opts.length], [1, 2]); pick(G, /Dovecote/); eq([G.players[1].pts, S(G).tg], [1, -1]); });
test('her jester: into the city her arrow names, else the other one, else away; mine: into her city or into Bob\'s', () => {
  let G = mk(); const j = top(G, 'mudpie_jester'), has = i => G.players[i].city.some(e => HB.cardKey(e.id) === 'mudpie_jester'); card(G, 'w7', 0); eq([has(0), has(1)], [true, false]); S(G).hand = [T.take(G, 'mudpie_jester')]; card(G, 'w7', 0); eq([has(0), has(1)], [true, true]);
  for (const [who, want] of [[/Gossamer/, 'G'], [/Bob/, 1]]) { G = mk(); const c = T.take(G, 'mudpie_jester'); G.players[0].hand = [c]; T.res(G, 0, { berry: 3 }); T.act(G, 0, m => m.type === 'play' && m.card === c); pick(G, who); eq([R(G).city.includes(c), G.players[1].city.some(e => e.id === c)], [want === 'G', want === 1]); T.inv(G); } });
test('a mood asks and charges the one whose turn it is', () => {
  const G = mk({ mood: 'greedy' }), s = S(G); still(G); G.discard.push(G.meadow[5]); G.meadow[5] = -1; s.slot = 5; T.meadow(G, 1, 'flintpit'); const c = G.meadow[1], can = () => HB.moves(G, G.cur).some(m => m.type === 'play' && m.card === c); G.players.forEach((_, i) => T.res(G, i, { twig: 5, resin: 5, pebble: 5, berry: 5 }));
  G.players[1].pts = 2; eq(can(), false, 'Ann has no token'); G.cur = 1; eq(can(), true); T.act(G, 1, m => m.type === 'play' && m.card === c); eq([G.players[1].pts, R(G).pts], [1, 1]); });
test('the end: nobody wins who has not more than she has; the better of the two wins', () => {
  const fin = (a, b, she) => { const G = mk(); G.players[0].pts = a; G.players[1].pts = b; R(G).pts = she; S(G).done = true; T.act(G, 0, m => m.type === 'pass'); T.act(G, 1, m => m.type === 'pass'); return [G.over.win, G.over.winner, G.over.tie]; };
  eq(fin(90, 80, 5), [true, 0, false]); eq(fin(80, 90, 5), [true, 1, false]); eq(fin(80, 90, 300), [false, -1, false]); eq(fin(90, 90, 5)[0], true); });
test('schemers: the Rowdy takes from the one her arrow names, that one discards; the Robber swaps', () => {
  let G = mk({}, ['schemers']); const a = own(G, 0, 'flintpit'), b = own(G, 1, 'flintpit'); top(G, 'sm_rowdy'); card(G, 'w7', 0); eq([R(G).city.includes(a), R(G).city.includes(b)], [true, false]); T.inv(G);
  G = mk({}, ['schemers']); G.players[0].passed = true; const h = T.take(G, 'flintpit'); G.players[1].hand = [h]; top(G, 'sm_robber'); card(G, 'w7', 0); eq([S(G).hand, G.players[1].hand.length], [[h], 0]); T.inv(G); });
test('other boxes as for 3: 4 maps a stop, the ribbon counts all three, 5 cards also with new powers', () => {
  let G = raw(4, {}, ['trail']); eq(G.x.trail.maps.map(m => m.length), [4, 4, 4]); G = mk({}, ['jubilee']); G.x.jubilee.rib = HB.JUBILEE.ribbons.findIndex(r => r.color === 'green'); own(G, 0, 'flintpit'); own(G, 0, 'flintpit'); own(G, 1, 'flintpit'); her(G, ['kindling_raft', 'amber_still', 'amber_still']);
  eq(X.withG(G, () => [0, 1, 'G'].map(HB.BOX.jubilee.ribbon)), [3, 0, 6]); });
const kinds = [[], ['mood'], ['river', 'schemers', 'cubs', 'news'], ['trail', 'trailx', 'renown', 'founder'], ['railway', 'allots', 'renownx'], ['jubilee', 'morepow', 'river']];
if (process.argv[2]) for (const b of kinds.filter((_, i) => process.argv[2] === '1' || +process.argv[2] === i + 2)) test('10 computer games with ' + (b.join(', ') || 'the base box'), () => {
  let win = [0, 0, 0], sum = [0, 0, 0]; for (let s = 1; s <= 10; s++) { const G = HB.newGame({ players: [{ name: 'A', ai: 'normal' }, { name: 'B', ai: 'normal' }], seed: s, spider: { lv: s % 5, mood: b[0] === 'mood' ? Q.moods[s % 8].key : null }, boxes: on(b) }); let k = 0; while (G.phase !== 'over' && k++ < 6000) { HB.AI.step(G); if (k % 7 === 0) T.inv(G); } eq(G.phase, 'over'); T.inv(G); win[G.over.winner < 0 ? 2 : G.over.winner]++; G.over.scores.forEach((x, i) => { sum[i] += x.total / 10; }); sum[2] += G.over.grim.total / 10; }
  console.log((b.join('+') || 'base') + ': wins A, B, spider ' + win.join(' ') + '; points ' + sum.map(Math.round).join(' ')); });
end('two against the spider');
