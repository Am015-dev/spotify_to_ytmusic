/* The added boxes: 1 rain, 2 tunnels, 3 gravel, 4 rivals. Sources and what is ours: EXPANSIONS.md, box 4 EXPANSION-RULES.md. Loaded after data.js, before track.js; without this file the base game is whole.
   exp = the box a thing belongs to. A race uses it only when the box is in o.exp (engine.js G.exp).
   Circuit keys: cor = [corner index, limit] (the drawing has no say in it), legs as in data.js, eng / x = heat / stress per car if not 6 / 3, chic = pairs of places in the corner list that are one chicane,
   flood / tunnel / over = [first, last] space, gravel.both = both lanes, gravel.out = the outside lane only, aggr = {space: arrows for automated rivals}. */
COLS.push({ id: 'tangerine', hex: '#f2742c' }, { id: 'orchid', hex: '#d857b0' }, { id: 'ivory', hex: '#f1ead6' },
  { id: 'teal', hex: '#17b0a8' }, { id: 'rose', hex: '#f59ab8' }, { id: 'umber', hex: '#8a5a34' });   /* the last three: only automated rivals of box 4 */
var EXP_DRIVERS = [{ id: 'remy', name: 'Remy Sol', tag: 'Happy in the rain' }, { id: 'ines', name: 'Ines Corr', tag: 'Never lifts in the dark' }, { id: 'gus', name: 'Gus Hale', tag: 'Never minds the dirt' }];
var EXP_STRESS = { 1: 5, 2: 6, 3: 5, 4: 0 };
TRACKDEFS.storm = { exp: 1, land: 'harbour', name: 'Storm Bridge', blurb: 'Water on the road, and the road crosses itself.', N: 60, laps: 2, full: true, behind: true, eng: 7, legs: [7, 2, 5, 8, 6],
  cor: [[10, 4], [12, 4], [18, 2], [45, 5], [53, 3]], chic: [[0, 1]], flood: [[5, 10], [38, 44], [49, 54]], over: [[0, 2]], aggr: { 7: 1, 8: 1, 9: 1 },
  pts: [[1056, 555], [917, 593], [561, 768], [300, 794], [213, 705], [324, 593], [406, 414], [220, 262], [228, 125], [420, 105], [807, 187], [915, 380], [943, 569], [927, 869], [1175, 1051], [1615, 1070], [1826, 913], [1730, 620], [1688, 354], [1591, 256], [1407, 350], [1249, 487]] };
/* rival lines and arrows read from a photo of the board (23 Dec 2026) */
TRACKDEFS.cactus = { exp: 1, land: 'hairpin', name: 'Cactus Bend', blurb: 'A long straight between two pairs of corners. Calm drivers: 2 stress.', N: 60, laps: 3, full: true, behind: true, x: 2, legs: [10, 5, 9, 6, 5, 1],
  cor: [[14, 7], [19, 7], [38, 6], [44, 4], [50, 2], [51, 2]], chic: [[0, 1], [4, 5]], aggr: { 10: 1, 11: 1, 12: 1, 13: 1, 37: 1, 47: 1, 48: 1, 49: 1 },
  pts: [[947, 1083], [448, 1048], [159, 829], [169, 553], [316, 355], [398, 219], [794, 117], [1275, 198], [1632, 114], [1799, 260], [1761, 412], [1585, 510], [1477, 662], [1598, 801], [1755, 902], [1741, 1031], [1611, 1076], [1315, 1081]] };
TRACKDEFS.pass = { exp: 2, land: 'practice', name: 'Blackrock Pass', blurb: 'One very long lap, 11 corners, five tunnels.', N: 109, laps: 1, full: true, behind: true, legs: [8, 4, 7, 3, 5, 8, 5, 6, 3, 3, 5],
  cor: [[11, 5], [15, 4], [29, 4], [32, 4], [44, 2], [65, 5], [85, 2], [92, 3], [95, 4], [98, 4], [103, 3]], chic: [[2, 3], [8, 9]], tunnel: [[16, 23], [37, 41], [45, 48], [61, 70], [79, 87]],
  aggr: { 8: 1, 9: 1, 10: 1, 26: 1, 27: 1, 28: 1, 90: 1, 91: 1, 92: 1, 93: 1, 94: 1, 97: 1 },
  pts: [[926, 1095], [1527, 1078], [1710, 1031], [1803, 940], [1798, 822], [1636, 721], [1253, 821], [1085, 717], [1052, 588], [1093, 474], [1185, 420], [1414, 455], [1710, 436], [1822, 335], [1792, 228], [1658, 140], [1090, 109], [553, 117], [355, 172], [169, 357], [214, 573], [445, 596], [708, 548], [852, 655], [744, 774], [525, 769], [408, 832], [320, 931], [202, 955], [216, 1073], [522, 1090]] };
