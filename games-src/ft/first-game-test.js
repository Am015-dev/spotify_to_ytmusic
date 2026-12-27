// Plays the first game's four stages by real taps, phone and laptop.   node first-game-test.js [shotDir] [query]   (Q='&look=3d' style query as 2nd argument)
// Fails on: page errors, a stage missing, a taught walk that does not do what it promises, something lying over the pointed-at tile, a goal line cut off, a reload that loses the stage, no result.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), gx = require('../scripts/gx-serve.js');
const DIR = process.argv[2] || '', QUERY = process.argv[3] || '', FILE = path.join(__dirname, 'sands.html');
const SIZES = [{ width: 402, height: 724 }, { width: 1366, height: 768 }];
async function play(br, url, vp) {
  const phone = vp.width < 700, name = vp.width + 'x' + vp.height, bad = [], seen = new Set(), said = [];
  const cx = await br.newContext({ viewport: vp, hasTouch: phone, isMobile: phone }), p = await cx.newPage();
  p.on('pageerror', e => bad.push('error: ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load|net::/.test(m.text())) bad.push('console: ' + m.text()); });
  await p.goto(url + QUERY); await p.waitForSelector('#modal [data-ui=first]');
  const shot = async n => { if (DIR && !seen.has('#' + n)) { seen.add('#' + n); await p.waitForTimeout(250); await p.screenshot({ path: path.join(DIR, `${name}-${String(seen.size).padStart(2, '0')}-${n}.png`) }); } };
  const tap = async sel => { const b = await p.$eval(sel, e => { e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); return phone ? p.touchscreen.tap(b.x, b.y) : p.mouse.click(b.x, b.y); };
  await shot('title'); if (!/First game: learn in 4 stages/.test(await p.textContent('#modal .acts .btn'))) bad.push('the first button is not the first game');
  await p.evaluate(() => { UI.speed = 6; }); await tap('#modal [data-ui=first]');
  let reloaded = false, last = '', same = 0, later = false; const t0 = Date.now();
  while (Date.now() - t0 < 100000) {
    const s = await p.evaluate(() => { const vis = e => e && e.offsetWidth > 0, q = x => [...document.querySelectorAll(x)].filter(vis), h = document.querySelector('.tile.hint'); let cover = '';
      if (h && !UI.modal && me()) { const r = h.getBoundingClientRect(), o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!h.contains(o)) cover = (o && (o.id || o.className)) + ''; }
      const g2 = document.querySelector('#goal'); const p0 = document.querySelector('#tray p');
      return { over: !!G.over, modal: UI.modal, card: G.first && G.first.card, st: G.first && G.first.stage, mine: !!me(), phase: G.phase, step: G.step, moving: !!G.move, drop: UI.dropAt, plan: !!firstPlan(), hint: !!h, cover, cut: g2 && !UI.modal && g2.scrollWidth > g2.clientWidth + 1,
        traycut: p0 && !UI.modal && (document.querySelector('#tray').scrollHeight > document.querySelector('#tray').clientHeight + 2), say: p0 ? p0.innerText.replace(/\s+/g, ' ') : '', sig: G.logN + G.step + UI.modal + UI.dropAt + UI.mk.join() + UI.djp + (G.first ? G.first.card : ''), took: G.first && JSON.stringify(G.first.took) }; });
    if (s.cover) bad.push('over the pointed tile: ' + s.cover); if (s.cut) bad.push('goal line cut, stage ' + s.st); if (s.traycut) bad.push('line cut: ' + s.say);
    if (s.mine && !s.modal && s.say && said[said.length - 1] !== `S${s.st} ${s.say}`) said.push(`S${s.st} ${s.say}`);
    same = s.sig === last ? same + 1 : 0; last = s.sig; if (same > 60) { bad.push('stuck: ' + JSON.stringify(s)); await shot('stuck'); break; }
    if (s.over && s.modal === 'over') { await p.waitForTimeout(400); await shot('result'); break; }
    if (s.modal === 'stage') { const n = `stage${s.st}-${s.card || 'open'}`; await shot(n); seen.add(n); await tap('#modal .btn.go'); continue; }
    if (!s.mine || s.over) { await p.waitForTimeout(120); continue; }
    if (s.st === 2 && !reloaded && s.step === 'move' && s.moving) { reloaded = true; await p.reload(); await p.waitForSelector('#modal [data-ui=continue]'); await shot('back'); await p.evaluate(() => { UI.speed = 6; }); await tap('#modal [data-ui=continue]'); if (await p.evaluate(() => G.first.stage) !== 2) bad.push('reload lost the stage'); continue; }
    if (s.st === 1 && !later) { later = true; await tap(phone ? '#edges [data-sheet=market]' : '#market .good'); await p.waitForTimeout(150); if (!/Stage 3 explains/.test(await p.textContent('#toast'))) bad.push('no word on the market'); await shot('later'); await p.evaluate(() => { document.querySelector('#toast').hidden = true; }); }
    const kind = s.phase === 'bid' ? 'bid' : s.step + (s.moving ? s.drop != null ? '-stay' : '-walk' : '') + (s.plan ? '-taught' : ''); await shot(`s${s.st}-${kind}`);
    const pick = async list => { for (const q of list) { const n = await p.$$eval(q, L => L.map((e, i) => e.offsetWidth > 0 && !e.disabled ? i : -1).filter(i => i >= 0)); if (n.length) { const i = n[Math.floor(Math.random() * n.length)]; await p.$$eval(q, (L, i) => { document.querySelectorAll('[data-tapme]').forEach(e => e.removeAttribute('data-tapme')); L[i].setAttribute('data-tapme', 1); }, i); await tap('[data-tapme]'); return true; } } return false; };
    if (s.phase === 'bid') await pick(['#tray .stone.lit[data-do*=\'"spot":8\'],#tray .stone.lit[data-do*=\'"spot":7\'],#tray .stone.lit[data-do*=\'"spot":6\']', '#tray .stone.lit']);
    else if (s.step === 'move') { if (s.plan && !s.hint && s.drop == null) bad.push('nothing pulses, stage ' + s.st); await pick(['#stay:not([hidden]) .hp.on', '#stay:not([hidden]) .hp', '.tile.hint', '.tile.lit', '#tray [data-ui=hint]', '.tile.soft']); }
    else if (!await pick(['#tray .btn.go', '#djinns .dj.lit .btn.go', '#tray .dj1:not(.on)', '#tray .shop .hp:not(.on)', '.tile.lit', '.cnt.lit', '#tray .btn[data-do]'])) await p.waitForTimeout(100);
    await p.waitForTimeout(60);
  }
  for (const n of [1, 2, 3]) for (const c of ['open', 'done']) if (!seen.has(`stage${n}-${c}`)) bad.push(`stage ${n} ${c}: never seen`); if (!seen.has('stage4-open')) bad.push('stage 4 never seen');
  const end = await p.evaluate(() => G.over ? { round: G.round, trig: G.endTrig, scores: G.over.scores.map(x => P(x.p).nm + ' ' + x.s.total).join(', '), dj: P(0).dj.length, res: P(0).res.length, inv: checkInvariants().filter(x => !/camels/.test(x)).join() } : null); if (!end) bad.push('no result'); else if (end.inv) bad.push(end.inv);
  if (end) { await tap('#modal [data-ui=stfull]'); await p.waitForTimeout(300); if (!await p.evaluate(() => !G.first && P(0).camels === 11 && !UI.modal && document.querySelector('#goal').textContent === '')) bad.push('the full game did not start clean'); await shot('full'); }
  await cx.close(); return { name, bad: [...new Set(bad)], end, said, secs: Math.round((Date.now() - t0) / 1000) };
}
(async () => { const url = await gx.url('sands-of-qamar', { file: FILE }), br = await chromium.launch(); const R = await Promise.all(SIZES.map(v => play(br, url, v))); await br.close();
  for (const r of R) { console.log(`${r.name}: ${r.bad.length ? 'FAIL ' + r.bad.join(' | ') : 'ok'} ${r.secs}s ${JSON.stringify(r.end)}`); if (process.env.SAID) console.log(r.said.join('\n')); }
  process.exit(R.some(r => r.bad.length) ? 1 : 0); })();
