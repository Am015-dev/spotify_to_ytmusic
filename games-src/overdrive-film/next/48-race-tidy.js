/* RACE TIDY: no text over another text, a button or a card. The news are ranked; what would cover a button or a higher line waits until that one is gone.
   `?tidy=0` = without this file. Check: qa/hunt-race.cjs */
if (!/[?&]tidy=0/.test(location.search)) {
  const KEEP = '#tL,#tR,#tB,#tN,#tG,#bx41,#rfRsp,#hd46,#r3h .pl,#r3h .sp,#r3h .lp,#r3h .hl';
  const NEWS = ['#msg', '#sub', '#funC', '#r3h .nt', '#crNeed', '#bx41w', '#radio', '#rvPop', '#feed>div', '#r3h .gp', '#rvTip', '#cine span'];
  const st = document.createElement('style'); st.textContent = `.rtHide{visibility:hidden!important}
#r3h .nt{white-space:normal!important;width:max-content;max-width:calc(100vw - 24px);box-sizing:border-box;text-align:center}
html body.touch #funC,html body.touch.r3on.r3on #r3h .gp,html body.touch.r3on.r3on #r3h .nt:not(.big){top:calc(70px + env(safe-area-inset-top,0px))!important}
html body.touch.funEv.funEv #r3h .nt:not(.big){top:calc(118px + env(safe-area-inset-top,0px))!important}
@media (max-width:640px) and (orientation:portrait){html body #r3card{max-height:calc(100dvh - 80px)!important}} /* at 56 percent the way out stood below the screen */
html body.touch #rfRsp{top:calc(108px + env(safe-area-inset-top,0px))!important}
html body #cine span{bottom:auto!important;top:calc(160px + env(safe-area-inset-top,0px))!important}
html body.funEv.funEv.funEv #msg{top:max(22%,190px)!important}html body.funEv.funEv.funEv #sub{top:calc(max(22%,190px) + clamp(52px,12vh,120px))!important}`; document.head.append(st);
  const seen = e => { for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .1) return false; } return true; };
  const rect = e => { if (e.tagName === 'BUTTON') return e.getBoundingClientRect(); const r = document.createRange(); r.selectNodeContents(e); const a = r.getBoundingClientRect(), b = e.getBoundingClientRect(); return b.width < a.width + 60 ? b : a; };   // a full-width line counts only where its letters are
  const hits = (a, b) => a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2;
  const up = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 0 && !!e.textContent.trim();
  /* the sorting asks for the layout of the page. It is only needed when a line came, went or changed its words, or a button did; besides that ten times a second for what moves by itself */
  const PARTS = [...KEEP.split(','), ...NEWS, '#r3card', '#r3Up', '#crNeed']; let was = '', next = 0;
  const same = t => { let k = state + innerWidth + 'x' + innerHeight + document.body.className; for (const q of PARTS) { const L = q === '#feed>div' || q === '#cine span' ? document.querySelectorAll(q) : [document.querySelector(q)]; for (const e of L) if (e) k += '|' + e.className.replace(/ ?rtHide/, '') + e.hidden + e.style.display + e.style.visibility + e.style.opacity + (KEEP.includes(q) ? '' : e.textContent); } if (k === was && t < next && t > next - 200) return true; was = k; next = t + 100; return false; };
  let n = 0; const N = FILM.tidy = {}; function tidy() { requestAnimationFrame(tidy); ++n; if (state === 'loading') return; if (FILM.speed.on && same(performance.now())) return;
    for (const e of document.querySelectorAll('.rtHide')) e.classList.remove('rtHide');
    const tip = document.getElementById('crNeed'); if (tip && state !== 'race' && state !== 'roam') { tip.style.opacity = '0'; tip.textContent = ''; }
    if (!['countdown', 'race', 'finished', 'results'].includes(state)) { const rv = document.getElementById('rvTip'); if (rv) rv.hidden = true; return; }   // the tip of the race stayed over the menu
    const U = document.getElementById('r3Up'); if (U && !U.hidden && !U.classList.contains('mini') && (state === 'countdown' || state === 'race') && R3U.cur) { U.hidden = true; R3U.q.unshift(R3U.cur); R3U.cur = null; } /* a level-up card over a new race covers pause and buttons: it waits */
    const card = [...document.querySelectorAll('#r3card,#r3Up')].some(up);
    const taken = card ? [] : [...document.querySelectorAll(KEEP)].filter(seen).map(e => e.getBoundingClientRect()).filter(r => r.width > 4), keep = taken.length, hide = [];
    for (const q of NEWS) for (const e of document.querySelectorAll(q)) { if (!e.textContent.trim() || !seen(e)) continue; const r = rect(e); const k = N[q] || (N[q] = [0, 0, 0]); k[0]++; const h = card || taken.findIndex(t => hits(r, t)); if (card || h >= 0) { hide.push(e); if (!card) k[h < keep ? 2 : 1]++; } else taken.push(r); }
    for (const e of hide) e.classList.add('rtHide'); }
  requestAnimationFrame(tidy);
  /* "tank too low": above the buttons in the middle, not on top of them */
  CR_needTip = (f => function (b) { const r = f.apply(this, arguments), d = document.getElementById('crNeed'); if (d && state === 'race') { d.style.left = Math.max(8, (innerWidth - d.offsetWidth) / 2) + 'px'; const x = document.getElementById('bx41'), y = x && x.checkVisibility() ? Math.min(innerHeight - 232, x.getBoundingClientRect().top - 10) : innerHeight - 232; d.style.top = Math.max(8, y - d.offsetHeight) + 'px'; } return r; })(CR_needTip);
}
