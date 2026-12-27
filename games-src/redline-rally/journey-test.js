// Journey test with real taps: node journey-test.js [402x724,2048x1146,375x667,1366x768]   (page: redline-rally.html, pictures and music: games/redline-rally)
// title -> map -> stop card -> story -> race: won: result, my piece walks on, next stop; lost twice: easier game offered only then, second try has no opening scene;
// a shut stop does not start; the bench before stop 5 (3 coins: buy and fit one part); an old nine-race save stands at stop 7 and Hard uses its own mix;
// all 14 stops open a card that fits; the plate stays clear of my piece and its neighbours; every story scene plays to its end with reduced motion.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const SIZES = (process.argv[2] || '402x724,2048x1146,375x667,1366x768').split(',').map(s => s.split('x').map(Number));
const LIVE = path.join(__dirname, '../../games/redline-rally'), FILE = path.join(__dirname, 'redline-rally.html');
const KEY = 'gns-campaign-redline-rally';
const MT = { '.webp': 'image/webp', '.js': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? FILE : path.join(LIVE, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': u === '/' ? 'text/html' : MT[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(r);
});
let bad = 0, n = 0;

function setup(b, W, H, extra) {
  const touch = W < 600;
  return b.newContext(Object.assign({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch }, extra || {})).then(async c => {
    const p = await c.newPage();
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); }; }); /* the flat board: 3D in software is slow and not what is tested */
    p.setDefaultTimeout(20000);
    return { c, p, touch };
  });
}

