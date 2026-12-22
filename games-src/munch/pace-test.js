// Pacing: a rival's whole turn stops the player at most once, own events never stop, every curse on the player is named with its owner.
//   DK_HTML=<built index.html> node games-src/munch/pace-test.js     (about 40 s; exit 1 on a problem)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(process.env.DK_HTML || path.join(__dirname, '..', '.staging', 'doorkick-dungeon', 'index.html'));
const SEEDS = (process.env.SEEDS || '1,7,23,42,77,101').split(',').map(Number), ROUNDS = 5;
async function play(b, seed) {
  const bad = [], p = await b.newPage({ viewport: { width: 402, height: 724 } }); p.on('pageerror', e => bad.push('page error ' + e.message));
  await p.route('**/*', r => r.request().url() === 'http://dk.test/' ? r.fulfill({ contentType: 'text/html', body: html }) : r.abort());
  await p.goto('http://dk.test/'); await p.waitForFunction(() => typeof newGame === 'function' && typeof storyRec === 'function');
  const r = await p.evaluate(async ([seed, ROUNDS]) => {
    const bad = [], sleep = ms => new Promise(f => setTimeout(f, ms)), seen = []; let stops = 0, turns = 0, curses = 0, last = null, own = 0, per = {};
    DEFSEED = seed; setSeed(seed); newGame('F'); if (G.pl.length !== 3) bad.push('default game has ' + G.pl.length + ' heroes');
    const app = applyCurse; applyCurse = function (q, id, by, k) { if (q.i === 0 && by !== 0 && !PB.skip) seen.push([P(by).nm, cd(id).n]); return app.apply(this, arguments); };
    const said = []; let door = 0;
    for (const t0 = Date.now(); Date.now() - t0 < 45000 && G && !G.winner && G.turn <= ROUNDS * 3;) {
      const c = document.getElementById('bfrev'); if (c && BF.revClose) BF.revClose();
      if (PB.cur) {
        if (PB.cur !== last) { last = PB.cur; const w = !!PB.cur.w && p2Wait(), btn = !!document.querySelector('.p2next');
          if (w !== btn) bad.push('Continue button ' + btn + ' but waiting ' + w + ': ' + PB.cur.t);
          if (w) { stops++; const txt = document.querySelector('.p2t').textContent; said.push(txt); const q = document.querySelector('.p2t').getBoundingClientRect(), k = document.querySelector('#prompt').getBoundingClientRect(); if (q.top < k.top - 1 || q.bottom > innerHeight + 1 || document.querySelector('.p2t').scrollHeight > q.height + 2) bad.push('summary cut: ' + txt);
            const fh = Math.round(document.querySelector('.felt').getBoundingClientRect().height); (window.__fh = window.__fh || []).push(fh);
            if (PB.cur.sum) { turns++; if (txt.split(/\s+/).length > 45) bad.push('long: ' + txt); }
            if (G.active === 0 && !PB.cur.hurt && !PB.cur.sum && !p2Hit(PB.cur, 0)) own++;
            if (PB.cur.sum) { const k = PB.cur.s + ':' + JSON.parse(PB.cur.g).turn; per[k] = (per[k] || 0) + 1; }
            if (PB.cur.hurt && !document.querySelector('.mine .bfhero.p2-tgt')) bad.push('my hero is not marked: ' + txt); } }
        p2Next(); await sleep(5); continue; }
      const s = sideToAct();
      if (s === 0 && !UI.busy && !PB.q.length) { if (G.phase === 'main' && !door) { door = 1; if (G.active !== 0 || G.turn !== 1) bad.push('the first door is not the player\'s'); }
        const m = aiMove(0); if (!m || !performMove(m, 0).success) { bad.push('player stuck in ' + G.phase); break; } refresh(); }
      await sleep(5); }
    const all = said.join(' | '); seen.forEach(([w, c]) => { if (!said.some(t => t.includes(w) && t.includes(c))) bad.push(w + ' cursed the player with ' + c + ', never said'); });
    if (own) bad.push(own + ' stops for the player\'s own events'); if (Object.values(per).some(n => n > 1)) bad.push('more than one stop in a rival turn');
    if (!turns) bad.push('no rival turn was summed up');
    return { bad, stops, turns, curses: seen.length, end: G.turn, said: said.slice(0, 40) };
  }, [seed, ROUNDS]);
  await p.close(); r.bad.push(...bad); return r;
}
(async () => { const b = await chromium.launch(); const R = await Promise.all(SEEDS.map(s => play(b, s))); await b.close(); let n = 0;
  R.forEach((r, i) => { n += r.bad.length; console.log(`${r.bad.length ? 'FAIL' : 'ok  '} seed ${SEEDS[i]}: turn ${r.end}, ${r.turns} rival turns, ${r.stops} stops, ${r.curses} curses on the player`); r.bad.forEach(x => console.log('     ' + x)); if (process.env.SAY) r.said.forEach(x => console.log('     · ' + x)); });
  console.log(n ? 'FAIL' : 'PASS'); process.exit(n ? 1 : 0); })();
