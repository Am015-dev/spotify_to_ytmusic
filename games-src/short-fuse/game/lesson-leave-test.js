// A lesson never follows me into the real game: lesson running > title > Play, and lesson running > Continue. The card goes, my game stays and is saved.   node lesson-leave-test.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), html = fs.readFileSync(path.join(__dirname, 'shortfuse.html'));
(async () => {
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined }), bad = [], ok = (v, m) => { console.log((v ? 'PASS ' : 'FAIL ') + m); if (!v) bad.push(m); };
  const c = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await c.newPage(); p.on('pageerror', e => ok(false, 'page error ' + e.message));
  await c.route('**/*', r => new URL(r.request().url()).host === 'sf.test' ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
  await p.goto('https://sf.test/?look=flat'); await p.waitForFunction('window.GXST && GXST.state()');
  const lesson = async () => { await p.evaluate("GXST.start('order')"); await p.waitForFunction("GXST.state().live", null, { timeout: 15000 }); };
  const see = () => p.evaluate("({ card: !!document.querySelector('.gxst-card,.gxst-chip'), mission: G && G.mission, on: UI.started, title: !document.getElementById('start').hidden, chip: !document.getElementById('jobchip').hidden, saved: (savedGame() || { G: {} }).G.mission })");
  const play = () => p.evaluate("AIDELAY = 1e9; startJob({ job: 1, np: 3, seats: ['human', 'ai', 'ai'], lv: 'normal', names: DEFNAMES.slice(), chars: [], captain: 0, seed: 11 })");
  await lesson(); await p.evaluate('showStart()'); let s = await see(); ok(!s.card && s.title && !s.chip, 'title: no lesson card, no turn chip');
  await play(); s = await see(); ok(!s.card && s.on && s.mission === 1, 'Play after a lesson: job 1 without the card');
  await lesson(); await play(); s = await see(); ok(!s.card && s.on && s.mission === 1, 'Play straight out of a lesson');
  await p.evaluate('saveNow()'); await p.evaluate('GXST.picker()'); await p.evaluate('GXST.close()'); s = await see(); ok(s.on && s.mission === 1, 'the lesson list opened and closed over my game leaves it alone');
  await lesson(); await p.evaluate('GXST.close()'); s = await see(); ok(s.title && s.saved === 1, 'a closed lesson ends at the title, my game is still saved');
  await lesson(); await p.evaluate('resumeSaved()'); s = await see(); ok(!s.card && s.on && s.mission === 1, 'Continue out of a lesson');
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
