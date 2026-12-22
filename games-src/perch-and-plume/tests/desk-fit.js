// The laptop desk: all 170 birds in the hand (5 and 7 cards) and in the row for sale; no text past its card, a picture left on every card, the hand inside the screen, no thing on the desk covering another.
//   node tests/desk-fit.js [url] [2048x1146,1638x917,1366x768]
const { chromium } = require('playwright'), path = require('path');
const URL = process.argv[2] || 'file://' + path.join(__dirname, '../perch-and-plume.html'), SIZES = (process.argv[3] || '2048x1146,1638x917,1366x768').split(',');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  await Promise.all(SIZES.map(async z => {
    const [W, H] = z.split('x').map(Number), p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage(); await p.goto(URL); await p.waitForFunction(() => typeof startGame === 'function');
    const r = await p.evaluate(() => {
      UI.fast = true; startGame({ seats: [{ name: 'You', kind: 'human', face: 'you' }, { name: 'Fern', kind: 'ai', lvl: 'normal', face: 'pip' }], mode: 'vs', seed: 4, first: 0, prep: G => { PP.performMove(G, PPAI.setup(G, 0), 0); PP.performMove(G, PPAI.setup(G, 1), 1); } });
      const out = [], all = PP.DATA.birds.map(b => b.id), rc = e => e.getBoundingClientRect(), names = id => PP.B[id].n; let least = 999;
      [5, 7].forEach(n => { for (let i = 0; i < all.length; i += n) {
        G.pl[0].hand = all.slice(i, i + n); G.tray = all.slice(i, i + 3).concat([null, null, null]).slice(0, 3); UI.pickBird = false; render();
        document.querySelectorAll('#hand .bc').forEach(c => { c.style.transform = 'none'; const k = rc(c), body = c.querySelector('.bk-body'), pic = rc(c.querySelector('.bk-pic')), nm = names(G.pl[0].hand[+c.dataset.i]); least = Math.min(least, pic.height); [...body.children].forEach(e => { const q = rc(e); if (q.height && (q.bottom > k.bottom + 1 || (n === 5 && q.right > k.right + 1))) out.push('hand ' + n + ' ' + nm + ' ' + e.className); if (e.scrollWidth > e.clientWidth + 2 && !/bk-nm/.test(e.className) && n === 5) out.push('hand cut ' + nm + ' ' + e.className); }); const v = rc(c.querySelector('.vpb')); ['.bk-nm', '.hbs', '.bk-cost', '.bk-pw'].forEach(z => { const q = rc(c.querySelector(z)); if (v.right > q.left + 1 && v.left < q.right - 1 && v.bottom > q.top + 1 && v.top < q.bottom - 1) out.push('points badge on ' + z + ' ' + nm); }); if (k.bottom > innerHeight) out.push('hand below the screen ' + nm); if (pic.height < 34) out.push('no picture ' + nm + ' ' + Math.round(pic.height)); });
        document.querySelectorAll('#tray .bc').forEach((c, j) => { const k = rc(c), x = c.querySelector('.bk-body'); if (x.scrollHeight > x.clientHeight + 1 || rc(c.querySelector('.nm')).right > k.right + 1) out.push('for sale ' + names(G.tray[j]) + ' ' + x.scrollHeight + '/' + x.clientHeight); });
      } });
      const box = ['#opps', '#feeder', '#tray', '#deckb', '#foodrow', '#mat', '#hand', '#fernbd', '#sidegoals', '#dock'].map(s => [s, rc(document.querySelector(s))]);
      box.forEach(([s, a], i) => { if (a.left < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) out.push('off the screen ' + s); box.slice(i + 1).forEach(([t, c]) => { const w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (w > 2 && h > 2) out.push(s + ' covers ' + t); }); });
      return { out: [...new Set(out)], least: Math.round(least) };
    });
    if (r.out.length) bad++; console.log(z, r.out.length, 'faults, smallest picture', r.least, r.out.slice(0, 14).join(' | '));
  }));
  await b.close(); console.log((bad ? 'FAIL' : 'PASS') + ' desk-fit'); process.exit(bad ? 1 : 0);
})();
