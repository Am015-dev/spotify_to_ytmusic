// node qa/hunt.cjs [steps] (SEED=n: other presses, other game): a curious player presses everything in the live test page (games/test/clockwork-night) and every step is checked by numbers. Parts run side by side.
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../../../games/test/clockwork-night'), STEPS = +process.argv[2] || 90, SEED = +process.env.SEED || 0, SHOTS = process.env.SHOTS;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', TYPE[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); });
const PHONE = { viewport: { width: 402, height: 760 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1' };
const red = {};   // key -> {n, where}
const flag = (k, where) => { (red[k] = red[k] || { n: 0, where }).n++; };

/* everything that can be checked on one still picture of the page */
function look() {
  const out = [], W = innerWidth, H = innerHeight, sheet = document.querySelector('#sheet'), gx = [...document.querySelectorAll('#gxr,#gxBoxes,.gxc,.gxj-scrim,.gxs-card,[class*=gxj],[class*=gxs]')].filter(e => e.getClientRects().length);
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > .1 && e.checkVisibility({ opacityProperty: true }); };   /* the end sheet waits 3 s unseen, so that the last move is seen */
  const name = e => (e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.getAttribute('data-a') ? '[' + e.getAttribute('data-a') + ']' : '') + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''));
  const onTop = (e, x, y) => { const t = document.elementFromPoint(x, y); return t && (t === e || e.contains(t)); };
  const scrolls = e => { for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY + getComputedStyle(p).overflowX) && (p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1)) return true; return false; };
  const live = [...document.querySelectorAll('button,[role=button]')].filter(e => vis(e) && !e.disabled);
  for (const e of live) {
    const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    if (scrolls(e) || e.closest('.marks')) continue;
    const under = !sheet.hidden && !sheet.contains(e) || gx.length && !gx.some(g => g.contains(e)); if (under) continue;
    if (x < 0 || y < 0 || x > W || y > H || r.left < -3 || r.right > W + 3 || r.top < -3 || r.bottom > H + 3) out.push(['off screen', name(e) + ' "' + e.textContent.slice(0, 30) + '" ' + Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.width) + 'x' + Math.round(r.height)]);
    else if (!onTop(e, x, y) && !/scrim|gxs-/.test((document.elementFromPoint(x, y) || {}).className)) out.push(['button covered', name(e) + ' "' + e.textContent.slice(0, 30) + '" at ' + Math.round(x) + ',' + Math.round(y) + ' by ' + name(document.elementFromPoint(x, y)) + ' in ' + name(document.elementFromPoint(x, y).closest('#steps,#top,#dock,#yard,#sheet,.off') || document.body) + ' steps ' + Math.round(document.querySelector('#steps').getBoundingClientRect().bottom)]);
    if (!e.textContent.trim() && !/gx/.test(e.className) && ![...e.querySelectorAll('svg,img,canvas,span,i,u,b')].some(vis) && !e.closest('.marks')) out.push(['button without picture or word', name(e)]);
    for (const s of e.querySelectorAll('svg.pic')) if (!s.innerHTML.trim()) out.push(['empty picture', name(e)]);
  }
  // text cut or outside, text on text
  const texts = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const e = n.parentElement, t = n.textContent.trim(); if (!t || !e || e.closest('script,style,defs,title') || !vis(e) || gx.length && !gx.some(g => g.contains(e))) continue;
    const g = document.createRange(); g.selectNodeContents(n); const rs = [...g.getClientRects()].filter(r => r.width > 1); if (!rs.length || scrolls(e)) continue;
    const r = rs[0]; if (!onTop(e, Math.max(0, Math.min(W - 1, r.x + r.width / 2)), r.y + r.height / 2) && !e.closest('.tags,.names,#yard,svg,[style*="pointer-events"]') && getComputedStyle(e).pointerEvents !== 'none') continue;
    for (const q of rs) if (q.left < -2 || q.right > W + 2 || q.top < -2 || q.bottom > H + 2) { if (!e.closest('.tags,.names,.marks')) out.push(['text outside screen', name(e) + ' "' + t.slice(0, 40) + '" in ' + (e.closest('[id]') || {}).id + ' ' + (e.closest('[class]').getAttribute('class')) + ' @' + [q.left, q.top, q.right, q.bottom].map(Math.round).join()]); break; }
    for (let p = e; p && p !== document.body && !e.closest('.marks') /* a yard that was turned or zoomed: 'lit space hidden and no edge sign' looks after these */; p = p.parentElement) { const s = getComputedStyle(p); if (s.overflow === 'hidden' || s.overflowX === 'hidden') { const b = p.getBoundingClientRect(); if (rs.some(q => q.right > b.right + 2 || q.bottom > b.bottom + 3 || q.left < b.left - 2 || q.top < b.top - 3)) { out.push(['text cut', name(p) + ' "' + t.slice(0, 50) + '"']); break; } } }
    texts.push({ e, t, rs, tag: e.closest('.tag,.off,.mk'), yard: !!e.closest('#yard') });
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j]; if (a.e === b.e || a.tag && a.tag === b.tag) continue;
    if (a.rs.some(p => b.rs.some(q => Math.min(p.right, q.right) - Math.max(p.left, q.left) > 4 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 6))) {
      const top = x => { const r = x.rs[0]; if (x.yard) return sheet.hidden && !gx.length; return onTop(x.e, r.x + r.width / 2, r.y + r.height / 2); }; if (top(a) && top(b)) out.push(['text on text', name(a.e) + ' "' + a.t.slice(0, 25) + '" / ' + name(b.e) + ' "' + b.t.slice(0, 25) + '"']); }
  }
  // signs in the yard: on each other, on a lit space
  const boxes = [...document.querySelectorAll('#yard .tag,#yard .off,#yard .whole')].filter(vis).map(e => ({ e, r: e.getBoundingClientRect() }));
  const cross = (p, q) => Math.min(p.right, q.right) - Math.max(p.left, q.left) > 6 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 6;
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) if (cross(boxes[i].r, boxes[j].r)) out.push(['sign on sign', name(boxes[i].e) + ' "' + boxes[i].e.textContent + '" / ' + name(boxes[j].e) + ' "' + boxes[j].e.textContent + '" ' + [boxes[i], boxes[j]].map(b => b.e.className + ' @' + Math.round(b.r.x) + ',' + Math.round(b.r.y) + ' ' + b.e.style.top).join(' / ') + ' look ' + CCBoard.look().name + ' H' + Math.round(document.querySelector('#yard').getBoundingClientRect().height)]);
  // what the words tell me to do must be there
  const g = window.CC && CC.g, U = g && CC.ui;
  if (g && U.wait && !U.reh && sheet.hidden && !gx.length && document.body.classList.contains('playing')) {
    const line = (document.querySelector('#line .words b') || {}).textContent || '', yard = document.querySelector('#yard').getBoundingClientRect(), dock = document.querySelector('#dock').getBoundingClientRect(), top = document.querySelector('#steps').getBoundingClientRect().bottom;
    const marks = [...document.querySelectorAll('.marks .mk')], seen = marks.filter(m => { const r = m.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2; return x > 0 && x < W && y > Math.max(yard.top, top) && y < Math.min(yard.bottom, W < 900 ? dock.top : H) && onTop(document.querySelector('svg.marks'), x, y); });
    const edge = document.querySelector('#yard .off');
    if (marks.length && !seen.length && !edge) out.push(['lit space, none on screen', line]);
    if (marks.length && seen.length < marks.length && !document.querySelector('#yard .off')) out.push(['lit space hidden and no edge sign', line + ' ' + seen.length + '/' + marks.length]);
    if (marks.some(m => m.classList.contains('way')) && seen.length < marks.length) out.push(['a turn arrow is hidden', line + ' ' + seen.length + '/' + marks.length]);
    const cans = document.querySelectorAll('#rail .sl.can').length, cards = document.querySelectorAll('#tray .cd:not([disabled])').length;
    if (/lit space/i.test(document.querySelector('#tray').textContent + line) && !marks.length) out.push(['told to touch a lit space, none', line]);
    if (/lit space/i.test(document.querySelector('#tray').textContent) && marks.length && marks.every(m => m.classList.contains('way'))) out.push(['told to touch a lit space, only arrows', line]);
    if (/touch a card/i.test(line) && !cards) out.push(['told to touch a card, none', line]);
    if (/touch (a|the) (slot|damage)|two slots/i.test(line) && !cans) out.push(['told to touch a slot, none can', line]);
    const go = document.querySelectorAll('[data-a=go]').length;
    if (!marks.length && !cans && !cards && !go) out.push(['my turn and nothing to press', g.q.k + ' ' + line]);
    for (const n of (g.q.k === 'place' || g.q.k === 'pick' ? [] : g.q.opts.map((o, i) => i))) if (!U.ask.marks.some(m => m.i === n) && !Object.values(U.ask.slots).some(s => s.i === n || s.f) && !U.ask.go.some(b => b.i === n || b.f) && !['plan', 'search', 'swap', 'scrapfor', 'slot', 'repair', 'bench', 'sort', 'copy', 'cover'].includes(g.q.k)) out.push(['an answer of the rules has no button', g.q.k + ' #' + n]);
  }
  // things in the yard: one place each
  if (g && document.body.classList.contains('playing')) { const G = CC.G, at = {}, put = (r, c, w) => { if (r < 0) return; const k = r + ',' + c; if (at[k]) out.push(['two things in one space', at[k] + ' + ' + w + ' at ' + k + ' mission ' + G.m]); at[k] = w; if (!G.cell[r] || G.cell[r][c] === ' ' || G.cell[r][c] === '#') out.push(['thing in rock or off the yard', w + ' at ' + k + ' mission ' + G.m]); }; G.suits.forEach((s, i) => put(s.r, s.c, 'suit' + i)); if (G.bomb) put(G.bomb.r, G.bomb.c, 'heart'); for (const k in G.bt) put(+k.split(',')[0], +k.split(',')[1], 'beetle'); }
  if (document.documentElement.scrollWidth > W + 1 || document.documentElement.scrollHeight > H + 1) out.push(['page scrolls', W + 'x' + H]);
  return out;
}

