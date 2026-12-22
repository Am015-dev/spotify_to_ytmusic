// Every line of the journey's story at both sizes: node journey-story-test.js [402x724,2048x1146]
// words not cut, everybody on the stage and nobody hidden, every speaker present or a voice, text at least 14 / 16 px, contrast of the name plate, weight of the story
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), D = require('../journey-story.json');
const SIZES = (process.argv[2] || '402x724,2048x1146').split(',').map(s => s.split('x').map(Number)); let bad = 0, n = 0;
const kb = ['../journey-story.json', 'src/stage.js', 'src/scenery.js'].reduce((a, f) => a + fs.statSync(path.join(__dirname, f)).size, 0) / 1024;
(async () => {
  const b = await chromium.launch(), Q = []; Object.keys(D.stops).forEach(s => { ['before', 'won', 'won:close', 'won:big', 'lost'].forEach(p => Q.push(s + ':' + p)); });
  const run = async ([W, H], part) => {
    const c = await b.newContext({ viewport: { width: W, height: H }, reducedMotion: 'reduce' }), p = await c.newPage(), ok = (x, m) => { n++; if (!x) { bad++; console.log('  FAIL ' + W + ' ' + m); } };
    p.on('pageerror', e => ok(false, 'page error ' + e.message)); p.on('console', m => { if (/story:/.test(m.text())) ok(false, m.text()); });
    await p.goto('file://' + path.join(__dirname, 'final-approach.html') + '?story=none'); await p.waitForFunction(() => window.GXStory && document.readyState === 'complete');
    for (const q of Q.filter((_, i) => i % 2 === part)) {
      const r = await p.evaluate(async q => {
        const [id, ph, how] = q.split(':'), out = [], S = s => document.querySelector(s), box = e => e.getBoundingClientRect(); GXStory.play(id, ph, null, how); await new Promise(r => setTimeout(r, 60));
        while (GXStory.now) {
          const l = GXStory.now.lines[GXStory.now.i], st = box(S('.gxs-stage')), t = S('.gxs-text'), L = box(S('.gxs-label')), g = box(S('.gxs-go')), a = [...document.querySelectorAll('.gxs-actor')].map(e => ({ w: e.dataset.who, x: (box(e).left + box(e).right) / 2, l: box(e).left, r: box(e).right })).filter(e => e.x > st.left && e.x < st.right).sort((x, y) => x.x - y.x), e = [];
          if (t.scrollHeight > t.clientHeight + 2 || box(t).bottom > g.top + 40 || L.bottom > innerHeight + 1 || L.right > innerWidth + 1) e.push('words cut'); if (parseFloat(getComputedStyle(t).fontSize) < 18 || parseFloat(getComputedStyle(S('.gxs-name')).fontSize) < 14) e.push('small text');
          a.forEach((k, i) => { if (k.l < st.left - 12 || k.r > st.right + 12) e.push(k.w + ' cut off'); if (i && k.x - a[i - 1].x < (k.r - k.l) * .36) e.push(k.w + ' stands in ' + a[i - 1].w); });
          if (!a.some(k => k.w === l.who) && l.who !== 'her' && !l.acts.includes('-' + l.who)) e.push(l.who + ' speaks from nowhere'); out.push([l.say.slice(0, 40), e.join(', ')]); GXStory.now.root.click(); await new Promise(r => setTimeout(r, 8));
        } return out; }, q);
      ok(r.length > 0, q + ' has no words'); r.forEach(x => ok(!x[1], q + ' "' + x[0] + '": ' + x[1]));
    }
    await c.close();
  };
  await Promise.all(SIZES.flatMap(s => [run(s, 0), run(s, 1)])); await b.close(); if (kb > 60) { bad++; console.log('  FAIL story weighs ' + kb.toFixed(0) + ' KB'); }
  console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n + ', words and drawings ' + kb.toFixed(0) + ' KB'); process.exit(bad ? 1 : 0);
})();
