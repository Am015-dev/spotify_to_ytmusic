// Shared part of <game>/qa/hunt.cjs: serves games/, plays by pressing whatever can be pressed (least pressed first) and after
// every step looks by numbers: errors, missing files, empty pictures, text over text, text cut or off the screen, controls
// covered, too small or dead. One picture per kind of fault in $HUNT_OUT. run(cfg) exits 1 when something is red.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', 'games'), TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
exports.SIZE = { phone: [402, 760, true], tall: [402, 874, true], small: [375, 553, true], laptop: [1366, 768, false], side: [874, 402, true] };
const PRESS = 'button,[role=button],a[href],summary,input,select,[data-t],[data-law=lit],[data-law=go],[onclick]';
function look(PRESS) {   // runs in the page
  const out = [], W = innerWidth, H = innerHeight, st = document.createElement('style'); st.textContent = '*{pointer-events:auto!important}'; document.head.appendChild(st);
  const name = e => { let s = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).join('.') : ''); if (!e.id && e.parentElement) s = (e.parentElement.id ? '#' + e.parentElement.id : (e.parentElement.className || '').toString().split(' ')[0]) + '>' + s; return s; };
  const shown = e => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < .1) return false; } return true; };
  const paints = e => { if (/^(IMG|CANVAS|svg|VIDEO)$/.test(e.tagName) || e.ownerSVGElement) return e.tagName !== 'CANVAS'; const c = getComputedStyle(e), m = /rgba?\(([^)]+)\)/.exec(c.backgroundColor), a = m ? m[1].split(',')[3] : 0; return c.backgroundImage !== 'none' || (m && (a === undefined || +a > .5)) || [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); };
  const top = (x, y) => document.elementsFromPoint(x, y).find(e => shown(e) && paints(e));
  const big = e => { for (let n = e; n && n !== document.body && n !== document.documentElement; n = n.parentElement) { const r = n.getBoundingClientRect(); if (r.width * r.height > W * H * .3) return true; } return false; };   // a window or another screen lies on it: that is meant
  const scrolls = e => { for (let n = e.parentElement; n; n = n.parentElement) { const c = getComputedStyle(n); if (/(auto|scroll)/.test(c.overflowY + c.overflowX) && (n.scrollHeight > n.clientHeight + 2 || n.scrollWidth > n.clientWidth + 2)) return true; } return document.documentElement.scrollHeight > H + 2; };
  const box = r => [r.left, r.top, r.width, r.height].map(Math.round), texts = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) { const t = n.textContent.trim(), e = n.parentElement; if (!t || /^(SCRIPT|STYLE|OPTION|title)$/.test(e.tagName) || !shown(e) || (e.checkVisibility && !e.checkVisibility())) continue;
    const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) { if (r.width < 3 || r.height < 3) continue; const s = getComputedStyle(e); if (parseFloat(s.fontSize) < 2 || s.color === 'rgba(0, 0, 0, 0)') continue;
      if (r.right > W + 2 || r.left < -2 || r.bottom > H + 2 || r.top < -2) { if (!scrolls(e) && r.right > 0 && r.left < W && r.bottom > 0 && r.top < H) out.push(['text off screen', name(e), t.slice(0, 30) + ' @' + box(r).join(','), box(r)]); continue; }
      const u = top(r.left + r.width / 2, r.top + r.height / 2), hit = !u || u === e || e.contains(u) || u.contains(e);
      if (!hit && !big(u) && !scrolls(e)) out.push(['text covered', name(e) + ' by ' + name(u), t.slice(0, 40), box(r)]);
      let clip = null, solid = null; for (let n = e; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if (!clip && c.overflow !== 'visible') clip = n; if (!solid && (c.backgroundImage !== 'none' || c.backgroundColor !== 'rgba(0, 0, 0, 0)')) solid = n; }
      if (clip && hit && !scrolls(e)) { const c = clip.getBoundingClientRect(); if (r.left < c.left - 3 || r.right > c.right + 3) out.push(['text cut by its box', name(e), t.slice(0, 40), box(r)]); }
      if (hit) texts.push({ e, r, t, solid }); } }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) { const a = texts[i], b = texts[j]; if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e) || (a.solid && !a.solid.contains(b.e)) || (b.solid && !b.solid.contains(a.e))) continue;   // one lies on paper of its own over the other: it hides it, no jumble
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top); if (w > 3 && h > .4 * Math.min(a.r.height, b.r.height) && w * h > .2 * Math.min(a.r.width * a.r.height, b.r.width * b.r.height)) out.push(['text over text', name(a.e) + ' / ' + name(b.e), a.t.slice(0, 25) + ' | ' + b.t.slice(0, 25), box(a.r)]); }
  for (const e of document.querySelectorAll('body *')) { if (e.ownerSVGElement) continue; const c = getComputedStyle(e);
    if (c.webkitLineClamp === 'none' && (c.overflow === 'hidden' || c.textOverflow === 'ellipsis') && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 4) && e.clientWidth > 4 && shown(e)) out.push(['text cut', name(e), e.textContent.trim().slice(0, 40), box(e.getBoundingClientRect())]);
    if (e.tagName === 'IMG' && e.complete && !e.naturalWidth && shown(e)) out.push(['empty picture', name(e), (e.getAttribute('src') || '').slice(0, 60), box(e.getBoundingClientRect())]); }
  for (const e of document.querySelectorAll(PRESS)) { const r = e.getBoundingClientRect(); if (!r.width || !shown(e) || e.disabled || e.closest('[inert]') || /^(dt|fbx)/.test(e.id)) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > W || y > H) continue; if ((r.right > W + 3 || r.left < -3) && !scrolls(e)) out.push(['control off screen', name(e), e.textContent.trim().slice(0, 30), box(r)]); const u = top(x, y); if (u && !(u === e || e.contains(u) || u.contains(e))) { if (!big(u) && !scrolls(e)) out.push(['control covered', name(e) + ' by ' + name(u), e.textContent.trim().slice(0, 30), box(r)]); continue; }
    if (Math.min(r.width, r.height) < 24 && e.tagName !== 'INPUT') out.push(['control small', name(e), Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + e.outerHTML.slice(0, 160), box(r)]); }
  st.remove(); return out;
}
function controls(PRESS) {   // what a finger can press now
  const list = [], all = new Set(document.querySelectorAll(PRESS));
  for (const e of document.querySelectorAll('body *')) if (getComputedStyle(e).cursor === 'pointer' && !(e.parentElement && getComputedStyle(e.parentElement).cursor === 'pointer')) all.add(e);
  for (const e of all) { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (!r.width || !r.height || c.visibility === 'hidden' || e.disabled || e.closest('[inert]')) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
    const u = document.elementFromPoint(x, y); if (!u || !(u === e || e.contains(u))) continue; const h = e.getAttribute('href'); if (h && !h.startsWith('#')) continue; const on = e.getAttribute('aria-pressed') === 'true'; if (/^(dt|fbx)/.test(e.id)) continue;
    const key = e.tagName + '|' + e.id + '|' + (e.getAttribute('data-t') || e.getAttribute('data-a') || '') + '|' + (typeof e.className === 'string' ? e.className : '') + '|' + e.textContent.trim().replace(/\d+/g, '#').slice(0, 30); list.push({ x, y, key, on }); }
  return list;
}
async function serve() { const s = http.createServer((q, a) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); a.end(d); }); }); await new Promise(r => s.listen(0, r)); return s; }
// cfg: { url: 'test/x/?q', ready: js, init: js, parts: [{size, seed, steps, url}], extra(page, check) }
exports.run = async cfg => {
  const srv = await serve(), base = 'http://localhost:' + srv.address().port + '/', OUT = process.env.HUNT_OUT, faults = new Map(); let steps = 0; const t0 = Date.now(), LIMIT = +process.env.HUNT_MS || 45000; if (OUT) fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const part = async (p, n) => {
    const [width, height, touch] = exports.SIZE[p.size], ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: p.still ? 'reduce' : null }), page = await ctx.newPage(); let trail = [];
    const add = async (kind, where, what, at) => { const k = kind + ' | ' + where.replace(/\d+/g, '#'); if ((cfg.allow || []).some(a => a.test(k + ' | ' + what))) return; let f = faults.get(k); if (!f) { faults.set(k, f = { what, size: p.size, n: 0, trail: trail.slice(-4).join(' > ') }); if (OUT) { f.pic = path.join(OUT, 'f' + faults.size + '.png'); if (at) await page.evaluate(([x, y, w, h]) => { const d = document.createElement('div'); d.id = 'huntbox'; d.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;outline:3px solid #0f0;left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px'; document.body.appendChild(d); }, at); await page.screenshot({ path: f.pic }).catch(() => { }); if (at) await page.evaluate(() => document.getElementById('huntbox').remove()); } } f.n++; };
    page.on('pageerror', e => add('script error', e.message.slice(0, 90), (e.stack || '').split('\n')[1] || '')); page.on('console', m => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) add('console error', m.text().slice(0, 90), ''); }); page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) add('missing file', r.url().replace(base, ''), r.status() + ''); });
    if (cfg.init) await page.addInitScript(cfg.init); if (p.init) await page.addInitScript(p.init);
    const go = async () => { await page.goto(base + (p.url || cfg.url)); if (cfg.ready) await page.waitForFunction(cfg.ready, null, { timeout: 20000 }).catch(() => add('not ready', p.url || cfg.url, '')); await page.waitForTimeout(300); };
    const quiet = () => page.evaluate(() => new Promise(done => { let t; const o = new MutationObserver(() => { clearTimeout(t); t = setTimeout(end, 120); }), end = () => { o.disconnect(); done(); }; o.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true }); t = setTimeout(end, 120); setTimeout(end, 1500); }));
    const check = async () => { await page.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter(a => a.effect.getComputedTiming().endTime < 4000).map(a => a.finished.catch(() => { }))), new Promise(r => setTimeout(r, 1500))])); for (const [k, w, t, at] of await page.evaluate(look, PRESS)) { const id = k + w + t; if (check.seen.has(id)) { await add(k, w, t, at); continue; } await page.waitForTimeout(350); const again = await page.evaluate(look, PRESS); if (again.some(a => a[0] === k && a[1] === w && (k !== 'control small' || a[2] === t))) { check.seen.add(id); await add(k, w, t, at); } } }; check.seen = new Set();   // said twice, 0.35 s apart: not a thing in flight
    const pressed = {}, dead = {}; let r = p.seed || n + 1; const rnd = () => (r = (r * 48271) % 2147483647) / 2147483647;
    for (let again = 0; again < 20 && Date.now() - t0 < LIMIT; again++) try { if (!again) await go(); else await page.waitForLoadState(); await check();
      if (p.extra) await p.extra(page, check, add, quiet);
      else for (let i = 0; i < (p.steps || 1e4) && Date.now() - t0 < LIMIT; i++) {
        if (i % 30 === 14) { trail.push('leave and come back'); await page.evaluate(() => { for (const v of [true, false]) { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v ? 'hidden' : 'visible' }); document.dispatchEvent(new Event('visibilitychange')); dispatchEvent(new Event(v ? 'blur' : 'focus')); } }); }
        if (i % 45 === 30) { trail.push('turn the phone and back'); if (touch) { await page.setViewportSize({ width: height, height: width }); await quiet(); await page.setViewportSize({ width, height }); await quiet(); } }
        if (i % 60 === 44) { trail.push('reload'); await go(); await check(); }
        const c = await page.evaluate(controls, PRESS); if (!c.length) { await page.waitForTimeout(2500); if (!(await page.evaluate(controls, PRESS)).length) { await add('nothing to press', trail.slice(-1)[0] || 'start', trail.slice(-3).join(' > ')); trail = []; await go(); } continue; }
        const least = Math.min(...c.map(e => pressed[e.key] || 0)), pool = rnd() < .6 ? c.filter(e => (pressed[e.key] || 0) === least) : c, e = pool[Math.floor(rnd() * pool.length)];
        pressed[e.key] = (pressed[e.key] || 0) + 1; trail.push(e.key.split('|').filter(Boolean).slice(-1)[0]);
        const snap = () => page.evaluate(() => document.body.innerHTML + [...document.querySelectorAll('*')].map(n => n.scrollTop).join()), before = await snap();
        if (touch) await page.touchscreen.tap(e.x, e.y); else await page.mouse.click(e.x, e.y); await quiet(); steps++;
        if (await snap() === before) { await page.waitForTimeout(500); if (await snap() === before && !e.on) { dead[e.key] = (dead[e.key] || 0) + 1; if (dead[e.key] === 3) await add('press does nothing', e.key, ''); } }
        if (i % (cfg.every || 2) === 0) await check();
      }
      break;
    } catch (e) { if (!/context was destroyed|navigat/i.test(e.message)) { await add('walk stopped', e.message.split('\n')[0].slice(0, 120), ''); break; } }   // a setting that loads the page again is not a fault: walk on
    await ctx.close();
  };
  await Promise.all(cfg.parts.map(part)); await browser.close(); srv.close();
  for (const [k, f] of faults) console.log('RED', f.size, 'x' + f.n, k, '|', f.what, f.trail ? '| after: ' + f.trail : '', f.pic ? '| ' + f.pic : '');
  console.log(faults.size ? faults.size + ' kinds of fault' : 'GREEN', '|', steps, 'presses |', ((Date.now() - t0) / 1000 | 0) + ' s'); process.exit(faults.size ? 1 : 0);
};
