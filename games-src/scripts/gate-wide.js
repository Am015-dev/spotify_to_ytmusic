#!/usr/bin/env node
// gate-wide: large-PC + real-flow gate (owner bug notes 19 Dec: tiny content in a small card on 2048x1146, stretched art, dice covered by a box,
// buttons jumping sides, purple-on-purple text, lessons pointing at nothing). Scripts only: it never edits a game. Numbers first, no screenshots read.
//   node games-src/scripts/gate-wide.js <slug|all|a,b,c> [--out DIR] [--base URL] [--jobs 3] [--report FILE|--no-report] [--actions 12]
// Default base: a private gx-serve over games-src/.staging (fresh builds, dev hooks), falling back to games/<slug>/ for unbuilt games.
// The page is opened WITHOUT ?scn (only ?dev=1, which exposes GXDEV_GAME / GXDEV_ACT), the primary Play button is clicked like a player would.
// Checks (each finding = 1 failure; table per game, exit 1 if any game fails):
//   fill     play screen at 2048x1146, 1920x1080, 2560x1440: content (text, controls, img, svg, canvas, art, opaque panels; full-screen
//            backgrounds excluded, full-screen canvases judged by pixel variance) covers >= 55% of the viewport (64x36 grid)
//   dead     a band of empty grid columns >25% of the width, or empty rows >25% of the height
//   distort  img / CSS background / canvas drawn with aspect off > 8% from its natural ratio
//   contrast every text node vs the pixels behind it (text hidden, screenshot sampled at the 25th/75th luminance percentile: alpha layers
//            and gradients composite for free) >= 4.5:1, >= 3:1 at >= 24px (or bold >= 18.66px); axe-core color-contrast (vendor/axe.min.js
//            4.10.2) as a cross-check, merged by selector
//   covered  every control and die/card/token: elementFromPoint at its centre is itself or inside it; overlap > 12px with another control
//   btnside  a primary action button (same label, >= 60x30, below the top bar) changes screen side or order between flow snapshots
//   flow     title -> Play -> board reached, then 12 legal actions through GXDEV_ACT; errors and stuck states are failures
//   tut      every GXST lesson: each pointer hint's target has a visible rect inside the viewport, the card does not cover it; a lesson
//            with no pointer target at all fails too (UI-BAR rule 10)
// Output: <out>/<slug>.json, <out>/<slug>-2048.png (for fixers), table on stdout, markdown ranking in games-src/REVIEWS/gate-wide.md.
const fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(path.join(__dirname, '..', 'node_modules', 'playwright'))); }
const { turbo } = require('./turbo');
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf(k); return i > -1 ? A[i + 1] : d; };
const SRC = path.resolve(__dirname, '..'), REPO = path.dirname(SRC);
const OUT = path.resolve(arg('--out', path.join(SRC, '.staging', 'gate-wide'))), JOBS = +arg('--jobs', 3), NACT = +arg('--actions', 12);
const REPORT = A.includes('--no-report') ? null : path.resolve(arg('--report', path.join(SRC, 'REVIEWS', 'gate-wide.md')));
const SIZES = [[2048, 1146], [1638, 917], [1920, 1080], [2560, 1440]]   // 1638x917 = the owner's 2048x1146 screen at DPR 1.25 (CSS px)
const MIN_FILL = 0.55;
const ALL = [...new Set([...fs.readFileSync(path.join(__dirname, 'build-all.py'), 'utf8').split('\nSWEEPS')[0].matchAll(/^\s+"([a-z0-9-]+)":\s+\(/gm)].map(m => m[1]))];
const want = A[0] && !A[0].startsWith('--') ? A[0] : 'all', SLUGS = want === 'all' ? ALL : want.split(',');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SKIP = '[id^=gxdev],[class*=gxdev],#gxscn-tag,#gxlab-bar,[data-gx-skip],script,style,noscript,option';

// ---------- in-page helpers (stringified into every evaluate) ----------
const LIB = `(function(){ if (window.__gw) return; const SKIP=${JSON.stringify(SKIP)};
  const sel=e=>{let s='',n=0;for(let x=e;x&&x!==document.body&&n<3;x=x.parentElement,n++)s=(x.tagName.toLowerCase()+(x.id?'#'+x.id:'')+(typeof x.className==='string'&&x.className.trim()?'.'+x.className.trim().split(/\\s+/)[0]:''))+(s?'>'+s:'');return s;};
  const shown=e=>{for(let x=e;x&&x!==document.documentElement;x=x.parentElement){const s=getComputedStyle(x);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<0.05||x.hidden)return false;}return true;};
  const skip=e=>!!e.closest(SKIP);
  const lab=b=>(b.getAttribute('aria-label')||b.textContent||b.title||b.id||'').replace(/\\s+/g,' ').trim().slice(0,24);
  const clipped=e=>{const r=e.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement){const s=getComputedStyle(x);if(/(hidden|auto|scroll|clip)/.test(s.overflow+s.overflowX+s.overflowY)){const q=x.getBoundingClientRect();if(cx<q.left||cx>q.right||cy<q.top||cy>q.bottom)return true;}}return false;};
  window.__gw={sel,shown,skip,lab,clipped}; })()`;

// layout: fill, dead bands, distortion, covered, overlap. px = per-cell luminance std from a screenshot (for full-screen canvases)
const LAYOUT = async ({ GX, GY, px }) => {
  const { sel, shown, skip, lab, clipped } = window.__gw, W = innerWidth, H = innerHeight, out = { fill: 0, dead: [], distort: [], covered: [], overlap: [] };
  const grid = new Uint8Array(GX * GY), cw = W / GX, ch = H / GY;
  const mark = (l, t, r, b) => { l = Math.max(0, l); t = Math.max(0, t); r = Math.min(W, r); b = Math.min(H, b); if (r - l < 2 || b - t < 2) return; for (let y = Math.floor(t / ch); y < Math.ceil(b / ch) && y < GY; y++) for (let x = Math.floor(l / cw); x < Math.ceil(r / cw) && x < GX; x++) { const ox = Math.min(r, (x + 1) * cw) - Math.max(l, x * cw), oy = Math.min(b, (y + 1) * ch) - Math.max(t, y * ch); if (ox * oy > cw * ch * 0.3) grid[y * GX + x] = 1; } };
  const els = [].slice.call(document.querySelectorAll('body *')).filter(e => !skip(e) && shown(e));
  const fullCanvas = [];
  for (const e of els) {
    const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.right < 0 || r.bottom < 0 || r.left > W || r.top > H) continue;
    const cs = getComputedStyle(e), tag = e.tagName, full = r.width >= W * 0.95 && r.height >= H * 0.9;
    const bgc = (cs.backgroundColor.match(/[\d.]+/g) || []).map(Number), opaque = bgc.length >= 3 && (bgc[3] === undefined || bgc[3] > 0.5);
    const media = /^(CANVAS|IMG|VIDEO|svg|BUTTON|INPUT|SELECT)$/.test(tag) || cs.backgroundImage !== 'none' && !/gradient/.test(cs.backgroundImage) || cs.borderImageSource !== 'none';
    if (full) { if (tag === 'CANVAS' || tag === 'svg' && e.querySelector('*')) fullCanvas.push(r); continue; }
    if (media || opaque) mark(r.left, r.top, r.right, r.bottom);
  }
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) { const e = n.parentElement; if (!n.nodeValue.trim() || !e || skip(e) || !shown(e)) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) mark(q.left, q.top, q.right, q.bottom); }
  if (fullCanvas.length && px) for (let i = 0; i < GX * GY; i++) if (!grid[i] && px[i] > 0.035) grid[i] = 1;   // painted, non-uniform cells of a full-screen canvas count
  let n = 0; for (const v of grid) n += v; out.fill = n / (GX * GY);
  const runs = (len, empty) => { let best = 0, cur = 0, at = 0, bAt = 0; for (let i = 0; i < len; i++) { if (empty(i)) { if (!cur) at = i; cur++; if (cur > best) { best = cur; bAt = at; } } else cur = 0; } return [best, bAt]; };
  const [cb, ca] = runs(GX, x => { for (let y = 0; y < GY; y++) if (grid[y * GX + x]) return false; return true; });
  const [rb, ra] = runs(GY, y => { for (let x = 0; x < GX; x++) if (grid[y * GX + x]) return false; return true; });
  if (cb / GX > 0.25) out.dead.push('empty vertical band ' + Math.round(cb / GX * 100) + '% of width at x=' + Math.round(ca * cw) + 'px');
  if (rb / GY > 0.25) out.dead.push('empty horizontal band ' + Math.round(rb / GY * 100) + '% of height at y=' + Math.round(ra * ch) + 'px');
  // distortion
  const nat = {}, load = u => nat[u] || (nat[u] = new Promise(res => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res(null); i.src = u; setTimeout(() => res(null), 2500); }));
  for (const e of els) {
    const b = e.getBoundingClientRect(), cs = getComputedStyle(e); if (b.width < 24 || b.height < 24 || b.right < 0 || b.left > W || b.bottom < 0 || b.top > H) continue;
    let nw, nh, rw = b.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), rh = b.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), what;
    if (e.tagName === 'IMG') { if (!e.complete || !e.naturalWidth || /\.svg(\?|$)|^data:image\/svg/.test(e.currentSrc) || cs.objectFit !== 'fill') continue; nw = e.naturalWidth; nh = e.naturalHeight; what = 'img ' + (e.currentSrc.split('/').pop() || '').slice(0, 32); }
    else if (e.tagName === 'CANVAS') { if (!e.width || !e.height) continue; nw = e.width; nh = e.height; what = 'canvas ' + nw + 'x' + nh; rw = b.width; rh = b.height; }
    else {
      const m = cs.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/); if (!m || /\.svg(\?|$)|^data:image\/svg/.test(m[1]) || cs.backgroundImage.split('url(').length > 2) continue;
      const sz = cs.backgroundSize.split(',')[0].trim(); if (/^(cover|contain|auto|auto auto)$/.test(sz)) continue;
      const d = await load(m[1]); if (!d || !d[0]) continue; [nw, nh] = d; what = 'bg ' + m[1].split('/').pop().slice(0, 32);
      const p = sz.split(/\s+/), pxv = (v, f) => v === 'auto' ? null : v.endsWith('%') ? parseFloat(v) / 100 * f : parseFloat(v); let dw = pxv(p[0], b.width), dh = pxv(p[1] || 'auto', b.height);
      if (dw == null || dh == null) continue; rw = dw; rh = dh;
    }
    const off = Math.abs((rw / rh) / (nw / nh) - 1);
    if (off > 0.08) out.distort.push(what + ' aspect off ' + Math.round(off * 100) + '% (' + Math.round(rw) + 'x' + Math.round(rh) + ' vs ' + nw + 'x' + nh + ') ' + sel(e));
  }
  // covered + overlap
  const CTRL = 'button,[role=button],a[href],input:not([type=hidden]),select,[onclick]', PIECE = '[class*=die],[class*=dice],[data-die],.card,[class*=card],[class*=token],[data-card],[data-token]';
  const ok = e => { if (skip(e) || !shown(e) || getComputedStyle(e).pointerEvents === 'none') return false; const r = e.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2; return r.width >= 10 && r.height >= 10 && r.width * r.height <= W * H * 0.25 && cx > 0 && cy > 0 && cx < W && cy < H && !clipped(e); };
  const ctrls = [].slice.call(document.querySelectorAll(CTRL)).filter(ok), pieces = [].slice.call(document.querySelectorAll(PIECE)).filter(e => ok(e) && !e.querySelector(PIECE));
  const seen = {};
  for (const e of new Set(ctrls.concat(pieces))) {
    const r = e.getBoundingClientRect(); let n = 0, by = null;
    for (const fx of [0.2, 0.5, 0.8]) for (const fy of [0.2, 0.5, 0.8]) {   // 9 points: a box over the lower half of a die counts, not only its centre
      const x = r.left + r.width * fx, y = r.top + r.height * fy; if (x < 0 || y < 0 || x >= W || y >= H) continue; const hit = document.elementFromPoint(x, y);
      if (!hit || hit === e || e.contains(hit) || hit.contains(e)) continue; const mr = hit.getBoundingClientRect(); if (mr.width >= W * 0.9 && mr.height >= H * 0.8) continue;   // a full-screen modal shade: the page is inert by design
      const hp = hit.closest(PIECE); if (hp && hp.parentElement === e.parentElement && !e.matches(CTRL)) continue; n++; by = by || hit; }
    if (n < 2) continue;
    const k = sel(e) + '|' + sel(by); if (seen[k]) continue; seen[k] = 1; out.covered.push('"' + lab(e).slice(0, 18) + '" ' + sel(e) + ' ' + Math.round(n / 9 * 100) + '% covered by ' + sel(by));
  }
  for (let i = 0; i < ctrls.length; i++) for (let j = i + 1; j < ctrls.length; j++) {
    const a = ctrls[i], b = ctrls[j]; if (a.contains(b) || b.contains(a)) continue; const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
    const ox = Math.min(p.right, q.right) - Math.max(p.left, q.left), oy = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (ox > 12 && oy > 12) out.overlap.push('"' + lab(a).slice(0, 14) + '" x "' + lab(b).slice(0, 14) + '" ' + Math.round(ox) + 'x' + Math.round(oy) + 'px');
  }
  return out;
};

