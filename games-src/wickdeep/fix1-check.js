// Fix1 layout asserts: node fix1-check.js [file.html]. Room 1 with 2 cards picked, and the monster turn, at 5 sizes:
// every hand card has the same top; nothing in a card outside its frame; no card cut by the viewport (phone: one peek card only while the
// swipe hint shows); room fills >=70% of the board height between strip and hand, or >=90% of its width; no text <11px;
// tap targets >=44px on phone; Go >=48px and glowing when the plan is complete; 0 pageerror, 0 failed requests. Exit 1 on failure.
const { chromium } = require('playwright'); const path = require('path');
const FILE = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, 'wickdeep.html'));
const SIZES = [[402, 874, 62, 34], [375, 667, 0, 0], [1280, 720, 0, 0], [1366, 768, 0, 0], [1920, 1080, 0, 0]];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const fails = [], notes = [];
  for (const [w, h, it, ib] of SIZES) for (const scn of ['wd-board', 'wd-attack']) {
    const phone = w < 800, ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone }); const p = await ctx.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('REQ ' + r.url().slice(0, 60)));
    if (it) { const c = await ctx.newCDPSession(p); await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: it, bottom: ib, left: 0, right: 0 } }); }
    await p.goto(FILE + '?scn=' + scn); await p.waitForTimeout(1500);
    if (scn === 'wd-board') for (let i = 0; i < 2; i++) { await p.evaluate(() => document.querySelector('#tray .cd:not(.sel)').click()); await p.waitForTimeout(300); }
    await p.waitForTimeout(400);
    const r = await p.evaluate(([phone, scn]) => {
      const out = [], R = e => e.getBoundingClientRect(), vis = e => { const r = R(e), cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
      const cards = [...document.querySelectorAll('#tray .cd')].filter(vis), fan = document.querySelector('#tray .fan'), fr = fan ? R(fan) : { left: 0, right: innerWidth };
      const tops = new Set(cards.filter(c => !c.classList.contains('sel')).map(c => Math.round(R(c).top)));
      if (tops.size > 1) out.push('hand cards have different tops ' + [...tops]);
      let cut = 0;
      cards.forEach(c => {
        const cr = R(c), name = (c.querySelector('.nm') || c).textContent.trim();
        if ((cr.right > fr.right + 1 && cr.left < fr.right - 1) || (cr.left < fr.left - 1 && cr.right > fr.left + 1)) cut++;
        if (!phone && (cr.left < -1 || cr.right > innerWidth + 1)) out.push(name + ' runs off the viewport');
        c.querySelectorAll('.ar,.tg,.nm,.in,.art,.hd,.half').forEach(e => { const r = R(e); if (r.width && (r.left < cr.left - 1 || r.right > cr.right + 1 || r.top < cr.top - 1 || r.bottom > cr.bottom + 1)) out.push(name + ' ' + e.className + ' outside its card'); });
        const hb = document.getElementById('herobar'); if (hb && vis(hb)) { const b = R(hb); if (b.top < cr.bottom - 1 && b.bottom > cr.top && b.left < cr.right && b.right > cr.left) out.push(name + ' covered by the hero bar'); }
      });
      const sw = document.querySelector('#tray .swipe'); if (cut > (sw && !sw.hidden ? 1 : 0)) out.push(cut + ' cards cut at the hand edge');
      const rb = WD_ROOMBOX(), bd = R(document.getElementById('board')), st = document.getElementById('nstrip');
      const top = st && vis(st) ? R(st).bottom - bd.top : 0, hand = document.getElementById('dock'), hTop = getComputedStyle(hand).position === 'absolute' ? R(hand).top - bd.top : bd.height;
      const fh = (rb.b - rb.t) / (hTop - top), fw = (rb.r - rb.l) / rb.w;
      if (fh < 0.7 && fw < 0.9) out.push('room fills ' + Math.round(fh * 100) + '% height / ' + Math.round(fw * 100) + '% width');
      if (rb.l < 0 || rb.r > rb.w || rb.t < top - 1 || rb.b > hTop + 1) out.push('room cut by the board ' + JSON.stringify(rb));
      document.querySelectorAll('.gx-app *').forEach(e => { if (!e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; if (!vis(e)) return; const fs = parseFloat(getComputedStyle(e).fontSize); if (fs < 11) out.push('text ' + fs + 'px: ' + e.textContent.trim().slice(0, 20)); });
      if (phone) document.querySelectorAll('.gx-app button, .gx-app [role=button]').forEach(e => { if (!vis(e) || e.closest('.cd') && !e.matches('.basic button')) return; const r = R(e); if (r.bottom < 0 || r.top > innerHeight) return; if (Math.min(r.width, r.height) < 43.5) out.push('tap target ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + (e.id || e.className) + ' ' + e.textContent.trim().slice(0, 12)); });
      const go = document.getElementById('readybtn');
      if (scn === 'wd-board') { if (!go) out.push('no Go'); else { if (R(go).height < 48) out.push('Go only ' + R(go).height + 'px'); if (!go.classList.contains('ready') || go.disabled) out.push('Go not glowing with a full plan'); } }
      return { out, note: `room ${Math.round(fh * 100)}%h ${Math.round(fw * 100)}%w, ${cards.length} cards, cut ${cut}` };
    }, [phone, scn]);
    notes.push(`${w}x${h} ${scn}: ${r.note}`); r.out.slice(0, 12).forEach(x => fails.push(`${w}x${h} ${scn}: ${x}`)); errs.forEach(x => fails.push(`${w}x${h} ${scn}: ${x}`));
    await ctx.close();
  }
  await b.close(); console.log(notes.join('\n')); console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'PASS'); process.exit(fails.length ? 1 : 0);
})();
