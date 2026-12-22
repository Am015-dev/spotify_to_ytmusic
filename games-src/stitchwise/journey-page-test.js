// Journey stops at the table: node journey-page-test.js [WxH]
// Opens ?scn=sw-j<n> for a set of stops, fails on console or page errors, checks the shown offer prices
// against swPriced, checks that j20 has no Flip button, and plays 6 moves per stop through act() with aiMove(G, 'hard').
const { chromium } = require('playwright'); const path = require('path');
const A = process.argv.slice(2), sz = (A.find(a => /^\d+x\d+$/.test(a)) || '402x724').split('x').map(Number);
const STOPS = [1, 5, 8, 11, 13, 20, 21, 25, 30];
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
(async () => {
  const t0 = Date.now();
  const b = await chromium.launch({ executablePath: process.env.PW_CHROME || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const touch = sz[0] < 900;
  const ctx = await b.newContext({ viewport: { width: sz[0], height: sz[1] }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 });
  const base = 'file://' + path.join(__dirname, 'stitchwise.html');
  for (const n of STOPS) {
    const pg = await ctx.newPage(); const errs = [];
    await pg.addInitScript(() => { try { sessionStorage.setItem('swinit', '1'); localStorage.setItem('sw_seen', '1'); localStorage.setItem('gns-prefs', JSON.stringify({ anim: 'off', ai: 'fast' })); } catch (e) { } });
    pg.on('pageerror', e => errs.push(e.message));
    pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    await pg.goto(base + '?scn=sw-j' + n); await pg.waitForTimeout(800);
    await pg.waitForFunction(() => typeof G !== 'undefined' && G && UI.started, null, { timeout: 15000 }).catch(() => { });
    const st = await pg.evaluate(() => ({ started: !!G && !!UI.started, offers: document.querySelectorAll('#offers .offer').length, flip: !!document.querySelector('[data-a=flip]'), noflip: !!(G && G.rule && G.rule.noflip) }));
    ok(st.started, 'stop ' + n + ' started');
    ok(st.offers > 0, 'stop ' + n + ' shows offers');
    if (n === 20) ok(!st.flip || !st.noflip, 'stop 20 has no Flip button');
    const prices = await pg.evaluate(() => {
      var s = swWho(G); return [].map.call(document.querySelectorAll('#offers .offer'), function (el, k) {
        var pid = swOffer(G)[k], want = swPriced(G, s, PATCHES[pid]).cost, shown = el.querySelector('.ofx .oc b');
        return { k: k, want: want, shown: shown ? +shown.textContent : null };
      });
    });
    prices.forEach(p => { if (p.shown != null) ok(p.shown === p.want, 'stop ' + n + ' offer ' + p.k + ' shows price ' + p.shown + ', swPriced says ' + p.want); });
    for (let i = 0; i < 6; i++) {
      const done = await pg.evaluate(() => {
        if (!G || G.over) return true;
        if (G.pend) { var e = G.board[swWho(G)].findIndex(function (v, j) { return swPendOk(G, swWho(G), j, G.pend.tool); }); if (e < 0) return true; act({ t: 'leather', x: e % 9, y: (e / 9) | 0 }); return false; }
        if (!isHuman(swWho(G))) return false;
        var m = aiMove(G, 'hard', function () { return .5; }); act(m); return false;
      });
      await pg.waitForTimeout(120);
      if (done) break;
    }
    if ([8, 11, 13, 25].includes(n)) {
      const marks = await pg.evaluate(() => {
        const q = document.querySelector('#quilt');
        const cls = q ? q.querySelectorAll('.qc') : [];
        const pat = G.rule && G.rule.pat ? swMap(G.rule.pat.cells) : [];
        const off = G.rule && G.rule.off ? swMap(G.rule.off) : [];
        const wet = G.rule && G.rule.rain ? swMap(G.rule.rain.cells) : [];
        const minus = [], pats = [], wets = [];
        for (const seat of [0, 1]) {
          const qEl = seat === 0 ? q : document.querySelector('.oppq[data-seat="' + seat + '"]');
          if (!qEl) continue;   // this quilt is not on the table in this layout
          const cs = qEl.querySelectorAll('.qc');
          const patOpen = !G.rx || G.rx.pat[seat] == null, rainOpen = !G.rx || !G.rx.rain[seat];
          for (let i = 0; i < 81; i++) {
            if (G.board[seat][i] === -2 || off.includes(i)) minus.push(cs[i] && cs[i].classList.contains('off'));
            if (patOpen && pat.includes(i) && (G.board[seat][i] === -1 || G.board[seat][i] === 99)) pats.push(cs[i] && cs[i].classList.contains('pat'));
            if (rainOpen && wet.includes(i) && G.board[seat][i] === -1) wets.push(cs[i] && cs[i].classList.contains('wet'));
          }
        }
        return { minus, pats, wets };
      });
      ok(marks.minus.every(Boolean), 'stop ' + n + ' cut squares have class off');
      ok(marks.pats.every(Boolean), 'stop ' + n + ' pattern squares have class pat');
      ok(marks.wets.every(Boolean), 'stop ' + n + ' rain squares have class wet');
    }
    const check = await pg.evaluate(() => swCheck(G));
    ok(!check, 'stop ' + n + ' invariant ' + check);
    ok(errs.length === 0, 'stop ' + n + ' errors ' + JSON.stringify(errs.slice(0, 3)));
    await pg.close();
  }
  await b.close();
  console.log((fails ? 'FAIL ' : 'PASS ') + 'journey-page ' + sz.join('x') + ' in ' + ((Date.now() - t0) / 1000).toFixed(1) + 's');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL journey-page crashed:', e.message); process.exit(1); });
