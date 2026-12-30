// Can every word be read? Real pixels behind and in each text: node qa/readable.cjs [built folder] [picture folder]   (exit 1 = fault)
// Each scene of src/scn.js is built, photographed with and without its letters. Faults: contrast under 7:1 on boards (4.5:1 elsewhere),
// ground under one line differing by 15 or more in lightness (L*), body text on the end board under 17 px, a filter or a light hard shadow under dark letters.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const D = path.join(__dirname, '..'), dir = process.argv[2] || path.join(D, '..', '..', 'games', 'test', 'dome-sweet-dome'), out = process.argv[3];
const SCENES = ['dsd-lost', 'dsd-won', 'dsd-details', 'dsd-card', 'dsd-menu', 'dsd-turn', 'dsd-plan'];
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const SIZES = [['402x874', { viewport: { width: 402, height: 874 }, userAgent: IPHONE, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }], ['375x553', { viewport: { width: 375, height: 553 }, userAgent: IPHONE, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }], ['2048x1146', { viewport: { width: 2048, height: 1146 } }]];

// every line of visible, uncovered text with what its element says about itself
function lines() {
  const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), rgb = c => (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number), lum = c => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
  for (let n; (n = w.nextNode());) {
    const e = n.parentElement, t = n.textContent.trim(); if (!t || /^(SCRIPT|STYLE)$/.test(e.tagName)) continue;
    const cs = getComputedStyle(e); if (cs.visibility !== 'visible' || rgb(cs.color)[3] === 0) continue;
    const win = document.querySelector('#win'), sheet = win && !win.hidden && win.firstElementChild, at = sheet && sheet.getBoundingClientRect(), b0 = e.getBoundingClientRect();   // behind an open window: meant to be dim or hidden
    if (sheet && !win.contains(e) && (win.className !== 'result' || (b0.bottom > at.top && b0.top < at.bottom && b0.right > at.left && b0.left < at.right))) continue;
    let filter = '', off = false; for (let a = e; a; a = a.parentElement) { const s = getComputedStyle(a); if (s.filter !== 'none' && !filter) filter = (a.id || a.className || a.tagName) + ' ' + s.filter.slice(0, 40); if (+s.opacity === 0) off = true; }
    if (off) continue;
    const dark = lum(rgb(cs.color)) < 0.35, hard = dark && cs.textShadow !== 'none' && cs.textShadow.split(/,(?![^(]*\))/).some(s => { const c = rgb(s.match(/rgba?\([^)]*\)/)[0]), px = s.replace(/rgba?\([^)]*\)/, '').match(/-?[\d.]+px/g).map(parseFloat); return lum(c) > 0.6 && (c[3] === undefined || c[3] > 0.2) && (px[2] || 0) <= 1; });
    const board = !!e.closest('.go,.plate,#detail,#now,#back,#bubble,#win .sheet');
    const range = document.createRange(); range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width < 4 || r.height < 6 || r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) continue;
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (hit && !(e === hit || e.contains(hit) || getComputedStyle(e).pointerEvents === 'none')) continue;
      out.push({ t: t.slice(0, 28), x: r.left, y: r.top, w: r.width, h: r.height, px: parseFloat(cs.fontSize), board, filter, hard, end: !!e.closest('#win.result') });
    }
  }
  return out;
}

// in an empty page: compare the two pictures inside each line
async function measure({ a, b, list, k }) {
  const load = async u => { const i = await createImageBitmap(await (await fetch(u)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c; };
  const A = await load(a), B = await load(b), lin = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, Y = (d, i) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]), L = y => y > 0.008856 ? 116 * Math.cbrt(y) - 16 : 903.3 * y;
  return list.map(r => {
    const x = Math.floor(r.x * k), y = Math.floor(r.y * k), w = Math.max(1, Math.floor(r.w * k)), h = Math.max(1, Math.floor(r.h * k)), p = A.getImageData(x, y, w, h).data, q = B.getImageData(x, y, w, h).data;
    const chunks = Math.max(1, Math.round(w / h)), sum = new Array(chunks).fill(0), num = new Array(chunks).fill(0), ratios = [];
    for (let i = 0; i < p.length; i += 4) {
      const c = Math.min(chunks - 1, Math.floor((i / 4 % w) / w * chunks)), yb = Y(q, i); sum[c] += L(yb); num[c]++;
      if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 24) { const ya = Y(p, i); ratios.push((Math.max(ya, yb) + 0.05) / (Math.min(ya, yb) + 0.05)); }
    }
    if (ratios.length < 12) return null;
    ratios.sort((m, n) => m - n); const g = sum.map((s, i) => s / num[i]);
    return { ...r, c: ratios[Math.floor(ratios.length * 0.85)], uneven: Math.max(...g) - Math.min(...g) };
  }).filter(Boolean);
}

