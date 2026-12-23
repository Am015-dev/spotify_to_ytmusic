// Add-on box "The Harvest Fair": our own design. Four open contests for spare cards, and a talent for every player (names, words and numbers are ours).
(function (g) {
  var HB = g.HB = g.HB || {};
  var F = HB.FAIR = {
    name: 'The Harvest Fair', laid: 4, entries: 2, perTable: 3, prize: [7, 3],
    cards: [
      { key: 'ribbon_loom', name: 'Ribbon Loom', text: 'Gain 1 twig. With entries at 3 or more contests, gain 1 point token as well.', copies: 3, type: 'production', color: 'green', kind: 'construction', unique: false, cost: { twig: 1, resin: 1 }, pts: 1, linked: 'toffee_toad' },
      { key: 'toffee_toad', name: 'Toffee Toad', text: 'Each time you enter a contest, gain 1 berry.', copies: 2, type: 'governance', color: 'blue', kind: 'critter', unique: true, cost: { berry: 3 }, pts: 2, linked: 'ribbon_loom' },
      { key: 'jury_bench', name: 'Jury Bench', text: 'At the end, score 1 point for each contest you entered.', copies: 2, type: 'prosperity', color: 'purple', kind: 'construction', unique: true, cost: { twig: 1, resin: 1, pebble: 1 }, pts: 2, linked: 'pumpkin_boar' },
      { key: 'pumpkin_boar', name: 'Pumpkin Boar', text: 'Draw 1 card, then you may enter 1 card. It does not count as one of your entries.', copies: 3, type: 'traveler', color: 'tan', kind: 'critter', unique: false, cost: { berry: 2 }, pts: 1, linked: 'jury_bench' }
    ],
    // worth(card) is counted in fair.js; gift: what you get at once for an entry
    contests: [
      { key: 'pie_table', name: 'Pie Table', text: 'Counts the berries in the price.', gift: { berry: 1 }, by: 'berry' },
      { key: 'tall_tower', name: 'Tallest Tower', text: 'Counts the twigs and resin in the price.', gift: { twig: 1 }, by: 'wood' },
      { key: 'shiny_stone', name: 'Shiniest Stone', text: 'Counts 2 for each pebble in the price.', gift: { resin: 1 }, by: 'stone' },
      { key: 'snug_home', name: 'Snuggest Home', text: 'Counts the points on a building.', gift: { cards: 1 }, by: 'home' },
      { key: 'big_voice', name: 'Biggest Voice', text: 'Counts the points on a critter.', gift: { cards: 1 }, by: 'voice' },
      { key: 'odd_find', name: 'Oddest Find', text: 'Counts 3 for a unique card, 1 for a common one.', gift: { berry: 1 }, by: 'odd' },
      { key: 'full_basket', name: 'Fullest Basket', text: 'Counts all the goods in the price.', gift: { twig: 1 }, by: 'all' },
      { key: 'bright_ribbon', name: 'Brightest Ribbon', text: 'Counts 4 for purple, 3 for blue, 2 for red, 1 for tan or green.', gift: { cards: 1 }, by: 'colour' }
    ],
    // each player is offered two before the first turn and keeps one
    talents: [
      { key: 'forager', name: 'Forager', text: 'After you send a worker to a forest place, gain 1 berry and draw 1 card.' },
      { key: 'tinkerer', name: 'Tinkerer', text: 'After you build a building, gain 1 resin.' },
      { key: 'gossip', name: 'Gossip', text: 'After you play a critter, draw 2 cards.' },
      { key: 'show_off', name: 'Show-off', text: 'You may enter 3 cards a season, not 2.' },
      { key: 'early_riser', name: 'Early Riser', text: 'After each Prepare, draw 1 card and gain any 2 goods.' },
      { key: 'old_favourite', name: 'Old Favourite', text: 'Your first entry at each contest counts 1 more.' },
      { key: 'collector', name: 'Collector', text: 'At the end, score 1 point for each card colour in your city.' },
      { key: 'crowd_pleaser', name: 'Crowd Pleaser', text: 'Each goal you claim gives you 1 point token.' }
    ]
  };
  F.lists = [['Contest', F.contests, '4 of the 8 stand at the fair'], ['Talent', F.talents, 'Keep 1 of 2 before the first turn']];
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'fair', cards: F.cards }]);
  if (typeof module === 'object' && module.exports) module.exports = F;
})(typeof globalThis !== 'undefined' ? globalThis : this);
