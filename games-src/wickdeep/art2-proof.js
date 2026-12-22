// Art proof: node art2-proof.js  -> proof/art2/{phone,pc}-*.png  (402x874 and 1366x768)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const OUT = path.join(__dirname, 'proof/art2'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [tag, vp, mob] of [['phone', { width: 402, height: 874 }, true], ['pc', { width: 1366, height: 768 }, false]]) {
    const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: mob, isMobile: mob });
    const p = await ctx.newPage(); await p.addInitScript(() => localStorage.setItem('wickdeep-rival', 'run'));   // bots do not tap through the monsters' turn
    
    p.on('pageerror', e => errs.push(tag + ' PAGEERROR ' + e.message)); p.on('console', m => { if (['error', 'warning'].includes(m.type())) errs.push(tag + ' ' + m.text()); });
    await p.goto('file://' + path.resolve(__dirname, 'wickdeep.html')); await p.waitForTimeout(700); await p.evaluate(() => [].slice.call(document.querySelectorAll('button')).filter(b => /^skip$/i.test(b.textContent.trim())).forEach(b => b.click())); await p.waitForTimeout(300);
    const shot = async n => { await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/${tag}-${n}.png` }); };
    await shot('1-title');
    await p.evaluate(() => { CAMP = C.newCamp(D.HERO_ORDER, 0); showBrief(1); }); await p.waitForTimeout(400);
    await p.evaluate(() => { try { showCamp(); } catch (e) { } }); await shot('2-map');
    await p.evaluate(() => { try { showBrief(1); } catch (e) { } }); await shot('3-brief');
    await p.evaluate(() => { try { showBrief(25); } catch (e) { } }); await shot('3b-brief-boss');
    await p.evaluate(() => { try { showHero(0); } catch (e) { } }); await shot('4-hero-shop');
    await p.evaluate(() => {
      var rows = { hero: Object.keys(D.HERO).map(k => [k, D.HERO[k].tile]), mon: Object.keys(D.MON).map(k => [k, D.MON[k].tile]), boss: Object.keys(D.BOSS).map(k => [k, D.BOSS[k].tile]), sum: Object.keys(D.SUMMON).map(k => [k, D.SUMMON[k].tile]), item: D.ITEM.map(i => [i.id, WD_ARTN.item[i.id]]), el: Object.keys(D.EL_NAME).map(k => [k, WD_ARTN.el[k]]), cond: Object.keys(WD_ARTN.cond).map(k => [k, WD_ARTN.cond[k]]), tile: [].concat.apply([], Object.keys(TILE).map(k => [].concat(TILE[k]).map((n, i) => [k + i, n]))) };
      var h = '<div id="sheet" style="position:fixed;inset:0;z-index:99999;background:#222;overflow:auto;padding:4px;color:#eee;font:10px sans-serif">';
      Object.keys(rows).forEach(k => { h += '<div style="margin:4px 0;font-weight:700">' + k + ' (' + rows[k].length + ')</div><div style="display:flex;flex-wrap:wrap;gap:3px">'; rows[k].forEach(([id, n]) => { n = String(n).replace('dk:', '').replace('!open', ''); var u = WD_DK[n]; h += '<span style="width:64px;text-align:center;background:#111">' + (u ? '<img src="' + u + '" style="width:60px;height:60px;object-fit:contain;display:block;margin:auto">' : '<b style="color:#f66">NONE</b>') + id + '</span>'; }); h += '</div>'; });
      document.body.insertAdjacentHTML('beforeend', h + '</div>');
    });
    await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/${tag}-5-sheet.png` });
    await p.evaluate(() => { document.getElementById('sheet').scrollTop = 99999; }); await p.waitForTimeout(200);
    await p.screenshot({ path: `${OUT}/${tag}-5b-sheet.png` });
    await p.evaluate(() => localStorage.clear());
    await p.goto('file://' + path.resolve(__dirname, 'wickdeep.html') + '?scn=wd-board'); await p.waitForTimeout(2500); await p.evaluate(() => [].slice.call(document.querySelectorAll('button')).filter(b => /^skip$/i.test(b.textContent.trim())).forEach(b => b.click())); await p.waitForTimeout(300);
    await p.evaluate(() => { try { G.figs.forEach((f, i) => { if (f.pos) { f.cond = f.cond || {}; if (i % 2) { f.cond.poi = 1; f.cond.stn = 1; } else { f.cond.str = 1; f.cond.wnd = 1; } } }); draw(); } catch (e) { } });
    await shot('6-board');
  }
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
