// COMPOSITION CHECK (owner 8 Dec: "animals shake around and out of the grid; asymmetrical, unorganised, like a spreadsheet").
//   node tests/comp-check.js [--pc] [--size WxH] [--sat 59 --sab 34] [--only contain,align,size]
// contain: with motion forced on (?fx=1), 60 frames per state (every 50 ms): every animal element's box lies inside its cell
//          polygon's box (100%); no animal carries a rotation or a translate > 2 px.
// align:   ALIGNMENT AUDIT on the same states: rows (board, sentence, action cards, hand, bottom row, market) share the page
//          margins and the centre axis, vertical gaps in {8,16,24}, no overlaps, nothing outside the screen; action cards = 5 equal
//          slots; the two printed tracks start and end on the same x; the zoo plan is centred in the board with equal margins.
// size:    the board is >= 60% of the screen; a zoo cell is >= 44 px (phone) on its short side.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium, webkit, devices } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
// --webkit: the iPhone Safari engine (iPhone 15 profile; needs PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk with webkit installed, see scripts/webkit-shot.js)
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const pc = a.includes('--pc'), [W, H] = arg('--size', pc ? '1366x768' : '402x874').split('x').map(Number), SAT = +arg('--sat', 0), SAB = +arg('--sab', 0);
const ONLY = arg('--only', 'contain,align,size').split(','), SHOTS = arg('--shots', ''), WK = a.includes('--webkit'), STATES = arg('--states', '');
const file = path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
let fails = 0; const bad = (m) => { fails++; console.log('FAIL ' + m); };
// the 12 sampled states of the indicator audit (same builder), plus a late game with full pens
const dsrc = fs.readFileSync(path.join(__dirname, 'diet-audit.js'), 'utf8');
const MAKE0 = dsrc.slice(dsrc.indexOf('const MAKE = () => {') + 'const MAKE = '.length, dsrc.indexOf('// ---- page side: audit the current screen')).trim().replace(/;$/, '');
const LATE = () => {
  const top = g => g.pend[g.pend.length - 1], out = {};
  for (const seed of [31, 47, 5]) {
    const g = WH.newGame({ players: 2, seed, seats: [{ ai: null, name: 'You' }, { ai: 'easy', name: 'Juniper' }] });
    for (let i = 0; i < 3000 && !g.over; i++) {
      const t = top(g); WH.apply(g, WHAI.choose(g, t.seat === 0 ? 'normal' : 'easy'));
      const p = g.pl[0], t2 = top(g);
      if (t2 && t2.seat === 0 && t2.k === 'turn' && p.zoo.length >= 4 && p.bld.some(b => b.cells.length >= 3 && (b.an || []).length)) { out['late' + seed] = { g: WH.serialize(g), u: {} }; break; }
    }
  }
  return out;
};
const ALIGN = (M) => {
  const vis = e => { if (!e || e.hidden || e.closest('[hidden]')) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; };
  const R = e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width, h: r.height }; };
  const uni = l => l.reduce((u, x) => u ? { l: Math.min(u.l, x.l), r: Math.max(u.r, x.r), t: Math.min(u.t, x.t), b: Math.max(u.b, x.b) } : x, null);
  const out = { v: [], rows: [] }, ax = innerWidth / 2, bar = document.querySelector('.gx-bar'), barB = bar ? bar.getBoundingClientRect().bottom : 0;
  const sab = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab')) || 0;
  const ph = document.querySelector('#wht').classList.contains('wht-ph');
  const q = s => [...document.querySelectorAll(s)].filter(vis);
  const near = (x, y, tol) => Math.abs(x - y) <= (tol || 1.5);
  if (ph) {
    const rows = [];
    const add = (name, el, full, centred) => { if (!el) return; const r = el.l != null ? el : R(el); r.name = name; r.full = full; r.centred = centred; rows.push(r); };
    add('board', q('#wht .wht-center > .wht-big')[0], true);
    add('sentence', q('#wht .wht-line')[0], true);
    add('market', q('#wht .wht-top')[0], true);
    add('action cards', q('#wht .wht-dock .wht-acts')[0], true);
    add('hand', q('#wht .wht-dock .wht-hand')[0], true);
    const bot = q('#wht .wht-dock > .wht-tray, #wht .wht-dock > .wht-hpile, #wht .wht-dock > .wht-purse').map(R); if (bot.length) add('bottom row', uni(bot), false, true);
    for (let i = 0; i < bot.length; i++) for (let j = i + 1; j < bot.length; j++) { const x = bot[i], y = bot[j]; if (x.l < y.r - 1 && y.l < x.r - 1 && x.t < y.b - 1 && y.t < x.b - 1) out.v.push('bottom row pieces overlap each other'); }   // WebKit 10 Dec: the coin stack sat on the X-token
    rows.sort((x, y) => x.t - y.t);
    rows.forEach(r => {
      if (r.full && !(near(r.l, M) && near(r.r, innerWidth - M))) out.v.push(`${r.name}: edges ${r.l.toFixed(1)}..${r.r.toFixed(1)}, grid margins ${M}..${innerWidth - M}`);
      if (r.centred && !near((r.l + r.r) / 2, ax, 2)) out.v.push(`${r.name}: centre ${((r.l + r.r) / 2).toFixed(1)} off the axis ${ax}`);
      if (r.l < -0.5 || r.r > innerWidth + .5 || r.t < barB - .5 || r.b > innerHeight - sab + .5) out.v.push(`${r.name}: clipped (${r.l.toFixed(0)},${r.t.toFixed(0)},${r.r.toFixed(0)},${r.b.toFixed(0)})`);
    });
    for (let i = 1; i < rows.length; i++) { const gap = rows[i].t - rows[i - 1].b; if (gap < -0.5) out.v.push(`${rows[i - 1].name} overlaps ${rows[i].name} by ${(-gap).toFixed(1)}px`); else if (![8, 16, 24].some(g => near(gap, g, 1.2))) out.v.push(`gap ${rows[i - 1].name} -> ${rows[i].name} = ${gap.toFixed(1)}px (not 8/16/24)`); }
    out.rows = rows.map(r => `${r.name} ${r.l.toFixed(0)}-${r.r.toFixed(0)} y${r.t.toFixed(0)}-${r.b.toFixed(0)}`);
  } else {
    const L = q('#wht .wht-left')[0], C = q('#wht .wht-center')[0], Rt = q('#wht .wht-right')[0];
    if (L && C && Rt) {
      const l = R(L), c = R(C), r = R(Rt);
      if (!near(l.l, M, 2)) out.v.push(`left column starts at ${l.l.toFixed(1)} (margin ${M})`);
      if (!near(r.r, innerWidth - M, 2)) out.v.push(`right column ends at ${r.r.toFixed(1)} (margin ${innerWidth - M})`);
      if (!near(l.w, r.w, 2)) out.v.push(`side columns differ: ${l.w.toFixed(0)} vs ${r.w.toFixed(0)}`);
      if (!near((c.l + c.r) / 2, ax, 2)) out.v.push(`centre column off the axis: ${((c.l + c.r) / 2).toFixed(1)}`);
      [[l, c], [c, r]].forEach(([x, y]) => { const gap = y.l - x.r; if (![8, 16, 24].some(g => near(gap, g, 1.2))) out.v.push(`column gap ${gap.toFixed(1)} (not 8/16/24)`); });
      const big = q('#wht .wht-center > .wht-big')[0], acts = q('#wht .wht-center .wht-acts')[0];
      if (big && acts) { const bb = R(big), aa = R(acts); if (!near((aa.l + aa.r) / 2, (bb.l + bb.r) / 2, 2)) out.v.push('action row not centred on the board'); }
      [l, c, r].forEach((x, i) => { if (x.t < barB - .5 || x.b > innerHeight - sab + .5) out.v.push(`column ${i} clipped`); });
      out.rows = [`left ${l.l.toFixed(0)}-${l.r.toFixed(0)}`, `centre ${c.l.toFixed(0)}-${c.r.toFixed(0)}`, `right ${r.l.toFixed(0)}-${r.r.toFixed(0)}`];
    }
  }
  // inside the board: the action slots, the two tracks, the plan centred
  const big = q('#wht .wht-center > .wht-big')[0];
  if (big) {
    const slots = q('#wht .wht-acts .wht-slot').filter(s => !s.closest('.wht-left')).map(R);
    if (slots.length === 5) { const ws = slots.map(s => s.w), gs = slots.slice(1).map((s, i) => s.l - slots[i].r); if (Math.max(...ws) - Math.min(...ws) > 1.5) out.v.push(`action slots unequal: ${ws.map(x => x.toFixed(0)).join('/')}`); if (Math.max(...gs) - Math.min(...gs) > 1.5) out.v.push(`action slot gaps unequal: ${gs.map(x => x.toFixed(0)).join('/')}`); }
    const tr = [...big.querySelectorAll('.wht-stcells')].filter(vis).map(R);
    if (tr.length === 2 && !(near(tr[0].l, tr[1].l) && near(tr[0].r, tr[1].r))) out.v.push(`tracks not aligned: ${tr[0].l.toFixed(0)}-${tr[0].r.toFixed(0)} vs ${tr[1].l.toFixed(0)}-${tr[1].r.toFixed(0)}`);
    const svg = big.querySelector('.wh-mapsvg'), box = big.querySelector('.wht-mapbox');
    if (svg && box) { const g = svg.querySelector('.wht-grounds'), gr = g ? R(g) : null, bx = R(big); if (gr && !near(gr.l - bx.l, bx.r - gr.r, 2)) out.v.push(`zoo plan not centred in the board: margins ${(gr.l - bx.l).toFixed(1)} / ${(bx.r - gr.r).toFixed(1)}`); }
  }
  return out;
};
const SIZE = () => {
  const big = document.querySelector('#wht .wht-center > .wht-big'), out = {};
  const st = getComputedStyle(document.documentElement), ins = (parseFloat(st.getPropertyValue('--sat')) || 0) + (parseFloat(st.getPropertyValue('--sab')) || 0);   // the notch and home bar are not screen for content
  if (big) { const r = big.getBoundingClientRect(); out.share = r.width * r.height / (innerWidth * (innerHeight - ins)); }
  const hs = [...document.querySelectorAll('#wht .wht-center > .wht-big .wh-hex .wh-hit')].map(h => h.getBoundingClientRect()).filter(r => r.width > 2);
  out.cell = hs.length ? Math.min(...hs.map(r => Math.min(r.width, r.height))) : 0;
  return out;
};
const CONTAIN = () => {
  const out = { n: 0, bad: [] };
  document.querySelectorAll('#wht .wh-mapsvg').forEach(svg => {
    svg.querySelectorAll('.wh-acell').forEach(c => {
      const an = c.querySelector('.wh-animal'), k = c.getAttribute('data-cell'); if (!an || !k) return;
      const cell = svg.querySelector('.wh-hex[data-cell="' + k + '"] .wh-ground'); if (!cell) { out.bad.push(k + ': no cell'); return; }
      const A = an.getBoundingClientRect(), C = cell.getBoundingClientRect(); out.n++;
      if (A.width < 1) return;
      const tol = 0.75;
      if (A.left < C.left - tol || A.right > C.right + tol || A.top < C.top - tol || A.bottom > C.bottom + tol) out.bad.push(`${an.getAttribute('data-an')}@${k}: animal ${A.left.toFixed(1)},${A.top.toFixed(1)},${A.right.toFixed(1)},${A.bottom.toFixed(1)} cell ${C.left.toFixed(1)},${C.top.toFixed(1)},${C.right.toFixed(1)},${C.bottom.toFixed(1)}`);
      const m = new DOMMatrix(getComputedStyle(an).transform === 'none' ? undefined : getComputedStyle(an).transform);
      if (Math.abs(m.b) > 0.001 || Math.abs(m.c) > 0.001) out.bad.push(`${an.getAttribute('data-an')}: rotates`);
      if (Math.abs(m.e) > 2 || Math.abs(m.f) > 2) out.bad.push(`${an.getAttribute('data-an')}: moves ${m.e.toFixed(1)},${m.f.toFixed(1)}px`);
    });
  });
  return out;
};
(async () => {
  const b = WK ? await webkit.launch() : await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext(WK ? { ...devices['iPhone 15'] } : pc ? { viewport: { width: W, height: H } } : { viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('wh-speed', 'tap'); localStorage.setItem('wh-fx', '1'); } catch (e) { } });
  if (SAT || SAB) { const cdp = await ctx.newCDPSession(pg); try { await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: SAT, bottom: SAB, left: 0, right: 0 } }); } catch (e) { } await pg.addInitScript(([t, bb]) => { document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.setProperty('--sat', t + 'px'); document.documentElement.style.setProperty('--sab', bb + 'px'); }); }, [SAT, SAB]); }
  await pg.goto('http://wh.test/?fx=1'); await pg.waitForTimeout(500);
  const states = Object.assign(await pg.evaluate(`(${MAKE0})()`), await pg.evaluate(`(${LATE})()`));
  delete states.ai;   // the rival's turn is checked by tests/shot-check.js (moving camera)
  if (STATES) Object.keys(states).forEach(k => { if (!STATES.split(',').includes(k)) delete states[k]; });
  const names = Object.keys(states); console.log(`${WK ? 'WEBKIT iPhone 15 ' : ''}${pc ? 'PC' : 'phone'} ${W}x${H}${SAT ? ' insets ' + SAT + '/' + SAB : ''}: ${names.length} states: ${names.join(', ')}`);
  const M = pc ? 16 : 8;
  let nAnim = 0, nFrames = 0, minCell = 1e9, minShare = 1e9, boardAt = null;
  for (const n of names) {
    const st = states[n];
    await pg.evaluate(s => { try { GX.close(); } catch (e) { } document.querySelector('#wh-title').hidden = true; const g = WH.deserialize(s.g); WHP.load(g, {}); if (s.u && Object.keys(s.u).length) WHP.set(Object.assign({}, WHP.ui(), s.u)); }, st);
    await pg.waitForTimeout(700);
    await pg.evaluate(() => { try { GX.close(); } catch (e) { } });
    const win = await pg.evaluate(() => !!document.querySelector('#wh-final:not([hidden]),#gxse:not([hidden])'));
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, `${pc ? 'pc' : 'ph' + W}-${n}.png`) }); }
    if (ONLY.includes('contain')) {
      for (let f = 0; f < 60; f++) { const C = await pg.evaluate(`(${CONTAIN})()`); nFrames++; nAnim += C.n; if (C.bad.length) { bad(`${n} frame ${f}: ${C.bad.slice(0, 3).join(' | ')}`); break; } await pg.waitForTimeout(50); }
    }
    if (win) { console.log(`  ${n}: result window open, layout checks skipped`); continue; }
    if (ONLY.includes('align') && !pc) { const br = await pg.evaluate(() => { const b = document.querySelector('#wht .wht-center > .wht-big'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round).join(','); });   // review 8: the board never moves between steps
      if (br) { if (boardAt == null) boardAt = br; else if (br !== boardAt) bad(`${n}: the board moved (${boardAt} -> ${br})`); } }
    if (ONLY.includes('align')) { const A = await pg.evaluate(`(${ALIGN})(${M})`); if (A.v.length) bad(`${n}: ${A.v.join(' | ')}`); else console.log(`  ${n}: aligned (${A.rows.join('; ')})`); }
    if (ONLY.includes('size')) { const S = await pg.evaluate(`(${SIZE})()`); if (S.share != null) minShare = Math.min(minShare, S.share); if (S.cell) minCell = Math.min(minCell, S.cell); }
  }
  if (ONLY.includes('contain')) console.log(`containment: ${nFrames} frames, ${nAnim} animal samples`);
  if (ONLY.includes('size')) { console.log(`board share min ${(minShare * 100).toFixed(0)}%, smallest cell ${minCell.toFixed(1)}px`); const gate = !WK && (pc || H >= 800);   // WebKit runs the iPhone 15 Safari view (393x659): reported   // a 375x667 phone cannot hold the whole 7x9 plan at 44 px cells next to a usable dock: measured and reported, not gated
    if (!gate) console.log('  (small phone: size reported, not gated)'); else { if (minShare < 0.6) bad(`board ${(minShare * 100).toFixed(0)}% of the screen (< 60%)`); if (!pc && minCell < 44) bad(`cell ${minCell.toFixed(1)}px (< 44)`); } }
  if (errs.length) bad('page errors: ' + errs.slice(0, 3).join(' | '));
  console.log(fails ? `COMP-CHECK FAIL (${fails})` : 'COMP-CHECK PASS');
  await b.close(); process.exit(fails ? 1 : 0);
})();
