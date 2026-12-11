// Blind tester: fresh profile, phone 402x874 touch, taps ONLY the lit primary (glowing target / lit card / primary button) and must finish the first fight.
//   node blind.js [phone|pc]     exit 0 = reached the reward screen; prints taps and every prompt line it saw.
const { chromium } = require('../node_modules/playwright'); const gx = require('../scripts/gx-serve.js'); const path = require('path');
(async () => {
  const pc = process.argv[2] === 'pc';
  const base = await gx.url('eternal-decks', { file: path.join(__dirname, 'eternal-decks.html') });
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext(pc ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(base + '?turbo=1'); await p.waitForTimeout(800);
  const prompts = new Set(); let taps = 0, done = false;
  for (let i = 0; i < 120 && !done; i++) {
    const t = await p.evaluate(() => {
      const vis = e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden' && !e.disabled; };
      const pr = document.querySelector('#prompt'); const line = pr ? pr.textContent : '';
      const order = ['.tgt', '#hand .card.playable', '.btn.pri', '.endb.glow', '.chip.glow'];
      for (const s of order) { const e = [...document.querySelectorAll(s)].filter(vis)[0]; if (e) { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, s, line, scr: window.EDUI && EDUI.R ? EDUI.R.screen : 'title' }; } }
      return { none: 1, line, scr: window.EDUI && EDUI.R ? EDUI.R.screen : 'title' };
    });
    if (t.line) prompts.add(t.line);
    if (t.scr === 'reward') { done = true; break; }
    if (t.none) { await p.waitForTimeout(300); continue; }
    if (pc) await p.mouse.click(t.x, t.y); else await p.touchscreen.tap(t.x, t.y);
    taps++; await p.waitForTimeout(250);
  }
  console.log((done ? 'PASS' : 'FAIL') + ` blind tester (${pc ? 'pc' : 'phone'}): ${taps} taps; prompts seen: ${[...prompts].join(' | ')}${errs.length ? '; errors: ' + errs.join(' | ') : ''}`);
  await b.close(); process.exit(done && !errs.length ? 0 : 1);
})();
