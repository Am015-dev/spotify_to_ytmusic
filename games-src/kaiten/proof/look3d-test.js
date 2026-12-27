// ?look=3d: one game by taps on what can be seen and touched, phone or laptop; the same picks and seed without 3D must end the same.
//   node look3d-test.js phone|laptop [flat]      prints one line, exit 1 on a problem
const { chromium } = require('../../node_modules/playwright'), http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../../../games/kaiten-kitchen'), K = path.join(__dirname, '../game/kaiten.html'), phone = process.argv[2] === 'phone', flat = process.argv[3] === 'flat';
(async () => {
  const srv = http.createServer((a, r) => { const u = a.url.split('?')[0], f = u === '/' ? K : path.join(R, u); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', u === '/' ? 'text/html' : u.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); r.end(fs.readFileSync(f)); }).listen(0); await new Promise(r => srv.on('listening', r));
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await b.newContext(phone ? { viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 724 }, hasTouch: true }), p = await c.newPage(), errs = [], got = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('request', q => { if (/belt3d/.test(q.url())) got.push(1); });
  await p.addInitScript(() => { localStorage.setItem('kk_seen', '1'); localStorage.setItem('gxt-kaiten-kitchen', '{"done":true}'); });
  await p.goto('http://localhost:' + srv.address().port + '/?seed=11' + (flat ? '' : '&look=3d')); if (!flat) await p.waitForFunction(() => window.BELT3D, null, { timeout: 60000 }); else await p.waitForTimeout(1500);
  await p.evaluate(() => { AIDELAY = 60; UI.seed = 11; newGame('vs', { np: 3, level: 'normal', seed: 11 }); });
  let picks = 0, covered = 0, most = 0, tris = 0, seen3 = 0, t0 = Date.now(), res = null;
  while (Date.now() - t0 < 400000) {
    const s = await p.evaluate(() => {
      if (G.phase === 'over' && document.querySelector('#rs .kkres')) return { end: G.winText, log: G.log.map(x => x.t).join('|') };
      const st = window.BELT3D ? BELT3D.stats() : {}, at = e => { if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (!r.width) return null; const t = document.elementFromPoint(x, y); return { x, y, ok: !!t && (t === e || e.contains(t)) }; };
      const o = document.querySelector('#kkgoal.on .kgo') || document.querySelector('#rs:not([hidden]) [data-a=rsnext]') || document.querySelector('#stage .goon'); if (o) return { st, tap: at(o), k: 'go' };
      if (canPick() && !UI.busy && !document.documentElement.classList.contains('k3ride') && !document.documentElement.classList.contains('kkmoving')) return { st, tap: at(document.querySelector('#belt .hc[data-i="0"]')), k: 'pick' }; return { st };
    });
    if (s.end) { res = s; break; } if (s.st && s.st.on) { seen3++; most = Math.max(most, s.st.calls); tris = Math.max(tris, s.st.tris); }
    if (s.tap && s.tap.ok) { await p.touchscreen.tap(s.tap.x, s.tap.y); if (s.k === 'pick') picks++; } else if (s.tap) covered++;
    await p.waitForTimeout(s.tap ? 120 : 60);
  }
  const bad = errs.length || !res || !flat && !seen3 || flat && got.length; const h = res && require('crypto').createHash('md5').update(res.log).digest('hex').slice(0, 8);
  console.log((bad ? 'FAIL ' : 'PASS ') + process.argv[2] + (flat ? ' today' : ' 3D'), JSON.stringify({ picks, covered, points: res && res.end, log: h, calls: most, tris, loaded3d: got.length, errs: errs.slice(0, 3), sec: Math.round((Date.now() - t0) / 1000) }));
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
