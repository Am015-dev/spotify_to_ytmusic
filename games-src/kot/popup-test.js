// Every popup of the game at the owner's four sizes, with real state: each button wholly on screen and in its box, nothing over it, no text cut.
// Questions are recorded from real engine games (all extras, every seat answering at random).  python3 build.py && node popup-test.js [picture dir] [only=regex]
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = process.argv[2] || '', ONLY = new RegExp((process.argv[3] || '').replace(/^only=/, ''), 'i');
let URL_;   // the built page, served with the game's own pictures (they change how tall a popup is)
const SIZES = [[402, 724], [402, 670], [375, 553], [1366, 768]];

// ---- in the page: play fast games and keep the longest example of every question
const collect = games => {
  const keep = { render, refresh, schedule, save, snd, rnd: Math.random, st: window.setTimeout };
  render = refresh = schedule = save = snd = () => {};
  window.setTimeout = f => 0;
  let s = 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const Q = {}, pick = L => L[Math.floor(Math.random() * L.length)];
  for (let g = 0; g < games; g++) {
    UI.n = 2 + g % 5; UI.xp = ['base', 'trial', 'exp'][g % 3]; UI.evo = true; EXPS.forEach(x => { if (x.k !== 'evo') UI.ex[x.k] = x.k === 'draft' ? g % 7 === 0 : Math.random() < .6 });
    try {
      newGame('solo'); G.pl.forEach(p => { p.human = true });
      G.pl.forEach(p => { for (let k = 0; k < 3; k++) { const c = G.deck.pop(); if (c && CARDS[base(c)].t === 'K') p.cards.push(c) } });
      for (let i = 0; i < 1500 && !G.winner; i++) {
        const c = UI.choice;
        if (c) {
          const size = c.text.length + c.options.reduce((a, o) => a + String(o.l).length + String(o.d || '').length + 20, 0);
          const t = c.title.replace(/\d+/g, '#') + (c.options.length > 3 ? ' (long list)' : '');
          if (!Q[t] || Q[t].size < size) { UI.choice = null; Q[t] = { size, g: JSON.stringify(G), c: JSON.stringify(c, (k, v) => typeof v === 'function' ? undefined : v) } }
          UI.choice = null; c.cb(pick(c.options).k); continue;
        }
        if (G.phase === 'roll') { G.pl.forEach(p => { p.en = Math.min(20, p.en + (i % 3 === 0)) }); if (G.rolls > 0 && Math.random() < .3) doReroll(); else resolve() }
        else if (G.phase === 'buy') { const p = cur(), L = G.market.map((_, k) => k).filter(k => canBuy(p, k)); if (L.length && Math.random() < .8) gameAct({ card: String(pick(L)) }); else gameAct({ act: 'end' }) }
        else if (UI.wait) aiGoOn(1); else break;
        if (!UI.choice) UI.busy = false;
      }
    } catch (e) { (Q.__err = Q.__err || []).push(String(e.message).slice(0, 80)) }
  }
  render = keep.render; refresh = keep.refresh; schedule = keep.schedule; save = keep.save; snd = keep.snd; Math.random = keep.rnd; window.setTimeout = keep.st;
  UI.choice = null; G = null; return Q;
};

