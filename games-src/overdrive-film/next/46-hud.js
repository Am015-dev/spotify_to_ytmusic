/* AT MOST THREE THINGS on the screen beside the buttons: place, speed with boost, ONE line of news at the upper edge. `?hud=0` = without this file.
   Everything that used to speak for itself (message, points, radio, hints, passes, alarms, event counter, arrow to the goal) now goes through one queue: the most important first, what is too late is dropped, points are gone.
   news(text, p, ms): p 5 alarm, 4 a thing on the road, 3 the race itself, 2 a hint, 1 a pass, 0 talk. held() = lines that stay as long as they are true. Check: hud-check.cjs */
if (!/[?&]hud=0/.test(location.search) && window.__ra) {
  const RA = window.__ra.RA, $q = s => document.querySelector(s), HD = FILM.hud = { Q: [], cur: null, log: [], n: 0 }, now = () => performance.now();
  const clean = t => { t = String(t || '').replace(/<br\s*\/?>/g, '. ').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/(?![▶◀●○])[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F]/gu, '').replace(/[★➤⟳▸]/g, '').replace(/\s+/g, ' ').replace(/ ([.,!])/g, '$1').replace(/^[\s·.]+|[\s·]+$/g, ''); t = t.replace(/\b(\d+)(ST|ND|RD|TH)\b/g, (m, n, e) => n + e.toLowerCase()); const A = t.replace(/[^\p{L}]/gu, ''), up = A.replace(/[^\p{Lu}]/gu, '').length; return t.length > 3 && up > A.length * .6 ? t.charAt(0) + t.slice(1).toLocaleLowerCase() : t; };
  const wide = () => innerWidth < 600 ? 42 : 62;
  /* a long text is said in parts, cut at a full stop, else between two words */
  function parts(t) { const m = wide(), L = []; for (let s of clean(t).split(/(?<=[.!?])\s+/)) { while (s.length > m) { const h = s.length < 2 * m ? Math.ceil(s.length / 2) + 4 : m; let i = s.lastIndexOf(' ', Math.min(m, h)); if (i < 8) i = m; L.push(s.slice(0, i).replace(/[ ·]+$/, '')); s = s.slice(i + 1).replace(/^[ ·]+/, ''); } if (!s) continue; if (L.length && (L.at(-1) + ' ' + s).length <= m) L[L.length - 1] += ' ' + s; else L.push(s); } return L; }
  const last = {}; function news(t, p, wait = 2500, cls = '') { if (/^\+\d+ (XP|studs?)\b/i.test(clean(t))) return; const n = now(); parts(t).forEach((s, i) => { if (HD.cur && HD.cur.t === s && !HD.cur.held || HD.Q.some(q => q.t === s) || n - (last[s] || -1e9) < 3000) return; last[s] = n; HD.Q.push({ t: s, p, i, n: ++HD.n, until: n + wait + i * 2500, cls }); }); HD.Q.sort((a, b) => b.p - a.p || a.n - b.n); if (HD.Q.length > 8) HD.Q.length = 8; }
  HD.news = news;

  /* ---------- what the game says by a function ---------- */
  let digit = '', digitT = 0; const talking = () => document.body.classList.contains('hd46');
  say = (f => function (a, b, t) { const r = f.apply(this, arguments); if (!talking()) return r; const m = String(a || ''); if (/^(\d|GO!?)$/i.test(m)) { digit = clean(m); digitT = now() + 1000; if (b) news(b, 3); } else if ((m || b) && !(state === 'countdown' && RC && RC.fun)) news([m, b].filter(Boolean).map(clean).join('. '), 3, 3000, 'big'); return r; })(say);
  feed = (f => function (l, p) { if (talking() && !p) news(l, /^\+|HEY|WATCH|PASS AUF|OI!/.test(l) ? 1 : 2, 1200); return f.apply(this, arguments); })(feed);
  hitPop = (f => function (t) { if (talking() && !/SMASH/i.test(t)) news(t, 3); return f.apply(this, arguments); })(hitPop);
  npcSay = (f => function (q, t) { if (talking()) news(t, 2, 9000); return f.apply(this, arguments); })(npcSay);
  radioLine = (f => function (s, l) { if (talking() && PD[s.pid]) news(clean(PD[s.pid].n) + ': ' + l, 0, 5000); return f.apply(this, arguments); })(radioLine);

  /* ---------- what only stands in the page ---------- */
  const box = document.createElement('div'); box.id = 'hd46'; box.setAttribute('role', 'status'); box.hidden = true; box.innerHTML = '<i></i><em></em><span></span>'; document.body.append(box); const [iA, iD, iT] = box.children;
  const pl3 = $q('#r3h .pl'), lp3 = $q('#r3h .lp'), nt = $q('#r3h .nt'), gp = $q('#r3h .gp'), cn = $q('#r3h .cn'), hl = $q('#r3h .hl'), clock = document.createElement('q'), bar = document.createElement('u'); bar.innerHTML = '<s></s>'; pl3.append(clock, bar);
  const on = e => !!e && !e.hidden && (e.parentElement === document.body || !e.parentElement.hidden), txt = e => e ? [...e.childNodes].map(n => n.textContent.trim()).filter(Boolean).join(' · ') : '';
  const seen = {}; function fresh(k, t) { if (seen[k] === t) return false; seen[k] = t; return !!t; }
  const NAME = (t, up) => up ? 'Past ' + t.replace(/ ?·? ?close!/, ', close!') : t + ' goes past';
  let ntAt = 0, bad = 101, aimAt = 0, aimR = null; const GOAL = { relay: 3300, deliver: 2600, time: 3300 }, OWN = /chase|takedown|deliver|time/;
  /* the lines that are true now: [p, text, class] */
  function held() { const L = [], T = now(), roam = state === 'roam', sp = roam && RO.sp && RO.sp.tk ? RO.sp : null;
    const w = $q('#bx41w'); if (on(w)) L.push([5, w.children[1].textContent, 'red']);
    const ww = $q('#wrongWay'); if (roam && on(ww)) L.push([5, 'Wrong way, turn round', 'red']);
    const c = nt.className, live = c.includes('on'), t = txt(nt); if (!live) seen.nt = ''; else if (fresh('nt', c + t)) { ntAt = T; if (!c.includes('funW')) news(/ up/.test(c) || / dn/.test(c) ? NAME(clean(t), / up/.test(c)) : t, /big/.test(c) ? 3 : 1, 900, /big/.test(c) ? 'big' : ''); } if (live && c.includes('funW') && T - ntAt < 2500) L.push([4, clean(t), 'big']);
    const tip = $q('#rvTip'); if (on(tip)) L.push([2, tip.textContent, '']);
    const need = $q('#crNeed'); if (need && +need.style.opacity) { if (fresh('need', '1')) news(need.innerHTML, 2); } else seen.need = '';
    const pop = $q('#rvPop'); if (pop.classList.contains('on') && pop.getAnimations().some(a => a.playState === 'running')) { if (fresh('pop', pop.textContent)) news(pop.textContent, 1, 700); } else seen.pop = '';
    if (roam) { const d = $q('#roamDist'); if (fresh('dist', clean(d && d.textContent))) news(seen.dist, 1); const q = $q('#qTrk p'); if (RO.ch && fresh('task', clean(q && q.textContent))) news(seen.task, 2, 6000); if (!RO.ch) seen.task = ''; const h = $q('#fdHint'); if (h && h.checkVisibility() && fresh('fd', clean(h.textContent))) news(seen.fd, 2);
      const N = $q('#skhNote'); if (N && N.checkVisibility() && +getComputedStyle(N).opacity > .1) { if (fresh('skh', clean(N.textContent))) news(seen.skh, 2); } else seen.skh = '';
      const P = $q('#roamPop'); if (on(P)) L.push([1, clean(`${P.querySelector('h5').textContent}: ${P.querySelector('span').textContent} · ${P.querySelector('small').textContent}`), '']);
      const a = $q('#roamArrow'); if (on(a)) { const s = a.querySelector('span').textContent, g = s.slice(s.indexOf('➤') + 1).replace(/→/, '·').split('·').map(x => clean(x)).filter(Boolean); L.push([a.classList.contains('d24soon') ? 3 : -1, g[0] === 'Go' && g[1] && !/^\d/.test(g[1]) ? g[1].charAt(0).toUpperCase() + g[1].slice(1) : g.join(' · '), '']); } }
    else { const f = $q('#funC'); if (on(f)) { const early = f.classList.contains('aim'), P = parts(f.children[0].textContent); if (aimR !== RC) { aimR = RC; aimAt = T; } L.push(early ? [3, P[Math.floor((T - aimAt) / 2200) % P.length] || '', ''] : [-1, f.children[0].textContent + (OWN.test(RC.fun.k) ? '' : ' · ' + f.children[1].textContent), f.classList.contains('hot') ? 'hot' : '']); } }
    if (sp && sp.cd > 0 || sp && sp.t < .8) { digit = cn._t || ''; digitT = T + 200; } if (digit && T > digitT) digit = '';
    if (gp._t && !gp.hidden) L.push([-1, clean(txt(gp).replace(/ · (?=\d|side)/, ' ')), '']);
    /* the lap, a gate, a hurt car: said when it changes, not shown all the time */
    const lap = lp3.hidden || pl3.hidden ? '' : clean(lp3.textContent), race = sp ? sp.cd <= 0 : state === 'race' && RC.type === 'race' && RC.laps > 1 && raceT > 1; if (race && !RC.fun && lap !== seen.lap) { if (seen.lap && !/^\D*1\//.test(lap)) news(lap, 2); seen.lap = lap; } if (!race) seen.lap = '';
    const hull = !roam && hl._t ? parseInt(hl.textContent.replace(/\D/g, '')) : 101; if (hull < bad - 18 && hull < 61) { bad = hull; news(`Car at ${hull} percent`, 2, 2500, 'red'); } else if (hull > 60) bad = 101;
    return L.filter(l => l[1]).sort((a, b) => b[0] - a[0]); }

  function place() { const roam = state === 'roam', sp = roam ? RO.sp : null, k = !roam && RC.fun && RC.fun.k, f = $q('#funC'), own = !!k && OWN.test(k); pl3.classList.toggle('clk', own); if (own) { const t = f.classList.contains('aim') ? '' : f.children[1].textContent; if (clock.textContent !== t) clock.textContent = t; }
    const part = sp && sp.G ? sp.gi / sp.G.length : roam ? null : GOAL[k] ? pl.dist / GOAL[k] : !k && RC.type === 'race' ? pl.dist / (RC.laps * TD.L) : null; bar.hidden = part == null; if (part != null) bar.firstChild.style.transform = `scaleX(${clamp(part, 0, 1).toFixed(3)})`; }

  function tick() { const roam = state === 'roam', B = document.body.classList, race = B.contains('r3on'), show = (race || roam && !RO.mapOpen && !RO.pOpen && !RO.jOpen) && !B.contains('r3pod') && !B.contains('r3end'); if (show !== talking()) { B.toggle('hd46', show); HD.Q = []; HD.cur = null; digit = ''; } if (!show) { box.hidden = true; return; } B.toggle('hdMis', roam && !!RO.ch && innerWidth >= 600); if (race) place();
    const T = now(), H = held(); HD.Q = HD.Q.filter(q => q.until > T); let c = HD.cur; if (c && c.held) { const h = H.find(l => l[0] === c.p && l[1].slice(0, 4) === c.t.slice(0, 4)); if (h) { c.t = h[1]; c.cls = h[2]; } else c = null; } else if (c && T > c.end) c = null;
    const q = HD.Q[0], h = H[0], best = q && (!h || q.p >= h[0]) ? q : h ? { t: h[1], p: h[0], cls: h[2], held: 1 } : null;
    /* the next line waits until this one is read; only something more important may cut in */
    if (best && (!c || best.p > c.p && (T - c.at > 350 || best.p > 3) || c.held && !best.held && best.p >= c.p)) { c = best; c.at = T; c.end = T + 900 + c.t.length * 32; if (!best.held) HD.Q.shift(); HD.log.push([+(roam ? 0 : raceT).toFixed(1), c.p, c.t]); if (HD.log.length > 400) HD.log.shift(); if (!RA.still) { box.classList.remove('in'); void box.offsetWidth; box.classList.add('in'); } } HD.cur = c;
    const cd = digit, any = !!(c || cd); box.hidden = !any; if (!any) return; const cls = (c ? c.cls + (c.p >= 5 ? ' red' : c.p >= 3 ? ' yel' : '') : 'yel') + (cd ? ' cd' : ''); if (box._c !== cls) { box._c = cls; const i = box.classList.contains('in'); box.className = cls + (i ? ' in' : ''); }
    const ar = $q('#roamArrow'), dir = roam && on(ar) ? ar.querySelector('i').style.transform : ''; /* the way to the goal stays in the line, whatever it says */ iA.hidden = !dir; if (dir) iA.style.transform = dir; if (iD.textContent !== cd) iD.textContent = cd; const t = c ? c.t : ''; if (iT.textContent !== t) { iT.textContent = t; box.style.fontSize = ''; if (box.scrollWidth > box.clientWidth + 1) box.style.fontSize = Math.max(12, Math.floor(parseFloat(getComputedStyle(box).fontSize) * box.clientWidth / box.scrollWidth * .97)) + 'px'; }
    B.toggle('hdHot', !!(c && c.p >= 5)); }
  RA.tick = (f => function () { const r = f.apply(this, arguments); try { tick(); } catch (e) { if (!HD.err) console.error('film hud', e); HD.err = e; } return r; })(RA.tick);

  const st = document.createElement('style'); st.textContent = `
body.hd46 :is(#msg,#sub,#feed,#radio,#hitPop,#juPop,#b2kT,.b2kPop,#roamCombo,#npcSay,#qTrk,#roamDist,#roamArrow,#roamPop,#wrongWay,#cine span,#skhNote,#fdHint,#funC,#rvTip,#rvPop,#crNeed,#bx41w,#bx41f,#hBL,#odNew),body.hd46 #r3h#r3h :is(.nt,.gp,.cn,.hl),body.hd46 #r3h#r3h .pl:not([hidden])~.lp{visibility:hidden!important}body.hd46 :is(#msg,#radio,#feed,#npcSay,#qTrk,#hBL) *{visibility:hidden!important}
body.hd46:not(.touch) #b2kM{left:auto!important;right:24px!important;bottom:10px!important;width:130px!important;transform:none!important}body.hd46 #bx41.no{display:none!important}body.hdHot #bx41.on{animation:hdHot .4s ease-in-out infinite alternate}@keyframes hdHot{to{transform:scale(1.12);box-shadow:inset 0 0 0 3px #fff,0 0 0 5px #e02418}}
body.hd46:is(.r3on,.hdMis) #roamMini{visibility:hidden!important}
#hd46{position:fixed;z-index:6;left:50%;transform:translateX(-50%);top:18px;box-sizing:border-box;max-width:min(640px,46vw);height:46px;padding:0 18px;display:flex;align-items:center;justify-content:center;gap:10px;border-radius:12px;background:rgba(20,20,19,.86);color:#fff;font:800 19px/1 var(--hud);font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none;overflow:hidden}
#hd46[hidden],#hd46 [hidden],#hd46 :empty:not(i){display:none!important}#hd46 i{width:0;height:0;flex:none;border:8px solid transparent;border-top-width:0;border-bottom:18px solid #ffd400}#hd46 em{font:italic 900 40px/1 var(--hud);color:#ffd400;-webkit-text-stroke:0}#hd46.yel{color:#ffd400}#hd46.red{background:#d9271c;color:#fff}#hd46.hot{color:#ff9c8f}
body.touch:has(#ogAsk:not([hidden])) #hd46#hd46{top:calc(92px + env(safe-area-inset-top,0px))}body.hd46:not(.touch) #ogAsk{left:20px!important;top:18px!important;transform:none!important}body.hdMis #raceW{left:20px!important;transform:none!important}
#hd46.in span{animation:hd46 .18s ease-out}@keyframes hd46{from{opacity:.2;transform:translateY(-8px)}}
#r3h .pl{overflow:hidden}#r3h .pl q{display:none;quotes:none;font-size:40px;line-height:1.1}#r3h .pl.clk :is(b,sup,i){display:none}#r3h .pl.clk q{display:inline}#r3h .pl.clk:has(q:empty){visibility:hidden}#r3h .pl u{position:absolute;left:0;right:0;bottom:0;height:6px;background:rgba(20,20,19,.25)}#r3h .pl s{display:block;height:100%;background:#141413;transform-origin:0 50%}
body.touch #r3h .pl q{font-size:27px;line-height:36px}body.touch #r3h .pl u{height:4px}body.touch #hd46{top:calc(60px + env(safe-area-inset-top,0px));max-width:calc(100vw - 20px);height:38px;padding:0 13px;font-size:17px}body.touch #hd46 em{font-size:32px}/* beside the round map button */body.touch.hd46:not(.r3on) #hd46{left:calc(50% + 29px);max-width:calc(100vw - 82px)}
/* BACK TO ROAD stood on BOOST */body.touch.hd46 #slBack{bottom:calc(176px + env(safe-area-inset-bottom,0px))}
@media (prefers-reduced-motion:reduce){#hd46.in span,body.hdHot #bx41.on{animation:none}}`; document.head.append(st);
}
