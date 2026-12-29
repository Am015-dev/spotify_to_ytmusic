// HUNT (29 Dec): a curious player at machine speed. After every tap the screen is checked by numbers.
// node qa/hunt.cjs [url]   (default: the built test page games/test/redline-near). Exit 1 on any fault. MIN=minutes each part (default 0.4, without the 3D laptop), ONLY=part, SHOTS=dir (one picture per kind of fault).
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const URL0 = process.argv[2] || 'file://' + path.join(__dirname, '..', '..', '..', 'games', 'test', 'redline-near', 'index.html');
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const PHONE = (w, h) => ({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, userAgent: IPHONE, deviceScaleFactor: 1 });
const faults = new Map();
const fault = (part, key, text) => { const k = key.replace(/\d+/g, '#'); const f = faults.get(k); if (f) f.n++; else faults.set(k, { n: 1, part, text }); return !f; };

/* runs in the page: what is wrong with the picture as it stands */
function audit() {
  const out = [], W = innerWidth, H = innerHeight, st = document.createElement('style'); st.textContent = '*,*::before,*::after{pointer-events:auto!important}'; document.head.appendChild(st);
  const name = e => e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : '') + (e.parentElement && e.parentElement.id ? ' in #' + e.parentElement.id : '');
  const shown = e => { if (e.checkVisibility && !e.checkVisibility()) return false; for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05 || x.hidden || x.inert) return false; } return true; };
  const top = [...document.querySelectorAll('#gxr,.gxr,.gxst-pick,#bx,.bx,#gxj,.gxc,[role=dialog],#modal:not([hidden])')].filter(e => shown(e) && e.getBoundingClientRect().height > 40).pop() || null;
  const scrolls = e => { for (let x = e.parentElement; x; x = x.parentElement) { const s = getComputedStyle(x); if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (x.scrollHeight > x.clientHeight + 2 || x.scrollWidth > x.clientWidth + 2)) return x; } return null; };
  const inside = (e, r) => { const sc = scrolls(e); if (!sc) return true; const b = sc.getBoundingClientRect(), y = r.top + r.height / 2, x = r.left + r.width / 2; return y > b.top + 4 && y < b.bottom - 4 && x > b.left + 4 && x < b.right - 4; };
  const at = (x, y) => document.elementsFromPoint(x, y).find(h => { if (h.closest('.flyc,.knob')) return false; if (h.matches('#line,#hands,#acts,#tags,.gx-bar') && getComputedStyle(h).backgroundColor === 'rgba(0, 0, 0, 0)') return false; for (let x = h; x && x !== document.documentElement; x = x.parentElement) if (+getComputedStyle(x).opacity < .05) return false; return true; });
  const kin = (a, b) => a === b || a.contains(b) || b.contains(a);
  /* texts: inside the screen, not cut, nothing lying on them */
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), texts = [];
  for (let n; (n = walk.nextNode());) {
    const e = n.parentElement, t = n.textContent.trim(); if (!t || !e || /^(SCRIPT|STYLE|TITLE)$/.test(e.tagName) || e.closest('.gate,.engine,.pile') || e.closest('#fresh,.sr,[aria-hidden=true] .flyc') || !shown(e)) continue;
    const g = document.createRange(); g.selectNodeContents(n); const rs = [...g.getClientRects()].filter(r => r.width > 2 && r.height > 5); if (!rs.length) continue; const r = rs[0];
    if (top && !top.contains(e)) continue; if (!inside(e, r)) continue;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (e.closest('#map') && !e.closest('.sign')) continue;   /* paint on the road */
    if (e.closest('#map') && (r.left < 0 || r.right > W || r.top < 0 || r.bottom > H)) continue;   /* a mark on the road, outside the view: the road is larger than the screen */
    if (cx < 0 || cx > W || cy < 0 || cy > H) { if (!scrolls(e)) out.push(['off', 'text off the screen: "' + t.slice(0, 30) + '" ' + name(e)]); continue; }
    if (!scrolls(e) && (r.left < -2 || r.right > W + 2 || r.top < -2 || r.bottom > H + 2)) out.push(['edge', 'text cut by the screen edge: "' + t.slice(0, 30) + '" ' + name(e)]);
    const hit = at(cx, cy);
    if (hit && !kin(hit, e) && !e.closest('svg') && !(scrolls(e) && getComputedStyle(hit.closest('button,.col') || hit).position === 'sticky'))   /* text that scrolls under the sheet's own button */ out.push(['covered', 'text "' + t.slice(0, 24) + '" (' + name(e) + ') lies under ' + name(hit)]);
    const cs = getComputedStyle(e); if (/hidden|clip/.test(cs.overflow + cs.overflowX) && e.scrollWidth > e.clientWidth + 2) out.push(['clip', 'text cut off: "' + t.slice(0, 30) + '" ' + name(e) + ' ' + e.scrollWidth + '>' + e.clientWidth]);
    texts.push({ e, t, r });
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) { const a = texts[i], b = texts[j]; if (a.e === b.e) continue; const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top); if (w > 4 && h > Math.min(a.r.height, b.r.height) * .35) out.push(['overlap', 'texts on each other: "' + a.t.slice(0, 18) + '" (' + name(a.e) + ') and "' + b.t.slice(0, 18) + '" (' + name(b.e) + ')']); }
  /* pictures: every icon has something in it */
  document.querySelectorAll('img').forEach(i => { if (shown(i) && i.complete && !i.naturalWidth) out.push(['img', 'picture missing: ' + i.getAttribute('src').slice(0, 60)]); });
  document.querySelectorAll('.por,.rfc:not(:empty),.pic,svg.ico').forEach(e => { if (shown(e) && !e.children.length && !e.textContent.trim() && getComputedStyle(e).backgroundImage === 'none') out.push(['icon', 'empty picture: ' + name(e)]); });
  st.remove();
  /* buttons: reachable and large enough */
  document.querySelectorAll('button,[role=button],summary').forEach(b => {
    if (!shown(b) || top && !top.contains(b)) return; const r = b.getBoundingClientRect(); if (!r.width || !r.height || !inside(b, r)) return; const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (cx < 0 || cx > W || cy < 0 || cy > H) { if (!scrolls(b)) out.push(['boff', 'button off the screen: ' + name(b) + ' ' + b.textContent.trim().slice(0, 20)]); return; }
    const hit = document.elementFromPoint(cx, cy); if (hit && !kin(hit, b) && !b.disabled && !b.matches('.gb.on') && !hit.closest('.knob,.flyc')) out.push(['bcov', 'button ' + name(b) + ' "' + b.textContent.trim().slice(0, 20) + '" is covered by ' + name(hit)]);
    if (!b.disabled && Math.min(r.width, r.height) < 24) out.push(['small', 'button too small to touch: ' + name(b) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)]);
  });
  /* the race: what the table shows is what is true; no two cars in one spot; I see my car */
  if (window.G && typeof UI !== 'undefined' && !document.querySelector('#game').hidden && document.querySelector('#title').hidden && document.querySelector('#modal').hidden && !UI.busy && !top && G.phase === 'plan') {
    const N = T(G).N, on = G.cars.filter(c => UI.vis[c.i] && !UI.vis[c.i].gone && !c.legend);
    on.forEach(c => { if (Math.abs(UI.vis[c.i].p - c.pos) > .01) out.push(['shown', 'car shown on ' + UI.vis[c.i].p + ' but is on ' + c.pos]); });
    for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) { const a = UI.vis[on[i].i], b = UI.vis[on[j].i]; if (Math.round(a.p) % N === Math.round(b.p) % N && Math.round((a.lane || 0) * 2) === Math.round((b.lane || 0) * 2)) out.push(['twocars', 'two cars in one spot: space ' + Math.round(a.p) + ' lane ' + a.lane]); }
    const me = document.querySelector('#car' + UI.seat);
    if (me && UI.vis[UI.seat] && !UI.vis[UI.seat].gone && !UI.whole && me.style.display !== 'none') {
      const r = me.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, m = document.querySelector('#mapw').getBoundingClientRect();
      if (cx < m.left || cx > m.right || cy < m.top || cy > m.bottom) out.push(['nocar', 'my car is outside the picture at ' + Math.round(cx) + ',' + Math.round(cy)]);
      else document.querySelectorAll('#foot,#race,#tags .tag,#mapB,#againB,.rm,.mini3,.pk3,#mini,#peek').forEach(e => { if (!shown(e)) return; const b = e.getBoundingClientRect(); if (cx > b.left && cx < b.right && cy > b.top && cy < b.bottom) out.push(['oncar', name(e) + ' "' + e.textContent.trim().slice(0, 24) + '" lies on my car']); });
    }
  }
  /* what the words tell me to do can be done */
  if (window.G && typeof UI !== 'undefined' && !top && document.querySelector('#modal').hidden && document.querySelector('#title').hidden && !UI.busy && G.phase === 'plan' && G.cars[UI.seat].human) {
    const c = G.cars[UI.seat], msg = document.querySelector('#msg').textContent, play = c.hand.filter(x => x !== 'H').length, can = gearOpts(c, G).map(o => o.g), m = /Try gear (\d)/.exec(msg), b = document.querySelector('#goB');
    if (m && !can.includes(+m[1])) out.push(['advice', 'told to take gear ' + m[1] + ', which is not possible: ' + msg]);
    if (/^Press Ready/.test(msg) && (!b || b.disabled)) out.push(['advice', 'told to press Ready, which is off: ' + msg]);
    if (/lay (\d) (more )?card/i.test(msg) && +/lay (\d)/i.exec(msg)[1] > play) out.push(['advice', 'told to lay more cards than I can play: ' + msg + ' hand ' + c.hand]);
    if (needCards(c, UI.gear) > 0 && !can.includes(UI.gear)) out.push(['advice', 'the stick stands in a gear I cannot take: ' + UI.gear]);
  }
  return out;
}
/* what can be pressed now */
function targets() {
  const W = innerWidth, H = innerHeight, list = []; let k = 0;
  document.querySelectorAll('[data-hk]').forEach(e => e.removeAttribute('data-hk'));
  document.querySelectorAll('button,[role=button],summary,[data-bx-open],.rm,.pile,.engine,.dial,.thermo,#msg,#mSigns .sign,#mCars .car').forEach(e => {
    if (e.disabled || e.closest('[inert],#fresh')) return; const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none') return; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return;
    const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || x > W || y < 0 || y > H) { if (!e.closest('.sheet,.tbox,#gxr,.gxr,#bx,.bx,#gxj,.gxc')) return; e.scrollIntoView({ block: 'center' }); }
    const q = e.getBoundingClientRect(), hit = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); if (!hit || !(hit === e || e.contains(hit))) return;
    e.setAttribute('data-hk', k); list.push({ k: k++, id: e.id, cls: String(e.getAttribute('class') || ''), txt: (e.textContent || '').trim().slice(0, 30), data: Object.keys(e.dataset).filter(d => d !== 'hk').map(d => d + '=' + e.dataset[d]).join(), still: e.matches('.on,.sel,.dead,.gap,.still,.place:not([data-back]),#msg,.thermo,.engine,.dial,.pile,.sign,.car,.gb') || !!e.closest('[aria-current]') });
  });
  return list;
}
const sig = () => { let h = 0; const s = document.body.innerHTML.replace(/ data-hk="\d+"/g, '') + (window.scrollY) + [...document.querySelectorAll('.sheet,.tbox')].map(e => e.scrollTop) + location.hash; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h + ':' + s.length; };

