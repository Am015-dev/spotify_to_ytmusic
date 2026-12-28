// The tutorial film of Basileia: the real game on the built page, a stepped clock, real taps. One command records both sizes again:
//   node games-src/gloamwar/film/make-film.js [phone|laptop|both] [--part=1|2] [--out=dir] [--look=3d] [--stills] [--build=dir with gloamwar/index.html]
// --stills: no film, one picture per caption (quick look). Script and reasons: SCRIPT.md. Without --build the page is built first (build-all.py --no-check).
// The war is fixed: war.js, the Empire plays round 1 by hand here; later moments are positions of the same war, played on by the game's own computer players.
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.resolve(__dirname, '..', '..', '..'), SRC = path.join(ROOT, 'games-src');
const { chromium } = require(path.join(SRC, 'node_modules', 'playwright')), gx = require(path.join(SRC, 'scripts', 'gx-serve.js'));
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').slice(k.length + 3), has = k => process.argv.includes('--' + k);
const SIZE = ['phone', 'laptop'].includes(process.argv[2]) ? [process.argv[2]] : ['phone', 'laptop'], OUT = path.resolve(arg('out') || path.join(require('os').tmpdir(), 'basileia-film')), STILLS = has('stills'), LOOK0 = arg('look'), SEED = 209467, FPS = 25, MS = 1000 / FPS;
const { PAGE, PARTS } = require('./scenes.js'), { FILMWAR } = require('./war.js');

