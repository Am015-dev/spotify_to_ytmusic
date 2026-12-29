// The newcomer test of 27 Dec (proof/newcomer/REPORT.md): wrong texts and prices it met. python3 build.py && node newcomer-test.js [picture dir]
const PW = require('playwright'); const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'redline-rally.html')), OUT = process.argv[2];
let fails = 0;
const check = (name, ok, got) => { if (!ok) fails++; console.log(ok ? 'ok' : 'FAIL', name, ok ? '' : '- ' + JSON.stringify(got)); };
(async () => {
  const b = await PW.chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [W, H] of [[402, 724], [2048, 1085]]) {
    const ph = W < 700, ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: ph, hasTouch: ph });
    await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.host !== 'gns.test') return r.abort(); if (u.pathname === '/') return r.fulfill({ contentType: 'text/html', body: html });
      const f = path.join(__dirname, '../../games/redline-rally', u.pathname); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' }); });
    const p = await ctx.newPage(), errs = []; p.setDefaultTimeout(60000); p.on('pageerror', e => errs.push(e.message)); await p.goto('http://gns.test/'); await p.waitForTimeout(2500);
    const shot = async n => { if (OUT) await p.screenshot({ path: path.join(OUT, W + '-' + n + '.jpg'), quality: 70 }); };
    // 1: boxes that are on are not claimed for a race they are not in
    const line = await p.evaluate(() => { const s = UI.set, a = raceLine(); s.track = 'storm'; const c = raceLine(); s.track = 'canyon'; return { a, c }; });
    check(W + ' Red Canyon is not "with Rain, Tunnels, Gravel"', !/Rain|Tunnels|Gravel|Rivals\b/.test(line.a), line.a);
    check(W + ' a circuit of a box is named as such', /Rain box/.test(line.c), line.c);
    await p.evaluate(() => raceSheet(1)); await p.waitForTimeout(300);
    const sh = await p.evaluate(() => ({ who: [...document.querySelectorAll('[data-k=aut]')].some(e => e.getBoundingClientRect().height > 0), t: document.querySelector('.sheet').textContent }));
    check(W + ' "Who are they" is on the sheet, not under More choices', sh.who, sh.who);
    check(W + ' no "Not in the game yet" under the rival levels', !/Not in the game yet/.test(sh.t), 'still there'); await shot('race-sheet');
    await p.evaluate(() => closeModal());
    // 2 and 7: texts
    const t = await p.evaluate(() => ({ stop: stayLine(0, true, ''), box: stayLine(3, false, 'Pia'), pick: GARAGE.map(g => 'u:g' + g[0]).filter(k => UPG[upgId(k)] && UPG[upgId(k)].vals).map(k => [cardSays({ card: k, v: 0 }), UPG[upgId(k)].vals.join(' or ')]).slice(0, 3) }));
    check(W + ' speed 0 is not "boxed in"', /stay where you are/.test(t.stop) && !/boxed/.test(t.stop), t.stop);
    check(W + ' a car in the way is still "boxed in"', /Pia is boxed in/.test(t.box), t.box);
    check(W + ' a card to choose is read as its choice', t.pick.length && t.pick.every(x => x[0] === x[1]), t.pick);
    // 3: the price of "1 further" and Boost is on the button
    await p.evaluate(() => { startGame({ track: 'canyon', laps: 1, hum: 1, opp: 3, diff: 'easy', seed: 3 }); }); await p.waitForTimeout(1500);
    await p.evaluate(() => { const c = G.cars[0], k = T(G).list.find(q => q.limit <= 4) || T(G).list[0]; c.pos = k.idx - 2; c.eng = 3; c.pl2 = { from: c.pos - 1, speed: k.limit, lim: 0, heat: 0 }; visSync(0);
      G.phase = 'resolve'; G.pend = { t: 'react', car: 0, opts: [{ id: 'boost', n: 1 }, { id: 'adr' }] }; fullAsk(); });
    await p.waitForTimeout(800);
    const btn = await p.evaluate(() => [...document.querySelectorAll('#react button, #acts button')].map(e => e.textContent));
    check(W + ' "1 further" shows its heat', btn.some(x => /1 further.*heat|1 further.*spin/.test(x)), btn);
    check(W + ' Boost shows what the corner may take', btn.some(x => /Boost.*(corner up to|may spin|would spin)/.test(x)), btn); await shot('prices');
    // 5: place numbers at the rivals
    const rk = await p.evaluate(() => [...document.querySelectorAll(innerWidth < 900 ? '.rf:not(.mine) em' : '.rm .rk')].filter(e => e.getBoundingClientRect().width > 0 && /\d/.test(e.textContent)).length);
    check(W + ' every rival shows a place number', rk === 3, rk);
    // 7: "I know this" ends the lessons
    await p.evaluate(() => { closeModal(); firstGame(1); }); await p.waitForTimeout(1500); if (await p.isVisible('#skipB')) await p.click('#skipB'); else { await p.click('#menuB'); await p.click('#mnK'); }   /* a phone has it in the menu */
    check(W + ' "I know this" skips all lessons', await p.evaluate(() => !UI.stage && document.querySelector('#skipB').hidden), 'lesson left');
    // 6: all rivals home
    await p.evaluate(() => { G.round++; G.cars.forEach((c, i) => { if (i) { c.fin = G.round - 1; c.pos = total(G) + 2; } }); if (rivalsHome()) offerEnd(); });
    const s = await p.evaluate(() => (document.querySelector('.sheet') || {}).textContent || '');
    check(W + ' rivals home: the end is offered', /All rivals are home/.test(s) && /See the result/.test(s), s); await shot('rivals-home');
    await p.click('#endR'); await p.waitForTimeout(800);
    check(W + ' "See the result" ends the race', await p.evaluate(() => G.over && !!document.querySelector('.sheet')), 'no result');
    check(W + ' no page error', !errs.length, errs); await ctx.close();
  }
  await b.close(); console.log(fails ? 'PROBLEMS ' + fails : 'all ok'); process.exit(fails ? 1 : 0);
})();
