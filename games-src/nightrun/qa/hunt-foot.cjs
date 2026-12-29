#!/usr/bin/env node
/* HUNT on foot: what a curious player finds in the first street (?street=new&sky=avenue&shot=1), by robot, no drawing (the camera is still worked out).
   node games-src/nightrun/qa/hunt-foot.cjs [built folder]     without a folder it builds into a temp one. Exit 1 when a line is RED.
   fight   the whole street at 1/30: won, never stuck, no foe lost off the picture, none hidden behind Kai, no word about a foe nobody sees
   wild    everything at once / only forward / only back / 50 ms pictures: no error, no bad number, Kai stays in the picture, never through a barrier
   touch   every button does something, the empty bomb looks empty, pause - resume - retry - quit, phone with browser bars
   keys    laptop: every key does its thing */
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), cp = require('child_process');
let PW; try { PW = require('playwright'); } catch (e) { PW = require(cp.execSync('npm root -g').toString().trim() + '/playwright'); }
const SRC = path.resolve(__dirname, '..'), UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1';
let dir = process.argv[2];
if (!dir) { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hunt-')); cp.execFileSync('python3', [SRC + '/parts/build.py'], { env: { ...process.env, NR_OUT: dir + '/index.html' }, stdio: 'ignore' }); for (const d of ['scan', 'scan-ground']) fs.cpSync(path.join(SRC, '../../games/test/nightrun-new', d), path.join(dir, d), { recursive: true }); }
// in the page: start the street, give the robots their eyes
const PAGE = async () => { const F = window.FOOT; __mnr.RET.tale = false; let sd = +(new URLSearchParams(location.search).get("hseed") || 99); Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const H = window.H = { F, start() { if (F.S && !F.S.end) F.stop(); F.start('zeil'); F.S.sim = 1; return F.S; } }; H.start(); F.S.paused = true;
  for (let i = 0; i < 2500 && !(FILMV.on && AVST.V) && !FILMV.why && !AVST.why; i++) { F.look.draw(F._in.L().ctx); await new Promise(r => setTimeout(r, 20)); }
  if (!AVST.V) return 'the street did not start: ' + (FILMV.why || AVST.why || 'loading'); F.S.paused = false; AVST.dry = true; window.__skip = 1;
  const I = F._in.I, KEYS = ['l', 'r', 'u', 'd', 'fire', 'jump', 'melee', 'dash', 'bomb', 'guard'];
  H.step = (dt, n = 1) => { for (let i = 0; i < n; i++) F.sim(dt, dt); F.look.draw(F._in.L().ctx); };   // n rule steps, one look at the picture
  H.bot = f => F.ctl = f && ((S, inp) => { for (const k of KEYS) inp[k] = 0; f(S, inp); });
  // where a body is in the picture: [left, top, right, bottom, metres deep], 0..1
  H.box = (e, hgt = 1.8) => { const V = AVST.V, P = F.S.P, SC = P.x / V.hx, LANE = STREETPLACE.LANE, dr = AVST.seen && AVST.seen(e), x = dr ? dr[0] : e.x / SC, z = dr ? dr[1] : -LANE + (e.z == null ? 1 : e.z) * 2 * LANE, m = V.VP,
      at = y => { const q = j => m[j] * x + m[4 + j] * y + m[8 + j] * z + m[12 + j], w = q(3); return w > .1 ? [q(0) / w * .5 + .5, .5 - q(1) / w * .5, w] : null; }, up = e._up || 0, a = at(up), b = at(up + hgt);   // _up: a man on a roof
      if (!a || !b) return null;
    const h = Math.abs(a[1] - b[1]), wd = h * innerHeight / innerWidth * .36; return [a[0] - wd / 2, b[1], a[0] + wd / 2, a[1], a[2]]; };
  H.honest = (S, i) => { const P = S.P; P.hp = P.max; const e = S.E.filter(e => !e.dead).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0], b = S.way && S.way.bar.find(b => b.x > P.x && b.x - P.x < 75);
    if (!e) i.r = 1; else { const d = Math.abs(e.x - P.x); P.facing = e.x > P.x ? 1 : -1;
      const sh = S.E.find(q => !q.dead && q.id === 'guard' && !q.open && Math.abs(q.x - P.x) < 400);   // the shield man: GUARD on his dip and at no other moment, a wrong press jams it
      if (sh && sh._dip) { P.facing = sh.x > P.x ? 1 : -1; i.guard = 1; i.guardP = S.gd && S.gd.on ? 0 : 1; } else if (!sh && (e.tele > 0 || /^(wind|bash)$/.test(e.state)) && d < 130) { i.guard = 1; i.guardP = S.gd && S.gd.on ? 0 : 1; } else if (e.id === 'heavy' && e.state === 'charge' && d < 150) { i.dash = 1; i.dashP = S.time % .3 < .04 ? 1 : 0; }
      else if (d < 70) { if (S.time % .4 < .04) i.melee = i.meleeP = 1; } else if (d < 420) { i.fire = 1; if (e.z != null && P.z != null && Math.abs(e.z - P.z) > .1) i[e.z > P.z ? 'd' : 'u'] = 1; if (P.bombs && S.time % 2 < .04 && d < 250) i.bomb = i.bombP = 1; } else i[P.facing > 0 ? 'r' : 'l'] = 1; }
    if (b && P.onGround && i.r) i.jumpP = 1; if (b || !P.onGround) i.jump = i.r; };
  // what may never happen, looked at after every step
  H.sane = (red, dt) => { const S = F.S, P = S.P, bad = (k, v) => { red[k] = red[k] || v; };
    if (![P.x, P.y, P.z || 0].every(isFinite) || S.E.some(e => !isFinite(e.x) || !isFinite(e.y))) bad('a number is broken', S.time); if (P.y > 471 || P.y < 200) bad('Kai under or far over the ground', Math.round(P.y));
    if (S.E.some(e => !e.dead && (e.y > 472 || e.z < -.01 || e.z > 1.01))) bad('a foe under the street or beside it', S.time.toFixed(1));
    const k = H.box(P); H.out = k && !AVST.blow && (k[0] + k[2] < .02 || k[0] + k[2] > 1.98) ? (H.out || 0) + 1 : 0; if (H.out > 2) bad('Kai out of the picture', S.time.toFixed(1));   // one picture alone is the camera setting itself
    for (const b of (S.way || { bar: [] }).bar) if (b.side < 0 && P.x > b.x && P.y > 466) bad('Kai walked through a barrier', S.time.toFixed(1)); };
  return 'on'; };
