// The rival's turn runs by itself with two rests, says what it does, rings it on the rival's valley; touching an animal never hurries it;
// Show again leaves the live game untouched. The market carries no scores before the player looks. node rival-test.js
const { chromium } = require('playwright'), { EXE } = require('./smoke.js');
(async () => {
  const b = await chromium.launch(EXE); let bad = [];
  await Promise.all([['phone', 402, 724, true], ['pc', 2048, 1085, false]].map(async ([name, width, height, touch]) => {
    const p = await (await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch })).newPage(), no = (c, m) => { if (!c) bad.push(name + ': ' + m); }; let turns = 0, h = 0;
    p.on('pageerror', e => bad.push(name + ' page error ' + e)); p.on('dialog', d => d.dismiss());
    await p.goto('file://' + __dirname + '/wildmark.html?dev=1'); await p.waitForSelector('#playB');
    for (const seed of [5, 8]) {
      await p.evaluate(s => { newGame({ np: 2, ai: 'normal', seed: s }); document.querySelector('#goal').hidden = true; GX.aiDelay = () => 600; }, seed);
      for (let r = 0; r < 3; r++) {
        await p.waitForFunction(() => myTurn() && G.stage === 'pick');
        const o = await p.evaluate(() => ({ said: document.querySelectorAll('#mk .gain, .pair.top, .pair.later').length, line: document.querySelector('#line').textContent, tiles: [...document.querySelectorAll('#mk .mt svg')].map(e => Math.round(e.getBoundingClientRect().height)) }));
        no(!o.said && !/Most now|Best|Close:/.test(o.line), 'the answer is given before looking: ' + o.line); h = h || o.tiles[0]; no(o.tiles.every(v => v === h), 'tray tiles changed size: ' + o.tiles + ' was ' + h);
        await p.evaluate(() => { for (let n = 0; n < 4 && G.cur === 0; n++) act(WM.AI.choose(G, 'hard')); });
        let rests = 0, last = '';
        while (rests < 6) {
          const st = await p.waitForFunction(() => UI.aiHold ? 'rest' : myTurn() && G.stage === 'pick' ? 'mine' : 0, null, { timeout: 9000 }).then(h => h.jsonValue());
          if (st === 'mine') break; rests++;
          const s = await p.evaluate(() => ({ b: document.querySelector('#line b').textContent, view: UI.view, lit: document.querySelectorAll('.pair.rpick').length, rings: document.querySelectorAll('#rivv .act .nwr').length, mine: document.querySelectorAll('#map .hx').length === Object.keys(G.seats[0].env).length, cloth: document.documentElement.classList.contains('wm-rivrun'), tot: WM.final(G).map(x => x.total) }));
          no(/^Bram /.test(s.b), 'rest does not name the rival: ' + s.b); no(s.cloth, 'tray not in the rival colour'); no(s.view === 0 && s.mine, 'my valley left its place');
          no(!await p.$('#goOn'), 'a Continue button'); if (rests === 1) no(s.lit >= 1 && s.view === 0, 'rest 1 lights no pair');
          if (rests === 2) { no(s.rings >= 1, 'rest 2 shows no ring on the rival valley'); { const n = await p.evaluate(() => { const t = document.querySelector('#line span'), x = (/^Bram (?:scores|loses) (\d+)/.exec(document.querySelector('#line b').textContent) || [])[1]; const g = (t ? t.textContent : '').replace(/you [+\u2212]\d+/g, '').match(/[+\u2212]\d+/g) || []; return [+x, Math.abs(g.reduce((a, v) => a + (+v.replace('\u2212', '-')), 0)), t && t.textContent]; }); no(n[0] === n[1], 'reasons do not add up: ' + n); } no(s.b.includes(`${s.tot[1]} to your ${s.tot[0]}`), 'score text ' + s.b + ' vs ' + s.tot);
            const c = await p.evaluate(() => { const e = [...document.querySelectorAll('#map .hx')].find(h => G.seats[0].env[h.dataset.c].tok); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
            if (c) { touch ? await p.touchscreen.tap(...c) : await p.mouse.click(...c); await p.waitForTimeout(80); no(await p.evaluate(() => !!UI.aiHold && !document.querySelector('#whyp').hidden), 'touching an animal does not explain it, or goes on'); await p.locator('#whyX').click(); await p.waitForTimeout(80); no(await p.evaluate(() => !!UI.aiHold), 'closing the sheet went on'); } }
          await p.evaluate(() => { window.__rest = UI.aiHold; }); await p.waitForFunction(() => UI.aiHold !== window.__rest, null, { timeout: 9000 });   // no tap: it goes on by itself
        }
        const live = await p.evaluate(() => JSON.stringify(G)); touch ? await p.locator('#replayB').tap() : await p.locator('#replayB').click();
        await p.waitForFunction(() => !UI.replay && !UI.aiRun, null, { timeout: 15000 }); no(live === await p.evaluate(() => JSON.stringify(G)), 'Show again changed the game');
        no(rests === 2, `seed ${seed} round ${r + 1}: ${rests} rests`); turns++;
      }
    }
    console.log(name, turns, 'rival turns');
  }));
  await b.close(); console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'PASS rival-test'); process.exit(bad.length ? 1 : 0);
})();
