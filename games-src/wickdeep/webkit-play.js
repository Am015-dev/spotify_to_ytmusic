// WebKit (iPhone Safari engine) play-through with REAL touch taps (locator.tap), like a person following what is lit.
// From a fresh load: title, intro, Start, tutorial rooms, scenario results, the campaign map and the next scenarios (stops after --scen results).
// Logs: dead taps (nothing changed 1.5 s after the tap), covered controls (elementFromPoint at the tap point is not the target),
// page errors, stuck (nothing tappable for 4 s while the game waits). Screenshots every --every steps.
// setup once: PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk node $(npm root -g)/playwright/cli.js install webkit && node $(npm root -g)/playwright/cli.js install-deps webkit
// usage: PLAYWRIGHT_BROWSERS_PATH=/tmp/pwwk NODE_PATH=$(npm root -g) node games-src/wickdeep/webkit-play.js [url] [--steps 700] [--scen 3] [--out dir] [--seed 1]
const fs = require('fs'), path = require('path');
const PW = process.env.NODE_PATH && fs.existsSync(path.join(process.env.NODE_PATH, 'playwright')) ? path.join(process.env.NODE_PATH, 'playwright') : 'playwright';   // the global playwright matches the WebKit in /tmp/pwwk
const { webkit, devices } = require(PW);
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i > -1 ? a[i + 1] : d; };
const DIVJS = () => { if (window.__divOn || typeof doMove !== 'function') return; window.__divOn = 1; window.__div = window.__div || []; const od = doMove; doMove = function (mv) { try { if (G && G.ask && mv && mv.t !== 'sel') { const a = AI.choose(G), k = x => JSON.stringify(x, Object.keys(x || {}).sort()); if (a && k(a) !== k(mv)) window.__div.push('r' + G.round + ' ' + G.ask.h + ' ring[' + [...document.querySelectorAll('.nx-t')].map(e => (e.getAttribute('aria-label') || e.className).slice(0, 30)).join('|') + '] wkt[' + ((document.querySelector('[data-wkt]') || {}).getAttribute ? (document.querySelector('[data-wkt]').getAttribute('aria-label') || document.querySelector('[data-wkt]').className).slice(0, 30) : '') + '] ui ' + JSON.stringify(mv) + ' ai ' + JSON.stringify(a)); } else if (mv && mv.t === 'sel' && typeof hintSel === 'function') { const f = E.fig(G, mv.id), h = f && hintSel(f); if (h && JSON.stringify(h) !== JSON.stringify(mv.cards)) window.__div.push('r' + G.round + ' sel ui ' + JSON.stringify(mv.cards) + ' ai ' + JSON.stringify(h)); } } catch (e) { window.__div.push('err ' + e.message); } return od.apply(this, arguments); }; };
const URL0 = a[0] && !a[0].startsWith('--') ? a[0] : 'file://' + path.resolve(__dirname, 'wickdeep.html');
const STEPS = +arg('--steps', 700), SCEN = +arg('--scen', 3), OUT = arg('--out', '/tmp/wkplay'), EVERY = +arg('--every', 15); let seed = +arg('--seed', 1);
fs.mkdirSync(OUT, { recursive: true });
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
(async () => {
  const b = await webkit.launch(), ctx = await b.newContext({ ...devices['iPhone 15'] }), p = await ctx.newPage();
  const errs = [], dead = [], covered = [], stuck = [], log = [];
  p.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
  p.on('console', m => { if (m.type() === 'error' && !/AudioContext|autoplay|ResizeObserver/.test(m.text())) errs.push('console: ' + m.text().slice(0, 200)); });
  await p.goto(URL0 + (URL0.includes('?') ? '&' : '?') + 'x=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(2500); if (process.env.DIV) await p.evaluate(DIVJS);
  const ONLY = +arg('--only', 0), FROM = ONLY || +arg('--from', 0);
  if (FROM > 1 || ONLY) {   // a saved campaign with every scenario before FROM won (tutorial seen), then a fresh load: the player continues from the map
    await p.evaluate(n => { localStorage.setItem('wickdeep-intro-v1', '1'); localStorage.setItem('wickdeep-rooms-v1', '1');
      const c = WDC.newCamp(['warden', 'ringer'], 0); for (let id = 1; id < n; id++) { c.done[id] = true; (WDD.SCEN[id].unlock || []).forEach(u => { if (c.unlocked.indexOf(u) < 0) c.unlocked.push(u); }); }
      c.party.forEach(h => { h.xp = 30 * (n - 1); h.gold = 40; }); WDC.save(c); }, FROM);
    await p.goto(URL0 + (URL0.includes('?') ? '&' : '?') + 'x=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(2500); if (process.env.DIV) await p.evaluate(DIVJS); if (ONLY) { await p.evaluate(n => { G = null; WDUI.startScenario(n); }, ONLY); await p.waitForTimeout(1500); }
  }
  // signature of everything a tap may change
  const sig = () => p.evaluate(() => { try { const g = window.G, u = window.UI || {}; const tw = document.querySelector('[data-wkt]'); return JSON.stringify([[...document.querySelectorAll('#camp [aria-pressed="true"]')].map(e => e.textContent).join(','), [...document.querySelectorAll('#tray .fan')].map(f => Math.round(f.scrollLeft)).join(','), tw ? tw.className + '|' + tw.getAttribute('aria-pressed') + '|' + tw.getAttribute('aria-selected') : '', u.ttab, window.CAM && [Math.round(CAM.z * 100), Math.round(CAM.x), Math.round(CAM.y)], u.mode, g && g.sc, g && g.round, g && g.ask, g && g.done && g.done.won, u.sel, !!u.insp, u.aoeI, u.b2, u.det, u.tab,
    (document.querySelector('#camp:not([hidden])') || {}).innerText ? document.querySelector('#camp').innerText.length : 0, [...document.querySelectorAll('.gx-drawer.on,.tev,#insp:not([hidden])')].map(e => e.id || e.className).join('|'), document.body.innerText.length]); } catch (e) { return 'err'; } });
  // the next thing a person would tap: the ringed element, else a lit hex, else a primary button, else any enabled button
  const SENS = a.includes('--sensible'), RAND = a.includes('--random');
  const pick = () => p.evaluate(([r, r2, r3]) => {
    const vis = e => { if (!e || e.disabled) return false; const s = getComputedStyle(e), q = e.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && q.width >= 12 && q.height >= 12 && q.bottom > 0 && q.right > 0 && q.top < innerHeight && q.left < innerWidth; };
    const deny = e => /menu|restart|new game|quit|settings|sound (on|off)|^sound$|mute|reset|delete|erase|back to title/i.test((e.getAttribute('aria-label') || '') + ' ' + e.textContent);
    const onTop = e => { const q = e.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return !!t && (t === e || e.contains(t) || t.contains(e)); };
    const ring = [...document.querySelectorAll('.nx-t')].filter(vis), hitOf = e => { const q = e.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return t ? (t.id || String(t.className).slice(0, 24)) + ' ' + [q.left, q.top, q.right, q.bottom].map(Math.round).join(',') : 'none ' + [q.left, q.top, q.right, q.bottom].map(Math.round).join(',') + ' vw ' + innerWidth + 'x' + innerHeight + ' fan ' + [...document.querySelectorAll('#tray .fan')].map(f => { const r = f.getBoundingClientRect(); return [r.left, r.right, f.scrollLeft, f.scrollWidth, f.clientWidth].map(Math.round).join('/'); }).join(';') + ' sw ' + !!document.querySelector('#tray .swipe:not([hidden])') + ' tray ' + (document.getElementById('tray') || {}).className + ' up ' + [e.parentElement, e.parentElement && e.parentElement.parentElement, e.closest('[id]')].map(x => x ? (x.id || '') + '.' + String(x.className).slice(0, 30) + ' ' + x.scrollWidth + '/' + x.clientWidth + '/' + getComputedStyle(x).overflowX : '-').join(' < '); };
    const ringCovered = ring.length && !ring.some(onTop) ? (ring[0].getAttribute('aria-label') || ring[0].textContent || '').trim().slice(0, 30) + ' (under ' + hitOf(ring[0]) + ')' + [...document.querySelectorAll('.gx-drawer.on')].map(d => { const q = d.getBoundingClientRect(), c = getComputedStyle(d); return ' open ' + d.id + ' ' + Math.round(q.x) + ',' + Math.round(q.y) + ' ' + Math.round(q.width) + 'x' + Math.round(q.height) + ' op ' + c.opacity + ' z ' + c.zIndex + ' tf ' + c.transform + ' vis ' + c.visibility; }).join('') : null;
    const raw = [...document.querySelectorAll('.nx-t')]; if (!r3 && raw.length && !ring.length && !(window.UI && UI.busy)) { const e0 = raw[0], q0 = e0.getBoundingClientRect(), s0 = getComputedStyle(e0); return { none: 1, ringCovered: (e0.getAttribute('aria-label') || e0.className).slice(0, 30) + ' (not visible ' + [q0.left, q0.top, q0.right, q0.bottom].map(Math.round).join(',') + ' vh ' + innerHeight + ' ' + s0.visibility + ' ' + s0.display + ' op ' + s0.opacity + ' dis ' + !!e0.disabled + ' sc ' + (() => { const o = []; for (let x = e0.parentElement; x; x = x.parentElement) if (x.scrollTop) o.push((x.id || x.tagName) + ':' + x.scrollTop + '/' + x.scrollHeight + '/' + x.clientHeight + '/' + getComputedStyle(x).overflowY); return o.join(' ') + ' win ' + scrollY; })() + ')' }; }
    let cand = r3 ? [] : ring.filter(onTop); const fromRing = cand.length > 0;
    if (!r3 && ring.length && !cand.length) return { none: 1, ringCovered };   // follow the highlight: wait or swipe to it rather than tap something else (a highlight that never comes free counts as stuck)
    if (r3) { cand = [...document.querySelectorAll('#hot .hot,button,[role=button]')].filter(e => vis(e) && !deny(e) && onTop(e) && !/gx-ibtn|^zin$|^zout$/.test((e.className || '') + ' ' + e.id) && !(e.closest('.gx-drawer') && !/gx-x/.test(e.className || '')) && !/^(Goal|Hint|Lessons|Help)/i.test(((e.getAttribute('aria-label') || e.textContent || '') + '').trim())); }   // --random: any visible control, the highlight ignored
    if (!cand.length) cand = [...document.querySelectorAll('#hot .hot')].filter(e => vis(e) && onTop(e));
    if (!cand.length) cand = [...document.querySelectorAll('.btn.go,.btn.x,#readybtn.ready')].filter(e => vis(e) && !deny(e) && onTop(e));
    if (!cand.length) cand = [...document.querySelectorAll('button,[role=button]')].filter(e => vis(e) && !deny(e) && onTop(e) && !(r2 && /gx-ibtn|^zin$|^zout$|^hintbtn$/.test((e.className || '') + ' ' + e.id)) && !(r2 && /Zoom|Hint|Table|Monsters|Log|How to play|Glossary/.test(e.getAttribute('aria-label') || '')));
    if (!cand.length) return ringCovered ? { none: 1, ringCovered } : null;
    const e = cand[Math.floor(r * cand.length) % cand.length], q = e.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2, top = document.elementFromPoint(cx, cy);
    document.querySelectorAll('[data-wkt]').forEach(x => x.removeAttribute('data-wkt')); e.setAttribute('data-wkt', '1');
    const busy = !!(window.UI && UI.busy);
    return { fromRing, ringCovered, txt: (e.getAttribute('aria-label') || e.textContent || e.className).trim().slice(0, 40), cls: String(e.className).slice(0, 40), ok: !!top && (top === e || e.contains(top) || top.contains(e)), over: top ? (top.id || String(top.className).slice(0, 30)) : 'none', busy };
  }, [rnd(), SENS, RAND]);
  let noneRun = 0, results = 0, idleSince = Date.now(), lastDone = null, lastFail = null, prevDone = false; const recent = [];
  for (let step = 0; step < STEPS && results < SCEN; step++) {
    const st = await p.evaluate(() => ({ busy: !!(window.UI && UI.busy), done: !!(window.G && G.done), mode: window.UI && UI.mode, sc: window.G && G.sc, won: window.G && G.done && G.done.won }));
    if (st.done && !prevDone) { results++; log.push('result scenario ' + st.sc + (st.won ? ' won' : ' lost')); if (process.env.WKV || SENS || RAND) console.log('RESULT', st.sc, st.won ? 'won' : 'lost', 'step', step); fs.writeFileSync(OUT + '/partial.json', JSON.stringify({ results, dead: dead.length, stuck: stuck.length, errors: errs.length, outcomes: log.filter(x => x.startsWith('result')), deadList: dead.slice(0, 10), errorList: errs.slice(0, 5) })); }
    if (ONLY && st.done && !prevDone) { await p.waitForTimeout(1500); await p.evaluate(n => { const rs = document.getElementById('rs'); if (rs) rs.hidden = true; G = null; WDUI.startScenario(n); }, ONLY); await p.waitForTimeout(1500); prevDone = false; continue; }   // --only N: play scenario N again and again
    prevDone = st.done;
    if (process.env.WKV) console.log(new Date().toISOString().slice(11, 19), 'step', step, JSON.stringify(st));
    await p.waitForFunction(() => ![...document.querySelectorAll('.gx-drawer')].some(d => { const c = getComputedStyle(d); return c.visibility !== 'hidden' && c.transform !== 'none' && d.getBoundingClientRect().top < innerHeight; }), null, { timeout: 1500 }).catch(() => {});   // a window still sliding in or out: a person waits for it to settle
    let t = await pick();
    if (SENS && t && !t.none && !t.fromRing && !t.busy) { await p.waitForTimeout(600); t = await pick(); }   // a person waits for the highlight before tapping something else
    if (!t) { if (Date.now() - idleSince > 4000 && !st.busy) { stuck.push('step ' + step + ' nothing tappable (mode ' + st.mode + ')'); await p.screenshot({ path: OUT + '/stuck-' + step + '.png' }); break; } await p.waitForTimeout(300); continue; }
    idleSince = Date.now();
    if (t.busy) { await p.waitForTimeout(250); continue; }   // let animations finish before judging taps
    if (t.ringCovered) { covered.push('step ' + step + ' ringed "' + t.ringCovered + '" is under another layer'); if (covered.length <= 12) await p.screenshot({ path: path.join(OUT, 'cov-' + step + '.png') }); }
    if (t.none && t.ringCovered && / \(not visible -?\d+,-?\d+/.test(t.ringCovered)) { await p.evaluate(() => { const r = document.querySelector('.nx-t'), q = r && r.getBoundingClientRect(); if (r && q.height && (q.bottom < 0 || q.top > innerHeight)) r.scrollIntoView({ block: 'center' }); }); }   // a person scrolls to a glowing control off the screen
    noneRun = t.none ? noneRun + 1 : 0; if (noneRun > 60) { stuck.push('step ' + step + ' highlight out of reach for 60 steps: ' + (t.ringCovered || '')); await p.screenshot({ path: OUT + '/stuck-' + step + '.png' }); break; }
    if (t.none) {   // the glowing card is outside the hand's visible strip: swipe the hand toward it, as a person would
      await p.evaluate(() => { const r = document.querySelector('.nx-t'), f = r && r.closest('.fan'); if (!f) return; const fr = f.getBoundingClientRect(), cr = r.getBoundingClientRect(); f.scrollLeft += cr.left < fr.left ? cr.left - fr.left - 40 : cr.right - fr.right + 40; });
      await p.waitForTimeout(300); continue; }
    const before = await sig();
    const L = p.locator('[data-wkt="1"]').first();
    if (process.env.DCLICK) await p.evaluate(() => { const e = document.querySelector('[data-wkt="1"]'); if (e) e.click(); }); else
    try { await L.tap({ timeout: 1500 }); } catch (e) {   // pulsing buttons never count as "stable": a person still taps them, so tap again without the stability wait
      try { await L.tap({ force: true, timeout: 1500 }); } catch (e2) {   // a control re-drawn mid-tap: a person taps again; dead only if the same control fails twice running
        if (lastFail === t.txt) dead.push('step ' + step + ' tap failed twice on "' + t.txt + '": ' + e2.message.split('\n')[0].slice(0, 80)); lastFail = t.txt; continue; } }
    lastFail = null;
    let changed = false; for (let w = 0; w < 6 && !changed; w++) { await p.waitForTimeout(250); changed = (await sig()) !== before; }
    if (!changed) { const busy = await p.evaluate(() => !!(window.UI && UI.busy)); if (!busy) { dead.push('step ' + step + ' no effect: "' + t.txt + '" (' + t.cls + ')'); await p.screenshot({ path: OUT + '/dead-' + step + '.png' }); } }
    log.push(step + ' ' + t.txt);
    // a loop is stuck too: 80 taps on 3 or fewer controls with no round/result progress (e.g. Map <-> a scenario that refuses to start)
    const prog = await p.evaluate(() => (window.G ? G.sc + ':' + G.round : '') + ':' + !!(window.G && G.done)); recent.push([t.txt, prog]); if (recent.length > 80) recent.shift();
    if (recent.length === 80 && new Set(recent.map(x => x[0])).size <= 3 && new Set(recent.map(x => x[1])).size === 1) { stuck.push('step ' + step + ' loop: ' + [...new Set(recent.map(x => x[0]))].join(' / ')); await p.screenshot({ path: OUT + '/loop-' + step + '.png' }); stuck.push('controls: ' + await p.evaluate(() => [...document.querySelectorAll('#tray [role=button],#tray button,#pbtns button')].map(e => { const q = e.getBoundingClientRect(), t = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2); return ((e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 18)) + ' ' + [q.left, q.top, q.width, q.height].map(Math.round) + ' dis' + (+!!e.disabled) + ' top=' + (t ? (t === e || e.contains(t) ? 'self' : (t.id || String(t.className)).slice(0, 20)) : '-'); }).join(' | '))); break; } if (process.env.WKV) console.log(new Date().toISOString().slice(11, 19), step, changed ? 'ok ' : 'NO ', t.txt);
    if (step % EVERY === 0) await p.screenshot({ path: OUT + '/s' + String(step).padStart(3, '0') + '.png' });
  }
  await p.screenshot({ path: OUT + '/final.png' });
  const out = { url: URL0, results, outcomes: log.filter(x => x.startsWith('result')), dead: dead.length, covered: covered.length, stuck: stuck.length, errors: errs.length, deadList: dead.slice(0, 40), coveredList: covered.slice(0, 15), stuckList: stuck, errorList: errs.slice(0, 8), last: log.slice(-6) };
  if (process.env.DIV) out.div = await p.evaluate(() => window.__div || []).catch(() => ['eval failed']);
  console.log(JSON.stringify(out, null, 1)); fs.writeFileSync(OUT + '/result.json', JSON.stringify(out, null, 1));
  await b.close(); process.exit(dead.length || stuck.length || errs.length ? 1 : 0);
})();
