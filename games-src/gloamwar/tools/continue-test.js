// Forced-Continue test (DESIGN-PASS.md): plays a chapter at REAL speed through the page, tapping only the lit primary, and counts
// per turn the taps that decide nothing: a screen whose only button is the primary and that does not move on by itself within 3 s.
// Gate: at most 4 such taps in every turn. node tools/continue-test.js <c01|c05|...> [W] [H]  -> JSON; exit 1 on a breach or stuck.
const path = require('path'), { chromium } = (() => { try { return require('playwright'); } catch (e) { return require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')); } })();
const which = process.argv[2] || 'c01', W = +(process.argv[3] || 402), H = +(process.argv[4] || 874), MAXT = +(process.env.MAXT || 99);
const url = process.env.URL || 'file://' + path.join(__dirname, '..', 'gloamwar.html');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE || '/opt/pw-browsers/chromium' });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url + '?fx=1'); await p.waitForTimeout(800);
  await p.evaluate(w => { try { localStorage.setItem('gw-played', '1'); } catch (e) { } CAMP.direct(w); }, which);
  const res = { which, size: W + 'x' + H, forced: {}, labels: {}, choices: 0, stuck: 0, result: null, errors: errs, maxForced: 0 };
  const look = () => p.evaluate(() => {
    const vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return false; const t = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); return !!t && (e === t || e.contains(t)); };
    const prim = [...document.querySelectorAll('[data-primary]')].filter(vis), sec = [...document.querySelectorAll('[data-secondary]')].filter(vis).filter(e => !e.classList.contains('rskip') && !e.classList.contains('pspeed'));
    const inGame = typeof G !== 'undefined' && G && !document.body.classList.contains('scr-on') && !document.querySelector('.gxc-screen.on, .gxc-overlay.on, .gwst');
    return { inGame, win: !!(G && G.win), turn: G ? G.turn : 0, prim: prim.length, sec: sec.length, sig: prim.map(e => e.textContent.trim().slice(0, 40)).join('|') + '#' + ((document.querySelector('#sdock .sq') || {}).textContent || '') + '#' + (G ? G.log.length : 0) };
  });
  let idle = 0;
  for (let guard = 0; guard < 3000; guard++) {
    let st = await look();
    if (st.win || st.turn > MAXT) { res.result = await p.evaluate(() => G.win ? { winner: G.win.side, why: G.win.why, turn: G.turn } : { turn: G.turn }); break; }
    if (!st.inGame) { const ok = await p.evaluate(() => { const bs = [...document.querySelectorAll('.gxc-btn.go, #resRow .btn')].filter(e => e.offsetParent); if (bs[0]) { bs[0].click(); return true; } return false; }); await p.waitForTimeout(500); if (!ok && ++idle > 60) { res.stuck++; break; } continue; }
    if (!st.prim) { await p.waitForTimeout(250); if (++idle > 400) { res.stuck++; res.stuckAt = st; break; } continue; }
    idle = 0;
    // does this screen move on by itself?
    const sig = st.sig; let moved = false;
    for (let i = 0; i < 12; i++) { await p.waitForTimeout(250); const s2 = await look(); if (s2.sig !== sig || s2.win) { moved = true; break; } }
    if (moved) continue;
    st = await look(); if (!st.prim) continue;
    if (st.sec === 0) { res.forced[st.turn] = (res.forced[st.turn] || 0) + 1; (res.labels[st.turn] = res.labels[st.turn] || []).push(st.sig.split('#').slice(0, 2).join(' / ')); } else res.choices++;
    const bh = await p.evaluateHandle(() => [...document.querySelectorAll('[data-primary]')].find(e => { const r = e.getBoundingClientRect(); if (!r.width) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === e || e.contains(t)); }) || null);
    const bb = bh.asElement(); if (!bb) continue; const box = await bb.boundingBox().catch(() => null); if (!box) continue;
    await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); await p.waitForTimeout(450);
  }
  res.maxForced = Math.max(0, ...Object.values(res.forced));
  console.log(JSON.stringify(res));
  await b.close();
  process.exit(res.stuck || errs.length || res.maxForced > 4 || !res.result ? 1 : 0);
})();
