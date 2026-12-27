// Newcomer report rows 5, 6, 9: the zoo map is dealt and in view, Start covers nothing, the draft says what it is.
//   node games-src/wildhaven/tests/newcomer-setup.js
const { both, check, done } = require('./newcomer-kit.js');
const HIDDEN = sel => [...document.querySelectorAll(sel)].filter(e => { const r = e.getBoundingClientRect(), pts = [[r.left + 4, r.top + r.height / 2], [r.left + r.width / 2, r.top + 4], [r.left + r.width / 2, r.bottom - 4], [r.right - 4, r.top + r.height / 2]];
  return pts.some(([x, y]) => { const h = document.elementFromPoint(x, y); return !(h && (h === e || e.contains(h))); }); }).map(e => (e.textContent || e.tagName).slice(0, 20));
both(async (p, v) => {
  await p.click('#wh-start'); await p.waitForTimeout(900);
  await p.screenshot({ path: __dirname + '/../proof/newcomer-fix/newgame-' + v + '.jpg', type: 'jpeg', quality: 80 });
  const s = await p.evaluate(() => ({ how: (document.querySelector('.wh-mapcards') || {}).className, n: document.querySelectorAll('.wh-mapcard').length }));
  check(v + ' extras on: two maps from those boxes are dealt', /wh-mc-deal/.test(s.how) && s.n === 2, JSON.stringify(s));
  const map = '[aria-label="Zoo map"] button, .wh-mapcard';
  let lost = await p.evaluate(HIDDEN, map);
  check(v + ' zoo map choice and both maps in view above Start', !lost.length, lost.join(' | '));
  for (const lab of ['Level', 'Attack cards']) {
    const covered = await p.evaluate(lab => { const b = document.querySelector('[aria-label="' + lab + '"] button'), go = document.querySelector('#wh-qstart'); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h !== b ? (h ? h.id || h.className : 'none') : ''; }, lab);
    check(v + ' ' + lab + ' can be reached', !covered, covered);
  }
  if (v === 'laptop') {
    const over = await p.evaluate(() => { const box = document.querySelector('.wh-qopts').getBoundingClientRect(), go = document.querySelector('#wh-qstart').getBoundingClientRect(); return Math.round(box.bottom - go.top); });
    check(v + ' Start covers no row', over <= 0, over + 'px of rows under Start');
  }
  await p.evaluate(() => { window.WH_TURBO = 1; try { GX.close(); } catch (e) { } document.querySelector('#wh-title').hidden = true; WHP.newGame({ sets: { wing: 1 }, seed: 3, first: 0, level: 'easy' }); });
  await p.waitForTimeout(900);
  const line = await p.evaluate(() => [WHP.game().pend.slice(-1)[0].k, [...document.querySelectorAll('.wht-line')].map(e => e.textContent).join(' ')]);
  check(v + ' draft says what is picked, how many stay and Side II', line[0] === 'altPick' && /keep 2/i.test(line[1]) && /side II/i.test(line[1]) && /upgrade/i.test(line[1]), line.join(': '));
  await p.screenshot({ path: __dirname + '/../proof/newcomer-fix/draft-' + v + '.jpg', type: 'jpeg', quality: 80 });
}).then(done);