(async () => {
  const br = await chromium.launch({ executablePath: !fs.existsSync(chromium.executablePath()) && fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--allow-file-access-from-files'] }), scn = fs.readFileSync(path.join(D, 'src', 'scn.js'), 'utf8'), faults = [], sum = [];
  if (out) fs.mkdirSync(out, { recursive: true });
  await Promise.all(SIZES.map(async ([size, opt]) => {
    const ctx = await br.newContext(opt), lab = await ctx.newPage();
    for (const id of SCENES) {
      const p = await ctx.newPage(); p.on('pageerror', e => faults.push(`${size} ${id} page error ${e.message}`));
      await p.goto('file://' + path.resolve(dir, 'index.html')); await p.waitForSelector('#title:not([hidden]) [data-t]'); await p.evaluate(() => localStorage.clear());
      await p.evaluate(() => { window.__defs = {}; window.GXS = { add: d => { __defs[d.id] = d; }, wait: (f, ms) => new Promise((ok, no) => { const t0 = Date.now(), go = () => f() ? ok() : Date.now() - t0 > ms ? no(new Error('wait')) : setTimeout(go, 20); go(); }) }; });
      await p.addScriptTag({ content: scn }); await p.evaluate(id => __defs[id].setup(), id);
      await p.addStyleTag({ content: '*,*:before,*:after{animation:none!important;transition:none!important}' });
      await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.styleSheets].flatMap(s => [...s.cssRules]).flatMap(r => [...r.cssText.matchAll(/url\("?((?:real\/)?[^")]+\.webp[^")]*)"?\)/g)]).map(m => { const i = new Image(); i.src = m[1]; return i.decode().catch(() => { }); })])); await p.waitForTimeout(250);
      const list = await p.evaluate(lines), shot = async () => 'data:image/png;base64,' + (await p.screenshot()).toString('base64'), a = await shot();
      if (out) fs.writeFileSync(path.join(out, `${size}-${id}.png`), Buffer.from(a.split(',')[1], 'base64'));
      await p.addStyleTag({ content: '*,*:before,*:after{-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}' }); const b = await shot();
      const got = await lab.evaluate(measure, { a, b, list, k: opt.deviceScaleFactor || 1 });
      for (const r of got) {
        const why = [], need = r.board ? 7 : 4.5;
        if (r.c < need) why.push(`contrast ${r.c.toFixed(1)} of ${need}`);
        if (r.uneven >= 15) why.push(`ground differs ${r.uneven.toFixed(0)}`);
        if (r.end && r.px < 17) why.push(`${r.px.toFixed(1)} px`);
        if (r.filter) why.push('filter ' + r.filter);
        if (r.hard) why.push('light edge under dark letters');
        if (why.length) faults.push(`${size} ${id} "${r.t}": ${why.join(', ')}`);
      }
      sum.push(`${size} ${id}: ${got.length} lines, worst contrast ${Math.min(...got.map(r => r.c)).toFixed(1)}, worst ground ${Math.max(...got.map(r => r.uneven)).toFixed(0)}, faulty ${new Set(faults.filter(f => f.startsWith(size + ' ' + id + ' '))).size}`);
      await p.close();
    }
    await ctx.close();
  }));
  await br.close(); sum.sort().forEach(s => console.log(s)); faults.sort().forEach(f => console.log('FAULT ' + f)); console.log(faults.length + ' faults'); process.exit(faults.length ? 1 : 0);
})();
