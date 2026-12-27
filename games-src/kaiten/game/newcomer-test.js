// Newcomer report, 27 Dec: every piece of wrong advice, in the built page. node newcomer-test.js   (needs a build)
const { chromium } = require('playwright'); const path = require('path'), gx = require('../../scripts/gx-serve.js');
const bad = [];
(async () => {
  const url = await gx.url('kaiten-kitchen', { file: path.join(__dirname, 'kaiten.html') });
  const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  for (const [W, H] of [[402, 724], [2048, 1085]]) {
    const ok = (c, m) => { if (!c) bad.push(W + 'x' + H + ': ' + m); };
    const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 600 })).newPage(); p.on('pageerror', e => bad.push('PAGE ERROR ' + e.message));
    await p.goto(url); await p.waitForTimeout(500);
    await p.evaluate(() => { document.querySelector('#start').hidden = true; newGame('vs'); });
    await p.waitForFunction(() => canPick() && !UI.busy); await p.waitForTimeout(900);
    // 1: the hint stays until a tap
    await p.click('#bulbbtn'); await p.waitForTimeout(2000);
    ok(await p.evaluate(() => (GXH.state().cur || {}).kind === 'bulb' && !!document.querySelector('.gxh-bulbb')), 'the hint vanished by itself');
    // 2: a lead already held
    const lines = await p.evaluate(() => [rollWhy(1, 0, true), rollWhy(1, 0, false), rollWhy(0, 0, true), rollWhy(1, 6, true)]);
    ok(/you still lead/.test(lines[0]) && /still leads/.test(lines[1]) && /not enough/.test(lines[2]) && lines[3] === 'most rolls', 'roll reasons: ' + lines);
    // 3: no promise of a block: the other diner may hold the dish already
    const tips = await p.evaluate(() => { const G = KK.clone(window.G || eval('G')); const id = k => G.players.flatMap(x => x.hand).concat(G.deck || []).find(i => KK.cardKey(i) === k);
      const out = []; for (const k of ['tempura', 'sashimi']) { const H = KK.clone(G); H.players[1].table = (k === 'tempura' ? [id(k)] : [id(k), id(k)]).map(i => ({ id: i, w: -1 })); H.players[0].hand = [id(k)].concat(H.players[0].hand.slice(1)); out.push(...KK.FIRST.reasons(H).filter(x => /^deny3?$/.test(x.k)).map(x => x.text)); } return out; });
    ok(tips.length === 2 && tips.every(t => /may have one/.test(t) && !/Take it/.test(t)), 'block tips: ' + JSON.stringify(tips));
    await p.close();
  }
  await b.close(); console.log(bad.length ? 'FAIL\n  ' + bad.join('\n  ') : 'PASS newcomer'); process.exit(bad.length ? 1 : 0);
})();
