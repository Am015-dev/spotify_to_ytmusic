// Phone with a long hand and many places: every tab takes a real tap, every reward text is whole, also while a power is picked. j2, j4 = with the powers box.   node full-hand.js [outdir]
const { chromium } = require(process.env.PW || (require('child_process').execSync('npm root -g').toString().trim() + '/playwright')), path = require('path'), gx = require('../../scripts/gx-serve.js');
const OUT = process.argv[2];

(async () => {
  const words = p => p.evaluate(async () => {
        const sp = document.querySelector('.pv-spots.pv-board'), cut = []; if (!sp) return { n: 0, cut: ['no board'] };
        const cells = [...sp.children];
        for (const c of cells) {
          sp.scrollTop = Math.max(0, c.offsetTop); sp.scrollLeft = Math.max(0, c.offsetLeft + c.offsetWidth - sp.clientWidth); await new Promise(r => setTimeout(r, 120));
          const box = sp.getBoundingClientRect(), more = document.querySelector('.pv-morerows');
          for (const e of c.querySelectorAll('.pv-sw b, .pv-sw span')) {
            if (!e.getClientRects().length || getComputedStyle(e).display === 'none' || !e.textContent.trim()) continue;
            const r = e.getBoundingClientRect(), pts = [[r.x + 3, r.y + 3], [r.right - 3, r.y + 3], [r.x + r.width / 2, r.y + r.height / 2], [r.x + 3, r.bottom - 3], [r.right - 3, r.bottom - 3]];
            const hit = pts.every(([x, y]) => { const t = document.elementFromPoint(x, y); return t && c.contains(t); });
            if (!hit || e.scrollWidth > e.clientWidth + 1 && e.clientWidth || r.bottom > box.bottom + 1 || r.top < box.top - 1) cut.push(e.textContent.trim().slice(0, 20));
          }
        }
        sp.scrollTop = 0; return { n: cells.length, cut: [...new Set(cut)], more: (document.querySelector('.pv-morerows') || {}).textContent };
      });
  const url = await gx.url('hollowbough', { file: path.join(__dirname, 'hollowbough.html') }), b = await chromium.launch(); let bad = 0, errs = [];
  for (const [w, h] of [[402, 670], [402, 724], [375, 553]].filter(z => !process.env.H || process.env.H === String(z[1]))) for (const np of (process.env.NP ? process.env.NP.split(',') : [2, 3, 4, 'j2', 'j4', 6, 'first'])) {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.setDefaultTimeout(2500); p.on('pageerror', e => errs.push(e.message));
    const seats = String(np).replace('j', ''), jub = String(np)[0] === 'j';
    await p.addInitScript(([f, j]) => { if (!f) { localStorage.setItem('hb-tut-done', '1'); localStorage.setItem('hb_boxes2', j ? '{"jubilee":true}' : '{}'); } }, [np === 'first', jub]);
    await p.goto(url); await p.waitForTimeout(900); await p.evaluate(() => { AIDELAY = 1; UI.seed = 23; });
    const tap = async s => { await p.locator(s).first().tap(); await p.waitForTimeout(250); };
    if (np === 'first') { await tap('#start [data-a=play]'); await p.waitForTimeout(900); }
    else { await tap('#start [data-k=np][data-v="' + seats + '"]'); await tap('#start [data-a=play]'); await p.waitForTimeout(900); }
    const clear = async () => { for (let i = 0; i < 8; i++) { const e = p.locator('#rivalhold button:visible, #pc:not([hidden]) [data-a=cont]:visible, .pcard [data-a]:visible, .gxgoal button:visible, .gx-modal button:visible').first(); if (!await e.count()) { const l = await p.evaluate(() => G.q && G.q.kind === 'power' && HB.actor(G) === viewSeat() ? G.q.opts[0].label : null); if (!l) break; await p.locator('#bd').getByText(l.split(':')[0].split(' - ')[0]).first().tap().catch(e => errs.push('power: ' + l)); await p.waitForTimeout(500); continue; } await e.tap().catch(() => {}); await p.waitForTimeout(250); } };
    if (jub || seats === '6') {   // the power pick, before it is answered: words whole, every tab takes a tap
      await p.locator('.pcard [data-a]:visible').first().tap(); await p.waitForTimeout(500);
      const t = await words(p), f = t.cut.map(x => 'cut ' + x); for (let i = 0, n = h < 600 ? 0 : await p.locator('#bd [data-a=pvtab]').count(); i < n; i++) await p.locator('#bd [data-a=pvtab]').nth(i).tap().catch(() => f.push('tab ' + i + ' covered'));
      await p.evaluate(() => document.querySelector('#bd [data-a=pvtab]').click()); await p.waitForTimeout(300); if (OUT && h === 670 && jub) await p.screenshot({ path: path.join(OUT, 'pick.png') });
      bad += f.length; console.log(w + 'x' + h, np, 'power pick, places', t.n, f.join('; ') || 'ok'); }
    await clear(); console.log(np, await p.evaluate(() => G.np + ' seats, turn of ' + HB.actor(G)));
    for (const [hand, places] of [[5, 9], [8, 11], [9, 12], [10, 13]]) {
      await p.evaluate(([hand, places]) => {
        const pl = G.players[viewSeat()]; while (pl.hand.length < hand) pl.hand.push(G.deck.pop()); while (pl.hand.length > hand) G.deck.push(pl.hand.pop());
        const n = HB.DATA.basic.length + 1, want = Math.max(0, Math.min(HB.DATA.forest.length, places - n)); G.forest = Array.from({ length: want }, (_, i) => G.forest[i] ?? HB.DATA.forest.findIndex((f, k) => !G.forest.includes(k) && k >= i));
        UI.pvPy = 0; UI.handOpen = 0; renderBoard();
      }, [hand, places]); await p.waitForTimeout(350); await clear();
      const r = { fail: [] };
      const tabs = await p.locator('#bd [data-a=pvtab]').count();
      for (let i = 0; i < tabs; i++) {
        const t = p.locator('#bd [data-a=pvtab]').nth(i); const k = await t.getAttribute('data-k') || i;
        try { await t.tap({ timeout: 1500 }); } catch (e) { r.fail.push('tab ' + k + ' covered'); }
        await p.waitForTimeout(150);
        if (!await p.locator('#bd [data-a=pvtab]').nth(i).evaluate(e => e.classList.contains('on'))) r.fail.push('tab ' + k + ' did not open');
      }
      await p.evaluate(() => document.querySelector('#bd [data-a=pvtab]').click()); await p.waitForTimeout(250);
      // every place: scrolled into view, its words are on top and not clipped
      const t = await words(p);
      // the hand: no card lies over a tab
      const over = await p.evaluate(() => { const hs = document.querySelector('.strip.hand'), tabs = [...document.querySelectorAll('#bd [data-a=pvtab]')].map(e => e.getBoundingClientRect()), hr = hs.getBoundingClientRect(); return [...hs.querySelectorAll('.hc')].filter(c => { const r = c.getBoundingClientRect(), bot = Math.min(r.bottom, hr.bottom), top = Math.max(r.top, hr.top); return tabs.some(t => bot > t.top + 1 && top < t.bottom - 1 && r.left < t.right && r.right > t.left && (getComputedStyle(hs).overflowY === 'visible' ? r.bottom > t.top + 1 : true)); }).length + (getComputedStyle(hs).overflowY === 'visible' && [...hs.querySelectorAll('.hc')].some(c => tabs.some(t => c.getBoundingClientRect().bottom > t.top + 1 && c.getBoundingClientRect().top < t.bottom)) ? 100 : 0); });
      if (over) r.fail.push('cards over tabs ' + over);
      if (t.cut.length) r.fail.push('cut: ' + t.cut.join('|'));
      bad += r.fail.length; console.log(w + 'x' + h, np, 'hand', hand, 'places', t.n, t.more || '', r.fail.join('; ') || 'ok');
      if (OUT && h === 670 && String(np) === (process.env.SHOT || '2')) await p.screenshot({ path: path.join(OUT, hand + '.png') });
      if (OUT && h === 553 && String(np) === (process.env.SHOT || '2') && hand === 10) await p.screenshot({ path: path.join(OUT, 'short.png') });
      if (OUT && np === 'first' && h === 670 && hand === 9) await p.screenshot({ path: path.join(OUT, 'first.png') });
    }
    await c.close();
  }
  console.log('faults', bad, 'page errors', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(bad || errs.length ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
