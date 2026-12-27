// The first game in four stages, the pure part (page: stages.js). One real two-seat game against the easy rival, base box only; it ends with Summer.
// Only the deal is arranged, by swapping cards that are in the game anyway; every rule is the engine's own. State: g.fg = { stage, s0, told, prod }.
(function (g0) {
  const HB = g0.HB, X = HB._, key = HB.cardKey;
  const SEED = 11703, STAGES = 4, HAND = ['bramble_allotment', 'tallyshop_mouse', 'mosswood_assize', 'flintpit', 'kindling_raft'], MEADOW = { 1: 'goodwife_vole', 5: 'chronicle_owl' }, FOREST = ['forest_bumper_bramble', 'forest_mixed_glade', 'forest_sapwell_copse'];
  const all = g => [g.deck, g.meadow, g.players[0].hand, g.players[1].hand];
  // put a card with this key at list[i]; the card that lay there goes where the other one came from
  function swap(g, list, i, k, done) {
    if (key(list[i]) !== k) for (const l of all(g)) { const j = l.findIndex(id => key(id) === k && !done.includes(id)); if (j >= 0) { const t = list[i]; list[i] = l[j]; l[j] = t; break; } }
    done.push(list[i]);
  }
  const points = (g, s) => HB.score(g, s).total;
  const snap = g => ({ city: g.players[0].city.map(e => e.id), pts: points(g, 0) });
  function setup(g, rivalName) {
    if (rivalName) g.players[1].name = rivalName;
    const done = []; HAND.forEach((k, i) => swap(g, g.players[0].hand, i, k, done)); for (const i in MEADOW) swap(g, g.meadow, +i, MEADOW[i], done);
    g.forest = FOREST.map(k => HB.DATA.forest.findIndex(f => f.key === k)); g.cur = g.first = 0;
    g.fg = { stage: 1, s0: snap(g), told: {}, prod: null };
  }
  const has = (g, k) => g.players[0].city.some(e => key(e.id) === k), free = g => X.availW(g.players[0]);
  const plays = g => HB.moves(g, 0).filter(m => m.type === 'play');
  // asked at the start of my turn, no question open: has this stage done its work?
  function over(g) {
    const p = g.players[0], s = g.fg.stage, stuck = () => free(g) <= 0 && !plays(g).length;
    return s === 1 ? p.city.length > 0 || stuck() : s === 2 ? p.season >= 1 : s === 3 ? p.season >= 1 && stuck() : false;
  }
  // the easy rival leaves alone what I am about to be taught, and her year ends with Summer too
  function barred(g, m) {
    const s = g.fg.stage, r = g.players[1], k = m.type === 'play' ? key(m.card) : '';
    if (m.type === 'prepare') return r.season >= 2;
    if (m.type === 'pass') return r.season < 2;
    if (m.type === 'worker') return m.k === 'basic' && HB.DATA.basic[m.i].key === 'basic_twig_heap' && s === 1 && !g.players[0].city.length || m.k === 'event' && m.e === 'b' && s <= 3;
    return k === 'mudpie_jester' || m.from === 'meadow' && (k === 'goodwife_vole' && s <= 2 && !has(g, k) || k === 'chronicle_owl' && s <= 3);
  }
  function rival(g, pick) {
    if (g.q || !barred(g, pick)) return pick;
    const ok = HB.moves(g, 1).filter(m => !barred(g, m)); if (!ok.length) return pick;
    const l = HB.AI.rank(g, 1).filter(x => !barred(g, x.m)).sort((a, b) => b.v - a.v);   // a middling move, not the best: she stays an easy rival
    return l.length ? l[l.length >> 1].m : ok[0];
  }
  const COLOUR = { production: 'green', destination: 'red', governance: 'blue', traveler: 'tan', prosperity: 'purple' };   // the goals name a colour by its trade, the cards by its paint
  const count = (g, c) => g.players[0].city.filter(x => HB.cardOf(x.id).color === c).length;
  // the goal of one colour I am nearest to: { i, e, colour, n, need }
  function goal(g) {
    const l = g.bev.map((b, i) => { const e = HB.DATA.basicEvents[b.k], k = Object.keys(e.need)[0], c = COLOUR[k]; return { i, e, colour: c, need: e.need[k], open: b.o === -1, n: count(g, c) }; }).filter(x => x.open);
    return l.sort((a, b) => (a.need - a.n) - (b.need - b.n) || (b.colour === 'blue') - (a.colour === 'blue'))[0] || null;
  }
  HB.FIRST = { SEED, STAGES, setup, snap, over, plays, rival, barred, goal, count, COLOUR, points, has };
  if (typeof module === 'object' && module.exports) module.exports = HB.FIRST;
})(typeof globalThis !== 'undefined' && globalThis.HB ? globalThis : { HB: typeof HB !== 'undefined' ? HB : require('./engine.js') });
