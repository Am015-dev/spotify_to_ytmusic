// Art wiring check (page side): open scenes of a built game and assert every picture stays inside its slot.
// Run by art-wiring-check.py (which drops odd-sized dummies for every slot, ingests and builds in a temp worktree), or by hand:
//   PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk NODE_PATH=$(npm root -g) node games-src/scripts/art-wiring.js <slug> --base http://localhost:8790 --out /tmp/aw [--scn a,b] [--tag after]
// WebKit (setup: see webkit-shot.js) = iPhone 15 Safari engine; Chromium = phone 393x852 and PC 1366x768.
// Fails on: <img> stretched (object-fit fill with another aspect), <img> outside its parent box with no clipping ancestor,
// svg <image> with preserveAspectRatio none, a background-size of 100% 100% on a picture, page wider than the screen, page errors.
const { webkit, chromium, devices } = require('playwright'); const fs = require('fs');
const a = process.argv.slice(2), slug = a[0], arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const BASE = arg('--base', 'http://localhost:8790'), OUT = arg('--out', '/tmp/aw'), TAG = arg('--tag', 'after'); fs.mkdirSync(OUT, { recursive: true });
const SCN = { gloamwar: ['menu', 'gw-table', 'gw-battle', 'gw-card', 'story-scene', 'gw-story-beat', 'gw-opening', 'gw-result'],
  wildhaven: ['menu', 'wh-board', 'wh-zoom', 'wh-penzoom', 'wh-build', 'wh-animal', 'wh-act', 'wh-draw', 'wh-jstart', 'wh-result', 'story-scene'],
  wickdeep: ['menu', 'wd-board', 'wd-zoom', 'wd-card', 'wd-town', 'wd-story-map', 'wd-result', 'wd-jend-win1', 'wd-jend-lose'] };
const scns = arg('--scn', '') ? arg('--scn').split(',') : SCN[slug];
function probe() {
  const W = innerWidth, H = innerHeight, bad = [], src = s => String(s || '').slice(0, 60);
  const sw = document.documentElement.scrollWidth; if (sw > W + 2) bad.push({ t: 'page-wider-than-screen', sw, W });
  const shown = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 2 && r.height > 2 && cs.visibility !== 'hidden' && cs.display !== 'none' && r.bottom > 0 && r.right > 0 && r.top < H && r.left < W; };
  const clipped = el => { for (let p = el.parentElement, n = 0; p && n < 8; p = p.parentElement, n++) { const cs = getComputedStyle(p); if (/hidden|clip|auto|scroll/.test(cs.overflow + cs.overflowX + cs.overflowY) || cs.clipPath !== 'none') return true; } return false; };
  let imgs = 0, bgs = 0, svgs = 0;
  document.querySelectorAll('img').forEach(im => {
    if (!im.naturalWidth || !shown(im)) return; imgs++;
    const r = im.getBoundingClientRect(), cs = getComputedStyle(im), nr = im.naturalWidth / im.naturalHeight, br = r.width / r.height;
    if (cs.objectFit === 'fill' && Math.abs(Math.log(nr / br)) > 0.05) bad.push({ t: 'stretched-img', cls: im.className, src: src(im.getAttribute('src')), nat: im.naturalWidth + 'x' + im.naturalHeight, box: Math.round(r.width) + 'x' + Math.round(r.height) });
    const p = im.parentElement.getBoundingClientRect();
    if ((r.left < p.left - 2 || r.top < p.top - 2 || r.right > p.right + 2 || r.bottom > p.bottom + 2) && !clipped(im)) bad.push({ t: 'img-outside-slot', cls: im.className, parent: im.parentElement.className, box: [r.left, r.top, r.right, r.bottom].map(Math.round), slot: [p.left, p.top, p.right, p.bottom].map(Math.round) });
  });
  document.querySelectorAll('image').forEach(im => { const r = im.getBoundingClientRect(); if (r.width < 2 || r.bottom < 0 || r.top > H) return; svgs++; if (im.getAttribute('preserveAspectRatio') === 'none') bad.push({ t: 'stretched-svg-image', href: src(im.getAttribute('href')) }); });
  document.querySelectorAll('body *').forEach(el => {
    const cs = getComputedStyle(el); if (cs.backgroundImage.indexOf('url(') < 0 || !shown(el)) return; bgs++;
    if (/(^|,)\s*100% 100%/.test(cs.backgroundSize) && cs.backgroundImage.indexOf('gradient') < 0) bad.push({ t: 'stretched-background', cls: String(el.className).slice(0, 40), size: cs.backgroundSize });
  });
  return { imgs, bgs, svgs, bad };
}
(async () => {
  const wk = await webkit.launch(), cb = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const views = [['webkit-iphone', wk, { ...devices['iPhone 15'] }], ['chromium-phone', cb, { viewport: { width: 393, height: 852 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }],
    ['chromium-pc', cb, { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 }]];
  const res = [];
  for (const [vn, br, opt] of views) {
    const ctx = await br.newContext(opt);
    for (const s of scns) {
      const p = await ctx.newPage(), errs = [];
      p.on('pageerror', e => errs.push(String(e.message).slice(0, 160)));
      try { await p.goto(`${BASE}/${slug}/?fx=1&scn=${s}&x=${Date.now()}`, { waitUntil: 'load', timeout: 30000 }); await p.waitForTimeout(3500); } catch (e) { errs.push('load: ' + e.message.slice(0, 100)); }
      let r = { imgs: 0, bgs: 0, svgs: 0, bad: [] }; try { r = await p.evaluate(probe); } catch (e) { errs.push('probe: ' + e.message.slice(0, 100)); }
      const shot = `${OUT}/${slug}-${s}-${vn}-${TAG}.png`; try { await p.screenshot({ path: shot }); } catch (e) { }
      res.push({ slug, view: vn, scn: s, ...r, errors: errs, shot, pass: !r.bad.length && !errs.length });
      console.log(`${!r.bad.length && !errs.length ? 'PASS' : 'FAIL'} ${slug} ${vn} ${s}: img ${r.imgs} bg ${r.bgs} svg ${r.svgs}` + (r.bad.length ? ' | ' + JSON.stringify(r.bad.slice(0, 3)) : '') + (errs.length ? ' | errors ' + JSON.stringify(errs.slice(0, 2)) : ''));
      await p.close();
    }
    await ctx.close();
  }
  fs.writeFileSync(`${OUT}/${slug}-${TAG}.json`, JSON.stringify(res, null, 1));
  await wk.close(); await cb.close();
  process.exit(res.every(r => r.pass) ? 0 : 1);
})();