TRACKDEFS.dune = { exp: 2, land: 'sunline', name: 'Dune Ring', blurb: 'Thirty spaces of straight, then five corners in a row.', N: 55, laps: 3, full: true, behind: true, legs: [8, 4, 3, 10, 7],
  cor: [[9, 5], [13, 5], [16, 3], [26, 8], [34, 4]], chic: [[0, 1]], aggr: { 6: 1, 7: 1, 8: 2, 10: 1, 11: 1, 12: 1 },
  pts: [[895, 1110], [559, 1052], [315, 847], [322, 673], [263, 508], [340, 326], [490, 291], [803, 405], [1084, 475], [1333, 405], [1537, 272], [1704, 234], [1835, 414], [1734, 713], [1615, 1039]] };
TRACKDEFS.ochre = { exp: 3, land: 'hairpin', name: 'Ochre Valley', blurb: 'Seven corners, and gravel on the outside of most of them.', N: 71, laps: 2, full: true, behind: true, eng: 7, legs: [7, 6, 5, 9, 8, 5, 7],
  cor: [[11, 4], [18, 3], [24, 2], [34, 6], [46, 5], [55, 2], [62, 4]], gravel: { both: [[13, 15], [24, 24], [52, 56]], out: [[7, 12], [16, 20], [25, 27], [47, 51], [57, 58]] },
  pts: [[848, 1077], [1497, 1091], [1795, 1017], [1844, 805], [1810, 552], [1638, 433], [1491, 599], [1401, 800], [1266, 850], [1160, 720], [1319, 490], [1337, 229], [1155, 95], [928, 156], [878, 477], [895, 782], [736, 885], [593, 762], [585, 422], [469, 213], [312, 232], [236, 435], [249, 690], [260, 882], [421, 1015], [547, 1048]] };
TRACKDEFS.wood = { exp: 3, land: 'practice', name: 'Ironwood Ring', blurb: 'Fast straights and one very slow pair of corners. Only 5 heat.', N: 62, laps: 2, full: true, behind: true, eng: 5, legs: [8, 5, 1, 9, 7, 7],
  cor: [[11, 5], [23, 2], [24, 2], [37, 6], [45, 4], [52, 4]], chic: [[1, 2]], aggr: { 20: 1, 21: 1, 22: 1 },
  pts: [[1009, 655], [1495, 679], [1789, 545], [1807, 328], [1603, 152], [1216, 123], [962, 184], [863, 175], [559, 286], [293, 572], [225, 865], [352, 1013], [725, 1063], [965, 1035], [1071, 923], [894, 845], [683, 854], [527, 758], [562, 608]] };
TRACKDEFS.moor.aggr = { 29: 1, 36: 1, 42: 1 };   /* the rule sheets add these arrows to a base circuit; only with a box in use */

