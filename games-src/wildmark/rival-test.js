// The rival's turn rests exactly twice, says what it does, shows it on the rival's valley, and touching an animal never counts as "go on".
// Also: the two marked market pairs differ, have reasons, and "Best +N" is what the plan really scores. node rival-test.js
const { chromium } = require('playwright'), { EXE } = require('./smoke.js');
(async () => {
  const b = await chromium.launch(EXE); let bad = [];
  await Promise.all([['phone', 402, 724, true], ['pc', 2048, 1085, false]].map(async ([name, width, height, touch]) => {
    const p = await (await b.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch })).newPage(), no = (c, m) => { if (!c) bad.push(name + ': ' + m); }; let turns = 0;
    p.on('pageerror', e => bad.push(name + ' page error ' + e)); p.on('dialog', d => d.dismiss());
    await p.goto('file://' + __dirname + '/wildmark.html?dev=1'); await p.waitForSelector('#playB');
    for (const seed of [5, 8]) {
      await p.evaluate(s => { newGame({ np: 2, ai: 'normal', seed: s }); document.querySelector('#goal').hidden = true; AIDELAY = 60; }, seed);
      for (let r = 0; r < 3; r++) {
        await p.waitForFunction(() => myTurn() && G.stage === 'pick');
        const o = await p.evaluate(() => {
          const env = G.seats[0].env, js = JSON.stringify(env); PV.memo = null; const o = pvOptions(), x = o.p[o.best], g = WM.clone(G);
          const a = WM.score(g.seats[0].env, 0, g.cards), t0 = a.aniT + a.habT; WM.apply(g, { t: 'take', i: o.best }); WM.apply(g, { t: 'place', c: x.c, rot: x.rot }); WM.apply(g, x.k != null ? { t: 'tok', c: x.k } : { t: 'back' });
          const z = WM.score(g.seats[0].env, 0, g.cards); return { same: js === JSON.stringify(env), marks: document.querySelectorAll('.pair.top, .pair.later').length, why: [...document.querySelectorAll('.pair.live .gwhy')].every(e => e.textContent.trim()), d: x.d, got: z.aniT + z.habT - t0 + g.seats[0].acorns - G.seats[0].acorns };
        });
        no(o.same, 'the preview changed the valley'); no(o.marks === 2, 'marked pairs ' + o.marks); no(o.why, 'a pair without a reason'); no(o.d === o.got, `Best +${o.d} really gives ${o.got}`);
        await p.evaluate(() => { for (let n = 0; n < 4 && G.cur === 0; n++) act(WM.AI.choose(G, 'hard')); });
        let rests = 0, last = '';
        while (rests < 6) {
          const st = await p.waitForFunction(() => UI.aiHold ? 'rest' : myTurn() && G.stage === 'pick' ? 'mine' : 0, null, { timeout: 9000 }).then(h => h.jsonValue());
          if (st === 'mine') break; rests++;
          const s = await p.evaluate(() => ({ b: document.querySelector('#line b').textContent, view: UI.view, lit: document.querySelectorAll('.pair.rpick').length, rings: document.querySelectorAll('#map .nwr').length, cloth: document.documentElement.classList.contains('wm-rivmat'), tot: WM.final(G).map(x => x.total) }));
          no(/^Bram /.test(s.b), 'rest does not name the rival: ' + s.b); no(s.cloth, 'table not in the rival colour');
          if (rests === 1) no(s.lit >= 1 && s.view === 0, 'rest 1 lights no pair');
          if (rests === 2) { no(s.rings >= 1 && s.view === 1, 'rest 2 shows no ring on the rival valley'); { const n = await p.evaluate(() => { const t = document.querySelector('#line span'), x = (/^Bram (?:scores|loses) (\d+)/.exec(document.querySelector('#line b').textContent) || [])[1]; const g = (t ? t.textContent : '').replace(/you [+\u2212]\d+/g, '').match(/[+\u2212]\d+/g) || []; return [+x, Math.abs(g.reduce((a, v) => a + (+v.replace('\u2212', '-')), 0)), t && t.textContent]; }); no(n[0] === n[1], 'reasons do not add up: ' + n); } no(s.b.includes(`${s.tot[1]} to your ${s.tot[0]}`), 'score text ' + s.b + ' vs ' + s.tot);
            const c = await p.evaluate(() => { const e = [...document.querySelectorAll('#map .hx')].find(h => G.seats[1].env[h.dataset.c].tok); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
            if (c) { touch ? await p.touchscreen.tap(...c) : await p.mouse.click(...c); await p.waitForTimeout(80); no(await p.evaluate(() => !!UI.aiHold && !document.querySelector('#whyp').hidden), 'touching an animal does not explain it, or goes on'); await p.locator('#whyX').click(); await p.waitForTimeout(80); no(await p.evaluate(() => !!UI.aiHold), 'closing the sheet went on'); } }
          await p.evaluate(() => { window.__rest = UI.aiHold; }); touch ? await p.locator('#goOn').tap() : await p.locator('#goOn').click(); await p.waitForFunction(() => UI.aiHold !== window.__rest);
        }
        no(rests === 2, `seed ${seed} round ${r + 1}: ${rests} rests`); turns++;
      }
    }
    console.log(name, turns, 'rival turns');
  }));
  await b.close(); console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'PASS rival-test'); process.exit(bad.length ? 1 : 0);
})();
