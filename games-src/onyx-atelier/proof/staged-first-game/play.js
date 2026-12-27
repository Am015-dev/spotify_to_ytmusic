// Plays the three stages by real taps on a phone and a laptop: node proof/staged-first-game/play.js [picture dir]
const { chromium } = require(require.resolve('playwright', { paths: [__dirname + '/../../..'] }));
const fs = require('fs'), path = require('path');
const out = process.argv[2] || path.join(require('os').tmpdir(), 'oa-stages'); fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
  let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
  for (const [w, h] of [[402, 724], [1366, 768]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 500 });
    p.on('pageerror', e => fail(w + ' ' + e.message));
    await p.goto('file://' + path.resolve(__dirname, '../../onyx-atelier.html')); await p.waitForTimeout(500);
    await p.evaluate(() => { window.AIDELAY = 0; });
    const label = await p.textContent('[data-t=learn]'); if (!/learn in 3 stages/.test(label)) fail('title: ' + label);
    await p.click('[data-t=learn]');
    let shots = 0, cards = [], notes = [], lines = new Set(), resumed = false, idle = 0, last = '';
    const shot = async n => { await p.screenshot({ path: `${out}/${w}-${String(shots++).padStart(2, '0')}-${n}.png` }); };
    for (let i = 0; i < 700; i++) {
      await p.waitForTimeout(150);
      const s = await p.evaluate(() => { const q = x => document.querySelector(x), t = x => (q(x) || {}).textContent || '';
        const vis = e => e && e.getBoundingClientRect().width && !e.hidden && !e.disabled;
        const card = q('#stcard .stbox'), note = q('#stnote');
        let cover = false; if (note) { const n = note.getBoundingClientRect(); cover = [...document.querySelectorAll('.stlit')].some(e => { const r = e.getBoundingClientRect(); return n.left < r.right && n.right > r.left && n.top < r.bottom && n.bottom > r.top; }); }
        const g = OA_TEST.U.G;
        return { card: card && card.textContent, note: note && note.textContent, cover, line: t('#stline'), step: OTUT.stepNo(), n: g.n, over: !!g.over, turn: g.turn, tut: !!OA_TEST.U.tut, lsn: vis(q('#lsnbtn')) }; });
      if (s.line) lines.add(s.line);
      if (s.note && !notes.includes(s.note)) { notes.push(s.note); await shot('note'); if (s.cover) fail(w + ' note covers its thing: ' + s.note); }
      if (s.card) {
        cards.push(s.card); await shot('card');
        if (s.over) { if (!/Play the full game/.test(s.card)) fail('no end card'); await p.click('#stcard [data-st=go]'); break; }
        await p.click('#stcard [data-st=go]'); continue;
      }
      // once, in stage 2: close the page and come back
      if (!resumed && s.step === 3 && s.turn === 0) { resumed = true; await p.reload(); await p.waitForTimeout(500); await p.evaluate(() => { window.AIDELAY = 0; });
        const l = await p.textContent('[data-t=learn]'); if (!/continue stage 2/.test(l)) fail(w + ' resume label: ' + l); await p.click('[data-t=learn]'); continue; }
      const key = [s.step, s.n, s.turn].join(); idle = key === last ? idle + 1 : 0; last = key;
      if (s.turn !== 0) continue;
      // lessons that only ask to read are passed with the bar button; in the others the ringed thing is tapped
      if (s.lsn && ([0, 3, 8].includes(s.step) || idle > 12)) { if (s.step === 9) { } else { await p.click('#lsnbtn'); idle = 0; continue; } }
      if (s.step === 9) {   // the practice game: play it out with the engine's own moves
        if (!shots || !cards.some(c => /practice-shot/.test(c))) { cards.push('practice-shot'); await shot('practice'); }
        await p.evaluate(() => { const T = OA_TEST, g = T.U.G; if (g.over || g.turn !== 0 || T.U.busy) return; const m = OAI.hint(g)[0] || OE.validMoves(g)[0]; if (m) T.act(m); }); continue;
      }
      const at = await p.evaluate(() => { const t = OTUT.target(), e = t && (document.querySelector(t)); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; });
      if (at) await p.mouse.click(at[0], at[1]);
    }
    const end = await p.evaluate(() => ({ tut: !!OA_TEST.U.tut, line: !!document.querySelector('#stline') }));
    if (end.tut || end.line) fail(w + ' the full game still shows the guide');
    for (const n of [1, 2, 3]) if (![...lines].some(l => l.startsWith('Stage ' + n + ' of 3'))) fail(w + ' stage ' + n + ' never shown');
    if (!cards.some(c => /full game/.test(c))) fail(w + ' never reached the end card');
    if (!resumed) fail(w + ' resume not tried');
    console.log(w, 'cards', cards.length - 1, 'notes', notes.length, 'pictures', shots); await p.close();
  }
  await b.close(); console.log(bad ? bad + ' failures' : 'PASS'); process.exit(bad ? 1 : 0);
})();