/* three new symbols: ice and draft are reactions, again belongs to the slipstream */
SYMBOLS.push(['ice', 'Deep cool', 'Up to # heat from your discard go back to your engine.', 0, 'Deep cool #.', 1], ['draft', 'Draft', 'Drive up to # further over empty spaces, to right behind a car. It is no speed.', 0, 'Draft #.', 2], ['again', 'Slipstream again', 'Your slipstream ended beside or behind a car? Slipstream # time(s) more.', 0, 'Slipstream again.', 3]);
FAMILIES.scoop = 'Air Scoop'; FAMILIES.nose = 'Nose Wing'; FAMILIES.skirt = 'Side Skirts'; FAMSHORT.scoop = 'Scoop'; FAMSHORT.nose = 'Nose'; FAMSHORT.skirt = 'Skirts';
[
  [49, 'scoop', { sp: 1, ice: 1, dig: 4, lim: -1 }, 1], [50, 'scoop', { sp: 0, ice: 1, calm: 1, slip: 1 }, 1], [51, 'scoop', { sp: 1, ice: 1, cool: 1, scrap: 1 }, 1],
  [52, 'scoop', { sp: 3, ice: 1, scrap: 3 }, 1], [53, 'scoop', { sp: 4, ice: 1, scrap: 4 }, 1], [54, 'scoop', { plus: 1, ice: 1, lim: -1, back: 1 }, 1],
  [55, 'nose', { plus: 1, draft: 3 }, 2], [56, 'nose', { sp: 0, draft: 1, now: 1, back: 1 }, 2], [57, 'nose', { sp: 2, draft: 2, dig: 2, scrap: 5 }, 2],
  [58, 'nose', { sp: 3, draft: 1, scrap: 3, lim: 1 }, 2], [59, 'nose', { sp: 4, draft: 1, back: 1, scrap: 4 }, 2], [60, 'nose', { sp: 6, heat: 1, draft: 2 }, 2],
  [61, 'skirt', { plus: 1, again: 1, lim: 1, calm: 1 }, 3], [62, 'skirt', { sp: 1, again: 1, slip: 1 }, 3], [63, 'skirt', { sp: 1, again: 1, back: 1 }, 3],
  [64, 'skirt', { sp: 2, again: 1, now: 1 }, 3], [65, 'skirt', { vals: [2, 3], again: 1 }, 3], [66, 'skirt', { vals: [4, 6], again: 1, heat: 1 }, 3]
].forEach(function (g) { GARAGE.push(g); cardFull('g' + g[0], FAMILIES[g[1]], g[1], g[2], { no: g[0], adv: 1, exp: g[3] }); });
[['s6', 'Highvent Airworks', 'scoop', { sp: 0, ice: 2 }, 1], ['s7', 'Swiftline Wings', 'nose', { sp: 5, draft: 2 }, 2], ['s8', 'Rumble Ridge Aero', 'skirt', { vals: [0, 4], again: 1 }, 3],
  ['s9', 'Hotfoot Pedals', 'pedal', { sp: 2, now: 1 }, 4], ['s10', 'Second Wind Fuels', 'fuel', { sp: 4, dig: 2 }, 4], ['s11', 'Baldy & Sons Tyres', 'tyre', { sp: 7, lim: -1 }, 4]].forEach(function (q) { SPONSOR.push(q); cardFull(q[0], q[1], q[2], q[3], { once: 1, spon: 1, exp: q[4] }); });

/* seasons 4, 5, 6 = one for each box. Numbers and rules as published, names and words ours. press = places in the corner list */
EVENTS.push(
  { id: 'e11', exp: 1, season: 4, race: 1, track: 'storm', name: 'World Tour', spon: 0, press: [2, 3], fx: { press2: 1 }, txt: 'The press gives 2 sponsor cards, not 1.' },
  { id: 'e12', exp: 1, season: 4, race: 2, track: 'riviera', name: 'Storm Front', spon: 1, press: [1], fx: { slipgear: 3 }, txt: 'You may slipstream only in gear 3 or 4.' },
  { id: 'e13', exp: 1, season: 4, race: 3, track: 'cactus', name: 'Safety Kerbs', spon: 1, press: [3], fx: { disc: 'H' }, txt: 'You may throw Heat cards away at the end of your turn.' },
  { id: 'e14', exp: 1, season: 4, race: 4, track: 'storm', name: 'Cloudburst', spon: 1, press: [], fx: { noadr: 1 }, txt: 'The last cars get no help: nothing further, no extra cooling.' },
  { id: 'e15', exp: 2, season: 5, race: 1, track: 'moor', name: 'White Knuckles', spon: 2, press: [3], fx: { discmax: 1 }, txt: 'You may throw away only 1 card a turn.' },
  { id: 'e16', exp: 2, season: 5, race: 2, track: 'canyon', name: 'Wave to the Crowd', spon: 0, press: [2], fx: { pressslow: 1 }, txt: 'The press gives a card only when you drive slower than the limit.' },
  { id: 'e17', exp: 2, season: 5, race: 3, track: 'pass', name: 'Lights Out', spon: 0, press: [1, 5], fx: { disc: 'X' }, txt: 'You may throw Stress cards away at the end of your turn, but not in a tunnel.' },
  { id: 'e18', exp: 2, season: 5, race: 4, track: 'dune', name: 'Boiling Point', spon: 1, press: [2], fx: { laps: 1, lapheat: 1 }, txt: 'One lap more. After each lap you lose 1 heat for the rest of the race.' },
  { id: 'e19', exp: 3, season: 6, race: 1, track: 'riviera', name: 'Narrow Streets', spon: 1, press: [4], fx: { slipless: 1 }, txt: 'Every slipstream is 1 space shorter.' },
  { id: 'e20', exp: 3, season: 6, race: 2, track: 'wood', name: 'Easy Start', spon: 1, press: [3], fx: { calmstart: 1 }, txt: 'All your Stress cards start in your discard.' },
  { id: 'e21', exp: 3, season: 6, race: 3, track: 'lagoon', name: 'The Crowd Roars', spon: 0, press: [], fx: { crossB: { corner: 1, n: 2 } }, txt: 'Every lap, the first 2 cars over corner B get a sponsor card.' },
  { id: 'e22', exp: 3, season: 6, race: 4, track: 'ochre', name: 'Ask the Mechanics', spon: 1, press: [1], fx: { tune: 1 }, txt: 'Before the race you choose: 1 heat and 1 stress more, or 1 of each less.' }
);

