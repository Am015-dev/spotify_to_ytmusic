// Three small add-on packs, all our own design: Three Odd Lodgers, The Travelling Players, Master Plans (names, words and numbers are ours).
(function (g) {
  var HB = g.HB = g.HB || {};
  HB.LODGERS = {
    name: 'Three Odd Lodgers',
    cards: [
      { key: 'attic_moth', name: 'Attic Moth', text: 'Look at the last 6 cards of the discard pile and take 1 into your hand.', copies: 1, type: 'traveler', color: 'tan', kind: 'critter', unique: true, cost: { berry: 2 }, pts: 2, linked: 'long_table' },
      { key: 'crooked_house', name: 'Crooked House', text: 'At the end, score 1 point for each empty space in your city, to a maximum of 6.', copies: 1, type: 'prosperity', color: 'purple', kind: 'construction', unique: true, cost: { twig: 2, resin: 1 }, pts: 2, linked: 'attic_moth' },
      { key: 'long_table', name: 'Long Table', text: 'Gain 1 berry for every 4 cards in your city, to a maximum of 3.', copies: 1, type: 'production', color: 'green', kind: 'construction', unique: true, cost: { twig: 2 }, pts: 1, linked: 'attic_moth' }
    ]
  };
  HB.PLAYERS = {
    name: 'The Travelling Players',
    cards: [
      { key: 'juggling_otter', name: 'Juggling Otter', text: 'Gain 1 point token for each kind of good you hold.', copies: 3, type: 'traveler', color: 'tan', kind: 'critter', unique: false, cost: { berry: 2 }, pts: 1, linked: 'puppet_wagon' },
      { key: 'puppet_wagon', name: 'Puppet Wagon', text: 'With 3 cards or fewer in your hand, draw 2 cards. Otherwise gain 1 twig.', copies: 3, type: 'production', color: 'green', kind: 'construction', unique: false, cost: { twig: 2 }, pts: 1, linked: 'juggling_otter' },
      { key: 'drum_rabbit', name: 'Drum Rabbit', text: 'Gain 1 point token. Gain 2 if a rival has more cards in the city than you.', copies: 3, type: 'production', color: 'green', kind: 'critter', unique: false, cost: { berry: 3 }, pts: 1, linked: 'ticket_booth' },
      { key: 'ticket_booth', name: 'Ticket Booth', text: 'After you send a worker to a shared basic place, draw 1 card.', copies: 3, type: 'governance', color: 'blue', kind: 'construction', unique: true, cost: { twig: 1, resin: 1 }, pts: 1, linked: 'drum_rabbit' },
      { key: 'grand_finale', name: 'Grand Finale', text: 'At the end, score 1 point for each colour of which you own 2 cards or more.', copies: 3, type: 'prosperity', color: 'purple', kind: 'construction', unique: true, cost: { resin: 1, pebble: 1 }, pts: 2, linked: 'juggling_otter' }
    ]
  };
  var M = HB.PLANS = {
    name: 'Master Plans', each: 2, cards: [],
    // need: what must be true at the moment you finish the plan; nothing is paid or lost
    plans: [
      { key: 'herb_kitchen', name: 'Herb Kitchen', need: '3 green cards and 1 tan card in your city', green: 3, tan: 1, pts: 3, get: { berry: 2 }, gift: '2 berries' },
      { key: 'gate_house', name: 'Gate House', need: '1 red card and 2 blue cards in your city', red: 1, blue: 2, pts: 4, get: { pebble: 1 }, gift: '1 pebble' },
      { key: 'town_band', name: 'Town Band', need: '5 critters in your city', critter: 5, pts: 3, get: { cards: 2 }, gift: '2 cards' },
      { key: 'long_wall', name: 'Long Wall', need: '6 buildings in your city', construction: 6, pts: 3, get: { resin: 2 }, gift: '2 resin' },
      { key: 'quiet_library', name: 'Quiet Library', need: '7 cards in your hand', hand: 7, pts: 3, get: { any: 1 }, gift: 'any 1 good' },
      { key: 'treasure_room', name: 'Treasure Room', need: '7 goods in your store', goods: 7, pts: 4, get: { cards: 1 }, gift: '1 card' },
      { key: 'rainbow_roof', name: 'Rainbow Roof', need: 'All five card colours in your city', colours: 5, pts: 5, get: {}, gift: '' },
      { key: 'twin_doors', name: 'Twin Doors', need: 'Two pairs of equal cards in your city', twins: 2, pts: 3, get: { any: 2 }, gift: 'any 2 goods' },
      { key: 'crown_room', name: 'Crown Room', need: '2 purple cards in your city', purple: 2, pts: 4, get: { cards: 1 }, gift: '1 card' },
      { key: 'early_roof', name: 'Early Roof', need: '6 cards in your city before Summer', city: 6, before: 2, pts: 4, get: { any: 1 }, gift: 'any 1 good' }
    ]
  };
  M.plans.forEach(function (p) { p.text = p.need + ': ' + p.pts + ' points' + (p.gift ? ' and ' + p.gift : '') + '.'; });
  HB.LODGERS.lists = []; HB.PLAYERS.lists = []; M.lists = [['Plan', M.plans, 'Everybody gets 2, seen by nobody else']];
  HB.EXTRA = (HB.EXTRA || []).concat(['lodgers', 'players', 'plans'].map(function (b) { return { box: b, cards: HB[b.toUpperCase()].cards, file: 'packs' }; }));
  if (typeof module === 'object' && module.exports) module.exports = { lodgers: HB.LODGERS, players: HB.PLAYERS, plans: M };
})(typeof globalThis !== 'undefined' ? globalThis : this);
