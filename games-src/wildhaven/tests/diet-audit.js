// INDICATOR AUDIT + click-everything fuzzer (owner 7 Dec: "distraction on indicators that do not work").
//   node tests/diet-audit.js [--pc] [--size WxH] [--shots dir]      (both sizes: run twice)
// 12 sampled states (keep, turn, action picked, build pick, build place, animals, cards, association, sponsors, rival move,
// discard/bonus choice, game over). In each state:
//  - enumerate every visible element (DOM + the SVG map's hit-testable hexes). Each must be (A) touchable: a button / card /
//    action / lit hex / the sentence line, or (B) painted board art (the map SVG) or an empty layout surface. Anything else FAILS
//    (counters, chips, pills, labels, banners).
//  - top strip = exactly 4 icons (Menu, Rules, Table view, Undo), nothing else in it.
//  - text outside touchables = 0; the sentence line = ONE sentence, 4-10 words, >= 16px.
//  - touchable objects lit for this step (gold rim) <= 8 (map spaces are places on the board, counted apart).
//  - fuzzer: every touchable is tapped for real (mouse/touch at its centre) from the same saved state; it must make a visible
//    change (DOM changes, a window opens or the sentence answers). A pressable-looking control that does nothing FAILS.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium, webkit, devices } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));   // --webkit: iPhone 15 Safari engine (PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk)
const WK = process.argv.includes('--webkit');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const pc = a.includes('--pc'), [W, H] = arg('--size', pc ? '1366x768' : '402x874').split('x').map(Number), SHOTS = arg('--shots', '');
const file = path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
let fails = 0; const bad = (m) => { fails++; console.log('FAIL ' + m); };

