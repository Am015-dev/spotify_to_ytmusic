// Pictures of the story, and a check of every line: node story-shoot.js <folder> [402x724,2048x1146] [all | c1:before,r2,...]
// Every line is opened: it fits (nothing cut, nobody outside the stage), letters at least 14 px on the phone and 16 px on the laptop. One sheet per size.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), S = require('./journey-story.json'), out = process.argv[2] || '.', sizes = (process.argv[3] || '402x724,2048x1146').split(',').map(s => s.split('x').map(Number));
const all = Object.keys(S.scenes).concat(Object.keys(S.stops).flatMap(k => [k + ':before', k + ':won', k + ':won:close', k + ':won:big', k + ':lost'])), want = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',') : all, FILE = 'file://' + path.join(__dirname, 'vinegrave.html');
(async () => {
  const b = await chromium.launch(); let bad = 0, n = 0; fs.mkdirSync(out, { recursive: true });
  await Promise.all(sizes.flatMap(([w, h]) => [0, 1].map(async part => {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce', hasTouch: w < 600, isMobile: w < 600 }); p.on('pageerror', e => { bad++; console.log('ERROR ' + e.message); }); p.on('console', m => { if (m.type() === 'error' && /story/.test(m.text())) { bad++; console.log(m.text()); } }); await p.goto(FILE);
    for (const id of want.filter((x, i) => i % 2 === part)) {
      const [a, ph, how] = id.split(':'); await p.evaluate(([a, ph, how]) => { window.__end = 0; const S = window.JSTORY.stops[a]; if (S) { window.__pre = S.pre; window.__post = S.post; delete S.pre; delete S.post; } GXStory.play(a, ph || '', () => { window.__end = 1; }, how); if (S) { if (window.__pre) S.pre = window.__pre; if (window.__post) S.post = window.__post; } }, [a, ph, how]);
      for (let i = 0; i < 20 && !await p.evaluate(() => window.__end); i++) {
        await p.waitForTimeout(40); n++;
        const f = await p.evaluate(() => { const o = [], R = e => e.getBoundingClientRect(), st = R(document.querySelector('.gxs-stage')); document.querySelectorAll('.gxs-root *').forEach(e => { if (e.closest('.gxs-stage') || ![...e.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim())) return; const r = R(e), z = parseFloat(getComputedStyle(e).fontSize); if (!r.width) return; if (z < (innerWidth < 600 ? 14 : 16)) o.push('small ' + z + ' ' + e.textContent); if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') o.push('cut ' + e.textContent); }); document.querySelectorAll('.gxs-actor').forEach(e => { const r = R(e); if (r.left < st.left - r.width * .12 || r.right > st.right + r.width * .12 || r.top < st.top) o.push(e.dataset.who + ' outside the stage'); }); return o; });
        f.forEach(x => { bad++; console.log('FAIL ' + w + ' ' + id + ' line ' + (i + 1) + ': ' + x); });
        await p.screenshot({ path: path.join(out, `${w}-${id.replace(/:/g, '_')}-${i}.jpg`), type: 'jpeg', quality: 80 }); await p.keyboard.press('Enter'); await p.waitForTimeout(20);
      }
    } await p.close();
  }))); await b.close(); console.log((bad ? 'FAIL ' : 'PASS ') + n + ' lines shown, ' + bad + ' faults'); process.exit(bad ? 1 : 0);
})();