async function journey(b, W, H) {
  const { c, p, touch } = await setup(b, W, H);
  const ok = (cond, m) => { n++; if (!cond) { bad++; console.log('  FAIL ' + W + ': ' + m); } };
  p.on('pageerror', e => ok(false, 'page error ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) ok(false, 'console error ' + m.text()); });
  const J = (f, a) => p.evaluate(f, a), tap = s => (touch ? p.tap(s) : p.click(s)), txt = s => p.textContent(s);
  const url = 'http://127.0.0.1:' + srv.address().port + '/?look=flat';
  const title = async () => { await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('#storyB'); await tap('#storyB'); await p.waitForSelector('.gxj-call'); };
  const save = async (obj, extra) => { await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.evaluate(([k, v, e]) => { localStorage.setItem(k, JSON.stringify(v)); if (e) localStorage.setItem('rr_bench', JSON.stringify(e)); }, [KEY, obj, extra || null]); await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForSelector('#storyB'); await tap('#storyB'); await p.waitForSelector('.gxj-call'); };
  const waitRace = id => p.waitForFunction(id => typeof GXC !== 'undefined' && GXC.active() && typeof G !== 'undefined' && G && G.cmp && G.cmp.id === id && !G.over, id, { timeout: 25000 });
  const readOn = async () => { for (let k = 0; k < 80 && await p.$('.gxs-root'); k++) { if (await p.$('.gxs-go')) await tap('.gxs-go').catch(() => { }); await p.waitForTimeout(120); } ok(!(await p.$('.gxs-root')), 'a scene does not end'); };   // a scene before a race: tap to its end
  const skipOrEnd = async won => {   // the scene after a race: a win reads to its end, a loss is skipped
    await p.waitForSelector('.gxs-root, .gxj-card');
    if (await p.$('.gxs-root')) {
      if (won) await readOn();
      else await tap('.gxs-skip');
    }
    await p.waitForSelector('.gxj-card');
  };
  // a race is finished by setting the state, then showing the result: the human car first (won) or last (lost)
  const finish = won => J(w => {
    const me = campMe(G), others = G.cars.filter(c => c !== me);
    G.cars.forEach(c => { c.fin = G.round; });
    me.pos = w ? 999 : 1; others.forEach(c => { c.pos = w ? 1 : 999; });
    G.over = true; G.phase = 'over'; G.rank = rankList(G); showResult();
  }, won);

  await title();
  ok(await J(() => document.querySelectorAll('.gxj-stop').length) === 14, '14 stops');
  ok(/Stop 1/.test(await txt('.gxj-call')), 'stop 1 is next');
  // a shut stop does not start
  await J(() => document.querySelector('[data-stop="5"]').dispatchEvent(new MouseEvent('click', { bubbles: true })));
  await p.waitForSelector('.gxj-card');
  ok(/Win stop 5 first/.test(await txt('.gxj-card')) && !(await p.$('.gxj-row .gxj-go')), 'a shut stop has no Play');
  await tap('.gxj-x'); await p.waitForSelector('.gxj-card', { state: 'detached' });

  // stop 1: lost twice, then won
  await tap('.gxj-call .gxj-go'); await p.waitForSelector('.gxj-card');
  ok(/Juno Vega/.test(await txt('.gxj-card')), 'card names the rival');
  await tap('.gxj-row .gxj-go');
  await p.waitForSelector('.gxs-root');
  await readOn();
  await waitRace('c1');
  ok(await J(() => G.cars.length === 2), 'the race has 2 cars');
  for (let k = 0; k < 2; k++) {
    await finish(false); await skipOrEnd(false);
    await p.waitForFunction(() => /Not this time/.test((document.querySelector('.gxj-card') || {}).textContent || ''));
    ok(!!(await p.$('.gxj-row .gxj-sec:has-text("Easier")')) === (k === 1), 'easier game only after 2 losses');
    if (k === 0) {
      await tap('.gxj-row .gxj-go'); await waitRace('c1');
      ok(!(await p.$('.gxs-root')), 'second try does not replay the opening');
    } else {
      await tap('.gxj-row .gxj-sec:has-text("Easier")'); await waitRace('c1');
      ok(await J(() => GXC.active().easy === true), 'the easier game runs');
    }
  }
  await finish(true); await skipOrEnd(true);
  await p.waitForFunction(() => /Stop 1 done/.test((document.querySelector('.gxj-card') || {}).textContent || ''));
  const r = await txt('.gxj-card');
  ok(/Earned/.test(r) && /4 coins/.test(r), 'won: earned 4 coins');
  const x0 = await J(() => document.querySelector('.gxj-me').getAttribute('transform'));
  await tap('.gxj-row .gxj-go');
  await p.waitForFunction(() => /Stop 2/.test((document.querySelector('.gxj-card') || {}).textContent || ''), null, { timeout: 20000 });
  const x1 = await J(() => document.querySelector('.gxj-me').getAttribute('transform'));
  ok(x0 !== x1, 'my piece walks on');
  ok(await J(() => GXC.progress().ch.c1.beaten), 'stop 1 saved');
  await tap('.gxj-x'); await p.waitForSelector('.gxj-card', { state: 'detached' });

  // an old save: stops 1-4 beaten, no level: the bench before stop 5 (3 coins: buy and fit one part)
  const ch4 = {}; ['c1', 'c2', 'c3', 'c4'].forEach(k => ch4[k] = { beaten: true, stars: 2, tries: 1, losses: 0 });
  await save({ v: 1, ch: ch4, unlocked: [], last: 'c4' }, null);
  await J(() => { const b = benchLoad(); b.coins = 3; localStorage.setItem('rr_bench', JSON.stringify(b)); });
  await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForSelector('#storyB'); await tap('#storyB'); await p.waitForSelector('.gxj-call');
  ok(/Stop 5/.test(await txt('.gxj-call')), 'stop 5 is next after four');
  ok(!!(await p.$('.gxj-bx button')) && /^Parts/.test(await txt('.gxj-bx button')), 'the Parts button shows');
  await tap('.gxj-call .gxj-go'); await p.waitForSelector('.gxj-card');
  await tap('.gxj-row .gxj-go'); await p.waitForSelector('.gxs-root');
  await readOn();
  await p.waitForSelector('[data-bench-buy]');
  ok(await J(() => { const c = document.querySelector('.gxj-card').getBoundingClientRect(), h = document.querySelector('.gxj-cb h3').getBoundingClientRect(); return c.top >= 0 && c.bottom <= innerHeight + 1 && h.top >= c.top; }), 'the workbench is cut at the top');
  const bid = await J(() => document.querySelector('[data-bench-buy]:not([disabled])').getAttribute('data-bench-buy'));
  await tap('[data-bench-buy]:not([disabled])');
  await tap('[data-bench-own="' + bid + '"]');
  ok(await J(id => benchLoad().fit.indexOf(id) >= 0 && benchLoad().coins === 0, bid), 'buy and fit one part with 3 coins');
  await tap('button:has-text("To the start")'); await waitRace('c5');
  ok(await J(() => G.cars.every(c => c.upg.length === 3)), 'every car has 3 parts');
  ok(await J(() => JSON.stringify(G.cars[0].upg.slice().sort()) === JSON.stringify(benchLoad().fit.slice().sort())), 'my parts are the fitted ones');
  await p.goto(url, { waitUntil: 'domcontentloaded' });

  // an old nine-race save: stands at stop 7; Hard uses the hard mix of the chapter
  const ch6 = {}; ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'].forEach(k => ch6[k] = { beaten: true, stars: 2, tries: 1, losses: 0 });
  await save({ v: 1, ch: ch6, unlocked: [], last: 'c6' }, null);
  ok(/Stop 7/.test(await txt('.gxj-call')), 'an old save stands at stop 7');
  await tap('.gxj-lv button:has-text("Hard")');
  await tap('.gxj-call .gxj-go'); await p.waitForSelector('.gxj-card');
  await tap('.gxj-row .gxj-go'); await p.waitForSelector('.gxs-root');
  await readOn(); await p.waitForSelector('.gxj-row .gxj-go:has-text("To the start")'); await tap('.gxj-row .gxj-go');
  await waitRace('c7');
  ok(await J(() => GXC.active().level === 'hard' && JSON.stringify(campSetup(GXC.active()).mix) === JSON.stringify(GXC.data().chapters.filter(q => q.id === 'c7')[0].setup.mix.hard)), 'Hard uses the hard mix');

  // every stop: the card fits and says goal and new
  for (let i = 0; i < 14; i++) {
    const s = await J(i => {
      GXJ.card(GXC.data().chapters[i]);
      const cr = document.querySelector('.gxj-card').getBoundingClientRect(), bd = document.querySelector('.gxj-cb'), t = document.querySelector('.gxj-card').textContent;
      const out = { fit: cr.top >= 0 && cr.bottom <= innerHeight + 1 && bd.scrollHeight <= bd.clientHeight + 1, t, w: bd.scrollWidth <= bd.clientWidth + 1 };
      GXJ.shut(); return out;
    }, i);
    ok(s.fit && s.w, 'card of stop ' + (i + 1) + ' does not fit');
    ok(/Goal/.test(s.t) && /New/.test(s.t) && !/undefined|NaN/.test(s.t), 'card text of stop ' + (i + 1));
  }
  // the plate: on screen, off my piece and off the neighbours' pucks, at every place on the road
  for (let i = 0; i < 14; i++) {
    const s = await J(i => {
      const ch = {}; GXC.data().chapters.slice(0, i).forEach(q => ch[q.id] = { beaten: true, stars: 2 });
      localStorage.setItem('gns-campaign-redline-rally', JSON.stringify({ v: 1, ch, unlocked: [], last: null })); GXC.open();
      const R = sel => document.querySelector(sel).getBoundingClientRect(), a = R('.gxj-call'), hit = b => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left) - 4) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) - 4), h = R('.gxj-head').bottom;
      const mi = document.querySelector('.gxj-me image');
      return { on: a.left >= 0 && a.right <= innerWidth && a.top >= h && a.bottom <= innerHeight, me: mi ? hit(mi.getBoundingClientRect()) : 0, nb: [i - 1, i + 1].filter(k => k >= 0 && k < 14).map(k => { const q = document.querySelector('[data-stop="' + k + '"] .gxj-puck'); return q ? hit(q.getBoundingClientRect()) : 0; }) };
    }, i);
    ok(s.on, 'plate off screen at stop ' + (i + 1));
    ok(!s.me, 'plate over my piece at stop ' + (i + 1));
    ok(!s.nb.some(Boolean), 'plate over a neighbour at stop ' + (i + 1));
  }
  await c.close();
}

