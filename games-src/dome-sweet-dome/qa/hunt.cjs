// Curious player by robot: every button, window, screen size and change in the middle; after every touch the page is checked by numbers.
// node qa/hunt.cjs [seeds]   (PICS=dir: one picture at each new kind of fault; LIMIT seconds a run; exit 1 = faults)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const PAGE = process.env.PAGE || 'file://' + path.resolve(__dirname, '../../../games/test/dome-sweet-dome/index.html');
const SIZES = [[402, 874], [402, 760], [375, 553], [874, 402], [1366, 768], [768, 1024]];
const LIMIT = +(process.env.LIMIT || 38), PICS = process.env.PICS; if (PICS) fs.mkdirSync(PICS, { recursive: true });
const bad = new Map();

// everything that is measured, run inside the page
function check() {
  const out = [], vis = e => { for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x); if (x.hidden || s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
  const all = document.head.appendChild(document.createElement('style')); all.textContent = '*{pointer-events:auto!important}';   // layers that let touches through still count as seen
  const d = document.documentElement; if (d.scrollWidth > innerWidth + 1 || d.scrollHeight > innerHeight + 1) out.push('page scrolls ' + d.scrollWidth + 'x' + d.scrollHeight);
  const win = document.querySelector('#win'), title = document.querySelector('#title'), top = !win.hidden ? win : !title.hidden ? title : document.querySelector('#app'), card = document.querySelector('#card'), big = !card.hidden && top.id === 'app';
  if (window.DSDGame && DSDGame.S && !DSDShow.busy && !DSDGame.same()) out.push('table differs from the engine');
  const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const scroller = e => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const s = getComputedStyle(x); if (/auto|scroll/.test(s.overflowY + s.overflowX) && (x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1)) return x; } return null; };
  const walk = document.createTreeWalker(top, NodeFilter.SHOW_TEXT), seen = [];
  for (let n; (n = walk.nextNode());) {
    const t = n.textContent.trim(), e = n.parentElement; if (!t || !vis(e)) continue; if (big && !card.contains(e)) continue;   // the large card is meant to lie over the table for a moment
    const r = document.createRange(); r.selectNodeContents(n); const q = [...r.getClientRects()].filter(q => q.width > 1 && q.height > 1); if (!q.length) continue;
    const label = name(e) + ' "' + t.slice(0, 30) + '"', sc = scroller(e);
    for (const b of q) {
      if (sc) { const s = sc.getBoundingClientRect(); if (b.top < s.top - 1 || b.bottom > s.bottom + 1 || b.left < s.left - 1 || b.right > s.right + 1) continue; }
      if (b.left < -1 || b.right > innerWidth + 1 || b.top < -2 || b.bottom > innerHeight + 2) { out.push('text off the screen: ' + label); break; }
      const hit = [.2, .5, .8].map(u => document.elementFromPoint(b.left + b.width * u, b.top + b.height / 2)).filter(h => h && h !== e && !e.contains(h) && !h.contains(e) && !h.closest('.pop,.fly,.drop') && !(sc && h.closest('.sheet>.pair,.stretchw .sheet>.go')));
      if (hit.length > 1) { out.push('text covered: ' + label + ' by ' + name(hit[0])); break; }
      seen.push({ e, b, label });
    }
    for (let x = e; x && x !== top; x = x.parentElement) { const s = getComputedStyle(x); if (/hidden|clip/.test(s.overflow + s.overflowX + s.overflowY) && !scroller(e)) { const c = x.getBoundingClientRect(); if (q.some(b => b.right > c.right + 2 || b.left < c.left - 2 || b.bottom > c.bottom + 3 || b.top < c.top - 3)) { out.push('text cut: ' + label + ' in ' + name(x)); break; } } }
  }
  for (let i = 0; i < seen.length; i++) for (let j = i + 1; j < seen.length; j++) { const a = seen[i], c = seen[j]; if (a.e === c.e) continue; const w = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), h = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top); if (w > 3 && h > 5) out.push('text over text: ' + a.label + ' / ' + c.label); }
  top.querySelectorAll('.pic').forEach(e => { if (!vis(e) || (big && !card.contains(e))) return; const b = e.getBoundingClientRect(); if (e.classList.contains('none')) out.push('no picture: ' + name(e.parentElement)); else if (b.width < 8 || b.height < 8) out.push('picture too small: ' + name(e.parentElement) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)); });
  if (!big) top.querySelectorAll('button').forEach(e => { if (!vis(e) || e.closest('#rivals')) return; const b = e.getBoundingClientRect(), sc = scroller(e); if (!sc && (b.right > innerWidth + 2 || b.bottom > innerHeight + 2 || b.left < -2 || b.top < -2)) out.push('button off the screen: ' + name(e) + ' "' + e.textContent.trim().slice(0, 20) + '"'); if (b.width && (b.width < 30 || b.height < 30)) out.push('button too small to touch: ' + name(e) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)); const tr = document.createRange(); tr.selectNodeContents(e); const low = Math.max(0, ...[...tr.getClientRects()].map(q => q.bottom)); if (!sc && b.height && low > b.bottom + 3) out.push('text out of its button: ' + name(e) + ' ' + Math.round(low - b.bottom) + ' px'); const h = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, b.left + b.width / 2)), Math.min(innerHeight - 1, Math.max(0, b.top + b.height / 2))); if (!sc && h && h !== e && !e.contains(h) && !h.closest('.pop,.fly,.drop')) out.push('button covered: ' + name(e) + ' "' + e.textContent.trim().slice(0, 20) + '" by ' + name(h)); });
  if (top.id === 'app' && window.DSDGame && DSDGame.S && !DSDShow.busy) {
    const line = document.querySelector('#say').textContent; if (!line) out.push('no line');
    if (window.DSDHand && DSDHand.spec && !document.querySelector('#btns .go:not(.off),#plates .lit,#back,[data-do]')) out.push('asked, but nothing lit: ' + line);
  }
  if (window.DSDStage && DSDStage.on && window.DSD_REAL && !/shelf/.test(location.search)) {   // what is painted on the canvas: the rivals' globes whole, no words on my globe
    const S = window.DSDGame && DSDGame.S, narrow = innerWidth < 900, n = S ? S.G.seats - 1 : narrow ? 0 : 3, L = DSDLayout(innerWidth, innerHeight, n), A = window.DSD_REAL.p;
    L.rivals.forEach((R, i) => { const q = A['rival' + (i % 4)], k = R.hi / (q.b[3] - q.foot[1]), y = R.foot - (q.ball[1] - q.foot[1]) * k - .694 * 1.2 * k; if (y < -2) out.push('rival globe cut by the top edge: ' + Math.round(-y) + ' px'); });
    const G = L.globe; if (win.hidden) for (const t of [...document.querySelectorAll(!title.hidden ? '#title h1,#title p,#title .go' : '#app #say,#app #goods button,#app #panel button')]) { if (!vis(t)) continue; const r = document.createRange(); r.selectNodeContents(t); for (const b of r.getClientRects()) { const dx = Math.max(b.left - G.cx, 0, G.cx - b.right), dy = Math.max(b.top - G.cy, 0, G.cy - b.bottom), ry = b.top < G.cy ? 2.7 : .3; if ((dx / (2.7 * G.px)) ** 2 + (dy / (ry * G.px)) ** 2 < 1) { out.push('words on my globe: ' + name(t)); break; } } }
  }
  if (!big) { let small = 99, who = ''; const tw = document.createTreeWalker(top, NodeFilter.SHOW_TEXT); for (let n; (n = tw.nextNode());) { const e = n.parentElement; if (!n.textContent.trim() || !vis(e)) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < small) { small = f; who = name(e); } } if (small < 11.5) out.push('words too small to read: ' + small.toFixed(1) + ' px ' + who); }
  all.remove(); return out;
}
// what can be touched now, and a mark of the page to see whether a touch did something
const LIST = () => { const win = document.querySelector('#win'), title = document.querySelector('#title'), top = !win.hidden ? win : !title.hidden ? title : document.querySelector('#app'); document.querySelectorAll('[data-hunt]').forEach(e => e.removeAttribute('data-hunt')); return [...top.querySelectorAll('button')].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.height && getComputedStyle(e).visibility !== 'hidden' && !e.disabled; }).map((e, i) => { e.dataset.hunt = i; return { i, go: !e.closest('#rivals,#goods') && !e.matches('#menu,.x,#card,[data-t="again"],[data-t="home"],[data-t="quit"],[data-t="shut"]') && !e.classList.contains('off'), id: e.id || e.dataset.t || e.dataset.set || e.className, off: e.classList.contains('off'), on: e.classList.contains('on') || e.getAttribute('aria-pressed') === 'true' }; }); };
const MARK = () => { const a = document.body.className + '|' + document.querySelector('#win').hidden + document.querySelector('#title').hidden + '|' + document.body.innerHTML.replace(/ data-hunt="\d+"/g, ''); let h = 0; for (let i = 0; i < a.length; i++) h = (h * 31 + a.charCodeAt(i)) | 0; return h + '|' + document.querySelector('#line').getAnimations().length + '|' + (window.DSDGame && DSDGame.S ? DSDGame.S.G.turn + ':' + DSDGame.S.G.rng : ''); };

