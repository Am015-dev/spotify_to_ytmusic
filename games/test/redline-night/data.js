/* Redline Rally data: drivers, tracks (waypoints in a 2000x1200 world; third number = corner speed limit), card rules. */
var COLS = [
  { id: 'crimson', hex: '#d83a3a' }, { id: 'azure', hex: '#2f7be0' }, { id: 'jade', hex: '#2ea86b' },
  { id: 'amber', hex: '#e8a824' }, { id: 'violet', hex: '#8a52d6' }, { id: 'graphite', hex: '#59626e' }
];
var DRIVERS = [
  { id: 'kit', name: 'Kit Marlow', tag: 'Smooth and patient' },
  { id: 'juno', name: 'Juno Vega', tag: 'Late on the brakes' },
  { id: 'dax', name: 'Dax Orrin', tag: 'Hates traffic' },
  { id: 'pia', name: 'Pia Rask', tag: 'Lives in the slipstream' },
  { id: 'oto', name: 'Oto Lind', tag: 'Cold engine, calm head' },
  { id: 'bex', name: 'Bex Hollis', tag: 'All gas, no fear' }
];
var TRACKDEFS = {   /* hidden = our own loops, kept for the tests and never on offer: only printed circuits (full) can be raced */
  sunline: {
    name: 'Sunline Speedway', blurb: 'Fast and flowing. Big straights, wide corners.', N: 48, hidden: true, laps: 1,
    pts: [[600, 1050], [1100, 1060], [1600, 1040], [1820, 930, 5], [1900, 700, 6], [1780, 480, 4], [1480, 400], [1250, 300, 5], [950, 180], [600, 170, 6], [320, 300, 4], [210, 560], [260, 820, 5], [250, 1000, 4]]
  },
  hairpin: {
    name: 'Hairpin Hill', blurb: 'Technical. Tight bends punish every point over.', N: 64, hidden: true, laps: 1,
    pts: [[500, 1040], [1000, 1060], [1450, 1030], [1750, 900, 4], [1800, 720, 3], [1500, 620, 2], [1100, 700], [900, 820], [650, 760, 3], [450, 640], [600, 480, 2], [1000, 420], [1400, 380], [1700, 260, 3], [1500, 140, 2], [900, 130], [400, 200], [220, 400, 3], [200, 700], [250, 900, 3]]
  }
};
TRACKDEFS.harbour = { name: 'Harbour Ring', blurb: 'Medium. One long straight, a tight chicane.', N: 56, hidden: true, laps: 1, pts: [[450, 1050], [1000, 1070], [1550, 1050], [1800, 900, 4], [1750, 650, 5], [1450, 560], [1250, 640, 3], [1050, 520, 3], [1300, 350], [1650, 230, 5], [1300, 120], [700, 140], [350, 260, 4], [200, 550], [260, 860, 5]] };
TRACKDEFS.practice = { name: 'Practice Loop', blurb: 'Short loop for learning.', N: 30, hidden: true, pts: [[500, 1000], [1000, 1010], [1500, 990], [1780, 850, 5], [1800, 500], [1500, 300, 4], [1000, 250], [500, 300], [250, 500], [250, 800]] };
/* The four full-length circuits (22 Dec). Lengths, laps and corner limits in racing order follow the published circuits; names and drawings are ours.
   legs = spaces between a rival line and its corner line, per corner. The corner lines and rival lines stand on the published spaces of all four
   (canyon 12 33 49 57, moor 15 30 37 43 48, riviera 12 20 27 39 47, lagoon 10 19 26; full-test.js holds them). behind = the grid stands behind the start line (positions below 0). */
TRACKDEFS.canyon = { land: 'hairpin', name: 'Red Canyon', blurb: 'Fast run, then two hairpins. The full race to start with.', N: 69, laps: 2, full: true, behind: true, legs: [10, 6, 6, 5],
  pts: [[1437, 119], [1689, 160], [1772, 406], [1786, 955, 7], [1349, 1080], [979, 937], [379, 1069], [154, 762, 3], [325, 615], [780, 775], [1234, 666], [1264, 455, 3], [1119, 366], [918, 455], [597, 388, 2], [608, 180], [959, 122]] };
