// The first game, all 5 stages by real taps: the taught moves in stage 1, then pass to the end. Needs a build. node first-stages-test.js
const { chromium } = require('playwright'), fs = require('fs');
const OUT = __dirname + '/proof/staged-first-game', EXE = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch({ executablePath: EXE }); let bad = 0;
  const fail = m => { bad++; console.log('FAIL ' + m); };
  for (const [w, h, q] of process.argv[2] ? [[402, 724, '']] : [[402, 724, ''], [1366, 768, ''], [1366, 768, '?look=flat']]) {
    const tag = w + 'x' + h + q, p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 700 }), shots = [], seen = new Set(); p.on('pageerror', e => fail(tag + ' ' + e.message));
    await p.goto('file://' + __dirname + '/vinegrave.html' + q); await p.waitForTimeout(800);
    const shot = async () => shots.push((await p.screenshot({ type: 'jpeg', quality: 60 })).toString('base64'));
    const t = await p.textContent('#start [data-a=first]'); if (!/learn in 5 stages/.test(t)) fail(tag + ' title button: ' + t); await shot();
    await p.click('#start [data-a=first]'); let done = false, resumed = false, taught = 0;
    for (let n = 0; n < 260 && !done; n++) {
      await p.waitForTimeout(350);
      if (await p.isVisible('#rs')) { done = true; break; }
      if (await p.isVisible('#stagec')) {
        const head = await p.textContent('#stagec h2'); if (!seen.has(head)) { seen.add(head); await shot(); }
        if (/^Stage 2 of 5: /.test(head) && !resumed) { resumed = true; await p.reload(); await p.waitForTimeout(800); await p.click('#start [data-a=first]'); await p.waitForTimeout(500); if ((await p.textContent('#stagec h2')) !== head) fail(tag + ' resume did not come back to ' + head); }
        const words = await p.$$eval('#stagec .newt p', e => e.map(x => x.textContent.split(/\s+/).length)); if (words.some(x => x > 25)) fail(tag + ' card over 25 words: ' + head);
        await p.click('#stagec .btn.go').catch(() => {}); continue;
      }
      const s = await p.evaluate(() => ({ bar: document.querySelector('#barstat').textContent, mine: myTurn() && !UI.busy, round: G.round, over: G.phase === 'over', q: !!G.q }));
      if (!s.over && !/^Stage \d of 5:/.test(s.bar)) fail(tag + ' bar: ' + s.bar);
      if (!s.mine) continue;
      const covered = await p.$$eval('.lit', E => E.filter(e => e.offsetParent).filter(e => { const r = e.getBoundingClientRect(), x = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return x && x.closest('#say,#stagec,#slip,#toast'); }).map(e => e.className.toString()));
      if (covered.length) fail(tag + ' caption over ' + covered[0]);
      let did = false;
      if (s.round === 1 && taught < 10) {
        for (const sel of ['#slip .btn.go:not([disabled])', '#qbox button', '.lit']) { const e = (await p.$$(sel))[0]; if (e && await e.isVisible()) { taught++; did = await e.click({ timeout: 1500 }).then(() => true, () => false); break; } }
      }
      if (!did) for (const sel of s.q ? ['#qbox button', '[data-a=passgo]', '#passw button', '.glow', '#slip .btn.go'] : ['[data-a=passgo]', '#slip .btn.go', '#passbtn']) { const e = (await p.$$(sel))[0]; if (e && await e.isVisible()) { await e.click({ timeout: 1500 }).catch(() => {}); break; } }
    }
    if (!done) { fail(tag + ' never reached the result ' + await p.evaluate(() => JSON.stringify({ r: G.round, q: G.q && G.q.h, busy: UI.busy, t: VG.actor(G), prompt: document.querySelector('#prompt').textContent, b: [...document.querySelectorAll('button')].filter(e => e.offsetParent && (e.closest('#qbox,#slip,#passw,#stagec,#pass'))).map(e => e.textContent + (e.disabled ? '!' : '')) }))); await p.screenshot({ path: '/tmp/claude-0/s/869311868198/scratchpad/stuck.png' }); } else await shot();
    for (let r = 1; r <= 5; r++) if (![...seen].some(x => x.startsWith(`Stage ${r} of 5: `))) fail(tag + ' no opening card for stage ' + r);
    if (!q) {
      const s = await b.newPage({ viewport: { width: 100, height: 100 } }), sw = w < 700 ? 201 : 455;
      await s.setViewportSize({ width: sw * 4, height: Math.ceil(shots.length / 4) * Math.round(sw * h / w) });
      await s.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">' + shots.map(x => `<img width="${sw}" src="data:image/jpeg;base64,${x}">`).join(''));
      await s.screenshot({ path: `${OUT}/strip-${w}.jpg`, type: 'jpeg', quality: 50 }); await s.close();
    }
    await p.close();
  }
  await b.close(); console.log(bad ? 'FAIL first-stages-test' : 'PASS first-stages-test'); process.exit(bad ? 1 : 0);
})();
