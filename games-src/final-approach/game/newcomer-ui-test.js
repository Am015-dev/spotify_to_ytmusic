// The newcomer test of 27 Dec (../proof/newcomer/REPORT.md) on the built page. python3 build.py && node newcomer-ui-test.js [picture dir]
// The published page also runs shell/gx-wide.js (build-all.py adds it): it is added here too, or the laptop zoom is not seen.
const PW = require('playwright'); const fs = require('fs'), path = require('path');
const PAGE = String(fs.readFileSync(path.join(__dirname, 'final-approach.html'))), WIDE = String(fs.readFileSync(path.join(__dirname, '../../shell/gx-wide.js'))).replace(/<\//g, '<\\/');
const html = PAGE.replace('</head>', () => '<script id="gx-wide">' + WIDE + '</script></head>'), OUT = process.argv[2];
let fails = 0;
const check = (name, ok, got) => { if (!ok) fails++; console.log(ok ? 'ok' : 'FAIL', name, ok ? '' : '- ' + JSON.stringify(got)); };
(async () => {
  const b = await PW.chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async (W, H) => {
    const ph = W < 700, ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: ph, hasTouch: ph });
    await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.host !== 'gns.test') return r.abort(); if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: html });
      const f = path.join(__dirname, '../../../games/final-approach', u.pathname); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
    const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto('http://gns.test/'); await p.waitForTimeout(1500); return p;
  };
  const shot = async (p, name) => { if (OUT) await p.screenshot({ path: path.join(OUT, name + '.jpg'), quality: 70 }); };
  const chipsOut = p => p.evaluate(() => [...document.querySelectorAll('#goal .ck')].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || e.scrollWidth > e.clientWidth + 2; }).map(e => e.dataset.k));
  const fly = (p, o) => p.evaluate(async o => { UI.prefs.story = false; UI.prefs.guide = 'off'; newGame('vs', o); clearTimeout(UI.tm); G.ai = [null, null]; }, o);
  const roll = p => p.evaluate(() => { for (const s of [0, 1]) FA.performMove(G, { t: 'ready' }, s); G.turn = 0; roHide(); render(); });

  for (const [W, H] of [[2048, 1085], [1366, 768], [402, 724]]) {
    const p = await open(W, H); await p.click('[data-a=offeryes]'); await p.waitForTimeout(2500); await p.click('#acts [data-a=ready]'); await p.waitForTimeout(3000);
    // fault 1: the painted dice sit where the buttons they are drawn for are
    const off = await p.evaluate(() => { const z = (window.GXW && GXW.z) || 1, bd = document.getElementById('bd').getBoundingClientRect(); let worst = 0, n = 0;
      for (const e of document.querySelectorAll('#pz .die[data-s="0"]')) { const r = e.getBoundingClientRect(), o = PX.objs.get('die:' + e.dataset.s + ':' + e.dataset.d) || [...PX.objs.values()].find(o => o.kind === 'die' && o.seat === 0 && o.val === e.textContent.trim()); if (!o) continue; n++;
        worst = Math.max(worst, Math.min(...[...PX.objs.values()].filter(o => o.kind === 'die').map(o => Math.hypot(o.x * z + bd.left - r.left - r.width / 2, o.y * z + bd.top - r.top - r.height / 2)))); }
      return { worst: Math.round(worst), n, z }; });
    check(W + ' painted dice on their buttons (zoom ' + off.z + ')', off.n > 0 && off.worst < 12, off);
    check(W + ' every goal chip inside the screen', !(await chipsOut(p)).length, await chipsOut(p)); await shot(p, W + '-first-flight');
    // fault 4: the card after round 3 of 7 does not announce the landing round
    const card = r => p.evaluate(r => { const a = roSnap(); a.r = r - 1; const keep = G.round; G.round = r; G.opens = G.opens || [[]]; roShow(a); const t = FT.ro.textContent; roHide(); G.round = keep; return t; }, r);
    check(W + ' after round 3 no "landing round"', !/landing round/.test(await card(3)), await card(3));
    check(W + ' after round 6 "landing round"', /landing round/.test(await card(6)), await card(6));
    // fault 8: the Radio line names a die that is held
    const line = await p.evaluate(() => { G.round = 0; G.phase = 'place'; G.turn = 0; G.coffee = 0; G.planes.fill(0); G.planes[G.pl.pos + 1] = 1; G.dice[0].forEach((d, i) => { d.v = [5, 2, 5, 2][i]; d.u = false; }); UI.sel = -1; UI.ff.seen = { axis: 1, engines: 1 }; const c = ffPick(); return c ? c[1] : ''; });
    check(W + ' no "A 3 on Radio" while holding 5 and 2', !/A 3 on Radio/.test(line), line);
    // fault 3: a full coffee track promises no token
    const conc = await p.evaluate(() => { G.coffee = D.coffeeMax; UI.sel = 0; return [hlpWhy({ t: 'place', to: 'co0', d: 0 }, 0), previewText('co0', 0)].join(' | '); });
    check(W + ' full coffee promises no token', !/earns a token/i.test(conc) && /full|already/i.test(conc), conc);
    check(W + ' no page error', !p.errs.length, p.errs); await p.context().close();
  }
  for (const [W, H] of [[402, 724], [2048, 1085]]) {
    const p = await open(W, H), ph = W < 700;
    if (ph) {   // fault 5: the phone's briefing names every rule of the day and the ability card
      const id = await p.evaluate(() => D.scenarios.find(s => s.mods.includes('kero') && s.ab).id);
      await fly(p, { scenario: id }); await p.waitForTimeout(1500);
      const r = await p.evaluate(() => ({ t: (document.querySelector('.fa-goal') || {}).textContent || '', want: flightMods(scenOf()).map(m => D.mods[m].text).concat(G.abil.map(a => D.abilities[a].text)) }));
      check(W + ' briefing has every rule and ability card', r.t && r.want.every(w => r.t.includes(w)), r.want.filter(w => !r.t.includes(w))); await shot(p, W + '-briefing');
    }
    // fault 6: a lost flight offers "Fly again" on the picture
    await fly(p, { scenario: 'g1' }); await roll(p);
    await p.evaluate(() => { G.pl.axis = 2; G.slots.ax1 = { s: 1, v: 1, k: 'd' }; G.dice[0][0].v = 6; G.turn = 0; FA.performMove(G, { t: 'place', d: 0, to: 'ax0', c: 0 }, 0); render(); onEnd(); });
    await p.waitForTimeout(6000);
    const again = await p.evaluate(() => [...document.querySelectorAll('[data-a=again]')].some(e => { const r = e.getBoundingClientRect(); if (!r.width) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t === e || e.contains(t); }));
    check(W + ' "Fly again" can be tapped after a crash', again, again); await shot(p, W + '-crash');
    // fault 8: a closed alarm is not painted as a ringing one
    const al = await p.evaluate(() => D.scenarios.concat(...(FA.BOXES || []).map(b => b.scenarios)).find(s => s.mods.includes('alarm')).id);
    await fly(p, { scenario: al }); await roll(p); await p.waitForTimeout(1500);
    const bg = await p.evaluate(() => { const e = document.querySelector('.almx:not(.out)'); return e ? getComputedStyle(e).backgroundColor : 'none'; });
    check(W + ' closed alarm is not red', bg !== 'none' && bg !== 'rgb(200, 50, 31)', bg);
    // fault 7: choosing a flight keeps the place in the list; on a laptop "Start the flight" is in view
    await p.evaluate(() => showStart()); await p.waitForTimeout(500); await p.evaluate(() => { UI.sv = 'setup'; UI.cfgOpen = isPh(); renderStart(); });
    const list = ph ? '#cfg' : '#start';
    const kept = await p.evaluate(list => { const all = document.querySelectorAll('.scb'), e = all[all.length - 3]; e.scrollIntoView({ block: 'center' }); const was = document.querySelector(list).scrollTop; e.click(); return { was, now: document.querySelector(list).scrollTop }; }, list);
    check(W + ' the list stays where it was after a tap', kept.was > 0 && Math.abs(kept.now - kept.was) < 30, kept);
    if (!ph) { const go = await p.evaluate(() => { const r = document.querySelector('.sbtn.big').getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: innerHeight }; }); check(W + ' "Start the flight" on screen', go.top > 0 && go.bottom <= go.h + 1, go); }
    await shot(p, W + '-choose');
    check(W + ' no page error', !p.errs.length, p.errs); await p.context().close();
  }
  await b.close(); console.log(fails ? 'PROBLEMS ' + fails : 'all ok'); process.exit(fails ? 1 : 0);
})();
