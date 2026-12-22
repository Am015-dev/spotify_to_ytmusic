// Every Menu item with real input: node menu-test.js [WxH]   (URL env = served build). Prints FAIL lines and one PASS/FAIL summary.
const { chromium } = require('playwright'); const A = process.argv.slice(2), sz = (A.find(a => /^\d+x\d+$/.test(a)) || '390x763').split('x').map(Number);
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL', m); } };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.PW_CHROME || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] }); const touch = sz[0] < 900;
  const ctx = await b.newContext({ viewport: { width: sz[0], height: sz[1] }, hasTouch: touch, isMobile: touch }); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.setItem('sw_seen', '1'); localStorage.setItem('gns-prefs', JSON.stringify({ anim: 'off', ai: 'fast' })); } catch (e) { } });
  const tap = async el => { await el.scrollIntoViewIfNeeded().catch(() => { }); const bb = await el.boundingBox(); if (touch) await pg.touchscreen.tap(bb.x + bb.width / 2, bb.y + bb.height / 2); else await pg.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await pg.waitForTimeout(450); };
  const tapSel = async s => { const el = await pg.$(s); if (!el) throw new Error('missing ' + s); await tap(el); };
  const tapText = async (scope, t) => { const el = await pg.$(scope + ' button:has-text("' + t + '")'); if (!el) throw new Error('missing button ' + t); await tap(el); };
  await pg.goto(process.env.URL || 'http://localhost:8731/index.html'); await pg.waitForTimeout(600);
  await tapSel('[data-a=start]'); await tapText('#start', 'Normal'); await pg.waitForFunction(() => !!G && UI.started, null, { timeout: 5000 });
  const openMenu = async () => { for (let i = 0; i < 6 && !await pg.evaluate(() => GX.open === 'setd'); i++) {   // a goal card or a resting rival may take the first tap
    await tapSel('[data-gx=setd]'); await pg.waitForTimeout(350); if (await pg.evaluate(() => GX.open === 'setd')) break;
    const go = pg.locator('button:visible', { hasText: /^(Start|Begin|Let.s|Got it|OK|Tap to go on)/ }).first(); if (await go.count()) await go.click({ timeout: 1000 }).catch(() => { }); await pg.waitForTimeout(300); } };
  await openMenu();
  const items = await pg.evaluate(() => [...document.querySelectorAll('#setd .gx-mi')].map(e => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), x: r.x, y: r.y, h: r.height, sw: e.scrollWidth, cw: e.clientWidth }; }));
  ok(items.map(c => c.t).join() === 'Continue,Rules,First game,Settings,New game,Leave', 'the menu has its six entries: ' + items.map(c => c.t).join());
  ok(items.every((c, i) => c.h >= 44 && c.x === items[0].x && c.sw <= c.cw + 1 && (!i || c.y >= items[i - 1].y + items[i - 1].h)), 'the entries stand on one edge, do not overlap or overflow ' + JSON.stringify(items.slice(0, 3)));
  await tapText('#setd', 'Settings'); await pg.waitForTimeout(200);
  ok(await pg.evaluate(() => [...document.querySelectorAll('#setd .gx-sec-t,#setd h3,#setd .gx-row-l')].filter(e => e.textContent.trim() === 'Game').length <= 1), 'no duplicate Game heading');
  ok(!(await pg.evaluate(() => /Silent until/.test(document.body.innerText))), 'no developer text about music files');
  for (const s of ['Sound', 'Speed', 'Help', 'Accessibility', 'About']) ok(await pg.evaluate(s => [...document.querySelectorAll('#setd .gx-sec h3')].some(e => e.textContent.trim() === s), s), 'Settings has ' + s);
  const snd = await pg.evaluate(() => UI.sound); const tg = await pg.$('#setd .gx-tg'); if (tg) { await tap(tg); ok(await pg.evaluate(s => UI.sound !== s, snd), 'Sound effects toggle works'); await tap(tg); }
  await tapText('#setd', 'Back to the menu'); await pg.waitForTimeout(200);
  await tapText('#setd', 'Rules'); ok(await pg.evaluate(() => /How to play/.test(document.querySelector('#rulesd').innerText) && !document.querySelector('#rulesd').hidden), 'Menu > Rules opens How to play');
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(400);
  await openMenu(); await tapText('#setd', 'First game'); await tapText('#setd', 'Tap again'); await pg.waitForFunction(() => !!G && !!UI.tutorial && !!window.GXT2, null, { timeout: 5000 }).then(() => ok(true, 'Menu > First game starts'), () => ok(false, 'Menu > First game starts'));
  await pg.evaluate(() => { try { GXT.stop && GXT.stop(); } catch (e) { } }); const sk = await pg.$('.gxt-skip, button:has-text("Skip tutorial")'); if (sk) await tap(sk); await pg.waitForTimeout(500);
  if (!(await pg.evaluate(() => !!G && UI.started && !UI.tutorial && !UI.coach))) { await pg.evaluate(() => newGame('vs', { lvl: 'normal' })); }
  await openMenu(); await pg.evaluate(() => { window.__g = G; }); await tapText('#setd', 'New game'); ok(await pg.evaluate(() => !!G && UI.started), 'first New game tap keeps the game and asks to tap again'); ok(!!(await pg.$('#setd button:has-text("Tap again")')), 'New game asks for confirmation');
  await tapText('#setd', 'Tap again'); ok(await pg.evaluate(() => !!G && G !== window.__g && UI.started), 'second New game tap starts a fresh game');
  await openMenu(); await tapText('#setd', 'Leave'); ok(await pg.evaluate(() => !document.querySelector('#start').hidden), 'Menu > Leave shows the title screen');
  const bad = errs.filter(e => !/favicon|manifest/.test(e)); ok(bad.length === 0, 'no page errors ' + JSON.stringify(bad.slice(0, 2)));
  console.log((fails ? 'FAIL ' : 'PASS ') + 'menu-test ' + sz.join('x') + ' (' + n + ' checks)'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL menu-test crashed:', e.message); process.exit(1); });