const FIGHT = () => { const { F } = H, S = H.start(), dt = 1 / 30, red = {}, hid = {}, off = new Map(); let words = 0, lost = 0, mark = '', t0 = 0; H.bot(H.honest);
  for (let n = 0; n < 420 / dt / 2 && !S.end; n++) { H.step(dt, 2); H.sane(red, dt); const P = S.P, k = H.box(P), live = S.E.filter(e => !e.dead && e.seen);
    const m = [Math.round(P.x / 20), S.kills, S.way.next, Math.round(live.reduce((a, e) => a + e.hp, 0))].join(); if (m !== mark) { mark = m; t0 = S.time; } if (S.time - t0 > 25) { red['stuck: nothing changed for 25 s at x'] = Math.round(P.x); break; }
    let seen = 0; for (const e of live) { const b = H.box(e, e.boss ? 2.2 : 1.8), on = b && b[2] > 0 && b[0] < 1; if (on) seen++; off.set(e, on ? 0 : (off.get(e) || 0) + 2 * dt); if (off.get(e) > 6) lost = e.id;
      if (on && k) { const x = Math.min(b[2], k[2]) - Math.max(b[0], k[0]), y = Math.min(b[3], k[3]) - Math.max(b[1], k[1]), c = x > 0 && y > 0 ? x * y / ((b[2] - b[0]) * (b[3] - b[1])) : 0, a = hid[e.boss ? 'boss' : 'men'] ||= [0, 0]; a[0]++; if (c > .6 && k[4] < b[4]) a[1]++; } }
    if (!seen && /\b(HIM|HIS|HE|DOG|GROUP)\b/.test(S.way.word || '')) words++; }
  const share = k => hid[k] ? +(hid[k][1] / hid[k][0]).toFixed(3) : 0;
  return { red, lines: [['the street is won', S.end && S.end.cleared ? 1 : 0, 1, 1], ['foes lost off the picture for 6 s', lost ? 1 : 0, 0, 0], ['share of time a man is hidden behind Kai', share('men'), 0, .05], ['share of time the boss is hidden behind Kai', share('boss'), 0, .18], ['seconds of words about a foe nobody sees', +(words * 2 * dt).toFixed(1), 0, .5]] }; };
