// Clicks the real buttons from the briefing into the first campaign scenario (and into a replay), at laptop and phone size:
// the briefing must leave the screen, the board must take the click, a foe must be in sight in round 1, no banner may cover the board.
//   node games-src/wickdeep/enter-test.js [sizes=1366x768,2048x1085,402x724]
const PW = (() => { try { return require(process.env.PW_DIR || 'playwright'); } catch (e) { return require('../node_modules/playwright'); } })();
const fs = require('fs'), path = require('path'), html = fs.readFileSync(path.join(__dirname, 'wickdeep.html'));
const SIZES = (process.argv[2] || '1366x768,2048x1085,402x724').split(',').map(s => s.split('x').map(Number));
(async () => {
  const ex = '/opt/pw-browsers/chromium', b = await PW.chromium.launch(fs.existsSync(ex) ? { executablePath: ex } : {}); const probs = [];
  await Promise.all(SIZES.map(async ([w, h]) => {
    for (const replay of [false, true]) {
      const tag = w + 'x' + h + (replay ? ' replay' : ''), touch = w < 700, ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await ctx.newPage();
      p.on('pageerror', e => probs.push(tag + ' page error: ' + e.message)); await p.route('http://wd.test/**', r => r.request().url() === 'http://wd.test/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.fulfill({ status: 404, body: '' }));
      await p.addInitScript(rep => { localStorage.setItem('wickdeep-rooms-v1', '1'); if (rep) sessionStorage.rep = 1; }, replay);
      await p.goto('http://wd.test/'); await p.waitForFunction(() => window.WDUI && document.readyState === 'complete');
      const seen = (sel, ms) => p.waitForSelector(sel, { state: 'visible', timeout: ms }).then(() => 1, () => 0);
      if (await seen('#storyskip', 4000)) await p.click('#storyskip');
      if (replay) await p.evaluate(() => { const c = WDC.newCamp(['warden', 'ringer'], 0); c.done[1] = true; c.unlocked.push(2); WDC.save(c); CAMP = c; showBrief(1); });
      else if (!await seen('#enterbtn', 2500)) { for (const c of ['#playbtn0', '.hpick[data-h=warden]', '.hpick[data-h=ringer]', '#startcamp', '#packnext', '#packnext']) await p.click(c, { timeout: 6000 }); }
      try { await p.click('#enterbtn', { timeout: 6000 }); } catch (e) { probs.push(tag + ': Enter can not be clicked'); await ctx.close(); continue; }
      await p.waitForTimeout(900);
      const r = await p.evaluate(() => { const c = document.getElementById('camp'), q = document.querySelector('#board').getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2), ban = document.getElementById('sbanner'); return { camp: c.getClientRects().length > 0, top: !!(t && t.closest('#board')), g: !!G, casual: !!(G && G.casual), foe: G && G.figs.some(f => f.team === 'm' && f.pos && WD.seen(G, f.pos)), ban: !!ban && !ban.hidden }; });
      if (r.camp) probs.push(tag + ': the briefing stays on the screen'); if (!r.top) probs.push(tag + ': the board does not get the click'); if (!r.g) probs.push(tag + ': no game'); if (!r.foe) probs.push(tag + ': no foe in sight in round 1'); if (r.ban) probs.push(tag + ': a banner covers the board'); if (r.casual !== replay) probs.push(tag + ': replay flag ' + r.casual);
      if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, 'enter-' + tag.replace(' ', '-') + '.png') });
      await ctx.close();
    }
  }));
  await b.close(); probs.forEach(x => console.log('  ' + x)); console.log((probs.length ? 'FAIL ' : 'PASS ') + 'enter-test ' + SIZES.length * 2 + ' runs'); process.exit(probs.length ? 1 : 0);
})();
