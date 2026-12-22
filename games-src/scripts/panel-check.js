#!/usr/bin/env node
// panel-check: can a person read the menu, the rules, the log and the settings of every game? (owner, 22 Dec: "the log is unreadable", 4.10, 4.11)
//   node scripts/panel-check.js [slug,slug|all] [--shots DIR] [--html FILE] [--jobs 6] [--sizes laptop,phone] [--report FILE] [-v]
// It serves .staging (build first: scripts/build-all.py <slug> --no-check), starts a game, plays a few moves and opens each panel the way a player does:
// the menu button, then the entry named Rules / Log / Settings (or the button on the table). A panel = the text that was not on the screen before the tap.
// --html FILE measures another build of ONE game (an old page: the check must fail on it).
// Measured on the PICTURE behind the text (text hidden, screenshot), first three screens of each panel, at 2048x1146 dpr 1.25 and 402x724:
//   contrast  worst quarter of the pixels behind a text < 4.5:1 (3:1 from 24 px, or bold from 18.66 px)
//   small     text under 14 px, or a sentence (40+ letters) under 16 px
//   long      a paragraph of 2+ lines with more than 80 letters a line
//   texture   the ground behind the text is not plain (spread of its lightness > 9 of 255 between the 10th and 90th percentile, x2.5)
//   entries   more than 6 entries in the menu (close button not counted)
//   edges     more than 4 different left edges among the lines that start a block
//   missing   the panel could not be opened (no menu and no rules = failure; no log or settings = listed as "none")
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright'); const gx = require('./gx-serve');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i > -1 ? A[i + 1] : d; };
const SRC = path.resolve(__dirname, '..'), STAGE = path.join(SRC, '.staging');
const want = A[0] && !A[0].startsWith('-') ? A[0] : 'all', SLUGS = want === 'all' ? fs.readdirSync(STAGE).filter(d => fs.existsSync(path.join(STAGE, d, 'index.html'))) : want.split(',');
const SHOTS = arg('--shots'), HTML = arg('--html'), REPORT = arg('--report'), V = A.includes('-v');
const SIZES = { laptop: { viewport: { width: 2048, height: 1146 }, deviceScaleFactor: 1.25 }, phone: { viewport: { width: 402, height: 724 }, deviceScaleFactor: SHOTS ? 3 : 1, hasTouch: true, isMobile: true } };
const USE = arg('--sizes', 'laptop,phone').split(','), PANELS = ['menu', 'rules', 'log', 'settings'];
const GO = '^\\W*(skip|play\\b|start|let.?s|begin|dive|keep these|to the briefing|continue|go\\b|got it|ok\\b|next|ready|fly|tap to)', SHUT = '^\\W*(close|x|×|✕)\\W*$';
const CHROME = '/opt/pw-browsers/chromium';   // the container's own browser; a pinned playwright looks for another build
const sleep = ms => new Promise(r => setTimeout(r, ms));
const NAME = { menu: '^\\W*(menu|game menu|options and menu|more controls|pause)\\b', rules: '^\\W*(rules|how to play|rule ?book|the rules|help)\\b', log: '^\\W*(log|battle log|game log|history|chronicle|what happened|journal|diary|story so far|events)\\b', settings: '^\\W*(settings|options|preferences)\\b' };

// timers run 15x faster, but the 3D picture is drawn at most 5 times a second and stands still while a panel is measured (software 3D ate 90 s a game)
const FAST = () => { const S = 15, st = setTimeout.bind(window), si = setInterval.bind(window), pn = performance.now.bind(performance), dn = Date.now.bind(Date), p0 = pn(), d0 = dn(); window.__still = false; window.__wait = st; let sd = 7; Math.random = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  window.setTimeout = (f, ms, ...a) => st(() => typeof f === 'function' && f(...a), (ms || 0) / S); window.setInterval = (f, ms, ...a) => si(() => f(...a), Math.max(20, (ms || 0) / S)); performance.now = () => p0 + (pn() - p0) * S; Date.now = () => Math.round(d0 + (dn() - d0) * S);
  window.requestAnimationFrame = f => st(function go() { window.__still ? st(go, 100) : f(performance.now()); }, 200); window.cancelAnimationFrame = i => clearTimeout(i);
  HTMLMediaElement.prototype.play = () => Promise.resolve(); addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '[id^=gxdev],[class*=gxdev],#gxscn-tag{display:none!important}*,*::before,*::after{animation-duration:.001s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition-duration:0s!important;transition-delay:0s!important}'; document.head.appendChild(s); }); };
