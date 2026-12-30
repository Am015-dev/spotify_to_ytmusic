// The start card's small map and the faded table texts (owner, 22 Dec "a mess", 30 Dec "not readable at all"):
// no points disc cut by the picture or on another disc; phase steps and nation numbers at least 4.5:1.   node tools/aim-test.js [built page]
const { chromium } = require('playwright'), path = require('path');
const PAGE = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, '../../../games/gloamwar/index.html'));
(async () => {
  const b = await chromium.launch(); setTimeout(() => process.exit(3), 55000); let bad = 0;
  for (const [z, o] of [['phone', { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true }], ['laptop', { viewport: { width: 2048, height: 1146 } }]]) {
    const p = await (await b.newContext(o)).newPage(), fails = [];
    await p.goto(PAGE + '?scn=gw-table'); await p.waitForSelector('.t2say');
    const texts = await p.evaluate(() => [...document.querySelectorAll('#dkPhase i, .nats .st em, .t2say')].filter(e => e.getClientRects().length).map((e, i) => { e.dataset.ct = i; let a = 1; for (let x = e; x; x = x.parentElement) a *= +getComputedStyle(x).opacity; const c = getComputedStyle(e).color.match(/[\d.]+/g).map(Number), r = document.createRange(); r.selectNodeContents(e); const q = r.getBoundingClientRect(); return { s: e.textContent.slice(0, 20), c, a, x: q.x, y: q.y, w: q.width, h: q.height, now: e.className === 'now' }; }).filter(t => !t.now && t.w));
    await p.addStyleTag({ content: '*{color:transparent!important;text-shadow:none!important}' });
    const png = (await p.screenshot()).toString('base64');
    fails.push(...await p.evaluate(async ([png, T]) => {
      const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0);
      const L = v => { const f = x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; return .2126 * f(v[0]) + .7152 * f(v[1]) + .0722 * f(v[2]); };
      return T.map(t => { const d = g.getImageData(t.x, t.y, t.w | 0 || 1, t.h | 0 || 1).data, m = [0, 0, 0]; for (let k = 0; k < d.length; k += 4) for (let j = 0; j < 3; j++) m[j] += d[k + j]; const bg = m.map(v => v / (d.length / 4)), x = L(bg.map((v, j) => t.c[j] * t.a + v * (1 - t.a))), y = L(bg), r = (Math.max(x, y) + .05) / (Math.min(x, y) + .05); return r < 4.5 ? '"' + t.s + '" ' + r.toFixed(2) + ':1' : ''; }).filter(Boolean);
    }, [png, texts]));
    await p.goto(PAGE); await p.click('text=Play the full war'); await p.waitForSelector('.aimap circle');
    fails.push(...await p.evaluate(() => {
      const svg = document.querySelector('.aimap svg'), v = svg.viewBox.baseVal, C = [...svg.querySelectorAll('g.g circle, g.d circle')].map(c => ({ x: c.cx.baseVal.value, y: c.cy.baseVal.value, r: c.r.baseVal.value })), out = [];
      C.forEach((a, i) => { if (a.x - a.r < v.x || a.y - a.r < v.y || a.x + a.r > v.x + v.width || a.y + a.r > v.y + v.height) out.push('disc ' + i + ' cut by the edge'); C.slice(i + 1).forEach((b, j) => { if (Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r) out.push('discs ' + i + ' and ' + (i + 1 + j) + ' on each other'); }); });
      return out;
    }));
    console.log(z, fails.length ? 'FAIL ' + fails.join(' | ') : 'ok'); bad += fails.length;
  }
  process.exit(bad ? 1 : 0);
})();