/* one thing a curious person does; returns what it pressed and whether anything changed */
function act([rnd, wish]) {
  const W = innerWidth, sheet = document.querySelector('#sheet');
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom > 0 && r.right > 0 && r.left < W && r.top < innerHeight; };
  const free = e => { e.scrollIntoView && e.closest('.paper,#title,.gxc,#gxr,#gxBoxes') && e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t && (t === e || e.contains(t) || e.closest('.marks') && t.closest('#yard')); };
  let L = [...document.querySelectorAll('button,[role=button],.marks .mk')].filter(e => !e.disabled && vis(e) && free(e));
  const must = L.filter(e => e.closest('.marks') || e.matches('[data-a=go],[data-a=card],#rail .can,[data-a=opt],[data-a=mission],.pickme,.gxs-card button'));
  if (wish && must.length) L = must;
  if (!L.length) return null;
  const e = L[Math.floor(rnd * L.length)]; free(e); const r = e.getBoundingClientRect();   /* scroll it back: looking at the others moved the sheet */
  return { x: r.x + r.width / 2, y: r.y + r.height / 2, on: e.matches('.cd.sel'), what:   /* a card that is the only one stays chosen */ (e.getAttribute('data-a') || e.getAttribute('aria-label') || e.className.baseVal || e.className) + ' "' + (e.textContent || '').trim().slice(0, 30) + '"', sig: null };
}
const sig = () => { const c = window.CCBoard, U = window.CC && CC.ui; return document.body.innerHTML + '|' + document.body.className + '|' + document.body.innerText + '|' + [...document.querySelectorAll('[class]')].map(e => e.getAttribute('class')).join() + '|' + (document.querySelector('.tags') || {}).innerHTML + (document.querySelector('.marks') || {}).innerHTML + (U ? JSON.stringify([U.sel, U.hold, CC.g && CC.g.ans.length, U.scrap, U.first]) : ''); };

