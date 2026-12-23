// The title: which boxes are on at the first visit, base box only, our pick, all extras, memory, and what a game then starts with.   node extras-ui.js (run build.py first)
const { chromium } = require('playwright'), assert = require('assert'), path = require('path'), PICK = ['ridge', 'lodgers', 'players', 'plans'];
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 402, height: 724 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(5000);
  await p.addInitScript(() => { localStorage.setItem('hb_offer', '1'); if (!sessionStorage.x) { sessionStorage.x = 1; localStorage.setItem('hb_boxes', '{"water":false}'); } });   // the old default was saved under this key: it does not count
  const open = async () => { await p.goto('file://' + path.join(__dirname, 'hollowbough.html')); await p.waitForSelector('.xbox summary'); }, line = () => p.textContent('.xbox summary');
  const start = async () => { await p.click('[data-a=play]'); const g = await p.evaluate(() => [UI.mode, Object.keys(G.x || {}).sort().join()]); await open(); return g; }, set = async v => { await p.click('.xbox summary'); await p.click(`[data-a=boxes][data-v=${v}]`); };
  await open(); assert.match(await line(), /^With 4 extras: The Bell Ridge/); assert.match(await p.textContent('[data-a=play]'), /With 4 extras/); assert.deepStrictEqual(await start(), ['vs', PICK.slice().sort().join()]);
  await set('none'); assert.strictEqual(await line(), 'Base box only'); assert.deepStrictEqual(await start(), ['vs', '']); assert.strictEqual(await line(), 'Base box only');
  await set('all'); assert.match(await line(), /With 8 extras/); assert.strictEqual((await start())[1].split(',').length, 8);
  await set('pick'); await p.click('[data-a=box][data-v=water]'); assert.match(await line(), /With 5 extras/); assert.ok((await start())[1].includes('water'));
  assert.strictEqual(await p.evaluate(() => { newGame('guided', {}); return Object.keys(G.x || {}).length; }), 0);   // the first game and the lessons stay the base box
  assert.deepStrictEqual(errs, []); await b.close(); console.log('PASS extras-ui');
})().catch(e => { console.log('FAIL extras-ui', e.message); process.exit(1); });
