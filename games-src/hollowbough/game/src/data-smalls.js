// Three small printed packs, in our own names and words: the give-away cubs, the fairground news cards and the old schemer cards (content/x12, x2, x1).
(function (g) {
  var HB = g.HB = g.HB || {};
  var TY = { green: 'production', tan: 'traveler', red: 'destination', blue: 'governance', purple: 'prosperity' };
  var C = function (key, name, kind, color, cost, pts, copies, unique, linked, pic, does, text, more) {
    return Object.assign({ key: key, name: name, kind: kind === 'c' ? 'critter' : 'construction', color: color, type: TY[color], cost: cost, pts: pts, copies: copies, unique: !!unique, linked: linked, pic: pic, does: does, text: text }, more || {});
  };
  HB.CUBS = { name: 'The Little Ones', lists: [], cards: [
    C('sm_cubs', 'Little Cubs', 'c', 'green', { berry: 3 }, 1, 4, 0, 'sm_cub_school', 'goodman_vole', 'a token and a card per cub', 'All your Little Cubs share one space. When played and in production: take 1 point token and draw 1 card for each Little Cubs in your city.', { stack: true }),
    C('sm_cub_school', 'Cub School', 'b', 'purple', { twig: 2, resin: 2 }, 1, 2, 1, 'sm_cubs', 'slate_schoolmarm', '2 pts a cub', 'At the end: 2 points for each Little Cubs in your city.')
  ] };
  HB.NEWS = { name: 'Fairground News', lists: [], cards: [
    C('sm_sheet', 'Morning Sheet', 'b', 'blue', { resin: 2, pebble: 2 }, 3, 2, 1, 'sm_caller', 'lorewood_college', 'a token per event', 'Put 1 point token here each time you achieve an event. With 3 or more here at the end: 3 more points.'),
    C('sm_fair', 'Lantern Fair', 'b', 'green', { twig: 2, pebble: 1 }, 1, 2, 1, 'sm_tosser', 'midsummer_green', 'cards or goods per green', 'When played and in production: draw 1 card for each other green card in your city, or take 1 good of any kind for every 2 other green cards.'),
    C('sm_ball', 'Ball Ground', 'b', 'red', { twig: 1, resin: 1, pebble: 1 }, 2, 3, 0, 'sm_champion', 'lantern_rest', 'name a colour, draw 4', 'Send a worker here (rivals too, 1 point token to you): name a colour other than green and draw 4. If any of them has that colour, take 3 point tokens.', { open: true }),
    C('sm_tosser', 'Ribbon Tosser', 'c', 'tan', { berry: 2 }, 0, 3, 0, 'sm_fair', 'echo_mole', 'pay twigs for tokens', 'When played: pay 3 twigs for 4 point tokens, or pay 1 twig for each card you turn up from the deck. If their points reach 6, take 6 point tokens. The turned cards are discarded.'),
    C('sm_champion', 'Ball Champion', 'c', 'purple', { berry: 2 }, 2, 3, 0, 'sm_ball', 'haggle_magpie', '2 pts per other champion', 'All your Ball Champions share one space. At the end: 2 points for each other Ball Champion in your city.', { stack: true }),
    C('sm_caller', 'Town Caller', 'c', 'green', { berry: 2 }, 2, 2, 1, 'sm_sheet', 'parcel_dove', 'give 2 cards: 3 tokens', 'When played and in production: you may give a rival 2 cards for 3 point tokens.')
  ] };
  HB.SCHEMERS = { name: 'The Old Schemer', lists: [], cards: [
    C('sm_rowdy', 'Schemer the Rowdy', 'c', 'green', { berry: 3 }, 0, 1, 1, null, 'mudpie_jester', 'steal a green card', 'When played: take a green card from a rival city into yours and use it, then this card goes into that city. There it makes its holder discard 2 cards, at once and at every production. Free by occupying any green building of yours.', { anyOcc: 'green' }),
    C('sm_ruler', 'Schemer the Ruler', 'c', 'purple', { berry: 4 }, 2, 1, 1, null, 'bramble_sovereign', '1 pt per rival event', 'At the end: 1 point for each event one rival achieved. Free by occupying any purple building of yours.', { anyOcc: 'purple' }),
    C('sm_robber', 'Schemer the Robber', 'c', 'tan', { berry: 2 }, 0, 1, 1, null, 'footsore_drifter', 'swap hands', 'When played: swap your hand with a rival. Free by occupying any building of yours.', { anyOcc: 'any' })
  ] };
  HB.EXTRA = (HB.EXTRA || []).concat(['cubs', 'news', 'schemers'].map(function (b) { return { box: b, cards: HB[b.toUpperCase()].cards, file: 'smalls' }; }));
  if (typeof module === 'object' && module.exports) module.exports = { cubs: HB.CUBS, news: HB.NEWS, schemers: HB.SCHEMERS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
