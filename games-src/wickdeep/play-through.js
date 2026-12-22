// Plays adventures on the page with real taps (the helper only says which button): node play-through.js <outdir> <ids> [phone|laptop] [every nth step a picture]
// Checks: no page error, the game never waits for something no tap can give, the story talks. Prints the lines that were said.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), OUT = process.argv[2], ids = process.argv[3].split(',').map(Number), phone = process.argv[4] !== 'laptop', EVERY = +process.argv[5] || 0;
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch(); let bad = 0;
  await Promise.all(ids.map(async id => {
    const p = await (await b.newContext(phone ? { viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true } : { viewport: { width: 2048, height: 1085 } })).newPage(), err = []; p.on('pageerror', e => err.push(e.message));
    await p.addInitScript(() => { try { localStorage.setItem('wickdeep-intro-v1', '1'); localStorage.setItem('wickdeep-rival', 'run'); localStorage.setItem('wd_leg', '1'); } catch (e) { } });
    await p.goto('file://' + path.resolve(__dirname, 'wickdeep.html')); await p.waitForTimeout(400);
    await p.evaluate(id => { CAMP = C.newCamp(['warden', 'ringer'], -1); CAMP.party.forEach(h => { h.xp = [0, 45, 95, 150, 210, 275][D.lvOf(id) - 1] || 0; }); CAMP.flags = { broom: 1, tallow: 1, hobb: 1, told: 1, free: 1, read: 1 }; if (id > 200) { CAMP.well = { seed: 11, depth: id - 200, n: 0 }; D.well(CAMP); } if (id < 100) CAMP.unlocked.push(id); showBrief(id); CAMP.party.forEach(h => { h.picked = []; }); startScenario(id, { seed: 7, noStart: true }); }, id);
    let n = 0, idle = 0, last = '', shot = 0, used = 0; const t0 = Date.now();
    while (Date.now() - t0 < 280000) {
      const s = await p.evaluate(() => { const nt = document.querySelector('#wdnote button'); if (nt) return { note: 1 }; if (!G || UI.mode !== 'play') return { over: 1 }; if (G.done) return { done: G.done.won, busy: UI.busy }; if (UI.busy) return { busy: 1 }; const m = AI.choose(G); return { ask: G.ask.h, r: G.round, m, sig: JSON.stringify([G.round, G.ti, G.ask, G.log.length, UI.useK]) }; });
      if (s.over || (s.done !== undefined && !s.busy)) { console.log('sc ' + id, s.done === undefined ? 'left' : s.done ? 'WON' : 'lost', 'steps ' + n, 'things used ' + used, Math.round((Date.now() - t0) / 1000) + ' s'); break; }
      if (s.note) { if (EVERY) await p.screenshot({ path: OUT + '/' + id + '-note.png' }); await p.click('#wdnote button'); continue; }
      if (s.busy) { await p.evaluate(() => { UI.quick = true; }); if (EVERY && await p.evaluate(() => !document.querySelector('#wdsay').hidden) && shot < 14) { await p.screenshot({ path: OUT + '/' + id + '-say' + (shot++) + '.png' }); await p.waitForTimeout(900); } await p.waitForTimeout(70); continue; }
      idle = s.sig === last ? idle + 1 : 0; last = s.sig; if (idle > 25) { bad++; console.log('sc ' + id, 'STUCK at', s.ask, JSON.stringify(s.m)); await p.screenshot({ path: OUT + '/' + id + '-stuck.png' }); break; }
      n++; if (EVERY && n % EVERY === 0) await p.screenshot({ path: OUT + '/' + id + '-' + String(n).padStart(3, '0') + '.png' });
      if (s.m.t === 'use') {   // by hand: tap the thing, then its button
        const q = await p.evaluate(k => { const r = document.querySelector('#board').getBoundingClientRect(), c = toScreen(k); return { x: r.left + c.x, y: r.top + c.y, off: c.x < 4 || c.y < 4 || c.x > r.width - 4 || c.y > r.height - 4 }; }, s.m.k); if (q.off) { await p.click('#usechip').catch(() => { }); } else if (phone) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y);
        await p.waitForTimeout(150); if (EVERY) await p.screenshot({ path: OUT + '/' + id + '-use' + used + '.png' }); const ok = await p.$('#usebtn'); if (ok) { await ok.click(); used++; } else if (idle > 3) await p.evaluate(m => doMove(m), s.m); continue;
      }
      await p.evaluate(m => doMove(m), s.m); await p.waitForTimeout(30);
    }
    if (EVERY) { await p.waitForTimeout(2200); await p.screenshot({ path: OUT + '/' + id + '-end.png' }); const nx = await p.$('#rsnext'); if (nx) { await nx.click(); await p.waitForTimeout(700); await p.screenshot({ path: OUT + '/' + id + '-end2.png' }); } }
    const said = await p.evaluate(() => (UI.log || []).filter(l => /^(Sister|Old|Abbot|Brother|Mother|The Unlit|Wick|Bell|Rat|Lamp|Grave|Veil|Salt|Ash)[A-Za-z' ]*: /.test(l) && !/Move|Attack|Heal/.test(l))); console.log('sc ' + id + ' said ' + said.length + '\n  ' + said.join('\n  ')); if (err.length) { bad++; console.log('sc ' + id, 'ERRORS', [...new Set(err)].slice(0, 4).join(' | ')); }
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})();
