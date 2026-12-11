// RESIZE CHECK (owner 11 Dec: "on PC text spills out of its boxes; when the window is minimised/maximised or resized the layout does
// not re-adjust"). Loads the game, plays to a busy board, then resizes LIVE (no reload) through
//   1280x720 -> 800x600 -> 1920x1080 -> 390x844 -> 1280x720, plus a maximise/restore (1366x768 <-> 1920x1080) and a
//   devicePixelRatio change (Chromium: CDP), firing resize / visualViewport resize / orientationchange as a browser does.
// in six states (--states turn,choice,title,quick,rules,result): your turn, a decision tray open, the title, the Quick game window,
// the Rules book at 'Game end and score', the end-of-game result card. After EACH step:
//   text    : every visible text in the game lies inside its box: element scrollWidth/Height <= client size (+1) where it clips,
//             no ellipsis cut, and every text node's line boxes lie inside the nearest visible box that holds it
//   overlap : no two text boxes in the game overlap (leaf elements with their own text)
//   live    : the board, sentence and action row land where a fresh load at that size puts them (within 3 px): re-measured live
//   node tests/resize-check.js [--webkit] [--shots dir]
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium, webkit, devices } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const WK = a.includes('--webkit'), SHOTS = arg('--shots', ''), STATES = arg('--states', 'turn,choice,title,quick,rules,result').split(',');
const file = path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };
const STEPS = [[1280, 720], [800, 600], [1920, 1080], [390, 844], [1280, 720], ['max', 1366, 768], ['dpr', 1366, 768], [1366, 768]];

// page side: text inside its box, no overlapping text boxes
const AUDIT = (sel) => {
  const out = [], vis = e => { const s = getComputedStyle(e); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0.05; };
  const root = document.querySelector(sel || '#wht') || document.body;
  const scope = [root, ...(sel ? [] : document.querySelectorAll('.gx-sheet, .gxc, #gxse, .wht-pop, [role=dialog]'))].filter(e => e && e.getBoundingClientRect().width > 0);
  const seen = new Set(), leaves = [];
  const clipBox = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (/(hidden|clip|auto|scroll)/.test(s.overflowX + s.overflowY)) return e; } return null; };
  const name = e => (e.className && String(e.className.baseVal != null ? e.className.baseVal : e.className).split(' ')[0]) || e.tagName.toLowerCase();
  scope.forEach(sc => {
    const tw = document.createTreeWalker(sc, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      const t = n.nodeValue.trim(); if (!t) continue;
      const el = n.parentElement; if (!el || seen.has(n) || el.closest('svg, script, style, [aria-hidden=true] .sr, .sr-only')) continue; seen.add(n);
      let ok = true; for (let e = el; e && e !== document.body; e = e.parentElement) if (!vis(e)) { ok = false; break; } if (!ok) continue;
      const dt = el.closest('details'); if (dt && !dt.open && !el.closest('summary')) continue;   // a closed <details> hides its content
      const r = document.createRange(); r.selectNodeContents(n); const rs = [...r.getClientRects()].filter(q => q.width > 0.5 && q.height > 0.5); if (!rs.length) continue;
      const E = el.getBoundingClientRect(); if (E.width < 1 || E.height < 1) continue;
      // 1. the element that shows the text: its own content box must not overflow where it clips / ellipsizes
      const s = getComputedStyle(el);
      if (s.textOverflow === 'ellipsis' && el.scrollWidth > el.clientWidth + 1) out.push(`ellipsis cut: ${name(el)} "${t.slice(0, 30)}"`);
      // 2. the text's line boxes inside the element box (block-level holder) and inside the nearest clipping ancestor
      let holder = el; while (holder && getComputedStyle(holder).display === 'inline' && holder.parentElement) holder = holder.parentElement;
      const H = holder.getBoundingClientRect(), C = clipBox(holder), CR = C && C.getBoundingClientRect();
      const tol = 1.5;
      for (const q of rs) {
        if (q.left < H.left - tol || q.right > H.right + tol || q.top < H.top - tol || q.bottom > H.bottom + tol) { out.push(`spills its box: ${name(holder)} "${t.slice(0, 30)}" text ${q.left.toFixed(0)}-${q.right.toFixed(0)},${q.top.toFixed(0)}-${q.bottom.toFixed(0)} box ${H.left.toFixed(0)}-${H.right.toFixed(0)},${H.top.toFixed(0)}-${H.bottom.toFixed(0)}`); break; }
        if (CR && C !== holder && (C.scrollWidth <= C.clientWidth + 1 && C.scrollHeight <= C.clientHeight + 1) && (q.left < CR.left - tol || q.right > CR.right + tol || q.top < CR.top - tol || q.bottom > CR.bottom + tol)) { out.push(`cut by ${name(C)}: "${t.slice(0, 30)}"`); break; }
        if (q.right < 0 || q.left > innerWidth || q.bottom < 0 || q.top > innerHeight) { if (!(CR && /(auto|scroll)/.test(getComputedStyle(C).overflowX + getComputedStyle(C).overflowY))) { out.push(`off screen: "${t.slice(0, 30)}"`); break; } }
      }
      // overlap is judged on what can be seen: a line covered by another layer (a sticky header over scrolled text, a dialog) is hidden, not overlapping
      const seenRs = rs.filter(q => { const hit = document.elementFromPoint((q.left + q.right) / 2, (q.top + q.bottom) / 2); return hit && (hit === holder || holder.contains(hit) || hit.contains(holder)); });
      if (seenRs.length) leaves.push([name(holder) + ' "' + t.slice(0, 20) + '"', seenRs, holder]);
    }
  });
  // 3. no two pieces of text overlap (different holders, neither inside the other)
  for (let i = 0; i < leaves.length && out.length < 40; i++) for (let j = i + 1; j < leaves.length; j++) {
    const [na, ra, ha] = leaves[i], [nb, rb, hb] = leaves[j]; if (ha === hb || ha.contains(hb) || hb.contains(ha)) continue;
    const hit = ra.some(p => rb.some(q => Math.min(p.right, q.right) - Math.max(p.left, q.left) > 2 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 2));
    if (hit) out.push(`text overlap: ${na} / ${nb}`);
  }
  return [...new Set(out)];
};
const GEOM = (sel) => { const g = {}; (sel ? [['title', sel]] : [['board', '#wht .wht-board'], ['line', '#wht .wht-line'], ['acts', '#wht .wht-acts']]).forEach(([k, s]) => { const e = document.querySelector(s); if (e) { const r = e.getBoundingClientRect(); g[k] = [r.left, r.top, r.width, r.height].map(v => Math.round(v)); } }); return g; };