// ---- in the page: measure one popup box
const measure = ([sel, scroll]) => {
  const bad = [], vw = innerWidth, vh = innerHeight;
  const shown = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 1 && r.height > 1 && c.visibility !== 'hidden' && c.display !== 'none' };
  const box = sel.split(',').map(s => [...document.querySelectorAll(s)].find(shown)).find(Boolean); if (!box) return ['popup not shown: ' + sel];
  const clips = e => { const L = [{ left: 0, top: 0, right: vw, bottom: vh }]; for (let a = e.parentElement; a; a = a.parentElement) { const c = getComputedStyle(a); if (c.overflowX !== 'visible' || c.overflowY !== 'visible') L.push(a.getBoundingClientRect()); if (c.position === 'fixed') break } return L };
  const inside = (r, R) => r.left >= R.left - 1 && r.top >= R.top - 1 && r.right <= R.right + 1 && r.bottom <= R.bottom + 1;
  const name = e => (e.innerText || e.getAttribute('aria-label') || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 40);
  const B = box.getBoundingClientRect(); if (!inside(B, { left: 0, top: 0, right: vw, bottom: vh })) bad.push(`box off screen ${Math.round(B.top)}..${Math.round(B.bottom)} of ${vh}`);
  const buttons = [...box.querySelectorAll('button,summary,[data-opt]')].filter(shown);
  for (const b of buttons) {
    if (scroll) b.scrollIntoView({ block: 'nearest' });
    const r = b.getBoundingClientRect(), R = box.getBoundingClientRect();
    if (!inside(r, R) || !clips(b).every(c => inside(r, c))) { bad.push(`button cut: "${name(b)}" ${Math.round(r.top)}..${Math.round(r.bottom)}, box ${Math.round(R.top)}..${Math.round(R.bottom)}`); continue }
    const x = r.left + r.width / 2, y = r.top + r.height / 2, ix = Math.min(8, r.width / 4), iy = Math.min(5, r.height / 4);
    const hit = [[x, y], [r.left + ix, y], [r.right - ix, y], [x, r.top + iy], [x, r.bottom - iy]].map(([a, c]) => document.elementFromPoint(a, c)).find(h => !h || !(b === h || b.contains(h)));
    if (hit !== undefined) bad.push(`button under something: "${name(b)}" (${hit && (hit.id || hit.className || hit.tagName)})`);
  }
  // text: nothing clipped by its own box or a parent, nothing outside the screen
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let n; (n = walk.nextNode());) {
    const e = n.parentElement; if (!n.textContent.trim() || !shown(e) || e.closest('details:not([open])>:not(summary),svg,[hidden]')) continue;
    const cs = getComputedStyle(e); if (cs.opacity === '0' || cs.fontSize === '0px') continue;
    if (scroll) e.scrollIntoView({ block: 'nearest' });
    range.selectNodeContents(n); const rs = [...range.getClientRects()].filter(r => r.width > 1); if (!rs.length) continue;
    const own = (cs.overflow !== 'visible' || cs.textOverflow === 'ellipsis' || +cs.webkitLineClamp > 0) && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2);
    const cl = clips(e); const out = rs.find(r => !cl.every(c => inside(r, c))); if (own || out) { bad.push(`text cut: "${n.textContent.trim().slice(0, 40)}"${out ? ` ${Math.round(out.top)}..${Math.round(out.bottom)} x${Math.round(out.left)}..${Math.round(out.right)}` : ' (own box)'}`); break }
  }
  return [...new Set(bad)].slice(0, 5);
};
// the top bar, and the Cards and Log buttons under the board on a phone, seen whole
const bar = () => [...document.querySelectorAll('header.gx-bar button, #bfrace button')].filter(b => b.getClientRects().length).flatMap(b => { const r = b.getBoundingClientRect(); const cut = r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || b.scrollWidth > b.clientWidth + 2; return cut ? [`top bar button cut: ${b.getAttribute('aria-label') || b.innerText} ${Math.round(r.left)}..${Math.round(r.right)} of ${innerWidth}`] : [] });

