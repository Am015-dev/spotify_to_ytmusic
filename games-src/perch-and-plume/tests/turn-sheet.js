// Pictures of one whole turn of mine (a row used, the cube walks) and one of the rival's, step by step, at real speed: proof/turn/*.png, then sheet.jpg by turn-sheet.py
//   node tests/turn-sheet.js <outdir>
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2];
(async () => {
  const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  await Promise.all([['pc', 2048, 1146, false], ['ph', 402, 724, true]].map(async ([n, w, h, t]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: t, isMobile: t }), p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto('file://' + path.join(__dirname, '..', 'perch-and-plume.html')); await p.waitForTimeout(400);
    await p.evaluate(() => {   // a game under way: three forest birds of mine, two of the rival's, my turn
      UI.fast = true; startGame({ seats: [{ name: 'You', kind: 'human', face: 'you' }, { name: 'Pip', kind: 'ai', lvl: 'normal', face: 'pip' }], seed: 41, first: 0, prep: g => {
        PP.performMove(g, PPAI.setup(g, 0), 0); PP.performMove(g, PPAI.setup(g, 1), 1); g.fx = [];
        const take = (pw, hab, k) => PP.DATA.birds.filter(b => b.pw === pw && b.h.includes(hab)).slice(0, k).map(b => { [g.deck, g.pl[0].hand, g.pl[1].hand].forEach(a => { const i = a.indexOf(b.id); if (i >= 0) a.splice(i, 1); }); const i = g.tray.indexOf(b.id); if (i >= 0) g.tray[i] = g.deck.shift(); return { id: b.id, eggs: 0, cache: 0, tuck: 0 }; });
        g.pl[0].board[0] = take('cacheS', 'F', 1).concat(take('laySelf', 'F', 1)).slice(0, 2); g.pl[0].board[1] = take('layAny', 'G', 1); g.pl[1].board[2] = take('huntDie', 'W', 2); g.pl[1].board[2][0].eggs = 1; g.feeder = ['seed', 'fish', 'berry', 'grub', 'rodent']; g.pl[0].food.fish = 2; g.pl[0].cubes = 6; g.pl[0].spent = [1, 0, 0, 1]; g.pl[1].cubes = 6; g.pl[1].spent = [0, 0, 2, 0];
      } }); UI.fast = false; UI.force = 1; const ch = PPAI.choose; PPAI.choose = (g, s, l) => (!g.q && s === 1 ? { t: 'act', a: 'cards' } : ch(g, s, l)); render(); });
    const tap = async s => { const r = await p.locator(s).first().boundingBox(); t ? await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2) : await p.mouse.click(r.x + r.width / 2, r.y + r.height / 2); };
    await p.evaluate(() => setInterval(() => { const e = document.querySelector('#line [data-a="mv"].pri'); if (e && G.q && !UI.busy && G.q.h !== 'die') e.click(); }, 900));   // every power is asked first: yes
    let i = 0; const shot = async k => { await p.screenshot({ path: `${out}/${n}-${String(++i).padStart(2, '0')}-${k}.png` }); }, W = ms => p.waitForTimeout(ms);
    await W(300); await shot('my turn'); await tap('#mat .mhd[data-h="0"]'); await W(300); await shot('touch the forest row');
    await tap('#line [data-a="go"]'); await W(1200); await shot('the cube is placed'); 
    await tap('[data-a="die"][data-legal]'); await W(330); await shot('food flies to me'); await W(700); await tap('[data-a="die"][data-legal]');
    await p.waitForFunction(() => document.querySelector('.pwb'), null, { timeout: 6000 }).catch(() => { }); await W(500); await shot('the cube walks, bird by bird');
    await p.waitForFunction(() => UI.cube && UI.cube.c === 0 && document.querySelector('.pwb'), null, { timeout: 6000 }).catch(() => { }); await W(600); await shot('the last bird of the row');
    await p.waitForFunction(() => UI.rvOn, null, { timeout: 8000 }); await W(300); await shot('the rival begins'); await W(1300); await shot('the rival uses a row');
    await p.waitForFunction(() => /takes/.test(document.querySelector('#rvline').textContent), null, { timeout: 8000 }).catch(() => { }); await W(330); await shot('a card flies to the rival');
    await p.waitForFunction(() => document.querySelector('.pwb'), null, { timeout: 8000 }).catch(() => { }); await W(500); await shot('the rival\'s bird works');
    await p.waitForFunction(() => myTurn(), null, { timeout: 25000 }).catch(() => { }); await W(300); await shot('my turn again'); await c.close();
  })); await b.close();
})();
