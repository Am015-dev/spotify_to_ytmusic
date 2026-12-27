// Shared by the newcomer-*.js checks: the built page on a phone (touch) and a laptop, with a tiny pass / fail tally.
const { chromium } = require('playwright'); const gx = require('../../scripts/gx-serve.js'); const path = require('path');
let fails = 0;
const check = (name, ok, info) => { if (!ok) fails++; console.log(ok ? 'ok  ' : 'FAIL', name, ok ? '' : String(info || '')); };
async function both(run, query) {
  const url = await gx.url('wildhaven', { file: path.resolve(__dirname, '../wildhaven.html'), query: query || '' });
  const br = process.env.WK ? await require('playwright').webkit.launch() : await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  for (const [v, o] of [['phone', { viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true }], ['laptop', { viewport: { width: 2048, height: 1085 } }]]) {
    const p = await br.newPage(o); p.on('pageerror', e => check(v + ' page error', false, e.message));
    await p.goto(url); await p.waitForTimeout(700);
    await run(p, v); await p.close();
  }
  await br.close();
}
const done = () => { console.log(fails ? fails + ' FAIL' : 'all PASS'); process.exit(fails ? 1 : 0); };
module.exports = { both, check, done };
