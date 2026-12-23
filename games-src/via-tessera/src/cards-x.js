// Via Tessera: the cards of the Partners box. Solo play: an eighth starting card (Scholar) and four two-in-one market cards; the Potter moves to deck II.
// Team play: 6 starting cards each, the four Censors become Wardens, and the seventh patron pays 1, not 2.
(function (root) {
var VTD = root.VTD, mk = VTD.mkCard;
VTD.ROSE = { id: 'rose', n: 'Rose', icon: 'rose', rule: '2 points per region with 2 of your houses' };
VTD.ROSE_TEAM = '1 point per region where you both have a house';
VTD.ALLGODS = VTD.GODS.concat(VTD.ROSE);
VTD.ROSE_MAX = 14; VTD.TEAM_COINS = [5, 6, 7];
Object.assign(VTD.ACTS, {
  again: { w: 'Repeat', n: 'Scholar', icon: 'scroll', what: 'Do your last played card again, but not a Patron' },
  dual: { w: 'Choose', n: 'Two in one', icon: 'crown', what: 'Choose one of two roles' },
  duo: { w: 'Buy 1', n: 'Quaestor', icon: 'laurel', what: 'You and your partner buy 1 card each' },
  procon: { w: 'Buy 1', n: 'Warden', icon: 'toga', what: 'Buy 1 card at its printed price, then your partner plays a card alone' },
  legat: { w: 'Ask', n: 'Courier', icon: 'masks', what: 'Your partner plays a card for you both' } });
var dual = function (n, acts, cost, deck, v) { return mk('dual', 'rose', cost, deck, { acts: acts, coins: 5, nm: n, val: v }); };
VTD.SCHOLAR = mk('again', 'rose', {}, 0);
var sets = [2, 1].map(function (v) { return [dual('Magistrate', ['pref', 'arch'], { wine: 1 }, 1, v), dual('Contractor', ['arch', 'merc'], { tool: 1 }, 2, v), dual('Purveyor', ['pref', 'merc'], { wine: 1 }, 3, v), dual('Contractor', ['arch', 'merc'], { tool: 1 }, 4, v)]; });
VTD.DUO = mk('duo', 'hearth', {}, 0); VTD.COURIER = mk('legat', 'rose', {}, 0, { gods: ['eagle', 'sickle', 'rose'] });
var procon = [2, 3, 4, 5].map(function (d) { return mk('procon', 'eagle', { cloth: 1 }, d); });
var DUAL_OUT = ['pref', 'arch', 'merc', 'arch'];   // what each two-in-one card takes the place of in decks I to IV
// market decks of a game
VTD.STACKS = function (G) {
  if (G.lone) return VTD.LONE.stacks(G);   // against Nemo: lone.js
  var s = VTD.DECK_STACKS(Math.min(5, G.np)); if (!G.venus && !G.team) return s;
  s = s.map(function (d) { return d.slice(); });
  var potter = s[0].filter(function (id) { return VTD.CARDS[id].spec === 'brick'; })[0]; s[0].splice(s[0].indexOf(potter), 1); s[1].push(potter);
  s.forEach(function (d, i) {
    if (i < 4) d[d.findIndex(function (id) { return VTD.CARDS[id].act === DUAL_OUT[i]; })] = sets[G.team ? 1 : 0][i];
    if (G.team && i) d[d.findIndex(function (id) { return VTD.CARDS[id].act === 'cons'; })] = procon[i - 1];
  });
  return s;
};
// starting hand of a seat. Teams: one Governor, the Quaestor for the Patron and the Courier; the first partner has no Envoy, the second no Builder
VTD.HAND = function (G, seat) {
  if (G.lone) return VTD.LONE.hand(G, seat);
  var h = VTD.START_HAND.slice(); if (G.venus) h.push(VTD.SCHOLAR); if (!G.team) return h;
  var a = function (id) { return VTD.CARDS[id].act; }, second = (seat - (G.fst || 0) + G.np) % G.np >= G.np / 2;
  h = h.filter(function (id, i) { return a(id) !== 'sen' && a(id) !== (second ? 'arch' : 'dipl') && !(a(id) === 'pref' && i > 2); });
  return h.concat(VTD.DUO, VTD.COURIER);
};
})(typeof window !== 'undefined' ? window : global);
