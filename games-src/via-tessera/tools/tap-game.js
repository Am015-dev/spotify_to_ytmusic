// A whole game by real taps, with the boxes switched on by tapping. node tools/tap-game.js <outdir> '<json: {np, map, opts:[...], size:[w,h], name, max}>' ... (run build.py first)
// What to do comes from the computer's own choice; how is always a tap on the thing itself. Fails if a tap does not do it, on a page error, or if the game does not end.
const path = require('path'), { chromium } = require('playwright'), out = process.argv[2], URL0 = 'file://' + path.join(__dirname, '..', 'via-tessera.html');
(async () => {
  const br = await chromium.launch(); let bad = 0;
  await Promise.all(process.argv.slice(3).map(JSON.parse).map(async j => {
    const [w, h] = j.size, pg = await br.newPage({ viewport: { width: w, height: h }, hasTouch: true }), errs = [], used = {}, id = j.name; pg.on('pageerror', e => errs.push(e.message));
    const no = m => { bad++; console.log('FAIL', id, m); }, sh = n => pg.screenshot({ path: path.join(out, id + '-' + n + '.png') });
    const tap = async s => { const e = await pg.waitForSelector(s, { state: 'attached', timeout: 4000 }); await e.scrollIntoViewIfNeeded().catch(() => {}); await e.tap({ timeout: 4000 }); };
    const still = async () => { let a = ''; for (let i = 0; i < 40; i++) { const b = await pg.evaluate(() => JSON.stringify(UI.view)); if (a === b) return; a = b; await pg.waitForTimeout(90); } };   // the camera has stopped
    const mapTap = async s => { await still(); await pg.evaluate(q => { const e = document.querySelector(q), r = e.getBoundingClientRect(), b = document.querySelector('#board').getBoundingClientRect(), v = UI.view, k = v.w / b.width; setView({ x: v.x + (r.left + r.width / 2 - b.left - b.width / 2) * k, y: v.y + (r.top + r.height / 2 - b.top - b.height * 0.4) * k, w: v.w }); }, s); await pg.waitForTimeout(30); const e = await pg.$(s), r = await e.boundingBox(); await pg.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); };
    const btn = async re => { const n = await pg.evaluate(x => [...document.querySelectorAll('#acts .btn')].findIndex(b => new RegExp(x).test(b.textContent)), re); if (n < 0) throw new Error('no button ' + re); await tap(`#acts .btn[data-act="${n}"]`); };
    try {
      await pg.goto(URL0); await pg.waitForTimeout(500); await tap(`[data-np="${j.np}"]`); await tap('#tbox'); if (j.map) await tap(`[data-map="${j.map}"]`); for (const o of j.opts || []) await tap(`[data-opt="${o}"]`); await sh('boxes'); await tap('#drawer [data-x]'); await sh('title'); await tap('#tvs'); await pg.waitForTimeout(400); await pg.evaluate(() => { UI.mute = true; }); await sh('start');
      let last = '', same = 0, shots = {};
      for (let i = 0; i < (j.max || 1500); i++) {
        const s = await pg.evaluate(() => { if (G.phase !== 'play') return { end: 1 }; const pi = VT.sideToAct(G); if (pi !== 0 || UI.busy) return { busy: 1, skip: [...document.querySelectorAll('#acts .btn')].some(b => /Skip to my/.test(b.textContent)) };
          const m = VAI.choose(G, 'normal'); return { m, h: G.pend && G.pend.h, key: JSON.stringify([G.turn, G.pend, G.pl[0], G.drop, G.inc, G.disp, G.forum]), tiles: (G.pl[0].tiles || []).length, spots: G.pend && G.pend.h === 'pref' && m.t === 'prov' ? VT.validMoves(G).filter(x => x.t === 'prov' && x.p === m.p).findIndex(x => JSON.stringify(x) === JSON.stringify(m)) + ':' + VT.validMoves(G).filter(x => x.t === 'prov' && x.p === m.p).length : '', kinds: m.t === 'place' && G.pend.h === 'colo' ? ['L', 'S'].filter(k => VT.canPlaceCol(G, 0, m.c, k)).length : 0, ncopy: VT.copyMoves ? VT.copyMoves(G, 0).length : 0, tn: m.t === 'tile' ? VT.tileMoves(G, 0).filter(x => x.id === m.id).findIndex(x => JSON.stringify(x) === JSON.stringify(m)) + ':' + VT.tileMoves(G, 0).filter(x => x.id === m.id).length : '' }; });
        if (s.end) { last = 'end'; break; }
        if (s.busy) { if (s.skip) await btn('Skip to my').catch(() => {}); await pg.waitForTimeout(60); continue; }
        if (s.key === last) { if (++same > 3) { no('stuck on ' + JSON.stringify(s.m) + ' in ' + s.h); await sh('stuck'); break; } } else same = 0; last = s.key;
        const m = s.m; used[m.t === 'tile' ? 'tile ' + m.id : m.t] = 1; const kind = m.t === 'tile' ? 'tile' : m.t; const pic = !shots[kind + s.h] && (shots[kind + s.h] = 1);
        const sheet = await pg.evaluate(() => !document.querySelector('#sheet').hidden && UI.sheet);
        if (sheet && ['tile'].includes(m.t)) { const x = await pg.$('#sheet [data-x]'); if (x) await x.tap(); }
        if (m.t === 'play') { await tap(`#hand .cd[data-i="${m.i}"]`); await btn('^Play'); }
        else if (m.t === 'mv') { if (!(await pg.$(`.col.sel[data-ks~="${m.k}"]`))) await mapTap(`.col[data-pk^="0:"][data-ks~="${m.k}"] .colhit`); if (pic) await sh('move'); await mapTap(`.slothit[data-r="${m.r}"]`); }
        else if (m.t === 'mdone') await btn('^(Build|End moves|Skip moving)'); else if (m.t === 'build' && !m.by) { if (pic) await sh('build'); await mapTap(`.city[data-c="${m.c}"] .hit`); }
        else if (m.t === 'build') { await pg.evaluate(x => move(x), m); }
        else if (m.t === 'prov') { await mapTap(`.prov[data-p="${m.p}"] .hit`); await btn('^Produce'); if (+s.spots.split(':')[1] > 1) { if (pic) await sh('bonus'); await tap(`#sheet [data-mi="${s.spots.split(':')[0]}"]`); } }
        else if (m.t === 'pcoins') await btn('^Taxes'); else if (m.t === 'ccoins') await btn('coins$');
        else if (m.t === 'trade') { if (!sheet) await btn('^Trade'); if (pic) await sh('trade'); for (const [g, n] of m.ops) for (let k = 0; k < Math.abs(n); k++) await tap(`#sheet .step[data-g="${g}"][data-d="${n > 0 ? 1 : -1}"]`); await tap('#tgo'); }
        else if (m.t === 'buy') { if (!sheet) await btn('^Market'); if (m.cons) await tap('#mcens'); if (pic) await sh('market'); await tap(`#sheet .cd[data-s="${m.s}"]`); }
        else if (m.t === 'take') await tap(`#sheet [data-g="${m.g}"]`);
        else if (m.t === 'place') { if (s.h === 'trib') await btn(m.k === 'L' ? '^Cart' : '^Ship'); else { await mapTap(`.city[data-c="${m.c}"] .hit`); if (s.kinds > 1) await tap(`#sheet [data-k="${m.k}"]`); } }
        else if (m.t === 'copy') { if (s.h === 'pref') { if (!sheet) await btn('^Copy'); } else if (s.ncopy < 2) { await btn('^Copy'); continue; } else if (!sheet) await btn('^Choose'); if (pic) await sh('copy'); await tap(`#sheet [data-o="${m.s != null ? 's' + m.s : m.o}"]`); }
        else if (m.t === 'offer') { if (!sheet) await btn('^Choose'); if (pic) await sh('auction'); await tap(`#sheet [data-au="${m.k}"]`); } else if (m.t === 'bid') { if (pic) await sh('bid'); await btn('^Bid ' + m.b + '$'); } else if (m.t === 'pass') await btn('^Pass');
        else if (m.t === 'grab') { if (!sheet) await btn('^Choose'); if (pic) await sh('grab'); await tap(`#sheet [data-gr="${m.s}"]`); }
        else if (m.t === 'tile') { await btn('^Tiles'); if (pic) await sh('forum'); await tap(`#drawer [data-use="${m.id}"]`); if (m.id === 'caravan' || m.id === 'taster') { for (const g of (m.gs || [m.g]).concat(m.to || [])) await tap(`#sheet [data-pg="${g}"]`); } else if (+s.tn.split(':')[1] > 1) { if (!shots['c' + m.id]) { shots['c' + m.id] = 1; await sh('tile-' + m.id); } await tap(`#sheet [data-mi="${s.tn.split(':')[0]}"]`); } }
        else if (m.t === 'done') { if (sheet === 'Buy a card') await tap('#mdone'); else { if (sheet && (await pg.$('#sheet [data-x]'))) await tap('#sheet [data-x]'); await btn('^(Done|No|No tile|Skip|End turn)$'); } }
        if (i === 60) await sh('mid');
      }
      await pg.waitForTimeout(2300); await sh('end'); const e = await pg.evaluate(() => ({ phase: G.phase, turn: G.turn, pts: G.pl.map((p, i) => VT.score(G, i).total), over: document.documentElement.scrollWidth - innerWidth, res: !document.querySelector('#result').hidden }));
      if (e.phase !== 'end' || !e.res) no('the game did not reach the result page: turn ' + e.turn); if (e.over > 0) no('page wider than the screen by ' + e.over); console.log(id, 'turns', e.turn, 'points', e.pts.join('-'), 'used', Object.keys(used).join(', '));
    } catch (e) { no(e.message.split('\n')[0]); await sh('error'); }
    if (errs.length) no('page errors: ' + [...new Set(errs)].slice(0, 3).join(' | '));
  }));
  await br.close(); console.log(bad ? 'TAP GAME FAIL' : 'TAP GAME PASS'); process.exit(bad ? 1 : 0);
})();
