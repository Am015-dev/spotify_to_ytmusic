// The valley and the pieces of my estate -> OUT/journey-wide.png, journey-tall.png, est-<stop>-<wide|tall>.png and place-pieces.json. PACKS=... THREE=... node tools/journey/map.js OUT [wide|tall]
const S = require('./serve.js'), fs = require('fs'), path = require('path'), OUT = process.argv[2];
(async () => { fs.mkdirSync(OUT, { recursive: true }); const s = await S.open('map.html');
  for (const n of process.argv[3] ? [process.argv[3]] : ['wide', 'tall']) {
    const r = await s.p.evaluate(n => build(n), n); fs.writeFileSync(path.join(OUT, 'journey-' + n + '.png'), S.png(r.map));
    const L = r.pieces.map((p, i) => { const src = 'est-' + String(i).padStart(2, '0') + '-' + n; fs.writeFileSync(path.join(OUT, src + '.png'), S.png(p.png)); return { at: p.at, id: p.id, src: 'journey-' + src, x: p.x, y: p.y, w: p.w, h: p.h, y0: p.y0 }; });
    fs.writeFileSync(path.join(OUT, 'pieces-' + n + '.json'), JSON.stringify(L)); console.log(n, 'ready');
  } await s.close(); })();
