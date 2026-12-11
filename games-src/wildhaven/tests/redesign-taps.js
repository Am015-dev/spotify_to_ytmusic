// Owner complaints, proved with REAL taps (no page JS clicks): a card can be read without playing it; every rival's table opens and you
// come back; no distractions (<= 4 top icons, no toast/overlay outside the table, nothing covering the table while no window is open);
// text >= 13 px; the table re-lays out on resize. Sizes: Chromium 1912x936 + 1280x720, WebKit iPhone 15 portrait + landscape.
//   GX_URL=http://127.0.0.1:8779 PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk NODE_PATH=$(npm root -g) node games-src/wildhaven/tests/redesign-taps.js [--shots dir]
// (serve the build first: node games-src/scripts/gx-serve.js games-src/.staging 8779). Exit 1 on any failure.
const pw = require('playwright'), fs = require('fs');
const BASE = (process.env.GX_URL || 'http://127.0.0.1:8779') + '/wildhaven/';
const a = process.argv.slice(2), SHOTS = a.includes('--shots') ? a[a.indexOf('--shots') + 1] : ''; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const RUNS = [
  { name: 'chromium-1912x936', eng: 'chromium', ctx: { viewport: { width: 1912, height: 936 } }, resize: { width: 1366, height: 768 } },
  { name: 'chromium-1280x720', eng: 'chromium', ctx: { viewport: { width: 1280, height: 720 } }, resize: { width: 1912, height: 936 } },
  { name: 'webkit-iphone15-portrait', eng: 'webkit', ctx: { ...pw.devices['iPhone 15'] }, resize: { width: 852, height: 393 } },
  { name: 'webkit-iphone15-landscape', eng: 'webkit', ctx: { ...pw.devices['iPhone 15 landscape'] }, resize: { width: 393, height: 852 } },
];
const STATE = () => ({ log: G.log.length, hand: G.pl[WHP.seat()].hand.length, zoo: G.pl[WHP.seat()].zoo.length, money: G.pl[WHP.seat()].money, pend: G.pend.length });
const SCREEN = () => {   // what sits on screen outside the table, and the smallest text
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > .05; };
  const icons = [...document.querySelectorAll('.gx-bar button')].filter(vis).length;
  const outside = [...document.querySelectorAll('body > *:not(script):not(.gx-app):not(#gxscn-tag), .gx-app > *:not(#wht):not(.gx-bar):not(.gx-main)')].filter(e => vis(e) && !e.closest('.gx-drawer,.gx-scrim')).map(e => e.id || e.className);
  let min = 99, minT = ''; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) { const e = n.parentElement, t = n.textContent.trim(); if (!t || !e || e.closest('#gxscn-tag,script,style,[hidden]')) continue; if (!vis(e)) continue;
    let op = 1; for (let x = e; x; x = x.parentElement) op *= +getComputedStyle(x).opacity; if (op < .05) continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
    const px = parseFloat(getComputedStyle(e).fontSize); if (px < min) { min = px; minT = t.slice(0, 20); } }
  const bw = document.querySelector('#wht .wht-boardwrap.wht-big, #wht .wht-rival.wht-big'), r = bw && bw.getBoundingClientRect();
  return { icons, outside, minPx: min, minT, board: r ? Math.round(r.width) + 'x' + Math.round(r.height) : 'none', hscroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
};
async function tap(page, sel, touch) { const e = page.locator(sel).first(); await e.waitFor({ state: 'visible', timeout: 5000 }); if (touch) await e.tap(); else await e.click(); await page.waitForTimeout(700); }
(async () => {
  let bad = 0; const out = [];
  for (const R of RUNS) {
    const br = await pw[R.eng].launch(R.eng === 'chromium' && fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), ctx = await br.newContext(R.ctx), page = await ctx.newPage(), touch = !!R.ctx.hasTouch, errs = [];
    page.on('pageerror', e => errs.push(e.message));
    const fail = m => { bad++; out.push('FAIL ' + R.name + ': ' + m); }, ok = m => out.push('ok   ' + R.name + ': ' + m);
    try {
      // 1. read a playable card without playing it, then a second card, then close
      await page.goto(BASE + '?scn=wh-lift'); await page.waitForFunction(() => window.WHT && document.querySelector('#wht .wht-hand .wht-card.wht-lit'), null, { timeout: 15000 }); await page.waitForTimeout(800);
      const s0 = await page.evaluate(SCREEN); s0.icons <= 4 && !s0.outside.length && !s0.hscroll ? ok('table: ' + s0.icons + ' top icons, nothing outside, board ' + s0.board) : fail('distraction ' + JSON.stringify(s0));
      s0.minPx >= 13 ? ok('smallest text ' + s0.minPx + 'px') : fail('text ' + s0.minPx + 'px "' + s0.minT + '"');
      const before = await page.evaluate(STATE);
      await tap(page, '#wht .wht-hand .wht-card.wht-lit', touch);
      const z = await page.evaluate(() => !!document.querySelector('.gx-drawer.on .wh-zoom .wh-card')), after = await page.evaluate(STATE);
      z && JSON.stringify(before) === JSON.stringify(after) ? ok('tap a playable card: it opens to read, nothing played') : fail('card view: zoom ' + z + ' state ' + JSON.stringify(before) + ' -> ' + JSON.stringify(after));
      if (SHOTS) await page.screenshot({ path: SHOTS + '/' + R.name + '-card.png' });
      const cover = await page.evaluate(() => { const d = document.querySelector('.gx-drawer.on').getBoundingClientRect(); return [...document.querySelectorAll('#wht .wht-act, #wht .wht-purse, #wht .wht-hand .wht-card')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 3 && getComputedStyle(e).display !== 'none' && r.right > d.left + 2 && r.left < d.right - 2 && r.bottom > d.top + 2 && r.top < d.bottom - 2; }).length; });
      if (!touch && R.ctx.viewport.width >= 1000) cover === 0 ? ok('the card window stands beside the table (covers 0 cards/coins)') : fail('card window covers ' + cover + ' table controls');
      await page.keyboard.press('Escape'); await page.waitForTimeout(500);
      (await page.evaluate(() => !document.querySelector('.gx-drawer.on'))) && JSON.stringify(await page.evaluate(STATE)) === JSON.stringify(before) ? ok('close: back to the table, state unchanged') : fail('close did not return to the table');
      // 2. every rival's table, then back to yours
      await page.goto(BASE + '?scn=wh-seats'); await page.waitForFunction(() => window.WHT && document.querySelectorAll('#wht .wht-seat').length === 3, null, { timeout: 15000 }); await page.waitForTimeout(800);
      for (const s of [1, 2]) {
        await tap(page, `#wht .wht-seat[data-seat="${s}"]`, touch);
        const v = await page.evaluate(s => ({ rival: document.querySelector('#wht').classList.contains('wht-v-rival'), on: (document.querySelector('#wht .wht-seat.wht-on') || {}).getAttribute && document.querySelector('#wht .wht-seat.wht-on').getAttribute('data-seat'), map: !!document.querySelector('#wht .wht-rival.wht-big .wh-mapsvg, #wht .wht-rival.wht-big svg') }), s);
        v.rival && v.on === String(s) && v.map ? ok('seat ' + s + ': that rival\'s zoo fills the table') : fail('seat ' + s + ' ' + JSON.stringify(v));
        if (SHOTS) await page.screenshot({ path: SHOTS + '/' + R.name + '-rival' + s + '.png' });
      }
      await tap(page, '#wht .wht-seat[data-seat="0"]', touch);
      (await page.evaluate(() => document.querySelector('#wht').classList.contains('wht-v-zoo'))) ? ok('your seat: back to your zoo') : fail('your seat did not bring your zoo back');
      // 3. resize: the table re-lays out, nothing scrolls sideways, text stays >= 13 px
      // shortcut: WebKit's emulator keeps the old layout viewport after setViewportSize (page stays 343 px tall), so a phone turn is proved in
      // Chromium with the same iPhone 15 descriptor; upgrade when Playwright WebKit emulates rotation
      let rp = page, rb = null; if (R.eng === 'webkit') { rb = await pw.chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}); rp = await (await rb.newContext(R.ctx)).newPage(); await rp.goto(BASE + '?scn=wh-seats'); await rp.waitForFunction(() => window.WHT && document.querySelector('#wht .wht-seat'), null, { timeout: 15000 }); await rp.waitForTimeout(1200); }
      const b1 = (await rp.evaluate(SCREEN)).board; await rp.setViewportSize(R.resize); await rp.waitForTimeout(1500);
      const s1 = await rp.evaluate(SCREEN); if (SHOTS) await rp.screenshot({ path: SHOTS + '/' + R.name + '-resized.png' }); if (rb) await rb.close();
      s1.board !== b1 && s1.board !== 'none' && +s1.board.split('x')[1] > 200 && !s1.hscroll && s1.minPx >= 13 && s1.icons <= 4 ? ok((rb ? '(chromium, same device) ' : '') + 'resize ' + R.resize.width + 'x' + R.resize.height + ': board ' + b1 + ' -> ' + s1.board + ', text >= ' + s1.minPx + 'px') : fail('resize ' + JSON.stringify(s1) + ' was ' + b1);
    } catch (e) { fail('threw ' + e.message.split('\n')[0]); }
    errs.length ? fail('page errors: ' + errs.slice(0, 2).join(' | ')) : 0;
    await br.close();
  }
  console.log(out.join('\n')); console.log(bad ? bad + ' FAIL' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
