// Whole games with the extras by real taps, from the set-up page to the result, at 402x724 (touch) and 2048x1146. node x-play.js [names] ; names: default base promo tiles cards way far quick all limits scen slow
const { chromium } = require('playwright'), { EXE } = require('./smoke.js'), only = (process.argv[2] || 'default,promo,cards,way,far,quick,all,lim6,lim10,scen26,slow').split(',');
const ON = { promo: ['promo'], duo: ['duo'], tiles: ['tiles'], cards: ['cards'], way: ['way'], far: ['way', 'far'], quick: ['quick'], all: ['promo', 'duo', 'cards', 'way', 'far', 'quick'], slow: ['way', 'quick'], base: [] };   // default = Play as it stands on the title
(async () => {
  const b = await chromium.launch(EXE), bad = [];
  const one = async (name, sz, w, h, touch) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch })).newPage(), id = name + ' ' + sz; p.setDefaultTimeout(9000);
    p.on('pageerror', e => bad.push(id + ' page error ' + e.message)); const tap = s => touch ? p.locator(s).first().tap() : p.locator(s).first().click(); let ways = 0, rows = 0, last = ''; const said = [];
    try {
      await p.goto('file://' + __dirname + '/wildmark.html?' + (name === 'slow' ? 'dev=1' : 'fast=1')); if (name !== 'default') await tap('#quickB'); if (ON[name]) await tap('[data-act="xbase"]');
      if (/^scen/.test(name)) { await tap('.sg[data-v="scen"]'); await tap('.sc[data-n="' + name.slice(4) + '"]'); } else if (/^lim/.test(name)) await tap('[data-act="lim"][data-i="' + name.slice(3) + '"]'); else for (const k of ON[name] || []) await tap('[data-act="x"][data-k="' + k + '"]');
      if (name === 'way' || name === 'all') await tap('.seg[data-k="opp"] .sg[data-v="3"]');
      await tap(name === 'default' ? '#playB' : '#goB'); if (name === 'slow') { await p.evaluate(() => { GX.aiDelay = () => 40; AIDELAY = 30; }); await tap('#goalGo'); await p.waitForTimeout(750); }
      const max = name === 'slow' ? 36 : 400;
      for (let i = 0; i < max; i++) {
        await p.waitForFunction(() => G.over || myTurn(), null, { timeout: 12000, polling: 30 }); await p.waitForTimeout(20); const s = await p.evaluate(() => G.over ? 'over' : wayPend() ? 'way' : UI.ghost ? 'ghost' : G.stage), k = await p.evaluate(() => G.logN + ':' + G.stage + ':' + !!UI.ghost); if (s === 'over') break; const ln = await p.evaluate(() => [document.querySelector('#line .xr') ? document.querySelector('#line').textContent : '', document.querySelector('#line .lt').scrollHeight - document.querySelector('#line .lt').clientHeight]); if (ln[0] && !said.includes(ln[0])) said.push(ln[0]); if (ln[0] && ln[1] > 2) bad.push(id + ' first-time line is cut: ' + ln[0]); if (k === last && s !== 'ghost') await p.waitForTimeout(60); last = k;
        const i2 = await p.evaluate(() => Math.floor(Math.random() * 3));
        if (s === 'pick') { if (i % 9 === 0 && await p.locator('#acornB').count()) { await tap('#acornB'); await tap('#freeB'); await tap('#mk .mt[data-i="0"]'); await tap('#mk .mk[data-i="1"]'); } else await tap('#mk .mt[data-i="' + i2 + '"]'); }
        else if (s === 'key') await tap('#mk .mt'); else if (s === 'row') { if (i % 4 === 0) await tap('[data-act="rowskip"]'); else { await tap('#mk .mt'); rows++; } }
        else if (s === 'tile') { const c = await p.evaluate(() => { const g = WM.clone(G), m = WM.AI.choose(g, 'normal'); return m.c; }); await p.evaluate(c => { const r = document.querySelector('#map .spot[data-c="' + c + '"]').getBoundingClientRect(), b = document.querySelector('#board').getBoundingClientRect(); if (r.left < b.left || r.right > b.right || r.top < b.top || r.bottom > b.bottom - 4) panTo(c); }, c); const at = await p.evaluate(c => { const r = document.querySelector('#map .spot[data-c="' + c + '"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, c); await (touch ? p.touchscreen.tap(...at) : p.mouse.click(...at)); }
        else if (s === 'ghost') await tap('#okB'); else if (s === 'way') { ways++; await tap(ways % 4 === 3 ? '[data-act="wayno"]' : '.wpick .wcard'); }
        else { const n = await p.evaluate(() => { const t = document.querySelector('#map .tgt'); if (t) act({ t: 'tok', c: t.dataset.c }); return !!t; }); if (!n && await p.evaluate(() => G.stage === 'tok' && myTurn())) await tap('#backB'); }
      }
      if (name !== 'slow') { await p.waitForSelector('#againB'); const r = await p.evaluate(() => ({ t: G.res.map(x => x.total), w: Object.keys(G.seats[0].way || {}).length, bad: WM.check(G), dom: document.querySelector('.stand .me b').textContent })); if (r.bad.length || +r.dom !== r.t[0]) bad.push(id + ' ' + JSON.stringify(r)); console.log(id, 'ended', r.t.join(' / '), 'waymarks', r.w, 'own pairs', rows, said.length ? '| said once: ' + said.join(' / ') : ''); }
      else { const r = await p.evaluate(() => [UI.view, G.seats[0].done]); if (r[1] < 2 || r[0] !== 0) bad.push(id + ' ' + r); if (await p.locator('#replayB:visible').count()) { const l = await p.evaluate(() => JSON.stringify(G)); await tap('#replayB'); await p.waitForFunction(() => !UI.replay && !UI.aiRun, null, { timeout: 9000 }); if (l !== await p.evaluate(() => JSON.stringify(G))) bad.push(id + ' Show again changed the game'); } console.log(id, 'turns', r[1]); }
      const sv = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); if (sv) bad.push(id + ' scrolls sideways');
    } catch (e) { bad.push(id + ' ' + e.message.split('\n')[0] + ' ' + await p.evaluate(() => G && G.stage + ' ' + G.cur + ' ' + document.querySelector('#line').textContent).catch(() => '')); await p.screenshot({ path: 'shots/xfail-' + id.replace(' ', '-') + '.png' }).catch(() => {}); }
    await p.context().close();
  };
  const jobs = only.flatMap(n => [[n, 'phone', 402, 724, true], [n, 'laptop', 2048, 1085, false]]); await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await one(...jobs.shift()); }));
  await b.close(); console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'PASS x-play'); process.exit(bad.length ? 1 : 0);
})();
