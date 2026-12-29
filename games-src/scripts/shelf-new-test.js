// The three table games as pages of the shelf: node scripts/shelf-new-test.js <slug> <WxH> [base url]. Without a url: gx-serve (staged page first, files from games/).
// Title, rules, settings, start of the first game, then one whole normal game by random real touches at machine speed; faults: page error, console error, missing file.
const { chromium } = require('playwright'), gx = require('./gx-serve.js'), [, , slug, size = '402x760', url] = process.argv, [w, h] = size.split('x').map(Number), phone = w < 900;
const GAME = {
  'dome-sweet-dome': { q: '', up: () => !!document.querySelector('#title:not([hidden]) [data-t]'), first: () => DSDGuide.start(), firstOk: () => !!(DSDGame.S && DSDGame.S.first),
    rules: ['[data-t=extra],[data-t=rules]', '[data-t=rules]'], settings: ['[data-t=extra],[data-t=settings]', '[data-t=settings]'], shut: '#win .x', open: () => !document.querySelector('#win').hidden,
    begin: () => { DSDGame.fast(true); DSDTitle.leave(); DSDGame.start({ seats: 4, seed: 7, level: 'easy', rules: 'simple' }); },
    st: () => { if (!document.querySelector('#win').hidden && document.querySelector('#win').className === 'result') return 'over'; return DSDHand.spec && !DSDShow.busy ? 'go' : ''; }, lit: '#detail [data-do]|#btns .go:not(.off),#plates .lit,#back', res: () => DSDGame.S.G.over },
  'crumb-robbery': { q: '?rate=60', up: () => !!GAME.S.view && !!document.querySelector('[data-go]'), first: () => document.querySelector('[data-go=first]').click(), firstOk: () => !!GAME.S.first,
    rules: ['[data-go=rules],#menu', '[data-v=rules],[data-go=rules]'], settings: ['[data-go=set],#menu', '[data-v=set],[data-go=set]'], shut: 'dialog [data-v=""],dialog .btn', open: () => document.querySelector('#win').open,
    begin: () => GAME.start({ seats: 4, seed: 7, level: 'easy' }),
    st: () => { const d = document.querySelector('#win'); if (d.open) return GAME.S.G.phase === 'over' && d.querySelector('table') ? 'over' : 'win'; return GAME.S.turn || GAME.S.asking ? 'go' : ''; }, win: 'dialog .btn', lit: '[data-lay],[data-done]|.pick|.tgt|#hand [data-g],#foot [data-draw]', res: () => GAME.S.G.result.winners },
  'pancake-derby': { q: '?speed=60', up: () => !!document.body.dataset.ready, first: () => document.querySelector('[data-t=first]').click(), firstOk: () => !!(PDG.cfg() && PDG.cfg().first),
    rules: ['[data-t=rules]'], pre: { settings: () => PDT.begin({ seats: 4, seed: 7, level: 'easy' }) }, settings: ['#menub', '[data-w=settings]'], open: () => !document.querySelector('#win').hidden || !!document.querySelector('.gxr,#gxr,[class*=gxr]'),
    begin: () => PDT.begin({ seats: 4, seed: 7, level: 'easy' }),
    st: () => { const x = document.getElementById('win'); if (!x.hidden) return /wins?$|win( the derby)?!|share/.test((x.querySelector('h2') || {}).textContent) ? 'over' : 'win'; return PDG.mine() ? 'go' : ''; }, win: '#win footer .bt', lit: '#dock [data-law=lit],#dock [data-law=go],#spots [data-law]', res: () => document.querySelector('#win h2').textContent } }[slug];
