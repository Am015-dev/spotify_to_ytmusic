#!/usr/bin/env node
// Film of the running street level, picture by picture (30 a second, stepped clock): OUT=file.mp4 FILE=index.html W=960 H=574 TOUCH=0 FROM=16 SEC=5 Q='&film=1' ; then the speed of the steps 0..3 in software (SPEED=1, no film)
const L = require('./lib.js'), E = process.env, cp = require('child_process'), fs = require('fs'), W = +(E.W || 960), H = +(E.H || 574), touch = E.TOUCH === '1', fps = 30;
const src = fs.readFileSync(__dirname + '/film-street-shots.js', 'utf8'), SETUP = src.slice(src.indexOf('const SETUP = ') + 14, src.indexOf('const GO')).trim().replace(/;$/, '');
(async () => {
  const b = await L.boot(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']), p = await L.open(b.br, b.base.replace('index.html', E.FILE || 'index.html'), W, H, '?nomusic=1&look=new' + (E.Q || '&film=1'), null, touch);
  await p.evaluate(`(${SETUP})()`);
  if (E.SPEED) { const r = await p.evaluate(async () => { const F = FOOT, S = F.S, P = S.P, c = F._in.L().ctx, px = new Uint8Array(4), o = []; for (let k = 0; k < 900; k++) { P.hp = P.max; __rs(() => F.sim(1 / 60, 1 / 60)); } F.on = true; F.look.draw(c); const g = document.getElementById('film').getContext('webgl2');
      const time = f => { let best = 1e9; for (let i = 0; i < 4; i++) { const t = Date.now(); f(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); if (i) best = Math.min(best, Date.now() - t); } return best; }, city = [], s = FILMST.V.s;
      for (let q = 0; q < 4; q++) { STREET.quality(q); o.push(time(() => STREET.draw(S.time, S.camX / s))); } const st = Object.assign({}, STREET.stat); if (window.CITY) for (let q = 0; q < 4; q++) { CITY.quality(q); city.push(time(() => CITY.draw(9, 900, { still: 1 }))); }
      return { size: g.canvas.width + 'x' + g.canvas.height, street: o, city_same_page: city, st }; }); console.log('software, steps 0..3 ms a picture', JSON.stringify(r)); await b.close(); process.exit(0); }
  await p.evaluate(async from => { const F = FOOT, S = F.S, P = S.P; F.on = true; for (let k = 0; S.time < from; k++) { window.__k++; P.hp = P.max; P.inv = 1; __rs(() => F.sim(1 / 60, 1 / 60)); } P.inv = 0; F.look.draw(F._in.L().ctx); await new Promise(r => setTimeout(r, 1200)); }, +(E.FROM || 16));
  const ff = cp.spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-r', String(fps), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart', E.OUT || '/tmp/street.mp4']);
  for (let i = 0; i < fps * +(E.SEC || 5); i++) { await p.evaluate(() => { const F = FOOT, S = F.S, P = S.P; for (let j = 0; j < 2; j++) { window.__k++; P.hp = P.max; __rs(() => F.sim(1 / 60, 1 / 60)); } F.look.draw(F._in.L().ctx); }); ff.stdin.write(await p.screenshot({ type: 'jpeg', quality: 92 })); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('film', fs.statSync(E.OUT || '/tmp/street.mp4').size, p.errs.join('|')); await b.close(); process.exit(0);
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
