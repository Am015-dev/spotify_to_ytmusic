// node glyphs.js out.bin: digits and letters of the game's own font as soft 96x96 pictures for bake.cpp
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), CH = '0123456789+-YDBNTMGI';
(async () => { const b = await chromium.launch(), p = await b.newPage(), font = fs.readFileSync(path.join(__dirname, '../art/lilita-one.woff2')).toString('base64');
  const all = await p.evaluate(async ([CH, font]) => { const f = new FontFace('L', 'url(data:font/woff2;base64,' + font + ')'); await f.load(); document.fonts.add(f); const out = [];
    for (const ch of CH) { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.fillRect(0, 0, 96, 96); x.fillStyle = '#fff'; x.filter = 'blur(2.2px)';
      if (ch === '-') x.fillRect(22, 40, 52, 17); else if (ch === '+') { x.beginPath(); x.rect(20, 40, 56, 17); x.rect(39.5, 20, 17, 56); x.fill('nonzero'); } else { x.font = '84px L'; x.textAlign = 'center'; const m = x.measureText(ch); x.fillText(ch, 48, 48 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); }
      const d = x.getImageData(0, 0, 96, 96).data; for (let i = 0; i < d.length; i += 4) out.push(d[i]); } return out; }, [CH, font]);
  fs.writeFileSync(process.argv[2], Buffer.concat([Buffer.from(CH + '\0'), Buffer.from(new Float32Array(all.map(v => v / 255)).buffer)])); await b.close(); })();
