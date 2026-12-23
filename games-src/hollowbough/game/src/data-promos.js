// Six single cards, all our own design (names, words and numbers are ours). Rules in promos.js.
(function (g) {
  var HB = g.HB = g.HB || {};
  HB.PROMOS = {
    name: 'Six Stray Cards', lists: [],
    cards: [
      { key: 'night_postman', name: 'Night Postman', text: 'Draw 1 card for each red card in your city, to a maximum of 3.', copies: 1, type: 'traveler', color: 'tan', kind: 'critter', unique: true, cost: { berry: 2 }, pts: 1, linked: 'weathervane' },
      { key: 'weathervane', name: 'Weathervane', text: 'Each time you prepare for a season, gain any 1 good.', copies: 1, type: 'governance', color: 'blue', kind: 'construction', unique: true, cost: { twig: 1, pebble: 1 }, pts: 1, linked: 'night_postman' },
      { key: 'snail_courier', name: 'Snail Courier', text: 'Take 1 of your workers back.', copies: 1, type: 'traveler', color: 'tan', kind: 'critter', unique: true, cost: { berry: 3 }, pts: 1, linked: 'seed_library' },
      { key: 'seed_library', name: 'Seed Library', text: 'Gain 1 berry and draw 1 card.', copies: 1, type: 'production', color: 'green', kind: 'construction', unique: true, cost: { twig: 2, resin: 1 }, pts: 1, linked: 'snail_courier' },
      { key: 'choir_cricket', name: 'Choir Cricket', text: 'Gain 1 point token for every 5 cards in your city.', copies: 1, type: 'production', color: 'green', kind: 'critter', unique: true, cost: { berry: 3 }, pts: 1, linked: 'moon_garden' },
      { key: 'moon_garden', name: 'Moon Garden', text: 'At the end, score 1 point for every 2 cards left in your hand, to a maximum of 4.', copies: 1, type: 'prosperity', color: 'purple', kind: 'construction', unique: true, cost: { twig: 2, resin: 1, pebble: 1 }, pts: 2, linked: 'choir_cricket' }
    ]
  };
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'promos', cards: HB.PROMOS.cards, file: 'promos' }]);
  if (typeof module === 'object' && module.exports) module.exports = { promos: HB.PROMOS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