const WILD = () => { const red = {}, run = (dt, secs, f) => { const S = H.start(); H.bot(f); for (let n = 0; n < secs / dt / 3 && !S.end; n++) { H.step(dt, 3); H.sane(red, dt); } };
  run(1 / 30, 45, (S, i) => { S.P.hp = S.P.max; for (const k of ['l', 'r', 'u', 'd', 'fire', 'jump', 'melee', 'dash', 'bomb', 'guard']) if (Math.random() < .5) { i[k] = 1; if (Math.random() < .1) i[k + 'P'] = 1; } });
  run(1 / 30, 20, (S, i) => { S.P.hp = S.P.max; i.r = i.fire = 1; }); run(1 / 30, 12, (S, i) => { S.P.hp = S.P.max; i.l = i.fire = 1; }); run(.05, 30, H.honest); return { red, lines: [] }; };
const TOUCH = () => { const { F } = H, red = {}, lines = [], L = F._in.L(); let S = H.start(); H.bot(null); const step = n => { for (let i = 0; i < n; i++) { F.S.P.hp = F.S.P.max; H.step(1 / 30); } };
  const press = (b, t) => b.dispatchEvent(new PointerEvent(t, { pointerId: 7, bubbles: true })), one = (k, read) => { const b = L.btn[k], v0 = read(); press(b, 'pointerdown'); let m = 0; for (let i = 0; i < 10; i++) { step(1); m = Math.max(m, Math.abs(read() - v0)); } press(b, 'pointerup'); step(30); if (!m) red['button does nothing: ' + k] = 1; };
  step(30); lines.push(['empty BOMB button: how strongly it shows', +getComputedStyle(L.btn.bomb).opacity, .2, .5]);
  one('jump', () => F.S.P.y); one('melee', () => F.S.P.mel > 0 ? 1 : 0); one('dash', () => F.S.P.dash > 0 ? 1 : 0); one('guard', () => F.S.gd && F.S.gd.on ? 1 : 0); S.P.bombs = 2; step(2); lines.push(['full BOMB button', +getComputedStyle(L.btn.bomb).opacity, 1, 1]); one('bomb', () => F.S.P.bombs);
  for (const b of Object.values(L.btn)) if (!b.hidden) { const r = b.getBoundingClientRect(); if (r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) red['button outside the screen: ' + b.id] = 1; }
  const id = x => document.getElementById(x); id('fPause').click(); const t = S.time; step(10); if (S.time !== t) red['pause does not stop'] = 1; id('fAuto').click(); if (L.btn.fire.hidden) red['FIRE missing with auto-fire off'] = 1; id('fAuto').click(); id('fResume').click(); step(5); if (S.time === t) red['RESUME does nothing'] = 1;
  id('fPause').click(); id('fRetry').click(); if (F.S === S || F.S.time > .1) red['RETRY does not restart'] = 1; F.S.sim = 1; step(5); id('fPause').click(); id('fQuit').click(); if (F.on) red['QUIT does not leave'] = 1; return { red, lines }; };
