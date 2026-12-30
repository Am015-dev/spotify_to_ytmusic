// The picture-book headline lettering survives the shared menu styles (build-all puts them in last). node wildhaven/tests/fonts-check.js [page.html]; default: the published page.
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
(async () => {
  const exe = '/opt/pw-browsers/chromium', b = await chromium.launch(require('fs').existsSync(exe) ? { executablePath: exe } : {}), f = path.resolve(process.argv[2] || path.join(__dirname, '../../../games/wildhaven/index.html'));
  for (const [w, h] of [[402, 874], [2048, 1146]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('file://' + f); await p.waitForSelector('#wh-title .ttl');
    const r = await p.evaluate(async () => { await document.fonts.ready; const t = document.querySelector('#wh-title .ttl'), g = document.createRange(); g.selectNodeContents(t);
      const a = g.getBoundingClientRect(), box = t.closest('.wh-tbox, .wh-tsign, #wh-title > div') || t.parentElement, o = box.getBoundingClientRect();
      return { title: getComputedStyle(t).fontFamily, out: Math.round(Math.max(o.left - a.left, a.right - o.right)) }; });
    console.log(w, JSON.stringify(r));
    assert.match(r.title, /^"?Lilita One/, 'title lettering'); assert(r.out <= 0, 'title sticks out of its sign by ' + r.out + ' px');
    await p.close();
  }
  await b.close(); console.log('fonts ok');
})().catch(e => { console.error(e.message); process.exit(1); });
