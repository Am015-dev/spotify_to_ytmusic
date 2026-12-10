// VIDEO CHECK (owner: "animals never shake or leave their cells, smooth deliberate motion, one thing at a time").
// Plays whole quick games through the page at NORMAL speed with motion on (you = Normal AI policy vs Juniper), records a real video
// of every run, and checks EVERY animation frame (requestAnimationFrame sampler inside the page, rival turns included):
//   contain : every visible animal token lies inside its cell's box (0.75 px tolerance)
//   shake   : an animal's centre, measured from its cell's centre, never jumps > 1 px between two frames, and while it sits in its
//             cell its centre never wanders more than 1.5 px in total (the 0.6 s settle after it appears is excluded)
//   overlap : no two (round) animal tokens on one plan overlap; a walker (new animal walking in from the gate) stays inside the box of the plan it walks into
//   groups  : most finite animations running at once (reported; "one thing at a time")
//   PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk node tests/video-check.js --webkit [--runs 3] [--out dir]     (iPhone 15 profile)
//   node tests/video-check.js --pc [--runs 3] [--out dir]                                            (Chromium 1366x768)
// --out: run videos (<tag>-r<n>.webm) + contact sheets (<tag>-r<n>-sheet.jpg, 1 frame / 4 s) via ffmpeg.
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..', '..', '..');
const { chromium, webkit, devices } = require(path.join(ROOT, 'games-src', 'node_modules', 'playwright'));
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const WK = a.includes('--webkit'), RUNS = +arg('--runs', 3), OUT = arg('--out', ''), SEED0 = +arg('--seed', 101), MAXT = +arg('--turns', 999);
const file = path.join(ROOT, 'games-src', 'wildhaven', 'wildhaven.html');
const tag = WK ? 'wk' : 'pc';
let fails = 0; const bad = m => { fails++; console.log('FAIL ' + m); };

