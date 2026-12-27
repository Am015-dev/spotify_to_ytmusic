// Wrong advice and wrong wording from the newcomer test (proof/newcomer).  node newcomer-test.js   (needs kot2.html: python3 build.py)
const path = require('path'), { chromium } = require('playwright');
(async () => {
  let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL ' + m) } };
  const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), p = await b.newPage({ viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, 'kot2.html')); await p.waitForSelector('.start [data-gxt-open]');
  await p.click('.start [data-gxt-open]'); await p.waitForFunction(() => FG.on() && G.phase === 'roll');
  const buy = (card, set) => p.evaluate(([card, set]) => { const me = cur(), o = G.pl[1 - me.i]; G.phase = 'buy'; G.step = 4; UI.busy = false; UI.choice = null; Object.assign(me, { hp: 6, vp: 0, en: 13 }); Object.assign(o, { hp: 10, vp: 0, cards: [] }); eval(set); G.market = [card, 'omni', 'nova']; refresh(); return { w: winCard(me), s: suggestCard(me), line: bfLineText() } }, [card, set]);
  let r = await buy('carpet', 'o.hp=1;me.en=7'); ok(r.w === 0 && r.s === 0, 'Carpet Strike wins: ' + JSON.stringify(r)); ok(/This card wins now/.test(r.line), 'free-play line: ' + r.line);
  await p.waitForFunction(() => /This card wins now/.test(FG.state().line), null, { timeout: 4000 }).catch(() => ok(0, 'first-game line does not say it wins'));
  await p.waitForSelector('[data-shop="0"].winring', { timeout: 3000 }).catch(() => { });
  ok(await p.evaluate(() => !!document.querySelector('[data-shop="0"].winring') && !document.querySelector('#pacts [data-act="end"].fgring')), 'the card is framed, not End turn');
  r = await buy('reactor', 'me.vp=19'); ok(r.w === 0, 'Reactor Snack wins at 19 stars');
  r = await buy('carpet', 'o.hp=1;me.hp=3'); ok(r.w < 0, 'Carpet Strike that knocks me out too is no win');
  r = await buy('carpet', 'o.hp=4'); ok(r.w < 0, 'rival survives: no win');
  const t = await p.evaluate(() => ({ why: evoWhy(35), looks: lookFirst(MONS.map((_, i) => i)).slice(0, 6).map(m => MONS[m].art ?? m) }));
  ok(/tap Play evolution once/.test(t.why), 'secret power text: ' + t.why); ok(new Set(t.looks).size === t.looks.length, 'two seats share a figure');
  // a choice keeps its full text on the phone
  const long = 'When another monster is about to wound you, you may pay one energy and lose no hearts at all instead.';
  await p.evaluate(x => { UI.choice = null; ask(cur().i, 'Pick a secret power', 'Choose.', [{ k: 'a', l: 'One', d: x }, { k: 'b', l: 'Two', d: x }], () => 'a', () => { }); refresh() }, long);
  await p.waitForTimeout(300);
  ok(await p.evaluate(x => { const s = [...document.querySelectorAll('[data-opt="a"] small')].find(e => e.getClientRects().length); return !!s && s.textContent === x && s.scrollHeight <= s.clientHeight + 1 }, long), 'choice text is cut');
  ok(!errs.length, 'page errors ' + errs.join('; '));
  await b.close(); console.log(bad ? bad + ' failed' : 'newcomer ok'); process.exit(bad ? 1 : 0);
})();
