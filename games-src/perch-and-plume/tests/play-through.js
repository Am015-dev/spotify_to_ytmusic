// A whole game on the real screen: a sensible player decides, every step is a real click or tap on the thing itself, checked to be uncovered.
//   node tests/play-through.js <url> <WxH> [vs|solo|three|stop1|first] [shots dir]      ends with the result page; counts dead clicks and covered things
const { chromium } = require('playwright');
const [URL, SIZE = '2048x1146', WHAT = 'vs', DIR] = process.argv.slice(2), [W, H] = SIZE.split('x').map(Number), PH = W < 700, tag = SIZE + '-' + WHAT;
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: PH, isMobile: PH }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('gns-prefs', JSON.stringify({ anim: 'fast', ai: 'fast' })); localStorage.setItem('gxh-perch-and-plume', '{"on":false,"seen":{}}'); } catch (e) { } });
  await p.goto(URL); await p.waitForFunction(() => typeof startGame === 'function'); await p.waitForTimeout(500);
  let covered = 0, dead = 0, steps = 0, shot = 0; const note = [];
  const hit = async (sel, why) => {   // scroll it into view, check what lies on top of its middle, then a real click
    const q = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const see = () => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }; let [x, y] = see(); let t = document.elementFromPoint(x, y); if (!t || !(e.contains(t) || t.contains(e))) { e.scrollIntoView({ block: 'nearest', inline: 'center' }); [x, y] = see(); t = document.elementFromPoint(x, y); } return { x, y, ok: !!t && (e.contains(t) || t.contains(e)), by: t && (t.id || t.className) }; }, sel);
    if (!q) return false; if (!q.ok && sel !== '.rvsum') { covered++;   // the rival's summary lets taps through on purpose: any tap goes on
      note.push('covered ' + why + ' by ' + q.by); if (DIR) await p.screenshot({ path: DIR + '/' + tag + '-covered-' + covered + '.png' }); } if (PH) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y); steps++; return true;
  };
  const btn = async t => hit((await p.evaluate(t => { document.querySelectorAll('[data-pt]').forEach(e => e.removeAttribute('data-pt')); const e = [...document.querySelectorAll('button')].find(x => x.offsetParent && x.textContent.trim().startsWith(t)); if (e) e.setAttribute('data-pt', 1); return '[data-pt]'; }, t)), t);
  if (WHAT === 'stop1') { await btn('Story'); await p.waitForSelector('.gxj-call'); await hit('.gxj-call .gxj-go', 'map Play'); await p.waitForTimeout(400); await hit('.gxj-row .gxj-go', 'card Play'); }
  else if (WHAT === 'first') await btn('New here');
  else { await p.evaluate(() => { localStorage.setItem('pp-played', '1'); }); await p.reload(); await p.waitForTimeout(700); await btn('Play: the full game'); await p.waitForTimeout(400); if (await p.$('[data-go]')) { if (WHAT === 'solo') await hit('[data-n="1"]', 'solo'); if (WHAT === 'three') await hit('[data-n="3"]', 'three'); await hit('[data-go]', 'start'); } }
  const T0 = Date.now(); let last = '', same = 0;
  while (Date.now() - T0 < 540000) {
    const st = await p.evaluate(() => {
      const vis = s => { const e = document.querySelector(s); return !!e && !e.hidden && !!e.getClientRects().length; };
      if (vis('#result')) return { k: 'over' }; if (vis('#pop [data-a="popx"]')) return { k: 'sel', s: '#pop [data-a="popx"]' }; if (vis('.rvsum')) return { k: 'sel', s: '.rvsum' }; if (vis('#keepgo')) return { k: 'sel', s: '#keepgo' };
      if (!G || !myTurn()) return { k: 'wait' };
      const key = JSON.stringify([G.turn, G.q && [G.q.h, G.q.d], UI.sel, !!UI.pend, UI.gsDie, G.pl.map(q => [q.hand.length, q.cubes, PP.eggsOn(q), PP.foodN(q)]), UI.pickBird]);
      if (UI.pend) return { k: 'sel', s: '#acts [data-a="playgo"]', key };
      if (UI.gsDie != null) return { k: 'sel', s: '#acts [data-a="mv"]', key };
      if (UI.sel != null) return { k: 'sel', s: '#mat .slot[data-legal]', key };
      const m = PPAI.choose(G, UI.view, 'normal'); if (!m) return { k: 'wait' };
      document.querySelectorAll('[data-pt]').forEach(e => e.removeAttribute('data-pt'));
      let e = null;
      if (m.t === 'act') e = document.querySelector('.ract[data-h="' + { food: 0, eggs: 1, cards: 2 }[m.a] + '"]');
      else if (m.t === 'play') { if (!G.q && !UI.pickBird && innerWidth < 1000) return { k: 'sel', s: '.a4-play', key }; e = document.querySelector('#hand .bc[data-i="' + m.i + '"]'); }
      else if (/^(die|egg|trade|tray|deck|tuck|toss)$/.test(m.t)) e = moveTarget(m);
      else if (m.t === 'bonus' && m.yes && m.i != null) e = document.querySelector('#hand .bc[data-i="' + m.i + '"]');
      else if (m.t === 'bonus' && m.yes && m.h != null) e = document.querySelector('.bc[data-a="bird"][data-h="' + m.h + '"][data-c="' + m.c + '"]');
      if (!e) e = [...document.querySelectorAll('#acts [data-a="mv"]')].find(x => { const q = JSON.parse(x.dataset.m); return q.t === m.t && ['yes', 'f', 'i', 's', 'h'].every(k => m[k] == null || q[k] === m[k]); }) || document.querySelector('#acts [data-a="mv"]');
      if (!e) return { k: 'none', q: G.q && G.q.h, m }; e.setAttribute('data-pt', 1); return { k: 'sel', s: '[data-pt]', key, what: m.t };
    });
    if (st.k === 'over') break; if (st.k === 'wait') { await p.waitForTimeout(120); continue; } if (st.k === 'none') { note.push('nothing to click for ' + JSON.stringify(st)); break; }
    if (st.key && st.key === last) { if (++same > 2) { dead++; if (same === 3) note.push('dead ' + st.s + ' ' + st.key.slice(0, 120)); if (same > 14) break; } } else same = 0; last = st.key || '';
    await hit(st.s, st.what || st.s); await p.waitForTimeout(st.key ? 260 : 350);
    if (DIR && steps % 22 === 11) await p.screenshot({ path: DIR + '/' + tag + '-' + String(++shot).padStart(2, '0') + '.jpg', type: 'jpeg', quality: 72 });
  }
  await p.waitForTimeout(1500); const r = await p.evaluate(() => ({ over: G.phase === 'over' && !document.querySelector('#result').hidden, sc: G.final && G.final.map(f => f.total), bad: PP.checkInvariants(G) }));
  if (DIR) await p.screenshot({ path: DIR + '/' + tag + '-end.jpg', type: 'jpeg', quality: 72 });
  const ok = r.over && !errs.length && !dead && !covered && !r.bad.length;
  console.log((ok ? 'PASS' : 'FAIL') + ' play-through ' + tag + ': ' + (r.over ? 'result page, ' + r.sc : 'NOT finished') + ', ' + steps + ' clicks, dead ' + dead + ', covered ' + covered + ', errors ' + errs.length, [...new Set(note)].slice(0, 5).join(' | '), errs.slice(0, 2).join(' | ')); await b.close(); process.exit(ok ? 0 : 1);
})();
