#!/usr/bin/env node
// PRESS gate: every action button, pressed with real touches (alone and as a second finger while the first steers), does something visible within 100 ms
// (the effect, or a red ring on the button). Flight + street, 402x670 and 763x390, new and classic look. Under one minute.
//   NODE_PATH=$(npm root -g) node games-src/nightrun/qa/press-test.js    env: GAME_DIR=<built game>  SHOTS=<dir for screenshots>
const PW = require(process.env.PW || 'playwright'), path = require('path'), net = require('net'), cp = require('child_process');
const GAME_DIR = process.env.GAME_DIR || path.resolve(__dirname, '../../../games/mainhattan-nightrun');
const freePort = () => new Promise(r => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => r(p)); }); });
let fails = 0, passes = 0;
(async () => {
  const port = await freePort(), srv = cp.spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', GAME_DIR], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 500)); const br = await PW.chromium.launch();
  for (const [w, h, look] of [[402, 670, 'new'], [763, 390, 'new'], [402, 670, 'classic'], [763, 390, 'classic']]) {
    const tag = `${w}x${h} ${look}`, ctx = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
    p.on('pageerror', e => { fails++; console.log('FAIL page error ' + tag + ': ' + e.message); });
    await p.goto(`http://127.0.0.1:${port}/index.html?sim=1&all=1&look=${look}`); await p.waitForFunction(() => window.__mnr && __mnr.TR.list.length > 0);
    const line = (ok, s) => { if (ok) passes++; else { fails++; console.log('FAIL ' + tag + ' ' + s); } };
    const centre = id => p.evaluate(id => { const e = document.getElementById(id), b = e && e.getBoundingClientRect(); return b && b.width >= 44 && b.x >= 0 && b.y >= 0 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1 ? { x: b.x + b.width / 2, y: b.y + b.height / 2 } : null; }, id);
    // tap a button (second = a first finger already steers), run 100 ms of game time, read the result
    const press = async (id, sim, read, second, shot) => {
      const c = await centre(id); if (!c) return null;
      const f1 = second ? [{ x: second.x, y: second.y, id: 1 }] : [];
      if (second) await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: f1 });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [...f1, { ...c, id: 2 }] });
      if (id === 'bPwr') await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });   // the power slot acts on release (a long hold means swap)
      await p.evaluate(sim);
      const r = await p.evaluate(read);
      const no = await p.evaluate(id => { const e = document.getElementById(id), t = e.querySelector('.btW'); return { no: e.classList.contains('btNo'), t: t ? t.textContent : '' }; }, id);
      if (shot && process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, `${shot}-${w}-${look}.png`) });
      if (id !== 'bPwr') await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await p.evaluate(id => { const e = document.getElementById(id); e.classList.remove('btNo'); }, id);
      return { ...r, ...no };
    };
    /* ---- flight ---- */
    await p.evaluate(() => { const m = __mnr; m.startStory(3); m.simOn(true); m.god = true; for (let i = 0; i < 90; i++) m.step(1 / 60); });
    const steer = { x: w * .3, y: h * .35 };
    const reset = (o) => p.evaluate(o => { const m = __mnr, G = m.G, P = m.P, S = ABIL.st(); G.en = []; G.eb = []; G.pk = []; G.waveT = 99; G.waveWait = 1; G.tm = null; TIM.st(); if (window.CTR) CTR.noAuto = 1;
      P.dashT = 0; S.n = 3; S.r = 0; P.emp = 2; S.m = .4; S.rings = []; if (G.pw) G.pw.act = []; if (G.abx) G.abx.cd = 0; Object.assign(S, o.ab || {}); if (o.emp != null) P.emp = o.emp; if (o.hl) G.tm.hl = o.hl; m.step(1 / 60); }, o);
    const sim = () => { for (let i = 0; i < 6; i++) __mnr.step(1 / 60); };
    const rd = () => ({ n: ABIL.st().n, emp: __mnr.P.emp, dash: __mnr.P.dashT > 0, rings: ABIL.st().rings.length });
    for (const second of [null, steer]) {
      const k = second ? ' (2nd finger)' : '';
      await reset({}); let r = await press('bDash', sim, rd, second, second ? null : 'dash');
      line(r && r.dash && r.n === 2 && !r.no, `DASH ready fires${k} ${JSON.stringify(r)}`);
      await reset({ ab: { n: 0 } }); r = await press('bDash', sim, rd, second, second ? null : 'dash-empty');
      line(r && !r.dash && r.no && /s$/.test(r.t), `DASH without charge shows on the button${k} ${JSON.stringify(r)}`);
      await reset({ hl: 2 }); r = await press('bDash', sim, rd, second);
      line(r && !r.dash && r.no && /s$/.test(r.t), `DASH overheated shows on the button${k} ${JSON.stringify(r)}`);
      await reset({ hl: 2 }); r = await press('bEmp', sim, rd, second, second ? null : 'emp');
      line(r && r.emp < 2 && r.rings > 0 && !r.no, `EMP fires, also while DASH is overheated${k} ${JSON.stringify(r)}`);
      await reset({ emp: 0 }); r = await press('bEmp', sim, rd, second);
      line(r && r.no && /%$/.test(r.t), `EMP without charge shows on the button${k} ${JSON.stringify(r)}`);
    }
    const keys = await p.evaluate(() => [...new Set(['drum', 'tempo', 'slow', 'drop', ...Object.keys(ABIL.MOD), ...Object.keys(ABIL.EMOD), ...Object.keys(window.PWX ? PWX.K : {})])]);
    const bad = []; let held = 0;
    for (let i = 0; i < keys.length; i++) {
      await reset({}); const has = await p.evaluate(k => { try { __mnr.PW.give(k); } catch (e) { return false; } __mnr.step(1 / 60); return !!ABUP.held(true); }, keys[i]);
      if (!has) continue; held++; const u0 = await p.evaluate(() => ABUP.stat.use);
      const r = await press('bPwr', sim, () => ({ use: ABUP.stat.use, fx: __mnr.P.inv > 0 || ABUP.r().shT > 0 || !!ABIL.st().bub || __mnr.G.pb.length > 0 }), i % 2 ? steer : null, i ? null : 'pwr');
      if (!(r && r.use === u0 + 1 && r.fx)) bad.push(keys[i] + ' ' + JSON.stringify(r));
    }
    line(held > 0 && !bad.length, `power button uses every power it holds (${held}) ${bad.join('; ')}`);
    { await reset({}); await p.evaluate(() => { __mnr.PW.give('nova'); __mnr.step(1 / 60); ABUP.r().cd = __mnr.G.t + 9; ABUP.trade(); });
      const r = await p.evaluate(() => { const e = document.getElementById('bPwr'), t = e.querySelector('.btW'); return { no: e.classList.contains('btNo'), t: t && t.textContent }; });
      line(r.no && /s$/.test(r.t), `power swap on cooldown shows on the button ${JSON.stringify(r)}`); }
    /* ---- street ---- */
    await p.evaluate(() => { __mnr.abort(); RET.tale = false; FOOT.start('zeil'); FOOT.sim(1.5, 1 / 60); });
    const fr = (o) => p.evaluate(o => { const S = FOOT.S, P = S.P; S.E = []; S.eb = []; S.bombsL = []; S.fx = []; P.hp = P.max; if (S.gd) Object.assign(S.gd, { on: 0, cd: 0, m: 1 }); Object.assign(P, { y: P.y, hs: 0, dash: 0, dashCd: 0, melCd: 0, mel: 0, bombs: 3, inv: 9 }); FOOT.sim(1, 1 / 60); S.E = []; Object.assign(P, o.P || {}); if (o.gcd && S.gd) S.gd.cd = o.gcd; }, o);
    const fsim = () => { FOOT.sim(2 / 60, 1 / 60); window.__seen = { g: !!(FOOT.S.gd && FOOT.S.gd.on) }; FOOT.sim(4 / 60, 1 / 60); };
    const frd = () => { const S = FOOT.S, P = S.P; return { up: !P.onGround, mel: P.melCd > 0, dash: P.dashCd > 0, bombs: P.bombs, thrown: S.bombsL.length + S.fx.length, guard: __seen.g }; };
    const stick = await centre('fStick');
    const ST = [
      ['fJump', 'JUMP', {}, r => r.up, { P: { y: 100, onGround: false, vy: -50 } }],
      ['fMelee', 'KNIFE', {}, r => r.mel, { P: { melCd: 2 } }],
      ['fDash', 'DASH', {}, r => r.dash, { P: { dashCd: 2 } }],
      ['fBomb', 'BOMB', {}, r => r.bombs === 2, { P: { bombs: 0 } }],
      ['fGuard', 'GUARD', {}, r => r.guard, { gcd: 2 }]];
    for (const [id, name, ok0, done, no] of ST) for (const second of [null, stick]) {
      const k = second ? ' (2nd finger)' : '';
      await fr(ok0); let r = await press(id, fsim, frd, second, second ? null : 'st-' + name);
      line(r && done(r) && !r.no, `street ${name} acts${k} ${JSON.stringify(r)}`);
      await fr(no); r = await press(id, fsim, frd, second);
      line(r && r.no, `street ${name} refused shows on the button${k} ${JSON.stringify(r)}`);
    }
    await fr({ P: { hs: .05 } }); const r = await press('fMelee', fsim, frd);
    line(r && r.mel, `street press during the hit freeze is not lost ${JSON.stringify(r)}`);
    await ctx.close();
  }
  await br.close(); srv.kill(); console.log(`${fails ? 'FAIL' : 'PASS'} press-test: ${passes} passed, ${fails} failed`); process.exit(fails ? 1 : 0);
})();
