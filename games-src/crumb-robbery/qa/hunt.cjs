// Curious player by robot: every button, card, window, screen size and change in the middle; after every touch the page is checked by numbers.
// node qa/hunt.cjs [seeds]   (PICS=dir: one picture at each new kind of fault; LIMIT seconds a run; PAGE_DIR; exit 1 = faults)
const { chromium } = require('playwright'), http = require('http'), path = require('path'), fs = require('fs'), ROOT = path.join(__dirname, '../../..'), DIR = process.env.PAGE_DIR || 'games/test/crumb-robbery';
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); fs.readFile(path.join(ROOT, u), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': /html$/.test(u) ? 'text/html' : /js$/.test(u) ? 'text/javascript' : /json$/.test(u) ? 'application/json' : 'image/webp' }); r.end(b); }); });
const SIZES = [[402, 874], [402, 760], [375, 553], [874, 402], [1366, 768], [768, 1024]];
const LIMIT = +(process.env.LIMIT || 40), PICS = process.env.PICS; if (PICS) fs.mkdirSync(PICS, { recursive: true });
const bad = new Map();

// everything that is measured, run inside the page
function check() {
  const out = [], vis = e => { for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x); if (x.matches('details:not([open]) > :not(summary)')) return false; if (x.hidden || s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
  const all = document.head.appendChild(document.createElement('style')); all.textContent = '*{pointer-events:auto!important}';   // layers that let touches through still count as seen
  const d = document.documentElement; if (d.scrollWidth > innerWidth + 1 || d.scrollHeight > innerHeight + 1) out.push('page scrolls ' + d.scrollWidth + 'x' + d.scrollHeight);
  const S = GAME.S, dlg = document.querySelector('#win'), top = dlg.open ? dlg : document.body.dataset.mode === 'title' ? document.querySelector('#title') : document.querySelector('#game'), big = false;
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
      const hit = [.2, .5, .8].map(u => document.elementFromPoint(b.left + b.width * u, b.top + b.height / 2)).filter(h => h && h !== e && !e.contains(h) && !h.contains(e) && !h.closest('.pop') && !(sc && h.closest('.foot')) && h.id !== 'top' && !(h.id === 'desk' && b.bottom < document.querySelector('#line').getBoundingClientRect().top + 4) && !h.closest('.tgt'));   // the clear edges of the header and the desk, and an answer mark over my name, hide nothing
      if (hit.length > 1) { out.push('text covered: ' + label + ' by ' + name(hit[0])); break; }
      seen.push({ e, b, label });
    }
    for (let x = e; x && x !== top; x = x.parentElement) { const s = getComputedStyle(x); if (/hidden|clip/.test(s.overflow + s.overflowX + s.overflowY) && !scroller(e)) { const c = x.getBoundingClientRect(); if (q.some(b => b.right > c.right + 2 || b.left < c.left - 2 || b.bottom > c.bottom + 3 || b.top < c.top - 3)) { out.push('text cut: ' + label + ' in ' + name(x)); break; } } }
  }
  for (let i = 0; i < seen.length; i++) for (let j = i + 1; j < seen.length; j++) { const a = seen[i], c = seen[j]; if (a.e === c.e || !a.e.closest('.foot') !== !c.e.closest('.foot')) continue; const w = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), h = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top); if (w > 3 && h > .45 * Math.min(a.b.height, c.b.height)) out.push('text over text: ' + a.label + ' / ' + c.label); }
  top.querySelectorAll('.pic').forEach(e => { if (!vis(e) || (big && !card.contains(e))) return; const b = e.getBoundingClientRect(); if (e.classList.contains('none')) out.push('no picture: ' + name(e.parentElement)); else if (b.width < 8 || b.height < 8) out.push('picture too small: ' + name(e.parentElement) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)); });
  if (!big) top.querySelectorAll('button').forEach(e => { if (!vis(e) || e.closest('#rivals')) return; const b = e.getBoundingClientRect(), sc = scroller(e); if (!sc && (b.right > innerWidth + 2 || b.bottom > innerHeight + 2 || b.left < -2 || b.top < -2)) out.push('button off the screen: ' + name(e) + ' "' + e.textContent.trim().slice(0, 20) + '"'); if (b.width && (b.width < 30 || b.height < 30)) out.push('button too small to touch: ' + name(e) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)); const h = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, b.left + b.width / 2)), Math.min(innerHeight - 1, Math.max(0, b.top + b.height / 2))); if (!sc && h && h !== e && !e.contains(h) && !h.closest('.pop')) out.push('button covered: ' + name(e) + ' "' + e.textContent.trim().slice(0, 20) + '" by ' + name(h)); });
  if (top.id === 'app' && window.DSDGame && DSDGame.S && !DSDShow.busy) {
    const line = document.querySelector('#say').textContent; if (!line) out.push('no line');
    if (window.DSDHand && DSDHand.spec && !document.querySelector('#btns .go:not(.off),#plates .lit,#back,[data-do]')) out.push('asked, but nothing lit: ' + line);
  }
  if (!big) { let small = 99, who = ''; const tw = document.createTreeWalker(top, NodeFilter.SHOW_TEXT); for (let n; (n = tw.nextNode());) { const e = n.parentElement; if (!n.textContent.trim() || !vis(e)) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < small) { small = f; who = name(e); } } if (small < 11.5) out.push('words too small to read: ' + small.toFixed(1) + ' px ' + who); }
  top.querySelectorAll('img').forEach(e => { if (vis(e) && e.complete && !e.naturalWidth) out.push('no picture: ' + e.getAttribute('src').slice(0, 60)); });
  all.remove();   // buttons: the real thing, layers that let a touch through do not cover
  top.querySelectorAll('button').forEach(e => { if (!vis(e)) return; const b = e.getBoundingClientRect(), sc = scroller(e); if (!sc && (b.right > innerWidth + 2 || b.bottom > innerHeight + 2 || b.left < -2 || b.top < -2)) out.push('button off the screen: ' + name(e) + ' "' + e.textContent.trim().slice(0, 20) + '"'); if (b.width && (b.width < 30 || b.height < 30)) out.push('button too small to touch: ' + name(e) + ' ' + Math.round(b.width) + 'x' + Math.round(b.height)); const h = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, b.left + b.width / 2)), Math.min(innerHeight - 1, Math.max(0, b.top + b.height / 2))); if (!sc && h && h !== e && !e.contains(h) && !h.closest('.pop')) out.push('button covered: ' + name(e) + ' "' + e.textContent.trim().slice(0, 20) + '" by ' + name(h)); });
  if (!dlg.open && S.view && S.built && S.mode !== 'title' && (S.turn || S.asking)) {
    const line = document.querySelector('#say').textContent.trim(); if (!line) out.push('no line');
    const plank = document.querySelector('#plank').getBoundingClientRect(), desk = document.querySelector('#line').getBoundingClientRect(), F = S.V.b.map((b, i) => S.view.fig(i));
    F.forEach((p, i) => { if (p.x < 4 || p.x > innerWidth - 4) out.push('a robber is off the screen: ' + S.V.b[i].who); if (p.y + p.h * .3 < plank.bottom) out.push('a robber hides under the top plank: ' + S.V.b[i].who); if (p.y + p.h * .7 > desk.top) out.push('a robber hides under the line: ' + S.V.b[i].who);
      F.forEach((q, j) => { if (j > i && Math.abs(p.x - q.x) < p.h * .18 && Math.abs(p.y - q.y) < p.h * .3) out.push('two robbers stand in one another: ' + S.V.b[i].who + ' ' + S.V.b[j].who); }); });
    document.querySelectorAll('.you,.tgt').forEach(e => { const b = e.getBoundingClientRect(); if (b.width && (b.left < -2 || b.right > innerWidth + 2)) out.push('mark off the screen: ' + name(e)); });
    const ts = [...document.querySelectorAll('.tgt')].map(e => e.getBoundingClientRect()); ts.forEach((a, i) => ts.forEach((c, j) => { if (j > i && Math.min(a.right, c.right) - Math.max(a.left, c.left) > a.width * .5 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > a.height * .5) out.push('two answers lie on each other'); }));
    if (S.asking && !document.querySelector('.tgt,#hand.picks button')) out.push('asked, but nothing to touch: ' + line);
  }
  all.remove(); return out;
}
// what can be touched now, and a mark of the page to see whether a touch did something
const LIST = () => { const dlg = document.querySelector('#win'), top = dlg.open ? dlg : document.body.dataset.mode === 'title' ? document.querySelector('#title') : document.querySelector('#game'); document.querySelectorAll('[data-hunt]').forEach(e => e.removeAttribute('data-hunt')); return [...top.querySelectorAll('button,.seat,[data-g],[data-go],[data-v],[data-set]')].filter(e => { const b = e.getBoundingClientRect(); return b.width && b.height && getComputedStyle(e).visibility !== 'hidden' && !e.disabled; }).map((e, i) => { e.dataset.hunt = i; return { i, go: !e.closest('#top') && !e.matches('#menu,.x,[data-v="title"],[data-v="again"],[data-back]') && !e.classList.contains('off'), id: e.id || e.dataset.g || e.dataset.v || e.dataset.go || e.dataset.set || e.className, off: e.classList.contains('off'), on: e.classList.contains('on') || e.getAttribute('aria-pressed') === 'true' }; }); };
const MARK = () => { const S = GAME.S, a = document.body.dataset.mode + document.querySelector('#win').open + document.body.innerHTML.replace(/ data-hunt="\d+"/g, ''); let h = 0; for (let i = 0; i < a.length; i++) h = (h * 31 + a.charCodeAt(i)) | 0; return h + '|' + document.querySelector('#line').getAnimations().length + '|' + (S.G ? S.G.at + ':' + S.G.phase + ':' + S.G.rng : ''); };
async function run(seed, b) {
  const [w, h] = SIZES[seed % SIZES.length], phone = w < 900, c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1 }), p = await c.newPage(); let r = seed * 7919 + 1, step = 0, size = [w, h], games = 0, touches = 0; const trail = [];
  const rnd = n => { r = Math.imul(r ^ r >>> 15, 0x2c1b3c6d) + 0x6D2B79F5 | 0; return (r >>> 0) % n; };
  const fault = async (f) => { const k = f.replace(/\d+/g, '#').replace(/"[^"]*"/g, '"…"'); const o = bad.get(k); if (o) { o.n++; return; } const rec = { n: 1, f, seed, size: size.join('x'), trail: trail.slice(-5).join(' > ') }; bad.set(k, rec); if (PICS) { rec.pic = 'f' + bad.size + '.jpg'; await p.screenshot({ path: path.join(PICS, rec.pic), type: 'jpeg', quality: 70 }).catch(() => { }); } };
  p.on('pageerror', e => fault('ERROR ' + e.stack.slice(0, 300))); p.on('console', m => { if (m.type() === 'error' && !/scheme "file"/.test(m.text())) fault('console: ' + m.text().slice(0, 200)); }); p.on('requestfailed', q => fault('file not loaded: ' + q.url().split('/').pop()));
  await p.goto(`http://localhost:${srv.address().port}/${DIR}/index.html?rate=12`); await p.waitForFunction(() => typeof GAME !== "undefined" && GAME.S.view && (GAME.S.view.ready.then(() => { window.__in = 1; }), window.__in), null, { timeout: 60000 });
  const t0 = Date.now();
  while (Date.now() - t0 < LIMIT * 1000) {
    step++;
    if (step % 40 === 7) { size = SIZES[rnd(SIZES.length)]; await p.setViewportSize({ width: size[0], height: size[1] }); trail.push('turn to ' + size.join('x')); await p.waitForTimeout(600); }
    await p.waitForFunction(() => { const S = GAME.S; const k = [S.mode, S.V && S.V.step, S.G && S.G.at, document.querySelector('#say').textContent].join(); if (window.__k !== k) { window.__k = k; window.__t = performance.now(); } if (S.turn || S.asking || document.querySelector('#win').open || S.mode === 'title') return true; if (performance.now() - window.__t > 20000) { window.__t = performance.now(); return 'stands'; } return false; }, null, { timeout: 120000, polling: 30 }).then(async h => { if (await h.jsonValue() === 'stands') throw 0; }).catch(async () => fault('stuck: nothing to do for 30 s: ' + await p.evaluate(() => GAME.S.mode + ' ' + document.querySelector('#say').textContent)));
    await p.waitForTimeout(rnd(5) ? 60 : 350);
    const f = await p.evaluate(check); if (f.length) { await p.waitForTimeout(350); const g = await p.evaluate(check); for (const x of f) if (g.includes(x)) await fault(x); }   // only what stays
    const list = await p.evaluate(LIST); if (!list.length) { await p.waitForTimeout(300); if (!(await p.evaluate(LIST)).length) { await fault('nothing to touch'); await p.reload(); } continue; }
    const inGame = await p.evaluate(() => GAME.S.mode !== 'title' && !document.querySelector('#win').open); const on = list.filter(x => x.go);
    const x = inGame && on.length && rnd(100) < 80 ? on[rnd(on.length)] : list[rnd(list.length)];
    const before = await p.evaluate(MARK), title = await p.evaluate(i => { const e = document.querySelector('[data-hunt="' + i + '"]'); return e ? (e.id || e.dataset.t || e.textContent.trim().slice(0, 18)) : ''; }, x.i); trail.push(title);
    try { const l = p.locator('[data-hunt="' + x.i + '"]'); phone ? await l.tap({ timeout: 5000 }) : await l.click({ timeout: 5000 }); touches++; } catch (e) { if (/intercepts|outside/.test(e.message)) await fault("cannot be touched: " + title); continue; }
    await p.waitForTimeout(30);
    if (!x.on && title && await p.evaluate(MARK) === before) { await p.waitForTimeout(500); if (await p.evaluate(MARK) === before) await fault('touch does nothing: ' + title + ' [' + x.id + (x.off ? ' off' : '') + ']'); }
    if (await p.evaluate(() => GAME.S.G && GAME.S.G.phase === 'over' && GAME.S.mode !== 'title')) games++;
    const inner = await p.evaluate(() => GAME.S.faults.join(' | ')); if (inner) await fault('the game reports: ' + inner.slice(0, 200));
  }
  await c.close(); return { seed, size: w + 'x' + h, touches, games };
}
(async () => {
  await new Promise(r => srv.listen(0, r)); const seeds = (process.argv[2] || '0,1,2,3,4,5').split(',').map(Number), b = await chromium.launch(), t = Date.now();
  const res = await Promise.all(seeds.map(s => run(s, b).catch(e => { bad.set('robot ' + s, { n: 1, f: 'robot broke: ' + e.message.slice(0, 300), seed: s }); return { seed: s }; }))); await b.close(); srv.close();
  console.log(res.map(x => `seed ${x.seed} ${x.size}: ${x.touches} touches`).join('\n')); console.log(((Date.now() - t) / 1000).toFixed(0) + ' s, ' + bad.size + ' kinds of fault');
  [...bad.values()].sort((a, c) => c.n - a.n).forEach(x => console.log(`FAULT x${x.n} [seed ${x.seed} ${x.size}${x.pic ? ' ' + x.pic : ''}] ${x.f}\n      after: ${x.trail}`)); process.exit(bad.size ? 1 : 0);
})();
