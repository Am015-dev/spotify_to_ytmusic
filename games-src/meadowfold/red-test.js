// A lone red says that it pays 0: on its hex before the drop and under Buildings on the end table. A placed token leaves the others where they were.   node red-test.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined }), bad = [], ok = (v, m) => { console.log((v ? 'PASS ' : 'FAIL ') + m); if (!v) bad.push(m); };
  for (const [w, h] of [[402, 724], [1366, 768]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => ok(false, 'page error ' + e.message)); await p.goto('file://' + path.join(__dirname, 'meadowfold.html') + '?look=flat'); await p.waitForFunction('window.E && window.GX && window.LAND3D === undefined');
    const r = await p.evaluate(async () => { UI.mode = 'quick'; ANIM = false; newGame({ np: 2, humans: 1, ai: 'easy', seed: 8 }); const s = G.seats[0]; s.board['2,2'] = ['mount']; G.central[0] = ['build', 'build', 'field']; act({ t: 'take', i: 0 });
      const at = () => [...document.querySelectorAll('#central .htok[data-t],#undoB')].map(e => Math.round(e.getBoundingClientRect().top) + ',' + Math.round(e.getBoundingClientRect().left)), nil = document.querySelectorAll('#map .gain.nil').length, free = E.empties(s), line = document.getElementById('line').textContent, a = at();
      act({ t: 'place', h: 0, k: '0,0' }); const after = at(), low = scoresHTML(); s.board['2,2'].push('build'); return { nil, free, line, a, after, low, stacked: scoresHTML() }; });
    ok(r.nil === r.free, w + ': a 0 on every empty hex (' + r.nil + ' of ' + r.free + ')'); ok(/0 until stacked/.test(r.line), w + ': the line says it'); ok(/never stacked/.test(r.low) && /too few colours/.test(r.stacked), w + ': the end table gives the reason');
    ok(JSON.stringify(r.a.slice(1)) === JSON.stringify(r.after), w + ': the other tokens and Undo stay ' + r.after); await p.close();
  }
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
