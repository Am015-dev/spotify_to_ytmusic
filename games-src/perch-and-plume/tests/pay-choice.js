// How I pay is my choice, and Undo gives everything back: another food, the egg of another bird, a card dragged onto its row, a cube dragged to a row. node tests/pay-choice.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}); let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL ' + m); } };
  await Promise.all([[2048, 1146, false], [402, 724, true]].map(async ([w, h, t]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: t, isMobile: t }), p = await c.newPage(); p.on('pageerror', e => ok(false, w + ' page error ' + e.message));
    await p.goto('file://' + path.join(__dirname, '..', 'perch-and-plume.html')); await p.waitForTimeout(400);
    const start = () => p.evaluate(() => { UI.fast = true; startGame({ seats: [{ name: 'You', kind: 'human', face: 'you' }, { name: 'Pip', kind: 'ai', lvl: 'easy', face: 'pip' }], seed: 7, first: 0, prep: g => {
      PP.performMove(g, PPAI.setup(g, 0), 0); PP.performMove(g, PPAI.setup(g, 1), 1); g.fx = []; const me = g.pl[0], two = PP.DATA.birds.filter(x => x.h.includes('F') && !['wPlay'].includes(x.pw) && PP.power(x.id).col === 'brown' && x.e > 2).slice(0, 1).concat(PP.DATA.birds.filter(x => x.h === 'G' && x.e > 2).slice(0, 1)), card = PP.DATA.birds.find(x => x.h === 'F' && x.c.join() === 'grub|seed');
      two.concat(card).forEach(x => [g.deck, me.hand, g.pl[1].hand, g.tray].forEach(a => { const i = a.indexOf(x.id); if (i >= 0) a.splice(i, 1, ...(a === g.tray ? [g.deck.pop()] : [])); }));
      me.board[0] = [{ id: two[0].id, eggs: 2, cache: 0, tuck: 0 }]; me.board[1] = [{ id: two[1].id, eggs: 1, cache: 0, tuck: 0 }]; me.hand.unshift(card.id); me.food = { grub: 1, seed: 1, fish: 0, berry: 0, rodent: 0 };
    } }); UI.fast = false; const o = aMs; if (!window.slow) { window.slow = 1; window.aMs = ms => o(ms) / 4; } render(); return G.pl[0].hand[0]; });
    const box = async s => { const q = await p.locator(s).first().boundingBox(); return [q.x + q.width / 2, q.y + q.height / 2]; };
    const tap = async s => { await p.locator(s).first().evaluate(e => { if (e.closest('#hand,.lb')) e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); const [x, y] = await box(s); t ? await p.touchscreen.tap(x, y) : await p.mouse.click(x, y); await p.waitForTimeout(60); };
    const st = () => p.evaluate(() => JSON.stringify([G.pl[0].hand, G.pl[0].food, G.pl[0].board, G.turn, G.pl[0].spent])), id = await start(), was = await st();
    await tap(`#hand .bird[data-id="${id}"]`); const first = await p.evaluate(() => payNow()), other = await p.evaluate(() => { const i = playOf(UI.sel), n = +document.querySelector('#line [data-a="payset"]').dataset.k; return i.pays[n]; });
    ok(await p.locator('#foods .up').count() === 1, w + ' the paying food is lifted'); ok(await p.locator('#mat .pc.pays').count() === 1, w + ' the paying nest is marked');
    await tap('#line [data-a="payset"]'); const from = await p.evaluate(() => UI.sel.eggs[0][0]); await tap(`#mat .pc[data-h="${1 - from}"][data-c="0"]`); ok(await p.evaluate(() => UI.sel.eggs[0][0]) === 1 - from, w + ' the egg comes from the bird I touch');
    await tap('#line [data-a="go"]'); await p.waitForFunction(() => UI.handing, null, { timeout: 5000 }).catch(() => ok(false, w + ' no moment to undo'));
    const mid = await p.evaluate(() => [G.pl[0].food, G.pl[0].board[0].length, G.pl[0].board[0][0].eggs, G.pl[0].board[1][0].eggs]); ok(Object.keys(other).every(f => !other[f] || mid[0][f] === 1 - other[f]) && JSON.stringify(first) !== JSON.stringify(other), w + ' the other food was paid'); ok(mid[1] === 2 && (from === 0 ? mid[2] === 2 && mid[3] === 0 : mid[2] === 1 && mid[3] === 1), w + ' egg taken from the wrong nest ' + mid);
    await tap('#line [data-a="undo"]'); await p.waitForTimeout(120); ok(await st() === was, w + ' Undo does not give everything back'); ok(await p.evaluate(() => myTurn()), w + ' after Undo it is my turn');
    if (!t) {   // drags with the mouse
      const drag = async (a, z) => { const [x, y] = await box(a), [X, Y] = await box(z); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 20, y - 20, { steps: 3 }); await p.mouse.move(X, Y, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(150); };
      await drag(`#hand .bird[data-id="${id}"]`, '#mat .cell[data-h="0"][data-c="1"]'); ok(await p.evaluate(() => UI.sel && UI.sel.h === 0), 'a dragged card stands on its space'); await tap('#line [data-a="cancel"]');
      const o0 = await p.evaluate(() => UI.ord[0].join()); await drag('#hand .bird:nth-child(1)', '#hand .bird:last-child'); ok(await p.evaluate(() => UI.ord[0].join()) !== o0, 'my hand takes the order I give it'); const o1 = await p.evaluate(() => UI.ord[0].join());
      await drag('#heap', '#mat .cell[data-h="2"][data-c="0"]'); await p.waitForTimeout(500); ok(await p.evaluate(() => G.q && G.q.h === 'draw'), 'a dragged cube uses the row'); ok(await p.evaluate(() => UI.ord[0].join()) === o1, 'the order stays');
    }
    await c.close();
  }));
  await b.close(); console.log((bad ? 'FAIL' : 'PASS') + ' pay-choice: food, eggs, undo, drags'); process.exit(bad ? 1 : 0);
})();