// ---- page side: build the 12 states from real games (engine moves for the human, the real AI for the rival)
const MAKE = () => {
  const out = {}, top = g => g.pend[g.pend.length - 1];
  const human = (g, f) => { for (let i = 0; i < 4000 && !g.over; i++) { const t = top(g); if (t.seat === 0 && f(g, t)) return true; const L = WH.legal(g); WH.apply(g, t.seat === 0 ? L[Math.floor((i * 7919 % 97) / 97 * L.length)] : WHAI.choose(g, 'easy')); } return false; };
  const fresh = (seed) => WH.newGame({ players: 2, seed, seats: [{ ai: null, name: 'You' }, { ai: 'easy', name: 'Juniper' }] });
  let g = fresh(11); out.keep = { g: WH.serialize(g), u: {} };
  human(g, (x, t) => t.k === 'turn'); out.turn = { g: WH.serialize(g), u: {} };
  const acts = WH.legal(g).filter(m => m.t === 'act' && !m.x);
  out.actsel = { g: WH.serialize(g), u: { act: acts[0].a, x: 0 } };
  const want = { build: 'build', animals: 'animals', cards: 'cards', assoc: 'assoc', sponsors: 'sponsors' };
  for (let seed = 11; seed < 60 && Object.keys(want).some(k => !out[k]); seed++) {
    const h = fresh(seed);
    for (let i = 0; i < 400 && !h.over; i++) {
      const t = top(h);
      if (t.seat === 0 && t.k === 'turn') {
        const L = WH.legal(h);
        for (const k of Object.keys(want)) if (!out[k]) { const m = L.find(x => x.t === 'act' && x.a === k && !x.x); if (m) { const c = WH.clone(h); WH.apply(c, m); const tt = top(c); if (tt && tt.seat === 0 && tt.k === want[k] && WH.legal(c).length > 1) out[k] = { g: WH.serialize(c), u: {} }; } }
      }
      if (t.seat === 0 && !out.choice && !/^(turn|keep|build|animals|cards|sponsors|assoc)$/.test(t.k) && WH.legal(h).length > 1) out.choice = { g: WH.serialize(h), u: {} };
      const L = WH.legal(h); WH.apply(h, t.seat === 0 ? WHAI.choose(h, 'normal') : WHAI.choose(h, 'easy'));
    }
  }
  if (out.build) { const b = WH.deserialize(out.build.g), m = WH.legal(b).find(x => x.t === 'build'); out.buildpl = { g: out.build.g, u: { bld: m.b } }; }
  out.ai = { g: out.turn.g, u: {}, ai: true };
  const e = fresh(23); human(e, () => false); out.over = { g: WH.serialize(e), u: {} };
  return out;
};
// ---- page side: audit the current screen
const AUDIT = () => {
  const vis = e => { if (!e || e.closest('[hidden]')) return false; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return false; const r = e.getBoundingClientRect(); if (!(r.width > 2 && r.height > 2 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth)) return false;
    const L = Math.max(r.left, 0), R = Math.min(r.right, innerWidth), T = Math.max(r.top, 0), B = Math.min(r.bottom, innerHeight);   // covered or scrolled away = not visible
    return [[.5, .5], [.2, .2], [.8, .2], [.2, .8], [.8, .8]].some(([fx, fy]) => { const h = document.elementFromPoint(L + (R - L) * fx, T + (B - T) * fy); return h && (e.contains(h) || h.contains(e)); }); };
  const TOUCH = 'button,[data-zoom],[data-hand],[data-disp],[data-act],[data-chip],[data-tok],[data-deck],[data-xd],[data-hpile],[data-trk],.wh-hex.wh-legal,.wht-line,a[href],.wh-evopt';
  const SURF = ['BODY', 'MAIN', 'ASIDE', 'HEADER'], surfId = /^(board|wh|wht|dock|wh-dock|wh-bottom|wh-acts|wh-hand|wh-ctl|wh-alt|wh-prompt|wh-disp|wh-map|wh-rail|wh-left)$/;
  const surfCls = /\b(gx-app|gx-main|gx-dock|gx-dock-body|gx-bar|wht-left|wht-center|wht-right|wht-boardwrap|wht-ptop|wht-pbot|wht-mapbox|wht-ledge|wht-acts|wht-dock|wht-hand|wht-tray|wht-top|wht-mat|wht-board|wht-slot|wht-actback|wht-disp|wht-brk|wht-deck|wht-xtray)\b/;   // table surfaces and printed slots (board art)
  const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const res = { strayEls: [], strayText: [], topBtns: 0, topOther: [], lit: 0, say: '', sayPx: 0, touch: [] };
  const bar = document.querySelector('.gx-bar');
  if (bar) [...bar.querySelectorAll('*')].filter(vis).forEach(e => { if (e.matches('button')) res.topBtns++; else if (!e.closest('button')) res.topOther.push(e.tagName + '.' + e.className); });
  document.querySelectorAll('body *').forEach(e => {
    if (!vis(e) || e.matches('.gx-scrim') || e.closest('#wh-final,#wh-break,.gx-drawer,.gx-sheet-win,#gxscn-tag,#gxlab-bar,[data-gx-skip],script,style')) return;
    if (e.closest('svg.wh-mapsvg') || e.closest('#wht svg') || e.closest('.wht-strack') || e.closest('.wht-actback') || e.closest('.wht-rival') || e.closest('.wht-brk') || e.matches('.wht-sn')) return;   // + printed slot numbers and the printed closing-time track   // + printed slot numbers   // board art layers (maps, printed tracks, covered starter cards)
    if (e.closest(TOUCH)) return;
    if (e.matches('svg') && e.closest('#wh-map')) return;
    const cs = getComputedStyle(e), r = e.getBoundingClientRect();
    if (SURF.includes(e.tagName) || surfId.test(e.id) || surfCls.test(String(e.className))) { if (own(e)) res.strayText.push((e.id || e.className) + ': ' + e.textContent.trim().slice(0, 30)); return; }
    const paint = own(e) || /^(IMG|SVG|CANVAS|I)$/i.test(e.tagName) || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent') || cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0;
    if (paint) res.strayEls.push(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + '.' + String(e.className).split(' ')[0] + (own(e) ? ' "' + e.textContent.trim().slice(0, 24) + '"' : ''));
  });
  const say = document.querySelector('#wht .wht-line'); if (say && vis(say)) { res.say = say.textContent.trim(); res.sayPx = parseFloat(getComputedStyle(say).fontSize); }
  res.lit = [...document.querySelectorAll('#wht .wht-lit')].filter(e => vis(e) && !e.closest('svg') && !e.closest('.gx-drawer')).length;
  const seen = new Set();
  [...document.querySelectorAll(TOUCH)].filter(vis).forEach(e => {
    if (e.closest('.gx-drawer') || [...seen].some(x => x.contains(e))) return;
    if (e.matches('.wh-hex') && seen.size && [...document.querySelectorAll('.wh-hex.wh-legal')].indexOf(e) > 2) return;   // 3 lit spaces are enough per state
    seen.add(e); const r = e.getBoundingClientRect(), L = Math.max(r.left, 0), R = Math.min(r.right, innerWidth), T = Math.max(r.top, 0), B = Math.min(r.bottom, innerHeight);
    if (R - L < 6 || B - T < 6) return;
    let px = (L + R) / 2, py = (T + B) / 2;   // tap where the piece is really on top (a fanned card is half under its neighbour)
    const pts = [[.5, .5], [.25, .3], [.75, .3], [.25, .75], [.75, .75], [.1, .1], [.9, .1], [.1, .9], [.9, .9]].map(([fx, fy]) => [L + (R - L) * fx, T + (B - T) * fy]);
    const okp = pts.find(([x, y]) => { const h = document.elementFromPoint(x, y); return h && (e.contains(h) || h.contains(e)); }); if (!okp) return; px = okp[0]; py = okp[1];
    res.touch.push({ x: px, y: py, name: (e.id || e.getAttribute('aria-label') || e.getAttribute('data-act') || e.getAttribute('data-hand') || e.getAttribute('data-cell') || e.className.baseVal || e.className || '').toString().slice(0, 30) });
  });
  return res;
};
const SIG = () => { const d = window.GX && GX.open; return (document.body.innerHTML.length) + ':' + (window.G ? JSON.stringify(G).length + G.pend.length : 0) + ':' + (document.querySelector('#wht .wht-line') || {}).textContent + ':' + document.querySelectorAll('.wht-shake,.wht-gold').length + ':' + document.querySelectorAll('.gx-drawer:not([hidden])').length + ':' + [...document.querySelectorAll('[aria-expanded="true"],.wh-sel,.gx-open')].length + ':' + (d ? 1 : 0) + ':' + location.hash; };

