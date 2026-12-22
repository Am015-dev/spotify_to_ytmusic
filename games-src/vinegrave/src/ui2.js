// ===================== part 2: the slip at the place, input, my move, the rival's move, how pieces travel =====================
// ---------------------------------------------------------------- the slip: what it costs and gives, at the place itself, before I commit
function pick(k, x) {
  if (!G) return; const same = UI.sel && UI.sel.k === k && UI.sel.x === x; if (same) { UI.sel = null; render(); return; }
  const ms = movesFor(k, x), m = ms[0], s = { k, x, at: turnKey(), go: m && k === 'site' && m.t !== 'beat' ? m : null };
  if (s.go && !G.q) { const pl = VG.payPlan(G, UI.view, G.sites[x].cost); s.pay = pl ? pl.cards : []; }
  if (!myTurn()) { peek(k, x); return; }
  UI.sel = s; sfx.play('tap'); render();
}
function selEl(S) { return S.k === 'site' ? $(`.site[data-i="${S.x}"]`) : S.k === 'hand' ? $(`#hand .cd[data-i="${S.x}"]`) : S.k === 'row' ? $(`#row .cd[data-r="${S.x}"]`) : S.k === 'track' ? $('#track') : S.k === 'res' ? $(`.rc[data-k="${S.x}"]`) : S.k === 'deck' ? $('#deck') : S.k === 'shr' ? $('#shr') : $(`#extra [data-a="${S.k}"][data-k="${S.x}"]`); }
function peek(k, x) { UI.sel = null; const S = { k, x }; showSlip(slipFor(S, []), selEl(S)); }   // every piece explains itself, also on the rival's turn (3.5b)
function openSlip() { const S = UI.sel; showSlip(slipFor(S, movesFor(S.k, S.x)), selEl(S)); }
function closeSlip() { const s = $('#slip'); if (!s.hidden) { s.hidden = true; s.innerHTML = ''; } }
function showSlip(h, el) {
  const s = $('#slip'); if (!h || !el) return closeSlip(); s.innerHTML = h; s.hidden = false; s.style.left = s.style.top = '0px';
  const z = parseFloat(document.documentElement.style.zoom) || 1, r = el.getBoundingClientRect(), a = { l: r.left / z, t: r.top / z, r: r.right / z, b: r.bottom / z }, W = innerWidth / z, H = innerHeight / z, w = s.offsetWidth, h2 = s.offsetHeight, top = 56, dock = phone() ? $('#dock').getBoundingClientRect().top / z : H;
  let x, y; const cx = (a.l + a.r) / 2, low = el.closest('#dock') ? a.t - 8 : Math.max(dock - 8, 0);
  if (a.t - top - 8 >= h2) y = a.t - h2 - 8; else if (low - a.b >= h2 + 8 && !el.closest('#dock')) y = a.b + 8; else y = null;
  if (y != null) x = cx - w / 2; else { y = Math.max(top, Math.min((a.t + a.b) / 2 - h2 / 2, low - h2)); x = a.r + 10 + w <= W ? a.r + 10 : a.l - 10 - w >= 0 ? a.l - 10 - w : W - w - 8; }
  s.style.left = Math.max(8, Math.min(W - w - 8, x)) + 'px'; s.style.top = Math.max(8, y) + 'px';
}
const pg = (pay, get) => `<dl>${pay ? `<div><dt>You pay</dt><dd>${pay}</dd></div>` : ''}<div><dt>You get</dt><dd>${get}</dd></div></dl>`;
const W1 = r => Object.keys(r).filter(k => r[k]).map(k => `<span class="g">${ic(k)}<b>${r[k]} ${rw(k, r[k])}</b></span>`).join('');
const star = n => `<span class="g">${ic('star', 'points')}<b>${pts(n)}</b></span>`;
function payHTML(pl) { const me = G.p[UI.view]; return (pl.cards || []).map(i => { const c = V.CARDS[me.hand[i]]; return `<span class="g">${ic(c.tr)}<b>${esc(c.name)}</b></span>`; }).join('') + (pl.coins ? `<span class="g">${ic('plane')}<b>${pl.coins} coins for a Plane</b></span>` : ''); }
function whyNotSite(x) {
  const me = G.p[UI.view]; if (!myTurn()) return ''; if (x.occ === UI.view) return 'Your explorer is here.'; if (x.occ !== -1) return short(x.occ) + ' is here this round.'; if (!me.ex) return 'Both your explorers are out.';
  if (!x.tile && me.res.compass < V.DISC[x.lvl]) return `You need ${V.DISC[x.lvl]} compasses. You have ${me.res.compass}.`;
  return 'No card in your hand pays this trip. 2 coins hire a Plane.';
}
function slipFor(S, ms) {
  const me = G.p[UI.view], m = ms[0], btn = (m, l) => mvBtn(m, l, 'go', 'gobtn'), no = t => t ? `<p class="no">${esc(t)}</p>` : '';
  if (S.k === 'site') {
    const x = G.sites[S.x], T = x.tile && V.SITE[x.tile], gd = x.guard && V.GUARD[x.guard]; let h = `<h3>${esc(siteName(x))}</h3>`;
    if (m && m.t === 'ans') return h + pg('', W1(T.rew)) + btn(m, 'Dig here');
    if (gd) h += `<div class="grow">${PIC.guard(x.guard)}<p><b>${esc(gd.name)}</b><br>Beat it: 5 points. If you stay beside it, you take a Dread card.</p></div>`;
    if (gd && (x.occ === UI.view || x.occ !== -1)) return h + pg(W1(gd.cost), star(5) + `<span class="g"><b>later, once: ${esc(V.opText(gd.boon))}</b></span>`) + (m ? btn(m, 'Beat it') : no(x.occ === UI.view ? (VG.has(me, gd.cost) ? '' : 'You cannot pay this yet.') : whyNotSite(x)));
    const pl = VG.payPlan(G, UI.view, x.cost), pay = (T ? '' : W1({ compass: V.DISC[x.lvl] })) + (m && pl ? payHTML(pl) : x.cost.map(t => `<span class="g">${ic(t)}<b>${V.TNAME[t]}</b></span>`).join(''));
    if (T) return h + pg(pay, W1(T.rew)) + (m && noGain(S.x) ? '<p>You gain nothing: the coins pay the trip.</p>' : '') + (m ? btn(m, 'Dig here') : no(whyNotSite(x)));
    return h + pg(pay, `<span class="g">${ic('idol')}<b>an idol, 3 points</b></span><span class="g"><b>its gift and the loot</b></span>`) + '<p>A guardian wakes here.</p>' + (m ? btn(m, 'Discover it') : no(whyNotSite(x)));
  }
  if (S.k === 'hand' || S.k === 'row') {
    const id = S.k === 'hand' ? me.hand[S.x] : G.row[S.x]; if (!id) return ''; const c = V.CARDS[id], buy = S.k === 'row', cost = buy ? VG.cardCost(id) : c.t === 'art' ? { tablet: 1 } : null;
    let h = `<div class="big">${PIC.obj(id)}<h3>${esc(c.name)}</h3></div>`;
    if (c.t === 'fear') return h + '<p>Costs you 1 point at the end. Use it up: it still pays one Boot trip.</p>' + `<p class="tv">${ic(c.tr)} Pays a ${V.TNAME[c.tr]} trip</p>`;
    let off = 0; if (buy && G.q && G.q.h === 'buy') off = G.q.d.o; if (off) Object.keys(cost).forEach(k => { cost[k] = Math.max(0, cost[k] - off); });
    h += pg(cost ? W1(cost) || '<b>nothing</b>' : '', `<span class="g"><b>${esc(cap1(V.opText(c.ops)))}</b></span>`);
    h += `<p class="tv">${ic(c.tr)} ${buy ? (c.t === 'item' ? 'Goes under your deck and comes back later.' : 'Works at once. Later it costs a tablet.') : 'Or keep it: it can pay a ' + V.TNAME[c.tr] + ' trip.'}${c.vp ? ' ' + pts(c.vp) + '.' : ''}</p>`;
    return h + (m ? btn(m, buy ? 'Buy it' : 'Play it') : no(!myTurn() || G.q ? '' : buy ? 'You have ' + me.res[Object.keys(cost)[0]] + ' ' + rw(Object.keys(cost)[0], me.res[Object.keys(cost)[0]]) + '.' : c.t === 'art' ? 'You have no tablet to pay with.' : ''));
  }
  if (S.k === 'track') {
    let h = '<h3>The climb</h3>'; const step = (k, r, mv) => { if (r > V.TOP || (k === 'n' && r >= V.TOP)) return ''; const T = V.TRACK[r], VP = k === 'g' ? V.GLASS_VP : V.NOTE_VP, d = VP[r] - VP[r - 1], f = k === 'g' && V.FIRST[r] && !(G.firstTaken || {})[r] ? V.FIRST[r] : null;
      return `<section>${k === 'g' ? PIC.glass(HEX[UI.view]) : PIC.note(HEX[UI.view])}<div><b>${k === 'g' ? 'Magnifier' : 'Notebook'} to ${r === V.TOP ? 'the temple' : 'step ' + r}</b>${pg(W1(T.cost), W1(T.bonus) + (d ? star(d) : '') + (f ? `<span class="g"><b>first there: ${esc(resWords(f))}</b></span>` : ''))}${mv ? mvBtn(mv, 'Climb', 'go', k === 'g' || !ms.some(q => q.k === 'g' && q.t === 'res') ? 'gobtn' : '') : no(!myTurn() ? '' : k === 'n' && me.note >= me.glass ? 'It must stay behind the magnifier.' : 'You cannot pay this yet.')}</div></section>`; };
    if (me.glass < V.TOP) h += step('g', me.glass + 1, ms.find(q => q.t === 'res' && q.k === 'g')); h += step('n', me.note + 1, ms.find(q => q.t === 'res' && q.k === 'n'));
    if (me.glass >= V.TOP) h += '<p><b>You are in the temple.</b> Take a tile for points:</p><div class="tiles">' + V.TEMPLE.map((t, k) => { const mv = ms.find(q => q.t === 'temple' && q.k === k), l = `<span class="g"><b>${t.vp}</b>${ic('star', 'points')}</span><small>for</small>${price(t.cost)}`; return mv ? mvBtn(mv, l, 'go tile') : `<button type="button" class="btn tile" disabled>${G.temple[k] ? l : 'All taken'}</button>`; }).join('') + '</div>';
    return h;
  }
  if (S.k === 'idol') { const d = me.idols[S.x], I = V.IDOL[d.id]; return `<div class="big">${PIC.idol(d.id)}<h3>${esc(I.name)}</h3></div><p>3 points at the end.${d.used ? ' It stands in a shrine.' : ' Set it in a shrine for one gift. It costs no turn.'}</p>` + (ms.length ? `<div class="gifts">${ms.map(q => mvBtn(q, V.SHRINE[q.sh].ops[0].g ? V.SHRINE[q.sh].ops.map(o => price(o.g)).join('') : 'Drop a card', 'gift')).join('')}</div><p class="sm">Each empty shrine is worth 1 or 2 points too.</p>` : ''); }
  if (S.k === 'guard') { const d = me.guards[S.x], I = V.GUARD[d.id]; return `<div class="big">${PIC.guard(d.id)}<h3>${esc(I.name)}</h3></div><p>You beat it: 5 points.</p>` + (d.used ? '<p>Its gift is used.</p>' : `<p>Its gift, once: ${esc(V.opText(I.boon))}.</p>` + (m ? btn(m, 'Use the gift') : '')); }
  if (S.k === 'res') { const where = V.CAMP.filter(c => c.rew[S.x]).map(c => c.name).join(' or '); return `<div class="big">${PIC.res(S.x)}<h3>${esc(cap1(PL[S.x]))}</h3></div><p>${{ coin: 'Buy items. 2 coins hire a Plane.', compass: 'Discover ruins and buy artifacts.', tablet: 'Climb, and play artifacts from your hand.', arrow: 'Beat guardians and climb.', jewel: 'Climb high and buy temple tiles.' }[S.x]}</p><p class="sm">${where ? 'Dig for them at the ' + esc(where) + '.' : 'From ruins, guardians and cards.'}</p>`; }
  if (S.k === 'shr') return `<h3>Your shrines</h3><p>Set an idol in one for a gift. An empty shrine is worth its points at the end: 1, 1, 1 and 2.</p><p class="sm">Idols are 3 points each, in a shrine or not.</p>`;
  if (S.k === 'deck') { const n = {}; me.deck.concat(me.play, me.disc).forEach(id => { n[id] = (n[id] || 0) + 1; }); return `<h3>Your deck</h3><p>${me.deck.length} to draw. ${me.play.length} played this round go under it.</p><p class="sm">You own: ${Object.keys(n).map(id => esc(V.CARDS[id].name) + (n[id] > 1 ? ' x' + n[id] : '')).join(', ')}</p>`; }
  return '';
}
// a question from a card: drop a card, or choose one of two
function renderQ(q) {
  const b = $('#qbox'); if (!q || (q.h !== 'exile' && q.h !== 'or')) { b.hidden = true; b.innerHTML = ''; return; } const ms = VG.moves(G), p = G.p[UI.view];
  b.innerHTML = q.h === 'or' ? `<h3>Choose one</h3><div class="ch">${q.d.opts.map((o, i) => { const m = ms.find(x => x.v === i); return m ? mvBtn(m, effHTML(o) || 'Nothing', 'gift') : `<button type="button" class="btn gift" disabled>${effHTML(o)}</button>`; }).join('')}</div>`
    : `<h3>Drop a card for good</h3><p>A Dread card costs a point, so drop that first.</p><div class="ch cds">${ms.filter(m => m.v).sort((a, c) => (idAt(p, c.v) === 'dread') - (idAt(p, a.v) === 'dread')).map(m => cardHTML(idAt(p, m.v), { glow: idAt(p, m.v) === 'dread' }).replace('<button type="button"', `<button type="button" data-a="mv" data-m="${mvIndex(m)}"`)).join('')}</div>${mvBtn({ t: 'ans', v: null }, 'Keep them all', 'alt')}`;
  b.hidden = false;
}
const idAt = (p, v) => (v.z === 'hand' ? p.hand : v.z === 'play' ? p.play : p.disc)[v.i];
// ---------------------------------------------------------------- input: tap a place, a card, a step; or carry the pawn or card there
const UIACT = {};
UIACT.site = t => pick('site', +t.dataset.i); UIACT.hand = t => pick('hand', +t.dataset.i); UIACT.row = t => pick('row', +t.dataset.r); UIACT.track = () => pick('track'); UIACT.idol = t => pick('idol', +t.dataset.k); UIACT.guard = t => pick('guard', +t.dataset.k); UIACT.res = t => peek('res', t.dataset.k); UIACT.deck = () => peek('deck'); UIACT.shr = () => peek('shr');
UIACT.pawn = () => { UI.sel = null; render(); $$('.site.glow').forEach(e => { e.classList.add('call'); setTimeout(() => e.classList.remove('call'), 900); }); };
UIACT.idea = t => { const d = UI.ideas[+t.dataset.n]; if (!d) return; if (d.sel.k === 'row') UI.stall = true; else UI.stall = false; UI.sel = null; if (d.sel.k === 'row') render(); pick(d.sel.k, d.sel.x); };
UIACT.stall = () => { UI.stall = !UI.stall; UI.sel = null; render(); }; UIACT.stallx = () => { UI.stall = false; UI.sel = null; render(); };
UIACT.mv = t => act(UI.mv[+t.dataset.m]);
UIACT.undo = () => undo(); UIACT.replay = () => replay(); UIACT.skip = () => { UI.skip = true; hurry(); };
function act(m) { if (!m || !myTurn()) return; UI.sel = null; try { GX.buzz && GX.buzz(12); } catch (x) { } closeSlip(); doMove(m); }
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-a]'); sfx.unlock();
  if (t && UIACT[t.dataset.a] && !t.disabled) { UIACT[t.dataset.a](t, e); return; }
  if (!$('#slip').hidden && !e.target.closest('#slip')) { if (UI.sel) { UI.sel = null; render(); } else closeSlip(); }
});
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('#fx').hidden) fxHide(); else if (UI.sel || !$('#slip').hidden) { UI.sel = null; closeSlip(); if (G) render(); } else if (UI.stall) UIACT.stallx(); });
const DR = { d: null, sup: 0 };
document.addEventListener('pointerdown', e => { const s = e.target.closest && e.target.closest('#hand .cd, .pawn.mine, #row .cd'); if (!s || e.button > 0 || !myTurn() || G.q) return; DR.d = { src: s, id: e.pointerId, x: e.clientX, y: e.clientY, k: s.classList.contains('pawn') ? 'pawn' : s.closest('#row') ? 'row' : 'hand', r: s.getBoundingClientRect() }; });
document.addEventListener('pointermove', e => {
  const D = DR.d; if (!D || e.pointerId !== D.id) return; const dx = e.clientX - D.x, dy = e.clientY - D.y;
  if (!D.g) { if (Math.hypot(dx, dy) < 12) return; UI.sel = null; closeSlip(); D.g = document.createElement('div'); D.g.className = 'carry'; D.g.innerHTML = D.src.outerHTML; D.g.style.cssText = `left:${D.r.left}px;top:${D.r.top}px;width:${D.r.width}px;height:${D.r.height}px`; document.body.appendChild(D.g); D.src.style.opacity = .3; document.body.classList.add('carrying', 'c-' + D.k); }
  D.g.style.transform = `translate(${dx}px,${dy - (e.pointerType === 'touch' ? 24 : 0)}px) scale(1.08)`; const el = document.elementFromPoint(e.clientX, e.clientY - (e.pointerType === 'touch' ? 24 : 0)), t = el && el.closest('.site.glow'); $$('.site.over').forEach(x => x !== t && x.classList.remove('over')); if (t && D.k === 'pawn') t.classList.add('over');
}, { passive: true });
function drop(e, off) {
  const D = DR.d; if (!D || e.pointerId !== D.id) return; DR.d = null; if (!D.g) return; DR.sup = Date.now(); D.g.remove(); D.src.style.opacity = ''; document.body.classList.remove('carrying', 'c-' + D.k); $$('.site.over').forEach(x => x.classList.remove('over')); if (off) return;
  const el = document.elementFromPoint(e.clientX, e.clientY - (e.pointerType === 'touch' ? 24 : 0)); if (!el) return;
  if (D.k === 'pawn') { const t = el.closest('.site'); if (t) { UI.sel = null; pick('site', +t.dataset.i); } }   // the pawn stands there; the slip says what it costs before it is final
  else if (D.k === 'hand' && !el.closest('#dock')) { const m = movesFor('hand', +D.src.dataset.i)[0]; if (m) act(m); else pick('hand', +D.src.dataset.i); }
  else if (D.k === 'row' && el.closest('#dock')) { const m = movesFor('row', +D.src.dataset.r)[0]; if (m) act(m); else pick('row', +D.src.dataset.r); }
}
document.addEventListener('pointerup', e => drop(e, false), true); document.addEventListener('pointercancel', e => drop(e, true), true);
document.addEventListener('click', e => { if (Date.now() - DR.sup < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
// ---------------------------------------------------------------- my move
const deep = o => JSON.parse(JSON.stringify(o));
function hiddenKey(g) { return [g.items.length, g.arts.length, g.s1.length, g.s2.length, g.guards.length, g.idols.length, g.round, g.p.map(p => p.deck.length).join()].join('|'); }
function canUndo() { return !!UI.undo && !G.q && UI.humans.length === 1 && !UI.camp && !inLesson() && (UI.mode === 'first' ? UI.undo.round === G.round : hiddenKey(UI.undo) === hiddenKey(G)); }
function undo() { if (!canUndo() || UI.busy) return; G = UI.undo; UI.undo = null; UI.seen = []; UI.rung = {}; UI.lastR = ''; UI.tip = ''; UI.sel = null; save(); render(); toast('Taken back.'); }
function doMove(m) {
  if (!G) return; const s = VG.actor(G), was = deep(G), free = m.free || m.t === 'boon' || m.t === 'idol' || m.t === 'ans';
  if (!free) { UI.undo = was; UI.seen = []; UI.rung = {}; UI.lastR = ''; UI.fresh = null; UI.skip = false; if (typeof firstRate === 'function') firstRate(m); }
  const wide = !phone(); if (m.t === 'buy' || (m.t === 'ans' && G.q.h === 'buy')) { if (!wide) UI.stallAfter = true; } else UI.stall = false;
  const F = before(m, s), r = VG.apply(G, m); if (!r.ok) { render(); return; }
  UI.busy = true; UI.showing = s; save(); render(); say(capMine(m, was)); const d = travel(m, s, was, F);
  wait(d, () => { if (UI.stallAfter) { UI.stall = false; UI.stallAfter = false; } found(was, s, () => { UI.busy = false; UI.showing = null; after(was); }); });
}
function capMine(m, g) { return caption(m, 0, g).replace(/^\S+ /, 'You ').replace(/^You (\w+?)(es|s) /, (a, w, e) => 'You ' + ({ send: 'send', play: 'play', discover: 'discover', beat: 'beat', buy: 'buy', climb: 'climb', take: 'take', tak: 'take', pass: 'pass', use: 'use', us: 'use', set: 'set', choose: 'choose', choos: 'choose' }[w] || w) + ' '); }
function after(was) {
  if (!G) return; render();
  if (G.phase === 'over') { if (UI.mode === 'first') firstDone(); else clearSave(); wait(UI.fast ? 0 : 900, () => showResult()); return; }
  if (was && was.round !== G.round && roundCard(was)) return;
  goOn();
}
function goOn() {
  const s = VG.actor(G); if (!isHuman(s)) { rivalMove(); return; }
  UI.skip = false; if (s !== UI.view) { if (UI.humans.length > 1) { showPass(s); return; } UI.view = s; }
  render(); idleHelp();
}
// ---------------------------------------------------------------- the rival plays on the table: point, move, say it, let it rest. A tap hurries it.
const PACE = { calm: 1, fast: .45, wait: 1 };
const beatMs = ms => UI.fast || UI.skip ? 0 : Math.round(ms * (PACE[UI.prefs.pace || 'calm'] || 1));
function wait(ms, fn) { clearTimeout(wait.t); wait.fn = fn; wait.t = setTimeout(() => { wait.fn = null; fn(); }, UI.fast ? 0 : ms); }
function hurry() { const f = wait.fn; if (!f) return; wait.fn = null; clearTimeout(wait.t); f(); }
document.addEventListener('pointerdown', e => { if (!G || !wait.fn || !UI.busy || !$('#fx').hidden || !UI.rivalOn || (e.target.closest && e.target.closest('.gx-drawer,.gx-scrim,.gx-bar,.ov,#slip,#pacts'))) return; UI.held = false; hurry(); }, true);
function rivalMove() {
  if (!G || G.phase !== 'play') return; const s = VG.actor(G); if (isHuman(s)) return goOn();
  UI.busy = true; UI.rivalOn = true; if (UI.prefs.pace !== 'wait') UI.held = false; render();
  const m = VAI.choose(G, G.p[s].ai || 'normal') || VG.moves(G).find(x => x.t === 'pass'), was = deep(G);
  showStep(m, s, was, g => { const r = VG.apply(g, m); if (!r.ok) { const ms = VG.moves(g); VG.apply(g, ms.find(x => x.t === 'pass') || ms[ms.length - 1]); } save(); }, res => { UI.seen.push({ was, m, s }); if (UI.seen.length > 6) UI.seen.shift(); UI.rivalOn = false; UI.busy = false; after(was); });
}
/* one rival step on the table. run(G) changes the state; done() after the rest. Used live and by "Show again". */
function showStep(m, s, was, run, done) {
  const free = m.free || m.t === 'ans', key = ringKey(m), text = caption(m, s, was);
  if (UI.fast || UI.skip) { run(G); note1(m, s, was, key); done(); return; }
  UI.showing = s; tell(s); say(text); if (key) { UI.rung[key] = 1; const e = keyEl(key); if (e) e.classList.add('rung'); }
  if (m.t === 'buy' && phone() && gate() >= 2) { UI.stall = true; document.body.classList.add('stall-open'); }
  wait(beatMs(m.t === 'pass' ? 200 : 800), () => {
    const F = before(m, s); run(G); render(); say(text, gainLine(was, s)); const d = travel(m, s, was, F);
    wait(beatMs(d + (m.t === 'pass' ? 900 : free ? 800 : 1500)), () => { note1(m, s, was, key); UI.stall = false; UI.showing = null; done(); });
  });
}
function note1(m, s, was, key) { if (key) UI.rung[key] = 1; const t = gainLine(was, s); UI.lastR = (m.t === 'pass' ? short(s) + ' passed.' : caption(m, s, was).replace(/\.$/, '') + (t ? ': ' + t : '') + '.').replace(/!\./, '!').replace(/!:/, ':'); if (was.round !== G.round) UI.lastR = ''; }
const ringKey = m => m.s != null ? 's' + m.s : m.t === 'buy' ? 'm' + m.r : '';
const keyEl = k => k[0] === 's' ? $(`.site[data-i="${k.slice(1)}"]`) : k[0] === 'm' ? $(`#row .cd[data-r="${k.slice(1)}"]`) : null;
function replay() {   // his turn once more, on the same table; nothing changes
  if (!myTurn() || !UI.seen.length) return; const now = G, L = UI.seen.slice(); UI.busy = true; UI.rivalOn = true; UI.rung = {}; let i = 0;
  const next = () => { if (i >= L.length) { G = now; UI.busy = false; UI.rivalOn = false; render(); return; } const st = L[i++]; G = deep(st.was); render(); showStep(st.m, st.s, st.was, g => VG.apply(g, st.m), next); }; next();
}
// ---------------------------------------------------------------- what changed, in words
function caption(m, s, g) {
  const n = short(s), p = g.p[s];
  switch (m.t) {
    case 'play': return `${n} plays ${V.CARDS[p.hand[m.i]].name}.`; case 'dig': return `${n} sends an explorer to the ${V.SITE[g.sites[m.s].tile].name}.`; case 'disc': return `${n} discovers a ruin!`;
    case 'beat': return `${n} beats the ${V.GUARD[g.sites[m.s].guard].name.replace(/^The /, '')}!`; case 'buy': return `${n} buys ${V.CARDS[g.row[m.r]].name}.`; case 'res': return `${n} climbs one step.`; case 'temple': return `${n} takes a temple tile.`;
    case 'pass': return `${n} passes for this round.`; case 'boon': return `${n} uses a guardian's gift.`; case 'idol': return `${n} sets an idol in a shrine.`; default: return `${n} chooses.`;
  }
}
function diff(was, s) { if (s < 0) return { res: {}, vp: 0 }; const a = G.p[s].res, b = was.p[s].res, res = {}; V.RES.forEach(k => { if (a[k] !== b[k]) res[k] = a[k] - b[k]; }); return { res, vp: VG.score(G, s).total - VG.score(was, s).total }; }
function gainLine(was, s) { const d = diff(was, s), up = Object.keys(d.res).filter(k => d.res[k] > 0).map(k => '+' + d.res[k] + ' ' + rw(k, d.res[k])); if (gate() > 1 && d.vp && was.round === G.round) up.push((d.vp > 0 ? '+' : '−') + pts(Math.abs(d.vp))); return up.join(', '); }
// ---------------------------------------------------------------- pieces travel: from the mat (or the rival's name) to the place, goods back again
const Rc = e => e && e.getBoundingClientRect();
const chip = s => $(`#opp .op[data-s="${s}"]`);
function reducedMo() { return document.documentElement.classList.contains('gx-reduce') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function before(m, s) {
  if (UI.fast || UI.skip) return {}; const F = {}, mine = s === UI.view, q = G.q;
  if (m.t === 'dig' || m.t === 'disc') { F.pawn = Rc(mine ? $$('#pawns .pawn.mine').pop() : chip(s)); if (mine) { const pl = VG.payPlan(G, s, G.sites[m.s].cost); F.pay = (pl ? pl.cards : []).map(i => { const e = $(`#hand .cd[data-i="${i}"]`); return e && { r: Rc(e), html: e.outerHTML }; }).filter(Boolean); } }
  if (m.t === 'play') { const e = mine && $(`#hand .cd[data-i="${m.i}"]`); F.card = { r: Rc(e || chip(s)), html: cardHTML(G.p[s].hand[m.i]) }; }
  const br = m.t === 'buy' ? m.r : m.t === 'ans' && q && q.h === 'buy' ? m.v : null; if (br != null) { const e = $(`#row .cd[data-r="${br}"]`), r = Rc(e); F.card = { r: r && r.width ? r : Rc($('#stallB')), html: cardHTML(G.row[br]) }; }
  if (m.t === 'beat') { F.gd = { r: Rc($(`.site[data-i="${m.s}"] .gd`)), html: `<span class="pw">${PIC.guard(G.sites[m.s].guard)}</span>` }; }
  F.mk = {}; $$('#track .mk').forEach(e => { F.mk[(e.classList.contains('mg') ? 'g' : 'n') + e.dataset.p] = Rc(e); });
  return F;
}
function flyTo(html, a, b, o) {
  if (!a || !b || !html) return; o = o || {}; const e = document.createElement('div'), w = o.w || a.width, h = o.h || a.height, ax = a.left + a.width / 2 - w / 2, ay = a.top + a.height / 2 - h / 2, dx = b.left + b.width / 2 - w / 2 - ax, dy = b.top + b.height / 2 - h / 2 - ay;
  e.className = 'fly'; e.innerHTML = html; e.style.cssText = `left:${ax}px;top:${ay}px;width:${w}px;height:${h}px`; document.body.appendChild(e); if (o.hide) o.hide.style.visibility = 'hidden';
  const end = `translate(${dx}px,${dy}px) scale(${o.end || 1})`, K = [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .5}px,${dy * .5 - (o.arc == null ? 36 : o.arc)}px) scale(${o.mid || 1.12})`, opacity: 1, offset: .5 }, { transform: end, opacity: 1 }];
  if (o.stay) K.push({ transform: end, opacity: 1 }); const dur = (o.dur || 600) + (o.stay || 0); if (o.stay) { K[1].offset = (o.dur || 600) * .5 / dur; K[2].offset = (o.dur || 600) / dur; }
  let an; try { an = e.animate(K, { duration: dur, delay: o.delay || 0, easing: 'ease-in-out', fill: 'both' }); } catch (x) { } const fin = () => { e.remove(); if (o.hide) o.hide.style.visibility = ''; if (o.then) o.then(); };
  if (an) an.onfinish = fin; else fin(); setTimeout(() => { if (e.isConnected) fin(); }, dur + (o.delay || 0) + 200);
}
function travel(m, s, was, F) {   // returns how long it takes
  if (UI.fast || UI.skip) return 0; if (reducedMo()) { pop(chip(s), gainLine(was, s)); return 300; }
  const mine = s === UI.view, d = diff(was, s), siteI = m.s != null ? m.s : m.t === 'ans' && was.q && was.q.h === 'site' ? m.v : null, el = siteI != null && $(`.site[data-i="${siteI}"]`), ch = Rc($('#chart')); let at = Rc(el) || null, t = 0;
  const mid = { left: ch.left + ch.width / 2 - 60, top: ch.top + ch.height * .36 - 80, width: 120, height: 160 };
  if (el && siteI != null && (m.t !== 'beat')) {   // cards are laid down, the pawn walks
    (F.pay || []).forEach((c, i) => flyTo(c.html, c.r, at, { end: .35, dur: 480, delay: i * 120 })); const pw = el.querySelector('.occ'), from = F.pawn || Rc(mine ? $('#pawns') : chip(s));
    if (pw) { const r = Rc(pw); flyTo(pawnHTML(s), from, r, { w: r.width, h: r.height, dur: 750, delay: F.pay && F.pay.length ? 300 : 0, hide: pw, arc: 60, mid: 1.35 }); } t = F.pay && F.pay.length ? 1050 : 750;
    if (m.t === 'disc') { const pc = el.querySelector('.pic'), old = pc.innerHTML, n = was.sites.filter((y, j) => j < siteI && y.lvl === was.sites[siteI].lvl).length; pc.innerHTML = PIC.hidden(was.sites[siteI].lvl, was.sites[siteI].lvl === 1 ? n : 5 + n); const gd = el.querySelector('.gd'), pl = el.querySelector('.plate'); if (gd) gd.style.visibility = 'hidden'; pl.style.visibility = 'hidden';
      setTimeout(() => { el.classList.add('turn'); sfx.play('discover'); setTimeout(() => { pc.innerHTML = old; pl.style.visibility = ''; }, 260); }, t); if (gd) setTimeout(() => { gd.style.visibility = ''; gd.classList.add('rise'); sfx.play('roar'); }, t + 900);
      const idn = G.p[s] && G.p[s].idols.length ? G.p[s].idols[G.p[s].idols.length - 1].id : null; if (idn) flyTo(`<span class="pw">${PIC.idol(idn)}</span>`, at, Rc(mine ? $('#extra .fnd:last-of-type') || $('#extra') : chip(s)), { w: 54, h: 58, end: .8, dur: 900, delay: t + 700, mid: 1.6, arc: 70, hide: mine ? $('#extra .fnd:last-of-type') : null }); t += 1500; }
  }
  if (m.t === 'beat' && F.gd) { flyTo(F.gd.html, F.gd.r, Rc(mine ? $('#extra .fnd:last-of-type') || $('#extra') : chip(s)), { dur: 900, mid: 1.8, hide: mine ? $('#extra .fnd:last-of-type') : null }); sfx.play('win'); t = 700; }
  if (F.card && m.t === 'play') { flyTo(F.card.html, F.card.r, mid, { w: 120, h: 160, dur: 500, stay: mine ? 700 : 1500 }); at = mid; t = 700; }
  if (F.card && m.t !== 'play') { flyTo(F.card.html, F.card.r, mine ? Rc($('#deck')) : Rc(chip(s)), { end: .3, dur: 800, delay: 250, mid: 1.05 }); at = F.card.r; t = 350; }
  ['g', 'n'].forEach(k => { const e = $(`#track .mk.${k === 'g' ? 'mg' : 'nb'}[data-p="${s}"]`), a = F.mk && F.mk[k + s], r = Rc(e); if (!e || !a || !r || (Math.abs(a.left - r.left) < 3 && Math.abs(a.top - r.top) < 3)) return; if ((k === 'g' ? was.p[s].glass : was.p[s].note) === (k === 'g' ? G.p[s].glass : G.p[s].note)) return; flyTo(e.outerHTML, a, r, { hide: e, dur: 650, mid: 1.6, arc: 20 }); at = r; t = Math.max(t, 550); sfx.play('step'); });
  if (m.t === 'temple') at = Rc($('#track .top'));
  if (!at) at = mid;
  // goods: paid ones leave my heaps, won ones come to them; the number changes when they land
  const keys = Object.keys(d.res).filter(() => was.round === G.round || mine); let last = t;
  keys.forEach((k, i) => { const n = d.res[k], he = mine ? $(`.rc[data-k="${k}"]`) : chip(s), num = mine && $(`[data-rn="${k}"]`), hr = Rc(he), sz = mine ? 34 : 28; if (num && n > 0) num.textContent = was.p[s].res[k];
    const cnt = Math.min(4, Math.abs(n)); for (let j = 0; j < cnt; j++) { const dl = n > 0 ? t + i * 160 + j * 110 : j * 90; flyTo(PIC.res(k), n > 0 ? at : hr, n > 0 ? hr : at, { w: sz, h: sz, delay: dl, dur: 560, then: j === cnt - 1 && n > 0 ? () => { sfx.play('coin'); if (num && num.isConnected) num.textContent = G.p[s].res[k]; bump(he); } : null }); if (n > 0) last = Math.max(last, dl + 560); } });
  if (s >= 0) { const g = gainLine(was, s); if (!mine && g) setTimeout(() => pop(chip(s), g), last); else if (mine && d.vp && gate() > 1 && was.round === G.round) setTimeout(() => pop(chip(s), (d.vp > 0 ? '+' : '−') + pts(Math.abs(d.vp))), last); }
  return Math.max(last, 500) + 100;
}
function bump(e) { if (!e || !e.isConnected) return; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
function pop(e, t) { const r = Rc(e); if (!r || !t || UI.fast) return; const d = document.createElement('div'); d.className = 'vpop'; d.textContent = t; document.body.appendChild(d); d.style.left = Math.max(6, Math.min(innerWidth - d.offsetWidth - 6, r.left)) + 'px'; let y = r.bottom + 4; $$('.vpop').forEach(o => { const q = o.getBoundingClientRect(), x = parseFloat(d.style.left); if (o !== d && x < q.right && x + d.offsetWidth > q.left && y < q.bottom && y + d.offsetHeight > q.top) y = q.bottom + 3; }); d.style.top = y + 'px'; setTimeout(() => d.remove(), 2200); }
// ---------------------------------------------------------------- a ruin I found: the one moment worth stopping for
function found(was, s, next) {
  const e = (G.ev || []).find(x => x.k === 'discover' && x.s === s), g = (G.ev || []).find(x => x.k === 'guardian'), d = (G.ev || []).find(x => x.k === 'idolfind'); if (!e || UI.fast || s !== UI.view) return rivalCrew(was, next);
  const T = V.SITE[e.tile], I = d && V.IDOL[d.idol], X = g && V.GUARD[g.guard], f = $('#fx');
  f.innerHTML = `<div class="find" role="dialog" aria-label="You found ${esc(T.name)}"><div class="fp">${PIC.site(e.tile)}</div><h2>${esc(T.name)}</h2><p>Loot: ${W1(T.rew)}</p><div class="f2">${I ? `<div>${PIC.idol(d.idol)}<b>${esc(I.name)}</b><span>3 points</span><span class="gl">${goods(I.gift)}</span></div>` : ''}${X ? `<div>${PIC.guard(g.guard)}<b>${esc(X.name)}</b><span>Beat it: 5 points</span><span class="gl">${price(X.cost)}</span></div>` : ''}</div><button type="button" class="btn go">Back to the map</button></div>`;
  f.hidden = false; f.onclick = () => { fxHide(); rivalCrew(was, next); };
}
function fxHide() { const f = $('#fx'); f.hidden = true; f.innerHTML = ''; }
function rivalCrew(was, next) {   // solo: the rival crew answers inside my move; show its last step on the table
  if (!G.rival || UI.fast) return next(); const L = G.log.filter(l => l.s === -2), n = was.log.filter(l => l.s === -2).length; if (L.length <= n || G.phase === 'over') return next();
  UI.rivalOn = true; const e = (G.ev || []).filter(x => x.s === -2 && x.site != null).pop(), t = L[L.length - 1].t; UI.rung = {}; G.sites.forEach((x, i) => { if (x.occ === -2 && was.sites[i].occ !== -2) UI.rung['s' + i] = 1; }); if (e) UI.rung['s' + e.site] = 1;
  render(); say(t); UI.lastR = t; wait(beatMs(1800), () => { UI.rivalOn = false; next(); });
}
// ---------------------------------------------------------------- strong moves, for the ideas and the first game's feedback
function noGain(i) {   // a trip that costs as many coins as the place gives back
  const x = G.sites[i], rew = x.tile && V.SITE[x.tile].rew, pl = rew && VG.payPlan(G, UI.view, x.cost);
  return !!pl && !pl.cards.length && Object.keys(rew).every(k => k === 'coin' && rew[k] <= pl.coins);
}
function evalMoves() {
  if (!G || G.phase !== 'play' || !myTurn() || G.q) return []; const s = VG.actor(G), key = turnKey() + JSON.stringify(G.p[s].res) + G.row.join() + gate(); if (evalMoves.k === key) return evalMoves.v; const out = [];
  VG.moves(G).forEach(m => { if (m.free || m.t === 'pass' || (m.t === 'dig' && noGain(m.s))) return; try { const c = VG.clone(G), r = VG.apply(c, m); if (r && r.ok) out.push({ m, v: VAI.value(c, s, 'hard') }); } catch (x) { } });
  out.sort((x, y) => y.v - x.v); evalMoves.k = key; evalMoves.v = out; return out;
}
// ---------------------------------------------------------------- sound: small synth, silent until the first tap
const sfx = (() => {
  let ctx = null; const on = () => UI.prefs.sound !== false;
  const tone = (f, d, type, v, at) => { if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + (at || 0); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v || .08, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d + .02); };
  const S = { tap: () => tone(520, .06, 'triangle', .05), coin: () => { tone(880, .08, 'triangle', .05); tone(1320, .1, 'triangle', .04, .06); }, step: () => { tone(440, .1, 'triangle', .06); tone(660, .12, 'triangle', .05, .08); }, discover: () => [392, 523, 659, 784].forEach((f, i) => tone(f, .25, 'triangle', .06, i * .09)), roar: () => { tone(90, .5, 'sawtooth', .06); tone(70, .6, 'sawtooth', .05, .1); }, win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, .3, 'triangle', .07, i * .1)), fear: () => { tone(220, .4, 'sine', .07); tone(207, .5, 'sine', .06, .2); } };
  return { unlock() { if (ctx || !on()) return; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }, play(k) { if (!on() || UI.fast) return; try { S[k] && S[k](); } catch (e) { } } };
})();
// ---------------------------------------------------------------- save / load (the first game has its own slot: it continues at the same round)
const saveKey = () => UI.mode === 'first' ? FIRSTKEY : SAVEKEY;
function save() { if (!G || UI.camp || UI.fast) return; try { localStorage.setItem(saveKey(), JSON.stringify({ G, mode: UI.mode, humans: UI.humans, view: UI.view })); if (window.GNS && GNS.saved) GNS.saved('vinegrave', true); } catch (e) { } }
function clearSave() { try { localStorage.removeItem(saveKey()); if (window.GNS && GNS.saved) GNS.saved('vinegrave', false); } catch (e) { } }
function hasSave(k) { try { return !!localStorage.getItem(k || SAVEKEY); } catch (e) { return false; } }
function loadSave(k) { try { const o = JSON.parse(localStorage.getItem(k || SAVEKEY)); if (!o || !o.G) return false; G = o.G; UI.mode = o.mode; UI.humans = o.humans; UI.view = o.view; UI.camp = null; enterGame(); return true; } catch (e) { return false; } }
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), Math.max(2200, 500 + 90 * t.length)); }