// texts for the contrast pass (covered text skipped: judged where it is on top)
const TEXTS = () => {
  const { sel, shown, skip } = window.__gw, W = innerWidth, H = innerHeight, out = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = tw.nextNode());) {
    const t = n.nodeValue.replace(/\s+/g, ' ').trim(), e = n.parentElement; if (!t || !/[\p{L}\p{N}]/u.test(t) || !e || skip(e) || !shown(e)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const rs = [].slice.call(rg.getClientRects()).filter(q => q.width > 3 && q.height > 5 && q.right > 0 && q.bottom > 0 && q.left < W && q.top < H); if (!rs.length) continue;
    const q = rs[0], top = document.elementFromPoint(Math.min(W - 1, Math.max(1, q.left + q.width / 2)), Math.min(H - 1, Math.max(1, q.top + q.height / 2)));
    if (top && top !== e && !e.contains(top) && !top.contains(e) && getComputedStyle(top).pointerEvents !== 'none') continue;
    const cs = getComputedStyle(e); if (/text/.test(cs.backgroundClip + cs.webkitBackgroundClip)) continue;
    const col = e.closest('svg') ? cs.fill : (cs.webkitTextFillColor || cs.color); if (/^(none|url)/.test(col) || /transparent/.test(col)) continue;
    const m = col.match(/[\d.]+/g) || [0, 0, 0, 1]; let a = m[3] === undefined ? 1 : +m[3]; for (let x = e; x && x.nodeType === 1; x = x.parentElement) a *= +getComputedStyle(x).opacity; if (a < 0.1) continue;
    out.push({ t: t.slice(0, 30), sel: sel(e), fs: parseFloat(cs.fontSize), bold: +cs.fontWeight >= 700, c: [+m[0], +m[1], +m[2], a], r: rs.slice(0, 2).map(q => [q.left, q.top, q.width, q.height]) });
  }
  return out;
};
const HIDE_CSS = '*,*::before,*::after{color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;-webkit-text-stroke-color:transparent!important;caret-color:transparent!important}svg text,svg tspan{fill:transparent!important;stroke:transparent!important}';

