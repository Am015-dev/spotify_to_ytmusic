// Plays the staged first game by real taps (402x724 touch, 1366x768 mouse, the phone again flat): every card, the bar line at each of my steps, pictures.  node play.js <picture dir>
const path = require('path'), { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), OUT = process.argv[2] || '/tmp'; let fails = 0;
  for (const [name, vp, touch, q] of [['phone', { width: 402, height: 724 }, true, ''], ['laptop', { width: 1366, height: 768 }, false, ''], ['flat', { width: 402, height: 724 }, true, '?look=flat']]) {
    const url = await require('../../../scripts/gx-serve.js').url('crown-city-smash', { file: path.join(__dirname, '../../kot2.html'), query: q });
    const p = await (await b.newContext({ viewport: vp, hasTouch: touch, isMobile: touch })).newPage(), errs = [], cards = [], lines = new Set(); p.on('pageerror', e => errs.push(e.message));
    const tap = async s => { const l = p.locator(s).first(); try { touch ? await l.tap({ timeout: 25000 }) : await l.click({ timeout: 25000 }) } catch (e) { errs.push('cannot tap ' + s + ' :: ' + e.message.split('\n').filter(x => /intercepts|not visible|not stable|not enabled|waiting for/.test(x)).slice(0, 4).join(' ~ ')); await p.screenshot({ path: OUT + '/fail-' + name + errs.length + '.png' }) } };
    let n = 0, turnShot = {}; const pic = () => p.screenshot({ path: `${OUT}/${name}-s${String(++n).padStart(2, '0')}.png` });
    await p.goto(url); await p.waitForSelector('.start [data-gxt-open]', { timeout: 90000 }); await tap('.start [data-gxt-open]'); await p.waitForFunction(() => FG.on(), null, { timeout: 90000 });
    for (let i = 0; i < 300 && errs.length < 4; i++) {
      await p.waitForTimeout(700);
      const s = await p.evaluate(() => ({ over: !!G.winner, stage: G.first.stage, card: document.querySelector('#fgend:not([hidden]) .fgcard')?.innerText.replace(/\n+/g, ' / '), bar: document.querySelector('#fgline:not([hidden])')?.dataset.stage, line: document.querySelector('#fgline')?.textContent,
        me: humanTurn() && !UI.busy, ph: G.phase, choice: !!UI.choice, wait: !!UI.wait }));
      if (s.over) break;
      if (s.card) { cards.push(s.card); await pic(); if (cards.length === 2) { await p.reload(); await p.waitForSelector('.start [data-gxt-open]', { timeout: 90000 }); await tap('.start [data-gxt-open]'); await p.waitForSelector('#fgend:not([hidden])', { timeout: 60000 }); if (await p.evaluate(() => document.querySelector('#fgend:not([hidden]) .fgcard')?.innerText.replace(/\n+/g, ' / ')) !== s.card) errs.push('card lost on reload'); }
        await tap('#fgend .btn.primary'); continue }
      if (s.choice) { await tap('[data-opt]'); continue }
      if (s.wait) { await p.evaluate(() => aiGoOn(1)); continue }   // the rival's pause
      if (!s.me) continue;
      if (!s.bar) errs.push('no bar line in stage ' + s.stage); else lines.add(s.bar + ' | ' + s.line);
      if (!turnShot[s.stage + s.ph]) { turnShot[s.stage + s.ph] = 1; await pic() }
      await tap(s.ph === 'roll' ? '#pacts [data-act="resolve"]' : '#pacts [data-act="end"]');
    }
    await p.waitForTimeout(2500); await pic();
    if (name === 'phone') { console.log(cards.join('\n')); console.log([...lines].join('\n')) }
    const over = await p.evaluate(() => !!G.winner); console.log(name, 'over', over, 'cards', cards.length, 'errors', errs.length, errs.slice(0, 4).join(' ; ')); if (errs.length || !over) fails++;
  }
  await b.close(); process.exit(fails ? 1 : 0);
})();