async function run(seed, b) {
  const [w, h] = SIZES[seed % SIZES.length], phone = w < 900, c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1 }), p = await c.newPage(); let r = seed * 7919 + 1, step = 0, size = [w, h], games = 0, touches = 0; const trail = [];
  const rnd = n => { r = Math.imul(r ^ r >>> 15, 0x2c1b3c6d) + 0x6D2B79F5 | 0; return (r >>> 0) % n; };
  const fault = async (f) => { const k = f.replace(/\d+/g, '#').replace(/"[^"]*"/g, '"…"'); const o = bad.get(k); if (o) { o.n++; return; } const rec = { n: 1, f, seed, size: size.join('x'), trail: trail.slice(-5).join(' > ') }; bad.set(k, rec); if (PICS) { rec.pic = 'f' + bad.size + '.jpg'; await p.screenshot({ path: path.join(PICS, rec.pic), type: 'jpeg', quality: 70 }).catch(() => { }); } };
  p.on('pageerror', e => fault('ERROR ' + e.stack.slice(0, 300))); p.on('console', m => { if (m.type() === 'error' && !/scheme "file"/.test(m.text())) fault('console: ' + m.text().slice(0, 200)); }); p.on('requestfailed', q => fault('file not loaded: ' + q.url().split('/').pop()));
  await p.goto(PAGE + (seed % 4 === 3 ? '?flat=1' : '')); await p.waitForSelector('#title:not([hidden])');
  const t0 = Date.now();
  while (Date.now() - t0 < LIMIT * 1000) {
    step++;
    if (step % 40 === 7) { size = SIZES[rnd(SIZES.length)]; await p.setViewportSize({ width: size[0], height: size[1] }); trail.push('turn to ' + size.join('x')); await p.waitForTimeout(260); }
    const quick = seed % 3 !== 0 || step % 25 < 18; await p.evaluate(q => DSDGame.fast(q), quick);
    await p.waitForFunction(() => !DSDShow.busy || !document.querySelector('#win').hidden, null, { timeout: 25000, polling: 20 }).catch(() => fault('stuck: busy for 25 s'));
    await p.waitForTimeout(quick ? 5 : 60);
    const f = await p.evaluate(check); if (f.length) { await p.waitForTimeout(350); const g = await p.evaluate(check); for (const x of f) if (g.includes(x)) await fault(x); }   // only what stays
    const list = await p.evaluate(LIST); if (!list.length) { await p.waitForTimeout(300); if (!(await p.evaluate(LIST)).length) { await fault('nothing to touch'); await p.reload(); } continue; }
    const inGame = await p.evaluate(() => !!DSDGame.S && document.querySelector('#win').hidden); const on = list.filter(x => x.go);
    const x = inGame && on.length && rnd(100) < 80 ? on[rnd(on.length)] : list[rnd(list.length)];
    const before = await p.evaluate(MARK), title = await p.evaluate(i => { const e = document.querySelector('[data-hunt="' + i + '"]'); return e ? (e.id || e.dataset.t || e.textContent.trim().slice(0, 18)) : ''; }, x.i); trail.push(title);
    try { const l = p.locator('[data-hunt="' + x.i + '"]'); phone ? await l.tap({ timeout: 5000 }) : await l.click({ timeout: 5000 }); touches++; } catch (e) { await fault('cannot be touched: ' + title + ' (' + e.message.split('\n').find(s => /intercepts|outside|stable|visible/.test(s))?.trim().slice(0, 100) + ')'); continue; }
    await p.waitForTimeout(30);
    if (!x.on && title && await p.evaluate(MARK) === before) { await p.waitForTimeout(500); if (await p.evaluate(MARK) === before) await fault('touch does nothing: ' + title + ' [' + x.id + (x.off ? ' off' : '') + ']'); }
    if (await p.evaluate(() => document.querySelector('#win').className === 'result' && !document.querySelector('#win').hidden)) games++;
  }
  // the end of a game on every screen: the way on is in sight without scrolling
  for (const [sw, sh] of SIZES) { await p.setViewportSize({ width: sw, height: sh }); await p.waitForTimeout(250); const f = await p.evaluate(() => { DSDGame.fast(true); if (!window.__over) { DSDTitle.leave(); DSDGame.start({ seats: 4, seed: 5, level: 'easy' }); window.__over = 1; const G = DSDGame.S.G; DSDTitle.result({ G: Object.assign({}, G, { over: { win: [1], people: [0, 16, 12, 8], scores: [0, 16, 12, 8] } }), names: DSDGame.S.names, tale: { lost: { dinner: 9, wobble: 7 }, got: { huts: 12 } } }); } return [...document.querySelectorAll('#win .pair .go')].filter(e => { const b = e.getBoundingClientRect(), s = document.querySelector('#win .sheet').getBoundingClientRect(); return b.bottom > s.bottom + 2 || b.bottom > innerHeight || document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)?.closest('.go') !== e; }).map(e => 'the end of the game hides "' + e.textContent + '" on ' + innerWidth + 'x' + innerHeight); }); for (const x of f) await fault(x); }
  // the fullest dome: 1 to 24 houses and many people, nothing in another thing
  if (await p.evaluate(() => !!(window.DSDStage && DSDStage.on && DSDStage.where))) { const f = await p.evaluate(() => { DSDGame.stop(); const ids = DSDEngine.CD.cards.filter(c => c.kind === 'building').map(c => c.id), out = []; for (let n = 1; n <= 22; n++) for (const men of [10, 60]) { DSDStage.show({ people: men, total: men, b: Array.from({ length: n }, (_, i) => ({ c: 1000 * n + i, id: ids[i % ids.length], cr: 0 })), rivals: [] }); DSDStage.where().forEach(x => out.push('n=' + n + ': ' + x)); } return out; }); for (const x of f) await fault(x); }
  await c.close(); return { seed, size: w + 'x' + h, touches, games };
}
(async () => {
  const seeds = (process.argv[2] || '0,1,2,3,4,5').split(',').map(Number), b = await chromium.launch(), t = Date.now();
  const res = await Promise.all(seeds.map(s => run(s, b).catch(e => { bad.set('robot ' + s, { n: 1, f: 'robot broke: ' + e.message.slice(0, 300), seed: s }); return { seed: s }; }))); await b.close();
  console.log(res.map(x => `seed ${x.seed} ${x.size}: ${x.touches} touches`).join('\n')); console.log(((Date.now() - t) / 1000).toFixed(0) + ' s, ' + bad.size + ' kinds of fault');
  [...bad.values()].sort((a, c) => c.n - a.n).forEach(x => console.log(`FAULT x${x.n} [seed ${x.seed} ${x.size}${x.pic ? ' ' + x.pic : ''}] ${x.f}\n      after: ${x.trail}`)); process.exit(bad.size ? 1 : 0);
})();
