// Real play in the browser (node tools/play-check.js <outdir>; run build.py first): title choices, one watched round with 3 to 5 players, the Envoy's choice, Goals, and whole games to the result page.
const path = require('path'), { chromium } = require('playwright'), out = process.argv[2], URL0 = 'file://' + path.join(__dirname, '..', 'via-tessera.html');
(async () => {
  const br = await chromium.launch(); let bad = 0; const no = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok  ', m); };
  await Promise.all([[402, 724, 4], [2048, 1085, 5], [402, 724, 2], [1366, 768, 3]].map(async ([w, h, np]) => {
    const pg = await br.newPage({ viewport: { width: w, height: h }, hasTouch: w < 900 }), id = `${w} ${np}p`, sh = n => pg.screenshot({ path: path.join(out, `p-${w}-${np}-${n}.png`) }); pg.on('pageerror', e => no(false, id + ' error ' + e.message));
    await pg.goto(URL0); await pg.waitForTimeout(700);
    await pg.click(`[data-np="${np}"]`); await sh('title'); const map = np === 4 ? 'small' : null; if (map) await pg.click('#tmap');
    await pg.click('#tvs'); await pg.waitForTimeout(400);
    // everybody's first round, watched at normal speed, a tap whenever the rival waits
    const t0 = Date.now(); let stops = 0, caps = [];
    while (Date.now() - t0 < 45000) {
      const s = await pg.evaluate(() => ({ me: VT.sideToAct(G) === 0 && !UI.busy, turn: G.turn, tap: !!UI._tapw, cap: UI.cap }));
      if (s.cap && caps[caps.length - 1] !== s.cap) caps.push(s.cap);
      if (s.me && s.turn >= np) break;
      if (s.me) { await pg.evaluate(() => { const i = G.pl[0].hand.findIndex(x => D.CARDS[x].act === 'merc'); move({ t: 'play', i }); move({ t: 'trade', ops: [] }); }); }
      else if (np === 5 && stops === 2 && s.tap) { stops++; await pg.click('#acts .btn'); }   // Skip to my turn
      else if (s.tap) { stops++; if (stops === 1) await sh('rival'); await pg.mouse.click(w / 2, h * 0.4); }
      await pg.waitForTimeout(120);
    }
    const n = await pg.evaluate(() => ({ np: G.np, map: G.map, turn: G.turn, over: document.documentElement.scrollWidth - innerWidth, race: document.querySelectorAll('#race .strip').length }));
    no(n.np === np && n.map === (np === 2 || np === 4 ? 'small' : 'large') && n.race === np, `${id}: ${n.map} map, ${n.race} mats`); no(n.turn >= np, `${id}: first round done in ${((Date.now() - t0) / 1000) | 0} s with ${stops} stops`); console.log('     ' + id + ' | ' + caps.slice(0, 5).join(' | '));
    if (np === 2 || np === 4) no(stops <= (np === 2 ? 2 * 2 : 2 * 3), id + ': stops ' + stops);
    // the Envoy with several rivals: a choice of their cards, tapped
    if (np > 2) {
      await pg.evaluate(() => { UI.fast = true; const i = G.pl[0].hand.findIndex(x => D.CARDS[x].act === 'dipl'); G.pl.forEach((p, k) => { if (k) { p.hand = D.START_HAND.slice(); p.disc = [p.hand.splice(k, 1)[0]]; } }); render(); move({ t: 'play', i }); });
      await pg.waitForTimeout(350); const c = await pg.$$('#sheet [data-o]'); await sh('copy'); no(c.length >= 2, id + ': Envoy offers ' + c.length + ' cards');
      if (c.length) { await c[c.length - 1].click(); await pg.waitForTimeout(200); no(await pg.evaluate(() => /copies|copy/i.test(G.log.join(' ')) && (!G.pend || G.pend.h !== 'dipl')), id + ': the copied card is played'); }
    }
    await pg.evaluate(() => { openTab('goals'); }); await pg.waitForTimeout(250); await sh('goals');
    await pg.evaluate(() => { openTab('rules'); const p = document.querySelector('#drawer .panel'); p.scrollTop = 1e5; const b = document.querySelector('#drawer .tabbody'); if (b) b.scrollTop = 1e5; }); await pg.waitForTimeout(150); await sh('rules');
    await pg.evaluate(() => { document.querySelector('#drawer').hidden = true; UI.fast = true; let k = 0; while (G.phase === 'play' && k++ < 9000) VT.performMove(G, VAI.choose(G, 'easy')); render(); showResult(); }); await pg.waitForTimeout(300); await sh('result');
    const r = await pg.evaluate(() => ({ end: G.phase, cols: document.querySelectorAll('#result th').length, wide: document.querySelector('#result .panel').scrollWidth - document.querySelector('#result .panel').clientWidth })); no(r.end === 'end' && r.cols === np + 1 && r.wide <= 1, `${id}: whole game to the result, ${r.cols - 1} columns, overflow ${r.wide}`);
    await pg.click('#ragain'); await pg.waitForTimeout(500); no(await pg.evaluate(n0 => G.np === n0 && G.turn < 6, np), id + ': Play again keeps the table');
    await pg.close();
  }));
  await br.close(); console.log(bad ? 'PLAY FAIL ' + bad : 'PLAY PASS'); process.exit(bad ? 1 : 0);
})();