// every story scene: each line fits, the text is not cut, the speaking figure is inside the stage; reduced motion
async function story(b, W, H) {
  const { c, p, touch } = await setup(b, W, H, { reducedMotion: 'reduce' });
  const ok = (cond, m) => { n++; if (!cond) { bad++; console.log('  FAIL ' + W + ': ' + m); } };
  p.on('pageerror', e => ok(false, 'page error ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) ok(false, 'console error ' + m.text()); });
  const J = (f, a) => p.evaluate(f, a), tap = s => (touch ? p.tap(s) : p.click(s));
  await p.goto('http://127.0.0.1:' + srv.address().port + '/?look=flat', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof GXStory !== 'undefined' && typeof JSTORY !== 'undefined');
  const stops = await J(() => Object.keys(JSTORY.stops));
  const runs = [];
  (await J(() => Object.keys(JSTORY.scenes))).forEach(s => runs.push([s, '']));
  stops.forEach(s => { runs.push([s, 'before']); runs.push([s, 'won']); runs.push([s, 'won', 'close']); runs.push([s, 'lost']); });
  for (const [s, part, how] of runs) {
    const tag = s + ' ' + part + (how ? ' ' + how : '');
    await J(([s, part, how]) => { window.n = 0; GXStory.play(s, part, () => window.n++, how); }, [s, part, how || undefined]);
    const seen = new Set();
    for (let k = 0; k < 80; k++) {
      const st = await J(() => {
        const r = document.querySelector('.gxs-root'); if (!r) return null;
        const t = r.querySelector('.gxs-text'), sg = r.querySelector('.gxs-stage'), a = r.querySelector('.gxs-actor.talk');
        const R = e => e.getBoundingClientRect();
        const cut = t ? t.scrollHeight > t.clientHeight + 2 : false, size = t ? parseFloat(getComputedStyle(t).fontSize) : 0;
        const inside = !a || (R(a).left >= R(sg).left - 1 && R(a).right <= R(sg).right + 1 && R(a).top >= R(sg).top - 1 && R(a).bottom <= R(sg).bottom + 1);
        return { cut, size, inside, wide: innerWidth >= 900, go: !!r.querySelector('.gxs-go') };
      });
      if (!st) break;
      if (st.cut) { const m = tag + ': text cut'; if (!seen.has(m)) { seen.add(m); ok(false, m); } }
      if (st.size < (st.wide ? 16 : 14)) { const m = tag + ': text ' + st.size + 'px is too small'; if (!seen.has(m)) { seen.add(m); ok(false, m); } }
      if (!st.inside) { const m = tag + ': speaking figure outside the stage'; if (!seen.has(m)) { seen.add(m); ok(false, m); } }
      if (!st.go) { await p.waitForTimeout(100); continue; }
      await tap('.gxs-go');
    }
    ok(await J(() => window.n === 1), tag + ': did not reach its end');
  }
  await c.close();
}

srv.listen(0, async () => {
  const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  const jobs = SIZES.slice();
  const work = async () => {
    for (let s; (s = jobs.shift());) {
      await Promise.all([journey(b, s[0], s[1]).catch(e => { bad++; console.log('  FAIL ' + s[0] + ': stopped, ' + e.message.split('\n').slice(0, 4).join(' ')); }),
      story(b, s[0], s[1]).catch(e => { bad++; console.log('  FAIL ' + s[0] + ': story stopped, ' + e.message.split('\n').slice(0, 4).join(' ')); })]);
    }
  };
  await Promise.all([work(), work()]);
  await b.close(); srv.close();
  console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n);
  process.exit(bad ? 1 : 0);
});
