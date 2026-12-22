// Gloamwar scenario lessons test (src/lessons.js). The rival's and the camera's clock run 40 times faster.
//   node gloamwar/tools/lessons-test.js [sizes=402x874,1366x768]   prints PASS/FAIL + seconds, exit 1 on a problem.
// Asserts: picker lists every lesson; each lesson fails on a wrong move with a message, Retry restarts it, then the scripted solution wins with
// real taps (3 stars); lesson card never covers dice/actions/dock; hint nudge then ring; minimise/drag/close/reopen; progress saved; 0 JS errors.
const PW = (() => { try { return require('/opt/node-tools/node_modules/playwright'); } catch (e) { return require('playwright'); } })();
const fs = require('fs'), path = require('path'); const { budget } = require('../../scripts/turbo'), tick = (p, ms) => p.waitForTimeout(ms / 3);   // real clock: with a fast one every tap counts as a long press
const html = fs.readFileSync(path.join(__dirname, '..', 'gloamwar.html'));
const SIZES = (process.argv[2] || '402x724,1366x768').split(',').map(s => s.split('x').map(Number));
const PROOF = path.join(__dirname, '..', 'proof'); fs.mkdirSync(PROOF, { recursive: true });
const probs = [];
// the finger's words: die:F a die, r:place a place on the map, relic, btn:text a button at my edge or beside a place, any:sel a selector, battle, walk = walk until the lesson is won
const aside = f => ['die:' + f, 'btn:aside', 'btn:Yes, unused'];
const SOLVE = {
  walk: { wrong: [1, 2, 3, 4, 5, 6].flatMap(() => aside('C')), right: ['walk'] },
  hide: { wrong: aside('M'), right: ['relic', 'btn:Hide it'] },
  war: { wrong: aside('C'), right: ['die:M', 'r:citadel', 'btn:To war'] },
  march: { wrong: aside('X'), right: ['die:X', 'r:citadel', 'btn:March', 'r:crossing', 'btn:march'] },
  fight: { wrong: aside('X'), right: ['die:C', 'die:X', 'r:ferrystone', 'btn:March', 'r:drakeford', 'battle'] },
  muster: { wrong: ['r:citadel', 'btn:foot'], right: ['r:citadel', 'btn:rider'] },
  draw: { wrong: aside('M'), right: ['deck', 'btn:Draw it'] }
};
async function run(b, W, H) {
  const tag = W + 'x' + H, phone = W < 600, note = m => probs.push(tag + ': ' + m), shots = [];
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: phone, hasTouch: true });
  await ctx.route('**/*', r => (u => u.host === 'gns.test' ? (u.pathname === '/' ? r.fulfill({ status: 200, contentType: 'text/html', body: html }) : r.fulfill({ status: 404, body: '' })) : r.abort())(new URL(r.request().url())));
  const p = await ctx.newPage(); p.setDefaultTimeout(15000);
  p.on('pageerror', e => note('PAGE ERROR ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load|favicon/.test(m.text())) note('console error ' + m.text().slice(0, 140)); });
  await p.goto('https://gns.test/?lessons=1&dirclock=40');
  await p.waitForFunction(() => window.GXST && GXST.state() && GXST.state().open, null, { timeout: 20000 });
  await p.evaluate(() => { window.__ev = []; addEventListener('gxst', e => __ev.push(e.detail.type + ':' + (e.detail.id || ''))); });
  const st = () => p.evaluate(() => GXST.state());
  const where = sel => p.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && e.getClientRects().length; }); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, u = document.elementFromPoint(x, y); return { x, y, ok: !!u && (e === u || e.contains(u) || u.contains(e) || !u.closest('.gxst-card,.gxst-chip')), by: u && (u.className && u.className.baseVal === undefined ? u.className : u.tagName) }; }, sel);
  const tapSel = async sel => {
    let pt = await where(sel); for (let k = 0; k < 6 && !pt; k++) { await tick(p, 300); pt = await where(sel); }
    for (let k = 0; k < 8 && pt; k++) { await tick(p, 250); const q = await where(sel); if (!q) { pt = q; break; } const still = Math.abs(q.x - pt.x) < 1 && Math.abs(q.y - pt.y) < 1; pt = q; if (still && pt.ok) break; }
    if (!pt) { note('nothing to tap: ' + sel); return false; } if (!pt.ok) note('something covers ' + sel + ' (' + pt.by + ')');
    await p.touchscreen.tap(pt.x, pt.y); await tick(p, 350); return true;
  };
  const live = id => p.waitForFunction(id => { const s = GXST.state(); return s.id === id && s.phase === 'play' && s.live; }, id, { timeout: 20000 });
  const phase = (want, ms) => p.waitForFunction(w => GXST.state().phase === w, want, { timeout: ms || 12000 }).then(async () => { await tick(p, 1200); return true; }, () => false);
  const find = s => p.evaluate(s => {
    const i = s.indexOf(':'), k = i < 0 ? s : s.slice(0, i), v = i < 0 ? '' : s.slice(i + 1), vis = e => e && e.getClientRects().length, c = e => { if (!vis(e)) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, all = q => [...document.querySelectorAll(q)].filter(vis);
    if (DIR.busy() || DIR.moving) return null; if (k === 'die') return c(all('#t2tray .t2d[data-i]').find(e => G.dice.D[+e.dataset.i] === v)); if (k === 'relic') return c(document.querySelector('#company .hit')); if (k === 'any') return c(all(v)[0]);
    if (k === 'btn') return c(all('#dkPop button, #twActs .twr').find(e => e.innerText.includes(v)) || (v === 'Call' ? null : all('#t2zoom .phdo').find(e => e.innerText.includes(v)))); if (k === 'deck') return c(all('#dkObj .dkb')[0] || all('#t2zoom [data-draw]')[0]) || null;
    if (k === 'r') { const r = REG[v]; if (PH.whole) return [MV.tx + r.x * MV.k, MV.ty + r.y * MV.k, 1]; const V = PH.view(), u = PH.box([v]), st = 8 / MV.k, P = [[r.x, r.y], [r.x, r.y - 16], [r.x + 14, r.y + 12]]; for (let x = u.l; x < u.r; x += st) for (let y = u.t; y < u.b; y += st) P.push([x, y]); for (const [x, y] of P) { const X = MV.tx + x * MV.k, Y = MV.ty + y * MV.k; if (X < V.l + 4 || X > V.r - 4 || Y < V.t + 4 || Y > V.b - 4) continue; const e = document.elementFromPoint(X, Y), t = e && e.closest('[data-tap]'); if (t && t.getAttribute('data-tap').split(':')[1] === v && t.id !== 'company') return [X, Y]; } const m = all('#phMini')[0]; return m ? c(m).concat(1) : null; }
  }, s);
  const step = async s => {
    if (s === 'battle') { for (let n = 0; n < 30; n++) { if (await p.evaluate(() => GXST.state().phase !== 'play')) break; const q = await p.evaluate(() => { if (DIR.waiting && DIR.bprev && DIR.bprev.hold || !DIR.busy()) { const e = [...document.querySelectorAll('#t2bt .bbt')].filter(e => e.getClientRects().length && !/Back|rearguard|Fall|Leave/.test(e.innerText))[0]; if (e) { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; } } return null; }); if (q) await p.touchscreen.tap(q[0], q[1]); await tick(p, 500); } return; }
    if (s === 'walk') { for (let n = 0; n < 60; n++) { if (await p.evaluate(() => GXST.state().phase !== 'play')) break; const q = await p.evaluate(() => { const c = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, v = s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length); if (v('.pcm:not(.go)')[0]) return c(v('.pcm')[0]); if (DIR.waiting && T2.bagHeld()) return c(v('#t2bag')[0]); if (DIR.busy() || SIMPLE.pending || T2.auto()) return null; if (G.pend) { const l = PH.good[0] || Object.keys(T2.tg.r || {})[0]; return v('#twActs .twr')[0] ? c(v('#twActs .twr')[0]) : l ? { r: l } : null; } return c(v('#twActs .gold')[0] || document.querySelector('#company .hit')); }); if (q && q.r) await step('r:' + q.r); else if (q) { await p.touchscreen.tap(q[0], q[1]); await tick(p, 400); } else await tick(p, 300); } return; }
    let q = null; for (let k = 0; k < 14 && !(q = await find(s)); k++) { if (s === 'deck' && k === 2) { const h = await find('any:#dkObj .hand'); if (h) await p.touchscreen.tap(h[0], h[1]); } await tick(p, 300); }
    if (!q) { if (process.env.DBG) await p.screenshot({ path: process.env.DBG + '-' + s.replace(/\W/g, '') + '.png' }); note('nothing to tap: ' + s + ' (' + await p.evaluate(() => (document.getElementById('t2say') || {}).innerText) + ')'); return; } if (phone) await p.touchscreen.tap(q[0], q[1]); else await p.mouse.click(q[0], q[1]); await tick(p, 500); if (q[2]) return step(s);
  };
  const play = async steps => { for (const s of steps) if (!(phone && s === 'btn:Draw it')) await step(s); };   // on the phone the button in the card window is already the yes
  let s = await st();
  const n = await p.evaluate(() => document.querySelectorAll('.gxst-pick').length), ids = Object.keys(SOLVE).filter(k => !process.env.ONLY || process.env.ONLY.split(',').includes(k));
  if (s.phase !== 'picker' || n !== s.count || n < 6 || n !== Object.keys(SOLVE).length) note('picker shows ' + n + ' of ' + s.count + ' lessons, test knows ' + Object.keys(SOLVE).length);
  await p.screenshot({ path: path.join(PROOF, 'lessons-' + tag + '-picker.png') });
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i], tl = Date.now();
    await p.evaluate(id => GXST.start(id), id); await live(id).catch(() => note(id + ' did not start')); await tick(p, 1500);
    shots.push(await p.screenshot({ type: 'jpeg', quality: 70 }));
    if (!(await p.$('.gxst-card'))) note(id + ': no objective card');
    const covered = await p.evaluate(() => [...document.querySelectorAll('#phSheet button, #t2tray .t2d, #t2rim [role=button]')].filter(e => { const r = e.getBoundingClientRect(); if (r.width < 4 || !e.offsetParent) return false; const u = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return u && u.closest('.gxst-card,.gxst-chip') && !e.closest('.gxst-card'); }).map(e => e.id || e.className).slice(0, 4).join(','));
    if (covered) note(id + ': lesson card covers ' + covered);
    if (i === 0) {
      if (phone) { await tapSel('.gxst-chip'); await tick(p, 1500); }
      if (process.env.DBG) console.log('pre-bulb', JSON.stringify(await st()).slice(0, 200)); await tapSel('.gxst-bulb'); await tick(p, 1200); if (process.env.DBG) console.log('b1', JSON.stringify(await st()).slice(0, 120)); await tapSel('.gxst-bulb'); await tick(p, 600); s = await st(); if (process.env.DBG) console.log('b2', JSON.stringify(s).slice(0, 160));
      if (s.hint !== 2 || !s.target) note('show-me hint has no target'); if (s.overlap) note('card covers the hinted target');
      if (!(await p.$('.gxst-ring'))) note('no hint ring');
      await p.evaluate(id => GXST.start(id), id); await live(id); await tick(p, 400);
      await p.evaluate(() => { const b = JSON.parse(localStorage.getItem('gxst-gloamwar') || '{}'); b.best = {}; localStorage.setItem('gxst-gloamwar', JSON.stringify(b)); });
    }
    await play(SOLVE[id].wrong);
    if (!(await phase('fail', 14000))) note(id + ': a wrong move did not fail');
    else {
      s = await st(); if (!/\w{4}/.test(s.msg || '') || !/\S/.test(await p.textContent('.gxst-msg'))) note(id + ': fail has no message');
      if (i === 0) await p.screenshot({ path: path.join(PROOF, 'lessons-' + tag + '-fail.png') });
      for (let k = 0; k < 4 && (await st()).phase === 'fail'; k++) await tapSel('.gxst-ft .pri');
    }
    await live(id).catch(() => note(id + ': Retry did not restart')); await tick(p, 1500);
    await play(SOLVE[id].right);
    if (!(await phase('win', 30000))) { s = await st(); note(id + ': scripted solution did not win (phase ' + s.phase + (s.msg ? ', ' + s.msg : '') + ')'); }
    else { s = await st(); if (s.stars !== 3) note(id + ': clean solve gave ' + s.stars + ' stars'); }
    if (i === 0) await p.screenshot({ path: path.join(PROOF, 'lessons-' + tag + '-win.png') });
    if (process.env.DBG) { await p.screenshot({ path: process.env.DBG + '-end.png' }); console.log(await p.evaluate(() => JSON.stringify([document.getElementById('t2say').innerText, G.pend, SIMPLE.pending, DIR.busy(), G.used.D, G.dice.D, G.F, G.log.slice(-7).map(e => e.k + ':' + e.x), [...document.querySelectorAll('#t2bt .bbt, #twActs .twr')].map(e => e.innerText)]))); } if (process.env.DBG) console.log('  lesson', id, ((Date.now() - tl) / 1000).toFixed(1) + 's');
  }
  s = await st(); if (Object.keys(s.best).length !== ids.length) note('progress saved for ' + Object.keys(s.best).length + '/' + ids.length);
  await tapSel('.gxst-hd .gxst-ib[aria-label="Minimise"]'); await tick(p, 1500); if (!(await st()).min || !(await p.$('.gxst-chip'))) note('minimise gave no chip');
  await tapSel('.gxst-chip'); await tick(p, 1500); if ((await st()).min) note('chip did not restore');
  await tapSel('.gxst-hd .gxst-ib[aria-label="Close"]'); if ((await st()).open || await p.$('.gxst-card')) note('close left the card');
  await p.evaluate(() => GWLESSONS.open()); await tick(p, 600); s = await st(); if (!s.open || s.phase !== 'picker') note('Lessons did not reopen the picker');
  const ev = await p.evaluate(() => __ev.join(',')); ['start', 'fail', 'retry', 'hint', 'win', 'close', 'picker'].forEach(t => { if (ev.indexOf(t + ':') < 0) note('no ' + t + ' event'); });
  const cols = phone ? 4 : 3, cw = phone ? 250 : 455, ch = Math.round(cw * H / W);
  const cells = shots.map((bf, i) => '<figure><img src="data:image/jpeg;base64,' + bf.toString('base64') + '"><figcaption>' + (i + 1) + ' ' + ids[i] + '</figcaption></figure>').join('');
  const sp = await ctx.newPage(); await sp.setViewportSize({ width: cols * (cw + 8) + 8, height: Math.ceil(shots.length / cols) * (ch + 30) + 8 });
  await sp.setContent('<style>body{margin:4px;background:#222;display:flex;flex-wrap:wrap;font:14px sans-serif;color:#fff}figure{margin:4px;width:' + cw + 'px}img{width:100%;display:block}figcaption{padding:2px}</style>' + cells);
  await sp.screenshot({ path: path.join(PROOF, 'lessons-' + tag + '-sheet.jpg'), type: 'jpeg', quality: 72, fullPage: true });
  await ctx.close();
}
(async () => {
  const stop = budget(170000, 'gloamwar lessons test');
  const b = await PW.chromium.launch();
  for (const [W, H] of SIZES) { const n = probs.length, t0 = Date.now(); await run(b, W, H).catch(e => probs.push(W + 'x' + H + ': CRASH ' + e.message.split('\n')[0])); console.log((probs.length === n ? 'PASS ' : 'FAIL ') + W + 'x' + H + ' ' + ((Date.now() - t0) / 1000).toFixed(1) + 's'); }
  await b.close(); probs.forEach(x => console.log('  ' + x)); process.exit(probs.length ? 1 : 0);
})();
