// Lesson pointers: every step of every lesson must ring a REAL target on screen that MATCHES the instruction, with the coach bubble
// beside it (owner 19 Dec: "tap the size 2 pen" glowed on another tile; the pointer vanished on the rival's turn). Plays each lesson in
// real time (rival turns included) tapping only the ringed target (or Next on a read-only step; the rival's card gets the tap it asks for: 'Tap to go on').
// FAIL when: the ringed element does not match the words (size N, the action named, a space for "space", the track for "track", the
// card / choice named); nothing is pointed at for more than 1.2 s and no "<rival>'s turn" label shows; the target is off screen or
// covered (elementFromPoint); the bubble covers it or stands > 30 px away; more than one sentence; a step never advances; a lesson
// does not end. Also measures the smallest coach/target text and the title screen's content fill (gate-wide method, >= 60%).
//   node games-src/wildhaven/tests/lesson-pointers.js [--lessons l1,l4] [--vps 375x553] [--turbo] [--file /abs/wildhaven.html]
const { chromium } = require('playwright'); const gx = require('../../scripts/gx-serve.js'); const path = require('path');
const arg = (k, d) => { const a = process.argv, i = a.indexOf(k); return i > 0 ? a[i + 1] : d; };
const VPS = arg('--vps', '375x553,390x844,1280x800,2048x1146').split(','), TURBO = process.argv.includes('--turbo');
const FILE = arg('--file', path.resolve(__dirname, '../wildhaven.html'));
const MEAS = () => {
  if (!WHL.cur()) return { end: 1 };
  const c = document.querySelector('#wh-coach'), t = document.querySelector('.wh-coach-t'), W = innerWidth, H = innerHeight;
  const pill = document.querySelector('#wht-turnpill'), pillOn = !!(pill && pill.getBoundingClientRect().height > 4 && /'s turn/.test(pill.textContent));
  const over = !!(document.querySelector('#wh-finale') || document.body.classList.contains('gxse-open') || WHL.cur().done(WHP.game()));
  const go = document.querySelector('.gxse-go'); if (go && go.getBoundingClientRect().width && document.body.classList.contains('gxse-open')) { go.click(); return { step: WHL.step(), miss: 1, ok: true }; }   // the lesson's start card: press Play
  if (!t || c.hidden || getComputedStyle(c).display === 'none') return { step: WHL.step(), miss: 1, ok: pillOn || over };
  const R = e => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; };
  const tr = R(t), cr = R(c), bad = [];
  if (!(tr[2] - tr[0] > 4 && tr[3] - tr[1] > 4)) bad.push('target has no size');
  if (tr[0] < -2 || tr[1] < -2 || tr[2] > W + 2 || tr[3] > H + 2) bad.push('target off screen ' + tr.map(Math.round));
  if (cr[0] < -1 || cr[1] < -1 || cr[2] > W + 1 || cr[3] > H + 1) bad.push('bubble off screen');
  if (!(cr[2] <= tr[0] || cr[0] >= tr[2] || cr[3] <= tr[1] || cr[1] >= tr[3])) bad.push('bubble covers target');
  const gap = Math.max(tr[0] - cr[2], cr[0] - tr[2], tr[1] - cr[3], cr[1] - tr[3]); if (gap > 30) bad.push('bubble ' + Math.round(gap) + 'px away');
  const cx = (tr[0] + tr[2]) / 2, cy = (tr[1] + tr[3]) / 2, hit = document.elementFromPoint(Math.min(W - 1, Math.max(0, cx)), Math.min(H - 1, Math.max(0, cy)));
  if (!hit || !(hit === t || t.contains(hit) || hit.contains(t))) bad.push('target covered by ' + (hit ? hit.tagName + '.' + (hit.getAttribute('class') || '').split(' ')[0] : 'nothing'));
  const say = (c.querySelector('.wh-say') || c).textContent.trim(), S = say.toLowerCase();
  if (!say) bad.push('empty text'); if (/[.!?]\s+\S/.test(say)) bad.push('more than one sentence: ' + say);
  // does the ringed element match the words?
  const cls = t.getAttribute('class') || '', act = t.getAttribute('data-act'), txt = (t.textContent || '').replace(/\s+/g, ' ').trim();
  const L = [t.id, act, t.getAttribute('data-bld'), t.getAttribute('data-hand'), t.getAttribute('aria-label'), txt].filter(Boolean).join(' | ').toLowerCase();
  const ACT = { build: 'build', animals: 'animals', cards: 'cards', association: 'assoc', sponsors: 'sponsors' };
  const named = (S.match(/\b(build|animals|cards|association|sponsors)\b/) || [])[1];
  let why = null;
  if (/turnpill/.test(cls)) { if (!/'s turn/.test(txt)) why = 'rival label without a name'; else if (!/rival/.test(S)) why = 'bubble on the rival label does not speak of the rival'; }
  else if (/to confirm/.test(S)) { const w = (S.match(/tap (.+?) to confirm/) || [])[1]; if (!w || L.indexOf(w) < 0) why = 'confirm button "' + txt + '"'; }
  else if (/\bsize (\d)\b/.test(S) && /wht-tile/.test(cls)) { const n = S.match(/\bsize (\d)\b/)[1]; if (L.indexOf('size ' + n) < 0) why = 'says size ' + n + ', ring on ' + txt; }
  else if (/wht-act/.test(cls)) { if (!named) why = 'ring on ' + act + ' but no action named'; else if (ACT[named] !== act) why = 'says ' + named + ', ring on ' + act; }
  else if (/wh-hex/.test(cls) || t.closest('.wh-hex')) { if (!/space|pen|enclosure|badge/.test(S)) why = 'ring on a map space, words name none'; }
  else if (/strack/.test(cls) || t.hasAttribute('data-trk')) { if (!/track|appeal|conservation/.test(S)) why = 'ring on a track, words name none'; }
  else if (/wht-pile/.test(cls)) { if (!/draw|deck/.test(S)) why = 'ring on the deck, words say no draw'; }
  else if (/wht-card/.test(cls)) { const nm = (t.getAttribute('aria-label') || txt).toLowerCase(); if (!/card|animal|sponsor|discard|pick/.test(S) && S.indexOf(nm) < 0) why = 'ring on card ' + nm + ', words name no card'; }
  else if (/wht-tok|wh-choice/.test(cls)) { const ws = ((t.firstChild && t.firstChild.textContent) || txt).toLowerCase().match(/[a-z]{4,}/g) || []; if (!ws.some(w => S.indexOf(w) >= 0)) why = 'ring on choice "' + txt.slice(0, 40) + '", words name none of it'; }
  else if (/wh-cnext/.test(cls)) why = null; else why = 'no rule for ring on ' + cls.split(' ')[0];
  if (why) bad.push('MISMATCH: ' + why + ' (says: ' + say + ')');
  const fz = [c, t].concat([].slice.call(t.querySelectorAll('*'))).filter(e => e.childNodes && [].some.call(e.childNodes, n => n.nodeType === 3 && n.nodeValue.trim()) && e.getBoundingClientRect().width > 0).map(e => parseFloat(getComputedStyle(e).fontSize));
  const nb = c.querySelector('.wh-cnext'), wait = /turnpill/.test(cls), tap = nb ? nb : t, q = tap.getBoundingClientRect();
  const small = [c, t].concat([].slice.call(t.querySelectorAll('*'))).filter(e => [].some.call(e.childNodes, n => n.nodeType === 3 && n.nodeValue.trim()) && e.getBoundingClientRect().width > 0 && parseFloat(getComputedStyle(e).fontSize) < (W >= 1024 ? 16 : 13)).map(e => (e.getAttribute('class') || e.tagName).split(' ')[0] + ':' + getComputedStyle(e).fontSize);
  if (small.length) bad.push('small text ' + small.slice(0, 3).join(','));
  return { step: WHL.step(), tg: act || t.getAttribute('data-bld') || t.id || cls.split(' ')[0], read: !!nb, wait, bad, minFont: Math.min.apply(null, fz.concat([99])), at: [q.left + q.width / 2, q.top + q.height / 2] };
};
// title screen content fill, the gate-wide way: text, controls, media and opaque panels on a 64x36 grid; full-screen backdrops excluded
const TITLE = () => {
  const W = innerWidth, H = innerHeight, GX = 64, GY = 36, g = new Uint8Array(GX * GY), cw = W / GX, ch = H / GY;
  const mark = (l, t, r, b) => { for (let y = Math.max(0, Math.floor(t / ch)); y < Math.min(GY, Math.ceil(b / ch)); y++) for (let x = Math.max(0, Math.floor(l / cw)); x < Math.min(GX, Math.ceil(r / cw)); x++) g[y * GX + x] = 1; };
  const T = document.querySelector('#wh-title'); let minF = 99;
  for (const e of T.querySelectorAll('*')) {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e); if (r.width < 4 || r.height < 4 || cs.visibility === 'hidden' || cs.display === 'none') continue;
    if (r.width >= W * 0.95 && r.height >= H * 0.9) continue;
    const bg = (cs.backgroundColor.match(/[\d.]+/g) || []).map(Number), opaque = bg.length >= 3 && (bg[3] === undefined || bg[3] > 0.5);
    if (/^(IMG|svg|BUTTON)$/.test(e.tagName) || opaque) mark(r.left, r.top, r.right, r.bottom);
    if ([].some.call(e.childNodes, n => n.nodeType === 3 && n.nodeValue.trim())) { mark(r.left, r.top, r.right, r.bottom); minF = Math.min(minF, parseFloat(cs.fontSize)); }
  }
  const gear = document.querySelector('#wh-gear');
  return { fill: g.reduce((a, v) => a + v, 0) / (GX * GY), minF, gearLabel: gear ? gear.textContent.trim() : '' };
};
(async () => {
  const url = (await gx.url('wildhaven', { file: FILE })).split('?')[0];
  const fs = require('fs'), exe = fs.existsSync(chromium.executablePath()) ? undefined : '/opt/pw-browsers/chromium';
  const br = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] }); let fails = 0; const sum = {};
  const ids = arg('--lessons', null);
  await Promise.all(VPS.map(async v => {
    const [w, h] = v.split('x').map(Number), p = await br.newPage({ viewport: { width: w, height: h } });
    const S = sum[v] = { match: 0, steps: 0, gaps: 0, covered: 0, minFont: 99, title: null };
    p.on('pageerror', e => { fails++; console.log('FAIL', v, 'page error', e.message); });
    await p.goto(url); await p.waitForTimeout(1500);
    S.title = await p.evaluate(TITLE);
    const tf = Math.round(S.title.fill * 100), tmin = w >= 1024 ? 16 : 13;
    if (tf < 60 || S.title.minF < tmin || S.title.gearLabel !== 'Settings') { fails++; console.log('FAIL', v, 'title: fill ' + tf + '% (min 60), min font ' + S.title.minF + ' (min ' + tmin + '), gear "' + S.title.gearLabel + '"'); }
    const L = await p.evaluate(() => WHL.lessons.map(l => ({ id: l.id, n: l.steps.length })));
    for (const l of L.filter(x => !ids || ids.split(',').includes(x.id))) {
      const errs = [], trail = []; let last = '', same = 0, missT = 0, ended = false;
      if (l.n > 8) errs.push(l.n + ' steps (max 8)');
      await p.goto(url); await p.waitForTimeout(800);
      await p.evaluate(([id, tb]) => { if (tb) window.WH_TURBO = 1; document.querySelector('#wh-title').hidden = true; WHL.play(id); }, [l.id, TURBO]); await p.waitForTimeout(TURBO ? 500 : 4800);
      for (let k = 0; k < 140; k++) {
        const m = await p.evaluate(MEAS);
        if (m.end) { ended = true; break; }
        if (m.miss) { if (m.ok) { missT = 0; await p.evaluate(() => { const e = document.querySelector('#wht-turnpill'); if (e && WHP.state().aiTap) e.click(); }); }   // the rival's step waits for a tap (playbook 4.5)
          else if ((missT += 300) > 1200) { errs.push('step ' + m.step + ': nothing pointed at and no rival-turn label for > 1.2 s'); S.gaps++; missT = -1e9; } await p.waitForTimeout(300); continue; }
        missT = 0; S.steps++; S.minFont = Math.min(S.minFont, m.minFont);
        if (!m.bad.some(b => /^MISMATCH/.test(b))) S.match++;
        if (m.bad.some(b => /covered/.test(b))) S.covered++;
        m.bad.forEach(b => errs.push('step ' + m.step + ' [' + m.tg + ']: ' + b));
        const key = m.step + m.tg; if (key !== last) trail.push('s' + m.step + ':' + m.tg + (m.read ? '(Next)' : m.wait ? '(rival)' : ''));
        if (m.wait) { last = key; await p.waitForTimeout(300); continue; }
        same = key === last ? same + 1 : 0; last = key;
        if (same >= 4) { errs.push('step ' + m.step + ' [' + m.tg + ']: tapping it does not advance'); break; }
        await p.mouse.click(m.at[0], m.at[1]); await p.waitForTimeout(TURBO ? 450 : 900);
      }
      if (!ended && !errs.length) errs.push('lesson did not end');
      const uniq = [...new Set(errs)]; if (uniq.length) fails++;
      console.log(uniq.length ? 'FAIL' : 'ok  ', v, l.id, trail.join(' > ').slice(0, 260), uniq.length ? '\n     ' + uniq.slice(0, 6).join('\n     ') : '');
    }
    await p.close();
  }));
  await br.close();
  for (const v of VPS) { const s = sum[v]; if (!s) continue; const fmin = +v.split('x')[0] >= 1024 ? 16 : 13;
    console.log('SUMMARY ' + v + ': pointer matches words ' + s.match + '/' + s.steps + ' ' + (s.match === s.steps ? 'PASS' : 'FAIL') + '; nothing-pointed gaps ' + s.gaps + '; covered targets ' + s.covered + ' ' + (s.covered ? 'FAIL' : 'PASS') +
      '; min coach/target font ' + s.minFont + 'px ' + (s.minFont >= fmin ? 'PASS' : 'FAIL') + '; title fill ' + Math.round(s.title.fill * 100) + '% ' + (s.title.fill >= 0.6 ? 'PASS' : 'FAIL') + ', title min font ' + s.title.minF + 'px'); }
  console.log(fails ? fails + ' runs FAIL' : 'lesson pointers: all PASS'); process.exit(fails ? 1 : 0);
})();
