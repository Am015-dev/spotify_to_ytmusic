// "I know this" skips each stage, and closing and coming back stays at the same stage. Real taps.  node skip-resume.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), c = await b.newContext({ viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true }), p = await c.newPage(), errors = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + path.join(__dirname, '..', '..', 'perch-and-plume.html')); await p.waitForTimeout(400);
  const card = () => p.evaluate(() => { const e = document.getElementById('fgcard'); return e ? e.dataset.card : null; });
  const wait = async id => { await p.waitForFunction(i => { const e = document.getElementById('fgcard'); return e && e.dataset.card === i; }, id, { timeout: 8000 }); };
  const tap = async s => { await p.locator(s).first().tap(); await p.waitForTimeout(250); };
  await tap('[data-t="first"]'); await wait('open1'); await tap('[data-fg="skip"]'); await wait('done1');
  await p.reload(); await p.waitForTimeout(500); await tap('[data-t="resume"]'); await wait('done1'); console.log('resume on a closing card:', await card());
  await tap('[data-fg="go"]'); await tap('[data-fg="go"]'); await p.reload(); await p.waitForTimeout(500); await tap('[data-t="resume"]'); await p.waitForTimeout(800);
  console.log('resume inside stage 2:', await p.textContent('#rnd'), 'card', await card());
  await tap('[data-t="first"]').catch(() => {});
  await p.evaluate(() => showTitle()); await tap('[data-t="first"]'); await wait('open1');
  for (let s = 1; s <= 3; s++) { await tap('[data-fg="skip"]'); await wait('done' + s); await tap('[data-fg="go"]'); await wait('open' + (s + 1)); }
  await tap('[data-fg="skip"]'); await wait('end'); await tap('[data-fg="full"]'); await p.waitForTimeout(1200);
  const setup = await p.evaluate(() => !document.getElementById('setup').hidden && document.getElementById('result').hidden);
  console.log(errors.length || !setup ? 'FAIL ' + errors.join('; ') + ' setup=' + setup : 'PASS skip-resume'); await b.close(); process.exit(errors.length || !setup ? 1 : 0);
})();
