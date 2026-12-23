// Extras by real taps, written by somebody who did not build them: two touches to every switch, on and off, kept after a reload, a running game keeps its boxes, rules book and score pad follow the mix. node extras-check-ui.js [picture folder]; exit 1 on failure.
const { chromium } = require('playwright'), path = require('path'), { turbo, tick } = require('../scripts/turbo'), URL = (process.env.PAGE || 'file://' + path.join(__dirname, 'twin-thrones.html')) + '?seed=21', SHOT = process.argv[2], bad = [], KEYS = ['x1', 'x2', 'x3', 'x4', 'x6', 'x7'];
const WORDS = { x1: /World Fair/, x2: /Harbour Torch/, x3: /High Gods|great shrine|call a god|Hill Refuge|Inner Rite|family mark/i, x6: /Assembly|speaker|plotter|\bhalls\b|Plot House|Open Purse|edict/i, x7: /The Echo/ };
async function run(b, W, H) {
  const say = m => bad.push(W + ': ' + m), c = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 1000, hasTouch: true, deviceScaleFactor: 1 }); await turbo(c); const p = await c.newPage(); p.on('pageerror', e => say('page error ' + e.message)); await p.goto(URL); await tick(p, 500);
  const tap = async s => { await p.locator(s).first().tap({ timeout: 4000 }); await tick(p, 60); }, pic = async n => SHOT && p.screenshot({ path: SHOT + '/tt-' + W + '-' + n + '.png' });
  const states = () => p.evaluate(() => { const o = {}; document.querySelectorAll('[data-box]').forEach(b => { o[b.dataset.box] = b.getAttribute('aria-checked') === 'true'; }); return o; }), on = async () => { const s = await states(); return KEYS.filter(k => s[k]).join(); };
  const open = async () => { await tap('[data-boxes]'); }, shut = async () => { await tap('[data-peekx]'); };
  const book = () => p.evaluate(() => { const g = GXR.pages ? GXR.pages() : null; return g ? JSON.stringify(g.map(x => [x.title, x.blocks.map(b => b.filter(z => typeof z !== 'function'))])) : ''; });
  await pic('title'); await open(); await pic('extras'); if (await on() !== KEYS.join()) say('first visit is not all on: ' + await on());
  for (const k of KEYS) { const l = p.locator('[data-box="' + k + '"]'), r = await l.boundingBox(); if (!r || r.y < 0 || r.y + r.height > H || r.height < 40) say(k + ' is not on the screen after one touch: ' + JSON.stringify(r)); const was = (await states())[k]; await tap('[data-box="' + k + '"]'); if ((await states())[k] === was) say(k + ' does not switch'); const mid = await on(); await p.reload(); await tick(p, 500); await open(); if (await on() !== mid) say(k + ' is forgotten after a reload: ' + mid + ' / ' + await on()); await tap('[data-boxall="1"]'); }
  const errs = [];
  for (const mix of [[], ['x3'], ['x6'], ['x1', 'x2'], ['x3', 'x6'], KEYS]) {
    await p.goto(URL); await tick(p, 500); await open(); await tap('[data-boxall="0"]'); for (const k of mix) if (!(await states())[k]) await tap('[data-box="' + k + '"]'); await shut(); await tap('[data-start="1"]'); if (await p.locator('[data-goalgo]').count()) await tap('[data-goalgo]'); await tick(p, 400);
    const x = await p.evaluate(() => Object.keys(TT_TEST.U.G.x || {}).sort().join()); if (x !== mix.slice().sort().join()) say('chosen ' + mix + ', in the game ' + x);
    await p.evaluate(() => { try { localStorage.setItem('tt_extras', '{}'); } catch (e) { } }); const x2 = await p.evaluate(() => Object.keys(TT_TEST.U.G.x || {}).sort().join()); if (x2 !== x) say('a running game changed its boxes');
    await tick(p, 2500); await pic('game-' + (mix.length < 3 ? mix.join('') || 'base' : mix.length));
    // words of a box that is off: table, rules book, score sheet
    const text = { table: await p.evaluate(() => document.body.innerText), book: await book() }; if (!text.book) say('no rules book to read');
    await p.evaluate(() => { const G = TT_TEST.U.G; while (!G.over) { const M = TT_TEST.E.validMoves(G); TT_TEST.E.apply(G, M[(G.rs >>> 3) % M.length]); G.rs = Math.imul(G.rs, 1103515245) + 12345 | 0; } }); text.over = await p.evaluate(() => JSON.stringify(TT_TEST.E.score(TT_TEST.U.G, 0)));
    for (const k in WORDS) for (const w in text) { const m = WORDS[k].exec(text[w]); if (!mix.includes(k) && m) say('[' + mix + '] ' + w + ' speaks of ' + k + ': ' + text[w].slice(Math.max(0, m.index - 50), m.index + 50)); if (mix.includes(k) && w === 'book' && !m) say('[' + mix + '] the book forgets ' + k); }
  }
  await c.close();
}
(async () => { const b = await chromium.launch(); await Promise.all([[402, 724], [2048, 1085]].map(v => run(b, ...v).catch(e => bad.push(v[0] + ': ' + e.message.slice(0, 300))))); await b.close(); bad.forEach(m => console.log('FAIL ' + m)); console.log((bad.length ? 'FAIL' : 'PASS') + ' extras-check-ui'); process.exit(bad.length ? 1 : 0); })();
