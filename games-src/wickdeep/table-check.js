// Presentation check: node table-check.js [file.html]
// 1) at 402x874 (insets 62/34), 375x667, 768x1024, 1366x768: the revealed room's box sits inside the board in ?scn=wd-board and wd-move
// 2) every ability card of every class renders with art + name + both action rows, every child inside the card frame
// 3) 0 pageerror, 0 failed requests. Exit code 1 on any failure.
const { chromium } = require('playwright'); const path = require('path');
const FILE = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, 'wickdeep.html'));
const SIZES = [[402, 874, 62, 34], [375, 667, 0, 0], [768, 1024, 0, 0], [1366, 768, 0, 0]];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const fails = [], notes = [];
  for (const [w, h, it, ib] of SIZES) {
    for (const scn of ['wd-board', 'wd-move']) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 800 }); const p = await ctx.newPage(); const errs = [];
      p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => errs.push('REQ ' + r.url().slice(0, 60)));
      if (it || ib) { const c = await ctx.newCDPSession(p); await c.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: it, bottom: ib, left: 0, right: 0 } }).catch(() => {}); }
      await p.goto(FILE + '?scn=' + scn); await p.waitForTimeout(1500);
      const r = await p.evaluate(() => WD_ROOMBOX());
      const ok = r.l >= 0 && r.r <= r.w && r.t >= 0 && r.b <= r.h;
      notes.push(`${w}x${h} ${scn} room ${Math.round(r.l)}..${Math.round(r.r)} x ${Math.round(r.t)}..${Math.round(r.b)} in ${r.w}x${r.h} hex ${Math.round(r.z)}`);
      if (!ok) fails.push(`${w}x${h} ${scn}: room outside the board ${JSON.stringify(r)}`);
      if (errs.length) fails.push(`${w}x${h} ${scn}: ${errs.join(' | ')}`);
      if (scn === 'wd-board' && w === 402) {
        const bad = await p.evaluate(() => {
          const out = [], host = document.createElement('div'); host.id = 'tray'; host.className = 'hand3'; host.style.cssText = 'position:fixed;left:0;top:0;width:3000px;z-index:99';
          const fan = document.createElement('div'); fan.className = 'fan'; fan.style.flexWrap = 'wrap'; host.appendChild(fan); document.body.appendChild(host);
          const real = document.getElementById('tray'); real.id = 'tray-x';
          Object.keys(WDD.CARD).forEach(id => {
            const el = cardEl(id); fan.appendChild(el); const fr = el.getBoundingClientRect();
            const need = { '.art svg, .art .pimg': 'art', '.nm': 'name', '.half.top .ar, .half.top .tg': 'top action', '.half.bot .ar, .half.bot .tg': 'bottom action', '.in': 'initiative' };
            Object.keys(need).forEach(s => { const e = el.querySelector(s); if (!e || !e.getBoundingClientRect().width) out.push(id + ' missing ' + need[s]); });
            if (!el.querySelector('.nm').textContent.trim()) out.push(id + ' empty name');
            el.querySelectorAll('.ar, .tg, .nm, .in, .art').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.left < fr.left - 1 || r.right > fr.right + 1 || r.bottom > fr.bottom + 1 || r.top < fr.top - 1)) out.push(id + ' ' + e.className + ' outside the frame'); });
            el.querySelectorAll('.aw, .am, .nm').forEach(e => { if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).textOverflow !== 'ellipsis') out.push(id + ' ' + e.className + ' text cut'); });
          });
          host.remove(); real.id = 'tray'; return { n: Object.keys(WDD.CARD).length, out };
        });
        notes.push(`cards checked: ${bad.n}`); bad.out.slice(0, 20).forEach(x => fails.push('card ' + x));
      }
      if (scn === 'wd-move') {   // every window opens and closes; Table tabs all render
        for (const id of ['tabled', 'logd', 'rulesd', 'setd']) {
          await p.click(`[data-gx=${id}]`); await p.waitForTimeout(250);
          const on = await p.evaluate(i => { const d = document.getElementById(i); return !!d && d.classList.contains('on') && d.querySelector('.gx-drawer-body').textContent.trim().length > 10; }, id);
          if (id === 'tabled') for (const t of ['sc', 'mons', 'heroes', 'decks', 'els', 'items']) { await p.click(`[data-tt=${t}]`, { force: true }); const n = await p.evaluate(() => document.querySelector('#tabled .tbody').textContent.trim().length); if (n < 20) fails.push(`${w}x${h} Table tab ${t} empty`); }
          await p.keyboard.press('Escape'); await p.waitForTimeout(250);
          const off = await p.evaluate(i => !document.getElementById(i).classList.contains('on'), id);
          if (!on || !off) fails.push(`${w}x${h} window ${id}: open ${on} close ${off}`);
        }
        notes.push(`${w}x${h} windows open/close checked`);
      }
      await ctx.close();
    }
  }
  console.log(notes.join('\n')); console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'PASS'); await b.close(); process.exit(fails.length ? 1 : 0);
})();
