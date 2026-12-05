// Pacing probe: plays a quick game through the real page at REAL speed (no ?fast=1), like a person: waits until a lit
// primary has been visible for READ ms, then taps it (never "Skip"). Records every state change (engine move) with its time,
// every player tap, banner show/hide times, and a frame every 250 ms for frame strips.
// node tools/pace-probe.js [W] [H] [turns] [outdir]  -> JSON summary on stdout, frames as jpg strips in outdir (if given)
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const W = +(process.argv[2] || 402), H = +(process.argv[3] || 874), TURNS = +(process.argv[4] || 3), OUT = process.argv[5], READ = +(process.env.READ || 1200);
const url = process.env.URL || 'file://' + path.join(__dirname, '..', 'gloamwar.html');
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url + (process.env.Q || '')); await p.waitForTimeout(800);
  await p.evaluate(() => {
    try { localStorage.setItem('gw-played', '1'); } catch (e) { }
    window.__pl = { ch: [], taps: [], ban: [] }; const t0 = performance.now(); window.__t0 = t0;
    const _pm = window.performMove; window.performMove = function (G, m) { const real = G === window.G, s0 = real && sideToAct(G), r = _pm.apply(this, arguments); if (real) __pl.ch.push({ t: Math.round(performance.now() - t0), s: s0, m: m && (m.a || m.t), turn: G.turn }); return r; };
    document.addEventListener('pointerdown', e => { const b = e.target.closest('button,[role=radio]'); __pl.taps.push({ t: Math.round(performance.now() - t0), what: b ? (b.textContent || '').trim().slice(0, 40) : '-' }); }, true);
    UI.side = 'D'; startGame({ side: 'D', level: 'easy', seed: 7 });
  });
  const frames = []; let fi = 0, last = 0, shown = null, visT = 0;
  const shotDir = OUT ? fs.mkdtempSync('/tmp/claude-0/pace-') : null;
  const tEnd = Date.now() + (+process.env.MAXMS || 240000);
  while (Date.now() < tEnd) {
    const st = await p.evaluate(() => {
      const vis = e => { const r = e.getBoundingClientRect(); return r.width && r.height && r.top < innerHeight && r.bottom > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      const pr = [...document.querySelectorAll('[data-primary]')].filter(vis)[0];
      const ban = document.querySelector('.pbeat.on, .capban.on, .gwban.on');
      return { turn: G ? G.turn : 0, win: !!(G && G.win), prim: pr ? (pr.getAttribute('data-act') || 'o') + ':' + pr.textContent.trim().slice(0, 30) : null, ban: ban ? ban.textContent.trim().slice(0, 60) : null, q: ((document.querySelector('#sdock .sq') || {}).textContent || '').slice(0, 60), t: Math.round(performance.now() - __t0) };
    });
    if (st.ban !== (shown && shown.x)) { if (shown) shown.end = st.t; shown = st.ban ? { x: st.ban, t: st.t } : null; if (shown) await p.evaluate(s => __pl.ban.push(s), shown); }
    if (shotDir && Date.now() - last >= 250) { last = Date.now(); const f = path.join(shotDir, String(fi++).padStart(4, '0') + '.jpg'); await p.screenshot({ path: f, type: 'jpeg', quality: 50 }); frames.push({ f, t: st.t, q: st.q }); }
    if (st.win || st.turn > TURNS) break;
    if (st.prim && !/^skip/.test(st.prim)) {
      if (!visT || visT.k !== st.prim) visT = { k: st.prim, t: Date.now() };
      else if (Date.now() - visT.t >= READ) {
        const bh = await p.evaluateHandle(() => [...document.querySelectorAll('[data-primary]')].find(e => { const r = e.getBoundingClientRect(); if (!r.width) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === e || e.contains(t)); }) || null);
        const bb = bh.asElement(), box = bb && await bb.boundingBox().catch(() => null);
        if (box) await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
        visT = 0;
      }
    } else visT = 0;
    await p.waitForTimeout(shotDir ? 40 : 60);
  }
  const pl = await p.evaluate(() => __pl);
  // state changes between two player taps; gaps between consecutive changes
  const taps = pl.taps.map(x => x.t), runs = [], gaps = [];
  let i = 0; for (let k = 0; k <= taps.length; k++) { const lo = k ? taps[k - 1] : 0, hi = k < taps.length ? taps[k] : Infinity; let n = 0; while (i < pl.ch.length && pl.ch[i].t < hi) { if (pl.ch[i].t >= lo) n++; i++; } runs.push(n); }
  for (let k = 1; k < pl.ch.length; k++) gaps.push(pl.ch[k].t - pl.ch[k - 1].t);
  const bans = pl.ban.filter(x => x.end).map(x => x.end - x.t);
  const sum = { size: W + 'x' + H, ms: pl.ch.length ? pl.ch[pl.ch.length - 1].t : 0, changes: pl.ch.length, taps: taps.length, maxChangesBetweenTaps: Math.max(0, ...runs), runs, gapsUnder600: gaps.filter(g => g < 600).length, medianGap: gaps.sort((a, b) => a - b)[gaps.length >> 1] || 0, banners: bans.length, minBanner: bans.length ? Math.min(...bans) : null, errors: errs };
  if (OUT && frames.length) {   // frame strips: 8 columns x up to 6 rows per sheet, time stamp under each frame
    fs.mkdirSync(OUT, { recursive: true });
    const py = `import sys,json\nfrom PIL import Image,ImageDraw\nfr=json.load(open(sys.argv[1]));out=sys.argv[2];C=8;R=6;tw=200\nfor s in range(0,len(fr),C*R):\n  ch=fr[s:s+C*R];im0=Image.open(ch[0]['f']);th=int(im0.height*tw/im0.width)\n  sh=Image.new('RGB',(C*tw,((len(ch)+C-1)//C)*(th+18)),'white');d=ImageDraw.Draw(sh)\n  for i,f in enumerate(ch):\n    im=Image.open(f['f']).resize((tw,th));x=(i%C)*tw;y=(i//C)*(th+18);sh.paste(im,(x,y));d.text((x+3,y+th+2),'%.2fs %s'%(f['t']/1000,f['q'][:22]),fill='black')\n  sh.save('%s-%02d.jpg'%(out,s//(C*R)),quality=60)\n`;
    const pf = path.join(shotDir, 's.py'), jf = path.join(shotDir, 'f.json'); fs.writeFileSync(pf, py); fs.writeFileSync(jf, JSON.stringify(frames));
    execFileSync('python3', [pf, jf, path.join(OUT, 'strip-' + W + 'x' + H)]); sum.strips = Math.ceil(frames.length / 48);
    fs.rmSync(shotDir, { recursive: true, force: true });
  }
  if (process.env.LOG) fs.writeFileSync(process.env.LOG, JSON.stringify(pl, null, 1));
  console.log(JSON.stringify(sum));
  await b.close();
})();