(async () => {
  const t0 = Date.now(), own = url ? null : await gx.startServer({}), base = (url || own.base + '/' + slug) + '/', b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), bad = new Set(), said = [];
  const page = async () => { const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone, reducedMotion: 'reduce' })).newPage(); p.on('pageerror', e => bad.add('ERROR ' + String(e.stack).slice(0, 300))); p.on('console', m => { if (m.type() === 'error') bad.add('console ' + m.text().slice(0, 200)); }); p.on('response', r => { if (r.status() >= 400) bad.add(r.status() + ' ' + r.url()); });
    await p.goto(base + GAME.q); await p.waitForFunction(GAME.up, null, { timeout: 40000 }); return p; };
  const press = async (p, s) => { const l = p.locator(s).filter({ visible: true }).first(); phone ? await l.tap({ timeout: 6000 }) : await l.click({ timeout: 6000 }); await p.waitForTimeout(350); };
  let p = await page(); if (process.env.COVER) { await p.waitForTimeout(6000); await p.screenshot({ path: process.env.COVER }); }
  for (const k of ['rules', 'settings']) { try { if (GAME.pre && GAME.pre[k]) { await p.evaluate(GAME.pre[k]); await p.waitForTimeout(1500); } for (const [i, s] of GAME[k].entries()) if (!i || await p.locator(s).filter({ visible: true }).count()) { const t = await p.evaluate(() => document.querySelector('#win') && document.querySelector('#win').textContent); if (i && new RegExp('^\\W*(' + (k === 'rules' ? 'Rules|How' : 'Settings') + ')', 'i').test(String(t).replace(/^[\s×✕]+/, ''))) break; await press(p, s); }
    if (await p.evaluate(GAME.open)) said.push(k + ' open: ' + (await p.evaluate(() => (document.querySelector('#win h2,dialog h2,[class*=gxr] h2,[id*=gxr] h2') || {}).textContent))); else bad.add(k + ' did not open'); } catch (e) { bad.add(k + ': ' + e.message.slice(0, 200)); } await p.reload(); await p.waitForFunction(GAME.up, null, { timeout: 40000 }); }
  await p.evaluate(GAME.first); await p.waitForFunction(GAME.firstOk, null, { timeout: 15000 }).then(() => said.push('first game starts'), () => bad.add('first game does not start')); await p.waitForTimeout(500); await p.context().close();
  p = await page(); await p.evaluate(GAME.begin); let n = 0, over = false; const T = Date.now(), LIMIT = (+process.env.LIMIT || 80) * 1000;
  while (Date.now() - T < LIMIT) {
    const s = await p.waitForFunction(GAME.st, null, { timeout: 20000, polling: 15 }).then(x => x.jsonValue(), () => ''); if (s === 'over') { over = true; break; } if (!s) { bad.add('20 s without anything to do'); break; }
    const L = s === 'win' ? [GAME.win] : GAME.lit.split('|'); let hit = false;
    for (const q of L) { const l = p.locator(q).filter({ visible: true }), c = await l.count(); if (!c) continue; const e = l.nth(Math.floor(Math.random() * c)); try { phone ? await e.tap({ timeout: 2500 }) : await e.click({ timeout: 2500 }); n++; hit = true; } catch (x) { if (GAME.miss = (GAME.miss || 0) + 1, GAME.miss > 25) bad.add('touch does not land: ' + q); } break; }
    if (GAME.miss > 25) break; if (!hit) await p.waitForTimeout(40);
  }
  if (!over) bad.add('game not finished in ' + LIMIT / 1000 + ' s: ' + await p.evaluate(() => document.querySelector('#say').textContent)); else said.push('whole game, ' + n + ' touches, result ' + JSON.stringify(await p.evaluate(GAME.res)).slice(0, 120)); if (process.env.END) await p.screenshot({ path: process.env.END });
  await b.close(); if (own) own.close(); console.log(`${slug} ${size}: ${bad.size ? 'RED' : 'green'} in ${((Date.now() - t0) / 1000).toFixed()} s | missed ${GAME.miss || 0} | ${said.join('; ')}`); bad.forEach(x => console.log('  FAULT', x)); process.exit(bad.size ? 1 : 0);
})().catch(e => { console.log('STOPPED', slug, size, e.message.slice(0, 600)); process.exit(1); });
