// "text not topmost" check (gx-scenario.js coverOf) with text that lets touches through (pointer-events:none).
//   node shell/test-cover-of.js   prints PASS/FAIL per case, exit 1 on a failure.
// (a) a pointer-events:none tag painted ABOVE a coloured box: not reported (the tag is on top, nothing covers it)
// (b) the same tag painted BELOW an opaque coloured box: reported
// (c) a real button whose label is covered by another opaque box: reported
// Also: the tag's style attribute is the same after boardAudit().
const PW = (() => { try { return require('playwright'); } catch (e) { return require('../../node_modules/playwright'); } })();
const path = require('path');

const PAGE = `<!doctype html><html><head><meta charset="utf-8"><style>
  body { margin: 0; font: 16px sans-serif; }
  .box { position: absolute; left: 20px; top: 20px; width: 300px; height: 160px; background: #c03030; }
  .tag { position: absolute; left: 60px; top: 60px; font-size: 16px; color: #fff; background: transparent; pointer-events: none; }
  button { position: absolute; left: 20px; top: 240px; font-size: 16px; padding: 8px 14px; }
  .cover { position: absolute; left: 10px; top: 230px; width: 200px; height: 50px; background: #203080; }
</style></head><body>%BODY%</body></html>`;

const CASES = {
  a: { name: 'pointer-events:none tag above a box', body: '<div class="box"></div><div class="tag" id="t" style="z-index:2">Points 40</div>', expect: false },
  b: { name: 'pointer-events:none tag below an opaque box', body: '<div class="tag" id="t" style="z-index:1">Points 40</div><div class="box" style="z-index:2"></div>', expect: true },
  c: { name: 'button label covered by an opaque box', body: '<button id="t" style="z-index:1">Start game</button><div class="cover" style="z-index:3"></div>', expect: true },
};

async function run(browser, key) {
  const c = CASES[key];
  const page = await browser.newPage({ viewport: { width: 500, height: 400 } });
  // gx-scenario.js is inert without ?scn=, so the page is served at a URL carrying one; setContent then keeps that URL
  await page.route('https://gns.test/**', r => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><html><body></body></html>' }));
  await page.goto('https://gns.test/?scn=cover-of');
  await page.setContent(PAGE.replace('%BODY%', c.body));
  await page.addScriptTag({ path: path.join(__dirname, 'gx-scenario.js') });
  const res = await page.evaluate(() => {
    const t = document.getElementById('t'), before = t.getAttribute('style');
    const found = window.GXS.boardAudit();
    return { found, before, after: t.getAttribute('style') };
  });
  await page.close();
  const hit = res.found.filter(m => /text not topmost|covered|cut by/.test(m) && (key === 'c' ? /Start game/.test(m) : /Points 40/.test(m)));
  const reported = hit.length > 0;
  const styleOk = res.before === res.after;
  const ok = reported === c.expect && styleOk;
  console.log((ok ? 'PASS' : 'FAIL') + ' (' + key + ') ' + c.name + ': ' + (reported ? 'reported' : 'not reported') + (styleOk ? '' : ' | style attribute changed: "' + res.before + '" -> "' + res.after + '"') + (hit.length ? '\n     ' + hit.join('\n     ') : ''));
  return ok;
}

(async () => {
  let browser;
  try { browser = await PW.chromium.launch(); }
  catch (e) { browser = await PW.chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); }
  let fails = 0;
  try {
    for (const k of Object.keys(CASES)) if (!(await run(browser, k))) fails++;
  } finally { await browser.close(); }
  console.log(fails ? fails + ' case(s) failed' : 'all cases passed');
  process.exitCode = fails ? 1 : 0;
})().catch(e => { console.error(e); process.exitCode = 1; });
