// One whole game by real taps, from the title to the result.   node six-tap.js six|solo [outdir]
// six: phone 402x670, 6 seats, touch. solo: laptop 1366x768, the solo rival with two variants, mouse. The computer's advice says what to do; every step is a tap on what the screen shows.
const { chromium } = require(process.env.PW || (require('child_process').execSync('npm root -g').toString().trim() + '/playwright')), path = require('path'), gx = require('../../scripts/gx-serve.js');
const six = process.argv[2] !== 'solo', OUT = process.argv[3] || '/tmp';
(async () => {
  const url = await gx.url('hollowbough', { file: path.join(__dirname, 'hollowbough.html') }), b = await chromium.launch();
  const c = await b.newContext(six ? { viewport: { width: 402, height: 670 }, hasTouch: true, isMobile: true } : { viewport: { width: 1366, height: 768 } }), p = await c.newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); let taps = 0, last = '', same = 0, idle = 0, seen = 0, shot = 0;
  const tap = async (x, y) => { taps++; if (six) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); };
  const on = async sel => { const q = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel); if (!q) throw new Error('nothing to tap: ' + sel); await tap(...q); await p.waitForTimeout(150); };
  await p.addInitScript('window.__seed=' + (+process.env.SEED || 23)); await p.addInitScript(() => { if (!localStorage.getItem('hb-tut-done')) { localStorage.setItem('hb-tut-done', '1'); localStorage.setItem('hb_boxes2', '{"jubilee":true}'); } });
  await p.goto(url); await p.waitForTimeout(1200); await p.evaluate(() => { AIDELAY = 1; UI.seed = window.__seed || 23; });
  if (six) { await on('#start [data-k="np"][data-v="6"]'); await on('#start [data-a="play"]'); }
  else { await on('#start details.more:not(.xbox) summary'); await on('#start [data-a="solov"][data-v="lucky"]'); if (!await p.evaluate(() => document.querySelector('#start details.more:not(.xbox)').open)) await on('#start details.more:not(.xbox) summary'); await on('#start [data-a="solov"][data-v="hasty"]'); if (!await p.evaluate(() => document.querySelector('#start details.more:not(.xbox)').open)) await on('#start details.more:not(.xbox) summary'); await on('#start [data-a="start"][data-m="solo"]'); }
  await p.waitForTimeout(500); console.log(await p.evaluate(() => JSON.stringify({ np: G.np, boxes: Object.keys(G.x || {}), hands: G.players.map(p => p.hand.length), sev: G.sev.length, v: G.grim && G.grim.v })));
  const t0 = Date.now();
  for (;;) {
    const r = await p.evaluate(() => {
      const vis = e => { if (!e) return null; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(); if (r.width < 5) return null; for (const [fx, fy] of [[.5, .5], [.25, .3], [.75, .3], [.25, .8], [.75, .8]]) { const x = r.x + r.width * fx, y = r.y + r.height * fy, t = document.elementFromPoint(x, y); if (t && (e.contains(t) || t === e)) return [x, y]; } return null; };
      for (const s of ['#rivalhold button', '#pc:not([hidden]) [data-a=cont]', '.pcard [data-a]', '.gxgoal button', '.gx-modal button']) for (const e of document.querySelectorAll(s)) { const v = vis(e); if (v) return { v, why: s }; }
      if (G.phase === 'over') return { over: 1 };
      if (HB.actor(G) !== 0 || UI.animBusy) return { wait: 1 };
      if (!window.__m || window.__at !== G.logN + ':' + G.turn + ':' + (G.q ? G.q.title + G.q.opts.length : '')) { window.__at = G.logN + ':' + G.turn + ':' + (G.q ? G.q.title + G.q.opts.length : ''); window.__m = HB.AI.choose(HB.stripView(G, 0), 0, 'normal'); }
      const m = window.__m, is = x => x && Object.keys(m).every(k => k === 'label' || JSON.stringify(x[k]) === JSON.stringify(m[k]));
      for (const e of document.querySelectorAll('[data-a=tm]')) if (is(UI.tm2 && UI.tm2[+e.dataset.mi])) { const v = vis(e); if (v) return { v, why: 'tm' }; }
      const tg = tgOf(m); for (const e of document.querySelectorAll('[data-t="' + tg + '"]')) { const v = vis(e); if (v) return { v, why: tg }; }
      const tabs = [...document.querySelectorAll('[data-a=pvtab],[data-a=wsw]')]; window.__ti = ((window.__ti || 0) + 1) % Math.max(1, tabs.length); const v = vis(tabs[window.__ti]); return v ? { v, why: 'tab', m: m.label } : { stuck: tg, m: m.label };
    });
    if (r.over) break; if (r.wait) { await p.waitForTimeout(25); if (Date.now() - (idle || (idle = Date.now())) > 12000) { await p.screenshot({ path: path.join(OUT, 'tap-stuck.png') }); throw new Error('nothing moves: ' + await p.evaluate(() => JSON.stringify({ turn: G.turn, log: G.logN, actor: HB.actor(G), q: G.q && G.q.kind, busy: UI.animBusy, tm: !!UI.tm, hold: !!UI.hold, cards: UI.cards.length, pop: GX.open, rules: !!(window.GXR && GXR.isOpen()) }))); } if ((await p.evaluate(() => G.logN)) !== seen) { seen = await p.evaluate(() => G.logN); idle = 0; } continue; }
    idle = 0;
    const at = await p.evaluate(() => G.logN + ':' + G.turn + ':' + (G.q ? G.q.kind + G.q.opts.length : '') + ':' + UI.cards.length); same = at === last ? same + 1 : 0; last = at;
    if (same > 40 || r.stuck) { await p.screenshot({ path: path.join(OUT, 'tap-stuck.png') }); throw new Error('stuck at ' + at + ' ' + JSON.stringify(r)); }
    if (process.env.V) console.log(taps, Math.round((Date.now() - t0) / 1000) + 's', at, r.why);
    await tap(...r.v); await p.waitForTimeout(r.why === 'tab' ? 60 : 40);
    if (++shot === 60 || shot === 160) await p.screenshot({ path: path.join(OUT, 'tap-' + (six ? 'six' : 'solo') + '-' + shot + '.png') });
  }
  await p.waitForTimeout(1500); await p.screenshot({ path: path.join(OUT, 'tap-' + (six ? 'six' : 'solo') + '-end.png') });
  const e = await p.evaluate(() => ({ inv: HB.checkInvariants(G), scores: G.over.scores.map(s => s.total), rival: G.over.grim && G.over.grim.total, win: G.over.win, turns: G.turn, hands: G.players.map(p => p.hand.length), cards: document.querySelectorAll('.ovt').length }));
  console.log(JSON.stringify(e), 'taps', taps, 'seconds', Math.round((Date.now() - t0) / 1000), 'page errors', errs.length, errs.slice(0, 3).join(' | ')); await b.close(); process.exit(errs.length || e.inv.length ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
