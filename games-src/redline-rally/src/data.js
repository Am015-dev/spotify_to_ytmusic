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
var TRACKDEFS = {
  sunline: {
    name: 'Sunline Speedway', blurb: 'Fast and flowing. Big straights, wide corners.', N: 48,
    pts: [[600, 1050], [1100, 1060], [1600, 1040], [1820, 930, 5], [1900, 700, 6], [1780, 480, 4], [1480, 400], [1250, 300, 5], [950, 180], [600, 170, 6], [320, 300, 4], [210, 560], [260, 820, 5], [250, 1000, 4]]
  },
  hairpin: {
    name: 'Hairpin Hill', blurb: 'Technical. Tight bends punish every point over.', N: 64,
    pts: [[500, 1040], [1000, 1060], [1450, 1030], [1750, 900, 4], [1800, 720, 3], [1500, 620, 2], [1100, 700], [900, 820], [650, 760, 3], [450, 640], [600, 480, 2], [1000, 420], [1400, 380], [1700, 260, 3], [1500, 140, 2], [900, 130], [400, 200], [220, 400, 3], [200, 700], [250, 900, 3]]
  }
};
TRACKDEFS.harbour = { name: 'Harbour Ring', blurb: 'Medium. One long straight, a tight chicane.', N: 56, pts: [[450, 1050], [1000, 1070], [1550, 1050], [1800, 900, 4], [1750, 650, 5], [1450, 560], [1250, 640, 3], [1050, 520, 3], [1300, 350], [1650, 230, 5], [1300, 120], [700, 140], [350, 260, 4], [200, 550], [260, 860, 5]] };
TRACKDEFS.practice = { name: 'Practice Loop', blurb: 'Short loop for learning.', N: 30, hidden: true, pts: [[500, 1000], [1000, 1010], [1500, 990], [1780, 850, 5], [1800, 500], [1500, 300, 4], [1000, 250], [500, 300], [250, 500], [250, 800]] };
/* The four full-length circuits (22 Dec). Lengths, laps and corner limits in racing order follow the published circuits; names and drawings are ours.
   legs = spaces between a rival line and its corner line, per corner. pub: 'all' = corner spacing published too (counted, 12+21+16+8+12 = 69);
   'limits' = length, laps and limits published, the spacing between corners is ours. behind = the grid stands behind the start line (positions below 0). */
TRACKDEFS.canyon = { name: 'Red Canyon', blurb: 'Fast run, then two hairpins. The full race to start with.', N: 69, laps: 2, full: true, behind: true, legs: [10, 6, 6, 5], pub: 'all',
  pts: [[1437, 119], [1689, 160], [1772, 406], [1786, 955, 7], [1349, 1080], [979, 937], [379, 1069], [154, 762, 3], [325, 615], [780, 775], [1234, 666], [1264, 455, 3], [1119, 366], [918, 455], [597, 388, 2], [608, 180], [959, 122]] };
TRACKDEFS.moor = { name: 'Foxmoor Park', blurb: 'One very fast bend, then four corners in a row.', N: 63, laps: 2, full: true, behind: true, legs: [6, 6, 5, 5, 5], pub: 'limits',
  pts: [[343, 863], [870, 1059], [1197, 1010], [1781, 1009, 10], [1862, 294], [1623, 131], [1054, 212], [791, 218], [747, 377, 6], [1146, 627, 5], [801, 858, 4], [489, 476, 3], [384, 336], [263, 333], [159, 450], [241, 639]] };
TRACKDEFS.riviera = { name: 'Riviera Coast', blurb: 'A long straight and slow corners of every kind.', N: 60, laps: 2, full: true, behind: true, legs: [6, 6, 6, 6, 6], pub: 'limits',
  pts: [[318, 448], [692, 417], [1474, 112], [1862, 310, 5], [1826, 615], [1554, 611, 2], [1497, 739], [1652, 989], [1324, 1093, 4], [989, 900], [950, 708, 3], [767, 635], [530, 963], [392, 973, 4], [342, 903], [267, 639]] };
