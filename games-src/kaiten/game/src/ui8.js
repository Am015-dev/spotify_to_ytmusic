// ===================== part 8: board-first play: grab a dish, the reveal stage, hands moving along the belt, ghost finger, tips on the board =====================
// Nothing here changes the rules: a tap or a drag on a dish ends in tapHand(), exactly like before; the rest only draws.
const ppMode = () => document.documentElement.classList.contains('ph-p');
const bulbSVG = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 2.5a6.5 6.5 0 0 0-3.8 11.8c.8.6 1.3 1.5 1.3 2.5v.7h5v-.7c0-1 .5-1.9 1.3-2.5A6.5 6.5 0 0 0 12 2.5z" fill="#ffd23a" stroke="#4a2a22" stroke-width="1.6"/><path d="M9.5 19.5h5M10.3 21.5h3.4" stroke="#4a2a22" stroke-width="1.6" stroke-linecap="round"/></svg>';
const fingerSVG = '<svg viewBox="0 0 48 62" width="100%" height="100%"><path d="M17 3c3 0 5 2.2 5 5v17.5l2.2-.9c2.3-.8 4.8.2 5.8 2.3 2.3-1 5 0 6 2.2 2.4-.8 5 .8 5.5 3.3l.5 2.6v10c0 9-6.5 15-15 15h-3c-5.2 0-9.3-2.3-12-6.3L4 41.5c-1.5-2.3-1-5.2 1.2-6.6 2.1-1.3 4.8-.8 6.3 1.1l.5.6V8c0-2.8 2.2-5 5-5z" fill="#fff" stroke="#3a231d" stroke-width="3" stroke-linejoin="round"/><path d="M22 27v8M30 29v7M37 32v6" stroke="#3a231d" stroke-width="2.4" stroke-linecap="round"/></svg>';
// ---- the small buttons on the belt's label row (portrait phones: the dock is gone)
function renderLabActs() {
  const la = $('#labacts'); if (!la) return;
  const v = viewSeat(), can = ppMode() && G && v >= 0 && canPick();
  const n = UI.sel.length, sig = [can ? 1 : 0, n, UI.twin ? 1 : 0, UI.prefs.grab1 === false ? 1 : 0].join();
  if (la.dataset.sg === sig) return; la.dataset.sg = sig; la.replaceChildren();
  if (!can) return;
  if (n && (UI.prefs.grab1 === false || n === 2)) la.appendChild(h('button.lbtn.go', { 'data-a': 'serve', type: 'button' }, n === 2 ? 'Serve both' : 'Serve'));
}
// ---- after every render: place the ghost finger and the tip bubble on the board
let fxQ = 0;
function boardFX() { if (fxQ) return; fxQ = requestAnimationFrame(() => { fxQ = 0; try { placeGhost(); placeTip(); } catch (e) { console.error(e); } }); }
function curTurn() { return G ? G.round + '.' + G.turn : ''; }
function ghostTarget() {
  return null;   // the help kit draws the finger (the bulb), and only on request
  if (!G || !UI.started || UI.cards.length || UI.drag || UI.busy || G.phase !== 'pick' || UI.rsOpen) return null;
  const v = viewSeat(); if (v < 0 || !canPick()) return null;
  const t = curTurn();
  // the first time the Twin Sticks can be used: point at them, then at the dishes
  if (UI.tip && UI.tip.key === 'twinReady' && UI.tip.turn === t && !UI.twin) return $('#tbl .grp.usable');
  // a hint, or the very first grab of a newcomer: point at a good dish
  const first = !lsGet('kk_grab') && !UI.coach.seen.grabbed && UI.coach.level !== 'off';
  // the guided game: a good dish glows every turn (the finger only shows the very first grab)
  if (!first && UI.coach.level === 'full' && !(UI.rec && UI.rec.turn === t)) {
    try { const mv = KK.AI.choose(G, v, 'normal'); if (mv && mv.pick.length === 1) { UI.rec = { ids: mv.ids.slice(), pick: mv.pick.slice(), turn: t, auto: 2 }; renderBelt(); } } catch (e) { }
  }
  if (first && !(UI.rec && UI.rec.turn === t)) {
    // the first grab: the dish with the biggest green +N (the idea to copy)
    try { const hand = G.players[v].hand; let bi = 0, bg = -1; hand.forEach((id, i) => { const g = gainOf(v, [id]); if (g > bg) { bg = g; bi = i; } }); UI.rec = { ids: [hand[bi]], pick: [bi], turn: t, auto: 1 }; renderBelt(); } catch (e) { }
  }
  if (!(UI.rec && UI.rec.turn === t) || UI.rec.auto === 2) return null;
  if (UI.rec.pick.length === 2 && !UI.twin) return $('#tbl .grp.usable');
  const hand = G.players[v].hand, idx = UI.rec.pick.find(i => UI.sel.indexOf(i) < 0);
  return idx == null ? null : document.querySelector('#belt .hc[data-i="' + idx + '"]');
}
function placeGhost() {
  let g = $('#ghost'); const tg = ANIM ? ghostTarget() : null;
  if (!tg) { if (g) g.hidden = true; return; }
  if (!g) { g = h('div#ghost', { 'aria-hidden': 'true' }, h('div.gring'), h('div.gfin', { html: fingerSVG })); document.body.appendChild(g); }
  const r = tg.getBoundingClientRect(); if (!r.width) { g.hidden = true; return; }
  g.hidden = false; g.style.left = Math.round(r.left + r.width / 2) + 'px'; g.style.top = Math.round(r.top + r.height * .42) + 'px';
}
function tipTarget(tp) {
  if (tp.key === 'twinReady') return $('#tbl .grp.usable');
  if (!tp.type) return null;
  const same = k => k === tp.type || (ICONS[k] && ICONS[tp.type]);
  return [...document.querySelectorAll('#belt .hc[data-id]')].find(b => same(tkey(+b.dataset.id))) || null;
}
function placeTip() { const b = $('#tipb'); if (b) b.hidden = true; }   // no tip bubbles: the board and a ghost finger do the teaching
// ---- press and hold a dish: read it (two short lines); drag it up onto the table: grab it
const SHORT = { tempura: 'Pairs: two = 5', sashimi: 'Sets of three = 10', dumpling: '1, 3, 6, 10, 15 for 1-5 buns', roll1: 'Roll race: 1 icon', roll2: 'Roll race: 2 icons', roll3: 'Roll race: 3 icons', salmon: 'Nigiri: 2 (×3 on paste)', squid: 'Nigiri: 3 (×3 on paste)', egg: 'Nigiri: 1 (×3 on paste)', wasabi: 'Next nigiri ×3', chop: 'Later: take two dishes', pudding: 'End: most +6, fewest −6' };
function peekShow(b) {
  const id = +b.dataset.id; if (isNaN(id)) return; const k = tkey(id);
  let p = $('#peek'); if (!p) { p = h('div#peek', { 'aria-hidden': 'true' }); document.body.appendChild(p); }
  p.replaceChildren(h('b', TY[k].name), h('span', SHORT[k] || TY[k].ruleText)); p.hidden = false;
  const r = b.getBoundingClientRect(), pw = p.offsetWidth, ph = p.offsetHeight;
  p.style.left = Math.round(Math.max(8, Math.min(innerWidth - pw - 8, r.left + r.width / 2 - pw / 2))) + 'px'; p.style.top = Math.round(Math.max(8, r.top - ph - 26)) + 'px';
  b.classList.add('peeked'); snd('click', { vol: .3 });
}
function peekHide() { const p = $('#peek'); if (p) p.hidden = true; for (const e of $$('#belt .hc.peeked')) e.classList.remove('peeked'); }
function pxCardOf(b) { return PX.on && b && b.dataset.id != null ? PX.objs.get('h:' + b.dataset.id) : null; }
function dragStart(s, e) {
  buzz(6);
  const b = s.b, r = b.getBoundingClientRect(), id = +b.dataset.id;
  const c = h('div#dragc'); c.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
  c.appendChild(cardNode(tkey(id), Math.round(r.width))); document.body.appendChild(c);
  s.drag = { c, r }; UI.drag = true; b.classList.add('dragging');
  const o = pxCardOf(b); if (o) { o.a = .25; PX.dirty = true; }
  for (const x of $$('.seat.me .slot .sbox, .seat[data-seat="' + viewSeat() + '"] .slot .sbox')) x.classList.add('drop');
  placeGhost(); placeTip();
}
function dragMove(s, e) { const d = s.drag; d.c.style.transform = 'translate(' + (e.clientX - s.x) + 'px,' + (e.clientY - s.y) + 'px) rotate(' + Math.max(-12, Math.min(12, (e.clientX - s.x) / 8)) + 'deg) scale(1.08)'; }
function dragOver(s, e) { const w = $('#beltw'); return !!w && e.clientY < w.getBoundingClientRect().top - 4; }
function dragEnd(s, ok) {
  const d = s.drag; UI.drag = false; s.b.classList.remove('dragging');
  for (const x of $$('.slot .sbox.drop')) x.classList.remove('drop');
  const o = pxCardOf(s.b); if (o && !ok) { o.a = 1; PX.dirty = true; }
  if (ok) UI.flyFrom = d.c.getBoundingClientRect();
  d.c.remove();
}
(function () {
  let st = null;
  const noClick = () => { UI.noClick = Date.now() + 350; };
  document.addEventListener('pointerdown', e => {
    if (!G || !UI.started) return;
    if (UI.busy && e.target.closest && e.target.closest('#bd,#stage,#tbl,#belt,#dock,.seat')) hurry();
    const b = e.target.closest && e.target.closest('#belt .hc[data-up="1"]'); if (!b || (e.button && e.button !== 0)) return;
    st = { b, x: e.clientX, y: e.clientY, id: e.pointerId, drag: null, peek: false };
    st.tm = setTimeout(() => { if (st && !st.drag) { st.peek = true; peekShow(b); } }, 430);
  }, true);
  document.addEventListener('pointermove', e => {
    if (!st || e.pointerId !== st.id) return;
    const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!st.drag && !st.peek && Math.hypot(dx, dy) > 10) { clearTimeout(st.tm); if (dy < -12 && -dy > Math.abs(dx) && canPick()) dragStart(st, e); else { st = null; return; } }
    if (st.drag) { dragMove(st, e); e.preventDefault(); }
  }, { capture: true, passive: false });
  const end = (e, cancel) => {
    if (!st || e.pointerId !== st.id) return; clearTimeout(st.tm); const s = st; st = null;
    if (s.peek) { peekHide(); noClick(); return; }
    if (s.drag) { const ok = !cancel && dragOver(s, e) && canPick(); dragEnd(s, ok); noClick(); if (ok) tapHand(+s.b.dataset.i); else render(); }
  };
  document.addEventListener('pointerup', e => end(e, false), true);
  document.addEventListener('pointercancel', e => end(e, true), true);
  document.addEventListener('click', e => { if (UI.noClick && Date.now() < UI.noClick && e.target.closest && e.target.closest('#belt')) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('#belt .hc')) e.preventDefault(); }, true);
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#tipb')) { UI.tip = null; boardFX(); } });
  addEventListener('resize', boardFX);
  document.addEventListener('scroll', boardFX, { passive: true, capture: true });
})();
// tap the table during a reveal or a pass: everything still moving plays faster
function hurry() {
  if (UI.fast) return; UI.fast = true;
  try { for (const a of document.getAnimations()) if (a.playState === 'running') a.playbackRate = 3; } catch (e) { }
}
const spd = () => PACE * (AIDELAY > 0 ? Math.max(.5, AIDELAY / 650) : .5) * (UI.fast ? .35 : 1);
function anim(el, kf, o) { if (!el.animate || pxRM()) return Promise.resolve(); const a = el.animate(kf, o); if (UI.fast) a.playbackRate = 3; return new Promise(r => { a.onfinish = r; a.oncancel = r; setTimeout(r, (o.duration + (o.delay || 0)) / (UI.fast ? 3 : 1) + 400); }); }
// ---- the reveal stage: every diner's covered dish in a row in the middle of the table, a drum roll, all covers up at once
function stageOK() { return !!$('#tbl') && !!document.body.animate; }
function stageClear() { const s = $('#stage'); if (s) s.remove(); UI.cur = null; }
const cap1 = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
const signed = d => (d > 0 ? '+' : '\u2212') + Math.abs(d);
const whyOf = l => l ? l.why.map(w => w.replace(/^[+\u2212]\d+ /, '')).join(' and ') : '';
function revealCaption(sd, l, d) {
  const me = sd === viewSeat(), nm = me ? 'You' : pname(sd), why = whyOf(l);
  return nm + '|' + nm + (me ? ' serve ' : ' serves ') + (l ? l.served : 'a dish') + (d ? ': ' + signed(d) + (why ? ', ' + why : '') : '') + '.';
}
// The reveal plays in the hand's place, so every tray stays in view. ONE diner at a time: their covered dish, the cover lifts, what it scores
// in words, then the dish travels to their tray and their score changes. Only then the next diner. A tap hurries the current step.
async function stageReveal(picks, tok, before, after) {
  stageClear();
  const bd = $('#bd'), bw = $('#beltw'), f = focusSeat(), np = picks.length, done = new Set(), partial = () => before.map((t, i) => done.has(i) ? after[i] : t);
  const B = bd.getBoundingClientRect(), Z = bw.getBoundingClientRect(), st = h('div#stage', { 'aria-label': 'Reveal' });
  st.style.top = Math.round(Z.top - B.top) + 'px'; st.style.height = Math.round(B.bottom - Z.top) + 'px'; bd.appendChild(st);
  if (PX.on) for (const o of [...PX.objs.values()]) if (o.kind === 'card' && o.detached) pxKill(o);   // your dish is on the stage now
  const SH = Z.height, big = Math.max(56, Math.min(isPh() ? 150 : 170, Math.floor((SH - 24) / 1.4)));
  for (let k = 0; k < np; k++) {
    const s = (f + k) % np, pk = picks.find(p => p.seat === s); if (!pk) continue;
    UI.fast = false; UI.cur = s; if (UI.fz.slots) UI.fz.slots[s] = { mode: 'gone' }; render();
    // what THIS dish changes, with the trays as they stand right now
    const t0 = partial(); done.add(s); const t1 = partial(), news = buildNews(t0, t1, [pk], UI.fz.scoring);
    const n = pk.cards.length, cw = n > 1 ? Math.min(big, Math.floor(B.width * .27)) : big, l = news.lines[0], d = l.d;
    const host = h('div.shost'); host.style.width = (n > 1 ? cw * 2 + 4 : cw) + 'px'; host.style.height = Math.round(cw * 1.4) + 'px';
    pk.cards.forEach(c => { const e = h('div.sdish'); e.style.width = cw + 'px'; e.style.height = Math.round(cw * 1.4) + 'px'; e.appendChild(cardNode(c.key, cw)); host.appendChild(e); });
    const av = h('div.sav'); av.appendChild(avN(s, 96));
    const side = h('div.sside', h('div.snm', av, h('span', pname(s))));
    const pod = h('div.pod.cur' + (s === viewSeat() ? '.me' : ''), { style: '--pc:' + pcol(s).c }, host, side);
    st.replaceChildren(pod);
    if (s !== viewSeat() || hotSeat()) { const cover = KIT.clocheOn(host); say(pname(s) + '|' + pname(s) + ' serves \u2026'); await hold(400); if (tok !== UI.seq) return stageClear(); snd('cloche'); cover.lift({ delay: 0 }); }   // no cover on your own dish: you know it
    say(revealCaption(s, l, d));
    const why = whyOf(l);
    side.appendChild(h('div.sgain' + (d < 0 ? '.neg' : d === 0 ? '.z' : ''), d ? signed(d) + (Math.abs(d) === 1 ? ' point' : ' points') : 'No points yet', d && why ? h('small', cap1(why)) : !d && l && l.notes[0] ? h('small', cap1(l.notes[0])) : null));
    pod.classList.add('done'); if (d > 0) snd('coin', { vol: .5 });
    await hold(1300); if (tok !== UI.seq) return stageClear();
    // the dish travels to its diner's tray
    const ctr = document.querySelector('.seat[data-seat="' + s + '"] .ctr'), to = ctr && ctr.getBoundingClientRect(), fr = host.getBoundingClientRect(), pd = ctr ? parseFloat(getComputedStyle(ctr).getPropertyValue('--pd')) || 44 : 44;
    if (to && to.width) {
      const cx = to.left + to.width / 2, cy = to.top + to.height / 2, sc = pd / cw;
      const fl = h('div.flyc.serve'); fl.style.cssText = 'left:' + fr.left + 'px;top:' + fr.top + 'px;width:' + fr.width + 'px;height:' + fr.height + 'px;display:flex;gap:4px';
      pk.cards.forEach(c => { const e = h('div'); e.style.width = cw + 'px'; e.appendChild(plateN(c.key, cw)); fl.appendChild(e); }); document.body.appendChild(fl); host.style.visibility = 'hidden';
      await anim(fl, [{ transform: 'none' }, { transform: 'translate(' + (cx - fr.left - fr.width / 2) + 'px,' + (cy - fr.top - cw / 2) + 'px) scale(' + sc + ')' }], { duration: 500, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' });
      fl.remove(); if (tok !== UI.seq) return stageClear();
      if (PX.on) PX.landFrom = { x: cx - B.left - pd / 2, y: cy - B.top - pd / 2, w: pd, h: pd * 1.4 };
    }
    UI.fz.tables = t1; UI.land = new Set(pk.cards.map(c => s + '|' + keyOfCard(c)));
    render(); snd('clink'); await hold(300); if (tok !== UI.seq) return stageClear();
  }
  // the rivals' dishes are on their trays: the table waits for a tap (Menu > Speed > Fast plays on by itself)
  if (picks.some(p => p.seat !== viewSeat()) && viewSeat() >= 0 && !hotSeat() && !NET.on && UI.mode !== 'tutorial' && AIDELAY > 150 && !(window.GXST && GXST.active())) await tapToGoOn(st, tok);
  if (tok !== UI.seq) return stageClear();
  markCur(null);
}
// a tap anywhere goes on; the top bar, menus and drawers keep working while the table waits
function tapToGoOn(st, tok) {
  st.appendChild(h('button.goon', { type: 'button' }, 'Tap to go on'));
  return new Promise(res => {
    const done = () => { clearInterval(iv); document.removeEventListener('click', on, true); const b = st.querySelector('.goon'); if (b) b.remove(); res(); };
    const on = e => { if (!e.target.closest || !e.target.closest('#bd')) return; e.stopPropagation(); e.preventDefault(); done(); };
    const iv = setInterval(() => { if (tok !== UI.seq || AIDELAY <= 150) done(); }, 200);
    document.addEventListener('click', on, true);
  });
}
// ---- the hands pass along the belt, in two steps: yours goes to the next diner, then the previous diner's hand comes to you.
// A hand nobody may see is drawn like every other hidden dish: under a cover, with the number of dishes on it.
async function passAlong(sizes) {
  const np = G.np, f = focusSeat(), nx = (f + 1) % np, pv = (f + np - 1) % np, mine = viewSeat() >= 0, me = mine && !hotSeat();
  const avR = s => { const e = document.querySelector('.seat[data-seat="' + s + '"] .sh .av'); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
  const bwEl = $('#beltw'); if (!bwEl) return; const bw = bwEl.getBoundingClientRect();
  const belt = $('#belt'), cards = [...belt.querySelectorAll('.hc')].filter(b => b.getBoundingClientRect().width), keep = []; UI.passKeep = keep;
  const cnt = s => sizes && sizes[s] != null ? sizes[s] : cards.length, sp = AIDELAY > 0 ? Math.max(.35, AIDELAY / 650) : .35, D1 = 800 * sp;
  const packet = (w, n) => { const el = h('div.pkt'); el.style.cssText = 'left:0;top:0;width:' + w + 'px;height:' + Math.round(w * 1.2) + 'px'; el.innerHTML = KIT.clocheImg({ w }); el.appendChild(h('b', String(n))); document.body.appendChild(el); keep.push(el); return el; };
  const at = (p, w, s) => 'translate(' + (p.x - w / 2) + 'px,' + (p.y - w * .6) + 'px) scale(' + (s || 1) + ')';
  UI.fast = false; snd('pass');
  if (PX.on) for (const o of [...PX.objs.values()]) if (o.kind === 'card' && !o.detached) pxKill(o);
  belt.style.visibility = 'hidden';
  say('Hands pass|' + (me ? 'You pass ' + dishes(cnt(f)) + ' to ' + pname(nx) + '.' : 'Every hand moves one diner on.'));
  const to = avR(nx), from = avR(pv), jobs = [];
  cards.forEach((b, k) => {
    const r = b.getBoundingClientRect(), id = b.dataset.id, c = h('div.flyc.pass'); c.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
    c.appendChild(id != null ? plateN(tkey(+id), Math.round(r.width)) : backN(Math.round(r.width))); document.body.appendChild(c); keep.push(c);
    const end = to ? 'translate(' + (to.x - (r.left + r.width / 2)) + 'px,' + (to.y - (r.top + r.width / 2)) + 'px) scale(' + Math.max(.2, 34 / r.width) + ')' : 'translate(-60vw,0)';
    jobs.push(anim(c, [{ transform: 'none', opacity: 1 }, { transform: end, opacity: 1, offset: .92 }, { transform: end, opacity: 0 }], { duration: D1, easing: 'cubic-bezier(.45,0,.2,1)', delay: k * 30 * sp, fill: 'both' }));
  });
  for (let s = 0; s < np; s++) {   // the other diners' hands move at the same time
    if (s === f || s === pv && me) continue; const a = avR(s), b = avR((s + 1) % np); if (!a || !b) continue; const w = 40;
    jobs.push(anim(packet(w, cnt(s)), [{ transform: at(a, w), opacity: 1 }, { transform: at(b, w), opacity: 1, offset: .92 }, { transform: at(b, w), opacity: 0 }], { duration: D1, easing: 'ease-in-out', fill: 'both' }));
  }
  await Promise.all(jobs); keep.splice(0).forEach(e => e.remove()); await hold(400);
  if (!me || !from || np < 2) return;
  UI.fast = false; say('Hands pass|' + pname(pv) + ' passes ' + dishes(cnt(pv)) + ' to you.');
  const w = Math.min(120, Math.round(bw.height * .5)), mid = { x: bw.left + bw.width / 2, y: bw.top + bw.height / 2 };
  await anim(packet(w, cnt(pv)), [{ transform: at(from, w, .35) }, { transform: at(mid, w) }], { duration: D1, easing: 'cubic-bezier(.3,.1,.2,1)', fill: 'both' });
  if (pxRM()) { const e = keep[keep.length - 1]; if (e) e.style.transform = at(mid, w); }
  await hold(450);
}
function passDone() {
  const b = $('#belt'); if (b) b.style.visibility = '';
  if (UI.passKeep) { const k = UI.passKeep; UI.passKeep = null; setTimeout(() => k.forEach(e => e.remove()), 120); }
}
// ---- the guide card: a portrait and two short lines (the tutorial reaction beats, the quick game opening, the result)
function portraitEl(who, px) {
  const w = who || ST.guide, el = h('span.kkport', { style: 'width:' + px + 'px;height:' + px + 'px;background:' + w.color }, h('i', w.name.replace(/^Auntie /, '').charAt(0)));
  const im = new Image(); im.alt = ''; im.src = MEDIA + w.portrait; im.onload = () => { el.appendChild(im); }; return el;
}
function guideSay(text, ms, who) {
  let g = $('#kkguide'); if (!g) { g = h('div#kkguide', { role: 'status', 'aria-live': 'polite' }); document.body.appendChild(g); }
  clearTimeout(guideSay.t); g.replaceChildren(portraitEl(who, 40), h('div.kgt', h('b', (who || ST.guide).name), h('span', text))); g.classList.remove('on'); void g.offsetWidth; g.classList.add('on');
  guideSay.t = setTimeout(() => g.classList.remove('on'), ms || 3200);
}
function guideHide() { const g = $('#kkguide'); if (g) g.classList.remove('on'); }
// the tutorial bubble gets the guide's portrait (code-drawn disc, painted portrait on top when the file is there)
new MutationObserver(() => { const b = document.querySelector('.gxt-bub'); if (b && !b.querySelector('.kkport')) b.insertBefore(portraitEl(null, 40), b.firstChild); }).observe(document.body, { childList: true, subtree: true });
