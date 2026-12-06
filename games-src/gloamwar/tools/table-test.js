// Tabletop test (TABLETOP-CHECK.md): node tools/table-test.js [W] [H]
// (1) figures == pieces: 20 random mid-game states; for every army (field and garrison) the map shows min(n,6) figures and '+N' for the rest.
// (2) art slots: a dummy image of another size in a figure slot and a building slot keeps every token's box (layout intact).
// (3) fps: a full 104-region mid-game on phone emulation, panning + live motion, with and without 4x CPU throttle.
const path = require('path'), { chromium } = require('playwright');
const W = +(process.argv[2] || 402), H = +(process.argv[3] || 874), url = process.env.URL || 'file://' + path.join(__dirname, '..', 'gloamwar.html');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.EXE || '/opt/pw-browsers/chromium' });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(800);
  await p.evaluate(() => { try { localStorage.setItem('gw-played', '1'); } catch (e) { } UI.side = 'D'; startGame({ side: 'D', level: 'easy', seed: 3 }); });
  await p.waitForTimeout(1500);
  const res = await p.evaluate(() => {
    const out = { states: 0, armies: 0, bad: [], maxRegions: 0 };
    for (let i = 0; i < 80 && out.states < 20; i++) {
      let g = newGame({ seed: 100 + i * 17 }), rs = 99 + i, steps = 200 + i * 40;
      const rand = n => { rs = (rs * 1103515245 + 12345) & 0x7fffffff; return rs % n; };
      for (let k = 0; k < steps && !g.win; k++) { const vm = validMoves(g); if (!vm.length) break; performMove(g, i % 2 ? vm[rand(vm.length)] : AI.move(g, 'easy')); }
      if (g.win) continue; out.states++;
      MV.render(g, {}, 'D');
      const check = (rid, a, gar) => {
        const s = armySide(a); if (!s) return; const n = units(a) + leaders(a); if (gar && !units(a)) return; if (!gar && !n) return;
        out.armies++; const id = 'tok-' + rid + (gar ? '-in' : '') + '-' + s, el = document.getElementById(id);
        if (!el) { out.bad.push(id + ' missing'); return; }
        const figs = el.querySelectorAll('.figs .fig').length, more = el.querySelector('.more text'), plus = more ? +more.textContent.replace('+', '') : 0;
        if (figs !== Math.min(n, 6) || figs + plus !== n || +el.getAttribute('data-n') !== n) out.bad.push(id + ' n=' + n + ' figs=' + figs + ' +' + plus);
      };
      let regs = 0;
      Object.keys(g.A).forEach(r => { if (units(g.A[r]) + leaders(g.A[r])) regs++; check(r, g.A[r], false); });
      Object.keys(g.IN).forEach(r => g.IN[r] && check(r, g.IN[r], true));
      const shown = document.querySelectorAll('#dyn .tok.tbf[data-side]').length, want = Object.keys(g.A).filter(r => armySide(g.A[r]) && units(g.A[r]) + leaders(g.A[r]) > 0).length + Object.keys(g.IN).filter(r => g.IN[r] && units(g.IN[r])).length;
      if (shown !== want) out.bad.push('state ' + i + ': ' + shown + ' army groups drawn, ' + want + ' in the rules state');
      out.maxRegions = Math.max(out.maxRegions, regs);
    }
    return out;
  });
  console.log('figures', JSON.stringify(res));
  // (2) dummy art of another size
  const slot = await p.evaluate(async () => {
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#f0f'; x.fillRect(0, 0, w, h); return c.toDataURL('image/png'); };
    const boxes = () => { const m = {}; document.querySelectorAll('#dyn .tok.tbf[data-side], #map [id^=ban-]').forEach(e => { const q = e.getBBox(); m[e.id] = [q.width, q.height]; }); return m; };
    let g = newGame({ seed: 5 }); for (let k = 0; k < 300 && !g.win; k++) performMove(g, AI.move(g, 'easy'));
    window.G = g; MV.render(g, {}, 'D'); const a = boxes();
    TB.slots = { 'fig-foot': mk(300, 90), 'fig-ghoul': mk(64, 400), 'bld-strong': mk(50, 200), 'bld-town': mk(900, 120) }; TB.defs();
    document.querySelectorAll('#map [id^=ban-]').forEach(e => e.removeAttribute('data-k'));
    MV.render(g, {}, 'D'); await new Promise(r => setTimeout(r, 300)); const c = boxes();
    let worst = 0, wid = ''; Object.keys(a).forEach(id => { if (!c[id]) return; const d = Math.max(Math.abs(c[id][0] - a[id][0]) / a[id][0], Math.abs(c[id][1] - a[id][1]) / a[id][1]); if (d > worst) { worst = d; wid = id; } });
    const imgs = document.querySelectorAll('#tbdefs image').length, bimgs = document.querySelectorAll('#map [id^=ban-] image').length;
    TB.slots = {}; TB.defs(); document.querySelectorAll('#map [id^=ban-]').forEach(e => e.removeAttribute('data-k')); MV.render(g, {}, 'D');
    return { figImages: imgs, buildingImages: bimgs, worstBoxChange: +worst.toFixed(3), at: wid };
  });
  console.log('slots', JSON.stringify(slot));
  // (3) fps on the fullest state
  const fps = async (label) => p.evaluate(async () => {
    let g = window.__FG, best = window.__FB; if (!g) { best = 0; for (let s = 0; s < 20; s++) { const t = newGame({ seed: 40 + s }); for (let k = 0; k < 120 + s * 20 && !t.win; k++) { const vm = validMoves(t); performMove(t, vm[(k * 7 + s) % vm.length]); } const n = Object.keys(t.A).filter(r => armySide(t.A[r])).length; if (!t.win && n > best) { best = n; g = t; } } window.__FG = JSON.parse(JSON.stringify(g)); window.__FB = best; }
    window.G = g; MV.render(g, { regions: [Object.keys(g.A)[0]] }, 'D'); document.querySelectorAll('#dyn .tok').forEach((e, i) => { if (i % 3 === 0) e.classList.add('fx'); });
    let frames = 0, t0 = performance.now(), worst = 0, last = t0;
    await new Promise(res => { const f = () => { const t = performance.now(); frames++; worst = Math.max(worst, t - last); last = t; const e = t - t0; MV.tx -= Math.sin(e / 300) * 6; MV.ty -= Math.cos(e / 400) * 4; MV.clamp(); MV.apply(); if (e < 3000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
    return { armies: best, figures: document.querySelectorAll('#dyn .fig').length, fps: +(frames / ((performance.now() - t0) / 1000)).toFixed(1), worstFrameMs: +worst.toFixed(1) };
  }).then(r => console.log('fps ' + label, JSON.stringify(r)));
  await fps('tilt');
  const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await fps('tilt cpu4x');
  await p.evaluate(() => { localStorage.setItem('gw-flat', '1'); TB.setTilt(); }); await fps('flat cpu4x');
  await p.evaluate(() => { localStorage.setItem('gw-flat', '0'); TB.setTilt(); });
  console.log('errors', JSON.stringify(errs.slice(0, 5)));
  await b.close();
  process.exit(res.bad.length || errs.length || slot.worstBoxChange > 0.12 ? 1 : 0);
})();
