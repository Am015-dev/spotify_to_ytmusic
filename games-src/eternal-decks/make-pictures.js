// Paints the Sleepers of src/storybook.js, story-base.js and story-later.js once and saves them as small webp files for the game.
// node make-pictures.js [all | id,id] [out folder, default ../../games/eternal-decks/media] [--sheet file.png: also one sheet, large and at phone size]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const arg = process.argv.slice(2), si = arg.indexOf('--sheet'), sheet = si >= 0 ? arg.splice(si, 2)[1] : null;
const out = arg[1] || path.join(__dirname, '../../games/eternal-decks/media'), MOODS = ['sleep', 'grump', 'happy'], W = 400, H = 464;
(async () => {
  const exe = '/opt/pw-browsers/chromium', b = await chromium.launch(fs.existsSync(exe) ? { executablePath: exe } : {}), pages = [];
  for (let i = 0; i < 4; i++) { const p = await b.newPage(); for (const f of ['storybook', 'story-base', 'story-later']) { const q = path.join(__dirname, 'src', f + '.js'); if (fs.existsSync(q)) await p.addScriptTag({ path: q }); } pages.push(p); }
  const all = await pages[0].evaluate(() => STORY.ids()), one = await pages[0].evaluate(() => STORY.one || {}), ids = !arg[0] || arg[0] === 'all' ? all : arg[0].split(','), jobs = [], pics = {};
  ids.forEach(id => MOODS.forEach(m => { if (!one[id] || one[id] === m) jobs.push([id, m]); })); fs.mkdirSync(out, { recursive: true });
  await Promise.all(pages.map(async p => {
    for (let j; (j = jobs.shift());) {
      const url = await p.evaluate(async ([id, m, w, h]) => {
        const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(STORY.svg(id, m)); await im.decode();
        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h); return c.toDataURL('image/webp', .8);
      }, [...j, W, H]);
      pics[j.join('-')] = url; fs.writeFileSync(path.join(out, 'sl-' + j.join('-') + '.webp'), Buffer.from(url.split(',')[1], 'base64'));
    }
  }));
  if (sheet) {
    const p = pages[0]; await p.setViewportSize({ width: 1500, height: 300 });
    await p.setContent('<body style="margin:8px;background:#f6efe0;display:flex;flex-wrap:wrap;gap:10px 14px">' + ids.map(id => '<div style="display:flex;gap:4px;align-items:end">' + MOODS.filter(m => pics[id + '-' + m]).map(m => '<img width="140" src="' + pics[id + '-' + m] + '">').join('') + MOODS.filter(m => pics[id + '-' + m]).map(m => '<img width="17" src="' + pics[id + '-' + m] + '" style="width:44px;height:44px;object-fit:cover">').slice(0, 1).join('') + '</div>').join(''));
    await p.screenshot({ path: sheet, fullPage: true });
  }
  await b.close(); console.log(Object.keys(pics).length + ' pictures in ' + out);
})();
