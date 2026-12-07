// TABLETOP2-CHECK acceptance (a) + (b): in 10 sampled table states on phone 402x874 and PC 1366x768 the main screen shows
// (a) at most 4 icons (#t2top) + at most 1 text line outside the table's printed objects (the mat caption .t2say, 1-12 words; the turn mat counts as table, spec rule 2 as updated 7 Dec), and
// (b) no fixed/absolute element over the board except table objects ([data-tbl]: tracks, tray, battle tray), the card zoom and windows.
// Also: no visible element of the old chrome (turn rail, dock buttons, banners, toasts, odds chips, coach, war-table cards).
// node tools/t2-audit.js [base=http://localhost:8790/gloamwar.html]  -> table of results; exit 1 on any breach.
const path = require('path'), { chromium } = (() => { try { return require('playwright'); } catch (e) { return require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')); } })();
const BASE = process.argv[2] || 'file://' + path.join(__dirname, '..', 'gloamwar.html');
const STATES = ['gw-table', 'gw-die', 'gw-army', 'gw-battle', 'gw-watch', 'gw-rival', 'gw-small', 'gw-gloam', 'gw-company', 'gw-scen'];
const SIZES = [{ n: 'phone', w: 402, h: 874 }, { n: 'pc', w: 1366, h: 768 }];
const OLD = '#srail, #shero, #sdock, #pbeat, #toast, #gwban, #sscene, .arcwt, .arcf, .gw-mark, #coach, #swhy, .sodds, #dtray, #zoomb, #tbar, #dock';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE || '/opt/pw-browsers/chromium' }); let bad = 0; const rows = [];
  for (const sz of SIZES) for (const id of STATES) {
    const p = await (await b.newContext({ viewport: { width: sz.w, height: sz.h }, hasTouch: sz.w < 700, isMobile: sz.w < 700 })).newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '?scn=' + id); await p.waitForTimeout(2600);
    const r = await p.evaluate((OLD) => {
      const vis = e => { const q = e.getBoundingClientRect(); if (!q.width || !q.height || q.bottom < 0 || q.right < 0 || q.top > innerHeight || q.left > innerWidth) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; };
      const board = document.getElementById('board'), bq = board.getBoundingClientRect();
      const win = e => e.closest('#t2zoom,#sheetlayer,#setd,.gx-drawer,.gxh-rules,.gxc-screen,.gxc-overlay,#arcev,[role=dialog]');
      const table = e => e.closest('[data-tbl],#tilt,#map,#t2top,#t2ghost,#gxscn-tag,#gxlab-bar,[data-gx-skip]');
      const icons = [...document.querySelectorAll('#t2top button')].filter(vis).length;
      const lines = []; const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = tw.nextNode());) { const t = n.textContent.trim(), e = n.parentElement; if (!t || !e || e.closest('script,style') || !vis(e) || win(e)) continue; if (table(e) && !e.closest('.t2say')) continue; lines.push(t.slice(0, 40)); }
      const over = [...document.querySelectorAll('body *')].filter(e => { if (!vis(e) || e.contains(board) || table(e) || win(e)) return false; const cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'absolute') return false; const q = e.getBoundingClientRect(); return q.right > bq.left + 2 && q.left < bq.right - 2 && q.bottom > bq.top + 2 && q.top < bq.bottom - 2 && q.width * q.height > 200; }).map(e => e.id || String(e.className).slice(0, 24));
      const old = [...document.querySelectorAll(OLD)].filter(vis).map(e => e.id || String(e.className).slice(0, 24));
      const say = (document.querySelector('.t2say') || {}).textContent || '';
      return { icons, lines: lines.length, lineTxt: lines.join(' | '), words: say.trim() ? say.trim().split(/\s+/).length : 0, over, old, t2: document.body.classList.contains('t2') };
    }, OLD);
    const ok = r.t2 && r.icons <= 4 && r.lines <= 1 && r.words >= 1 && r.words <= 12 && !r.over.length && !r.old.length && !errs.length;
    if (!ok) bad++;
    rows.push(`${sz.n.padEnd(5)} ${id.padEnd(11)} icons ${r.icons} lines ${r.lines} words ${r.words} over ${r.over.length} old ${r.old.length} ${ok ? 'PASS' : 'FAIL ' + JSON.stringify({ l: r.lineTxt, o: r.over, old: r.old, e: errs.slice(0, 2), t2: r.t2 })}`);
    await p.close();
  }
  console.log(rows.join('\n')); console.log(bad ? `t2-audit: ${bad} FAIL` : `t2-audit: ${rows.length}/${rows.length} PASS`);
  await b.close(); process.exit(bad ? 1 : 0);
})();
