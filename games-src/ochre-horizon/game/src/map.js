// Ochre Horizon maps (the base map, two more in the extra box x2, four more from maps-more.js). Each: 61 hexes in rows 5-6-7-8-9-8-7-6-5 (axial coords), 12 ocean spaces, 4 named volcanic spaces,
// 1 reserved city site, 2 off-map city spaces, milestones and awards. The bonus layout is the base layout; every name is our own.
(function (root) {
  var MORE = root.OH_MORE || (typeof module !== 'undefined' ? require('./maps-more.js') : null);
  var ROWS = [
    ['SS', 'O:SS', '', 'O:C', 'O'],
    ['', 'V:S', '', '', '', 'O:CC'],
    ['V:C', '', '', '', '', '', 'S'],
    ['V:PT', 'P', 'P', 'P', 'PP', 'P', 'P', 'O:PP'],
    ['V:PP', 'PP', 'R:PP', 'O:PP', 'O:PP', 'O:PP', 'PP', 'PP', 'PP'],
    ['P', 'PP', 'P', 'P', 'P', 'O:P', 'O:P', 'O:P'],
    ['', '', '', '', '', 'P', ''],
    ['SS', '', 'C', 'C', '', 'T'],
    ['S', 'SS', '', '', 'O:TT']
  ];
  // x2, first map: no volcanoes, no kept site; X = the pole: pay 6, get a sea
  var BASIN = [
    ['O:PP', 'PP', 'PP', 'PS', 'P'],
    ['O:PP', 'PP', 'P', 'PS', 'P', 'P'],
    ['O:P', 'P', 'S', 'S', '', 'PP', 'PC'],
    ['O:P', 'P', 'S', 'SS', 'S', 'O:P', 'O:P', 'P'],
    ['C', '', '', 'SS', '', 'O:C', 'O:HHH', 'O', 'P'],
    ['T', '', 'S', '', '', 'O', 'O:S', ''],
    ['O:TT', '', '', 'C', '', '', 'T'],
    ['S', 'C', 'HH', 'HH', 'T', 'T'],
    ['', 'HH', 'X', 'HH', '']
  ];
  // x2, second map: four volcanoes, no kept site
  var PEAKS = [
    ['O', 'O:T', 'O:C', 'O:S', 'C'],
    ['V:T', '', '', 'O', 'O', 'SS'],
    ['V:TT', '', 'C', '', 'O:P', 'O', 'V:CCC'],
    ['P', 'P', 'P', 'O:PP', 'P', 'O:P', 'O:P', 'PS'],
    ['PP', 'PP', 'PP', 'O:PP', 'PP', 'PPP', 'PP', 'PP', 'V:PT'],
    ['S', 'P', 'P', 'P', 'P', 'P', 'P', ''],
    ['T', 'S', '', '', 'S', '', ''],
    ['SS', '', '', '', 'SS', ''],
    ['S', '', 'C', 'C', 'SS']
  ];
  var CODE = { S: 'steel', T: 'ti', P: 'plant', C: 'card', H: 'heat', X: 'pole', E: 'energy', D: 'dele', R: 'any', Y: 'warm', Q: 'post' };
  function lay(ROWS, VNAMES) {
  var spaces = {}, order = [], vi = 0, R = (ROWS.length - 1) / 2;
  ROWS.forEach(function (row, ri) {
    var r = ri - R, q0 = Math.max(-R, -R - r);
    row.forEach(function (code, i) {
      var id = 's' + ri + '_' + i, sp = { id: id, row: ri, col: i, q: q0 + i, r: r, bonus: [], ocean: false };
      var m = code.split(':'), kind = m.length > 1 ? m[0] : (code === 'O' ? 'O' : ''), b = m.length > 1 ? m[1] : (code === 'O' ? '' : code);
      if (kind === 'O') sp.ocean = true;
      if (kind === 'V') { sp.volcanic = true; sp.name = VNAMES[vi++]; }
      if (kind === 'R') { sp.reserved = true; sp.name = 'Rift City Site'; }
      for (var k = 0; k < b.length; k++) sp.bonus.push(CODE[b[k]]);
      spaces[id] = sp; order.push(id);
    });
  });
  var byQR = {};
  order.forEach(function (id) { var s = spaces[id]; byQR[s.q + ',' + s.r] = id; });
  var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
  order.forEach(function (id) {
    var s = spaces[id]; s.adj = [];
    DIRS.forEach(function (d) { var n = byQR[(s.q + d[0]) + ',' + (s.r + d[1])]; if (n) s.adj.push(n); });
  });
  return { ROWS: ROWS, spaces: spaces, order: order, R: R };
  }
  var OFFMAP = {
    m1: { id: 'm1', name: 'Lantern Moon Port', offmap: true, adj: [], bonus: [] },
    m2: { id: 'm2', name: 'Far-Moon Habitat', offmap: true, adj: [], bonus: [] },
    m3: { id: 'm3', name: 'The Sky Ring', offmap: true, adj: [], bonus: [] },
    v1: { id: 'v1', name: 'Morning Station', offmap: true, sister: true, adj: [], bonus: [] }, v2: { id: 'v2', name: 'White Dust Moon', offmap: true, sister: true, adj: [], bonus: [] },
    v3: { id: 'v3', name: 'Furnace Plain', offmap: true, sister: true, adj: [], bonus: [] }, v4: { id: 'v4', name: 'Cloudtop', offmap: true, sister: true, adj: [], bonus: [] }
  };
  // the published five and five, by what they count; the names are ours
  var MILESTONES = [
    { k: 'terra', name: 'High Standing', text: 'A rating of 35', short: 'rating', need: 35, m: 'tr' },
    { k: 'cities', name: 'City Founder', text: '3 cities of yours', short: 'cities', need: 3, m: 'cities' },
    { k: 'greens', name: 'Green Hand', text: '3 greeneries of yours', short: 'greeneries', need: 3, m: 'greens' },
    { k: 'build', name: 'Mason', text: '8 building tags in play', short: 'building tags', need: 8, m: 'buildTags' },
    { k: 'hand', name: 'Forward Thinker', text: '16 cards in your hand', short: 'cards in hand', need: 16, m: 'hand' }
  ];
  var AWARDS = [
    { k: 'land', name: 'Landholder', text: 'Most tiles in play', short: 'tiles', m: 'tiles' },
    { k: 'bank', name: 'Treasurer', text: 'Highest credit production', short: 'credit production', m: 'mcProd' },
    { k: 'sci', name: 'Scholar', text: 'Most science tags', short: 'science tags', m: 'sciTags' },
    { k: 'heat', name: 'Stoker', text: 'Most heat in stock', short: 'heat', m: 'heat' },
    { k: 'mine', name: 'Quarry Master', text: 'Most steel and titanium', short: 'steel + titanium', m: 'stStock' }
  ];
  // goals and prizes of the two maps of x2. p: the plans of the computer players they suit; i: the sign
  var GOALS_A = [
    { k: 'kinds', name: 'Bit of Everything', text: '8 different tags in play', short: 'different tags', need: 8, m: 'tagKinds', i: 'wild', p: ['lab'] },
    { k: 'terms', name: 'Fine Print', text: '5 cards in play that needed something', short: 'cards with a need', need: 5, m: 'reqCards', i: 'card', p: ['green'] },
    { k: 'south', name: 'Pole Camper', text: '3 tiles on the two bottom rows', short: 'tiles down there', need: 3, m: 'southRows', i: 'special', p: ['towns', 'works'] },
    { k: 'volts', name: 'Live Wire', text: '6 energy production', short: 'energy production', need: 6, m: 'energyProd', i: 'energy', p: ['heat'] },
    { k: 'outer', name: 'Far Traveller', text: '3 jovian tags in play', short: 'jovian tags', need: 3, m: 'jovTags', i: 'jovian', p: ['sky'] }
  ];
  var PRIZES_A = [
    { k: 'gardens', name: 'Head Gardener', text: 'Most greeneries', short: 'greeneries', m: 'greens', i: 'greenery', p: ['green', 'towns'] },
    { k: 'autos', name: 'Busy Builder', text: 'Most one-time projects in play', short: 'projects', m: 'autoCards', i: 'card', p: ['heat'] },
    { k: 'ships', name: 'Admiral', text: 'Most space tags', short: 'space tags', m: 'spaceTags', i: 'space', p: ['sky'] },
    { k: 'store', name: 'Collector', text: 'Most things lying on cards', short: 'things on cards', m: 'cardRes', i: 'microbe', p: ['lab'] },
    { k: 'stone', name: 'Stone Hand', text: 'Most building tags', short: 'building tags', m: 'buildTags', i: 'building', p: ['works'] }
  ];
  var GOALS_B = [
    { k: 'round', name: 'All-Rounder', text: 'Every production raised', short: 'productions', need: 6, m: 'allProd', i: 'special', p: ['heat'] },
    { k: 'peak', name: 'One Big Thing', text: '10 production of one kind', short: 'production of one kind', need: 10, m: 'topProd', i: 'mc', p: ['works'] },
    { k: 'life', name: 'Life Keeper', text: '4 plant, microbe and animal tags', short: 'living tags', need: 4, m: 'bioTags', i: 'plant', p: ['green'] },
    { k: 'works', name: 'Full Table', text: '15 cards in play, no events', short: 'cards in play', need: 15, m: 'laidCards', i: 'card', p: ['lab', 'towns'] },
    { k: 'news', name: 'Talk of the Planet', text: '5 events played', short: 'events', need: 5, m: 'eventCards', i: 'event', p: ['sky'] }
  ];
  var PRIZES_B = [
    { k: 'dear', name: 'Big Spender', text: 'Most cards in play priced 20 or more, no events', short: 'dear cards', m: 'dearCards', i: 'mc', p: ['lab', 'sky'] },
    { k: 'plant', name: 'Works Manager', text: 'Most steel and energy', short: 'steel + energy', m: 'steelEnergy', i: 'steel', p: ['works', 'heat'] },
    { k: 'south', name: 'Southerner', text: 'Most tiles below the middle row', short: 'southern tiles', m: 'southTiles', i: 'special', p: ['towns'] },
    { k: 'shore', name: 'Shore Agent', text: 'Most tiles beside an ocean', short: 'shore tiles', m: 'seaTiles', i: 'ocean', p: ['green'] },
    { k: 'rate', name: 'Kind Heart', text: 'Highest rating', short: 'rating', m: 'tr', i: 'tr', p: [] }
  ];
  var MAPS = { base: Object.assign(lay(ROWS, ['Mount Ember', 'Cinder Crown', 'Ash Throne', 'Red Anvil']), { MILESTONES: MILESTONES, AWARDS: AWARDS }),
    a: Object.assign(lay(BASIN, []), { MILESTONES: GOALS_A, AWARDS: PRIZES_A }), b: Object.assign(lay(PEAKS, ['Kettle Top', 'Twin Horn', 'Paper Mountain', 'Old Bellows']), { MILESTONES: GOALS_B, AWARDS: PRIZES_B }) };
  MAPS.a.spaces.s8_2.name = 'The Pole';
  Object.keys(MORE.ROWS).forEach(function (k) { MAPS[k] = Object.assign(lay(MORE.ROWS[k], MORE.NAMES[k]), { MILESTONES: MORE.SETS[k].g, AWARDS: MORE.SETS[k].p }); });
  MAPS.d.spaces.s4_4.name = 'The Thin Ice'; MAPS.f.spaces.s2_2.name = 'The Radio Hill';
  // how far the tracks go, and the steps with a gift: heat (production), plant, sea, card, temp, outpost, rating
  var LIM = { temp: 8, oxy: 14, sea: 9, sis: 30, t: { '-24': 'heat', '-20': 'heat', 0: 'sea' }, o: { 8: 'temp' }, z: { 8: 'card', 16: 'tr' } };
  var WIDE = { temp: 14, oxy: 18, sea: 11, sis: 33, t: { '-24': 'heat', '-20': 'heat', '-12': 'plant', 0: 'sea' }, o: { 7: 'card', 11: 'temp' }, z: { 8: 'card', 16: 'outpost', 22: 'tr' } };
  // x5: eleven outpost tiles. build: for the settler at once; trade: what the marker's step gives (steps 1 to 7); bonus: for each settler at every trade
  var on = function (n, kind) { return { op: 'addres', n: n, to: 'any', kind: kind, mine: 1 }; }, gain = function (r, l) { return l.map(function (n) { return n ? [{ op: 'gain', r: r, n: n }] : []; }); }, pr = function (r, n) { return [{ op: 'prod', r: r, n: n || 1 }]; }, got = function (r, n) { return [{ op: 'gain', r: r, n: n }]; };
  var OUT = {
    power: { name: 'Beacon', col: '#8a78b8', i: 'energy', steps: [0, 2, 3, 5, 7, 10, 13], build: pr('energy'), trade: gain('energy', [0, 2, 3, 5, 7, 10, 13]), bonus: got('energy', 3) },
    steel: { name: 'Rustball', col: '#a8643a', i: 'steel', steps: [1, 2, 3, 4, 6, 8, 10], build: pr('steel'), trade: gain('steel', [1, 2, 3, 4, 6, 8, 10]), bonus: got('steel', 2) },
    microbe: { name: 'Slushpot', col: '#a9c46a', i: 'microbe', holds: 'microbe', steps: [0, 1, 2, 3, 4, 4, 5], build: [on(3, 'microbe')], trade: [0, 1, 2, 3, 4, 4, 5].map(function (n) { return n ? [on(n, 'microbe')] : []; }), bonus: [on(1, 'microbe')] },
    sea: { name: 'Blue Shell', col: '#6fb3d8', i: 'ocean', steps: ['mc', 'mc', 'energy', 'energy', 'plant', 'plant', 'plant'], build: [{ op: 'ocean', n: 1 }], trade: ['mc', 'mc', 'energy', 'energy', 'plant', 'plant', 'plant'].map(function (r) { return pr(r); }), bonus: got('mc', 1) },
    plant: { name: 'Big Garden', col: '#6f9a58', i: 'plant', steps: [0, 1, 2, 3, 4, 5, 6], build: pr('plant'), trade: gain('plant', [0, 1, 2, 3, 4, 5, 6]), bonus: got('plant', 1) },
    heat: { name: 'Old Furnace', col: '#d06a3a', i: 'heat', steps: [2, 3, 4, 6, 8, 10, 13], build: pr('heat'), trade: gain('heat', [2, 3, 4, 6, 8, 10, 13]), bonus: got('heat', 2) },
    credit: { name: 'Harbour Moon', col: '#d8cfa8', i: 'mc', steps: [1, 2, 4, 7, 10, 13, 17], build: pr('mc', 2), trade: gain('mc', [1, 2, 4, 7, 10, 13, 17]), bonus: got('mc', 2) },
    animal: { name: 'Cliffside', col: '#b98a6a', i: 'animal', holds: 'animal', steps: [0, 1, 1, 2, 2, 3, 3], build: [on(1, 'animal')], trade: [0, 1, 1, 2, 2, 3, 3].map(function (n) { return n ? [on(n, 'animal')] : []; }), bonus: [{ op: 'draw', n: 1 }] },
    cards: { name: 'Far Library', col: '#9a7a8a', i: 'card', steps: [0, 1, 2, 2, 3, 3, 4], build: [{ op: 'draw', n: 2 }], trade: [0, 1, 2, 2, 3, 3, 4].map(function (n) { return n ? [{ op: 'draw', n: n }] : []; }), bonus: [{ op: 'draw', n: 1 }, { op: 'drop', n: 1 }] },
    floater: { name: 'Orange Haze', col: '#e09a4a', i: 'floater', holds: 'floater', steps: [0, 1, 1, 2, 3, 3, 4], build: [on(3, 'floater')], trade: [0, 1, 1, 2, 3, 3, 4].map(function (n) { return n ? [on(n, 'floater')] : []; }), bonus: [on(1, 'floater')] },
    ti: { name: 'Backward Moon', col: '#8fa0ae', i: 'ti', steps: [0, 1, 1, 2, 3, 4, 5], build: got('ti', 3), trade: gain('ti', [0, 1, 1, 2, 3, 4, 5]), bonus: got('ti', 1) }
  };
  // x6: the six parties in the order the marker goes round (clockwise). bonus: when it takes power; policy: while it rules, in the action phase
  var PARTY = {
    S: { name: 'Settlers First', col: '#c8553a', i: 'building', bonus: '1 credit for each building tag', policy: 'Each tile you place on Ochre gives 1 steel.' },
    F: { name: 'Furnace', col: '#4a3a3a', i: 'heat', bonus: '1 credit for each heat production', policy: 'Pay 10 credits: +1 energy and +1 heat production, as often as you like.', act: 10 },
    K: { name: 'Keepers', col: '#8a2f4a', i: 'lock', bonus: 'the lowest rating gets +1', policy: 'Each step of rating costs 3 credits. If you cannot pay, you cannot do it.' },
    G: { name: 'Growers', col: '#4f9140', i: 'plant', bonus: '1 credit for each plant, microbe and animal tag', policy: 'Each greenery you place gives 4 credits.' },
    U: { name: 'Unionists', col: '#2f78ad', i: 'earth', bonus: '1 credit for each earth, jovian and Zohra tag', policy: 'Titanium is worth 1 credit more.' },
    R: { name: 'Researchers', col: '#8f8a78', i: 'science', bonus: '1 credit for each science tag', policy: 'Pay 10 credits: draw 3 cards, once a generation.', act: 10 }
  };
  // x3 adds one goal and one prize to whatever map lies there
  var SISTER = { goal: { k: 'float', name: 'Light as Air', text: '7 floaters on your cards', short: 'floaters', need: 7, m: 'floaters', i: 'floater', p: [] }, prize: { k: 'zohra', name: 'Friend of Zohra', text: 'Most Zohra tags', short: 'Zohra tags', m: 'zohraTags', i: 'Zohra', p: [] } }, made = {};
  function table(x) {   // the map with the goals and prizes of the boxes in play (made once, so the lists stay the same objects)
    var id = x.x2 || x.x8 || x.x9 || 'base', ten = x.x10 && x.x10.g ? x.x10 : null, key = id + (x.x3 ? '3' : '') + (x.x5 ? '5' : '') + (x.x6 ? '6' : '') + (ten ? ten.g.concat(ten.p).join() : ''), inPlay = function (g) { return !g.need_box || x[g.need_box]; };
    if (!made[key]) { var M = MAPS[id], gl = ten ? ten.g.map(function (k) { return MORE.GOALS[k]; }) : M.MILESTONES.filter(inPlay), pz = ten ? ten.p.map(function (k) { return MORE.PRIZES[k]; }) : M.AWARDS.filter(inPlay); var sp = M.spaces, off = [!x.x6 && 'dele', !x.x5 && 'post']; if (off[0] || off[1]) { sp = {}; Object.keys(M.spaces).forEach(function (s) { var S = M.spaces[s]; sp[s] = S.bonus.some(function (b) { return off.indexOf(b) >= 0; }) ? Object.assign({}, S, { bonus: S.bonus.filter(function (b) { return off.indexOf(b) < 0; }) }) : S; }); }   // no sign on the map of a box that is off
      made[key] = Object.assign({}, M, { id: id, key: key, spaces: sp, LIM: id === 'c' ? WIDE : LIM, PARTY: x.x3 ? PARTY : Object.assign({}, PARTY, { U: Object.assign({}, PARTY.U, { bonus: '1 credit for each earth and jovian tag' }) }), MILESTONES: gl.map(function (g) { return x.x6 && g.k === 'terra' ? Object.assign({}, g, { need: 26, text: 'A rating of 26' }) : g; }).concat(x.x3 ? [SISTER.goal] : []), AWARDS: pz.map(function (a) { return a.k === 'homes' && !x.x5 ? Object.assign({}, a, { text: 'Most cities', short: 'cities' }) : a; }).concat(x.x3 ? [SISTER.prize] : []) }); }
    return made[key];
  }
  root.OH_MAP = Object.assign({ MORE: MORE, OUT: OUT, PARTY: PARTY, OFFMAP: OFFMAP, use: function (x) { var t = table(x || {}); if (this.key !== t.key) Object.assign(this, t); } }, table({}));   // use(G.x): what lies on the table
  if (typeof module !== 'undefined') module.exports = root.OH_MAP;
})(typeof window !== 'undefined' ? window : globalThis);
