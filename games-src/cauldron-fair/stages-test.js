// The staged first game, played by real taps through all four stages (node stages-test.js [phone|laptop] [flat] [shots] [skip = only the "I know this" way] [reckless = draws until every pot explodes, so no shop at all]). PASS/FAIL, exit 1 on a problem.
// Checks: stage name always in the bar, cards in order, nothing over the ringed thing, undo, resume, skip, own save, rows add up, full game starts.
const fs = require('fs'), path = require('path'), http = require('http'); const { chromium, devices } = require('playwright');
const args = process.argv.slice(2), laptop = args.includes('laptop'), flat = args.includes('flat'), shots = args.includes('shots'), skipOnly = args.includes('skip'), reckless = args.includes('reckless');
const ROOT = path.join(__dirname, '../../games/cauldron-fair'), OUT = process.env.OUT || path.join(require('os').tmpdir(), 'fg'); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? path.join(__dirname, 'cauldron-fair.html') : path.join(ROOT, path.normalize(u)); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); } }); });
const bad = []; const note = t => { bad.push(t); console.log('  PROBLEM ' + t); };
(async () => {
  await new Promise(r => srv.listen(0, r)); const url = 'http://localhost:' + srv.address().port + '/?' + (flat ? 'look=flat&' : '') + 'seed=' + (process.env.SEED || 11);
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext(laptop ? { viewport: { width: 1366, height: 768 } } : { viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true }); const p = await c.newPage();
  p.on('pageerror', e => note('page error ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/net::|Failed to load/.test(m.text())) note('console ' + m.text()); });
  let k = 0; const shot = async n => { if (shots) await p.screenshot({ path: path.join(OUT, (laptop ? 'laptop' : 'phone') + '-' + String(++k).padStart(2, '0') + '-' + n + '.jpg'), type: 'jpeg', quality: 80 }); };
  const wait = ms => p.waitForTimeout(ms);
  const tap = async sel => { const l = p.locator(sel).first(); await l.waitFor({ state: 'visible', timeout: 20000 }); if (laptop) await l.click({ timeout: 10000 }); else await l.tap({ timeout: 10000 }); await wait(90); };
  const S = () => p.evaluate(() => { const v = s => { const e = document.querySelector(s); return !!e && e.getBoundingClientRect().width > 0 && !e.closest('[hidden]'); }, m = G && G.players[0];
    return { stage: FG.f && FG.f.stage, day: G && G.round, phase: G && G.phase, st: m && m.st, q: m && m.q && m.q.h, card: v('#goalcard') ? [...document.querySelectorAll('#goalcard .gcok')].map(e => e.id || 'day').join() : '', rs: UI.rsOpen, rsMode: UI.rsMode, run: STG.run || !!STG.hold, pull: BF.pulling || Date.now() < BF.fxUntil, bar: (document.querySelector('#barstat') || {}).textContent, line: v('#instr') ? document.querySelector('#instr').textContent : '', n: m && m.pot.length, sp: m && CF.spaceOf(m), pB: G && G.phase === 'brew' && m.st === 'draw' ? CF.risk(G, 0).pBoom : 0, sel: (UI.shopSel || []).length, rub: UI.rubyShown && m.rubies >= 2 && !m.droplet && UI.rubySel && !UI.rubySel.drop, fl: v('#acts .flb') && CF.whiteSum(m) >= 5 }; });
  // the ringed thing must be on the screen with nothing on top of it
  const ring = () => p.evaluate(() => { const e = document.querySelector('.fgpoint'); if (!e) return ''; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (r.top < 0 || r.bottom > innerHeight + 1 || r.left < 0 || r.right > innerWidth + 1) return 'ringed ' + e.className + ' is cut'; const t = document.elementFromPoint(x, y); return t && (e.contains(t) || t.contains(e)) ? '' : 'something lies over ' + e.className + ': ' + (t && (t.id || t.className)); });
  const until = async (f, ms, what) => { const t = Date.now(); for (;;) { const s = await S(); if (f(s)) return s; if (Date.now() - t > ms) { note('waited too long: ' + what + ' ' + JSON.stringify(s)); await shot('stuck'); throw new Error('stuck'); } await wait(120); } };
  const seen = new Set(), lines = [];
  // play until pred, the way a careful beginner would
  const play = async pred => {
    for (let i = 0; i < 400; i++) {
      const s = await S(); if (pred(s)) return s;
      if (s.stage && !s.bar.startsWith('Stage ' + s.stage + ' of 4: ')) note('bar without the stage: ' + s.bar);
      const e = await ring(); if (e && !s.card && !s.pull) { await wait(500); const e2 = await ring(); if (e2) note(e2); }
      if (s.line && !seen.has(s.line)) { seen.add(s.line); lines.push('S' + s.stage + ' D' + s.day + ' ' + s.line); const w = s.line.replace(/^YOUR TURN/, '').trim().split(/\s+/).length; if (/^YOUR TURN/.test(s.line) && w > 14) note('long line ' + s.line); }
      const once = async key => { if (!seen.has('#' + key)) { seen.add('#' + key); await wait(shots ? 450 : 0); await shot(key); } };
      if (s.card) { await once('s' + s.stage + 'd' + s.day + '-card-' + s.card.split(',')[0]); await tap('#goalcard .gcok'); continue; }
      if (s.pull || s.run) { if (s.rs && s.run) { await wait(300); await p.evaluate(() => { const e = document.querySelector('#rs .rsbox'); if (e) e.dispatchEvent(new PointerEvent('pointerdown')); }); } await wait(150); continue; }
      if (s.rs) {
        if (s.q === 'shop') { await once('d' + s.day + '-shop'); if (s.stage === 3 && s.rub) { await tap('#rs .rbt.rdrop'); await once('d' + s.day + '-drop'); } if (!s.sel && await p.locator('#rs .tok.sug.tglow').count()) { await tap('#rs .tok.sug.tglow'); await tap('#rs .sbuy'); } await once('d' + s.day + '-bought'); await tap('#rs [data-a=shopbuy]'); await wait(900); continue; }
        if (s.q === 'ruby') { await once('d' + s.day + '-ruby'); await tap('#rs [data-a=rubygo]'); continue; }
        if (s.q === 'de' && reckless && !seen.has('undoboom')) { seen.add('undoboom'); await tap('#rs .fgundo'); await wait(500); const u = await S(); if (u.rs || u.phase !== 'brew' || u.st !== 'draw') note('undo of the explosion ' + JSON.stringify(u)); continue; }
        if (s.q) { await once('d' + s.day + '-' + s.q); await tap('#rs [data-a=mv]'); continue; }
        if (s.rsMode === 'report' && await p.locator('#rs [data-a=rscont]:not(.off)').count()) { await once('d' + s.day + '-count'); await tap('#rs [data-a=rscont]'); continue; }
        await wait(200); continue;
      }
      if (s.phase === 'brew' && s.st === 'draw' && s.q) { await once('q-' + s.q); await tap('#qbox [data-a=mv]'); continue; }
      if (s.phase === 'brew' && s.st === 'draw' && await p.locator('#acts .bagb:not(.off)').count()) {
        if (s.n <= 1 || s.n >= 5) await once('d' + s.day + '-n' + s.n);
        if (s.stage === 3 && s.fl && !seen.has('fl')) { seen.add('fl'); await once('flask'); await tap('#acts .flb'); if (await p.locator('.flb.armed').count()) await tap('#acts .flb'); continue; }
        await tap(!reckless && s.n && s.pB > .3 ? '#acts .stopb:not(.off)' : '#acts .bagb:not(.off)'); continue;
      }
      await wait(200);
    }
    note('400 steps'); throw new Error('steps');
  };
  try {
    await p.goto(url); await p.waitForFunction(() => window.FG && document.querySelector('.ttl .tbtn'), null, { timeout: 30000 }); await p.evaluate(() => localStorage.setItem('cf_save', 'KEEP')); await wait(1200); await shot('title'); await p.evaluate(() => { AIDELAY = 150; });   // the computer's fast speed, as in the Menu
    if (!skipOnly) {
    if (!/^First game: learn in 4 stages/.test(await p.locator('.tbtns button').first().textContent())) note('first button is not the first game');
    await tap('.tbtns button'); await wait(1500); const t0 = Date.now();
    let s = await until(x => x.card === 'fgGo,fgSkip', 9000, 'opening card'); await shot('s1-open'); await tap('#fgGo');
    if (!laptop) { await p.touchscreen.tap(...await p.evaluate(() => { const r = document.querySelector('#acts .stopb').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })); await wait(200); if (!/Draw one chip first/.test(await p.locator('#toast').textContent())) note('Stop before a chip gives no reason'); await wait(4500); }
    s = await play(x => x.n === 2 && !x.pull); await tap('.fgundo'); await wait(600); s = await S(); if (s.n !== 1) note('undo left ' + s.n + ' chips');
    if (!reckless) { s = await play(x => x.stage === 2 && x.day === 2 && x.phase === 'brew' && !x.rs && !x.card); await wait(900);
    await p.reload(); await p.waitForFunction(() => window.FG && document.querySelector('.ttl .tbtn')); await wait(800); await p.evaluate(() => { AIDELAY = 150; }); await shot('resume'); await tap('.tbtns button'); s = await until(x => x.stage === 2 && x.day === 2, 5000, 'resume'); }
    await play(x => x.rsMode === 'final'); await wait(1200); await shot('final'); console.log('played in ' + Math.round((Date.now() - t0) / 1000) + ' s');
    const r = await p.evaluate(() => { const a = [...document.querySelectorAll('.fgtab tr')].slice(1).map(t => [...t.children].slice(1).map(x => +x.textContent)), z = a.pop(); return { sum: [0, 1].map(i => a.reduce((q, x) => q + x[i], 0)), z, vp: G.players.map(x => x.vp), other: Math.min(...G.players.map(x => FG.sources(x)[4])), save: localStorage.getItem('cf_save'), first: localStorage.getItem('cf_first') }; });
    if (String(r.sum) !== String(r.z) || String(r.z) !== String(r.vp) || r.other < 0) note('rows do not add up ' + JSON.stringify(r)); if (r.save !== 'KEEP') note('the saved normal game was touched'); if (r.first) note('finished game still saved');
    await tap('[data-fg=full]'); await wait(1500); s = await S(); const l = await p.evaluate(() => [G.last, UI.mode, FG.on(), document.querySelector('.fgundo') ? 1 : 0].join()); if (l !== '9,vs,false,0') note('full game ' + l); await shot('full');
    } else {   // "I know this" through all stages
      await tap('[data-fg=start]'); for (let i = 1; i <= 4; i++) { s = await until(x => x.stage === i && /fgSkip/.test(x.card), 9000, 'card ' + i); await shot('skip' + i); await tap('#fgSkip'); }
      if (await p.evaluate(() => G.last !== 9)) note('skipping stage 4 does not start the full game');
    }
  } catch (e) { note(e.message.split('\n')[0]); }
  console.log(lines.join('\n')); await b.close(); srv.close(); console.log((bad.length ? 'FAIL ' + bad.length : 'PASS') + ' ' + (laptop ? 'laptop' : 'phone') + (flat ? ' flat' : '')); process.exit(bad.length ? 1 : 0);
})();
