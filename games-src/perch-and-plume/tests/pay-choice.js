// I choose which food pays and whose egg: real clicks and taps, then exactly that food and that egg are gone.   node tests/pay-choice.js [url]
const { chromium } = require('playwright'), path = require('path'), URL = process.argv[2] || 'file://' + path.join(__dirname, '../perch-and-plume.html');
(async () => {
  const b = await chromium.launch(); let bad = 0;
  await Promise.all([[2048, 1146], [1638, 917], [402, 724]].map(async ([W, H]) => {
    const ph = W < 700, p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: ph, isMobile: ph })).newPage(), hit = async s => ph ? p.tap(s) : p.click(s); await p.goto(URL); await p.waitForFunction(() => typeof startGame === 'function');
    await p.evaluate(() => {
      UI.fast = true; localStorage.setItem('gxh-perch-and-plume', '{"on":false,"seen":{}}');
      startGame({ seats: [{ name: 'You', kind: 'human', face: 'you' }, { name: 'Fern', kind: 'ai', lvl: 'normal', face: 'pip' }], mode: 'vs', seed: 4, first: 0, prep: G => {
        PP.performMove(G, PPAI.setup(G, 0), 0); PP.performMove(G, PPAI.setup(G, 1), 1); const D = PP.DATA.birds, one = D.find(x => x.h === 'G' && x.c.length === 2 && x.c[0] === 'grub' && x.c[1] === 'seed'), F = D.filter(x => x.h === 'F' && x.e >= 2).slice(0, 2);
        G.pl[0].hand = [one.id]; G.pl[0].food = { grub: 1, seed: 1, fish: 2, berry: 0, rodent: 0 }; G.pl[0].board = [F.map((x, i) => ({ id: x.id, eggs: i ? 1 : 2, cache: 0, tuck: 0 })), [{ id: D.find(x => x.h === 'G' && !x.pw || x.h === 'G' && PP.power(x.id).col === 'white').id, eggs: 0, cache: 0, tuck: 0 }], []]; G.fx = [];
      } }); UI.fast = false;
    });
    await p.waitForFunction(() => myTurn() && !G.q); if (ph) await hit('.a4-play'); await p.waitForTimeout(400); await hit('#hand .bc'); await p.waitForTimeout(400); await hit('#mat .slot[data-legal]'); await p.waitForTimeout(500);
    const first = await p.$$eval('[data-a="payset"]', l => l.length); await hit('[data-a="paymore"]'); await p.waitForTimeout(300);
    const k = await p.evaluate(() => { const l = [...document.querySelectorAll('[data-a="payset"]')], i = pendInf().pays; const e = l.find(x => (i[+x.dataset.k].fish || 0) === 2 && !i[+x.dataset.k].grub); e.setAttribute('data-pt', 1); return i[+e.dataset.k]; }); await hit('[data-pt]'); await p.waitForTimeout(300);
    await hit('[data-a="payegg"][data-c="1"]'); await p.waitForTimeout(300); await hit('[data-a="playgo"]'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ food: G.pl[0].food, eggs: G.pl[0].board[0].map(s => s.eggs), n: G.pl[0].board[1].length })), ok = first === 1 && JSON.stringify([r.food.grub, r.food.seed, r.food.fish, r.eggs, r.n]) === '[1,0,0,[2,0],2]';
    if (!ok) bad++; console.log(ok ? 'PASS' : 'FAIL', W + 'x' + H, 'paid', JSON.stringify(k), 'left', JSON.stringify(r));
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
