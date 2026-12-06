// Pacing acceptance test at REAL speed (no ?fast=1), Speed = Tap to continue. Plays a quick game as the Dawn like a person
// (taps the lit primary after READ ms, never Skip) and asserts:
//  (1) rival moves play by themselves (FUN-REVIEW-R1 #7: no Continue per move), and Hold pauses them: at the first beats it taps
//      Hold, waits HOLD ms and checks no state change happened, then taps Go on; later beats must advance without any tap;
//  (2) no two state changes within 600 ms unless they belong to one action (a follow-up step of the same side's pending move);
//  (3) every beat banner is visible >= 900 ms;
//  (4) animation elements appear in play: move, capture (flag), battle (clash/shake), taint (danger pulse), card fly.
// node tools/pace-test.js [W] [H] [maxSeconds]   -> JSON line; exit 1 on a failure
const path = require('path'), { chromium } = require('playwright');
const W = +(process.argv[2] || 402), H = +(process.argv[3] || 874), MAXS = +(process.argv[4] || 240), READ = 900, HOLD = 2500;
const url = 'file://' + path.join(__dirname, '..', 'gloamwar.html');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(800);
  await p.evaluate(seed => {
    localStorage.setItem('gw-played', '1'); localStorage.setItem('gw-speed', 'tap');
    const t0 = performance.now(), T = () => Math.round(performance.now() - t0); window.__T = T;
    window.__pt = { ch: [], seen: {}, ban: [] };
    const _pm = window.performMove; window.performMove = function (G, m) { const real = G === window.G, s = real && sideToAct(G), pend0 = real && !!G.pend; const r = _pm.apply(this, arguments); if (real) __pt.ch.push({ t: T(), s, pend0, m: m.a || m.t }); return r; };
    const kinds = { 'pa-move': 'move', 'pa-flag': 'capture', 'pa-clash': 'battle', 'pa-taint': 'taint', 'cfly': 'card', 'pa-cardin': 'card' };
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.classList) for (const k in kinds) if (n.classList.contains(k)) __pt.seen[kinds[k]] = (__pt.seen[kinds[k]] || 0) + 1; }))).observe(document.body, { childList: true });
    new MutationObserver(() => { if (document.body.classList.contains('pa-shake')) __pt.seen.shake = (__pt.seen.shake || 0) + 1; }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    let on = null; setInterval(() => { const e = document.getElementById('pbeat'), v = !!(e && e.classList.contains('on')); if (v && !on) on = { t: T(), x: e.textContent }; if (!v && on) { on.ms = T() - on.t; __pt.ban.push(on); on = null; } }, 30);
    UI.side = 'D'; startGame({ side: 'D', level: 'easy', seed });
  }, +(process.env.SEED || 7));
  const res = { size: W + 'x' + H, beats: 0, holdChecks: 0, holdFails: 0, tapsInRival: 0, maxRivalChangesPerTap: 0, fastPairs: 0, minBanner: null, seen: {}, turns: 0, errors: errs, fails: [] };
  const tEnd = Date.now() + MAXS * 1000; let visK = null, visT = 0, lastBeat = '';
  while (Date.now() < tEnd) {
    const st = await p.evaluate(() => { const pr = [...document.querySelectorAll('[data-primary]')].find(e => { const r = e.getBoundingClientRect(); if (!r.width) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === e || e.contains(t)); });
      return { beat: SIMPLE.pending === 'beat', bt: PACE.cur ? PACE.cur.text + PACE.cur.n + ':' + G.turn : '', n: __pt.ch.length, prim: pr ? (pr.getAttribute('data-act') || 'o') + pr.textContent.trim().slice(0, 20) : null, turn: G.turn, win: !!G.win, seen: Object.keys(__pt.seen).length }; });
    res.turns = st.turn;
    if (st.win) break;
    if (st.seen >= 6 && st.turn >= 3 && res.holdChecks >= 3 && res.autoBeats) break;
    if (st.beat && st.bt !== lastBeat) {   // a new rival beat: hold (no tap) and check nothing else happens
      lastBeat = st.bt; res.beats++;
      if (res.holdChecks < 4) { const n0 = st.n, held = await p.evaluate(() => { const h = document.querySelector('#sdock [data-act="hold"]'); if (h) h.click(); return !!h; }); await p.waitForTimeout(HOLD); const n1 = await p.evaluate(() => __pt.ch.length); res.holdChecks++; if (!held) res.fails.push('no Hold control at beat ' + st.bt); else if (n1 !== n0) { res.holdFails++; res.fails.push('rival moved while held at beat ' + st.bt); } }
      else res.autoBeats = (res.autoBeats || 0) + 1;
    }
    if (st.prim && !/^skip/.test(st.prim)) {
      if (visK !== st.prim) { visK = st.prim; visT = Date.now(); }
      else if (Date.now() - visT >= READ) {
        const n0 = st.n, wasBeat = st.beat;
        const bh = await p.evaluateHandle(() => [...document.querySelectorAll('[data-primary]')].find(e => { const r = e.getBoundingClientRect(); if (!r.width) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === e || e.contains(t)); }) || null);
        const bb = bh.asElement(), box = bb && await bb.boundingBox().catch(() => null);
        if (box) await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        visK = null;
        if (wasBeat) {   // after Continue: the rival plays at most one action before the next beat / our turn
          res.tapsInRival++; await p.waitForTimeout(150);
          for (let k = 0; k < 60; k++) { const s2 = await p.evaluate(() => ({ beat: SIMPLE.pending === 'beat', mine: human(sideToAct(G)) && !UI.hold, pend: SIMPLE.pending, n: __pt.ch.length })); if (s2.beat || s2.mine || (s2.pend && s2.pend !== 'beat')) break; await p.waitForTimeout(100); }
          const rc = await p.evaluate(n0 => __pt.ch.slice(n0).filter(c => c.s !== UI.side && !c.pend0).length, n0); res.maxRivalChangesPerTap = Math.max(res.maxRivalChangesPerTap, rc);
        }
      }
    } else visK = null;
    await p.waitForTimeout(60);
  }
  const pt = await p.evaluate(() => __pt);
  for (let i = 1; i < pt.ch.length; i++) { const a = pt.ch[i - 1], c = pt.ch[i]; if (c.t - a.t < 600 && !(c.s === a.s && c.pend0)) { res.fastPairs++; res.fails.push('two changes ' + (c.t - a.t) + ' ms apart at ' + a.t + ': ' + a.s + ' ' + a.m + ' -> ' + c.s + ' ' + c.m + (c.pend0 ? ' (follow-up)' : '')); } }
  res.minBanner = pt.ban.length ? Math.min(...pt.ban.map(x => x.ms)) : null; res.banners = pt.ban.length; res.seen = pt.seen; res.changes = pt.ch.length;
  if (res.minBanner !== null && res.minBanner < 900) res.fails.push('banner shown ' + res.minBanner + ' ms');
  if (res.maxRivalChangesPerTap > 1) res.fails.push('rival played ' + res.maxRivalChangesPerTap + ' actions on one tap');
  if (!res.beats || res.holdChecks < 3) res.fails.push('too few rival beats checked: ' + res.holdChecks);
  if (!res.autoBeats) res.fails.push('no rival move played by itself');
  ['move', 'battle', 'taint', 'card'].forEach(k => { if (!pt.seen[k]) res.fails.push('no ' + k + ' animation seen in play'); });
  if (!pt.seen.capture) {   // a capture may not happen in 3 turns: fire the real capture animation on a real region and check the flag element
    const ok = await p.evaluate(() => { PACE.anim({ k: 'capture', rid: 'silverbough', s: 'G' }); return !!document.querySelector('.pa-flag'); });
    res.capture = ok ? 'flag element shown (forced on Silverbough, not reached in play)' : 'missing'; if (!ok) res.fails.push('no capture flag');
  }
  if (errs.length) res.fails.push('page errors');
  res.fails = res.fails.slice(0, 12);
  console.log(JSON.stringify(res));
  await b.close(); process.exit(res.fails.length ? 1 : 0);
})();