TRACKDEFS.moor = { land: 'practice', name: 'Foxmoor Park', blurb: 'One very fast bend, then four corners in a row.', N: 63, laps: 2, full: true, behind: true, legs: [13, 9, 7, 6, 5],
  pts: [[403, 924], [825, 1075], [1208, 1006], [1779, 983, 10], [1818, 553], [1765, 270], [1445, 170], [1143, 303, 6], [845, 185], [688, 197], [678, 357, 5], [1159, 626, 4], [813, 876, 3], [450, 465], [380, 407], [225, 411], [158, 574], [254, 770]] };
TRACKDEFS.riviera = { land: 'sunline', wet: [860, 250, 1620, 480], bridge: [[4.4, 7.8]], name: 'Riviera Coast', blurb: 'A long straight and slow corners of every kind.', N: 60, laps: 2, full: true, behind: true, legs: [8, 5, 7, 6, 7],
  pts: [[962, 334], [1360, 89], [1882, 345, 5], [1858, 654], [1513, 542, 2], [1396, 679], [1626, 998, 4], [1478, 1117], [964, 967], [920, 680, 3], [754, 640], [535, 937], [400, 956, 4], [324, 880], [291, 646], [366, 495], [689, 411]] };
TRACKDEFS.lagoon = { land: 'harbour', name: 'Lagoon Straight', blurb: 'A huge straight, three slow corners, three laps.', N: 54, laps: 3, full: true, behind: true, legs: [8, 5, 6],
  pts: [[1315, 195], [1819, 178], [1818, 638, 5], [1625, 828], [1263, 950], [1063, 884, 2], [1103, 498], [856, 397, 3], [624, 829], [441, 954], [215, 855], [231, 459], [299, 115], [694, 147]] };
var HAND = 7, GEARS = 4, ENGINE0 = 6;
var COOL = { 1: 3, 2: 1, 3: 0, 4: 0 };   /* heat cards returned from hand to engine when you play in this gear */

/* Garage cards, sponsor cards and the two start cards. Card string = 'u:<id>'. Filled below (cardFull). */
var UPG = {};
/* Start cards of the basic race: every car shuffles these 3 into its deck (published: 0, 5 and one heat).
   zero = speed 0 (a safe brake card for corners), five = speed 5 (a burst), plus one heat card in the draw deck. They are not speed cards for a stress flip. */
UPG.zero = { sn: 'Brake', name: 'Brake card', sp: 0, cool: 0, lim: 0, stress: 0, start: 1, txt: 'Speed 0. A safe card for corners (starting upgrade).' };
UPG.five = { sn: 'Burst', name: 'Burst card', sp: 5, cool: 0, lim: 0, stress: 0, start: 1, txt: 'Speed 5. A big burst (starting upgrade).' };
var START_UPG = ['zero', 'five'], START_HEAT = 1;
/* Points per finishing place (published) */
var CHAMP_PTS = [9, 6, 4, 3, 2, 1];
/* ===== THE FULL RULES (22 Dec 2026): garage, weather, road signs, automated rivals, season. Sources and what is ours: rules-notes.md =====
   Card string = 'u:<id>'. Fields, all optional: sp speed; vals choose one speed; plus = '+' symbols, each flips the deck to a speed card; heat pay; scrap = top cards of the
   deck to the discard; cool; lim corner limits this turn; slip extra slipstream spaces; calm = stress cards to throw away; back = may return on top of the deck; dig = cards from the
   discard into the deck; now = may be played from the hand in the reaction step; gas = +1 speed per '+' used this turn; once = leaves the game when played; hot = it IS a heat card.
   adv = advanced set. All 48 kinds have the published function and numbers of the first printing (checked one by one, see rules-notes.md). */
