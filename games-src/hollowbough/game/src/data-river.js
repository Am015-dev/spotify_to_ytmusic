// The river box as printed (what each card does, costs, points, copies); names and words are ours. Source table: ../content/x4.json
(function (g) {
  var HB = g.HB = g.HB || {}, D = HB.DATA || (typeof require === 'function' ? require('./data.js') : null); D = D.DATA || D;
  var c = function (key, name, color, kind, unique, copies, cost, pts, linked, art, text) { return { key: 'river_' + key, name: name, color: color, type: { blue: 'governance', green: 'production', tan: 'traveler', purple: 'prosperity', red: 'destination' }[color], kind: kind, unique: unique, copies: copies, cost: cost, pts: pts, linked: linked && 'river_' + linked, art: art, text: text }; };
  var ev = function (k, name, req, pts, score, text, short) { return { key: 'river_' + k, name: name, text: text, req: req, colors: null, pts: pts, score: score, short: short, x: 'river' }; };
  var R = HB.RIVER = {
    name: 'The River Deep',
    cards: [
      c('bridge', 'Stepstone Bridge', 'blue', 'construction', true, 2, { twig: 2, pebble: 1 }, 1, 'runner', 'pulley_lift', 'You may hold 1 more card for every pearl you have. Each pearl you gain lets you draw 2 cards.'),
      c('wharf', 'Willow Wharf', 'green', 'construction', true, 2, { twig: 3, resin: 1, pebble: 1 }, 3, 'boatwright', 'kindling_raft', 'When played and at production: if you have 2 pearls or more, gain any 2 goods.'),
      c('runner', 'Message Runner', 'tan', 'critter', false, 3, { berry: 2 }, 0, 'bridge', 'parcel_dove', 'Goes under one of your buildings and takes no space. Gain 1 point token and draw 1 card. At the river it counts as the colour of that building.'),
      c('boatwright', 'Boat Carver', 'purple', 'critter', true, 2, { berry: 4 }, 2, 'wharf', 'whittle_beaver', 'At the end: 1 point for each river card in your city, this one too.'),
      c('corsair', 'Silt Corsair', 'tan', 'critter', false, 3, { berry: 3 }, 1, 'sloop', 'footsore_drifter', 'Discard up to 4 cards and draw as many, face up. If their points add up to 7 or more, gain 1 pearl. Takes no space in your city.'),
      c('sloop', 'Rover Sloop', 'red', 'construction', false, 3, {}, 0, 'corsair', 'kindling_raft', 'Place a worker: move this card and the worker to a rival city. For each pearl that rival has (up to 3) gain any 1 good and 1 point token.'),
      c('crossing', 'Cable Crossing', 'red', 'construction', true, 3, { twig: 2, resin: 2 }, 2, 'ferrymole', 'spyglass_perch', 'Send your frog here to use any face-up river card, even a taken one and without its needs. A rival frog may visit: you gain 1 point token.'),
      c('ferrymole', 'Ferry Newt', 'green', 'critter', true, 2, { berry: 3 }, 1, 'crossing', 'reedpunt_toad', 'When played and at production: if you have 2 pearls or more, gain 2 point tokens.')
    ],
    // the four places along the river: what a city needs to send its frog there
    spots: [{ color: 'green', n: 3 }, { color: 'red', n: 2 }, { color: 'blue', n: 2 }, { color: 'tan', n: 2 }],
    // river cards: 6 townsfolk (discard cards) then 6 places (pay a point token and a good); each game has 2 of each kind
    dests: [
      { key: 'gardener', name: 'The Pond Gardener', drop: { color: 'green', n: 3 }, text: 'Discard 3 green cards: 1 point token and 1 pearl.' },
      { key: 'painter', name: 'The Shell Painter', drop: { mixed: 1, n: 3 }, text: 'Discard 3 cards of different colours: 1 point token and 1 pearl.' },
      { key: 'elder', name: 'The Deep Elder', drop: { color: 'blue', n: 2 }, text: 'Discard 2 blue cards: 1 point token and 1 pearl.' },
      { key: 'host', name: 'The Tide Host', drop: { color: 'tan', n: 2 }, text: 'Discard 2 tan cards: 1 point token and 1 pearl.' },
      { key: 'keeper', name: 'The Gate Keeper', drop: { color: 'red', n: 2 }, text: 'Discard 2 red cards: 1 point token and 1 pearl.' },
      { key: 'queen', name: 'The Coral Lady', drop: { color: 'purple', n: 1 }, text: 'Discard 1 purple card: 1 point token and 1 pearl.' },
      { key: 'kelp', name: 'Kelp Cellar', pay: 'resin', draw: 3, text: 'Pay 1 point token and 1 resin: draw 3 cards and gain 1 pearl.' },
      { key: 'drift', name: 'Driftwood Yard', pay: 'twig', draw: 2, text: 'Pay 1 point token and 1 twig: draw 2 cards and gain 1 pearl.' },
      { key: 'bazaar', name: 'Sunken Stalls', pay: 'any', meadow: 2, text: 'Pay 1 point token and any 1 good: take 2 meadow cards and gain 1 pearl.' },
      { key: 'library', name: 'Bubble Library', pay: 'any', draw: 3, text: 'Pay 1 point token and any 1 good: draw 3 cards and gain 1 pearl.' },
      { key: 'quarry', name: 'Green Grotto', pay: 'pebble', draw: 4, text: 'Pay 1 point token and 1 pebble: draw 4 cards and gain 1 pearl.' },
      { key: 'orchard', name: 'Reed Orchard', pay: 'berry', draw: 3, text: 'Pay 1 point token and 1 berry: draw 3 cards and gain 1 pearl.' }
    ],
    works: [
      { key: 'gate', name: 'Lantern Gate', cost: { twig: 1, resin: 1, pebble: 1 }, pearl: 2, drop: 2, pts: 10 },
      { key: 'fountain', name: 'Frost Fountain', cost: { twig: 2, resin: 2, pebble: 2 }, pearl: 2, drop: 2, pts: 15 },
      { key: 'arch', name: 'Sunset Arch', cost: { twig: 2, resin: 2, pebble: 2 }, pearl: 3, drop: 3, pts: 20 },
      { key: 'beacon', name: 'Star Beacon', cost: { twig: 3, resin: 3, pebble: 3 }, pearl: 3, drop: 3, pts: 25 }
    ],
    // keepsakes: 2 each, 1 pearl to play, no city space. now = the effect, end = the points at the end
    keeps: [
      { key: 'chime', name: 'Berry Chime', now: 'Gain 3 berries and draw 1 card per critter in your city.', end: '1 point per 2 critters in your city.' },
      { key: 'needle', name: 'Way Needle', now: 'Use up to 2 different tan cards in your city again.', end: '1 point per tan card in your city.' },
      { key: 'ledger', name: 'Gold Ledger', now: 'Gain goods equal to the cost of one blue card in your city.', end: '1 point per blue card in your city.' },
      { key: 'sandglass', name: 'Sand Timer', now: 'Use any forest place, even a taken one, and gain any 1 good.', end: '1 point per red card in your city.' },
      { key: 'townkey', name: 'Town Key', now: 'Gain any 2 goods and draw 1 card per building in your city.', end: '1 point per 2 buildings in your city.' },
      { key: 'mask', name: 'Feast Mask', now: 'Play 1 card worth up to 3 points from your hand or the meadow for free.', end: '1 point per 3 point tokens you have.' },
      { key: 'glass', name: 'Still Glass', now: 'Use the effect of a keepsake a rival has already played.', end: '1 point per card colour in your city, up to 5.', nosolo: 1 },
      { key: 'balance', name: 'Trader Balance', now: 'Discard up to 4 cards and gain any 1 good for each.', end: '1 point per card left in your hand, up to 5.' },
      { key: 'amulet', name: 'Seaglass Charm', now: 'Gain any 3 goods, 2 cards and 1 point token.', end: '3 points.' },
      { key: 'scope', name: 'Deep Scope', now: 'Gain any 1 good, 1 card and 1 pearl.', end: '3 points per great work you built.' },
      { key: 'dial', name: 'Shadow Dial', now: 'Run the production of up to 3 of your green cards.', end: '1 point per 2 green cards in your city.' },
      { key: 'crown', name: 'Shell Crown', now: 'Gain any 1 good per purple card in your city.', end: '1 point per purple card in your city.' }
    ],
    forest: [
      { key: 'forest_river_stones', name: 'Stone Shallows', text: 'Gain 2 pebbles and draw 1 card.' },
      { key: 'forest_river_timber', name: 'Washed-up Load', text: 'Gain 1 resin and 1 pebble, or draw 4 cards.' },
      { key: 'forest_river_picnic', name: 'Bank Picnic', text: 'Gain 1 berry and 1 pebble, and draw 1 card.' },
      { key: 'forest_river_swap', name: 'Eddy Pool', text: 'Discard 2 meadow cards and refill, take 2 meadow cards and gain any 1 good.' }
    ],
    events: [
      ev('e1', 'Twin Crews', ['river_ferrymole', 'kindling_raft'], 4, { flat: 4 }, 'Tuck your Ferry Newt here for 2 point tokens, or your raft for any 2 goods.'),
      ev('e2', 'A Match at the Crossing', ['river_crossing', 'goodman_vole'], 0, { flat: 0 }, 'Search the deck for a goodwife and play that card free, or take 5 point tokens.', '5 tokens or a free goodwife'),
      ev('e3', 'Hidden Haul', ['river_sloop', 'hoard_cellar'], 0, { flat: 0 }, 'Put 1 point token on your Hoard Cellar for each good there, up to 6.', '1 token per stored good'),
      ev('e4', 'Harbour Welcome', ['river_wharf', 'hostler_hedgehog'], 0, { per_critter_beneath: 2 }, 'Tuck up to 3 critters from the meadow here: 2 points each.', '2 per tucked critter'),
      ev('e5', 'Gifts Down the River', ['river_runner', 'midsummer_green'], 0, { flat: 0 }, 'Give up to 6 cards to rivals: 1 point token for each.', '1 token per card given'),
      ev('e6', 'Swinging Cargo', ['river_corsair', 'pulley_lift'], 0, { flat: 0 }, 'Play 1 meadow card worth up to 3 points for free.')
    ]
  };
  R.forest.forEach(function (f) { f.x = 'river'; D.forest.push(f); });
  R.events.forEach(function (e) { D.specialEvents.push(e); });
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'river', cards: R.cards }]);
  if (typeof module === 'object' && module.exports) module.exports = R;
})(typeof globalThis !== 'undefined' ? globalThis : this);