// pixel analysis in the page: contrast per text box, or per-cell luminance std of the grid
const PIXELS = async ({ b64, texts, GX, GY }) => {
  const img = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob()), cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0); const sc = img.width / innerWidth;
  const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }, lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  if (!texts) { const cw = img.width / GX, ch = img.height / GY, sd = []; for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const d = cx.getImageData(Math.floor(x * cw), Math.floor(y * ch), Math.max(1, Math.floor(cw)), Math.max(1, Math.floor(ch))).data; let s = 0, s2 = 0, k = 0; for (let i = 0; i < d.length; i += 16) { const l = lum(d[i], d[i + 1], d[i + 2]); s += l; s2 += l * l; k++; } sd.push(Math.sqrt(Math.max(0, s2 / k - (s / k) ** 2))); } return sd; }
  const bad = [], seen = {};
  for (const t of texts) {
    let worst = 99;
    for (const q of t.r) {
      const x = Math.max(0, Math.floor(q[0] * sc)), y = Math.max(0, Math.floor(q[1] * sc)), w = Math.min(img.width - x, Math.ceil(q[2] * sc)), h = Math.min(img.height - y, Math.ceil(q[3] * sc)); if (w < 3 || h < 3) continue;
      const d = cx.getImageData(x, y, w, h).data, px = []; for (let i = 0; i < d.length; i += 4) px.push([lum(d[i], d[i + 1], d[i + 2]), d[i], d[i + 1], d[i + 2]]); px.sort((p, q2) => p[0] - q2[0]);
      for (const pc of [0.25, 0.75]) { const p = px[Math.floor(px.length * pc)], a = t.c[3], fl = lum(t.c[0] * a + p[1] * (1 - a), t.c[1] * a + p[2] * (1 - a), t.c[2] * a + p[3] * (1 - a)); worst = Math.min(worst, (Math.max(fl, p[0]) + 0.05) / (Math.min(fl, p[0]) + 0.05)); }
    }
    const need = t.fs >= 24 || t.bold && t.fs >= 18.66 ? 3 : 4.5, k = t.sel + t.t;
    if (worst < need && !seen[k]) { seen[k] = 1; bad.push({ sel: t.sel, msg: '"' + t.t + '" ' + worst.toFixed(2) + ':1 (<' + need + ', ' + Math.round(t.fs) + 'px) ' + t.sel }); }
  }
  return bad;
};

