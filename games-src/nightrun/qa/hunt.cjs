#!/usr/bin/env node
/* HUNT, flight (29 Dec): the deep field (?shot=1) holds my ship in the front third (PMAXX 330). Everything that counted on the whole field is asked by number:
   can I reach what the game tells me to reach, does what needs closeness still work, do all stages and bosses play through without an error.
   node games-src/nightrun/qa/hunt.cjs        (builds this checkout into a temp folder; NR_DIR=<folder with index.html> uses that one)
   The rules are stepped without drawing, at machine speed. PASS / FAIL lines, exit 1 on a FAIL. */
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), cp = require('child_process');
let PW; try { PW = require('playwright'); } catch (e) { PW = require(cp.execSync('npm root -g').toString().trim() + '/playwright'); }
const ROOT = path.resolve(__dirname, '../../..'), MEDIA = path.join(ROOT, 'games/mainhattan-nightrun');
let DIR = process.env.NR_DIR, tmp = null;
if (!DIR) { DIR = tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nrhunt-')); cp.execFileSync('python3', [path.join(__dirname, '../parts/build.py')], { env: { ...process.env, NR_OUT: path.join(DIR, 'index.html') }, stdio: 'ignore' }); for (const f of ['media', 'music', 'icons']) fs.symlinkSync(path.join(MEDIA, f), path.join(DIR, f)); }
let nbad = 0; const ok = (n, pass, info) => { if (!pass) nbad++; console.log((pass ? 'PASS ' : 'FAIL ') + n + (info ? ' :: ' + String(info).slice(0, 400) : '')); };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };

/* ---- in the page: places the game sends me to, and things that need me close ---- */
const REACH = () => {
  const m = __mnr, out = [], bad = (n, list) => out.push([n, !list.length, list.join(', ')]);
  m.simOn(true); m.startStory(1); m.god = true; for (let i = 0; i < 30; i++) m.step(1 / 60);
  const G = m.G, P = m.P, MX = window.PMAXX ? PMAXX() : W - 60;
  ok0('the deep field is on', PFAR()); function ok0(n, v) { out.push([n, !!v, '']); }
  // 1. flight school: the rings
  { const s = TUT_S[0], l = []; for (let k = 0; k < 3; k++) { s.k = k; const g = s.tgt(); if (g.x > MX) l.push('ring ' + (k + 1) + ' at x ' + g.x.toFixed(0)); } s.k = 0; bad('flight school: every ring can be flown through (ship ends at ' + MX + ')', l); }
  // 2. every boss move with a safe place or a place to go: it lies where the ship can be
  const boss = (o) => Object.assign({ x: bossX(), y: H / 2, r: 50, ph: 3, bt: 0, pc: 0, hp: 999, max: 999, lasers: [], type: 'boss', t: 0 }, o);
  const run = (v, px, seed) => { BMV.reset(); G.boss = null; P.x = px; P.y = 270; const e = boss(), X = BMX(e); e.bmG = null; if (v === 'beat_floor' && seed % 2) e.bmF = 3; let sd = seed; const r0 = Math.random; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647; try { VB[v].f(e, 0, X, {}); } finally { Math.random = r0; } const h = BMV.hz.slice(), g = e.bmG; e.bmG = null; BMV.reset(); return { h, g, X }; };
  const lost = {}; const note = (v, t) => { (lost[v] = lost[v] || []).push(t); };
  for (const v of Object.keys(VB)) for (const px of [60, 170, MX]) for (let seed = 1; seed < 25; seed++) {
    let q; try { q = run(v, px, seed * 7919); } catch (e) { continue; }
    for (const z of q.h) if ((z.s === 'safecol' || z.s === 'safe') && !z.bad && z.x != null && z.x > MX) note(v, 'safe place at x ' + z.x.toFixed(0));
    const cols = q.h.filter(z => z.s === 'col' && !z.vx && z.y0 == null); if (v === 'beat_floor' && cols.length) { let free = 0; for (let x = 44; x <= MX; x += 2) if (!cols.some(z => Math.abs(x - z.x) < z.w / 2 + 6)) free++; if (!free) note(v, 'every column I can reach burns'); }
    for (const r of (q.g && q.g.rings) || []) if (r.x > MX + 20) note(v, 'ring at x ' + r.x.toFixed(0));
    if (q.g && q.g.blocks) for (const b of q.g.blocks) if (b.x - 80 > MX) note(v, 'hiding place behind x ' + b.x.toFixed(0));
  }
  bad('boss moves: the safe place / the ring is one the ship can reach', Object.entries(lost).map(([v, l]) => v + ' (' + l.length + 'x, ' + l[0] + ')'));
  // 3. the two boss gates that say "dash": a dash from the front of the field does it
  const gate = (mode) => { const e = boss({ id: 9999 }); G.boss = e; G.en = [e]; e.bp = { g: { m: mode, up: 1, tg: [], tu: G.t, t0: G.t, open: 0 }, gs: [mode], gi: 0, ch: 9, arS: {}, ar: null, dw: false }; let done = false; const r0 = BPL.resolve; BPL.resolve = () => { done = true; };
    let med = null; if (mode === 'medic') { med = en('mine', { x: e.x + 30, y: 80, wpt: 1, bpRole: 'medic' }); med.hp = 50; med.gr = 0; med.bpAt = { fx: Math.min(e.x + 30, W - 30), fy: 80, role: 'medic' }; e.bp.g.tg.push(med); G.en.push(med); }
    P.x = MX; P.y = mode === 'medic' ? (e.y + 80) / 2 : e.y; P.dashT = .15; G.empT = 0; try { NR.emit('tick', 1 / 60); } finally { BPL.resolve = r0; } G.boss = null; G.en = []; P.dashT = 0; return done; };
  bad('boss gates: EMP-OR-DASH-RAM and DASH-THE-LINK work by dash', ['emp', 'medic'].filter(g => !gate(g)));
  // 4. a dash without a direction moves the ship
  { const l = []; G.en = []; G.boss = null; for (const y of [120, 270, 420]) { P.x = MX; P.y = y; G.eb = []; for (let k = 0; k < 8; k++) G.eb.push({ x: MX - 90, y: y - 100 + k * 28, vx: 0, vy: 0, r: 5 }); const d = dashSafeDir(), nx = Math.max(44, Math.min(MX, MX + d[0] * 210)), ny = Math.max(36, Math.min(H - 54, y + d[1] * 210)); if (Math.hypot(nx - MX, ny - y) < 80) l.push('at y ' + y + ' the dash goes ' + Math.hypot(nx - MX, ny - y).toFixed(0)); } G.eb = []; bad('dash from the front edge without a direction moves the ship', l); }
  // 5. what says "close": from the front of the field it reaches a foe in the front row (545)
  { P.x = MX; P.y = 270; const e = en('drone', { x: 545, y: 270 }); e.x = 545; e.y = 270; e.gr = 0; out.push(['close-range bonus and repair: reachable against the front row', RWD.close({}, e) > 0, 'bonus ' + RWD.close({}, e).toFixed(2)]);
    P.x = 100; out.push(['close-range bonus: none from the back of the field', RWD.close({}, e) === 0, '']); }
  { const l = []; for (const L of [1, 5]) { const e = en('drone', { x: 545, y: 270 }); e.hp = e.max = 999; e.gr = 0; e.x = 545; e.y = 270; G.en = [e]; P.x = MX; P.y = 270; const eq0 = WP.eq.slice(), l0 = WP.lvOf; WP.eq = ['flame', null]; WP.lvOf = () => L; WPX.upd(.2); if (e.hp >= 999) l.push('flame L' + L + ' does not reach'); e.hp = 999; WP.arcZap(L); if (e.hp >= 999) l.push('lightning L' + L + ' does not reach (d ' + Math.hypot(e.x - P.x, e.y - P.y).toFixed(0) + ', foe ' + e.x + ' hp ' + e.hp + ')'); WP.eq = eq0; WP.lvOf = l0; } G.en = []; bad('short weapons (flame, lightning) reach the front row from the front', l); }
  // supply drop: "fly to the beacon"
  { const l = []; for (let k = 0; k < 20; k++) { FUN.ev = null; FUN.start('supply', 5); if (!FUN.ev) { l.push('no drop'); continue; } if (FUN.ev.x > MX) l.push('beacon at x ' + FUN.ev.x.toFixed(0)); } FUN.ev = null; bad('supply drop: the beacon can be flown to', l.slice(0, 2)); }
  // 6. every warning and every place to fly to is drawn in the deep view (the flat layer goes onto nothing there)
  { const l = []; let n = 0; const real = ctx, at = FILMV.at, rec = { save() { }, restore() { }, beginPath() { }, closePath() { }, moveTo() { }, lineTo() { }, setLineDash() { }, fillText() { }, stroke() { n++; }, fill() { n++; }, strokeRect() { n++; }, translate() { }, rotate() { }, strokeText() { }, rect() { } };
    const seen = (name, set) => { m.abort(); m.startStory(2); G.en = []; const undo = set(); n = 0; ctx = rec; FILMV.at = (x, y) => [x, y]; try { DRAW.ground(1); } finally { ctx = real; FILMV.at = at; } if (!n) l.push(name); if (undo) undo(); };
    seen('flight school ring', () => { m.abort(); startTut(); for (let i = 0; i < 90; i++) m.step(1 / 60); return () => m.abort(); });
    seen('edge warning', () => { WARN.push({ kind: 'rain', x: 200, b: m.G.bp }); return () => { WARN.length = 0; }; });
    seen('flanker tell', () => { FLK.tells.push({ k: 'diver', x: 200, t: .5 }); return () => { FLK.tells = []; }; });
    seen('anti-camp tell', () => { AC.tells = [{ k: 'rear', y: 200, n: 1, t: .5 }]; return () => { AC.tells = []; }; });
    seen('static beam', () => { STILL.beam = { y: 200, n: 2, fire: 0 }; return () => { STILL.beam = null; }; });
    seen('crossfire column', () => { LEG.ln = { m: { x: 200, t: .5 }, t: 0, cd: 0 }; const a = LEG.act; LEG.act = () => true; return () => { LEG.ln = null; LEG.act = a; }; });
    seen('boss signal rings', () => { m.G.boss = { bmG: { rings: [{ x: 200, y: 200, ok: 0 }] } }; return () => { m.G.boss = null; }; });
    seen('ram line', () => { m.G.en = [{ al: { ph: 'tell', gx: 100, gy: 200 }, x: 600, y: 100 }]; return () => { m.G.en = []; }; });
    seen('laser fence', () => { FUN.fence = { rows: [200], gy: 270, phase: 1, fire: 0, b0: 0 }; return () => { FUN.fence = null; }; });
    for (const [name, ev] of [['laser band', { k: 'lane', y: 200, h: 100 }], ['gate rings', { k: 'gaterun', rings: [{ x: 250, y: 200 }] }], ['supply beacon', { k: 'supply', x: 250, y: 200 }], ['rescue capsule', { k: 'rescue', x: 300, y: 200, hp: 6 }]]) seen(name, () => { FUN.ev = Object.assign({ t0: m.G.t }, ev); return () => { FUN.ev = null; }; });
    bad('warnings and places are drawn in the deep view', l); }
  return out;
};

