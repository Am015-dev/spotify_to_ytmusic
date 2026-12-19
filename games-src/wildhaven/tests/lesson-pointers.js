// Lesson pointers: every step of every lesson must ring a REAL target on screen, with the coach bubble beside it (owner 19 Dec:
// "pointing where? Lessons are meaningless"). Plays each lesson tapping only the ringed target (or Next on a read-only step) at
// 375x553, 390x844, 1280x720 and 2048x1146. FAIL when a step has no target, the target is off screen / under something else,
// the bubble covers it or stands more than 30 px away, the bubble text is more than one sentence, a step never advances, or
// a lesson does not end. A lesson has at most 8 steps.
//   node games-src/wildhaven/tests/lesson-pointers.js [--lessons l1,l4] [--vps 375x553] [--file /abs/wildhaven.html]
const { chromium } = require('playwright'); const gx = require('../../scripts/gx-serve.js'); const path = require('path');
const arg = (k, d) => { const a = process.argv, i = a.indexOf(k); return i > 0 ? a[i + 1] : d; };
const VPS = arg('--vps', '375x553,390x844,1280x720,2048x1146').split(',');
const FILE = arg('--file', path.resolve(__dirname, '../wildhaven.html'));
const MEAS = () => {
  if (!WHL.cur()) return { end: 1 };
  const c = document.querySelector('#wh-coach'), t = document.querySelector('.wh-coach-t'), W = innerWidth, H = innerHeight;
  const R = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; };
  if (!t || c.hidden || getComputedStyle(c).display === 'none') return { step: WHL.step(), miss: 1, busy: !!(WHP.state().ai || document.querySelector('#wh-cheer.wh-cheer-on') || document.querySelector('#wh-finale')) };
  const tr = R(t), cr = R(c), bad = [];
  if (!(tr[2] - tr[0] > 4 && tr[3] - tr[1] > 4)) bad.push('target has no size');
  if (tr[0] < -2 || tr[1] < -2 || tr[2] > W + 2 || tr[3] > H + 2) bad.push('target off screen ' + tr.map(Math.round));
  if (cr[0] < -1 || cr[1] < -1 || cr[2] > W + 1 || cr[3] > H + 1) bad.push('bubble off screen');
  const over = !(cr[2] <= tr[0] || cr[0] >= tr[2] || cr[3] <= tr[1] || cr[1] >= tr[3]); if (over) bad.push('bubble covers target');
  const gap = Math.max(tr[0] - cr[2], cr[0] - tr[2], tr[1] - cr[3], cr[1] - tr[3]); if (gap > 30) bad.push('bubble ' + Math.round(gap) + 'px away');
  const cx = (tr[0] + tr[2]) / 2, cy = (tr[1] + tr[3]) / 2, hit = document.elementFromPoint(Math.min(W - 1, Math.max(0, cx)), Math.min(H - 1, Math.max(0, cy)));
  if (!hit || !(hit === t || t.contains(hit) || hit.contains(t))) bad.push('target covered by ' + (hit ? hit.tagName + '.' + (hit.getAttribute('class') || '').split(' ')[0] : 'nothing'));
  const say = (c.querySelector('.wh-say') || c).textContent.trim();
  if (!say) bad.push('empty text'); if (/[.!?]\s+\S/.test(say)) bad.push('more than one sentence: ' + say);
  const nb = c.querySelector('.wh-cnext'), tg = t.id || t.getAttribute('data-act') || t.getAttribute('data-bld') || t.getAttribute('data-hand') || (t.getAttribute('class') || '').split(' ')[0];
  const tap = nb ? nb : t, q = tap.getBoundingClientRect();
  return { step: WHL.step(), tg, read: !!nb, bad, at: [q.left + q.width / 2, q.top + q.height / 2] };
};
(async () => {
  const url = await gx.url('wildhaven', { file: FILE });
  const fs = require('fs'), exe = fs.existsSync(chromium.executablePath()) ? undefined : '/opt/pw-browsers/chromium';   // the repo's pinned Playwright may not match the installed browser
  const br = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] }); let fails = 0;
  const ids = arg('--lessons', null);
  await Promise.all(VPS.map(async v => {
    const [w, h] = v.split('x').map(Number), p = await br.newPage({ viewport: { width: w, height: h } });
    p.on('pageerror', e => { fails++; console.log('FAIL', v, 'page error', e.message); });
    await p.goto(url.split('?')[0]); await p.waitForTimeout(1200);
    const L = await p.evaluate(() => WHL.lessons.map(l => ({ id: l.id, n: l.steps.length })));
    for (const l of L.filter(x => !ids || ids.split(',').includes(x.id))) {
      const errs = [], trail = []; let last = -1, same = 0, misses = 0, ended = false;
      if (l.n > 8) errs.push(l.n + ' steps (max 8)');
      await p.goto(url.split('?')[0]); await p.waitForTimeout(800);
      await p.evaluate(id => { window.WH_TURBO = 1; document.querySelector('#wh-title').hidden = true; WHL.play(id); }, l.id); await p.waitForTimeout(500);
      for (let k = 0; k < 60; k++) {
        const m = await p.evaluate(MEAS);
        if (m.end) { ended = true; break; }
        if (m.miss) { if (!m.busy && ++misses > 6) { errs.push('step ' + m.step + ': no pointer'); break; } await p.waitForTimeout(400); continue; }
        misses = 0; trail.push('s' + m.step + ':' + m.tg + (m.read ? '(Next)' : ''));
        m.bad.forEach(b => errs.push('step ' + m.step + ' [' + m.tg + ']: ' + b));
        const key = m.step + m.tg; same = key === last ? same + 1 : 0; last = key;
        if (same >= 3) { errs.push('step ' + m.step + ' [' + m.tg + ']: tapping it does not advance'); break; }
        await p.mouse.click(m.at[0], m.at[1]); await p.waitForTimeout(450);
      }
      if (!ended && !errs.length) errs.push('lesson did not end');
      const uniq = [...new Set(errs)]; if (uniq.length) fails++;
      console.log(uniq.length ? 'FAIL' : 'ok  ', v, l.id, trail.join(' > ').slice(0, 300), uniq.length ? '\n     ' + uniq.slice(0, 6).join('\n     ') : '');
    }
    await p.close();
  }));
  await br.close();
  console.log(fails ? fails + ' lesson runs FAIL' : 'lesson pointers: all PASS'); process.exit(fails ? 1 : 0);
})();
