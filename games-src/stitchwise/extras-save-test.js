// The extra boxes outside a game: the default, remembered switches, saved games, two players, old saves, the look. node extras-save-test.js   (URL env = served build)
const { chromium } = require('playwright');
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL', m); } };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.PW_CHROME || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
  const pg = await (await b.newContext({ viewport: { width: 402, height: 724 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' })).newPage(), errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  const URL0 = process.env.URL || 'http://127.0.0.1:8731/stitchwise/', open = async () => { await pg.goto(URL0); await pg.waitForTimeout(500); };
  const tap = async s => { const e = pg.locator(s).first(); await e.scrollIntoViewIfNeeded(); await e.tap(); await pg.waitForTimeout(120); };
  const state = () => pg.evaluate(() => JSON.stringify([G.five, G.solo, G.pos, G.btn, G.ring, G.owned, G.board, UI.names]));
  await open(); await pg.evaluate(() => { localStorage.sw_seen = '1'; localStorage.setItem('gns-prefs', JSON.stringify({ anim: 'off', ai: 'fast' })); }); await open();

  // the default (no memory yet): the small ribbon is on, the paper rival is off; the title and the set-up say so
  ok(await pg.evaluate(() => XT.on.five === true && XT.on.solo === false), 'a fresh start: small ribbon on, paper rival off');
  ok(/With 1 extra: small ribbon/.test(await pg.textContent('#start')), 'the title says the ribbon is on');
  await tap('[data-a=start]');
  ok(await pg.getAttribute('[role=switch][aria-label="Small ribbon"]', 'aria-checked') === 'true' && await pg.getAttribute('[role=switch][aria-label="Paper rival"]', 'aria-checked') === 'false', 'the switches show the default');
  ok(await pg.textContent('.xsum') === 'With 1 extra: small ribbon', 'the set-up line says what is on');
  await tap('#start .menu .btn.go'); ok(await pg.evaluate(() => G.five === null && !G.solo), 'a new game starts with the ribbon');
  await open();

  // Base box only: both off, the game has no trace of the boxes, the title says Base box only
  await tap('[data-a=start]'); await tap('#start .xpresets .btn:has-text("Base box only")');
  ok(await pg.evaluate(() => XT.on.five === false && XT.on.solo === false), 'Base box only turns both off');
  ok(await pg.textContent('.xsum') === 'Base box only', 'the set-up line says Base box only');
  await tap('#start .menu .btn.go'); ok(await pg.evaluate(() => !('five' in G) && !('solo' in G) && G.btn.join() === '5,5'), 'off: a plain game');
  const plain = await pg.evaluate(() => localStorage.sw_save); await open();
  ok(!/ribbon|paper/i.test(await pg.textContent('#start')) && /Base box only/.test(await pg.textContent('#start')), 'the title is silent about the boxes and says Base box only');

  // both on, remembered, said on the title, saved and resumed
  await tap('[data-a=start]'); await tap('[aria-label="Small ribbon"]'); await tap('[aria-label="Paper rival"]'); await tap('[aria-label="Level"] [data-v="4"]'); await tap('[aria-label="Cards"] [data-v="plan"]'); await open();
  ok(/With 2 extras: small ribbon, paper rival/.test(await pg.textContent('#start')), 'the title says what is on');
  await tap('[data-a=start]'); ok(await pg.getAttribute('[aria-label="Level"] [data-v="4"]', 'aria-pressed') === 'true' && await pg.getAttribute('[aria-label="Cards"] [data-v="plan"]', 'aria-pressed') === 'true', 'level and cards are remembered');
  await tap('#start .menu .btn.go'); await tap('[data-a=goalok]');
  for (let i = 0; i < 6; i++) { await pg.waitForFunction(() => !UI.busy && isHuman(swWho(G)), null, { timeout: 8000 }); await pg.evaluate(() => act(aiMove(G, 'hard', swRng(3)))); await pg.waitForTimeout(150); }
  await pg.waitForFunction(() => !UI.busy && isHuman(swWho(G)), null, { timeout: 8000 });
  ok(await pg.evaluate(() => G.solo.lvl === 4 && G.solo.deck === 'plan' && G.five === null && G.owned[1].length + G.solo.disc.length > 2), 'level 4 with open cards is played');
  const before = await state(); await open(); await tap('[data-a=resume]'); ok(await state() === before, 'the saved game comes back as it was'); ok(await pg.evaluate(() => UI.names[1] === XT.name()), 'with its rival');
  const look = await pg.evaluate(() => CLOTH.on); await open(); await pg.evaluate(l => { localStorage.sw_look = l ? 'classic' : 'fabric'; }, look); await open(); await tap('[data-a=resume]'); ok(await state() === before && await pg.evaluate(() => CLOTH.on) !== look, 'also in the other look');
  ok(await pg.locator('#pills .pstrip[data-seat="1"]').count() === 1, 'the table stands');

  // two players: the ribbon goes along, the paper rival stays at home; tutorial and journey know neither
  await open(); await tap('[data-a=start]'); await tap('#start .menu .btn:has-text("Two players")'); ok(await pg.evaluate(() => UI.mode === 'hot' && G.five === null && !G.solo), 'two players: ribbon only');
  await pg.evaluate(() => { JY.play(0, { seed: 11 }); }); ok(await pg.evaluate(() => !('five' in G) && !G.solo), 'journey: untouched');
  await pg.evaluate(() => { tutStart(); }); await pg.waitForTimeout(300); ok(await pg.evaluate(() => !('five' in G) && !G.solo), 'first game: untouched');

  // a save from before the boxes: its memory has no v:2, so its switch is ignored once and the ribbon is on; its other choices are kept
  await pg.evaluate(s => { localStorage.sw_save = s; localStorage.sw_extras = '{"five":false,"solo":true,"lvl":3,"deck":"plan"}'; }, plain); await open();
  ok(await pg.evaluate(() => XT.on.five === true && XT.on.solo === true && XT.on.lvl === 3 && XT.on.deck === 'plan'), 'an old memory without v:2: ribbon on, level and cards kept');
  ok(await pg.evaluate(() => JSON.parse(localStorage.sw_extras).v === 2), 'the old memory is written again with v:2');
  await tap('[data-a=start]'); await tap('#start .xpresets .btn:has-text("Base box only")'); await open();
  ok(await pg.evaluate(() => XT.on.five === false && XT.on.solo === false && JSON.parse(localStorage.sw_extras).v === 2), 'the player choice to turn it off is remembered');

  // a broken memory of the switches: no v:2, so the ribbon is on; nothing else is trusted
  await pg.evaluate(s => { localStorage.sw_save = s; localStorage.sw_extras = '{"five":"x","solo":1,"lvl":99,"deck":"?"}'; }, plain); await open();
  ok(await pg.evaluate(() => XT.on.five === true && !XT.on.solo && XT.on.lvl === 1 && XT.on.deck === 'plain'), 'a broken memory: ribbon on by default, the rest off'); await tap('[data-a=resume]'); ok(await pg.evaluate(() => !!G && !('five' in G) && !swCheck(G)), 'an old save loads');

  // the rival's caption never lies over the track: upright, turned sideways while it waits, and turned back
  await pg.evaluate(() => localStorage.setItem('gns-prefs', JSON.stringify({ anim: 'fast', ai: 'fast' }))); await open();
  await pg.evaluate(() => { newGame('vs', { lvl: 'easy', seed: 11, first: 1 }); }); await pg.waitForSelector('#rvrest', { timeout: 8000 });
  for (const [w, h] of [[402, 724], [844, 390], [402, 724], [724, 402]]) { await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(500); const r = await pg.evaluate(() => { const a = document.querySelector('#rvrest').getBoundingClientRect(), b = document.querySelector('#track').getBoundingClientRect(); return { over: a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top, out: a.left < 0 || a.right > innerWidth || a.bottom > innerHeight }; }); ok(!r.over && !r.out, 'the caption at ' + w + 'x' + h + ' ' + JSON.stringify(r)); }
  ok(!errs.length, 'page errors ' + errs.slice(0, 2));
  console.log((fails ? 'FAIL' : 'PASS') + ' extras-save (' + n + ' checks)'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL extras-save stopped:', e.message.slice(0, 300)); process.exit(1); });
