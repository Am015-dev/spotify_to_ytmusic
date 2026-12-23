// Plays full games through the real page, only by touching what is lit or offered, on the phone and the laptop. A failure blocks the deploy.
//   NODE_PATH=... node sweep.js [games=16]     QUICK=1: 5 games     STOPS=1,43,112: these stops of the journey, from the map through scene and game to the result, on the phone and the laptop
// Fails on: page errors; a lit thing that does nothing when touched (dead touch); a covered or cut button; sideways scroll; anything stuck; a wrong total on a mat;
// broken engine invariants; bids, market or djinns missing from the table; a phone sheet that does not close back to the same state; text under 14 px (16 on the laptop);
// the land under 55 % of the phone; no result at the end; Learn or a journey stop that hides a part; Settings or Map that do not lead back.
const { chromium } = require('playwright'), path = require('path'), gx = require('../scripts/gx-serve.js');
const N = +process.argv[2] || (process.env.QUICK ? 5 : 16), JOBS = +process.env.JOBS || 4, FILE = path.join(__dirname, 'sands.html');
const SIZES = [{ width: 402, height: 724 }, { width: 2048, height: 1085 }, { width: 375, height: 667 }, { width: 1366, height: 768 }];
const X = (a, s, t, p) => ({ artisans: !!a, sultan: !!s, thieves: !!t, promos: !!p });
const MODES = [{ np: 2 }, { np: 2, ex: X(1, 0, 0, 0) }, { learn: 1 }, { stage: 1 }, { np: 3, ex: X(0, 0, 1, 1) }, { np: 2, ex: X(1, 1, 1, 1) }, { np: 4 }, { np: 5 }];
const LIB = module.exports.LIB = () => {
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 2 && r.height > 2 && s.visibility !== 'hidden' && !e.closest('[hidden]'); };
  const lab = e => (e.getAttribute('aria-label') || e.innerText || e.className).replace(/\s+/g, ' ').slice(0, 40);
  // what a walk promises is what it gives (walks that end in a choice are left out)
  window.__lies = []; let want = null; const st = step; step = function (m, s) {
    if (P(s).human && m.act === 'step' && G.move.hand.length === 1) { const e = document.querySelector('#tray .pts'); want = e ? { pts: parseInt(e.textContent.replace('−', '-'), 10), t: scoreOf(P(s)).total, say: document.querySelector('#tray p').textContent } : null; }
    if (['djinn', 'item', 'thief', 'q', 'undo'].includes(m.act) || m.dj || m.take || m.work || m.thief) want = null; st(m, s);
    if (want && P(s).human && G.cur === s && G.step === 'sell') { const d = scoreOf(P(s)).total - want.t; if (d !== want.pts) window.__lies.push(`promised ${want.pts}, gave ${d}: ${want.say}`); window.__told = (window.__told || 0) + 1; want = null; } };
  window.__t = {
    sig: () => [G.logN, G.step, G.phase, G.move ? G.move.path.length + '' + G.move.hand.length : '', UI.dropAt, UI.qt, UI.pend && JSON.stringify(UI.pend), UI.mk.join(), UI.sell && UI.sell.join(), UI.shot && JSON.stringify(UI.shot[0]), UI.modal, UI.sheet, UI.djp, '', G.q ? G.q.title : '', UI.info].join('|'),
    touch() {   // what a player may touch now: [x, y, label]
      window.__els = []; const o = [], add = (e, k) => { if (!vis(e) || e.disabled) return; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); window.__els.push(e); o.push({ x, y, k, l: lab(e), go: e.classList.contains('go'), cov: '' }); };
      if (UI.modal) { document.querySelectorAll('#modal [data-do]').forEach(e => add(e, 'btn')); return o; }
      const stay = document.querySelectorAll('#stay:not([hidden]) button'); stay.forEach(e => add(e, 'stay')); document.querySelectorAll('.tile.lit,.tile.soft').forEach(e => { if (UI.sheet || stay.length) return; add(e, 'tile'); });
      document.querySelectorAll('.zone [data-do],.zone [data-card],#tray [data-do],#tray [data-card],#tray [data-ui=read],#tray [data-ui=pickdj],#tray [data-ui=sheet],#tray [data-ui=sell],#tray [data-ui=pay],#tray [data-ui=choose],#tray [data-pow],#tray [data-item],.mat [data-pow],.mat [data-item],.mat [data-foe]').forEach(e => add(e, e.dataset.ui || 'btn'));
      return o; },
    audit() {
      const bad = [], W = innerWidth, H = innerHeight, pc = UI.mode === 'pc';
      if (document.documentElement.scrollWidth > W + 1) bad.push('sideways scroll');
      for (const s of pc ? ['#bids', '#market', '#djinns', '#piles', '#foes', '#mine', '#grid'] : ['#edges [data-sheet=bids]', '#edges [data-sheet=market]', '#edges [data-sheet=djinns]', '#foes', '#mine', '#grid']) { const e = document.querySelector(s); if (!e || !vis(e)) { bad.push('missing on the table: ' + s); continue; } const r = e.getBoundingClientRect(); if (r.left < -2 || r.top < -2 || r.right > W + 2 || r.bottom > H + 2) bad.push('off screen: ' + s); }
      if (UI.mode === 'ph') { const r = document.querySelector('#bwrap').getBoundingClientRect(), p = 100 * r.width * r.height / W / H; if (p < 55) bad.push('land ' + p.toFixed(1) + '%'); }
      if (pc && document.querySelectorAll('#djinns .dj p').length < G.djRow.length) bad.push('a djinn without its power');
      if (pc) for (const s of ['#djinns', '#market', '#bids', '#tray']) { const e = document.querySelector(s); if (e.scrollHeight > e.clientHeight + 3) bad.push('cut inside ' + s + ' ' + e.scrollHeight + '>' + e.clientHeight); }
      for (const e of document.querySelectorAll('#djinns .dj')) if (vis(e)) { const t = e.querySelector('.djt'); if (t.scrollHeight > e.clientHeight + 3) bad.push('djinn text cut: ' + e.dataset.dj); }
      const t = document.querySelector('#tray'); if (t.scrollHeight > t.clientHeight + 3) bad.push('the line is cut: ' + t.innerText.slice(0, 60));
      const w = document.createTreeWalker(document.querySelector('#app'), NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) { const e = n.parentElement; if (n.nodeValue.trim() && vis(e)) { const f = parseFloat(getComputedStyle(e).fontSize); if (f < (pc ? 16 : 14)) { bad.push('text ' + f + 'px: ' + n.nodeValue.trim().slice(0, 20)); break; } } }
      for (const p of G.pl) { const e = document.querySelector(`.mat[data-seat="${p.i}"] .tot`); if (!e || parseInt(e.textContent) !== shownTotal(p)) bad.push('total of seat ' + p.i); }
      const inv = checkInvariants(); if (inv.length && !G.q) bad.push('engine: ' + inv.join('; ')); return bad; } };
};
async function game(b, url, gi, job) {
  const m = job ? { stop: job.stop } : MODES[gi % MODES.length], vp = job ? SIZES[job.k] : SIZES[(gi + (gi >> 2)) % SIZES.length], bad = new Set(), ctx = await b.newContext({ viewport: vp, hasTouch: vp.width < 500 }), p = await ctx.newPage(), z = ms => p.waitForTimeout(ms);
  p.on('pageerror', e => bad.add('page error ' + e.message)); p.on('console', c => { if (c.type() === 'error' && !/Failed to load|ERR_/.test(c.text())) bad.add('console ' + c.text().slice(0, 120)); });
  const hit = async (x, y) => vp.width < 500 ? p.touchscreen.tap(x, y) : p.mouse.click(x, y); let rnd = gi * 7919 + 13; const R = n => (rnd = (rnd * 1103515245 + 12345) & 0x7fffffff, (rnd >>> 9) % n); let last = '', touches = 0;
  await ctx.addInitScript(() => localStorage.setItem('soq_new', '["artisans","thieves","sultan"]'));   // the slip about new boxes has its own check
  try {
    await p.goto(url); await z(500); await p.evaluate(LIB);
    const press = async sel => { const r = await p.waitForSelector(sel, { timeout: 15000 }); await z(60); const q = await r.boundingBox(); await hit(q.x + q.width / 2, q.y + q.height / 2); touches++; };
    const scene = async () => { await p.waitForFunction(() => window.GXStory.now && GXStory.now.lines, null, { timeout: 15000 }); while (await p.evaluate(() => !!GXStory.now)) { await press('.gxs-go'); await z(30); } };
    if (m.stop) { await p.evaluate(({ id, gi }) => { ANIM = 0; setSeed(gi * 31 + 5); const s = jS(); for (const x of J_STOP_IDS) if (x < id) s.stars[x] = 1; jPut(); JR.save = null; UI.modal = 'start'; render(); }, { id: m.stop, gi });
      await press('#modal [data-ui=journey]'); await press('.gxj-call .gxj-go'); await press('.gxj-row .gxj-go'); await scene(); touches = 0; }
    else await p.evaluate(({ m, gi }) => { ANIM = 0; setSeed(gi * 31 + 5); if (m.stage) { const s = jS(); for (let i = 1; i < 30; i++) s.stars[i] = 1; jPlay(m.stage + (gi % 3) * 6); } else if (m.learn) learnStart(); else { UI.setup.np = m.np; UI.setup.ex = m.ex || {}; beginGame(); } }, { m, gi });
    // sheets, settings and map lead back to exactly the same table (once per game)
    await p.waitForFunction(() => !!me()); await p.waitForTimeout(150);
    const same = async (what, open, close) => { const a = await p.evaluate(() => __t.sig()); await p.evaluate(open); await z(350); await p.evaluate(close); await z(350); const c = await p.evaluate(() => __t.sig()); if (a !== c) bad.add(what + ' does not lead back: ' + a + ' / ' + c); };
    for (const s of ['bids', 'market', 'djinns']) if (vp.width < 500) await same(s, `document.querySelector('#edges [data-sheet=${s}]').click()`, `document.querySelector('#${s} .back').click()`);
    await same('settings', "document.querySelector('[data-gx=menud]').click();document.querySelector('#menubody [data-v=setd]').click()", "document.querySelector('#setd .gx-x').click()");
    if (m.stage || m.stop) await same('map', "document.querySelector('[data-ui=map]').click()", "[...document.querySelectorAll('.gxj-head button')].find(b=>/Back to the game/.test(b.textContent)).click()");
    for (let k = 0, idle = 0; k < 2600; k++) {
      const st = await p.evaluate(() => ({ over: !!G.over, me: !!me() && (!autoMove() || !!UI.holdLine), sig: __t.sig() })); if (st.over) break;
      if (!st.me) { if (++idle > 400) { bad.add('stuck while waiting: ' + st.sig); break; } await z(15); continue; } idle = 0;
      if (touches % 5 === 0) { await z(60); for (const x of await p.evaluate(() => me() ? __t.audit() : [])) bad.add(x); }
      const T = await p.evaluate(() => __t.touch()); if (touches > 1600) { bad.add('runs in circles: ' + st.sig + ' last ' + last + ' / ' + await p.evaluate(() => document.querySelector('#tray').innerText.slice(0, 160)) + ' / ' + T.map(t => t.k + ':' + t.l.slice(0, 14)).join(',').slice(0, 300)); break; }
      if (!T.length) { bad.add('nothing to touch: ' + st.sig + ' ' + await p.evaluate(() => document.querySelector('#tray').innerText.slice(0, 80))); break; }
      const on = T.filter(t => t.go), i = on.length && R(2) ? T.indexOf(on[R(on.length)]) : R(T.length), c = T[i]; Object.assign(c, await p.evaluate(i => { const e = __els[i]; e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y); return { x, y, cov: t && !e.contains(t) && !t.contains(e) ? (t.id || t.className || t.tagName) + '' : '' }; }, i)); if (c.cov) bad.add('covered: ' + c.l + ' by ' + c.cov);
      await hit(c.x, c.y); touches++; last = c.k + ' ' + c.l; await z(12);
      let now = await p.evaluate(() => __t.sig()); if (now === st.sig) { await z(250); now = await p.evaluate(() => __t.sig()); if (now === st.sig && !c.cov) { bad.add('dead touch: ' + last + ' at ' + st.sig); if (bad.size > 6) break; } }
      if (now.split('|')[15]) { bad.add('a lit thing only explained itself: ' + last); await p.evaluate(() => { hideInfo(); }); } }
    for (const x of await p.evaluate(() => __lies)) bad.add(x); await z(700); if (!await p.evaluate(() => !!G.over)) bad.add('game not finished, last ' + last); else if (!await p.evaluate(() => UI.modal === 'over')) bad.add('no result'); else if (m.stop) { await z(1500); const f = await p.evaluate(() => !!GXStory.now || !!document.querySelector('.gxj-card')); if (!f) bad.add('neither scene nor result card'); if (await p.evaluate(() => !!GXStory.now)) await scene(); await p.waitForSelector('.gxj-row .gxj-go'); m.end = await p.evaluate(() => document.querySelector('.gxj-card h3').textContent); await press('.gxj-row .gxj-go'); await p.waitForTimeout(1400); if (!await p.evaluate(() => !!document.querySelector('.gxj-map,.gxs-root') || (JR.on && !G.over))) bad.add('the result leads nowhere'); }
  } catch (e) { bad.add('crash ' + e.message.slice(0, 160) + ' last ' + last); }
  await ctx.close(); return { gi, m: JSON.stringify(m), vp: vp.width + 'x' + vp.height, touches, bad: [...bad] };
}
if (require.main === module) (async () => {
  const url = await gx.url('sands-of-qamar', { file: FILE }), b = await chromium.launch(Object.assign({ args: ['--no-sandbox'] }, require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {})); const q = process.env.ONLY ? Array(N).fill(+process.env.ONLY) : [...Array(N).keys()], ST = process.env.STOPS ? process.env.STOPS.split(',').flatMap(x => [0, 1].map(k => ({ stop: +x, k }))) : null; let fail = 0; if (ST) { q.length = 0; ST.forEach((_, i) => q.push(i)); }
  await Promise.all(Array.from({ length: Math.min(JOBS, N) }, async () => { while (q.length) { const r = await (i => game(b, url, i, ST && ST[i]))(q.shift()); if (r.bad.length) fail++; console.log(`${r.bad.length ? 'FAIL' : 'ok  '} game ${r.gi} ${r.vp} ${r.m} ${r.touches} touches`); r.bad.slice(0, 8).forEach(x => console.log('     - ' + x)); } }));
  await b.close(); const all = ST ? ST.length : N; console.log(`${all - fail}/${all} games clean`); process.exit(fail ? 1 : 0);
})();
