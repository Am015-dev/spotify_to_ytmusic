// Fireside Rings: the place of the journey. The pictures are carved and rendered by tools/road.js from the numbers here; houses light up where an evening is done. All in map units, x right, y down.
const FR_PLACE = (() => {
  const make = o => ({ w: o.w, h: o.h, stops: o.stops, start: o.start, signs: o.signs, boss: o.boss, homes: o.homes, quiet: o.quiet, pad: o.pad, bleed: '#24345a',
    under: () => pic(o, ''),
    over: () => { const p = window.GXC ? GXC.progress().ch : {}, on = o.homes.filter((h, i) => p['c' + (i + 1)] && p['c' + (i + 1)].beaten); if (!on.length) return ''; const id = 'lit-' + o.id;
      return `<defs><radialGradient id="${id}g"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="${-o.pad[0]}" y="${-o.pad[1]}" width="${o.w + 2 * o.pad[0]}" height="${o.h + 2 * o.pad[1]}">${on.map(h => `<circle cx="${h[0]}" cy="${h[1] - h[2] * .4}" r="${h[2]}" fill="url(#${id}g)" style="mix-blend-mode:lighten"/>`).join('')}</mask></defs><g mask="url(#${id})">${pic(o, '-lit')}</g>`; } });
  const pic = (o, lit) => `<image href="media/road-${o.id}${lit}.webp" x="${-o.pad[0]}" y="${-o.pad[1]}" width="${o.w + 2 * o.pad[0]}" height="${o.h + 2 * o.pad[1]}" style="pointer-events:none"/>`;
  // homes: [x, y of the feet, how far the light reaches]
  return {
    wide: make({ id: 'wide', quiet: [[1650, 320, 1990, 500]], w: 2048, h: 1000, pad: [300, 150], start: [40, 930], stops: [[190, 840], [430, 710], [690, 800], [930, 670], [760, 500], [1010, 400], [1290, 480], [1500, 690], [1790, 650], [1600, 460]],
      homes: [[90, 700, 150], [420, 570, 150], [620, 660, 130], [1110, 780, 150], [585, 440, 130], [1130, 330, 150], [1430, 380, 140], [1570, 850, 150], [1935, 790, 160], [1810, 480, 220]], signs: [[200, 960], [960, 772], [1325, 800]], boss: { 2: [810, 930, 150], 6: [1290, 650, 140], 9: [1470, 420, 150] } }),
    tall: make({ id: 'tall', quiet: [[60, 140, 235, 245]], w: 402, h: 1300, pad: [100, 150], start: [40, 1285], stops: [[110, 1200], [270, 1130], [305, 990], [130, 915], [90, 780], [255, 700], [310, 570], [160, 485], [105, 350], [275, 265]],
      homes: [[45, 1120, 62], [352, 1070, 62], [205, 1035, 56], [250, 885, 62], [215, 800, 56], [350, 690, 62], [185, 600, 60], [50, 470, 62], [215, 400, 66], [150, 235, 96]], signs: [[290, 1235], [325, 840], [320, 445]], boss: { 2: [365, 950, 84], 6: [370, 640, 80], 9: [355, 235, 92] } })
  };
})();
window.FR_PLACE = FR_PLACE;
