// The places and things of the story -> OUT/back-<place>.png, back-<place>-tall.png, thing-<name>.png. PACKS=... THREE=... node tools/journey/scenes.js OUT [place,place | things]
const S = require('./serve.js'), fs = require('fs'), path = require('path'), OUT = process.argv[2], ONLY = (process.argv[3] || '').split(',').filter(Boolean);
(async () => { fs.mkdirSync(OUT, { recursive: true }); const s = await S.open('scenes.html'), save = (n, u) => fs.writeFileSync(path.join(OUT, n + '.png'), S.png(u));
  for (const n of await s.p.evaluate(() => places)) if (!ONLY.length || ONLY.includes(n)) { save('back-' + n, await s.p.evaluate(n => place(n, 1840, 800), n)); save('back-' + n + '-tall', await s.p.evaluate(n => place(n, 780, 1000), n)); }
  if (!ONLY.length || ONLY.includes('things')) for (const n of await s.p.evaluate(() => things)) save('thing-' + n, await s.p.evaluate(n => thing(n), n));
  await s.close(); console.log('scenes ready'); })();
