// The map of the Journey: where every room, stop, lamp and sign is, on a laptop (wide) and on a phone (tall). The picture behind it is painted once by
// make-journey.js from the same numbers (journey-house.js), so a room that is moved here must be painted again. Here only what changes: dark rooms, lamps, morning.
var JMAP = (function () {
  var IDS = ['gate', 'beds', 'shed', 'pond', 'hall', 'kitchen', 'larder', 'mirrors', 'bath', 'linen', 'music', 'library', 'landing', 'toys', 'ghosts', 'clock', 'chimney', 'moon'];
  // rooms: [left, right, floor line]; each is 190 high. lamps: where the light of a garden or roof stop burns
  var wide = { w: 2048, h: 1000, box: [-300, -140, 2648, 1280], start: [-90, 930], stops: [[96, 884], [286, 800], [452, 916], [640, 840], [862, 887], [1070, 887], [1275, 887], [1480, 887], [1690, 887], [1884, 697], [1628, 697], [1356, 697], [1096, 697], [890, 507], [1190, 507], [1486, 507], [1740, 296], [1366, 236]],
    rooms: { hall: [764, 966, 905], kitchen: [966, 1174, 905], larder: [1174, 1378, 905], mirrors: [1378, 1584, 905], bath: [1584, 1800, 905], linen: [1764, 1996, 715], music: [1500, 1764, 715], library: [1230, 1500, 715], landing: [960, 1230, 715], toys: [796, 1050, 525], ghosts: [1050, 1330, 525], clock: [1330, 1640, 525] },
    wells: [[1800, 1996, 905], [764, 960, 715], [1640, 1964, 525]], lamps: [[196, 806], [388, 704], [560, 838], [716, 742], [1842, 292]], signs: [[228, 992], [1172, 992], [664, 724], [664, 534], [664, 330]],
    boss: { 3: [556, 800, 122], 8: [1762, 892, 112], 12: [1180, 702, 116], 17: [1256, 226, 168] }, quiet: [[1190, 60, 1330, 230]] };
  var tall = { w: 402, h: 1990, box: [0, 0, 402, 1990], start: [150, 1985], stops: [[92, 1908], [290, 1838], [104, 1744], [282, 1652], [92, 1542], [246, 1542], [306, 1352], [150, 1352], [92, 1162], [246, 1162], [306, 972], [150, 972], [92, 782], [246, 782], [306, 592], [150, 592], [94, 388], [262, 306]],
    rooms: { hall: [14, 168, 1560], kitchen: [168, 388, 1560], larder: [226, 388, 1370], mirrors: [14, 226, 1370], bath: [14, 176, 1180], linen: [176, 388, 1180], music: [226, 388, 990], library: [14, 226, 990], landing: [14, 170, 800], toys: [170, 388, 800], ghosts: [226, 388, 610], clock: [14, 226, 610] },
    wells: [], lamps: [[160, 1880], [356, 1812], [40, 1700], [372, 1600], [30, 372]], signs: [[318, 1976], [66, 1436], [222, 1054], [218, 676], [326, 414]],
    boss: { 3: [352, 1668, 92], 8: [38, 1168, 84], 12: [36, 788, 86], 17: [336, 300, 104] }, quiet: [] };
  var M = 'media/jr-';
  function done(id) { var c = window.CAMPAIGN && CAMPAIGN.chapters[IDS.indexOf(id)], p = window.GXC && c && GXC.progress().ch[c.id]; return !!(p && p.beaten); }
  function under(P, name) {
    return function () {
      var all = IDS.every(done), b = P.box, o = '<image href="' + M + 'map-' + name + (all ? '-day' : '') + '.webp" x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" preserveAspectRatio="none"/>', D = '#141a3c';
      if (all) { var m = P.boss[17]; return o + '<image href="' + M + 'f-dark-nap.webp" x="' + (m[0] - m[2] * .34) + '" y="' + (m[1] - m[2]) + '" width="' + m[2] * .675 + '" height="' + m[2] + '"/><image href="' + M + 't-zz.webp" x="' + (m[0] - m[2] * .7) + '" y="' + (m[1] - m[2] * 1.2) + '" width="' + m[2] * .42 + '" height="' + m[2] * .44 + '"/>'; }
      Object.keys(P.rooms).forEach(function (id) { var r = P.rooms[id]; if (!done(id)) o += '<rect x="' + (r[0] + 3) + '" y="' + (r[2] - 187) + '" width="' + (r[1] - r[0] - 6) + '" height="181" rx="5" fill="' + D + '" opacity=".56"/><image href="' + M + 't-zz.webp" x="' + (r[0] + r[1] - 44) / 2 + '" y="' + (r[2] - 168) + '" width="44" height="46"/>'; });
      P.wells.forEach(function (r, i) { if (!done(['linen', 'toys', 'chimney'][i])) o += '<rect x="' + (r[0] + 3) + '" y="' + (r[2] - 187) + '" width="' + (r[1] - r[0] - 6) + '" height="181" rx="5" fill="' + D + '" opacity=".44"/>'; });
      ['gate', 'beds', 'shed', 'pond', 'chimney'].forEach(function (id, i) { var l = P.lamps[i]; if (done(id)) o += '<image href="' + M + 't-light.webp" x="' + (l[0] - 42) + '" y="' + (l[1] - 43) + '" width="84" height="87" opacity=".8"/>'; });
      return o;
    };
  }
  wide.under = under(wide, 'wide'); tall.under = under(tall, 'tall'); wide.over = tall.over = function () { return ''; }; wide.bleed = tall.bleed = '#2c3a5e';
  return { IDS: IDS, wide: wide, tall: tall };
})();
