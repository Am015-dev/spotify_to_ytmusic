// Wrong buttons and wrong advice from the newcomer test (proof/newcomer).  node newcomer-fix-test.js [shots-dir]   (needs doorkick.html: python3 build.py)
const path = require('path'), fs = require('fs'), { chromium } = require('playwright');
(async () => {
  let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL ' + m) } };
  const b = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), shots = process.argv[2];
  for (const [name, w, h] of [['ph', 402, 724], ['pc', 2048, 1085]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 }), errs = [];
    p.on('pageerror', e => errs.push(e.stack.slice(0, 400))); await p.goto('file://' + path.resolve(__dirname, 'doorkick.html'));
    await p.waitForFunction(() => window.DKL && window.tutBtn); await p.waitForTimeout(400);
    const shot = async n => { if (shots) await p.screenshot({ path: path.join(shots, `${name}-${n}.jpg`), quality: 70 }) };
    ok(await p.evaluate(() => { const l = document.querySelector('.start [data-lessons]'), q = document.querySelector('.start [data-a="quick"]'); return !!l && !!q && !!(l.compareDocumentPosition(q) & 4) }), name + ': a beginner does not see Lessons first'); await shot('start');
    const stage = go => p.evaluate(src => { DKL.stage({ go: eval(src) }) }, '(' + go + ')').then(() => p.waitForTimeout(900));
    await stage(() => { G.q = { who: 0, kind: 'pick', why: 'eh', opts: [0, 1, 2], cont: { k: 'eh', f: 'ceil', p: 0 }, text: 'Who loses a level?' } });
    const names = await p.evaluate(() => [...document.querySelectorAll('#prompt [data-mv]')].map(e => e.textContent).join('|'));
    ok(/Pip/.test(names) && /Morwen/.test(names) && /Grub/.test(names), name + ': who loses a level offers ' + names);
    // six monsters
    await stage(() => { startCombat(0, DKL.inst('troll'), 'kick'); ['slugs', 'toads', 'imp', 'lizards'].forEach(k => G.cb.mons.push({ id: DKL.inst(k), enh: [], by: 0 })) }); await shot('monsters');
    // rivals first, then running
    await stage(() => { G.pl[0].lvl = 1; startCombat(0, DKL.inst('troll'), 'kick'); window._all = P1.askAll; P1.askAll = () => true });
    const line = await p.evaluate(() => document.querySelector('#prompt .bfline').textContent);
    ok(/Ask both rivals first, then you may run/.test(line), name + ': ' + line); await p.evaluate(() => { P1.askAll = window._all }); await shot('askfirst');
    // a held portal card: the big door takes it, it is not a kick
    await stage(() => { G.C[999] = CARDS.find(c => c.sp === 'portal').k; G.pl[0].hand.push(999); G.dunD = Object.keys(DUN); G.dunX = [] });
    if (await p.$('.mine .hand [data-card="999"]')) {
      await p.click('.mine .hand [data-card="999"]', { force: true }); await p.waitForTimeout(200);
      if (await p.$('button.bfdoor')) { await p.click('button.bfdoor', { force: true }); await p.waitForTimeout(900);
        ok(await p.evaluate(() => !G.pl[0].hand.includes(999) && !G.cb && G.kicked == null), name + ': the big door kicked instead of opening the portal') } else ok(0, name + ': no big door') }
    else ok(0, name + ': portal card not in hand');
    // a second steed that is no better does not glow
    await stage(() => { const s = CARDS.filter(c => c.steed && c.b === 2); G.C[997] = s[0].k; G.C[998] = (s[1] || s[0]).k; G.pl[0].eq.push({ id: 997 }); G.pl[0].hand.push(998) });
    ok(await p.evaluate(() => { const c = document.querySelector('.mine .hand [data-card="998"]'); return !!c && !c.classList.contains('play') }), name + ': the second +2 steed still glows');
    ok(await p.evaluate(() => /thrown away/.test(bfAim(998, bfMoves(0, 998))[1])), name + ': no warning before the swap');
    // lessons 2, 8 and 9: the line and the glow follow the goal
    for (const [id, re] of [['sell', /Tap Sell/], ['charity', /keep both level cards/], ['warrior', /Warrior wins ties/]]) {
      await p.evaluate(i => GXST.start(i), id); await p.waitForFunction(i => GXST.state().id === i && GXST.state().live, id); await p.waitForTimeout(900);
      const got = await p.evaluate(() => ({ line: document.querySelector('#prompt .bfline').textContent, glow: [...document.querySelectorAll('.mine .hand .card.play')].map(e => G.C[e.dataset.card]) }));
      ok(re.test(got.line) && !got.glow.some(k => id === 'charity' ? /^l[12]$/.test(k) : true), `${name} ${id}: ${JSON.stringify(got)}`); }
    ok(!errs.length, name + ': page errors ' + errs.join('; ')); await p.close();
  }
  await b.close(); console.log(bad ? bad + ' failed' : 'newcomer ok'); process.exit(bad ? 1 : 0);
})();
