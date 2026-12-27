// Plays the three stages of the first game by real taps, both sizes; fails on a page error, a card over its target, or a stuck game.
//   node play.js   (writes strip-phone.jpg / strip-laptop.jpg frames into ./frames)
const PW = (() => { try { return require('playwright'); } catch (e) { return require('/opt/node-tools/node_modules/playwright'); } })();
const fs = require('fs'), path = require('path');
const URL_ = 'file://' + path.resolve(__dirname, '../../game/lantern-dive.html'), sleep = ms => new Promise(r => setTimeout(r, ms));
const bad = [];
async function run(name, W, H, q) {
  const b = await PW.chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: true }), p = await ctx.newPage();
  p.on('pageerror', e => bad.push(name + ' page error: ' + e.message));
  await p.goto(URL_ + q); await sleep(1200);
  const dir = path.join(__dirname, 'frames'); fs.mkdirSync(dir, { recursive: true });
  const seen = new Set(), shot = async k => { if (seen.has(k)) return; seen.add(k); await sleep(350); await p.screenshot({ path: path.join(dir, name + '-' + String(seen.size).padStart(2, '0') + '-' + k + '.png') }); };
  const tap = async (x, y) => { await p.touchscreen.tap(x, y); await sleep(650); };
  const tapSel = async sel => { const r = await p.evaluate(s => { const e = [...document.querySelectorAll(s)].find(e => e.getBoundingClientRect().width > 4); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel); if (r) await tap(r[0], r[1]); return !!r; };
  await shot('title'); if (!await tapSel('#start [data-lf]')) bad.push(name + ' no first game button');
  await p.evaluate(() => { AIDELAY = 100; });
  let done = false, reloaded = false, last = '', same = 0;
  for (let i = 0; i < 160 && !done; i++) {
    const s = await p.evaluate(() => {
      const box = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left, r.top, r.width, r.height] : null; };
      const card = document.querySelector('#lfcard h2'), rs = document.querySelector('#rstep'), t = window.GXT && GXT.state();
      const o = { lf: UI.lf, card: card && card.textContent, rule: rs && rs.dataset.rule, tut: t && t.active ? { phase: t.phase, id: t.id, shown: t.shown, hole: t.hole, wait: t.wait } : null, bar: (document.querySelector('#lfbar b') || {}).textContent, ph: G && G.phase, barBox: box(document.querySelector('#lfbar')), menu: box(document.querySelector('[data-gx="setd"]')) };
      if (rs) { const h = box(rs.querySelector('.rsh')), c = box(rs.querySelector('.rsb')); o.hole = h; o.over = h[0] < c[0] + c[2] && c[0] < h[0] + h[2] && h[1] < c[1] + c[3] && c[1] < h[1] + h[3]; o.ok = box(rs.querySelector('.rsok')); }
      return o;
    });
    const sig = JSON.stringify([s.card, s.rule, s.tut, s.ph, s.lf]) + (await p.evaluate(() => G ? G.tricks.length + ':' + (G.trick ? G.trick.plays.length : 0) : ''));
    same = sig === last ? same + 1 : 0; last = sig; if (same > 12) { bad.push(name + ' stuck ' + sig); await shot('stuck'); break; }
    if (s.tut && s.tut.shown && !await p.evaluate(() => { const e = document.querySelector('#lfbar button'); if (!e) return false; const r = e.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === e; })) bad.push(name + ' stage line or I know this covered in ' + s.tut.id);
    if (s.lf && !s.bar) bad.push(name + ' no stage line at ' + s.lf);
    if (s.barBox && s.menu && s.barBox[0] + s.barBox[2] > s.menu[0] + 1) bad.push(name + ' stage line over the menu');
    if (s.card) { const k = s.card.replace(/\W+/g, '-'); await shot(k); if (s.card.startsWith('Dive ')) { done = true; break; }
      if (s.card.startsWith('Stage 3 of') && !reloaded) { reloaded = true; await p.reload(); await sleep(1200); await tapSel('#start [data-lf]'); await p.evaluate(() => { AIDELAY = 100; }); if (await p.evaluate(() => UI.lf) !== 3) bad.push(name + ' did not resume stage 3'); continue; }
      await tapSel('#lfcard button'); continue; }
    if (s.rule) { await shot(s.rule); if (s.over) bad.push(name + ' card covers its target: ' + s.rule); await tap(s.ok[0] + s.ok[2] / 2, s.ok[1] + s.ok[3] / 2); continue; }
    if (s.tut) {
      if (s.tut.phase === 'end') { await shot('stage-1-done'); await tapSel('[data-gxt-end="next"]'); continue; }
      if (s.tut.shown && s.tut.hole) { await shot('s1-' + s.tut.id); await tap(s.tut.hole.left + s.tut.hole.width / 2, s.tut.hole.top + s.tut.hole.height / 2); if (s.tut.wait === 'tap' && !s.tut.hole.width) await sleep(200); } else await sleep(400);
      continue;
    }
    await shot('play-' + s.lf + '-' + s.ph);
    const sel = await p.evaluate(() => { const v = viewSeat(); if (v < 0 || UI.busy) return null; const m = LD.moves(G, v);
      if (UI.dlg) return '#dlg button';
      if (G.phase === 'assign') return m.some(x => x.t === 'take') ? '#pool [data-a="pool"]' : null;
      if (G.phase === 'distress' && m.length) return '[data-a="dist"]';
      if (G.phase === 'signal' && m.some(x => x.t === 'nosig')) return '[data-a="nosig"]';
      if (document.querySelector('[data-a="ready"]')) return '[data-a="ready"]';
      const c = m.find(x => x.t === 'play'); if (c) return UI.sel === c.c && document.querySelector('[data-a="playcard"]') ? '[data-a="playcard"]' : '#hand .hc[data-id="' + c.c + '"]';
      return null; });
    if (sel) { if (!await tapSel(sel)) await sleep(300); if (sel.startsWith('#pool')) await tapSel('[data-a="takejob"],[data-a="take"]'); } else { await tapSel('#cap, #felt'); }
  }
  if (!done) bad.push(name + ' did not reach the end');
  await p.evaluate(() => { showStart(); localStorage.clear(); renderStart(); }); await sleep(500); await tapSel('#start [data-lf]'); await tapSel('#lfcard button'); await sleep(900); await tapSel('#lfbar button'); if (await p.evaluate(() => UI.lf) !== 2) bad.push(name + ' I know this did not skip stage 1');
  for (const k of ['lf-four', 'lf-job', 'lf-flare', 'lf-sig']) if (!seen.has(k)) bad.push(name + ' never said: ' + k);
  console.log(name, [...seen].join(' '));
  await b.close();
}
(async () => {
  await run('phone', 402, 724, ''); await run('laptop', 1366, 768, ''); await run('flat', 1366, 768, '?look=flat');
  console.log(bad.length ? bad.join('\n') : 'OK'); process.exit(bad.length ? 1 : 0);
})();
