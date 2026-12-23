// ===================== part 2: the slip at the place, input, my move, the rival's move, how pieces travel =====================
// ---------------------------------------------------------------- the slip: what it costs and gives, at the place itself, before I commit
function pick(k, x) {
  if (!G || !$('#qbox').hidden) return; const same = UI.sel && UI.sel.k === k && UI.sel.x === x; if (same) { UI.sel = null; render(); return; }
  if (!myTurn()) { peek(k, x); return; }
  if (k === 'hand' && UI.sel && UI.sel.pay && (!G.q || G.q.h === 'go') && payWith(x)) return;
  const m = movesFor(k, x)[0], s = { k, x, at: turnKey(), go: m && k === 'site' && !G.q && typeof m.s !== 'string' ? m : null };
  if (s.go) { const y = G.sites[x], gd = V.GUARD[y.guard], pl = m.t === 'beat' ? (gd.tr.length ? VG.payPlan(G, UI.view, gd.tr, gd.cost.coin) : null) : VG.payPlan(G, UI.view, VG.digCost(y)); s.need = m.t === 'beat' ? gd.tr : VG.digCost(y); if (pl) { s.pay = pl.cards; s.coins = pl.coins; } }
  if (m && k === 'site' && G.q && G.q.h === 'go') { const pl = goPlan(x); s.go = m; s.need = VG.digCost(G.sites[x]); s.off = G.q.d.go; if (pl) { s.pay = pl.cards; s.coins = pl.coins; } }
  UI.sel = s; sfx.play('tap'); render();
}
const goPlan = i => VG.payPlan(G, VG.actor(G), VG.digCost(G.sites[i]), 0, G.q.d.go);   // what is left to pay when a card brings signs for the trip
function payWith(i) {   // my own choice of card for the trip that is open: it takes the place of a card or of the hired Plane
  const S = UI.sel, keep = S.go.t === 'beat' ? V.GUARD[G.sites[S.x].guard].cost.coin || 0 : 0, ok = o => VG.planOf(G, UI.view, S.need, o, keep, S.off), c = V.CARDS[G.p[UI.view].hand[i]]; if (S.pay.indexOf(i) >= 0) return false;
  const T = S.pay.map((o, j) => ({ cards: S.pay.map((z, n) => n === j ? i : z), coins: S.coins })).concat(S.coins ? [{ cards: S.pay.concat(i), coins: S.coins - G.planeCost }] : []), hit = T.find(ok);
  if (!hit) { toast(c.name + ' cannot pay this trip.'); return false; } S.pay = hit.cards; S.coins = hit.coins; S.own = true; sfx.play('tap'); render(); return true;
}
function selEl(S) { return S.k === 'site' ? $(`.site[data-i="${S.x}"]`) : S.k === 'hand' ? $(`#hand .cd[data-i="${S.x}"]`) : S.k === 'row' ? $(`#row .cd[data-r="${S.x}"]`) : S.k === 'track' ? $('#track') : S.k === 'res' ? $(`.rc[data-k="${S.x}"]`) : S.k === 'deck' ? $('#deck') : S.k === 'shr' ? $('#shr') : S.k === 'aim' ? $$(`#goals [data-k="${S.x}"],#aim [data-k="${S.x}"]`).find(e => e.getClientRects().length) : S.k === 'who' ? chip(S.x) : S.k === 'got' ? $(`#sayp [data-id="${S.x}"]`) : S.k === 'pass' ? $('#passw') : S.k === 'plan' ? $('#say') : $(`#extra [data-a="${S.k}"][data-k="${S.x}"]`); }
function peek(k, x) { UI.sel = null; const S = { k, x }; showSlip(slipFor(S, []), selEl(S)); }   // every piece explains itself, also on the rival's turn (3.5b)
const SOLO = { aim: 1, who: 1, pass: 1, plan: 1, wants: 1 };
function openSlip() { const S = UI.sel; showSlip(slipFor(S, movesFor(S.k, S.x)), selEl(S)); }
function closeSlip() { const s = $('#slip'); document.body.classList.remove('slip-side'); if (!s.hidden) { s.hidden = true; s.innerHTML = ''; } }
function showSlip(h, el) {
  const s = $('#slip'); if (!h || !el) return closeSlip(); const keepY = !s.hidden && s.dataset.of === el.dataset.a + (el.dataset.i || el.dataset.k || '') ? s.scrollTop : 0; s.innerHTML = '<button type="button" class="sx" data-a="slipx" aria-label="Close">&times;</button>' + h; s.dataset.of = el.dataset.a + (el.dataset.i || el.dataset.k || ''); s.hidden = false; s.style.maxHeight = phone() ? Math.round($('#hand').getBoundingClientRect().top / (parseFloat(document.documentElement.style.zoom) || 1) - 62) + 'px' : ''; s.scrollTop = keepY; s.style.left = s.style.top = '0px'; s.style.width = '';
  if (sideways()) { document.body.classList.add('slip-side'); const d = $('#dock').getBoundingClientRect(), z = parseFloat(document.documentElement.style.zoom) || 1; s.style.left = d.left / z + 6 + 'px'; s.style.top = d.top / z + 6 + 'px'; s.style.width = d.width / z - 12 + 'px'; s.style.maxHeight = ($('#hand').getBoundingClientRect().top - d.top) / z - 20 + 'px'; return; }   // the slip lies on my side, over nothing I can touch
  const z = parseFloat(document.documentElement.style.zoom) || 1, r = el.getBoundingClientRect(), a = { l: r.left / z, t: r.top / z, r: r.right / z, b: r.bottom / z }, W = innerWidth / z, H = innerHeight / z, w = s.offsetWidth, h2 = s.offsetHeight, top = 56, dock = phone() ? $('#dock').getBoundingClientRect().top / z : H;
  let x, y; const cx = (a.l + a.r) / 2, low = el.closest('#dock') ? a.t - 8 : Math.max(dock - 8, 0);
  if (a.t - top - 8 >= h2) y = a.t - h2 - 8; else if (low - a.b >= h2 + 8 && !el.closest('#dock')) y = a.b + 8; else y = null;
  if (y != null) x = cx - w / 2; else { y = Math.max(top, Math.min((a.t + a.b) / 2 - h2 / 2, low - h2)); x = a.r + 10 + w <= W ? a.r + 10 : a.l - 10 - w >= 0 ? a.l - 10 - w : W - w - 8; }
  s.style.left = Math.max(8, Math.min(W - w - 8, x)) + 'px'; s.style.top = Math.max(8, y) + 'px';
}
const pg = (pay, get) => `<dl>${pay ? `<div><dt>You pay</dt><dd>${pay}</dd></div>` : ''}<div><dt>You get</dt><dd>${get}</dd></div></dl>`;
const W1 = r => Object.keys(r).filter(k => r[k]).map(k => `<span class="g">${ic(k)}<b>${r[k]} ${rw(k, r[k])}</b></span>`).join('');
const siteW = S => (S.use ? W1(S.rew) : W1(S.rew) + (S.alt ? '<span class="g"><b>or an item for nothing</b></span>' : S.more.map(o => o.better ? effHTML([o]) : `<span class="g">${o.fear ? catPic('dread') : o.act ? ic('boot', 'a place') : ic('card', 'card')}<b>${esc(V.opText([o]))}</b></span>`).join('')));
const useW = g => g.use ? `<span class="g">${ic('card', 'card')}<b>1 card from your hand</b></span>` : '';
const tonight = () => !G.p[UI.view].brave;   // a horn can keep Dread away for a round
const star = n => `<span class="g">${ic('star', 'points')}<b>${pts(n)}</b></span>`;
function payHTML(pl) { const me = G.p[UI.view]; return (pl.cards || pl.pay || []).map(i => { const c = V.CARDS[me.hand[i]]; return `<span class="g">${c.tr.map(t => ic(me.wild ? 'plane' : t)).join('')}<b>${esc(c.name)}</b></span>`; }).join('') + (pl.coins ? `<span class="g">${ic('plane')}<b>${pl.coins} coins for a Plane</b></span>` : ''); }
function whyNotSite(x) {
  const me = G.p[UI.view]; if (!myTurn()) return ''; if (VG.mine(x, UI.view) && x.o2 !== -1) return 'Your explorer is here.'; if (x.occ !== -1 && x.o2 !== -1) return short(x.occ) + ' is here this round.'; if (!me.ex) return 'Both your explorers are out until next round.';
  return lackHTML(lack(x.tile ? {} : { compass: V.DISC[x.lvl] }, VG.digCost(x)));
}
const trips = t => t.map(k => `<span class="g">${ic(k)}<b>${V.TNAME[k]}</b></span>`).join('');
// not now, but this turn: the free actions that make it possible, and one button that does them all
const idolStep = c => c.findIndex(m => m.t === 'idol');
function idolWays(c) {   // every idol and gift with which the rest of the chain still works
  const j = idolStep(c), H = VG.sim(G); c.slice(0, j).forEach(m => VG.apply(H, m));
  return VG.moves(H).filter(m => m.t === 'idol').filter(z => { const N = VG.sim(H); VG.apply(N, z); return c.slice(j + 1).every(m => VG.moves(N).some(x => VG.same(x, m)) && VG.apply(N, m).ok); });
}
const chainPick = key => (UI.sel && UI.sel.ch && UI.sel.ch.key === key ? UI.sel.ch : {});
function pickIn(W, key) { const P = chainPick(key), one = f => { const a = [...new Set(W.map(m => m[f]))]; return a.length === 1 ? a[0] : null; }; return { k: P.k != null ? P.k : one('k'), sh: P.sh != null ? P.sh : one('sh') }; }   // what only fits one way needs no question
function chainWay(key) {   // the chain as I chose it, or null while a choice is open
  const c = reach().by[key]; if (!c) return null; const j = idolStep(c); if (j < 0) return c; const W = idolWays(c), P = pickIn(W, key), z = W.find(m => m.k === P.k && m.sh === P.sh); return z ? c.map((m, i) => i === j ? z : m) : null;
}
function chainBtn(key, label) {
  const c = reach().by[key]; if (!c) return ''; const me = G.p[UI.view], j = idolStep(c), n = c.length - 1, H = VG.sim(G), st = []; c.slice(0, -1).forEach((m, i) => { const p = H.p[UI.view], x = m.t === 'play' ? [PIC.obj(p.hand[m.i]), V.CARDS[p.hand[m.i]].name] : m.t === 'asst' ? [PIC.help(V.HELP[p.helpers[m.k].id].job, p.helpers[m.k].gold), V.HELP[p.helpers[m.k].id].name] : m.t === 'boon' ? [PIC.guard(p.guards[m.k].id), 'Gift'] : null; if (x) st.push(x); VG.apply(H, m); });
  let h = !st.length ? '' : `<p class="ch1">First, for free:</p><div class="chain">${st.map(x => `<span>${x[0]}<small>${esc(x[1])}</small></span>`).join('')}</div>`; if (j < 0) return h + `<button type="button" class="btn go" id="gobtn" data-a="chain" data-k="${key}">${label}</button>`;
  if (c.filter(m => m.t === 'idol').length > 1) return h + '<p>This takes more than one idol. Set them in the shrines yourself, one by one.</p>';
  const W = idolWays(c), P = pickIn(W, key), ks = [...new Set(W.map(m => m.k))], ss = [...new Set(W.map(m => m.sh))], used = me.idols.filter(d => d.used).length, b = (on, at, inner, l) => `<button type="button" class="btn pickb${on ? ' on' : ''}" data-a="chpick" data-key="${key}" ${at} aria-pressed="${on}" aria-label="${esc(l)}">${inner}</button>`;
  h += `<p class="ch1">${st.length ? 'And' : 'First'} an idol in a shrine:</p><p><b>Which idol?</b></p><div class="picks">${ks.map(k => b(P.k === k, `data-idk="${k}"`, PIC.idol(me.idols[k].id), V.IDOL[me.idols[k].id].name)).join('')}</div><p><b>Which gift?</b></p><div class="picks">${ss.map(sh => b(P.sh === sh, `data-idsh="${sh}"`, effHTML(VG.giftsOf(me)[sh].ops), VG.giftsOf(me)[sh].text)).join('')}</div><p class="sm">It fills ${me.lead ? 'a shrine' : 'shrine ' + (used + 1)}. Empty, that one is worth ${pts(VG.slotsOf(me)[VG.freeSlots(me)[0] || 0].v)} at the end.</p>`;
  return h + (chainWay(key) ? `<button type="button" class="btn go" id="gobtn" data-a="chain" data-k="${key}">${label}</button>` : `<button type="button" class="btn" disabled>Choose ${P.sh == null ? (P.k == null ? 'idol and gift' : 'the gift') : 'the idol'}</button>`);
}
const either = (h, no) => h || (no && no[0] === '<' ? no : no ? `<p class="no">${esc(no)}</p>` : '');
function guardRow(id, x) { const g = V.GUARD[id]; return `<div class="grow">${PIC.guard(id)}<p><b>${esc(g.name)}</b><br>5 points, and once: ${esc(V.opText(g.boon))}.</p></div>`; }
function slipFor(S, ms) {
  if (S.k === 'site' && stS() && !S.raw) return slipFor(Object.assign({}, S, { raw: 1 }), ms.filter(q => typeof q.s !== 'string' && typeof q.v !== 'string')) + storySite(S.x, ms);
  if (S.k === 'chap') return chapSlip(ms);
  if (S.k === 'site' && ms.some(q => q.t === 'write')) return slipFor(S, ms.filter(q => q.t !== 'write')) + writeHTML(ms.filter(q => q.t === 'write'));
  const me = G.p[UI.view], m = ms[0], btn = (m, l) => mvBtn(m, l, 'go', 'gobtn'), no = t => t ? `<p class="no">${esc(t)}</p>` : '';
  if (S.k === 'site') {
    const x = G.sites[S.x], T = x.tile && V.SITE[x.tile], gd = x.guard && V.GUARD[x.guard], here = VG.mine(x, UI.view), w = UI.want[S.x]; let h = `<h3>${esc(siteName(x))}</h3>`;
    const trip = m && m.t === 'ans' && G.q.h === 'go', cp = trip ? G.q.d.cp || 0 : 0;
    if (m && m.t === 'ans' && G.q.h === 'gift') return `<div class="big">${PIC.idol(x.idol)}<h3>${esc(V.IDOL[x.idol].name)}</h3></div>` + pg('', effHTML(V.IDOL[x.idol].gift)) + '<p class="sm">The idol stays where it is.</p>' + btn(m, 'Use its gift');
    if (m && m.t === 'ans' && G.q.h === 'strew') return h + '<p>A coin waits here for you. You get it when you take goods at this place.</p>' + btn(m, 'Leave a coin');
    if (m && m.t === 'ans' && !trip) return h + (G.q.h === 'beat' ? guardRow(x.guard) : G.q.h === 'from' || G.q.h === 'home' ? '' : G.q.h === 'gfrom' ? guardRow(x.guard) : pg((G.q.h === 'own' && x.lvl === 2 ? W1({ compass: G.q.d.cost }) : '') + (T.use ? '<b>a card from your hand</b>' : ''), siteW(T))) + btn(m, { beat: 'Beat it', from: 'This one moves', act: 'Take the goods', own: 'Take the goods', gfrom: 'Send it off', gto: 'Send it here', home: 'Come home' }[G.q.h] || 'Dig here');
    if (w != null) h += `<p class="wants">${pawnHTML(w)} ${esc(short(w))} wants to go here this round.</p>`;
    if (gd) h += guardRow(x.guard);
    if (gd && here) return h + pg(W1(gd.cost) + (S.pay ? payHTML(S) : trips(gd.tr)) + useW(gd), star(5)) + either(m ? btn(m, 'Beat it') : chainBtn('b' + S.x, 'Do it all'), lackHTML(lack(gd.cost, gd.tr)) || (gd.use && !me.hand.length ? '<p class="no">You have no hand card left to use up.</p>' : '')) + (tonight() ? '<p class="sm">Still here at the end of the round: you take a Dread card.</p>' : '');
    const pay = (T ? '' : V.DISC[x.lvl] > cp ? W1({ compass: V.DISC[x.lvl] - cp }) : '') + (trip ? `<span class="g">${G.q.d.go.map(t => ic(t)).join('')}<b>from your card</b></span>` : '') + (S.pay ? payHTML(S) : trip ? '' : trips(VG.digCost(x))) + (T && T.use ? '<span class="g"><b>and one more card</b></span>' : ''), swap = S.pay && S.pay.length && me.hand.length > S.pay.length ? '<p class="sm">Touch another card to pay with it.</p>' : '';
    const go = l => { if (!m) return ''; if (m.sn == null) return btn(m, l); return '<p class="sm">Your explorer moves on. Pay with a snack:</p>' + ms.map((q, i) => mvBtn(q, l + ' ' + (price(V.SNACK[q.sn]) ? '<small>snack for</small> ' + price(V.SNACK[q.sn]) : '<small>free snack</small>'), 'go', i ? '' : 'gobtn')).join(''); };
    if (T) return h + pg(pay, siteW(T)) + (gd ? `<p class="sm">To beat it: ${gPrice(gd)}.${tonight() ? ' If it still stands tonight, you take a Dread card.' : ''}</p>` : '') + (m && noGain(S.x) ? '<p>You gain nothing: the coins pay the trip.</p>' : '') + swap + either(m ? go('Dig here') : chainBtn('s' + S.x, 'Do it all'), whyNotSite(x));
    return h + pg(pay, `${x.idol || x.idol2 ? `<span class="g">${ic('idol')}<b>${x.idol && x.idol2 ? '2 idols, 6 points' : 'an idol, 3 points'}</b></span>` : ''}${x.idol ? `<span class="g"><b>its gift: ${esc(V.opText(V.IDOL[x.idol].gift))}</b></span>` : ''}<span class="g"><b>${x.idol || x.idol2 ? 'and the goods' : 'the goods'} of the ${x.lvl === 2 ? 'deep ruin (about 5)' : 'ruin (about 3)'}</b></span>`) + (stS() && stS().vil && stS().vil.esc ? '' : '<p class="sm">A guardian wakes here. Its price: about 3 goods, often an arrowhead.</p>') + swap + either(m ? go('Discover it') : chainBtn('s' + S.x, 'Do it all'), whyNotSite(x));
  }
  if (S.k === 'hand' || S.k === 'row') {
    const id = S.k === 'hand' ? me.hand[S.x] : G.row[S.x]; if (!id) return ''; const c = V.CARDS[id], buy = S.k === 'row', q9 = G.q && G.q.h, cost = buy ? VG.cardCost(id) : c.t === 'art' ? { tablet: 1 } : null;
    let h = `<div class="big">${PIC.obj(id)}<h3>${esc(c.name)}</h3></div>`;
    if (buy && m && m.t === 'ans' && q9 !== 'buy') return h + pg('', `<span class="g"><b>${esc(cap1(V.opText(c.ops)))}</b></span>`) + btn(m, q9 === 'xrow' ? 'This one goes' : q9 === 'bor' ? 'Use it' : 'Take this one');
    if (c.t === 'fear') return h + (id === 'dread' ? '<p>Costs you 1 point at the end. Use it: it pays a Boot, so any camp.</p>' : `<p>${esc(c.text)} It pays a Boot.</p>`) + (m ? btn(m, 'Use it up') : '');
    if (m && m.t === 'ans' && !buy) return h + '<p>It goes under your deck without effect.</p>' + btn(m, 'Use it up');
    let off = 0; if (buy && G.q && G.q.h === 'buy') off = G.q.d.o; if (off) Object.keys(cost).forEach(k => { cost[k] = Math.max(0, cost[k] - off); });
    if (c.only) return h + `<p>${esc(c.text)}</p><p class="tv">${ic('plane')} Or keep it for a trip: Plane.</p>` + (m ? btn(m, 'Use it up') : '');
    h += pg(cost ? W1(cost) || '<b>nothing</b>' : '', `<span class="g"><b>${esc(cap1(V.opText(c.ops)))}</b></span>`);
    if (c.free && !buy) h += '<p><b>Free:</b> it does not end your turn.</p>'; if (c.free && buy) h += '<p><b>Free</b> when you play it: it costs no turn.</p>'; const sg = list(c.tr.map(k => V.TNAME[k]));
    h += `<p class="tv">${c.tr.map(k => ic(k)).join('')} ${buy ? (c.t === 'item' ? 'Goes under your deck and comes back later.' : 'Works at once. Later it costs a tablet.') : 'Or keep it for a trip: ' + sg + '.'}${c.vp ? ' ' + pts(c.vp) + '.' : ''}</p>`;
    const m2 = !buy && c.main && ms.find(q => q.b), m1 = ms.find(q => !q.b); if (!buy && c.main) return h + (m1 ? btn(m1, 'Play it, free') : '') + `<p><b>Or as your main action:</b> ${esc(V.opText(c.main))}.</p>` + (m2 ? mvBtn(m2, 'Use this side', 'go', m1 ? '' : 'gobtn') : '');
    return h + either(m ? btn(m, buy ? 'Buy it' : 'Play it') : buy && myTurn() ? chainBtn('r' + S.x, 'Do it all') : '', !myTurn() || G.q ? '' : lackHTML(lack(buy && c.t === 'art' && me.box ? { compass: Math.max(0, cost.compass - me.box.compass) } : cost)));
  }
  if (S.k === 'got') { const c = V.CARDS[S.x], z = (UI.got || []).find(z => z.id === S.x); return `<div class="big">${PIC.obj(S.x)}<h3>${esc(c.name)}</h3></div><p><b>${z ? esc(short(z.s)) : 'A rival'} bought it.</b></p><p>${esc(cap1(V.opText(c.ops)))}.${c.vp ? ' ' + pts(c.vp) + '.' : ''}</p>`; }
  if (S.k === 'track') return climbSlip(ms, no);
  if (S.k === 'wants') return wantSlip(); if (S.k === 'enc') return encSlip(S.x, ms); if (S.k === 'bag') return bagSlip(ms); if (S.k === 'lead') return leadSlip(ms); if (S.k === 'idol' && me.lead) return leadIdol(S.x, ms);
  if (S.k === 'idol') { const d = me.idols[S.x], I = V.IDOL[d.id], nx = V.IDOL_SLOT_VP[me.idols.filter(z => z.used).length]; return `<div class="big">${PIC.idol(d.id)}<h3>${esc(I.name)}</h3></div><p>3 points, always. ${nx ? `Set it in a shrine for one gift: free. That shrine then no longer gives its ${pts(nx)}.` : ''}</p>` + (ms.length ? `<div class="gifts">${ms.map(q => mvBtn(q, effHTML(V.SHRINE[q.sh].ops), 'gift', '', V.SHRINE[q.sh].text)).join('')}</div>` : ''); }
  if (S.k === 'guard') { const d = me.guards[S.x], I = V.GUARD[d.id]; return `<div class="big">${PIC.guard(d.id)}<h3>${esc(I.name)}</h3></div><p>You beat it: 5 points.</p>` + (d.used ? '<p>Its gift is used.</p>' : `<p>Its gift, once: ${esc(V.opText(I.boon))}.</p>` + ms.map((q, i) => mvBtn(q, q.alt === 'up' ? 'Instead: one step up' : q.alt === 'bird' ? 'Instead: the hawk flies on' : q.alt === 'tab' ? 'Instead: 1 tablet' : q.alt === 'con' ? 'Instead: frighten the convoy, one place back' : 'Use the gift', 'go', i ? '' : 'gobtn')).join('')); }
  if (S.k === 'res') { const where = V.CAMP.filter(c => c.rew[S.x]).map(c => c.name).join(' or '); return `<div class="big">${PIC.res(S.x)}<h3>${esc(cap1(PL[S.x]))}</h3></div><p>${{ coin: 'Buy items. ' + planeWords(), compass: 'Discover ruins and buy artifacts.', tablet: 'Climb, and play artifacts from your hand.', arrow: 'Beat guardians and climb.', jewel: 'Climb and buy temple tiles.' }[S.x]}</p>${myTurn() && reach().max[S.x] > me.res[S.x] ? `<p><b>Up to ${reach().max[S.x]} this turn</b> with free actions.</p>` : ''}<p class="sm">Dig for them at the ${esc(where)}.${sources(S.x).length ? ' Now: ' + esc(sources(S.x).join(' or ')) + '.' : ''}</p>`; }
  if (S.k === 'shr' && me.lead) return `<h3>Your shrines</h3><p>Fill them in any order. The five gifts fit in each; your own gift only in a blue one.</p><div class="lin">${slotRow(me)}</div><p class="sm">Your own gift: ${esc(VG.giftsOf(me).filter(z => z.blue).map(z => z.text).join('; or as main action: '))}.</p>`;
  if (S.k === 'shr') return `<h3>Your shrines</h3><p>Set an idol in one for a gift. They fill from the left. An empty one gives its points at the end: 1, 2, 3 and 4.</p><p class="sm">Idols are 3 points each, in a shrine or not.</p>`;
  if (S.k === 'deck') { const n = {}; me.deck.concat(me.play).forEach(id => { n[id] = (n[id] || 0) + 1; }); return `<h3>Your deck</h3><p>${me.deck.length} to draw. ${me.play.length} played this round go under it.</p><p class="sm">You own: ${Object.keys(n).map(id => esc(V.CARDS[id].name) + (n[id] > 1 ? ' x' + n[id] : '')).join(', ')}</p>`; }
  if (S.k === 'help') { const d = me.helpers[S.x], H = V.HELP[d.id]; return `<div class="big">${PIC.help(H.job, d.gold)}<h3>${esc(helpName(d.id))}</h3></div>` + pg('', effHTML(H[d.gold ? 'g' : 's'])) + `<p>${esc(cap1(V.opText(H[d.gold ? 'g' : 's'])))}. Once a round${H.main ? ', and it is your main action' : ', free'}.</p>${d.gold ? '' : `<p class="sm">Trained to gold: ${esc(V.opText(H.g))}.</p>`}` + (m ? btn(m, 'Ask ' + H.name) : no(d.used ? 'Rests until the next round.' : myTurn() ? 'You cannot pay for this now.' : '')); }
  if (S.k === 'aim') return aimSlip(S.x); if (S.k === 'who') return whoSlip(S.x); if (S.k === 'pass') return passSlip(); if (S.k === 'plan') return planSlip();
  return '';
}
function climbSlip(ms, no) {
  const me = G.p[UI.view], T = table(), o = T.P.find(x => x.i !== UI.view); AR = V.bd(G).ARRIVE; let h = `<h3>${V.bd(G).name || 'The climb'}</h3><p class="sm">First in the temple: ${AR[0]} points, then ${AR[1]}, ${AR[2]} and ${AR[3]}.</p>` + barHTML(ms) + storyClimb(ms);
  const opt = (k, z) => { const mv = ms.find(q => q.t === 'res' && q.k === k && q.n === z.n && q.gd == null), VP = k === 'g' ? V.bd(G).GLASS_VP : V.bd(G).NOTE_VP, top = z.r === TOP(), now = k === 'g' ? me.glass : me.note, d = (top ? templeVP() : VP[z.r]) - VP[now], eff = V.bd(G).TRACK[z.r][k], pl = G.pool && (G.pool[z.r] || G.pool[z.r + '.' + z.to]);
    return `<section>${k === 'g' ? PIC.glass(HEX[UI.view]) : PIC.note(HEX[UI.view])}<div><b>${k === 'g' ? 'Magnifier' : 'Notebook'} to ${top ? 'the temple' : 'step ' + z.r + sideW(z.r, z.n)}</b>${pg(W1(z.cost) + trips(z.tr) + useW(z) + more5(z), (d ? star(d) : '') + effHTML(eff) + (pl ? (pl.length ? `<span class="g"><b>${pl.length > 1 ? 'one of ' + pl.length + ' extras' : 'an extra'}</b></span>` : '') : z.tile != null ? `<span class="g first"><b>first here:</b></span>${effHTML(V.TILES[z.tile])}` : top ? '<span class="g"><b>an extra of your choice</b></span>' : ''))}${mv ? mvBtn(mv, 'Climb', 'go', 'gobtn') : reach().by[k + z.n] ? chainBtn(k + z.n, 'Do it all') : lackHTML(lack(z.cost, z.tr)) || lack5(z)}${byGuard(ms, k, z.n)}</div></section>`; };
  VG.steps(G, UI.view, 'g').forEach(z => { h += opt('g', z); }); { const N = VG.steps(G, UI.view, 'n'); N.forEach(z => { h += opt('n', z); }); if (!N.length && me.note < TOP() - 1 && !VG.onStep(G, UI.view)) h += `<p class="sm">Your notebook follows the magnifier, ${me.lead === 'reporter' ? 'one step ahead at most' : 'never past it'}. On steps 1 and 2 it hires helpers.</p>`; }
  const low = V.bd(G).low && TOP() - me.glass < 3; if (me.glass >= TOP() || low) h += (me.glass >= TOP() ? '<p><b>You are in the temple.</b> A tile a turn:</p>' : `<p><b>Close to the temple:</b> you may buy ${TOP() - me.glass === 1 ? 'a 6 or a 2' : 'a 2'} from here.</p>`) + '<div class="tiles">' + V.bd(G).TEMPLE.map((t, k) => { const mv = ms.find(q => q.t === 'temple' && q.k === k), l = `<span class="g"><b>${t.vp}</b>${ic('star', 'points')}</span><small>for</small>${price(t.cost)}`; return mv ? mvBtn(mv, l, 'go tile') : reach().by['t' + k] ? `<button type="button" class="btn tile soft" data-a="chain" data-k="t${k}">${l}</button>` : `<button type="button" class="btn tile" disabled>${G.temple[k] ? l : 'All taken'}</button>`; }).join('') + '</div>' + (UI.sel && /^t/.test(UI.sel.ask || '') ? chainBtn(UI.sel.ask, 'Take the tile') : '');
  return h.replace(/id="gobtn"/g, (a, i) => i === h.indexOf('id="gobtn"') ? a : '');
}
// a touch on the score row: what I have, what the next step costs, what it brings
function aimSlip(k) {
  const me = G.p[UI.view], T = table(), mine = T.P.find(x => x.i === UI.view).sc, o = T.P.filter(x => x.i !== UI.view).sort((a, b) => b.n - a.n)[0], vs = o ? ` ${short(o.i)}: ${o.sc[k]}.` : '', head = (t, s) => `<h3>${t}</h3><p>${s}</p>`;
  if (k === 'research') return climbSlip(movesFor('track'), t => t ? `<p class="no">${esc(t)}</p>` : '');
  if (k === 'temple') return me.glass >= TOP() || (V.bd(G).low && TOP() - me.glass < 3) ? climbSlip(movesFor('track'), () => '') : head('Temple tiles', `You: ${mine.temple}.${vs} Only a magnifier in the temple can take them. Yours has ${TOP() - me.glass} steps to go.`) + '<div class="tiles">' + V.bd(G).TEMPLE.map((t, i) => `<p class="row"><span class="g"><b>${t.vp}</b>${ic('star', 'points')}</span><small>for</small>${price(t.cost)}<small>${G.temple[i]} left</small></p>`).join('') + '</div>';
  if (k === 'idols') { const e = VG.score(G, UI.view).slots, L = lackHTML(lack({ compass: 3 })); return head('Idols and shrines', `You: ${mine.idols}.${vs} ${me.idols.length} ${me.idols.length === 1 ? 'idol' : 'idols'} at 3 points, empty shrines ${e}.`) + pg(W1({ compass: 3 }) + '<span class="g"><b>and a trip</b></span>', star(3) + '<span class="g"><b>its gift and the goods of a ruin</b></span>') + '<p class="sm">A deep ruin costs 6 compasses and holds two idols. A guardian wakes at each.</p>' + (L || '<p><b>You can pay the compasses for a ruin.</b></p>'); }
  if (k === 'guards') { const A = G.sites.map((x, i) => ({ x, i })).filter(z => z.x.guard); return head('Guardians', `You: ${mine.guards}.${vs} 5 points each. Beat one where your explorer stands.`) + (A.length ? A.map(z => { const g = V.GUARD[z.x.guard], l = lack(g.cost, g.tr); return `<div class="grow sm2">${PIC.guard(z.x.guard)}<p><b>${esc(g.name)}</b>, ${esc(siteName(z.x))}${VG.mine(z.x, UI.view) ? ' (you are here)' : ''}<br>${gPrice(g)} ${Object.keys(l).length ? '<i>you lack ' + esc(list(Object.keys(l).map(q => q === 'trip' ? 'the trip' : l[q] + ' ' + rw(q, l[q])))) + '</i>' : '<i class="ok">you can pay this</i>'}</p></div>`; }).join('') : '<p class="sm">None is awake. One wakes at every ruin you find.</p>'); }
  if (k === 'cards') { const R = G.row.map((id, r) => ({ id, r })).filter(z => z.id).sort((a, b) => V.CARDS[b.id].vp - V.CARDS[a.id].vp || V.CARDS[a.id].cost - V.CARDS[b.id].cost).slice(0, 3); return head('Cards', `You: ${mine.cards}.${vs} Every card you own counts its points, and works for you until then.`) + '<div class="tiles">' + R.map(z => { const c = V.CARDS[z.id]; return `<p class="row"><span class="g"><b>${c.vp}</b>${ic('star', 'points')}</span>${esc(c.name)} <small>for</small> ${price(VG.cardCost(z.id))}</p>`; }).join('') + '</div><p class="sm">Items cost coins. Artifacts cost compasses and work at once.</p>'; }
  const g = G.sites.filter(x => x.guard && VG.mine(x, UI.view)).length; return head('Dread', `You: ${String(mine.fear).replace('-', '−')}.${vs.replace('-', '−')} Each Dread card costs 1 point.`) + `<p>${g ? `<b>${g} more tonight:</b> an explorer stands beside a guardian.` : 'You take one for each explorer that comes home from a guardian.'}</p><p class="sm">Cards that say "drop 1" throw one out for good. Until then it pays a Boot.</p>`;
}
// ---------------------------------------------------------------- a rival is somebody: what he likes, what he wants this round, where I can get in his way
function deedOf(t) { return t.t === 'res' ? (t.row === TOP() ? 'reach the temple' : (t.k === 'g' ? 'climb to step ' : 'bring the notebook to step ') + t.row) : t.t === 'beat' ? 'beat the ' + V.GUARD[t.guard].name.replace(/^The /, '') : t.t === 'disc' ? 'find a ' + (G.sites[t.site].lvl === 2 ? 'deep ' : '') + 'ruin' : t.t === 'temple' ? 'take a temple tile' : t.t === 'dig' ? 'dig at the ' + V.SITE[G.sites[t.site].tile].name : t.t === 'buy' ? 'buy ' + V.CARDS[t.card].name : t.t === 'play' ? 'play ' + V.CARDS[t.card].name : t.t === 'camp' ? 'call ' + V.HELP[t.wait].name + ' into the camp' : t.t === 'bird' ? 'call the hawk back' : ''; }
const BIGT = { res: 4, beat: 5, disc: 4, temple: 5, buy: 2 };
function readRivals() {   // once at the start of my turn: his plan as if nobody were in his way
  UI.want = {}; UI.intent = {}; if (!G || G.phase !== 'play' || inLesson()) return;
  G.p.forEach((p, i) => { if (!p.ai || p.passed || i === UI.view) return; const T = [].concat.apply([], VAI.plan(G, i, null, 4).map(s => s.tags)).filter(t => t.t !== 'disc' || !G.sites[t.site].tile), big = T.filter(t => BIGT[t.t]).sort((a, b) => BIGT[b.t] - BIGT[a.t]).slice(0, 2), go = T.find(t => t.t === 'dig' || t.t === 'disc'); UI.intent[i] = { big: big.map(deedOf).filter(Boolean), site: go ? go.site : null }; if (go && UI.want[go.site] == null) UI.want[go.site] = i; });
}
function whoSlip(i) {
  const row = SRC.map(z => `<span class="g">${catPic(z[1])}<b>${String(table().P.find(x => x.i === i).sc[z[0]]).replace('-', '−')}</b></span>`).join(''), full = '<button type="button" class="btn" data-gx="scored">The full count</button>';
  if (i === -2) return `<h3>${esc(G.rival.name)}</h3><p>One tile after each of your turns: it blocks places, takes cards, climbs. ${G.rival.deck.length} tiles left this round.</p><p>Level ${G.rival.bold.length + (G.rival.fierce || []).length} of ${G.rival.fierce ? 10 : 5}. When it can choose, it goes ${VG.arrow(G.rival)} next.</p>` + crewTiles() + full; const p = G.p[i], st = V.STYLES[p.style] || V.STYLES.mixed, n = (UI.intent || {})[i], goods1 = V.RES.map(k => `<span class="g">${ic(k)}<b>${p.res[k]}</b></span>`).join('');
  let h = `<h3>${esc(i === UI.view ? 'You' : who(i))}</h3>`; if (i !== UI.view && p.ai) h += `<p>A ${st.name}: ${st.say}.</p>`; if (p.lead) h += `<div class="grow">${PIC.leader(p.lead)}<p><b>${esc(V.LEAD[p.lead].name)}</b><br>${esc(V.LEAD[p.lead].say)}${leadState(p)}</p></div>`; h += `<div class="lin">${row}</div><div class="lin">${goods1}</div>${p.helpers.length ? '<div class="lin hps">' + p.helpers.map(d => PIC.help(V.HELP[d.id].job, d.gold)).join('') + '</div>' : ''}`;
  if (p.passed) h += '<p>Has passed for this round.</p>'; else if (n && n.big.length) h += `<p><b>Wants to ${esc(list(n.big))} this round.</b></p>`; if (n && n.site != null && !p.passed) { const x = G.sites[n.site]; h += `<p>${myTurn() && VG.freeSite(G, UI.view, n.site) || !x.tile ? 'Next stop: ' + esc(x.tile ? 'the ' + siteName(x) : 'a ' + siteName(x).toLowerCase()) + '. Be there first and the plan breaks.' : ''}</p>`; }
  return h + full;
}
// ---------------------------------------------------------------- the Hint, only when I ask: a plan for the round and what each part is for
const whyOf = t => t.t === 'res' ? (t.k === 'n' ? (t.row <= 2 ? 'A helper works for you every round.' : t.row <= 4 ? 'Trains a helper to gold.' : '') : t.row === TOP() ? 'The big points.' : '') : t.t === 'disc' ? 'An idol, its gift and goods.' : t.t === 'beat' ? '5 points and no Dread tonight.' : t.t === 'buy' && V.CARDS[t.card].t === 'item' ? 'It comes back in later rounds.' : '';
function planSlip() {
  const P = UI.sel.plan || (UI.sel.plan = VAI.plan(G, UI.view, 'mixed')), S = P.filter(s => s.main.t !== 'pass').map(s => ({ m: s.tags[s.tags.length - 1], free: s.tags.slice(0, -1), vp: s.vp })), H = VG.sim(G), big = S.filter(s => BIGT[s.m.t] > 2), tot = S.reduce((a, s) => a + s.vp, 0); if (!S.length) return '<h3>A plan for this round</h3><p>Nothing big is in reach. Pass: your goods stay, and you draw 5 new cards.</p>';
  const costOf = t => t.t === 'res' ? V.bd(G).TRACK[t.row].sp[t.n].c : t.t === 'beat' ? V.GUARD[t.guard].cost : t.t === 'disc' ? { compass: 3 } : t.t === 'temple' ? { jewel: 1, tablet: 1, arrow: 1 } : t.t === 'buy' ? VG.cardCost(t.card) : {};
  const give = t => t.t === 'dig' ? V.SITE[G.sites[t.site].tile].rew : t.t === 'play' ? (V.CARDS[t.card].ops[0] || {}).g || {} : {}, rows = S.slice(0, 5).map((s, i) => { const g = give(s.m), f = S.slice(i + 1).find(z => BIGT[z.m.t] && Object.keys(g).some(k => costOf(z.m)[k])), w = s.m.site != null && UI.want[s.m.site] != null ? ` ${short(UI.want[s.m.site])} wants it too, so go early.` : ''; const y = whyOf(s.m), what = V.RES.find(k => g[k] && f && costOf(f.m)[k]); return `<li><b>${esc(cap1(deedOf(s.m)) || 'Use a helper')}</b>${s.vp > 0 ? ` <span class="pl">+${s.vp}</span>` : ''}${f ? `<br>${esc(cap1(rw(what, 2)))} help you ${esc(deedOf(f.m))}.` : y ? `<br>${esc(y)}` : ''}${esc(w)}</li>`; });
  return `<h3>A plan for this round</h3><p>${big.length ? `Work towards this: <b>${esc(list([...new Set(big.map(s => deedOf(s.m)))].slice(0, 2)))}</b>.` : 'Gather now, for something big next round.'}${tot > 0 ? ` About ${tot} points.` : ''}</p><ol>${rows.join('')}</ol><p class="sm">Then pass. A rival may force you to change it.</p>`;
}
// ---------------------------------------------------------------- passing is a decision: what stays, what is lost, which cards I keep
const giver = ops => ops.every(o => o.g);
function freeLeft() { const H = VG.sim(G), s = UI.view, q = []; for (let n = 0; n < 12; n++) { const p = H.p[s], m = VG.moves(H).find(m => (m.t === 'play' && m.free && giver(V.CARDS[p.hand[m.i]].ops)) || (m.t === 'asst' && m.free && giver(V.HELP[p.helpers[m.k].id][p.helpers[m.k].gold ? 'g' : 's']))); if (!m) break; q.push({ m, n: m.t === 'play' ? V.CARDS[p.hand[m.i]].name : V.HELP[p.helpers[m.k].id].name }); VG.apply(H, m); } return q; }
function passSlip() {
  const F = G.round >= G.rounds ? [] : freeLeft(), me = G.p[UI.view], g = G.sites.filter(x => x.guard && VG.mine(x, UI.view)), K = UI.sel.keep || (UI.sel.keep = []), last = G.round >= G.rounds, L = []; if (VG.onStep(G, UI.view) && tonight()) L.push(`<b>${esc(V.GUARD[G.tg.id].name)} still bars the climb:</b> you take a Dread card for each marker beside it.`); if (g.length && tonight()) L.push(`<b>${esc(list(g.map(x => V.GUARD[x.guard].name)))} still stands:</b> you take ${g.length === 1 ? 'a Dread card' : g.length + ' Dread cards'}.`); if (me.ex) L.push(me.ex > 1 ? me.ex + ' explorers stay at home unused.' : 'One explorer stays at home unused.'); if (F.length) L.push(`<b>Still free:</b> ${esc(list([...new Set(F.map(x => x.n))]))}. Goods stay with you.`); else if (me.helpers.some(h => !h.used)) L.push('A helper is still ready.');
  if (last) L.push('This is the last round: goods left over are worth nothing.'); else L.push('You keep your goods and draw up to 5 cards.');
  return `<h3>Pass this round?</h3>${L.map(x => `<p>${x}</p>`).join('')}${me.hand.length && !last ? `<p><b>Cards left:</b> touch those you keep. The others go under your deck.</p><div class="keeps">${me.hand.map((id, i) => `<button type="button" class="btn keep${K.indexOf(i) >= 0 ? ' on' : ''}" data-a="keep" data-i="${i}" aria-pressed="${K.indexOf(i) >= 0}">${esc(V.CARDS[id].name)}${K.indexOf(i) >= 0 ? ': keep' : ''}</button>`).join('')}</div>` : ''}${F.length ? '<button type="button" class="btn go" data-a="freepass">Take them, then pass</button><button type="button" class="btn alt wide" id="gobtn" data-a="passgo">Just pass</button>' : '<button type="button" class="btn go" id="gobtn" data-a="passgo">Pass</button>'}`;
}
// a question from a card: drop a card, or choose one of two
function renderQ(q) {
  const b = $('#qbox'); if (!q || SITEQ[q.h] || (q.h === 'buy' && (!q.d.top || q.d.shut) && !shelfAsk(q)) || q.h === 'use' || ROWQ[q.h]) { b.hidden = $('#qshade').hidden = true; b.innerHTML = ''; return; } const ms = VG.moves(G), p = G.p[UI.view], some = ms.some(m => m.v === null), skip = l => some ? mvBtn({ t: 'ans', v: null }, l, 'alt') : '', big = (m, pic, t, s) => mvBtn(m, `<span class="qp">${pic}</span><span><b>${t}</b><small>${s}</small></span>`, 'hire');
  const H = { or: () => `<h3>${q.d.why === 'put' ? 'Where does it go?' : q.d.why === 'left' ? 'Drop the first item of the stall?' : q.d.left ? 'Pick ' + (q.d.left > 1 ? q.d.left + ' different things' : 'one') : q.d.may ? 'Use the ' + esc(V.CARDS[q.d.may].name) + ' now?' : q.d.two ? 'Pick two different things' : 'Choose one'}</h3><div class="ch">${q.d.opts.map((o, i) => { const m = ms.find(x => x.v === i); return m ? mvBtn(m, effHTML(o) || 'Nothing', 'gift', '', V.opText(o)) : `<button type="button" class="btn gift" disabled>${effHTML(o)}</button>`; }).join('')}</div>${skip(q.d.may ? 'Not now' : q.d.why === 'put' ? 'Under my deck' : q.d.why === 'left' ? 'Leave it' : q.d.opts.length === 1 ? 'No thanks' : 'Neither')}`,
    ...boxQ(q, ms, p, skip, big),
    keep: () => `<h3>You pass</h3><p>Touch a card you want to keep. The others go under your deck.</p><div class="ch cds">${ms.filter(m => m.v !== null).map(m => qCard(m, p.hand[m.v])).join('')}</div>${skip(q.d.k.length ? 'That is all' : 'Keep none')}`,
    mate: () => `<h3>Who leaves?</h3><p>The new one is as well trained, and ready.</p><div class="hl">${ms.filter(m => m.v !== null).map(m => { const h = p.helpers[m.v], A = V.HELP[h.id]; return big(m, PIC.help(A.job, h.gold), esc(helpName(A.id)), esc(cap1(V.opText(A[h.gold ? 'g' : 's']))) + '.'); }).join('')}</div>${skip('Nobody')}`,
    swap: () => { const gold = p.helpers[q.d.a].gold; return `<h3>Who comes for ${esc(V.HELP[p.helpers[q.d.a].id].name)}?</h3><div class="hl">${ms.filter(m => m.v !== null).map(m => { const A = V.HELP[G.helpers[m.v][0]]; return big(m, PIC.help(A.job, gold), esc(helpName(A.id)), esc(cap1(V.opText(A[gold ? 'g' : 's']))) + (A.main ? ' (main action)' : '') + '.'); }).join('')}</div>${skip('Nobody')}`; },
    exile: () => `<h3>Drop a card for good</h3><p>A Dread card costs a point. Cards you already played this round lie here too.</p><div class="ch cds">${ms.filter(m => m.v && m.v.z !== 'tile').sort((a, c) => (idAt(p, c.v) === 'dread') - (idAt(p, a.v) === 'dread')).map(m => cardHTML(idAt(p, m.v), { glow: idAt(p, m.v) === 'dread' }).replace('<button type="button"', `<button type="button" data-a="mv" data-m="${mvIndex(m)}"`)).join('')}</div>${ms.filter(m => m.v && m.v.z === 'tile').map(m => mvBtn(m, 'Drop a fear tile (−2)', 'go')).join('')}${skip('Keep them all')}`,
    hire: () => `<h3>Hire a helper</h3><p>Works for you once every round. Later your notebook can train one to gold.</p><div class="hl">${ms.map(m => { const A = V.HELP[G.helpers[m.v][0]]; return big(m, PIC.help(A.job), esc(helpName(A.id)), esc(cap1(V.opText(A.s))) + (A.main ? ' (main action)' : '') + '.'); }).join('')}</div>`,
    skill: () => `<h3>Use a helper's skill once</h3><div class="hl">${ms.filter(m => m.v !== null).map(m => { const A = V.HELP[G.helpers[m.v][0]]; return big(m, PIC.help(A.job, q.d.l === 'g'), esc(helpName(A.id)), esc(cap1(V.opText(A[q.d.l]))) + '.'); }).join('')}</div>${skip('Nobody')}`,
    up: () => `<h3>Train a helper to gold</h3><div class="hl">${ms.map(m => { const A = V.HELP[p.helpers[m.v].id]; return big(m, PIC.help(A.job, true), esc(helpName(A.id)), esc(cap1(V.opText(A.g))) + '. Ready again at once.'); }).join('')}</div>`,
    wake: () => `<h3>Who is ready again?</h3><div class="hl">${ms.map(m => { const h = p.helpers[m.v], A = V.HELP[h.id]; return big(m, PIC.help(A.job, h.gold), esc(helpName(A.id)), esc(cap1(V.opText(A[h.gold ? 'g' : 's']))) + '.'); }).join('')}</div>`,
    tile: () => { const T = q.d.key ? G.pool[q.d.key] : G[q.d.from || 'tstack']; return `<h3>${q.d.key ? 'What lies on this step' : q.d.from ? 'Step 7, almost at the top' : 'You are in the temple!'}</h3><p>Pick one extra.</p><div class="ch">${ms.map(m => mvBtn(m, effHTML(V.TILES[T[m.v]]), 'gift', '', V.opText(V.TILES[T[m.v]]))).join('')}</div>`; },
    rescue: () => `<h3>A lost explorer</h3><p>Pick one. Tired today, works for you from the next round.</p><div class="hl">${ms.map(m => { const A = V.HELP[G.rescue[m.v]]; return big(m, PIC.help(A.job), esc(helpName(A.id)), esc(cap1(V.opText(A.s))) + '.'); }).join('')}</div>`,
    look: () => `<h3>Keep one</h3><p>${q.d.n === 1 ? 'The last card of your deck.' : q.d.low ? 'The two lowest cards of your deck. The other one is played without effect.' : 'The next cards of your deck.'}</p><div class="ch cds">${ms.map(m => qCard(m, VG.seen(p, q.d)[m.v])).join('')}</div>`,
    back: () => `<h3>Put one back on top?</h3><p>The rest is played without effect.</p><div class="ch cds">${ms.filter(m => m.v !== null).map(m => qCard(m, VG.seen(p, q.d)[m.v])).join('')}</div>${skip('None')}`,
    dug: () => `<h3>Take an old item</h3><p>For nothing. It goes under your deck.</p><div class="ch cds">${ms.filter(m => m.v !== null).map(m => qCard(m, m.v)).join('')}</div>${skip('Nothing')}`,
    buy: () => { if (!q.d.top || q.d.shut) return shelfQ(q, ms, skip); const c = V.CARDS[q.d.top], cost = VG.cardCost(q.d.top, q.d.o), m = ms.find(z => z.v === 'top'), more = ms.some(z => typeof z.v === 'number'); return `<h3>Next in the stack</h3><p>${esc(cap1(V.opText(c.ops)))}.</p><div class="ch cds">${cardHTML(q.d.top, { big: 1 }).replace('<button type="button"', '<span role="img"').replace(/<\/button>$/, '</span>')}</div><div class="qb">${m ? mvBtn(m, 'Buy it for ' + (price(cost) || 'nothing'), 'go') : `<p class="no">Even now it costs ${resWords(cost)}.</p>`}${more ? '<button type="button" class="btn alt" data-a="qstall">See the stall instead</button>' : ''}${skip('No thanks')}</div>`; },
    step: () => `<h3>Pick a step</h3><div class="hl">${ms.filter(m => m.v !== null).map(m => { if (m.v.gt != null) return big(m, S5SVG(S5PIC.gate), 'The tile that bars the way, 2 points', 'You pay ' + (price(VG.less(V.bd(G).TEMPLE[m.v.gt].cost, q.d.off)) || 'nothing')); if (m.v.t != null) return big(m, PIC.temple(), 'Temple tile, ' + V.bd(G).TEMPLE[m.v.t].vp + ' points', 'You pay ' + (price(VG.less(V.bd(G).TEMPLE[m.v.t].cost, q.d.off)) || 'nothing')); const r = VG.nextRow(G, m.v.k, m.v.k === 'f' ? stS().fig.r : m.v.k === 'g' ? p.glass : p.note), S9 = V.bd(G).TRACK[r].sp[m.v.n], c = q.d.r ? {} : VG.less(S9.c, q.d.off), tr9 = q.d.r ? '' : (S9.tr || []).map(k => ic(k)).join('') + (S9.use ? ic('card', 'a card') : ''); return big(m, m.v.k === 'f' ? prof() : m.v.k === 'g' ? PIC.glass(HEX[UI.view]) : PIC.note(HEX[UI.view]), (m.v.k === 'f' ? 'The professor' : m.v.k === 'g' ? 'Magnifier' : 'Notebook') + ' to ' + (r === TOP() ? 'the temple' : 'step ' + r) + sideW(r, m.v.n), 'You pay ' + (price(c) + tr9 || 'nothing') + (G.tiles[r + '.' + m.v.n] != null ? '. First here: ' + effHTML(V.TILES[G.tiles[r + '.' + m.v.n]]) : '')); }).join('')}</div>${skip('No thanks')}` };
  b.innerHTML = H[q.h](); b.hidden = $('#qshade').hidden = false;
}
const qCard = (m, id) => cardHTML(id, {}).replace('<button type="button"', `<button type="button" data-a="mv" data-m="${mvIndex(m)}"`);
const idAt = (p, v) => p[v.z][v.i];
// ---------------------------------------------------------------- input: tap a place, a card, a step; or carry the pawn or card there
const UIACT = {};
UIACT.lead = () => pick('lead', 0); UIACT.wants = () => solo('wants', 0); UIACT.site = t => pick('site', +t.dataset.i); UIACT.hand = t => pick('hand', +t.dataset.i); UIACT.row = t => pick('row', +t.dataset.r); UIACT.track = () => pick('track'); UIACT.idol = t => pick('idol', +t.dataset.k); UIACT.guard = t => pick('guard', +t.dataset.k); UIACT.res = t => peek('res', t.dataset.k); UIACT.deck = () => peek('deck'); UIACT.shr = () => peek('shr'); UIACT.gotcard = t => peek('got', t.dataset.id);
UIACT.flip = () => { UI.face = !UI.face; UI.sel = null; render(); };
UIACT.qtop = () => { G.q.d.shut = 0; render(); };
UIACT.qstall = () => { G.q.d.shut = 1; UI.stall = true; render(); };
UIACT.slipx = () => { UI.sel = null; closeSlip(); if (G) render(); }; UIACT.pawn = () => { UI.sel = null; render(); $$('.site.glow').forEach(e => { e.classList.add('call'); setTimeout(() => e.classList.remove('call'), 900); }); };
UIACT.help = t => pick('help', +t.dataset.k); UIACT.aim = t => solo('aim', t.dataset.k); UIACT.who = t => solo('who', +t.dataset.s); UIACT.hint = () => solo('plan', 0);
function solo(k, x) { if (!G || !$('#qbox').hidden) return; if (UI.sel && UI.sel.k === k && UI.sel.x === x) { UI.sel = null; render(); return; } if (!myTurn()) return peek(k, x); UI.sel = { k, x, at: turnKey() }; sfx.play('tap'); render(); }
UIACT.pass = () => { const me = G.p[UI.view]; if (!me.hand.length && !me.ex && !G.sites.some(x => x.guard && VG.mine(x, UI.view))) act({ t: 'pass' }); else solo('pass', 0); }; UIACT.passgo = () => act({ t: 'pass', keep: UI.sel && UI.sel.keep || [] }); UIACT.keep = t => { const K = UI.sel.keep, i = +t.dataset.i, j = K.indexOf(i); if (j < 0) K.push(i); else K.splice(j, 1); render(); };
UIACT.freepass = () => { const q = freeLeft().map(x => x.m); if (!q.length) return; UI.auto = q.slice(1).concat({ t: 'pass', keep: [] }); act(q[0]); };
UIACT.chain = t => { const k = t.dataset.k, c = chainWay(k); if (c && c.filter(m => m.t === 'idol').length < 2) { UI.auto = c.slice(1); act(c[0]); } else if (UI.sel) { UI.sel.ask = k; render(); } };
UIACT.chpick = t => { if (!UI.sel) return; const d = t.dataset, C = UI.sel.ch = Object.assign({ key: d.key }, chainPick(d.key)); if (d.idk != null) C.k = +d.idk; else C.sh = +d.idsh; const W = idolWays(reach().by[d.key]); if (C.k != null && C.sh != null && !W.some(m => m.k === C.k && m.sh === C.sh)) { if (d.idk != null) delete C.sh; else delete C.k; } sfx.play('tap'); render(); };
UIACT.stall = () => { UI.stall = !UI.stall; UI.sel = null; render(); }; UIACT.stallx = () => { if (G && G.q && G.q.d.top) G.q.d.shut = 0; UI.stall = false; UI.sel = null; render(); };
UIACT.mv = t => act(UI.mv[+t.dataset.m]);
UIACT.undo = () => undo(); UIACT.replay = () => replay(); UIACT.skip = () => { UI.skip = true; hurry(); };
function act(m) { if (!m || !myTurn()) return; const S = UI.sel; if (S && S.own && m === S.go || S && S.own && m.s === S.x && m.t !== 'ans' || S && S.own && S.off && m.t === 'ans' && m.v === S.x) m = Object.assign({}, m, { pay: { cards: S.pay, coins: S.coins } }); UI.sel = null; try { GX.buzz && GX.buzz(12); } catch (x) { } closeSlip(); doMove(m); }
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-a]'); sfx.unlock();
  if (t && UIACT[t.dataset.a] && !t.disabled) { UIACT[t.dataset.a](t, e); return; }
  if (!$('#slip').hidden && !e.target.closest('#slip')) { if (UI.sel) { UI.sel = null; render(); } else closeSlip(); }
});
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('#fx').hidden) fxHide(); else if (UI.sel || !$('#slip').hidden) { UI.sel = null; closeSlip(); if (G) render(); } else if (UI.stall) UIACT.stallx(); });
const DR = { d: null, sup: 0 };
document.addEventListener('pointerdown', e => { const s = e.target.closest && e.target.closest('#hand .cd, .pawn.mine, #row .cd'); if (!s || e.button > 0 || !myTurn() || G.q || s.closest('#slip,#qbox')) return; DR.d = { src: s, id: e.pointerId, x: e.clientX, y: e.clientY, k: s.classList.contains('pawn') ? 'pawn' : s.closest('#row') ? 'row' : 'hand', r: s.getBoundingClientRect() }; });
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
function hiddenKey(g) { return [g.items.length, g.arts.length, g.s1.length, g.s2.length, g.s1[0], g.s2[0], g.guards.length, g.helpers.map(a => a.length).join(''), g.tstack.length, g.round, g.p.map(p => p.deck.length).join()].join('|'); }
const lastUndo = () => UI.undo && UI.undo[UI.undo.length - 1];
function canUndo() { const u = lastUndo(); return !!u && !G.q && UI.humans.length === 1 && !UI.camp && !inLesson() && (UI.mode === 'first' ? u.round === G.round : hiddenKey(u) === hiddenKey(G)); }
function undo() { if (!canUndo() || UI.busy) return; G = UI.undo.pop(); UI.seen = []; UI.rung = {}; UI.got = null; UI.lastR = ''; UI.tip = ''; UI.sel = null; UI.chain = []; save(); readRivals(); render(); toast('Taken back.'); }
function doMove(m) {
  if (!G) return; const s = VG.actor(G), was = deep(G), free = m.free || m.t === 'boon' || (m.t === 'idol' && !VG.giftsOf(G.p[s])[m.sh].main) || (m.t === 'bird' && V.BIRD[m.k].free) || (m.t === 'play' && !m.b && V.CARDS[G.p[s].hand[m.i]].free) || (m.t === 'asst' && !V.HELP[G.p[s].helpers[m.k].id].main) || m.t === 'ans', v0 = VG.score(G, s).total;
  if (m.t !== 'ans') { UI.undo = (UI.undo || []).slice(-11); UI.undo.push(was); if (!UI.chain.length) { UI.v0 = v0; UI.t0 = was; } UI.chain.push(m.t); UI.tip = ''; }
  if (!free) { UI.acted = G.round; UI.seen = []; UI.rung = {}; UI.got = null; UI.lastR = ''; UI.fresh = null; UI.skip = false; }
  const wide = !phone(); if (m.t === 'buy' || (m.t === 'ans' && G.q.h === 'buy')) { if (!wide) UI.stallAfter = true; } else UI.stall = false;
  const F = before(m, s), q0 = G.q, pl0 = m.pay || (m.t === 'dig' || m.t === 'disc' ? VG.payPlan(G, s, VG.digCost(G.sites[m.s])) : m.t === 'beat' ? VG.payPlan(G, s, V.GUARD[gdAt(G, m.s)].tr, V.GUARD[gdAt(G, m.s)].cost.coin) : m.t === 'res' && m.gd == null ? resPlan(m, s) : q0 && q0.h === 'go' && m.v != null ? goPlan(m.v) : null); UI.lost = [].concat(m.t === 'play' ? m.i : [], pl0 && pl0.cards || [], q0 && m.v != null && (q0.h === 'use' ? m.v : q0.h === 'exile' && m.v.z === 'hand' ? m.v.i : []) || []);
  const r = VG.apply(G, m); if (!r.ok) { UI.auto = null; render(); return; } if (m.t === 'ans' || !free) G.told = 1;
  if (G.q && (G.q.h === 'buy' || ROWQ[G.q.h]) && !shelfAsk(G.q)) { UI.stall = true; UI.stallAfter = false; }
  UI.busy = true; UI.showing = s; save(); render(); say(capMine(m, was), gainLine(was, s)); const d = travel(m, s, was, F); if (!free) UI.open = m.t;
  if (G.p[s].glass === TOP() && was.p[s].glass < TOP()) bigTurn(0, 0, 'You are in the temple!', VG.score(G, s).research - V.bd(G).NOTE_VP[G.p[s].note] + ' points for the climb'); else if (UI.open && !G.q) { if (UI.chain.length >= 3 && UI.open !== 'pass') bigTurn(UI.chain.length, was.round === G.round ? VG.score(G, s).total - UI.v0 : 0); UI.chain = []; UI.open = null; }
  wait(d, () => { if (UI.stallAfter) { UI.stall = false; UI.stallAfter = false; } found(was, s, () => { const w = !G.q && !UI.fast && !inLesson() && UI.t0 && !UI.chain.length && G.phase === 'play' ? whyLine(UI.t0) : null, end = () => { UI.rivalOn = false; UI.busy = false; UI.showing = null; storyNews(was); after(was); }; if (!w) return end(); UI.t0 = null; render(); say(w[0], w[1]); UI.rivalOn = true; wait(beatMs(1900), end); }); });
}
// several free actions and a main action in one turn: its own moment, over the chart, without a stop
function bigTurn(n, vp, head, sub) { if (UI.fast) return; const e = document.createElement('div'); e.className = 'bigt'; e.innerHTML = `<b>${head || 'Big turn!'}</b><span>${sub || n + ' things in one go' + (vp > 0 ? ', +' + pts(vp) : '')}</span>`; $('#chart').appendChild(e); sfx.play('win'); setTimeout(() => e.remove(), 2600); }
function capMine(m, g) { return caption(m, UI.view, g).replace(/^\S+ (\w+)/, (a, w) => 'You ' + (/(sses|ches|shes)$/.test(w) ? w.slice(0, -2) : w.replace(/s$/, ''))); }
function after(was) {
  if (!G) return; render();
  if (G.phase === 'over') { if (UI.mode === 'first') firstDone(); else clearSave(); UI.tip = ''; endBatch(); UI.endTip = UI.tip; wait(UI.fast ? 0 : 900, () => showResult()); return; }
  if (was && was.round !== G.round && roundCard(was)) return;
  goOn();
}
function goOn() {
  const s = VG.actor(G); if (!isHuman(s)) { rivalMove(); return; }
  if (UI.batch) { endBatch(); } UI.skip = false; if (s !== UI.view) { if (UI.humans.length > 1) { showPass(s); return; } UI.view = s; }
  if (UI.auto && UI.auto.length) { const m = UI.auto.shift(); if (VG.moves(G).some(x => VG.same(x, m))) { act(m); return; } UI.auto = null; }
  if (!G.q) readRivals(); render(); idleHelp();
}
// ---------------------------------------------------------------- the rival plays on the table: point, move, say it, let it rest. A tap hurries it.
const PACE = { calm: 1, fast: .45, wait: 1 };
const beatMs = ms => UI.fast || UI.skip ? 0 : Math.round(ms * (PACE[UI.prefs.pace || 'calm'] || 1) * (UI.scale || 1));
function wait(ms, fn) { clearTimeout(wait.t); wait.fn = fn; wait.t = setTimeout(function go() { if (window.GXR && GXR.isOpen()) { wait.t = setTimeout(go, 300); return; } wait.fn = null; fn(); }, UI.fast ? 0 : ms); }
function hurry() { const f = wait.fn; if (!f) return; wait.fn = null; clearTimeout(wait.t); f(); }
document.addEventListener('pointerdown', e => { if (!G || !wait.fn || !UI.busy || !$('#fx').hidden || !UI.rivalOn || (e.target.closest && e.target.closest('.gx-drawer,.gx-scrim,.gx-bar,.ov,.gxr,#slip,#pacts'))) return; UI.held = false; hurry(); }, true);
const rivalPick = g => VAI.choose(g, g.p[VG.actor(g)].ai || 'normal') || VG.moves(g).find(x => x.t === 'pass');
// I have passed: how many moves are still to come this round? They are shown together in at most 10 seconds
const isMain = m => !m.free && m.t !== 'ans';
function countRest() { const H = VG.sim(G), r = G.round; let n = 0; H.mute = true; while (H.phase === 'play' && H.round === r && n < 60) { const s = VG.actor(H); if (isHuman(s)) break; const m = rivalPick(H); VG.apply(H, m); if (isMain(m)) n++; } return n; }
const squeeze = n => Math.min(1, 7600 / (n * 3300));
function rivalMove() {
  if (!G || G.phase !== 'play') return; const s = VG.actor(G); if (isHuman(s)) return goOn();
  UI.busy = true; UI.rivalOn = true; if (UI.prefs.pace !== 'wait') UI.held = false;
  if (UI.humans.length === 1 && G.p[UI.view].passed && !UI.batch && !UI.fast) { const n = countRest(); UI.batch = { n: 0, from: deep(G), all: n }; UI.scale = squeeze(n); UI.seen = []; }
  render();
  const m = rivalPick(G), was = deep(G);
  if (UI.batch && !isMain(m)) { VG.apply(G, m); save(); UI.rivalOn = false; UI.busy = false; after(was); return; }   // after my pass only his main moves are shown, the small free ones just happen
  showStep(m, s, was, g => { const r = VG.apply(g, m); if (!r.ok) { const ms = VG.moves(g); VG.apply(g, ms.find(x => x.t === 'pass') || ms[ms.length - 1]); } save(); }, () => { UI.seen.push({ was, m, s }); if (UI.seen.length > (UI.batch ? 40 : 8)) UI.seen.shift(); if (UI.batch && m.t !== 'pass') UI.batch.n++; UI.rivalOn = false; UI.busy = false; after(was); });
}
function endBatch() {   // the summary of everything that happened after I passed
  const b = UI.batch; UI.batch = null; UI.scale = 1; if (!b || !b.n) return; const up0 = i => VG.score(G, i).total - VG.score(b.from, i).total; const d = G.p.map((p, i) => i === UI.view ? null : { i, up: p.glass - b.from.p[i].glass, g: p.guards.length - b.from.p[i].guards.length, f: p.found - b.from.p[i].found }).filter(Boolean), t = [];
  d.forEach(x => { if (x.g > 0) t.push('beat ' + (x.g > 1 ? x.g + ' guardians' : 'a guardian')); if (x.up > 0) t.push('climbed to ' + (G.p[x.i].glass === TOP() ? 'the temple' : 'step ' + G.p[x.i].glass)); if (x.f > 0) t.push('found ' + (x.f > 1 ? x.f + ' ruins' : 'a ruin')); });
  UI.tip = `${d.length === 1 ? short(d[0].i) : 'The rivals'} did ${b.n} more ${b.n === 1 ? 'thing' : 'things'}${t.length ? ': ' + list(t.slice(0, 2)) : ''}${d.length === 1 && up0(d[0].i) > 0 ? ', +' + pts(up0(d[0].i)) : ''}.`;
}
/* one rival step on the table. run(G) changes the state; done() after the rest. Used live and by "Show again". */
function showStep(m, s, was, run, done) {
  const free = m.free || m.t === 'ans' || m.t === 'boon', key = ringKey(m, was, s), text = caption(m, s, was);
  if (UI.fast || UI.skip) { run(G); note1(m, s, was, key); done(); return; }
  UI.showing = s; tell(s); say(text); if (key) { UI.rung[key] = 1; const e = keyEl(key); if (e) e.classList.add('rung'); }
  if (m.t === 'buy' && phone()) { UI.stall = true; document.body.classList.add('stall-open'); }
  wait(beatMs(m.t === 'pass' ? 200 : free ? 350 : 800), () => {
    const F = before(m, s); run(G); if (key[0] === 'm') delete UI.rung[key]; render(); say(text); const g = gainLine(was, s), d = travel(m, s, was, F); setTimeout(() => { if (UI.showing === s && $('#prompt').textContent.trim() === text) say(text, g); }, UI.scale < 1 ? 0 : d);
    wait(beatMs(free ? Math.max(d + 700, m.t === 'play' ? 2100 : 900) : d + (m.t === 'pass' ? 900 : 1500)), () => { note1(m, s, was, key); UI.stall = false; UI.showing = null; done(); });
  });
}
// what stays in the line: his main action and everything it brought, short enough for two lines on a phone
function note1(m, s, was, key) {
  if (key && key[0] !== 'm') UI.rung[key] = 1; const main = !m.free && m.t !== 'ans', p = was.p[s], seg = gainLine(was, s, null, true), N = UI.told && UI.told.s === s && UI.told.r === was.round && !(UI.told.shut && (main || m.t !== 'ans')) ? UI.told : (UI.told = { s, r: was.round, seg: [], v0: VG.score(was, s).total });   // one turn = the free actions before the main one, the main one, and the answers after it
  if (main) { N.shut = 1; N.t = m.t === 'pass' ? 'passed' : m.t === 'play' && V.CARDS[p.hand[m.i]].free && !m.b ? '' : caption(m, s, was).split(' ').slice(1).join(' ').replace(/^sends an explorer to/, 'digs at').replace(/[.!]$/, ''); }
  const br = m.t === 'buy' ? m.r : m.t === 'ans' && was.q && was.q.h === 'buy' ? m.v : null; if (br != null && (br === 'top' || typeof br === 'string' || was.row[br])) UI.got = (UI.got || []).filter(z => z.s !== s).concat({ s, id: rowId(was, s, br) });
  if (m.t === 'ans' && N.seg.length) { if (seg) { const q = N.seg[N.seg.length - 1]; q.g = q.g ? q.g + ', ' + seg : seg; } } else N.seg.push({ main, n: fromWhat(m, was, s), g: seg });
  if (N.t && N.s === s) { const q = N.seg.find(z => z.main), o = N.t === 'passed' ? [] : N.seg.filter(z => z !== q && z.g); v = VG.score(G, s).total - N.v0, g = N.t === 'passed' ? '' : [q && q.g, v ? (v > 0 ? '+' : '−') + pts(Math.abs(v)) : ''].filter(Boolean).join(', '); UI.lastR = `${short(s)} ${N.t}${g ? ': ' + g : ''}.${o.map(z => ` ${cap1(z.n)}: ${z.g}.`).join('')}`; } if (was.round !== G.round) UI.lastR = '';
}
const fromWhat = (m, g, s) => { const p = g.p[s]; return m.t === 'play' ? V.CARDS[p.hand[m.i]].name : m.t === 'boon' ? 'gift of ' + V.GUARD[p.guards[m.k].id].name : m.t === 'asst' ? helpName(p.helpers[m.k].id) : m.t === 'idol' ? 'idol in a shrine' : ''; };   // the source of a gain beside the main action
const ringKey = (m, g, s) => m.t === 'res' && m.n === 9 ? 'r' + V.bd(g).TOP + '.0' : m.s === 't' ? 'r' + G.tg.r + '.0' : String(m.s)[0] === 'b' ? (b => 'r' + b.r + '.' + (b.n || 0))(VG.ST.guardAt(g, m.s)) : m.s != null ? 's' + siteOfRef(m.s) : m.t === 'buy' ? (typeof m.r === 'string' ? '' : 'm' + m.r) : m.t === 'res' && g ? (r => 'r' + r + '.' + (V.bd(g).TRACK[r].sp[m.n].same == null ? m.n : V.bd(g).TRACK[r].sp[m.n].same))(VG.nextRow(g, m.k, m.k === 'f' ? g.z.st.fig.r : m.k === 'g' ? g.p[s].glass : g.p[s].note)) : '';
const keyEl = k => k[0] === 's' ? $(`.site[data-i="${k.slice(1)}"]`) : k[0] === 'm' ? $(`#row .cd[data-r="${k.slice(1)}"]`) : k[0] === 'r' ? $(`.st[data-r="${k.slice(1)}"]`) : null;
function replay() {   // his turn once more, on the same table; nothing changes
  if (!myTurn() || !UI.seen.length) return; const now = G, L = UI.seen.slice(); UI.busy = true; UI.rivalOn = true; UI.rung = {}; UI.got = null; UI.scale = squeeze(L.length); let i = 0;
  const next = () => { if (i >= L.length) { G = now; UI.scale = 1; UI.busy = false; UI.rivalOn = false; render(); return; } const st = L[i++]; G = deep(st.was); render(); showStep(st.m, st.s, st.was, g => VG.apply(g, st.m), next); }; next();
}
// ---------------------------------------------------------------- what changed, in words
function caption(m, s, g) {
  const n = short(s), p = g.p[s];
  switch (m.t) {
    case 'play': return `${n} plays ${V.CARDS[p.hand[m.i]].name}.`; case 'dig': return `${n} sends an explorer to the ${V.SITE[g.sites[m.s].tile].name}.`; case 'disc': return `${n} discovers a ruin!`;
    case 'camp': return `${n} calls ${helpName(g.helpers[m.k][0])} into the camp.`; case 'bird': return `${n} calls the hawk back.`; case 'beat': return `${n} beats the ${V.GUARD[gdAt(g, m.s)].name.replace(/^The /, '')}!`; case 'buy': return `${n} buys ${V.CARDS[rowId(g, s, m.r)].name}.`; case 'fog': return `${n} pushes the fog one step up.`; case 'gate': return `${n} opens the way with a tile.`; case 'res': if (m.k === 'f') return `${n} brings the professor one step up.`; return m.n === 9 || VG.nextRow(g, m.k, m.k === 'g' ? p.glass : p.note) === TOP() ? `${n} reaches the temple!` : `${n} brings the ${m.k === 'g' ? 'magnifier' : 'notebook'} to step ${VG.nextRow(g, m.k, m.k === 'g' ? p.glass : p.note)}.`; case 'temple': return `${n} takes a temple tile.`;
    case 'pass': return `${n} passes for this round.`; case 'boon': return m.alt === 'con' ? `${n} frightens the convoy.` : `${n} uses the gift of the ${V.GUARD[p.guards[m.k].id].name.replace(/^The /, '')}.`; case 'asst': return `${n} asks ${helpName(p.helpers[m.k].id)}.`; case 'idol': return `${n} sets an idol in a shrine.`; case 'enc': return `${n} comes back to an encounter: ${V.ENC[p.z.enc[m.k]].name}.`; case 'write': return `${n} writes about the ${V.SITE[g.sites[m.s].tile].name}.`; case 'news': return `${n} prints an article.`; default: if (g.q && m.v !== null) { const h = g.q.h, v = m.v; if (h === 'hire') return `${n} hires ${helpName(g.helpers[v][0])}.`; if (h === 'up') return `${n} trains ${V.HELP[p.helpers[v].id].name} to gold.`; if (h === 'exile') return v.z === 'tile' ? `${n} drops a fear tile.` : `${n} drops ${V.CARDS[p[v.z][v.i]].name} for good.`; if (h === 'use') return `${n} uses up ${V.CARDS[p.hand[v]].name}.`; if (h === 'buy') return `${n} takes ${V.CARDS[rowId(g, s, v)].name}.`; if (BOXCAP[h]) return `${n} ${BOXCAP[h](g, p, v)}.`; if (h === 'or') return `${n} picks: ${V.opText(g.q.d.opts[v]) || 'nothing'}.`; if (h === 'wake') return `${n} wakes ${V.HELP[p.helpers[v].id].name}.`; if (h === 'rescue') return `${n} rescues ${helpName(g.rescue[v])}.`; if (h === 'look') return `${n} looks at the deck and keeps a card.`; if (h === 'back') return `${n} puts a card back.`; if (h === 'dug') return `${n} takes an old item: ${V.CARDS[v].name}.`; if (h === 'tile') return `${n} picks an extra.`; if (h === 'beat') return `${n} beats the ${V.GUARD[gdAt(g, v)].name.replace(/^The /, '')}!`; if (h === 'go' && !g.sites[v].tile) return `${n} discovers a ruin!`; if (h === 'keep') return `${n} keeps ${V.CARDS[p.hand[v]].name}.`; if (h === 'mate') return `${n} lets ${V.HELP[p.helpers[v].id].name} go.`; if (h === 'swap') return `${n} takes ${helpName(g.helpers[v][0])}.`; if (h === 'home') return `${n} calls an explorer home.`; if (h === 'gfrom') return `${n} sends off the ${V.GUARD[g.sites[v].guard].name.replace(/^The /, '')}.`; if (h === 'act' || h === 'own') return `${n} takes the goods of the ${V.SITE[g.sites[v].tile].name}.`; if (h === 'gto') return `${n} sends a guardian to the ${V.SITE[g.sites[v].tile].name}.`; if (SITEQ[h]) return `${n} goes to the ${V.SITE[g.sites[v].tile].name}.`; } return `${n} chooses.`;
  }
}
function diff(was, s) { if (s < 0) return { res: {}, vp: 0 }; const a = G.p[s].res, b = was.p[s].res, res = {}; V.RES.forEach(k => { if (a[k] !== b[k]) res[k] = a[k] - b[k]; }); return { res, vp: VG.score(G, s).total - VG.score(was, s).total }; }
// everything one move brought, also what was paid in the same good: summed from the engine's events, not from the difference
function haul(s, add) { const h = add || { g: {}, idol: 0, card: 0, help: 0 }; (G.ev || []).forEach(e => { if (e.s !== s) return; if (e.g && (e.k === 'gain' || e.k === 'dig')) Object.keys(e.g).forEach(k => { h.g[k] = (h.g[k] || 0) + e.g[k]; }); if (e.k === 'idolfind' || e.k === 'idolfind2') h.idol++; if (e.k === 'draw') h.card += e.n; if (e.k === 'hire') h.help++; }); return h; }
function gainLine(was, s, h, noPts) { const d = diff(was, s), up = []; if (noPts) d.vp = 0; h = h || haul(s); V.RES.forEach(k => { const n = Math.max(d.res[k] || 0, h.g[k] || 0); if (n > 0) up.push('+' + n + ' ' + rw(k, n)); }); if (was.round === G.round) [['idol', 'idol'], ['card', 'card'], ['help', 'helper']].forEach(z => { if (h[z[0]]) up.push('+' + h[z[0]] + ' ' + z[1] + (h[z[0]] > 1 ? 's' : '')); }); if (d.vp && was.round === G.round) up.push((d.vp > 0 ? '+' : '−') + pts(Math.abs(d.vp))); return up.join(', '); }
// ---------------------------------------------------------------- pieces travel: from the mat (or the rival's name) to the place, goods back again
const Rc = e => e && e.getBoundingClientRect();
const chip = s => $(`#opp .op[data-s="${s}"]`);
function reducedMo() { return document.documentElement.classList.contains('gx-reduce') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function before(m, s) {
  if (UI.fast || UI.skip) return {}; const F = {}, mine = s === UI.view, q = G.q;
  if (m.t === 'dig' || m.t === 'disc') { F.pawn = Rc(mine ? $$('#pawns .pawn.mine').pop() : chip(s)); if (mine) { const pl = m.pay || VG.payPlan(G, s, VG.digCost(G.sites[m.s])); F.pay = (pl ? pl.cards : []).map(i => { const e = $(`#hand .cd[data-i="${i}"]`); return e && { r: Rc(e), html: e.outerHTML }; }).filter(Boolean); } }
  if (m.t === 'play') { const e = mine && $(`#hand .cd[data-i="${m.i}"]`); F.card = { r: Rc(e || chip(s)), html: cardHTML(G.p[s].hand[m.i]) }; }
  const br = m.t === 'buy' ? m.r : m.t === 'ans' && q && q.h === 'buy' ? m.v : null; if (br != null) { const e = $(`#row .cd[data-r="${br}"]`), r = Rc(e); F.card = { r: r && r.width ? r : Rc($('#stallB')) || Rc($('#deck')), html: cardHTML(rowId(G, s, br)) }; }
  if (m.t === 'beat') { F.gd = { r: Rc(m.s === 't' ? $(`.st[data-r="${G.tg.r}.0"]`) : String(m.s)[0] === 'b' ? $('#track') : $(`.site[data-i="${siteOfRef(m.s)}"] .gd`)), html: `<span class="pw">${PIC.guard(gdAt(G, m.s))}</span>` }; }
  F.mk = {}; $$('#track .mk').forEach(e => { F.mk[(e.classList.contains('mg') ? 'g' : 'n') + e.dataset.p] = Rc(e); });
  return F;
}
function flyTo(html, a, b, o) {
  if (!a || !b || !html) return; o = o || {}; const e = document.createElement('div'), w = o.w || a.width, h = o.h || a.height, keep = (v, n, max) => n < 100 ? v : Math.max(14, Math.min(max - n - 14, v)), ax = keep(a.left + a.width / 2 - w / 2, w, innerWidth), ay = keep(a.top + a.height / 2 - h / 2, h, innerHeight), dx = b.left + b.width / 2 - w / 2 - ax, dy = b.top + b.height / 2 - h / 2 - ay;
  e.className = 'fly' + (o.own ? ' got' : ''); e.innerHTML = html; e.style.cssText = `left:${ax}px;top:${ay}px;width:${w}px;height:${h}px;--c:${o.own || 'none'}`; document.body.appendChild(e); if (o.hide) o.hide.style.visibility = 'hidden';
  const end = `translate(${dx}px,${dy}px) scale(${o.end || 1})`, K = [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * .5}px,${keep(ay + dy * .5 - (o.arc == null ? 36 : o.arc), h, innerHeight) - ay}px) scale(${o.mid || 1.12})`, opacity: 1, offset: .5 }, { transform: end, opacity: 1 }];
  if (o.stay) K.push({ transform: end, opacity: 1 }); const dur = (o.dur || 600) + (o.stay || 0); if (o.stay) { K[1].offset = (o.dur || 600) * .5 / dur; K[2].offset = (o.dur || 600) / dur; }
  let an; try { an = e.animate(K, { duration: dur, delay: o.delay || 0, easing: 'ease-in-out', fill: 'both' }); } catch (x) { } const fin = () => { e.remove(); if (o.hide) o.hide.style.visibility = ''; if (o.then) o.then(); };
  if (an) an.onfinish = fin; else fin(); setTimeout(() => { if (e.isConnected) fin(); }, dur + (o.delay || 0) + 200);
}
function travel(m, s, was, F) {   // returns how long it takes
  if (UI.fast || UI.skip) return 0; if (reducedMo()) { pop(chip(s), gainLine(was, s)); return 300; }
  const mine = s === UI.view, d = diff(was, s), siteI = m.s != null ? m.s : m.t === 'ans' && was.q && SITEQ[was.q.h] ? m.v : null, el = siteI != null && $(`.site[data-i="${siteI}"]`), ch = Rc($('#chart')); let at = Rc(el) || null, t = 0;
  const mid = { left: ch.left + ch.width / 2 - 60, top: ch.top + ch.height * .36 - 80, width: 120, height: 160 };
  if (el && siteI != null && (m.t !== 'beat')) {   // cards are laid down, the pawn walks
    (F.pay || []).forEach((c, i) => flyTo(c.html, c.r, at, { end: .35, dur: 480, delay: i * 120 })); const now = G.sites[siteI], old0 = was.sites[siteI], fresh = m.t === 'disc' || (!old0.tile && now.tile), pw = (now.occ !== old0.occ || now.o2 !== old0.o2) && now.occ !== -1 ? el.querySelector('.occ') : null, from = F.pawn || Rc(mine ? $('#pawns') : chip(s));
    if (pw) { const r = Rc(pw); flyTo(pawnHTML(s), from, r, { w: r.width, h: r.height, dur: 750, delay: F.pay && F.pay.length ? 300 : 0, hide: pw, arc: 60, mid: 1.35 }); } t = F.pay && F.pay.length ? 1050 : 750;
    if (fresh) { const pc = el.querySelector('.pic'), old = pc.innerHTML, n = was.sites.filter((y, j) => j < siteI && y.lvl === was.sites[siteI].lvl).length; pc.innerHTML = PIC.hidden(was.sites[siteI].lvl, was.sites[siteI].lvl === 1 ? n : 8 + n); const gd = el.querySelector('.gd'), pl = el.querySelector('.plate'); if (gd) gd.style.visibility = 'hidden'; pl.style.visibility = 'hidden';
      setTimeout(() => { el.classList.add('turn'); sfx.play('discover'); setTimeout(() => { pc.innerHTML = old; pl.style.visibility = ''; }, 260); }, t); if (gd) setTimeout(() => { gd.style.visibility = ''; gd.classList.add('rise'); sfx.play('roar'); }, t + 900);
      const idn = G.p[s] && G.p[s].idols.length ? G.p[s].idols[G.p[s].idols.length - 1].id : null; if (idn) flyTo(`<span class="pw">${PIC.idol(idn)}</span>`, at, Rc(mine ? $('#extra .fnd:last-of-type') || $('#extra') : chip(s)), { w: 54, h: 58, end: .8, dur: 900, delay: t + 700, mid: 1.6, arc: 70, hide: mine ? $('#extra .fnd:last-of-type') : null }); t += 1500; }
  }
  if (m.t === 'beat' && F.gd) { flyTo(F.gd.html, F.gd.r, Rc(mine ? $('#extra .fnd:last-of-type') || $('#extra') : chip(s)), { dur: 900, mid: 1.8, hide: mine ? $('#extra .fnd:last-of-type') : null }); sfx.play('win'); t = 700; }
  if (F.card && m.t === 'play') { flyTo(F.card.html, F.card.r, mid, { w: 120, h: 160, dur: 500, stay: mine ? 700 : 1500 }); at = mid; t = 700; }
  if (F.card && m.t !== 'play' && !mine) { const big = { left: ch.left + ch.width / 2 - 95, top: ch.top + ch.height / 2 - 125, width: 190, height: 250 }, hue = s >= 0 ? HEX[s] : GREY, w = big.width, h = big.height, c = F.card; flyTo(c.html, c.r, big, { w, h, dur: 700, stay: 1100, mid: 1.05, own: hue, then: () => flyTo(c.html, big, Rc(chip(s)), { w, h, dur: 700, end: .18, mid: .7, arc: 0, own: hue }) }); at = c.r; t = 2500; }
  if (F.card && m.t !== 'play' && mine) { flyTo(F.card.html, F.card.r, mine ? Rc($('#deck')) : Rc(chip(s)), { end: .3, dur: 800, delay: 250, mid: 1.05 }); at = F.card.r; t = 350; }
  ['g', 'n'].forEach(k => { const e = $(`#track .mk.${k === 'g' ? 'mg' : 'nb'}[data-p="${s}"]`), a = F.mk && F.mk[k + s], r = Rc(e); if (!e || !a || !r || (Math.abs(a.left - r.left) < 3 && Math.abs(a.top - r.top) < 3)) return; if ((k === 'g' ? was.p[s].glass : was.p[s].note) === (k === 'g' ? G.p[s].glass : G.p[s].note)) return; flyTo(e.outerHTML, a, r, { hide: e, dur: 650, mid: 1.6, arc: 20 }); at = r; t = Math.max(t, 550); sfx.play('step'); });
  if (m.t === 'temple') at = Rc($('#track .top')); if (m.t === 'asst') at = Rc($(`#extra [data-a="help"][data-k="${m.k}"]`)) || Rc(chip(s)); if (m.t === 'boon' || m.t === 'idol') at = Rc($('#extra')) || at;
  if (!at) at = mid;
  // goods: paid ones leave my heaps, won ones come to them; the number changes when they land
  const H1 = haul(s).g, keys = V.RES.filter(k => (d.res[k] || H1[k]) && (was.round === G.round || mine)); let last = t;
  keys.forEach((k, i) => { const net = d.res[k] || 0, won = Math.max(net, H1[k] || 0), paid = won - net, he = mine ? $(`.rc[data-k="${k}"]`) : chip(s), hr = Rc(he), sz = mine ? 34 : 28; if (mine && won) setHeap(k, was.p[s].res[k] - paid);
    for (let j = 0; j < Math.min(4, paid); j++) flyTo(PIC.res(k), hr, at, { w: sz, h: sz, delay: j * 90, dur: 560 });
    const cnt = Math.min(4, won); for (let j = 0; j < cnt; j++) { const dl = t + i * 160 + j * 110; flyTo(PIC.res(k), at, hr, { w: sz, h: sz, delay: dl, dur: 560, then: j === cnt - 1 ? () => { sfx.play('coin'); if (mine && G.p[s]) setHeap(k, G.p[s].res[k]); bump(he); } : null }); last = Math.max(last, dl + 560); } });
  const pt = s >= 0 && chip(s) && chip(s).querySelector('.pt'); if (pt && was.round === G.round && d.vp) { const end = pt.textContent; pt.textContent = VG.score(was, s).total; setTimeout(() => { pt.textContent = end; }, last); }   // first the piece moves, then the points change
  if (s >= 0) { const g = gainLine(was, s); if (!mine && g) setTimeout(() => pop(chip(s), g), last); else if (mine && d.vp && was.round === G.round) setTimeout(() => pop(chip(s), (d.vp > 0 ? '+' : '−') + pts(Math.abs(d.vp))), last); }
  return Math.max(last, 500) + 100;
}
function bump(e) { if (!e || !e.isConnected) return; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
function pop(e, t) { const r = Rc(e); if (!r || !t || UI.fast) return; const d = document.createElement('div'); d.className = 'vpop' + (/^−/.test(t) ? ' neg' : ''); d.textContent = t; document.body.appendChild(d); d.style.left = Math.max(6, Math.min(innerWidth - d.offsetWidth - 6, r.left)) + 'px'; let y = r.bottom + 4; $$('.vpop').forEach(o => { const q = o.getBoundingClientRect(), x = parseFloat(d.style.left); if (o !== d && x < q.right && x + d.offsetWidth > q.left && y < q.bottom && y + d.offsetHeight > q.top) y = q.bottom + 3; }); d.style.top = y + 'px'; setTimeout(() => d.remove(), 2200); }
// ---------------------------------------------------------------- a ruin I found: the one moment worth stopping for
function found(was, s, next) {
  const e = (G.ev || []).find(x => x.k === 'discover' && x.s === s), g = (G.ev || []).find(x => x.k === 'guardian'), d = (G.ev || []).find(x => x.k === 'idolfind'), two = (G.ev || []).some(x => x.k === 'idolfind2'); if (!e || UI.fast || s !== UI.view) return rivalCrew(was, next);
  const T = V.SITE[e.tile], I = d && V.IDOL[d.idol], X = g && V.GUARD[g.guard], f = $('#fx');
  f.innerHTML = `<div class="find" role="dialog" aria-label="You found ${esc(T.name)}"><div class="fp">${PIC.site(e.tile)}</div><h2>${esc(T.name)}</h2><p>Loot: ${siteW(T)}</p>${I && I.gift.length ? `<p>The idol gives: ${I.gift.every(o => o.g) ? I.gift.map(o => W1(o.g)).join('') : esc(V.opText(I.gift)) + '.'}</p>` : ''}<div class="f2">${I ? `<div>${PIC.idol(d.idol)}<b>${esc(I.name)}</b><span>${two ? 'and a second one: 6 points' : '3 points'}</span><span class="gl">${effHTML(I.gift)}</span></div>` : ''}${X ? `<div>${PIC.guard(g.guard)}<b>${esc(X.name)}</b><span>Beat it: 5 points</span><span class="gl">${gPrice(X)}</span></div>` : ''}</div><button type="button" class="btn go">Back to the map</button></div>`;
  f.hidden = false; f.onclick = () => { fxHide(); rivalCrew(was, next); };
}
function fxHide() { const f = $('#fx'); f.hidden = true; f.innerHTML = ''; }
function rivalCrew(was, next) {   // solo: the rival crew answers inside my move; show its last step on the table
  if (!G.rival || UI.fast) return next(); const L = G.log.filter(l => l.s === -2), n = was.log.filter(l => l.s === -2).length; if (L.length <= n || G.phase === 'over') return next();
  UI.rivalOn = true; const e = (G.ev || []).filter(x => x.s === -2 && x.site != null).pop(), t = L[L.length - 1].t; UI.rung = {}; UI.got = null; G.sites.forEach((x, i) => { if (x.occ === -2 && was.sites[i].occ !== -2) UI.rung['s' + i] = 1; }); if (e) UI.rung['s' + e.site] = 1;
  render(); say(t); UI.lastR = t; wait(beatMs(1800), () => { UI.rivalOn = false; next(); });
}
function noGain(i) {   // a trip that costs as many coins as the place gives back
  const x = G.sites[i], rew = x.tile && !V.SITE[x.tile].more.length && V.SITE[x.tile].rew, pl = rew && VG.payPlan(G, UI.view, VG.digCost(x));
  return !!pl && !pl.cards.length && Object.keys(rew).every(k => k === 'coin' && rew[k] <= pl.coins);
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
function hasSave(k) { try { const o = JSON.parse(localStorage.getItem(k || SAVEKEY)); return !!o && !!o.G && o.G.v === 2; } catch (e) { return false; } }
function loadSave(k) { try { const o = JSON.parse(localStorage.getItem(k || SAVEKEY)); if (!o || !o.G || o.G.v !== 2) return false; G = o.G; UI.mode = o.mode; UI.humans = o.humans; UI.view = o.view; UI.camp = null; enterGame(); return true; } catch (e) { return false; } }
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), Math.max(2200, 500 + 90 * t.length)); }
