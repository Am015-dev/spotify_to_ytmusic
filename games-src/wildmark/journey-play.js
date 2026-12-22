// Whole stops with real taps: node journey-play.js [stops=1,10,20] [sizes=402x724,2048x1146] [folder for pictures]
// map -> card -> every line of the scenes -> 20 turns -> result page -> scene -> result card. Prints the score; fails on a page error or when it gets stuck.
const { chromium } = require('playwright'), path = require('path'), { humanTurn, EXE } = require('./smoke.js');
const STOPS = (process.argv[2] || '1,10,20').split(',').map(Number), SIZES = (process.argv[3] || '402x724,2048x1146').split(',').map(s => s.split('x').map(Number)), OUT = process.argv[4];
(async () => {
  const b = await chromium.launch(EXE); let bad = 0;
  await Promise.all(SIZES.flatMap(([w, h]) => STOPS.map(async n => {
    const touch = w < 600, c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.setDefaultTimeout(60000);
    const tap = s => touch ? p.locator(s).first().tap() : p.locator(s).first().click(), shot = k => OUT && p.screenshot({ path: path.join(OUT, `play-${w}-${n}-${k}.png`) });
    const scenes = async () => { let k = 0; await p.waitForTimeout(400); while (await p.$('.gxs-go')) { await tap('.gxs-go'); await p.waitForTimeout(90); if (++k > 40) throw Error('the scene does not end'); } return k; };
    try {
      await p.goto('file://' + path.join(__dirname, 'wildmark.html') + '?fast=1'); await p.waitForSelector('#storyB');
      await p.evaluate(n => { const ch = {}; CAMPAIGN.chapters.slice(0, n - 1).forEach(q => ch[q.id] = { beaten: true, stars: 1 }); localStorage.setItem('gns-campaign-wildmark', JSON.stringify({ v: 1, unlocked: [], ch })); }, n);
      await tap('#storyB'); await tap('.gxj-call .gxj-go'); await tap('.gxj-row .gxj-go'); const before = await scenes();
      await p.waitForFunction(() => UI.mode === 'camp' && G && !G.over); if (await p.$('#goal:not([hidden]) #goalGo')) await tap('#goalGo');
      for (let t = 0; t < 20; t++) { await humanTurn(p, tap, true); if (t === 11) await shot('game'); }
      await p.waitForSelector('#campCont'); await shot('result'); await tap('#campCont'); const after = await scenes(); await p.waitForSelector('.gxj-card'); await shot('map');
      const r = await p.evaluate(() => [G.res.map(x => x.total).join(':'), document.querySelector('.gxj-card h3').textContent, G.seats[0].done]);
      console.log(`${w} stop ${n}: ${before} lines, ${r[2]} turns, ${r[0]}, ${after} lines, "${r[1]}"`, errs.join(' | ')); if (errs.length || r[2] !== 20 || !before || !after) bad++;
    } catch (e) { bad++; console.log(`${w} stop ${n}: FAIL ${e.message.split('\n')[0]}`, errs.join(' | ')); await shot('fail'); }
    await c.close();
  })));
  await b.close(); console.log(bad ? 'FAIL ' + bad : 'PASS'); process.exit(bad ? 1 : 0);
})();
