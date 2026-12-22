// Films real turns on the owner's phone size, for a human (or critic) to LOOK at. It never says PASS.
// node scripts/turn-strip.js <url> <outdir> ["Start" "Start turn" "Tap to roll" ...]   (texts to tap, first visible one wins)
// Taps, then watches 5 s without touching. Output: strip.png (time and tap under each frame) + the changes nobody tapped for.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [url, out, ...taps] = process.argv.slice(2);
if (!url || !out || !taps.length) { console.error('usage: turn-strip.js <url> <outdir> "tap text" ...'); process.exit(2); }
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  const p = await b.newPage({ viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true });
  await p.goto(url); await p.waitForTimeout(2000);
  const text = () => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').trim());
  const frames = [], auto = []; const t0 = Date.now(); let last = await text(), stuck = 0;
  const snap = async label => { const s = ((Date.now() - t0) / 1000).toFixed(1); frames.push({ label: `${s}s ${label}`, img: (await p.screenshot({ type: 'jpeg', quality: 70 })).toString('base64') }); return +s; };
  await snap('open');
  for (let step = 0; step < 6 && stuck < 2; step++) {
    let hit = null;
    for (const t of taps) {
      const l = p.getByText(t, { exact: false }).locator('visible=true').first();
      if (await l.count() && await l.tap({ timeout: 1000 }).then(() => true, () => false)) { hit = t; break; }
    }
    stuck = hit ? 0 : stuck + 1;
    let n = 0; const end = Date.now() + 5000;   // steady film: a frame every 0.6 s, whether or not the text changed (dice and pieces move without text)
    while (Date.now() < end) {
      await p.waitForTimeout(600);
      const now = await text(), changed = now !== last;
      if (changed) { last = now; n++; }
      const own = changed && (n > 1 || !hit);
      const s = await snap(own ? 'BY ITSELF' : changed ? `TAP ${hit}` : '');
      if (own) auto.push(`${s}s ${now.slice(0, 140)}`);
    }
  }
  const v = await b.newPage({ viewport: { width: 1240, height: 600 } });
  await v.setContent('<body style="margin:8px;display:flex;flex-wrap:wrap;gap:8px;font:16px sans-serif">' + frames.map(f =>
    `<div style="width:236px"><img width=236 src="data:image/jpeg;base64,${f.img}"><br><b style="color:${/BY ITSELF/.test(f.label) ? '#c00' : '#000'}">${f.label.replace(/</g, '&lt;')}</b></div>`).join(''));
  await v.screenshot({ path: path.join(out, 'strip.png'), fullPage: true });
  console.log(`${frames.length} frames -> ${path.join(out, 'strip.png')}\ntext changes nobody tapped for: ${auto.length}\n` + auto.join('\n'));
  if (stuck >= 2) console.log('STOPPED: none of the tap texts is on screen any more; add the next one');
  await b.close();
})();
