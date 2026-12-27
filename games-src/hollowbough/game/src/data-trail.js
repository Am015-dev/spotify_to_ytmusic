// Add-on box "The Mountain Trail": the printed effects of the mountain box, in our own names and words (content/x7.json).
// The 24 map tiles make each player's closing journey; its three find cards are the last three of the far crest.
(function (g) {
  var HB = g.HB = g.HB || {};
  var f = function (key, area, kind, name, text, pic, more) { return Object.assign({ key: key, area: area, kind: kind, name: name, text: text, pic: pic }, more || {}); };
  var R = HB.TRAIL = {
    name: 'The Mountain Trail', cards: [],
    areas: ['Lower slopes', 'High passes', 'Far crest'],
    // three of each season; one lies face down for each season of a game
    weather: [
      [{ key: 'drifts', name: 'Deep Drifts', text: 'At a forest place you gain 1 good less. Cards you draw there are not cut.' },
        { key: 'murk', name: 'Grey Murk', text: 'Playing a card from your hand costs 1 more good of any kind. Free plays stay free.' },
        { key: 'glaze', name: 'Glazed Paths', text: 'You may not visit forest places.' }],
      [{ key: 'downpour', name: 'Downpour', text: 'At a basic place you gain 1 good or 1 card less.' },
        { key: 'thunder', name: 'Thunder Days', text: 'Each building costs 1 more good of any kind, also with a card that cuts its price.' },
        { key: 'gusts', name: 'Gusting Wind', text: 'After each card you put in your city, discard 1 card at the end of the turn.' }],
      [{ key: 'dry', name: 'Dry Spell', text: 'Green cards do nothing when you play them.' },
        { key: 'scorch', name: 'Scorcher', text: 'Each critter costs 1 more berry, also with a card that cuts its price.' },
        { key: 'whirl', name: 'Whirlwind', text: 'You may not play cards from the meadow.' }],
      [{ key: 'swollen', name: 'Swollen Streams', text: 'Each meadow card costs 1 more good of any kind, also with a card that cuts its price.' },
        { key: 'pelt', name: 'Pelting Ice', text: 'After a basic or forest place, discard 1 card at the end of the turn.' },
        { key: 'fire', name: 'Brush Fire', text: 'When you get ready for autumn, one of your workers stays on this card for good.' }]
    ],
    finds: [
      f('relic_digger', 0, 'gear', 'Relic Digger', 'Once: put up to 3 buildings from your hand or the meadow under this card. Later play one of them for 1 good less.', 'ledge_old_lookout'),
      f('atlas_wagon', 0, 'open', 'Atlas Wagon', 'Worker here: draw 3 cards, then gain 1 good of any kind for each worker here. One worker per player; a visitor gives you 1 point token.', 'ledge_marten_cache'),
      f('violet_path', 0, 'score', 'Violet Path', '4 points at the end with 3 or more purple cards.', 'ledge_crystal_nook', { pts: 4 }),
      f('berry_gatherer', 0, 'gear', 'Basket Gatherer', 'Whenever you gain berries, draw 1 card for each berry.', 'ledge_thyme_shelf'),
      f('leaf_path', 0, 'score', 'Leafy Path', '4 points at the end with 4 or more green cards.', 'ledge_windbent_pine', { pts: 4 }),
      f('chart_peddler', 0, 'open', 'Chart Peddler', 'Worker here: take cards from the meadow and the discard pile until your hand is full. The meadow is refilled after. One worker per player; a visitor gives you 1 point token.', 'ledge_postbox_rock'),
      f('walkers_path', 0, 'score', 'Walkers\' Path', '4 points at the end with 3 or more tan cards.', 'ledge_slate_step', { pts: 4 }),
      f('elders_path', 0, 'score', 'Elders\' Path', '4 points at the end with 3 or more blue cards.', 'ledge_cloud_library', { pts: 4 }),
      f('shaggy_ox', 0, 'beast', 'Shaggy Ox', 'A great beast, one of your workers. When you get ready for the next season it may stay: use its place again, draw 1 card and gain 1 good.', 'beast_ridge_ram'),
      f('wayhouse_path', 0, 'score', 'Wayhouse Path', '4 points at the end with 3 or more red cards.', 'ledge_warm_hut', { pts: 4 }),
      f('cardinal_guide', 0, 'gear', 'Cardinal Guide', 'Once: put up to 3 critters from your hand or the meadow under this card. Later play one of them for 2 berries less.', 'weather_hare'),
      f('old_orchard', 1, 'mine', 'Old Orchard', 'Your worker here: gain 5 berries.', 'ledge_sunny_bench'),
      f('cloud_summit', 1, 'mine', 'Cloud Summit', 'Your worker here: discard 1 card of each of the 5 colours, gain 8 point tokens.', 'ledge_eagle_window'),
      f('grey_hideaway', 1, 'gear', 'Grey Hideaway', 'As your turn: move one of your placed workers here and use the place it left again. One worker here at a time.', 'ledge_goat_gate'),
      f('honey_bear', 1, 'beast', 'Honey Bear', 'A great beast, one of your workers. If placing it gave you no berries: after its place, gain 1 berry for each good you gained there, up to 3.', 'beast_moss_elk'),
      f('goat_king', 1, 'beast', 'Goat King', 'A great beast, one of your workers. Place it on a purple card in your city: gain as many goods of any kind as that card is worth points.', 'beast_ridge_ram'),
      f('deep_diggings', 1, 'open', 'Deep Diggings', 'Worker here: turn up cards one by one, at most as many as your hand has room for. Stop to take them with 1 point token each. A card that is also in the meadow loses them all. One worker per player; a visitor gives you 1 point token.', 'ledge_amber_vein'),
      f('fallen_spire', 1, 'mine', 'Fallen Spire', 'Your worker here: gain 3 goods, each a twig, resin or pebble.', 'ledge_stone_garden'),
      f('storm_tower', 1, 'gear', 'Storm Tower', '3 cards lie face up here. Anyone may play them like meadow cards. You gain 1 point token when another player does. Refilled from the deck.', 'ledge_echo_wall'),
      f('shadow_lynx', 1, 'beast', 'Shadow Lynx', 'A great beast, one of your workers. It may join a place that is already taken, but it cannot claim a claimed event.', 'beast_moss_elk'),
      f('great_eagle', 1, 'beast', 'Great Eagle', 'A great beast, one of your workers. Put it on the deck and draw 3 cards. While it stays, draw 2 when another player draws, then discard down to your hand limit. Not against Old Grimbeard.', 'beast_cloud_goose'),
      f('critter_tracker', 2, 'once', 'Critter Tracker', 'Once: name a critter, search the deck and take it, even if your hand is full. Shuffle the deck.', 'ledge_porter'),
      f('builders_song', 2, 'once', 'Builder\'s Song', 'Once: name a building, search the deck and take it, even if your hand is full. Shuffle the deck.', 'ledge_spring_basin'),
      f('violet_town', 2, 'score', 'Violet Town', '6 points at the end, less 1 for each purple card.', 'station_amber_tunnel', { pts: 6 }),
      f('deeds_path', 2, 'score', 'Deeds Path', '4 points at the end with 2 or more events claimed.', 'station_view_point', { pts: 4 }),
      f('leaf_town', 2, 'score', 'Leafy Town', '6 points at the end, less 1 for every 2 green cards.', 'station_orchard_stop', { pts: 6 }),
      f('long_road_path', 2, 'score', 'Long Road Path', '1 point for each point you scored on the Long Road, up to 7.', 'station_meadow_end', { pts: 7 }),
      f('walkers_town', 2, 'score', 'Walkers\' Town', '6 points at the end, less 1 for each tan card.', 'station_mossy_halt', { pts: 6 }),
      f('elders_town', 2, 'score', 'Elders\' Town', '6 points at the end, less 1 for each blue card.', 'station_reading_room', { pts: 6 }),
      f('wayhouse_town', 2, 'score', 'Wayhouse Town', '6 points at the end, less 1 for each red card.', 'station_market_loop', { pts: 6 }),
      f('whole_path', 1, 'score', 'Whole-Way Trail', '4 points at the end if you paid for every stop of your closing journey.', 'ledge_slate_step', { pts: 4 }),
      f('gorge_gate', 2, 'stage', 'Gorge Gate', 'The first stop of your closing journey: pay 6 goods of any kind for 7 points.', 'ledge_goat_gate', { pts: 7, cost: { any: 6 } }),
      f('far_water', 2, 'stage', 'Far Water', 'The last stop of your closing journey: discard 6 cards for 7 points.', 'ledge_spring_basin', { pts: 7, cost: { cards: 6 } })
    ]
  };
  // map tiles: [name, points, price]; price keys: the four goods, any, cards (from your hand), tokens (point tokens)
  R.costText = function (c) { return ['berry', 'twig', 'resin', 'pebble', 'any', 'cards', 'tokens'].filter(function (k) { return c[k]; }).map(function (k) { var n = c[k], s = n === 1 ? '' : 's';
    return n + ' ' + (k === 'berry' ? (n === 1 ? 'berry' : 'berries') : k === 'resin' ? 'resin' : k === 'any' ? (n === 1 ? 'good' : 'goods') + ' of any kind' : k === 'cards' ? 'card' + s : k === 'tokens' ? 'point token' + s : k + s); }).join(', '); };
  R.maps = [['Bramble Ford', 2, { cards: 1, berry: 1 }], ['Twin Lantern Gap', 4, { tokens: 3 }], ['Still Water Rim', 5, { any: 5 }], ['Hollow Warren', 4, { cards: 4 }], ['Sunbaked Flats', 6, { berry: 1, twig: 1, resin: 1, pebble: 1, cards: 1 }],
    ['Steaming Pools', 3, { any: 3 }], ['Honeyed Grotto', 4, { resin: 3 }], ['Otter Bay', 3, { cards: 2, any: 1 }], ['Grey Fangs', 5, { pebble: 3 }], ['Worm Gorge', 4, { twig: 1, resin: 1, pebble: 1 }], ['Reed Meres', 2, { any: 2 }], ['Tiny Vale', 3, { cards: 3 }],
    ['Stilt Wood', 3, { twig: 3 }], ['Mouse Crossing', 2, { cards: 2 }], ['Winding Ferry', 3, { tokens: 2 }], ['Painted Meadow', 6, { berry: 5 }], ['Far Lookout Fort', 2, { cards: 1, twig: 1 }], ['Sandstone Cut', 2, { cards: 1, resin: 1 }],
    ['Veiled Cascade', 6, { cards: 3, any: 3 }], ['New Bramble Fields', 4, { berry: 3 }], ['Round Isle', 5, { cards: 5 }], ['Wrecker Sands', 5, { twig: 2, resin: 2 }], ['Flat Top Hill', 3, { cards: 1, pebble: 1 }], ['The Marsh', 2, { cards: 1, any: 1 }]
  ].map(function (a, i) { return { key: 'map_' + i, name: a[0], pts: a[1], cost: a[2], text: 'Pay ' + R.costText(a[2]) + ': ' + a[1] + ' points.' }; });
  R.lists = [['Map tile', R.maps, 'face up on the trail'], ['Weather', [].concat.apply([], R.weather), '1 of 3 for each season'], ['Find', R.finds, '3 are shown, you keep 1']];
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'trail', cards: [] }]);
  if (typeof module === 'object' && module.exports) module.exports = R;
})(typeof globalThis !== 'undefined' ? globalThis : this);
