/* Everybody of the 3D street in one row, close: GAME_DIR=<build> node qa/avenue-street-cast.js <out.png> [poses: name:st,...]  each figure stands in the real street and light (AVST.near), posed by its own game state.
   Rows: idle, then the wind-up, then the blow. */
const L = require('./lib.js'); let G; const [, , out, which = '0'] = process.argv;
(async () => { const g = G = await L.boot(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']);
  const p = await L.open(g.br, g.base, 1800, 620, '?nomusic=1&look=new&street=new&sky=avenue&film=0', null, false);
  p.on('console', m => { if (/street:/.test(m.text())) console.log(m.text().slice(0, 600)); });
  await p.evaluate(() => { __mnr.RET.tale = false; FOOT.start('zeil'); FOOT.S.sim = 1; FOOT.S.paused = true; }); await p.waitForFunction(() => FILMV.on || FILMV.why, null, { timeout: 40000 });
  const r = await p.evaluate(w => { const S = FOOT.S, c = FOOT._in.L().ctx, P = S.P; const ST = [['idle', 'idle', 'idle', 'idle', 'idle', 'idle', 'idle'], ['crouch', 'pop', 'wind', 'wind', 'wind', 'wind', 'sb_tel'], ['lunge', 'pop', 'bash', 'charge', 'dash', 'pounce', 'sb_go']][w];
    S.time = 50; P.x = 900; P.z = .5; S.camX = 800; S.way = S.way || null; const ids = ['rusher', 'gunner', 'guard', 'heavy', 'sninja', 'shound', 'bigheavy'], hs = { rusher: 62, gunner: 64, guard: 66, heavy: 84, sninja: 66, shound: 40, bigheavy: 96 }, xs = [985, 1070, 1160, 1265, 1360, 1455, 1570];
    S.E = ids.map((id, i) => ({ id, x: xs[i], y: 470, z: .5, h: hs[id], w: 40, facing: -1, state: ST[i], tele: w == 1 ? .1 : 0, sbT: w == 1 ? .1 : 0, atk: 'swing', boss: id === 'bigheavy', seen: 1, hp: 5, sT: .1 }));
    AVST.near = [18.6, 1.25, 0, 4.3]; for (let k = 0; k < 25; k++) { S.time += 1 / 60; if (w == 1) S.E.forEach(e => { e.tele = e.sbT = Math.max(.05, .6 - k * .025); }); if (k < 24) { const q = gls(false); FOOT.look.draw(c); gls(true); } else { P.shotT = w == 2 ? .12 : 0; FOOT.look.draw(c); } }
    function gls(on) { const G = WebGL2RenderingContext.prototype; if (!on) { gls.a = G.drawArrays; gls.b = G.drawArraysInstanced; G.drawArrays = G.drawArraysInstanced = () => { }; } else { G.drawArrays = gls.a; G.drawArraysInstanced = gls.b; } } document.getElementById('film').getContext('webgl2').finish(); return AVST.why + JSON.stringify(AVST.stat); }, +which);
  await p.screenshot({ path: out }); console.log(which, r, p.errs.slice(0, 2)); await g.close(); process.exit(); })().catch(e => { console.log('FAIL', e.message.slice(0, 400)); if (G) G.close(); setTimeout(() => process.exit(1), 300); });
