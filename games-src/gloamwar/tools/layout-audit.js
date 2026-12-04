// token-cut and chrome-over-token count only in the zoomed-out (whole map) view; the coach bubble over a token counts always.
// Layout audit (owner iPhone review, 4 Dec 2026): plays a real game at 402x874 (iPhone insets 62/34), 375x667, 430x932 (insets), 1366x768,
// at the opening zoom and fully zoomed out, on both sides. Counts: label-token and label-label overlaps, token-token overlaps (> 25% of the smaller),
// tokens/labels cut by the board edge, coach bubble over a token or the ringed target, top-bar badge over another icon, chrome clipped by the
// visible viewport, text below 12px (phone) / 14px (PC). Writes shots to $OUT (default /tmp/gw-audit). node tools/layout-audit.js  -> exit 1 on any hit.
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const FILE = 'file://' + path.join(__dirname, '..', 'gloamwar.html'), OUT = process.env.OUT || '/tmp/gw-audit'; fs.mkdirSync(OUT, { recursive: true });
const SIZES = (process.env.SIZES || '402x874s,375x667,430x932s,1366x768').split(',');
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined }); let total = 0;
  for (const sz of SIZES) for (const side of ['D', 'G']) for (const zoom of ['open', 'out']) {
    const safe = sz.endsWith('s'), [W, H] = sz.replace('s', '').split('x').map(Number), mob = W < 900;
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: mob, isMobile: mob }); const p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(String(e)));
    if (safe) { const s = await c.newCDPSession(p); await s.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 62, bottom: 34, left: 0, right: 0 } }).catch(() => {}); }
    await p.goto(FILE + '?fast=1'); await p.waitForTimeout(500);
    await p.evaluate(s => { localStorage.setItem('gw-played', '1'); startGame({ side: s, level: 'normal', seed: 5, noGoal: true }); }, side);
    await p.waitForTimeout(2500);
    if (zoom === 'out') { for (let i = 0; i < 8; i++) { const z = await p.$('#zout'); if (!z || !(await z.isVisible())) break; await z.click().catch(() => {}); await p.waitForTimeout(150); } await p.waitForTimeout(600); }
    const r = await p.evaluate(([mob, fit]) => {
      const box = e => e.getBoundingClientRect(), vis = e => { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; let q = e.parentElement; while (q && q !== document.body) { const t = getComputedStyle(q); if (t.display === 'none' || t.visibility === 'hidden' || +t.opacity < 0.05) return false; q = q.parentElement; } const r = box(e); return r.width > 1 && r.height > 1; };
      const ov = (a, b2, pad = 0) => Math.max(0, Math.min(a.right, b2.right) - Math.max(a.left, b2.left) - pad) * Math.max(0, Math.min(a.bottom, b2.bottom) - Math.max(a.top, b2.top) - pad);
      const B = document.getElementById('board').getBoundingClientRect(), vv = window.visualViewport ? { top: visualViewport.offsetTop, bottom: visualViewport.offsetTop + visualViewport.height } : { top: 0, bottom: innerHeight };
      const inB = q => q.right > B.left && q.left < B.right && q.bottom > B.top && q.top < B.bottom;
      const hits = [], add = (k, m) => hits.push(k + ': ' + m);
      const toks = [...document.querySelectorAll('#dyn .tok')].filter(vis).map(e => ({ e, r: box(e), n: e.getAttribute('data-rid') || e.id || '' })).filter(t => inB(t.r));
      const lbls = [...document.querySelectorAll('#map text.mlbl')].filter(vis).map(e => ({ e, r: box(e), n: e.textContent })).filter(t => inB(t.r));
      const minPx = mob ? 12 : 14;
      lbls.forEach(l => { toks.forEach(t => { if (ov(l.r, t.r, 2) > 4) add('label-token', l.n + ' x ' + t.n); }); if (l.r.height * 0.8 < minPx) add('tiny-label', l.n + ' ' + (l.r.height * .8).toFixed(1) + 'px');
        if (l.r.left < B.left || l.r.right > B.right || l.r.top < B.top || l.r.bottom > B.bottom) add('label-cut', l.n); });
      for (let i = 0; i < lbls.length; i++) for (let j = i + 1; j < lbls.length; j++) if (ov(lbls[i].r, lbls[j].r, 1) > 2) add('label-label', lbls[i].n + ' x ' + lbls[j].n);
      for (let i = 0; i < toks.length; i++) for (let j = i + 1; j < toks.length; j++) { const a = toks[i].r, c2 = toks[j].r, sm = Math.min(a.width * a.height, c2.width * c2.height); if (ov(a, c2) > 0.25 * sm) add('token-token', toks[i].n + ' x ' + toks[j].n); }
      if (fit) toks.forEach(t => { const q = t.r; if (q.left < B.left - 1 || q.right > B.right + 1 || q.top < B.top - 1 || q.bottom > B.bottom + 1) add('token-cut', t.n); });
      // chrome over the map: any fixed/abs control box over a token
      ['#zoomb button', '#keyB', '.gx-reopen', '#cbub', '#msg', '#hudL', '#side', '#dock', '#tbar'].forEach(s => document.querySelectorAll(s).forEach(e => { if (!vis(e) || (!fit && s !== '#cbub')) return; const q = box(e); toks.forEach(t => { if (ov(q, t.r, 2) > 30) add('chrome-token', s + ' x ' + t.n); }); }));
      const bub = document.getElementById('cbub'), ring = document.getElementById('cring');
      if (bub && vis(bub) && ring && vis(ring) && ov(box(bub), box(ring)) > 10) add('bubble-target', 'coach bubble covers the ringed target');
      // top bar: badges over other icons
      const tb = [...document.querySelectorAll('#tbar button, #tbar .pc, #hudL button, #side .pc')].filter(vis);
      document.querySelectorAll('#tbar em, #hudL em').forEach(e => { if (!vis(e)) return; const q = box(e); tb.forEach(o => { if (!o.contains(e) && ov(q, box(o), 1) > 4) add('badge-overlap', (o.id || o.className) + ''); }); if (q.top < 0) add('badge-cut', e.parentElement.id); });
      for (let i = 0; i < tb.length; i++) for (let j = i + 1; j < tb.length; j++) if (!tb[i].contains(tb[j]) && !tb[j].contains(tb[i]) && ov(box(tb[i]), box(tb[j]), 1) > 4) add('icon-overlap', tb[i].id + ' x ' + tb[j].id);
      // chrome clipped by the visible viewport (top inset / bottom)
      const sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
      document.querySelectorAll('#tbar button, #hudL button, #side .pc, #dock button, #dock .die, #acts .act').forEach(e => { if (!vis(e)) return; const q = box(e);
        if (q.bottom > vv.bottom + 0.5) add('clipped-bottom', (e.id || e.className) + ' bottom ' + Math.round(q.bottom) + ' > ' + Math.round(vv.bottom));
        if (q.top < sat - 0.5) add('in-status-band', (e.id || e.className) + ' top ' + Math.round(q.top)); if (q.right > innerWidth + 0.5 || q.left < -0.5) add('clipped-side', e.id || e.className); });
      // tiny html text (visible, in the game chrome)
      document.querySelectorAll('.gx-app *').forEach(e => { if (e.children.length || !e.textContent.trim() || !vis(e)) return; if (e.closest('svg')) return; const f = parseFloat(getComputedStyle(e).fontSize); if (f < minPx - 0.01) add('tiny-text', (e.id || e.className || e.tagName) + ' "' + e.textContent.trim().slice(0, 18) + '" ' + f + 'px'); });
      return { hits, toks: toks.length, lbls: lbls.length, cut: 0 };
    }, [mob, zoom === 'out']);
    const name = `${sz}-${side}-${zoom}`; await p.screenshot({ path: path.join(OUT, name + '.png') });
    const cnt = {}; r.hits.forEach(h => { const k = h.split(':')[0]; cnt[k] = (cnt[k] || 0) + 1; });
    total += r.hits.length + errs.length;
    console.log(name.padEnd(20), 'tokens', r.toks, 'labels', r.lbls, 'hits', r.hits.length, JSON.stringify(cnt), errs.length ? 'ERR ' + errs[0] : '');
    if (process.env.V) r.hits.slice(0, +process.env.V).forEach(h => console.log('   ', h));
    await c.close();
  }
  await b.close(); console.log('TOTAL', total); process.exit(total ? 1 : 0);
})();
