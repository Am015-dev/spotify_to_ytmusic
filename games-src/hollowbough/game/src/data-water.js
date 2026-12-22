// Add-on box "High Water": our own design. Cards, landings, floats and promises (names, words and numbers are ours).
// Each box adds { box, cards }; the engine gives these cards the ids after the 128 of the plain deck.
(function (g) {
  var HB = g.HB = g.HB || {};
  var W = HB.WATER = {
    name: 'High Water', skiffs: 1, laid: 5, floatsLaid: 3, sails: 2, range: 3,
    cards: [
      { key: 'reedlamp_pier', name: 'Reedlamp Pier', text: 'Gain 1 lantern.', copies: 3, type: 'production', color: 'green', kind: 'construction', unique: false, cost: { twig: 1, resin: 1, pebble: 1 }, pts: 1, linked: 'lamplighter_newt' },
      { key: 'lamplighter_newt', name: 'Lamplighter Newt', text: 'Each time you sail, draw 1 card.', copies: 2, type: 'governance', color: 'blue', kind: 'critter', unique: true, cost: { berry: 3 }, pts: 1, linked: 'reedlamp_pier' },
      { key: 'skiffwrights_shed', name: "Skiffwright's Shed", text: 'Your skiff may sail 3 times a season, not 2.', copies: 2, type: 'governance', color: 'blue', kind: 'construction', unique: true, cost: { twig: 2, pebble: 1 }, pts: 2, linked: 'towpath_heron' },
      { key: 'towpath_heron', name: 'Towpath Heron', text: 'Your skiff goes back to the spring and may sail once more this season. Gain 1 lantern.', copies: 2, type: 'traveler', color: 'tan', kind: 'critter', unique: false, cost: { berry: 3 }, pts: 1, linked: 'skiffwrights_shed' },
      { key: 'regatta_stand', name: 'Regatta Stand', text: 'At the end, score 1 point per float part you built, to a maximum of 5.', copies: 2, type: 'prosperity', color: 'purple', kind: 'construction', unique: true, cost: { twig: 2, resin: 2 }, pts: 2, linked: 'crayfish_cook' },
      { key: 'crayfish_cook', name: 'Crayfish Cook', text: 'You may spend 1 lantern for 2 berries and 1 point token.', copies: 3, type: 'production', color: 'green', kind: 'critter', unique: false, cost: { berry: 2 }, pts: 1, linked: 'regatta_stand' }
    ],
    // five of these lie along the stream, spring to lake. pay: goods/any/cards/lantern; get: goods/any/cards/lantern/pts/meadow
    landings: [
      { key: 'washing_steps', name: 'Washing Steps', pay: { cards: 2 }, get: { lantern: 1, berry: 1 }, text: 'Discard 2 cards: 1 lantern and 1 berry.' },
      { key: 'reed_bank', name: 'Reed Bank', pay: {}, get: { twig: 1, cards: 1 }, text: 'Gain 1 twig and draw 1 card.' },
      { key: 'eel_market', name: 'Eel Market', pay: { any: 2 }, get: { lantern: 2 }, text: 'Pay any 2 goods: 2 lanterns.' },
      { key: 'drift_net', name: 'Drift Net', pay: {}, get: { meadow: 1 }, text: 'Take 1 meadow card into your hand.' },
      { key: 'paper_mill', name: 'Paper Mill', pay: { twig: 1 }, get: { lantern: 1, cards: 1 }, text: 'Pay 1 twig: 1 lantern and draw 1 card.' },
      { key: 'moonlit_weir', name: 'Moonlit Weir', pay: { pebble: 1 }, get: { lantern: 1, pts: 1 }, text: 'Pay 1 pebble: 1 lantern and 1 point token.' },
      { key: 'candle_dock', name: 'Candle Dock', pay: { berry: 2 }, get: { lantern: 2 }, text: 'Pay 2 berries: 2 lanterns.' },
      { key: 'old_ferry_bell', name: 'Old Ferry Bell', pay: {}, get: { any: 1 }, text: 'Gain any 1 good.' }
    ],
    // three of these are built in a game; everyone may build parts of every float
    floats: [
      { key: 'paper_moon', name: 'Paper Moon', good: 'berry' },
      { key: 'snail_carousel', name: 'Snail Carousel', good: 'twig' },
      { key: 'amber_whale', name: 'Amber Whale', good: 'resin' },
      { key: 'stone_choir', name: 'Stone Choir', good: 'pebble' },
      { key: 'kite_garden', name: 'Kite Garden', good: 'twig' }
    ],
    parts: [{ name: 'Hull', lantern: 1, goods: 1, pts: 2 }, { name: 'Figure', lantern: 2, goods: 1, pts: 4 }, { name: 'Lights', lantern: 3, goods: 2, pts: 7 }],
    finish: 1,   // extra points for the player who builds the last part of a float
    promises: [
      { key: 'red_doors', name: 'Doors for every guest', text: '3 red cards in your city: 4 points.', pts: 4, color: 'red', n: 3 },
      { key: 'blue_rules', name: 'A fair charter', text: '3 blue cards in your city: 4 points.', pts: 4, color: 'blue', n: 3 },
      { key: 'tan_guests', name: 'Friends from afar', text: '3 tan cards in your city: 4 points.', pts: 4, color: 'tan', n: 3 },
      { key: 'green_stores', name: 'Full stores', text: '6 green cards in your city: 4 points.', pts: 4, color: 'green', n: 6 },
      { key: 'purple_pride', name: 'Something to show', text: '3 purple cards in your city: 4 points.', pts: 4, color: 'purple', n: 3 },
      { key: 'two_floats', name: 'Hands on two floats', text: 'Parts built on 2 different floats: 4 points.', pts: 4, floats: 2 },
      { key: 'bright_night', name: 'A bright night', text: '3 lanterns left at the end: 3 points.', pts: 3, lantern: 3 },
      { key: 'full_town', name: 'No empty plot', text: '15 spaces filled in your city: 4 points.', pts: 4, city: 15 }
    ]
  };
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'water', cards: W.cards }]);
  if (typeof module === 'object' && module.exports) module.exports = W;
})(typeof globalThis !== 'undefined' ? globalThis : this);
