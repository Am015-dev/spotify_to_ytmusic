// TABLE CHECK (pieces.js / table.css): at 402x874, 375x667, 1366x768, 1920x1080 on the built game (games-src/.staging served at --base):
// every tile's pawns, value and name sit inside the tile box; no board text under 11 px; phone tap targets >= 44 px;
// nothing positioned floats over the board; pawns >= 22 px (phone) / 36 px (pc) where the tile allows; 0 page errors, 0 failed requests;
// then Journey stage 1 is played to the end by tapping whatever glows (the highlight follower). Exit 1 on any problem.
//   node games-src/ft/table-check.js [--base http://localhost:8779]   (serve games/ with the staged index.html first)
const { chromium } = require('playwright'); const fs = require('fs');
const a = process.argv.slice(2), BASE = (a.indexOf('--base') > -1 ? a[a.indexOf('--base') + 1] : 'http://localhost:8779') + '/sands-of-qamar/';
const SIZES = [['phone', 402, 874, 1], ['phone-s', 375, 667, 1], ['pc', 1366, 768, 0], ['wide', 1920, 1080, 0]];
const fails = [];
const MEASURE = function (mob) {
  const out = [], g = document.querySelector('#grid'), gr = g.getBoundingClientRect(), inside = (r, t, pad) => r.left >= t.left - pad && r.right <= t.right + pad && r.top >= t.top - pad && r.bottom <= t.bottom + pad;
  let minPawn = 99; const ph = [];
  for (const t of g.querySelectorAll('.tile[data-tile]')) {
    const tr = t.getBoundingClientRect();
    for (const e of t.querySelectorAll('.ms .mp, .tv, .tn, .ob')) { const r = e.getBoundingClientRect(); if (r.width < 1) continue; if (!inside(r, tr, 2)) out.push('outside tile ' + t.dataset.tile + ': ' + e.className + ' ' + [r.left - tr.left, r.top - tr.top, r.right - tr.right, r.bottom - tr.bottom].map(Math.round)); }
    for (const e of t.querySelectorAll('.ms .mp')) { const v = e.getBoundingClientRect().height; ph.push(v); minPawn = Math.min(minPawn, v); }
    const n = t.querySelector('.tn'); if (n && n.scrollWidth > n.clientWidth + 1) out.push('name cut: ' + n.textContent);
  }
  const w = document.createTreeWalker(document.querySelector('#bd'), NodeFilter.SHOW_TEXT);
  for (let x; (x = w.nextNode());) { const e = x.parentElement, s = getComputedStyle(e); if (!x.textContent.trim() || s.display === 'none' || s.visibility === 'hidden' || e.getClientRects().length === 0) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.bottom < 0 || r.top > innerHeight) continue; if (parseFloat(s.fontSize) < 11) out.push('text ' + s.fontSize + ' "' + x.textContent.trim().slice(0, 20) + '"'); }
  if (mob) for (const b of document.querySelectorAll('#acts button, #dock button, #grid .tile.glow')) { const r = b.getBoundingClientRect(); if (r.width && (r.width < 44 || r.height < 44) && getComputedStyle(b).visibility !== 'hidden') out.push('tap target ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + (b.id || b.className.split(' ')[0] || b.textContent.trim().slice(0, 12))); }
  for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if ((s.position !== 'fixed' && s.position !== 'absolute') || s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05 || s.pointerEvents === 'none') continue;
    if (e.contains(g) || e.closest('#grid,#fx,#finger,#tip,#pleg,#tinfo,#gxscn-tag,.gxh-card,.gxh,#cnote,#modal,.gx-drawer,#chz')) continue; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue;
    const ix = Math.min(r.right, gr.right) - Math.max(r.left, gr.left), iy = Math.min(r.bottom, gr.bottom) - Math.max(r.top, gr.top); if (ix > 4 && iy > 4) out.push('over the board: ' + (e.id || e.className || e.tagName)); }
  return { out: [...new Set(out)].slice(0, 12), minPawn: Math.round(minPawn), medPawn: Math.round(ph.sort((x, y) => x - y)[ph.length >> 1] || 0), tile: [Math.round(g.querySelector('.tile').getBoundingClientRect().width), Math.round(g.querySelector('.tile').getBoundingClientRect().height)] };
};
async function page(b, w, h, mob) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: !!mob, hasTouch: !!mob }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('requestfailed', r => errs.push('request failed ' + r.url()));
  if (mob) { const c = await ctx.newCDPSession(p); await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 62, bottom: 34, left: 0, right: 0 } }).catch(() => { }); }
  return { p, errs, ctx };
}
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  for (const [nm, w, h, mob] of SIZES) {
    const { p, errs, ctx } = await page(b, w, h, mob);
    await p.goto(BASE + '?scn=sq-board&v=' + Date.now()); await p.waitForFunction(() => typeof G !== 'undefined' && G && document.querySelectorAll('#grid .tile').length > 20, null, { timeout: 25000 }); await p.waitForTimeout(2500);
    const m0 = await p.evaluate(MEASURE, !!mob); m0.out.forEach(x => fails.push(nm + ' (bid): ' + x)); if (m0.out.length) console.log('FAIL ' + nm + ' bid phase | ' + m0.out.slice(0, 4).join(' | '));
    for (let i = 0; i < 15; i++) { const st = await p.evaluate(() => G.phase === 'turn' && UI.pick.length > 0); if (st) break; const bt = await p.$('#acts .sp-b.glow, #acts button.glow, .bidt .glow'); if (bt) await bt.click().catch(() => { }); await p.waitForTimeout(700); }
    const m = await p.evaluate(MEASURE, !!mob);
    const want = mob ? 22 : 36, roomy = mob ? m.tile[1] >= 90 : m.tile[0] >= 110;
    if (roomy && (m.medPawn < want || m.minPawn < want * .75)) m.out.push('pawn median ' + m.medPawn + ' / min ' + m.minPawn + ' px (want ' + want + ' / ' + want * .75 + ')');
    if (!mob && m.tile[0] < 110 && w >= 1366) m.out.push('pc tile ' + m.tile + ' < 110');
    m.out.concat(errs).forEach(x => fails.push(nm + ': ' + x));
    console.log((m.out.length + errs.length ? 'FAIL ' : 'ok   ') + nm + ' tile ' + m.tile + ' pawn median ' + m.medPawn + ' min ' + m.minPawn + (m.out.length ? ' | ' + m.out.slice(0, 4).join(' | ') : ''));
    await ctx.close();
  }
  // Journey stage 1 by following the highlight
  for (const [nm, w, h, mob] of [SIZES[0], SIZES[2]]) {
    const { p, errs, ctx } = await page(b, w, h, mob);
    await p.goto(BASE + '?v=' + Date.now()); await p.waitForFunction(() => typeof jPlay === 'function', null, { timeout: 25000 }); await p.waitForTimeout(1200);
    await p.evaluate(() => { try { GXH.setEnabled(false) } catch (e) { } AIDELAY = 20; jPlay(1); });
    let taps = 0, done = false; const t0 = Date.now();
    while (Date.now() - t0 < 150000) {
      const st = await p.evaluate(() => ({ res: !!(JR.res || (G && G.over)) }));
      if (st.res) { done = true; break; }
      const sel = await p.evaluate(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(e).visibility !== 'hidden' && r.top >= 0 && r.bottom <= innerHeight; };
        let c = null; for (const q of ['#modal button.pri', '#chz:not([hidden]) .chb', '#chz:not([hidden]) button', '#grid .tile.glow', '#acts .glow', '#acts button.pri', '#bd .glow', '#modal button']) { c = [...document.querySelectorAll(q)].find(vis); if (c) break; }
        if (!c) return null; const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
      if (sel) { await p.mouse.click(sel[0], sel[1]); taps++; if (taps % 200 === 0) console.log('   ', nm, taps, await p.evaluate(() => JSON.stringify({ ph: G.phase, step: G.step, q: !!G.q, modal: UI.modal, glow: [...document.querySelectorAll('.glow')].slice(0, 3).map(e => (e.id || e.className).slice(0, 40)), chz: (document.querySelector('#chz') || {}).outerHTML ? document.querySelector('#chz').outerHTML.slice(0, 600) + ' hidden=' + document.querySelector('#chz').hidden + ' r=' + JSON.stringify(document.querySelector('#chz').getBoundingClientRect()) : '' }))); } await p.waitForTimeout(sel ? 120 : 250);
    }
    const ok = done && !errs.length; if (!ok) fails.push(nm + ' stage 1: ' + (done ? '' : 'not finished after ' + taps + ' taps ') + errs.slice(0, 2).join(' | '));
    console.log((ok ? 'ok   ' : 'FAIL ') + nm + ' Journey stage 1 by highlight taps: ' + (done ? 'finished' : 'stuck') + ', ' + taps + ' taps');
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? 'TABLE CHECK FAILED (' + fails.length + ')' : 'TABLE CHECK PASS'); process.exit(fails.length ? 1 : 0);
})();