var FAMILIES = { drive: 'Four-Wheel Drive', body: 'Body', brake: 'Brakes', cool: 'Cooling', rev: 'Revs', heat: 'Spare Heat', fuel: 'Race Fuel', pedal: 'Quick Pedal', spring: 'Suspension', tyre: 'Tyres', turbo: 'Turbo', wing: 'Wings' };
var FAMSHORT = { drive: '4 x 4', cool: 'Cooler', fuel: 'Fuel', pedal: 'Pedal', spring: 'Spring' };   /* under the picture on a card */
var GARAGE = [   /* 48 kinds, two copies of each = 96 cards: 1-17 regular (34), 18-48 advanced (62) */
  [1, 'drive', { sp: 4, plus: 1 }], [2, 'drive', { plus: 3 }], [3, 'drive', { plus: 1, cool: 3 }],
  [4, 'body', { sp: 3, calm: 2 }], [5, 'body', { sp: 5, calm: 1 }], [6, 'body', { sp: 1, calm: 3 }],
  [7, 'brake', { vals: [1, 2, 3, 4], heat: 1 }], [8, 'brake', { vals: [1, 3] }], [9, 'brake', { vals: [2, 4] }], [10, 'brake', { vals: [1, 5] }],
  [11, 'cool', { sp: 6, heat: 1, cool: 1 }], [12, 'cool', { sp: 1, cool: 2 }], [13, 'cool', { sp: 3, cool: 1 }],
  [14, 'rev', { sp: 1, slip: 2 }], [15, 'rev', { sp: 2, slip: 2 }], [16, 'rev', { sp: 3, slip: 2 }], [17, 'heat', { hot: 1 }],
  [18, 'body', { sp: 6, heat: 1, calm: 3 }], [19, 'body', { sp: 2, scrap: 2, calm: 1, cool: 1 }], [20, 'body', { sp: 2, calm: 1, slip: 1 }],
  [21, 'cool', { sp: 4, scrap: 2, cool: 1 }], [22, 'fuel', { sp: 2, dig: 2 }], [23, 'fuel', { plus: 1, dig: 2, cool: 1 }],
  [24, 'pedal', { sp: 1, now: 1, scrap: 1 }], [25, 'pedal', { sp: 2, now: 1, scrap: 2 }], [26, 'pedal', { sp: 3, now: 1, scrap: 3 }], [27, 'pedal', { sp: 4, now: 1, heat: 1, cool: 1 }], [28, 'pedal', { sp: 1, now: 1, scrap: 5, gas: 1 }],
  [29, 'rev', { plus: 1, slip: 3 }], [30, 'rev', { sp: 1, heat: 1, slip: 3 }], [31, 'rev', { vals: [1, 2], slip: 1 }],
  [32, 'spring', { sp: 2, back: 1, calm: 1 }], [33, 'spring', { sp: 2, back: 1, cool: 1 }], [34, 'spring', { sp: 4, back: 1 }], [35, 'spring', { sp: 1, back: 1, slip: 1 }],
  [36, 'tyre', { sp: 1, scrap: 2, lim: 1 }], [37, 'tyre', { sp: 2, scrap: 2, lim: 1 }], [38, 'tyre', { sp: 2, lim: -1, cool: 3 }], [39, 'tyre', { sp: 3, lim: -1, cool: 2 }], [40, 'tyre', { plus: 2, lim: 2 }], [41, 'tyre', { plus: 1, lim: 1, slip: 1, cool: 1 }],
  [42, 'turbo', { sp: 7, heat: 2, cool: 3 }], [43, 'turbo', { sp: 8, heat: 1, scrap: 6 }],
  [44, 'wing', { sp: 4, heat: 1, scrap: 2, lim: 2 }], [45, 'wing', { sp: 3, heat: 1, scrap: 2, lim: 2 }], [46, 'wing', { sp: 6, heat: 2, lim: 3 }],
  [47, 'drive', { plus: 1, gas: 1 }], [48, 'heat', { hot: 1 }]
];
var GARAGE_COPIES = 2, GARAGE_ROUNDS = 3, GARAGE_EXTRA = 3;   /* market = one card per driver + 3, three rounds */
/* Sponsor cards: 5 kinds, 7 of each = 35, one use only. Functions published, firms are ours. */
var SPONSOR = [['s1', 'Piston & Pine', 'rev', { sp: 1, slip: 2 }], ['s2', 'Gull Airfoils', 'wing', { sp: 3, lim: 1 }], ['s3', 'Stopwell Brakes', 'brake', { vals: [1, 2, 3, 4] }], ['s4', 'Frostline', 'cool', { sp: 4, cool: 2 }], ['s5', 'Bigbore Motors', 'turbo', { sp: 6 }]];
var SPONSOR_COPIES = 7;
/* the symbols, in the order a card shows them: [field, name, text on a tap (# = the number), must it be done?, short text on the card] */
var SYMBOLS = [
  ['plus', 'Flip', 'Flip your deck until a speed card shows. Add it. The number says how often.', 1, '+# speed card(s) from the deck.'], ['heat', 'Pay heat', 'Pay # heat.', 1, 'Pay # heat.'], ['scrap', 'Scrap', 'Top # card(s) of your deck go to your discard.', 1, 'Scrap #.'],
  ['lim', 'Corner limit', 'Corner limits change by # for you this turn.', 1, 'Corner limits #.'], ['once', 'One use', 'Leaves the race when played.', 1, 'One use.'],
  ['cool', 'Cool down', 'Up to # heat from your hand go back to your engine.', 0, 'Cool #.'], ['slip', 'Long slipstream', 'Your slipstream may go # further.', 0, 'Slipstream +#.'], ['calm', 'Calm down', 'Throw away up to # stress from your hand.', 0, 'Drop # stress.'],
  ['back', 'Come back', 'May go back on top of your deck after the turn.', 0, 'Comes back.'], ['dig', 'Salvage', 'Pick up to # cards from your discard. Shuffle them into your deck.', 0, 'Salvage #.'],
  ['now', 'Quick play', 'May also be played from your hand after you moved.', 0, 'Quick play.'], ['gas', 'Full gas', '+1 speed for every flip you made this turn. All or nothing.', 0, 'Full gas.']
];
function symText(k, n, long) { var y = SYMBOLS.filter(function (q) { return q[0] === k; })[0]; return y[long ? 2 : 4].replace('#', k === 'lim' && n > 0 ? '+' + n : n).replace('(s)', n === 1 ? '' : 's').replace('1 time more', 'once more'); }
function cardFull(id, name, fam, f, more) {
  var u = { id: id, sn: FAMSHORT[fam] || FAMILIES[fam], name: name, fam: fam, sp: 0, cool: 0, lim: 0, stress: 0, full: 1 }, k;
  for (k in f) u[k] = f[k]; for (k in more) u[k] = more[k];
  if (u.vals) u.sp = Math.max.apply(null, u.vals);   /* old readers show the highest value */
  var t = u.hot ? ['Works like any heat card. It starts in your deck.'] : [u.vals ? 'Speed ' + u.vals.join(', ').replace(/, (\d)$/, ' or $1') + '.' : u.sp ? 'Speed ' + u.sp + '.' : ''];
  if (!u.hot) SYMBOLS.forEach(function (y) { if (u[y[0]]) t.push(symText(y[0], u[y[0]])); });
  u.txt = t.join(' ').trim(); UPG[id] = u;
}
GARAGE.forEach(function (g) { cardFull('g' + g[0], FAMILIES[g[1]], g[1], g[2], { no: g[0], adv: g[0] > 17 ? 1 : 0 }); });
SPONSOR.forEach(function (q) { cardFull(q[0], q[1], q[2], q[3], { once: 1, spon: 1 }); });