async function part(b, P) {
  const cx = await b.newContext(Object.assign({}, PHONE, P.size ? { viewport: P.size } : {}, P.lap ? { isMobile: false, hasTouch: false, userAgent: undefined, viewport: { width: 1366, height: 700 } } : {})), p = await cx.newPage();
  if (!SHOTS) await cx.addInitScript(() => { for (const C of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) if (C && C.prototype[k]) C.prototype[k] = function () { }; });   /* the rules and the page are checked, the picture is not drawn */
  let n = 0, seed = P.seed + SEED; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, log = [];
  p.on('pageerror', e => flag('page error', P.name + ': ' + e.message.slice(0, 120) + ' | ' + log.slice(-4).join(' > ')));
  p.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) flag('console error', P.name + ': ' + m.text().slice(0, 120)); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon|gx-devreport/.test(r.url())) flag('missing file', r.url().split('/').pop()); });
  await p.goto(`http://localhost:${srv.address().port}/?look=${P.look || 'night'}&fast=1&q=0&seed=${P.seed + SEED}`);
  await p.waitForFunction(() => window.CC && window.CCTitle);
  if (P.look !== 'flat') await p.waitForFunction(() => CCBoard.look() && CCBoard.look().night, null, { timeout: 30000 }).catch(() => flag('night look did not start', P.name));
  if (P.go) await p.evaluate(P.go);
  const seen = new Set(), check = async () => { for (const [k, w] of await p.evaluate(look)) { flag(k, P.name + ': ' + w + ' | after ' + log.slice(-3).join(' > ')); if (SHOTS && !seen.has(k)) { seen.add(k); await p.screenshot({ path: path.join(SHOTS, P.name + '-' + k.replace(/\W+/g, '_') + '.png') }); } } };
  const t0 = Date.now(); let dead = 0;
  for (let i = 0; i < STEPS && Date.now() - t0 < 45000; i++) {
    await p.waitForTimeout(30);
    await p.waitForFunction(() => !window.CC || !CC.g || !CC.busy() || !document.body.classList.contains('playing'), null, { timeout: 4000 }).catch(() => {});
    await check();
    const a = await p.evaluate(act, [rnd(), rnd() < P.keen]); if (!a) { flag('nothing on the page can be pressed', P.name + ' after ' + log.slice(-3).join(' > ')); break; }
    const before = await p.evaluate(sig);
    await p.mouse.click(a.x, a.y); log.push(a.what); await p.waitForTimeout(60); n++;
    if (await p.evaluate(sig) === before) { await p.waitForTimeout(500); if (await p.evaluate(sig) === before && !/^(sound|set|opt2)|"(Easy|Medium|Hard)"$/.test(a.what) && !a.on) flag('press does nothing seen', P.name + ': ' + a.what + ' | ' + log.slice(-4, -1).join(' > ')); }
    if (i % 17 === 9) await p.mouse.wheel(0, rnd() < .5 ? -300 : 300);
    if (i % 23 === 11) { await p.mouse.move(200, 300); await p.mouse.down(); await p.mouse.move(rnd() * 400, rnd() * 600, { steps: 3 }); await p.mouse.up(); }
    if (i % 41 === 30 && !P.lap) { await p.setViewportSize(i % 2 ? { width: 402, height: 620 } : { width: 402, height: 660 }   /* sideways phone: open, see proof/hunt/OPEN.md */); await p.waitForTimeout(150); await check(); await p.setViewportSize(P.size || PHONE.viewport); await p.waitForTimeout(150); }
  }
  console.log('# ' + P.name + ': ' + n + ' presses, ' + Math.round((Date.now() - t0) / 1000) + ' s'); await cx.close();
}

