// Journey test with real taps: node games-src/carc/journey-test.js [402x724,2048x1146]   (page: PAGE env or game/rampart.html, pictures: games/rampart-and-vine)
// title -> map -> stop card -> story -> game; lost twice: easier game; won: my piece walks on, stop 2 opens, stop 1 tiles laid; a shut stop does not start;
// an old save resumes at its place; 16 cards fit on three levels; the plate never covers my piece or a neighbour; every story line fits and reads.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const SIZES = (process.argv[2] || '402x724,2048x1146,375x667,1366x768').split(',').map(s => s.split('x').map(Number));
const PAGE = process.env.PAGE || path.join(__dirname, 'game/rampart.html'), LIVE = path.join(__dirname, '../../games/rampart-and-vine');
const MT = { '.webp': 'image/webp', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? PAGE : path.join(LIVE, u);
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': u === '/' ? 'text/html' : MT[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let bad = 0, n = 0;
async function run(b, W, H) {
  const touch = W < 600, ok = (c, m) => { n++; if (!c) { bad++; console.log('  FAIL ' + W + 'x' + H + ': ' + m); } };
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch });
  await ctx.addInitScript(() => {   // the flat board (no 3D in software); the prologue is done
    const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); };
    if (!localStorage.getItem('gxt-rampart-and-vine')) localStorage.setItem('gxt-rampart-and-vine', JSON.stringify({ done: 1, open: 0, step: 0 }));
  });
  const p = await ctx.newPage(); p.setDefaultTimeout(20000);
  p.on('pageerror', e => ok(false, 'page error ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/WebGL/.test(m.text())) ok(false, 'console error ' + m.text()); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) ok(false, 'missing ' + r.status() + ' ' + r.url()); });
  const J = (f, a) => p.evaluate(f, a), tap = s => touch ? p.tap(s) : p.click(s), txt = s => p.textContent(s), has = s => p.$(s).then(e => !!e);
  const open = async () => { await p.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'domcontentloaded' }); await p.waitForSelector('#modal [data-a=story]'); await tap('#modal [data-a=story]'); await p.waitForSelector('.gxj-call'); };
  const stage = async () => { for (let k = 0; k < 60 && await has('.gxs-root'); k++) await tap('.gxs-stage').catch(() => {}); };
  // ---- the journey
  await open();
  const laid0 = await J(() => document.querySelector('.gxj-svg').querySelectorAll('*').length);
  ok(await J(() => document.querySelectorAll('.gxj-stop').length) === 16, '16 stops');
  ok(/Stop 1(?!\d)/.test(await txt('.gxj-call')), 'stop 1 is next');
  await tap('[data-stop="5"]'); ok(/Win stop 5 first/.test(await txt('.gxj-card')) && !(await has('.gxj-row .gxj-go')), 'a shut stop says so and has no Play'); await tap('.gxj-x');
  await tap('.gxj-call .gxj-go'); ok(/Hob/.test(await txt('.gxj-card')), 'the card of stop 1 names Hob');
  await tap('.gxj-row .gxj-go'); await stage();
  await p.waitForFunction(() => typeof G !== 'undefined' && G && G.total != null);
  ok(await J(() => G.rules.tiles === 36 && G.total === 36), 'the game runs with 36 tiles');
  for (let k = 0; k < 2; k++) {   // lost twice
    await J(() => { G.pl[0].score = 3; G.pl[1].score = 9; finish(); refresh(); }); await p.waitForSelector('.gxs-root'); await stage();
    await p.waitForSelector('.gxj-card h3:has-text("Not this time")');
    ok(await has('.gxj-row .gxj-sec:has-text("Easier game")') === (k === 1) && await has('.gxj-row .gxj-sec:has-text("Go on")') === (k === 1), 'Easier game and Go on only after the second loss');
    await tap(k ? '.gxj-row .gxj-sec:has-text("Easier game")' : '.gxj-row .gxj-go');
    await p.waitForFunction(() => typeof G !== 'undefined' && G && !G.over);
  }
  ok(await J(() => GXC.active().easy === true), 'the easier game runs');
  await J(() => { G.pl[0].score = 12; G.pl[1].score = 4; finish(); refresh(); }); await p.waitForSelector('.gxs-root'); await stage();
  await p.waitForSelector('.gxj-card h3:has-text("Stop 1 done")');
  const x0 = await J(() => document.querySelector('.gxj-me').getAttribute('transform'));
  await tap('.gxj-row .gxj-go'); await p.waitForTimeout(350);
  ok(x0 !== await J(() => document.querySelector('.gxj-me').getAttribute('transform')), 'my piece walks on');
  await p.waitForSelector('.gxj-card h3:has-text("Walls of Clay")'); ok(/Stop 2/.test(await txt('.gxj-card')), 'the card of stop 2 opens');
  ok(await J(() => document.querySelector('.gxj-svg').querySelectorAll('*').length) > laid0, 'tiles of stop 1 are laid on the map');
  await tap('.gxj-x');
  // ---- an old save: c1..c6 beaten, no j flag; n1 is new and lies before c6
  await J(() => localStorage.setItem('gns-campaign-rampart', JSON.stringify({ v: 1, ch: Object.fromEntries(['c1', 'c2', 'c3', 'c4', 'c5', 'c6'].map(k => [k, { beaten: true, stars: 2, tries: 1, losses: 0 }])), unlocked: [] })));
  await p.reload(); await open();
  ok(/Stop 8(?!\d)/.test(await txt('.gxj-call')) && /Toll Bridge/.test(await txt('.gxj-call')), 'an old save opens at stop 8 (c7)');
  await tap('[data-stop="9"]'); ok(/Win stop 9 first/.test(await txt('.gxj-card')), 'later stops stay shut'); await tap('.gxj-x');
  // ---- all 16 cards on each level: fit the window, say Goal and New
  for (const L of ['Easy', 'Medium', 'Hard']) {
    await tap(`.gxj-lv button:has-text("${L}")`);
    for (let i = 0; i < 16; i++) {
      const s = await J(i => { GXJ.card(GXC.data().chapters[i]); const c = document.querySelector('.gxj-card'), r = c.getBoundingClientRect(), b = c.querySelector('.gxj-cb'), t = c.textContent;
        return { fit: r.top >= 0 && r.bottom <= innerHeight + 1 && b.scrollHeight <= b.clientHeight + 1, goal: /Goal/.test(t) && /New/.test(t), nan: /undefined|NaN/.test(t) }; }, i);
      ok(s.fit, L + ': card of stop ' + (i + 1) + ' does not fit'); ok(s.goal && !s.nan, L + ': card of stop ' + (i + 1) + ' lacks Goal or New, or shows undefined/NaN'); await tap('.gxj-x');
    }
  }
  // ---- the plate of the next stop at all 16 places
  for (let i = 0; i < 16; i++) {
    await J(k => { const ch = {}; GXC.data().chapters.slice(0, k).forEach(c => ch[c.id] = { beaten: true, stars: 2 }); localStorage.setItem('gns-campaign-rampart', JSON.stringify({ v: 1, ch, unlocked: [] })); GXC.load(); GXC.open(); }, i);
    const s = await J(i => { const R = q => document.querySelector(q).getBoundingClientRect(), a = R('.gxj-call'), h = R('.gxj-head').bottom;
      const hit = b => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left) - 4) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) - 4);
      const nb = [i - 1, i + 1].filter(k => k >= 0 && k < 16).map(k => hit(R('.gxj-stop[data-stop="' + k + '"] .top')));
      return { on: a.left >= 0 && a.right <= innerWidth && a.top >= h && a.bottom <= innerHeight, me: hit(R('.gxj-me image')), nb: nb.some(Boolean) }; }, i);
    ok(s.on, 'plate off the screen at place ' + (i + 1)); ok(!s.me, 'plate over my piece at place ' + (i + 1)); ok(!s.nb, 'plate over a neighbour at place ' + (i + 1));
  }
  // ---- the story: every stop, then the scenes; ArrowRight through each line
  const story = async (id, phase, how) => {
    let fin = false; const dp = p.evaluate(a => new Promise(r => GXStory.play(a[0], a[1], r, a[2])), [id, phase, how || '']).then(() => { fin = true; });
    const min = touch ? 14 : 16, bads = []; let lines = 0;
    for (let g = 0; g < 80 && !fin; g++) {
      const s = await J(() => { const c = GXStory.now, l = c && c.lines && c.lines[c.i]; if (!l) return null; const L = document.querySelector('.gxs-label'), T = document.querySelector('.gxs-text');
        return { who: l.who, cut: L.scrollHeight > L.clientHeight + 1 || T.scrollHeight > T.clientHeight + 1, size: parseFloat(getComputedStyle(T).fontSize), actor: !l.who || l.who === 'narrator' || !!c.on[l.who] || l.acts.includes('-' + l.who) }; });
      if (!s) { await p.waitForTimeout(25); continue; }
      lines++; if (s.cut) bads.push('text cut'); if (s.size < min) bads.push('text ' + s.size + 'px'); if (!s.actor) bads.push(s.who + ' not on stage');
      await p.keyboard.press('ArrowRight');
    }
    await dp; ok(lines > 0 && !bads.length, id + ' ' + phase + (how ? ' ' + how : '') + ': ' + (lines ? [...new Set(bads)].join(', ') : 'no lines'));
  };
  const ids = await J(() => GXC.data().chapters.map(c => c.id));
  for (const id of ids) for (const [ph, how] of [['before'], ['won'], ['won', 'close'], ['won', 'big'], ['lost']]) await story(id, ph, how);
  for (const sc of ['open', 'r2', 'r3', 'r4', 'end']) await story(sc, '');
  await ctx.close();
}
srv.listen(0, async () => {
  const b = await chromium.launch(), jobs = SIZES.slice();
  await Promise.all([0, 1].map(async () => { for (let s; (s = jobs.shift());) await run(b, s[0], s[1]).catch(e => { bad++; console.log('  FAIL ' + s[0] + ': stopped, ' + e.message.split('\n')[0]); }); }));
  await b.close(); srv.close(); console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n); process.exit(bad ? 1 : 0);
});