// a visible lesson/coach bubble must have a visible highlighted target that it does not cover (owner: "pointing where?")
const COACH = () => {
  const { shown, skip, sel } = window.__gw, W = innerWidth, H = innerHeight, hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  const bub = [].slice.call(document.querySelectorAll('[class*=coach],[class*=tutor],[class*=lesson],[class*=bubble],[class*=tip]:not([class*=tipsy]),.gxst-card')).filter(e => !skip(e) && shown(e) && !e.parentElement.closest('[class*=coach],[class*=tutor],[class*=lesson],[class*=bubble],.gxst-card') && e.textContent.trim().length > 12 && e.getBoundingClientRect().width > 60 && e.getBoundingClientRect().width * e.getBoundingClientRect().height < W * H * 0.3 && e.getBoundingClientRect().height > 24 && !e.closest('[class*=menu],[class*=picker],[class*=list],dialog'));
  if (!bub.length) return [];
  const tg = [].slice.call(document.querySelectorAll('[class*=glow],[class*=pulse],[class*=hilite],[class*=highlight],[class*=gxst-ring],[class*=target],[class*=spot],[class*=point]')).filter(e => !skip(e) && shown(e) && !bub.some(b => b.contains(e)) && e.getBoundingClientRect().width > 6).map(e => e.getBoundingClientRect()).filter(r => r.right > 0 && r.bottom > 0 && r.left < W && r.top < H);
  return bub.map(b => { const r = b.getBoundingClientRect(), t = b.textContent.replace(/\s+/g, ' ').trim().slice(0, 40);
    if (!tg.length) return 'coach "' + t + '" (' + sel(b) + ') points at nothing: no highlighted target on screen';
    if (tg.every(q => hit(r, q) && (Math.min(r.right, q.right) - Math.max(r.left, q.left)) * (Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top)) > q.width * q.height * 0.5)) return 'coach "' + t + '" covers its highlighted target';
    return null; }).filter(Boolean);
};

// primary action buttons for the side/order check
const BUTTONS = () => {
  const { shown, skip, lab } = window.__gw, W = innerWidth;
  return [].slice.call(document.querySelectorAll('button,[role=button]')).filter(b => { if (skip(b) || !shown(b) || b.closest('.gxst,[class*=gxst],.gx-bar,header')) return false; const r = b.getBoundingClientRect(); return r.width >= 60 && r.height >= 30 && r.top >= 64 && r.left >= 0 && r.right <= W; })
    .map(b => { const r = b.getBoundingClientRect(); return { l: lab(b).toLowerCase().replace(/[\d+×x()]+/g, '').trim(), x: r.left + r.width / 2, y: r.top + r.height / 2 }; }).filter(b => b.l.length >= 2 && b.l.length <= 18 && !/[:,]/.test(b.l));
};