async function film(size, part, base) {
  const name = 'film' + part.n + '-' + size, phone = size === 'phone', W = phone ? 402 : 1366, H = phone ? 724 : 768, dir = path.join(OUT, (STILLS ? 'stills-' : 'frames-') + name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const LOOK = LOOK0 || (phone ? '' : '3d');   // the normal look: relief on the laptop, flat on the phone (this machine has no graphics card, so the relief is asked for)
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: LOOK ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [] });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: phone ? 2 : 1, hasTouch: phone, isMobile: phone })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.clock.install({ time: new Date('2026-12-27T12:00:00Z') });
  await p.addInitScript(s => { try { localStorage.setItem('gw-pace', 'fast'); } catch (e) { } let r = s; Math.random = () => (r = r * 48271 % 2147483647) / 2147483647; }, SEED);
  await p.goto(base + '/gloamwar/' + (LOOK ? '?look=' + LOOK : '')); await p.clock.pauseAt(new Date('2026-12-27T12:00:20Z'));
  if (LOOK === '3d') { for (let i = 0; i < 80 && !await p.evaluate(() => window.GXL3 && GXL3.state === 'ready'); i++) { await p.clock.runFor(100); await p.waitForTimeout(150); } if (!await p.evaluate(() => window.GXL3 && GXL3.state === 'ready')) errs.push('no relief'); } await p.evaluate(PAGE, [SEED, FILMWAR.toString()]);

  const L = []; let k = 0, still = 0, C = null, scene = 0, F = { x: W * .7, y: H * .8, o: 0, s: 1 }, O = { dim: 0, cap: 0 }, tgt = [], fr = 0; const caps = [], cdp = await p.context().newCDPSession(p), full = { x: 0, y: 0, z: 1 }; let cam = { ...full };
  const now = () => fr / FPS;
  const snap = async n => { fr += n; if (STILLS) return; const f = String(k++).padStart(5, '0') + '.jpg'; await shoot(path.join(dir, f)); L.push([f, n]); };
  const shoot = async (f, q = 92) => { const r = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: q, clip: { x: cam.x, y: cam.y, width: W / cam.z, height: H / cam.z, scale: cam.z } }); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); };   // the camera is a part of the picture taken larger; the page never moves
  const paint = () => p.evaluate(o => FILM.paint(o), { F, O, cam });
  const tick = async (n = 1, live = true) => { for (let i = 0; i < n; i++) { if (live) { await p.clock.runFor(MS); await p.evaluate(ms => FILM.step(ms), MS); } await paint(); await snap(1); } };
  const ease = t => t * t * (3 - 2 * t);
  const move = async (to, n, each) => { const a = { ...cam }; for (let i = 1; i <= n; i++) { const t = ease(i / n); cam = { x: a.x + (to.x - a.x) * t, y: a.y + (to.y - a.y) * t, z: 1 / (1 / a.z + (1 / to.z - 1 / a.z) * t) }; if (each) each(i); await paint(); await snap(1); } cam = { ...to }; };
  const A = {
    phone, W, H, p, caps, log: (...a) => console.log(name, ...a),
    ev: (f, x) => p.evaluate(f, x),
    async fast(sec, till) { for (let i = 0; i < sec * FPS / 4; i++) { for (let j = 0; j < 3; j++) { await p.clock.runFor(MS); await p.evaluate(ms => FILM.step(ms), MS); } await tick(1); if (await p.evaluate(till)) return true; } throw new Error('waited ' + sec + ' s for ' + till); },   // his later moves: four times as quick
    async run(sec, till) { const n = Math.round(sec * FPS); for (let i = 0; i < n; i++) { await tick(1); if (till && await p.evaluate(till)) return true; } if (till) throw new Error('waited ' + sec + ' s for ' + till); },
    async until(sec, till) { for (let i = 0; i < sec * FPS; i++) { if (await p.evaluate(till)) return; await tick(1); } throw new Error('waited ' + sec + ' s for ' + till); },
    async rest(what) { const at = await p.evaluate(w => FILM.at(w), what); Object.assign(F, { x: at[0], y: at[1], o: 1 }); await paint(); },   // the finger lies there from the start
    async skip(sec, till) { for (let i = 0; i < sec * FPS; i++) { await p.clock.runFor(MS); await p.evaluate(ms => FILM.step(ms), MS); if (till && await p.evaluate(till)) return true; } if (till) throw new Error('skipped ' + sec + ' s for ' + till); },   // time that is not shown
    async hold() { if (C) { const left = Math.ceil((C.until - now()) * FPS); if (left > 0) await snap(left); } },   // the picture stands still until the line is read
    async say(text, rings, o = {}) {   // a new line; rings: what it is about, everything else goes dim
      await A.hold(); await A.away(); if (C) { C.end = now(); for (let i = 2; i > 0; i--) { O.cap = i / 3; O.dim = Math.min(O.dim, i / 3); O.ring = Math.min(O.ring || 0, i / 3); await paint(); await snap(1); } }
      const words = text.split(/\s+/).length; if (words > 12) throw new Error('too long: ' + text);
      const to = o.zoom ? await p.evaluate(([w, z]) => FILM.cam(w, z), [o.zoom, o.z || (phone ? 1.55 : 2.1)]) : { ...full };
      tgt = await p.evaluate(([t, r, o]) => FILM.say(t, r, o), [text, rings || [], Object.assign({ scene, cam: to }, o)]); if (rings && !tgt.length) throw new Error('nothing to ring for: ' + text + ' ' + rings);
      const t0 = now(), turn = cam.z !== to.z || cam.x !== to.x || cam.y !== to.y; await move(to, turn ? 11 : 4, i => { const t = Math.min(1, i / 4); O.cap = t; O.ring = rings ? t : 0; O.dim = o.bright || o.zoom ? 0 : O.ring; });
      C = { scene, start: t0 + .16, end: 0, text, until: t0 + .16 + 1 + .42 * words + (o.more || 0) }; caps.push(C);
      if (STILLS) await shoot(path.join(dir, String(++still).padStart(2, '0') + '.jpg'), 85);
    },
    async hush() { await A.hold(); await A.away(); await A.drop(); if (cam.z !== 1) await move(full, 8); },   // line gone, whole picture again
    async drop() { if (C) { C.end = now(); C = null; for (let i = 2; i >= 0; i--) { O.cap = i / 3; O.dim = Math.min(O.dim, i / 3); O.ring = Math.min(O.ring || 0, i / 3); await paint(); await snap(1); } } },
    async card(html, sec, text) { await A.hush(); await p.evaluate(h => FILM.veil(h, 1), html); const c = { scene, start: now(), end: 0, text }; caps.push(c); for (let i = 1; i <= 5; i++) { O.veil = i / 5; await paint(); await snap(1); } await snap(Math.round(sec * FPS)); if (STILLS) await shoot(path.join(dir, String(++still).padStart(2, '0') + '.jpg'), 85); c.end = now(); for (let i = 5; i >= 0; i--) { O.veil = i / 6; await tick(1); } },
    async tap(what, o = {}) {   // the finger goes there while the line is being read, presses when it is read, the page gets a real touch
      if (C) { const left = Math.ceil((C.until - now()) * FPS) - 14; if (left > 0) await snap(left); } const at = await p.evaluate(w => FILM.at(w), what); if (!at) throw new Error('nothing to tap: ' + what); const x0 = F.o ? F.x : Math.min(W - 40, at[0] + 90), y0 = F.o ? F.y : Math.min(H - 30, at[1] + 110), n = 11;
      for (let i = 1; i <= n; i++) { const t = ease(i / n); F.x = x0 + (at[0] - x0) * t; F.y = y0 + (at[1] - y0) * t; F.o = Math.min(1, F.o + .2); await paint(); await snap(1); }
      for (const s of [.92, .84, .8]) { F.s = s; await paint(); await snap(1); } await A.hold(); await A.drop();
      if (phone) await p.touchscreen.tap(at[0], at[1]); else await p.mouse.click(at[0], at[1]);
      for (const s of [.86, .94, 1]) { F.s = s; F.r = (s - .8) * 5; await tick(1); } F.r = 0; await tick(2);
    },
    async point(what) { const at = await p.evaluate(w => FILM.at(w), what), y0 = at[1] + 110; for (let i = 1; i <= 14; i++) { F.x = at[0] + 60 * (1 - ease(i / 14)) + 60; F.y = y0 + (at[1] - y0) * ease(i / 14); F.o = Math.min(1, F.o + .2); await paint(); await snap(1); } },   // the finger rests there: the film ends
    async away() { if (F.o) for (let i = 2; i >= 0; i--) { F.o = i / 3; await paint(); await snap(1); } },
    async scene(n) { scene = n; },
    async shot(n) { if (has('debug')) await p.screenshot({ path: path.join(OUT, 'dbg-' + name + '-' + n + '.jpg'), type: 'jpeg', quality: 80 }); },
    async cut(text, f, x, stay) {   // to another moment: the screen closes calmly, a card says when and how things stand, it opens again
      await A.hush(); F.o = 0; await p.evaluate(t => FILM.veil(t), text); if (O.veil !== 1) for (let i = 1; i <= 5; i++) { O.veil = i / 5; await paint(); await snap(1); } if (f) await f(x); await paint(); await snap(Math.round(FPS * (.8 + .3 * text.split(/\s+/).length))); if (STILLS) await shoot(path.join(dir, String(++still).padStart(2, '0') + '.jpg'), 85); if (!stay) for (let i = 6; i >= 0; i--) { O.veil = i / 7; await tick(1); }
    }
  };
  try { await part.f(A); await A.hold(); if (C) C.end = now(); await snap(5); }
  catch (e) { console.log(name, 'STOPPED in scene', scene, e.message.slice(0, 400)); await p.screenshot({ path: path.join(OUT, 'stop-' + name + '.png') }); errs.push('stopped'); }
  const len = fr / FPS; console.log(name, 'length', len.toFixed(1), 's, pictures', k, errs.length ? errs : 'no page error'); await b.close(); if (STILLS) { console.log(caps.map(c => c.scene + ' ' + c.start.toFixed(1) + '-' + (c.end || len).toFixed(1) + ' ' + c.text).join('\n')); return errs.length; }
  fs.writeFileSync(path.join(dir, 'list.txt'), L.map(([f, n]) => `file '${f}'\nduration ${(n / FPS).toFixed(3)}`).join('\n') + `\nfile '${L[L.length - 1][0]}'\n`);
  const mp4 = path.join(OUT, name + '.mp4'), enc = crf => cp.execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-vf', `fps=${FPS},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`, '-t', len.toFixed(3), '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', String(crf), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', mp4]);
  let crf = 24; do { enc(crf); crf += 2; } while (fs.statSync(mp4).size > 5.9e6 && crf < 40);
  const out = caps.map((c, i) => ({ scene: c.scene, start: +c.start.toFixed(2), end: +(c.end || len).toFixed(2), text: c.text })), J = path.join(OUT, 'captions-' + name + '.json'); fs.writeFileSync(J, JSON.stringify(out, null, 1));
  const cs = path.join(OUT, 'cs-' + name); fs.rmSync(cs, { recursive: true, force: true }); fs.mkdirSync(cs);   // contact sheet: the last line of every scene
  [...new Set(out.map(c => c.scene))].forEach(s => { const c = out.filter(x => x.scene === s).pop(); cp.execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(Math.max(0, c.start + .4)), '-i', mp4, '-frames:v', '1', path.join(cs, String(s).padStart(2, '0') + '.png')]); });
  cp.execFileSync('montage', [path.join(cs, '*.png'), '-tile', phone ? '6x' : '3x', '-geometry', (phone ? '402x' : '683x') + '+6+6', '-background', '#20122a', path.join(OUT, 'sheet-' + name + '.jpg')]); fs.rmSync(cs, { recursive: true });
  console.log(name, mp4, (fs.statSync(mp4).size / 1e6).toFixed(2), 'MB, crf', crf - 2); return errs.length;
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); let stage = arg('build'); if (!stage) { stage = path.join(OUT, 'build'); cp.execFileSync('python3', [path.join(SRC, 'scripts', 'build-all.py'), 'gloamwar', '--no-check', '--out', stage], { cwd: ROOT, stdio: 'ignore' }); }
  const s = await gx.startServer({ stage: path.resolve(stage) }); let bad = 0; for (const n of SIZE) for (const t of PARTS.filter(t => !arg('part') || +arg('part') === t.n)) bad += await film(n, t, s.base); await s.close(); process.exit(bad ? 1 : 0);
})();
