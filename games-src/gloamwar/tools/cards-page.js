// The cards on the real page, played with real taps. After build.py:
//   EXPORT=/tmp/pos.json node cards-test.js ; node tools/cards-page.js /tmp/pos.json 402x724 <outdir> [DC|DS|GC|GS|TEXT]
// Every position of cards-test.js is put on the table, the card is played, and only what is lit or written on a button is tapped until the card is done. Exit 1: page error, dead end, clipped text.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [pos, z, out, deck] = process.argv.slice(2), [w, h] = z.split('x').map(Number), P = JSON.parse(fs.readFileSync(pos)); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(), c = await b.newContext(w < 700 ? { viewport: { width: w, height: h }, isMobile: true, hasTouch: true } : { viewport: { width: w, height: h } }), p = await c.newPage(); let bad = 0, n = 0; const say = s => { bad++; console.log(s); };
  p.on('pageerror', e => say('ERR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join('|')));
  await p.goto('file://' + path.join(__dirname, '..', 'gloamwar.html') + '?dirclock=8'); await p.waitForTimeout(600);
  await p.evaluate(() => { localStorage.setItem('gw-first', '4'); startGame({ side: 'D', level: 'normal', seed: 5, war: null }); }); await p.waitForTimeout(500);
  if (deck === 'TEXT') {
    for (const id of await p.evaluate(() => CARDS.map(c => c.id))) {
      const r = await p.evaluate(id => { const s = CARD[id].deck[0]; UI.side = s; T2.cardZoom(id); const z = document.getElementById('t2zoom'); if (!z) return 'no zoom'; const o = []; z.querySelectorAll('*').forEach(e => { if (e.closest('svg')) return; const q = e.getBoundingClientRect(); if (!q.width) return; const own = [...e.childNodes].some(c => c.nodeType === 3 && c.data.trim()); if (own && (q.right > innerWidth + 1 || q.bottom > innerHeight + 1 || q.left < -1 || q.top < -1)) o.push('off screen: ' + e.textContent.slice(0, 30)); if (own && e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflow !== 'visible') o.push('clipped: ' + e.textContent.slice(0, 30)); if (own && parseFloat(getComputedStyle(e).fontSize) < 14) o.push('small ' + getComputedStyle(e).fontSize + ': ' + e.textContent.slice(0, 30)); });
        const has = z.innerText.replace(/\s+/g, ' '); if (has.indexOf(CARD[id].text.slice(0, 40)) < 0) o.push('text missing'); if (has.indexOf(CARD[id].cb.text.slice(0, 30)) < 0) o.push('battle half missing'); return [...new Set(o)].join('; '); }, id); n++;
      if (r) say('TEXT ' + id + ' ' + r); if (['dc19', 'gs02', 'ds13'].includes(id)) await p.screenshot({ path: `${out}/zoom-${id}.png` }); await p.evaluate(() => T2.zoomClose());
    }
    for (const f of await p.evaluate(() => { const o = []; Object.keys(CB).forEach(k => { const e = document.createElement('div'); e.className = 'bcd d'; e.innerHTML = '<i></i><b>' + T2.esc(CB[k].t) + '</b><em>' + T2.esc(CB[k].text) + '</em>'; document.body.appendChild(e); const over = e.lastChild.getBoundingClientRect().bottom - e.getBoundingClientRect().bottom + 3; if (over > 0) o.push(k + ' ' + Math.round(over) + 'px'); e.remove(); }); return o; })) say('BATTLE CARD text cut: ' + f);
  } else for (const id of Object.keys(P).filter(i => i.slice(0, 2).toUpperCase() === deck)) for (let v = 0; v < P[id].length; v++) {
    n++; await p.evaluate(([g, id]) => { SIMPLE.pending = null; T2.zoomClose(); const s = CARD[id].deck[0]; G = g; UI.side = s; G.ev = []; T2.sel = -1; T2.from = null; T2.cm = null; T2.bs = null; PH.fkey = ''; render(); const m = validMoves(G).find(m => m.t === 'die' && m.i === 0 && m.a === 'card' && m.c === id); window._t0 = G.turn; window._u = JSON.stringify(G.used); T2.play(m); }, [P[id][v], id]);
    let last = '', t0 = Date.now(), taps = 0, shot = 0, R = 7; const rnd = k => (R = (R * 1103515245 + 12345) & 0x7fffffff) % k, begin = Date.now(); let asked = [];
    while (Date.now() - begin < 24000) {
      await p.waitForTimeout(25);
      const s = await p.evaluate(() => { const vis = e => e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden', ctr = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }; if (G.win || document.getElementById('res').classList.contains('on')) return { end: 1 };
        const mine = sideToAct(G) === UI.side; if (!G.pend && !SIMPLE.pending && !DIR.cur && !DIR.busy() || G.turn !== window._t0 || G.pend && !mine && !DIR.cur && G.pend.h === 'x') return { end: 1 }; if (!mine && !G.pend) return { end: 1 };
        const wait = DIR.waiting && document.querySelector('#t2bag, #t2bt .bbt'); if (wait && vis(wait)) return { tap: ctr(wait), k: 'wait' }; if (DIR.busy() || !mine) return { busy: 1 };
        const zz = document.getElementById('t2zoom'); if (zz) { const q = zz.querySelector('.phdo,[data-hc],.phcard'); return { tap: ctr(q || zz.querySelector('.zx')), k: 'zoom ' + zz.innerText.slice(0, 40) }; }
        const bt = [...document.querySelectorAll('#twActs .twr, #t2bt .bbt')].filter(vis).filter(e => !e.classList.contains('quiet') && !e.classList.contains('on')), qt = [...document.querySelectorAll('#twActs .twr.quiet')].filter(vis), V = PH.view(), lit = Object.keys((T2.tg || {}).r || {}).map(r => [MV.tx + REG[r].x * MV.k, MV.ty + REG[r].y * MV.k]).filter(q => q[0] > V.l + 6 && q[0] < V.r - 6 && q[1] > V.t + 6 && q[1] < V.b - 6).filter(q => { const e = document.elementFromPoint(q[0], q[1]); return e && e.closest('#map') && PH.clear(q); }), scene = document.body.classList.contains('bsc');
        return { q: G.pend && (G.pend.h + ':' + ((G.pend.d && (G.pend.d.stage || G.pend.d.k || G.pend.d.cur && G.pend.d.cur.o)) || '')), say: (document.querySelector(scene ? '#t2bt .bline' : '#t2say') || {}).textContent, bt: bt.map(e => [e.innerText.replace(/\s+/g, ' '), ...ctr(e)]), qt: qt.map(e => [e.innerText, ...ctr(e)]), lit: scene ? [] : lit, litTxt: (T2.tg.btok || []).length, litAll: Object.keys((T2.tg || {}).r || {}).length, over: bt.concat(qt).filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1; }).map(e => e.innerText.slice(0, 24)), pend: G.log.length }; });
      if (s.end) break; if (s.busy) { t0 = Math.max(t0, Date.now() - 4000); continue; }
      const key = JSON.stringify([s.q, s.say, s.bt && s.bt.map(x => x[0]), s.pend, s.k]); if (key !== last) { last = key; t0 = Date.now(); if (s.q) { asked.push(`${s.q} "${s.say}" [${s.bt.map(x => x[0]).join(' | ')}${s.qt.length ? ' / ' + s.qt.map(x => x[0]).join(' | ') : ''}] lit ${s.lit.length}/${s.litAll}`); if (s.over.length && s.q.indexOf('cbq') < 0) say(`OVER ${id}.${v} ${s.q}: ${s.over.join(', ')}`); if (!/battle/.test(s.q) || /cbq/.test(s.q)) if (shot++ < 1 && v < 1) await p.screenshot({ path: `${out}/${id}-${s.q.replace(/\W/g, '-')}.jpg`, type: 'jpeg', quality: 70 }); } }
      else if (Date.now() - t0 > 2500) { say(`DEAD END ${id}.${v} ${key.slice(0, 300)}`); await p.screenshot({ path: `${out}/dead-${id}-${v}.jpg`, type: 'jpeg', quality: 70 }); break; }
      let t = s.tap; if (!t) { const l = s.lit || [], bs = s.bt || []; if (l.length && (rnd(10) < 7 || !bs.length)) t = l[rnd(l.length)]; else if (bs.length) t = bs[rnd(bs.length)].slice(1); else if (s.qt && s.qt.length) t = s.qt[rnd(s.qt.length)].slice(1); }
      if (t) { taps++; if (w < 700) await p.touchscreen.tap(t[0], t[1]); else await p.mouse.click(t[0], t[1]); }
    }
    if (Date.now() - begin >= 24000) say(`SLOW ${id}.${v} after ${taps} taps: ${asked.slice(-2).join(' > ').slice(0, 300)}`);
    if (process.env.LOG && v < +process.env.LOG) console.log(`${id}.${v} ${asked.join(' > ').slice(0, 420)}`);
  }
  await b.close(); console.log(`cards-page ${z} ${deck}: ${n} played, ${bad} faults`); process.exit(bad ? 1 : 0);
})();
