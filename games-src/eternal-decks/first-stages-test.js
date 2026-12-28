// The first game by real taps with animation on: all 4 stages to a WIN, at 3 sizes, and once with a loss in stage 4, "Try again" and then the win. Needs a build.
// node first-stages-test.js            all runs side by side (about 6 minutes)        node first-stages-test.js 402x724 [lose]   one run
// The taps follow the bulb's move (EDFD.hint: open cards only); in "lose" stage 4 is thrown away first. ADDS strips to proof/staged-first-game.
const { chromium } = require('playwright'), fs = require('fs'), { spawn } = require('child_process');
const OUT = __dirname + '/proof/staged-first-game', EXE = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const RUNS = [['402x724'], ['402x670'], ['1366x768'], ['402x724', 'lose']], SEED = +process.env.SEED || 11;
if (!process.argv[2]) {
  Promise.all(RUNS.map(a => new Promise(ok => { const p = spawn(process.execPath, [__filename, ...a], { stdio: 'inherit' }); p.on('exit', ok); }))).then(c => { const bad = c.some(x => x); console.log(bad ? 'FAIL first-stages-test' : 'PASS first-stages-test'); process.exit(bad ? 1 : 0); });
} else (async () => {
  const size = process.argv[2], lose = process.argv[3] === 'lose', [w, h] = size.split('x').map(Number), tag = size + (lose ? ' lose' : ''), DIR = process.env.SHOTS; let bad = 0;
  const fail = m => { bad++; console.log('FAIL ' + tag + ' ' + m); }, b = await chromium.launch({ executablePath: EXE }), p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 700, deviceScaleFactor: DIR ? 2 : 1 });
  const shots = [], seen = new Set(), said = new Set(); p.on('pageerror', e => fail(e.message));
  const open = async () => { await p.goto('file://' + __dirname + '/eternal-decks.html'); await p.waitForTimeout(900); await p.evaluate(s => { const o = EDFD.start; EDFD.start = () => o(s); }, SEED); };
  const shot = async name => { const f = await p.screenshot({ type: 'jpeg', quality: 70 }); shots.push(f.toString('base64')); if (DIR) fs.writeFileSync(`${DIR}/${tag.replace(' ', '-')}-${String(shots.length).padStart(2, '0')}-${name}.jpg`, f); };
  const tap = async sel => { const e = p.locator(sel).first(); return w < 700 ? e.tap({ timeout: 900 }).then(() => 1, () => 0) : e.click({ timeout: 900 }).then(() => 1, () => 0); };
  await open(); if (!/Learn in 4 stages/.test(await p.textContent('[data-go=first]'))) fail('title button'); await shot('title'); await tap('[data-go=first]');
  let since = Date.now(), mark = '', resumed = false, won = false, lost = 0, t0 = Date.now(), wasLit = 0;
  while (!won && Date.now() - t0 < 9e5) {
    await p.waitForTimeout(120); const now = await p.evaluate(() => [EDUI.G.turn, EDUI.first.stage, !!EDUI.first.card, !!EDUI.G.over].join()); if (now !== mark) { mark = now; since = Date.now(); } else if (Date.now() - since > 25000) break;   // stands still: the state is printed below
    if (await p.isVisible('.win-bg')) {
      const t = await p.textContent('.win');
      if (/won your first|Stage 4 of 4 done/.test(t)) { won = true; await p.waitForTimeout(500); await shot('won'); break; }
      if (/We are stuck/.test(t)) {
        lost++; await shot('stuck'); await p.waitForFunction(() => !document.querySelector('.win-bg[data-look]'), null, { timeout: 9000 }).catch(() => fail('the look back never ends')); await shot('saver');
        console.log(tag, 'lost:', (await p.textContent('.win .saver')).slice(0, 160)); if (!await p.$('.win .saver .good')) console.log(tag, 'no saving move found');
        const t1 = await p.evaluate(() => EDUI.G.turn); await tap('.win [data-f=again]'); await p.waitForTimeout(700); await shot('again'); const t2 = await p.evaluate(() => [EDUI.G.turn, !!EDUI.G.over, EDUI.tip]); if (t2[0] >= t1 || t2[1] || !t2[2]) fail('Try again: ' + t2); console.log(tag, 'again from turn', t2[0], 'of', t1 + ':', t2[2]); continue;
      }
      await tap((await p.$('.win.sheet .btn.big')) ? '.win.sheet .btn.big' : (await p.$('.win .askl button, .win .picks button, .win .hrow button')) ? '.win .askl button, .win .picks button, .win .hrow button' : '.win .x'); continue;
    }
    if (await p.isVisible('.scard')) {
      const head = await p.textContent('.scard h4'), key = head + (await p.$('[data-card=play]') ? ' open' : ' close');
      if (!seen.has(key)) { seen.add(key); await p.waitForTimeout(400); await shot(key.replace(/[^a-z0-9]+/gi, '-')); const o = await p.$eval('.scard', e => e.scrollHeight - e.clientHeight); if (o > 1) fail(head + ': card scrolls by ' + o); }
      if (await p.$('[data-card=play]')) { const words = await p.$eval('.scard dl', e => [...e.children].map(x => x.textContent).join(' ').split(/\s+/).length); if (words > 25) fail(head + ': ' + words + ' words'); }
      if (/^Stage 2 /.test(head) && !resumed) { resumed = true; await open(); await tap('[data-go=first]'); await p.waitForTimeout(600); if ((await p.textContent('.scard h4')) !== head) fail('resume did not come back to ' + head); }
      await tap('.scard .btn.pri'); continue;
    }
    const s = await p.evaluate(() => ({ mine: EDUI.h.myTurn(), busy: EDUI.busy, stage: EDUI.first.stage, over: !!EDUI.G.over, turn: EDUI.G.turn, bar: (document.querySelector('.starboard .fstg') || {}).textContent || '', line: (document.querySelector('.line') || {}).textContent || '' }));
    if (s.over) { if (s.busy) await tap((await p.$('.line [data-go]')) ? '.line [data-go]' : '.line'); continue; }   // Wren's last picture still rests
    if (!s.bar.startsWith('Stage ' + s.stage + ' of 4: ')) fail('bar: ' + s.bar);
    if (s.mine && s.line && !said.has(s.line)) { said.add(s.line); if (s.line.replace(/Undo|I know this/g, '').trim().split(/\s+/).length > 16) console.log(tag, 'long line:', s.line); if (/^(Pay cards here|Wren has fewer|Together|In a row|No card to play|A Prism can|A Favor lets|Nobody may|.* is awake)/.test(s.line)) { await p.waitForTimeout(1100); await shot('line'); } }
    if (process.env.LOG && s.turn + '' + s.mine !== wasLit) { wasLit = s.turn + '' + s.mine; console.log((Date.now() - t0) / 1000 | 0, 'turn', s.turn, s.mine, s.stage, s.line.slice(0, 70)); }
    if (!s.mine) { if (s.busy) await tap((await p.$('.line [data-go]')) ? '.line [data-go]' : '.line'); continue; }
    if (await p.evaluate(() => !!EDUI.pend)) { if (!await tap('.near .nb, .ask button')) { if (!await tap('#bd .eternal.tgt')) await tap('#bd .tgt'); } continue; }
    // the bulb's move: tap its cards one by one, then the lit place
    const m = await p.evaluate(([bad]) => { const G = EDUI.G, M = EDUI.h.moves(), k = G.turn + '/' + bad; if (!window.MV || MV.k !== k) { const L = bad && (M.find(x => x.t === 'river' && G.seats[0].hand.find(c => c.id === x.card).k === 'n') || M.find(x => x.t === 'river')); window.MV = { k, m: L || EDUI.first.advice(G) }; } const m = MV.m; return { t: m.t, row: m.row, rec: m.rec, to: m.to, idx: m.idx, ids: m.cards || [m.card], sel: EDUI.sel.slice(), flip: !!m.flip, now: !!EDUI.flip[m.card] }; }, [lose && !lost && s.stage === 4]);
    const need = m.ids.filter(id => !m.sel.includes(id)), extra = m.sel.filter(id => !m.ids.includes(id));
    if (extra.length) { await tap(`[data-hand="${extra[0]}"]`); continue; } if (need.length) { await tap(`[data-hand="${need[0]}"]`); continue; } if (m.t === 'field' && m.flip !== m.now) { await tap(`[data-hand="${m.ids[0]}"]`); continue; }
    if (m.t === 'field') await tap(`[data-row="${m.row}"].tgt`); else if (m.t === 'river') { if (!await tap('.near .nb:has-text("River")')) await tap('.riverbed .tgt, [data-river].tgt'); } else if (m.t === 'gem') await tap(`[data-rec="${m.rec}"]`);
    else if (m.t === 'give') { if (!await tap('.near .nb:has-text("Give")')) { await tap('[data-seat="1"]'); await p.waitForTimeout(200); await tap('.win .btn.big'); } } else if (!await tap('.near .nb')) await tap('[data-crown].tgt, [data-use].tgt, #bd .tgt');
    await p.waitForTimeout(150);
  }
  if (!won) { fail('no win'); await shot('end'); console.log(await p.evaluate(() => JSON.stringify({ t: EDUI.G.turn, over: EDUI.G.over, busy: EDUI.busy, cur: EDUI.G.cur, rest: EDUI.rest, moves: EDUI.h.moves().length, pend: EDUI.pend && EDUI.pend.k, sel: EDUI.sel, flip: EDUI.flip, mv: window.MV, line: (document.querySelector('.line') || {}).textContent, win: (document.querySelector('.win') || {}).textContent }))); }
  if (lose && !lost) fail('the loss never came');
  for (let k = 1; k <= 4; k++) { if (![...seen].some(x => x.startsWith(`Stage ${k} of 4: `))) fail('no opening card ' + k); if (k < 4 && ![...seen].some(x => x.startsWith(`Stage ${k} of 4 done`))) fail('no closing card ' + k); }
  const q = await b.newPage(), sw = w < 700 ? 201 : 455, n = w < 700 ? 6 : 4; await q.setViewportSize({ width: sw * n, height: Math.ceil(shots.length / n) * Math.round(sw * h / w) });
  await q.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">' + shots.map(x => `<img width="${sw}" src="data:image/jpeg;base64,${x}">`).join('')); await q.waitForTimeout(300);
  await q.screenshot({ path: `${OUT}/strip-${size}${lose ? '-lose' : ''}.jpg`, type: 'jpeg', quality: 50 });
  console.log(bad ? 'FAIL' : 'PASS', tag, 'won', won, 'losses', lost, 'seconds', (Date.now() - t0) / 1000 | 0); await b.close(); process.exit(bad ? 1 : 0);
})();
