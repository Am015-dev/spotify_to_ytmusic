// Add-on box "The Quiet Fog": our own design. Fog on the places, wisps caught by candlelight, one-off wonders for them (names, words and numbers are ours).
(function (g) {
  var HB = g.HB = g.HB || {};
  var Q = HB.FOG = {
    name: 'The Quiet Fog', start: 2, most: 5, open: 4, catch: 2,
    cards: [
      { key: 'candle_hut', name: 'Candle Hut', text: 'Gain 1 wisp.', copies: 3, type: 'production', color: 'green', kind: 'construction', unique: false, cost: { twig: 1, resin: 1 }, pts: 1, linked: 'dew_snail' },
      { key: 'dew_snail', name: 'Dew Snail', text: 'Spend 1 wisp for 2 point tokens, or gain 1 berry.', copies: 3, type: 'production', color: 'green', kind: 'critter', unique: false, cost: { berry: 3 }, pts: 1, linked: 'candle_hut' },
      { key: 'mist_tower', name: 'Mist Tower', text: 'At the end, score 2 points for each wonder you hold, to a maximum of 6.', copies: 2, type: 'prosperity', color: 'purple', kind: 'construction', unique: true, cost: { resin: 1, pebble: 2 }, pts: 1, linked: 'lantern_bat' },
      { key: 'lantern_bat', name: 'Lantern Bat', text: 'Clear the fog from 1 place, wherever it lies, and gain 2 wisps.', copies: 3, type: 'traveler', color: 'tan', kind: 'critter', unique: false, cost: { berry: 2 }, pts: 1, linked: 'mist_tower' },
      { key: 'fog_cricket', name: 'Fog Cricket', text: 'Your candles in the fog cost nothing.', copies: 2, type: 'governance', color: 'blue', kind: 'critter', unique: true, cost: { berry: 3 }, pts: 2, linked: 'candle_hut' }
    ],
    // four lie open; each can be won once. price in wisps
    wonders: [
      { key: 'starlit_jar', name: 'Starlit Jar', price: 2, pts: 3, text: '3 points.' },
      { key: 'glass_acorn', name: 'Glass Acorn', price: 3, pts: 5, text: '5 points.' },
      { key: 'silver_thread', name: 'Silver Thread', price: 4, pts: 7, text: '7 points.' },
      { key: 'moon_pool', name: 'Moon Pool', price: 5, pts: 9, text: '9 points.' },
      { key: 'whisper_shell', name: 'Whisper Shell', price: 3, pts: 3, get: { cards: 3 }, text: '3 points. Draw 3 cards.' },
      { key: 'frost_flower', name: 'Frost Flower', price: 3, pts: 3, get: { any: 2 }, text: '3 points. Gain any 2 goods.' },
      { key: 'night_map', name: 'Night Map', price: 3, pts: 1, by: 'colours', text: '1 point, and 1 more for each card colour in your city.' },
      { key: 'lost_key', name: 'Lost Key', price: 4, pts: 0, by: 'pairs', max: 7, text: '1 point for every 2 cards in your city, up to 7.' },
      { key: 'owl_feather', name: 'Owl Feather', price: 3, pts: 2, by: 'wonders', max: 6, text: '2 points, and 2 more for each other wonder you hold, up to 6 more.' },
      { key: 'hush_stone', name: 'Hush Stone', price: 3, pts: 3, hush: 1, text: '3 points. Clear all fog and gain 1 wisp for each place.' }
    ]
  };
  Q.lists = [['Wonder', Q.wonders, function (w) { return 'Costs ' + w.price + ' wisps, there is only one'; }]];
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'fog', cards: Q.cards }]);
  if (typeof module === 'object' && module.exports) module.exports = Q;
})(typeof globalThis !== 'undefined' ? globalThis : this);
