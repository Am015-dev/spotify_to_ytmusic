// Pictures of the race in one look, all from the same seeded moment. node film-shoot.js <outdir> <look: 3d|film> <sizes: phone,laptop,wide> <circuits: all or a,b> [part of a name: plan|drive|whole]
// A software picture takes long: run two or three of these side by side, never more than there are processor cores.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [OUT, LK = 'film', SZ = 'phone', TR = 'canyon', WHAT = 'plan'] = process.argv.slice(2);
const VP = { phone: { width: 402, height: 670 }, laptop: { width: 1366, height: 768 }, wide: { width: 2048, height: 1085 } }, M = path.join(__dirname, '../../games/redline-rally/models');
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const sz of SZ.split(',')) {
    const p = await b.newPage({ viewport: VP[sz], isMobile: sz === 'phone', hasTouch: sz === 'phone', deviceScaleFactor: +process.env.DPR || 1 }); p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => { if (m.type() === 'error' || /THREE|WebGL|shader/i.test(m.text())) console.log('console:', m.text().slice(0, 600)); });
    await p.route('**/models/*.js', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(M, path.basename(r.request().url().split('?')[0])), 'utf8') }));
    await p.goto('file://' + path.join(__dirname, 'redline-rally.html') + '?dev=1&aa=1&look=' + LK); await p.waitForFunction(() => LOOK3.state === 'ready' && ROAD3D.on, null, { timeout: 90000 }); await p.evaluate(() => { window.AIDELAY = .03; });
    const all = TR === 'all' ? await p.evaluate(() => Object.keys(PLACE3).filter(k => TRACKDEFS[k])) : TR.split(',');
    for (const t of all) {
      const s = await p.evaluate(async ([t, what]) => {
        startGame({ track: t, laps: 1, hum: 1, opp: 5, diff: 'normal', seed: 7 }); await new Promise(r => setTimeout(r, 900)); const L = T(G).list, k = L[1].idx; G.cars.forEach((c, i) => { c.pos = Math.max(0, k - 6 - [0, -2, 1, 4, -4, 9][i]); c.spot = i % 2; UI.vis[i].p = c.pos; UI.vis[i].lane = c.spot; });
        UI.whole = what === 'whole'; buildMap(); if (what !== 'drive') { const s = suggestPlan(G, G.cars[0]); document.querySelector('#gears .gb.g' + s.gear).click(); for (const i of s.idx) document.querySelector('#hand .cd[data-i="' + i + '"]').click(); }
        else { UI.busy = true; UI.vis[0].spd = .02; UI.vis[1].spd = .02; UI.vis[0].dest = G.cars[0].pos + 3; } await new Promise(r => setTimeout(r, 300)); for (let i = 0; i < 40; i++) { LIVE.t += .05; ROAD3D.frame(.05); if (what === 'drive') UI.vis[0].p += .02, UI.vis[1].p += .02; if (i > 25 && !ROAD3D.moving) break; } ROAD3D.frame(what === 'drive' ? .05 : 0); cancelAnimationFrame(LIVE.raf); return Object.assign(ROAD3D.stats(), { prog: R3.r.info.programs.length });
      }, [t, WHAT]);
      await p.screenshot({ path: path.join(OUT, `${LK}-${sz}-${t}-${WHAT}.png`) }); console.log(LK, sz, t, JSON.stringify(s));
    } await p.close();
  } await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
