// The newcomer's faults of 27 Dec, one check for each wrong text, wrong advice and wrong effect.
//   NODE_PATH=/opt/node-tools/node_modules node newcomer-test.js     (build first)
const path = require('path'), { chromium } = require('playwright'), E = require('./src/engine.js'), D = require('./src/data.js'), F = require('./src/first.js');
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL ' + m); } };
// 1: the rival's war card is named even when I cannot pay for it
{ const G = F.newGame(5); const c = G.pyr.filter(x => E.available(G).includes(x))[0]; const war = D.CARDS.find(x => x.shields === 3 && !x.prod);
  c.id = war.id; c.up = 1; G.mil = -7; G.players[0].coins = 0; G.players[1].coins = 30;
  const L = F.reasons(G, 3); ok(L[0].k === 'lose' && L[0].text.includes(war.nm) && /rival wins/.test(L[0].text), 'tip looks away from a lost game: ' + L[0].text);
  ok(F.reason(G, 3, { k: 'lose', text: L[0].text }, [L[0].text]).k === 'lose', 'the warning is not repeated'); G.mil = 0; ok(!F.danger(G), 'warning without a danger'); }
// 9: praise says what the card does
D.CARDS.filter(x => x.guild).forEach(g => { const G = F.newGame(5); G.pyr[0].id = g.id; ok(/scores/.test(F.comment(G, { t: 'build', i: 0 })) && !/later cards/.test(F.comment(G, { t: 'build', i: 0 })), 'guild praise: ' + g.nm); });
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 402, height: 724 }, isMobile: true, hasTouch: true })).newPage(); p.on('pageerror', e => ok(false, e.message));
  const fresh = async () => { await p.goto('file://' + path.join(__dirname, 'twin-thrones.html')); await p.evaluate(() => { localStorage.clear(); }); await p.reload(); await p.waitForTimeout(300); await p.evaluate(() => { window.AIDELAY = 0; }); };
  await fresh();
  // 13: after the first game, Play starts with the base box until extras are chosen
  const lab = await p.evaluate(() => { const a = TT_BOXUI.label(); localStorage.setItem('tt_first_done', '1'); return [a, TT_BOXUI.label()]; });
  ok(/all/.test(lab[0]) && lab[1] === 'Base box only', 'extras after the first game: ' + lab);
  await fresh(); await p.evaluate(() => { TT_TEST.newGame('cpu', 5); TT_TEST.toPlay(0); });
  // 2: halls
  const trk = await p.evaluate(() => { const G = TT_TEST.U.G; G.halls.forEach((H, i) => { H.n = i < 5 ? [0, 2] : [0, 0]; }); TT_UI.cities(); return document.getElementById('trk').innerText; });
  ok(/Rival holds\s+5 of 6 halls/.test(trk), 'no halls warning: ' + trk);
  // 8: a hall button says points and holder
  const hall = await p.evaluate(() => { const G = TT_TEST.U.G; G.pend = [{ type: 'ask', k: 'hallput', pl: 0 }]; TT_UI.dock(); return document.getElementById('acts').innerText; });
  ok(/1 point\. Rival holds it, 0 to 2\./.test(hall), 'hall button is blind: ' + hall);
  // 3: the totals row
  await p.evaluate(() => { TT_TEST.U.G.pend = []; TT_TEST.forceEnd(0); }); await p.waitForTimeout(200);
  const row = await p.evaluate(() => { document.querySelector('#res details').open = true; const tr = document.querySelector('#res tr.tot'); return tr && { n: tr.cells.length, w: tr.getBoundingClientRect().width, t: document.querySelector('#res table').getBoundingClientRect().width, h: tr.getBoundingClientRect().height }; });
  ok(row && row.n === 3 && row.w > row.t - 2 && row.h < 60, 'total row broken: ' + JSON.stringify(row));
  // 6: a tip counts as told only after it has stood on the line
  await fresh(); await p.evaluate(() => { TT_TEST.newGame('cpu', 5, null, { x3: 1 }); TT_TEST.toPlay(0); });
  await p.waitForTimeout(400); ok(await p.evaluate(() => !localStorage.getItem('tt_new_marks')), 'tip used up at once'); await p.waitForTimeout(2600); ok(await p.evaluate(() => localStorage.getItem('tt_new_marks') === '1'), 'tip never counted as told');
  // 7: the coins a wonder takes are said
  await fresh(); const said = await p.evaluate(async () => { TT_TEST.newGame('cpu', 5); TT_TEST.toPlay(0); const G = TT_TEST.U.G, E = TT_TEST.E, seen = [], el = document.getElementById('instr'); new MutationObserver(() => seen.push(el.innerText)).observe(el, { subtree: true, childList: true, characterData: true });
    G.players[0].wonders[0] = { id: 'w-merchant-road' }; G.players[0].coins = 40; G.players[1].coins = 7; window.AIDELAY = 1; TT_UI.step(E.validMoves(G).find(m => m.w === 'w-merchant-road')); await new Promise(r => setTimeout(r, 2500)); return seen.join(' | '); });
  ok(/Rival loses 3 coins to Merchant Road/.test(said), 'coins taken in silence: ' + said);
  // 10: the age window does not say "please wait"
  await fresh(); const wait = await p.evaluate(async () => { TT_TEST.first(1, 5); const G = TT_TEST.U.G, E = TT_TEST.E; while (G.age < 2) E.apply(G, E.validMoves(G)[0]); TT_UI.after(); await new Promise(r => setTimeout(r, 200)); return [!!document.getElementById('fgend'), document.getElementById('instr').innerText, document.querySelectorAll('[data-know]:not([hidden])').length && [...document.querySelectorAll('[data-know]')].filter(e => e.getBoundingClientRect().width && getComputedStyle(e).visibility !== 'hidden').length]; });
  ok(wait[0] && !/Please wait/.test(wait[1]) && /Start stage 2/.test(wait[1]), 'wait line under the age window: ' + wait); ok(wait[2] === 1, '"I know this" stands ' + wait[2] + ' times');
  // 12: no chain words on a free card, a full table of wonders is said, and whose city a card left
  await fresh(); const w = await p.evaluate(() => { TT_TEST.newGame('cpu', 5); TT_TEST.toPlay(0); const G = TT_TEST.U.G, E = TT_TEST.E, c = E.available(G)[0], chained = TT.CARDS.find(x => x.from), giver = TT.CARDS.find(x => x.gives === chained.from);
    c.id = chained.id; c.up = 1; G.players[0].cards.push(giver.id); G.built = E.cap(G); TT_TEST.select(c.i); const z = document.getElementById('zoom').innerText; return [z, TT_BOXUI.say({ k: 'take', id: chained.id, p: 1 }, () => 'Rival', (p, a, b) => b)]; });
  ok(!/chain symbol/.test(w[0]), 'chain words on a free card: ' + w[0]); ok(/all 7 built/i.test(w[0]), 'wonder button with all seven built: ' + w[0]); ok(/from your city/.test(w[1]), 'whose city: ' + w[1]);
  // 12: words a newcomer cannot know
  ok(!/richer city|All six win/.test(require('fs').readFileSync(path.join(__dirname, 'twin-thrones.html'), 'utf8')), 'old words still on the page');
  await b.close(); console.log(bad ? bad + ' problems' : 'newcomer faults: OK'); process.exit(bad ? 1 : 0);
})();
