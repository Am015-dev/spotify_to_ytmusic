// Paints the pictures of the Journey once and saves them as webp: figures and arms (journey-figures.js), rooms, things and the house (journey-house.js).
// node make-journey.js [all | figs | arms | rooms | things | map | one name,...] [out folder, default ../../games/eternal-decks/media]      files jr-*.webp
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [, , what = 'all', out = path.join(__dirname, '../../games/eternal-decks/media')] = process.argv, SRC = ['storybook', 'story-base', 'story-later', 'journey-figures', 'journey-place', 'journey-map', '../../shell/gx-journey', 'journey-house'];
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), page = async () => { const p = await b.newPage(); p.on('pageerror', e => console.log('page error', e.message)); for (const f of SRC) { const q = path.join(__dirname, 'src', f + '.js'); if (fs.existsSync(q)) await p.addScriptTag({ path: q }); } return p; };
  const pages = await Promise.all([1, 2, 3].map(page)), jobs = await pages[0].evaluate(what => {   // name, box [x, y, w, h], pixels wide, quality, cut out or not
    const J = []; FIGS.ids.filter(id => what.includes('-' + id) || !/^(pond|coil|c1|wind)$/.test(id)).forEach(id => {   // only who is in journey-story.json; named ones too: the four others stand in ?look=3d, saved in models/
     (id === 'dark' ? ['glad', 'sad', 'grump', 'nap'] : id === 'you' || id === 'wren' ? ['calm', 'happy', 'grump', 'sad', 'oh'] : /^(fox|crown|dust)$/.test(id) ? ['happy', 'grump', 'nap'] : ['happy', 'grump']).forEach(m => J.push({ g: 'figs', n: 'f-' + id + '-' + m, box: [-6, -14, 212, 314], w: 424, q: .82 })); if (!FIGS.armless.includes(id)) J.push({ g: 'arms', n: 'a-' + id, box: [0, -4, 60, 100], w: 120, q: .82 }); });
    if (window.HOUSE) HOUSE.jobs().forEach(j => J.push(j));
    return J.filter(j => what === 'all' || what.split(',').some(w => w === j.g || w === j.n));
  }, what);
  fs.mkdirSync(out, { recursive: true }); let bytes = 0;
  await Promise.all(pages.map(async p => { for (let j; (j = jobs.shift());) {
    const url = await p.evaluate(async j => {
      const [x, y, w, h] = j.box, m = /^([fa])-([a-z0-9]+)-?(\w*)$/.exec(j.n), k = j.w / w;
      const inner = m && j.g === 'figs' ? FIGS.draw(m[2], m[3]) : m && j.g === 'arms' ? FIGS.arm(m[2]) : HOUSE.paint(j.n), c = document.createElement('canvas'); c.width = j.w; c.height = Math.round(h * k);
      const D = STORY.defs.replace(/(<filter id="(?:page|pencil)" filterUnits="userSpaceOnUse") x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*"/g, `$1 x="${x - 40}" y="${y - 40}" width="${w + 80}" height="${h + 80}"`);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${j.w}" height="${c.height}">${D}<g filter="url(#page)">${inner}</g></svg>`;
      const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/webp', j.q);
    }, j); const B = Buffer.from(url.split(',')[1], 'base64'); bytes += B.length; fs.writeFileSync(path.join(out, 'jr-' + j.n + '.webp'), B); if (process.env.V) console.log(j.n, B.length);
  } })); await b.close(); console.log('saved, ' + Math.round(bytes / 1024) + ' KB');
})();