/* Weather: 6 tokens, one per race. set = car setup before the race (eng = heat cards in the engine, x = stress cards, deck / disc = own heat moved there);
   zone = what it does in a sector that has the weather sign. All six setups and effects are published; names are ours. */
var WEATHERS = {
  snow: { name: 'Cold Snap', set: { eng: -1 }, zone: { cool: 1 }, txt: 'Everyone starts with 1 heat less.' },
  storm: { name: 'Downpour', set: { x: 1 }, zone: { slip: 2 }, txt: 'Everyone gets 1 extra stress card.' },
  rain: { name: 'Drizzle', set: { deck: 3 }, zone: { cool: 1 }, txt: '3 of your heat cards start in your deck.' },
  fog: { name: 'Fog', set: { eng: 1 }, zone: { noslip: 1 }, txt: 'Everyone starts with 1 heat more.' },
  cloud: { name: 'Overcast', set: { x: -1 }, zone: { nocool: 1 }, txt: 'Everyone has 1 stress card less.' },
  sun: { name: 'Blazing Sun', set: { disc: 3 }, zone: { slip: 2 }, txt: '3 of your heat cards start in your discard.' }
};
var ZONETXT = { cool: 'Cool 1 more here.', slip: 'Slipstream from here may go 2 further.', noslip: 'No slipstream may start here.', nocool: 'No cooling here.' };
/* Road signs: 12 tokens, one drawn per corner. corner = changes that corner; sector = all spaces from that corner to the next. Six kinds, two of each (published). */
var ROADS = {
  high: { name: 'Fresh Asphalt', lim: 1, txt: 'Corner limit 1 higher.' }, low: { name: 'Loose Gravel', lim: -1, txt: 'Corner limit 1 lower.' }, over: { name: 'Oil', over: 1, txt: 'Too fast here costs 1 heat more.' },
  slip: { name: 'Open Straight', sector: 1, slip: 1, txt: 'Slipstream from here may go 1 further.' }, boost: { name: 'Free Boost', sector: 1, boost: 1, txt: 'A boost here costs no heat.' }, sky: { name: 'Weather Zone', sector: 1, sky: 1, txt: 'The weather counts in this part.' }
};
var ROAD_COPIES = 2, STRESS_BOX = 37;   /* 37 stress cards in the box (published): when they are out, a spin gives none */

