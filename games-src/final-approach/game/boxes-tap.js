// The add-on boxes by real taps: switch the box on in the picker, choose the flight, fly it to its end (the pilot by taps, the co-pilot by the computer), at both of the owner's sizes.
//   node boxes-tap.js x1 [flight,flight]     SHOTS=<dir> saves pictures, EYE_OUT=<file> adds the raw distances
// Fails on: a page error, horizontal scroll, a wait without a line or without a lit thing, a tap that does nothing, a space outside the screen or covered, an overlap of two spaces, no end card.
const { chromium } = require('playwright'), path = require('path'), gx = require('../../scripts/gx-serve.js');
const FLY = { x1: ['x1zy', 'x1nr'], x2: ['x2f'], x3: ['x3cg', 'x3jg', 'x3wy', 'x3fb'] };
const box = process.argv[2] || 'x1', list = process.argv[3] ? process.argv[3].split(',') : FLY[box], sleep = ms => new Promise(r => setTimeout(r, ms));
async function fly(browser, url, id, W, H) {
  const phone = W < 700, bad = new Set(), ctx = await browser.newContext({ viewport: { width: W, height: H }, isMobile: phone, hasTouch: phone, serviceWorkers: 'block' });
  const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => bad.add('page error ' + e.message.slice(0, 160)));
  const shot = async n => { if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, id + '_' + W + '_' + n + '.png') }); };
  const tap = async (x, y) => phone ? p.touchscreen.tap(x, y) : p.mouse.click(x, y);
  const tapOn = async sel => { const e = p.locator(sel).first(); await e.scrollIntoViewIfNeeded(); const b = await e.boundingBox(); await tap(b.x + b.width / 2, b.y + b.height / 2); await sleep(200); };
  let taps = 0, end = '?', met = new Set();
  try {
    await p.goto(url); await sleep(900);
    await p.evaluate(() => { AIDELAY = 120; UI.sv = 'setup'; UI.seed = 4711; UI.prefs.sound = false; renderStart(); }); await sleep(150);
    await tapOn('[data-a=boxes]'); await tapOn('[data-bpall="base"]'); await tapOn('[data-bpback]');   // base box only, asked by name
    if (phone && await p.locator('#cfg[hidden]').count()) await tapOn('[data-a=cfgopen]');
    if (await p.locator('[data-a=scen][data-id=' + id + ']').count()) bad.add('the flight is offered although its box is off');
    await tapOn('[data-a=boxes]'); await tapOn('.bplist [data-bpsw=' + box + ']'); await tapOn('[data-bpback]'); if (!await p.locator('[data-a=scen][data-id=' + id + ']').count()) bad.add('the switch does not bring the flight');
    await shot('0switch'); await tapOn('[data-a=scen][data-id=' + id + ']'); if (phone) await tapOn('[data-a=cfgclose]'); await tapOn('[data-start=vs]'); await sleep(400);
    await sleep(1300); const card = p.locator(phone ? '.fa-goal' : '#rs.story'); await card.first().waitFor({ timeout: 6000 }).catch(() => { }); if (!await card.count() || !await p.evaluate(([id, t]) => flightMods(FA.scen(id)).filter(m => D.mods[m].box).every(m => t.includes(D.mods[m].text)) && t.includes(setupNote(FA.scen(id))), [id, await card.innerText()])) bad.add('no card explains the new rules'); await shot('1card'); await tapOn(phone ? '.fa-goal .rgo' : '#rs [data-a=rsclose]');
    let prev = null, last = '', at = Date.now(), t0 = Date.now(), round = -1;
    while (Date.now() - t0 < 100000) {
      const s = await p.evaluate(() => {
        const box = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, t: r.top, r: r.right, b: r.bottom }; }, q = x => document.querySelector(x), o = { bad: [] };
        o.over = !!G.result; o.win = o.over && G.result.win; o.why = o.over && G.result.why; o.round = G.round; o.sig = JSON.stringify([G.phase, G.round, G.slots, G.turn, UI.sel, UI.cof, G.pend, UI.warnK, G.ready, UI.rrAsk, G.dice]);
        if (o.over) { o.end = !!q('#fx .endb') || !q('#rs').hidden; return o; }
        const v = actSeat(); o.mine = v === 0 && FA.pending(G).includes(0) && !UI.hold && q('#rs').hidden; o.line = (q('#prompt') || {}).textContent || '';
        if (document.documentElement.scrollWidth > innerWidth + 1) o.bad.push('horizontal scroll');
        const sl = [...document.querySelectorAll('#pz .slot,#pz .shutx,#pz .almx')].map(e => [e.dataset.slot || e.dataset.k, box(e)]);
        for (const [k, b] of sl) if (b.l < -1 || b.t < -1 || b.r > innerWidth + 1 || b.b > innerHeight + 1) o.bad.push('space ' + k + ' outside the screen');
        for (let i = 0; i < sl.length; i++) for (let j = i + 1; j < sl.length; j++) { const a = sl[i][1], b = sl[j][1]; if (a.l < b.r - 2 && a.r > b.l + 2 && a.t < b.b - 2 && a.b > b.t + 2) o.bad.push('spaces overlap: ' + sl[i][0] + ' ' + sl[j][0]); }
        if (!o.mine) return o;
        if (!o.line.trim()) o.bad.push('a wait without a line');
        const lit = document.querySelectorAll('#pz .die.can,#pz .slot.legal,#acts .btn.go,#pz .die[data-d=p]').length; if (!lit) o.bad.push('a wait without a lit thing: ' + o.line);
        if (UI.warnK) { const e = q('#pz .slot[data-slot="' + UI.warnK + '"]'); if (e) { o.to = box(e); return o; } }
        const m = FA.AI.move(G, 0, 'normal', { noMC: true }); if (!m) return o; o.m = m.t + ':' + (m.to || '');
        if (m.t === 'say' || m.t === 'ready') o.to = box(q('#acts [data-a=ready]')); else if (m.t === 'rrpick') o.to = box(q('#acts [data-a=rrpick]'));
        else if (m.t === 'rr' || m.t === 'place' || m.t === 'toss' || m.t === 'adapt' || m.t === 'antic' || m.t === 'wt' || m.t === 'wt2') {
          const mv = m.t === 'place' || m.t === 'toss' || m.t === 'wt2' ? m : FA.validMoves(G, 0).find(x => x.t === 'place') || FA.validMoves(G, 0).find(x => x.t === 'toss');
          if (UI.sel !== mv.d) { const e = q('#pz .die[data-s="0"][data-d="' + mv.d + '"]'); if (e) o.to = box(e); }
          else if (mv.t === 'toss') o.to = box(q('#acts [data-a=toss]')); else if ((mv.c || 0) !== UI.cof) o.to = box(q('[data-a=cof][aria-label="' + (mv.c > UI.cof ? 'One more' : 'One less') + '"]'));
          else o.to = box(q('#pz .slot[data-slot="' + mv.to + '"]'));
        }
        if (o.to) { const p = q('#prompt').getBoundingClientRect(), g = document.createRange(); g.selectNodeContents(q('#prompt')); const l = g.getBoundingClientRect(), dx = Math.max(l.left - o.to.x, 0, o.to.x - l.right), dy = Math.max(l.top - o.to.y, 0, o.to.y - l.bottom); o.near = Math.hypot(dx, dy); o.mk = G.round + ':' + Object.keys(G.slots).length + ':' + G.phase; const e = document.elementFromPoint(o.to.x, o.to.y); if (!e) o.bad.push('target outside the screen ' + o.m); }
        return o; });
      s.bad.forEach(x => bad.add(x)); if (s.mine && s.sig !== last) { WAITS.n++; if (s.bad.some(x => /^a wait/.test(x))) WAITS.bad++; } if (s.over) { if (s.end || Date.now() - at > 6000) { end = s.win ? 'won' : 'lost:' + s.why; if (!s.end) bad.add('no end card'); await shot('9end'); break; } await sleep(200); continue; }
      if (s.sig !== last) { last = s.sig; at = Date.now(); } else if (Date.now() - at > 9000) { bad.add('stuck at ' + s.m + ' "' + s.line + '"'); await shot('stuck'); break; }
      if (s.round !== round && s.mine) { round = s.round; await shot('r' + (round + 1)); }
      if (s.mine && s.m && s.m.startsWith('place') && met.size !== s.round + 1) { met = new Set(Array(s.round + 1).keys()); await sleep(500); await shot('p' + (round + 1)); }
      if (!s.mine || !s.to) { await sleep(120); continue; }
      if (s.near) EYE[phone ? 'phone' : 'laptop'].push(Math.round(prev && prev.k === s.mk ? Math.hypot(s.to.x - prev.x, s.to.y - prev.y) : s.near)); prev = { ...s.to, k: s.mk };
      await tap(s.to.x, s.to.y); taps++; await sleep(170);
    }
    if (end === '?') bad.add('not finished');
    // the tick of a landed flight: a base flight and this one, kept apart, still there after a reload
    if (id === list[0]) {
      const tick = await p.evaluate(async id => { for (const f of ['g1', id]) { newGame('vs', { scenario: f, role: 0, level: 'normal' }); clearTimeout(UI.tm); G.phase = 'over'; G.result = { win: true, why: 'landed', msg: '', checks: {} }; onEnd(); } showStart(); return { ...UI.won }; }, id);
      if (!tick.g1 || !tick[id]) bad.add('no tick after a landing ' + JSON.stringify(tick)); await p.reload(); await sleep(900);
      await p.evaluate(() => { UI.sv = 'setup'; UI.cfgOpen = true; renderStart(); }); const seen = await p.evaluate(id => ['g1', id, 'g2'].map(f => !!document.querySelector('[data-a=scen][data-id=' + f + '] .ld')), id); if (seen.join() !== 'true,true,false') bad.add('ticks after a reload: ' + seen);
    }
  } catch (e) { bad.add('crash ' + e.message.split('\n')[0].slice(0, 200)); await shot('crash').catch(() => { }); }
  await ctx.close(); console.log((bad.size ? 'FAIL ' : 'ok   ') + id + ' ' + W + 'x' + H + ' ' + end + ' taps ' + taps + (bad.size ? ' ' + [...bad].join(' | ') : '')); return bad.size;
}
const WAITS = { n: 0, bad: 0 };   // law 2: every wait has a line and a lit thing
const EYE = { laptop: [], phone: [] };   // law 1: from the line to the first touch of a move, then from touch to touch, in px
(async () => {
  const url = await gx.url('final-approach', { file: path.join(__dirname, 'final-approach.html') }), b = await chromium.launch({ args: ['--no-sandbox'] });
  const jobs = []; for (const id of list) for (const [w, h] of [[402, 724], [2048, 1146]]) jobs.push([id, w, h]); let n = 0;
  await Promise.all([0, 1].map(async () => { while (jobs.length) { const [id, w, h] = jobs.shift(); n += await fly(b, url, id, w, h); } }));
  for (const k in EYE) { const e = EYE[k].sort((a, b) => a - b); console.log('eye ' + k + ': touches ' + e.length + ', median ' + e[e.length >> 1] + ', far ' + e[e.length - 1] + ', over the limit ' + e.filter(x => x > (k === 'phone' ? 362 : 700)).length); }
  console.log('waits ' + WAITS.n + ', silent ' + WAITS.bad);
  if (process.env.EYE_OUT) require('fs').appendFileSync(process.env.EYE_OUT, JSON.stringify({ EYE, WAITS }) + '\n');
  await b.close(); console.log('BOXES-TAP ' + (n ? 'FAIL ' + n : 'PASS')); process.exit(n ? 1 : 0);
})();
