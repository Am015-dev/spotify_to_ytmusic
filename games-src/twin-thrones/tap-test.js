// Table rest after a rival move (cpu games): real delays, touch, 402x724. Runs under 60 s.
// Usage: NODE_PATH=/opt/node-tools/node_modules node tap-test.js   (loads twin-thrones.html from this folder)
const { chromium } = require('playwright');
const path = require('path');
const FILE = 'file://' + path.join(__dirname, 'twin-thrones.html') + '?seed=5';
const T0 = Date.now();
let failed = false;
const check = (name, ok, extra) => { if (!ok) failed = true; console.log((ok ? 'PASS ' : 'FAIL ') + name + (extra ? ' ' + extra : '')); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function open(b, speed) {
  const ctx = await b.newContext({ viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  if (speed) await ctx.addInitScript(v => { try { localStorage.setItem('tt_speed', v); } catch (e) { } }, speed);
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto(FILE); await sleep(600);
  const tapSel = async s => { const r = await pg.locator(s).first().boundingBox(); await pg.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); };
  const tapEmpty = () => tapSel('#instr');   // any table text that is not a card or button
  const settle = async () => {               // wait for my turn; a rest on the way is ended by a tap on empty table
    const end = Date.now() + 40000;
    while (Date.now() < end) {
      const s = await pg.evaluate(() => ({ r: TT_TEST.rest(), c: TT_UI.canAct() }));
      if (s.c) return true;
      if (s.r) await tapEmpty();
      await sleep(200);
    }
    return false;
  };
  const myMove = async () => {               // a wonder in the draft, else a glowing card, then Sell it (always legal)
    if (await pg.evaluate(() => TT_TEST.U.G.phase === 'draft')) { await tapSel('#draft [data-pick]:not([disabled])'); return; }
    if (await pg.evaluate(() => { const G = TT_TEST.U.G; if (!G.pend.length) return false; TT_UI.step(TT_TEST.E.validMoves(G)[0]); return true; })) return;   // a question of an add-on box
    await pg.locator('#pyr .card.av').first().waitFor({ timeout: 15000 });
    await tapSel('#pyr .card.av');
    await pg.waitForSelector('#zoom:not([hidden]) [data-a="discard"]', { timeout: 5000 });
    await tapSel('#zoom [data-a="discard"]');
  };
  const waitRest = async ms => { const end = Date.now() + ms; while (Date.now() < end) { if (await pg.evaluate(() => TT_TEST.rest())) return true; await sleep(100); } return false; };
  // rest with my turn (and phase, if given): a rival move may come after any of my moves, or several of mine may come in a row (wonder draft)
  const playToRest = async phase => {
    const end = Date.now() + 40000;
    while (Date.now() < end) {
      const ok = await pg.evaluate(ph => TT_TEST.rest() && (!ph || (TT_TEST.U.G.phase === ph && TT_TEST.U.G.pend.length === 0 && TT_TEST.E.sideToAct(TT_TEST.U.G) === 0)), phase || null);
      if (ok) return true;
      if (await pg.evaluate(() => TT_TEST.rest())) await tapEmpty();
      if (await pg.evaluate(() => TT_UI.canAct())) await myMove();
      await sleep(150);
    }
    return false;
  };
  // quick game, goal card, Got it
  await tapSel('[data-start="1"]'); await sleep(400);
  await pg.waitForSelector('[data-goalgo]', { timeout: 5000 }); await tapSel('[data-goalgo]'); await sleep(300);
  await pg.evaluate(() => { window.AIDELAY = 320; }); // saves time; 300 or more keeps the rest
  return { ctx, pg, errs, tapSel, tapEmpty, settle, myMove, waitRest, playToRest };
}

(async () => {
  const b = await chromium.launch();
  try {
    await Promise.all([(async () => {
    // ---- run 1: speed 'wait for my tap'
    const A = await open(b, 'wait'), pg = A.pg;
    check('start: my turn', await A.settle());
    const rested = await A.playToRest();
    check('rest after rival move', rested);
    const s1 = await pg.evaluate(() => JSON.stringify(TT_TEST.U.G));
    await sleep(3000);
    const s2 = await pg.evaluate(() => JSON.stringify(TT_TEST.U.G));
    check('state frozen while resting for 3 s', s1 === s2 && (await pg.evaluate(() => TT_TEST.rest())));
    const geo = await pg.evaluate(() => {
      const g = document.getElementById('tapgo'); if (!g) return { present: false };
      const r = g.getBoundingClientRect();
      const hit = [...document.querySelectorAll('#pyr .card.av, #bd button, #bd .card.av')].filter(e => { const q = e.getBoundingClientRect(); return q.width > 0 && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top; }).map(e => e.id || e.className || e.tagName);
      return { present: true, hit };
    });
    check('#tapgo present', geo.present);
    check('#tapgo overlaps no card or button', geo.present && geo.hit.length === 0, geo.hit ? geo.hit.join(',') : '');
    await A.tapEmpty(); await sleep(400);
    check('tap on empty table ends the rest', !(await pg.evaluate(() => TT_TEST.rest())));
    const restAgain = await A.playToRest('play');
    check('my turn after the rest', restAgain);
    check('rest again after my move and rival move', restAgain);
    await pg.locator('#pyr .card.av').first().waitFor({ timeout: 5000 });
    const cardId = await pg.evaluate(() => { const e = document.querySelector('#pyr .card.av'); return e ? +e.id.slice(1) : -1; });
    await A.tapSel('#pyr .card.av'); await sleep(400);
    const selAfter = await pg.evaluate(() => ({ rest: TT_TEST.rest(), sel: TT_TEST.U.sel }));
    check('tap on glowing card ends the rest', !selAfter.rest);
    check('the same tap selects that card', selAfter.sel !== null && selAfter.sel === cardId, 'sel=' + selAfter.sel + ' card=' + cardId);
    check('no page errors (run 1)', A.errs.length === 0, A.errs.slice(0, 2).join('|'));
    await A.ctx.close();

    })(), (async () => {
    // ---- run 2: the default, the game goes on without a tap
    const C = await open(b, ''), pg2 = C.pg;
    check('auto: start my turn', await C.settle());
    const base = await pg2.evaluate(() => TT_TEST.U.G.log.length);
    const end = Date.now() + 40000; let went = false;
    while (Date.now() < end) {
      const s = await pg2.evaluate(b => ({ c: TT_UI.canAct(), rival: TT_TEST.U.G.log.slice(b).some(l => l.indexOf('Rival') === 0) }), base);
      if (s.c && s.rival) { went = true; break; }
      if (s.c) await C.myMove();   // my turn again without a rival move yet: move on, never tap the empty table
      await sleep(150);
    }
    check('auto: rival moved and I am back without a tap', went);
    check('auto: no "Tap to go on"', !(await pg2.locator('#tapgo').count()));
    // into the play phase, until the rival has moved and it is my turn
    const back = async () => { const end = Date.now() + 25000; while (Date.now() < end) { const s = await pg2.evaluate(() => ({ c: TT_UI.canAct(), ph: TT_TEST.U.G.phase, n: TT_TEST.U.lastRival.length, p: TT_TEST.U.G.pend.length })); if (s.c && s.ph === 'play' && s.n && !s.p) return true; if (s.c) await C.myMove(); await sleep(120); } return false; };
    check('auto: my turn after a rival move', await back());
    const seen = await pg2.evaluate(() => { const r = [...document.querySelectorAll('.rvnew')].filter(e => e.offsetWidth).length, b = document.getElementById('again'), q = b && b.getBoundingClientRect(); return { r, h: q ? Math.round(q.height) : 0, G: JSON.stringify(TT_TEST.U.G), logs: TT_TEST.U.logs.length }; });
    check('what the rival changed is ringed', seen.r > 0); check('"Show again" is there, 44 px', seen.h >= 44, seen.h + ' px');
    await C.tapSel('#again'); await sleep(250);
    check('the replay runs', await pg2.evaluate(() => !!TT_TEST.U.replay && !TT_UI.canAct()));
    for (let k = 0; k < 150 && !(await pg2.evaluate(() => TT_UI.canAct())); k++) await sleep(100);
    const after = await pg2.evaluate(() => ({ G: JSON.stringify(TT_TEST.U.G), logs: TT_TEST.U.logs.length, r: [...document.querySelectorAll('.rvnew')].length, act: TT_UI.canAct() }));
    check('after the replay the table is the same', after.act && after.G === seen.G && after.logs === seen.logs && after.r === seen.r);
    await C.myMove(); await sleep(60);
    check('my move clears the rings', await pg2.evaluate(() => !document.querySelector('.rvnew') && !document.getElementById('again')));
    check('no page errors (run 2)', C.errs.length === 0, C.errs.slice(0, 2).join('|'));
    await C.ctx.close();
    })(), (async () => {
    // ---- run 3: the rival answers a question with "stop": nothing to tell, and the game goes on (it stood still: "reading 'tag'")
    const D = await open(b, ''), p3 = D.pg; check('stop: start my turn', await D.settle());
    await p3.evaluate(() => { const pick = TT.AI.pick; TT.AI.pick = function (G) { return G.pend[0] && G.pend[0].k === 'hallput' ? { t: 'ans', v: 'stop' } : pick.apply(this, arguments); }; TT_UI.reset(); TT_TEST.newGame('cpu', 5, null, { x6: 1 }); TT_TEST.toPlay(4); const G = TT_TEST.U.G; G.pend = [{ type: 'ask', k: 'hallput', pl: 1 }]; TT_UI.after(); });
    let on = false; for (let k = 0; k < 80 && !on; k++) { await sleep(150); on = await p3.evaluate(() => TT_UI.canAct() && !TT_TEST.U.G.pend.some(q => q.pl === 1)); }
    check('the game goes on after a rival "stop"', on); check('no page errors (run 3)', D.errs.length === 0, D.errs.slice(0, 2).join('|')); await D.ctx.close();
    })()]);
  } catch (e) {
    failed = true; console.log('FAIL exception ' + e.message);
  }
  const secs = (Date.now() - T0) / 1000;
  check('finished under 60 s', secs < 60, secs.toFixed(1) + ' s');
  await b.close();
  process.exit(failed ? 1 : 0);
})();
