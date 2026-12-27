// Add-on box "The Station Yard" (the printed railway box: same actions and numbers, names and words ours). The 18 wagon rewards lie beside the station cards.
(function (g) {
  var HB = g.HB = g.HB || {}, D = HB.DATA || (typeof require === 'function' ? require('./data.js') : null); D = D.DATA || D;
  var TY = { green: 'production', tan: 'traveler', red: 'destination', blue: 'governance', purple: 'prosperity' };
  // key, name, kind(c critter|b building), colour, [twig,resin,pebble,berry], points, copies, gold home, unique, painting of the game, short face line, text, flags
  var C = function (key, name, k, color, c, pts, copies, home, unique, pic, does, text, f) {
    var cost = {}; ['twig', 'resin', 'pebble', 'berry'].forEach(function (r, i) { if (c[i]) cost[r] = c[i]; });
    return Object.assign({ key: key, name: name, kind: k === 'c' ? 'critter' : 'construction', color: color, type: TY[color], cost: cost, pts: pts, copies: copies, home: home, unique: !!unique, pic: pic, does: does, text: text }, f);
  };
  var R = HB.RAILWAY = {
    name: 'The Station Yard', lists: [],
    cards: [
      C('likeness_booth', 'Likeness Booth', 'b', 'tan', [3, 0, 0, 0], 1, 3, 'tan', 0, 'toppled_hall', 'copy a rival’s tan card', 'When played: use the when-played effect of a tan card in a rival city (never the Jester or the Toppled Hall). If a rival has a Likeness Booth, you may copy a tan card of your own.'),
      C('jam_steward', 'Jam Steward', 'c', 'green', [0, 0, 0, 3], 2, 2, 'green', 0, 'goodman_vole', '2 pts a berry, max 6', 'At the end: 2 points for each berry you have left, up to 6.'),
      C('toll_arch', 'Toll Arch', 'b', 'purple', [0, 2, 2, 0], 2, 2, 'purple', 0, 'pulley_lift', 'token on it; hand +1 a token', 'When played and each time green cards produce: put 1 point token on it. You may hold 1 more card for each token on it.', { prod: true }),
      C('work_foreman', 'Work Foreman', 'c', 'red', [0, 0, 0, 2], 1, 3, 'red', 0, 'gavel_marten', 'run 2 green cards', 'Send a worker here: make 2 different green cards of yours produce.'),
      C('lending_shelf', 'Lending Shelf', 'b', 'blue', [2, 1, 1, 0], 2, 2, 'blue', 0, 'lorewood_college', 'build: give 1, get 1 pt + 1 card', 'After you play a building you may give a rival 1 card (discard it if their hands are full): take 1 point token and draw 1 card.'),
      C('understudy_jay', 'Understudy Jay', 'c', 'red', [0, 0, 0, 3], 2, 2, 'unique', 0, 'echo_mole', 'copy a rival’s red card', 'Send a worker here: use a red card from a rival city (not the Glade, Shrine or Cloister). If a rival has an Understudy Jay, you may use a red card of your own.'),
      C('greeting_goose', 'Greeting Goose', 'c', 'blue', [0, 0, 0, 3], 2, 2, 'blue', 0, 'parcel_dove', 'critter: give 1, get 1 pt + 1 card', 'After you play a critter you may give a rival 1 card (discard it if their hands are full): take 1 point token and draw 1 card.'),
      C('glass_pavilion', 'Glass Pavilion', 'b', 'purple', [4, 4, 3, 0], 6, 2, 'purple', 0, 'gildenfern_court', '2 pts per 5 spaces', 'Takes no space. At the end: 2 points for every 5 filled spaces in your city. Purple critters may move in free with a golden token.', { noSpace: true }),
      C('plenty_pantry', 'Plenty Pantry', 'b', 'green', [1, 2, 2, 0], 3, 2, 'unique', 0, 'hoard_cellar', '8 goods on it: take 2', 'When first played put 2 of each good on it. Then, and each time green cards produce, take any 2 of them. What is left on it is not yours.'),
      C('shift_vole', 'Shift Whistler', 'c', 'green', [0, 0, 0, 3], 1, 3, 'green', 0, 'goodwife_vole', 'run up to 2 green cards', 'When played: make up to 2 different green cards of yours produce.'),
      C('glass_nursery', 'Glass Nursery', 'b', 'green', [1, 2, 0, 0], 2, 3, 'green', 0, 'kindling_raft', 'draw 1, shares a space', 'May share one space with one Bramble Allotment. When played and in production: draw 1 card, plus 1 good while it shares.', { shareWith: 'bramble_allotment' }),
      C('workshop_yard', 'Workshop Yard', 'b', 'red', [2, 0, 1, 0], 1, 3, 'tan', 0, 'flintpit', 'play a card 3 goods less', 'Send a worker here: play a card from your hand for 3 fewer goods (no other discount). Rivals may visit; you then take 2 point tokens.', { open: true, toll: 2 }),
      C('bargain_hare', 'Bargain Hare', 'c', 'blue', [0, 0, 0, 2], 1, 3, 'blue', 0, 'haggle_magpie', 'send it off: 3 goods less', 'When you play a card you may discard this from your city: the price is 3 goods less (no other discount).'),
      C('twin_gleaner', 'Twin Gleaner', 'c', 'green', [0, 0, 0, 1], 1, 3, 'common', 0, 'tinder_chipmunk', 'draw 2 from deck or table', 'When played and in production: draw 2 cards, each from the deck, the meadow or the station.'),
      C('colour_gallery', 'Colour Gallery', 'b', 'blue', [2, 1, 1, 0], 3, 2, 'blue', 0, 'acorn_academy', '1 pt a colour, max 5', 'At the end: 1 point for each card colour in your city, up to 5.'),
      C('ticket_counter', 'Ticket Counter', 'b', 'green', [2, 1, 1, 0], 3, 2, 'green', 0, 'cranny_market', 'station card 3 goods less', 'Send a worker here: play a card from the station for up to 3 fewer goods (no other discount).', { dest: true }),
      C('rag_collector', 'Rag Collector', 'c', 'red', [0, 0, 0, 3], 2, 2, 'red', 0, 'footsore_drifter', 'discard 1: 1 pt + 1 good', 'When played and in production: you may discard another card of yours from your hand for 1 point token and 1 good.', { prod: true }),
      C('side_annex', 'Side Annex', 'b', 'tan', [0, 0, 1, 0], 0, 4, 'common', 0, 'stonecrown_keep', 'one extra city space', 'Takes no space and gives your city 1 extra space. It can never be copied, removed or used again.', { noSpace: true, extraSpace: true, fixed: true }),
      C('census_duck', 'Census Duck', 'c', 'green', [0, 0, 0, 4], 1, 2, 'unique', 1, 'slate_schoolmarm', '1 pt, +1 per 5 spaces', 'When played and in production: take 1 point token, plus 1 for every 5 filled spaces in your city.'),
      C('pebble_tinker', 'Pebble Tinker', 'c', 'green', [0, 0, 0, 3], 2, 2, 'purple', 0, 'whittle_beaver', '1 pebble for 3 pts', 'When played and in production: you may pay 1 pebble for 3 point tokens.'),
      C('idea_loft', 'Idea Loft', 'b', 'blue', [1, 2, 1, 0], 2, 2, 'unique', 0, 'mosswood_assize', 'after a card: draw 2', 'After you play a card: draw 2 cards.'),
      C('copying_dormouse', 'Copying Dormouse', 'c', 'purple', [0, 0, 0, 4], 2, 2, 'purple', 0, 'tallyshop_mouse', 'copy a rival bonus', 'At the end: take the end bonus of one purple card of a rival (the best one for you), counted in your own city.'),
      C('colour_buyer', 'Colour Buyer', 'c', 'tan', [0, 0, 0, 3], 0, 3, 'common', 0, 'trailwarden_fox', 'all of 1 colour, 1 pt each', 'When played: name a colour and take every meadow card of it that fits in your hand, 1 point token each.'),
      C('swap_stall', 'Swap Stall', 'b', 'green', [2, 2, 0, 0], 1, 3, 'common', 0, 'dovecote_depot', 'give 1: 1 good + 1 card', 'When played and in production: you may give a rival 1 card for 1 good and 1 card.')
    ]
  };
  var add = function (list, more) { more.forEach(function (e) { e.x = 'railway'; list.push(e); }); return more; };
  R.forest = add(D.forest, [
    { key: 'forest_twig_stack', name: 'Sleeper Stack', text: 'Gain 4 twigs.' },
    { key: 'forest_resin_shed', name: 'Tar Shed', text: 'Gain 2 twigs and 1 resin.' },
    { key: 'forest_signpost', name: 'Crooked Signpost', text: 'Use any forest place in play, even if it is taken.' }
  ]);
  R.bevs = add(D.basicEvents, [
    { key: 'bev_full_house', name: 'Full House', need: {}, count: 15, pts: 5, text: '15 cards in your city.' },
    { key: 'bev_high_flags', name: 'High Flags', need: { prosperity: 3 }, pts: 3, text: '3 purple cards in your city.' }
  ]);
  // need: colour counts, kinds or numbers; discard: one hand card per card of that sort, 1 point token each
  var ev = function (key, name, need, pts, text, o) { return Object.assign({ key: 'sev_' + key, name: name, text: text, req: [], colors: null, pts: pts, score: { flat: pts }, short: '', test: need }, o); };
  R.sevs = add(D.specialEvents, [
    ev('station_fete', 'Station Fete', { cards: 10 }, 0, '10 cards in your city. On claiming: 1 point token per basic event and 2 per special event you hold, this one too.', { short: '1 a basic, 2 a special' }),
    ev('roof_raising', 'Roof Raising', { construction: 9 }, 5, '9 buildings in your city: 5 points.'),
    ev('clearance_day', 'Clearance Day', { green: 3, tan: 2 }, 3, '3 green and 2 tan cards: 3 points. Then you may discard a card per green card you have, 1 point token each.', { discard: 'green' }),
    ev('moving_day', 'Moving Day', { tan: 2, blue: 2 }, 4, '2 tan and 2 blue cards: 4 points. Then discard a card per tan card for 1 token each.', { discard: 'tan' }),
    ev('crowd_cheer', 'Crowd Cheer', { critter: 9 }, 5, '9 critters in your city: 5 points.'),
    ev('grand_opening', 'Grand Opening', { red: 2, purple: 2 }, 4, '2 red and 2 purple cards: 4 points. Then discard a card per red card for 1 token each.', { discard: 'red' }),
    ev('colour_march', 'Colour March', { purple: 2, green: 3 }, 4, '2 purple and 3 green cards: 4 points. Then discard a card per purple card for 1 token each.', { discard: 'purple' }),
    ev('council_picnic', 'Council Picnic', { blue: 2, red: 2 }, 4, '2 blue and 2 red cards: 4 points. Then discard a card per blue card for 1 token each.', { discard: 'blue' }),
    ev('trophy_shelf', 'Trophy Shelf', { events: 3 }, 5, '3 events achieved: 5 points.')
  ]);
  // guests: [points, what must hold at the end]
  var G32 = [
    ['Heron Duchess', 7, { red: 6 }], ['Twin Sisters', 9, { each: 2 }], ['Fat Badger', 6, { cards: 15 }], ['Stone Fancier', 6, { left: { pebble: 2 } }], ['Mason Frog', 5, { moreBuild: 1 }], ['Rare Collector', 5, { unique: 6 }], ['Weary Pilgrim', 5, { red: 4 }], ['Purple Poet', 6, { purple: 6 }],
    ['Road Friend', 5, { tan: 4 }], ['Rainbow Child', 5, { each: 1 }], ['Sap Taster', 6, { left: { resin: 4 } }], ['Quiet Painter', 4, { purple: 4 }], ['Globe Walker', 7, { tan: 6 }], ['Green Thumb', 5, { green: 5 }], ['Old Hiker', 6, { journey: 2 }], ['Party Host', 5, { moreCrit: 1 }],
    ['City Sparrow', 10, { maxGreen: 2 }], ['Twig Weaver', 6, { left: { twig: 5 } }], ['Clerk Otter', 5, { blue: 4 }], ['Fair Judge', 6, { both: 6 }], ['Medal Fan', 7, { basic: 3 }], ['Lord Mayor', 7, { blue: 6 }], ['Star Gazer', 8, { special: 2 }], ['Plain Folk', 5, { common: 6 }],
    ['Full Basket', 7, { left: { twig: 1, resin: 1, pebble: 1, berry: 1 } }], ['Token Miser', 5, { tokens: 10 }], ['Herald Hare', 8, { basic: 2, special: 1 }], ['One Colour Aunt', 6, { mono: 6 }], ['Curio Keeper', 7, { unique: 7 }], ['Simple Sam', 7, { common: 9 }], ['Far Traveller', 7, { tan: 7 }], ['Berry Uncle', 6, { left: { berry: 3 } }]
  ];
  var W = { red: 'red cards', tan: 'tan cards', blue: 'blue cards', purple: 'purple cards', green: 'green cards', unique: 'unique cards', common: 'common cards', cards: 'cards' };
  var say = function (n) {
    var k = Object.keys(n)[0], v = n[k];
    if (n.basic && n.special) return v + ' basic and ' + n.special + ' special events';
    if (k === 'each') return v + ' of each colour';
    if (k === 'left') return 'left over: ' + Object.keys(v).map(function (r) { return v[r] + ' ' + r; }).join(', ');
    return { moreBuild: 'more buildings than critters', moreCrit: 'more critters than buildings', journey: v + ' workers on the Long Road', maxGreen: 'at most ' + v + ' green cards', both: v + ' critters and ' + v + ' buildings', basic: v + ' basic events', special: v + ' special events', tokens: v + ' point tokens', mono: v + ' cards of one colour that is not green' }[k] || v + ' ' + W[k];
  };
  R.guests = G32.map(function (a, i) { return { key: 'guest_' + i, name: a[0], pts: a[1], need: a[2], text: say(a[2]) + ': ' + a[1] + ' points, counted at the end.' }; });
  R.powers = [
    { key: 'bat', name: 'Bat: Hidden Attic', text: 'After each card you play, you may move 1 meadow card to your face-down attic. Attic cards are played like cards in hand and are never discarded.' },
    { key: 'cat', name: 'Cat: Shared Cushion', text: 'Your worker may share a taken basic place, forest place or red card (rivals’ too; not the Shrine or the Cellar).' },
    { key: 'bee', name: 'Bee: Busy Afternoon', text: 'After a card that is not green, discard 1 card to make one of your green cards produce. Not in autumn.' },
    { key: 'snail', name: 'Snail: Slow Gifts', text: '7 unseen cards. When a rival plays a green card, you may hand them one and use that card’s production yourself.' }
  ];
  // 3 of each: the reward beside a station card
  R.cars = [['token', 'Token wagon', 'Gain 1 point token.', null], ['any', 'Mixed wagon', 'Gain 1 good of any kind.', null], ['berry', 'Berry wagon', 'Gain 1 berry.', { berry: 1 }],
    ['pebble', 'Pebble wagon', 'Gain 1 pebble.', { pebble: 1 }], ['resin', 'Resin wagon', 'Gain 1 resin.', { resin: 1 }], ['twig', 'Twig wagon', 'Gain 2 twigs.', { twig: 2 }]]
    .map(function (a) { return { key: 'car_' + a[0], name: a[1], text: a[2], get: a[3], copies: 3 }; });
  R.lists = [['Wagon reward', R.cars, function (p) { return p.text; }], ['Guest', R.guests, function (p) { return p.text; }], ['Power', R.powers, function (p) { return p.text; }]];
  HB.EXTRA = (HB.EXTRA || []).concat([{ box: 'railway', cards: R.cards }]);
  if (typeof module === 'object' && module.exports) module.exports = R;
})(typeof globalThis !== 'undefined' ? globalThis : this);
