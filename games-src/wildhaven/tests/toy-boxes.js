// Measures the true size of every drawn animal and writes src/toybox.js. Run after changing src/toyzoo.js or the animals of src/toyworld.js:
// node tests/toy-boxes.js   (tests/toy-check.js fails when a box is missing)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), S = path.join(__dirname, '..', 'src');
const Z = require(S + '/toyshore.js'), Wd = require(S + '/toyworld.js');
(async () => {
  const L = {}; for (let n = 401; n <= 528; n++) L[n] = Z.cut(n); for (let n = 601; n <= 622; n++) L[n] = Z.cut(n); L[651] = Z.cut(651); Wd.extra.forEach(k => { L[k] = Wd.animals[k](); });
  const b = await chromium.launch(), p = await b.newPage();
  const out = await p.evaluate(async L => { const o = {}; for (const k in L) { const c = document.createElement('canvas'); c.width = 340; c.height = 340; const g = c.getContext('2d'), i = new Image();
    i.src = URL.createObjectURL(new Blob(['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -100 340 340" width="340" height="340">' + L[k] + '</svg>'], { type: 'image/svg+xml' })); await i.decode(); g.drawImage(i, 0, 0);
    const d = g.getImageData(0, 0, 340, 340).data; let a = 340, t = 340, r = 0, m = 0; for (let y = 0; y < 340; y++) for (let x = 0; x < 340; x++) if (d[(y * 340 + x) * 4 + 3] > 90) { a = Math.min(a, x); r = Math.max(r, x); t = Math.min(t, y); m = Math.max(m, y); } o[k] = [a - 50, t - 100, r - a + 1, m - t + 1]; } return o; }, L);
  fs.writeFileSync(S + '/toybox.js', '/* measured by tests/toy-boxes.js: [x, y, width, height] of every drawn animal */\nvar WH_TOYBOX = ' + JSON.stringify(out) + ';\nif (typeof module !== \'undefined\') module.exports = WH_TOYBOX;\n');
  console.log(Object.keys(out).length + ' boxes'); await b.close();
})();
