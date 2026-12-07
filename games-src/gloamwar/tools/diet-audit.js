// INDICATOR AUDIT (games-src/gloamwar/INDICATOR-DIET.md). node tools/diet-audit.js [base=file://.../gloamwar.html] [--quick]
// In 12 sampled game states on phone 402x874 and PC 1366x768, EVERY visible element on the main screen that paints something
// (own text, svg/img/canvas, background, border or shadow) must be either
//   (A) part of a touchable object that responds to a tap with a visible effect (a move, a lifted piece, an inspect card or a window), or
//   (B) board art: inside the map (#map: regions, figures, buildings, the printed road/kiln) or a declared [data-art] layer
//       (data-art="track": the printed border tracks; "table": the wooden table edge and top strip surfaces).
// Each touchable object is really tapped (fresh page per tap) and must change the table or open a card/window within 0.9 s.
// Also: the top strip shows exactly 4 icons; non-board text outside the map, the cards' printed faces and the Done label is <= 1 sentence;
// touchable objects at the table edge (not counting the 4 icons, the sentence and the board's own glows) are <= 8.
const path = require('path'), { chromium } = (() => { try { return require('playwright'); } catch (e) { return require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')); } })();
const BASE = process.argv.find(a => /^(file|http)/.test(a)) || 'file://' + path.join(__dirname, '..', 'gloamwar.html');
const STATES = process.env.ONLY ? process.env.ONLY.split(',') : ['gw-table', 'gw-die', 'gw-army', 'gw-battle', 'gw-watch', 'gw-rival', 'gw-small', 'gw-gloam', 'gw-company', 'gw-event', 'gw-card', 'gw-scen'];
const SIZES = [{ n: 'phone', w: 402, h: 874 }, { n: 'pc', w: 1366, h: 768 }];
const TOUCH = 'button,[role=button],[data-i],[data-c],[data-lamp],[data-lf],[data-wn],[data-bt],[data-d]';
const SCAN = (TOUCH) => {
  const vis = e => { const q = e.getBoundingClientRect(); if (q.width < 2 || q.height < 2 || q.bottom < 0 || q.right < 0 || q.top > innerHeight || q.left > innerWidth) return false; for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false; } return true; };
  const win = e => e.closest('#t2zoom,#sheetlayer,#setd,.gx-drawer,.gxh-rules,.gxc-screen,.gxc-overlay,#arcev,[role=dialog],.scr.on,#bookw,.book');
  const skip = e => e.closest('script,style,#gxscn-tag,#gxlab-bar,[data-gx-skip],#t2ghost');
  const paints = e => { if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') return false; const cs = getComputedStyle(e); if ([...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return true; if (/^(svg|img|canvas|video)$/i.test(e.tagName)) return true;
    if (cs.backgroundImage !== 'none') return true; const bg = cs.backgroundColor.match(/[\d.]+/g); if (bg && (bg.length < 4 || +bg[3] > 0.05) && cs.backgroundColor !== 'transparent') return true;
    if (cs.boxShadow !== 'none') return true; if (parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth) > 0 && !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.borderTopColor + cs.borderLeftColor)) return true; return false; };
  const art = e => e.closest('#map,[data-art]') || ['BODY', 'HTML'].includes(e.tagName) || ['app', 'board', 'tilt'].includes(e.id) || e.classList.contains('gx-app');
  const out = { groups: [], bad: [], icons: 0, text: [], tray: 0 };
  const gs = new Map();
  for (const e of document.querySelectorAll('body *')) {
    if (skip(e) || win(e) || !vis(e) || !paints(e)) continue;
    const t = e.closest(TOUCH);
    if (t && !t.closest('#map') && vis(t)) { if (!gs.has(t)) gs.set(t, 1); continue; }
    if (art(e)) continue;
    out.bad.push((e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className && e.className.baseVal != null ? e.className.baseVal : e.className).split(' ')[0]) + ' "' + (e.textContent || '').trim().slice(0, 24) + '"');
  }
  let k = 0; for (const t of gs.keys()) { const q = t.getBoundingClientRect(); t.setAttribute('data-aud', String(k++)); const nm = (t.id ? '#' + t.id : t.tagName.toLowerCase() + '.' + String(t.className).split(' ')[0]) + (t.getAttribute('aria-label') ? ' (' + t.getAttribute('aria-label').slice(0, 26) + ')' : ''); t.setAttribute('data-aname', nm); out.groups.push({ k: k - 1, x: q.left + q.width / 2, y: q.top + q.height / 2, name: (t.id ? '#' + t.id : t.tagName.toLowerCase() + '.' + String(t.className).split(' ')[0]) + (t.getAttribute('aria-label') ? ' (' + t.getAttribute('aria-label').slice(0, 26) + ')' : ''), top: !!t.closest('#t2top'), say: t.id === 't2say', art: !!t.closest('[data-art=track]') }); }
  out.icons = [...document.querySelectorAll('#t2top button')].filter(vis).length;
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) { const tx = n.textContent.trim(), e = n.parentElement; if (!tx || !e || skip(e) || win(e) || !vis(e) || e.closest('#map,.t2card,.t2done,.t2tok,[data-art=track]')) continue; out.text.push(tx.slice(0, 50)); }
  out.tray = out.groups.filter(g => !g.top && !g.say && !g.art).length;
  return out;
};
const SIG = () => JSON.stringify([G && G.log.length, G && G.phase, G && G.turn, SIMPLE.pending, T2.sel, T2.from, T2.lamp, T2.lampI, T2.hunt && T2.hunt.n, !!document.getElementById('t2zoom'),
  [...document.querySelectorAll('[role=dialog],#setd,.gx-drawer,.gxh-rules,.gxc-screen,.book,#bookw,.scr.on')].filter(e => e.getBoundingClientRect().width > 0 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden').length, document.body.className.replace(/\bt2pick\b/, '')]);
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE || '/opt/pw-browsers/chromium' }); let fails = 0; const rows = [];
  const open = async (sz, id) => { const ctx = await b.newContext({ viewport: { width: sz.w, height: sz.h }, hasTouch: sz.w < 700, isMobile: sz.w < 700 }); const p = await ctx.newPage(); await p.addInitScript(() => { window.addEventListener('load', () => { if (window.T2) T2.autoClear = function () { }; }); });   /* a sampled state holds still (battle results would clear by themselves after 2.6 s) */ const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '?scn=' + id + '&fx=1'); await p.waitForTimeout(2200); await p.waitForFunction(() => window.T2 && document.querySelector('#t2rim .t2tr') && (document.querySelector('.t2say') || {}).textContent, null, { timeout: 15000 }).catch(() => { }); await p.waitForTimeout(800); await p.evaluate(() => { if (window.T2) T2.zoomClose(); }); await p.waitForTimeout(300); return { p, ctx, errs }; };
  const job = async (sz, id) => {
    let { p, ctx, errs } = await open(sz, id); const s = await p.evaluate(SCAN, TOUCH); await ctx.close();
    const dead = [];
    for (const g of s.groups) {
      ({ p, ctx } = await open(sz, id)); await p.evaluate(SCAN, TOUCH);
      const r = await p.evaluate(({ k, name, TOUCH, nth, SIGs }) => { const sig = eval(SIGs); const nmOf = t => (t.id ? '#' + t.id : t.tagName.toLowerCase() + '.' + String(t.className).split(' ')[0]) + (t.getAttribute('aria-label') ? ' (' + t.getAttribute('aria-label').slice(0, 26) + ')' : '');   /* the table repaints: find the object again by name, not by a tag */
        const t = [...document.querySelectorAll(TOUCH)].filter(e => !e.closest('#map') && e.getBoundingClientRect().width > 1 && nmOf(e) === name)[nth]; if (!t) return { gone: 1 }; const q = t.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2, hit = document.elementFromPoint(x, y); return { x, y, cover: !(hit && (t === hit || t.contains(hit))), before: sig() }; }, { k: g.k, name: g.name, TOUCH, nth: s.groups.filter(h => h.name === g.name).indexOf(g), SIGs: '(' + SIG.toString() + ')' });
      if (r.gone) { dead.push(g.name + ' (not found on reload)'); await ctx.close(); continue; }
      if (sz.w < 700) await p.touchscreen.tap(r.x, r.y); else await p.mouse.click(r.x, r.y);
      await p.waitForTimeout(900); const after = await p.evaluate('(' + SIG.toString() + ')()');
      if (after === r.before) dead.push(g.name + (r.cover ? ' (covered)' : ''));
      await ctx.close();
    }
    const tooMuchText = s.text.length > 1, ok = !s.bad.length && !dead.length && s.icons === 4 && !tooMuchText && s.tray <= 8 && !errs.length;
    if (!ok) fails++;
    const L = `${sz.n.padEnd(5)} ${id.padEnd(11)} elements A ${String(s.groups.length).padStart(2)} (all respond: ${dead.length ? 'NO' : 'yes'}) C ${s.bad.length} | icons ${s.icons} | text ${s.text.length} | table-edge touchables ${s.tray} ${ok ? 'PASS' : 'FAIL ' + JSON.stringify({ C: s.bad.slice(0, 6), dead, text: s.text, errs: errs.slice(0, 2) })}`; console.error(L); rows.push({ id: sz.n + ' ' + id, line: L });
  };
  const jobs = []; for (const sz of SIZES) for (const id of STATES) jobs.push([sz, id]);
  const N = 4; await Promise.all(Array.from({ length: N }, async () => { while (jobs.length) { const [sz, id] = jobs.shift(); await job(sz, id); } }));
  rows.sort((a, c) => a.id < c.id ? -1 : 1).forEach(r => console.log(r.line));
  console.log(fails ? `diet-audit: ${fails} FAIL` : `diet-audit: ${rows.length}/${rows.length} PASS (0 elements that are neither touchable nor board art)`);
  await b.close(); process.exit(fails ? 1 : 0);
})();
