// Plays the whole first game by real taps (402x724 touch, 1366x768 mouse, and the phone again flat): every card, reload on a card and in play, one picture strip per size.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'); const { humanTurn, EXE } = require('../../smoke.js');
(async () => {
  const b = await chromium.launch(EXE); let fails = 0; const OUT = process.argv[2] || '/tmp';
  for (const [name, vp, touch, q] of [['phone', { width: 402, height: 724 }, true, ''], ['laptop', { width: 1366, height: 768 }, false, ''], ['flat', { width: 402, height: 724 }, true, '&look=flat']]) {
    const url = await require('../../../scripts/gx-serve.js').url('wildmark', { file: path.join(__dirname, '../../wildmark.html'), query: '?x=1' + q });
    const p = await (await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch })).newPage(), errs = []; p.on('pageerror', e => errs.push(String(e)));
    const tap = s => touch ? p.locator(s).first().tap() : p.locator(s).first().click(), pic = n => p.screenshot({ path: `${OUT}/${name}-${n}.png` });
    const bar = () => p.evaluate(() => { const e = document.querySelector('#fgt'); return e && !e.hidden ? e.innerText.replace(/\n/g, ' | ') : ''; }), said = new Set(), cards = [];
    const card = () => p.evaluate(() => { const e = document.querySelector('#goal'); return e && !e.hidden ? e.innerText.replace(/\n+/g, ' / ') : ''; });
    await p.goto(url); await tap('#firstB');
    let shots = 0;
    for (let t = 0; t < 20; t++) {
      await p.waitForFunction(() => G.over || !G.seats[G.cur].ai && G.stage === 'pick' && !UI.aiRun, null, { timeout: 30000 });
      for (let k = 0; k < 3; k++) {
        const c = await card(); if (!c) break; cards.push(c); await pic('s' + String(++shots).padStart(2, '0'));
        if (cards.length === 2) { await p.reload(); await p.waitForSelector('#resumeB'); await tap('#resumeB'); if (await card() !== c) errs.push('card lost on reload'); }
        await tap((await p.locator('#goal #fgNext').count()) ? '#fgNext' : '#goalGo'); await p.waitForTimeout(800);
      }
      const s = await bar(); if (!/Stage [1-4] of 4/.test(s)) errs.push('no bar line at turn ' + (t + 1));
      said.add(s); if ([0, 6, 11, 17].includes(t)) await pic('s' + String(++shots).padStart(2, '0'));
      await humanTurn(p, tap, true);
    }
    await p.waitForSelector('#fgFull', { timeout: 30000 }); await pic('s' + String(++shots).padStart(2, '0'));
    if (name === 'phone') { console.log(cards.join('\n')); console.log([...said].join('\n')); }
    console.log(name, 'told', await p.evaluate(() => Object.keys(G.over && UI.cfg.fg.told).join(' ')), 'cards', cards.length, 'errors', errs.length, errs.slice(0, 4).join(' ; ')); if (errs.length || cards.length !== 7) fails++;
  }
  await b.close(); process.exit(fails ? 1 : 0);
})();
