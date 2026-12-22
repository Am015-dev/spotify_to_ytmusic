// Every bird of every box, laid in the hand, for sale and on my mat of the real table: is any word cut, squeezed or under the smallest size?
//   node tests/card-fit.js [sizes, default all]
const { chromium } = require('playwright'), path = require('path');
const SZ = { pc: [2048, 1146], fh: [1920, 1080], sm: [1366, 768], ph: [402, 724], xs: [375, 667] };
(async () => {
  const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), list = process.argv[2] ? process.argv[2].split(',') : Object.keys(SZ); let bad = 0;
  await Promise.all(list.map(async k => {
    const [w, h] = SZ[k], p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('file://' + path.join(__dirname, '..', 'perch-and-plume.html')); await p.waitForTimeout(400);
    const r = await p.evaluate(async min => {
      const out = {}, add = (t, id) => { (out[t] = out[t] || []).push(id); }, frame = () => new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q)));
      UI.fast = true; tutStart(); UI.sel = null; const all = PP.DATA.birds.concat(...Object.values(PP.DATAX).map(y => y.birds)).map(x => x.id), clip = e => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
      for (let i = 0; i < all.length; i += 5) {
        const five = all.slice(i, i + 5); G.pl[0].hand = five.slice(); UI.ord = {}; G.tray = five.slice(0, 3); G.pl[0].food = { grub: 0, seed: 0, fish: 0, berry: 0, rodent: 0 };
        G.pl[0].board[0] = five.map(id => ({ id, eggs: PP.B[id].e, cache: 1, tuck: 1 })); render(); await frame();
        five.forEach(id => {
          const c = document.querySelector(`#hand .bird[data-id="${id}"]`), bd = c.querySelector('.bk-body'), cr = c.getBoundingClientRect();
          if (clip(bd) || bd.getBoundingClientRect().bottom > cr.bottom + 1) add('hand text cut', id); if (c.querySelector('.bk-pic').getBoundingClientRect().height < 34) add('hand picture under 34 px', id);
        });
        document.querySelectorAll('#shop .bird').forEach(c => { const bd = c.querySelector('.bk-body'); if (clip(bd) || bd.getBoundingClientRect().bottom > c.getBoundingClientRect().bottom + 1) add('tray text cut', c.getAttribute('aria-label').split(',')[0]); });
        document.querySelectorAll('#mat .pc').forEach((c, j) => { const n = c.querySelector('.pn'); if (n.offsetWidth && n.scrollWidth > n.clientWidth + 1) add('mat name cut', five[j]); });
      }
      const small = {}; document.querySelectorAll('#tb *').forEach(e => { if (![...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) return; const s = getComputedStyle(e), q = e.getBoundingClientRect(); if (q.width && s.visibility !== 'hidden' && parseFloat(s.fontSize) < min) small[e.className || e.tagName] = s.fontSize; });
      if (Object.keys(small).length) out['text too small'] = [JSON.stringify(small)]; return out;
    }, w >= 1000 ? 16 : 14);
    const ks = Object.keys(r); if (ks.length) bad++; console.log((ks.length ? 'FAIL ' : 'PASS ') + 'card-fit ' + k + ks.map(x => `\n   ${x}: ${r[x].length}, e.g. ${r[x].slice(0, +process.env.SHOW || 4).join(', ')}`).join(''));
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
