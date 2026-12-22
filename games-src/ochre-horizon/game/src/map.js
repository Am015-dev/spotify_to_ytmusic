// Ochre Horizon map: 61 hexes in rows 5-6-7-8-9-8-7-6-5 (axial coords), 12 ocean spaces, 4 named volcanic spaces,
// 1 reserved city site, 2 off-map city spaces, milestones and awards. The bonus layout is the base layout; every name is our own.
(function (root) {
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
  var VNAMES = ['Mount Ember', 'Cinder Crown', 'Ash Throne', 'Red Anvil'];
  var CODE = { S: 'steel', T: 'ti', P: 'plant', C: 'card' };
  var spaces = {}, order = [], vi = 0;
  ROWS.forEach(function (row, ri) {
    var r = ri - 4, q0 = Math.max(-4, -4 - r);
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
  var OFFMAP = {
    m1: { id: 'm1', name: 'Lantern Moon Port', offmap: true, adj: [], bonus: [] },
    m2: { id: 'm2', name: 'Far-Moon Habitat', offmap: true, adj: [], bonus: [] }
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
  root.OH_MAP = { ROWS: ROWS, spaces: spaces, order: order, OFFMAP: OFFMAP, MILESTONES: MILESTONES, AWARDS: AWARDS };
  if (typeof module !== 'undefined') module.exports = root.OH_MAP;
})(typeof window !== 'undefined' ? window : globalThis);