/* ---- in the page: a stage, played rough: every edge, dash, EMP, pause, the boss called in ---- */
const PLAY = async ([n, secs, dt]) => {
  const m = __mnr; m.abort(); m.simOn(true); let sd = 77 + n; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647; m.startStory(n); const out = { n, err: [], behind: 0, outside: 0, nan: 0, boss: 0, t: 0 };
  const P0 = () => m.P, MX = PMAXX(); const spots = [[MX + 400, 270], [-200, 270], [MX + 400, -200], [170, 900], [170, 270], [MX + 400, 270]];
  for (let i = 0, N = Math.round(secs / dt); i < N; i++) {
    const G = m.G, P = P0(); if (!m.running || G.dead) break; m.god = true;
    const s = spots[Math.floor(i * dt / 2.5) % spots.length]; m.touchTo(s[0], s[1]);
    if (i % Math.round(1.7 / dt) === 0) m.press('Dash'); if (i % Math.round(9 / dt) === 1) m.press('Emp');
    if (i === Math.round(N * .5) && !m.G.boss) m.spawnBoss({}); if (i === Math.round(N * .9)) m.killBoss();
    try { m.step(dt); } catch (e) { out.err.push(e.message); break; }
    if (G.boss) out.boss = 1; out.t = G.t;
    if (P.x > MX + 1 || P.x < 0 || P.y < 0 || P.y > H) out.outside++;
    if (!isFinite(P.x + P.y)) out.nan++; for (const e of G.en) { if (!isFinite(e.x + e.y)) out.nan++; if (e.wv && e.al && e.al.ph === 'on' && e.x < MX) out.behind++; }
  }
  return out;
};