(async () => {
  await new Promise(r => srv.listen(0, r)); const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const mission = m => `CCTable.begin({mission:${m},level:'easy',me:'okko',seats:${m % 2 ? 3 : 4}})`;
  const parts = [{ name: 'title', seed: 7, keen: .2 }, { name: 'm1', seed: 11, keen: .9, go: mission(1) }, { name: 'm3', seed: 13, keen: .85, go: mission(3) }, { name: 'm10', seed: 17, keen: .85, go: mission(10) },
    { name: 'm2-small', seed: 19, keen: .85, go: mission(2), size: { width: 375, height: 620 } }, { name: 'm5-laptop', seed: 23, keen: .85, go: mission(5), lap: true }, { name: 'first', seed: 29, keen: .9, go: 'CCStages.go()' }, { name: 'journey', seed: 31, keen: .8, go: 'CCJourney.open()' }];
  const only = process.env.ONLY, run = parts.filter(p => !only || only.split(',').includes(p.name));
  for (let i = 0; i < run.length; i += 4) await Promise.all(run.slice(i, i + 4).map(p => part(b, p).catch(e => flag('part died', p.name + ': ' + e.message.split('\n')[0]))));
  await b.close(); srv.close();
  const K = Object.keys(red); for (const k of K) console.log('RED', k, 'x' + red[k].n, '|', red[k].where);
  console.log(K.length ? K.length + ' red numbers' : 'ALL GREEN'); process.exit(K.length ? 1 : 0);
})();
