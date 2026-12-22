// Every question of the add-on boxes is asked once on the table and answered by tap; switches, coach, rules page, score pad. node boxes-sheet-test.js; exit 1 on failure. SHOT=dir saves a picture of each sheet.
const { chromium } = require('playwright'), path = require('path'), { turbo, tick } = require('../scripts/turbo'), URL = process.env.PAGE || 'file://' + path.join(__dirname, 'twin-thrones.html'), bad = [];
// what each question needs on the table (run in the page; G is the game, me = seat 0)
const PREP = {
  place: "G.gods.place[0]=null;G.gods.place[3]=null;q.fam='war'", copy: "", take: "", sweep: "", unmake: "", mend: "", mendcard: "q.w=G.players[0].wonders.filter(w=>!w.card)[0].id", claim: "", guard: "", lootout: "", lootuse: "", door: "", family: "", house: "q.fam='learn'", order: "q.fam='trade'"
};
const X3 = Object.keys(PREP);
async function run(b, W, H) {
  const say = m => bad.push(W + ': ' + m), c = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: true }); if (!process.env.SHOT) await turbo(c);
  const p = await c.newPage(); p.on('pageerror', e => say('page error ' + e.message)); await p.goto(URL); await p.waitForTimeout(300); const tap = async s => { await p.locator(s).first().tap({ timeout: 3000 }); await p.waitForTimeout(40); };
  // switches: off at first, remembered, the title says what is on
  if (!/full game/.test(await p.locator('#boxl').innerText())) say('a box is on in a new browser'); const all = await p.evaluate(() => Object.keys(TT.BOXES));
  await tap('[data-boxes]'); for (const k of all) { if (await p.locator('[data-box="' + k + '"]').getAttribute('aria-checked') !== 'true') await tap('[data-box="' + k + '"]'); if (await p.locator('[data-box="' + k + '"]').getAttribute('aria-checked') !== 'true') say('switch ' + k + ' does not turn on'); } await tap('[data-peekx]');
  await p.reload(); await p.waitForTimeout(300); const lab = await p.locator('#boxl').innerText(); if (/full game/.test(lab)) say('the switches are forgotten'); await tap('[data-boxes]'); for (const k of all) if (await p.locator('[data-box="' + k + '"]').getAttribute('aria-checked') === 'true') await tap('[data-box="' + k + '"]'); await tap('[data-peekx]'); if (!/full game/.test(await p.locator('#boxl').innerText())) say('the switches do not turn off');
  const game = async (x, steps) => p.evaluate(([x, steps]) => { localStorage.setItem('tt_boxes', JSON.stringify(x)); window.AIDELAY = 0; TT_TEST.newGame('cpu', 5); TT_TEST.toPlay(steps); }, [x, steps]);
  await game({}, 0); if (await p.locator('#gods').count()) say('god board without the box');
  for (const k of Object.keys(PREP)) {
    await game(X3.includes(k) ? { x3: 1 } : { x6: 1 }, 34); await p.waitForTimeout(20);
    const n = await p.evaluate(([k, prep]) => { const U = TT_TEST.U, G = U.G, q = { type: 'ask', k, pl: 0 }; G.pend = []; G.turn = 0; G.players[1].cards.push('a1-herb-garden', 'a1-glass-kiln', 'a1-shrine', 'a1-clay-depot'); G.players[0].cards.push('a1-weights-hall'); if (!G.discard.length) G.discard = ['a1-lookout', 'a3-palace']; [0, 1].forEach(p => { if (!G.players[p].wonders.some(w => w.card)) { G.players[p].wonders[0].card = 'a1-lookout'; } }); new Function('G', 'q', prep)(G, q); G.pend = [q]; U.busy = false; U.narr = false; TT_UI.render(); return TT_TEST.E.validMoves(G).length; }, [k, PREP[k]]);
    await p.waitForTimeout(process.env.SHOT ? 250 : 20); if (!n) { say(k + ': no answers'); continue; } if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '/' + k + '-' + W + '.png' });
    const t = await p.evaluate(() => { const d = document.querySelector('.gx-dock').getBoundingClientRect(), wide = [...document.querySelectorAll('#acts button')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < d.left - 1 || r.right > d.right + 1 || r.height < 43); }).length; return [document.getElementById('msg').textContent, wide]; }); if (!t[0]) say(k + ': no title'); if (t[1]) say(k + ': ' + t[1] + ' answers too small or outside the sheet');
    try {
      const board = await p.evaluate(() => TT_BOXUI.board(TT_TEST.U.G));
      if (k === 'place') { await tap('[data-askpick]'); await tap('[data-gp="3"]'); } else if (board) { const s = '#pyr .card.wipe'; const id = await p.locator(s).last().getAttribute('id'); await tap('#' + id); await tap('#' + id); }
      else if (await p.locator('[data-hall-ans]').count()) await tap('[data-hall-ans]'); else { await tap('[data-ans="0"]'); if (await p.locator('[data-ans="0"].arm').count()) await tap('[data-ans="0"]'); }
      if (await p.evaluate(k => { const q = TT_TEST.U.G.pend[0]; return !!q && q.pl === 0 && q.k === k && !['lootout', 'hall'].includes(k); }, k)) say(k + ': the tap did not answer');
    } catch (e) { say(k + ': ' + e.message.slice(0, 200)); }
  }
  // score pad: a line for the gods; rules page: one chapter per box
  await game({ x3: 1 }, 30); await p.evaluate(() => { const G = TT_TEST.U.G; G.players[0].gods.push('d-fair'); G.final = [TT_TEST.E.score(G, 0), TT_TEST.E.score(G, 1)]; TT_TEST.forceResult(G.final, 0, 'points'); }); if (!/Gods/.test(await p.locator('#res').textContent())) say('no line for the gods on the score pad');
  await p.evaluate(() => { document.getElementById('res').hidden = true; }); const T = await p.evaluate(() => { const P = TT_BOXUI.pages(), w = q => JSON.stringify(q.blocks).replace(/<[^>]*>|"(line|row|step|table|note)"/g, ' ').split(/[^A-Za-z0-9']+/).filter(Boolean).length; return Object.keys(TT.BOXES).map(k => [k, P.filter(q => q.id.startsWith(k)).length]).concat(P.filter(q => w(q) > 95).map(q => [q.id + ' has ' + w(q) + ' words', 0])); }); T.forEach(([k, n]) => { if (!n) say('rules book: ' + k); });
  await p.evaluate(() => { GX.close && GX.close(); GXR.open('x3call'); }); await p.waitForTimeout(80); if (!/Calling a god/.test(await p.locator('#gxr article').innerText())) say('the rules book does not open the page of the box'); await c.close();
  // the coach speaks once, at human speed
  const c2 = await b.newContext({ viewport: { width: W, height: H }, isMobile: W < 700, hasTouch: true }), p2 = await c2.newPage(); await p2.goto(URL); await p2.waitForTimeout(300); const tip = async () => { await p2.evaluate(() => { localStorage.setItem('tt_boxes', '{"x3":1}'); window.AIDELAY = 0; TT_TEST.newGame('cpu', 5); TT_TEST.toPlay(0); window.AIDELAY = 850; document.getElementById('peek') && (document.getElementById('peek').hidden = true); TT_UI.after(); }); await p2.waitForTimeout(80); return p2.evaluate(() => { const e = document.getElementById('peek'); return e && !e.hidden ? e.textContent : ''; }); };
  if (!/Marks on hidden cards/.test(await tip())) say('the coach is silent'); if (await tip()) say('the coach says it twice'); await c2.close();
}
(async () => { const b = await chromium.launch(); await Promise.all([[402, 724], [2048, 1146]].map(v => run(b, ...v).catch(e => bad.push(v[0] + ': ' + e.message.slice(0, 300))))); await b.close(); bad.forEach(m => console.log('FAIL ' + m)); console.log(bad.length ? 'FAIL boxes-sheet-test' : 'PASS boxes-sheet-test'); process.exit(bad.length ? 1 : 0); })();
