// ===================== part 4: the day report (and its decisions), the shop, the pass card, the final screen, the guided tips =====================
function closeRS(quiet) { stgAbort(); const rs = $('#rs'); if (rs) { rs.hidden = true; rs.innerHTML = ''; rs.classList.remove('stg'); rs.style.top = ''; } UI.rsOpen = false; UI.rsMode = ''; if (!quiet && typeof schedule === 'function') schedule(); }
function checkReport() {
  if (!G || !UI.started) return;
  if (typeof autoDecisions === 'function') autoDecisions();
  if (typeof BF !== 'undefined' && Date.now() < BF.fxUntil && !UI.rsOpen) { clearTimeout(BF.repT); BF.repT = setTimeout(() => { checkReport(); if (!UI.rsOpen) render(); schedule(); }, BF.fxUntil - Date.now() + 30); return; }
  if (hotSeat() && UI.pass != null && !(G.phase === 'eval' && G.rep && UI.hotShared !== G.rep.round)) { showPass(UI.pass); return; }
  if (UI.rsMode === 'pass') closeRS(true);
  if (UI.rsMode === 'final') return;
  const R = G.rep;
  const v0 = viewSeat(), needs = G.phase === 'eval' && v0 >= 0 && evalQ(G.players[v0]);   // a decision of mine is waiting: its report must be open (hot-seat: after the pass card, online: after a rejoin)
  if (R && G.ev && G.ev.step === 'ess') { if (needs) { UI.rsOpen = true; UI.rsMode = 'report'; UI.stgPlay = false; renderReport(); } return; }   // box x3: essence questions come before the count is shown
  if (R && ((UI.repSeen !== R.round && (G.phase === 'eval' || G.round > R.round || G.phase === 'over')) || (needs && !UI.rsOpen))) { UI.repSeen = R.round; UI.rsOpen = true; UI.rsMode = 'report'; UI.stgPlay = true; }
  if (UI.rsOpen && UI.rsMode === 'report') renderReport();
}
function checkFinal() {
  if (!G || G.phase !== 'over') return;
  if (UI.rsMode === 'report' && UI.rsOpen) return;       // the last day's report first
  if (!UI.overShown) { UI.overShown = true; UI.rsMode = 'final'; UI.rsOpen = true; showFinal(); }
}
function dayRow(p, R) {
  if (G.phase === 'eval' && p.res && G.round === R.round) { const r = p.res; return { space: r.space, boom: p.boom, prot: p.prot, mode: r.mode, bought: r.bought, die: r.die, chips: r.chips, white: r.white, gain: p.vp - r.vp0, live: true }; }
  const hh = G.hist.find(x => x.round === R.round && x.seat === p.seat); if (!hh) return null;
  return { space: hh.space, boom: hh.boom, prot: hh.prot, mode: hh.mode, bought: hh.bought, die: hh.die, chips: hh.chips, white: hh.white, gain: hh.gain };
}
function renderReport() {
  const rs = $('#rs'); if (!rs || !G || !G.rep) return; const R = G.rep;
  if (STG.run && STG.round === R.round) { STG.dirty = true; return; }       // the day-end sequence is playing: it re-draws itself when it ends
  const v = viewSeat(), me = v >= 0 ? G.players[v] : null, myq = me && me.q && evalQ(me) ? me.q : null;
  const oldBody = rs.querySelector('.rsbody'), keepTop = oldBody ? oldBody.scrollTop : 0;
  const hotShared = hotSeat() && G.phase === 'eval' && UI.hotShared !== R.round, hotPriv = hotSeat() && !!myq && !hotShared;   // hot-seat: the table is shown once to everybody, then each maker decides in private
  const play = !!UI.stgPlay && !hotPriv && bfAnim() && G.players.some(p => dayRow(p, R)); UI.stgPlay = false;
  const bar = document.querySelector('.gx-bar'), top = bar ? Math.round(bar.getBoundingClientRect().bottom) : 46;
  rs.hidden = false; rs.classList.add('stg'); rs.style.top = document.documentElement.classList.contains('gxst-dock-top') ? 'calc(' + Math.max(0, top) + 'px + var(--gxst-dock-h,0px))' : Math.max(0, top) + 'px';   // a docked lesson card keeps its band
  const sc = stgScreen(R, v, me, myq, hotShared, hotPriv, play);
  rs.innerHTML = ''; rs.appendChild(sc.box);
  if (keepTop) { const nb = rs.querySelector('.rsbody'); if (nb) nb.scrollTop = keepTop; }
  if (play) { sc.box.addEventListener('pointerdown', () => stgFinish()); stgPlay(sc.box, sc.ds, R); }
  tipCheck(); if (typeof hlpAfter === 'function') hlpAfter();
  const done = G.phase !== 'eval' && !myq && !hotShared;
  if (typeof NET !== 'undefined' && NET.on && done && !UI.repAuto) { UI.repAuto = setTimeout(() => { UI.repAuto = 0; if (UI.rsMode === 'report' && G.phase !== 'eval') repContinue(); }, 30000); }
}
function repContinue() {
  UI.advAt = tapMark();
  if (G.phase === 'eval' && (viewSeat() >= 0 && G.players[viewSeat()].q)) return;
  closeRS(true); UI.rsMode = ''; if (G.phase === 'over') { checkFinal(); } else { render(); checkReport(); if (!UI.rsOpen) newsLines(false); schedule(); }
}
// ---------- decisions inside the report ----------
const DEC_SHORT = { shop: 'Shop: tap chips for your bag', ruby: 'Rubies: pick, then go', de: 'Boom! Points OR shopping?' };
function tileBtn(m, p, big, small, icons) { return h('button.btn.alt.tile', { 'data-a': 'mv', 'data-i': UI.legal[p.seat].indexOf(m), type: 'button', 'aria-label': m.label }, h('span.ti1', { html: icons }), h('b.ti2', big), small ? h('span.ti3', small) : null); }
// a glowing "best" on the choice a good maker would take, so no choice screen is a guess
function sugMark(box, p, q, legal) {
  try {
    if (q.h === 'shop') {
      const keys = CF.AI.shopChoice(G, p, q.d.coins, 'normal', () => 0.5) || []; const left = keys.slice();
      box.querySelectorAll('.stalls .tok').forEach(b => { const i = left.indexOf(b.dataset.k); if (i >= 0 && !b.disabled) { left.splice(i, 1); b.classList.add('sug'); } });
      return;
    }
    let m = CF.AI.choose(G, p.seat, 'normal'); if (!m) return; if (q.h === 'crow' && m.idx >= 0 && p.hold[m.idx] && p.hold[m.idx].c === 'W') m = legal.find(x => x.idx === -1) || m;
    if (UI.mode === 'tutorial') { const want = q.h === 'y1' ? legal.find(x => x.yes) : q.h === 'crow' ? legal.find(x => x.idx >= 0 && p.hold[x.idx] && p.hold[x.idx].c !== 'W') : null; if (want) m = want; }   // the tutorial's ask and the best tag always agree const js = JSON.stringify(stripM ? stripM(m) : m);
    const i = legal.findIndex(x => JSON.stringify(stripM ? stripM(x) : x) === js); if (i < 0) return;
    const b = box.querySelector('[data-a=mv][data-i="' + i + '"]'); if (b) b.classList.add('sug');
  } catch (e) {}
}
function decisionBox(p, q) { const box = decisionBox0(p, q); sugMark(box, p, q, UI.legal[p.seat] || []); return box; }
function decisionBox0(p, q) {
  const info = QINFO[q.h], legal = mvList(p.seat); UI.legal[p.seat] = legal;
  const short = DEC_SHORT[q.h];
  const box = h('div.dec.dec-' + q.h, h('h3', short || info[0]), short ? null : h('div.sm', info[1](p, q.d)));
  if (q.h === 'de') {
    const row = h('div.tiles');
    legal.forEach(m => row.appendChild(m.o === 'vp' ? tileBtn(m, p, '+' + q.d.vp, 'points', ico('vp', 40)) : tileBtn(m, p, q.d.coins, 'coins to shop', ico('coin', 40))));
    box.appendChild(row); return box;
  }
  if (q.h === 'tube') box.appendChild(tubesEl(p, q.d.max));
  const row = h('div.opts', { style: 'display:flex;flex-direction:column;gap:5px' }); legal.forEach(m => row.appendChild(moveBtn(m, p))); box.appendChild(row); return box;
}
// ---------- pass the device (hot-seat) ----------
function showPass(seat) {
  const rs = $('#rs'); if (!rs) return; rs.hidden = false; rs.classList.remove('stg'); rs.style.top = ''; UI.rsMode = 'pass'; UI.rsOpen = true;
  const p = G.players[seat]; const what = G.phase === 'eval' ? 'to make your decisions' : G.phase === 'prep' ? 'to choose' : 'to brew';
  rs.innerHTML = ''; rs.appendChild(h('div.passc', { role: 'dialog', 'aria-label': 'Pass the device' }, h('span.av', { html: avHTML(seat, 96) }), h('h2', 'Pass the device to ' + p.name), h('p', 'Only ' + p.name + ' should look ' + what + '. Your bag stays hidden from the others.'),
    h('button.btn.go', { 'data-a': 'take', type: 'button', style: 'min-width:200px;font-size:18px' }, 'I am ' + p.name + ': take the device')));
}
// ---------- the final screen ----------
function showFinal() {
  const rs = $('#rs'); if (!rs || !G) return; stgAbort(); rs.hidden = false; rs.classList.remove('stg'); rs.style.top = ''; UI.rsMode = 'final'; UI.rsOpen = true;
  const order = G.players.slice().sort((a, b) => b.vp - a.vp || b.last9 - a.last9);
  const box = h('div.rsbox', { role: 'dialog', 'aria-label': 'Final scores' });
  const body = h('div.rsbody'); const wn = G.winners.map(s => pname(s));
  body.appendChild(h('div.win', h('span', { html: avHTML(G.winners[0], 52) }), h('div', youText(G.winText))));
  const t = h('table.fin-tab'); const head = h('tr', h('th', 'Cauldron')); for (let r = 1; r <= LASTD(); r++) head.appendChild(h('th', 'D' + r)); head.append(h('th', 'Extra'), h('th', 'Total')); t.appendChild(head);
  for (const p of order) {
    const gains = []; let sum = 0; for (let r = 1; r <= LASTD(); r++) { const hh = G.hist.find(x => x.round === r && x.seat === p.seat); const gn = hh ? hh.after - dayStart(p.seat, r) : 0; gains.push(gn); sum += gn; }
    const row = h('tr' + (G.winners.indexOf(p.seat) >= 0 ? '.w' : ''), h('td', p.seat === viewSeat() ? 'You' : p.name)); gains.forEach(x => row.appendChild(h('td', x))); row.append(h('td', p.vp - sum), h('td', h('b', p.vp))); t.appendChild(row);
  }
  body.appendChild(h('div', { style: 'overflow-x:auto' }, t));
  // where each "Extra" came from, one line a cauldron (a column for each would not fit a phone)
  for (const p of order) { const x = [['rack', p.rackVp], ['leftover rubies', p.endVp], ['pennies', p.penVp]].filter(e => e[1]).map(e => e[0] + ' ' + e[1]); if (x.length) body.appendChild(h('p.sm', (p.seat === viewSeat() ? 'Your' : p.name + '\u2019s') + ' extra: ' + x.join(', ') + '.')); }
  body.appendChild(h('p.sm', 'D1 to D' + LASTD() + ' are the points each day brought (fortune cards included). Extra: leftover rubies, 2 rubies for 1 point' + (G.opts.aunts ? ', 2 for each penny you kept' : '') + (G.opts.rack && !G.opts.rackShop ? ', and the rack: all chip numbers divided by your glass' : '') + '. Tie: the cauldron that went furthest on the last day wins.'));
  const cfg = UI.cfg || {};
  const online = typeof NET !== 'undefined' && NET.on;
  box.appendChild(body);
  box.appendChild(h('div.rsfoot', h('div.cbtns', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, UI.camp && typeof GXC !== 'undefined' && GXC.active() ? h('button.btn.go', { 'data-a': 'campfin', type: 'button' }, 'Continue the story') : (!online || isHost()) ? h('button.btn.go', { 'data-a': 'again', type: 'button' }, 'Play again') : h('span.sm', 'The host can start a new game.'), h('button.btn.alt', { 'data-a': 'look', type: 'button' }, 'Look at the table'), (UI.camp ? null : h('button.btn.alt', { 'data-a': 'menu', type: 'button' }, online ? 'Lobby' : 'Menu')))));
  const conf = h('div.conf'); const cols = ['#f2b81e', '#d6392f', '#3fa04a', '#3b82d6', '#8a55c4']; for (let i = 0; i < 26; i++) { const c = h('i'); c.style.cssText = 'left:' + Math.random() * 100 + '%;background:' + cols[i % 5] + ';animation-delay:' + Math.random() * 2 + 's;animation-duration:' + (2 + Math.random() * 2) + 's'; conf.appendChild(c); }
  rs.innerHTML = ''; rs.appendChild(box); const vw = viewSeat(), lost = vw >= 0 && G.winners.indexOf(vw) < 0 && !hotSeat(); if (!UI.sim && !lost) rs.appendChild(conf);   // confetti only when you (or a hot-seat friend) won
}
// ---------- the old guided tips are retired: first-time help is the help kit (ui10.js), the staged tutorial is ui11.js ----------
const mineP = () => { const v = viewSeat(); return G && v >= 0 ? G.players[v] : null; };
function tipCheck() { if (UI.tip) { UI.tip = null; renderTip(); } }
function tipStart() { }
function renderTip() { for (const e of [$('#pc'), $('#rstip')]) if (e) { e.hidden = true; e.innerHTML = ''; } document.documentElement.classList.remove('tipon'); }
function tipOk() { UI.tip = null; renderTip(); }
