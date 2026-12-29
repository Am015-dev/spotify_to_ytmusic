// As proof/film/space-shot.js, with the phone at 402x874 @3 and the iPhone's own name.
// Stills of one staged battle, the same with every look. usage: node space-shot.js <outPrefix> <query> [phone,laptop,big] [stage: arcs|plain|wreck|dial] [extra js run before the picture]
// Serves nebula.html with the game's own media. Prints draw calls, triangles and ms a picture (software drawing).
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const X = path.resolve(__dirname, '../..'), GD = path.resolve(X, '../../games/nebula-aces'), [out, query = '', sizes = 'phone,laptop', stage = 'arcs', js0 = ''] = process.argv.slice(2), js = js0.startsWith('@') ? fs.readFileSync(js0.slice(1), 'utf8') : js0;
const SZ = { phone: [402, 874, true, 3, 'medium'], laptop: [1366, 768, false, 1, 'high'], big: [2048, 1085, false, 1, 'high'] };
const T = { '.html': 'text/html', '.webp': 'image/webp', '.js': 'text/javascript', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]), f = u === '/' ? (process.env.PAGE || X + '/nebula.html') : path.join(GD, u); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); return s.end() } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); s.end(d) }) });
srv.listen(0, async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  await Promise.all(sizes.split(',').map(async n => { const [w, h, mob, dpr, q] = SZ[n]; const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: mob, isMobile: mob, deviceScaleFactor: dpr, ...(mob ? { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' } : {}) })).newPage();
    p.on('pageerror', e => console.log(n, 'ERROR', e.message)); p.on('console', m => /error|warn/i.test(m.type()) && !/404|GPU stall|swiftshader/i.test(m.text()) && console.log(n, m.text().slice(0, 600)));
    await p.goto('http://localhost:' + srv.address().port + '/?gfx=' + q + '&' + query, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => typeof V3 !== 'undefined' && V3.on && typeof BF !== 'undefined' && typeof newGame === 'function', null, { timeout: 60000 }); await p.waitForTimeout(2500);
    const st = await p.evaluate(async ([stage, q, js]) => { const nap = ms => new Promise(r => setTimeout(r, ms)); try { GXH.setEnabled(false) } catch (e) { } try { GX.close() } catch (e) { }
      V3.soft = false; setQuality(q); if (typeof PH !== 'undefined' && PH && PH.pause) PH.pause();
      Object.assign(UI, { mode: 'solo', camp: null, info: false, stats: false, build: null, draft: {}, pass: null, sel: null, sugCache: null, autoSetup: true, advOpen: false, hints: false, hold: null, holdK: [], paused: false });
      newGame({ fac: [0, 1], players: [{ human: true }, { human: false, lvl: 'normal' }], squads: [[{ p: 'kael', u: ['u_plasma'] }, { p: 'ironsq', u: [] }], [{ p: 'slate', u: [] }, { p: 'primew', u: [] }]], ex: stage === 'wreck' ? { wreck: true } : {}, seed: 7 });
      for (let i = 0; i < 40 && G.phase === 'ask'; i++) resolveAsk(G.q.opts[Math.floor(G.q.opts.length / 2)].k);
      const at = [[330, 250, 1.35], [560, 300, 1.9], [480, 560, -1.9], [690, 640, -2.3]]; G.ships.forEach((s, i) => { [s.x, s.y, s.h] = at[i] }); V3.gid = null;
      resetGuide(); flowReset(); try { BF.seenBrief = G.seed; PHN.briefSeen = G.seed; BF.hideBan() } catch (e) { } camView('tilt'); UI.sel = G.ships[0].id;
      if (stage === 'arcs' || stage === 'dial') UI.showArcs = true; if (stage === 'dial') UI.hoverDial = 6; render(); await nap(5000); if (js) await (0, eval)('(async()=>{' + js + '})()'); await nap(800); 
      const N = 6, g = V3.r.getContext(), px = new Uint8Array(4); renderFrame(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); const t0 = performance.now(); for (let i = 0; i < N; i++) { renderFrame(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px) } const ms = (performance.now() - t0) / N;
      return { phase: G.phase, ms: +ms.toFixed(1), calls: V3.r.info.render.calls, tris: V3.r.info.render.triangles, size: [V3.r.domElement.width, V3.r.domElement.height], ...(window.__out ? { out: window.__out } : {}), cam: [V3.cam.pitch, V3.cam.dist].map(v => +v.toFixed(2)) } }, [stage, q, js]);
    await p.screenshot({ path: out + '-' + n + (process.env.PNG ? '.png' : '.jpg'), ...(process.env.PNG ? {} : { type: 'jpeg', quality: 88 }) }); console.log(n, query || 'today', JSON.stringify(st)) }));
  await b.close(); srv.close() });
