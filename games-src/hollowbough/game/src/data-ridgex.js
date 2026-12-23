// Add-on "Ridge Companions" for The Bell Ridge (our own design): three great beasts, 4 more ledges, 5 more songs. The new entries go to the END of the ridge's lists (old saves keep their numbers) and carry x:'ridgex'.
(function (g) {
  var HB = g.HB = g.HB || {}, R = HB.RIDGE;
  HB.NEEDS = Object.assign(HB.NEEDS || {}, { ridgex: 'ridge' });   // a box that is in the game only together with another one
  var X = HB.RIDGEX = {
    name: 'Ridge Companions', cards: [],
    beasts: [
      { key: 'moss_elk', name: 'Moss Elk', text: 'After your first worker each season, take the top 2 cards of the discard pile.' },
      { key: 'ridge_ram', name: 'Ridge Ram', text: 'Your first climb each season costs 2 goods less.' },
      { key: 'cloud_goose', name: 'Cloud Goose', text: 'After your first worker each season, gain 1 berry and any 1 good.' }
    ]
  };
  var add = function (list, more) { more.forEach(function (e) { e.x = 'ridgex'; list.push(e); }); };
  add(R.ledges, [
    { key: 'marten_cache', name: 'Marten Cache', high: 0, get: { twig: 2 }, text: 'Gain 2 twigs.' },
    { key: 'spring_basin', name: 'Spring Basin', high: 0, get: { berry: 2 }, text: 'Gain 2 berries.' },
    { key: 'old_lookout', name: 'Old Lookout', high: 1, get: { cards: 2, pts: 1 }, text: 'Draw 2 cards and gain 1 point token.' },
    { key: 'stone_garden', name: 'Stone Garden', high: 1, get: { pebble: 1, pts: 1 }, text: 'Gain 1 pebble and 1 point token.' }
  ]);
  add(R.songs, [
    { key: 'kitchen', name: 'Crowded Kitchen', text: '1 point for every 2 critters, up to 5.', kind: 'critter', per: 0.5, max: 5 },
    { key: 'beams', name: 'Beam by Beam', text: '1 point for every 2 buildings, up to 5.', kind: 'construction', per: 0.5, max: 5 },
    { key: 'banner', name: 'Banners Out', text: '2 points for each event you achieved, up to 6.', events: 1, per: 2, max: 6 },
    { key: 'rings', name: 'Ring Again', text: '2 points for each time you rang the bell, up to 6.', rings: 1, per: 2, max: 6 },
    { key: 'purse', name: 'Clinking Purse', text: '1 point for every 2 point tokens, up to 5.', tokens: 1, per: 0.5, max: 5 }
  ]);
  X.lists = [['Great beast', X.beasts, 'One for each of the first 3 players who stack a cairn']];
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'ridgex', cards: [] }]);
  if (typeof module === 'object' && module.exports) module.exports = X;
})(typeof globalThis !== 'undefined' ? globalThis : this);
