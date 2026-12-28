// Bakes stills from the clay code in look/: every card's figure, the coaches, the two places (match, card table) with the points where things stand. The page, the boxes page and the
// drawn way out use them. Run again when look/fig-*.js, set.js or coaches.js changed: node tools/bake.js [figs|faces|places ...]   Output: media/*.webp, src/places.json
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), D = path.join(__dirname, '..'), L = f => path.join(D, 'look', f), OUT = path.join(D, 'media'), what = process.argv.slice(2), all = !what.length;
const LAST = ['shore', 'kitchen', 'attic'].map(n => 'fig-' + n + '.js'), figs = fs.readdirSync(path.join(D, 'look')).filter(f => /^fig-.*\.js$/.test(f)).sort((a, b) => LAST.indexOf(a) - LAST.indexOf(b)), cards = require('../content/cards.json').cards;
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => { console.log('page', e.message); process.exitCode = 1; });
  await p.setContent('<canvas id=c></canvas>'); for (const f of ['vendor/three.min.js', 'clay.js', 'figures.js', ...figs, 'set.js']) await p.addScriptTag({ path: L(f) }); await p.addScriptTag({ path: path.join(D, 'src/coaches.js') }); await p.addScriptTag({ path: path.join(__dirname, 'bake-page.js') });
  const put = (n, u) => fs.writeFileSync(path.join(OUT, n + '.webp'), Buffer.from(u.split(',')[1], 'base64'));
  if (all || what.includes('figs')) { const own = [], lump = []; for (const c of cards.filter(c => !/S$/.test(c.id))) { const r = await p.evaluate(c => BAKE.fig(c), c); put('f-' + c.id, r.u); (r.own ? own : lump).push(c.id); } console.log('figures', own.length, 'still a plain lump:', lump.join(' ') || 'none'); }
  if (all || what.includes('faces')) for (const id of await p.evaluate(() => Object.keys(RCC))) put('t-' + id, await p.evaluate(i => BAKE.face(i), id));
  if (all || what.includes('places')) { const J = {}; for (const [n, w, h, k] of [['tall', 402, 724, 2], ['short', 375, 553, 2], ['wide', 1920, 1010, 1], ['mid', 1366, 768, 1]]) { for (const s of ['match', 'cards']) { const r = await p.evaluate(a => BAKE.place(...a), [s, w, h, k]); put(s + '-' + n, r.u); J[s + '-' + n] = { w, h, at: r.at }; } } fs.writeFileSync(path.join(D, 'src/places.json'), JSON.stringify(J)); put('clay', await p.evaluate(() => BAKE.plaque())); }
  await b.close();
})();
