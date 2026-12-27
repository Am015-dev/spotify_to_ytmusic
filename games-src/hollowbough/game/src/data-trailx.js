// Nine more finds for The Mountain Trail, three for each area, in our own names and words (content/x8.json). They go to the END of the finds: old saves keep their numbers.
(function (g) {
  var HB = g.HB = g.HB || {};
  if (!HB.TRAIL && typeof require === 'function') require('./data-trail.js');
  var f = function (key, area, kind, name, text, pic, more) { return Object.assign({ key: key, area: area, kind: kind, name: name, text: text, pic: pic, x: 'trailx' }, more || {}); };
  HB.NEEDS = Object.assign(HB.NEEDS || {}, { trailx: 'trail' });
  HB.TRAILX = { name: 'More Finds', cards: [], finds: [
    f('gold_panner', 0, 'gear', 'Stream Panner', 'Whenever you gain point tokens on your turn, you may discard 1 card for each token, then you draw 1 card for each token.', 'ledge_spring_basin'),
    f('snow_walker', 0, 'gear', 'Snow Walker', 'The weather of spring does nothing to you. On the High passes you may keep 2 finds and pay for both.', 'weather_hare'),
    f('furrow_boar', 0, 'beast', 'Furrow Boar', 'A great beast, one of your workers. Place it on a green card in any city: use that card yourself, gain 1 good and draw 1 card. Not a legend, and no rival cellar or Schemer.', 'pumpkin_boar'),
    f('proud_peacock', 1, 'beast', 'Proud Peacock', 'A great beast, one of your workers. It achieves an event with half of the cards the event asks for, rounded up. The price is still paid.', 'beast_cloud_goose'),
    f('red_vulture', 1, 'beast', 'Red Vulture', 'A great beast, one of your workers. Put it on the discard pile and draw 3 cards from there. While it stays, take any cards another player discards, up to your hand limit. Not against Old Grimbeard.', 'beast_cloud_goose'),
    f('tinkers_loft', 1, 'mine', 'Tinker\'s Loft', 'Your worker here: discard any number of cards, then play a card for that many goods less.', 'ledge_old_lookout'),
    f('sky_choir', 2, 'once', 'Sky Choir', 'Once: discard any number of cards, then draw up to your hand limit.', 'ledge_cloud_library'),
    f('bell_town', 2, 'score', 'Bell Town', '3 points at the end, and 1 more for each card of the colour you have fewest of. Colours you do not have do not count.', 'station_view_point', { pts: 4 }),
    f('glow_cave', 2, 'once', 'Glowing Cave', 'Once: turn up 4 cards of the deck. Green gives a berry, tan a twig, red a resin, blue a pebble, purple any good. Then take any of the cards.', 'ledge_crystal_nook')
  ] };
  HB.TRAILX.finds.forEach(function (c) { HB.TRAIL.finds.push(c); });
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'trailx', cards: [] }]);
  if (typeof module === 'object' && module.exports) module.exports = HB.TRAILX;
})(typeof globalThis !== 'undefined' ? globalThis : this);