TRACKDEFS.lagoon = { name: 'Lagoon Straight', blurb: 'A huge straight, three slow corners, three laps.', N: 54, laps: 3, full: true, behind: true, legs: [6, 6, 5], pub: 'limits',
  pts: [[264, 473], [314, 129], [697, 167], [1142, 254], [1804, 186], [1867, 667], [1663, 1003, 5], [1243, 1018], [1005, 915, 2], [1106, 596], [916, 511, 3], [613, 807], [445, 980], [237, 836]] };
var HAND = 7, GEARS = 4, ENGINE0 = 6;
var COOL = { 1: 3, 2: 1, 3: 0, 4: 0 };   /* heat cards returned from hand to engine when you play in this gear */

/* Upgrade cards (optional "Upgrades" mode): drafted before the race, shuffled into your deck, played like a speed card. Card string = 'u:<id>'.
   sp = speed it adds, cool = extra heat cards returned from hand to engine when played, lim = corner limits raised this move, stress = stress cards added to your discard. */
var UPG = {
  coolant: { sn: 'Cool', name: 'Coolant Line', sp: 1, cool: 2, lim: 0, stress: 0, txt: 'Speed 1. Cools 2 more heat.' },
  pit: { sn: 'Pit', name: 'Pit Crew', sp: 0, cool: 3, lim: 0, stress: 0, txt: 'Speed 0. Cools 3 heat.' },
  grip: { sn: 'Grip', name: 'Grip Tyres', sp: 2, cool: 0, lim: 1, stress: 0, txt: 'Speed 2. Corner limits +1 this move.' },
  brakes: { sn: 'Brakes', name: 'Big Brakes', sp: 1, cool: 0, lim: 2, stress: 0, txt: 'Speed 1. Corner limits +2 this move.' },
  rocket: { sn: 'Rocket', name: 'Rocket Pack', sp: 5, cool: 0, lim: 0, stress: 1, txt: 'Speed 5. Adds a stress card to your discard.' },
  tuned: { sn: 'Tuned', name: 'Tuned Engine', sp: 3, cool: 1, lim: 0, stress: 0, txt: 'Speed 3. Cools 1 heat.' }
};
/* Starting upgrades (rulebook: every car shuffles 3 starting upgrade cards into its deck). The booklet gives no values: HOUSE VALUES here.
   zero = speed 0 (a safe brake card for corners), five = speed 5 (a burst), plus one heat card in the draw deck. They are not speed cards for a stress flip. */
UPG.zero = { sn: 'Brake', name: 'Brake card', sp: 0, cool: 0, lim: 0, stress: 0, start: 1, txt: 'Speed 0. A safe card for corners (starting upgrade).' };
UPG.five = { sn: 'Burst', name: 'Burst card', sp: 5, cool: 0, lim: 0, stress: 0, start: 1, txt: 'Speed 5. A big burst (starting upgrade).' };
var START_UPG = ['zero', 'five'], START_HEAT = 1;
/* Weather (optional module, HOUSE RULES, own design): one condition for the whole race. */
var WEATHER = {
  dry: { name: 'Dry', txt: 'Normal grip.', cl: 0, slip: 2, eng: 0 },
  rain: { name: 'Rain', txt: 'Wet road: corner limits 1 lower (never below 2).', cl: -1, slip: 2, eng: 0 },
  heat: { name: 'Heatwave', txt: 'Hot engines: every car starts with 1 heat card already in its discard.', cl: 0, slip: 2, eng: -1 },
  wind: { name: 'Tailwind', txt: 'Slipstream carries you 3 spaces instead of 2.', cl: 0, slip: 3, eng: 0 }
};
var WX_IDS = ['dry', 'rain', 'heat', 'wind'];
/* Championship (HOUSE VALUES): points per finishing place, tracks in order */
var CHAMP_PTS = [9, 6, 4, 3, 2, 1], CHAMP_TRACKS = ['sunline', 'hairpin', 'harbour'];
var UPG_IDS = ['coolant', 'pit', 'grip', 'brakes', 'rocket', 'tuned'], DRAFT_PICKS = 3, UPG_COPIES = 4;
/* ===== THE FULL RULES (22 Dec 2026): garage, weather, road signs, automated rivals, season. Sources and what is ours: rules-notes.md =====
   Card string = 'u:<id>'. Fields, all optional: sp speed; vals choose one speed; plus = '+' symbols, each flips the deck to a speed card; heat pay; scrap = top cards of the
   deck to the discard; cool; lim corner limits this turn; slip extra slipstream spaces; calm = stress cards to throw away; back = may return on top of the deck; dig = cards from the
   discard into the deck; now = may be played from the hand in the reaction step; gas = +1 speed per '+' used this turn; once = leaves the game when played; hot = it IS a heat card.
   adv = advanced set. pub: 1 = function and numbers read on public pages, 0 = ours, made in the same kind and strength because the card could not be read. */
