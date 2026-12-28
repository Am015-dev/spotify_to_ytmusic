// The first game, all 4 stages by real taps (stages end by real moves of both; the taps are guided by the engine's legal moves). Needs a build. node first-stages-test.js
const { chromium } = require('playwright'), fs = require('fs');
const OUT = __dirname + '/proof/staged-first-game', EXE = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch({ executablePath: EXE }); let bad = 0;
  const fail = m => { bad++; console.log('FAIL ' + m); };
  for (const [w, h, q] of [[402, 724, ''], [1366, 768, ''], [1366, 768, '?look=flat']]) {
    const tag = w + 'x' + h + q, p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: w < 700 }), shots = [], seen = new Set(), said = new Set(); p.on('pageerror', e => fail(tag + ' ' + e.message));
    await p.goto('file://' + __dirname + '/eternal-decks.html' + q); await p.waitForTimeout(900);
    const fast = () => p.evaluate(() => { EDUI.anim = false; EDUI.auto = true; EDUI.speed = 8; const t = 1700000000000 + (+window.SEED || 0); Date.now = () => t; });
    await p.evaluate(s => { window.SEED = s; }, +process.env.SEED || 11); await fast();
    const shot = async () => shots.push((await p.screenshot({ type: 'jpeg', quality: 60 })).toString('base64'));
    if (!/Learn in 4 stages/.test(await p.textContent('[data-go=first]'))) fail(tag + ' title button'); await shot();
    await p.click('[data-go=first]'); let resumed = false, ended = false, last = 0;
    for (let n = 0; n < 900 && !ended; n++) {
      await p.waitForTimeout(100);
      if (await p.isVisible('.win-bg')) { const t = await p.textContent('.win'); if (/won your first|Stage 4 of 4 done/.test(t)) { ended = true; await shot(); break; } if (/We are stuck/.test(t)) { if (seen.has('Stage 4 of 4: Win the Stars open')) { ended = true; await shot(); break; } await p.click('.win [data-f=again]'); continue; } await p.locator((await p.$('.win [data-do]')) ? '.win [data-do]' : (await p.$('.win .askl button, .win button.pri')) ? '.win .askl button, .win button.pri' : '.win .x').first().click({ timeout: 700 }).catch(() => {}); continue; }
      if (await p.isVisible('.scard')) {
        const head = await p.textContent('.scard h4'), key = head + (await p.$('[data-card=play]') ? ' open' : ' close');
        if (!seen.has(key)) { seen.add(key); await shot(); }
        const words = await p.$eval('.scard p', e => e.textContent.split(/\s+/).length); if (await p.$('[data-card=play]') && words > 25) fail(tag + ' card over 25 words: ' + head);
        if (/^Stage 2 /.test(head) && !resumed) { resumed = true; await p.reload(); await p.waitForTimeout(900); await fast(); await p.click('[data-go=first]'); await p.waitForTimeout(600); if ((await p.textContent('.scard h4')) !== head) fail(tag + ' resume did not come back to ' + head); }
        await p.click('.scard .btn.pri'); continue;
      }
      const s = await p.evaluate(() => ({ mine: EDUI.h.myTurn(), stage: EDUI.first.stage, over: !!EDUI.G.over, bar: (document.querySelector('.starboard .fstg') || {}).textContent || '', line: (document.querySelector('.line') || {}).textContent || '' }));
      if (!s.over && !s.bar.startsWith('Stage ' + s.stage + ' of 4: ')) fail(tag + ' bar: ' + s.bar);
      said.add(s.line);
      const tap = sel => p.locator(sel).first().click({ timeout: 700, force: true }).then(() => true, () => false);
      if (!s.mine) { await tap((await p.$('.line [data-go]')) ? '.line [data-go]' : '.line'); continue; }
      if (await p.$('#bd .tgt')) { if (!await tap('#bd [data-rec].tgt') && !await tap('#bd .eternal.tgt')) await tap('#bd .tgt'); continue; }
      // a legal move (a Gem or a waking first): tap its cards, the next turn of the loop taps the lit place
      const m = await p.evaluate(() => { const M = EDUI.h.moves(), m = (!EDUI.G.woke.some(x => x.gem) && M.find(x => x.t === 'gem')) || M.find(x => x.wake) || window.EDBOT.teamMove(EDUI.G) || window.EDBOT.best(EDUI.G) || M[0]; return { ids: m ? m.cards || [m.card] : [], sel: EDUI.sel.slice(), t: m && m.t, flip: m && !!m.flip, flipped: m && !!EDUI.flip[m.card] }; });
      const need = m.ids.filter(id => id && !m.sel.includes(id));
      if (need.length) await tap(`[data-hand="${need[0]}"]`); else if (m.flip !== m.flipped) await tap(`[data-hand="${m.ids[0]}"]`); else await tap('.near .nb, .ask button, #bd [data-crown], #bd [data-use]');
    }
    if (!ended) console.log(tag, 'end', await p.evaluate(() => JSON.stringify({ s: EDUI.first.stage, t: EDUI.G.turn, gems: EDUI.G.woke.filter(x => x.gem).length, woke: EDUI.G.woke.length, line: (document.querySelector('.line') || {}).textContent, pend: EDUI.pend && EDUI.pend.k, sel: EDUI.sel, mine: EDUI.h.myTurn(), over: EDUI.G.over, busy: EDUI.busy, cur: EDUI.G.cur, mv: EDUI.h.moves().slice(0, 2), win: (document.querySelector('.win') || {}).textContent, card: !!EDUI.first.card, gemAt: EDUI.first.gemAt })));
    for (let k = 1; k <= 3; k++) if (![...seen].some(x => x.startsWith(`Stage ${k} of 4 done`))) fail(tag + ' no closing card for stage ' + k);
    for (let k = 1; k <= 4; k++) if (![...seen].some(x => x.startsWith(`Stage ${k} of 4: `))) fail(tag + ' no opening card for stage ' + k);
    if (!q) {
      const s = await b.newPage(), sw = w < 700 ? 201 : 455; await s.setViewportSize({ width: sw * 4, height: Math.ceil(shots.length / 4) * Math.round(sw * h / w) });
      await s.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">' + shots.map(x => `<img width="${sw}" src="data:image/jpeg;base64,${x}">`).join(''));
      await s.screenshot({ path: `${OUT}/strip-${w}.jpg`, type: 'jpeg', quality: 50 }); await s.close();
    }
    console.log(tag, 'lines:', [...said].filter(x => /Prism can|A Gem stops|Favor lets|sign under/.test(x)).join(' / '));
    await p.close();
  }
  await b.close(); console.log(bad ? 'FAIL first-stages-test' : 'PASS first-stages-test'); process.exit(bad ? 1 : 0);
})();
