// Add-on "Further Upstream" for High Water (our own design): 4 more promises, 4 more forest places, 6 more special events. All go to the END of the lists of the game (old saves keep their numbers) and carry x:'waterx'.
(function (g) {
  var HB = g.HB = g.HB || {}, D = HB.DATA || (typeof require === 'function' ? require('./data.js') : null); D = D.DATA || D;
  HB.NEEDS = Object.assign(HB.NEEDS || {}, { waterx: 'water' });
  HB.WATERX = { name: 'Further Upstream', cards: [], lists: [] };
  var add = function (list, more) { more.forEach(function (e) { e.x = 'waterx'; list.push(e); }); };
  add(HB.WATER.promises, [
    { key: 'company', name: 'Good company', text: '7 critters in your city: 4 points.', pts: 4, kind: 'critter', n: 7 },
    { key: 'timber', name: 'Stone and beam', text: '8 buildings in your city: 4 points.', pts: 4, kind: 'construction', n: 8 },
    { key: 'banners', name: 'Flags on the water', text: '2 events achieved: 4 points.', pts: 4, events: 2 },
    { key: 'hulls', name: 'First hand on deck', text: '2 hulls built by you: 4 points.', pts: 4, hulls: 2 }
  ]);
  add(D.forest, [
    { key: 'forest_otter_slide', name: 'Otter Slide', text: 'Gain 1 twig and 1 pebble, and draw 1 card.' },
    { key: 'forest_wishing_pool', name: 'Wishing Pool', text: 'Gain 1 lantern and draw 1 card.' },
    { key: 'forest_duck_ferry', name: 'Duck Ferry', text: 'Gain 1 resin, 1 pebble and 1 berry.' },
    { key: 'forest_drying_nets', name: 'Drying Nets', text: 'Take 1 meadow card and gain any 1 resource.' }
  ]);
  var ev = function (key, name, text, req, pts, score, short) { return { key: 'sev_' + key, name: name, text: text, req: req, colors: null, pts: pts, score: score, short: short }; };
  add(D.specialEvents, [
    ev('lantern_parade', 'Lantern Parade', 'Gain 3 lanterns. Worth 3 points.', ['reedlamp_pier', 'lamplighter_newt'], 3, { flat: 3 }),
    ev('regatta_day', 'Regatta Day', 'Worth 2 points for each float part you built, up to 8.', ['regatta_stand', 'skiffwrights_shed'], 0, { own: 1 }, '2 per float part, up to 8'),
    ev('fish_supper', 'Fish Supper', 'Stack up to 3 of your berries here; each is worth 2 points.', ['crayfish_cook', 'lantern_rest'], 0, { per_berry_on_event: 2 }),
    ev('heron_post', 'Heron Post', 'Draw 3 cards. Worth 4 points.', ['towpath_heron', 'parcel_dove'], 4, { flat: 4 }),
    ev('bridge_of_boats', 'Bridge of Boats', 'Your skiff goes back to the spring and may sail 2 times more this season. Worth 4 points.', ['skiffwrights_shed', 'kindling_raft'], 4, { flat: 4 }),
    ev('high_tide', 'High Tide', 'Worth 1 point for each green card in your city, up to 6.', ['reedlamp_pier', 'hoard_cellar'], 0, { own: 1 }, '1 per green card, up to 6')
  ]);
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'waterx', cards: [] }]);
  if (typeof module === 'object' && module.exports) module.exports = HB.WATERX;
})(typeof globalThis !== 'undefined' ? globalThis : this);
