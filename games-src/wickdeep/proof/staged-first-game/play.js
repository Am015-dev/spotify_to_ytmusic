// The three stages of the first game by real taps (on the thing the guide rings), to the full game.  node play.js ph|sm [picture dir] [flat]
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const size = process.argv[2] || 'ph', out = process.argv[3], flat = process.argv[4] === 'flat', [w, h, touch] = { ph: [402, 724, true], sm: [1366, 768, false] }[size];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage(), errors = [], seen = {}, covered = [];
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(() => localStorage.setItem('wickdeep-coach', 'on'));
  await p.goto('file://' + path.join(__dirname, '..', '..', 'wickdeep.html') + (flat ? '?look=flat' : '')); await p.waitForTimeout(800);
  const shot = async k => { if (seen[k]) return; seen[k] = 1; if (out) { fs.mkdirSync(out, { recursive: true }); await p.screenshot({ path: `${out}/${size}-${k}.png` }); } };
  const tapAt = async (x, y) => { if (touch) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); };
  const centre = s => p.evaluate(s => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, s);
  const skip = p.getByRole('button', { name: 'Skip', exact: true }); if (await skip.count()) { if (touch) await skip.first().tap(); else await skip.first().click(); await p.waitForTimeout(600); }
  await shot('title'); await tapAt(...await centre('#learnbtn')); await p.waitForTimeout(600);
  const t0 = Date.now(); let done = false;
  while (Date.now() - t0 < 240000) {
    const st = await p.evaluate(() => {
      const t = s => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.textContent : null; };
      const note = document.getElementById('fgnote'); let cover = null;
      if (note) { const a = note.getBoundingClientRect(), r = document.getElementById('fgring').getBoundingClientRect(); if (Math.min(a.right, r.right - 5) - Math.max(a.left, r.left + 5) > 4 && Math.min(a.bottom, r.bottom - 5) - Math.max(a.top, r.top + 5) > 4) cover = note.textContent; }
      return { room: UI.room, mode: UI.mode, card: t('#fgcard'), note: note ? note.dataset.id + ': ' + note.textContent : null, cover, bar: t('#roundc'), end: t('#tray .roomend'), busy: UI.busy };
    });
    if (st.card) { await shot('open' + st.room); if (!seen['c' + st.room]) console.log('  card [' + st.bar + '] ' + st.card); seen['c' + st.room] = 1; await tapAt(...await centre('#fgcard [data-fg="go"]')); await p.waitForTimeout(500); continue; }
    if (st.note) { const id = st.note.split(':')[0]; if (!seen['n' + id]) { console.log('  note ' + st.note); await shot('note-' + id); seen['n' + id] = 1; } if (st.cover) covered.push(st.cover); }
    if (!st.room && seen.c3) { done = true; await shot('after'); break; }
    if (st.end) { await shot('done' + st.room); if (!seen['e' + st.room + st.end]) console.log('  end [' + st.bar + '] ' + st.end); seen['e' + st.room + st.end] = 1; await p.waitForTimeout(400); const at = await centre('#roomnext'); if (at) await tapAt(...at); await p.waitForTimeout(1000); continue; }
    const at = st.busy ? null : (await centre('.nx-t') || await centre('#pbtns .btn.go'));
    if (at) await tapAt(...at);
    await p.waitForTimeout(st.note ? 500 : 250);
  }
  await b.close();
  const bad = errors.length || !done || covered.length;
  console.log((bad ? 'FAIL ' : 'PASS ') + 'wickdeep stages ' + size + (flat ? ' flat' : '') + (errors.length ? ' errors: ' + errors.slice(0, 3).join('; ') : '') + (done ? '' : ' not finished') + (covered.length ? ' covered: ' + covered[0] : ''));
  process.exit(bad ? 1 : 0);
})();
