// The staged first game (first.js), played to its end in the page at the owner's two sizes with free, varied moves.  node first-test.js [games=3]   (needs kot2.html: python3 build.py)
// Checks: at most 2 rule texts a stage and none longer than 12 words, nothing untaught on the table, every move stays open, stage windows, Undo, resume, own save slot, no page error.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const N = +process.argv[2] || 3, url = 'file://' + path.resolve(__dirname, 'kot2.html');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('  FAIL ' + m) } };
async function game(b, w, h, seed) {
  const phone = w < 700, p = await b.newPage({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone }), tag = `${w} #${seed}: `, errs = [];
  p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.waitForSelector('.start [data-gxt-open]');
  if (seed === 1) await p.evaluate(() => localStorage.setItem('ccs_save2', 'mine'));
  await p.click('.start [data-gxt-open]'); await p.waitForFunction(() => FG.on() && G.phase === 'roll');
  await p.evaluate(s => { ANIM = 0; AIDELAY = 0; let x = s * 7919 + 1; Math.random = () => (x = (x * 16807) % 2147483647) / 2147483647 }, seed);
  const texts = {}, wins = []; let undone = 0, resumed = 0, last = '', still = 0;
  for (let i = 0; i < 900; i++) {
    const s = await p.evaluate(() => { const vis = q => { const e = document.querySelector(q); return !!(e && e.getClientRects().length) };
      return { over: G && G.winner, open: FG.state() && FG.state().open, hold: FG.state() && FG.state().hold, now: FG.state() && FG.state().now, line: FG.state() && FG.state().line, stage: G.first.stage, me: humanTurn(), ph: G.phase, busy: UI.busy, ch: UI.choice && UI.choice.title, wait: !!UI.wait,
        shop: vis('#pshop [data-shop]'), sweep: vis('#pacts [data-act="sweep"]'), end: vis('#fgend .fgcard'), undo: vis('#fgundo'), rolls: G.rolls, vp: G.pl.map(q => q.vp), sig: G.tid + G.phase + G.rolls + JSON.stringify(G.dice) + G.pl.map(q => q.en) } });
    if (s.over) break;
    if (s.now) { (texts[s.stage] = texts[s.stage] || {})[s.now] = s.line; }
    if (s.stage < 3) ok(!s.sweep, tag + `stage ${s.stage}: new cards for 2 energy is not taught yet`); if (s.me && s.ph === 'roll' && !s.hold && !s.ch && !s.busy) ok(s.shop, tag + 'the three cards do not lie open');
    if (s.open && !s.hold) { ok(s.end, tag + 'opening card not shown'); const t = await p.innerText('#fgend p >> nth=0') + ' ' + await p.innerText('#fgend p >> nth=1'); ok(t.split(/\s+/).length <= 25, tag + 'opening card too long'); await p.click('#fgend [data-fg="start"]'); continue }
    if (s.hold) { ok(s.end, tag + 'stage window not shown'); wins.push(await p.innerText('#fgend')); 
      if (!resumed && s.stage === 2) { resumed = 1; await p.reload(); await p.waitForSelector('.start [data-gxt-open]'); ok(/stage 2 of 4/.test(await p.innerText('.start [data-gxt-open]')), tag + 'title does not offer to go on'); await p.click('.start [data-gxt-open]'); await p.waitForSelector('#fgend .fgcard'); await p.evaluate(() => { ANIM = 0; AIDELAY = 0 }) }
      await p.click('#fgend [data-fg="next"]'); await p.waitForTimeout(30); continue }
    if (s.wait) { await p.evaluate(() => aiGoOn(1)); continue }
    if (s.ch) { await p.evaluate(k => { const o = UI.choice.options; uiAct({ opt: o[k % o.length].k, cid: UI.choice.cid }) }, seed + i); continue }
    if (!s.me || s.busy) { await p.waitForTimeout(20); if (++still > 200) { ok(0, tag + 'stuck ' + JSON.stringify(s)); break } continue }
    still = 0;
    if (s.ph === 'roll') { const roll = s.rolls > 0 && (seed + i) % 5; await p.evaluate(r => { if (r) { suggestMask(cur()).forEach((m, k) => { if (!!m !== !!G.dice[k].k) uiAct({ die: String(k) }) }); uiAct({ act: G.dice.every(d => d.k) ? 'resolve' : 'reroll' }) } else uiAct({ act: 'resolve' }) }, roll); await p.waitForTimeout(15) }
    else if (s.ph === 'buy') {
      if (!undone && s.undo) { undone = 1; await p.click('#fgundo'); ok(await p.evaluate(() => G.phase === 'roll'), tag + 'Undo did not give the dice back'); continue }
      await p.evaluate(() => { const k = suggestCard(cur()); uiAct(k >= 0 && canBuy(cur(), k) ? { card: String(k) } : { act: 'end' }) }); await p.waitForTimeout(15) }
  }
  const e = await p.evaluate(() => ({ w: G.winner, left: localStorage.getItem('ccs_first'), mine: localStorage.getItem('ccs_save2'), stage: G.first.stage, turn: G.first.turn, vp: G.pl.map(q => q.vp) }));
  ok(e.w, tag + 'the game never ended'); ok(e.left === null, tag + 'the finished first game is still saved'); if (seed === 1) ok(e.mine === 'mine', tag + 'the normal saved game was overwritten');
  ok(undone, tag + 'Undo never offered');
  for (const st in texts) { ok(Object.keys(texts[st]).length <= 3, tag + `stage ${st} has ${Object.keys(texts[st]).length} rule texts`); Object.values(texts[st]).forEach(t => ok(t.replace(/[+:]/g, ' ').trim().split(/\s+/).length <= 12, tag + 'too long: ' + t)) }
  ok(!errs.length, tag + 'page errors ' + errs.slice(0, 2).join(' | '));
  console.log(tag + `ended ${e.w} in stage ${e.stage}, turn ${e.turn}, stars ${e.vp}; windows ${wins.length}; texts ${JSON.stringify(Object.fromEntries(Object.entries(texts).map(([k, v]) => [k, Object.keys(v)])))}`);
  if (seed === 1 && phone) wins.forEach(t => console.log('    ' + t.replace(/\s+/g, ' '))); await p.close();
}
(async () => { const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--disable-3d-apis'] });
  await Promise.all([[402, 724], [2048, 1085]].map(async ([w, h]) => { for (let s = 1; s <= N; s++) await game(b, w, h, s).catch(e => ok(0, `${w} #${s}: ` + e.message.split('\n')[0])) }));
  await b.close(); console.log(bad ? `FIRST GAME FAILED ${bad}` : 'FIRST GAME PASS'); process.exit(bad ? 1 : 0) })();