// the title's primary Play button (or, after it, the next big go-button of an intro/mode screen)
const PLAYBTN = (second) => {
  const { shown, skip, lab } = window.__gw, W = innerWidth, H = innerHeight;
  const re = second ? /^\W*(play|start|begin|go|continue|next|ok|got it|let'?s|quick|new game|roll)/i : /^\W*(play|start|begin|new game|quick game|new run|campaign|journey|let'?s)/i;
  if (second) { const n = [].slice.call(document.querySelectorAll('.gxc-node.next,.gxc-node.open,.gxj-stop.next')).find(e => shown(e) && e.getBoundingClientRect().width > 8); if (n && !document.querySelector('.gxc-sheet,[class*=gxc-sheet],.gxj-card')) { const r = n.getBoundingClientRect(); return { t: 'campaign node ' + lab(n), x: r.left + r.width / 2, y: r.top + r.height / 2 }; } }
  const c = [].slice.call(document.querySelectorAll('button,[role=button],a')).filter(b => { if (skip(b) || !shown(b)) return false; const r = b.getBoundingClientRect(); return r.width >= 40 && r.height >= 24 && r.top >= 0 && r.bottom <= H && r.left >= 0 && r.right <= W; })
    .map(b => { const r = b.getBoundingClientRect(), t = lab(b); return { t, x: r.left + r.width / 2, y: r.top + r.height / 2, s: (re.test(t) ? 1e7 : 0) + (/continue/i.test(t) && !second ? -5e6 : 0) + r.width * r.height }; })
    .filter(b => b.s >= 1e6 || (!second && b.s > 30000)).sort((a, b) => b.s - a.s);
  return c[0] || null;
};

const inPlay = async page => page.evaluate(async () => { try { if (!window.GXDEV_ACT) return false; const L = await window.GXDEV_ACT('legal', {}); return Array.isArray(L) ? L.length > 0 : !!L; } catch (e) { return false; } }).catch(() => false);
const waitPlay = async (page, ms) => { for (const t0 = Date.now(); Date.now() - t0 < ms; await sleep(500)) if (await inPlay(page)) return true; return false; };
const phaseKey = async page => page.evaluate(() => { try { const s = (window.GXDEV_GAME && GXDEV_GAME().summary) || {}; return String(s.phase || s.step || s.screen || '?').slice(0, 24); } catch (e) { return '?'; } }).catch(() => '?');

async function shot(page) { try { return await page.screenshot({ type: 'png', timeout: 45000 }); } catch (e) { await sleep(1500); return page.screenshot({ type: 'png', timeout: 90000 }); } }   // heavy 3D scenes at 2560 can miss the first frame deadline
async function shotB64(page) { return (await shot(page)).toString('base64'); }
async function layoutAt(page) {
  const GX = 64, GY = 36, px = await page.evaluate(PIXELS, { b64: await shotB64(page), texts: null, GX, GY });
  return page.evaluate(LAYOUT, { GX, GY, px });
}
// Settle: button art (border-image) and card fades paint a frame late, so a finding must survive a second sample 1.5 s later
// (a defect that is still there is reported; only a one-frame paint race is dropped).
async function contrast(page) {
  const a = await contrastOnce(page); if (!a.px.length && !a.axe.some(x => !x.err)) return a;
  await sleep(1500); await page.evaluate(LIB).catch(() => { }); return contrastOnce(page);
}
async function contrastOnce(page) {
  const texts = await page.evaluate(TEXTS); if (!texts.length) return { px: [], axe: [] };
  const h = await page.addStyleTag({ content: HIDE_CSS }); await sleep(120); const b64 = await shotB64(page); await h.evaluate(e => e.remove());
  const px = await page.evaluate(PIXELS, { b64, texts, GX: 0, GY: 0 });
  let axe = [];
  try {
    if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ path: path.join(__dirname, 'vendor', 'axe.min.js') });
    axe = await page.evaluate(async SK => { const r = await axe.run({ exclude: [[SK]] }, { runOnly: ['color-contrast'], resultTypes: ['violations'] }); return [].concat(...r.violations.map(v => v.nodes.map(n => ({ sel: String(n.target[0]).slice(0, 80), msg: (n.any[0] && n.any[0].message || '').replace(/\s+/g, ' ').slice(0, 120) })))); }, '[id^=gxdev]');
  } catch (e) { axe = [{ sel: 'axe', msg: 'axe failed: ' + String(e.message).slice(0, 80), err: 1 }]; }
  return { px, axe };
}