(async () => {
  const t0 = Date.now(), srv = http.createServer((a, r) => { let p = path.join(DIR, decodeURIComponent(a.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { if (!e && p.endsWith('index.html')) d = d.toString().replace('window.__mnr={', 'window.__ev=c=>eval(c);window.__mnr={');   // the game lives in one closure: the check looks inside it
 r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const br = await PW.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const open = async (W, H) => { const touch = W < 700, c = await br.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch, userAgent: touch ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' : undefined }), p = await c.newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message.slice(0, 200))); await p.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); await p.addInitScript(() => { try { localStorage.setItem('mnr_tipdone', 'true'); localStorage.setItem('mnr_fscard', '99'); } catch (e) { } });
    await p.goto(`http://127.0.0.1:${srv.address().port}/?look=new&street=new&sky=avenue&film=0&shot=1&nomusic=1&sim=1`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__mnr && document.documentElement.classList.contains('rdy'), null, { timeout: 40000 }); return p; };
  const reach = await open(402, 760); for (const [n, pass, info] of await reach.evaluate(c => __ev(c), '(' + REACH + ')()')) ok(n, pass, pass ? '' : info);
  ok('places check: no page error', !reach.errs.length, reach.errs.join(' | '));
  const N = 40, plays = [[402, 760, 1 / 60, 0], [402, 760, 1 / 20, 1], [1366, 768, 1 / 60, 2], [402, 874, 1 / 30, 3]];   // phone with browser bars, slow pictures (50 ms), laptop, tall phone
  const res = await Promise.all(plays.map(async ([W, H, dt, k]) => { const p = await open(W, H), R = []; for (let n = 1 + k; n <= N && Date.now() - t0 < 50000; n += plays.length) R.push(await p.evaluate(c => __ev(c), '(' + PLAY + ')(' + JSON.stringify([n, 45, dt]) + ')')); return { W, H, dt, R, errs: p.errs }; }));
  const all = res.flatMap(r => r.R), sum = f => all.reduce((a, r) => a + f(r), 0), errs = res.flatMap(r => r.errs.concat(r.R.flatMap(x => x.err.map(e => 'stage ' + x.n + ': ' + e))));
  console.log(`     played ${all.length} stages, ${(sum(r => r.t) / 60).toFixed(1)} min of game, ${sum(r => r.boss)} with a boss, 4 sizes`);
  ok('no error while playing', !errs.length, errs.slice(0, 3).join(' | '));
  ok('ship stays in its field', !sum(r => r.outside), sum(r => r.outside) + ' steps outside');
  ok('no thing without a place (NaN)', !sum(r => r.nan), sum(r => r.nan));
  ok('no standing foe behind the front edge of my field', !sum(r => r.behind), sum(r => r.behind) + ' foe-steps, stages ' + all.filter(r => r.behind).map(r => r.n).join(' '));
  console.log(`${nbad ? 'FAIL' : 'PASS'} hunt-flight: ${nbad} failed (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  await br.close(); srv.close(); if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); process.exit(nbad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
