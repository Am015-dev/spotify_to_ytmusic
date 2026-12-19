// Contact sheet: one image per game showing EVERY ?scn= scenario (and optional extra URLs), phone 402x874 or pc 1366x768.
// usage: NODE_PATH=$(npm root -g) node games-src/scripts/contact-sheet.js <slug> [phone|pc] [--base http://localhost:8779] [--out dir] [--sat 59 --sab 34] [--size 375x667]
// needs: games served (python3 -m http.server 8779 in games/), chromium at /opt/pw-browsers/chromium, python3 + Pillow for tiling.
// output: <out>/<slug>-<mode>/<id>.png and <out>/<slug>-<mode>-sheet.jpg (labelled grid). READ THE SHEET (Read tool), list every clipped,
// overlapping, unreadable or empty area per cell, then fix. Flags cells with text overflow automatically (listed in <slug>-<mode>-flags.txt).
// Measured flags per cell: tiny (<12px phone / <16px pc, x CSS transform scale), lowcontrast (<3:1 on a solid background), small (<13px), clipped, offscreen.
// Layout flags (counted per cell): overlap (two visible buttons/pills/chips/inputs intersect > 12px on both axes), smallboard (phone: largest board/canvas/svg
// < 60% of viewport width), covered (a control's centre is hit-tested to another, non-descendant element), cut (a control crosses the viewport edge by > 4px).
// Hidden elements, SVG defs and children of on-screen scroll containers are skipped. Summary line prints overlap/smallboard/covered/cut totals.
// A game with < 4 cells gets its registered ?scn= ids (read from ?scn=list) added, up to 12 cells. --strict: exit 1 if any tiny/lowcontrast/clipped/offscreen flag.
const { turbo } = require('./turbo'); const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), cp = require('child_process');
const a = process.argv.slice(2); const slug = a[0], mode = (a[1] && !a[1].startsWith('--')) ? a[1] : 'phone';
const arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:8779'), OUT = arg('--out', '/tmp/sheets'), mob = mode === 'phone';
const SAT = +arg('--sat', 0), SAB = +arg('--sab', 0), SIZE = arg('--size', '');   // --sat/--sab: iPhone safe-area insets (CDP override); --size WxH: other phone/pc size
const root = path.join(__dirname, '..', '..', 'games');
const scn = JSON.parse(fs.readFileSync(path.join(root, 'scenarios.json')))[slug] || [];
const VP = SIZE ? { width: +SIZE.split('x')[0], height: +SIZE.split('x')[1] } : (mode === 'phone' ? { width: 402, height: 874 } : { width: 1366, height: 768 });
const ids = scn.filter(x => !x.sizes || x.sizes === 'all' || String(x.sizes).includes(mob ? 'phone' : 'pc')).map(x => x.id);
const extra = (arg('--urls', '') || '').split(',').filter(Boolean), strict = a.includes('--strict'), MINPX = mob ? 12 : 16;
// text-node audit, runs in the page: returns {tiny, low, other} line lists (full counts, first 8 lines shown per kind)
const AUDIT = function (MINPX) {
  const out = { tiny: [], low: [], other: [] }, seen = {}, lum = c => { const v = [c[0], c[1], c[2]].map(x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const rgba = s => { const m = String(s).match(/[\d.]+/g); return m && m.length >= 3 ? [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1] : null; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const t = n.textContent.trim(); const e = n.parentElement; if (!t || !e || e.closest('canvas,script,style,noscript,defs,symbol,#gxscn-tag,#gxlab-bar,[data-gx-skip]')) continue;
    const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') continue;
    const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2) continue;
    let op = 1, sc = 1, bg = null, img = false;
    for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const cs = getComputedStyle(a); op *= +cs.opacity; if (cs.transform && cs.transform !== 'none') { try { const m = new DOMMatrix(cs.transform); sc *= Math.hypot(m.a, m.b) || 1; } catch (x) { } } }
    if (op < .05 || b.right < 0 || b.left > innerWidth || b.bottom < 0 || b.top > innerHeight) continue;
    const px = parseFloat(s.fontSize) * sc, key = t.slice(0, 24), q = '"' + key + '"';
    if (px < MINPX && !seen['t' + key]) { seen['t' + key] = 1; out.tiny.push('tiny ' + +px.toFixed(1) + 'px ' + q); }
    for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.backgroundImage !== 'none') { img = true; break; } const c = rgba(cs.backgroundColor); if (c && c[3] > .98) { bg = c; break; } if (c && c[3] > 0) { img = true; break; } }
    const fg = rgba(s.color); if (bg && !img && fg && fg[3] > .5 && !seen['l' + key]) { const l1 = lum(fg), l2 = lum(bg), cr = (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05); if (cr < 3) { seen['l' + key] = 1; out.low.push('lowcontrast ' + cr.toFixed(1) + ':1 ' + q); } }
  }
  document.querySelectorAll('body *').forEach(e => { if (!e.offsetParent || !e.childNodes.length) return; const s = getComputedStyle(e); if (s.visibility === 'hidden') return; if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; const r = e.getBoundingClientRect(); if (r.width < 2) return; const f = parseFloat(s.fontSize), k = '"' + e.textContent.trim().slice(0, 24) + '"'; if (f < 13) out.other.push('small ' + f + 'px ' + k); if ((s.overflow !== 'visible' || s.textOverflow === 'ellipsis') && e.scrollWidth > e.clientWidth + 2) out.other.push('clipped ' + k); if (r.right > innerWidth + 2 || r.left < -2) out.other.push('offscreen ' + k); });
  return { tiny: out.tiny.length, low: out.low.length, hard: out.other.filter(x => !x.startsWith('small')).length, lines: [].concat(out.tiny.slice(0, 8), out.low.slice(0, 8), out.other.slice(0, 6)) };
};
// layout audit, runs in the page: overlap / smallboard (phone only) / covered / cut. Returns counts + lines (first 5 lines per kind).
const LAYOUT = function (mob) {
  const VW = innerWidth, VH = innerHeight, res = { overlap: [], smallboard: [], covered: [], cut: [] };
  const SKIP = 'defs,symbol,script,style,noscript,#gxscn-tag,#gxlab-bar,[data-gx-skip]';
  const lab = e => { const t = (e.getAttribute('aria-label') || e.value || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 18); return '"' + (t || e.id || String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).split(' ')[0] || e.tagName.toLowerCase()) + '"'; };
  const shown = e => { if (e.closest(SKIP)) return null; for (let a = e; a && a.nodeType === 1; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return null; } const r = e.getBoundingClientRect(); return r.width >= 4 && r.height >= 4 ? r : null; };
  const inClip = (e, x, y) => { for (let a = e.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue; const q = a.getBoundingClientRect(); if (x < q.left || x > q.right || y < q.top || y > q.bottom) return false; } return true; };   // point lies inside every clipping ancestor
  const scrolled = e => { for (let a = e.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) { const cs = getComputedStyle(a); if ((/auto|scroll/.test(cs.overflowY) && a.scrollHeight > a.clientHeight + 2) || (/auto|scroll/.test(cs.overflowX) && a.scrollWidth > a.clientWidth + 2)) { const q = a.getBoundingClientRect(); if (q.left >= -4 && q.right <= VW + 4 && q.top >= -4 && q.bottom <= VH + 4) return true; } } return false; };   // child of a scroll container that itself fits the screen: reachable by scrolling
  const INT = 'button,a[href],input,select,textarea,[role=button],[onclick],[tabindex]:not([tabindex="-1"])', LABEL = '[class*=pill],[class*=chip],[class*=badge],[class*=status],[class*=btn]';
  const items = [];
  document.querySelectorAll(INT + ',' + LABEL).forEach(e => { if (items.length > 300) return; const r = shown(e); if (!r) return; const isInt = e.matches(INT); if (!isInt && (!e.textContent.trim() || e.textContent.trim().length > 40 || e.children.length > 3)) return; if (r.width * r.height > .4 * VW * VH) return; const cx = Math.min(Math.max(r.left + r.width / 2, 0), VW - 1), cy = Math.min(Math.max(r.top + r.height / 2, 0), VH - 1); if (r.right <= 0 || r.left >= VW || r.bottom <= 0 || r.top >= VH) return; if (!inClip(e, cx, cy)) return; items.push({ e, r, isInt }); });
  const seen = {}, screen = t => { for (let a = t; a && a !== document.body && a !== document.documentElement; a = a.parentElement) { const q = a.getBoundingClientRect(), cs = getComputedStyle(a); if ((cs.position === 'fixed' || cs.position === 'absolute') && q.width * q.height > .7 * VW * VH) return true; } return false; };   // covering element sits in a full-screen layer (title screen, modal backdrop): intended stacking
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {   // (1) overlap
    const A = items[i], B = items[j]; if (A.e.contains(B.e) || B.e.contains(A.e)) continue;
    if (A.e.parentElement === B.e.parentElement && A.e.className === B.e.className && A.e.parentElement.children.length >= 4) continue;   // 4+ same-class siblings = a card fan / stack, overlapping on purpose
    const ox = Math.min(A.r.right, B.r.right) - Math.max(A.r.left, B.r.left), oy = Math.min(A.r.bottom, B.r.bottom) - Math.max(A.r.top, B.r.top);
    if (ox > 12 && oy > 12) { const k = lab(A.e) + '~' + lab(B.e); if (!seen[k]) { seen[k] = 1; res.overlap.push('overlap ' + k + ' ' + Math.round(ox) + 'x' + Math.round(oy) + 'px'); } }
  }
  for (const { e, r, isInt } of items) {
    if (!isInt) continue;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (cx >= 0 && cx < VW && cy >= 0 && cy < VH && !scrolled(e)) { const t = document.elementFromPoint(cx, cy); if (t && t !== e && !e.contains(t) && !t.contains(e) && !t.closest('#gxscn-tag,#gxlab-bar,[data-gx-skip]') && !screen(t)) res.covered.push('covered ' + lab(e) + ' by ' + lab(t)); }   // (3) covered
    if ((r.left < -4 || r.right > VW + 4 || r.top < -4 || r.bottom > VH + 4) && !scrolled(e)) res.cut.push('cut ' + lab(e) + ' ' + Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.right) + ',' + Math.round(r.bottom));   // (4) cut
  }
  if (mob) {   // (2) largest board/canvas/svg, by area inside the viewport; svg icons inside buttons and tiny logos are not boards
    let best = null, ba = 0;
    document.querySelectorAll('canvas,svg,[id*=board i],[class*=board i],[id*=map i],[class*=map i]').forEach(e => { if (e.closest('button,a,[role=button],' + SKIP) || e.parentElement.closest('svg')) return; let r = shown(e); if (!r) return; if (!/^(svg|canvas)$/i.test(e.tagName) && [...e.querySelectorAll('canvas,svg')].some(s => { const q = s.getBoundingClientRect(); return !s.closest('button,a,[role=button]') && q.width * q.height > .04 * VW * VH; })) return;   // a wrapper around a real canvas/svg board: judge the inner one
      if (e.tagName.toLowerCase() === 'svg') { let L = 1e9, R = -1e9, T = 1e9, B = -1e9; const xs = [], xe = [], ys = [], ye = []; e.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,image,use,text').forEach(s => { if (s.closest('defs,symbol,pattern,clipPath,mask,marker')) return; const q = s.getBoundingClientRect(); if (q.width < 1 || q.height < 1 || (q.width >= .9 * r.width && q.height >= .9 * r.height)) return; const cs = getComputedStyle(s); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05 || (cs.fill === 'none' && (cs.stroke === 'none' || !+cs.strokeWidth))) return; xs.push(q.left); xe.push(q.right); ys.push(q.top); ye.push(q.bottom); }); const pc = (a, f) => { a.sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(f * a.length))]; }; if (xs.length) { L = pc(xs, .05); R = pc(xe, .95); T = pc(ys, .05); B = pc(ye, .95); } if (R > L) r = { left: Math.max(L, r.left), right: Math.min(R, r.right), top: Math.max(T, r.top), bottom: Math.min(B, r.bottom), width: 0, height: 0 }; }   // svg: size of what is drawn, not of its letterboxed frame
      const w = Math.min(r.right, VW) - Math.max(r.left, 0), h = Math.min(r.bottom, VH) - Math.max(r.top, 0); if (w <= 0 || h <= 0) return; if (w * h > ba) { ba = w * h; best = { e, w }; } });
    if (best && ba > .04 * VW * VH) { const pct = Math.round(100 * best.w / VW), ar = Math.round(100 * ba / (VW * VH)); if (pct < 60 || ar < 20) res.smallboard.push('smallboard ' + pct + '% wide, ' + ar + '% of screen ' + lab(best.e)); }   // wide enough AND big enough: a full-width but short strip is a thumbnail too
  }
  const o = { lines: [] }; for (const k of ['overlap', 'smallboard', 'covered', 'cut']) { o[k] = res[k].length; o.lines.push(...res[k].slice(0, 5)); } return o;
};
(async () => {
  const dir = path.join(OUT, `${slug}-${mode}${SIZE ? '-' + SIZE : ''}`); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const flags = []; let T = 0, L = 0, H = 0; const LO = { overlap: 0, smallboard: 0, covered: 0, cut: 0 };
  let shots = [['start', ''], ...ids.map(i => [i, `?scn=${i}`]), ...extra.map((u, k) => ['x' + k, u])];
  if (shots.length < 4) {   // sparse sheet: add every scenario the game registers (?scn=list -> window.GXSLIST), up to 12 cells
    const c0 = await b.newContext({ viewport: mob ? { width: 402, height: 874 } : { width: 1366, height: 768 }, serviceWorkers: 'block' }); await turbo(c0); const p0 = await c0.newPage();
    await p0.goto(`${BASE}/${slug}/?scn=list`).catch(() => { }); await p0.waitForFunction(() => window.GXSLIST, null, { timeout: 8000 }).catch(() => { });
    const reg = (await p0.evaluate(() => window.GXSLIST || []).catch(() => [])).filter(x => !x.sizes || x.sizes === 'all' || String(x.sizes).includes(mob ? 'phone' : 'pc')).map(x => x.id).filter(i => i !== 'list'); await c0.close();
    for (const i of reg) if (shots.length < 12 && !shots.some(x => x[0] === i)) shots.push([i, `?scn=${i}`]);
  }
  for (const [id, q] of shots) {
    const c = await b.newContext({ viewport: VP, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' }); if (id !== 'menu') await turbo(c);   // 'menu' walks every surface with GXS.wait budgets in Date.now(): turbo's 100x clock would time them out in ~0.2 s
    const p = await c.newPage(); if (SAT || SAB) { const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: SAT, bottom: SAB, left: 0, right: 0 } }).catch(() => { }); } const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 80)));
    await p.goto(`${BASE}/${slug}/${q}`); await p.waitForTimeout(450); if (q) { await p.waitForFunction(() => window.GXSCN && window.GXSCN.ready, null, { timeout: id === 'menu' ? 60000 : 15000 }).catch(() => { }); await p.waitForTimeout(250); }   // scenario setup done (drawers open, art painted) before the shot
    const au = await p.evaluate(`(${AUDIT})(${MINPX})`), lo = await p.evaluate(`(${LAYOUT})(${mob})`), f = au.lines.concat(lo.lines); T += au.tiny; L += au.low; H += au.hard; LO.overlap += lo.overlap; LO.smallboard += lo.smallboard; LO.covered += lo.covered; LO.cut += lo.cut;
    await p.screenshot({ path: path.join(dir, `${id}.png`) });
    if (f.length || errs.length) flags.push(`${id}: ${errs.join(' | ')} ${f.join(' | ')}`);
    await c.close();
  }
  await b.close(); fs.writeFileSync(path.join(OUT, `${slug}-${mode}${SIZE ? '-' + SIZE : ''}-flags.txt`), flags.join('\n') || 'no flags');
  const py = `from PIL import Image,ImageDraw\nimport glob,os\nd=${JSON.stringify(dir)}\nfs=sorted(glob.glob(d+'/*.png'))\nW,H=(${VP.width},${VP.height})\ncols=7 if ${mob ? 'True' : 'False'} else 3;sc=.42 if ${mob ? 'True' : 'False'} else .3\ntw,th=int(W*sc),int(H*sc);rows=(len(fs)+cols-1)//cols\nS=Image.new('RGB',(cols*(tw+4)+4,rows*(th+16)+4),(20,19,17));dr=ImageDraw.Draw(S)\nfor i,f in enumerate(fs):\n x=4+(i%cols)*(tw+4);y=4+(i//cols)*(th+16);S.paste(Image.open(f).convert('RGB').resize((tw,th)),(x,y+14));dr.text((x,y+1),os.path.basename(f)[:-4][:26],fill=(236,231,223))\nS.save(${JSON.stringify(path.join(OUT, `${slug}-${mode}${SIZE ? "-" + SIZE : ""}-sheet.jpg`))},quality=80)`;
  cp.execFileSync('python3', ['-c', py]); console.log(`${slug} ${mode}: ${shots.length} cells -> ${OUT}/${slug}-${mode}${SIZE ? "-" + SIZE : ""}-sheet.jpg ; flags: ${flags.length} ; tiny: ${T} ; lowcontrast: ${L} ; clipped/offscreen: ${H} ; overlap: ${LO.overlap} ; smallboard: ${LO.smallboard} ; covered: ${LO.covered} ; cut: ${LO.cut}`);
  if (strict && (T || L || H || LO.overlap || LO.smallboard || LO.covered || LO.cut)) process.exit(1);
})();