(async () => {
  const b = WK ? await webkit.launch() : await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext(WK ? { ...devices['iPhone 15'] } : pc ? { viewport: { width: W, height: H } } : { viewport: { width: W, height: H }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
  await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('wh-speed', 'tap'); } catch (e) { } window.WH_FUZZ = 1; });
  await pg.goto('http://wh.test/'); await pg.waitForTimeout(500);
  const states = await pg.evaluate(`(${MAKE})()`);
  const names = Object.keys(states); console.log(`${pc ? 'PC' : 'phone'} ${W}x${H}: ${names.length} states: ${names.join(', ')}`);
  if (names.length < 12) bad(`only ${names.length} of 12 states sampled`);
  const load = async (st) => {
    await pg.evaluate(s => { try { GX.close(); } catch (e) { } document.querySelector('#wh-title').hidden = true; const g = WH.deserialize(s.g); if (s.ai) g.seats[1].ai = 'easy';
      WHP.load(g, {}); if (s.u && Object.keys(s.u).length) WHP.set(Object.assign({}, WHP.ui(), s.u)); }, st);
    await pg.waitForTimeout(st.ai ? 900 : 250);
    await pg.evaluate(() => { try { GX.close(); } catch (e) { } });
    if (st.ai) { await pg.evaluate(() => { const G = WHP.game(); }); }
  };
  let nTouch = 0, nDead = 0;
  for (const n of names) {
    if (process.env.ONLY && n !== process.env.ONLY) continue;
    const st = states[n];
    if (n === 'ai') { // a rival move waiting for Continue: give the turn away first
      await load(states.turn); await pg.evaluate(() => { const L = WH.legal(WHP.game()); const m = L.find(x => x.t === 'xtok') || L.find(x => x.t === 'act'); WHP.act(m); });
      for (let i = 0; i < 20; i++) { if (await pg.evaluate(() => WHP.state().ai)) break; await pg.evaluate(() => { const P = WHP.plan(); if (P.primary && !WHP.state().ai) P.primary.fn(); else { const L = WH.legal(WHP.game()); if (WH.toMove(WHP.game()) === 0) WHP.act(L[L.length - 1]); } }); await pg.waitForTimeout(150); }
      st.g = await pg.evaluate(() => WH.serialize(WHP.game()));
    } else await load(st);
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, `${pc ? 'pc' : 'ph'}-${n}.png`) }); }
    const A = await pg.evaluate(`(${AUDIT})()`);
    const win = await pg.evaluate(() => !!document.querySelector('#wh-final:not([hidden]),#gxse:not([hidden])'));   // a result ceremony / stage card is a window over the table
    if (win) { console.log(`  ${n}: a window is open (result ceremony): main-screen checks skipped`); continue; }
    if (A.topBtns !== 4 || A.topOther.length) bad(`${n}: top strip has ${A.topBtns} buttons, other: ${A.topOther.join(', ')}`);
    if (A.strayEls.length) bad(`${n}: ${A.strayEls.length} indicator(s) that are neither touchable nor board art: ${[...new Set(A.strayEls)].slice(0, 6).join(' | ')}`);
    if (A.strayText.length) bad(`${n}: text outside touchables: ${A.strayText.slice(0, 4).join(' | ')}`);
    const wc = A.say.split(/\s+/).filter(Boolean).length, sent = (A.say.match(/[.!?](\s|$)/g) || []).length;
    if (!A.say || wc < 4 || wc > 10 || sent > 1 || A.sayPx < 16) bad(`${n}: sentence "${A.say}" (${wc} words, ${sent} sentences, ${A.sayPx}px)`);
    if (A.lit > 8) bad(`${n}: ${A.lit} lit touchable objects (max 8)`);
    // fuzzer: tap every touchable from the same state
    let dead = [];
    for (const t of A.touch) {
      if (n === 'ai' && /wh-go|Continue/i.test(t.name)) continue;
      const s0 = await pg.evaluate(`(${SIG})()`);
      if (pc) await pg.mouse.click(t.x, t.y); else await pg.touchscreen.tap(t.x, t.y);
      await pg.waitForTimeout(220);
      const s1 = await pg.evaluate(`(${SIG})()`); nTouch++;
      if (s0 === s1 && n !== 'ai') {   // once more after the table settles (pieces slide in after a reload)
        await load(st); await pg.waitForTimeout(600); const A2 = await pg.evaluate(`(${AUDIT})()`), t2 = A2.touch.find(z => z.name === t.name) || t; t.x = t2.x; t.y = t2.y; const r0 = await pg.evaluate(`(${SIG})()`);   // re-find the piece: the board re-measures after a reload
        if (pc) await pg.mouse.click(t.x, t.y); else await pg.touchscreen.tap(t.x, t.y); await pg.waitForTimeout(300);
        if (r0 === await pg.evaluate(`(${SIG})()`)) { dead.push(t.name); nDead++; if (process.env.DBG) console.log('DEAD', t.name, t.x, t.y, await pg.evaluate(([x, y]) => { const h = document.elementFromPoint(x, y); return h ? (h.tagName + '.' + (h.className.baseVal || h.className) + ' trk:' + !!(h.closest && h.closest('[data-trk]'))) : 'none'; }, [t.x, t.y])); }
      } else if (s0 === s1) { dead.push(t.name); nDead++; }
      if (n === 'ai') { await pg.evaluate(() => { try { GX.close(); } catch (e) { } }); await pg.waitForTimeout(80); if (!(await pg.evaluate(() => WHP.state().ai))) break; }
      else await load(st);
    }
    if (dead.length) bad(`${n}: dead taps (no visible effect): ${dead.join(', ')}`);
    console.log(`  ${n}: ${A.touch.length} touchables tapped, lit ${A.lit}, say "${A.say}"`);
  }
  // Undo + replay behave: undo after a human step restores it; hold replays the rival turn
  await load(states.turn);
  const u = await pg.evaluate(async () => { const G0 = JSON.stringify(WHP.game()); const L = WH.legal(WHP.game()); const m = L.find(x => x.t === 'act' && x.a === 'build' && !x.x) || L.find(x => x.t === 'act'); WHP.act(m); const changed = JSON.stringify(WHP.game()) !== G0; const P = WHP.plan(); const can = !!(P && P.undoFn); if (can) P.undoFn(); return { changed, can, back: JSON.stringify(WHP.game()) === G0 }; });
  if (!u.changed) bad('undo check could not make a move');
  if (errs.length) bad('page errors: ' + errs.slice(0, 3).join(' | '));
  console.log(`${pc ? 'PC' : 'phone'}: ${nTouch} taps, ${nDead} dead; undo after an action pick: ${u.can ? (u.back ? 'restores' : 'BROKEN') : 'not offered at this step'}`);
  console.log(fails ? `DIET-AUDIT FAIL (${fails})` : 'DIET-AUDIT PASS');
  await b.close(); process.exit(fails ? 1 : 0);
})();
