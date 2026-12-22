// The journey's rivals and stop rules (campaign.json setup). Pure: campsim.js and the game play the same games.
// Every seat gets the same rule; cards come from the real deck, so HB.checkInvariants stays empty.
(function (g) {
'use strict';
const HB = g.HB || (typeof require === 'function' ? require('./engine.js') : null);
const HBJ = g.HBJ = {};
// noise per skill step (0 careless .. 10 as well as Normal); from 10 to 11 the rival thinks ahead like Hard more and more often
HBJ.SLACK = [30, 20, 14, 10, 7.5, 5.5, 4, 2.8, 1.5, 0.5, 0.04];
const idx = lv => Math.max(0, ['easy', 'medium', 'hard'].indexOf(lv || 'medium'));
const r2 = x => +x.toFixed(2);
HBJ.skill = (def, lv) => Math.max(0, def.setup.skill[idx(lv)] - (def.setup.easier ? 2.5 : 0));
// one level string per rival; only the first rival plays the stop's own way
HBJ.levels = (def, lv) => {
  const k = HBJ.skill(def, lv);
  let noise = HBJ.SLACK[10], think = 0;
  if (k < 10) { const a = Math.floor(k); noise = HBJ.SLACK[a] + (HBJ.SLACK[a + 1] - HBJ.SLACK[a]) * (k - a); }
  else think = Math.min(1, k - 10);
  return def.setup.rivals.map((_, i) => 'j:' + r2(noise) + ':' + (i ? '' : def.setup.way || '') + ':' + r2(think));
};
HBJ.solo = (def, lv) => {
  if (!def.setup.solo) return null;
  return Math.max(1, def.setup.solo[idx(lv)] - (def.setup.easier ? 1 : 0));
};
// how far ahead of the best rival I must end: 1 = win; below 0 = coming that close is enough (Old Grimbeard, whose published levels are hard)
HBJ.margin = (def, lv) => def.setup.margin ? def.setup.margin[idx(lv)] - (def.setup.easier ? 6 : 0) : 1;
HBJ.lead = G => { const o = G.over; return o.scores[0].total - (o.grim ? o.grim.total : Math.max(...o.scores.slice(1).map(s => s.total))); };
HBJ.won = (G, def, lv) => !!G.over && (def.setup.margin ? HBJ.lead(G) >= HBJ.margin(def, lv) : G.over.winner === 0 && !G.over.tie);
// a card of kind k out of the deck; when none is left there, a copy from the meadow or a hand swaps places with a deck card
function takeCopy(G, k) {
  const di = G.deck.findIndex(id => HB.cardKey(id) === k);
  if (di >= 0) return G.deck.splice(di, 1)[0];
  const spots = [];
  G.meadow.forEach((id, i) => { if (id >= 0) spots.push({ a: G.meadow, i, id }); });
  G.players.forEach(p => p.hand.forEach((id, i) => spots.push({ a: p.hand, i, id })));
  const s = spots.find(x => HB.cardKey(x.id) === k);
  if (!s || !G.deck.length) throw new Error('no copy of ' + k);
  s.a[s.i] = G.deck.pop();
  return s.id;
}
const build = (G, k) => G.players.forEach((p, i) => HB._.withG(G, () => HB._.placeInCity(i, takeCopy(G, k))));
HBJ.apply = (G, def) => {
  const rule = def.setup.rule;
  switch (rule) {
    case 'farm': build(G, 'bramble_allotment'); break;
    case 'inn': build(G, 'lantern_rest'); break;
    case 'thin': G.forest = G.forest.slice(0, 2); break;
    case 'calm': if (G.grim) G.grim.calm = true; break;
    case 'soup': G.players.forEach(p => { p.res.berry += 2; }); break;
    case 'pantry': G.players.forEach(p => { p.res.twig++; p.res.resin++; p.res.pebble++; p.res.berry++; }); break;
    case 'plans': G.players.forEach((p, i) => HB._.withG(G, () => HB._.draw(i, HB.HAND))); break;
  }
  return G;
};
if (typeof module === 'object' && module.exports) module.exports = HBJ;
})(typeof globalThis !== 'undefined' ? globalThis : this);
