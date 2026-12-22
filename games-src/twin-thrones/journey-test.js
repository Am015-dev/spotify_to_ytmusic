// The journey with real taps: node journey-test.js [part ...] [sizes]    parts: road (title, map, cards, lost twice, go on, monument, old save), scenes (every scene, every line), play (whole games by taps)
// Default: road and scenes at 402x724, 2048x1146, 375x667, 1366x768. play is slower: node journey-test.js play:c1,c5,c10 402x724
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), LIVE = path.join(__dirname, '../../games/twin-thrones');
const A = process.argv.slice(2), SIZES = (A.find(a => /^\d+x/.test(a)) || '402x724,2048x1146,375x667,1366x768').split(','), PARTS = A.filter(a => !/^\d+x/.test(a)); if (!PARTS.length) PARTS.push('road', 'scenes');
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? path.join(__dirname, 'twin-thrones.html') : path.join(LIVE, u); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': u === '/' ? 'text/html' : /webp$/.test(f) ? 'image/webp' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let bad = 0, n = 0; const KEY = 'gns-campaign-twin-thrones';
async function open(b, size, who) {
  const [W, H] = size.split('x').map(Number), touch = W < 600, c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch }), p = await c.newPage();
  const ok = (x, m) => { n++; if (!x) { bad++; console.log('FAIL ' + size + ' ' + who + ': ' + m); } }; p.on('pageerror', e => ok(false, 'page error ' + e.message)); p.on('console', m => m.type() === 'error' && /story/.test(m.text()) && ok(false, m.text())); p.setDefaultTimeout(12000);
  await p.goto('http://127.0.0.1:' + srv.address().port + '/?story=none'); await p.waitForSelector('[data-story]');
  return { c, p, W, H, touch, ok, J: (f, a) => p.evaluate(f, a), tap: s => touch ? p.tap(s) : p.click(s), txt: s => p.textContent(s) };
}
const skip = async t => { await t.p.waitForSelector('.gxs-skip'); await t.tap('.gxs-skip'); await t.p.waitForFunction(() => !document.querySelector('.gxs-root')); };
async function road(b, size) {
  const t = await open(b, size, 'road'), { p, J, ok, tap, txt } = t;
  ok(/Journey/.test(await txt('[data-story]')), 'the title offers the journey'); await tap('[data-story]'); await p.waitForSelector('.gxj-call');
  ok(await J(() => document.querySelectorAll('.gxj-stop').length) === 20 && !(await p.$('.gxc-node')), '20 stops, no dotted map');
  await J(() => document.querySelector('[data-stop="6"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); ok(/Win stop 6 first/.test(await txt('.gxj-card')), 'a shut stop says why'); await tap('.gxj-x');
  await tap('.gxj-call .gxj-go'); await tap('.gxj-row .gxj-go'); await p.waitForSelector('.gxs-text'); ok(/ruled the Blue Hill/.test(await txt('.gxs-text')), 'the opening comes before stop 1'); await tap('.gxs-go'); ok(/149|forty-nine/.test(await txt('.gxs-text')), 'a tap goes on'); await skip(t);
  await p.waitForFunction(() => GXC.active() && TT_UI.U.G && TT_UI.U.camp); ok(await J(() => TT_UI.U.G.players.every(q => q.wonders.length === 4) && TT_UI.U.camp.opponent.skill === CAMPAIGN.chapters[0].opponent.skill[1]), 'stop 1: four wonders lie ready, rival on Medium');
  const end = won => J(w => { const G = TT_UI.U.G; G.players[0].coins = w ? 90 : 0; G.players[1].coins = w ? 0 : 90; G.over = true; G.pend = []; G.winner = w ? 0 : 1; G.reason = 'points'; if (w) G.mil = 3; GXC.finish(G); }, won);
  for (let k = 0; k < 2; k++) { await end(false); await p.waitForSelector('.gxs-text'); ok(/I won/.test(await txt('.gxs-text')), 'lost: Pell says so'); await skip(t); await p.waitForSelector('.gxj-card'); const s = await txt('.gxj-row'); ok(/Easier/.test(s) === (k === 1) && /Go on/.test(s) === (k === 1), 'easier and go on only after two losses');
    await tap(k ? '.gxj-row .gxj-sec:has-text("Easier")' : '.gxj-row .gxj-go'); await p.waitForFunction(() => GXC.active() && !TT_UI.U.G.over); ok(!(await p.$('.gxs-root')), 'the scene before is not told twice'); }
  ok(await J(() => GXC.active().easy && GXC.active().opponent.skill < CAMPAIGN.chapters[0].opponent.skill[1]), 'the easier game is easier');
  await end(true); await skip(t); await p.waitForSelector('.gxj-card'); ok(/Stop 1 done/.test(await txt('.gxj-card')), 'won'); ok(await J(() => TT_PLACE.grown.n) === 1, 'both cities have grown by one');
  await tap('.gxj-row .gxj-go'); await p.waitForSelector("h3:has-text(\"Orrin's Quarry\")"); await tap('.gxj-x');
  // a boss: monument once, both hills
  const at = (k, m) => J(([k, m, KEY]) => { const ch = {}; CAMPAIGN.chapters.slice(0, k).forEach(c => ch[c.id] = { beaten: true, stars: 2, tries: 1, losses: 0 }); localStorage.setItem(KEY, JSON.stringify({ v: 1, road: 1, ch, unlocked: [] })); localStorage.setItem('tt_monuments', JSON.stringify(m)); GXC.load(); GXC.open(); }, [k, m, KEY]);
  await at(4, []); await tap('.gxj-call .gxj-go'); await tap('.gxj-row .gxj-go'); await skip(t); await end(true); await skip(t); await p.waitForSelector('.tt-mon'); await tap('.tt-mon >> nth=1'); await p.waitForSelector('h3:has-text("Stop 5 done")'); ok(await J(() => TT_PLACE.grown.mon[0]) === 'garden', 'my monument stands');
  await tap('.gxj-row .gxj-go'); await p.waitForSelector('h3:has-text("The Toll")'); await tap('.gxj-row .gxj-go'); await p.waitForSelector('.gxs-text'); ok(/ahead/.test(await txt('.gxs-text')), 'the scene between the regions'); await skip(t); ok(await J(() => TT_UI.U.G.players.every(q => q.coins <= 3)), 'the toll: 3 coins each');
  // go on without a win
  for (let k = 0; k < 2; k++) { await end(false); await skip(t); await p.waitForSelector('.gxj-card'); if (!k) { await tap('.gxj-row .gxj-go'); await p.waitForFunction(() => GXC.active() && !TT_UI.U.G.over); } } await tap('.gxj-row .gxj-sec:has-text("Go on")'); await p.waitForSelector('h3:has-text("The Clean Gate")'); ok(await J(() => TT_PLACE.grown.n) === 5, 'a stop that was passed builds nothing'); await tap('.gxj-x');
  // the old story's save
  await J(KEY => { localStorage.setItem(KEY, JSON.stringify({ v: 1, ch: { c1: { beaten: true, stars: 3 }, c2: { beaten: true, stars: 2 }, c3: { beaten: true, stars: 1 }, c4: { beaten: true, stars: 3 }, c5: { beaten: false, stars: 0, losses: 2 } }, unlocked: [], last: 'c5' })); }, KEY); await p.reload(); await p.waitForSelector('[data-story]'); ok(/Stop 7 of 20/.test(await txt('[data-story]')), 'an old save keeps its place'); await tap('[data-story]'); ok(await J(() => GXC.progress().ch.c1.stars === 3 && GXC.progress().ch.c4.stars === 3), 'and its crowns');
  await tap('.gxj-lv button:has-text("Hard")');
  // every card fits, every rule reaches the table
  for (let i = 0; i < 20; i++) { const s = await J(i => { GXJ.card(CAMPAIGN.chapters[i]); const c = document.querySelector('.gxj-card').getBoundingClientRect(), q = document.querySelector('.gxj-cb'), t = document.querySelector('.gxj-card').textContent; return { fit: c.top >= 0 && c.bottom <= innerHeight + 1 && q.scrollHeight <= q.clientHeight + 1 && q.scrollWidth <= q.clientWidth + 1, t }; }, i); ok(s.fit, 'card of stop ' + (i + 1) + ' does not fit'); ok(/Goal/.test(s.t) && /New/.test(s.t) && !/undefined|NaN/.test(s.t), 'card text ' + (i + 1));
    const g = await J(i => { GXJ.shut(); const d = GXJ.prepare(CAMPAIGN.chapters[i]); GXC.close(); TT_UI.newGame('cpu', 5, d); const G = TT_UI.U.G; return JSON.stringify(G.rule || null) === JSON.stringify(CAMPAIGN.chapters[i].setup.rule || null); }, i); ok(g, 'rule of stop ' + (i + 1) + ' is on the table'); await J(() => GXC.open()); }
  // the plate of the next stop: on the screen, not over me
  for (let i = 0; i < 20; i++) { await at(i, []); const s = await J(() => { const R = s => document.querySelector(s).getBoundingClientRect(), a = R('.gxj-call'), m = R('.gxj-me image'), h = R('.gxj-head').bottom; return { on: a.left >= 0 && a.right <= innerWidth && a.top >= h && a.bottom <= innerHeight, me: Math.max(0, Math.min(a.right, m.right) - Math.max(a.left, m.left) - 4) * Math.max(0, Math.min(a.bottom, m.bottom) - Math.max(a.top, m.top) - 4) }; }); ok(s.on, 'plate off the screen at stop ' + (i + 1)); ok(!s.me, 'plate over me at stop ' + (i + 1)); }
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
// a whole game by taps: my moves are those of the hint, everything is touched on the table
async function play(b, size, id) {
  const t = await open(b, size, id), { p, J, ok, tap } = t, i = await J(id => CAMPAIGN.chapters.findIndex(c => c.id === id), id), t0 = Date.now(), shots = process.env.SHOTS;
  await J(([k, KEY]) => { const ch = {}; CAMPAIGN.chapters.slice(0, k).forEach(c => ch[c.id] = { beaten: true, stars: 2, tries: 1, losses: 0 }); localStorage.setItem(KEY, JSON.stringify({ v: 1, road: 1, level: 'easy', ch, unlocked: [] })); GXC.load(); window.AIDELAY = 0; }, [i, KEY]);
  await tap('[data-story]'); await tap('.gxj-call .gxj-go'); await tap('.gxj-row .gxj-go'); while (await p.waitForSelector('.gxs-go', { timeout: 1200 }).catch(() => null)) await tap('.gxs-go'); await p.waitForFunction(() => GXC.active() && TT_UI.U.G);
  let taps = 0, last = '', same = 0; const hit = async s => { const e = p.locator(s).first(); if (!(await e.count()) || !(await e.isVisible())) return false; const q = await e.boundingBox(); if (!q) return false; t.touch ? await p.touchscreen.tap(q.x + q.width / 2, q.y + q.height / 2) : await p.mouse.click(q.x + q.width / 2, q.y + q.height / 2); taps++; return true; };
  while (Date.now() - t0 < 150000) {
    const s = await J(() => { const G = TT_UI.U.G, k = G.log.length + ':' + G.phase + ':' + G.age + ':' + G.pend.length + ':' + G.draft.n + ':' + G.players[0].cards.length + ':' + G.pyr.filter(c => c.taken).length; if (G.over) return { over: 1 }; if (!TT_UI.canAct()) return { k }; const m = TT.AI.pick(G, 'hint', () => .5); return { k, m, age: G.age }; }); if (s.over) break;
    same = s.k === last && s.m ? same + 1 : 0; last = s.k; if (same > 60) { ok(false, 'stands still at ' + s.k + ' ' + JSON.stringify(s.m)); if (shots) await p.screenshot({ path: path.join(shots, 'stuck-' + id + '-' + t.W + '.png') }); break; }
    if (shots && s.age === 2 && !t.shot) { t.shot = 1; await p.screenshot({ path: path.join(shots, 'play-' + id + '-' + t.W + '.png') }); }
    const m = s.m; if (m) {
      if (m.t === 'pick') { if (!(await hit('#draft [data-pick="' + m.w + '"]'))) await hit('#draft [data-pick]:not([disabled])'); }
      else if (m.t === 'first') { (await hit('[data-first="' + m.who + '"]')) || (await hit('[data-who="' + m.who + '"]')) || (await hit('#dock button')); }
      else if (m.t === 'token') { (await hit('.tok.pickable[data-tok="' + m.id + '"]')) || (await hit('[data-tok="' + m.id + '"]')); }
      else if (m.t === 'destroy' || m.t === 'revive') { (await hit('#zoom [data-id="' + m.id + '"]')) || (await hit('#dock [data-pc="' + m.id + '"]')) || (await hit('[data-choose="' + m.id + '"]')) || (await hit('#dock button')); }
      else { await hit('#c' + m.i); await p.waitForTimeout(60); const a = m.t === 'wonder' ? ['[data-w="' + m.w + '"]', '#zoom [data-a="wonder"]', '#zoom [data-wonder="' + m.w + '"]', '[data-bw="' + m.w + '"]'] : ['#zoom [data-a="' + (m.t === 'build' ? 'build' : 'discard') + '"]']; let done = false; for (const q of a) if (!done) done = await hit(q); if (m.t === 'wonder') { await p.waitForTimeout(60); for (const q of a) await hit(q); } }
    } await p.waitForTimeout(m ? 60 : 30);
  }
  const g = await J(() => { const G = TT_UI.U.G; return { over: G.over, w: G.winner, r: G.reason, s: [TT.E.score(G, 0).total, TT.E.score(G, 1).total], left: G.pyr.filter(c => !c.taken).length }; }); ok(g.over, 'the game does not end');
  if (g.over) { await p.waitForSelector('.gxs-text'); await skip(t); const q = await p.waitForSelector('.tt-mon, .gxj-card h3'); if (await p.$('.tt-mon')) { await tap('.tt-mon'); } await p.waitForSelector('.gxj-card h3:has-text("Stop"), .gxj-card h3:has-text("Not this")'); if (shots) await p.screenshot({ path: path.join(shots, 'end-' + id + '-' + t.W + '.png') }); }
  console.log(size + ' ' + id + ': ' + (g.w === 0 ? 'won' : 'lost') + ' by ' + g.r + ' ' + g.s.join(' to ') + ', ' + taps + ' touches, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); await t.c.close();
}
srv.listen(0, async () => {
  const b = await chromium.launch(), jobs = []; SIZES.forEach(s => PARTS.forEach(q => { if (q === 'road') jobs.push(() => road(b, s)); else if (q === 'scenes') jobs.push(() => scenes(b, s)); else q.replace('play:', '').split(',').forEach(id => jobs.push(() => play(b, s, id))); }));
  await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) await j().catch(e => { bad++; console.log('FAIL stopped: ' + e.message.split('\n').slice(0, 5).join(' ')); }); }));
  await b.close(); srv.close(); console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n); process.exit(bad ? 1 : 0);
});
