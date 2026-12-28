/* The 3D street (?street=new&sky=avenue) in pictures, played by the good robot of qa/street-way.js at machine speed: only the pictures cost time.
   GAME_DIR=<build> node qa/avenue-street-shots.js <outdir> <WxH> <second,second,...|evt>   Q='film=0&step=12' SEED=4321 FROM=<x>
   evt = six moments of ONE fight in a row (the second fight: two runners), found by what happens. Prints place, enemies and what was drawn. */
const L = require('./lib.js'), fs = require('fs'), [, , out, size, when] = process.argv, [W, H] = size.split('x').map(Number);
const src = fs.readFileSync(__dirname + '/street-way.js', 'utf8'), BOT = src.slice(src.indexOf('const BOT = ') + 12, src.indexOf('\n(async')).trim().replace(/;$/, '');
let G = null;
// a pinned picture (?film=0) is drawn without any brake: on a machine without a card the title alone fills the memory. So nothing reaches the card except the pictures asked for
const GATE = () => { window.__draw = false; for (const m of ['drawArrays', 'drawArraysInstanced', 'drawElements', 'drawElementsInstanced', 'clear', 'blitFramebuffer', 'generateMipmap', 'bufferSubData', 'readPixels']) { const o = WebGL2RenderingContext.prototype[m]; WebGL2RenderingContext.prototype[m] = function () { if (window.__draw || window.AVST && AVST.making) return o.apply(this, arguments); }; } };
(async () => { fs.mkdirSync(out, { recursive: true }); const g = G = await L.boot(['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']);
  const p = await L.open(g.br, g.base, W, H, '?nomusic=1&look=new&street=new&sky=avenue&' + (process.env.Q || 'film=0'), null, W < 700, GATE);
  if (p.errs.length) console.log('ERRORS', p.errs.slice(0, 3));
  p.on('console', m => { if (/street|film|gl/i.test(m.text())) console.log('page:', m.text().slice(0, 700)); });
  await p.waitForFunction(() => { if (!window.__k) { window.__k = 1; __mnr.RET.tale = false; } return true; });
  { const t0 = Date.now(); while (!await p.evaluate(() => !!(FILMV.on || FILMV.why))) { if (Date.now() - t0 > 60000) throw Error('the look did not load in 60 s'); await L.sleep(200); } }   // the look loads while the title is shown
  await p.evaluate(([b, seed]) => { let r = seed; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; AVST.dry = true; FOOT.start('zeil'); FOOT.S.sim = 1; FOOT.S.paused = true; eval('(' + b + ')')('right'); }, [BOT, +process.env.SEED || 4321]);
  await p.waitForFunction(() => FILMV.on || FILMV.why || AVST.why, null, { timeout: 75000, polling: 50 }); { const w = await p.evaluate(() => AVST.why); if (w) throw Error('street: ' + w); }
  // one step of play = one look at the game without drawing, so that movement (springs, feet, sparks) is whole; AVST.dry keeps the card out of it
  await p.evaluate(() => { AVST.dry = true; FOOT.look.draw(FOOT._in.L().ctx); window.__go = (t, stop) => { const S = FOOT.S, c = FOOT._in.L().ctx; S.paused = false; let n = 0; while (S.time < t && !S.end && !(stop && stop(S))) { FOOT.sim(1 / 60, 1 / 60); if (t - S.time < 1.6 || stop) { FOOT.look.draw(c); } n++; } S.paused = true; return n; }; });
  const shot = async (name) => { const s = await p.evaluate(() => { window.__draw = true; AVST.dry = false; const S = FOOT.S; S.paused = true; FOOT.look.draw(FOOT._in.L().ctx); const gl = document.getElementById('film').getContext('webgl2'); gl.finish(); return S.time.toFixed(2) + ' x' + Math.round(S.P.x) + ' hp' + S.P.hp + ' ' + S.E.filter(e => !e.dead).map(e => e.id + ':' + e.state).join(',') + ' ' + JSON.stringify(AVST.stat) + ' live ' + AVST.live + ' ' + AVST.why; });
    await p.screenshot({ path: out + '/' + name + '.png' }); await p.evaluate(() => { window.__draw = false; AVST.dry = true; }); console.log(name, s); };
  if (process.env.EVAL) console.log(await p.evaluate(process.env.EVAL));
  if (when === 'evt') { const E = process.env.EVTS ? JSON.parse(process.env.EVTS) : [["hier kommt er", "S=>S.way&&S.way.next>2&&S.E.some(e=>!e.dead&&e.id==='rusher'&&e.seen&&Math.abs(e.x-S.P.x)<330)"], ['wind', "S=>S.E.some(e=>!e.dead&&e.id==='rusher'&&e.state==='crouch'&&e.tele<.3)"], ['hit', "S=>S.P.mel>0&&S.P.mel<.13"], ['fall', "S=>{const k=S.kills;if(window.__k0===undefined)window.__k0=k;return k>window.__k0-0&&(window.__kt=window.__kt||S.time)&&S.time>window.__kt+.22;}"], ['second', "S=>S.E.some(e=>!e.dead&&e.id==='rusher'&&e.seen&&(e.state==='crouch'||e.state==='lunge'))&&S.time>window.__kt+.12"], ['after', "S=>!S.E.some(e=>!e.dead)&&(window.__q=window.__q||S.time)&&S.time>window.__q+.35"]];
    for (let i = 0; i < E.length; i++) { await p.evaluate(s => window.__go(200, eval(s)), E[i][1]); await shot(String(i)); } }
  else for (const [i, t] of when.split(',').entries()) { await p.evaluate(t => window.__go(t), +t); await shot('t' + String(i).padStart(2, '0')); }
  if (p.errs.length) console.log('ERRORS', p.errs.slice(0, 3)); await g.close(); process.exit(); })().catch(e => { console.log('FAIL', e.message.slice(0, 500)); if (G) G.close(); setTimeout(() => process.exit(1), 300); });
