// Does the page change size by itself on the owner's laptop (2048x1085)? node scripts/zoom-stable.js <base url> <slug>...
// Opens a game, starts it, plays legal moves; any change of the shared zoom (gx-wide) later than 1.15 s after an input is a JUMP. Exit 1 on a jump.
const { chromium } = require('playwright'); const fs = require('fs');
const [base, ...slugs] = process.argv.slice(2); const X = '/opt/pw-browsers/chromium';
(async () => {
  const b = await chromium.launch(fs.existsSync(X) ? { executablePath: X } : {}); let bad = 0; const q = [...slugs];
  const one = async g => {
    const p = await b.newPage({ viewport: { width: 2048, height: 1085 } });
    await p.addInitScript(() => { window.__z = []; window.__in = performance.now(); addEventListener('pointerdown', () => { window.__in = performance.now(); }, true);
      let l = null; const t = () => { const z = window.GXW ? GXW.z : 1; if (l !== null && z !== l) __z.push([Math.round(performance.now()), Math.round(performance.now() - __in), l, z]); l = z; requestAnimationFrame(t); }; requestAnimationFrame(t); });
    try {
      await p.goto(`${base}/${g}/?dev=1`); await p.waitForTimeout(2500); await p.evaluate(() => { __z.length = 0; });
      for (const t of [/quick game/i, /play now/i, /^\W*play\b/i, /start|begin/i, /got it|let's|start/i]) {
        const l = p.locator('button:visible').filter({ hasText: t }).first();
        if (await l.count()) { await l.click({ timeout: 1000 }).catch(() => {}); await p.waitForTimeout(2600); } }
      for (let i = 0; i < 2; i++) { await p.evaluate(() => { try { __in = performance.now(); GXDEV_ACT('move', { index: 0 }); } catch (e) { } if (document.activeElement) document.activeElement.blur(); }); await p.keyboard.press('Enter'); await p.waitForTimeout(2600); }
      const r = await p.evaluate(() => ({ z: window.GXW ? GXW.z : 'none', why: window.GXW ? GXW.why : '', log: __z }));
      if (r.z === 'none') { bad++; console.log(g.padEnd(18), 'FAIL no gx-wide on the page: did the game load?'); await p.close(); return; }
      const j = r.log.filter(x => x[1] > 1150); if (j.length) bad++;
      console.log(g.padEnd(18), j.length ? 'JUMP' : 'ok  ', 'zoom', r.z, r.why, j.map(x => `${x[2]}->${x[3]} ${x[1]}ms after input`).join('; '));
    } catch (e) { bad++; console.log(g, 'ERR', e.message.slice(0, 90)); } await p.close(); };
  await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(q.shift()); }));
  await b.close(); console.log(`${bad} of ${slugs.length} games jump or fail`); process.exit(bad ? 1 : 0);
})();
