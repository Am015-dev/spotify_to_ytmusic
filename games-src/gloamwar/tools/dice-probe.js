// Dice pacing probe at REAL speed (no ?fast): plays as SIDE like a person (taps the lit primary after READ ms, never Skip) and,
// for the first action roll, hunt roll, battle and rival battle, records a frame every 150 ms for STRIPMS and the phase times:
// tumble (moment start -> dice settled), hold (settled -> dice gone / Continue lit), auto-clear (dice leave with no tap), and how
// many dice + other changes (engine moves, dock line swaps) the player must absorb while the dice are on screen.
// node tools/dice-probe.js [W] [H] [D|G] [outdir]  -> JSON on stdout, strips in outdir/strip-<kind>-WxH.jpg
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process'), { chromium } = require('playwright');
const W = +(process.argv[2] || 402), H = +(process.argv[3] || 874), SIDE = process.argv[4] || 'D', OUT = process.argv[5], READ = +(process.env.READ || 1200), STRIPMS = 7000;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700 })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, '..', 'gloamwar.html')); await p.waitForTimeout(800);
  await p.evaluate(s => {
    localStorage.setItem('gw-played', '1'); if (window.__speed) localStorage.setItem('gw-speed', window.__speed);
    const t0 = performance.now(), T = () => Math.round(performance.now() - t0); window.__T = T; window.__dp = { ch: [], dock: [] };
    const _pm = window.performMove; window.performMove = function (G, m) { const real = G === window.G, s0 = real && sideToAct(G), r = _pm.apply(this, arguments); if (real) __dp.ch.push({ t: T(), s: s0, m: m && (m.a || m.t) }); return r; };
    let lq = ''; setInterval(() => { const q = ((document.querySelector('#sdock .sq') || {}).textContent || ''); if (q !== lq) { lq = q; __dp.dock.push({ t: T(), q }); } }, 30);
    UI.side = s; startGame({ side: s, level: 'easy', seed: +(window.__seed || 7) });
  }, SIDE);
  // a "moment": what dice are on screen right now (tray, hunt scene, battle scene) and whether they have settled
  const look = () => p.evaluate(() => {
    const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.05; };
    const tr = document.getElementById('dtray'), sc = document.getElementById('sscene');
    const inTray = vis(tr) && tr.classList.contains('on') && !tr.classList.contains('out');
    const sceneOn = sc && sc.classList.contains('on'), hunt = sceneOn && !!sc.querySelector('.shunt'), bat = sceneOn && !hunt && !!sc.querySelector('.sdr .d3');
    const kind = bat ? (SIMPLE.sb && SIMPLE.sb.as !== UI.side ? 'rivalbattle' : 'battle') : hunt ? 'hunt' : inTray ? 'act' : null;
    const L = window.DICE && DICE.last, pr = [...document.querySelectorAll('[data-primary]')].find(vis);
    return { kind, t: __T(), dice: document.querySelectorAll(kind === 'act' ? '#dtray .d3' : '#sscene .d3').length, settled: !!(L && L.settled), key: L ? L.t0 : 0,
      prim: pr ? (pr.getAttribute('data-act') || 'o') + ':' + pr.textContent.trim().slice(0, 24) : null, q: ((document.querySelector('#sdock .sq') || {}).textContent || '').slice(0, 30),
      turn: G ? G.turn : 0, win: !!(G && G.win), n: __dp.ch.length, nd: __dp.dock.length };
  });
  const want = ['act', 'hunt', 'battle', 'rivalbattle'], done = {}, res = { size: W + 'x' + H, side: SIDE, moments: {}, errors: errs };
  let cur = null, frames = [], last = 0, visT = 0, shotDir = OUT ? fs.mkdtempSync('/tmp/claude-0/dp-') : null, fi = 0;
  const tEnd = Date.now() + (+process.env.MAXMS || 420000);
  while (Date.now() < tEnd && want.some(k => !done[k])) {
    const st = await look();
    if (st.win) break;
    if (!cur && st.kind && !done[st.kind]) { cur = { kind: st.kind, t0: st.t, n0: st.n, nd0: st.nd, dice: st.dice, settledAt: null, goneAt: null, primAt: null, tapAt: null, frames: [] }; }
    if (cur) {
      if (st.settled && cur.settledAt == null && st.t > cur.t0) cur.settledAt = st.t;
      if (st.prim && cur.primAt == null && cur.settledAt != null) cur.primAt = st.t;
      cur.dice = Math.max(cur.dice, st.dice);
      if (shotDir && Date.now() - last >= 150 && st.t - cur.t0 < STRIPMS) { last = Date.now(); const f = path.join(shotDir, String(fi++).padStart(4, '0') + '.jpg'); await p.screenshot({ path: f, type: 'jpeg', quality: 50 }); cur.frames.push({ f, t: st.t - cur.t0, q: st.q }); }
      if (st.kind !== cur.kind || st.t - cur.t0 > 30000) {   // the dice left the screen
        cur.goneAt = st.t; const r = { dice: cur.dice, tumbleMs: cur.settledAt != null ? cur.settledAt - cur.t0 : null, holdMs: cur.settledAt != null ? cur.goneAt - cur.settledAt : null,
          autoClear: cur.tapAt == null, changesWhileShown: st.n - cur.n0, dockSwapsWhileShown: st.nd - cur.nd0, totalMs: cur.goneAt - cur.t0 };
        res.moments[cur.kind] = r; done[cur.kind] = 1;
        if (OUT && cur.frames.length) {
          fs.mkdirSync(OUT, { recursive: true });
          const py = `import sys,json\nfrom PIL import Image,ImageDraw\nfr=json.load(open(sys.argv[1]));out=sys.argv[2];C=8;tw=200\nim0=Image.open(fr[0]['f']);th=int(im0.height*tw/im0.width)\nsh=Image.new('RGB',(C*tw,((len(fr)+C-1)//C)*(th+18)),'white');d=ImageDraw.Draw(sh)\nfor i,f in enumerate(fr):\n  im=Image.open(f['f']).resize((tw,th));x=(i%C)*tw;y=(i//C)*(th+18);sh.paste(im,(x,y));d.text((x+3,y+th+2),'%.2fs %s'%(f['t']/1000,f['q'][:22]),fill='black')\nsh.save(out,quality=60)\n`;
          const pf = path.join(shotDir, 's.py'), jf = path.join(shotDir, 'f.json'); fs.writeFileSync(pf, py); fs.writeFileSync(jf, JSON.stringify(cur.frames.slice(0, 48)));
          execFileSync('python3', [pf, jf, path.join(OUT, 'strip-' + cur.kind + '-' + W + 'x' + H + '.jpg')]);
        }
        cur = null; continue;
      }
    }
    if (st.prim && !/^skip|^bskip/.test(st.prim)) {
      if (!visT || visT.k !== st.prim) visT = { k: st.prim, t: Date.now() };
      else if (Date.now() - visT.t >= READ) {
        const bh = await p.evaluateHandle(() => [...document.querySelectorAll('[data-primary]')].find(e => { const r = e.getBoundingClientRect(); if (!r.width) return false; const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && (t === e || e.contains(t)); }) || null);
        const bb = bh.asElement(), box = bb && await bb.boundingBox().catch(() => null);
        if (box) { await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2); if (cur && cur.tapAt == null) cur.tapAt = st.t; }
        visT = 0;
      }
    } else visT = 0;
    await p.waitForTimeout(shotDir ? 30 : 50);
  }
  if (shotDir) fs.rmSync(shotDir, { recursive: true, force: true });
  res.missing = want.filter(k => !done[k]);
  console.log(JSON.stringify(res)); await b.close();
})();
