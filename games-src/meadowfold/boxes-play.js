// One whole game per extra box by real taps: Title > Game options > the box's switch > Play now, then every token, card and cube by tapping the screen, to the result.
// No box arguments = the default (extras on). node boxes-play.js side=C [three=1 refuge=1 echo=1 gift=1 spirits=true] [size=402x724,2048x1146] [shots=dir]     Needs meadowfold.html (build.py).
const { chromium } = require('playwright'), path = require('path'); const { turbo, tick } = require('../scripts/turbo');
const A = Object.fromEntries(process.argv.slice(2).map(x => x.split('='))), SZ = (A.size || '402x724,2048x1146').split(','), OUT = A.shots; delete A.size; delete A.shots;
(async () => { let good = true; for (const z of SZ) {
  const [w, h] = z.split('x').map(Number), touch = w < 600, b = await chromium.launch(), c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }); await turbo(c);
  const p = await c.newPage(), errs = [], miss = {}; p.on('pageerror', e => errs.push(e.message)); let taps = 0;
  const tap = async s => { const e = (/data-(row|ci|refuge)=/.test(s) && await p.$('#dock.on ' + s)) || await p.$(s); if (!e || !await e.isVisible()) { miss[s.replace(/"\d.*?"/g, '#')] = (miss[s.replace(/"\d.*?"/g, '#')] || 0) + 1; return false; } await e.scrollIntoViewIfNeeded(); const r = await e.boundingBox(); const x = r.x + r.width / 2, y = r.y + r.height / 2; touch ? await p.touchscreen.tap(x, y) : await p.mouse.click(x, y); taps++; await tick(p, 2500); return true; };
  const shot = async n => { if (OUT) await p.screenshot({ path: path.join(OUT, z + '-' + n + '.png') }); };
  await p.goto('file://' + path.join(__dirname, 'meadowfold.html')); await tick(p, 400);
  await tap('.opts summary'); for (const [k, v] of Object.entries(A)) await tap(k === 'base' ? '#baseB' : `[data-set="${k}"][data-v="${v}"]`); await shot('0-options'); await tap('#goO'); await tick(p, 400);
  await p.evaluate(() => { G.seats[0].style = { refuge: 1, echo: .5, spirit: .5 }; });   // the test player likes what the box brings
  const page = async (tab, sel) => { if (await p.$(sel + ':visible')) return true; if (await p.$(`#strip [data-tab="${tab}"]:visible`)) await tap(`#strip [data-tab="${tab}"]`); for (let i = 0; i < 4 && !await p.$('#strip ' + sel); i++) { if (await p.$('#spAll')) { await tap('#spAll'); break; } if (!await p.$('#spNext')) break; await tap('#spNext'); } return !!await p.$(sel); };
  let turns = 0, stuck = 0, kinds = {}, S = null, seen = {};
  for (let i = 0; i < 1500; i++) {
    const s = await p.evaluate(() => ({ over: G.over, mine: myTurn(), offer: !!E.seat().offer, key: JSON.stringify([G.cur, G.turn, G.seats[0]]) })); if (s.over) break;
    if (!s.mine) { if (await p.$('#goOn')) await tap('#goOn').catch(() => { }); else await tick(p, 500); continue; }
    if (s.key === S && ++stuck > 6) { errs.push('stuck: ' + await p.evaluate(() => document.getElementById('line').innerText)); break; } if (s.key !== S) stuck = 0; S = s.key;
    const m = await p.evaluate(() => { const q = AI.plan('normal').find(m => E.legal(m)); return q && Object.assign({ cid: q.t === 'cube' && q.ci !== 'S' ? G.seats[0].cards[q.ci].id : 0 }, q); }); if (m.t === 'swap') m.t = 'end';
    const once = async n => { if (!seen[n]) { seen[n] = 1; await shot(n); } };
    if (m.t === 'spirit') { await once('1-spirit'); await tap(`[data-sp="${m.i}"]`); }
    if (m.t === 'take') { if (turns === 0) await once('1-first'); await tap(`.pocket[data-pocket="${m.i}"]`); }
    if (m.t === 'place') { await tap(`.htok[data-h="${m.h}"]`); if (turns === 3) await once('2-place'); await tap(`#map .hx[data-k="${m.k}"]`); if (turns === 5) await once('3-mid'); }
    if (m.t === 'card') { await page('row', `.acard[data-row="${m.i}"]`); await tap(`.acard[data-row="${m.i}"]:visible`); await once('card'); await tap('#takeB'); }
    if (m.t === 'refuge') { await page('refuge', `[data-refuge="${m.i}"]`); await once('refuge-tab'); await tap(`[data-refuge="${m.i}"]:visible`); await once('refuge'); await tap('#takeB'); }
    if (m.t === 'cube') { await page('mine', `.acard[data-ci="${m.ci}"]`); await tap(`.acard[data-ci="${m.ci}"]:visible`); await once('cube' + (m.cid > 60 ? '-echo' : '')); await tap(`#map .hx[data-k="${m.k}"]`); }
    if (m.t === 'end') { turns++; if (turns === 7) { await tap(touch ? '#strip [data-pp="score"]' : '.pill[data-seat="0"]'); await tick(p, 400); await once('5-scoring'); await tap('#scorep .ppx'); } await tap('#endB'); }
    kinds[m.t] = (kinds[m.t] || 0) + 1;
  }
  await shot('8-last'); await tick(p, 1500); await shot('9-result');
  const r = await p.evaluate(() => ({ over: G.over, side: G.side, box: { refuges: (G.seats[0].ref || []).filter(r => r.done).length, lastCubes: (G.seats[0].ref || []).reduce((a, r) => a + r.cubes.length, 0), echoes: Object.keys(G.seats[0].echo || {}).length, shared: Object.keys(G.seats[0].echo || {}).filter(k => G.seats[0].cubes[k]).length, spirit: G.seats[0].spirit && G.seats[0].spirit.placed ? G.seats[0].spirit.id : 0 }, sc: G.result && G.result.scores.map(s => s.total), shown: (document.querySelector('#rs .rsc') || {}).innerText, wide: document.documentElement.scrollWidth > innerWidth + 1 }));
  await p.evaluate(() => GXR.open('boxes')).catch(e => errs.push(e.message)); await tick(p, 300); await shot('7-rules');
  const ok = r.over && !errs.length && !r.wide && !!r.shown; good = good && ok; await b.close();
  console.log((ok ? 'PASS ' : 'FAIL ') + z + ' ' + JSON.stringify(A) + ' side ' + r.side + ': ' + turns + ' turns, ' + taps + ' taps, moves ' + JSON.stringify(kinds) + ', built ' + JSON.stringify(r.box) + ', points ' + (r.sc || []).join('/') + (Object.keys(miss).length ? ' missed ' + JSON.stringify(miss) : '') + (errs.length ? ' ERR ' + errs.slice(0, 3).join(' | ') : ''));
} process.exit(good ? 0 : 1); })();
