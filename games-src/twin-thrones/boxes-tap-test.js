// Whole games with add-on boxes by real taps: the best move is asked from the computer's hint, then done with a finger on the table. node boxes-tap-test.js [x3|x6|x3,x6|...] [seeds=1]; exit 1 on failure.
const { chromium } = require('playwright'), path = require('path'), { turbo, tick } = require('../scripts/turbo'), URL = 'file://' + path.join(__dirname, 'twin-thrones.html'), bad = [], SETS = (process.argv[2] || 'x3').split(' '), SEEDS = +process.argv[3] || 1;
async function run(b, set, W, H, seed) {
  const tag = set + ' ' + W + ' seed ' + seed, say = m => bad.push(tag + ': ' + m), kinds = {}, x = {}; set.split(',').filter(Boolean).forEach(k => { x[k] = 1; });
  const c = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 1000, hasTouch: true }); await turbo(c); await c.addInitScript(o => { localStorage.setItem('tt_extras', JSON.stringify(o)); }, x);
  const p = await c.newPage(); p.on('pageerror', e => say('page error ' + e.message)); await p.goto(URL + '?seed=' + seed); await tick(p, 500);
  const row = async s => { if (!await p.locator(s).first().isVisible() && await p.locator('#xtab').isVisible()) await p.locator('#xtab').tap(); }, tap = async s => { if (/data-(gp|hall)=/.test(s)) await row(s); await p.locator(s).first().tap({ timeout: 3000 }); await tick(p, 40); };
  try {
    if (x.x5) { await tap('[data-solo]'); await tap('[data-start="solo"]'); } else await tap('[data-start="1"]'); if (await p.locator('[data-goalgo]').count()) await tap('[data-goalgo]'); await p.evaluate(() => { window.AIDELAY = 0; }); await tick(p, 300);
    if (await p.evaluate(() => Object.keys(TT_TEST.U.G.x || {}).sort().join()) !== Object.keys(x).sort().join()) say('the switches did not reach the game');
    for (let n = 0; n < 260; n++) {
      let st; for (let w = 0; w < 200; w++) { st = await p.evaluate(() => { const U = TT_TEST.U, G = U.G; return { over: G.over, me: TT_UI.canAct() && !U.narr }; }); if (st.over || st.me) break; await tick(p, 150); }
      if (st.over) break; if (!st.me) { say('stuck, not my turn: ' + await p.evaluate(() => JSON.stringify([TT_TEST.U.G.pend, TT_TEST.U.busy, TT_TEST.U.narr]))); break; }
      const m = await p.evaluate(() => { const G = TT_TEST.U.G, M = TT_TEST.E.validMoves(G); let m = TT.AI.pick(G, 'hint', () => 0.5); return { m, k: G.pend[0] && G.pend[0].k || m.t, i: M.findIndex(z => JSON.stringify(z) === JSON.stringify(m)), key: JSON.stringify([G.log.length, G.pend, G.turn, G.discard.length]), board: !!(G.x && TT_BOXUI.board(G)) }; });
      kinds[m.k] = (kinds[m.k] || 0) + 1; const q = m.m;
      if (await p.locator('#peek:not([hidden]) [data-peekx]').count()) await tap('[data-peekx]');
      if (q.t === 'pick') await tap('[data-pick="' + q.w + '"]'); else if (q.t === 'first') await tap('[data-first="' + q.who + '"]');
      else if (q.t === 'token') { await tap('[data-token="' + q.id + '"]'); await tap('[data-token="' + q.id + '"]'); } else if (q.t === 'revive') { await tap('[data-revive="' + q.id + '"]'); await tap('[data-revive="' + q.id + '"]'); } else if (q.t === 'destroy') await tap('[data-destroy="' + q.id + '"]');
      else if (q.t === 'god') { await tap('[data-gp="' + q.g + '"]'); await tap('[data-callgod][data-use="' + (q.use || []).join() + '"]'); }
      else if (q.t === 'plot') { await tap('[data-plot="' + q.id + '"]'); await tap('[data-doplot="' + q.id + '"]'); }
      else if (q.t === 'ans' && m.k === 'place') { const v = q.v.split('@'); await tap('[data-askpick="' + v[0] + '"]'); await tap('[data-gp="' + v[1] + '"]'); }
      else if (q.t === 'ans' && m.k === 'plotkeep') { const v = q.v.split('@'); await tap('[data-askpick="' + v[0] + '"]'); await tap('[data-ans="' + v[1] + '"]'); }
      else if (q.t === 'ans' && m.board) { await p.locator('#c' + q.v).tap({ position: { x: 12, y: 8 } }); await tick(p, 30); await p.locator('#c' + q.v).tap({ position: { x: 12, y: 8 } }); }
      else if (q.t === 'ans') { const hall = await p.locator('[data-hall-ans="' + m.i + '"]').count(); if (hall) await tap('[data-hall-ans="' + m.i + '"]'); else { await tap('[data-ans="' + m.i + '"]'); if (await p.locator('[data-ans="' + m.i + '"].arm').count()) await tap('[data-ans="' + m.i + '"]'); } }
      else { await p.locator('#c' + q.i).tap({ position: { x: 12, y: 8 } }); await tick(p, 30); const want = q.t === 'wonder' ? '#zoom [data-a="wonder"][data-w="' + q.w + '"]' : q.t === 'prep' ? '#zoom [data-prep="' + q.id + '"]' : '#zoom [data-a="' + q.t + '"]'; if (q.t === 'wonder' && !await p.locator(want).count()) await tap('[data-wpick]'); if (q.t === 'prep' && !await p.locator(want).count()) await tap('[data-ppick]'); await tap(want); }
      await tick(p, 60); if (await p.evaluate(() => { const G = TT_TEST.U.G; return JSON.stringify([G.log.length, G.pend, G.turn, G.discard.length]); }) === m.key) { say('the tap did nothing: ' + JSON.stringify(q) + ' in question ' + m.k); break; }
    }
    const end = await p.evaluate(() => ({ over: TT_TEST.U.G.over, inv: TT_TEST.E.checkInvariants(TT_TEST.U.G), res: !document.getElementById('res').hidden, why: TT_TEST.U.G.reason })); if (!end.over) say('the game did not end'); else { await tick(p, 800); if (!await p.locator('#res h2').isVisible()) say('no result'); } if (end.inv.length) say(end.inv.join()); kinds.end = end.why;
  } catch (e) { say(e.message.slice(0, 400)); if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-' + W + '.png' }); }
  console.log(tag + ' ' + JSON.stringify(kinds)); await c.close();
}
(async () => { const b = await chromium.launch(), J = []; SETS.forEach(s => { for (let i = 0; i < SEEDS; i++) [[402, 724], [2048, 1085], [724, 402]].forEach(v => J.push(() => run(b, s, ...v, 11 + i * 7))); }); await Promise.all([0, 1, 2, 3].map(async () => { while (J.length) await J.shift()(); })); await b.close(); bad.forEach(m => console.log('FAIL ' + m)); console.log(bad.length ? 'FAIL boxes-tap-test' : 'PASS boxes-tap-test'); process.exit(bad.length ? 1 : 0); })();
