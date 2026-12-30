// The places of the line, for the page and for the picture: node journey-map/place.js writes src/journey-place.json. Units: 1 = one pixel of a 402 wide phone (tall) or a 2048 wide laptop (wide).
const fs = require('fs'), r = Math.round, N = 20;
const tall = { w: 402, h: 2740, stops: [], start: [330, 2790] }, wide = { w: 2048, h: 1000, stops: [], start: [-60, 560] };
const X = [96, 214, 306, 200], Y = [690, 800, 690, 575, 455, 335, 455, 575];
for (let i = 0; i < N; i++) { tall.stops.push([X[(i + 1) % 4] + [0, 8, -6, 4, -8][i % 5], 2610 - i * 121]); wide.stops.push([r(112 + i * 95.5), Y[i % 8] + [0, 10, -8, 6, -5][i % 5]]); }
const near = (L, i, dx, dy, h) => [L.stops[i][0] + dx, L.stops[i][1] + dy, h];
// where a boss waits: beside his stop, on the free side of the line
tall.boss = {}; wide.boss = {}; for (const i of [4, 9, 14, 19]) { tall.boss[i] = near(tall, i, tall.stops[i][0] > 201 ? -92 : 92, 12, 104); wide.boss[i] = near(wide, i, ...{ 4: [-100, 40], 9: [92, 78], 14: [98, -24], 19: [-104, -16] }[i], 124); }
tall.signs = [[86, 2462], [310, 1890], [312, 1306], [316, 742]]; wide.signs = [[330, 960], [560, 130], [1260, 960], [1570, 130]];
tall.table = [201, 150, 150]; wide.table = [1935, 850, 150];
fs.writeFileSync(__dirname + '/../src/journey-place.json', JSON.stringify({ tall, wide }) + '\n');
