// Every kind of bird power, played on the real table by clicks: the row is used (brown), the bird is played (white), a rival does the thing (pink).
// Every question that follows is answered by what is lit or by a button of the line; the power must do or say something. node tests/power-taps.js
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}); let bad = 0, n = 0;
  await Promise.all([[1366, 768], [402, 724]].map(async ([w, h]) => {
    const p = await b.newPage({ viewport: { width: w, height: h } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.join(__dirname, '..', 'perch-and-plume.html')); await p.waitForTimeout(400);
    const r = await p.evaluate(async () => {
      const res = [], sleep = ms => new Promise(q => setTimeout(q, ms)), kinds = {}, $q = s => document.querySelector(s), seen = e => e && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden';
      PP.DATA.birds.forEach(x => { const c = PP.power(x.id).col; if (x.pw && !kinds[x.pw + ':' + x.x]) kinds[x.pw + ':' + x.x] = { id: x.id, c }; }); UI.fast = true;
      for (const k in kinds) {
        const { id, c } = kinds[k], bird = PP.B[id], h = 'FGW'.indexOf(bird.h[0]), pw = PP.power(id); let log0 = 0, why = '', clicks = 0;
        try {
          startGame({ seats: [{ name: 'You', kind: 'human', face: 'you' }, { name: 'Pip', kind: 'ai', lvl: 'easy', face: 'pip' }], mode: 'vs', seed: 7, first: 0, prep: g => {
            PP.performMove(g, PPAI.setup(g, 0), 0); PP.performMove(g, PPAI.setup(g, 1), 1); g.fx = [];
            const get = x => { [g.deck, g.disc, g.pl[0].hand, g.pl[1].hand].forEach(a => { const i = a.indexOf(x); if (i >= 0) a.splice(i, 1); }); const t = g.tray.indexOf(x); if (t >= 0) g.tray[t] = g.deck.shift(); return x; }, slot = x => ({ id: x, eggs: Math.min(1, PP.B[x].e), cache: 0, tuck: 0 });
            get(id); const nest = s => PP.DATA.birds.filter(x => x.id !== id && !x.pw && x.nest !== 'none' && g.deck.includes(x.id) && (!s || x.h.includes(s))), plain = PP.DATA.birds.filter(x => x.id !== id && x.e > 2 && PP.power(x.id).col === 'white' && x.h.length === 1);
            const me = g.pl[0]; [0, 1, 2].forEach(r => { const x = plain.find(y => y.h === 'FGW'[r]); if (x) me.board[r].push(slot(get(x.id))); }); const star = PP.DATA.birds.find(x => x.nest === 'star' && x.id !== id && x.h.includes('G')); me.board[1].push(slot(get(star.id))); me.board[1][me.board[1].length - 1].eggs = 0;
            if (c === 'brown') { const cs = PP.DATA.birds.find(x => x.id !== id && x.pw === (pw.x[0] === 'hunt' ? 'hunt' : 'cacheS') && x.h.includes('FGW'[h])); if (pw.k === 'echo' && cs) me.board[h].push(slot(get(cs.id))); me.board[h].push(slot(id)); } else if (c === 'pink') me.board[h].push(slot(id)); else { me.hand.unshift(id); }
            PP.FOODS.forEach(f => { me.food[f] = 3; }); g.feeder = ['grub', 'seed', 'fish', 'berry', 'rodent']; for (let i = 0; i < 3; i++) me.hand.push(g.deck.shift());
          } });
          await sleep(30); log0 = G.log.length; const T0 = G.turn, click = async s => { const e = typeof s === 'string' ? $q(s) : s; if (!e) throw new Error('nothing to touch: ' + s); if (!seen(e) && !e.closest('#hand')) throw new Error('not in sight: ' + s); e.click(); clicks++; await sleep(6); };
          if (c === 'brown') { await click('#mat .mhd[data-h="' + h + '"]'); await click('#line [data-a="go"]'); }
          else if (c === 'white') { await click('#hand .bird[data-id="' + id + '"]'); if (UI.sel.h == null) await click('#line [data-a="put"]'); await click('#line [data-a="go"]'); }
          else { await click('#mat .mhd[data-h="2"]'); await click('#line [data-a="go"]'); }
          let guard = 0, armed = c !== 'pink';
          while (guard++ < 60) {
            if (c === 'pink' && !armed && G.cur === 1 && !G.q) {   // the rival does what the pink bird waits for
              armed = true; clearTimeout(UI.pumpT); UI.turnKey = G.turn; const r1 = G.pl[1]; r1.food = { grub: 5, seed: 5, fish: 5, berry: 5, rodent: 5 };
              if (pw.k === 'pPlay' || pw.k === 'pTuck') { const x = PP.DATA.birds.find(y => y.h === pw.x[0] && G.deck.includes(y.id)); G.deck.splice(G.deck.indexOf(x.id), 1); r1.hand.unshift(x.id); apply({ t: 'play', i: 0, id: x.id, h: 'FGW'.indexOf(pw.x[0]) }, 1); }
              else if (pw.k === 'pHunt') { const x = PP.DATA.birds.find(y => y.pw === 'hunt' && y.x[0] === '100' && G.deck.includes(y.id)); G.deck.splice(G.deck.indexOf(x.id), 1); const hh = 'FGW'.indexOf(x.h[0]); r1.board[hh] = [{ id: x.id, eggs: 0, cache: 0, tuck: 0 }]; const s = G.deck.findIndex(y => PP.B[y].ws < 60); G.deck.unshift(G.deck.splice(s, 1)[0]); if (hh !== 0) { const s2 = G.deck.shift(); G.deck.splice(3, 0, s2); G.deck.unshift(s2); G.deck.splice(4, 1); } apply({ t: 'act', a: ACTS[hh] }, 1); }
              else { if (pw.k === 'pCache') G.feeder = ['rodent', 'rodent', 'rodent', 'rodent', 'fish']; if (pw.k === 'pEgg') { const x = PP.DATA.birds.find(y => y.h === 'G' && y.e > 3 && G.deck.includes(y.id)); G.deck.splice(G.deck.indexOf(x.id), 1); r1.board[1] = [{ id: x.id, eggs: 0, cache: 0, tuck: 0 }]; } apply({ t: 'act', a: pw.k === 'pEgg' ? 'eggs' : 'food' }, 1); }
              await sleep(20); continue;
            }
            if (G.turn > T0 + (c === 'pink' ? 1 : 0)) break;
            if (!myTurn()) { await sleep(12); continue; }
            if (!G.q) { if (c === 'pink') break; await sleep(8); if (!G.q && G.turn === T0) { why = 'my turn hangs'; break; } continue; }
            const opt = [].slice.call(document.querySelectorAll('#pick>:not(.none),#line .btn.pri,#fdr [data-legal],#line [data-legal],#shop [data-legal],#mat [data-legal],#line [data-a="mv"]')).filter(seen).concat([].slice.call(document.querySelectorAll('#hand [data-legal]')));
            if (G.q.h === 'play2') { if (!UI.sel) { const y = $q('#hand .bird.can'); await click(y); if (UI.sel && UI.sel.h == null) await click('#line [data-a="put"]'); await click('#line [data-a="go"]'); } continue; }
            if (!opt.length) { why = 'nothing answers ' + G.q.h; break; } if (!$q('#line .lt').textContent) { why = 'no words for ' + G.q.h; break; } await click(opt.find(o => !/^No/.test(o.textContent)) || opt[0]);
          }
          if (guard >= 60) why = 'never ends'; const inv = PP.checkInvariants(G); if (inv && inv.length) why = 'broken: ' + inv[0];
          if (!why && !G.log.slice(log0).some(l => l.includes(bird.n + ' ') || l.includes(bird.n + ':'))) why = 'the power never spoke';
        } catch (e) { why = e.message; }
        stopTimers(); res.push([k, c, why, clicks]);
      }
      return res;
    });
    n = r.length; r.filter(x => x[2]).forEach(x => { bad++; console.log(`FAIL ${w} ${x[0]} (${x[1]}): ${x[2]}`); }); errs.slice(0, 3).forEach(e => { bad++; console.log('FAIL page error ' + e); });
  }));
  await b.close(); console.log((bad ? 'FAIL' : 'PASS') + ` power-taps: ${n} kinds of power at 2 sizes, ${bad} faults`); process.exit(bad ? 1 : 0);
})();
