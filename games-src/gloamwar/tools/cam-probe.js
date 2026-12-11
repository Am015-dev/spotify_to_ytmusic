// Camera probe (CAMERA-REVIEW.md / CAMERA-CHECK.md): plays a chapter at REAL speed (?fx=1) through the real page. Our side is played by
// the hard AI after a 1.2 s "reading" pause (via the page's own apply), the rival by the game. Every engine move is logged with the camera:
// were the actor and its destination inside the visible board, inside the central 70%; how many things moved at once; empty waits;
// rival-turn length; director shots (DIR.log) when the director exists. A frame every 150 ms (jpg) when an out dir is given.
// node tools/cam-probe.js <chapter|quick> [W] [H] [rounds] [outdir]   env: SAT/SAB insets, SEED, MAXMS
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium, webkit, devices } = (() => { try { return require('playwright'); } catch (e) { return require(path.join(__dirname, '..', '..', 'node_modules', 'playwright')); } })();
const which = process.argv[2] || 'c06', W = +(process.argv[3] || 402), H = +(process.argv[4] || 874), ROUNDS = +(process.argv[5] || 3), OUT = process.argv[6];
const SAT = +(process.env.SAT || (W < 700 ? 59 : 0)), SAB = +(process.env.SAB || (W < 700 ? 34 : 0)), SEED = +(process.env.SEED || 7);
const CLOCK = +(process.env.CLOCK || 1), READMS = 1200 / CLOCK;
const url = process.env.URL || 'file://' + path.join(__dirname, '..', 'gloamwar.html');
(async () => {
  const WK = !!process.env.WK;   // WK=1: the real iPhone engine (WebKit, iPhone 15 profile; PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk), W/H ignored
  const b = WK ? await webkit.launch() : await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const c = await b.newContext(WK ? { ...devices['iPhone 15'] } : { viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 700 });
  const p = await c.newPage();
  if (!WK && (SAT || SAB)) { const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: SAT, bottom: SAB, left: 0, right: 0 } }).catch(() => { }); }
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('crash', () => console.error('PAGE CRASH')); p.on('close', () => console.error('PAGE CLOSED'));
  await p.goto(url + '?fx=1' + (CLOCK > 1 ? '&dirclock=' + CLOCK : '')); await p.waitForTimeout(800);
  await p.evaluate(([w, seed]) => {
    try { localStorage.setItem('gw-played', '1'); } catch (e) { }
    const t0 = performance.now(); window.__t0 = t0; const now = () => Math.round(performance.now() - t0);
    window.__cp = { ev: [], frames: [], waits: [] };
    const box = (rid) => { const g = rid && document.getElementById('rg-' + rid); if (!g) return null; const q = g.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, w: Math.round(Math.sqrt(q.width * q.height)) }; };
    const view = () => { const bd = document.getElementById('board').getBoundingClientRect(), top = document.getElementById('t2top'), tr = document.getElementById('t2tray'), say = document.querySelector('.t2say');
      let t = Math.max(bd.top, top ? top.getBoundingClientRect().bottom : 0), bt = Math.min(bd.bottom, innerHeight), l = Math.max(0, bd.left), r = Math.min(innerWidth, bd.right);
      if (tr) { const q = tr.getBoundingClientRect(); if (q.height && q.width) { if (q.top > innerHeight / 2) bt = Math.min(bt, q.top); else if (q.left > innerWidth / 2) r = Math.min(r, q.left); } }
      return { l, t, r, b: bt }; };
    window.__cpView = view;
    __cp.dd = []; let lastS = ''; setInterval(() => { if (!window.DIR || !DIR.dec || !DIR.dec.at) { lastS = ''; return; } const p = DIR.ctr(DIR.dec.at.rid), b = document.getElementById('board'), m = document.getElementById('map'); const sig = [Math.round(p.x), Math.round(p.y), Math.round(MV.k * 1000), Math.round(MV.tx), Math.round(MV.ty), b.clientHeight, m.style.transform.slice(0, 50), getComputedStyle(m).transform.slice(0, 40), document.body.classList.contains('tb3d')].join('|'); if (sig !== lastS) { __cp.dd.push(Math.round(performance.now() - t0) + ' ' + sig); lastS = sig; } }, 20);
    __cp.capBad = []; setInterval(() => { if (!window.DIR || !DIR.cur || !DIR.cur.cap || DIR.cur.replay || !window.G || G.win || document.body.classList.contains('scr-on')) return; const e = document.getElementById('t2say'); const tx = e ? e.textContent.trim() : ''; if (tx !== DIR.cur.cap) __cp.capBad.push({ id: DIR.cur.id, cap: DIR.cur.cap, seen: tx.slice(0, 60) }); }, 25);
    const where = (pt, v) => { if (!pt) return 'none'; const inV = pt.x >= v.l && pt.x <= v.r && pt.y >= v.t && pt.y <= v.b; if (!inV) return 'off'; const mx = (v.r - v.l) * .15, my = (v.b - v.t) * .15; return pt.x >= v.l + mx && pt.x <= v.r - mx && pt.y >= v.t + my && pt.y <= v.b - my ? 'c70' : 'edge'; };
    window.__cpWhere = where; window.__cpBox = box;
    const _pm = window.performMove; window.performMove = function (G, m) {
      const real = G === window.G, s0 = real && sideToAct(G), n0 = real ? G.log.length : 0;
      const r = _pm.apply(this, arguments);
      if (real) {
        const v = view(), ents = G.log.slice(n0), mv = (window.T2 && T2.movesOf) ? T2.movesOf(ents) : [];
        let from = m && (m.from || null), to = m && (m.to || m.rid || m.r || null);
        if (mv.length) { from = mv[mv.length - 1].from; to = mv[mv.length - 1].to; }
        if (m && (m.a === 'cmove' || m.a === 'chide' || m.t === 'cdone') && G.F) to = to || G.F.loc;
        const text = ents.map(e => e.x || e.t || '').filter(Boolean).join(' | ').slice(0, 160);
        const inShot = !!(window.DIR && ((DIR.cur && DIR.inAct) || DIR.mute)), mapCh = ents.some(e => /^(move|battle|capture|recruit|minion|hero|hit|retreat|company)$/.test(e.k));
        __cp.ev.push({ inShot, mapCh, shot: window.DIR && DIR.cur ? DIR.cur.id : 0, t: now(), side: s0, me: s0 === UI.side, m: m && (m.a || m.t), turn: G.turn, from, to, wf: where(box(from), v), wt: where(box(to), v), px: (box(to) || box(from) || {}).w || 0, k: MV.k, tx: Math.round(MV.tx), ty: Math.round(MV.ty), text, cap: (document.querySelector('.t2say') || {}).textContent || '', why: (!inShot && mapCh && s0 !== UI.side) ? 's0=' + s0 + ' ui=' + UI.side + ' now=' + sideToAct(G) + ' m=' + JSON.stringify(m) + ' on=' + (window.DIR && DIR.on()) + ' cur=' + !!(window.DIR && DIR.cur) + ' ' + (new Error().stack || '').split('\n').slice(2, 14).map(x => x.trim().split(' (')[0]).filter(x => x !== 'at apply').join('<') : '' });
      }
      return r;
    };
    if (w === 'quick') startGame({ side: 'D', seed: seed, simple: true, level: 'normal' });
    else { const ch = JSON.parse(JSON.stringify(CAMPAIGN.chapters.filter(x => x.id === w)[0])), feats = CAMPX.featsUpTo(CAMPAIGN, w); startGame({ side: ch.setup.side || 'D', seed: seed, simple: true, mode: 'camp', deal: function (G) { CAMPX.deal(G, ch, {}, null, feats); } }); }
  }, [which, SEED]);
  const shotDir = OUT ? fs.mkdtempSync('/tmp/claude-0/camp-') : null; let fi = 0;
  const tEnd = Date.now() + (+process.env.MAXMS || 300000);
  let myReady = 0, lastTap = 0;
  while (Date.now() < tEnd) {
    const st = await p.evaluate(() => { if (!window.__cpF) { window.__cpF = function () {   // the frame sampler runs IN the page every 150 ms (a protocol round trip per frame stalled WebKit's timers)
      const t = Math.round(performance.now() - __t0);
      if (!window.G) return { t, none: 1 };
      const dlg = !!document.querySelector('#arcev [data-primary], .gxc-btn.go');
      const mine = T2.myTurn() && !SIMPLE.pending && (window.DIR ? !DIR.busy() : true);
      const mapEl = document.getElementById('map'); const camMoving = !!(window.DIR && DIR.camMoving && DIR.camMoving());
      const anim = document.querySelectorAll('#map .walker, #map .fallen, .t2glide').length + (document.getAnimations ? document.getAnimations().filter(x => x.playState === 'running' && x.effect && x.effect.getComputedTiming().iterations !== Infinity && x.effect.target && x.effect.target.closest && x.effect.target.closest('#t2bt, #map, #t2rim')).length : 0);   // finite motion only (dice tumbling, figures walking/toppling, flags); endless pulses do not count
      const busy = !!(window.DIR && DIR.busy()); const bt = (document.getElementById('t2bt') || {}).className || ''; return { t, bt, busy, shot: window.DIR && DIR.cur ? DIR.cur.id : 0, turn: G.turn, win: !!G.win, mine, dlg, pend: SIMPLE.pending || '', zoom: !!document.getElementById('t2zoom'), say: (document.querySelector('.t2say') || {}).textContent || '', anim, nodes: document.getElementsByTagName('*').length, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : 0, k: MV.k, tx: Math.round(MV.tx), ty: Math.round(MV.ty), camMoving };
      }; setInterval(function () { const f = __cpF(); if (!f.none) __cp.frames.push(f); }, 150); } return __cpF();
    });
    if (st.none) { await p.waitForTimeout(150); continue; }
    if (shotDir && st.t > 400) { await p.screenshot({ path: path.join(shotDir, String(++fi).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 55 }); }
    if (st.win || st.turn > ROUNDS) break;
    if (st.dlg) { await p.evaluate(() => { const b = document.querySelector('#arcev [data-primary], .gxc-btn.go'); if (b) b.click(); }); await p.waitForTimeout(150); continue; }
    if (st.zoom) { await p.evaluate(() => { const z = document.querySelector('#t2zoom .zc.play'); if (z) z.click(); else T2.zoomClose(); }); await p.waitForTimeout(150); continue; }
    if (st.busy) { myReady = 0; } else if (st.pend === 'roll' || st.pend === 'round' || st.pend === 'check' || st.pend === 'hunt') {   // a person taps the tray / the battle dice after reading
      if (!myReady) myReady = Date.now();
      if (Date.now() - myReady > READMS) { myReady = 0; await p.evaluate(() => { try { const P = SIMPLE.pending; SIMPLE.act(P === 'roll' ? 'roll' : P === 'check' ? 'next' : 'cont'); } catch (e) { } }); }
    } else if (st.mine) {
      if (!myReady) myReady = Date.now();
      if (Date.now() - myReady > READMS) { myReady = 0; await p.evaluate(() => { try { if (!T2.myTurn() || SIMPLE.pending || (window.DIR && DIR.busy())) return; const m = AI.move(G, 'hard'); if (m) { T2.sel = -1; T2.from = null; SIMPLE.cur = null; apply(m, false); } } catch (e) { console.error(e); } }); }
    } else myReady = 0;
    await p.waitForTimeout(Math.max(10, 150 - 40));
  }
  const data = await p.evaluate(() => ({ ev: __cp.ev, frames: __cp.frames, dir: window.DIR ? DIR.log : null, capBad: __cp.capBad, dd: __cp.dd, me: UI.side }));
  if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(data));   // raw frames + director log, for a closer look
  const UIme = data.me; let res0;
  // ---- analysis
  const ev = data.ev, fr = data.frames, me = ev.length ? null : null;
  const rival = ev.filter(e => !e.me), mine = ev.filter(e => e.me);
  const offR = rival.filter(e => e.wt === 'off' || e.wf === 'off').length, c70R = rival.filter(e => (e.wt === 'c70' || e.wt === 'none') && (e.wf !== 'off')).length;
  // rival stretches: from the first frame where it is not my turn to the next frame where it is
  const stretches = []; let s0 = null;
  fr.forEach(f => { if (!f.mine && !f.win) { if (s0 === null) s0 = f.t; } else if (s0 !== null) { stretches.push(f.t - s0); s0 = null; } });
  // empty waits: not my turn, no engine move, no camera/animation change for > 1.2 s
  const evT = ev.map(e => e.t); let waits = [], lastChange = null;
  fr.forEach((f, i) => { const prev = fr[i - 1]; const moved = !prev || prev.k !== f.k || prev.tx !== f.tx || prev.ty !== f.ty || f.anim || prev.say !== f.say || prev.bt !== f.bt || prev.shot !== f.shot || evT.some(t => t > prev.t && t <= f.t);
    if (f.mine || moved || (!f.busy && /^(hunt|roll|round)$/.test(f.pend))) { if (lastChange !== null && !f.mine) { } lastChange = f.t; } else if (lastChange !== null && f.t - lastChange > 1200) { waits.push(f.t - lastChange); lastChange = f.t; } });
  // simultaneous changes: engine moves less than 500 ms apart
  let burst = 0, maxBurst = 1; for (let i = 1; i < ev.length; i++) { if (ev[i].t - ev[i - 1].t < 500) { burst++; maxBurst = Math.max(maxBurst, burst + 1); } else burst = 0; }
  const camDuringMine = []; fr.forEach((f, i) => { const pr = fr[i - 1]; if (pr && pr.mine && f.mine && (Math.abs(pr.tx - f.tx) > 2 || Math.abs(pr.ty - f.ty) > 2 || Math.abs(pr.k - f.k) > .002)) { const e = ev.filter(x => x.t > pr.t && x.t <= f.t); if (!e.length) camDuringMine.push(f.t); } });
  const D = data.dir || [], shots = D.filter(e => e.ev === 'shot' && !e.skipped && e.side !== 'replay');
  const aBad = shots.filter(e => e.rids && e.rids.length && e.inView && !(e.cut ? e.inView[e.inView.length - 1] === 'c70' || e.inView.indexOf('c70') >= 0 : e.inView.every(w => w === 'c70')));
  const overlap = shots.filter((e, i) => i && shots[i - 1].end && e.t < shots[i - 1].end - 1);
  const rivalOutside = ev.filter(e => !e.me && e.mapCh && !e.inShot);
  const decs = D.filter(e => e.ev === 'decide' && e.t1 != null), decMoved = decs.filter(e => !e.user && (e.at && e.at1 ? (Math.abs(e.at.x - e.at1.x) > 10 || Math.abs(e.at.y - e.at1.y) > 10 || Math.abs(e.at.s - e.at1.s) > 4) : (Math.abs(e.k - e.k1) > .002 || Math.abs(e.tx - e.tx1) > 2 || Math.abs(e.ty - e.ty1) > 2)));
  const capWords = shots.filter(e => !e.cap || e.words < 1 || e.words > 10);
  const st = D.filter(e => e.ev === 'stretch' && e.t1 != null), perSt = {}; shots.forEach(e => { if (e.side !== UIme) perSt[e.stretch] = (perSt[e.stretch] || 0) + 1; });
  res0 = { shots: shots.length, a_offFrame: aBad.length, a_bad: aBad.slice(0, 3).map(e => e.cap + ' ' + e.inView.join('/')), b_overlap: overlap.length, b_rivalMapMovesOutsideShots: rivalOutside.length, b_ex: rivalOutside.slice(0, 2).map(e => e.text.slice(0, 60) + ' [' + e.why + ']'),
    c_decisions: decs.length, c_camMovedInDecision: decMoved.length, c_why: D.filter(e => e.ev === 'camInDecide').slice(0, 3).map(e => e.why), c_ex: decMoved.slice(0, 3).map(e => ({ at: e.at, at1: e.at1, k: [e.k, e.k1], tx: [e.tx, e.tx1], ty: [e.ty, e.ty1], dur: e.t1 - e.t })), d_badCaption: capWords.length, d_captionNotShown: (data.capBad || []).length, d_ex: (data.capBad || []).slice(0, 2),
    e_stretches: st.length, e_avgMs: st.length ? Math.round(st.reduce((a, x) => a + (x.t1 - x.t), 0) / st.length) : 0, e_maxMs: Math.max(0, ...st.map(x => x.t1 - x.t)), e_maxShots: Math.max(0, ...Object.values(perSt)) };
  const res = { ...res0, which, size: W + 'x' + H, ms: fr.length ? fr[fr.length - 1].t : 0, events: ev.length, rivalEvents: rival.length, myEvents: mine.length,
    rivalOffScreen: offR, rivalInC70: c70R, rivalStretches: stretches.length, rivalAvgMs: stretches.length ? Math.round(stretches.reduce((a, x) => a + x, 0) / stretches.length) : 0, rivalMaxMs: Math.max(0, ...stretches),
    regionPxMedian: (a => a.length ? a.sort((x, y) => x - y)[a.length >> 1] : 0)(rival.map(e => e.px).filter(Boolean)), emptyWaits: waits.length, maxEmptyWait: Math.max(0, ...waits), maxBurst, camMovesInMyDecision: camDuringMine.length, errors: errs, result: (fr.length && fr[fr.length - 1].win) ? 'ended turn ' + fr[fr.length - 1].turn : 'stopped turn ' + (fr.length ? fr[fr.length - 1].turn : 0),
    genericSay: [...new Set(fr.filter(f => !f.mine && / is acting$/.test(f.say.trim())).map(f => f.turn + ':' + f.say.trim()))] };   // a rival turn showing only 'X is acting' = nothing to follow
  if (OUT) {
    fs.mkdirSync(OUT, { recursive: true });
    fs.writeFileSync(path.join(shotDir, 'log.json'), JSON.stringify(data));
    const tag = which + '-' + W + 'x' + H;
    // strips: 12 frames per row (1.8 s), 6 rows per sheet, scaled; only sheets around rival moves
    const files = fs.readdirSync(shotDir).filter(f => f.endsWith('.jpg')).sort();
    const per = 72; let sheets = 0;
    for (let i = 0; i < files.length && sheets < +(process.env.SHEETS || 4); i += per) {
      const chunk = files.slice(i, i + per).map(f => path.join(shotDir, f));
      const outF = path.join(OUT, 'strip-' + tag + '-' + String(++sheets).padStart(2, '0') + '.jpg');
      execFileSync('montage', [...chunk, '-tile', '12x', '-geometry', (W < 700 ? '134x291' : '228x128') + '+2+2', '-background', '#111', '-quality', '62', outF]);
    }
    res.sheets = sheets; res.frames = files.length;
  }
  console.log(JSON.stringify(res));
  if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(data));
  await b.close();
})();