/* Automated rivals: one shared card a round. Row = [corner number 0-3, top speed] for the six car colours, in the order of COLS. All ten cards as published. */
var LEGEND_CARDS = [
  [[1, 13], [3, 18], [2, 15], [0, 11], [1, 14], [2, 16]], [[2, 17], [2, 16], [1, 12], [1, 13], [3, 19], [3, 18]],
  [[0, 11], [1, 14], [0, 10], [2, 15], [1, 13], [2, 17]], [[2, 15], [1, 12], [3, 18], [2, 17], [2, 16], [1, 14]],
  [[0, 10], [2, 17], [2, 16], [3, 19], [1, 12], [1, 13]], [[1, 14], [0, 10], [1, 13], [1, 12], [3, 18], [3, 19]],
  [[3, 18], [1, 13], [3, 19], [1, 14], [0, 11], [2, 15]], [[1, 12], [3, 19], [1, 14], [2, 16], [0, 10], [0, 11]],
  [[3, 19], [0, 11], [2, 17], [0, 10], [2, 15], [1, 12]], [[2, 16], [2, 15], [0, 11], [3, 18], [2, 17], [0, 10]]
];
var LEGEND_NAMES = ['Ash', 'Vale', 'Crest', 'Flint', 'Wren'], LEGEND_LINE = 6;   /* spaces from a rival line to its corner where a track does not say (short tracks: ours) */

/* The season. 10 events in three seasons of 3, 3 and 4 races; circuit, rule and set-up numbers of all ten as published, names and words ours.
   spon = sponsor cards each driver starts with, press = corners with the press (0 = first corner), fx = the special rule. */
var EVENTS = [
  { id: 'e1', season: 1, race: 1, track: 'moor', name: 'Grandstand Opening', spon: 2, press: [0], fx: { lap1: 3 }, txt: 'The first three cars to finish lap 1 get a sponsor card.' },
  { id: 'e2', season: 1, race: 2, track: 'canyon', name: 'Record Attempt', spon: 1, press: [1], fx: { fast: 15 }, txt: 'Every time you reach speed 15 you get a sponsor card.' },
  { id: 'e3', season: 1, race: 3, track: 'lagoon', name: 'Drivers on Strike', spon: 1, press: [2], fx: { laps: -1, win: 2 }, txt: 'One lap less. The winner gets 2 extra points.' },
  { id: 'e4', season: 2, race: 1, track: 'lagoon', name: 'Bigger Engines', spon: 2, press: [1], fx: { eng: 1 }, txt: 'Everyone has 1 heat more in the engine.' },
  { id: 'e5', season: 2, race: 2, track: 'moor', name: 'Full House', spon: 1, press: [2, 4], fx: { laps: 1, hand: 1 }, txt: 'One lap more, and everyone holds 8 cards instead of 7.' },
  { id: 'e6', season: 2, race: 3, track: 'riviera', name: 'A Word with the Jury', spon: 1, press: [2], fx: { podium: 1 }, txt: 'The first three each get 1 extra point.' },
  { id: 'e7', season: 3, race: 1, track: 'canyon', name: 'A New Main Sponsor', spon: 3, press: [0], fx: {}, txt: 'Everyone starts with 3 sponsor cards.' },
  { id: 'e8', season: 3, race: 2, track: 'moor', name: 'Live on the Radio', spon: 1, press: [1, 3], fx: { pass: 3 }, txt: 'Pass 3 cars in one turn: you get a sponsor card.' },
  { id: 'e9', season: 3, race: 3, track: 'riviera', name: 'Safety First', spon: 1, press: [3], fx: { eng: -2, x: -1, hand: -1 }, txt: '2 heat less, 1 stress card less, and a hand of 6.' },
  { id: 'e10', season: 3, race: 4, track: 'lagoon', name: 'The Final Show', spon: 0, press: [0], fx: { x: 1, out: 1 }, txt: '1 stress card more. Spin, and you are out of the race with 0 points.' }
];
function upgId(x) { return x && x.charAt(1) === ':' && x.charAt(0) === 'u' ? x.slice(2) : null; }
