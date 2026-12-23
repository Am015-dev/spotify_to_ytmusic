// Ochre Horizon: four more maps (extra boxes x8 and x9) and the box of 35 goals and 35 prizes (x10). Data only; map.js lays them out, engine.js counts.
// Space codes as in map.js, and: E energy, D a delegate (with the council), R one resource of my choice, Y a temperature step for 4, Q an outpost for 5.
// need: the box a goal cannot do without; then it stays out of the game. p: the plans of the computer players it suits. i: the sign.
(function (root) {
  var ROWS = {
    c: [   // the wide plain: 91 spaces, longer tracks
      ['S', 'SS', 'S', 'C', 'TT', ''],
      ['O', 'D', 'S', '', 'P', 'O:PP', 'O:TT'],
      ['O:SS', '', 'CC', '', 'P', 'O', '', ''],
      ['T', 'O', '', '', 'P', 'P', 'PP', 'P', 'PC'],
      ['V:SS', 'P', 'R', 'P', 'O:C', 'P', 'PP', 'P', 'R', 'O:PP'],
      ['P', 'P', 'PP', 'PP', 'O:PP', 'O:PP', 'SPP', 'P', '', 'P', 'O:C'],
      ['P', 'PP', 'O:PP', 'EE', 'E', 'EE', '', 'P', 'P', ''],
      ['P', 'O:CC', 'P', 'E', 'EE', 'P', 'V:DD', 'S', 'V:D'],
      ['O:ST', '', 'T', '', '', 'PP', '', 'V:T'],
      ['O', '', 'R', '', 'PPP', 'PP', 'V:SS'],
      ['', 'ST', 'SS', '', 'P', 'C']
    ],
    d: [   // the north sea
      ['P', '', 'V:S', '', ''],
      ['PP', 'PP', '', '', 'P', 'V:C'],
      ['C', 'O:PP', 'O:PP', 'PP', 'P', '', ''],
      ['V:SS', 'T', 'O:PP', 'P', '', 'C', 'P', 'D'],
      ['', '', 'O:P', 'PP', 'Y', 'O:PP', 'O:PP', 'O:PP', 'CC'],
      ['CC', '', 'P', 'O:HH', 'O:HHP', 'O:C', 'P', 'TT'],
      ['V:T', 'S', 'O', 'O:HH', 'PP', 'P', ''],
      ['P', '', 'P', 'PS', 'S', 'P'],
      ['D', '', 'C', 'S', 'T']
    ],
    e: [   // the north flats: no volcanoes
      ['', '', 'EE', '', ''],
      ['', 'SS', 'EE', 'EEC', '', ''],
      ['O:PPP', '', 'S', '', '', 'CCT', 'TT'],
      ['O:PC', 'P', 'P', 'PP', 'O:PP', 'O:P', 'O:P', 'P'],
      ['', '', '', 'P', 'P', 'PP', '', 'O', 'PT'],
      ['S', 'SS', 'O:PP', 'PP', '', '', 'SS', ''],
      ['S', '', 'O', 'O:PP', '', '', ''],
      ['', 'CC', 'O', 'O:PP', 'ST', 'PP'],
      ['', '', 'SS', 'O:P', 'P']
    ],
    f: [   // the southern heights
      ['O', 'P', 'V:S', 'P', 'O:PP'],
      ['O:TT', '', '', '', 'PS', 'O:P'],
      ['', '', 'Q', '', '', 'P', ''],
      ['V:S', '', 'S', '', 'SS', '', 'V:TT', 'C'],
      ['', '', '', 'S', 'S', 'C', '', 'SC', 'O'],
      ['V:CC', '', 'TSS', '', 'T', 'SS', '', 'SS'],
      ['PP', 'T', '', 'PSS', 'PP', 'P', 'O:PP'],
      ['O', 'P', 'T', 'C', 'PP', 'O:PP'],
      ['O:PP', 'O:P', 'O:P', 'P', 'O:P']
    ]
  };
  var NAMES = { c: ['Lone Kettle', 'Two Flags', 'Far Post', 'Low Chimney', 'Old Smoke'], d: ['Ice Lantern', 'Page Rock', 'Rusty Crown', 'Slow Boiler'], e: [], f: ['Goat Peak', 'Bright Horn', 'Letterbox', 'Tin Kettle'] };
  // the 35 goals. m: what is counted (engine.js goalMetric)
  var GOALS = {
    kinds: { name: 'Bit of Everything', text: '8 different tags in play', short: 'different tags', need: 8, m: 'tagKinds', i: 'wild', p: ['lab'] },
    sky4: { name: 'Four Stars', text: '4 space tags in play', short: 'space tags', need: 4, m: 'spaceTags', i: 'space', p: ['sky'] },
    herd: { name: 'Small Zoo', text: '5 animals and microbes on your cards', short: 'animals and microbes', need: 5, m: 'lifeRes', i: 'animal', p: ['green'] },
    cities: { name: 'City Founder', text: '3 cities of yours', short: 'cities', need: 3, m: 'cities', i: 'city' },
    build7: { name: 'Site Foreman', text: '7 building tags in play', short: 'building tags', need: 7, m: 'buildTags', i: 'building', p: ['works'] },
    life: { name: 'Life Keeper', text: '4 plant, microbe and animal tags', short: 'living tags', need: 4, m: 'bioTags', i: 'plant', p: ['green'] },
    volts: { name: 'Live Wire', text: '6 energy production', short: 'energy production', need: 6, m: 'energyProd', i: 'energy', p: ['heat'] },
    kind5: { name: 'Good Marks', text: '5 cards in play with points, none below 0, no events', short: 'cards with points', need: 5, m: 'vpCards', i: 'cup', p: ['lab'] },
    sci4: { name: 'Study Group', text: '4 science tags in play', short: 'science tags', need: 4, m: 'sciTags', i: 'science', p: ['lab'] },
    money: { name: 'Steady Income', text: '12 credit production', short: 'credit production', need: 12, m: 'mcProd', i: 'mc', p: ['towns', 'works'] },
    round: { name: 'All-Rounder', text: 'Every production raised', short: 'productions', need: 6, m: 'allProd', i: 'special', p: ['heat'] },
    ember: { name: 'Warm Doorstep', text: '3 tiles on or beside volcanoes', short: 'tiles at volcanoes', need: 3, m: 'fireTiles', i: 'heat', p: ['works'] },
    pets: { name: 'Mixed Cupboard', text: '3 kinds of things on your cards', short: 'kinds on cards', need: 3, m: 'cardKinds', i: 'cube', p: ['green', 'lab'] },
    seas: { name: 'Well Digger', text: '4 oceans placed by you', short: 'oceans placed', need: 4, m: 'mySeas', i: 'ocean', p: ['sky'] },
    warm: { name: 'Boiler Room', text: '10 energy and heat production together', short: 'energy + heat production', need: 10, m: 'warmProd', i: 'heat', p: ['heat'] },
    ear5: { name: 'Friends at Home', text: '5 earth tags in play', short: 'earth tags', need: 5, m: 'earthTags', i: 'earth', p: ['lab', 'heat'] },
    coast: { name: 'Beach Row', text: '3 tiles beside an ocean', short: 'shore tiles', need: 3, m: 'seaTiles', i: 'ocean', p: ['green', 'towns'] },
    store2: { name: 'Full Pantry', text: '2 of each resource, after paying', short: 'of each resource', need: 2, m: 'floorRes', i: 'swap', p: ['works', 'heat'] },
    store3: { name: 'Fuller Pantry', text: '3 of each resource, after paying', short: 'of each resource', need: 3, m: 'floorRes', i: 'swap', p: ['works', 'heat'] },
    trio: { name: 'One of Each', text: 'A city, a greenery and a special tile', short: 'kinds of tiles', need: 3, m: 'tileKinds', i: 'special', p: ['towns'] },
    news4: { name: 'Front Page', text: '4 events played', short: 'events', need: 4, m: 'eventCards', i: 'event', p: ['sky'] },
    envoy: { name: 'Seven Envoys', text: 'All 7 delegates sent out', short: 'delegates sent', need: 7, m: 'delsOut', i: 'council', need_box: 'x6' },
    metal: { name: 'Two Metals', text: '6 steel and titanium production together', short: 'metal production', need: 6, m: 'metalProd', i: 'steel', p: ['works', 'sky'] },
    rich: { name: 'Money Talks', text: 'Pay 20 credits instead of 8', short: 'just the price', need: 1, m: 'free', cost: 20, i: 'mc' },
    greens: { name: 'Green Hand', text: '3 greeneries of yours', short: 'greeneries', need: 3, m: 'greens', i: 'greenery' },
    table: { name: 'Set Table', text: '10 cards in play, no events', short: 'cards in play', need: 10, m: 'laidCards', i: 'card', p: ['lab', 'towns'] },
    moons4: { name: 'Four Moons', text: '4 outposts of yours', short: 'outposts', need: 4, m: 'outposts', i: 'outpost', need_box: 'x5', p: ['sky'] },
    hand: { name: 'Forward Thinker', text: '16 cards in your hand', short: 'cards in hand', need: 16, m: 'hand', i: 'card' },
    three: { name: 'Three Worlds', text: '2 earth, 2 Zohra and 2 jovian tags', short: 'of these six tags', need: 6, m: 'worldTags', i: 'Zohra', need_box: 'x3', p: ['sky'] },
    total: { name: 'Busy Mat', text: '16 production in all; credits below 0 count against', short: 'production in all', need: 16, m: 'sumProd', i: 'cycle', p: ['works', 'heat'] },
    leaf3: { name: 'Seed Drill', text: '3 plant production', short: 'plant production', need: 3, m: 'plantProd', i: 'plant', p: ['green', 'towns'] },
    dear3: { name: 'No Cheap Things', text: '3 cards in play priced 20 or more', short: 'dear cards', need: 3, m: 'dearCards', i: 'mc', p: ['sky', 'lab'] },
    terms4: { name: 'Small Print', text: '4 cards in play that needed something', short: 'cards with a need', need: 4, m: 'reqCards', i: 'card', p: ['green'] },
    high: { name: 'Good Name', text: 'A rating of 29', short: 'rating', need: 29, m: 'tr', i: 'tr', p: ['heat', 'sky'] },
    warm5: { name: 'Lit the Stove', text: '5 temperature steps raised by you', short: 'steps raised', need: 5, m: 'mySteps', i: 'temp', p: ['heat'] },
    outer: { name: 'Far Traveller', text: '3 jovian tags in play', short: 'jovian tags', need: 3, m: 'jovTags', i: 'jovian', p: ['sky'] },
    // on the printed maps only
    leaf4: { name: 'Four Leaves', text: '4 plant tags in play', short: 'plant tags', need: 4, m: 'plantTags', i: 'plant', p: ['green'] },
    odd3: { name: 'Strange Buildings', text: '3 special tiles of yours', short: 'special tiles', need: 3, m: 'oddTiles', i: 'special', p: ['works', 'towns'] },
    moons3: { name: 'Three Moons', text: '3 outposts of yours', short: 'outposts', need: 3, m: 'outposts', i: 'outpost', need_box: 'x5', p: ['sky'] },
    town3: { name: 'Town Council', text: '3 city tags in play', short: 'city tags', need: 3, m: 'cityTags', i: 'city', p: ['towns'] }
  };
  var PRIZES = {
    plain: { name: 'No Label', text: 'Most cards without a tag, companies too', short: 'cards without a tag', m: 'plainCards', i: 'card' },
    bank: { name: 'Treasurer', text: 'Highest credit production', short: 'credit production', m: 'mcProd', i: 'mc' },
    bio: { name: 'Naturalist', text: 'Most plant, microbe and animal tags', short: 'living tags', m: 'bioTags', i: 'plant', p: ['green'] },
    leaf: { name: 'Seed Merchant', text: 'Highest plant production', short: 'plant production', m: 'plantProd', i: 'plant', p: ['green', 'towns'] },
    watt: { name: 'Electrician', text: 'Most power tags', short: 'power tags', m: 'powerTags', i: 'energy', p: ['heat'] },
    stone: { name: 'Stone Hand', text: 'Most building tags', short: 'building tags', m: 'buildTags', i: 'building', p: ['works'] },
    store: { name: 'Collector', text: 'Most things lying on cards', short: 'things on cards', m: 'cardRes', i: 'microbe', p: ['lab'] },
    mine: { name: 'Quarry Master', text: 'Most steel and titanium', short: 'steel + titanium', m: 'stStock', i: 'steel', p: ['works', 'sky'] },
    dry: { name: 'Dry Feet', text: 'Most tiles not beside an ocean', short: 'dry tiles', m: 'dryTiles', i: 'special', p: ['towns'] },
    plant: { name: 'Works Manager', text: 'Most steel and energy', short: 'steel + energy', m: 'steelEnergy', i: 'steel', p: ['works', 'heat'] },
    ear: { name: 'Letters Home', text: 'Most earth tags', short: 'earth tags', m: 'earthTags', i: 'earth', p: ['lab', 'heat'] },
    homes: { name: 'Landlord', text: 'Most outposts and cities', short: 'outposts + cities', m: 'homes', i: 'city', p: ['towns', 'sky'] },
    gardens: { name: 'Head Gardener', text: 'Most greeneries', short: 'greeneries', m: 'greens', i: 'greenery', p: ['green', 'towns'] },
    dear: { name: 'Big Spender', text: 'Most cards in play priced 20 or more, no events', short: 'dear cards', m: 'dearCards', i: 'mc', p: ['lab', 'sky'] },
    group: { name: 'One Neighbourhood', text: 'Most tiles of yours in one connected group', short: 'tiles in a group', m: 'bigGroup', i: 'claim', p: ['towns', 'green'] },
    autos: { name: 'Busy Builder', text: 'Most one-time projects in play', short: 'projects', m: 'autoCards', i: 'card', p: ['heat'] },
    land: { name: 'Landholder', text: 'Most tiles in play', short: 'tiles', m: 'tiles', i: 'special', p: ['towns', 'green'] },
    make: { name: 'Maker', text: 'Highest production in all, without credits', short: 'production', m: 'goodsProd', i: 'cycle', p: ['works', 'heat'] },
    cheap: { name: 'Bargain Hunter', text: 'Most cards in play priced 10 or less, no events', short: 'cheap cards', m: 'cheapCards', i: 'mc', p: ['lab', 'green'] },
    shore: { name: 'Shore Agent', text: 'Most tiles beside an ocean', short: 'shore tiles', m: 'seaTiles', i: 'ocean', p: ['green'] },
    odd: { name: 'Odd Corner', text: 'Most tiles beside a special tile', short: 'tiles beside special ones', m: 'byOdd', i: 'special', p: ['works'] },
    voice: { name: 'Loud Voice', text: 'Most parties led, plus influence', short: 'parties + influence', m: 'voice', i: 'council', need_box: 'x6' },
    terms: { name: 'Lawyer', text: 'Most cards in play that needed something', short: 'cards with a need', m: 'reqCards', i: 'card', p: ['green'] },
    events: { name: 'Showman', text: 'Most events played', short: 'events', m: 'eventCards', i: 'event', p: ['sky'] },
    far: { name: 'Two Post Offices', text: 'Most jovian and earth tags', short: 'jovian + earth tags', m: 'farTags', i: 'jovian', p: ['sky', 'lab'] },
    ships: { name: 'Admiral', text: 'Most space tags', short: 'space tags', m: 'spaceTags', i: 'space', p: ['sky'] },
    mix: { name: 'General Store', text: 'Most different kinds of resources', short: 'kinds of resources', m: 'resKinds', i: 'cube', p: ['lab', 'green'] },
    towns: { name: 'Mayor', text: 'Most cities', short: 'cities', m: 'cities', i: 'city', p: ['towns'] },
    heat: { name: 'Stoker', text: 'Most heat in stock', short: 'heat', m: 'heat', i: 'heat', p: ['heat'] },
    forge: { name: 'Hot Metal', text: 'Highest steel and heat production', short: 'steel + heat production', m: 'forgeProd', i: 'heat', p: ['works', 'heat'] },
    edge: { name: 'Edge Walker', text: 'Most tiles at the edge of the map', short: 'edge tiles', m: 'edgeTiles', i: 'special', p: ['towns'] },
    sci: { name: 'Scholar', text: 'Most science tags', short: 'science tags', m: 'sciTags', i: 'science', p: ['lab'] },
    hold: { name: 'Full Sleeve', text: 'Most cards in hand', short: 'cards in hand', m: 'hand', i: 'card', p: ['lab'] },
    rate: { name: 'Kind Heart', text: 'Highest rating', short: 'rating', m: 'tr', i: 'tr' },
    zoo: { name: 'Zoo Keeper', text: 'Most animals and microbes on cards', short: 'animals and microbes', m: 'lifeRes', i: 'animal', p: ['green'] },
    // on the printed maps only
    all: { name: 'Pile of Papers', text: 'Most cards played, events too', short: 'cards played', m: 'allCards', i: 'card', p: ['lab', 'green'] },
    stars: { name: 'Star Reader', text: 'Most science and space tags', short: 'science + space tags', m: 'starTags', i: 'science', p: ['lab', 'sky'] },
    alloy: { name: 'Two Furnaces', text: 'Highest steel and titanium production', short: 'metal production', m: 'metalProd', i: 'ti', p: ['works', 'sky'] }
  };
  [GOALS, PRIZES].forEach(function (L) { for (var k in L) L[k].k = k; });
  var pick = function (L, l) { return l.split(' ').map(function (k) { return L[k]; }); };
  var SETS = {
    c: { g: 'ear5 trio store3 dear3 envoy', p: 'mix all homes forge stars' }, d: { g: 'leaf4 warm sky4 ember herd', p: 'far group dry events alloy' },
    e: { g: 'odd3 moons3 pets metal sci4', p: 'edge ear leaf cheap towns' }, f: { g: 'three town3 coast leaf3 money', p: 'watt odd make zoo terms' }
  };
  for (var m in SETS) SETS[m] = { g: pick(GOALS, SETS[m].g), p: pick(PRIZES, SETS[m].p) };
  // the box of 70 tiles: all but the seven that belong to a printed map. Tiles of one row look alike: only one of a row is drawn (which ones the leaflet pairs is not public, this list is ours)
  var ONLY = ['store3', 'leaf4', 'odd3', 'moons3', 'town3', 'all', 'stars', 'alloy'], BOX = { g: Object.keys(GOALS).filter(function (k) { return ONLY.indexOf(k) < 0; }), p: Object.keys(PRIZES).filter(function (k) { return ONLY.indexOf(k) < 0; }) };
  var ALIKE = { g: ['volts warm warm5', 'money total round', 'ear5 three outer', 'life herd pets', 'table hand', 'greens leaf3'], p: ['bio zoo', 'mine plant', 'ear far', 'shore dry', 'leaf gardens', 'land group edge', 'make forge', 'homes towns', 'store mix', 'autos cheap'] };
  root.OH_MORE = { ROWS: ROWS, NAMES: NAMES, SETS: SETS, GOALS: GOALS, PRIZES: PRIZES, BOX: BOX, ALIKE: ALIKE };
  if (typeof module !== 'undefined') module.exports = root.OH_MORE;
})(typeof window !== 'undefined' ? window : globalThis);
