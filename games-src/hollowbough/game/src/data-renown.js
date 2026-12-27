// The renowned cards of the first set (content/x3.json), in our own names and words, and the switch for the second set, whose 10 cards are in data-mist.js.
(function (g) {
  var HB = g.HB = g.HB || {};
  if (!HB.MIST && typeof require === 'function') require('./data-mist.js');
  var TY = { green: 'production', tan: 'traveler', red: 'destination', blue: 'governance', purple: 'prosperity' };
  // `as`: the card it grows from; it counts as that card, so it is unique or common like it
  var C = function (key, name, kind, color, unique, cost, pts, as, does, text, more) {
    return Object.assign({ key: key, name: name, kind: kind === 'c' ? 'critter' : 'construction', color: color, type: TY[color], cost: cost, pts: pts, copies: 1, unique: unique, linked: null, pic: as, as: as, leg: 1, fixed: 1, does: does, text: text }, more || {});
  };
  HB.RENOWN = { name: 'Legends of the Wood', cards: [
    C('rn_heron', 'Gale Heron', 'c', 'tan', false, { berry: 4 }, 4, 'parcel_dove', 'play a card up to 3 pts free', 'When played, you may also play 1 card worth up to 3 points free, from your hand or the meadow.'),
    C('rn_sage', 'Sage Tawny', 'c', 'blue', true, { berry: 4 }, 4, 'chronicle_owl', 'critter: 2 cards. Building: 1 good', 'After you play a critter, draw 2 cards. After you play a building, gain any 1 good.'),
    C('rn_queen', 'Queen Marigold', 'c', 'red', true, { berry: 6 }, 5, 'thistle_regent', 'achieve any event', 'Visit: achieve an open event without what it asks for. Its price in goods is still paid. No worker goes on the event.'),
    C('rn_quill', 'Old Quill', 'c', 'green', false, { berry: 4 }, 4, 'slate_schoolmarm', 'discard, then fill your hand', 'Discard any number of cards, then draw up to your hand limit.'),
    C('rn_king', 'King Alder', 'c', 'purple', true, { berry: 7 }, 5, 'bramble_sovereign', '2 per basic, 3 per special event', 'At the end, 2 points for each basic event and 3 points for each special event you achieved.'),
    C('rn_arch', 'Arch of Clouds', 'b', 'blue', true, { pebble: 2 }, 0, 'pulley_lift', 'a building on top: 3 goods less', 'Once: play a building for 3 goods less and set it on top. Both share one space and never leave, and this card is worth the points printed on that building. Not with another discount.'),
    C('rn_plot', 'Grand Allotment', 'b', 'green', false, { twig: 2, resin: 2, pebble: 1 }, 4, 'bramble_allotment', 'any 2 goods', 'Gain any 2 goods.'),
    C('rn_hall', 'Songbird Hall', 'b', 'purple', true, { twig: 3, resin: 2, pebble: 2 }, 4, 'glowworm_playhouse', '2 pts per unique critter', 'At the end, 2 points for each unique critter in your city.'),
    C('rn_well', 'Silver Well', 'b', 'tan', false, { pebble: 1 }, 2, 'toppled_hall', 'its building pays its price back', 'Goes under a building of your city: gain the price of that building in goods and draw 2 cards. Both share one space, and the building never leaves.'),
    C('rn_tavern', 'Acorn Tavern', 'b', 'red', false, { twig: 3, resin: 3 }, 4, 'lantern_rest', 'play a card for 4 goods less', 'Visit: play a critter or building for 4 goods less. Open to rivals: a visit gives you 2 point tokens. Not with another discount.', { open: true, toll: 2 })
  ] };
  HB.RENOWNX = { name: 'More Legends', cards: HB.MIST.cards.filter(function (c) { return c.leg; }) };
  // the other two parts of the misty wood box, whose cards are in data-mist.js too
  HB.ALLOTS = { name: 'Allotments of the Year', cards: HB.MIST.cards.filter(function (c) { return c.farm; }) };
  HB.FOUNDER = { name: 'Tansy the Founder', cards: HB.MIST.cards.filter(function (c) { return !c.farm && !c.leg; }) };
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'renown', cards: HB.RENOWN.cards }, { box: 'renownx', cards: [], file: 'renown' }, { box: 'allots', cards: [], file: 'renown' }, { box: 'founder', cards: [], file: 'renown' }]);
  if (typeof module === 'object' && module.exports) module.exports = HB.RENOWN;
})(typeof globalThis !== 'undefined' ? globalThis : this);
