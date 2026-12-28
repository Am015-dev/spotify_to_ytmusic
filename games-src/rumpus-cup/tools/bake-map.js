// Bakes the two map pictures of the journey from the same clay as tools/bake.js. Run again when a stop in src/place.js or a lake below moved.
// node tools/bake-map.js [tall|wide]   Output: media/map-tall.webp, media/map-wide.webp
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), D = path.join(__dirname, '..');
global.window = global; require('../src/place.js'); require('../../shell/gx-journey.js');
const GXJ = require('../../shell/gx-journey.js'), what = process.argv.slice(2);
// picture points. lakes [cx, cy, rx, ry]: duck pond, reed lake, the twins, the great lake. jetty [lake, angle]. tree, tent: [x, y]
const MAP = {
  tall: { U: 40, k: 2, road: 20, lakes: [[270, 1360, 84, 56], [118, 1050, 94, 74], [306, 795, 74, 54], [86, 722, 60, 44], [196, 360, 116, 124]], jetty: [[0, 1.57], [1, 1.57]],
    house: [225, 1500], board: [66, 490], tents: [[52, 565], [122, 548], [196, 556], [270, 545]] },
  wide: { U: 46, k: 1, road: 25, lakes: [[300, 700, 150, 95], [640, 330, 190, 130], [1010, 710, 132, 86], [1190, 470, 110, 72], [1640, 420, 240, 185]], jetty: [[0, 1.57], [1, 1.75]],
    house: [105, 450], board: [1345, 300], tents: [[1470, 195], [1555, 172], [1650, 162], [1750, 170]] }
};
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => { console.log('page', e.message); process.exitCode = 1; });
  await p.setContent('<canvas id=c></canvas>'); for (const f of ['../look/vendor/three.min.js', '../look/clay.js', '../look/set.js', 'map-page.js']) await p.addScriptTag({ path: path.join(__dirname, f) });
  for (const n of Object.keys(MAP).filter(n => !what.length || what.includes(n))) {
    const P = global.RCPlace[n], road = [];
    for (const q of GXJ.segs([P.start].concat(P.stops))) for (let i = 0; i < 30; i++) { const t = i / 30, u = 1 - t; road.push([0, 1].map(k => u * u * u * q[0][k] + 3 * u * u * t * q[1][k] + 3 * u * t * t * q[2][k] + t * t * t * q[3][k])); }
    const u = await p.evaluate(a => MAPBAKE(a), Object.assign({ w: P.w, h: P.h, stops: P.stops, signs: P.signs, boss: P.boss[11], way: road }, MAP[n])), f = path.join(D, 'media', 'map-' + n + '.webp');
    fs.writeFileSync(f, Buffer.from(u.pic.split(',')[1], 'base64')); console.log(n, Math.round(fs.statSync(f).size / 1024), 'KB,', u.trees, 'trees');
  }
  await b.close();
})();