async function gateGame(browser, base, slug) {
  const R = { slug, fails: {}, notes: [], fill: {}, flow: { reached: false, actions: 0 } };
  const F = (k, msg) => { (R.fails[k] = R.fails[k] || []).push(String(msg).slice(0, 200)); };
  const ctx = await browser.newContext({ viewport: { width: 2048, height: 1146 }, deviceScaleFactor: 1 }); await turbo(ctx); await ctx.addInitScript(LIB);
  const page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(String(e.message).slice(0, 120)));
  try {
    await page.goto(`${base}/${slug}/?dev=1`, { waitUntil: 'load', timeout: 45000 }); await sleep(2500); await page.evaluate(LIB);
    // title screen: contrast, distortion, dead bands at the owner's size (no fill rule: a title may be sparse)
    if (!(await inPlay(page))) for (const [w, h] of [[1638, 917], [2048, 1146]]) {
      await page.setViewportSize({ width: w, height: h }); await sleep(700); await page.evaluate(LIB);
      const L = await layoutAt(page), tag = 'title ' + w + 'x' + h; L.dead.forEach(m => F('dead', tag + ': ' + m)); L.distort.forEach(m => F('distort', tag + ': ' + m)); 
      if (w === 1638) { const C = await contrast(page); const sl = new Set(C.px.map(x => x.sel)); C.px.forEach(x => F('contrast', tag + ': ' + x.msg)); C.axe.forEach(x => !x.err && !sl.has(x.sel) && F('contrast', tag + ': axe ' + x.sel + ' ' + x.msg)); }
    }
    await page.setViewportSize({ width: 2048, height: 1146 }); await sleep(500); await page.evaluate(LIB);
    // (5) flow: title -> Play
    const b = await page.evaluate(PLAYBTN, false);
    if (!b) { if (await inPlay(page)) R.notes.push('no title screen: opens on the board'); else F('flow', 'title: no primary Play button found'); } else { R.notes.push('play: "' + b.t + '"'); await page.mouse.click(b.x, b.y); await sleep(1500); }
    for (let i = 0; i < 4 && !(await waitPlay(page, 3000)); i++) { await page.evaluate(LIB); const nb = await page.evaluate(PLAYBTN, true); if (!nb) break; R.notes.push('then: "' + nb.t + '"'); await page.mouse.click(nb.x, nb.y); await sleep(2000); }
    const hook = await page.evaluate(() => !!window.GXDEV_ACT);
    R.flow.reached = await waitPlay(page, 15000);
    if (!hook) F('flow', 'no window.GXDEV_ACT in this build (dev hooks missing: stale or unbuilt page)');
    else if (!R.flow.reached) F('flow', 'Play did not reach a board with legal moves (GXDEV_ACT legal empty) after ' + (R.notes.length) + ' taps');
    // (1)(3) play screen at the three large sizes; (2) contrast at the owner's size
    for (const [w, h] of SIZES) {
      await page.setViewportSize({ width: w, height: h }); await sleep(900); await page.evaluate(LIB);
      let L; try { L = await layoutAt(page); } catch (e) { R.notes.push(w + 'x' + h + ' skipped: ' + String(e.message).split('\n')[0].slice(0, 60)); continue; }
      const tag = w + 'x' + h; R.fill[tag] = Math.round(L.fill * 100);
      if (L.fill < MIN_FILL) F('fill', tag + ': content fills ' + Math.round(L.fill * 100) + '% of the screen (min ' + Math.round(MIN_FILL * 100) + '%)');
      L.dead.forEach(m => F('dead', tag + ': ' + m)); L.distort.forEach(m => F('distort', tag + ': ' + m));
      L.covered.forEach(m => F('covered', tag + ': ' + m)); L.overlap.forEach(m => F('overlap', tag + ': ' + m));
      if (w === 2048) { fs.writeFileSync(path.join(OUT, slug + '-2048.png'), await shot(page)); const C = await contrast(page); const sel = new Set(C.px.map(x => x.sel)); C.px.forEach(x => F('contrast', x.msg)); C.axe.forEach(x => x.err ? R.notes.push(x.msg) : (!sel.has(x.sel) && F('contrast', 'axe: ' + x.sel + ' ' + x.msg))); R.axeN = C.axe.length; }
    }
    // dedupe distortion/dead across sizes (same element at 3 sizes counts once)
    for (const k of ['distort', 'dead', 'covered', 'overlap']) if (R.fails[k]) R.fails[k] = [...new Map(R.fails[k].map(m => [m.replace(/^(title )?\d+x\d+: /, '').replace(/\d+px|\(\d+x\d+ vs/g, ''), m])).values()];
    await page.setViewportSize({ width: 2048, height: 1146 }); await sleep(600);
    // (5) 12 actions + (4) button snapshots + (3) covered mid-game
    const coach = new Set(await page.evaluate(COACH).catch(() => [])), snaps = [{ ph: await phaseKey(page), b: await page.evaluate(BUTTONS) }];
    if (R.flow.reached) {
      let stuck = 0;
      while (R.flow.actions < NACT && stuck < 16) {
        const r = await page.evaluate(async () => { try { const L = await GXDEV_ACT('legal', {}); if (!Array.isArray(L) || !L.length) return { wait: 1 }; await GXDEV_ACT('move', { index: 0 }); return { ok: 1 }; } catch (e) { return { err: String(e && e.message || e).slice(0, 120) }; } }).catch(e => ({ err: String(e.message).slice(0, 120) }));
        if (r.ok) { R.flow.actions++; stuck = 0; await sleep(500); await page.evaluate(LIB).catch(() => { }); { // settle: snapshot only once the buttons stop moving (two samples 350 ms apart agree), so a mid-animation frame is not read as a side/order change
            let b0 = await page.evaluate(BUTTONS).catch(() => []), b1 = b0; for (let t = 0; t < 8; t++) { await sleep(350); b1 = await page.evaluate(BUTTONS).catch(() => []); if (JSON.stringify(b0.map(x => [x.l, Math.round(x.x / 8), Math.round(x.y / 8)])) === JSON.stringify(b1.map(x => [x.l, Math.round(x.x / 8), Math.round(x.y / 8)]))) break; b0 = b1; }
            snaps.push({ ph: await phaseKey(page), b: b1 }); } (await page.evaluate(COACH).catch(() => [])).forEach(m => coach.add(m));
          if (R.flow.actions % 6 === 0) { const L = await layoutAt(page); L.covered.forEach(m => F('covered', 'after ' + R.flow.actions + ' actions: ' + m)); } }
        else if (r.err && !/rival|wait|\bai\b|not your|not a human|thinking|busy|animat/i.test(r.err)) { if (/game over/i.test(r.err)) break; F('flow', 'action ' + (R.flow.actions + 1) + ': ' + r.err); break; }
        else { stuck++; await sleep(700); }
      }
      if (R.flow.actions < NACT && stuck >= 16) F('flow', 'stuck after ' + R.flow.actions + ' actions (no legal move for ~12 s)');
    }
    [...coach].slice(0, 6).forEach(m => F('tut', m));
    if (errs.length) F('flow', 'page errors: ' + [...new Set(errs)].slice(0, 2).join(' | '));
    if (R.fails.covered) R.fails.covered = [...new Map(R.fails.covered.map(m => [m.replace(/^after \d+ actions: /, '').replace(/^(title )?\d+x\d+: /, '').replace(/ \d+% covered/, ''), m])).values()];
    // (4) side / order of primary buttons
    const side = {}, bad = new Set();
    for (const s of snaps) for (const x of s.b) { const sd = x.x < 2048 * 0.45 ? 'L' : x.x > 2048 * 0.55 ? 'R' : 'C'; (side[x.l] = side[x.l] || new Set()).add(sd); }
    for (const [l, s] of Object.entries(side)) if (s.has('L') && s.has('R')) bad.add('"' + l + '" changes screen side (left and right) between phases');
    for (let i = 1; i < snaps.length; i++) { const a = snaps[i - 1].b, c = snaps[i].b, both = a.filter(x => c.some(y => y.l === x.l)).map(x => x.l); const ord = arr => both.slice().sort((p, q) => { const P = arr.find(z => z.l === p), Q = arr.find(z => z.l === q); return Math.abs(P.y - Q.y) < 40 ? P.x - Q.x : P.y - Q.y; }).join('|'); if (both.length > 1 && ord(a) !== ord(c)) bad.add('button order changes ' + snaps[i - 1].ph + ' -> ' + snaps[i].ph + ': ' + ord(a) + ' vs ' + ord(c)); }
    bad.forEach(m => F('btnside', m));
    // (5) lessons / tutorial pointers (GXST)
    const T = await page.evaluate(async () => {
      if (!window.GXST || !GXST.state || !GXST.state()) return { none: 1 };
      const W = innerWidth, H = innerHeight, out = [], n = Math.min(GXST.state().count || 0, 10), wait = ms => new Promise(r => setTimeout(r, ms));
      const inVp = r => r && r.left >= -1 && r.top >= -1 && r.right <= W + 1 && r.bottom <= H + 1, hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      for (let i = 0; i < n; i++) {
        try { GXST.start(i); } catch (e) { out.push('lesson ' + (i + 1) + ': start threw ' + e.message); continue; } await wait(1200);
        const s = GXST.active(), id = s && (s.id || s.title) || '#' + (i + 1); if (!s) { out.push('lesson ' + id + ': did not open'); continue; }
        const hs = (s.hints || []), ptr = hs.filter(h => h && typeof h === 'object' && h.target);
        if (!ptr.length) out.push('lesson ' + id + ': no pointer target at all (bubble points at nothing)');
        for (let k = 0; k < hs.length; k++) {
          try { GXST.hint(); } catch (e) { } await wait(400); const h = hs[k]; if (!(h && typeof h === 'object' && h.target)) continue;
          // settle: a target such as a rival-triggered choice may open a few seconds after the hint; wait up to 6 s for it (never visible = still a failure)
          for (let w = 0; w < 24 && !(GXST.state() && GXST.state().target); w++) await wait(250);
          const st = GXST.state(), tg = typeof h.target === 'string' ? h.target : 'fn';
          if (!st.target) { out.push('lesson ' + id + ' hint ' + (k + 1) + ': target ' + tg + ' not visible'); continue; }
          if (!inVp(st.target)) out.push('lesson ' + id + ' hint ' + (k + 1) + ': target ' + tg + ' outside the viewport');
          if (st.card && hit(st.card, st.target)) out.push('lesson ' + id + ' hint ' + (k + 1) + ': card covers target ' + tg);
          else { const t = st.target, e = document.elementFromPoint((t.left + t.right) / 2, (t.top + t.bottom) / 2); if (e && e.closest('.gxst-card,.gxst-q')) out.push('lesson ' + id + ' hint ' + (k + 1) + ': lesson UI covers target ' + tg); }
        }
      }
      try { GXST.close(); } catch (e) { } return { out, n };
    }).catch(e => ({ out: ['lesson check crashed: ' + String(e.message).slice(0, 100)] }));
    if (T.none) R.notes.push('no GXST lessons'); else { R.lessons = T.n; (T.out || []).forEach(m => F('tut', m)); }
  } catch (e) { F('flow', 'gate crashed: ' + String(e.message).split('\n')[0].slice(0, 140)); }
  await ctx.close().catch(() => { });
  R.total = Object.values(R.fails).reduce((s, a) => s + a.length, 0);
  fs.writeFileSync(path.join(OUT, slug + '.json'), JSON.stringify(R, null, 1));
  return R;
}

