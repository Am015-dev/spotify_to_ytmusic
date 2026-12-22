// ===================== part 4: step cards (one at a time), guide tips, round score pad, final result =====================
function pushCard(c) { UI.cards.push(c); if (UI.cards.length === 1) drawCard(); }
function nextCard() { UI.cards.shift(); drawCard(); if (!UI.cards.length) { render(); schedule(); } }
function drawCard() {
  const pc = $('#pc'); if (!pc) return;
  const c = UI.cards[0];
  if (!c) { pc.hidden = true; pc.innerHTML = ''; pc.dataset.card = ''; return; }
  closePop(); pc.hidden = false; pc.innerHTML = ''; pc.dataset.card = c.kind;
  const bs = (c.buttons || [{ label: 'Got it', a: 'cont' }]).map(b => h('button.btn' + (b.cls ? '.' + b.cls : ''), { type: 'button', 'data-a': b.a }, b.label));
  pc.append(h('div.ph-head', h('div.ph-t', h('b', c.title), h('span', c.sub || '')), c.kind === 'pass' ? null : h('button.px', { 'data-a': 'cont', type: 'button', 'aria-label': 'Close' }, '×')), h('div.ph-body', c.body, h('div.cbtns', bs)));
  if (c.kind === 'pass') { try { const b = pc.querySelector('[data-a=take]'); if (b) b.focus({ preventScroll: true }); } catch (e) { } }
}
// ---- guide: no tip cards in any mode. The only nudge left is a ghost finger on the glowing Twin Sticks (ui8).
function coachTip(key) {
  UI.coach.seen[key] = 1; UI.coach.turn = G.round + '.' + G.turn;
  if (key === 'twinReady') UI.tip = { key, turn: UI.coach.turn };
  render();
}
function coachCheck() {
  return false;   // tips are the help kit's coach bubbles now (ui10)
  const lv = UI.coach.level; if (lv === 'off' || !G || G.phase !== 'pick') return false;
  const v = viewSeat(); if (v < 0 || !canPick() || UI.cards.length) return false;
  const turn = G.round + '.' + G.turn; if (UI.coach.turn === turn) return false;
  const seen = UI.coach.seen, p = G.players[v], c = KK.tableCounts(p.table);
  if (!seen.twinReady && c.chop && p.hand.length >= 2) { coachTip('twinReady'); return true; }
  return false;
}
// ---- round end: the count happens ON the trays. Each kind of set lights up on every tray, its points pop out of it and
// fly into the diner's score chip, which climbs. Tap the table to hurry. Then one big button. No tables, no sentences.
const winLine = () => {
  const ws = G.winners || [], v = viewSeat();
  if (ws.length > 1) return ws.indexOf(v) >= 0 ? 'A tie, and you share it!' : 'It is a tie!';
  return ws[0] === v ? 'You win!' : pname(ws[0]) + ' wins!';
};
const tw = ms => ANIM ? new Promise(r => setTimeout(r, ms * (UI.fast ? .25 : 1))) : Promise.resolve();
const seatBox = s => document.querySelector('#tbl .seat[data-seat="' + s + '"]');
const chipOf = s => { const b = seatBox(s); return b ? b.querySelector('.av .sc') : null; };
const ctrC = e => { if (!e) return null; const r = e.getBoundingClientRect(); return r.width || r.height ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
function tallyPop(txt, from, to, cls) {
  if (!ANIM || !document.body.animate || pxRM()) return Promise.resolve();
  const a = ctrC(from), b = ctrC(to); if (!a) return Promise.resolve();
  const el = h('div.tpop' + (cls ? '.' + cls : ''), txt); el.style.left = Math.round(a.x) + 'px'; el.style.top = Math.round(a.y) + 'px'; document.body.appendChild(el);
  const dx = b ? b.x - a.x : 0, dy = b ? b.y - a.y : -26, f = UI.fast ? .35 : 1;
  const an = el.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-80%) scale(1.3)', opacity: 1, offset: .28 }, { transform: 'translate(-50%,-60%) scale(1.05)', opacity: 1, offset: .5 },
    { transform: 'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) scale(' + (b ? .55 : 1) + ')', opacity: b ? .95 : 0 }], { duration: 620 * f * (AIDELAY > 0 ? Math.max(.35, AIDELAY / 650) : .35), easing: 'ease-in-out' });
  return new Promise(res => { const done = () => { el.remove(); res(); }; an.onfinish = done; an.oncancel = done; setTimeout(done, 1500); });
}
// one tray element per (seat, kind of pile); a seat whose pile is not drawn (small tray) falls back to its counter
function trayEl(s, k) { const b = seatBox(s); return b ? (b.querySelector('.grp[data-k="' + k + '"]') || b.querySelector('.ctr') || b) : null; }
const TSTEPS = ['maki', 'tempura', 'sashimi', 'dumpling', 'nigiri', 'wasabi', 'soy'];
function tallyParts(s, step, val) {
  // -> [{k, v, z}] piles of seat s that score `val` in this step
  const b = seatBox(s); const have = k => !!(b && b.querySelector('.grp[data-k="' + k + '"]'));
  if (step === 'maki') return have('roll') ? [{ k: 'roll', v: val }] : [];
  if (step === 'tempura' || step === 'sashimi' || step === 'dumpling' || step === 'soy') return have(step) ? [{ k: step, v: val }] : [];
  const parts = []; let sum = 0;
  if (b) for (const g of b.querySelectorAll('.grp[data-k^="n-"],.grp[data-k^="pn-"]')) {
    const k = g.dataset.k, kk = k.replace(/^p?n-/, ''), on = k[0] === 'p', n = +g.dataset.n, base = NIG[kk] * n;
    if (step === 'nigiri') { parts.push({ k, v: base }); sum += base; } else if (on) { parts.push({ k, v: 2 * base }); sum += 2 * base; }
  }
  if (step === 'wasabi' && have('wasabi')) parts.push({ k: 'wasabi', v: 0, z: true });
  if (sum !== val) return val ? [{ k: parts.length ? parts[0].k : 'ctr', v: val }] : parts.filter(x => x.z);   // never lose a point: one pop for the seat
  return parts.filter(x => x.v || x.z);
}
const TWORD = { maki: 'rolls', tempura: 'prawns', sashimi: 'fish', dumpling: 'buns', nigiri: 'nigiri', wasabi: 'Fire Paste', soy: 'bowls' };
// ---- the paper score sheet in the hand's place: one row per diner, filled in while their tray is counted
function padClear() { const p = $('#kkpad'); if (p) p.remove(); }
function padOpen(title) {
  padClear(); const bw = $('#beltw'); if (!bw) return; const f = focusSeat();
  const p = h('div#kkpad' + (G.np > 3 ? '.many' : ''), { role: 'table', 'aria-label': title }, h('div.kph', h('b', title), h('span', 'Total')));
  for (let k = 0; k < G.np; k++) { const s = (f + k) % G.np, av = h('span.kpa'); av.appendChild(avN(s, 96)); p.appendChild(h('div.kpr', { 'data-seat': s, role: 'row' }, av, h('span.kpn', h('b', pname(s)), h('span.kpw')), h('span.kpt', String(bankedOf(s))))); }
  bw.appendChild(p);
}
const padRow = s => document.querySelector('#kkpad .kpr[data-seat="' + s + '"]');
function padSet(s, words, total) { const r = padRow(s); if (!r) return; if (words != null) r.querySelector('.kpw').textContent = words; if (total != null) r.querySelector('.kpt').textContent = total; }
// the count goes diner by diner: their tray lights up, each scoring pile sends its points to their score, the words add up on the sheet
async function runTally(sc, last, tok) {
  const np = G.np, F = UI.fz, f = focusSeat();
  UI.news = null; UI.fast = false; F.tally = new Array(np).fill(0); UI.cur = null; say('Round over|Now each tray is counted.'); render(); padOpen('Round ' + sc.round + ' scores');
  const ok = () => tok === UI.seq && UI.rsOpen && UI.fz === F;
  const bump = s => { const c = chipOf(s), t = bankedOf(s) + F.tally[s]; padSet(s, null, t); if (!c) return; c.textContent = String(t); if (ANIM && c.animate && !pxRM()) c.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.4)' }, { transform: 'scale(1)' }], { duration: 300 }); snd('coin', { vol: .45 }); };
  const give = async (s, el, v) => { if (el && el.classList) el.classList.add('tl'); await tallyPop(signed(v), el, chipOf(s), v < 0 ? 'neg' : ''); if (!ok()) return; F.tally[s] += v; bump(s); };
  if (ANIM) { snd('round', { duck: true }); await hold(1200); }
  for (let k = 0; k < np; k++) {
    const s = (f + k) % np, nm = pname(s), words = []; if (!ok()) return;
    UI.fast = false; markCur(s); say(nm + '|Counting ' + (s === viewSeat() ? 'your' : nm + '\u2019s') + ' tray.'); await hold(200);
    for (const step of TSTEPS) {
      const val = sc.seats[s][step] || 0, parts = tallyParts(s, step, val);
      if (!parts.length && val) parts.push({ k: 'ctr', v: val });
      for (const p of parts) if (p.z || !p.v) { const e = trayEl(s, p.k); if (e && e.classList) e.classList.add('tl0'); }
      if (val) { words.push(TWORD[step] + ' ' + val); padSet(s, words.join(', ')); }
      for (const p of parts) if (!p.z && p.v) { await give(s, trayEl(s, p.k), p.v); if (!ok()) return; }
    }
    if (F.tally[s] !== sc.seats[s].total) { console.error('tally mismatch seat ' + s + ': ' + F.tally[s] + ' vs ' + sc.seats[s].total); F.tally[s] = sc.seats[s].total; bump(s); }
    if (!words.length) padSet(s, 'nothing this round');
    say(nm + '|' + (s === viewSeat() ? 'You score ' : nm + ' scores ') + F.tally[s] + ' this round.'); await hold(1300); if (!ok()) return;
    const b = seatBox(s); if (b) for (const e of b.querySelectorAll('.tl,.tl0')) e.classList.remove('tl', 'tl0');
  }
  if (last && G.final.pudding.some(n => n)) {
    // dessert: the most custard cups score, the fewest lose
    const fin = G.final; markCur(null); say('Dessert|Now the custard cups count.'); await hold(1300);
    for (let k = 0; k < np; k++) {
      const s = (f + k) % np, pts = fin.puddingPts[s], me = s === viewSeat(); if (!ok()) return; UI.fast = false; markCur(s);
      const n = fin.pudding[s]; say(pname(s) + '|' + (me ? 'You have ' : pname(s) + ' has ') + n + (n === 1 ? ' cup' : ' cups') + ': ' + (pts ? signed(pts) + (pts > 0 ? ', the most.' : ', the fewest.') : 'no change.'));
      if (pts) await give(s, trayEl(s, 'pud'), pts); { const r = padRow(s), w = r && r.querySelector('.kpw'); if (w && pts) w.textContent += ', custard ' + signed(pts); } await hold(1300);
    }
    if (!ok()) return;
    for (let s = 0; s < np; s++) if (bankedOf(s) + F.tally[s] !== fin.totals[s]) { console.error('final mismatch seat ' + s + ': ' + (bankedOf(s) + F.tally[s]) + ' vs ' + fin.totals[s]); F.tally[s] = fin.totals[s] - bankedOf(s); bump(s); }
  }
  markCur(null);
  const tot = G.players.map((p, s) => bankedOf(s) + F.tally[s]), mx = Math.max(...tot), top = tot.map((t, s) => s).filter(s => tot[s] === mx);
  top.forEach(s => { const r = padRow(s); if (r) r.classList.add('w'); });
  F.lead = top.length > 1 ? 'A tie for the lead with ' + mx + '.' : (top[0] === viewSeat() ? 'You lead with ' : pname(top[0]) + ' leads with ') + mx + '.';
  return true;
}
function rsBar(btns) {
  const rs = $('#rs'); UI.rsOpen = true; rs.hidden = false;
  rs.replaceChildren(h('div.rsbox.bar', { role: 'group', 'aria-label': 'Next' }, btns.map(b => h('button.btn' + (b.cls ? '.' + b.cls : ''), { type: 'button', 'data-a': b.a }, b.label))));
}
function showRound(sc, ge) {
  const rs = $('#rs'); UI.rsOpen = true; rs.hidden = false; rs.innerHTML = '';
  const last = G.phase === 'over', tok = UI.seq, F = UI.fz;
  UI.rsInfo = { sc, ge, skip: !ANIM, done: false, last };
  if (!(F && F.tables)) {   // online: the next round is already dealt, so there is no frozen table to count on
    rsBar([{ label: last ? 'Result' : 'Next round', a: 'rsnext', cls: 'go' }]);
    clearTimeout(UI.rsT); const info = UI.rsInfo; UI.rsT = setTimeout(() => { if (UI.rsOpen && UI.rsInfo === info) afterRound(ge); }, NET.on ? 30000 : 6000);
    return;
  }
  (async () => {
    let done = false; try { done = await runTally(sc, last, tok); } catch (e) { console.error(e); done = true; }
    if (!done || tok !== UI.seq || !UI.rsOpen) return;
    UI.rsInfo.done = true; F.msg = null; 
    if (last) {
      if (fgOn() && FG.stage < 4) { fgWindow(); return; }
      F.crown = true; markWinners();
      if (campOn()) { renderDock(); await tw(1500); if (tok === UI.seq && UI.rsOpen) afterRound(ge); }
      else showFinal();
      return;
    }
    if (fgOn() && FG.stage < 4) { fgWindow(); return; }
    say('Round ' + sc.round + ' scored|' + (F.lead || 'Ready for the next round?'));
    rsBar([{ label: 'Next round', a: 'rsnext', cls: 'go' }]);
    try { document.querySelector('#rs [data-a=rsnext]').focus({ preventScroll: true }); } catch (e) { }
  })();
}
function skipCount() { UI.fast = true; }
// winners get a crown and a glow on their seat
function markWinners() {
  if (!G || G.phase !== 'over') return;
  for (const s of G.winners || []) { const av = document.querySelector('#tbl .seat[data-seat="' + s + '"] .av'); if (av && !av.classList.contains('win')) { av.classList.add('win'); av.appendChild(h('span.crown', { html: KIT.iconSVG('crown', { size: 26 }) })); } }
}
// the result table: one column per diner (winner first); points by round, by dish and from custard, then the total
function breakdownEl(order, ws, v, tot) {
  const F = G.final, sum = (s, k) => G.rs.reduce((a, r) => a + (r[s][k] || 0), 0);
  const rows = [['Round 1', s => G.rs[0] ? G.rs[0][s].total : 0], ['Round 2', s => G.rs[1] ? G.rs[1][s].total : 0], ['Round 3', s => G.rs[2] ? G.rs[2][s].total : 0], null,
    ['Rolls', s => sum(s, 'maki')], ['Prawns', s => sum(s, 'tempura')], ['Fish', s => sum(s, 'sashimi')], ['Buns', s => sum(s, 'dumpling')], ['Nigiri', s => sum(s, 'nigiri') + sum(s, 'wasabi')], ...(G.soy ? [['Bowls', s => sum(s, 'soy')]] : []), null,
    ['Custard', s => F.puddingPts[s], s => F.pudding[s] + ' cup' + (F.pudding[s] === 1 ? '' : 's')]];
  const nm = s => s === v ? 'You' : pname(s), sg = n => n > 0 ? '+' + n : n < 0 ? '\u2212' + -n : '0';
  const head = h('tr', h('th'), ...order.map(s => h('th' + (ws.indexOf(s) >= 0 ? '.w' : ''), h('span.who', nm(s)), ws.indexOf(s) >= 0 ? h('span.cr', 'winner') : null)));
  const body = rows.map(r => r ? h('tr', h('th', r[0]), ...order.map(s => { const n = r[1](s); return h('td' + (n < 0 ? '.neg' : n === 0 ? '.z' : ''), r[0] === 'Custard' ? sg(n) : String(n), r[2] ? h('small', r[2](s)) : null); })) : h('tr.sep', h('td', { colspan: order.length + 1 })));
  const tr = h('tr.tot', h('th', 'Total'), ...order.map(s => h('td' + (ws.indexOf(s) >= 0 ? '.w' : ''), String(tot[s]))));
  return h('table.kkbd', { 'aria-label': 'Points by round, by dish and from custard' }, h('thead', head), h('tbody', body, tr));
}
function showFinal() {
  const rs = $('#rs'); UI.rsOpen = true; rs.hidden = false;
  const ws = G.winners || [], me = viewSeat(), iWin = me >= 0 && ws.includes(me);
  if (UI.fz) UI.fz.crown = true; UI.overShown = true; renderDock(); markWinners();
  const bs = NET.on ? netOverButtons() : [{ label: 'Play again', a: 'again', cls: 'go' }, { label: 'Menu', a: 'menu', cls: 'alt' }];
  rs.replaceChildren(h('div.rsbox.bar', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Result' }, bs.map(b => h('button.btn' + (b.cls ? '.' + b.cls : ''), { type: 'button', 'data-a': b.a === 'cont' ? 'rsclose' : b.a }, b.label))));
  try {
    if (!UI.camp) {
      const box = rs.querySelector('.rsbox');
      const ws2 = G.winners || [], v2 = viewSeat(), win = ws2.indexOf(v2) >= 0, tie = ws2.length > 1, rv = pname(ws2.find(s => s !== v2) != null ? ws2.find(s => s !== v2) : (v2 === 0 ? 1 : 0));
      const line = tie ? KK.STORY.quickResult.tie : (win ? KK.STORY.quickResult.win : KK.STORY.quickResult.lose).replace(/%R/g, rv);
      const tot = G.final && G.final.totals ? G.final.totals : G.players.map(() => 0), order = G.players.map((p, s) => s).sort((a, b) => tot[b] - tot[a]);
      box.insertBefore(h('div.kkres', h('div.kkr1', portraitEl(null, 44), h('div', h('b', winLine()), h('span', line))),
        breakdownEl(order, ws2, v2, tot)), box.firstChild); rs.classList.add('kkfin');
    }
  } catch (e) { console.error(e); }
  const humanWin = NET.on ? iWin : ws.some(s => G.players[s] && !G.players[s].ai);
  if (humanWin) { snd('win', { duck: true }); celebrate($('#rs')); } else snd('round', { duck: true });
  if (humans().length || NET.on) lsSet('kk_done', '1');
  if (humanWin && !UI.camp) lsSet('kk_won', '1');
  if (UI.mode !== 'net') lsSet('kk_save', '');
}
function celebrate(box) {
  if (!ANIM) return; const c = h('div.conf'); const cols = ['#e5553a', '#e0a31c', '#2a97a0', '#7a5ac8', '#5aa83c', '#f4b6d2'];
  for (let i = 0; i < 40; i++) { const e = h('i'); e.style.left = Math.round(Math.random() * 100) + '%'; e.style.background = cols[i % cols.length]; e.style.animationDelay = (Math.random() * 2) + 's'; e.style.animationDuration = (2 + Math.random() * 2) + 's'; c.appendChild(e); }
  $('#rs').appendChild(c); setTimeout(() => c.remove(), 6000);
}
function closeRS() { const rs = $('#rs'); rs.hidden = true; rs.innerHTML = ''; UI.rsOpen = false; clearTimeout(UI.rsT); UI.cur = null; padClear(); }
