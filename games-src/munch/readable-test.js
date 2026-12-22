// Readable-table check (READABLE-CHECK.md). Serve games/ (python3 -m http.server 8779 in games/), then:
//   node games-src/munch/readable-test.js [--base http://localhost:8779/doorkick-dungeon/]
// 12 states x phone 402x874 (iPhone insets) and PC 1366x768: centre card size + computed font sizes, discards, deck counts,
// hand card sizes (whole, inside the screen), hit-test (nothing covers the centre card), the picked card grows off the stage.
// Layout sanity (centre card uncovered, hand below it, nothing off-screen sideways) at 375x667, 430x932, 1920x1080. Exit 1 on any failure.
const { chromium } = require(require.resolve('playwright', { paths: [__dirname + '/../node_modules', process.cwd()] }));
const a = process.argv.slice(2), BASE = (a.indexOf('--base') > -1 ? a[a.indexOf('--base') + 1] : 'http://localhost:8779/doorkick-dungeon/');
const STATES = ['dk-board', 'dk-rd-fight', 'dk-rd-win', 'dk-rd-helper', 'dk-rd-two', 'dk-rd-curse', 'dk-rd-loot', 'dk-rd-won', 'dk-rd-run', 'dk-rd-four', 'dk-boss-inferno', 'dk-boss-pharaoh', 'dk-boss-skygrif'];
const SIZES = [{ n: 'phone', w: 402, h: 874, mob: 1, sat: 59, sab: 34 }, { n: 'pc', w: 1366, h: 768 }];
const EXTRA = [{ n: 'phone-s', w: 375, h: 667, mob: 1 }, { n: 'phone-l', w: 430, h: 932, mob: 1, sat: 59, sab: 34 }, { n: 'wide', w: 1920, h: 1080 }];
const MEASURE = function (T) {
  const fs = e => e ? parseFloat(getComputedStyle(e).fontSize) : 0, R = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, r: r.right, b: r.bottom }; };
  const vis = e => { if (!e) return false; const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && e.getBoundingClientRect().width > 0; };
  const fails = [], info = [];
  const cards = [...document.querySelectorAll('.arena .card.stg')].filter(vis), door = document.querySelector('.arena .bfdoor');
  const n = cards.length;
  if (!n && !(door && vis(door))) fails.push('no centre card or door');
  if (!n && door && vis(door)) { const r = R(door); info.push('door ' + Math.round(r.w) + 'x' + Math.round(r.h)); if (r.w < T.cw) fails.push('door ' + Math.round(r.w) + 'px < ' + T.cw); }
  cards.forEach((c, i) => {
    const r = R(c), cn = c.querySelector('.cn'), tag = c.querySelector('.tag'), cx = c.querySelector('.cx');
    const minW = n > 1 ? T.cw2 : T.cw, name = fs(cn), badge = tag && vis(tag) ? fs(tag) : null, eff = cx && vis(cx) ? fs(cx) : null;
    info.push(`card${i} ${Math.round(r.w)}x${Math.round(r.h)} name ${name} badge ${badge} text ${eff}`);
    if (r.w < minW) fails.push(`card${i} width ${Math.round(r.w)} < ${minW}`);
    if (n === 1 && T.ch && r.h < T.ch) fails.push(`card${i} height ${Math.round(r.h)} < ${T.ch}`);
    if (name < (n > 1 ? T.nm2 : T.nm)) fails.push(`card${i} name ${name}px`);
    if (badge != null && n === 1 && badge < T.bd) fails.push(`card${i} badge ${badge}px`);
    if (eff == null) fails.push(`card${i} has no effect text`); else if (eff < (n > 1 ? T.min : T.fx)) fails.push(`card${i} text ${eff}px`);
    if (cn && cn.scrollWidth > cn.clientWidth + 1) fails.push(`card${i} name cut`);
    // hit-test: 5 points inside the card must land on the card itself (no overlay on the centre)
    [[.5, .5], [.2, .2], [.8, .2], [.2, .85], [.8, .85]].forEach(([fx, fy]) => { const e = document.elementFromPoint(r.x + r.w * fx, r.y + r.h * fy); if (!e || !c.contains(e)) fails.push(`card${i} covered at ${fx},${fy} by ${e ? e.tagName + '.' + e.className : 'nothing'}`); });
    if (r.r > innerWidth + 1 || r.x < -1 || r.y < 0 || r.b > innerHeight) fails.push(`card${i} off screen`);
  });
  const stage = cards.length ? cards : (door ? [door] : []);
  // decks and discards
  document.querySelectorAll('.pile').forEach(p => {
    const nEl = p.querySelector('.stack .n'); if (nEl && fs(nEl) < T.cnt) fails.push('deck count ' + fs(nEl) + 'px');
    const d = p.querySelector(':scope>.card'); if (d && vis(d)) { const r = R(d), nm = fs(d.querySelector('.cn')); info.push('discard ' + Math.round(r.w) + ' name ' + nm); if (r.w < T.dw) fails.push('discard ' + Math.round(r.w) + 'px'); if (nm < T.min) fails.push('discard name ' + nm + 'px'); }
  });
  // the hand: whole cards, inside the screen sideways, never over the stage
  const hand = [...document.querySelectorAll('.mine .hand>.card')].filter(vis);
  hand.forEach((c, i) => { const r = R(c), nm = fs(c.querySelector('.cn')), tg = c.querySelector('.tag');
    if (r.w < T.hw) fails.push(`hand${i} width ${Math.round(r.w)}`); if (nm < T.hn) fails.push(`hand${i} name ${nm}px`);
    if (tg && vis(tg) && fs(tg) < T.hb) fails.push(`hand${i} badge ${fs(tg)}px`);
    if (!c.closest('.rdrow') && (r.x < -1 || r.r > innerWidth + 1)) fails.push(`hand${i} off screen sideways`);
    stage.forEach(s => { const q = R(s); if (r.x < q.r && r.r > q.x && r.y < q.b && r.b > q.y) fails.push(`hand${i} over the centre card`); }); });
  if (hand.length) info.push(`hand ${hand.length} x ${Math.round(R(hand[0]).w)}px name ${fs(hand[0].querySelector('.cn'))}`);
  // status line: one sentence at the bottom
  const say = document.querySelector('#prompt .say,#prompt p'); if (say && vis(say)) { const s = say.textContent.trim(); if ((s.match(/[.!?](\s|$)/g) || []).length > 1) fails.push('status line is more than one sentence: ' + s); }
  return { fails, info };
};
// pick a playable hand card: it must grow to T.lift wide and stay off the centre card (portrait phone: the row's cards are read where they lie, so 100 px; the grown copy .rd-lift is for landscape)
const LIFT = async (p, T) => {
  const ids = await p.evaluate(() => [...document.querySelectorAll('.mine .hand>.card')].map(e => +e.dataset.card).filter(id => bfMoves(viewSeat(), id).length));
  for (const id of ids) {
    const h = await p.$(`.mine .hand>.card[data-card="${id}"]`); if (!h) continue;
    await h.click({ force: true }).catch(() => { }); await p.waitForTimeout(350);
    const r = await p.evaluate(() => { const e = document.querySelector('.rd-lift') || document.querySelector('.mine .hand>.card.bf-picked'); if (!e) return null; const r = e.getBoundingClientRect();
      const hit = [...document.querySelectorAll('.arena .card.stg')].some(s => { const q = s.getBoundingClientRect(); return r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top; });
      return { row: !!e.closest('.rdrow'), w: r.width, hit, off: r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 }; });
    if (r) { await p.evaluate(() => { BF.pick = null; bfMark(); }); return r.w < (r.row ? 100 : T.lift) ? [`picked card ${Math.round(r.w)}px < ${T.lift}`] : r.hit ? ['picked card covers the centre card'] : r.off ? ['picked card off screen'] : []; }
  }
  return ['no hand card could be picked'];
};
(async () => {
  const b = await chromium.launch({ executablePath: require('fs').existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  let bad = 0; const out = [];
  for (const S of SIZES.concat(EXTRA)) {
    const pc = !S.mob, extra = EXTRA.includes(S);
    const T = pc ? { cw: 240, ch: 330, cw2: 150, nm: 20, nm2: 16, bd: 28, fx: 16, min: 16, cnt: 16, dw: 120, hw: 120, hn: 14, hb: 16, lift: 200 }
      : { cw: Math.min(210, Math.ceil(S.w * .52)), cw2: 100, nm: 18, nm2: 12, bd: 0, fx: 14, min: 12, cnt: 14, dw: 80, hw: 82, hn: 12, hb: 12, lift: 160 };
    if (extra) { T.ch = 0; }
    for (const id of (extra ? ['dk-board', 'dk-rd-fight', 'dk-rd-curse', 'dk-rd-run'] : STATES)) {
      const c = await b.newContext({ viewport: { width: S.w, height: S.h }, hasTouch: !!S.mob, isMobile: !!S.mob, serviceWorkers: 'block' }); const p = await c.newPage();
      if (S.sat) { const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: S.sat, bottom: S.sab, left: 0, right: 0 } }).catch(() => { }); }
      const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 120)));
      await p.goto(BASE + '?scn=' + id); await p.waitForFunction(() => window.GXSCN && GXSCN.ready, null, { timeout: 15000 }).catch(() => errs.push('scenario not ready'));
      for (let k = 0; k < 15 && await p.evaluate(() => !!document.getElementById('bfclip') || (/boss/.test(location.search) && !document.querySelector('.arena .card.stg'))); k++) { await p.waitForTimeout(700); await p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))); }   // a boss clip ends on Escape / tap (it flies into the card spot)
      await p.waitForFunction(() => !document.getElementById('bfclip') && !document.getElementById('bfrev') && !/bf-(rev|clipping)/.test(document.documentElement.className), null, { timeout: 15000 }).catch(() => { });
      await p.waitForTimeout(700);
      const m = await p.evaluate(`(${MEASURE})(${JSON.stringify(T)})`);
      if (id === 'dk-rd-fight') m.fails.push(...await LIFT(p, T));
      m.fails.push(...errs);
      bad += m.fails.length; out.push(`${m.fails.length ? 'FAIL' : 'ok  '} ${S.n} ${id}: ${m.info.join(' | ')}${m.fails.length ? '\n     ' + m.fails.join('\n     ') : ''}`);
      await c.close();
    }
  }
  await b.close(); console.log(out.join('\n')); console.log(bad ? `READABLE: ${bad} failures` : 'READABLE: all checks pass'); process.exit(bad ? 1 : 0);
})();