// page side: a rAF sampler that keeps counts and the first few offenders in window.__vc
const SAMPLER = () => {
  const V = window.__vc = { frames: 0, contain: 0, jump: 0, wander: 0, overlap: 0, walkOut: 0, maxGroups: 0, grp: {}, ex: [], seen: {} };
  const note = (k, m) => { V[k]++; if (V.ex.length < 12) V.ex.push(k + ': ' + m); };
  const r1 = v => v.toFixed(1);
  const tick = () => {
    V.frames++;
    const now = performance.now();
    const live = {};
    document.querySelectorAll('#wht .wh-mapsvg').forEach((svg, si) => {
      const boxes = [];
      svg.querySelectorAll('.wh-acell').forEach(c => {
        const an = c.querySelector('.wh-animal'), k = c.getAttribute('data-cell'); if (!an || !k) return;
        if (an.classList.contains('wht-walkhide') || +getComputedStyle(an).opacity < 0.05) return;
        const cell = svg.querySelector('.wh-hex[data-cell="' + k + '"] .wh-ground'); if (!cell) return;
        const A = an.getBoundingClientRect(), C = cell.getBoundingClientRect(); if (A.width < 1 || C.width < 1) return;
        const id = an.getAttribute('data-an'), key = si + ':' + id + '@' + k;
        if (A.left < C.left - .75 || A.right > C.right + .75 || A.top < C.top - .75 || A.bottom > C.bottom + .75) note('contain', `${key} animal ${r1(A.left)},${r1(A.top)},${r1(A.right)},${r1(A.bottom)} cell ${r1(C.left)},${r1(C.top)},${r1(C.right)},${r1(C.bottom)}`);
        // offset from the cell centre in cell units (camera/zoom-proof), compared in px at the current cell size
        const ox = ((A.left + A.right) - (C.left + C.right)) / 2 / C.width, oy = ((A.top + A.bottom) - (C.top + C.bottom)) / 2 / C.height;
        let s = V.seen[key]; live[key] = 1;
        if (!s) s = V.seen[key] = { t0: now, ox, oy, mnx: ox, mxx: ox, mny: oy, mxy: oy };
        else {
          const dx = (ox - s.ox) * C.width, dy = (oy - s.oy) * C.height;
          if (Math.hypot(dx, dy) > 1) note('jump', `${key} jumped ${r1(dx)},${r1(dy)} px in one frame`);
          s.ox = ox; s.oy = oy;
          if (now - s.t0 > 600) {
            s.mnx = Math.min(s.mnx, ox); s.mxx = Math.max(s.mxx, ox); s.mny = Math.min(s.mny, oy); s.mxy = Math.max(s.mxy, oy);
            const wx = (s.mxx - s.mnx) * C.width, wy = (s.mxy - s.mny) * C.height;
            if ((wx > 1.5 || wy > 1.5) && !s.flag) { s.flag = 1; note('wander', `${key} wandered ${r1(wx)} x ${r1(wy)} px inside its cell`); }
          } else { s.mnx = s.mxx = ox; s.mny = s.mxy = oy; }
        }
        const ring = an.querySelector('.wh-abody circle'); boxes.push([key, ring ? ring.getBoundingClientRect() : A]);   // the medallion itself (the box also holds its ground shadow)
      });
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        // animal tokens are round medallions: two overlap when their circles do (the corners of their boxes may touch across hex rows)
        const P = boxes[i][1], Q = boxes[j][1], d = Math.hypot((P.left + P.right - Q.left - Q.right) / 2, (P.top + P.bottom - Q.top - Q.bottom) / 2), o = (P.width + Q.width) / 4 + (P.height + Q.height) / 4 - d;
        if (o > .5) note('overlap', `${boxes[i][0]} and ${boxes[j][0]} overlap by ${r1(o)} px`);
      }
    });
    Object.keys(V.seen).forEach(k => { if (!live[k]) delete V.seen[k]; });   // a token that left (re-render, moved) starts fresh
    document.querySelectorAll('.wht-walker').forEach(w => {   // the walker stays on the plan it walks into (that plan's svg box)
      const W = w.getBoundingClientRect(), id = w.getAttribute('data-walk'), tk = document.querySelector('#wht .wht-center .wh-animal[data-an="' + id + '"]'), svg = tk && tk.ownerSVGElement;
      if (!svg || W.width < 1) return; const H = svg.getBoundingClientRect();
      if (!(W.left >= H.left - 1 && W.right <= H.right + 1 && W.top >= H.top - 1 && W.bottom <= H.bottom + 1)) note('walkOut', `walker ${id} at ${r1(W.left)},${r1(W.top)},${r1(W.right)},${r1(W.bottom)} outside its plan ${r1(H.left)},${r1(H.top)},${r1(H.right)},${r1(H.bottom)}`);
    });
    if (V.frames % 3 === 0) {   // moving groups: a row of siblings sliding together is ONE group; glows/fades are not motion
      const g = new Set(), mv = new Set();
      document.getAnimations().forEach(an => {
        const t = an.effect && an.effect.getTiming && an.effect.getTiming(); if (an.playState !== 'running' || !t || t.iterations === Infinity) return;
        if ((an.currentTime || 0) < (t.delay || 0)) return;   // still waiting its turn
        const el = an.effect.target; if (!el || !el.closest || !el.closest('#wht') || el.classList.contains('wh-sweep')) return;   // the break light only fades
        const nm = an.animationName || (an.transitionProperty ? 'tr-' + an.transitionProperty : 'waapi');
        if (/^tr-(filter|opacity|box-shadow|background|color|width|stroke)|whtGold|whtSpot|whtPulse|Glow/i.test(nm)) return;
        const pn = el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('wht-slot') ? el.parentNode.parentNode : el.parentNode;
        const par = pn && pn.getAttribute ? String(pn.getAttribute('class') || pn.tagName).split(' ')[0] : '';
        g.add(nm + ':' + String(el.getAttribute('class') || el.tagName).split(' ')[0] + '<' + par); const pen = el.closest('[data-bld]'); mv.add(nm.startsWith('tr-') ? 'row<' + par : el.ownerSVGElement ? 'plan<' + (pen ? pen.getAttribute('data-bld') : par) : nm + '<' + par);
      });
      if (mv.size > 1) { const n = [...g].sort().join(' + '); V.grp[n] = (V.grp[n] || 0) + 1; }
      V.maxGroups = Math.max(V.maxGroups, mv.size);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

(async () => {
  const b = WK ? await webkit.launch() : await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const tot = { frames: 0, contain: 0, jump: 0, wander: 0, overlap: 0, walkOut: 0, maxGroups: 0 };
  for (let run = 0; run < RUNS; run++) {
    const base = WK ? { ...devices['iPhone 15'] } : { viewport: { width: 1366, height: 768 } };
    if (OUT) { fs.mkdirSync(OUT, { recursive: true }); base.recordVideo = { dir: OUT, size: WK ? { width: 393, height: 852 } : { width: 1366, height: 768 } }; }
    const ctx = await b.newContext(base);
    const pg = await ctx.newPage(), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.route('http://wh.test/**', r => { const u = new URL(r.request().url()); const f = u.pathname === '/' ? file : path.join(ROOT, 'games', 'wildhaven', u.pathname);
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: f.endsWith('.webp') ? 'image/webp' : 'text/html' }); });
    await pg.addInitScript(() => { try { localStorage.clear(); localStorage.setItem('wh-speed', 'normal'); localStorage.setItem('wh-fx', '1'); localStorage.setItem('wh-mute', '1'); } catch (e) { } });
    await pg.goto('http://wh.test/?fx=1'); await pg.waitForTimeout(800);
    const seed = SEED0 + run * 17;
    await pg.evaluate(seed => { try { GX.close(); } catch (e) { } document.querySelector('#wh-title').hidden = true;
      WHP.load(WH.newGame({ players: 2, seed, seats: [{ ai: null, name: 'You' }, { ai: 'normal', name: 'Juniper' }] }), {}); }, seed);
    await pg.waitForTimeout(600);
    await pg.evaluate(`(${SAMPLER})()`);
    let turns = 0, lastTurn = -1, stall = 0;
    for (let step = 0; step < 6000; step++) {
      const st = await pg.evaluate(() => { try { GX.close(); } catch (e) { } const bk = document.querySelector('#wh-brkgo'); if (bk) bk.click(); const G = WHP.game(); if (!G) return { none: 1 }; if (G.over) return { over: 1 }; const t = G.pend[G.pend.length - 1]; return { mine: t && !G.seats[t.seat].ai && !WHP.state().ai, k: t && t.k, turn: G.turn }; });
      if (st.none) { bad(`run ${run}: no game on the table`); break; }
      if (st.over) break;
      if (!st.mine) { await pg.waitForTimeout(60); if (++stall > 1500) { bad(`run ${run}: rival turn stalled`); break; } continue; }
      stall = 0;
      if (st.k === 'turn' && st.turn !== lastTurn) { lastTurn = st.turn; turns++; if (turns > MAXT) break; await pg.waitForTimeout(700); }   // a human pause: idle frames are checked too
      await pg.evaluate(() => { const G = WHP.game(); WHP.act(WHAI.choose(G, 'normal')); });
      await pg.waitForTimeout(250);
    }
    await pg.waitForTimeout(2500);
    const V = await pg.evaluate(() => { const v = Object.assign({}, window.__vc); delete v.seen; return v; });
    const end = await pg.evaluate(() => { const G = WHP.game(); return { over: G.over, sc: G.pl.map((p, i) => WH.vp(G, i)) }; });
    console.log(`${tag} run ${run} (seed ${seed}): ${end.over ? 'finished' : 'stopped'} after ${turns} of your turns, score ${end.sc.join(' - ')}; ${V.frames} frames: contain ${V.contain}, jump ${V.jump}, wander ${V.wander}, overlap ${V.overlap}, walker out ${V.walkOut}; moving groups at once ${V.maxGroups}`);
    V.ex.slice(0, 6).forEach(e => console.log('   ' + e)); if (Object.keys(V.grp).length) console.log('   at once: ' + JSON.stringify(V.grp));
    for (const k of Object.keys(tot)) tot[k] = k === 'maxGroups' ? Math.max(tot[k], V[k]) : tot[k] + V[k];
    if (V.contain + V.jump + V.wander + V.overlap + V.walkOut) bad(`run ${run}: motion violations`);
    if (errs.length) bad('page errors: ' + [...new Set(errs)].slice(0, 3).join(' | '));
    const vid = pg.video(); await ctx.close();
    if (OUT && vid) {
      const dst = path.join(OUT, `${tag}-r${run}.webm`); try { fs.renameSync(await vid.path(), dst); } catch (e) { }
      try { execSync(`ffmpeg -loglevel error -y -i ${dst} -vf "fps=1/4,scale=${WK ? 196 : 455}:-1,tile=${WK ? 10 : 5}x${WK ? 4 : 6}" -frames:v 1 -q:v 4 ${path.join(OUT, `${tag}-r${run}-sheet.jpg`)}`); } catch (e) { console.log('   (no contact sheet: ' + String(e.message).slice(0, 80) + ')'); }
    }
  }
  console.log(`${tag} TOTAL ${tot.frames} frames: contain ${tot.contain}, jump ${tot.jump}, wander ${tot.wander}, overlap ${tot.overlap}, walker out ${tot.walkOut}; moving groups at once ${tot.maxGroups}. ` + (fails ? `VIDEO-CHECK FAIL (${fails})` : 'VIDEO-CHECK PASS'));
  await b.close(); process.exit(fails ? 1 : 0);
})();
