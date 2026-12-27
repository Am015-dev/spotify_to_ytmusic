// ===================== part 2: render (board, thumbnails, dock, risk, questions) =====================
// Text for every question the engine can ask (title, explanation). Options come from CF.moves().
const QINFO = {
  pick: ['Pedlar\'s Pick', () => 'Take a chip or 3 rubies'],
  swap: ['Swap Stall', () => 'Trade 1 ruby for a chip'],
  clear: ['Clear the Pods', () => 'Score 4, or remove a white 1'],
  bribe: ['Rat Bribe', (p, d) => 'Move the rat back: 1 ruby a space'],
  bounty: ['Rat Bounty', p => p.ratTails > 0 ? 'Take a 4-chip or points' : 'Take a 4-chip. No rat tails, no points.'],
  fork: ['Fork in the Road', () => CF.bookOut(G, 'P') && G.supply.P1 > 0 ? 'Take droplet +2, or a Dusk Sigh' : G.supply.P1 > 0 ? 'Take droplet +2. Dusk Sighs arrive day 3.' : 'Take droplet +2. No Dusk Sighs left.'],
  tube: ['A droplet step', (p, d) => G.opts.rack ? (d.n > 1 ? 'Place ' + d.n + ' steps: pot or rack' : 'Move the pot droplet or the rack droplet') : d.n > 1 ? 'Place ' + d.n + ' steps: pot or test tubes' : 'Move the pot droplet or the tube droplet'],
  tubep: ['A droplet step', (p, d) => G.opts.rack ? (d.n > 1 ? 'Place ' + d.n + ' steps: pot or rack' : 'Move the pot droplet or the rack droplet') : d.n > 1 ? 'Place ' + d.n + ' steps: pot or test tubes' : 'Move the pot droplet or the tube droplet'],
  redoffer: ['Red Offer', () => 'Ruby, die and rat stone, or a red 2'],
  nosy: ['Nosy Neighbour', () => 'What does your left neighbour get?'],
  anychip: ['Nosy Neighbour', () => 'Take any chip you like'],
  rattrade: ['Rat Trade', () => 'Move the rat back for a chip'],
  rathire: ['Rats for Hire', () => '1 ruby moves the rat stone 1 further'],
  haggle: ['Haggler\'s Hour', () => 'Swap one chip for a higher one'],
  crow: ['Wren Feather: pick one', () => 'Place one as your next chip'],
  peek: ['Peek and Pick', () => 'Place one chip, or none'],
  y1: ['Sunroot: send a white back', () => 'Put the white chip back in the bag?'],
  restart: ['Do-Over', () => 'Start the day again? Once only'],
  side: ['Scarlet Cap beside the pot', () => 'Add it, keep it, or return it'],
  gift: ['Spilled Brew', () => 'Take any 2-chip'],
  g2: ['Mossback gift', () => 'Pick your free chip'],
  g4: ['Drip moss', (p, d) => 'Buy steps: 1 ruby each, up to ' + d.max],
  p1: ['Gentle sigh', d => 'Take up to ' + d.n + ' rewards'],
  g3: ['Lucky-seven moss', d => 'Slide ' + d.s + ' spaces, or stay'],
  p2: ['Trade wind', () => 'Swap purple chips for rewards'],
  p4: ['A bigger chip', () => 'Swap one pot chip for a bigger'],
  de: ['Your cauldron exploded', (p, d) => 'Take ' + d.vp + ' points or shop'],
  shop: ['The fair stalls', (p, d) => 'Buy up to 2 chips'],
  ruby: ['Rubies', () => 'Rubies: move droplet +1']
};
const evalQ = p => !!p.q && (!!EVAL_Q[p.q.h] || G.phase === 'eval');   // a question of the evening is asked in the day report
const EVAL_Q = { tube: 1, gift: 1, g2: 1, g4: 1, p1: 1, g3: 1, p2: 1, p4: 1, de: 1, shop: 1, ruby: 1 };
function qKeys(m, p) {   // chips to show on an option button
  const out = [];
  if (m.items) m.items.forEach(k => out.push(k));
  else if (m.k && /^tube/.test(m.t)) (G.opts.rack ? [] : D.TUBES).slice(p.tube + 1, p.tube + 1 + m.k).forEach(k => { if (/^[A-Z]/.test(k)) out.push(k); });
  else if (m.o && /^[A-Z][1-46]$/.test(m.o)) out.push(m.o);
  else if (m.to) out.push(m.to);
  else if (m.i > 0) { const c = (p.six || []).concat(p.aside || []).find(x => x && x.i === m.i); if (c) out.push(c.c + c.v); }
  else if (typeof m.idx === 'number' && m.idx >= 0 && p.hold[m.idx] && p.hold[m.idx].c) out.push(p.hold[m.idx].c + p.hold[m.idx].v);
  return out;
}
function moveBtn(m, p, cls) {
  const keys = qKeys(m, p);
  return h('button.btn.alt' + (cls ? '.' + cls : ''), { 'data-a': 'mv', 'data-i': UI.legal[p.seat].indexOf(m), type: 'button' }, keys.length ? h('span.cb', keys.map(k => chipN(k, 26))) : null, m.label);
}
function waitingNames() { return G.players.filter(p => (G.phase === 'brew' ? p.st !== 'done' : !!p.q) && !isMine(p.seat)).map(p => p.name); }
function promptInfo() {
  if (!G) return { text: '' };
  if (G.phase === 'over') return { text: UI.rsOpen && UI.rsMode === 'final' ? '' : youText(G.winText) };
  const v = viewSeat(); const wn = waitingNames();
  if (v < 0) return { text: G.phase === 'brew' ? 'The computers are brewing.' : 'The fair goes on.' };
  const p = G.players[v];
  if (hotSeat() && UI.holder < 0) return { text: 'Pass the device.' };
  if (p.q && !evalQ(p)) return { text: QINFO[p.q.h][0] + ': ' + QINFO[p.q.h][1](p, p.q.d), mine: true };
  if (G.phase === 'brew') {
    if (p.st === 'draw' && p.lock) return { text: wn.length ? 'Decided. Waiting for others...' : 'Revealing...' };
    if (p.st === 'draw') return { text: (G.round === LASTD() ? 'Last day: Draw or Stop, secretly.' : p.pot.length ? 'Draw another, or stop.' : 'Tap Draw for your first chip.'), mine: true };
    return { text: (p.boom ? (bangDue() ? '' : 'Your cauldron exploded. ') : 'You stopped. ') + (wn.length ? 'Waiting for others...' : 'Everyone is done.') };
  }
  if (G.phase === 'prep') return { text: wn.length ? 'Waiting for others...' : 'The day begins.' };
  if (G.phase === 'eval') return { text: p.q ? QINFO[p.q.h][1](p, p.q.d) : (wn.length ? 'Waiting for others...' : 'Counting the day.'), mine: !!p.q };
  return { text: '' };
}
function placePrompt() { }
function stateLabel(p) {
  switch (seatState(p)) { case 'draw': return 'brewing'; case 'locked': return 'decided'; case 'done': return 'finished'; case 'boom': return 'exploded'; case 'post': return 'finishing'; case 'choose': return 'choosing'; case 'ready': return 'waiting'; case 'wait': return 'waiting'; case 'idle': return 'waiting'; default: return ''; }
}
// why the white limit is not 7 today (empty when it is 7)
function limitNote(p) {
  const lim = CF.limitOf(G, p); if (lim === D.limit) return ''; const why = [];
  if (G.fcard === 'thick') why.push('Thick Skin'); if (G.sets.Y === 3 && p.pot.some(c => c.c === 'Y')) why.push('Sunroot');
  return 'White limit ' + lim + ' today' + (why.length ? ' (' + why.join(' + ') + ')' : '');
}
function seatCls(p) { const s = seatState(p); return s === 'draw' || s === 'choose' || s === 'post' ? 'dr' : s === 'boom' ? 'bm' : s === 'done' ? 'dn' : ''; }
function potOpts(p, mini) {
  const shown = p.pot.length > 0 || G.phase === 'brew';
  return { pot: X2ON() ? p.pot.filter(c => !c.o) : p.pot, droplet: p.droplet, rat: p.rat > 0 && p.rat > p.droplet ? p.rat : 0, space: shown && (p.pot.length || !mini) ? CF.spaceOf(p) : null, boom: p.boom, mini: !!mini, uid: p.seat, label: p.name + '\'s cauldron' };
}
// ---------- board ----------
UI.thN = UI.thN || {};
function renderOthers() {
  const o = $('#others'); if (!o) return; const f = focusSeat(); o.innerHTML = '';
  for (const p of G.players) {
    if (p.seat === f) continue;
    const kN = p.seat + ':' + G.round, pulled = G.phase === 'brew' && UI.thN[kN] != null && p.pot.length > UI.thN[kN]; UI.thN[kN] = p.pot.length;   // a computer's pull pops its little cauldron
    const t = h('button.th' + (seatCls(p) ? '.' + seatCls(p) : '') + (pulled ? '.pulled' : ''), { 'data-a': 'focus', 'data-seat': p.seat, type: 'button', 'aria-label': p.name + ': ' + p.vp + ' points, ' + stateLabel(p) + '. Tap to look at this cauldron.' });
    t.append(h('span.av', { html: avHTML(p.seat, 38) }),
      h('span.ti', h('b', isMine(p.seat) ? 'You' : p.name), h('span.tv', h('span', { html: ico('vp', 15) }), p.vp, h('span', { html: ico('ruby', 15) }), p.rubies), h('span.ts', G.phase === 'brew' && p.ai && p.st === 'draw' && !p.pot.length ? 'next' : stateLabel(p))));
    o.appendChild(t);
  }
  o.style.display = G.np > 1 && o.children.length ? '' : 'none';
}
function renderMe() {
  const f = focusSeat(), p = G.players[f], v = viewSeat(), mine = f === v; const me = $('#me'); if (!me) return;
  const lim = CF.limitOf(G, p), ws = CF.whiteSum(p), hot = ws >= lim - 1;
  const sp = p.pot.length ? CF.spaceOf(p) : null;
  me.innerHTML = '';
  me.append(h('span.av', { html: avHTML(f, 32) }), h('span.nm', mine ? 'You' : p.name),
    h('span.st', { title: 'Victory points' }, h('span', { html: ico('vp', 18) }), h('b', p.vp)),
    h('span.st', { title: 'Rubies' }, h('span', { html: ico('ruby', 18) }), h('b', p.rubies)),
    h('span.st', { title: 'Droplet: where your first chip starts' }, h('span', { html: ico('drop', 18) }), h('b', p.droplet)),
    h('span.st.fl', { title: p.flask ? 'Flask ready' : 'Flask used' }, h('span', { html: ico('flask', 18, p.flask) })),
    h('span.st.gauge' + (hot ? '.hot' : ''), { title: 'White chips in the pot: ' + ws + ' of ' + lim + ' allowed' }, h('span', { html: KIT.chipSVG('W', 0, { size: 18 }) }), h('b.w', ws + '/' + lim)));
  if (lim !== D.limit) { const g = me.querySelector('.gauge'); if (g) { g.classList.add('chg'); g.title = limitNote(p) + ': ' + ws + ' white now'; } }
  if (sp != null && !document.documentElement.classList.contains('ph')) me.append(h('span.st', { title: 'Where you would score now' }, 'Space ' + D.COINS[sp] + ': ' + D.COINS[sp] + ' coins, ' + D.VP[sp] + ' VP' + (D.RUBY[sp] ? ' + ruby' : '')));
}
// the test tubes: 12 rewards on a rack, the tube droplet in its glass; lit = how many glasses the steps in hand can reach
function tubesEl(p, lit) {
  if (G.opts.rack) return h('button.tubes.rack', { type: 'button', 'data-a': 'tubes', 'aria-label': 'Exchange rack: ' + (p.seat === viewSeat() ? 'your' : p.name + '\'s') + ' number is ' + CF.rackOf(G)[p.tube] + (p.tube < 12 ? ', next ' + CF.rackOf(G)[p.tube + 1] : '') }, CF.rackOf(G).map((r, i) =>
    h('span.tb' + (i < p.tube ? '.past' : i === p.tube ? '.here' : i <= p.tube + (lit || 0) ? '.lit' : ''), { html: (i === p.tube ? ico('drop', 14) : '') + '<b>' + r + '</b>' })));
  const pic = r => !r ? '' : r === 'ruby' ? ico('ruby', 18) : r.slice(0, 2) === 'vp' ? '<b>' + r[2] + '</b>' : chipHTML(r, 22);
  return h('button.tubes', { type: 'button', 'data-a': 'tubes', 'aria-label': 'Test tubes: droplet in glass ' + p.tube + ' of 12' + (p.tube < 12 ? ', next: ' + CF.tubeText(D.TUBES[p.tube + 1]) : '') }, D.TUBES.map((r, i) =>
    h('span.tb' + (i < p.tube ? '.past' : i === p.tube ? '.here' : i <= p.tube + (lit || 0) ? '.lit' : '') + (r.slice(0, 2) === 'vp' ? '.pt' : ''), { html: i === p.tube ? ico('drop', 20) : pic(r) })));
}
function renderTubes() {
  let e = $('#tubes'); const on = G.opts && (G.opts.tubes || G.opts.rack); if (!on) { if (e) e.remove(); return; }
  if (!e) { e = h('div#tubes'); $('#me').after(e); }
  if (G.opts.rack && !UI.prefs.rackSeen && !UI.sim && viewSeat() >= 0 && G.phase === 'brew' && !G.players[viewSeat()].q && !UI.rsOpen && !$('#goalcard') && !$('#auntsheet')) { UI.prefs.rackSeen = true; savePrefs(); say('The numbers on top: your rack. It turns chips into points at the end. Tap it.'); } const p = G.players[focusSeat()]; e.innerHTML = ''; e.appendChild(tubesEl(p, p.q && /^tube/.test(p.q.h) ? p.q.d.max : 0));
}
function renderStage() {
  renderTubes(); renderStill(); renderAunts();
  const f = focusSeat(), p = G.players[f], cp = $('#cpot'); if (!cp) return;
  const sig = JSON.stringify([f, p.pot.map(c => c.i + ':' + c.pos), p.droplet, p.rat, p.boom, G.phase === 'brew' ? 1 : 0]);
  if (UI.potSig !== sig) { UI.potSig = sig; cp.innerHTML = KIT.potSVG(potOpts(p, false)); cp.setAttribute('aria-label', (f === viewSeat() ? 'Your' : p.name + '\'s') + ' cauldron: ' + p.pot.length + ' chips'); }
  const bd = $('#bd'), v = viewSeat(), other = v >= 0 && f !== v && !hotSeat();
  if (bd) { let t = $('#potowner'); if (!t) { t = h('div#potowner'); bd.appendChild(t); } t.hidden = !other; t.textContent = other ? p.name + '\u2019s pot' : ''; bd.classList.toggle('rivalpot', other); }
  const bi = $('#bagi'); if (bi) bi.innerHTML = ico('bag', 34) + '<b style="color:#f8eed8;font-size:15px;text-shadow:0 1px 2px #000">' + bagN(p) + '</b>';
  const cb = $('#cbad'); if (cb) { cb.hidden = !p.boom; cb.className = 'cbad' + (p.prot ? ' prot' : ''); cb.textContent = p.prot ? 'Exploded, but safe!' : 'Exploded!'; }
  if (typeof pxDirty === 'function') pxDirty();
  renderPotKey();
}
// the two numbers of a space, named beside the pot
function renderPotKey() {
  const c = $('#caul'); if (!c || $('#potkey')) return;
  c.appendChild(h('div#potkey', h('span', h('span', { html: ico('coin', 18) }), 'coins'), h('span', h('span', { html: ico('vp', 18) }), 'points')));
}
// ---------- dock ----------
function renderRisk() {
  const rk = $('#risk'); if (!rk) return; const f = focusSeat(), v = viewSeat(), p = G.players[f];
  rk.innerHTML = ''; rk.hidden = false; rk.removeAttribute('data-priv');
  const sp = p.pot.length ? CF.spaceOf(p) : null, lim = CF.limitOf(G, p), ws = CF.whiteSum(p);
  const here = sp != null ? h('div.rk.here', h('span', { html: ico('coin', 16) }), h('b', D.COINS[sp]), ' coins ', h('span', { html: ico('vp', 16) }), h('b', D.VP[sp]), ' points', D.RUBY[sp] ? [h('span', { html: ico('ruby', 16) }), ' ruby'] : null, h('span.sm', ' if you stop now')) : null;
  if (f !== v || v < 0 || p.bag.length && !p.bag[0] && p.bagN != null) {
    rk.append(h('div.rk', h('b', p.name + '\'s cauldron'), ' white ', h('b', ws + ' of ' + lim), ' · ' + plural(bagN(p), 'chip') + ' left in the bag'), ...(here ? [here] : []));
    if (p.boom) rk.append(h('div.rk.hi', 'Exploded.'));
    return;
  }
  rk.setAttribute('data-priv', f);
  const r = CF.risk(G, f);
  const pct = Math.round(r.pBoom * 100), lv = pct < 15 ? 'lo' : pct < 30 ? 'mid' : 'hi';
  if (G.phase === 'brew' && p.st === 'draw') {
    const n = Math.max(1, r.n), nb = r.boom, ny = r.whites - r.boom, nk = r.n - r.whites;
    const bar = h('div.rb', { 'aria-hidden': 'true' }, h('i', { style: 'width:' + (100 * nk / n) + '%;background:#7fd65a' }), h('i', { style: 'width:' + (100 * ny / n) + '%;background:#f2b81e' }), h('i', { style: 'width:' + (100 * nb / n) + '%;background:#d6392f' }));
    if (isPh()) { rk.append(h('div.rk', h('span', { html: ico('bag', 18) }), h('b', r.n), ' chips in the bag: ', h('b', r.whites), ' white'), bar); return; }
    rk.append(h('div.rk', h('span', { html: ico('bag', 18) }), h('b', r.n), ' chips in the bag: ', h('b', r.whites), ' white'), bar,
      h('div.rk', 'Next chip explodes it: ', h('span.big.' + lv, pct + '%'), h('span.sm', ' (' + nb + ' of ' + r.n + ' chips would explode)'), h('span.sm', ' · white total ' + r.ws + ' of ' + r.limit)), ...(limitNote(p) ? [h('div.rk.hi', limitNote(p) + '.')] : []), ...(here ? [here] : []));
    const fl = p.flask ? (p.f.canFlask && p.pot.length && p.pot[p.pot.length - 1].c === 'W' ? 'The flask can put your last white chip back.' : 'Flask ready: it can put back a white chip you just drew.') : 'Flask used today.';
    rk.append(h('div.sm.fl', fl));
  } else {
    const cs = bagCounts(p), parts = Object.keys(cs).sort().map(k => h('span.cb', chipN(k, 20), '×' + cs[k]));
    rk.append(h('div.rk', h('span', { html: ico('bag', 18) }), h('b', bagN(p)), ' chips in your bag:'), h('div.rk', parts), ...(here ? [here] : []));
  }
}
function renderFort() {
  const e = $('#fort'); if (!e) return; const c = fcardOf(G.fcard);
  let fc = $('#fortchip'); if (!fc) { const bd = $('#bd'); if (bd) { fc = h('button#fortchip', { type: 'button', 'data-a': 'fortchip', 'data-lp': 'fort' }); bd.appendChild(fc); } }
  if (!c || G.phase === 'over') { e.hidden = true; if (fc) fc.hidden = true; return; } e.hidden = false; e.className = c.kind; e.setAttribute('data-lp', 'fort');
  e.innerHTML = ''; e.setAttribute('data-a', 'fort'); e.append(fortImg(c, 'fpic'), h('span.fk', c.kind === 'blue' ? 'ALL DAY' : 'NOW'), h('div', h('b', 'Fortune: ' + c.name + ' '), h('span.fx', fortShort(c))));
  if (fc) { fc.hidden = false; fc.className = c.kind; fc.setAttribute('aria-label', 'Fortune card ' + c.name + ': ' + fortShort(c)); fc.innerHTML = ''; fc.append(fortImg(c, 'fcimg'), h('span.fk', c.kind === 'blue' ? 'ALL DAY' : 'NOW'), h('b', c.name)); }
}
function renderRoster() {
  const r = $('#roster'); if (!r) return; r.innerHTML = '';
  for (const p of G.players) {
    const b = h('button.rc' + (isMine(p.seat) ? '.me' : '') + (seatCls(p) ? '.' + seatCls(p) : ''), { 'data-a': 'focus', 'data-seat': p.seat, type: 'button', 'aria-label': p.name + ' ' + stateLabel(p) });
    b.append(h('span.cav', { html: avHTML(p.seat, 28) }), h('span.ct', h('b', isMine(p.seat) ? 'You' : p.name), h('i', stateLabel(p) + ' · ' + p.vp + ' VP')));
    r.appendChild(b);
  }
}
function renderActs() {
  const a = $('#acts'), qb = $('#qbox'); if (!a || !qb) return; a.innerHTML = ''; qb.innerHTML = ''; qb.hidden = true; renderRat(null);
  const v = viewSeat(); if (v < 0 || !G || G.phase === 'over') return;
  if (hotSeat() && UI.holder < 0) return;
  const p = G.players[v]; const legal = mvList(v); UI.legal[v] = legal;
  if (typeof NET !== 'undefined' && NET.on && NET.pend && Date.now() - NET.pendT < 700) { /* a move is in flight */ }
  if (p.q && p.q.h === 'patient') { patientAsk(); return; }
  if (p.q && !evalQ(p)) { renderQ(p, legal, qb); if (document.documentElement.classList.contains('ph-p') || qSide()) a.appendChild(brewDeck(p, v, [])); return; }   // the sheet lies over the bag (phone) or beside the pot (laptop); bag, tray and pot keep their size
  if (focusSeat() !== v) { a.appendChild(watchDeck(G.players[focusSeat()], v)); return; }
  if (G.phase !== 'brew' && G.phase !== 'prep') return;
  a.appendChild(brewDeck(p, v, G.phase === 'brew' && p.st === 'draw' ? legal : []));   // the bag and the tray stay on the table while others choose
}
function qSide() { return innerWidth >= 1200 && !document.documentElement.classList.contains('ph'); }
function renderQ(p, legal, qb) {
  const q = p.q, info = QINFO[q.h]; if (qb.hidden) { UI.qT = tapMark(); qb.classList.toggle('late', bfAnim() && !!BF.launch && Date.now() - BF.launch.t < 300); } qb.hidden = false;   // late: the drawn chip lands first, then its question slides in
  const fromCard = { redoffer: 1, nosy: 1, anychip: 1, rattrade: 1, rathire: 1, pick: 1, swap: 1, clear: 1, bribe: 1, bounty: 1, fork: 1, haggle: 1, peek: 1, gift: 1, restart: 1, givetake: 1, basket: 1, strong: 1, trade: 1 }[q.h];
  qb.append(h('div.qt', fromCard && G.fcard ? fortImg(fcardOf(G.fcard) || { id: G.fcard }, 'qfimg') : null, h('b', info[0]), h('div.qx', info[1](p, q.d))));
  if (p.hold.length && p.hold[0] && p.hold[0].c) qb.append(h('div.hold', { 'data-priv': p.seat }, p.hold.map((c, i) => h('span.cb', chipN(c.c + c.v, 34)))));
  if (q.h === 'six') qb.classList.add('q-six'); else qb.classList.remove('q-six');
  if (q.h === 'tubep') qb.append(tubesEl(p, q.d.max));
  const opts = h('div.opts' + (legal.length > 12 ? '.g2.many' : legal.length > 3 ? '.g2' : ''));
  legal.forEach(m => opts.appendChild(moveBtn(m, p)));
  qb.append(opts);
  if (typeof sugMark === 'function') sugMark(qb, p, q, legal);
}
function renderBar() {
  const bs = $('#barstat'); if (!bs) return; bs.innerHTML = '';
  if (!G) return; const dtxt = isPh() ? 'Day ' + G.round + '/' + LASTD() : 'Day ' + G.round + ' of ' + LASTD();
  bs.append(UI.camp ? h('button.dayn.gchip', { 'data-a': 'campgoal', type: 'button', 'aria-label': 'Day ' + G.round + '. Tap for the chapter goal' }, '\ud83c\udfaf ' + (isPh() ? 'Day ' + G.round : dtxt)) : isPh() ? h('button.dayn.gchip', { type: 'button', 'aria-label': 'Day ' + G.round + '. Tap to see the goal' }, dtxt) : h('span.dayn', dtxt));   // W471: a button on phones only (desktop bar keeps 5 buttons)
  const v0 = viewSeat(), f0 = v0 >= 0 ? v0 : focusSeat(), q0 = G.players[f0 >= 0 ? f0 : 0];
  if (isPh() && q0) bs.append(h('span.bst', { title: (f0 === v0 ? 'Your' : q0.name + '\'s') + ' points, rubies and flask' }, UI.camp ? null : h('span.bav', { html: avHTML(f0, 24) }), h('span', { html: ico('vp', 17) }), h('b', q0.vp), h('span', { html: ico('ruby', 16) }), h('b', q0.rubies), h('span.bfl', { html: ico('flask', 17, q0.flask) })));
  const dt = document.querySelector('.gx-dt'); if (dt) { const v = viewSeat(); dt.textContent = G.phase === 'over' ? 'Game over' : (v >= 0 && (G.phase === 'brew' ? G.players[v].st === 'draw' : !!G.players[v].q)) ? 'Your turn' : 'Waiting'; }
}
let rndT = 0;
function autoWatch() {   // once I have stopped, watch the computer that is still drawing; go back to my own pot when the day ends
  const v = viewSeat(); if (v < 0 || hotSeat() || !ANIM || UI.sim || /jsdom/i.test(navigator.userAgent || '') || tutOn()) return;
  if (Date.now() < BF.fxUntil) { clearTimeout(rndT); rndT = setTimeout(render, BF.fxUntil - Date.now() + 20); return; }   // the last result is still being read: only then the board changes hands
  const me = G.players[v];
  if (UI.autoF && (G.phase !== 'brew' || UI.autoF !== G.round)) { if (UI.focus !== v && UI.autoF) UI.focus = v; UI.autoF = 0; UI.fastAI = false; return; }
  if (!UI.autoF && G.phase === 'brew' && me.st === 'done' && UI.focus === v) { const c = G.players.find(q => q.ai && q.st === 'draw' && !q.boom && q.seat !== v); if (c) { UI.focus = c.seat; UI.autoF = G.round; } }
  if (UI.autoF && UI.focus !== v) { const c = G.players[UI.focus]; if (c && c.st !== 'draw') { const n = G.players.find(q => q.ai && q.st === 'draw' && !q.boom && q.seat !== v); if (n) UI.focus = n.seat; } }
}
function render() {
  if (!G || !UI.started) return;
  try {
    autoWatch(); focusSeat(); placePrompt();
    renderBar(); renderOthers(); renderMe(); renderStage(); renderActs(); if (BOXES()) x2Extras(); renderRisk(); renderFort(); renderRoster();
    const pi = promptInfo(), pr = $('#prompt'); if (pr) { pr.textContent = pi.text; pr.className = pi.mine ? 'mine' : ''; }
    renderHint(); renderLegend(); renderBlg(); renderDrawers(); renderNetBadge && renderNetBadge();
    bfHeat(); const db = $('#dockbody'); if (db) db.classList.toggle('deckon', !!document.querySelector('#acts .bdeck')); requestAnimationFrame(bfGhost);
    if (typeof hlpAfter === 'function') hlpAfter();
    if (typeof instrBar === 'function') { rfScan(); instrBar(); dayCard(); }   // the line and the new day's card change together with the board
  } catch (e) { console.error(e); if (window.__cfErr) window.__cfErr.push(String(e.stack || e)); }
}
function renderHint() { const e = $('#hint'); if (e) { e.hidden = true; e.innerHTML = ''; } }  // tips live in #pc (the tip card)
