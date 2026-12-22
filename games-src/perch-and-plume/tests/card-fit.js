// Every one of the 170 birds as a real card at both sizes: has its picture, nest, egg limit, points, habitats, food and power, and no text of it is cut.
//   node tests/card-fit.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), file = 'file://' + path.join(__dirname, '../perch-and-plume.html?scn=pp-board'); let bad = 0;
  await Promise.all([[402, 724, true], [375, 667, true], [2048, 1146, false], [1366, 768, false]].map(async ([w, h, touch]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage(); p.on('pageerror', e => { bad++; console.log(w, 'ERROR', e.message); });
    await p.goto(file); await p.waitForTimeout(1200);
    const out = await p.evaluate(async () => {
      const ids = PP.DATA.birds.map(x => x.id), miss = [], cut = {}, wait = ms => new Promise(r => setTimeout(r, ms));
      const urls = {}; for (const id of ids) { const u = toonURL(id); if (!u || urls[u]) miss.push(id); urls[u] = 1; }
      await Promise.all(ids.map(id => { const i = new Image(); i.src = toonURL(id); return i.decode().catch(() => miss.push('undrawable ' + id)); }));
      const over = (root, where) => root.forEach(card => {
        const nm = card.querySelector('.bk-nm').textContent, R = card.getBoundingClientRect();
        for (const s of ['.bk-pic img', '.vpb b', '.nst', '.bk-nm']) if (!card.querySelector(s)) miss.push(where + ' ' + nm + ' has no ' + s);
        card.querySelectorAll('.bk-nm,.hb,.ci,.bk-pw>span,.nst b,.vpb b').forEach(e => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); if (r.width && getComputedStyle(e).fontSize !== '0px' && (r.bottom > R.bottom + 1 || r.right > R.right + 1 || r.left < R.left - 1)) (cut[where] = cut[where] || new Set()).add(nm + ' ' + (e.className || e.parentNode.className).slice(0, 12) + ' ' + Math.round(Math.max(r.bottom - R.bottom, r.right - R.right))); });
      });
      const p = G.pl[0];
      for (let i = 0; i < ids.length; i += 5) {
        const five = ids.slice(i, i + 5); while (five.length < 5) five.push(ids[five.length]);
        p.hand = five.slice(); p.food = { grub: 9, seed: 9, fish: 9, berry: 9, rodent: 9 }; G.tray = five.slice(0, 3); UI.pickBird = true;
        p.board = [five.map(id => ({ id, eggs: 1, cache: 0, tuck: 0 })), five.map(id => ({ id, eggs: 0, cache: 2, tuck: 0 })), []];
        document.querySelectorAll('#bd [id],#hand').forEach(e => { e._h = null; }); render(); await wait(0);
        document.querySelectorAll('#hand .bc.big').forEach(e => { e.style.transform = 'none'; });
        over([...document.querySelectorAll('#hand .bc.big')], 'hand'); over([...document.querySelectorAll('#mat .bc')], 'mat'); over([...document.querySelectorAll('#tray .bc')], 'tray');
      }
      for (const id of ids) { showCard(id); over([...document.querySelectorAll('#pop .bc')], 'large'); }
      return { miss, cut: Object.fromEntries(Object.entries(cut).map(([k, v]) => [k, [...v]])), n: ids.length };
    });
    bad += out.miss.length; console.log(w + 'x' + h, out.n, 'birds, missing:', out.miss.slice(0, 6).join('; ') || 'none'); for (const k in out.cut) { bad += out.cut[k].length; console.log('  CUT', k, out.cut[k].length, out.cut[k].slice(0, 12).join(' | ')); }
    await c.close();
  }));
  await b.close(); console.log(bad ? 'FAIL ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
})();
