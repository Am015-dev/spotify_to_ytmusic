// The first game in four stages (src/stages.js), played with real taps to the last card: the lit thing if one is lit, else a random legal choice.
// Checks: no page error, all 4 opening and 3 closing cards, the stage in the plate on every turn, no line over 12 words, nothing over the lit thing, the
// tile count (checkInvariants), Undo, closing and coming back at the same stage, the full game after it. The forbidden tap and the later-stage tap are answered.
//   cd games-src/carc/game/src && python3 build.py && node ../stages-test.js [402x724,1366x768] [query]      SHOTS=dir: pictures
const PW = require(process.env.PW || 'playwright'), path = require('path'), gx = require('../../scripts/gx-serve.js');
const sleep = ms => new Promise(r => setTimeout(r, ms)), SIZES = (process.argv[2] || '402x724,1366x768').split(',').map(s => s.split('x').map(Number)), Q = process.argv[3] || '', SPEED = +(process.env.SPEED || 4), SEED = +(process.env.SEED || 1);
let bad = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a); };
(async () => {
  let U = await gx.url('rampart-and-vine', { file: path.join(__dirname, 'rampart.html') }); if (Q) U += (U.includes('?') ? '&' : '?') + Q;
  const b = await PW.chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  for (const [W, H] of SIZES) {
    const tag = W + 'x' + H + (Q ? ' ' + Q : ''), ph = W < 700, ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: ph, hasTouch: ph, deviceScaleFactor: ph ? 2 : 1 }), p = await ctx.newPage(), errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load|WebGL|GPU/.test(m.text())) errs.push(m.text()); });
    let rs = SEED * 7919 + W, shots = 0; const rnd = n => (rs = (rs * 1103515245 + 12345) % 2147483648, Math.floor(rs / 65536) % n);
    const at = f => p.evaluate(f), shot = async n => { if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, W + '-' + String(++shots).padStart(2, '0') + '-' + n + '.png') }); };
    const tap = async (sel, i) => { const r = await p.evaluate(([s, i]) => { const e = [...document.querySelectorAll(s)].filter(q => { const r = q.getBoundingClientRect(); return r.width > 3 && getComputedStyle(q).visibility !== 'hidden'; })[i || 0]; if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, t = document.elementFromPoint(x, y);
        return { x, y, hit: !!t && (e.contains(t) || t.contains(e)), over: t && (t.id || t.className.baseVal || t.className) }; }, [sel, i]);
      if (!r) return false; if (!r.hit) fail(tag, 'covered:', sel, 'by', r.over); if (ph) await p.touchscreen.tap(r.x, r.y); else await p.mouse.click(r.x, r.y); await sleep(260); return true; };
    await p.goto(U); await sleep(2500); await at(() => { localStorage.clear(); showStart(); }); await sleep(300); await shot('title');
    const first = await at(() => document.querySelector('#modal .btn').textContent); if (first !== 'First game: learn in 4 stages') fail(tag, 'first button:', first);
    await tap('[data-a=first]'); await at(s => { UI.speed = s; }, SPEED); await p.evaluate(s => { UI.speed = s; }, SPEED);
    const cards = [], lines = new Set(); let undone = 0, back = 0, asked = 0, ended = false, last = '', still = 0; const t0 = Date.now();
    while (Date.now() - t0 < 600000) {
      const s = await at(() => ({ card: (document.querySelector('#modal .stagec h2') || {}).textContent, my: !!G && !G.over && myTurn() && !UI.tw, step: G && G.step, turn: G && G.turn, ins: (document.querySelector('#status .ins') || {}).textContent, stg: (document.querySelector('#status .stg b') || {}).textContent, lit: !!document.querySelector('.hintspot'), inv: G ? checkInvariants() : [], s: UI.stg && UI.stg.s, sel: !!UI.sel, over: !!(G && G.over), soft: document.querySelectorAll('.fglow.soft').length }));
      if (s.inv.length) { fail(tag, 'invariants', s.inv.join('; ')); break; }
      if (s.card) { await sleep(250); await shot('card'); cards.push(s.card); const small = await at(() => { const c = document.querySelector('#modal .card'), r = c.getBoundingClientRect(); return r.top < 0 || r.bottom > innerHeight + 1 || c.scrollHeight > c.clientHeight + 2; }); if (small) fail(tag, 'card does not fit:', s.card);
        if (s.over) { ended = true; break; }
        if (/^Stage 3 of/.test(s.card) && !back) { back = 1; await p.reload(); await sleep(2500); await p.evaluate(v => { UI.speed = v; }, SPEED); await shot('resume-title'); const t = await at(() => document.querySelector('#modal .btn').textContent); if (!/go on with stage 3 of 4/.test(t)) fail(tag, 'resume button', t); await tap('[data-a=first]'); await sleep(400); const c = await at(() => (document.querySelector('#modal .stagec h2') || {}).textContent); if (c !== s.card) fail(tag, 'came back to', c); }
        await tap('#modal [data-fg="0"]'); await sleep(500); continue; }
      if (!s.my) { if (!s.over && s.turn > 1 && s.stg == null && s.ins) fail(tag, 'no stage on the rival’s turn'); await sleep(120); continue; }
      await sleep(350); const now = s.turn + s.step + s.sel + s.ins; still = now === last ? still + 1 : 0; last = now; if (still > 12) { fail(tag, 'stuck at', now); await shot('stuck'); break; }
      if (!s.stg) fail(tag, 'no stage in the plate'); if (s.ins && !lines.has(s.ins)) { lines.add(s.ins); await shot('line'); }
      const wide = await at(() => { const h = document.querySelector('.hintspot'), st = document.querySelector('#status'); if (!h) return ''; const a = h.getBoundingClientRect(), b = st.getBoundingClientRect(); return a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2 ? 'plate over ' + (h.id || h.className) : ''; }); if (wide) fail(tag, wide);
      if (s.step === 'fig' && !undone && s.s === 1) { undone = 1; if (!await tap('#hundo')) fail(tag, 'no Undo'); await sleep(500); const o = await at(() => [G.turn, G.step, UI.stg.n]); if (o[0] !== s.turn || o[1] !== 'place') fail(tag, 'undo went to', o); continue; }
      if (s.lit) { await tap('.hintspot'); continue; }
      if (s.step === 'place') { if (s.sel) { await tap('#hplace'); continue; } const n = await at(() => [...document.querySelectorAll('#world .glow')].filter(e => getComputedStyle(e).visibility !== 'hidden').length); if (!n || rnd(4) === 0) { await tap('#hturn'); continue; } await tap('#world .glow', rnd(n)); continue; }
      if (s.soft && !asked) { asked = 1; await tap('.fglow.soft'); const t = await at(() => [G.step, document.querySelector('#status .ins').textContent]); await shot('later'); if (t[0] !== 'fig' || !/Stage \d explains/.test(t[1])) fail(tag, 'later-stage touch', t); continue; }
      const f = await at(() => document.querySelectorAll('#ov .fglow:not(.soft)').length); if (f && rnd(3)) { await tap('#ov .fglow:not(.soft)', rnd(f)); continue; } await tap('#hskip');
    }
    for (const l of lines) if (l.split(/\s+/).length > 12 && !/Tap again|Place here|No followers|Edges/.test(l)) fail(tag, 'long line:', l);
    if (!ended) fail(tag, 'no last card'); if (cards.filter(c => / of 4:/.test(c)).length < 4 || cards.filter(c => /done$/.test(c)).length !== 3) fail(tag, 'cards:', cards.join(' | '));
    if (ended) { console.log(tag, 'result', cards[cards.length - 1], '| minutes at speed', SPEED + ':', ((Date.now() - t0) / 60000).toFixed(1)); await tap('#modal [data-fg="0"]'); await sleep(900); await shot('full-game'); const g = await at(() => [!!UI.stg, G.order.length, G.total, localStorage.getItem('rv_first4')]); if (g[0] || g[1] > 2 || g[2] !== 72 || g[3]) fail(tag, 'full game', g); }
    if (errs.length) fail(tag, 'page errors', [...new Set(errs)].slice(0, 3).join(' | ')); if (process.env.LINES) console.log([...lines].join('\n')); await ctx.close();
  }
  if (!Q) {   // "I know this" three times: the tiles of the skipped stages leave the bag, the game goes on
    const p = await b.newPage({ viewport: { width: 402, height: 724 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(U); await sleep(2000);
    await p.click('[data-a=first]'); for (let i = 2; i < 5; i++) { await sleep(400); await p.click('#modal [data-fg="1"]'); await sleep(400); const s = await p.evaluate(() => [UI.stg.s, tilesLeft(), checkInvariants().join(), legalPlacements(G.cur.t).length > 0]); if (s[0] !== i || s[1] !== 8 * (5 - i) - 1 || s[2] || !s[3]) fail('skip to', i, s); }
    await p.click('#modal [data-fg="0"]'); await sleep(500); if (!await p.evaluate(() => myTurn('place') && document.querySelectorAll('#world .glow').length)) fail('no move after skipping'); if (errs.length) fail('skip errors', errs[0]);
  }
  await b.close(); console.log(bad ? bad + ' FAILED' : 'stages: all passed'); process.exit(bad ? 1 : 0);
})();
