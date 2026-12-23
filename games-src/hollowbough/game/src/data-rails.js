// Add-on box "The Acorn Line": our own design. One shared train on a ring of six stations, parcels for them, lamp posts (names, words and numbers are ours).
(function (g) {
  var HB = g.HB = g.HB || {};
  var L = HB.RAILS = {
    name: 'The Acorn Line', stops: 6, drives: 2, reach: 3, open: 4, carry: 2, posts: 3, postPts: 2,
    cards: [
      { key: 'signal_box', name: 'Signal Box', text: 'You may drive the train 3 times a season, not 2.', copies: 2, type: 'governance', color: 'blue', kind: 'construction', unique: true, cost: { twig: 1, resin: 1, pebble: 1 }, pts: 2, linked: 'stoker_shrew' },
      { key: 'stoker_shrew', name: 'Stoker Shrew', text: 'Drive the train at once, 1 to 3 stations, for free. It does not count as a drive.', copies: 3, type: 'traveler', color: 'tan', kind: 'critter', unique: false, cost: { berry: 3 }, pts: 1, linked: 'signal_box' },
      { key: 'acorn_depot', name: 'Acorn Depot', text: 'Gain 1 twig. With a parcel in your care, gain 1 berry as well.', copies: 3, type: 'production', color: 'green', kind: 'construction', unique: false, cost: { twig: 1, resin: 1 }, pts: 1, linked: 'whistle_wren' },
      { key: 'whistle_wren', name: 'Whistle Wren', text: 'Draw 1 card. With a parcel in your care, gain 1 point token as well.', copies: 3, type: 'production', color: 'green', kind: 'critter', unique: false, cost: { berry: 3 }, pts: 1, linked: 'acorn_depot' },
      { key: 'platform_stork', name: 'Platform Stork', text: 'At the end, score 1 point for each parcel you delivered, to a maximum of 5.', copies: 2, type: 'prosperity', color: 'purple', kind: 'critter', unique: true, cost: { berry: 4 }, pts: 2, linked: 'signal_box' }
    ],
    // six of these lie in a ring; only the driver uses the station
    stations: [
      { key: 'mossy_halt', name: 'Mossy Halt', get: { twig: 2 }, text: 'Gain 2 twigs.' },
      { key: 'honey_bridge', name: 'Honey Bridge', get: { berry: 2 }, text: 'Gain 2 berries.' },
      { key: 'gravel_yard', name: 'Gravel Yard', get: { pebble: 1 }, text: 'Gain 1 pebble.' },
      { key: 'amber_tunnel', name: 'Amber Tunnel', get: { resin: 1, twig: 1 }, text: 'Gain 1 resin and 1 twig.' },
      { key: 'reading_room', name: 'Reading Room', get: { cards: 2 }, text: 'Draw 2 cards.' },
      { key: 'market_loop', name: 'Market Loop', get: { any: 1 }, text: 'Gain any 1 good.' },
      { key: 'orchard_stop', name: 'Orchard Stop', get: { berry: 1, cards: 1 }, text: 'Gain 1 berry and draw 1 card.' },
      { key: 'view_point', name: 'Lookout Curve', get: { pts: 1 }, text: 'Gain 1 point token.' },
      { key: 'meadow_end', name: 'Meadow End', get: { meadow: 1 }, text: 'Take 1 meadow card into your hand.' }
    ],
    // to: the place in the ring, 0 to 5. The driver gets points and the thank-you, others only the points
    parcels: [
      { key: 'wool_socks', name: 'Forty wool socks', to: 0, pts: 4 }, { key: 'jam_jars', name: 'Jam in jars', to: 0, pts: 2, get: { any: 1 } },
      { key: 'brass_horn', name: 'A brass horn', to: 1, pts: 4 }, { key: 'seed_box', name: 'Box of seeds', to: 1, pts: 2, get: { any: 1 } },
      { key: 'kite_string', name: 'Kite string', to: 2, pts: 4 }, { key: 'clock_parts', name: 'Clock parts', to: 2, pts: 2, get: { any: 1 } },
      { key: 'tall_hat', name: 'A very tall hat', to: 3, pts: 4 }, { key: 'warm_bread', name: 'Warm bread', to: 3, pts: 2, get: { any: 1 } },
      { key: 'love_letters', name: 'Love letters', to: 4, pts: 4 }, { key: 'paint_pots', name: 'Paint pots', to: 4, pts: 2, get: { any: 1 } },
      { key: 'rocking_chair', name: 'Rocking chair', to: 5, pts: 4 }, { key: 'nut_cheese', name: 'Nut cheese', to: 5, pts: 2, get: { any: 1 } },
      { key: 'lost_umbrella', name: 'Lost umbrella', to: 0, pts: 3 }, { key: 'glass_eggs', name: 'Glass eggs', to: 1, pts: 3 }, { key: 'snow_globe', name: 'Snow globe', to: 2, pts: 3 },
      { key: 'soup_kettle', name: 'Soup kettle', to: 3, pts: 3 }, { key: 'old_maps', name: 'Old maps', to: 4, pts: 3 }, { key: 'button_tin', name: 'Tin of buttons', to: 5, pts: 3 }
    ]
  };
  L.parcels.forEach(function (p) { p.text = p.pts + ' points' + (p.get ? '. If you drive it there yourself: any 1 good too' : '') + '.'; });
  L.lists = [['Station', L.stations, '6 of the 9 lie in the ring'], ['Parcel', L.parcels, function (p) { return 'For the station at place ' + (p.to + 1); }]];
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'rails', cards: L.cards }]);
  if (typeof module === 'object' && module.exports) module.exports = L;
})(typeof globalThis !== 'undefined' ? globalThis : this);
