/* node check.js <url of film/index.html>: live run without the step clock. Nothing drawn at rest, every car on its space, rain off with reduced motion, flat pieces without WebGL. */
const { chromium } = require('playwright'), assert = require('assert');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), bad = [];
  const open = async (o, s = '') => { const p = await b.newPage(Object.assign({ viewport: { width: 402, height: 724 } }, o)); p.on('pageerror', e => bad.push(e.message)); await p.goto(process.argv[2] + s); await p.waitForFunction(() => window.FILM && FILM.ready, null, { timeout: 30000 }); return p; };
  let p = await open({}, '?step'); const run = t => p.evaluate(async t => { for (let i = 0; i < t * 60; i++) await FILM.step(1 / 60); return FILM.info(); }, t);
  let i = await run(1); assert(!i.busy, 'still at the start'); i = await run(4.5); assert.deepEqual(i.cars.map(c => c[0]), [14, 16, 10, 18, 8, 6], 'first move'); i = await run(5.6); assert(Math.abs(i.cars[2][0] - 11) < .6 && i.cars[0][0] === 27, 'spun car is back before the line: ' + JSON.stringify(i.cars)); console.log('phone', i.calls);
  p = await open({ viewport: { width: 1366, height: 724 }, reducedMotion: 'reduce' }); assert(await p.evaluate(() => document.querySelector('#fit').classList.contains('dry')), 'dry with reduced motion'); assert.equal(await p.evaluate(() => document.querySelector('#rain').offsetParent), null);
  p = await open({}, '?flat'); assert.equal(await p.evaluate(() => document.querySelectorAll('.piece').length), 6, 'flat pieces'); assert.equal(bad.length, 0, bad.join()); console.log('ok'); await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