(async () => {
  URL_ = await require('../scripts/gx-serve.js').url('crown-city-smash', { file: path.join(__dirname, 'kot2.html') });
  const b = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--disable-3d-apis'] });
  const open = async (w, h) => { const phone = w < 700, p = await b.newPage({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone }); p.errs = []; p.on('pageerror', e => p.errs.push(e.message + ' @ ' + String(e.stack).split('\n')[1])); await p.goto(URL_); await p.waitForSelector('.start [data-start="solo"]'); await p.evaluate(() => { ANIM = 0; AIDELAY = 0 }); return p };
  const c = await open(402, 724), Q = await c.evaluate(collect, 120); await c.close();
  const errs = Q.__err; delete Q.__err; const titles = Object.keys(Q);
  console.log(`recorded ${titles.length} questions${errs ? ` (${errs.length} games stopped early: ${errs[0]})` : ''}`);
  const fails = [], seen = new Set();
  await Promise.all(SIZES.map(async ([w, h]) => {
    const p = await open(w, h), size = `${w}x${h}`;
    const check = async (name, sel, scroll) => {
      if (!ONLY.test(name)) return; seen.add(name); await p.waitForTimeout(30);
      if (OUT) await p.screenshot({ path: `${OUT}/${size}-${name.replace(/[^a-z0-9]+/gi, '-')}.png` });
      const bad = [...await p.evaluate(measure, [sel, scroll]), ...await p.evaluate(bar)]; if (bad.length) fails.push(`${size} ${name}: ${bad.join(' | ')}`);
    };
    // a real game first: the story card, then a turn of mine
    await p.click('.start [data-start="solo"]'); await p.waitForSelector('#choice [data-opt], #choice button'); await check('intro', '#choice');
    for (const t of titles) {
      const long = t.endsWith('(long list)');
      await p.evaluate(q => { G = JSON.parse(q.g); UI.info = false; UI.intro = false; UI.busy = false; UI.wait = null; UI.stats = false; const c = JSON.parse(q.c); c.cb = () => {}; UI.choice = c; document.getElementById('brival')?.remove(); render() }, Q[t]);
      await check(t, '#choice', long);
    }
    const fresh = async () => { await p.evaluate(() => localStorage.clear()); await p.goto(URL_); await p.waitForSelector('.start [data-start="solo"]'); await p.evaluate(() => { ANIM = 0; AIDELAY = 0 }) };
    const myTurn = async () => { await fresh(); await p.evaluate(() => { UI.n = 4; UI.xp = 'base'; setExtras(true); freshGame('solo'); UI.intro = false; UI.choice = null; const me = G.pl.findIndex(q => q.human); G.active = me; G.phase = 'buy'; G.step = 4; UI.busy = false; G.pl[me].en = 20; render() }); await p.waitForTimeout(250) };
    await myTurn();
    const tap = async s => { const l = p.locator(s).first(); if (await l.isVisible().catch(() => false)) { await l.click({ timeout: 3000 }).catch(() => fails.push(`${size} cannot tap ${s}`)); await p.waitForTimeout(350); return true } return false };
    if (await tap('#pshop [data-shop]')) await check('buy card', '#obcard .obbig'); else fails.push(size + ' no card for sale to tap');
    await tap('#obcard .obx');
    await p.evaluate(() => { G.pl.forEach(q => q.en = 0); cur().en = 0; render() });
    if (await tap('#pshop [data-shop]')) await check('buy card, too dear', '#obcard .obbig');
    await myTurn();
    if (await tap('#curse summary')) await check('curse', '#curse');
    // the rival's note: it must not lie over a question, and a new game clears it
    if (w < 700) { await p.evaluate(() => { const q = G.pl.find(x => !x.human); bfRivalNote(q, { vp: q.vp - 1, en: q.en - 2, hp: G.pl.map(r => r.hp), city: -1, cards: q.cards.slice() }) });
    await check('rival note', '#brival');
    await p.evaluate(() => document.getElementById('brival').insertAdjacentHTML('beforeend', '<span>OLDNOTE</span>'));
    await p.evaluate(() => { freshGame('solo') }); await p.waitForTimeout(150);
    if (await p.evaluate(() => /OLDNOTE/.test(document.getElementById('brival')?.textContent))) fails.push(size + ' the old game\'s rival note stays in the new game'); }
    for (const d of ['dr-log', 'dr-menu', 'dr-market', 'dr-rules']) {
      await myTurn(); const s = `[data-gx="${d}"]`;
      if (await tap(`header.gx-bar ${s}`) || await tap(`#bfrace ${s}`) || (await tap('header.gx-bar [data-gx="dr-menu"]') && await tap(`.gx-drawer.on ${s}`))) await check(d, '.gxr, #pcx, .gx-drawer.on', true); else fails.push(`${size} no way to open ${d}`);
    }
    if (w < 700) { await myTurn(); if (await tap('.pchip[data-pm="1"]')) await check('monster info', '#pcx, .gx-drawer.on', true); else fails.push(size + ' no monster to tap'); }
    await myTurn(); await p.evaluate(() => { G.winner = 'P1'; G.winText = 'Last standing: the only monster left takes the crown!'; G.phase = 'over'; UI.stats = true; render() }); await p.waitForTimeout(300);
    await check('end', '#modal .dlg, #modal>div', true);
    await fresh();
    if (await tap('.start [data-gxt-open]')) {
      await p.waitForSelector('#fgend .fgcard'); await check('first game, opening card', '#fgend .fgcard');
      await p.evaluate(() => { G.first.open = false; G.first.hold = true; render() }); await p.waitForTimeout(150); await check('first game, stage card', '#fgend .fgcard');
    }
    if (p.errs.length) fails.push(`${size} page errors: ${p.errs.slice(0, 2).join(' | ')}`);
    await p.close();
  }));
  await b.close(); fails.sort(); console.log(fails.join('\n'));
  console.log(fails.length ? `POPUPS FAILED ${fails.length}` : `POPUPS PASS: ${seen.size} popups at ${SIZES.length} sizes`); process.exit(fails.length ? 1 : 0);
})();
