// The journey: node journey-test.js [sizes] [scene ids]     words and data without a page, then every scene j-* (src/journey-scn.js) on every size. SHOTS=dir keeps a picture of each. About a minute.
// Default sizes: phone 402x874 and 375x553, laptop 1366x768 and 2048x1146. Nothing is played through (knowledge/testing.md); whole games: journey-sim.js.
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), assert = require('assert'), { chromium } = require('playwright'), gx = require('../scripts/gx-serve.js'), { checkScenario, UA } = require('../scripts/scn-run.js');
const A = process.argv.slice(2), SIZES = (A.find(a => /^\d+x/.test(a)) || '402x874,375x553,1366x768,2048x1146').split(','), only = (A.find(a => /^[a-z]+-/.test(a)) || '').split(',').filter(Boolean), S = path.join(__dirname, '..'), read = f => fs.readFileSync(f, 'utf8'); let bad = 0, n = 0;
const ok = (x, m) => { n++; if (!x) { bad++; console.log('FAIL ' + m); } };
// ---- data and words
const E = require('./engine.js'), J = require('./src/journey-rules.js'), D = J.D, W = require('./journey-story.json'), P = require('./src/journey-place.json');
const v = require('../shell/gx-campaign.js').validate(D); ok(!v.length, v.join(' | ')); ok(D.chapters.length === 20 && P.tall.stops.length === 20 && P.wide.stops.length === 20, '20 stops, 20 places');
D.chapters.forEach((c, i) => { let G; try { G = E.newGame({ ...J.setup(c), seed: 3 }); } catch (e) { return ok(false, c.id + ' ' + e.message); } ok(!E.check(G).length, c.id + ' table'); const s = W.stops[c.id]; ok(s && s.before.length > 1 && s.won && s.lost, c.id + ' words'); ok(c.opponent.skill[0] <= c.opponent.skill[1] && c.opponent.skill[1] <= c.opponent.skill[2], c.id + ' rivals get better with the level'); ok(!!c.boss === (i % 5 === 4), c.id + ' boss'); });
D.chapters.filter(c => c.long).forEach(c => { let G; try { G = E.newGame({ ...J.setup(c.long), seed: 3 }); } catch (e) { return ok(false, c.id + ' long ' + e.message); } ok(!E.check(G).length && G.train.length === c.long.setup.n + 1, c.id + ' long table'); });
ok(new Set(D.chapters.map(c => c.stop.new)).size === 20, 'one new thing a stop'); ok(new Set(D.chapters.map(c => c.setup.who[0])).size === 6, 'every raccoon is played once');
Object.values(W.scenes).map(s => s.lines).concat(Object.values(W.stops).flatMap(s => [s.before, s.won, s.lost])).flat().forEach(l => { const t = l.split('|')[0]; ok(W.cast[t.split(/[(:]/)[0]] && t.length < 112, 'line: ' + l); }); ok(JSON.stringify(W).length < 60000, 'story under 60 KB');
{ // goals count what they say: built by hand, one comparison
  const M = { place: 2, won: false, shot: 2, taken: 6 }, t = i => J.test(D.chapters[i - 1].stars[0].test, M); ok(t(1) && t(3) && t(4) && !t(5) && !t(7), 'goals: second place'); ok(J.test(D.chapters[6].stars[0].test, { ...M, won: true, place: 1 }), 'goal of stop 7'); }
{ // the strength of a rival is only slip and thinking: the hidden cards stay hidden
  const G = E.newGame({ ...J.setup(D.chapters[0]), seed: 3 }), V = E.view(G, 1); ok(V.p[0].hand.every(c => c === -1) && J.dial(10).slip === 0 && J.dial(0).slip === 1, 'no look into hidden cards'); }
console.log('data and words: ' + (n - bad) + ' of ' + n);
// ---- scenes
(async () => {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'crj-')), out = path.join(T, 'crumb-robbery'); fs.mkdirSync(out); cp.execFileSync('python3', [path.join(__dirname, 'build.py'), out]);
  let h = read(path.join(out, 'index.html')); const at = h.indexOf('<script', h.indexOf('<body')), esc = f => read(f).replace(/<\/script/g, '<\\/script'); fs.writeFileSync(path.join(out, 'index.html'), h.slice(0, at) + '<script>\n' + esc(path.join(S, 'shell/gx-scenario.js')) + '\n' + esc(path.join(__dirname, 'src/scn.js')) + '\n</script>\n' + h.slice(at));   // as scripts/shelf-out.py
  const srv = await gx.startServer({ stage: T, games: T }), base = srv.base, b = await chromium.launch(), ids = only.length ? only : [...read(path.join(__dirname, 'src/journey-scn.js')).matchAll(/add\('(j-[\w-]+)', /g)].map(m => m[1]).concat(['j-boss1', 'j-boss2', 'j-boss3', 'j-boss4']), jobs = SIZES.flatMap(z => ids.map(id => [z, id]));
  if (process.env.SHOTS) fs.mkdirSync(process.env.SHOTS, { recursive: true });
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) { const [z, id] = j, [w, hh] = z.split('x').map(Number), phone = w < 600, c = await b.newContext({ viewport: { width: w, height: hh }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, ...(phone ? { userAgent: UA } : {}), serviceWorkers: 'block' }), p = await c.newPage();
    if (process.env.SHOTS) { await p.goto(base + '/crumb-robbery/?scn=' + id); await p.waitForFunction(() => window.GXSCN && GXSCN.ready, null, { timeout: 30000 }).catch(() => { }); await p.waitForFunction(() => [...document.images].every(i => i.complete)); await p.addStyleTag({ content: '#gxscn-tag{display:none}' }); await p.evaluate(() => new Promise(r => setTimeout(r, 260))); await p.screenshot({ path: path.join(process.env.SHOTS, id + '-' + z + '.png') }); }
    const r = await checkScenario(p, base, 'crumb-robbery', id, phone).catch(e => ({ fails: ['stopped: ' + e.message.slice(0, 120)], invFails: [] })); r.fails.forEach(f => ok(false, z + ' ' + id + ': ' + f)); r.invFails.forEach(f => ok(false, z + ' ' + id + ' (look): ' + f)); ok(!r.fails.length, z + ' ' + id); await c.close(); } }));
  await b.close(); srv.close(); fs.rmSync(T, { recursive: true }); console.log((bad ? 'FAIL ' : 'PASS ') + (n - bad) + ' of ' + n); process.exit(bad ? 1 : 0);
})();
