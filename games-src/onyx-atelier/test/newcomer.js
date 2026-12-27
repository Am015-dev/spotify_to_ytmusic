// Newcomer report, 27 Dec: every piece of wrong advice, checked on the BUILT page. node test/newcomer.js   (SHOTS=dir for pictures)
const { chromium } = require('playwright');
const path = require('path');
const FILE = 'file://' + path.join(__dirname, '..', 'onyx-atelier.html');
const SHOTS = process.env.SHOTS;
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
(async () => {
  const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  for (const [w, h] of [[402, 724], [2048, 1085]]) {
    const z = w + 'x' + h, p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 600 });
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(FILE); await p.waitForTimeout(400);
    const shot = async (n) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, n + '-' + w + '.jpg'), type: 'jpeg', quality: 70 }); };
    const wait = () => p.waitForTimeout(350);
    const lesson = async (key) => {
      await p.evaluate(() => { window.AIDELAY = 0; document.getElementById('title').hidden = true; OTUT.start(); });
      for (let i = 0; i < 12; i++) {
        if (await p.evaluate((key) => OTUT.steps[OTUT.stepNo()].key === key, key)) break;
        await p.evaluate(() => OTUT.next()); await wait();
      }
      await wait();
    };
    const bar = () => p.evaluate(() => document.querySelector('#logbtn').innerText);
    // 2: picked gems survive a look at another jewel
    await lesson('take');
    await p.click('.cell[data-cell="0"]'); await p.click('.cell[data-cell="1"]'); await p.click('.cell[data-cell="2"]');
    await p.evaluate(() => OA_TEST.zoom({ l: 0, i: 0 })); await wait();
    const kept = await p.evaluate(() => ({ n: OA_TEST.U.sel.length, t: document.querySelector('#logbtn').innerText }));
    ok(kept.n === 3 && !/does not pay/i.test(kept.t), z + ' looking at a jewel kept the pick: ' + JSON.stringify(kept));
    // 1: after the Favour the ring shows gems (or a buy), never Refill
    await lesson('fav');
    await p.click('[data-fav]:visible'); await p.click('.cell.glow'); await p.waitForTimeout(1200);
    const fav = await p.evaluate(() => OTUT.target());
    ok(/take gems or buy/i.test(await bar()) && fav && fav !== '#refillbtn', z + ' Favour lesson rings ' + fav); await shot('fav');
    // 2b: the gift names all of it
    await lesson('patron');
    const gift = await bar();
    ok(/Lesson gift: .*2 jewels with crowns/.test(gift), z + ' gift line: ' + gift); await shot('gift');
    // 3: no glass, no discount button
    await p.evaluate(() => { OTUT.end(); OA_TEST.newGame('easy', 7, 0, true); const G = OA_TEST.U.G, P = G.pl[0]; P.shop = [5]; P.t.v = 0; P.t.o = 0; OA_TEST.render();
      for (let l = 0; l < 3; l++) for (let i = 0; i < G.pyr[l].length; i++) { const c = OA_TEST.E.card(G.pyr[l][i]); if (c && ['w', 'u', 'g', 'r', 'k'].some((k) => c.c[k])) return OA_TEST.zoom({ l, i }); } });
    await wait();
    const glass = await p.evaluate(() => ({ t: (document.querySelector('#uses') || {}).innerText, on: document.querySelectorAll('#uses button:not([disabled])').length, all: document.querySelectorAll('#uses button').length }));
    ok(glass.all && !glass.on && /no glass/i.test(glass.t), z + ' glass buttons: ' + JSON.stringify(glass)); await shot('noglass');
    await p.evaluate(() => OA_TEST.closeSheet());
    // 5: over ten: return first; 7: a lone gem that nothing joins is not told to add one
    await p.evaluate(() => { const G = OA_TEST.U.G, P = G.pl[0], bag = G.bag; P.shop = [];
      G.board.forEach((t, i) => { if (t) { bag.push(t); G.board[i] = null; } });
      const move = () => bag.splice(bag.findIndex((c) => c !== 'o' && c !== 'v'), 1)[0];
      G.board[0] = move(); while (OA_TEST.E.held(P) < 10) P.t[move()]++; OA_TEST.render(); });
    await p.click('.cell[data-cell="0"]');
    ok(!/ringed gem/i.test(await bar()), z + ' lone gem: ' + await bar());
    await p.click('#takebtn'); await wait();
    const after = await bar();
    ok(!/Then .* plays/.test(after) && /return/i.test(after), z + ' over ten: ' + after); await shot('over10');
    // 6: on the wide table the market does not move when a gold is tapped
    if (w > 1000) {
      await p.evaluate(() => { OA_TEST.newGame('easy', 7, 0, true); }); await wait();
      const top = () => p.evaluate(() => Math.round(document.querySelector('#pyr').getBoundingClientRect().top));
      const before = await top();
      await p.evaluate(() => document.querySelector('.cell[data-cell="' + OA_TEST.U.G.board.indexOf('o') + '"]').click()); await wait();
      ok(await p.evaluate(() => OA_TEST.U.mode === 'res') && await top() === before, z + ' market moved ' + before + ' -> ' + await top()); await shot('gold');
    }
    // 8: the two texts say no more than the content file
    const texts = await p.evaluate(() => [OG.WHAT.seal[1], OG.WHAT.hook[1]].join(' '));
    ok(!/first Favour|never gold/.test(texts), 'texts: ' + texts);
    ok(!errs.length, z + ' errors: ' + errs.join(' | '));
    await p.close();
  }
  await b.close();
  console.log(fails ? fails + ' failed' : 'newcomer: all ok'); process.exit(fails ? 1 : 0);
})();
