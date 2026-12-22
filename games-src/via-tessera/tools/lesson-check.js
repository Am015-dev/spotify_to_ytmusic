// Plays every lesson by tapping exactly what it points at (node tools/lesson-check.js [WxH]; run build.py first). A lesson that does not end in a win fails.
const path = require('path'), { chromium } = require('playwright');
const [w, h] = (process.argv[2] || '402x724').split('x').map(Number), URL0 = 'file://' + path.join(__dirname, '..', 'via-tessera.html');
(async () => {
  const br = await chromium.launch(), ids = ['play', 'move', 'build', 'produce', 'trade', 'buy', 'settle', 'herald'];
  const res = await Promise.all(ids.map(async id => {
    const pg = await br.newPage({ viewport: { width: w, height: h } }), errs = [], said = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { window.__ev = []; addEventListener('gxst', e => window.__ev.push(e.detail && e.detail.type)); });
    await pg.goto(URL0 + '?lesson=' + id); await pg.waitForTimeout(1500);
    let end = '';
    for (let i = 0; i < 30 && !end; i++) {
      const s = await pg.evaluate(() => { const t = window.__ev.filter(x => x === 'win' || x === 'fail').pop(); if (t) return { end: t }; const st = lessonStep(); if (!st) return {}; const e = document.querySelector(st[0]); if (!e) return { miss: st[0] }; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y); return { x, y, txt: st[1], ok: !!hit && (hit === e || e.contains(hit) || hit.contains(e)) }; });
      if (s.end) { end = s.end; break; }
      if (s.x != null) { if (said[said.length - 1] !== s.txt) said.push(s.txt + (s.ok ? '' : ' [COVERED]')); await pg.mouse.click(s.x, s.y); }
      await pg.waitForTimeout(450);
    }
    await pg.close(); return { id, end: end || 'no end', taps: said, errs };
  }));
  await br.close(); let bad = 0;
  res.forEach(r => { const ok = r.end === 'win' && !r.errs.length; if (!ok) bad++; console.log((ok ? 'OK   ' : 'FAIL ') + r.id + ': ' + r.end + ' | ' + r.taps.join(' > ') + (r.errs.length ? ' | ' + r.errs[0] : '')); });
  console.log(bad ? 'LESSONS FAIL ' + bad : 'LESSONS PASS'); process.exit(bad ? 1 : 0);
})();
