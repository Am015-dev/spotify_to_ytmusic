// The journey with real taps (story-test.js is the name build-all.py knows): node story-test.js [402x724,2048x1146]   pictures: SHOTS=<dir>
// title -> map -> stop card -> story -> duel played to its end by taps -> story -> result -> next stop; a shut stop; two losses and the easier game; an old
// 12-stop save keeps its place; all 20 cards and every scene fit; the plate never covers my piece; stop 1, a middle stop and a boss are played to the end.
const { chromium } = require('playwright'), path = require('path');
const SIZES = (process.argv[2] || '402x724,2048x1146,375x667,1366x768').split(',').map(s => s.split('x').map(Number)), URL = 'file://' + path.join(__dirname, 'onyx-atelier.html'), SHOTS = process.env.SHOTS;
let bad = 0, n = 0;
async function open(b, W, H, seen) {
  const touch = W < 600, c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(9000);
  const T = { W, p, c, ok: (x, m) => { n++; if (!x) { bad++; console.log('  FAIL ' + W + 'x' + H + ': ' + m); } }, J: (f, a) => p.evaluate(f, a), tap: async s => { const l = p.locator(s).first(); await l.waitFor({ state: 'visible' }); await (touch ? l.tap() : l.click()); }, txt: s => p.textContent(s) };
  p.on('pageerror', e => T.ok(false, 'page error ' + e.message));
  await p.addInitScript(() => { window.AIDELAY = 0; }); await p.goto(URL); await T.J(() => { window.AIDELAY = 0; });
  T.save = done => T.J(d => { const ch = {}; d.forEach(k => ch[k] = { beaten: true, stars: 2, tries: 1, losses: 0 }); localStorage.setItem('gns-campaign-onyx-atelier', JSON.stringify({ v: 1, ch, unlocked: [], last: null })); GXC.load(); GXC.open(); }, done);
  T.told = async want => { let k = 0; if (want) await p.waitForSelector('.gxs-root', { timeout: 5000 }).catch(() => T.ok(false, 'no scene ' + want)); while (await p.$('.gxs-root')) { await T.tap('.gxs-go'); if (++k > 60) { T.ok(false, 'the story does not end'); break; } } return k; };
  return T;
}
// my side is played by taps: the move is the hint's, the fingers are real
async function play(T, strong) {
  const { p, J, tap } = T; let same = 0, last = '', turns = 0;
  for (;;) {
    const s = await J(k => { const U = OA_TEST.U, G = U.G; if (G.over) return { over: 1 }; const me = G.turn === 0 && !U.busy; return { me, key: JSON.stringify([G.n, G.board, G.pend, G.pl]), m: me ? OAI.pick(OE.clone(G), k)[0] : null }; }, strong ? 'hard' : 'normal');
    if (s.over) return turns; if (!s.me) { await p.waitForTimeout(60); if (++same > 250) { T.ok(false, 'the rival does not move'); return turns; } continue; }
    if (s.key === last && ++same > 6) { T.ok(false, 'a tap did nothing: ' + JSON.stringify(s.m)); await J(m => OA_TEST.act(m), s.m); } if (s.key !== last) same = 0; last = s.key; turns++;
    const m = s.m, card = async q => { if (!(await p.locator(q).first().isVisible())) await tap('#dock [data-w="mkt"]'); await tap(q); }, S = ':is(#sheet,.modal)';
    try {
      if (m.t === 'take') { for (const c of m.cells) await tap(`#board [data-cell="${c}"]`); await tap('#takebtn'); }
      else if (m.t === 'reserve') { await tap(`#board [data-cell="${m.gold}"]`); await card(m.deck ? `[data-deck="${m.l}"]` : `.card[data-l="${m.l}"][data-i="${m.i}"]`); }
      else if (m.t === 'buy') { if (m.res === undefined) await card(`.card[data-l="${m.l}"][data-i="${m.i}"]`); else { await tap('#resbtn'); await tap(`[data-r="${m.res}"]`); } await tap(S + ' [data-buy]'); }
      else if (m.t === 'wild' || m.t === 'disc') await tap(`#me .col[data-c="${m.c}"]`); else if (m.t === 'steal') await tap(`#rival .col[data-c="${m.c}"]`);
      else if (m.t === 'tok') await tap(`#board [data-cell="${m.cell}"]`); else if (m.t === 'royal') await tap(`[data-pick="${m.id}"]`);
      else if (m.t === 'fav') { await tap('[data-fav]'); await tap(`#board [data-cell="${m.cell}"]`); } else if (m.t === 'refill') await tap('#refillbtn'); else await J(x => OA_TEST.act(x), m);
    } catch (e) { T.ok(false, 'tap ' + JSON.stringify(m) + ' ' + e.message.split('\n')[0]); await J(x => { OA_TEST.closeSheet(); OA_TEST.act(x); }, m); }
    await p.waitForTimeout(50);
  }
}
const end = (T, won) => T.J(w => { const G = OA_TEST.U.G; G.over = { winner: w ? 0 : 1, how: 'points' }; OST.over(G); }, won), shot = (T, k) => SHOTS && (T.W === 402 || T.W === 2048) ? T.p.screenshot({ path: path.join(SHOTS, k + '-' + T.W + '.png') }) : null;
async function flow(b, W, H) {
  const T = await open(b, W, H), { p, J, tap, ok, txt } = T;
  await tap('#title [data-t="story"]'); await p.waitForSelector('.gxj-call'); ok(await J(() => document.querySelectorAll('.gxj-stop').length) === 20, '20 stops'); ok(/Stop 1/.test(await txt('.gxj-call')), 'stop 1 is next'); ok(!(await p.$('.gxc-node')), 'the old map is gone');
  await J(() => document.querySelector('[data-stop="5"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); ok(/Win stop 5 first/.test(await txt('.gxj-card')) && !(await p.$('.gxj-row .gxj-go')), 'a shut stop has no Play'); await tap('.gxj-x');
  await tap('.gxj-call .gxj-go'); ok(/Pip/.test(await txt('.gxj-card')), 'card names the rival'); await tap('.gxj-row .gxj-go'); ok(await T.told('before stop 1') >= 10, 'opening and stop 1 are told');
  await p.waitForFunction(() => GXC.active() && OA_TEST.U.camp); ok(/Stop 1|Lesson|Tap|Beat/.test(await txt('#obj')), 'goal strip');
  for (let k = 0; k < 2; k++) { await end(T, false); await T.told('lost'); await p.waitForSelector('.gxj-card'); ok(/Not this time/.test(await txt('.gxj-card')), 'lost: says so'); ok(!!(await p.$('.gxj-row .gxj-sec:has-text("Easier")')) === (k === 1), 'easier game only after 2 losses'); await tap(k ? '.gxj-row .gxj-sec:has-text("Easier")' : '.gxj-row .gxj-go'); await p.waitForFunction(() => GXC.active() && !OA_TEST.U.G.over); ok(!(await p.$('.gxs-root')), 'the scene before a stop comes once'); }
  ok(await J(() => GXC.active().easy === true && OA_TEST.U.level < CAMPAIGN.chapters[0].opponent.skill[1] + .001), 'the easier game runs');
  await end(T, true); await T.told('won'); await p.waitForSelector('.gxj-card'); ok(/Stop 1 done/.test(await txt('.gxj-card')), 'won: says so'); await tap('.gxj-row .gxj-go'); await p.waitForSelector('.gxj-card h3:has-text("Lamp Room")'); ok(await J(() => GXC.progress().ch.c1.beaten && GXC.progress().ch.c1.lv === 'medium' && OCHAIN()[0].done), 'saved, and the stone hangs on the chain'); await tap('.gxj-x');
  await tap('.gxj-bx button:has-text("My chain")'); ok(/1of 20 stones/.test(await txt('.gxj-card')), 'my chain'); await tap('.gxj-x');
  // the 12-stop story up to its chapter 7: goes on after that stop, keeps what was won
  await J(() => { const ch = {}; ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'].forEach(k => ch[k] = { beaten: true, stars: 3, tries: 1, losses: 0 }); localStorage.setItem('gns-campaign-onyx-atelier', JSON.stringify({ v: 1, ch, unlocked: ['cardback:ruby'], last: 'c7' })); }); await p.reload(); await J(() => GXC.open()); ok(/Stop 10/.test(await txt('.gxj-call')), 'an old save goes on at its place: ' + await txt('.gxj-call')); ok(await J(() => GXC.unlocked().some(u => u.id === 'ruby') && GXC.progress().ch.c7.stars === 3), 'old prizes stay');
  await tap('.gxj-lv button:has-text("Hard")'); await tap('.gxj-call .gxj-go'); ok(/Tough rival/.test(await txt('.gxj-card')), 'Hard: tougher');
  for (let i = 0; i < 20; i++) { const s = await J(i => { GXJ.card(GXC.data().chapters[i]); const c = document.querySelector('.gxj-card').getBoundingClientRect(), b = document.querySelector('.gxj-cb'), t = document.querySelector('.gxj-card').textContent; return { fit: c.top >= 0 && c.bottom <= innerHeight + 1 && b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1, t }; }, i); ok(s.fit, 'card of stop ' + (i + 1) + ' does not fit'); ok(/Goal/.test(s.t) && /New/.test(s.t) && !/undefined|NaN/.test(s.t), 'card text of stop ' + (i + 1)); }
  const ids = await J(() => CAMPAIGN.chapters.map(c => c.id));
  for (let i = 0; i < 20; i++) { await T.save(ids.slice(0, i)); const s = await J(i => { const R = s => document.querySelector(s).getBoundingClientRect(), a = R('.gxj-call'), hit = b => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left) - 4) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) - 4), h = R('.gxj-head').bottom; return { on: a.left >= 0 && a.right <= innerWidth && a.top >= h && a.bottom <= innerHeight, me: hit(R('.gxj-me image')), nb: [i - 1, i + 1].filter(k => k >= 0 && k < 20).map(k => hit(R('[data-stop="' + k + '"] .top'))) }; }, i); ok(s.on, 'plate off screen at stop ' + (i + 1)); ok(!s.me, 'plate over my piece at stop ' + (i + 1)); ok(!s.nb.some(Boolean), 'plate over a neighbour at stop ' + (i + 1)); }
  await T.c.close();
}
// every scene: opened, every line fits its label, nobody is cut, the words are big and dark enough
async function scenes(b, W, H) {
  const T = await open(b, W, H), { p, J, ok } = T, list = await J(() => Object.keys(JSTORY.scenes).map(k => [k]).concat(...Object.keys(JSTORY.stops).map(k => [[k, 'before'], [k, 'won'], [k, 'won', 'close'], [k, 'won', 'big'], [k, 'lost']])));
  for (const q of list) {
    await J(q => { window.TOLD = 0; GXStory.play(q[0], q[1], () => { window.TOLD = 1; }, q[2]); }, q); await p.waitForSelector('.gxs-root'); await p.waitForTimeout(45);
    for (let k = 0; k < 30 && await p.$('.gxs-root'); k++) {
      const s = await J(() => { const R = e => e.getBoundingClientRect(), r = document.querySelector('.gxs-root'), t = r.querySelector('.gxs-text'), L = R(r.querySelector('.gxs-label')), g = R(r.querySelector('.gxs-go')), x = R(t), st = R(r.querySelector('.gxs-stage')), min = innerWidth < 600 ? 14 : 16, out = [];
        if (x.bottom > g.top + 2 && x.right > g.left && x.width) { const a = document.createRange(); a.selectNodeContents(t); if ([...a.getClientRects()].some(c => c.bottom > g.top + 2 && c.right > g.left)) out.push('words under the button'); } if (L.bottom > innerHeight + 1 || L.right > innerWidth + 1 || L.left < 0) out.push('label off screen'); if (t.scrollHeight > t.clientHeight + 2) out.push('words cut');
        r.querySelectorAll('.gxs-text,.gxs-name,.gxs-go,.gxs-skip').forEach(e => { if (parseFloat(getComputedStyle(e).fontSize) < min) out.push(e.className + ' ' + getComputedStyle(e).fontSize); });
        r.querySelectorAll('.gxs-actor').forEach(e => { const c = R(e), m = c.width * .2; if (c.left + m < st.left - 2 || c.right - m > st.right + 2 || c.top < st.top - 4) out.push('somebody is cut'); }); return out; });
      ok(!s.length, q.join(' ') + ' line ' + (k + 1) + ': ' + s.join(', ')); await J(() => document.querySelector('.gxs-go').click()); await p.waitForTimeout(12);
    }
    ok(await J(() => window.TOLD === 1), q.join(' ') + ' does not end');
  }
  await T.c.close();
}
async function stop(b, W, H, i) {   // one stop from the plate on the map to the result, every move a tap
  const T = await open(b, W, H), ids = await T.J(() => CAMPAIGN.chapters.map(c => c.id)); await T.save(ids.slice(0, i)); await T.tap('.gxj-lv button:has-text("Easy")'); await T.tap('.gxj-call .gxj-go'); await T.tap('.gxj-row .gxj-go'); await T.told('before stop ' + (i + 1));
  await T.p.waitForFunction(() => OA_TEST.U.camp); await shot(T, 'stop' + (i + 1)); const t = await play(T, i > 14), o = await T.J(() => OA_TEST.U.G.over); await T.told('after stop ' + (i + 1)); await T.p.waitForSelector('.gxj-card'); await shot(T, 'end' + (i + 1));
  const r = await T.txt('.gxj-card'); T.ok(o.winner === 0 ? /done/.test(r) : /Not this time/.test(r), 'stop ' + (i + 1) + ' result'); console.log(`  stop ${i + 1} at ${W}x${H}: ${t} taps of mine, ${o.winner === 0 ? 'won' : 'lost'} by ${o.how}`); await T.c.close();
}
(async () => {
  const b = await chromium.launch(), jobs = []; SIZES.forEach(([W, H]) => { jobs.push(['flow', () => flow(b, W, H), W]); if (W === 402 || W === 2048) { jobs.push(['scenes', () => scenes(b, W, H), W]); [0, 8, 19].forEach(i => jobs.push(['stop ' + (i + 1), () => stop(b, W, H, i), W])); } });
  await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) await j[1]().catch(e => { bad++; console.log('  FAIL ' + j[2] + ' ' + j[0] + ' stopped: ' + e.message.split('\n').slice(0, 3).join(' ')); }); }));
  await b.close(); console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n); process.exit(bad ? 1 : 0);
})();