/* Box 4, the rivals: 36 rival cards (3 packs of 12) and 36 ability cards. Every pack has the same 12 rows of top speeds, one for each of the 12 colours (order of COLS);
   the corner number and the star follow from the top speed. Rows and ability pairs as printed (content/x4.json). */
var RIVAL_ROWS = [[9, 11, 10, 12, 14, 13, 15, 17, 20, 19, 16, 18], [10, 14, 12, 16, 20, 18, 9, 13, 19, 17, 11, 15], [11, 17, 14, 20, 15, 12, 18, 19, 16, 13, 9, 10], [12, 19, 16, 10, 13, 9, 17, 11, 15, 20, 18, 14],
  [13, 9, 18, 14, 19, 20, 11, 10, 17, 12, 15, 16], [15, 20, 9, 11, 10, 17, 14, 12, 18, 16, 19, 13], [17, 10, 13, 15, 11, 19, 16, 14, 9, 18, 20, 12], [19, 16, 17, 9, 18, 14, 13, 15, 11, 10, 12, 20],
  [20, 18, 15, 17, 16, 10, 12, 9, 13, 11, 14, 19], [18, 15, 19, 13, 9, 16, 10, 20, 12, 14, 17, 11], [16, 13, 11, 19, 12, 15, 20, 18, 14, 9, 10, 17], [14, 12, 20, 18, 17, 11, 19, 16, 10, 15, 13, 9]];
var RIVAL_STARS = [[11, 17], [9, 13, 15, 19], [9, 11, 13, 15, 17, 19]], RIVAL_PACK = ['green', 'yellow', 'red'], RIVAL_LEVELS = { 1: [0], 2: [0], 3: [0, 1], 4: [1], 5: [1, 2], 6: [2] };   /* level: its packs. Level 1 has no stars */
var RIVAL_NAMES = ['Frost', 'Thorn', 'Slate', 'Birch', 'Marsh', 'Cole'];   /* rivals 6 to 11, after LEGEND_NAMES */
var ABILITIES = {
  throttle: ['Full throttle', 'Before the yellow line: it drives up to 20, never over the corner.'], draft: ['Draft', 'Up to 3 further over free spaces, to right behind a car.'], speed2: ['Late brakes', 'In a corner: speed 2 higher.'],
  slip: ['Slipstream', 'Beside or right behind a car: 2 further.'], reckless: ['Reckless', 'In a corner: it may cross one more corner line.'], impede: ['Roadblock', 'It stands across the road. Its space is full, and nobody may slipstream from right behind it.'],
  nimble: ['Nimble', 'Never blocked. On a full space it stands beside the road and drives first next round.']
};
/* ability card k = [star ability, ability of the arch-rivals]: 18 pairs, two cards of each */
function abilityCard(k) { k %= 18; return [['slip', 'throttle', 'draft'][Math.floor(k / 6)], ['slip', 'throttle', 'speed2', 'nimble', 'impede', 'reckless'][k % 6]]; }
/* corner letters as on the printed circuit cards, one entry per corner in racing order ('' = no letter). Circuits without an entry: A, B, C.. in order */
Object.entries({ canyon: ['A/E', 'B', 'C', 'D'], lagoon: ['A/D', 'B/E', 'C'], storm: ['', 'A/E', 'B', 'C', 'D'], cactus: ['', 'A/E', 'B', 'C', '', 'D'], pass: ['', 'A', '', 'B', '', 'C', 'D', '', '', 'E', ''],
  dune: ['', 'A/E', 'B', 'C', 'D'], ochre: ['A', 'B', '', 'C', 'D', '', 'E'], wood: ['A', '', 'B', 'C', 'D', 'E'] }).forEach(function (q) { TRACKDEFS[q[0]].post = q[1]; });