const KEYB = () => { const { F } = H, red = {}, S = H.start(); H.bot(null); const step = n => { for (let i = 0; i < n; i++) { S.P.hp = S.P.max; H.step(1 / 30); } }, P = S.P; step(30); P.bombs = 3;
  for (const [code, read] of [['ArrowRight', () => P.x], ['KeyA', () => P.x], ['KeyW', () => P.z], ['KeyS', () => P.z], ['KeyJ', () => S.pb.length], ['Space', () => P.y], ['KeyK', () => P.y], ['KeyL', () => P.mel > 0 ? 1 : 0], ['KeyI', () => S.gd && S.gd.on ? 1 : 0], ['ShiftLeft', () => P.dash > 0 ? 1 : 0], ['KeyG', () => P.bombs]]) {
    const v0 = read(); dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); let m = 0; for (let i = 0; i < 10; i++) { step(1); m = Math.max(m, Math.abs(read() - v0)); } dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); step(30); if (!m) red['key does nothing: ' + code] = 1; }
  return { red, lines: [] }; };
(async () => { const t0 = Date.now(), srv = http.createServer((a, r) => { let p = path.join(dir, decodeURIComponent(a.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); }); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const br = await PW.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  // one page for all: the street's shaders take half a minute to build, only once
  const c = await br.newContext({ viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, userAgent: UA }), p = await c.newPage(), errs = [], out = [];
  p.on('pageerror', e => errs.push(e.message.slice(0, 160))); await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await p.addInitScript(() => { for (const n of ['fillRect', 'fillText', 'strokeText', 'drawImage', 'fill', 'stroke']) { const o = CanvasRenderingContext2D.prototype[n]; CanvasRenderingContext2D.prototype[n] = function () { if (!window.__skip) return o.apply(this, arguments); }; } for (const n of ['drawArrays', 'drawArraysInstanced', 'drawElements', 'drawElementsInstanced', 'blitFramebuffer', 'generateMipmap', 'clear']) { const o = WebGL2RenderingContext.prototype[n]; WebGL2RenderingContext.prototype[n] = function () { if (!window.__skip || window.AVST && AVST.making) return o.apply(this, arguments); }; } try { localStorage.setItem('mnr_tipdone', 'true'); localStorage.setItem('mnr_fscard', '99'); } catch (e) { } });
  await p.goto(`http://127.0.0.1:${srv.address().port}/?look=new&street=new&sky=avenue&film=0&shot=1&nomusic=1&sim=1&hseed=${process.env.SEED || 99}`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__mnr && document.documentElement.classList.contains('rdy'), null, { timeout: 60000 });
  const on = await p.evaluate(PAGE), cdp = await c.newCDPSession(p);
  for (const [name, size, fn] of on === 'on' ? [['fight', [402, 874], FIGHT], ['wild', [402, 874], WILD], ['touch', [402, 760], TOUCH], ['keys', [1366, 768], KEYB]] : []) { await cdp.send('Emulation.setDeviceMetricsOverride', { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: size[0] < 700 }); await p.evaluate(() => { window.__skip = 0; H.F.layout(); window.__skip = 1; }); out.push([name, await p.evaluate(fn)]); }
  if (on !== 'on') out.push(['start', { red: { [on]: 1 }, lines: [] }]); if (errs.length) out.push(['page', { red: { ['errors: ' + errs[0]]: errs.length }, lines: [] }]);
  let bad = 0; for (const [name, r] of out) { for (const [n, v, lo, hi] of r.lines) { const ok = v >= lo && v <= hi; if (!ok) bad++; console.log(`${ok ? 'ok ' : 'RED'} ${name.padEnd(6)} ${n.padEnd(46)} ${String(v).padStart(6)}   wanted ${lo} to ${hi}`); }
    const k = Object.entries(r.red); for (const [n, v] of k) console.log(`RED ${name.padEnd(6)} ${n}: ${v}`); bad += k.length; if (!k.length) console.log(`ok  ${name.padEnd(6)} nothing broken`); }
  console.log(`${bad ? 'RED ' + bad : 'GREEN'} hunt foot (${((Date.now() - t0) / 1000).toFixed(0)} s)`); await br.close(); srv.close(); process.exit(bad ? 1 : 0); })().catch(e => { console.log('RED', e.stack); process.exit(1); });
