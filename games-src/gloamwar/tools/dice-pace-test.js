// Dice pacing acceptance at REAL speed, Speed = Slow (plays as the Dawn, taps the lit primary after READ ms, never Skip):
//  roll never automatic (2.5 s at "Roll dice" without a tap: no dice); after the dice your move choice waits >= 2.5 s without a tap
//  (FUN-REVIEW-R1 #1/#7: no Got it any more, and no move is ever played for you);
//  battle/hunt hit counter climbs one per >= 330 ms; losses fall one per >= 380 ms; no two unrelated state changes < 800 ms;
//  beat banners >= 1.2 s. Then the fake clock (?fast=1): no dice stage, no waits, 3 turns in < 25 s.
// node tools/dice-pace-test.js [W] [H] [maxSeconds]  -> JSON; exit 1 on a failure
const path = require('path'), { chromium } = require('playwright');
const W = +(process.argv[2] || 402), H = +(process.argv[3] || 874), MAXS = +(process.argv[4] || 300), READ = 900, url = 'file://' + path.join(__dirname, '..', 'gloamwar.html');
const primary = () => [...document.querySelectorAll('[data-primary]')].find(e => { const r = e.getBoundingClientRect(); if (!r.width) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === e || e.contains(t)); }) || null;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700 }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(800);
  await p.evaluate(seed => {
    localStorage.setItem('gw-played', '1'); localStorage.setItem('gw-speed', 'slow');
    const t0 = performance.now(), T = () => Math.round(performance.now() - t0); window.__dt = { ch: [], tick: [], loss: [], ban: [] };
    const _pm = window.performMove; window.performMove = function (G, m) { const real = G === window.G, s = real && sideToAct(G), pend0 = real && !!G.pend; const r = _pm.apply(this, arguments); if (real) __dt.ch.push({ t: T(), s, pend0, m: m.a || m.t }); return r; };
    new MutationObserver(ms => ms.forEach(m => { const e = m.target;
      if (m.attributeName === 'data-n' && e.classList.contains('rc')) __dt.tick.push({ t: T(), n: +e.dataset.n, k: ROLL.key });
      if (m.attributeName === 'class' && e.classList.contains('plost') && /rpend/.test(m.oldValue || '') && !e.classList.contains('rpend')) __dt.loss.push({ t: T(), k: ROLL.key, fin: ROLL.fin });
    })).observe(document.body, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'data-n'] });
    let on = null; setInterval(() => { const e = document.getElementById('pbeat'), v = !!(e && e.classList.contains('on')); if (v && !on) on = { t: T(), x: e.textContent }; if (!v && on) { on.ms = T() - on.t; __dt.ban.push(on); on = null; } }, 30);
    UI.side = 'D'; startGame({ side: 'D', level: 'easy', seed });
  }, +(process.env.SEED || 7));
  const res = { size: W + 'x' + H, rollHolds: 0, diceHolds: 0, ticks: 0, losses: 0, minTickGap: null, minLossGap: null, fastPairs: 0, minBanner: null, fails: [], errors: errs };
  const tEnd = Date.now() + MAXS * 1000; let visK = null, visT = 0, rollSeen = '', diceSeen = '';
  while (Date.now() < tEnd) {
    const st = await p.evaluate(() => ({ pend: SIMPLE.pending, done: !!(ROLL.stage && ROLL.stage.done), choice: !SIMPLE.pending && G.phase === 'act' && !G.pend && human(sideToAct(G)) && !UI.hold && !!(SIMPLE.cur && SIMPLE.cur.opts), turn: G.turn, win: !!G.win, ticks: __dt.tick.length, pair: __dt.tick.some((c, i) => i && __dt.tick[i - 1].k === c.k && c.n === __dt.tick[i - 1].n + 1), loss: __dt.loss.length, n: __dt.ch.length, last: DICE.last ? DICE.last.t0 : 0 }));
    if (st.win) break;
    if (st.turn >= 4 && st.loss >= 2 && st.ticks >= 3 && st.pair && res.rollHolds >= 2 && res.diceHolds >= 2) break;
    if (st.pend === 'roll' && rollSeen !== 't' + st.turn && res.rollHolds < 3) {   // never automatic
      rollSeen = 't' + st.turn; await p.waitForTimeout(2500); const s2 = await p.evaluate(() => ({ pend: SIMPLE.pending, last: DICE.last ? DICE.last.t0 : 0 }));
      res.rollHolds++; if (s2.pend !== 'roll' || s2.last !== st.last) res.fails.push('dice rolled without a tap on turn ' + st.turn); continue;
    }
    if (st.choice && diceSeen !== 't' + st.turn && res.diceHolds < 3) {   // the first move choice after the dice waits for a tap
      diceSeen = 't' + st.turn; await p.waitForTimeout(2500); const s2 = await p.evaluate(() => ({ choice: !!(SIMPLE.cur && SIMPLE.cur.opts), n: __dt.ch.length }));
      res.diceHolds++; if (!s2.choice || s2.n !== st.n) res.fails.push('a move was played without a tap on turn ' + st.turn); continue;
    }
    const pr = await p.evaluate(f => { const e = eval(f)(); return e ? (e.getAttribute('data-act') || 'o') + e.textContent.trim().slice(0, 20) : null; }, "(" + primary.toString() + ")").catch(() => null);
    if (pr) {
      if (visK !== pr) { visK = pr; visT = Date.now(); }
      else if (Date.now() - visT >= READ) {
        const bh = await p.evaluateHandle(primary), bb = bh.asElement(), box = bb && await bb.boundingBox().catch(() => null);
        if (box) await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); visK = null;
      }
    } else visK = null;
    await p.waitForTimeout(60);
  }
  const d = await p.evaluate(() => __dt);
  const gaps = (arr, same) => { const g = []; for (let i = 1; i < arr.length; i++) if (same(arr[i - 1], arr[i])) g.push(arr[i].t - arr[i - 1].t); return g; };
  const tg = gaps(d.tick, (a, c) => a.k === c.k && c.n === a.n + 1), lg = gaps(d.loss.filter(x => !x.fin), (a, c) => a.k === c.k);
  res.ticks = d.tick.length; res.losses = d.loss.length; res.minTickGap = tg.length ? Math.min(...tg) : null; res.minLossGap = lg.length ? Math.min(...lg) : null;
  if (res.minTickGap !== null && res.minTickGap < 330) res.fails.push('hit ticks ' + res.minTickGap + ' ms apart');
  if (res.minLossGap !== null && res.minLossGap < 380) res.fails.push('losses ' + res.minLossGap + ' ms apart');
  if (!tg.length) res.fails.push('no counted hits seen'); if (!d.loss.length) res.fails.push('no losses seen');
  for (let i = 1; i < d.ch.length; i++) { const a = d.ch[i - 1], c = d.ch[i]; if (c.t - a.t < 800 && !(c.s === a.s && c.pend0)) { res.fastPairs++; res.fails.push('two changes ' + (c.t - a.t) + ' ms apart: ' + a.s + ' ' + a.m + ' -> ' + c.s + ' ' + c.m); } }
  res.minBanner = d.ban.length ? Math.min(...d.ban.map(x => x.ms)) : null; res.banners = d.ban.length;
  if (res.minBanner !== null && res.minBanner < 1200) res.fails.push('banner shown ' + res.minBanner + ' ms');
  if (res.rollHolds < 2 || res.diceHolds < 2) res.fails.push('too few holds checked');
  // fake clock: no waits
  const q = await ctx.newPage(); q.on('pageerror', e => errs.push(e.message)); await q.goto(url + '?fast=1'); await q.waitForTimeout(500);
  const t0 = Date.now(); await q.evaluate(() => { localStorage.setItem('gw-speed', 'slow'); UI.side = 'D'; startGame({ side: 'D', level: 'easy', seed: 9 }); window.__sawDice = false; setInterval(() => { if (SIMPLE.pending === 'dice') __sawDice = true; }, 5); });
  let turn = 0; while (Date.now() - t0 < 25000) { turn = await q.evaluate(() => { const e = [...document.querySelectorAll('[data-primary]')].find(x => x.getBoundingClientRect().width); if (e) e.click(); return G.win ? 99 : G.turn; }); if (turn >= 4) break; await q.waitForTimeout(15); }
  res.fast = { turn, ms: Date.now() - t0, sawDice: await q.evaluate(() => __sawDice) };
  if (turn < 4) res.fails.push('fake clock: only turn ' + turn + ' in 25 s'); if (res.fast.sawDice) res.fails.push('fake clock showed the dice stage');
  if (errs.length) res.fails.push('page errors');
  res.fails = res.fails.slice(0, 12); console.log(JSON.stringify(res)); await b.close(); process.exit(res.fails.length ? 1 : 0);
})();
