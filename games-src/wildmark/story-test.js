// Every scene of the journey at both of the owner's sizes: node story-test.js. No line cut, letters big enough, everybody who speaks is on the stage, words under 60 KB.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), D = require('./journey-story.json'), C = require('./campaign.json').chapters, { EXE } = require('./smoke.js');
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('  FAIL ' + m); } };
ok(fs.statSync(path.join(__dirname, 'journey-story.json')).size < 60000, 'words over 60 KB'); ok(C.map(c => c.id).join() === Object.keys(D.stops).join(), 'stops and scenes differ');
(async () => {
  const b = await chromium.launch(EXE); await Promise.all([[402, 724, 14], [2048, 1146, 16]].map(async ([w, h, min]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' })).newPage(); p.on('pageerror', e => ok(false, w + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error' && /story/.test(m.text())) ok(false, w + ' ' + m.text()); });
    await p.goto('file://' + path.join(__dirname, 'wildmark.html')); await p.waitForFunction(() => window.GXStory && window.GXC);
    const list = Object.keys(D.scenes).map(s => [s, '', '']).concat(...C.map(c => ['before', 'won', 'lost'].map(f => [c.id, f, '']).concat(['close', 'big'].filter(k => D.stops[c.id][k]).map(k => [c.id, 'won', k]))));
    for (const q of list) { await p.evaluate(q => new Promise(r => { window.__end = 0; GXStory.play(q[0], q[1], () => { window.__end = 1; }, q[2]); setTimeout(r, 45); }), q);
      for (let k = 0; k < 40 && !await p.evaluate(() => window.__end); k++) { const s = await p.evaluate(() => { const t = document.querySelector('.gxs-text'), l = document.querySelector('.gxs-label'), g = document.querySelector('.gxs-go'), nm = document.querySelector('.gxs-name'), B = e => e.getBoundingClientRect(), st = B(document.querySelector('.gxs-stage')), A = [...document.querySelectorAll('.gxs-actor')].map(B);
          return { t: t.textContent, px: Math.min(...[t, nm, g].map(e => parseFloat(getComputedStyle(e).fontSize))), fit: l.scrollHeight <= l.clientHeight + 1 && B(t).bottom <= B(g).top + 2 && B(l).bottom <= innerHeight, on: !nm.classList.contains('gxs-off'), faces: A.every(r => r.left > st.left - 12 && r.right < st.right + 12 || r.right < st.left + 5 || r.left > st.right - 5), grey: !!document.querySelector('.gxs-actor path[fill="#6b7280"]') }; });
        const at = `${w} ${q.join(':')} line ${k + 1} "${s.t.slice(0, 40)}"`; ok(s.fit, at + ' is cut'); ok(s.px >= min, at + ' letters ' + s.px); ok(s.on, at + ' speaker is not on the stage'); ok(s.faces, at + ' somebody stands half outside'); ok(!s.grey, at + ' figure missing'); await p.keyboard.press('ArrowRight'); } ok(await p.evaluate(() => window.__end), q.join(':') + ' does not end'); }
  })); await b.close(); console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n); process.exit(bad ? 1 : 0);
})();
