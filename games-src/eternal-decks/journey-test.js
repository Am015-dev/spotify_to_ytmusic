// The Journey with real taps: node journey-test.js [402x724,2048x1085,724x402,1366x768]   (build first: python3 build.py)
// title -> map -> card -> opening -> table; lost twice: easier try and Go on; won: words, mugs, lit room, stop 2; a shut stop does not start; Easy / Hard change the set-up;
// an old nine-night save keeps its place and prizes; all 18 cards fit; every stop starts as written; every line of the story fits its label. Whole games: tap-play.js j1,j9,j18.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const LIVE = path.join(__dirname, '../../games/eternal-decks'), PAGE = path.join(__dirname, 'eternal-decks.html'), CH = JSON.parse(fs.readFileSync(path.join(__dirname, 'campaign.json'))).chapters, IDS = CH.map(c => c.id), ST = JSON.parse(fs.readFileSync(path.join(__dirname, 'journey-story.json')));
const SIZES = (process.argv[2] || '402x724,2048x1085,724x402,1366x768').split(',').map(s => s.split('x').map(Number)), KEY = 'gns-campaign-eternal-decks';
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? PAGE : path.join(LIVE, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': u === '/' ? 'text/html' : /webp$/.test(f) ? 'image/webp' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let bad = 0, n = 0;
async function run(b, W, H) {
  const touch = W < 900, ok = (c, m) => { n++; if (!c) { bad++; console.log('  FAIL ' + W + ': ' + m); } }, c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch }), p = await c.newPage(); p.setDefaultTimeout(12000);
  p.on('pageerror', e => ok(false, 'page error ' + e.message)); p.on('console', m => { if (/^story:/.test(m.text())) ok(false, m.text()); }); p.on('response', r => { if (r.status() >= 400) ok(false, 'missing ' + r.url()); });
  const J = (f, a) => p.evaluate(f, a), tap = s => touch ? p.tap(s) : p.click(s), txt = s => p.textContent(s), wait = ms => p.waitForTimeout(ms);
  const talk = async () => { let k = 0; await wait(120); while (k < 40 && await p.$('.gxs-go')) { k++; await tap('.gxs-go'); await wait(60); } return k; };
  const save = s => J(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [KEY, s]), upTo = k => ({ v: 1, jr: 1, ch: Object.fromEntries(IDS.slice(0, k).map(i => [i, { beaten: true, stars: 2 }])), unlocked: [], last: null });
  await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.waitForSelector('[data-go=journey]'); ok(/The Long Night/.test(await txt('[data-go=journey]')), 'title names the journey');
  await tap('[data-go=journey]'); await p.waitForSelector('.gxj-call'); ok(await J(() => document.querySelectorAll('.gxj-stop').length) === 18, '18 stops');
  await J(() => document.querySelector('[data-stop="5"]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); ok(/Win stop 5 first/.test(await txt('.gxj-card')) && !(await p.$('.gxj-row .gxj-go')), 'a shut stop has no Play'); await tap('.gxj-x');
  await tap('.gxj-call .gxj-go'); ok(/At the table: You and Wren/.test(await txt('.gxj-card')), 'card says who sits at the table'); await tap('.gxj-row .gxj-go');
  ok(await talk() === ST.scenes.open.lines.length + ST.stops.c1.before.length, 'the opening and stop 1'); await p.waitForFunction(() => EDJ.mode === 'journey' && EDUI.G.mode === 'practice'); if (await p.$('.win [data-ok]')) await tap('.win [data-ok]');
  const end = w => J(w => { EDUI.noAI = true; EDUI.seq++; EDUI.G.over = w; EDUI.G.why = 'test'; EDUI.h.endWin(); }, w);
  for (let k = 0; k < 2; k++) {
    await end('lose'); await p.waitForSelector('.gxs-go'); ok(await talk() === 1, 'a line after a loss'); await p.waitForSelector('.gxj-card'); ok(/Not this time/.test(await txt('.gxj-card')), 'lost: says so'); ok(!!(await p.$('.gxj-row .gxj-sec:has-text("Go on")')) === (k === 1), 'Go on after two losses');
    await tap(k ? '.gxj-row .gxj-sec:has-text("Easier")' : '.gxj-row .gxj-go'); ok(await talk() === 0, 'no words before a retry'); await p.waitForFunction(() => GXC.active() && !EDUI.G.over);
  }
  ok(await J(() => GXC.active().easy && EDUI.G.bonus.length === 5), 'the easier try has a fuller River');
  await end('win'); await p.waitForSelector('.gxs-go'); ok(await talk() === ST.stops.c1.won.length, 'words after a win'); await p.waitForSelector('.gxj-card'); ok(/Stop 1 done/.test(await txt('.gxj-card')), 'won: says so');
  await tap('.gxj-row .gxj-go'); await p.waitForSelector('.gxj-card h3:has-text("' + CH[1].title + '")'); ok(await J(() => GXC.progress().ch.c1.beaten), 'saved'); await tap('.gxj-x');
  const card = i => J(i => { GXJ.card(GXC.data().chapters[i]); return document.querySelector('.gxj-card').textContent; }, i), seen = {};
  for (const l of ['Easy', 'Medium', 'Hard']) { await tap('.gxj-lv button:has-text("' + l + '")'); seen[l] = await card(4); await tap('.gxj-x'); } ok(seen.Easy !== seen.Medium && seen.Medium !== seen.Hard, 'Easy and Hard change the set-up on the card'); await tap('.gxj-lv button:has-text("Medium")');
  // the names of the story sit at the table and leave with it
  await save(upTo(2)); const nm = await J(() => { GXC.open(); GXC.data().chapters[2] && GXJ.close; const c = GXJ.prepare(GXC.data().chapters[2]); GXC.close(); return c.crew.join(); }); ok(nm === 'wren,bones', 'three at the table');
  // an old save: nine nights, five won
  await save({ v: 1, ch: Object.fromEntries(['c1', 'c2', 'c3', 'c4', 'c5'].map(k => [k, { beaten: true, stars: 3, tries: 1, losses: 0 }])), unlocked: [], last: 'c5' }); await p.reload(); await p.waitForSelector('[data-go=journey]');
  const far = IDS.indexOf('c5') + 2; ok(new RegExp('stop ' + far + ' of 18').test(await txt('[data-go=journey]')), 'an old save goes on after its furthest night: ' + await txt('[data-go=journey]')); ok(await J(() => ['moss', 'ember', 'tide'].every(q => GXC.unlocked().some(u => u.id === q))), 'old prizes stay');
  for (let i = 0; i <= 18; i++) {
    await save(upTo(i)); const s = await J(i => { GXC.open(); const R = s => document.querySelector(s).getBoundingClientRect(), a = R('.gxj-call'), hit = b => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left) - 4) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) - 4), o = { on: a.left >= 0 && a.right <= innerWidth && a.top >= R('.gxj-head').bottom - 1 && a.bottom <= innerHeight + 1, me: hit(R('.gxj-me image')), sign: [...document.querySelectorAll('.gxj-sign')].every(e => e.getBoundingClientRect().left >= 0) }; if (i < 18) { GXJ.card(GXC.data().chapters[i]); const c = R('.gxj-card'), b = document.querySelector('.gxj-cb'); o.fit = c.top >= -1 && c.bottom <= innerHeight + 1 && b.scrollWidth <= b.clientWidth + 1 && (innerHeight < 500 || b.scrollHeight <= b.clientHeight + 1); o.t = document.querySelector('.gxj-card').textContent; } return o; }, i);
    ok(s.on, 'plate off screen at stop ' + (i + 1)); ok(!s.me, 'plate hides me at stop ' + (i + 1)); if (i < 18) { ok(s.fit, 'card of stop ' + (i + 1) + ' does not fit'); ok(/Goal/.test(s.t) && /New/.test(s.t) && !/undefined|NaN|null/.test(s.t), 'card text of stop ' + (i + 1) + ': ' + s.t); }
  }
  for (const q of CH) for (const lv of ['easy', 'medium', 'hard']) {   // every stop starts with its set-up on every level
    const s = await J(([id, lv]) => { const d = GXJ.prepare(GXC.data().chapters.find(c => c.id === id), false, lv), S = d.setup; GXC.active; GXC.close(); EDJ.mode = 'journey'; const g = ED.newGame(Object.assign({ seed: 7, players: 2 }, S)); EDUI.noAI = true; EDUI.set(g); const G = EDUI.G; return G.np === (S.mode === 'solo' ? 3 : S.players || 2) && (G.stage || 'A') === (S.stage || 'A') && !!G.gentle === !!S.gentle && (S.plus || G.bonus.length === (S.prisms == null ? 3 : S.prisms)) && ED.legalMoves(G).length > 0; }, [q.id, lv]); ok(s, 'stop ' + q.id + ' ' + lv + ' starts as written');
  }
  // every line of the story, and the two last scenes
  const runs = Object.keys(ST.scenes); for (const id of IDS) for (const q of ['before', 'won', 'won:close', 'won:big', 'lost']) runs.push(id + ':' + q); await p.emulateMedia({ reducedMotion: 'reduce' }); let lines = 0;
  for (const r of runs) {
    const [id, ph, how] = r.split(':'); await J(a => GXStory.play(a[0], a[1] || '', () => { }, a[2] || ''), [id, ph, how]); await wait(45);
    for (let k = 0; k < 40 && await J(() => !!GXStory.now); k++) {
      const s = await J(() => { const t = document.querySelector('.gxs-text'), l = document.querySelector('.gxs-label'), f = document.querySelector('.gxs-foot').getBoundingClientRect(), b = t.getBoundingClientRect(), L = l.getBoundingClientRect(), c = GXStory.now; return { t: t.textContent, fs: parseFloat(getComputedStyle(t).fontSize), fit: b.bottom <= f.top + 1 && L.bottom <= innerHeight + 1 && L.right <= innerWidth, who: !!c.on[c.lines[c.i].who], bg: !!document.querySelector('.gxs-bg img') }; });
      lines++; ok(s.fit, 'line cut in ' + r + ': ' + s.t); ok(s.fs >= (W < 600 ? 14 : 16), 'small words'); ok(s.who, 'speaker not on the stage in ' + r + ': ' + s.t); ok(s.bg, 'no backdrop in ' + r); await p.keyboard.press('Enter');
    }
  }
  console.log(W + 'x' + H + ': ' + lines + ' lines read'); await c.close();
}
srv.listen(0, async () => { const b = await chromium.launch(), q = SIZES.slice(); await Promise.all([0, 1, 2, 3].map(async () => { for (let s; s = q.shift();) await run(b, ...s).catch(e => { bad++; console.log('  FAIL ' + s[0] + ': stopped, ' + e.message.split('\n').slice(0, 3).join(' ')); }); })); await b.close(); srv.close(); console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n); process.exit(bad ? 1 : 0); });