const COLS = ['fill', 'dead', 'distort', 'contrast', 'covered', 'overlap', 'btnside', 'flow', 'tut'];
async function main() {
  const bad = SLUGS.filter(s => !ALL.includes(s)); if (bad.length) { console.error('unknown slug(s): ' + bad.join(' ')); process.exit(2); }
  fs.mkdirSync(OUT, { recursive: true });
  let base = arg('--base', process.env.GX_URL || ''), srv = null;
  if (!base) { srv = await require('./gx-serve.js').startServer({ stage: process.env.GX_STAGE }); srv.server.unref(); base = srv.base; }
  base = base.replace(/\/+$/, '');
  const browser = await chromium.launch({ executablePath: process.env.GX_CHROMIUM || '/opt/pw-browsers/chromium', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const res = [], q = SLUGS.slice();
  await Promise.all(Array.from({ length: Math.min(JOBS, q.length) }, async () => { for (let s; (s = q.shift());) { const t0 = Date.now(); const r = await Promise.race([gateGame(browser, base, s), sleep(360000).then(() => ({ slug: s, fails: { flow: ['gate timeout 360 s'] }, total: 1, fill: {}, flow: {}, notes: [] }))]); r.secs = Math.round((Date.now() - t0) / 1000); res.push(r); console.log(`[gate-wide] ${s.padEnd(18)} ${String(r.total).padStart(3)} failures  fill ${Object.values(r.fill).join('/')}%  ${r.secs}s`); } }));
  await browser.close(); if (srv) await srv.close();
  res.sort((a, b) => b.total - a.total || a.slug.localeCompare(b.slug));
  const row = r => [r.slug.padEnd(18), ...COLS.map(k => String((r.fails[k] || []).length).padStart(k.length)), String(r.total).padStart(5)].join(' ');
  console.log('\n' + ['game'.padEnd(18), ...COLS, 'TOTAL'].join(' ')); res.forEach(r => console.log(row(r)));
  if (REPORT) {
    const md = ['# gate-wide: large PC + real flow (ranked by failures)', '', `Run ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC, \`node games-src/scripts/gate-wide.js ${want}\`. Sizes ${SIZES.map(s => s.join('x')).join(', ')}; flow at 2048x1146 from the real title (no ?scn), ${NACT} GXDEV_ACT actions; lessons via GXST.`,
      'Columns: fill (<55% content), dead (empty band >25%), distort (aspect off >8%), contrast (pixel-sampled <4.5:1 / <3:1 large, plus axe), covered (control or die/card/token hidden at its centre, incl. mid-game), overlap (>12px between controls), btnside (primary button side/order changes), flow (title->play->12 actions), tut (lesson pointer missing/offscreen/covered). Screens: games-src/.staging/gate-wide/<slug>-2048.png (not committed).', '',
      '| # | game | ' + COLS.join(' | ') + ' | total | fill % (2048/1638/1920/2560) |', '|' + '---|'.repeat(COLS.length + 4)];
    res.forEach((r, i) => md.push(`| ${i + 1} | ${r.slug} | ${COLS.map(k => (r.fails[k] || []).length).join(' | ')} | **${r.total}** | ${Object.values(r.fill).join('/')} |`));
    md.push('', '## Findings per game (first 4 per check)', '');
    res.forEach(r => { md.push(`### ${r.slug} (${r.total})`, ''); if (r.notes.length) md.push('- notes: ' + r.notes.join('; ')); COLS.forEach(k => (r.fails[k] || []).slice(0, 4).forEach(m => md.push(`- ${k}: ${m.replace(/\|/g, '/')}`))); md.push(''); });
    fs.mkdirSync(path.dirname(REPORT), { recursive: true }); fs.writeFileSync(REPORT, md.join('\n'));
    console.log('report: ' + path.relative(REPO, REPORT));
  }
  process.exit(res.some(r => r.total > 0) ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(2); });
