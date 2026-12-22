// The journey with real taps: node journey-test.js [part ...] [sizes]    parts: road (title, map, cards, lost twice, go on, my wagon, old save), scenes (every scene, every line), play (whole games by taps)
// Default: road and scenes at 402x724, 2048x1146, 375x667, 1366x768. play is slower: node journey-test.js play:c1,c5,c10 402x724
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), LIVE = path.join(__dirname, '../../games/cauldron-fair');
const A = process.argv.slice(2), SIZES = (A.find(a => /^\d+x/.test(a)) || '402x724,2048x1146,375x667,1366x768').split(','), PARTS = A.filter(a => !/^\d+x/.test(a)); if (!PARTS.length) PARTS.push('road', 'scenes');
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? path.join(__dirname, 'cauldron-fair.html') : path.join(LIVE, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': u === '/' ? 'text/html' : /webp$/.test(f) ? 'image/webp' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let bad = 0, n = 0; const KEY = 'gns-campaign-cauldron';
async function open(b, size, who) {
  const [W, H] = size.split('x').map(Number), touch = W < 600, c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch }), p = await c.newPage();
  const ok = (x, m) => { n++; if (!x) { bad++; console.log('FAIL ' + size + ' ' + who + ': ' + m); } }; p.on('pageerror', e => ok(false, 'page error ' + e.message)); p.on('console', m => m.type() === 'error' && /story/.test(m.text()) && ok(false, m.text())); p.setDefaultTimeout(12000);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/?story=none'); await p.waitForSelector('[data-a=story]');
  return { c, p, W, H, touch, ok, J: (f, a) => p.evaluate(f, a), tap: s => touch ? p.tap(s) : p.click(s), txt: s => p.textContent(s) };
}
const skip = async t => { await t.p.waitForSelector('.gxs-skip'); await t.tap('.gxs-skip'); await t.p.waitForFunction(() => !document.querySelector('.gxs-root')); };
async function road(b, size) {
  const t = await open(b, size, 'road'), { p, J, ok, tap, txt } = t;
  ok(/Journey: 20 stops/.test(await txt('[data-a=story]')), 'the title offers the journey'); await tap('[data-a=story]'); await p.waitForSelector('.gxj-call');
  ok(await J(() => document.querySelectorAll('.gxj-stop').length) === 20 && !(await p.$('.gxc-node')), '20 stops, no dotted map');
  await J(() => document.querySelector('[data-stop="6"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); ok(/Win stop 6 first/.test(await txt('.gxj-card')), 'a shut stop says why'); await tap('.gxj-x');
  await tap('.gxj-call .gxj-go'); await tap('.gxj-row .gxj-go'); await p.waitForSelector('.gxs-text'); ok(/Three hundred years/.test(await txt('.gxs-text')), 'the opening comes before stop 1'); await tap('.gxs-go'); ok(/ONE/.test(await txt('.gxs-text')), 'a tap goes on'); await skip(t);
  await p.waitForFunction(() => GXC.active() && window.G && UI.camp); ok(await J(() => G.players[1].name === 'Wynne' && G.players[1].ai === 's' + CAMPAIGN.chapters[0].opponent.skill[1] + ':wynne' && G.fcard === 'lucky7' && UI.coach.level === 'full'), 'stop 1: Wynne on Medium, Lucky Seven, all tips');
  const end = won => J(w => { G.phase = 'over'; G.over = true; G.winner = w ? 0 : 1; G.winners = [G.winner]; G.players[0].vp = w ? 50 : 20; G.players[1].vp = w ? 41 : 45; if (UI.camp.goal.k === 'bought') G.hist.push({ seat: 0, round: 1, space: 9, bought: Array(9).fill('O1') }); closeRS(true); GXC.finish(G); }, won);
  for (let k = 0; k < 2; k++) { await end(false); await p.waitForSelector('.gxs-text'); ok(/one too many/.test(await txt('.gxs-text')), 'lost: Wynne says so'); await skip(t); await p.waitForSelector('.gxj-card'); const s = await txt('.gxj-row'); ok(/Easier/.test(s) === (k === 1) && /Go on/.test(s) === (k === 1), 'easier and go on only after two losses');
    await tap(k ? '.gxj-row .gxj-sec:has-text("Easier")' : '.gxj-row .gxj-go'); await p.waitForFunction(() => GXC.active() && G.phase !== 'over'); ok(!(await p.$('.gxs-root')), 'the scene before is not told twice'); }
  ok(await J(() => GXC.active().easy && GXC.active().opponent.skill < CAMPAIGN.chapters[0].opponent.skill[1]), 'the easier game is easier');
  await end(true); await skip(t); await p.waitForSelector('.gxj-card'); ok(/Stop 1 done/.test(await txt('.gxj-card')), 'won');
  await tap('.gxj-row .gxj-go'); await p.waitForSelector('h3:has-text("Genuine Rubies")'); await tap('.gxj-row .gxj-go'); await skip(t); ok(await J(() => G.players.every(q => q.rubies >= 4)), 'stop 2: four rubies each');
  await end(true); await skip(t); await p.waitForSelector('.gxj-card'); ok(/Mossback bag/.test(await txt('.gxj-card')), 'the prize of stop 2 is said'); await tap('.gxj-row .gxj-sec:has-text("Map")'); await p.waitForSelector('.gxj-call');
  // my wagon: two bottles, the new bag, back to the plain one
  await tap('.gxj-hb'); ok(/2 of 20 bottles/.test(await txt('.gxj-card')), 'two bottles'); const w = await J(() => { const c = document.querySelector('.gxj-card').getBoundingClientRect(), q = document.querySelector('.gxj-cb'); return c.top >= 0 && c.bottom <= innerHeight + 1 && q.scrollWidth <= q.clientWidth + 1 && q.scrollHeight <= q.clientHeight + 1; }); ok(w, 'my wagon fits');
  ok(await J(() => document.querySelectorAll('.wg:not([disabled])').length) === 3, 'only what was won can be chosen'); await tap('.wg[data-id="plain"]'); ok(await J(() => unl('cardback') === null), 'plain bag again'); await tap('.wg[data-id="moss-bag"]'); ok(await J(() => unl('cardback')) === 'moss-bag', 'moss bag chosen'); await tap('.gxj-x');
  const at = k => J(([k, KEY]) => { const ch = {}; CAMPAIGN.chapters.slice(0, k).forEach(c => ch[c.id] = { beaten: true, stars: 2, tries: 1, losses: 0 }); localStorage.setItem(KEY, JSON.stringify({ v: 1, road: 1, ch, unlocked: [] })); GXC.load(); GXC.open(); }, [k, KEY]);
  await at(4); await tap('.gxj-call .gxj-go'); await tap('.gxj-row .gxj-go'); await skip(t); await end(true); await skip(t); await p.waitForSelector('h3:has-text("Stop 5 done")');
  await tap('.gxj-row .gxj-go'); await p.waitForSelector('h3:has-text("Under a Feather")'); await tap('.gxj-row .gxj-go'); await p.waitForSelector('.gxs-text'); ok(/went bang/.test(await txt('.gxs-text')), 'the scene between the regions'); await skip(t);
  for (let k = 0; k < 2; k++) { await end(false); await skip(t); await p.waitForSelector('.gxj-card'); if (!k) { await tap('.gxj-row .gxj-go'); await p.waitForFunction(() => GXC.active() && G.phase !== 'over'); } } await tap('.gxj-row .gxj-sec:has-text("Go on")'); await p.waitForSelector('h3:has-text("What?")'); await tap('.gxj-x'); await tap('.gxj-hb'); ok(/5 of 20/.test(await txt('.gxj-card')), 'a stop that was passed brings no bottle'); await tap('.gxj-x');
  // the last stop: the ending
  await at(19); await tap('.gxj-call .gxj-go'); await tap('.gxj-row .gxj-go'); await skip(t); await end(true); await p.waitForSelector('.gxs-text'); await tap('.gxs-go'); await tap('.gxs-go'); ok(/ROOTS/.test(await txt('.gxs-text')), 'the ending follows the last win'); await skip(t); await p.waitForSelector('h3:has-text("Stop 20 done")'); await tap('.gxj-row .gxj-go'); await p.waitForSelector('.gxj-call'); ok(/louder/.test(await txt('.gxj-call')), 'the journey is done');
  // the old story's save
  await J(KEY => { localStorage.setItem(KEY, JSON.stringify({ v: 1, ch: { c1: { beaten: true, stars: 3 }, c2: { beaten: true, stars: 2 }, c3: { beaten: true, stars: 1 }, c4: { beaten: true, stars: 3 }, c5: { beaten: false, stars: 0, losses: 2 } }, unlocked: ['cardback:moss-bag'], last: 'c5' })); }, KEY); await p.reload(); await p.waitForSelector('[data-a=story]'); ok(/stop 7 of 20/.test(await txt('[data-a=story]')), 'an old save keeps its place'); await tap('[data-a=story]'); ok(await J(() => GXC.progress().ch.c1.stars === 3 && GXC.progress().ch.c4.stars === 3), 'and its stars');
  await tap('.gxj-lv button:has-text("Hard")');
  // every card fits, every rule reaches the table
  for (let i = 0; i < 20; i++) { const s = await J(i => { GXJ.card(CAMPAIGN.chapters[i]); const c = document.querySelector('.gxj-card').getBoundingClientRect(), q = document.querySelector('.gxj-cb'), t = document.querySelector('.gxj-card').textContent; return { fit: c.top >= 0 && c.bottom <= innerHeight + 1 && q.scrollHeight <= q.clientHeight + 1 && q.scrollWidth <= q.clientWidth + 1, t }; }, i); ok(s.fit, 'card of stop ' + (i + 1) + ' does not fit'); ok(/Goal/.test(s.t) && /New/.test(s.t) && !/undefined|NaN/.test(s.t), 'card text ' + (i + 1));
    const g = await J(i => { GXJ.shut(); const c = CAMPAIGN.chapters[i], d = GXJ.prepare(c); GXC.close(); campStart(d); const s = c.setup, r = JSON.stringify(G.rule || null) === JSON.stringify(s.rule || null) && JSON.stringify(G.sets) === JSON.stringify(s.sets) && G.np === s.players && !!G.opts.tubes === !!s.tubes && G.players.slice(1).every((p, k) => p.ai === 's' + c.opponent.skill[2] + ':' + [c.opponent.cast].concat(s.with || [])[k]) && new Set(G.players.map(p => p.char)).size === G.np; UI.camp = null; return r; }, i); ok(g, 'books, rule and rivals of stop ' + (i + 1) + ' are on the table'); await J(() => GXC.open()); }
  for (let i = 0; i < 20; i++) { await at(i); const s = await J(() => { const R = s => document.querySelector(s).getBoundingClientRect(), a = R('.gxj-call'), m = R('.gxj-me image'), h = R('.gxj-head').bottom; return { on: a.left >= 0 && a.right <= innerWidth && a.top >= h && a.bottom <= innerHeight, me: Math.max(0, Math.min(a.right, m.right) - Math.max(a.left, m.left) - 4) * Math.max(0, Math.min(a.bottom, m.bottom) - Math.max(a.top, m.top) - 4) }; }); ok(s.on, 'plate off the screen at stop ' + (i + 1)); ok(!s.me, 'plate over me at stop ' + (i + 1)); }
  // the quick game is what it was: no journey rule leaks into Play
  await J(() => { GXC.close(); showStart(); }); const q = await J(() => { newGame('vs', optObj()); return !G.rule && !UI.camp && G.players.slice(1).every(p => /^(easy|normal|hard)$/.test(p.ai)); }); ok(q, 'Play has no journey rules');
  await t.c.close();
}
async function scenes(b, size) {
  const t = await open(b, size, 'scenes'), { p, J, ok } = t, min = t.W < 600 ? 14 : 16;
  const r = await J(async min => { const out = [], wait = ms => new Promise(r => setTimeout(r, ms)), L = Object.keys(JSTORY.scenes).map(k => [k]); let n = 0; document.documentElement.classList.add('gx-reduce'); Object.keys(JSTORY.stops).forEach(k => L.push([k, 'before'], [k, 'won'], [k, 'won', 'close'], [k, 'won', 'big'], [k, 'lost']));
    for (const q of L) { let over = 0; GXStory.play(q[0], q[1], () => over++, q[2]); await wait(45); for (let i = 0; GXStory.now && i < 40; i++) { n++; const id = q.join(':') + ' line ' + i, B = document.querySelector('.gxs-label'), T = document.querySelector('.gxs-text'), s = document.querySelector('.gxs-stage').getBoundingClientRect(), l = B.getBoundingClientRect(), nm = document.querySelector('.gxs-name');
          if (l.bottom > innerHeight + 1 || l.right > innerWidth + 1 || T.scrollWidth > T.clientWidth + 1 || B.scrollHeight > B.clientHeight + 2) out.push(id + ': words cut off'); if (parseFloat(getComputedStyle(T).fontSize) < min || parseFloat(getComputedStyle(nm).fontSize) < min) out.push(id + ': small letters'); if (!nm.hidden && nm.classList.contains('gxs-off')) out.push(id + ': the speaker is not there');
          document.querySelectorAll('.gxs-actor').forEach(a => { const r = a.getBoundingClientRect(), m = r.left + r.width / 2; if (m > s.left && m < s.right && (r.left + r.width * .2 < s.left || r.right - r.width * .2 > s.right || r.top < s.top)) out.push(id + ': ' + a.dataset.who + ' is cut off'); }); if (s.height < innerHeight * .4) out.push(id + ': small stage'); document.querySelector('.gxs-go').click(); await wait(4); } if (over !== 1) out.push(q.join(':') + ': does not end once'); }
    return { out, n }; }, min);
  n += r.n; r.out.forEach(m => ok(false, m)); ok(r.n > 200, 'only ' + r.n + ' lines seen'); await t.c.close();
}
// a whole game by taps: every move is a touch on what is on the screen (the finger of tap-play.js, draws while the risk is 30 % or less)
async function play(b, size, id) {
  const t = await open(b, size, id), { p, J, ok, tap } = t, i = await J(id => CAMPAIGN.chapters.findIndex(c => c.id === id), id), t0 = Date.now(), shots = process.env.SHOTS, PICK = require('./tap-play.js').PICK;
  await J(([k, KEY]) => { const ch = {}; CAMPAIGN.chapters.slice(0, k).forEach(c => ch[c.id] = { beaten: true, stars: 2, tries: 1, losses: 0 }); localStorage.setItem(KEY, JSON.stringify({ v: 1, road: 1, level: 'easy', ch, unlocked: [] })); GXC.load(); AIDELAY = 60; UI.pullMs = 0; window.__tapmode = 'journey'; }, [i, KEY]);
  await tap('[data-a=story]'); await tap('.gxj-call .gxj-go'); await tap('.gxj-row .gxj-go'); while (await p.waitForSelector('.gxs-go', { timeout: 1200 }).catch(() => null)) await tap('.gxs-go'); await p.waitForFunction(() => GXC.active() && window.G);
  let taps = 0, idle = 0, over = false; const covered = {};
  while (Date.now() - t0 < 270000) {
    const r = await p.evaluate(PICK).catch(e => ({ wait: 1, err: e.message })); if (r.done) { over = true; break; }
    if (r.wait || !r.ok) { if (!r.wait) covered[r.why + ' under ' + r.under] = 1; if (++idle > 160) { ok(false, 'stands still: ' + JSON.stringify(r)); if (shots) await p.screenshot({ path: path.join(shots, 'stuck-' + id + '-' + t.W + '.png') }); break; } await p.waitForTimeout(80); continue; } idle = 0;
    if (shots && !t.shot && await J(() => G.round === 4 && G.phase === 'brew' && G.players[0].pot.length === 3)) { t.shot = 1; await p.screenshot({ path: path.join(shots, 'play-' + id + '-' + t.W + '.png') }); }
    t.touch ? await p.touchscreen.tap(r.cx, r.cy) : await p.mouse.click(r.cx, r.cy); taps++; await p.waitForTimeout(110);
  }
  ok(over, 'the game does not end'); const g = await J(() => ({ w: G.winner, s: G.players.map(q => q.vp), e: CF.checkInvariants(G) })); ok(!g.e.length, g.e.join());
  if (over) { await tap('[data-a=campfin]'); await p.waitForSelector('.gxs-text'); await skip(t); await p.waitForSelector('.gxj-card h3:has-text("Stop"), .gxj-card h3:has-text("Not this")'); if (shots) await p.screenshot({ path: path.join(shots, 'end-' + id + '-' + t.W + '.png') }); }
  console.log(size + ' ' + id + ': ' + (g.w === 0 ? 'won' : 'lost') + ' ' + g.s.join(' to ') + ', ' + taps + ' touches, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s' + (Object.keys(covered).length ? ', covered for a moment: ' + Object.keys(covered).slice(0, 4).join('; ') : '')); await t.c.close();
}
srv.listen(0, async () => {
  const b = await chromium.launch(), jobs = []; SIZES.forEach(s => PARTS.forEach(q => { if (q === 'road') jobs.push(() => road(b, s)); else if (q === 'scenes') jobs.push(() => scenes(b, s)); else q.replace('play:', '').split(',').forEach(id => jobs.push(() => play(b, s, id))); }));
  await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) await j().catch(e => { bad++; console.log('FAIL stopped: ' + e.message.split('\n').slice(0, 5).join(' ')); }); }));
  await b.close(); srv.close(); console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n); process.exit(bad ? 1 : 0);
});
