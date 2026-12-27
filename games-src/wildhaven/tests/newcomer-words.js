// Newcomer report rows 8, 10, 11, 13, 14, 15: choices are titled, three patrons have pictures, one word for one thing,
// readable lesson row, no clock in lesson 1, Settings clear of the sign, a score line that adds up.
//   node games-src/wildhaven/tests/newcomer-words.js
const fs = require('fs'); const { both, check, done } = require('./newcomer-kit.js');
const src = f => fs.readFileSync(__dirname + '/../src/' + f, 'utf8');
const aus = ['design.js', 'lessons.js', 'render.js', 'boxpage.js', 'wing.js'].filter(f => /aus: 'Australia'|Australia \(|Australia icon/.test(src(f)));
check('one word for the Oceania partner zoo', !aus.length, aus.join(', '));
check('one word for research', !/\d science/.test(src('middle.js')), 'middle.js');
const shot = (p, n) => p.screenshot({ path: __dirname + '/../proof/newcomer-fix/' + n + '.jpg', type: 'jpeg', quality: 80 });
both(async (p, v) => {
  const gear = await p.evaluate(() => { const a = document.querySelector('.wh-tsign').getBoundingClientRect(), b = document.querySelector('#wh-gear').getBoundingClientRect(), h = document.querySelector('.wh-tsign h1'); return { gap: Math.round(Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom)), over: h.scrollWidth - h.clientWidth }; });
  check(v + ' title: Settings clear of the sign, name inside it', gear.gap >= (v === 'phone' ? 12 : 0) && gear.over <= 0, JSON.stringify(gear));
  const art = await p.evaluate(() => ['s271', 's274', 's279'].filter(id => !WHART.card(id)));
  check(v + ' the three patrons have a picture', !art.length, art.join(' '));
  await p.evaluate(() => { document.querySelector('#wh-title').hidden = true; const w = document.createElement('div'); w.id = 'pics'; w.style.cssText = 'position:fixed;inset:0;z-index:999;background:#fff;display:flex;flex-wrap:wrap;align-content:flex-start;gap:8px;padding:8px'; ['s271', 's274', 's279'].forEach(id => { const i = new Image(); i.src = WHART.card(id); i.style.width = '360px'; w.appendChild(i); }); document.body.appendChild(w); });
  await p.waitForTimeout(500); if (v === 'laptop') await shot(p, 'patrons-' + v);
  await p.evaluate(() => document.querySelector('#pics').remove());
  for (const [k, at, want] of [['finalDrop', 0, /10 conservation.*secret goal/i], ['tile', 8, /8 conservation.*bonus tile/i]]) {
    await p.evaluate(([k, at]) => { window.WH_TURBO = 1; WHP.newGame({ seed: 4, first: 0, map: 'A' }); const G = WHP.game(); for (let i = 0; i < 20 && G.pend.slice(-1)[0].k !== 'turn'; i++) WH.apply(G, WH.legal(G)[0]); G.pend.push({ k, seat: 0, at }); WHP.render(); }, [k, at]);
    await p.waitForTimeout(600);
    const line = await p.evaluate(() => [...document.querySelectorAll('.wht-line')].map(e => e.textContent).join(' '));
    check(v + ' ' + k + ' says what it is', want.test(line), line);
    if (k === 'finalDrop') await shot(p, 'goal-' + v);
  }
  await p.evaluate(() => { const G = WHP.game(); G.pend.length = 0; G.pl[0].appeal = 48; G.pl[0].cons = 25; G.over = true; G.winner = 0; WHP.showEnd(); });
  await p.waitForTimeout(2500); await shot(p, 'end-' + v);
  const sum = await p.evaluate(() => (document.querySelector('.wh-rsc.wh-me span') || {}).textContent || '');
  const m = sum.match(/^(\d+) appeal \+ (\d+) from conservation - (\d+)/), shown = await p.evaluate(() => +document.querySelector('.wh-rsc.wh-me b').textContent);
  check(v + ' end: the line adds up to the score', !!m && +m[1] + +m[2] - +m[3] === shown, sum + ' = ' + shown);
  // lesson result
  await p.reload(); await p.waitForTimeout(700);
  await p.evaluate(() => { window.WH_TURBO = 1; document.querySelector('#wh-title').hidden = true; WHL.play('l1'); });
  await p.waitForTimeout(500);
  const stars = await p.evaluate(() => WHL.lessons[0].stars.map(s => s.text + ' ' + s.how).join(' | '));
  check(v + ' lesson 1: no star for speed', !/second/i.test(stars), stars);
  await p.evaluate(() => WHL.finish(false)); await p.waitForTimeout(1200);
  const dim = await p.evaluate(() => [...document.querySelectorAll('#gxse .gxse-strip li span')].filter(e => { const lum = c => c.match(/[\d.]+/g).slice(0, 3).reduce((a, n, i) => a + [0.21, 0.72, 0.07][i] * Math.pow(n / 255, 2.2), 0); const s = getComputedStyle(e), a = lum(s.color), b = lum(s.backgroundColor); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) < 4.5; }).map(e => e.textContent));
  check(v + ' lesson result: every number readable', !dim.length, dim.join(' '));
  await shot(p, 'lesson-result-' + v);
}).then(done);
