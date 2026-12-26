// The title and "Maps and options": what is on at the first visit, base box only, all extras, ways to play, memory. node tools/extras-ui.js (run build.py first)
const path = require('path'), assert = require('assert'), { chromium } = require('playwright');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 402, height: 724 } }), errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { if (!sessionStorage.x) { sessionStorage.x = 1; localStorage.setItem('vt_opt', '{"salt":0,"forum":0,"team":1}'); } });   // the choice saved by the old version does not count
  const open = async () => { await pg.goto('file://' + path.join(__dirname, '..', 'via-tessera.html')); await pg.waitForSelector('#tvs'); }, line = () => pg.textContent('.tinfo');
  const start = async () => { await pg.click('#tvs'); const g = await pg.evaluate(() => ({ np: G.np, map: G.map, salt: !!G.salt, tiles: G.forum ? G.forum.n : 0, venus: !!G.venus, mk: G.mk && G.mk.b, team: !!G.team, lone: G.lone && G.lone.mode, early: !!G.early, rich: !!G.rich })); await open(); return g; };
  await open(); assert.match(await line(), /With 5 extras/); assert.match(await pg.textContent('#tvs'), /with 5 extras/);
  assert.deepStrictEqual(await start(), { np: 2, map: 'small', salt: true, tiles: 31, venus: true, mk: 'coast', team: false, lone: undefined, early: false, rich: false });
  await pg.click('#tbox'); await pg.click('[data-opt="hill"]'); await pg.click('#drawer [data-x]'); let g = await start(); assert.strictEqual(g.mk, 'hill');   // one side of the board at a time, and it is remembered
  for (const [np, way, want] of [[1, 'solo', 'solo'], [1, 'camp', 'solo'], [2, 'coop', 'coop'], [2, 'third', 'third']]) { await pg.click(`[data-np="${np}"]`); await pg.click(`[data-way="${way}"]`); assert.match(await line(), /With 2 extras/); g = await start(); assert.strictEqual(g.lone, want); assert.ok(!g.venus && !g.salt && !g.mk && g.tiles === 31); }
  await pg.click('#tbox'); await pg.click('[data-opt="fish"]'); await pg.click('#drawer [data-x]'); assert.strictEqual((await start()).mk, 'coast');   // his games remember their own choice
  await pg.click('[data-np="4"]'); await pg.click('[data-way="team"]'); g = await start(); assert.ok(g.team && g.np === 4 && !g.lone); await pg.click('[data-np="6"]'); g = await start(); assert.ok(g.team && g.np === 6);
  await pg.click('[data-np="5"]'); g = await start(); assert.ok(!g.team && g.np === 5 && g.venus && g.salt && g.mk === 'hill');
  await pg.click('[data-np="2"]'); await pg.click('#tbox'); await pg.click('#bxnone'); await pg.click('#drawer [data-x]'); assert.match(await line(), /Base box only/);
  assert.deepStrictEqual(await start(), { np: 2, map: 'small', salt: false, tiles: 0, venus: false, mk: undefined, team: false, lone: undefined, early: false, rich: false }); assert.match(await line(), /Base box only/);
  await pg.click('#tbox'); await pg.click('#bxall'); await pg.click('[data-map="any"]'); await pg.click('#drawer [data-x]'); assert.match(await line(), /A surprise map.*With 5 extras/);
  const maps = new Set(); for (let i = 0; i < 12; i++) maps.add((await start()).map); assert.ok(maps.size > 2, 'a surprise draws different maps');
  assert.deepStrictEqual(errs, []); await br.close(); console.log('PASS extras-ui');
})().catch(e => { console.log('FAIL extras-ui', e.message); process.exit(1); });