var FAMILIES = { drive: 'Four-Wheel Drive', body: 'Body', brake: 'Brakes', cool: 'Cooling', rev: 'Revs', heat: 'Spare Heat', fuel: 'Race Fuel', pedal: 'Quick Pedal', spring: 'Suspension', tyre: 'Tyres', turbo: 'Turbo', wing: 'Wings' };
var GARAGE = [   /* 48 kinds, two copies of each = 96 cards: 1-17 regular (34), 18-48 advanced (62) */
  [1, 'drive', { sp: 4, plus: 1 }], [2, 'drive', { plus: 3 }], [3, 'drive', { plus: 1, cool: 3 }],
  [4, 'body', { sp: 3, calm: 2 }], [5, 'body', { sp: 5, calm: 1 }], [6, 'body', { sp: 1, calm: 3 }, 0],
  [7, 'brake', { vals: [1, 2, 3, 4], heat: 1 }], [8, 'brake', { vals: [1, 3] }], [9, 'brake', { vals: [2, 4] }], [10, 'brake', { vals: [1, 5] }],
  [11, 'cool', { sp: 6, heat: 1, cool: 1 }], [12, 'cool', { sp: 1, cool: 2 }], [13, 'cool', { sp: 3, cool: 1 }],
  [14, 'rev', { sp: 1, slip: 2 }], [15, 'rev', { sp: 2, slip: 1 }, 0], [16, 'rev', { sp: 3, slip: 1 }, 0], [17, 'heat', { hot: 1 }],
  [18, 'body', { sp: 6, heat: 1, calm: 3 }], [19, 'body', { sp: 2, scrap: 2, calm: 1, cool: 1 }], [20, 'body', { sp: 2, calm: 1, slip: 1 }],
  [21, 'cool', { sp: 4, scrap: 2, cool: 1 }], [22, 'fuel', { sp: 2, dig: 2 }], [23, 'fuel', { plus: 1, dig: 2, cool: 1 }],
  [24, 'pedal', { sp: 1, now: 1, scrap: 1 }], [25, 'pedal', { sp: 2, now: 1, scrap: 2 }], [26, 'pedal', { sp: 3, now: 1, scrap: 3 }], [27, 'pedal', { sp: 4, now: 1, heat: 1, cool: 1 }], [28, 'pedal', { sp: 1, now: 1, scrap: 5, gas: 1 }],
  [29, 'rev', { plus: 1, slip: 1 }, 0], [30, 'rev', { sp: 1, heat: 1, slip: 3 }], [31, 'rev', { vals: [1, 2], slip: 1 }],
  [32, 'spring', { sp: 3, back: 1, scrap: 1 }, 0], [33, 'spring', { sp: 2, back: 1, cool: 1 }], [34, 'spring', { sp: 4, back: 1 }], [35, 'spring', { sp: 1, back: 1, slip: 1 }],
  [36, 'tyre', { sp: 1, scrap: 2, lim: 1 }], [37, 'tyre', { sp: 2, scrap: 2, lim: 1 }], [38, 'tyre', { sp: 2, lim: -1, cool: 3 }], [39, 'tyre', { sp: 3, lim: -1, cool: 2 }], [40, 'tyre', { plus: 2, lim: 2 }], [41, 'tyre', { sp: 4, lim: -1, cool: 1 }, 0],
  [42, 'turbo', { sp: 7, heat: 2, cool: 3 }], [43, 'turbo', { sp: 8, heat: 1, scrap: 6 }],
  [44, 'wing', { sp: 4, heat: 1, scrap: 2, lim: 2 }], [45, 'wing', { sp: 3, heat: 1, scrap: 2, lim: 2 }], [46, 'wing', { sp: 6, heat: 2, lim: 3 }],
  [47, 'drive', { plus: 1, gas: 1 }], [48, 'drive', { plus: 2, scrap: 1 }, 0]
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
function symText(k, n, long) { var y = SYMBOLS.filter(function (q) { return q[0] === k; })[0]; return y[long ? 2 : 4].replace('#', k === 'lim' && n > 0 ? '+' + n : n).replace('(s)', n === 1 ? '' : 's'); }
function cardFull(id, name, fam, f, more) {
  var u = { id: id, sn: FAMILIES[fam], name: name, fam: fam, sp: 0, cool: 0, lim: 0, stress: 0, full: 1, pub: 1 }, k;
  for (k in f) u[k] = f[k]; for (k in more) u[k] = more[k];
  if (u.vals) u.sp = Math.max.apply(null, u.vals);   /* old readers show the highest value */
  var t = u.hot ? ['Works like any heat card. It starts in your deck.'] : [u.vals ? 'Speed ' + u.vals.join(', ').replace(/, (\d)$/, ' or $1') + '.' : u.sp ? 'Speed ' + u.sp + '.' : ''];
  if (!u.hot) SYMBOLS.forEach(function (y) { if (u[y[0]]) t.push(symText(y[0], u[y[0]])); });
  u.txt = t.join(' ').trim(); UPG[id] = u;
}
GARAGE.forEach(function (g) { cardFull('g' + g[0], FAMILIES[g[1]], g[1], g[2], { no: g[0], adv: g[0] > 17 ? 1 : 0, pub: g[3] === 0 ? 0 : 1 }); });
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
/* Road signs: 12 tokens, one drawn per corner. corner = changes that corner; sector = all spaces from that corner to the next.
   The six kinds are published; how many of each is not, so two of each is ours. */
var ROADS = {
  high: { name: 'Fresh Asphalt', lim: 1, txt: 'Corner limit 1 higher.' }, low: { name: 'Loose Gravel', lim: -1, txt: 'Corner limit 1 lower.' }, over: { name: 'Oil', over: 1, txt: 'Too fast here costs 1 heat more.' },
  slip: { name: 'Open Straight', sector: 1, slip: 1, txt: 'Slipstream from here may go 1 further.' }, boost: { name: 'Free Boost', sector: 1, boost: 1, txt: 'A boost here costs no heat.' }, sky: { name: 'Weather Zone', sector: 1, sky: 1, txt: 'The weather counts in this part.' }
};
var ROAD_COPIES = 2, STRESS_BOX = 37;   /* 37 stress cards in the box (published): when they are out, a spin gives none */

/* Automated rivals: one shared card a round. Row = [corner number 0-3, top speed] for the six car colours, in the order of COLS.
   Rows 1 and 2 are published examples; the other 8 are ours: the same two number rows, dealt round the colours so every colour gets a fair share. */
var LEGEND_CARDS = [
  [[2, 16], [2, 15], [0, 11], [3, 18], [2, 17], [0, 10]], [[1, 13], [3, 18], [2, 15], [0, 11], [1, 14], [2, 16]],
  [[0, 10], [2, 16], [2, 15], [0, 11], [3, 18], [2, 17]], [[2, 16], [1, 13], [3, 18], [2, 15], [0, 11], [1, 14]],
  [[2, 17], [0, 10], [2, 16], [2, 15], [0, 11], [3, 18]], [[1, 14], [2, 16], [1, 13], [3, 18], [2, 15], [0, 11]],
  [[3, 18], [2, 17], [0, 10], [2, 16], [2, 15], [0, 11]], [[0, 11], [1, 14], [2, 16], [1, 13], [3, 18], [2, 15]],
  [[0, 11], [3, 18], [2, 17], [0, 10], [2, 16], [2, 15]], [[2, 15], [0, 11], [1, 14], [2, 16], [1, 13], [3, 18]]
];
var LEGEND_NAMES = ['Ash', 'Vale', 'Crest', 'Flint', 'Wren'], LEGEND_LINE = 6;   /* spaces from a rival line to its corner where a track does not say (short tracks: ours) */

/* The season. 10 events in three seasons of 3, 3 and 4 races; season, race, circuit order published.
   spon = sponsor cards each driver starts with, press = corners with the press (0 = first corner), fx = the special rule.
   pub: 2 = rule and setup published, 1 = rule published (its setup numbers are ours), 0 = rule ours. */
var EVENTS = [
  { id: 'e1', season: 1, race: 1, track: 'moor', name: 'Grandstand Opening', spon: 2, press: [0], fx: { lap1: 3 }, pub: 2, txt: 'The first three cars to finish lap 1 get a sponsor card.' },
  { id: 'e2', season: 1, race: 2, track: 'canyon', name: 'Record Attempt', spon: 1, press: [3], fx: { fast: 15 }, pub: 0, txt: 'The first car to reach speed 15 in one turn gets 2 sponsor cards.' },
  { id: 'e3', season: 1, race: 3, track: 'lagoon', name: 'Drivers on Strike', spon: 1, press: [1], fx: { laps: -1, win: 2 }, pub: 1, txt: 'One lap less. The winner gets 2 extra points.' },
  { id: 'e4', season: 2, race: 1, track: 'lagoon', name: 'Bigger Engines', spon: 1, press: [2], fx: { eng: 1 }, pub: 1, txt: 'Everyone has 1 heat more in the engine.' },
  { id: 'e5', season: 2, race: 2, track: 'moor', name: 'Press Day', spon: 1, press: [1, 4], fx: {}, pub: 0, txt: 'The press waits at two corners.' },
  { id: 'e6', season: 2, race: 3, track: 'riviera', name: 'Long Night in the Garage', spon: 1, press: [2], fx: { picks: 2 }, pub: 0, txt: 'Everyone picks 2 garage cards before this race.' },
  { id: 'e7', season: 3, race: 1, track: 'canyon', name: 'A New Main Sponsor', spon: 3, press: [0], fx: {}, pub: 1, txt: 'Everyone starts with 3 sponsor cards.' },
  { id: 'e8', season: 3, race: 2, track: 'moor', name: 'Live on the Radio', spon: 1, press: [3], fx: { hand: 1 }, pub: 0, txt: 'Everyone holds 8 cards instead of 7.' },
  { id: 'e9', season: 3, race: 3, track: 'riviera', name: 'Safety First', spon: 1, press: [1], fx: { eng: -2, x: -1, hand: -1 }, pub: 1, txt: '2 heat less, 1 stress card less, and a hand of 6.' },
  { id: 'e10', season: 3, race: 4, track: 'lagoon', name: 'The Final Show', spon: 2, press: [0], fx: { laplead: 1 }, pub: 0, txt: 'The first car to finish each lap but the last gets a sponsor card.' }
];
function upgId(x) { return x && x.charAt(1) === ':' && x.charAt(0) === 'u' ? x.slice(2) : null; }