const settled = async (pg, sel) => { let prev = '', g; for (let i = 0; i < 20; i++) { g = await pg.evaluate(`(${GEOM})(${sel})`); const busy = await pg.evaluate(() => document.getAnimations().some(an => an.playState === 'running' && an.effect && an.effect.getTiming().iterations !== Infinity)); const k = JSON.stringify(g); if (k === prev && !busy && i > 1) return g; prev = k; await pg.waitForTimeout(200); } return g; };   // windows slide/scale in: measure once still
(async () => {
  const b = WK ? await webkit.launch() : await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const mk = async (w, h, state) => {
    const ctx = await b.newContext(WK ? { ...devices['iPhone 15'], viewport: { width: w, height: h } } : { viewport: { width: w, height: h } });
    const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
    await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('wh-speed', 'instant'); localStorage.setItem('wh-mute', '1'); localStorage.setItem('wh-words-seen', '{"all":1}'); } catch (e) { } });
    await pg.goto('http://wh.test/'); await pg.waitForTimeout(700);
    if (state === 'title') { await pg.waitForTimeout(400); return { ctx, pg, errs }; }
    if (state === 'quick') { await pg.click('#wh-quick'); await pg.waitForTimeout(600); return { ctx, pg, errs }; }
    if (state === 'rules') { await pg.evaluate(() => WHW.page('Game end')); await pg.waitForTimeout(600); return { ctx, pg, errs }; }
    if (state === 'result') { await pg.evaluate(() => { try { GX.close(); } catch (e) { } document.querySelector('#wh-title').hidden = true;
      const G = WH.newGame({ players: 2, seed: 77, seats: [{ ai: null, name: 'You' }, { ai: 'normal', name: 'Juniper' }] });
      let n = 0; while (!G.over && n < 5000) { WH.apply(G, WHAI.choose(G, 'normal')); n++; } WHP.load(G, {}); }); await pg.waitForTimeout(1500);
      await pg.evaluate(() => document.querySelectorAll('.wh-result details').forEach(d => { d.open = true; })); await pg.waitForTimeout(300); return { ctx, pg, errs }; }   // the score table too
    // the same busy board every time: a seeded game, both sides play 14 moves each
    await pg.evaluate(() => { try { GX.close(); } catch (e) { } document.querySelector('#wh-title').hidden = true;
      const G = WH.newGame({ players: 2, seed: 77, seats: [{ ai: null, name: 'You' }, { ai: 'normal', name: 'Juniper' }] });
      let n = 0; while (!G.over && n < 60 && !(G.pend[G.pend.length - 1].k === 'turn' && G.pend[G.pend.length - 1].seat === 0 && n > 40)) { WH.apply(G, WHAI.choose(G, 'normal')); n++; }
      WHP.load(G, {}); });
    await pg.waitForTimeout(900);
    if (state === 'choice') await pg.evaluate(() => { const G = WHP.game(), L = WH.legal(G), m = L.find(x => x.t === 'act' && x.a === 'assoc') || L.find(x => x.t === 'act' && x.a === 'cards') || L[0]; WHP.act(m); });
    await pg.waitForTimeout(500);
    return { ctx, pg, errs };
  };
  for (const state of STATES) {
    const { ctx, pg, errs } = await mk(1280, 720, state);
    const cdp = WK ? null : await ctx.newCDPSession(pg);
    const fresh = {}; let over = false;
    for (const st of STEPS) {
      let W, H, label, dpr = 1;
      if (st[0] === 'max') { [, W, H] = st; label = state + ' maximise/restore';
        await pg.setViewportSize({ width: 1920, height: 1080 }); await pg.waitForTimeout(60); await pg.setViewportSize({ width: W, height: H }); }
      else if (st[0] === 'dpr') { [, W, H] = st; label = state + ' devicePixelRatio 1 -> 2'; dpr = 2;
        if (cdp) { await cdp.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: false }); over = true; } else await pg.setViewportSize({ width: W, height: H }); }
      else { [W, H] = st; label = state + ' ' + W + 'x' + H; if (over) { await cdp.send('Emulation.clearDeviceMetricsOverride'); over = false; await pg.setViewportSize({ width: W + 1, height: H }); } await pg.setViewportSize({ width: W, height: H }); }
      await pg.evaluate(() => { try { window.dispatchEvent(new Event('resize')); window.visualViewport && visualViewport.dispatchEvent(new Event('resize')); window.dispatchEvent(new Event('orientationchange')); } catch (e) { } });
      await pg.waitForTimeout(700);
      const sel = { title: '#wh-title', quick: '.gx-drawer.on', rules: '.gx-drawer.on', result: '.wh-result' }[state] ? JSON.stringify({ title: '#wh-title', quick: '.gx-drawer.on', rules: '.gx-drawer.on', result: '.wh-result' }[state]) : '', g = await settled(pg, sel), v = await pg.evaluate(`(${AUDIT})(${sel})`);
      if (v.length) { bad(`${label}: ${v.length} text issues`); v.slice(0, 6).forEach(x => console.log('   ' + x)); }
      // live = fresh: the same size loaded from scratch lays out the same
      const key = state + W + 'x' + H; if (!fresh[key]) { const f = await mk(W, H, state); fresh[key] = await settled(f.pg, sel); await f.ctx.close(); }
      const diff = Object.keys(fresh[key]).filter(k => !g[k] || g[k].some((x, i) => Math.abs(x - fresh[key][k][i]) > 3));
      if (diff.length) bad(`${label}: not re-measured live: ${diff.map(k => k + ' live ' + (g[k] || '-') + ' fresh ' + fresh[key][k]).join('; ')}`);
      if (!v.length && !diff.length) console.log(`ok ${label}: text inside its boxes, layout = fresh load`);
      if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, `${WK ? 'wk' : 'pc'}-${label.replace(/[^\w]+/g, '_')}.png`) }); }
    }
    if (errs.length) bad(state + ': page errors: ' + [...new Set(errs)].slice(0, 3).join(' | '));
    await ctx.close();
  }
  console.log((WK ? 'webkit' : 'chromium') + ' ' + (fails ? `RESIZE-CHECK FAIL (${fails})` : 'RESIZE-CHECK PASS'));
  await b.close(); process.exit(fails ? 1 : 0);
})();
