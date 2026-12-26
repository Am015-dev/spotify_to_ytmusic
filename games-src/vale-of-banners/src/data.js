/* Vale of Banners: static data (node + page). Original names only. */
var VB = (typeof VB !== 'undefined') ? VB : {};
(function (V) {
  /* Nine estates, each a hexagon of 37 spaces, 7 rows (4,5,6,7,6,5,4). Letters = space colour: 4 keeps (one is the start keep), 3 mines, 6 lore,
     12 buildings, 6 pastures, 6 barges on every one. The die number printed on a space is the same on all nine. No. 1 is the first-game estate. */
  V.LAYOUTS = [
    ['PCCK', 'PPCKB', 'PPBKBB', 'SSSCSSS', 'BBMBBP', 'BMKBB', 'MKKB'],
    ['SBPC', 'PSBPB', 'PPPBKB', 'BBBBBKC', 'KKMKMS', 'BBMKS', 'CSSC'],
    ['PPPP', 'SSCSS', 'BMKKSB', 'BBKCKBB', 'BBKKBB', 'CPMMC', 'BPSB'],
    ['CPBS', 'PPBSS', 'BBBSCM', 'PPPKKMS', 'BCKBBB', 'BMBKK', 'SBKC'],
    ['PBBS', 'PPBMM', 'BCKSSS', 'BBPKCBB', 'KCPKSB', 'BPBCS', 'KKBM'],
    ['KKCS', 'KBBSB', 'PPMSBB', 'KBBCSBB', 'KBBMSB', 'KMPPS', 'CPPC'],
    ['KCCS', 'KPPPS', 'SMBBMP', 'SKBBBPB', 'BKBBPB', 'BSMKB', 'SCCK'],
    ['BBSB', 'SCKCB', 'BKMKKS', 'BPKMPKB', 'SPPPMB', 'BCPCS', 'BSBB'],
    ['BBCK', 'BBPPS', 'BBPPSS', 'CKKMSCK', 'SSKMBP', 'KBBBP', 'MCBB']];
  V.NUMS = [
    '6543', '21654', '543123', '6126541', '254312', '61256', '3413'];
  /* Market: every stall space takes one tile colour. The first 2 spaces are used by 2 players, the first 3 by 3, all 4 by 4. */
  V.STALLS = { 1: ['bld', 'ship', 'know', 'pas'], 2: ['know', 'castle', 'bld', 'bld'], 3: ['pas', 'bld', 'ship', 'know'],
    4: ['ship', 'bld', 'pas', 'mine'], 5: ['mine', 'know', 'bld', 'bld'], 6: ['bld', 'pas', 'castle', 'ship'] };
  V.COL = { C: 'castle', M: 'mine', K: 'know', B: 'bld', P: 'pas', S: 'ship' };
  V.COLNAME = { castle: 'Keep', mine: 'Mine', know: 'Lore', bld: 'Building', pas: 'Pasture', ship: 'Barge' };
  V.COLHEX = { castle: '#2f5d3a', mine: '#7b7f86', know: '#e3c64a', bld: '#c9a273', pas: '#8fbf5a', ship: '#4f86c6' };
  V.REGION_PTS = [0, 1, 3, 6, 10, 15, 21, 28, 36];
  V.CRATES = 7;   /* crates of each of the six goods */
  V.FRUITBONUS = 4;   /* bonus tiles of each fruit */
  V.PHASE_BONUS = [10, 8, 6, 4, 2];
  V.COLOUR_BONUS = { 2: [5, 2], 3: [6, 3, 0], 4: [7, 4, 0, 0] };
  V.PHASES = ['Spring', 'Summer', 'Harvest', 'Autumn', 'Frost'];
  V.ANIMALS = { sheep: 'Sheep', goat: 'Goats', pig: 'Pigs', goose: 'Geese' };
  V.GOODS = ['', 'Wool', 'Cheese', 'Honey', 'Cider', 'Linen', 'Salt'];
  V.BLD = {
    hall:  { name: 'Moot Hall',      text: 'Place one more tile from your storage at once, on any free space of its colour next to your land (any number).' },
    carp:  { name: 'Joiner',         text: 'Take any Building tile from a market stall into your storage.' },
    chapel:{ name: 'Chapel',         text: 'Take a Keep, Mine or Lore tile from a market stall into your storage.' },
    mkt:   { name: 'Fair',           text: 'Take a Barge or Pasture tile from a market stall into your storage.' },
    inn:   { name: 'Inn',            text: 'Take 4 workers.' },
    mint:  { name: 'Mint',           text: 'Take 2 silver.' },
    tower: { name: 'Beacon',         text: 'Score 4 points.' },
    store: { name: 'Granary',        text: 'Sell one kind of your goods at once, whatever the dice show.' }
  };
  V.BLDKEYS = ['hall', 'carp', 'chapel', 'mkt', 'inn', 'mint', 'tower', 'store'];
  /* 26 Lore tiles, one of each: effects and numbers as published, names and words ours. e = effect key read by the engine. */
  V.KNOW = [
    { id: 'k1',  name: 'Charter of Guilds', e: 'dupBld',   text: 'You may build the same kind of Building more than once in one outline.' },
    { id: 'k2',  name: "Delver's Lamp",     e: 'mineWk',   text: 'At the end of each season, each of your Mines also gives 1 worker.' },
    { id: 'k3',  name: "Merchant's Ledger", e: 'saleSil',  text: 'Each time you sell goods, take 2 silver instead of 1.' },
    { id: 'k4',  name: "Dockhand's Pact",   e: 'saleWk',   text: 'Each time you sell goods, also take 1 worker.' },
    { id: 'k5',  name: 'Twin Moorings',     e: 'ship2',    text: 'When you build a Barge, load the goods of two neighbouring stalls. Stalls 6 and 1 are neighbours.' },
    { id: 'k6',  name: 'Market Pass',       e: 'buyAny',   text: 'Your silver buys at all six stalls too, not only in the back lane. Still one tile a turn for 2 silver.' },
    { id: 'k7',  name: "Shepherd's Psalter",e: 'pasVP',    text: 'When you build a Pasture, every animal tile that scores gives 1 more point.' },
    { id: 'k8',  name: 'Steady Hands',      e: 'wk2',      text: 'Each worker changes a die by up to 2.' },
    { id: 'k9',  name: "Mason's Rule",      e: 'place:bld',  text: 'Building a Building: change the die by 1 for free.' },
    { id: 'k10', name: "Ferryman's Rule",   e: 'place:ship', text: 'Building a Barge or Pasture: change the die by 1 for free.' },
    { id: 'k11', name: "Warden's Rule",     e: 'place:castle', text: 'Building a Keep, Mine or Lore tile: change the die by 1 for free.' },
    { id: 'k12', name: "Carter's Rule",     e: 'take1',    text: 'Taking a tile from a stall: change the die by 1 for free.' },
    { id: 'k13', name: 'Purse Strings',     e: 'wkSil',    text: 'When you hire workers with a die, also take 1 silver.' },
    { id: 'k14', name: "Drover's Almanac",  e: 'wk4',      text: 'When you hire workers with a die, take 4 instead of 2.' },
    { id: 'k15', name: 'Sample Chest',      e: 'end:kinds',  text: 'Game end: 3 points per kind of goods you sold.' },
    { id: 'k16', name: 'Roll of the Granaries', e: 'end:store',  text: 'Game end: 4 points per Granary on your estate.' },
    { id: 'k17', name: 'Roll of the Beacons',   e: 'end:tower',  text: 'Game end: 4 points per Beacon on your estate.' },
    { id: 'k18', name: 'Roll of the Joiners',   e: 'end:carp',   text: 'Game end: 4 points per Joiner on your estate.' },
    { id: 'k19', name: 'Roll of the Bells',     e: 'end:chapel', text: 'Game end: 4 points per Chapel on your estate.' },
    { id: 'k20', name: 'Roll of the Fair',      e: 'end:mkt',    text: 'Game end: 4 points per Fair on your estate.' },
    { id: 'k21', name: 'Roll of the Drovers',   e: 'end:inn',    text: 'Game end: 4 points per Inn on your estate.' },
    { id: 'k22', name: 'Roll of the Counters',  e: 'end:mint',   text: 'Game end: 4 points per Mint on your estate.' },
    { id: 'k23', name: 'Roll of the Moot',      e: 'end:hall',   text: 'Game end: 4 points per Moot Hall on your estate.' },
    { id: 'k24', name: 'Bestiary',          e: 'end:beast',  text: 'Game end: 4 points per kind of animal on your estate.' },
    { id: 'k25', name: 'Tradebook',         e: 'end:sold',   text: 'Game end: 1 point per crate you sold.' },
    { id: 'k26', name: 'Roll of Colours',   e: 'end:colour', text: 'Game end: 2 points per colour bonus you won, first or second.' }
  ];
  V.PLACERULE = { bld: 'place:bld', ship: 'place:ship', pas: 'place:ship', castle: 'place:castle', mine: 'place:castle', know: 'place:castle' };
  V.KNOWBY = {}; V.KNOW.forEach(function (k) { V.KNOWBY[k.id] = k; });
  V.KEEP = { name: 'Keep', text: 'Take one extra action at once, as if you had a die showing any number you like.' };
  V.MINE = { name: 'Mine', text: 'At the end of every season, take 1 silver.' };
  V.SHIP = { name: 'Barge', text: 'Take all goods from one market stall, and move 1 step up the banner track.' };
  V.PAS = { name: 'Pasture', text: 'Score the animals of this kind in this meadow (this tile included).' };
  /* Tile pool: the published mix of 164 hexagon tiles. 26 barges, 12 mines, 16 keeps, 26 lore, 28 pastures (7 per kind), 56 buildings (7 per kind).
     40 of them have a black back (b:true) and are only dealt to the back lane: 6 barges, 2 mines, 2 keeps, 6 lore, 8 pastures, 16 buildings.
     The six stalls are filled from the other 124, by colour: 40 buildings, 20 barges, 20 pastures, 20 lore, 14 keeps, 10 mines. Four players use up
     every one of them (4 keeps are the start keeps). pub:false = how many animals each pasture tile shows: ours so far. */
  V.OURS = ['PASNUMS'];
  V.BLACKKNOW = ['k7', 'k12', 'k14', 'k15', 'k24', 'k25'];   /* published: the lore tiles sold only from the back lane */
  V.PASNUMS = [2, 2, 3, 3, 3, 4, 4];   /* animals on the 7 tiles of each kind; the first and last are black-backed */
  V.pool = function () {
    var t = [], id = 0, i;
    function add(o, black) { o.id = 't' + (id++); if (black) o.b = true; t.push(o); }
    for (i = 0; i < 16; i++) add({ t: 'castle' }, i < 2);
    for (i = 0; i < 12; i++) add({ t: 'mine' }, i < 2);
    V.KNOW.forEach(function (kn) { add({ t: 'know', k: kn.id }, V.BLACKKNOW.indexOf(kn.id) >= 0); });
    V.BLDKEYS.forEach(function (b) { for (i = 0; i < 7; i++) add({ t: 'bld', k: b }, i < 2); });
    Object.keys(V.ANIMALS).forEach(function (a) { V.PASNUMS.forEach(function (n, j) { add({ t: 'pas', k: a, n: n }, j === 0 || j === 6); }); });
    for (i = 0; i < 26; i++) add({ t: 'ship' }, i < 6);
    return t;
  };
  V.tileName = function (x) {
    if (!x) return '';
    if (x.t === 'bld') return (V.BLD[x.k] || V.BOXBLD[x.k]).name;
    if (x.t === 'dbl') return V.FRUIT[x.a] + ' and ' + V.FRUIT[x.b].toLowerCase(); if (x.t === 'way') return V.WAY.name; if (x.t === 'wild') return 'Turned tile'; if (x.k === 'flock') return V.SWANS.name;
    if (x.t === 'know') return 'Lore: ' + V.KNOWBY[x.k].name;
    if (x.t === 'pas') return x.n + ' ' + V.ANIMALS[x.k];
    return { castle: 'Keep', mine: 'Mine', ship: 'Barge' }[x.t];
  };
  V.tileText = function (x) {
    if (!x) return '';
    if (x.t === 'dbl') return 'Two trees for your terraces. They fill two places in storage.'; if (x.t === 'way') return V.WAY.text; if (x.t === 'wild') return 'Goes on any colour. It fills the space and does nothing else.'; if (x.k === 'flock') return V.SWANS.text;
    if (x.t === 'bld') return (V.BLD[x.k] || V.BOXBLD[x.k]).text + ' A quarter may not hold two of the same Building.';
    if (x.t === 'know') return V.KNOWBY[x.k].text;
    if (x.t === 'pas') return V.PAS.text;
    return { castle: V.KEEP.text, mine: V.MINE.text, ship: V.SHIP.text }[x.t];
  };
  /* asset stem for a tile picture */
  V.tileStem = function (x) {
    if (!x) return '';
    if (x.t === 'dbl') return 'fruit-' + x.a; if (x.t === 'way') return 'tile-way'; if (x.t === 'wild') return 'tile-back';
    if (x.t === 'bld') return 'tile-bld-' + x.k + '-v2';
    if (x.t === 'know') return 'tile-know-' + x.k;
    if (x.t === 'pas') return 'tile-pas-' + x.k + '-' + x.n;
    return 'tile-' + ({ castle: 'keep', mine: 'mine', ship: 'barge' }[x.t]) + '-v2';
  };
  V.CAST = {
    you:   { name: 'You' },
    wren:  { name: 'Wren', title: 'the young steward' },
    odo:   { name: 'Old Odo', title: 'the reeve' },
    cass:  { name: 'Cass Ferrow', title: 'the barge-mistress' },
    hask:  { name: 'Lord Haskel', title: 'the castle-builder' },
    marla: { name: 'Marla Venn', title: 'the shepherd queen' },
    ivo:   { name: 'Ivo Grath', title: 'the silver baron' }
  };
  V.SEATCOL = ['#c0392b', '#2e6fb8', '#d9a21b', '#6b3fa0'];
  V.SEATNAME = ['Crimson', 'Azure', 'Saffron', 'Violet'];
})(VB);
if (typeof module !== 'undefined') module.exports = VB;
