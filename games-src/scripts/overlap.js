// Overlap check: lists pairs of visible buttons/tiles/text boxes whose rects intersect by >4px (neither contains the other).
// usage: NODE_PATH=$(npm root -g) node games-src/scripts/overlap.js <slug> [url-suffix ...] [--base http://localhost:8779] [--size 402x874] [--do 'js run after load, e.g. document.querySelector("#bNew").click()']
// default suffixes: "" (start). Runs with safe-area insets top 62 / bottom 34 (CDP). Exit 1 if any pair; shots in /tmp/overlap-<slug>-<n>.png.
const { chromium } = require('playwright'); const fs = require('fs');
const a = process.argv.slice(2); const arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const slug = a[0], BASE = arg('--base', 'http://localhost:8779'), [W, H] = arg('--size', '402x874').split('x').map(Number);
const DO = arg('--do', ''); const skip = new Set(['--base', '--size', '--do']); const urls = a.slice(1).filter((x, i, r) => !skip.has(x) && !skip.has(r[i - 1]));
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  let bad = 0;
  for (const [n, q] of (urls.length ? urls : ['']).entries()) {
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
    const p = await c.newPage(); const s = await c.newCDPSession(p);
    await s.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 62, bottom: 34, left: 0, right: 0 } });
    await p.goto(`${BASE}/${slug}/${q}`); await p.waitForTimeout(700); if (DO) { await p.evaluate(DO); await p.waitForTimeout(900); }
    const r = await p.evaluate(() => {
      let els = [...document.querySelectorAll('button,[role=button],a,input,select,.sc,.gauge,.tile,.stat,#hint span,[class*=gxst-q],[class*=gxf-q],[class*=gx-ibtn]')].filter(e => {
        const cs = getComputedStyle(e), r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .1 && r.bottom > 0 && r.top < innerHeight; });
      const seen = e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (e.contains(t) || t.contains(e)); };
      els = els.filter(seen);   // a control whose centre is covered (e.g. under an open sheet) is not on screen: skip it
      const nm = e => (e.id ? '#' + e.id : '') + '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).trim().split(/\s+/).slice(0, 2).join('.') + '"' + (e.textContent || '').trim().slice(0, 14) + '"';
      const out = [];
      for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
        const A = els[i], B = els[j]; if (A.contains(B) || B.contains(A)) continue;
        const x = A.getBoundingClientRect(), y = B.getBoundingClientRect();
        const ox = Math.min(x.right, y.right) - Math.max(x.left, y.left), oy = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top);
        if (ox > 4 && oy > 4) out.push(nm(A) + ' x ' + nm(B) + ' ' + Math.round(ox) + 'x' + Math.round(oy));
      } return out; });
    await p.screenshot({ path: `/tmp/overlap-${slug}-${n}.png` });
    console.log(`[${q || 'start'}] ${r.length} overlaps`); r.forEach(x => console.log('  ' + x)); bad += r.length; await c.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
