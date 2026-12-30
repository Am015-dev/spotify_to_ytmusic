// His words 22 Dec "very difficult to follow, very badly placed": the three faults left on the phone. node tests/owner-follow.js [page url]
const { chromium, devices } = require('playwright'), path = require('path');
const base = process.argv[2] || 'file://' + path.resolve(__dirname, '../perch-and-plume.html');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ ...devices['iPhone 16 Pro'], viewport: { width: 402, height: 874 } }), p = await c.newPage(); let bad = 0;
  const say = (ok, t) => { if (!ok) bad++; console.log((ok ? 'ok   ' : 'RED  ') + t); };
  const open = async id => { await p.goto(base + '?scn=' + id); await p.waitForFunction(() => window.GXSCN && GXSCN.ready); };
  // 1 after the rival's turn my line says what the rival did, and it is all in view
  await open('pp-board'); await p.evaluate(() => { UI.fast = false; GX.animMs = () => 1; G.cur = 1; UI.turnKey = -1; pump(); });
  await p.waitForFunction(() => G.cur === 0 && !UI.busy && !UI.rvOn, null, { timeout: 30000 });
  const l = await p.evaluate(() => { const t = document.querySelector('#line .lt'), a = t.getBoundingClientRect(), o = document.querySelector('#line').getBoundingClientRect(), btn = document.querySelector('#line .btn').getBoundingClientRect(); return { t: t.innerText, in: a.top >= o.top && btn.bottom <= o.bottom + 1 }; });
  say(/Fern (uses|plays)/.test(l.t) && l.in, 'after the rival: ' + JSON.stringify(l));
  const worst = await p.evaluate(() => { const b = PP.DATA.birds.reduce((a, x) => x.n.length > a.n.length ? x : a); while (G.pl[0].hand.length < 8) G.pl[0].hand.push(G.deck.shift()); UI.last.sum = 'Fern plays ' + b.n + ': 9 points, 2 eggs paid.'; render(); const o = document.querySelector('#line').getBoundingClientRect(), t = document.querySelector('#line .lt').getBoundingClientRect(), k = document.querySelector('#line .btn').getBoundingClientRect(); return { t: document.querySelector('#line .lt').innerText, top: Math.round(t.top - o.top), under: Math.round(o.bottom - k.bottom) }; });
  say(worst.top >= 0 && worst.under >= 0, 'longest line fits ' + JSON.stringify(worst));
  // 2 every button of "where shall it live" is whole, also with egg prices on all rows
  await open('pp-play'); await p.evaluate(() => { const me = G.pl[0], ids = PP.DATA.birds.filter(x => !me.hand.includes(x.id)).slice(0, 3).map(x => x.id); ids.forEach((id, h) => me.board[h] = [{ id, eggs: 2, cache: 0, tuck: 0 }]); const d = PP.DATA.birds.find(x => x.h === 'FGW' && x.c.length === 1) || PP.DATA.birds.find(x => x.h.length === 3); me.hand.unshift(d.id); me.food = { grub: 3, seed: 3, fish: 3, berry: 3, rodent: 3 }; UI.sel = { k: 'card', id: d.id, n: 0 }; render(); });
  const cut = await p.evaluate(() => [...document.querySelectorAll('#line .btn')].filter(e => e.getClientRects().length).map(e => [e.innerText.trim(), Math.round(e.getBoundingClientRect().right)]));
  say(cut.length >= 5 && cut.every(x => x[1] <= 402 - 6), 'buttons ' + JSON.stringify(cut));
  // 3 the words on the wood and on the free spaces can be read (4.5:1)
  await open('pp-board'); const low = await p.evaluate(() => { const rgb = s => s.match(/[\d.]+/g).map(Number), lum = c => { const f = v => (v /= 255) <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
    const bg = e => { const st = []; for (; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c[3] === undefined) c[3] = 1; if (c[3] > 0) st.push(c); if (c[3] === 1) break; } let o = [255, 255, 255]; st.reverse().forEach(c => o = o.map((v, k) => v * (1 - c[3]) + c[k] * c[3])); return o; };
    return ['#fdr .sill b', '#goals .gh b', '#mat .sp:not(.first) em', '#mat .sp:not(.first)'].map(s => { const e = document.querySelector(s); if (!e) return [s, 99]; const k = rgb(getComputedStyle(e).color), a = k[3] === undefined ? 1 : k[3], B = bg(e), F = [0, 1, 2].map(i => k[i] * a + B[i] * (1 - a)), L = [lum(F), lum(B)].sort((x, y) => y - x); return [s, +((L[0] + .05) / (L[1] + .05)).toFixed(2)]; }); });
  say(low.every(x => x[1] >= 4.5), 'contrast ' + JSON.stringify(low));
  // 4 the first game's note lies on no row button (they are lit)
  await p.goto(base); await p.locator('[data-t="tutor"], .btn.big.primary').first().tap(); await p.locator('[data-fg="go"]').tap(); await p.locator('[data-a="aimgo"]').tap(); await p.waitForSelector('.tip'); await p.waitForTimeout(300);
  const on = await p.evaluate(() => { const a = document.querySelector('.tip').getBoundingClientRect(); return [...document.querySelectorAll('#mat .mhd')].filter(e => { const q = e.getBoundingClientRect(); return a.left < q.right && a.right > q.left && a.top < q.bottom && a.bottom > q.top; }).map(e => e.innerText.trim()); });
  say(!on.length, 'note over row buttons: ' + JSON.stringify(on));
  await b.close(); process.exit(bad ? 1 : 0);
})();
