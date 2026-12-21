// Phone play test (phone.js): node tools/phone-play.js <outdir> <seed> <turns> [w h]   env LIMIT (seconds), PACE (instant|fast|normal), PAGE (html file)
// Plays by tapping only what the sheet offers. Reports dead taps, stalls, controls off screen / covered / under 43 px, cut text, bare table beside the map, a map under 40% of the screen.
const { chromium } = require('playwright'); const fs = require('fs');
const out = process.argv[2], seed = +process.argv[3], turns = +process.argv[4], W = +(process.argv[5] || 402), H = +(process.argv[6] || 724); fs.mkdirSync(out, { recursive: true });
let R = seed * 7919; const rnd = n => { R = (R * 1103515245 + 12345) & 0x7fffffff; return R % n; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.GX_CHROMIUM || '/opt/pw-browsers/chromium' }); const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }); const p = await c.newPage();
  const errs = [], bad = {}; p.on('pageerror', e => errs.push(e.message)); const note = (k, v) => { bad[k] = bad[k] || []; if (bad[k].length < 4) bad[k].push(v); };
  await p.addInitScript(s => { let r = s; Math.random = () => { r = (r * 16807) % 2147483647; return r / 2147483647; }; if (s % 2) localStorage.setItem('gw-guide1', '1'); }, seed);
  await p.goto('file://' + (process.env.PAGE || require('path').join(__dirname, '..', '..', '.staging', 'gloamwar', 'index.html'))); await p.waitForTimeout(700);
  if (process.env.PACE) await p.evaluate(m => PACE.setMode(m), process.env.PACE); await p.tap('#startB'); const t0 = Date.now(); let n = 0, last = '', still = 0, taps = 0; const seen = {};
  const sig = () => p.evaluate(() => [G.log.length, G.turn, G.phase, SIMPLE.pending, G.pend && G.pend.h, PH.state(), PH.pick && PH.pick.id, PH.tab, !!document.getElementById('t2zoom'), document.getElementById('phSheet').textContent].join('|'));
  while (Date.now() - t0 < +(process.env.LIMIT || 100) * 1000) {
    await p.waitForTimeout(180);
    const s = await p.evaluate(() => {
      const V = innerWidth, sh = document.getElementById('phSheet'), q = sh && sh.getBoundingClientRect(), iss = [];
      const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden'; };
      const busy = DIR.busy() || DIR.moving, ctl = [...document.querySelectorAll('#twActs button, #t2tray .t2d[data-i].can, #t2tray #t2roll, #t2tray .t2done, #t2zoom .phdo')].filter(vis);
      if (!busy && q) {
        ctl.forEach(e => { const r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; if (e.closest('.phhand,.phgrid') && (cx > V || cy > q.bottom - 12)) return; if (r.left < -1 || r.right > V + 1 && !e.closest('.phhand') || r.bottom > innerHeight + 1) iss.push('off ' + e.textContent.slice(0, 30)); if (r.height < 43) iss.push('small ' + e.className); const h = document.elementFromPoint(cx, cy); if (h && !e.contains(h) && !h.contains(e) && !document.getElementById('t2zoom') && !h.closest('#twCoach')) iss.push('covered ' + e.textContent.slice(0, 30) + ' by ' + (h.id || h.className)); });
        sh.querySelectorAll('b, em, p, h3').forEach(e => { if (vis(e) && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') iss.push('cut ' + e.textContent.slice(0, 40)); });
        const m = document.getElementById('map').getBoundingClientRect(), vv = PH.view(); if (m.left > 1 || m.right < vv.r - 1 || m.top > vv.t + 1 || m.bottom < vv.b - 1) iss.push('bare table ' + [m.left, m.right, m.top, m.bottom].map(Math.round) + ' view ' + [vv.t, vv.b].map(Math.round));
        if (vv.h < innerHeight * .4) iss.push('map only ' + Math.round(vv.h) + ' in ' + PH.mode());
        const o = PH.pick && PH.pick.o; if (o && o.rids[0] && !DIR.moving) { const w = DIR.where(o.rids[0], vv); if (w === 'off') iss.push('target off view ' + o.t); }
      }
      return { win: G.win, turn: G.turn, busy, mode: q && PH.mode(), pick: !!PH.pick, pend: G.pend && G.pend.h, P: SIMPLE.pending, guide: TW.guide.on && TW.guide.i, say: T2.say, my: T2.myTurn(), iss, n: ctl.length };
    });
    s.iss.forEach(x => note(x.split(' ')[0], x));
    if (s.win || s.turn > turns) { await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/end.png` }); break; }
    const key = [s.mode, s.pick, s.pend, s.P].join('-'); if (!s.busy && !seen[key]) { seen[key] = 1; await p.waitForTimeout(350); await p.screenshot({ path: `${out}/${String(++n).padStart(2, '0')}-${key}.png` }); }
    if (s.busy) { still = 0; continue; }
    if (!s.my && !s.P) { if (++still > 60) { note('stall', JSON.stringify(s)); break; } continue; }
    const nx = await p.$('#twCoach .twnx'); if (nx) { await nx.tap({ timeout: 1500 }).catch(() => {}); continue; }
    const cand = await p.$$('#phSheet:not([data-mode=pick]) #twActs .twr, #phDo, #t2zoom #phPlay, #phSheet[data-mode=ask] .phcard, #t2tray #t2roll, #t2tray .t2done, #t2tray .t2hd'); const vis = []; for (const e of cand) if (await e.isVisible()) vis.push(e);
    if (!vis.length) { if (++still > 25) { note('stall', JSON.stringify(s)); await p.screenshot({ path: out + '/stall.png' }); break; } continue; }
    const z = await p.$('#t2zoom #phPlay'); const e = z || vis[rnd(vis.length)], a = await sig(), txt = (await e.textContent().catch(() => '')).slice(0, 40);
    await e.tap({ timeout: 2500 }).catch(x => note('tapfail', txt + ' ' + x.message.split('\n')[0])); taps++; await p.waitForTimeout(260);
    if (await sig() === a) { await p.waitForTimeout(700); if (await sig() === a && !(await p.evaluate(() => DIR.busy() || !!SIMPLE.pending))) note('dead', key + ': ' + txt); }
  }
  const e = await p.evaluate(() => ({ turn: G.turn, win: G.win }));
  console.log(`seed ${seed} ${W}x${H} turn ${e.turn} win ${JSON.stringify(e.win)} taps ${taps} ${Math.round((Date.now() - t0) / 1000)}s errors ${JSON.stringify(errs.slice(0, 3))} problems ${JSON.stringify(bad)}`); await b.close(); process.exitCode = errs.length || Object.keys(bad).length ? 1 : 0;
})();
