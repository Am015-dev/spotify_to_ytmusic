// Every kind of power of the add-on boxes on the real page: the bird lies on a made-up table, its power is offered, and each question is answered by touching
// something that is lit or a button of the line, at two sizes. Faults: an error, a question with nothing to touch, a line that is cut, a power that never ends.
//   node tests/box-taps.js [boxes=all] [times=1]
const { chromium } = require('playwright'), path = require('path'), X = require('../src/data-x.js');
const boxes = (process.argv[2] || 'x1,x2,x3,x5,x6').split(','), times = +process.argv[3] || 1, bad = [];
(async () => {
  const b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}); let n = 0;
  const jobs = []; [[2048, 1146], [402, 724]].forEach(s => boxes.forEach(x => jobs.push([s, x])));
  const work = async () => { for (let j; (j = jobs.shift());) {
    const [[w, h], box] = j, p = await b.newPage({ viewport: { width: w, height: h } }), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.join(__dirname, '..', 'perch-and-plume.html')); await p.waitForTimeout(400);
    const r = await p.evaluate(async ([box, times]) => {
      const res = [], sleep = ms => new Promise(q => setTimeout(q, ms)), kinds = {}, seen = e => e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]'); let N = 0; UI.fast = true; localStorage.setItem('pp-boxtips', JSON.stringify({ nectar: 1, mats: 1, nec3: 1, teal: 1, yellow: 1, map: 1, group: 1, over: 1, garden: 1, trk: 1, open: 1 }));
      PP.DATAX[box].birds.forEach(x => { if (PPX.K[x.pw] && PPX.K[x.pw].steps.length && !PPX.K[x.pw].payCard) kinds[x.pw + ':' + x.x] = x.id; });
      for (const k in kinds) for (let g = 0; g < times; g++) {
        const id = kinds[k], bird = PP.B[id], h = 'FGW'.indexOf(bird.h[0]), pw = PP.power(id), rnd = (s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)(N * 77 + 5); N++; let trail = '', at = 0;
        try {
          startGame({ seats: [{ name: 'You', kind: 'human', face: 'you' }, { name: 'Pip', kind: 'ai', lvl: 'easy', face: 'pip' }], mode: 'vs', seed: 7 + g, first: 0, box: { [box]: 1 }, prep: G2 => {
            PP.performMove(G2, PPAI.setup(G2, 0), 0); PP.performMove(G2, PPAI.setup(G2, 1), 1); const all = [G2.deck, G2.disc, G2.pl[0].hand, G2.pl[1].hand], get = x => { all.forEach(a => { const i = a.indexOf(x); if (i >= 0) a.splice(i, 1); }); const t = G2.tray.indexOf(x); if (t >= 0) G2.tray[t] = G2.deck.shift(); return x; };
            const plain = PP.DATA.birds.filter(x => x.e > 2 && x.h.length === 1 && x.id !== id), tame = PP.DATAX[box].birds.filter(x => PP.power(x.id).col === 'brown').slice(0, 2).map(x => x.id).concat(PP.DATA.birds.filter(x => x.pw === 'hunt' || x.pw === 'gainS').slice(0, 2).map(x => x.id)).filter(x => x !== id);
            [0, 1].forEach(s => [0, 1, 2].forEach(r => { plain.filter(x => x.h === 'FGW'[r]).slice(s * 2, s * 2 + 2).forEach(x => G2.pl[s].board[r].push({ id: get(x.id), eggs: 1, cache: 0, tuck: 0 })); G2.pl[s].spent = [1, 1, 1, 1]; PP.FOODS.forEach(f => { G2.pl[s].food[f] = 2; }); }));
            tame.forEach(x => G2.pl[0].hand.push(get(x))); G2.disc.push(...G2.deck.splice(0, 6)); G2.bdisc.push(...G2.bdeck.splice(0, 3)); G2.feeder = ['grub', 'seed', 'rodent', 'rodent']; G2.lk = G2.lp = plain[0].id; G2.lph = 0; G2.lg = 'grub'; G2.lt = { f: 'seed' };
            G2.pl[0].board[h].push({ id: get(id), eggs: 0, cache: 0, tuck: 0 }); const c = G2.pl[0].board[h].length - 1; G2.fx = []; G2.late = [];
            G2.work = [{ k: 'draw', seat: 0, n: 7 }]; G2.q = { seat: 0, h: 'pwMay', d: { h, c, k: pw.k, id, good: 1, t: { k: pw.col === 'white' ? 'white' : pw.col === 'pink' ? 'pink' : 'late', seat: 0, h, c } } };
          } });
          for (at = 0; at < 90; at++) {
            for (let i = 0; i < 60 && (UI.busy || !myTurn()) && G.turn === 1 && !(G.q && G.q.seat !== 0 && G.pl[G.q.seat].kind === 'ai' && i > 55); i++) await sleep(8);
            if (G.turn !== 1 || (G.q && G.q.h === 'draw' && G.q.d.n === 7 && at)) break; if (!G.q) { await sleep(10); continue; } if (!myTurn()) continue;
            const l = document.querySelector('.lt'); if (l && l.scrollHeight > l.clientHeight + 2 && l.clientHeight) throw new Error('line cut: ' + l.textContent);
            const big = [].slice.call(document.querySelectorAll('#mapbig,#humbig')).filter(e => !e.hidden)[0], o = [].slice.call((big || document).querySelectorAll('#pick>:not(.none),#line .btn.pri,#line [data-a="mv"],[data-legal],.btn')).filter(e => seen(e) && (e.matches('#pick>:not(.none),#line .btn.pri,#line [data-a="mv"],[data-legal]') || big && big.contains(e))).concat([].slice.call(document.querySelectorAll('#hand [data-legal]')));
            trail += ' ' + G.q.h; if (G.q.h === 'play2') { if (UI.sel) { const go = document.querySelector('#line [data-a="go"]'); if (go) { go.click(); await sleep(8); continue; } } const y = document.querySelector('#hand .bird.can'); if (!y) throw new Error('no bird can be played'); y.click(); await sleep(8); if (UI.sel && UI.sel.h == null) { const z = document.querySelector('#line [data-a="put"]'); if (z) z.click(); await sleep(8); } continue; }
            if (!o.length) throw new Error('nothing to touch at ' + G.q.h + ' ' + (G.q.d.txt || '')); const e = o[Math.floor(rnd() * o.length)]; e.click(); await sleep(6);
          }
          if (at >= 90) throw new Error('never ends');
        } catch (e) { res.push(k + ': ' + e.message + ' [' + trail.slice(-60) + ']'); }
      }
      return [N, res];
    }, [box, times]); n += r[0]; r[1].concat(errs.map(e => 'page error ' + e)).forEach(x => bad.push(w + ' ' + box + ' ' + x)); await p.close(); } };
  await Promise.all([work(), work(), work(), work()]); await b.close();
  bad.slice(0, 40).forEach(x => console.log('  ' + x)); console.log((bad.length ? 'FAIL' : 'PASS') + ' box-taps: ' + n + ' powers played by touch, ' + bad.length + ' faults'); process.exit(bad.length ? 1 : 0);
})();
