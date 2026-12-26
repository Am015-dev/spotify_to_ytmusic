// The title: which boxes are on at the first visit, base box only, all extras, memory, boxes that are gone, and what a game then starts with.   node extras-ui.js (run build.py first)
const { chromium } = require('playwright'), assert = require('assert'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 402, height: 724 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(5000);
  await p.addInitScript(() => { localStorage.setItem('hb_offer', '1'); if (!sessionStorage.x) { sessionStorage.x = 1; localStorage.setItem('hb_boxes', '{"water":false}'); } });   // the old default was saved under this key: it does not count
  const open = async () => { await p.goto('file://' + path.join(__dirname, 'hollowbough.html')); await p.waitForSelector('.xbox summary'); await p.waitForTimeout(250); }, line = () => p.textContent('.xbox summary');
  const start = async () => { await p.click('[data-a=play]'); const g = await p.evaluate(() => [UI.mode, Object.keys(G.x || {}).sort().join()]); await open(); return g; }, set = async v => { await p.click('.xbox summary'); await p.click(`[data-a=boxes][data-v=${v}]`); };
  await open(); assert.match(await line(), /^With 2 extras: The River Deep, The Jubilee/); assert.deepStrictEqual(await start(), ['vs', 'jubilee,river']);
  await set('none'); assert.strictEqual(await line(), 'Base box only'); assert.deepStrictEqual(await start(), ['vs', '']); assert.strictEqual(await line(), 'Base box only');
  await set('all'); assert.match(await line(), /With 2 extras/); if (!await p.$('[data-a=box]')) await p.click('.xbox summary');
  assert.deepStrictEqual(await p.$$eval('[data-a=box]', l => l.map(e => e.dataset.v)), ['river', 'jubilee']);
  await p.click('[data-a=box][data-v=river]'); assert.match(await line(), /With 1 extra: The Jubilee/); assert.deepStrictEqual(await start(), ['vs', 'jubilee']);
  for (const [old, want] of [['{"ridge":true,"water":true,"promos":true}', ''], ['{"ridge":true,"river":true}', 'river'], ['{"railway":true,"mist":true,"jubilee":true}', 'jubilee']]) { await p.evaluate(o => localStorage.setItem('hb_boxes2', o), old); await open(); assert.strictEqual((await start())[1], want); }   // a saved choice of a box that is gone is dropped
  assert.strictEqual(await p.evaluate(() => { newGame('vs', { boxes: { ridge: true } }); const s = JSON.stringify(G); return Object.keys(JSON.parse(s).x).join(); }), 'ridge');   // the engine still plays an old box, for an old save
  assert.strictEqual(await p.evaluate(() => { newGame('guided', {}); return Object.keys(G.x || {}).length; }), 0);   // the first game and the lessons stay the base box
  assert.deepStrictEqual(errs, []); await b.close(); console.log('PASS extras-ui');
})().catch(e => { console.log('FAIL extras-ui', e.message); process.exit(1); });
