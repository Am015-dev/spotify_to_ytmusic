// Blind tester: plays Gloamwar through the real page tapping ONLY the single lit primary button ([data-primary]).
// At every in-game screen it asserts: exactly one visible primary, at most 6 visible interactive elements (on top, in the viewport).
// It counts real choices (screens with 2+ options) per turn. node tools/blind-test.js <c01|c05|quick> [W] [H] [D|G]
// BEATS=1: start the chapter through the campaign (story beat cards and briefing first; res.story counts story taps).
// -> JSON line; exit 1 if stuck, a page error, a screen without exactly one primary, or more than 6 interactive elements.
const path = require('path'), { chromium } = (() => { try { return require('playwright'); } catch (e) { return require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')); } })();
const BEATS = !!process.env.BEATS, which = process.argv[2] || 'c01', W = +(process.argv[3] || 402), H = +(process.argv[4] || 874), SIDE = process.argv[5] || 'D';
const url = process.env.URL || 'file://' + path.join(__dirname, '..', 'gloamwar.html'), SHOTS = process.env.SHOTS;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE || '/opt/pw-browsers/chromium' });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url + '?fast=1'); await p.waitForTimeout(600);
  await p.evaluate(([w, s, b]) => { try { localStorage.setItem('gw-played', '1'); } catch (e) { } if (w === 'quick') { UI.side = s; startGame({ side: s, level: 'easy', seed: 7 }); } else if (b) { var ch = {}; for (var c of CAMPAIGN.chapters) { if (c.id === w) break; ch[c.id] = { beaten: true, stars: 1, tries: 1, losses: 0 }; } localStorage.setItem('gns-campaign-gloamwar', JSON.stringify({ v: 1, ch: ch, unlocked: [], last: null })); localStorage.setItem('gw-story-v1', JSON.stringify({ opening: 1, act2: 1, act3: 1 })); location.reload(); } else CAMP.direct(w); }, [which, SIDE, BEATS]);
  if (BEATS && which !== 'quick') { await p.waitForLoadState('load'); await p.waitForTimeout(800); await p.evaluate(w => CAMP.startChapter(w), which); await p.waitForTimeout(400); }
  const res = { which, size: W + 'x' + H, screens: 0, taps: 0, maxInteractive: 0, badPrimary: 0, over6: 0, choiceScreens: 0, choiceByTurn: {}, stuck: 0, result: null, errors: errs, turns: 0, scenes: 0, worst: null };
  let idle = 0, n = 0;
  for (let guard = 0; guard < 4000; guard++) {
    const st = await p.evaluate(() => {
      const vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) return false; const x = Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)), t = document.elementFromPoint(x, y); return !!t && (e === t || e.contains(t)); };
      const inGame = typeof G !== 'undefined' && G && !document.body.classList.contains('scr-on') && !document.querySelector('.gxc-screen.on, .gxc-overlay.on, .gwst');
      const prim = [...document.querySelectorAll('[data-primary]')].filter(vis), sec = [...document.querySelectorAll('[data-secondary]')].filter(vis);
      const inter = [...document.querySelectorAll('button,[role=button],a[href],input,select')].filter(e => !e.closest('#map') && vis(e));
      return { inGame, win: !!(G && G.win), res: document.getElementById('res').classList.contains('on'), turn: G ? G.turn : 0, prim: prim.length, sec: sec.length, inter: inter.length, interIds: inter.map(e => e.id || e.className || e.textContent.slice(0, 12)).join('|'),
        scene: document.getElementById('sscene') && document.getElementById('sscene').classList.contains('on'), choice: !!(window.SIMPLE && SIMPLE.cur && SIMPLE.cur.opts && SIMPLE.cur.opts.length > 1), q: (document.querySelector('#sdock .sq') || {}).textContent || '' };
    });
    if (st.win) { res.result = await p.evaluate(() => ({ winner: G.win.side, why: G.win.why, me: UI.side, turn: G.turn })); res.turns = st.turn; break; }
    if (!st.inGame) {   // campaign kit screens (chapter intro): tap its lit button
      if (await p.evaluate(() => !!document.querySelector('.gwst'))) res.story = (res.story || 0) + 1;
      const ok = await p.evaluate(() => { const bs = [...document.querySelectorAll('.gxc-btn.go, #resRow .btn')].filter(e => e.offsetParent); if (bs[0]) { bs[0].click(); return true; } return false; });
      await p.waitForTimeout(400); if (!ok && ++idle > 40) { res.stuck++; break; } continue;
    }
    if (st.prim === 0) { await p.waitForTimeout(150); if (++idle > 80) { res.stuck++; res.stuckAt = st; break; } continue; }
    idle = 0; res.screens++;
    if (st.prim !== 1) res.badPrimary++;
    if (st.inter > res.maxInteractive) { res.maxInteractive = st.inter; res.worst = st.interIds; }
    if (st.inter > 6) res.over6++;
    if (st.scene) res.scenes++;
    if (st.choice) { res.choiceScreens++; res.choiceByTurn[st.turn] = (res.choiceByTurn[st.turn] || 0) + 1; }
    if (SHOTS && n < 40 && (st.scene || st.choice || n < 6)) await p.screenshot({ path: path.join(SHOTS, which + '-' + String(++n).padStart(2, '0') + '.png') });
    const bh = await p.evaluateHandle(() => [...document.querySelectorAll('[data-primary]')].find(e => { const r = e.getBoundingClientRect(); if (!r.width) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === e || e.contains(t)); }) || null);
    const bb = bh.asElement();
    if (!bb) continue;
    const box = await bb.boundingBox().catch(() => null); if (!box) continue; await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); res.taps++;
    await p.waitForTimeout(120);
  }
  const turns = Object.keys(res.choiceByTurn); res.choicesPerTurn = res.turns ? +(res.choiceScreens / res.turns).toFixed(2) : 0;
  console.log(JSON.stringify(res));
  await b.close();
  process.exit(res.stuck || errs.length || res.badPrimary || res.over6 || !res.result ? 1 : 0);
})();
