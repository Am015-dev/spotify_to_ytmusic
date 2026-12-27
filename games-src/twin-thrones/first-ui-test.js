// First game: the whole table from the first second, played to its result with real taps by a random player (rules 2.3 to 2.10 of PLAYBOOK-MISTAKES.md).
//   NODE_PATH=/opt/node-tools/node_modules node first-ui-test.js [seed count]     loads twin-thrones.html from this folder, exit 1 on a problem
const { chromium } = require('playwright'); const path = require('path');
const URL = 'file://' + path.join(__dirname, 'twin-thrones.html'), SEEDS = +process.argv[2] || 3;
let war = 0; const probs = [], sum = {}; const TT = {}; require('./src/data.js').CARDS.forEach(c => { if (c.shields) TT[c.id] = 1; }); const words = t => t.trim().split(/\s+/).filter(w => /[a-z0-9]/i.test(w)).length;
async function run(b, [W, H], seed) {
  const tag = W + ' seed ' + seed, note = m => probs.push(tag + ': ' + m), ok = (c, m) => { if (!c) note(m); };
  const p = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true })).newPage(); p.setDefaultTimeout(6000);
  p.on('pageerror', e => note('PAGE ERROR ' + e.message)); let r = seed * 7919; const rnd = n => (r = (r * 48271) % 2147483647) % n;
  const st = () => p.evaluate(() => { const U = TT_UI.U, G = U.G, vis = s => [...document.querySelectorAll(s)].filter(e => { const q = e.getBoundingClientRect(); return q.width > 3 && q.height > 3 && getComputedStyle(e).visibility !== 'hidden'; }).length, tx = document.querySelector('#instr .tx');
    return { label: tx ? getComputedStyle(tx, '::before').content : '', stage: U.first && U.first.stage, n: U.first && U.first.n, can: TT_UI.canAct(), pend: G.pend.length, pt: G.pend[0] && G.pend[0].type, draft: G.phase === 'draft', win: (document.querySelector('#fgend') || {}).innerText, line: tx && tx.textContent, cut: tx && tx.scrollHeight > tx.clientHeight + 2, av: vis('#pyr .card.av:not(.cant)'), wt: vis('.wt'), mil: vis('#mil'), bon: vis('#bonusp') + vis('.tok'), res: !document.querySelector('#res').hidden, lit: vis('.lit'), quiet: U.first && U.first.quiet, legal: [...new Set(G.over ? [] : TT.E.validMoves(G).map(m => m.i))].length, G: JSON.stringify(G), mark: G.mil }; });
  const T = s => p.locator(s).first().tap(), pause = ms => p.waitForTimeout(ms);
  const idle = async () => { for (let k = 0; k < 120; k++) { const s = await st(); if (s.win || s.res || (s.can && s.line)) return s; await pause(40); } note('stuck: nobody can move'); return st(); };
  await p.goto(URL); await pause(300); await p.evaluate(() => { window.AIDELAY = 10; });
  ok(!(await p.locator('#start [data-gxt-open]').count()), 'lessons button on the title'); ok(await p.evaluate(() => { const e = document.querySelector('#start'); return e.scrollHeight <= innerHeight + 1; }), 'title scrolls');
  await T('[data-first-go]');
  if (seed > 1) { await pause(100); await p.evaluate(s => TT_TEST.first(1, s), seed); }
  const opened = []; let undone = false, resumed = false, texts = new Set(), turnKey = '', turnTexts = new Set(), rivalWar = false, ended = false, guard = 0;
  while (guard++ < 130) {
    const s = await idle(); if (!s.res) ok(s.label.includes('Stage ' + s.stage + ' of 4: '), 'the stage is not named: ' + s.label); const Z = sum[s.stage] = sum[s.stage] || { games: 0, moves: 0, taps: 0, texts: new Set() };
    if (s.win) {
      const done = /Stage \d done/.test(s.win); if (done) { ok(/\d/.test(s.win) && s.win.includes('Next: Stage ' + (s.stage + 1) + ' of 4'), 'closing card without numbers or Next: ' + s.win); Z.games++; } else { ok(s.win.startsWith('Stage ' + s.stage + ' of 4: ') && /Your goal: /.test(s.win), 'opening card: ' + s.win); opened.push(s.stage); }
      ok(!/★|☆/.test(s.win), 'stars'); Z.taps++; ok(await p.evaluate(() => { const r = document.querySelector('#fgend').getBoundingClientRect(), i = document.querySelector('#instr').getBoundingClientRect(); return r.top >= 0 && r.bottom <= i.top + 4; }), 'stage card covers the line: ' + s.stage);
      if (seed === 2 && s.stage === 1 && done) { const g = s.G; await T('#fgend [data-know]'); await pause(150); const w = await idle(); ok(w.stage === 2 && w.quiet && !w.win && w.G === g, 'I know this must only stop the explaining'); ok(!(await p.locator('.fgk').count()), 'I know this still on the table'); turnKey = ''; continue; }
      await T('[data-first-next]'); await pause(120); ok(!(await p.locator('#again').count()), 'Show again offers a turn of the last stage'); turnKey = ''; continue;
    }
    if (s.res) { ended = true; ok(/won|win/i.test(await p.locator('#res h2').innerText()), 'result without a winner'); ok(await p.locator('#res [data-start="1"]').count() === 1, 'no Play on the result'); break; }
    ok(s.mil && s.bon && s.wt === 8, 'part of the table missing: track ' + s.mil + ' bonus ' + s.bon + ' wonders ' + s.wt); ok(!s.draft, 'draft in the first game'); if (!s.n && s.stage === 1) { ok(/^Most points win/.test(s.line) && s.lit === 0, 'the aim is not first, or more than the cards is lit: ' + s.line + ' ' + s.lit); ok(JSON.parse(s.G).pyr.length === 20, 'not 20 cards'); }
    const key = s.stage + ':' + s.n; if (key !== turnKey) { turnKey = key; turnTexts = new Set(); } turnTexts.add(s.line); ok(turnTexts.size <= 2, 'more than 2 texts in a turn'); Z.texts.add(s.line);
    ok(words(s.line) <= 12, 'over 12 words: ' + s.line); ok(!/^That works/.test(s.line), 'comment on my turn: ' + s.line); ok(!/^Take any glowing card.$/.test(s.line), 'no reason on the line'); ok(!s.cut, 'help line cut: ' + s.line);
    if (s.pend) { Z.taps += 2; if (s.pt === 'first') await T('[data-first]'); else { await T('#acts button'); await pause(60); if (await p.locator('#acts .arm').count()) await p.locator('#acts .arm').tap(); } await pause(100); continue; }
    ok(s.av === s.legal, 'glowing ' + s.av + ' but legal ' + s.legal);
    if (s.mark < 0 || JSON.parse(s.G).players[1].cards.some(c => TT[c])) rivalWar = true;
    const cards = p.locator('#pyr .card.av'), k = rnd(await cards.count()); await cards.nth(k).tap({ position: { x: 20, y: 12 } }); await pause(50); Z.taps++;
    const z = await p.evaluate(() => { const q = s => !!document.querySelector('#zoom ' + s), e = document.querySelector('.zone'); return { b: q('[data-a=build]:not([aria-disabled])'), s: q('[data-a=discard]'), w: q('.won'), tx: e && e.textContent, cut: e && e.scrollHeight > e.parentNode.clientHeight + 2 }; });
    ok(!z.cut, 'card slip text cut: ' + z.tx); ok(z.s && z.w, 'Sell or Wonder missing on the slip');
    if (!z.b && !z.s) { await p.locator('#zoom [data-a=build]').tap({ force: true }); await pause(40); const l = (await st()).line; ok(/You need \d+ coins/.test(l), 'no reason on a refused card: ' + l); continue; }
    await T(z.b && (!z.s || rnd(4)) ? '#zoom [data-a=build]' : '#zoom [data-a=discard]'); Z.taps++; Z.moves++; await pause(60);
    const a = await idle();
    if (!undone && !a.win && a.stage === 2) { await T('#fgundo'); await pause(60); const u = await idle(); ok(u.G === s.G, 'Undo is not the table before my move'); undone = true; Z.moves--; }
    if (undone && !resumed) { resumed = true; const g = (await idle()).G; await p.reload(); await pause(300); await p.evaluate(() => { window.AIDELAY = 10; }); ok(/Continue: stage 2 of 4/.test(await p.locator('[data-first-go]').innerText()), 'no Continue on the title'); await T('[data-first-go]'); await pause(120); const c = await idle(); ok(c.stage === 2 && c.G === g, 'did not come back to the same table'); }
  }
  { const o = opened.join(); ok(seed === 2 ? !opened.includes(2) : '1,2,3,4'.includes(o) && o && (seed > 1 || opened[0] === 1), 'opening cards shown: ' + o); } ok(ended, 'the game did not reach its result (guard ' + guard + ')'); if (seed !== 2) ok(undone && resumed, 'undo or resume not reached'); war += rivalWar ? 1 : 0;
  if (seed === 1) { await p.evaluate(() => TT_UI.showStart()); await T('#start [data-practise]'); await pause(300); ok(await p.evaluate(() => !!(GXST.state() && GXST.state().open)) || await p.locator('.gxst-card,.gxst-picker,[class*=gxst-p]').count(), 'Practise one rule does not open the list'); }
  await p.context().close();
}
(async () => {
  const b = await chromium.launch(), jobs = []; for (let s = 1; s <= SEEDS; s++) for (const v of (process.argv[3] ? [[+process.argv[3], +process.argv[4]]] : [[402, 724], [375, 667]])) jobs.push([v, s]);
  for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map(([v, s]) => run(b, v, s).catch(e => probs.push(v[0] + ' seed ' + s + ': ' + e.message.slice(0, 200)))));
  for (const k in sum) if (+k) console.log('stage', k, 'games', sum[k].games, 'my moves', sum[k].moves, 'taps', sum[k].taps, 'different texts', sum[k].texts.size, '\n   ' + [...sum[k].texts].join('\n   '));
  if (war < jobs.length * 2 / 3) probs.push('the rival used the war track in only ' + war + ' of ' + jobs.length + ' games');   // it cannot when I take every red card it can pay for
  await b.close(); [...new Set(probs)].forEach(x => console.log('FAIL', x)); console.log(probs.length ? 'FAIL ' + probs.length : 'PASS first-ui-test'); process.exit(probs.length ? 1 : 0);
})();
