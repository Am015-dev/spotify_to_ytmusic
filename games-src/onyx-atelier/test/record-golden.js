// One-off: record test/golden.json by running the golden stream inside the built game page (the browser's copy of the rules).
// node test/record-golden.js   (only re-run on purpose, when a rule change is meant to change results)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, '..', 'onyx-atelier.html'));
  await p.addScriptTag({ path: path.join(__dirname, 'golden-stream.js') });
  const out = await p.evaluate(() => GOLDEN_CASES.map(c => goldenStream(OE, OAI, c[0], c[1], c[2])));
  fs.writeFileSync(path.join(__dirname, 'golden.json'), JSON.stringify(out, null, 1) + '\n');
  console.log('recorded', out.length, 'games from the browser'); await b.close();
})();
