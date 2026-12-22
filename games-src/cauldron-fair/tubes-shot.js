// The test tubes on the page with real taps: options -> game -> a tube question in the prep and in the evening, both owner sizes; then a whole game. Usage: node tubes-shot.js <outdir> [game]
const L = require('./pwlib.js'), out = process.argv[2];
(async () => { const b = await L.launch(); let bad = 0; const ok = (c, m) => { console.log(c ? 'PASS' : 'FAIL', m); if (!c) bad++; };
  await Promise.all([['ph', 402, 724, 1], ['pc', 2048, 1085, 0]].map(async ([n, W, H, t]) => { const p = await L.page(b, W, H, { mobile: !!t, touch: !!t }), shot = k => p.screenshot({ path: `${out}/${n}-${k}.png` });
    const tap = s => t ? p.locator(s).first().tap() : p.locator(s).first().click();
    await p.goto('https://gns.test/?fast=1'); await p.waitForSelector('#start [data-a=opt][data-k=tubes]'); await tap('#start [data-a=opt][data-k=tubes][data-v="1"]'); await p.waitForTimeout(200); await shot('1title');
    const fits = await p.evaluate(() => [...document.querySelectorAll('#start button')].filter(e => e.offsetParent && (e.getBoundingClientRect().bottom > innerHeight || e.getBoundingClientRect().right > innerWidth)).map(e => e.textContent)); ok(!fits.length, n + ' title fits ' + fits);
    await p.evaluate(() => { UI.seed = 5; }); await tap('#start [data-a=start][data-m=vs]'); await p.waitForTimeout(900);
    await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(e => /Let.s brew/.test(e.textContent)); if (b) b.setAttribute('data-go', 1); }); if (await p.locator('[data-go]').count()) await tap('[data-go]'); await p.waitForTimeout(500); ok(await p.evaluate(() => G.opts.tubes && document.querySelectorAll('#tubes .tb').length === 13), n + ' rack on the table'); await shot('2table');
    const box = await p.evaluate(() => { const a = document.querySelector('#tubes .tubes').getBoundingClientRect(), hit = document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2); return [Math.round(a.width), Math.round(a.height), !!hit.closest('.tubes')]; }); ok(box[2] && box[1] >= 44, n + ' rack free to tap ' + box);
    await p.evaluate(() => { const g = G; g.force = 'fork'; g.round = 3; g.players.forEach(q => { q.q = null; q.rubies = 6; }); CF._.startRound(g); CF._.adv(g); render(); }); await p.waitForTimeout(500);
    await tap('#goalcard button'); await p.waitForTimeout(500);
    await tap('#qbox [data-a=mv]'); await p.waitForTimeout(700); ok(await p.evaluate(() => { const m = G.players.find(q => q.q); return !!document.querySelector('#qbox .tubes .lit'); }), n + ' two-step question shows the rack'); await shot('3prep');
    await tap('#qbox [data-a=mv]:last-child'); await p.waitForTimeout(500); ok(await p.evaluate(() => G.players[viewSeat()].tube === 2), n + ' the tube droplet moved 2 glasses');
    await p.evaluate(() => { ANIM = 0; AIDELAY = 10; setInterval(() => { const b = document.querySelector('#goalcard button'); if (b && b.offsetParent) b.click(); }, 60); });   // the day card is closed for the rest of the run
    if (process.argv[3] !== 'game') {   // the evening: buy nothing, spend 2 rubies on a step, and the rack asks where it goes
      const r = await L.playTo(p, () => { const q = G.players[viewSeat()].q; return !!q && q.h === 'shop'; }, 900); ok(r === 'cond', n + ' reached the shop');
      await p.evaluate(() => { const v = viewSeat(); G.players[v].rubies = Math.max(4, G.players[v].rubies); UI.rubyAuto = { drop: 1, flask: false }; act({ t: 'buy', items: [] }, v); }); await p.waitForTimeout(1200);
      ok(await p.evaluate(() => !!document.querySelector('#rs .dec-tube .tubes .lit')), n + ' evening question shows the rack'); await shot('4eve'); const t0 = await p.evaluate(() => G.players[viewSeat()].tube); await tap('#rs .dec-tube [data-a=mv]:last-child'); await p.waitForTimeout(400); ok(await p.evaluate(() => G.players[viewSeat()].tube) === t0 + 1, n + ' and the droplet moved'); ok(!p.errs.length, n + ' no errors ' + p.errs.slice(0, 2)); return;
    }
    const e = await L.finishGame(p, 75000); ok(e === 'over', n + ' whole game ' + e); ok(!p.errs.length, n + ' no errors ' + p.errs.slice(0, 2)); await p.waitForTimeout(300); await shot('5end');
  })); await b.close(); process.exit(bad ? 1 : 0); })().catch(e => { console.log('FAIL', e.message.split('\n').slice(0, 4).join(' ')); process.exit(1); });
