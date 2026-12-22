/* Vale of Banners: the journey's place, one river valley. The road leaves my estate, follows the river to the castle road and comes home through the frost. (FLAG: none)
   VB_PLACE.wide / .tall for shell/gx-journey.js. The valley is one picture and my estate is a set of small ones, both made by tools/journey/map.js from the
   numbers below; VB_PLACE.pieces (place-pieces.json, inlined by the build) says where each piece lies. VB_PLACE.grown = {won: {stopId: 1}, n} is read each time the map is drawn. */
var VB_PLACE = (function () {
  var PL = { grown: { won: {}, n: 0 }, pieces: {} };
  /* what stands on my estate from the start (at: ''), and what every stop adds. h = hex of the estate [q, r], keep in the middle; m = model */
  PL.ESTATE = [
    { at: '', h: [0, 0], m: 'building_castle_red', s: 1.05 },
    { at: '', h: [-2, 0], m: 'oaks' },
    { at: 'c1', h: [0, 1], m: 'building_home_A_red' }, { at: 'c2', h: [1, 0], m: 'building_market_red' }, { at: 'c3', h: [2, -2], m: 'building_watermill_red' }, { at: 'c4', h: [-1, 1], m: 'building_tavern_red' },
    { at: 'n1', h: [-1, 0], m: 'building_blacksmith_red' }, { at: 'c5', h: [1, 1], m: 'sheep' }, { at: 'c6', h: [0, -1], m: 'building_tower_A_red' }, { at: 'n2', h: [-1, 2], m: 'building_home_B_red' },
    { at: 'c7', h: [2, 0], m: 'building_windmill_red' }, { at: 'n3', h: [1, -1], m: 'building_church_red' }, { at: 'c8', h: [0, -2], m: 'building_tower_B_red' }, { at: 'c9', h: [-2, 2], m: 'building_lumbermill_red' },
    { at: 'n4', h: [0, 2], m: 'building_well_red', s: 1.1 }, { at: 'c10', h: [-2, 1], m: 'young' }];
  function road(o) {   // the same smooth curve as the kit draws
    var p = [o.start].concat(o.stops), pts = [];
    for (var i = 0; i < p.length - 1; i++) { var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c; for (var t = 0; t < 1; t += .04) { var u = 1 - t; pts.push([0, 1].map(function (k) { return u * u * u * b[k] + 3 * u * u * t * (b[k] + (c[k] - a[k]) / 6) + 3 * u * t * t * (c[k] - (d[k] - b[k]) / 6) + t * t * t * c[k]; })); } }
    return pts;
  }
  function make(name, o) {
    var pts = road(o), z = o.stops.map(function (s) { return [s[0] - o.free, s[1] - o.free * 1.2, s[0] + o.free, s[1] + o.free * 1.1]; })
      .concat(Object.keys(o.boss).map(function (k) { var b = o.boss[k]; return [b[0] - b[2] * .42, b[1] - b[2], b[0] + b[2] * .42, b[1] + 8]; }), o.signs.map(function (s) { return [s[0] - o.sw, s[1] - 46, s[0] + o.sw, s[1] + 6]; }));
    /* free of the road, the stops, the bosses and the signs */
    o.clear = function (x0, y0, x1, y1) { return !pts.some(function (q) { return q[0] > x0 - o.pave && q[0] < x1 + o.pave && q[1] > y0 - o.pave && q[1] < y1 + o.pave; }) && !z.some(function (q) { return x0 < q[2] && x1 > q[0] && y0 < q[3] && y1 > q[1]; }); };
    o.under = function () {
      var m = o.margin, G = PL.grown;
      return '<image href="media/journey-' + name + '.webp" x="' + -m[0] + '" y="' + -m[1] + '" width="' + (o.w + 2 * m[0]) + '" height="' + (o.h + 2 * m[1]) + '" preserveAspectRatio="none"/>' +
        (PL.pieces[name] || []).filter(function (p) { return !p.at || G.won[p.at]; }).sort(function (a, b) { return a.y0 - b.y0; }).map(function (p) { return '<image data-piece="' + p.id + '" href="media/' + p.src + '.webp" x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '"/>'; }).join('');
    };
    o.over = function () { return ''; };
    return o;
  }
  PL.wide = make('wide', { w: 2048, h: 1000, margin: [260, 220], k: 42, free: 52, pave: 26, sw: 125, seed: 11, bleed: '#4c7f3c', start: [345, 742],
    stops: [[650, 850], [830, 772], [1020, 868], [1215, 775], [1405, 872], [1600, 780], [1790, 868], [1930, 700], [1850, 515], [1655, 402], [1450, 300], [1215, 372], [975, 285], [715, 365]],
    boss: { 2: [1030, 758, 122], 6: [1775, 765, 122], 10: [1455, 436, 122], 13: [800, 478, 132] }, signs: [[835, 960], [1500, 968], [1790, 330], [1090, 445]], estate: [262, 505],
    river: [[2330, 300], [2130, 560], [1990, 590], [1760, 610], [1560, 590], [1330, 612], [1100, 570], [860, 600], [640, 585], [520, 680], [470, 830], [500, 1010], [430, 1250]], rw: 35, lake: [[1700, 606, 80, 44]] });
  PL.tall = make('tall', { w: 402, h: 1460, margin: [130, 160], k: 27, free: 39, pave: 17, sw: 80, seed: 7, bleed: '#4c7f3c', start: [100, 1216],
    stops: [[92, 1090], [70, 945], [130, 805], [78, 660], [128, 520], [74, 380], [130, 238], [210, 118], [312, 232], [332, 390], [272, 548], [326, 712], [322, 880], [272, 1050]],
    boss: { 2: [42, 818, 92], 6: [44, 252, 92], 10: [356, 562, 92], 13: [354, 1064, 98] }, signs: [[190, 1010], [200, 655], [206, 335], [190, 752]], estate: [200, 1318],
    river: [[214, 20], [214, 190], [210, 260], [196, 380], [208, 500], [198, 640], [206, 760], [196, 900], [180, 1010], [176, 1110], [196, 1190], [380, 1210], [560, 1280]], rw: 22, lake: [[210, 236, 30, 26]] });
  return PL;
})();
if (typeof module !== 'undefined') module.exports = VB_PLACE;
