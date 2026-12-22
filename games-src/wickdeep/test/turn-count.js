// Who decides? Plays full rounds through real taps (touch 402x724, or mouse 2048x1085) with the helper's plan and writes down
// every question of the game: a real choice (two or more sensible answers), a tap without a choice, or a question the game answered itself.
// FAST=20 plays quicker (counting only). node test/turn-count.js [page.html] [rounds=3] [phone|desk] [seed=7] [scenario=1] [shots dir]     (runs on old and new builds)
const { chromium } = require('playwright'); const { turbo } = require('../../scripts/turbo.js'); const path = require('path'), fs = require('fs');
const [file = 'wickdeep.html', R = '3', size = 'phone', seed = '7', sc = '1', dir] = process.argv.slice(2), desk = size === 'desk';
// page side: how many sensible answers has the question on the table?
function sensible() {
  const A = G.ask, vm = WD.validMoves(G), f = A.id && WD.fig(G, A.id), n = t => vm.filter(m => m.t === t).length;
  const works = m => { const s = JSON.parse(JSON.stringify(G)); s.ev = []; try { WD.apply(s, m); } catch (e) { return false; } return !s.ev.some(e => e.e === 'noop'); };
  switch (A.h) {
    case 'sel': return 2;
    case 'first': case 'second': return vm.filter(m => m.t === 'half' && works(m)).length;
    case 'move': case 'summon': case 'push': case 'place': case 'start': return n('hex');
    case 'target': case 'heal': case 'focus': return n('tgt');
    case 'aoe': return n('aoe');
    case 'consume': return 2; case 'infany': return n('infuse'); case 'mtie': return n('mt');
    case 'lrest': return n('lose'); case 'recover': return n('card');
    case 'srest': return f.hand.length >= 6 ? 1 : 2;
    case 'srest2': return vm.length;
    case 'block': return vm.length;
    case 'end': return 1 + n('item') + (n('more') ? 1 : 0);
  }
  return vm.length;
}
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(desk ? { viewport: { width: 2048, height: 1085 } } : { viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true });
  if (process.env.FAST) await turbo(ctx, +process.env.FAST);   // counts only; pace is measured without it
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.addInitScript(() => { localStorage.setItem('wickdeep-intro-v1', '1'); localStorage.setItem('wickdeep-rooms-v1', '1'); });
  await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(800);
  await p.evaluate(`window.sensible=${sensible};
    window.LOG=[];window.TAPPED=0;addEventListener('pointerdown',()=>{TAPPED=1},true);
    const _d=doMove;doMove=function(mv,auto){const A=G&&G.ask;if(A&&!UI.busy)LOG.push({r:G.round,h:A.h,who:A.id||'',mv:mv.t,n:sensible(),self:!!auto||!TAPPED,told:!!document.querySelector('.nx-t')&&!document.body.classList.contains('nx-quiet'),hp:A.h==='block'?A.n:undefined});TAPPED=0;return _d.apply(this,arguments)};
    CAMP=WDC.newCamp(['warden','ringer'],0);UI.tut=false;UI.legendOff=1;
    WDUI.startScenario(${+sc},{seed:${+seed},noStart:1,party:[{cls:'warden',lvl:1,items:WDTC_ITEMS(0)},{cls:'ringer',lvl:1,items:WDTC_ITEMS(1)}]});
    function WDTC_ITEMS(i){return WDD.ITEM.filter(x=>x.k===(i?'atk':'heal')||x.k===(i?'adv':'shd')).slice(0,1).map(x=>x.id)}`);
  let taps = 0, shot = 0; const kinds = {};
  if (dir) fs.mkdirSync(dir, { recursive: true });
  const snap = async n => { if (dir) await p.screenshot({ path: path.join(dir, String(shot++).padStart(3, '0') + '-' + n + '.png') }); };
  const at = async (x, y, k) => { taps++; kinds[k] = (kinds[k] || 0) + 1; desk ? await p.mouse.click(x, y) : await p.touchscreen.tap(x, y); await p.waitForTimeout(110); };
  const tap = async (sel, k) => { const e = p.locator(sel).locator('visible=true').first(); if (!await e.count()) return false; await e.scrollIntoViewIfNeeded().catch(() => {}); const r = await e.boundingBox(); if (!r) return false; await at(r.x + r.width / 2, r.y + r.height / 2, k); return true; };
  const hex = async (k, n) => { const s = await p.evaluate(k => { const s = toScreen(k), r = document.getElementById('cv').getBoundingClientRect(); return { x: r.left + s.x, y: r.top + s.y }; }, k); await at(s.x, s.y, n); };
  const t0 = Date.now(); let last = '', same = 0;
  while (Date.now() - t0 < 15 * 60e3) {
    const s = await p.evaluate(() => ({ busy: UI.busy, done: !!G.done, r: G.round, h: G.ask && G.ask.h, aim: UI.aim}));
    if (s.done || s.r > +R) break;
    if (s.busy) { if (dir && Date.now() % 7 === 0) await snap('watch'); await p.waitForTimeout(150); continue; }
    await p.waitForTimeout(150);
    const m = await p.evaluate(() => { if (UI.busy || !G.ask) return null; let m = null;
      if (G.ask.h === 'sel') { const hs = WD.liveHeroes(G); let f = hs[UI.tab]; if (!f || G.sel[f.id]) f = hs.find(h => !G.sel[h.id]); const c = hintSel(f); m = c ? { t: 'sel', id: f.id, cards: c } : { t: 'lrest', id: f.id }; }
      else m = WDAI.choose(G);
      if (!m) return null; if (m.t === 'tgt') m.k = WD.fig(G, m.id).pos; m.ask = G.ask.h; m.key = JSON.stringify(m) + G.round; return m; });
    if (!m) { await p.waitForTimeout(150); continue; }
    if (m.key === last) { if (++same > 6) { errs.push('STUCK ' + m.key); await snap('stuck'); break; } } else { same = 0; last = m.key; }
    await snap(m.ask);
    if (m.t === 'sel') { for (const c of m.cards) if (!await p.evaluate(([c, id]) => (UI.sel[id] || []).includes(c), [c, m.id])) await tap(`#tray .cd[data-c="${c}"]`, 'pick a card'); await snap('picked'); await tap('#readybtn', 'Go'); }
    else if (m.t === 'half') await tap(m.basic ? `#tray .cd[data-c="${m.c}"] .basic button[data-b="${m.h}"]` : `#tray .cd[data-c="${m.c}"] .half[data-h="${m.h}"]`, 'play a half');
    else if (m.t === 'hex') await hex(m.k, 'tap a hex');
    else if (m.t === 'tgt') { if (await p.locator('#mycard').count() && s.aim === m.id) await tap('#mycard', 'turn my card'); else { await hex(m.k, 'tap a figure'); if (await p.locator('#mycard').count()) { await snap('aimed'); await tap('#mycard', 'turn my card'); } } }
    else if (m.t === 'more') await hex(m.k, 'tap a hex');
    else if (m.t === 'endturn') await tap('#endbtn', 'end turn');
    else if (m.t === 'lose' || m.t === 'card' || m.t === 'block') await tap(`#tray .cd[data-c="${m.c}"]`, 'give or take a card');
    else if (m.t === 'item') await tap('#tray .itm:not(.used),#myrow .itm', 'use an item');
    else if (m.t === 'lrest') { await tap('#lrbtn', 'rest'); if (await p.locator('.rtile#lrbtn').count()) { await snap('rest'); await tap('.rtile#lrbtn', 'long rest'); } }
    else if (m.t === 'block2') { await p.evaluate(m => { TAPPED = 1; doMove({ t: 'block2', cs: m.cs }); }, m); taps += 3; }
    else if (m.t === 'noconsume' || m.t === 'nosrest') await tap('#pbtns .btn:not(.go)', m.t);
    else if (!await tap('#pbtns .btn.go', m.t)) await tap('#pbtns .btn', m.t);
  }
  await snap('end');
  const L = await p.evaluate(() => LOG), rounds = Math.min(+R, await p.evaluate(() => G.done ? G.round : G.round - 1)) || 1;
  const mine = L.filter(x => !x.self), dec = mine.filter(x => x.n >= 2), by = a => a.reduce((o, x) => (o[x.h] = (o[x.h] || 0) + 1, o), {});
  console.log(JSON.stringify({ size, seed: +seed, sc: +sc, rounds, minPerRound: +((Date.now() - t0) / 60000 / rounds).toFixed(2), decisionsPerRound: +(dec.length / rounds).toFixed(1), withTheAnswerRinged: +(dec.filter(x => x.told).length / rounds).toFixed(1), tapsPerRound: +(taps / rounds).toFixed(1), decisions: by(dec), answeredWithoutChoice: by(mine.filter(x => x.n < 2)), gameAnsweredItself: by(L.filter(x => x.self && x.n >= 2)), taps: kinds, errs: errs.slice(0, 4) }));
  await b.close(); process.exit(errs.length ? 1 : 0);
})();
