// Add-on box "The Bell Ridge": our own design. A climb of four steps, cairns, open skies and a bell with a few songs (names, words and numbers are ours).
(function (g) {
  var HB = g.HB = g.HB || {};
  var R = HB.RIDGE = {
    name: 'The Bell Ridge', steps: 4, climbs: 2,
    price: [1, 2, 2, 3], cairn: [1, 1, 2, 2], bell: [4, 3, 2, 1], bear: 5,
    cards: [
      { key: 'rope_bridge', name: 'Rope Bridge', text: 'Each climb costs you 1 good less.', copies: 2, type: 'governance', color: 'blue', kind: 'construction', unique: true, cost: { twig: 2, resin: 1 }, pts: 1, linked: 'ledge_porter' },
      { key: 'ledge_porter', name: 'Ledge Porter', text: 'Climb 1 step at once. It is free and does not count as a climb.', copies: 3, type: 'traveler', color: 'tan', kind: 'critter', unique: false, cost: { berry: 3 }, pts: 1, linked: 'rope_bridge' },
      { key: 'herb_terrace', name: 'Herb Terrace', text: 'Gain 1 berry. Gain 1 more while your climber is on step 2 or higher.', copies: 3, type: 'production', color: 'green', kind: 'construction', unique: false, cost: { twig: 1, pebble: 1 }, pts: 1, linked: 'weather_hare' },
      { key: 'weather_hare', name: 'Weather Hare', text: 'Gain 1 good of a kind you have none of.', copies: 2, type: 'production', color: 'green', kind: 'critter', unique: false, cost: { berry: 2 }, pts: 1, linked: 'herb_terrace' },
      { key: 'bell_foundry', name: 'Bell Foundry', text: 'At the end, score 2 points for each time you rang the bell, to a maximum of 4.', copies: 2, type: 'prosperity', color: 'purple', kind: 'construction', unique: true, cost: { resin: 1, pebble: 2 }, pts: 2, linked: 'cairn_marmot' },
      { key: 'cairn_marmot', name: 'Cairn Marmot', text: 'Each time you stack a cairn, draw 1 card.', copies: 2, type: 'governance', color: 'blue', kind: 'critter', unique: true, cost: { berry: 3 }, pts: 2, linked: 'bell_foundry' }
    ],
    // two ledges lie on each step: steps 1 and 2 from the low ones, steps 3 and 4 from the high ones
    ledges: [
      { key: 'thyme_shelf', name: 'Thyme Shelf', high: 0, get: { berry: 1, cards: 1 }, text: 'Gain 1 berry and draw 1 card.' },
      { key: 'slate_step', name: 'Slate Step', high: 0, get: { pebble: 1 }, text: 'Gain 1 pebble.' },
      { key: 'windbent_pine', name: 'Windbent Pine', high: 0, get: { twig: 1, resin: 1 }, text: 'Gain 1 twig and 1 resin.' },
      { key: 'postbox_rock', name: 'Postbox Rock', high: 0, get: { cards: 2 }, text: 'Draw 2 cards.' },
      { key: 'goat_gate', name: 'Goat Gate', high: 0, get: { any: 1 }, text: 'Gain any 1 good.' },
      { key: 'sunny_bench', name: 'Sunny Bench', high: 0, get: { berry: 1, pts: 1 }, text: 'Gain 1 berry and 1 point token.' },
      { key: 'echo_wall', name: 'Echo Wall', high: 1, get: { pts: 2 }, text: 'Gain 2 point tokens.' },
      { key: 'cloud_library', name: 'Cloud Library', high: 1, get: { cards: 3 }, text: 'Draw 3 cards.' },
      { key: 'crystal_nook', name: 'Crystal Nook', high: 1, get: { pebble: 1, any: 1 }, text: 'Gain 1 pebble and any 1 good.' },
      { key: 'eagle_window', name: 'Eagle Window', high: 1, get: { meadow: 1, pts: 1 }, text: 'Take 1 meadow card and gain 1 point token.' },
      { key: 'amber_vein', name: 'Amber Vein', high: 1, get: { resin: 2 }, text: 'Gain 2 resin.' },
      { key: 'warm_hut', name: 'Warm Hut', high: 1, get: { any: 1, cards: 1 }, text: 'Gain any 1 good and draw 1 card.' }
    ],
    // one sky per season, all four open from the start; the sky of your own season counts for you
    skies: [
      { key: 'clear', name: 'Clear sky', text: 'Each climb costs 1 good less.', price: -1 },
      { key: 'gale', name: 'Gale', text: 'Each climb costs 1 good more.', price: 1 },
      { key: 'warm_wind', name: 'Warm wind', text: 'Each climb gives you 1 berry.', get: { berry: 1 } },
      { key: 'rockfall', name: 'Rockfall', text: 'Each climb gives you 1 pebble, but nobody can stack a cairn.', get: { pebble: 1 }, nocairn: 1 },
      { key: 'starry', name: 'Starry nights', text: 'Each climb lets you draw 1 card.', get: { cards: 1 } },
      { key: 'long_evening', name: 'Long evenings', text: 'You may climb 3 times this season.', climbs: 3 },
      { key: 'snow', name: 'Deep snow', text: 'You may climb only once this season.', climbs: 1 }
    ],
    // players + 2 songs lie by the bell; whoever rings it keeps one
    songs: [
      { key: 'barn', name: 'Full Barn', text: '1 point for every 2 green cards, up to 5.', color: 'green', per: 0.5, max: 5 },
      { key: 'doors', name: 'Open Doors', text: '2 points for each red card, up to 6.', color: 'red', per: 2, max: 6 },
      { key: 'council', name: 'Long Council', text: '2 points for each blue card, up to 6.', color: 'blue', per: 2, max: 6 },
      { key: 'road', name: 'Dusty Boots', text: '2 points for each tan card, up to 6.', color: 'tan', per: 2, max: 6 },
      { key: 'hall', name: 'Silver Hall', text: '2 points for each purple card, up to 6.', color: 'purple', per: 2, max: 6 },
      { key: 'stones', name: 'Stone on Stone', text: '1 point for each cairn you stacked, up to 6.', cairns: 1, per: 1, max: 6 },
      { key: 'sack', name: 'Empty Sack', text: '5 points if you end with 2 goods or fewer.', sack: 5 },
      { key: 'thanks', name: 'Short and Sweet', text: '3 points.', flat: 3 }
    ]
  };
  R.lists = [['Ledge', R.ledges, function (l) { return l.high ? 'Step 3 or 4' : 'Step 1 or 2'; }], ['Sky', R.skies, '4 of the 7 are used, one per season'], ['Song', R.songs, 'Players + 2 lie by the bell']];
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'ridge', cards: R.cards }]);
  if (typeof module === 'object' && module.exports) module.exports = R;
})(typeof globalThis !== 'undefined' ? globalThis : this);
