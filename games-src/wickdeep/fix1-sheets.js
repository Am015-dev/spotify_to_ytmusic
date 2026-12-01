// Fix1 proof: node fix1-sheets.js [file.html] [tag]  -> proof/fix1/<tag>-<w>x<h>-<state>.png + <tag>-sheet-<w>x<h>.png
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const FILE = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, 'wickdeep.html')), TAG = process.argv[3] || 'after';
const OUT = path.join(__dirname, 'proof', 'fix1'); fs.mkdirSync(OUT, { recursive: true });
const SIZES = (process.env.SIZES || '402x874,375x667,1366x768,1920x1080').split(',').map(s => s.split('x').map(Number));
const STATES = [
  ['1-title', '', async p => { await p.evaluate(() => { try { localStorage.setItem('wickdeep-intro-v1', '1'); } catch (e) {} }); }],
  ['2-intro', '?scn=wd-intro'], ['3-map', '?scn=wd-camp'], ['4-briefing', '?scn=wd-brief'],
  ['5-room1-plan', '?scn=wd-board', async p => { for (let i = 0; i < 2; i++) { await p.evaluate(() => document.querySelector('#tray .cd:not(.sel)').click()); await p.waitForTimeout(250); } }],
  ['6-monster', '?scn=wd-attack'], ['7-card', '?scn=wd-card'], ['8-table', '?scn=wd-table']];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const errs = [];
  for (const [w, h] of SIZES) {
    const phone = w < 800, shots = [];
    for (const [name, q, fn] of STATES) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone }); const p = await ctx.newPage();
      p.on('pageerror', e => errs.push(`${w}x${h} ${name}: ${e.message}`)); p.on('requestfailed', r => errs.push(`${w}x${h} ${name}: REQ ${r.url().slice(0, 80)}`));
      if (w === 402) { const c = await ctx.newCDPSession(p); await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 62, bottom: 34, left: 0, right: 0 } }).catch(() => {}); }
      await p.goto(FILE + q); await p.waitForTimeout(q.includes('wd-b') || q.includes('wd-a') ? 4200 : 1400);
      if (fn) { await fn(p); if (!q) { await p.reload(); await p.waitForTimeout(1200); } await p.waitForTimeout(500); }
      const f = path.join(OUT, `${TAG}-${w}x${h}-${name}.jpg`); await p.screenshot({ path: f, quality: 82 }); shots.push([name, f]); await ctx.close();
    }
    const ctx = await b.newContext({ viewport: { width: 1600, height: 900 } }); const p = await ctx.newPage(); const cw = phone ? 380 : 780;
    await p.setContent('<body style="margin:0;background:#222;font:16px sans-serif;color:#fff;display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:' + (phone ? 1580 : 1590) + 'px">' +
      shots.map(([n, f]) => `<figure style="margin:0;width:${cw}px"><figcaption>${w}x${h} ${n}</figcaption><img style="width:${cw}px" src="data:image/jpeg;base64,${fs.readFileSync(f).toString('base64')}"></figure>`).join('') + '</body>');
    await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, `${TAG}-sheet-${w}x${h}.jpg`), fullPage: true, quality: 85 }); await ctx.close();
  }
  await b.close(); console.log(errs.length ? 'ERRORS\n' + errs.join('\n') : '0 pageerror, 0 failed requests');
})();
