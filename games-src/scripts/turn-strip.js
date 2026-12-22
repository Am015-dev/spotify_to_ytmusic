// Films real turns on the owner's phone size, for a human (or critic) to LOOK at. It never says PASS.
// node scripts/turn-strip.js <url> <outdir> ["Start" "Start turn" "Tap to roll" ...]   (texts to tap, first visible one wins)
// No tap text on screen: plays the first legal move through GXDEV_ACT (needs ?dev=1). STEPS=n for a longer film (default 8).
// Taps, then watches 4 s without touching. Output: strip.png (time and tap under each frame) + the changes nobody tapped for.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [url, out, ...taps] = process.argv.slice(2);
if (!url || !out || !taps.length) { console.error('usage: turn-strip.js <url> <outdir> "tap text" ...'); process.exit(2); }
const W = +process.env.W || 402, H = +process.env.H || 724;   // W=2048 H=1085 = the owner's laptop
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  const p = await b.newPage(W > 700 ? { viewport: { width: W, height: H }, hasTouch: true } : { viewport: { width: W, height: H }, isMobile: true, hasTouch: true });
  await p.goto(url); await p.waitForTimeout(2000);
  const text = () => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim());
  const frames = [], auto = []; let size = 0; const t0 = Date.now(); let last = await text(), stuck = 0;
  const snap = async label => {   // a frame that looks like the one before it is dropped (same label-less moment, JPEG size within 0.7%)
    const t = +((Date.now() - t0) / 1000).toFixed(1), buf = await p.screenshot({ type: 'jpeg', quality: 70 });
    if (!label && Math.abs(buf.length - size) < size * 0.007) return t;
    size = buf.length; frames.push({ label: `${t}s ${label}`, img: buf.toString('base64') }); return t; };
  await snap('open');
  for (let step = 0; step < (+process.env.STEPS || 8) && stuck < 2; step++) {
    let hit = null;
    for (const t of taps) {
      const btn = p.locator('button, [role=button]').filter({ hasText: t }).locator('visible=true').first();   // a real button before a sentence that only mentions it
      const l = await btn.count() ? btn : p.getByText(t, { exact: false }).locator('visible=true').first();
      if (await l.count() && await l.tap({ timeout: 1000 }).then(() => true, () => false)) { hit = t; break; }
    }
    if (!hit && await p.evaluate(() => { try { return !!(window.GXDEV_ACT && GXDEV_ACT('move', { index: 0 })); } catch (e) { return false; } })) hit = '(auto move)';
    stuck = hit ? 0 : stuck + 1;
    let n = 0; const end = Date.now() + 4000;   // steady film: a frame every 0.6 s, whether or not the text changed (dice and pieces move without text)
    while (Date.now() < end) {
      await p.waitForTimeout(600);
      const now = await text(), changed = now !== last;
      if (changed) { last = now; n++; }
      const own = changed && (n > 1 || !hit);
      const s = await snap(own ? 'BY ITSELF' : changed ? `TAP ${hit}` : '');
      if (own) auto.push(`${s}s ${now.slice(0, 140)}`);
    }
  }
  const v = await b.newPage({ viewport: { width: W > 700 ? 2000 : 1240, height: 600 } });
  await v.setContent('<body style="margin:8px;display:flex;flex-wrap:wrap;gap:8px;font:16px sans-serif">' + frames.map(f =>
    `<div style="width:${W > 700 ? 640 : 236}px"><img width=${W > 700 ? 640 : 236} src="data:image/jpeg;base64,${f.img}"><br><b style="color:${/BY ITSELF/.test(f.label) ? '#c00' : '#000'}">${f.label.replace(/</g, '&lt;')}</b></div>`).join(''));
  await v.screenshot({ path: path.join(out, 'strip.png'), fullPage: true });
  console.log(`${frames.length} frames -> ${path.join(out, 'strip.png')}\ntext changes nobody tapped for: ${auto.length}\n` + auto.join('\n'));
  if (stuck >= 2) console.log('STOPPED: no tap text on screen and no legal move; add the next text');
  await b.close();
})();