const LIB = `(()=>{ if(window.__pc) return; const SKIP='[id^=gxdev],[class*=gxdev],#gxscn-tag,#gxlab-bar,[id^=gxlab],#perfhud,script,style,noscript,option';
 const shown=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&!e.closest(SKIP);
 const texts=()=>{const o=[],w=document.createTreeWalker(document.body,4);for(let n;n=w.nextNode();){const e=n.parentElement,t=n.nodeValue.replace(/\\s+/g,' ').trim();if(!t||!/[\\p{L}\\p{N}]/u.test(t)||!e||!shown(e))continue;const g=document.createRange();g.selectNodeContents(n);const r=[...g.getClientRects()].filter(q=>q.width>2&&q.height>4);if(r.length)o.push({n,e,t,r})}return o};
 const onScreen=(x,y,e)=>{const h=document.elementFromPoint(x,y);return h&&(h===e||e.contains(h)||h.contains(e))};
 window.__pc={shown,texts,onScreen,old:new WeakSet(),mark(all){this.old=new WeakSet();for(const t of texts())if(all||t.r.some(q=>{const x=q.left+q.width/2,y=q.top+q.height/2;return x>0&&y>0&&x<innerWidth&&y<innerHeight&&onScreen(x,y,t.e)}))this.old.add(t.n)}}})()`;

