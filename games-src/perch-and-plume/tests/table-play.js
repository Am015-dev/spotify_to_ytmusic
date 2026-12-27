// A whole game by real taps on the real things (no engine calls), to the result page; what to do is the computer's own choice, how is a finger.
// BOX=x1,x2 in front puts those boxes into the game (touched on the setup page, any player number).
//   node tests/table-play.js [pc|ph|sm|xs|fh] [first|full|three|solo|hot|stop1..stop15] [outdir for pictures] [speed, 1 = real, default 12]
// After every step: no page error, nothing dead, nothing over the thing I touch, my mat / hand / line / things stay where they are, the hand keeps its order.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const SZ = { pc: [2048, 1146, false], ph: [402, 724, true], sm: [1366, 768, false], xs: [375, 667, true], fh: [1920, 1080, false], po: [2048, 1085, false], la: [724, 402, true] };
const size = process.argv[2] || 'pc', what = process.argv[3] || 'first', out = process.argv[4], speed = +(process.argv[5] || 12), [w, h, touch] = SZ[size];
const LIMIT = +(process.env.LIMIT || 95) * 1000, bad = {}, note = (k, m) => { (bad[k] = bad[k] || []).push(m); };
(async () => {
  const t0 = Date.now(), b = await chromium.launch(require('fs').existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage();
  p.on('pageerror', e => note('page error', e.message + ' ' + (e.stack || '').split('\n')[1]));
  if (process.env.LOG) { p.on('console', m => { if (m.text().startsWith('~')) console.log(m.text().slice(1)); }); await p.addInitScript(() => addEventListener('DOMContentLoaded', () => { const t0 = Date.now(), was = {}; setInterval(() => { [['line', '#line .lt'], ['RIVAL', '#rvline'], ['  note', '.tip span'], ['  bird', '.pwb']].forEach(([k, s]) => { const e = document.querySelector(s), t = e ? e.textContent : ''; if (t && t !== was[k] && window.G) console.log('~' + ((Date.now() - t0) / 1000).toFixed(1).padStart(6) + ' ' + k + ': ' + t); was[k] = t; }); }, 60); })); }
  await p.addInitScript(k => { addEventListener('DOMContentLoaded', () => { const o = window.aMs; if (o) window.aMs = ms => o(ms) / k; }); }, speed);
  await p.goto('file://' + path.join(__dirname, '..', 'perch-and-plume.html')); await p.waitForTimeout(400);
  const shots = {}, shot = async k => { if (!out || shots[k]) return; shots[k] = 1; fs.mkdirSync(out, { recursive: true }); await p.screenshot({ path: `${out}/${size}-${what}-${k}.png` }); };
  let taps = 0;
  const tap = async s => {   // a finger: the middle of what is really visible of it
    const e = p.locator(s).first(); taps++;
    await e.evaluate(x => { if (x.closest('#hand,.lb,#setup,#result,#pick')) x.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, null, { timeout: 1500 }).catch(() => { });
    const hit = await e.evaluate(x => { const r = x.getBoundingClientRect(), X = r.left + r.width / 2, Y = r.top + r.height / 2, t = document.elementFromPoint(X, Y); return { x: X, y: Y, ok: !!t && (x.contains(t) || t.contains(x)), by: t ? t.tagName + '.' + t.className : 'nothing', w: Math.round(r.width), h: Math.round(r.height) }; }, null, { timeout: 1500 }).catch(() => null);
    if (!hit) { note('missing', s); return false; } if (!hit.ok) note('covered', s + ' by ' + hit.by);
    if (touch && Math.min(hit.w, hit.h) < 32) note('small target', s + ' ' + hit.w + 'x' + hit.h);
    touch ? await p.touchscreen.tap(hit.x, hit.y) : await p.mouse.click(hit.x, hit.y); return true;
  };
  const read = async k => { await p.waitForSelector('.gxs-go', { timeout: 6000 }).catch(() => note('no story', k)); for (let i = 0; i < 40 && await p.$('.gxs-go'); i++) { await p.waitForTimeout(60); if (i === 1) await shot('stage-' + k); await tap('.gxs-go'); await p.waitForTimeout(60); } if (await p.$('.gxs-go')) note('stage does not end', k); await p.waitForTimeout(150); };
  await shot('title');
  if (what === 'first') { await tap('[data-t="first"]'); await p.waitForTimeout(350); await shot('fg-open1'); await tap('#fgcard [data-fg="go"]'); await p.waitForTimeout(150); await shot('aim'); await tap('[data-a="aimgo"]'); }
  else if (/^stop/.test(what)) {   // stop7: the journey from the map to the result card; every tap a finger, the stage read to its end
    const n = +what.slice(4); await p.evaluate(n => { const ch = {}; CAMPAIGN.chapters.slice(0, n - 1).forEach(q => { ch[q.id] = { beaten: true, stars: 2, tries: 1, losses: 0 }; }); localStorage.setItem('gns-campaign-perch-and-plume', JSON.stringify({ v: 1, road: 1, level: 'easy', ch, unlocked: [], last: null })); GXC.load(); }, n);
    await tap('[data-t="story"]'); await p.waitForTimeout(500); await shot('map'); await tap('.gxj-call .gxj-go'); await p.waitForTimeout(400); await shot('card'); await tap('.gxj-row .gxj-go'); await read('before');
  }
  else { await tap('[data-t="quick"]'); await p.waitForTimeout(150); if (process.env.BOX !== 'def') await tap('[data-all="0"]'); if (/x3/.test(process.env.BOX || '')) await tap('[data-box="x3"]'); if (what !== 'full') await tap(`[data-n="${{ solo: 1, three: 3, six: 6, seven: 7 }[what] || 2}"]`); if (what === 'hot') await tap('[data-k="1:human"]'); for (const x of (process.env.BOX || '').split(',').filter(x => x && x !== 'x3' && x !== 'def')) await tap(`[data-box="${x}"]`); await shot('setup'); await tap('[data-go]'); await p.waitForTimeout(250); await shot('keep'); }
  let base = null, order = null, view = null, stuck = 0, last = '', done = false;
  while (Date.now() - t0 < LIMIT) {
    const st = await p.evaluate(() => {
      const vis = s => { const e = document.querySelector(s); return !!e && !e.hidden && e.getBoundingClientRect().width > 0; }, R = s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(); };
      const fg = document.getElementById('fgcard'); if (fg) return { k: 'card', id: fg.dataset.card, say: fg.innerText.replace(/\n+/g, ' | '), bar: document.getElementById('rnd').textContent };
      if (vis('#result')) return { k: 'result' }; if (vis('#pass')) return { k: 'tap', s: '#passgo' }; if (vis('#setup') && document.getElementById('keepgo')) return { k: 'tap', s: '#keepgo', n: 'keepgo' };
      if (!G || G.phase !== 'play') return { k: 'wait' };
      const o = { box: ['#mat', '#line', '#hand', '#mine', '#rvl', '#shop', '#fdr'].map(s => s + ' ' + R(s)).join(' '), hand: UI.V ? null : (UI.ord[UI.view] || []).slice(), view: UI.view, page: document.documentElement.scrollWidth > innerWidth || scrollY > 0, busy: UI.busy, sig: JSON.stringify([G.q, UI.sel, UI.gsDie, G.pl[UI.view], G.feeder]), need: UI.need, rv: UI.rvOn, cube: !!UI.cube, turn: G.turn, round: G.round };
      const cut = [...document.querySelectorAll('.lt,#rvline')].filter(e => e.scrollHeight > e.clientHeight + 2 && e.clientHeight > 0 || e.getBoundingClientRect().bottom > e.parentElement.getBoundingClientRect().bottom + 1).map(e => e.textContent)[0]; if (cut) o.cut = cut; const L = document.querySelector('#line').getBoundingClientRect(); [...document.querySelectorAll('#line .btn')].forEach(e => { if (e.offsetHeight && e.getBoundingClientRect().bottom > L.bottom) o.cut = 'button ' + e.textContent + ' under: ' + document.querySelector('.lt').textContent; });
      if (!myTurn()) return Object.assign(o, { k: 'wait' });
      const m = UI.plan && UI.planFor === G.turn + JSON.stringify([G.q, G.pl[UI.view], G.feeder, G.tray]) ? UI.plan : PPAI.choose(G, UI.view, 'normal'); UI.plan = m; UI.planFor = G.turn + JSON.stringify([G.q, G.pl[UI.view], G.feeder, G.tray]);
      const J = x => `[data-m='${JSON.stringify(x)}']`, x = UI.sel, S = (s, n) => Object.assign(o, { k: 'tap', s, n });
      if (UI.gsDie != null) return S(`#line ${J({ t: 'die', i: UI.gsDie, f: m.f || 'grub' })}`, 'either');
      if (m.t === 'act') { const r = ACTS.indexOf(m.a); return x && x.k === 'row' && x.h === r ? S('#line [data-a="go"]', 'row' + r) : S(`#mat .mhd[data-h="${r}"]`, 'idle'); }
      if (m.t === 'play' && m.over != null) { const id = G.pl[UI.view].hand[m.i]; if (!x || x.id !== id) return S(`#hand .bird[data-id="${id}"]`, 'idle'); if (x.h !== m.h || x.over !== m.over) return S(`#mat .pc[data-h="${m.h}"][data-c="${m.over}"]`, 'card'); return S('#line [data-a="go"]', 'cardover'); }
      if (m.t === 'spare') return S('#line ' + J(m), 'spare');
      if (m.t === 'mark') { const w = document.querySelector('#mapbig').hidden ? '#goals' : '#mapbig'; return S(m.i < 0 ? (w === '#goals' ? '#line ' : '#mapbig ') + J(m) : `${w} .ms[data-i="${m.i}"]`, 'mark'); }
      if (m.t === 'step') return S(document.querySelector('#humbig').hidden ? '#line ' + J(m) : `#humbig .tl[data-k="${m.g}"]`, 'step');
      if (m.t === 'hum') { const w = document.querySelector('#humbig').hidden ? '' : '#humbig '; return humRow() !== m.h ? S(`#line [data-a="humrow"][data-h="${m.h}"]`, 'humrow') : S(`#humbig .gdn>[data-g="${m.g}"]`, 'hum-' + m.a); }
      if (m.t === 'x') { const q = G.q.d.opts[m.n], n = 'x-' + (G.q.d.id || 'x') + '-' + (q.no ? 'no' : Object.keys(q).join(''));
        if (q.d != null) return S(`[data-a="die"][data-legal][data-p="${[0, 1, 2, 3, 4].find(i => UI.dice[i] && dieAt(i) === q.d)}"]`, n);
        if (q.h != null && q.c != null) return S(`#mat .pc[data-h="${q.h}"][data-c="${q.c}"]`, n); if (q.id && q.y != null) return S(`[data-a="tray"][data-legal][data-i="${q.y}"]`, n); if (q.i != null) return S(`#hand .bird[data-id="${q.id}"]`, n);
        const s = q.id || q.b ? '#pick ' + J(m) : '#line ' + J(m); return S(document.querySelector(s) ? s : [...document.querySelectorAll('#line .mv,#line button')].some(Boolean) ? '#line button' : s, n); }
      if (m.t === 'play') { const id = G.pl[UI.view].hand[m.i]; if (!x || x.id !== id) return S(`#hand .bird[data-id="${id}"]`, 'idle'); if (x.h !== m.h) return S(`#mat .cell[data-h="${m.h}"][data-c="${G.pl[UI.view].board[m.h].length}"]>*`, 'card'); return S('#line [data-a="go"]', 'cardgo'); }
      if (m.t === 'die') return S(`[data-a="die"][data-legal][data-p="${[0, 1, 2, 3, 4].find(i => UI.dice[i] && dieAt(i) === m.i)}"]`, 'die');
      if (m.t === 'tray') return S(`[data-a="tray"][data-legal][data-i="${m.i}"]`, 'draw'); if (m.t === 'deck') return S('[data-a="deck"][data-legal]', 'draw');
      if (m.t === 'egg' || m.t === 'trade' || (m.t === 'bonus' && m.h != null)) return S(`#mat .pc[data-h="${m.h}"][data-c="${m.c}"]`, m.t);
      if (m.t === 'tuck' || m.t === 'toss' || (m.t === 'bonus' && m.i != null)) return S(`#hand .bird[data-id="${G.pl[UI.view].hand[m.i]}"]`, m.t);
      if (m.t === 'move') return S(`#mat .cell[data-h="${m.h}"][data-c="${G.pl[UI.view].board[m.h].length}"]>*`, 'move'); if (m.t === 'copy') return S(`#mat .pc[data-h="${G.q.d.h}"][data-c="${G.q.d.opts[m.i].c}"]`, 'copy');
      if (m.t === 'pick' || m.t === 'pickb') return S(`#pick ${J(m)}`, m.t);
      return S(`#line ${J(m)}`, m.t);
    });
    if (st.k === 'card') { await shot('fg-' + st.id); console.log('  card ' + st.id + ' [' + st.bar + '] ' + st.say); await tap('#fgcard [data-fg="go"]'); await p.waitForTimeout(150); continue; }
    if (st.k === 'result') { await p.waitForTimeout(300); await shot('result'); done = true; if (/^stop/.test(what)) { const won = await p.evaluate(() => campIsWon(G, UI.camp)); await tap('#again'); await read('after'); await p.waitForSelector('.gxj-card', { timeout: 6000 }).catch(() => note('no result card', what)); await p.waitForTimeout(300); await shot('done'); const t = await p.textContent('.gxj-card').catch(() => ''); if (!(won ? /Stop \d+ done/ : /Not this time/).test(t)) note('result card', t.slice(0, 80)); console.log(what + (won ? ' won' : ' lost')); } break; }
    if (st.page) note('page scrolls', 'yes'); if (st.cut) note('line cut', st.cut);
    if (st.box) { if (base && base !== st.box) note('moved', base + '  ->  ' + st.box); base = st.box; }
    if (st.hand) { if (order && view === st.view) { const kept = order.filter(x => st.hand.includes(x)); if (kept.join() !== st.hand.slice(0, kept.length).join()) note('hand order', order + ' -> ' + st.hand); } order = st.hand; view = st.view; }
    if (st.k === 'wait') { if (st.need === 'goals') await shot('roundend' + st.round); else if (st.rv) await shot('rival'); else if (st.busy && st.cube) await shot('walk'); await p.waitForTimeout(speed > 4 ? 25 : 90); if (++stuck > (speed > 4 ? 900 : 700)) { note('stuck', JSON.stringify(st)); break; } continue; }
    const key = st.s + st.turn + st.sig; stuck = key === last ? stuck + 1 : 0; last = key; if (stuck > 8) { note('stuck at', st.s + ' ' + await p.evaluate(() => JSON.stringify({ q: G.q, sel: UI.sel, gs: UI.gsDie, plan: UI.plan, feeder: G.feeder, dice: UI.dice, eggs: G.pl[UI.view].board.map(r => r.map(x => x.eggs + '/' + PP.B[x.id].e)), says: [...document.querySelectorAll('.nopefx')].map(e => e.textContent), pop: !document.querySelector('#pop').hidden, dragged: UI.dragged, qT: Date.now() - UI.qT }))); await shot('stuck'); break; }
    if (st.n) await shot('q-' + st.n); await tap(st.s); await p.waitForTimeout(speed > 4 ? 35 : 120);
  }
  if (!done) note('not finished', 'after ' + Math.round((Date.now() - t0) / 1000) + ' s, turn ' + last.slice(0, 60));
  const end = await p.evaluate(() => G && G.final ? G.final.map(s => s.total).join(' : ') + ', turns ' + G.turn : 'no result').catch(() => '?'); await b.close();
  const ks = Object.keys(bad); console.log((ks.length ? 'FAIL ' : 'PASS ') + `table-play ${size} ${what}: ${end}, ${taps} taps, ${Math.round((Date.now() - t0) / 1000)} s`); ks.forEach(k => console.log('  ' + k + ' x' + bad[k].length + ': ' + bad[k][0]));
  process.exit(ks.length ? 1 : 0);
})();
