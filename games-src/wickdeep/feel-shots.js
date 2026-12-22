// Game-feel proof: plays a scenario with the helper AI and keeps frames where an effect is on screen. node feel-shots.js <w> <h> <outdir>
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const W = +process.argv[2] || 390, H = +process.argv[3] || 844, OUT = process.argv[4] || 'proof/feel1/phone';
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: W < 600, isMobile: W < 600 }); const p = await ctx.newPage(); await p.addInitScript(() => localStorage.setItem('wickdeep-rival', 'run'));   // bots do not tap through the monsters' turn
  
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, 'wickdeep.html')); await p.waitForTimeout(500);
  await p.mouse.click(5, 5); // first tap unlocks audio
  await p.evaluate(() => { try { localStorage.removeItem('wd_sfx_on'); } catch (e) { } CAMP = WDC.newCamp(['warden', 'ringer'], 0); WDUI.startScenario(2, { seed: 21 }); });
  await p.waitForTimeout(400);
  const seen = {}; let n = 0, plays = 0;
  for (let i = 0; i < 120 && n < 60; i++) {
    const st = await p.evaluate(() => ({ h: G.ask && G.ask.h, done: !!G.done }));
    if (st.done || !st.h) break;
    await p.evaluate(() => { WDUI.doMove(WDAI.choose(G)); });
    for (let k = 0; k < 60; k++) {
      const s = await p.evaluate(() => {
        const c = document.getElementById('feelc'); let a = 0;
        if (c) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let j = 3; j < d.length; j += 64) if (d[j]) a++; }
        return { busy: UI.busy, a, fl: document.querySelectorAll('.fl').length, card: document.querySelectorAll('.wdcard').length, bn: document.querySelectorAll('.wdbanner').length, glow: document.querySelectorAll('.wdglow').length };
      });
      if (s.a > 5 || s.card || s.bn || s.glow) { const key = s.bn ? 'banner' : s.card ? 'card' : s.glow ? 'glow' : 'fx'; seen[key] = (seen[key] || 0) + 1; if (n < 60 && (seen[key] % 3 === 1)) { await p.screenshot({ path: `${OUT}/f${String(n++).padStart(2, '0')}-${key}.png` }); } }
      if (!s.busy) break; await p.waitForTimeout(70);
    }
  }
  await p.waitForTimeout(2200); await p.screenshot({ path: OUT + '/end.png' });
  console.log(JSON.stringify(seen), 'frames', n, errs.join('\n') || 'no errors'); await b.close();
})();
