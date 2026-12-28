// The four stages by real taps on a phone and a laptop, then coming back and "I know this": node proof/staged-first-game/play.js [picture dir]
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const out = process.argv[2] || path.join(require('os').tmpdir(), 'sw-stages'); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
  for (const [w, h] of [[402, 724], [1366, 768]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 500 }), p = await ctx.newPage();
    p.on('pageerror', e => fail(w + ' ' + e.message));
    const url = 'file://' + path.resolve(__dirname, '../../stitchwise.html');
    const open = async () => { await p.goto(url); await p.waitForTimeout(700); };
    await open(); const label = () => p.textContent('[data-a=learn]');
    if (!/learn in 4 stages/.test(await label())) fail('title ' + await label());
    await p.click('[data-a=learn]');
    let shots = 0, cards = 0, resumed = false; const lines = new Set(), notes = new Set();
    const shot = async n => p.screenshot({ path: `${out}/${w}-${String(shots++).padStart(2, '0')}-${n}.png` });
    for (let i = 0; i < 400; i++) {
      await p.waitForTimeout(300);
      const s = await p.evaluate(() => { const t = x => (document.querySelector(x) || {}).textContent || '', n = document.querySelector('#stnote'), at = document.querySelector('.stlit');
        let cover = false; if (n && at) { const a = n.getBoundingClientRect(), r = at.getBoundingClientRect(); cover = a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top; }
        const st = window.GXT2 && GXT2.steps[GXT2.i];
        return { card: t('#stcard .stbox'), fin: !!document.querySelector('#tutfin'), line: t('#stline'), note: n && n.textContent, cover, id: st && st.id, busy: !!UI.busy }; });
      if (s.line) lines.add(s.line);
      const rest = await p.$('#rvrest'); if (rest && !s.card && !s.fin) { await rest.click({ force: true }).catch(() => {}); continue; }   // the rival's move waits for a tap
      if (s.note && !notes.has(s.note)) { notes.add(s.note); await shot('note'); if (s.cover) fail(w + ' note covers its thing: ' + s.note); }
      if (s.card) { cards++; await shot('card'); await p.click('#stcard [data-st=go]'); continue; }
      if (s.fin) { await shot('score'); await p.click('[data-a=t2real]'); break; }
      if (!resumed && s.id === 'advance' && !s.busy) { resumed = true; await open();
        if (!/continue stage 2/.test(await label())) fail(w + ' resume label ' + await label());
        await p.click('[data-a=learn]'); await p.waitForFunction(() => document.querySelector('#stcard'), null, { timeout: 60000 }); continue; }
      if (s.busy || !s.id) continue;
      if (s.id === 'place' || s.id === 'place2') {   // drag the patch onto the gold gap
        const d = await p.evaluate(id => { const gap = id === 'place' ? GXT2.h1 : GXT2.h2, c = curCells(), bb = bbox(c), q = document.querySelector('#quilt').getBoundingClientRect(), cs = q.width / 9;
          const gx = Math.min(...gap.map(x => x[0])) - Math.min(...c.map(x => x[0])), gy = Math.min(...gap.map(x => x[1])) - Math.min(...c.map(x => x[1]));
          const g = document.querySelector('#ghost').getBoundingClientRect(); return { x0: g.left + g.width / 2, y0: g.top + g.height / 2, x1: g.left + g.width / 2 + (gx - UI.gx) * cs, y1: g.top + g.height / 2 + (gy - UI.gy) * cs }; }, s.id);
        await p.mouse.move(d.x0, d.y0); await p.mouse.down(); await p.mouse.move(d.x1, d.y1, { steps: 6 }); await p.mouse.up(); continue; }
      const t = await p.$('.t2-hl'); if (t) await t.click({ timeout: 2000, force: true }).catch(() => {});
    }
    if (![1, 2, 3, 4].every(n => [...lines].some(l => l.startsWith('Stage ' + n + ' of 4')) || n === 4)) fail(w + ' stages ' + [...lines]);
    if (!resumed) fail(w + ' resume not tried');
    await p.waitForTimeout(800); await shot('full-game');
    if (!await p.evaluate(() => !!G && !UI.tutorial && !document.querySelector('#stline'))) fail(w + ' no full game');
    // "I know this" on every opening card ends in the full game
    await p.evaluate(() => localStorage.clear()); await open(); await p.click('[data-a=learn]');
    for (let i = 0; i < 4; i++) { await p.waitForSelector('#stcard [data-st=skip]', { timeout: 60000 }).catch(() => fail(w + ' no skip card ' + i)); await p.click('#stcard [data-st=skip]').catch(() => {}); }
    await p.waitForTimeout(800); if (!await p.evaluate(() => !!G && !UI.tutorial && !window.GXT2)) fail(w + ' skipping did not end in the full game');
    console.log(w, 'cards', cards, 'notes', notes.size, 'pictures', shots); await ctx.close();
  }
  await b.close(); console.log(bad ? bad + ' failures' : 'PASS'); process.exit(bad ? 1 : 0);
})();