async function part(b, P) {
  const ctx = await b.newContext(P.opt), p = await ctx.newPage(); let steps = 0, rounds = 0, seed = P.seed, last = '', trail = [];
  const rnd = n => { seed = (seed * 1103515245 + 12345) >>> 0; return (seed >>> 8) % n; };
  p.on('pageerror', e => fault(P.name, 'err ' + e.message, 'error: ' + e.message + ' | after ' + trail.slice(-4).join(' > ')));
  p.on('console', m => { if (m.type() === 'error') fault(P.name, 'con ' + m.text().slice(0, 80), 'console: ' + m.text().slice(0, 160)); });
  p.on('requestfailed', r => fault(P.name, 'req ' + r.url().split('/').pop(), 'file not loaded: ' + r.url().split('/').slice(-3).join('/')));
  p.on('dialog', d => d.dismiss().catch(() => {}));
  const url = () => URL0 + (URL0.includes('?') ? '&' : '?') + P.q + '&seed=' + (P.seed + rounds);
  const open = async () => { await p.goto(url()); await p.waitForFunction(() => typeof LOOK3 !== 'undefined' && /ready|flat/.test(LOOK3.state), null, { timeout: 90000 }).catch(() => fault(P.name, 'look', '3D never ready')); await p.evaluate(() => { window.AIDELAY = .02; }); };
  const check = async () => {
    const bad = await p.evaluate(audit).catch(e => [['eval', e.message.slice(0, 120)]]);
    for (const [k, t] of bad) if (fault(P.name, k + ' ' + t, t + ' | after ' + trail.slice(-3).join(' > ')) && process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, P.name + '-' + k + '-' + faults.size + '.png') }).catch(() => {});
  };
  const settle = async () => { for (let i = 0; i < 80; i++) { const busy = await p.evaluate(() => typeof UI !== 'undefined' && (UI.busy && !UI.asking && !document.querySelector('#nextP,#again,#endB') && document.querySelector('#modal').hidden)).catch(() => false); if (!busy) break; await p.waitForTimeout(P.slow ? 100 : 15); } await p.waitForTimeout(P.slow ? 250 : 20); await p.waitForFunction(() => typeof MAP === 'undefined' || !MAP.raf, null, { timeout: 8000 }).catch(() => fault(P.name, 'cam', 'the view never stops moving')); };
  await open(); const end = Date.now() + 60000 * (+process.env.MIN || .4); const seen = {};
  while (Date.now() < end) {
    await settle(); await check();
    const list = await p.evaluate(targets).catch(() => []); steps++;
    if (!list.length) { await p.waitForTimeout(60); if (++last.n > 0) {} const stuck = await p.evaluate(() => typeof UI !== 'undefined' && !UI.busy && document.querySelector('#title').hidden); if (stuck) fault(P.name, 'stuck', 'nothing can be pressed | after ' + trail.slice(-4).join(' > ')); await p.keyboard.press('Escape'); if (rnd(4) === 0) await open(); continue; }
    /* a player: mostly goes on with the race, often looks around */
    const st = await p.evaluate(() => ({ plan: typeof G !== 'undefined' && G && G.phase === 'plan' && !UI.busy && document.querySelector('#modal').hidden && document.querySelector('#title').hidden, need: window.G && UI.sel ? needCards(G.cars[UI.seat], UI.gear) - UI.sel.length : 0 }));
    let t = null; const by = f => { const a = list.filter(f); return a.length ? a[rnd(a.length)] : null; };
    if (st.plan && rnd(100) < 80) t = st.need > 0 && rnd(8) ? by(x => /\bcd\b/.test(x.cls) && !/dead/.test(x.cls)) : by(x => x.id === 'goB');
    if (!t && rnd(100) < 60) t = by(x => /\bgo\b/.test(x.cls) || /^(nextP|endB|again|discB|cNext|rdy)$/.test(x.id));
    if (!t) { const fresh = list.filter(x => !seen[x.id + x.data + x.txt]); t = fresh.length && rnd(3) ? fresh[rnd(fresh.length)] : list[rnd(list.length)]; }
    seen[t.id + t.data + t.txt] = 1; const label = (t.id || t.cls.split(' ')[0]) + (t.txt ? '"' + t.txt.slice(0, 12) + '"' : ''); trail.push(label); if (trail.length > 30) trail.shift();
    if (t.id === 'mn6' || t.id === 'home') rounds++;
    const before = await p.evaluate(sig);
    try { const r = await p.evaluate(k => { const e = document.querySelector('[data-hk="' + k + '"]'); if (!e) return null; const at = () => { const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? [x, y] : null; }; if (at()) return at(); if (!e.closest('.sheet,.tbox,#gxr,.gxr,#bx,.bx,#gxj,.gxc')) return null; e.scrollIntoView({ block: 'center' }); return at(); }, t.k); if (!r) continue; P.opt.hasTouch ? await p.touchscreen.tap(r[0], r[1]) : await p.mouse.click(r[0], r[1]);   /* a finger: it never scrolls a thing into view */ } catch (e) { continue; }
    await p.waitForTimeout(P.slow ? 400 : 40);
    if (!t.still && before === await p.evaluate(sig).catch(() => '')) { await p.waitForTimeout(500); if (before === await p.evaluate(sig).catch(() => '')) fault(P.name, 'dead ' + (t.id || t.cls) + ' ' + t.data, 'pressed, nothing happens: ' + label + ' [' + t.data + '] | after ' + trail.slice(-4, -1).join(' > ')); }
    if (steps % 37 === 0) { const v = P.opt.viewport; await p.setViewportSize({ width: v.width, height: v.height - 90 }); await p.waitForTimeout(+process.env.SIT || 500); await check(); await p.setViewportSize(v); await p.waitForTimeout(500); }   /* the browser bars come and go; the page measures itself again 420 ms later (gx-viewport.js), so a look after 150 ms may see a half laid table */
    if (steps % 90 === 0) await open();   /* leave and come back */
  }
  await ctx.close(); console.log(P.name, steps, 'taps');
}
const PARTS = [
  { name: 'phone-760', opt: PHONE(402, 760), q: 'look=flat&fast=1', seed: 11 },
  { name: 'phone-874', opt: PHONE(402, 874), q: 'look=flat', seed: 23 },
  { name: 'phone-small', opt: PHONE(375, 667), q: 'look=flat&fast=1', seed: 31 },
  { name: 'laptop', opt: { viewport: { width: 1366, height: 700 } }, q: 'look=flat&fast=1', seed: 47 },
  { name: 'night3d', opt: PHONE(402, 760), q: 'look=night&fast=1', seed: 59, slow: true },
  { name: 'night3d-pc', opt: { viewport: { width: 1366, height: 700 } }, q: 'look=night&fast=1', seed: 71, slow: true },
];
(async () => {
  if (process.env.SHOTS) fs.mkdirSync(process.env.SHOTS, { recursive: true });
  const b = await chromium.launch({ ...(fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  await Promise.all(PARTS.filter(q => process.env.ONLY ? q.name === process.env.ONLY : process.env.MIN || q.name !== 'night3d-pc').map(P => part(b, P).catch(e => fault(P.name, 'crash', 'part stopped: ' + e.message.slice(0, 200)))));
  await b.close(); for (const f of faults.values()) console.log(f.part.padEnd(11), 'x' + f.n, f.text); console.log(faults.size ? faults.size + ' FAULTS' : 'PASS hunt'); process.exit(faults.size ? 1 : 0);
})();
