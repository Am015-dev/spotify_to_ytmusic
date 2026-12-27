// Three whole games by finger or mouse, through the screen: node tools/game-test.js [phone3d|laptop3d|phoneflat]. Without a name: all at once. No page error, the numbers on the table are the engine's.
const { open } = require('./page.js'), { shot, mine } = require('./hand.js'), cp = require('child_process');
const J = { phone3d: ['phone', '3d', .5], laptop3d: ['laptop768', '3d', .5], phoneflat: ['phone670', 'flat', 1] }, me = process.argv[2];
if (!me) { let bad = 0, n = 3; for (const j in J) cp.execFile('node', [__filename, j], { maxBuffer: 1e7 }, (e, o, x) => { process.stdout.write(o + (e ? x : '')); if (e) bad++; if (!--n) process.exit(bad ? 1 : 0); }); }
else (async () => {
  const [size, look, px] = J[me], P = await open(size, { look, px }), { page } = P, t0 = Date.now(), bad = []; let shots = 0, rounds = 0, last = -1, same = 0;
  await page.evaluate(() => { GX.setPref('anim', 'fast'); GX.setPref('ai', 'fast'); }); await P.press('[data-a=play]');
  for (;;) {
    await mine(P); const s = await page.evaluate(() => { const G = FRP.G(), c = document.getElementById('card'), n = i => +document.querySelector('#pl' + i + ' .pt').textContent, e = FireEngine.count(G.discs, G.twenties), left = document.querySelector('#ts0').textContent; return { card: !c.hidden, end: c.className === 'end', ok: !c.hidden || n(0) === e[0] && n(1) === e[1] && parseInt(left) === G.left[0], text: c.textContent, line: document.getElementById('say').textContent, n: G.shots + '/' + FRP.state().shots, me: FRT.T.items.filter(d => d.where === 'me').map(d => [d.x | 0, d.y | 0]), discs: G.discs.length, scroll: scrollY + document.documentElement.scrollWidth - innerWidth }; });
    if (!s.ok) bad.push('numbers after shot ' + shots); if (s.scroll) bad.push('the page scrolls'); if (s.end) { console.log(me, 'end:', s.text.slice(0, 60).replace(/\s+/g, ' ')); break; }
    if (s.card) { rounds++; await P.press('#card .go'); await page.waitForTimeout(30); continue; } if (!s.line) bad.push('no line at shot ' + shots); same = s.n === last ? same + 1 : 0; last = s.n; const t = await shot(P, 'normal'); shots++; if (process.env.V) console.log(me, shots, Math.round((Date.now() - t0) / 1000) + ' s'); if (same > 2) { bad.push('the shot is not taken ' + JSON.stringify([s, t])); await page.screenshot({ path: '/tmp/stuck-' + me + '.png' }); break; } await page.waitForTimeout(40); if (shots > 80) { bad.push('endless'); break; }
  }
  console.log(me, bad.length || P.errs.length ? 'FAIL ' + JSON.stringify(bad.concat(P.errs)) : 'PASS', shots + ' shots of mine, ' + rounds + ' rounds, ' + Math.round((Date.now() - t0) / 1000) + ' s'); await P.close(); process.exit(bad.length || P.errs.length ? 1 : 0);
})().catch(e => { console.log(me, 'FAIL', e.message); process.exit(1); });