// a button (or tab) with this name that can be tapped now; inside the open panel first, then on the table
const FIND = ({ re, fresh, not }) => {
  const P = window.__pc, R = new RegExp(re, 'i');
  for (const b of document.querySelectorAll('button,[role=button],[role=tab],a,summary,[data-gx]')) {
    if (!P.shown(b) || b.disabled) continue; const names = [b.getAttribute('aria-label'), b.innerText, b.title].map(s => (s || '').replace(/\s+/g, ' ').trim()); if (!names.some(s => s && s.length < 90 && R.test(s)) || not && names.find(Boolean) === not) continue;
    if (fresh) b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.width < 12 || r.height < 12 || x < 0 || y < 0 || x > innerWidth || y > innerHeight || !P.onScreen(x, y, b)) continue;
    return { x, y, s: names.find(Boolean) };
  }
  return null;
};
// the panel: every text that was not there before; its lines, entries and scroller
const READ = () => {
  for (const a of document.getAnimations()) if (a.effect && a.effect.getComputedTiming().endTime !== Infinity) try { a.finish(); } catch (e) { }   // a window that is still sliding in is measured where it lands
  const P = window.__pc; let T = P.texts().filter(t => !P.old.has(t.n)); if (T.length < 2) return null;
  // the panel = the biggest group of new texts that lie ON TOP, in one element that holds no text of the table (a text that was there before or is covered now)
  const top = t => t.r.some(q => { const x = q.left + q.width / 2, y = q.top + q.height / 2; return x > 0 && y > 0 && x < innerWidth && y < innerHeight && P.onScreen(x, y, t.e); }), inView = t => t.r.some(q => q.top > 0 && q.bottom < innerHeight && q.left > 0 && q.right < innerWidth);
  const cut = t => { for (let a = t.e.parentElement; a && a !== document.body; a = a.parentElement) { if (/(auto|scroll|hidden)/.test(getComputedStyle(a).overflowY)) { const c = a.getBoundingClientRect(), q = t.r[0]; if (q.top + q.height / 2 > c.bottom || q.top + q.height / 2 < c.top) return true; } } return false; };   // scrolled out of the panel, not covered
  const hit = t => { const q = t.r[0]; return document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); };   // covered by something of the panel itself (a sticky head) does not make it the table
  const table = P.texts().filter(t => P.old.has(t.n) || inView(t) && !top(t) && !cut(t)), clean = new Map(), free = e => { if (!clean.has(e)) clean.set(e, !table.some(o => e.contains(o.n) && (P.old.has(o.n) || !e.contains(hit(o))))); return clean.get(e); }, G = new Map();
  const up = t => { let a = t.e; while (a.parentElement && a.parentElement !== document.body && free(a.parentElement)) a = a.parentElement; return a; };
  for (const t of T) if (top(t)) { const a = up(t); if (free(a)) G.set(a, (G.get(a) || 0) + 1); }
  for (const [a] of G) G.set(a, [G.get(a), T.filter(t => a.contains(t.n)), a]);
  const best = [...G.values()].sort((a, b) => b[0] - a[0])[0]; if (!best || best[0] < 3) return null; T = best[1];
  const mine = new Set(T.map(t => t.n)), rest = P.texts().filter(t => inView(t) && !mine.has(t.n)), still = rest.filter(top).length; if (rest.length > 8 && still > rest.length * .5 && !best[2].closest('[role=dialog]')) return null;   // the table still lies open: nothing was opened, it only moved (a small dialog may lie beside it)
  const vis = [], W = innerWidth, H = innerHeight;
  const box = e => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) if (/(auto|scroll)/.test(getComputedStyle(a).overflowY) && a.scrollHeight > a.clientHeight + 2) return a.getBoundingClientRect(); return { top: 0, bottom: H }; };
  for (const t of T) {
    const B = box(t.e), r = t.r.filter(q => q.top >= B.top && q.bottom <= B.bottom && q.left + q.width / 2 > 0 && q.top > 0 && q.left + q.width / 2 < W && q.bottom < H && P.onScreen(q.left + q.width / 2, q.top + q.height / 2, t.e)); if (!r.length) continue;
    const c = getComputedStyle(t.e), col = t.e.closest('svg') ? c.fill : c.webkitTextFillColor || c.color, m = (col.match(/[\d.]+/g) || [0, 0, 0]).map(Number); let a = m[3] === undefined ? 1 : m[3]; for (let x = t.e; x; x = x.parentElement) a *= +getComputedStyle(x).opacity;
    if (t.e.closest('svg,[role=img]')) continue;   // letters inside a drawing or a card picture are part of the picture
    let b = t.e; while (b.parentElement && /^inline/.test(getComputedStyle(b).display) && !/^(BUTTON|A)$/.test(b.tagName)) b = b.parentElement;
    vis.push({ t: t.t, fs: parseFloat(c.fontSize), bold: +c.fontWeight >= 700, c: [m[0], m[1], m[2], a], r: r.slice(0, 3).map(q => [q.left, q.top, q.width, q.height]), b });
  }
  if (vis.length < 2) return null;
  const blocks = [...new Set(vis.map(v => v.b))].map(b => { const g = document.createRange(); g.selectNodeContents(b); const tops = [...g.getClientRects()].filter(q => q.width > 2 && q.height > 8); const ln = new Set(tops.map(q => Math.round(q.bottom / 8))), txt = b.innerText.replace(/\s+/g, ' ').trim();
    const ta = getComputedStyle(b).textAlign, row = b.closest('button,[role=button],table,label,select'); return { txt: txt.slice(0, 50), len: txt.length, lines: ln.size, left: Math.round(Math.min(...tops.map(q => q.left))), edge: ta !== 'center' && ta !== 'right' && !row }; });
  const btn = [...document.querySelectorAll('button,[role=button],a[href],select,input:not([type=hidden])')].filter(b => P.shown(b) && P.texts && T.some(t => b.contains(t.n) || b.labels && [...b.labels].some(l => l.contains(t.n)))).map(b => (b.getAttribute('aria-label') || b.innerText || '').replace(/\s+/g, ' ').trim()).filter(s => !/^\W*(close|back|done|got it|x)?\W*$/i.test(s));
  let sc = vis[Math.floor(vis.length / 2)].b; while (sc && !(sc.scrollHeight > sc.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement; window.__pcS = sc;
  return { vis: vis.map(({ b, ...v }) => v), blocks, btn, more: sc ? sc.scrollHeight - sc.clientHeight - sc.scrollTop : 0 };
};
const HIDE = '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;-webkit-text-stroke-color:transparent!important;caret-color:transparent!important;text-decoration-color:transparent!important}';
const PIX = async ({ b64, vis }) => {
  const im = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob()), cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(im, 0, 0); const k = im.width / innerWidth;
  const lin = v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, lum = (r, g, b) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
  return vis.map(t => { let worst = 99, spread = 0; for (const q of t.r) { const x = Math.max(0, Math.floor(q[0] * k)), y = Math.max(0, Math.floor(q[1] * k)), w = Math.min(im.width - x, Math.ceil(q[2] * k)), h = Math.min(im.height - y, Math.ceil(q[3] * k)); if (w < 3 || h < 3) continue;
    const d = cx.getImageData(x, y, w, h).data, px = []; for (let i = 0; i < d.length; i += 8) px.push([lum(d[i], d[i + 1], d[i + 2]), d[i], d[i + 1], d[i + 2]]); px.sort((a, b) => a[0] - b[0]);
    const at = p => px[Math.floor((px.length - 1) * p)], g = p => .3 * p[1] + .59 * p[2] + .11 * p[3]; spread = Math.max(spread, g(at(.9)) - g(at(.1)));
    for (const p of [at(.25), at(.75)]) { const a = t.c[3], f = lum(t.c[0] * a + p[1] * (1 - a), t.c[1] * a + p[2] * (1 - a), t.c[2] * a + p[3] * (1 - a)); worst = Math.min(worst, (Math.max(f, p[0]) + .05) / (Math.min(f, p[0]) + .05)); } }
    return [worst, spread]; });
};

