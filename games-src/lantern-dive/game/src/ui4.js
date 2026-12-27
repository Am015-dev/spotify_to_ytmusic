// ===================== part 4: guide tips, pop-ups (job, diver, last trick) and the result card =====================
// ---------- tips: one at a time, never stacked; each tip once per device ----------
const TIPS = [
  { id: 'commander', when: () => G.phase === 'assign' && G.cap >= 0, title: () => G.cap === viewSeat() ? 'You are the Captain' : pname(G.cap) + ' is the Captain', body: () => (G.cap === viewSeat() ? 'You hold Lantern 4, so you pick a job first. You also lead the first trick.' : pname(G.cap) + ' holds Lantern 4, so picks a job first and leads the first trick.') + ' The gold badge on an avatar marks the Captain.' },
  { id: 'pickjob', when: () => G.phase === 'assign' && iMustAct() && UI.mode !== 'net' && !G.players[G.as.actor].helper && G.as.mode === 'draft', title: 'Pick a job', body: 'Tap a job card, then Take this job. Pick one your cards can do.' },
  { id: 'flare', when: () => G.phase === 'distress' && iMustAct(), title: 'Distress flare (optional)', body: 'Light it and everyone passes one card to a neighbour. It adds one attempt to the logbook. You can skip it.' },
  { id: 'signal', when: () => G.phase === 'signal' && iMustAct(), title: 'Signal (optional)', body: 'Once per dive, show one card: your highest, lowest or only card of a colour. Or skip.' },
  { id: 'follow', when: () => G.phase === 'play' && iMustAct() && G.trick.plays.length > 0 && !G.players[G.trick.turn].helper && LD.playable(G, G.trick.turn).length < G.players[G.trick.turn].hand.length, title: 'Follow the colour', body: 'Play the led colour if you have it. Dim cards are blocked. You never have to win.' },
  { id: 'nofollow', when: () => G.phase === 'play' && iMustAct() && G.trick.plays.length > 0 && G.trick.ls < 4 && !G.players[G.trick.turn].helper && !G.players[G.trick.turn].hand.some(c => suitOf(c) === G.trick.ls), title: 'None of that colour', body: 'Play anything. Other colours never win. A Lantern does.' },
  { id: 'trump', when: () => G.phase === 'play' && G.trick.plays.some(p => suitOf(p.c) === 4) || (UI.fz && UI.fz.plays.some(p => suitOf(p.c) === 4)), title: 'Lanterns are trumps', body: 'A Lantern beats every colour. The highest Lantern wins.' },
  { id: 'jobdone', when: () => G.phase === 'play' && G.tasks.some((t, i) => jobSt(i) > 0) && !UI.busy, title: 'A job is done', body: 'A green tick means done. A red cross ends the attempt.' }
];
function seen(id) { return !!UI.coach.seen[id]; }
function markSeen(id) { UI.coach.seen[id] = 1; if (UI.coach.level !== 'full') { try { const s = JSON.parse(lsGet('ld_tips') || '{}'); s[id] = 1; lsSet('ld_tips', JSON.stringify(s)); } catch (e) { } } }
function seenEver(id) { try { return !!JSON.parse(lsGet('ld_tips') || '{}')[id]; } catch (e) { return false; } }
function coachCheck() {
  return; // no tip cards: play happens on the board
  if (!G || !UI.started || UI.coach.level === 'off' || UI.tip || UI.cards.length || UI.dlg) return;
  if (UI.busy || (G.phase === 'play' && UI.fz)) return;
  if (viewSeat() < 0) return;
  const light = UI.coach.level === 'light';
  for (const t of TIPS) {
    if (UI.coach.seen[t.id]) continue; if (light && seenEver(t.id)) continue;
    if (light && !['commander', 'pickjob', 'flare', 'signal', 'follow', 'nofollow', 'trump', 'jobdone'].includes(t.id)) continue;
    let ok = false; try { ok = t.when(); } catch (e) { }
    if (!ok) continue;
    const title = typeof t.title === 'function' ? t.title() : t.title, body = typeof t.body === 'function' ? t.body() : t.body;
    UI.tip = { id: t.id, title, body, btn: t.btn || 'Got it' }; renderTip(); return;
  }
}
function tipOk() { if (!UI.tip) return; markSeen(UI.tip.id); UI.tip = null; renderTip(); schedule(); coachCheck(); }
// ---------- pop-ups inside the dock ----------
function closePop() { UI.pop = null; document.documentElement.classList.remove('popon'); const p = $('#ppop'); if (p) { p.hidden = true; p.innerHTML = ''; p.removeAttribute('aria-modal'); } }
function openPop(title, sub, body) {
  const p = $('#ppop'); if (!p) return; UI.pop = { title }; document.documentElement.classList.add('popon');
  p.innerHTML = ''; p.hidden = false;
  p.append(h('div.ph-head', h('div.ph-t', h('b', title), sub ? h('span', sub) : null), h('button.px', { 'data-a': 'popx', type: 'button', 'aria-label': 'Close' }, '×')), h('div.ph-body', body));
  p.setAttribute('aria-modal', 'true'); clearTimeout(UI.popT); UI.popT = setTimeout(closePop, 7000);
}
function openJob(i) {
  if (G && G.tasks[i]) showDlg({ job: i });
}
// the large job view (drawn by drawDlg): the whole sentence, one example, then Take this job
function jobView(i) {
  const t = G.tasks[i], d = TASKS[t.id], st = jobSt(i), open = G.phase === 'assign' && t.owner < 0;
  const can = open && canAct() && myMoves().some(m => m.t === 'take' && m.i === i);
  const who = t.owner >= 0 ? (pname(t.owner) === 'You' ? 'Your job' : pname(t.owner) + '\u2019s job') : 'Open job';
  const why = !open || can ? null : !iMustAct() ? 'Wait for your turn to take it.' : !d.cap && actorSeat() === G.cap ? 'The Captain cannot take this job.' : 'You cannot take this one now.';
  const more = d.k === 'pred' && t.pn >= 0 ? h('p', 'Prediction: ' + (d.open || G.phase === 'over' || ctlSeat(t.owner) === viewSeat() ? (t.pn === -2 ? 'secret' : t.pn) : 'secret')) : null;
  return h('div.dbox.jview', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Job card' },
    h('small', who + (st > 0 ? ' \u00b7 done' : st < 0 ? ' \u00b7 failed' : '') + ' \u00b7 difficulty ' + jobDiff(i)),
    h('h3', jobText(i)), talkRow(i), h('p.ex', h('b', 'Example: '), exampleFor(d)), h('p.sm', hintFor(d)), more, why ? h('p.why', why) : null, clashLine(open && can, i),
    h('div.cbtns', can ? h('button.btn.go', { 'data-a': 'takejob', 'data-i': i, type: 'button' }, 'Take this job') : null, h('button.btn' + (can ? '.alt' : '.go'), { 'data-a': 'jobback', type: 'button' }, 'Back')));
}
// the warning on a job that cannot sit beside another one (src/jobclash.js)
function clashLine(on, i) {
  const k = on && LD.jobClash(G, actorSeat(), i);
  return !k ? null : h('p.why.clash', k === 'held' ? 'Warning: nobody can win no tricks and also win one. Taking this loses the dive.' : k === 'strand' ? (LD.needsTrick(G.tasks[i].id) ? 'Warning: this leaves \u201cWin no tricks\u201d to a diver who needs a trick. The dive would be lost.' : 'Warning: you would have to take a second job that needs a trick. The dive would be lost.') : 'Careful: if the choosing comes back to you, you may have to take a job that needs a trick. Then the dive is lost.');
}
// open briefing: say that you would like this job, or ask a partner to take it (talk about jobs only, it binds nobody)
function talkRow(i) {
  const t = G.tasks[i], v = viewSeat(); if (!LD.talking(G) || t.owner >= 0 || v < 0 || hotSeat() || !LD.isDiver(G, v)) return null;
  const mine = t.want && t.want[v] === 1, row = h('div.talk');
  if (LD.canTake(G, v, i)) row.append(h('button.btn.alt', { 'data-a': 'wish', 'data-i': i, 'data-v': mine ? 0 : 1, type: 'button' }, mine ? 'I changed my mind' : 'I would like this one'));
  if (!isClient()) for (const p of G.players) if (p.ai && !p.helper && LD.canTake(G, p.seat, i)) { const w = t.want && t.want[p.seat]; row.append(h('button.btn.alt', { 'data-a': 'askjob', 'data-i': i, 'data-v': p.seat, type: 'button', disabled: t['asked' + p.seat] ? '' : null }, w === 2 ? p.name + ' takes it' : t['asked' + p.seat] ? p.name + ' would rather not' : 'Ask ' + p.name)); }
  return row;
}
// one sentence that shows the job being met, built from the job's own data
function exampleFor(d) {
  const n = c => cname(c), list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0], col = c => D.suits[c].name, np = G.np - 3;
  switch (d.k) {
    case 'cmp': {
      if (d.vs === 'cap') return 'the Captain wins 3 tricks, you win ' + (d.op === 'more' ? 4 : d.op === 'fewer' ? 2 : 3) + '.';
      if (d.vs === 'all') return 'you win 6 tricks, the others win 4 between them.';
      return d.op === 'more' ? 'you win 4 tricks, nobody else wins more than 3.' : 'you win 1 trick, everybody else wins 2 or more.';
    }
    case 'trick': return 'you win a trick with ' + (d.p === 'lt' ? '2, 4 and 6.' : d.p === 'gt' ? '7, 8 and 9.' : d.p === 'even' ? '2, 4 and 8.' : d.p === 'odd' ? '3, 5 and 9.' : d.p === 'sumgt' ? (d.th[np] < 26 ? '9, 8 and 7 (24).' : d.th[np] < 30 ? '9, 8, 7 and 6 (30).' : '9, 8, 7, 6 and 5 (35).') : d.p === 'sumlt' ? (d.th[np] < 10 ? '1, 2 and 3 (6).' : d.th[np] < 14 ? '1, 2, 3 and 4 (10).' : '1, 2, 3, 4 and 5 (15).') : '9, 8 and 5 (22).');
    case 'with': return d.cp == null ? 'you play a ' + d.v + ' and it is the highest card of the trick.' : 'your ' + d.v + ' wins a trick that holds a ' + d.cp + '.';
    case 'cards': return 'you win the trick that has the ' + n(d.cs[0]) + ' in it' + (d.last ? ', and it is the last trick.' : d.cs.length > 1 ? ', then the others.' : '.');
    case 'valn': return 'you win tricks that hold ' + d.n + ' cards numbered ' + d.v + ' between them.';
    case 'coln': return 'your won tricks hold ' + d.n + ' ' + col(d.c) + ' cards' + (d.op === 'ex' ? ' and no more.' : ' or more.');
    case 'colx': return 'your won tricks hold ' + list(d.parts.map(p => p.n + ' ' + col(p.c))) + ', no more.';
    case 'avoidc': return 'you only win tricks with no ' + d.cs.map(col).join(' and no ') + ' in them.';
    case 'avoidv': return 'a trick holds a ' + d.vs[0] + ': let another diver win it.';
    case 'avoidsub': return 'a trick holds a Lantern: let another diver win it.';
    case 'allcol': return 'you win a Coral, a Tide, a Kelp and a Sunstar card.';
    case 'onecol': return 'you win all nine Coral cards, or all nine of another colour.';
    case 'subx': return d.only ? 'the only Lantern you ever win is the Lantern ' + d.only + '.' : 'over the dive your tricks hold ' + d.n + (d.n === 1 ? ' Lantern.' : ' Lanterns.');
    case 'wsub': return 'somebody plays the ' + n(d.c) + ' and your Lantern wins that trick.';
    case 'nolead': return 'when you start a trick, you play another colour or a Lantern.';
    case 'skip': return 'your first win is trick ' + (d.n + 1) + ' or later, or never.';
    case 'none': return 'every trick goes to another diver.';
    case 'run': return d.m === 'no' ? 'you win tricks 2 and 4, never two back to back.' : 'you win tricks 3' + (d.n === 3 ? ', 4 and 5.' : ' and 4.');
    case 'ntr': return 'you win ' + d.n + (d.n === 1 ? ' trick' : ' tricks') + ' in the whole dive.';
    case 'pos': return d.only ? 'you win the ' + (d.last ? 'last' : 'first') + ' trick and lose all others.' : d.first && d.last ? 'you win trick 1 and also the final trick.' : d.last ? 'you win the final trick of the dive.' : d.first > 1 ? 'you win tricks 1 to ' + d.first + '.' : 'you win the very first trick.';
    case 'pred': return 'you say 2, then win exactly 2 tricks.';
    case 'eqcol': return d.tr ? 'one trick you win holds 1 ' + col(d.a) + ' and 1 ' + col(d.b) + '.' : 'you end with 2 ' + col(d.a) + ' and 2 ' + col(d.b) + ' cards.';
    case 'morecol': return 'you end with 2 ' + col(d.a) + ' cards and 1 ' + col(d.b) + ' card.';
  }
  return hintFor(d);
}
function hintFor(d) {
  const k = d.k;
  if (k === 'cmp') return 'Count each diver\'s tricks. A tie is neither more nor fewer.';
  if (k === 'cards') return 'You win a card by winning its trick.';
  if (k === 'with') return 'The card that wins the trick must be a colour card of that number.';
  if (k === 'pos') return 'The first trick is the first one played. The last is the final one.';
  if (k === 'morecol') return 'Zero ' + D.suits[d.b].name + ' cards is fine. A tie is not enough.';
  if (k === 'pred') return 'Win exactly your number of tricks.';
  if (k === 'subx') return 'Every Lantern in a trick you win counts.';
  if (k === 'avoidc' || k === 'avoidv' || k === 'avoidsub') return 'Every card in a trick you win is yours, even other divers\' cards.';
  return 'Every card in a trick you win is yours.';
}
function openSeat(s) {
  if (!G) return; const p = G.players[s], kids = [];
  kids.push(h('div', { style: 'display:flex;gap:10px;align-items:center' }, h('span.av56', { style: 'width:56px;height:56px;flex:0 0 56px;display:block', html: avatarS(s, 96) }), h('div', h('b', p.name + (s === G.cap ? ' (Captain)' : '')), h('div.sm', p.helper ? 'The drone: ' + pname(G.cap) + ' flies it and decides without talking.' : (p.ai ? 'Computer diver (' + p.ai + ')' : (NET.on && s === NET.mySeat ? 'You' : 'Diver'))))));
  kids.push(h('div.kv', h('span', 'Cards in hand'), h('b', p.hand.length)));
  kids.push(h('div.kv', h('span', 'Tricks won'), h('b', tricksWon()[s])));
  if (!p.helper) kids.push(h('div.kv', h('span', 'Signal'), h('b', G.comm === 'none' ? 'No signalling in this dive' : G.comm === 'narc' ? 'Shared pool: ' + G.pool + ' left' : (p.pingUsed ? 'Used' : 'Ready'))));
  const sh = shownBy(s); sh.forEach(x => kids.push(h('div.kv', h('span', 'Showed'), h('b', cname(x.c) + (x.k === 'high' ? ' (highest)' : x.k === 'low' ? ' (lowest)' : x.k === 'only' ? ' (only one)' : '')))));
  const js = jobs(s); kids.push(h('h4', { style: 'margin:6px 0 0' }, js.length ? 'Jobs' : 'No jobs'));
  js.forEach(i => kids.push(h('div.rjob' + (jobSt(i) > 0 ? '.ok' : jobSt(i) < 0 ? '.bad' : ''), h('span.mk', { html: jobSt(i) > 0 ? KIT.iconSVG('tick', 22) : jobSt(i) < 0 ? KIT.iconSVG('cross', 22) : KIT.iconSVG('list', 22) }), h('span', jobText(i)))));
  openPop(p.name, 'Diver', kids);
}
function openLast() {
  if (!G || !G.tricks.length) return; const k = G.tricks[G.tricks.length - 1];
  const row = h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center' });
  k.plays.forEach(p => row.append(h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:3px;font-size:13px;font-weight:800' }, h('div', { style: 'width:62px;height:87px', html: cardS(p.c, 62) }), pname(p.s) + (p.s === k.w ? ' ★' : ''))));
  openPop('Last trick', 'Trick ' + (k.n + 1), [row, h('p', pname(k.w) + ' won it with ' + cname(k.wc) + '.'), h('p.sm', 'You can only look at the last trick.')]);
}
// ---------- the result card ----------
function showResult() {
  if (!G || G.phase !== 'over' || UI.overShown) return; UI.overShown = true;
  if (UI.mode === 'tutorial') return;   // the staged tutorial explains the end itself (ui12.js)
  try { Prog.ended(G); } catch (e) { console.error(e); }
  clearInterval(UI.clk);
  const rs = $('#rs'); rs.hidden = false; rs.innerHTML = ''; UI.rsOpen = true;
  const R = G.result, ok = R.ok, m = G.mission, p = Prog.load();
  const box = h('div.rsbox.gx-endsheet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': ok ? 'Dive complete' : 'Dive failed' });
  box.append(ok ? h('div.win', h('span', { html: KIT.iconSVG('star', 34) }), h('span', 'Dive complete!')) : h('div.lose', h('span', { html: KIT.iconSVG('cross', 30) }), h('span', 'The dive failed.')));
  if (!ok && R.why) { const ws = String(R.why), jb = /^A job cannot be done any more: /.test(ws), wp = ws.split(/:\s+/); wp.forEach((x, i) => { if (jb && i > 0) return; box.append(h('p', i < wp.length - 1 || jb ? x + '.' : x)); }); }   // short lines: the cause, then the job (a broken job is the red row below: not said twice)
  if (ok && G.tricks.length < G.ntr && G.mission.id !== 27) box.append(h('p.sm', 'Every job was done after trick ' + G.tricks.length + '. The dive ended at once. Cards in hand do not matter.'));
  if (R.free) box.append(h('p', h('b', 'Nobody could have avoided this.'), ' With these jobs no way of sharing and no order of play could win. This try is not counted: swap the jobs or deal again.'));
  box.append(h('p.sm', diveLabel() + (UI.mode === 'descent' ? '' : campOn() ? ' · try ' + (G.att - (G.free || 0)) + ' of ' + campTanks() : ' · attempt ' + (G.att - (G.free || 0))) + (G.distress ? campOn() ? ' · distress flare lit' : ' · distress flare lit (+1)' : '')));
  // done = tick; broken = cross + which trick, card and diver broke it; never broken (the dive stopped for another reason) = "not finished"
  G.tasks.forEach((t, i) => {
    const st = R.tasks[i], det = R.det && R.det[i], nb = ok || st > 0 ? '' : st < 0 ? (det || 'It could not be met before the dive ended.') : 'Not finished. The dive ended first.';
    box.append(h('div.rjob' + (st > 0 ? '.ok' : st < 0 ? '.bad' : '.open'), h('span.mk', { html: st > 0 ? KIT.iconSVG('tick', 24) : st < 0 ? KIT.iconSVG('cross', 24) : '<svg class="ic" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 12H18"/></svg>' }), h('span', h('b', pname(t.owner) + ': '), jobText(i), nb ? h('small.why', nb) : null)));
  });
  if (LD.noJobs(m)) box.append(h('div.rjob' + (ok ? '.ok' : '.bad'), h('span.mk', { html: KIT.iconSVG(ok ? 'tick' : 'cross', 24) }), h('span', h('b', 'The rule: '), ruleShort(m), ok ? h('small.why', 'It held to the last trick.') : null)));
  else if (!ok) box.append(h('p.sm', 'The red cross marks the job that broke. Grey jobs were still open.'));
  if (campOn()) { }   // the journey counts its own tries (campResult)
  else if (m.kind === 'log') {
    if (ok) { const n = p.done[m.id]; box.append(h('p', 'Logged: dive ' + (m.label || m.id) + ' done in ' + n + ' attempt' + (n === 1 ? '' : 's') + (p.flare[m.id] ? ' (the flare counts one).' : '.'))); }
    else box.append(h('p.sm', 'Attempts on this dive: ' + (p.tries[m.id] || 0) + (LD.noJobs(m) ? '.' : '. Stuck from the start? Try new jobs.')));
  } else if (m.kind === 'deep' && ok) box.append(h('p', 'Deep dive ' + m.d + ' complete. The next one is difficulty ' + (m.d + 1) + '.'));
  if (UI.camp && typeof GXC !== 'undefined' && GXC.active()) { campResult(box, ok); rs.append(box); snd(ok ? 'win' : 'lose'); return; }
  if (UI.mode === 'descent') { descResult(box, ok); rs.append(box); snd(ok ? 'win' : 'lose'); return; }
  const bt = h('div.cbtns');
  const host = !NET.on || isHost();
  if (ok) {
    if (host && m.kind === 'log' && m.id !== 32) bt.append(h('button.btn.go', { 'data-a': 'nextdive', type: 'button' }, 'Next dive'));
    else if (host && m.kind === 'log') bt.append(h('button.btn.go', { 'data-a': 'nextdive', type: 'button' }, 'Deep dive ' + D.deep.start));
    else if (host && m.kind === 'deep') bt.append(h('button.btn.go', { 'data-a': 'nextdive', type: 'button' }, 'Next: deep dive ' + (m.d + 1)));
    else if (host) bt.append(h('button.btn.go', { 'data-a': 'retrysame', type: 'button' }, 'Play again'));
  } else if (host) {
    bt.append(h('button.btn.go', { 'data-a': 'retrysame', type: 'button' }, LD.noJobs(m) ? 'Try again' : 'Try again (same jobs)'));
    if (!LD.noJobs(m)) bt.append(h('button.btn', { 'data-a': 'retrynew', type: 'button' }, 'Try again (new jobs)'));
  }
  bt.append(h('button.btn.alt', { 'data-a': 'rsclose', type: 'button' }, 'Look at the table'));
  bt.append(h('button.btn.alt', { 'data-a': NET.on ? 'netopen' : 'menu', type: 'button' }, NET.on ? 'Lobby' : 'Menu'));
  box.append(bt); rs.append(box); snd(ok ? 'win' : 'lose');
}
function closeRS() { const rs = $('#rs'); if (rs) { rs.hidden = true; rs.innerHTML = ''; } UI.rsOpen = false; }
// the logbook order; with the extra dives on, 16a (two stages) and 16b sit between 16 and 17
function nextNo(id) { const on = x1Wanted(); if (id === 16 && on) return 101; if (id === 101) return 102; if (id === 102) return on ? 103 : 17; if (id === 103) return 17; return id + 1; }
function nextDive() {
  if (!G || G.phase !== 'over' || NET.on && !isHost()) return;
  const m = G.mission; const o = Object.assign({}, UI.opt || {});
  if (m.kind === 'log') { if (m.id !== 32) { o.kind = 'log'; o.mission = nextNo(m.id); } else { o.kind = 'deep'; o.deep = Math.max(D.deep.start, Prog.load().deep.level); } }
  else if (m.kind === 'deep') { o.kind = 'deep'; o.deep = m.d + 1; }
  closeRS(); const mode = UI.mode;
  UI.opt = Object.assign(UI.opt || {}, { kind: o.kind, mission: o.mission, deep: o.deep });
  if (NET.on) { netStart(); return; }
  newGame(mode, Object.assign({}, UI.cfg || {}, { kind: o.kind, mission: o.mission, deep: o.deep, np: (UI.cfg && UI.cfg.np) || G.hn, seats: UI.cfg && UI.cfg.seats || undefined }));
}