async function measure(page, name, shot) {
  const m = { min: 99, minT: '', contrast: [], small: [], long: [], texture: [], entries: 0, edges: 0, n: 0, sevenLow: 0 }, seen = new Set(), lefts = {};
  for (let k = 0, moved = 0; k < 3; k++) {
    const R = await page.evaluate(READ); if (!R) break; if (shot && k === 0) await page.screenshot({ path: shot });
    if (!k) m.btn = R.btn;
    const st = await page.addStyleTag({ content: HIDE }); const b64 = (await page.screenshot({ scale: 'css' })).toString('base64'); await st.evaluate(e => e.remove());
    const R2 = moved < 4 && await page.evaluate(READ), at = q => JSON.stringify(q.vis.map(t => [t.t, t.r])); if (R2 && at(R2) !== at(R)) { moved++; k--; await sleep(150); continue; }   // the window moved between the two pictures: measure again
    const px = await page.evaluate(PIX, { b64, vis: R.vis });
    R.vis.forEach((t, i) => { const key = t.t + t.fs; if (seen.has(key)) return; seen.add(key); m.n++; const [c, s] = px[i], q = `"${t.t.slice(0, 34)}"`;
      if (c < m.min) { m.min = c; m.minT = q; } if (c < 7) m.sevenLow++;
      if (c < (t.fs >= 24 || t.bold && t.fs >= 18.66 ? 3 : 4.5)) m.contrast.push(`${q} ${c.toFixed(1)}:1`);
      if (t.fs < 13.95 || t.t.length >= 40 && t.fs < 15.95) m.small.push(`${q} ${t.fs.toFixed(1)}px`);
      if (s > 22) m.texture.push(`${q} ${Math.round(s)}`); });
    R.blocks.forEach(b => { if (b.lines >= 2 && b.len / b.lines > 80) m.long.push(`"${b.txt.slice(0, 34)}" ${Math.round(b.len / b.lines)}`); if (b.edge) { const x = Math.round(b.left / 6) * 6; lefts[x] = (lefts[x] || 0) + 1; } });
    if (R.more < 20) break; await page.evaluate(() => { __pcS.scrollTop += __pcS.clientHeight * .9; }); await sleep(120);
  }
  if (!m.n) return null; m.edges = Object.keys(lefts).length; m.long = [...new Set(m.long)];
  if (name === 'menu') m.entries = m.btn.length;
  m.bad = ['contrast', 'small', 'long', 'texture'].reduce((s, k) => s + m[k].length, 0) + (m.entries > 6 ? m.entries - 6 : 0) + (m.edges > 4 ? m.edges - 4 : 0);
  return m;
}
async function tap(page, b) { await page.mouse.click(b.x, b.y); await sleep(300); }
async function closeAll(page) { for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape'); await sleep(80); if (!await page.evaluate(() => __pc.texts().filter(t => !__pc.old.has(t.n)).length > 4)) return; const x = await page.evaluate(FIND, { re: '^\\W*(close|×|x|✕|back|done|got it|continue|resume)\\W*' }); if (x) await tap(page, x); } }

async function game(br, base, slug, size) {
  const out = { slug, size, p: {}, err: '' }, ctx = await br.newContext(SIZES[size]); await ctx.addInitScript(FAST); await ctx.addInitScript(LIB); await ctx.route(/\.(mp3|ogg|m4a|wav|mp4|webm)(\?|$)/, r => r.abort());
  const page = await ctx.newPage(); page.setDefaultTimeout(20000);
  try {
    await page.goto(`${base}/${slug}/?dev=1`, { waitUntil: 'load' }); await page.waitForFunction(() => window.GXDEV_ACT && document.querySelector('button'), null, { timeout: 15000 }).catch(() => { }); await sleep(900);
    await page.evaluate(async () => { const act = (n, a) => window.GXDEV_ACT(n, a || {}); try { await act('newGame'); } catch (e) { } await new Promise(r => __wait(r, 600)); for (let i = 0; i < 6; i++) { try { await act('move', { index: 0 }); } catch (e) { } await new Promise(r => __wait(r, 200)); } }).catch(() => { });
    await sleep(400); await page.evaluate(LIB);
    // title, goal card, story, "tap to go on": go through them like a player until the menu button can be tapped
    const ready = async () => { for (let i = 0, last = ''; i < 9; i++) { if (await page.evaluate(FIND, { re: NAME.menu })) return; const g = await page.evaluate(FIND, { re: GO, not: last }) || await page.evaluate(FIND, { re: SHUT }); if (process.env.PC_DEBUG) console.error(slug, size, i, g && g.s); if (g && g.s !== last) await tap(page, g); else { const v = SIZES[size].viewport; await page.mouse.click(v.width / 2, v.height * .55); await sleep(300); } last = g && g.s; await sleep(250); } };
    await ready();
    await page.evaluate(() => { __still = true; __pc.mark(); });
    const openMenu = async () => { const b = await page.evaluate(FIND, { re: NAME.menu }); if (b) await tap(page, b); return !!b; };
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${slug}-${size}-table.png`) });
    for (let i = 0, again = 0; i < PANELS.length; i++) { const p = PANELS[i];
      let ok = false; await page.evaluate(() => { __still = false; }); await ready(); await page.evaluate(() => { __still = true; __pc.mark(); });   // the table may have moved on since the last panel
      if (p === 'menu') ok = await openMenu();
      else { let b = await page.evaluate(FIND, { re: NAME[p] }); if (!b && await openMenu()) b = await page.evaluate(FIND, { re: NAME[p], fresh: 1 });
        if (b) { await page.evaluate(() => { if (__pc.texts().some(t => !__pc.old.has(t.n))) { __pc.keep = __pc.old; __pc.mark(1); } }); await tap(page, b); ok = true; } }
      if (ok) out.p[p] = await measure(page, p, SHOTS && path.join(SHOTS, `${slug}-${size}-${p}.png`));
      if (process.env.PC_DEBUG && !out.p[p]) { await page.screenshot({ path: `${SHOTS || '/tmp'}/${slug}-${size}-${p}-miss${again}.png` }); console.error(slug, size, p, ok, await page.evaluate(() => { const T = __pc.texts(), n = T.filter(t => !__pc.old.has(t.n)); return T.length + ' texts, new: ' + n.slice(0, 6).map(t => t.t).join(' / ') + ' | open ' + (typeof GX !== 'undefined' && GX.open); })); }
      if (!out.p[p] && ok && again < 3) { again++; await page.evaluate(() => { __still = false; if (__pc.keep) { __pc.old = __pc.keep; __pc.keep = null; } }); const g = await page.evaluate(FIND, { re: GO }); if (g) await tap(page, g); await closeAll(page); await sleep(500); i--; continue; }   // the first tap was swallowed (story, "tap to go on"): once more
      again = 0;
      await page.evaluate(() => { if (__pc.keep) { __pc.old = __pc.keep; __pc.keep = null; } }); await closeAll(page);
    }
  } catch (e) { out.err = String(e.message).split('\n')[0].slice(0, 90); }
  await ctx.close().catch(() => { });
  if (!out.err && !out.p.menu && !out.p.rules) out.err = 'no menu and no rules found';
  out.bad = Object.values(out.p).reduce((s, m) => s + (m ? m.bad : 0), 0) + (out.err ? 50 : 0) + (out.p.menu ? 0 : 5) + (out.p.rules ? 0 : 5);
  return out;
}
(async () => {
  const t0 = Date.now(); if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const srv = await gx.startServer({ stage: STAGE, overrides: HTML ? { [SLUGS[0]]: path.resolve(HTML) } : {} }), base = srv.base;
  const jobs = SLUGS.flatMap(s => USE.map(z => [s, z])), res = [], n = Math.min(+arg('--jobs', 6), jobs.length);
  await Promise.all(Array.from({ length: n }, async () => { const br = await chromium.launch(fs.existsSync(CHROME) ? { executablePath: CHROME } : {}); for (let j; j = jobs.shift();) { const r = await game(br, base, ...j); res.push(r); if (V) console.error(r.slug, r.size, r.bad, r.err); } await br.close(); }));
  const by = SLUGS.map(s => ({ s, r: USE.map(z => res.find(x => x.slug === s && x.size === z)) })).map(g => ({ ...g, bad: g.r.reduce((a, x) => a + x.bad, 0) })).sort((a, b) => b.bad - a.bad);
  const rows = ['| # | game | size | faults | low contrast | small text | long lines | on texture | menu entries | left edges | worst contrast | not found |', '|---|---|---|---|---|---|---|---|---|---|---|---|'];
  by.forEach((g, i) => g.r.forEach(x => { const P = Object.values(x.p).filter(Boolean), sum = k => P.reduce((a, m) => a + m[k].length, 0), w = P.sort((a, b) => a.min - b.min)[0];
    rows.push(`| ${i + 1} | ${g.s} | ${x.size} | **${x.bad}** | ${sum('contrast')} | ${sum('small')} | ${sum('long')} | ${sum('texture')} | ${x.p.menu ? x.p.menu.entries : '-'} | ${P.length ? Math.max(...P.map(m => m.edges)) : '-'} | ${w ? w.min.toFixed(1) : '-'} | ${x.err || PANELS.filter(p => !x.p[p]).join(', ') || ''} |`); }));
  const det = by.flatMap(g => ['', `### ${g.s} (${g.bad})`, ...g.r.flatMap(x => Object.entries(x.p).filter(([, m]) => m && m.bad).map(([p, m]) => `- ${x.size} ${p}: ` + ['contrast', 'small', 'long', 'texture'].filter(k => m[k].length).map(k => `${k} ${m[k].length} (${m[k].slice(0, 3).join(', ')})`).concat(m.entries > 6 ? [`${m.entries} entries`] : [], m.edges > 4 ? [`${m.edges} left edges`] : []).join('; ').replace(/\|/g, '/')))]);
  const fails = by.filter(g => g.bad).length, line = `${by.length} games, ${fails} with faults, ${Math.round((Date.now() - t0) / 1000)} s`;
  console.log([...rows, ...(V || SLUGS.length < 4 ? det : []), '', line].join('\n'));
  if (REPORT) fs.writeFileSync(REPORT, ['# Panels of all games: menu, rules, log, settings', '', `Made by scripts/panel-check.js (what each column means: top of that file). ${line}. Worst first.`, '', ...rows, '', '## First faults per game', ...det, ''].join('\n'));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
