// ===================== part 3: game flow (new game, AI driver, human actions, event sequences, hot-seat, save) =====================
function lvAt(opt, k) { const a = opt.lv || DEF.lv; return a[Math.max(0, Math.min(3, k))] || opt.level || 'normal'; }
// which divers sit at the table: seat 0 is you (portrait YOU), the others are companions 0..3 chosen on the setup screen
function chefsFor(np, opt) {
  const pick = Array.isArray(opt.seats) ? opt.seats.filter((c, i, a) => c >= 0 && c <= 3 && a.indexOf(c) === i) : [];
  const n = Math.max(1, np - 1); if (pick.length >= n) return [YOU].concat(pick.slice(0, n));
  const out = [YOU].concat(pick); for (let c = 0; c <= 3 && out.length < np; c++) if (out.indexOf(c) < 0) out.push(c);
  return out;
}
function missionFrom(opt) {
  if (opt.kind === 'free') return { kind: 'free', d: opt.d, cmt: opt.cmt };
  if (opt.kind === 'job') return { kind: 'free', d: 1, jobs: [Math.max(1, Math.min(96, opt.job | 0 || 1)) - 1] };
  if (opt.kind === 'deep') return { kind: 'deep', level: opt.deep };
  return { kind: 'log', id: D.dive(opt.mission | 0) ? opt.mission | 0 : 1, plus: opt.plus | 0 || undefined };
}
function resetUI(mode, cfg) {
  clearTimeout(UI.tm); UI.seq++; UI.rq = [];
  { const e = document.getElementById('rstep'); if (e) e.remove(); } Object.assign(UI, { started: true, rstep: null, preReady: false, mode, cfg, holder: -1, sel: -1, job: -1, pingSel: false, giveSel: -1, pop: null, cards: [], fz: null, busy: false, over: null, overShown: false, enter: 'deal', now: null, want: null, goon: false, skip: false, hint: null, why: '', predN: -1, tip: null, evN: G.evN, clockLeft: G.clock || null, timerAt: 0, fingerOn: mode !== 'ai' && mode !== 'tutorial' && (+lsGet('ld_finger') || 0) < 3, holdJobs: null });
  const st = $('#start'); if (st) st.hidden = true; const rs = $('#rs'); if (rs) { rs.hidden = true; rs.innerHTML = ''; } const pa = $('#pass'); if (pa) { pa.hidden = true; pa.innerHTML = ''; }
  try { GX.close(); } catch (e) { } closePop(); const pc = $('#pc'); if (pc) { pc.hidden = true; pc.innerHTML = ''; }
}
const FAST_JOBS = [76, 77, 78, 80, 81];   // first trick, first two / three tricks, only the first, only the last: from dive 6 on
function newGame(mode, o) {
  o = o || {};
  const opt = Object.assign({}, DEF, { mission: startDive() }, UI.opt || {}, o);
  let np = Math.max(2, Math.min(5, opt.np | 0 || 4)), names = [], ai = [];
  if (mode === 'tutorial') { np = 3; opt.kind = 'log'; opt.mission = 1; opt.seats = [3, 2]; }   // the staged tutorial (ui12.js): you, Dag and Sumi
  if (mode === 'net') { np = opt.np; names = opt.players.map(p => p.name); ai = opt.players.map(p => p.ai || null); }
  const chefs = mode === 'net' ? null : chefsFor(np, opt);
  if (mode !== 'net') for (let i = 0; i < np; i++) {
    const c = chefs[i], lv = c !== YOU ? lvAt(opt, c) : (opt.level || 'normal');
    if (mode === 'hot') { names.push(i === 0 ? 'Diver 1' : 'Diver ' + (i + 1)); ai.push(null); }
    else if (mode === 'ai') { names.push(D.names[c]); ai.push(lv); }
    else if (i === 0) { names.push('You'); ai.push(null); }
    else { names.push(D.names[c]); ai.push(mode === 'tutorial' ? 'normal' : lv); }
  }
  UI.chefs = chefs;
  let mission = mode === 'net' ? (opt.mission && typeof opt.mission === 'object' ? opt.mission : missionFrom(opt)) : missionFrom(opt);
  let seed = UI.seed != null ? UI.seed : (Date.now() ^ (Math.random() * 1e9)) | 0;
  let tries = 0;
  // the staged tutorial is a fixed, stacked deal (data.js first); the computer divers are scripted (ui12.js tutMove)
  const gs = mode === 'tutorial' ? tutorialStack(D.first) : (o.stack || null);
  const early = mode === 'vs' && !gs && opt.kind === 'log' && opt.mission <= 5 && UI.seed == null;
  do {
    G = LD.newGame({ players: np, seed, names, ai, mission, timer: !!opt.timer, stack: gs, drone: opt.drone, boss: mode === 'descent' ? opt.boss || null : null });
  } while (early && G.tasks.some(t => FAST_JOBS.includes(t.id)) && ++tries < 20 && (seed = (seed + 7919) | 0, true));   // the first dives of a quick game deal other jobs than those a single early trick can lose
  if (mode !== 'tutorial') G.share = 1;   // the computer crew passes (when the rules let it) so every human diver holds a job: the crew does not carry you
  G.noProg = mode === 'tutorial' || (mission.kind !== 'log' && mission.kind !== 'deep');
  UI.lf = o.lf || 0; lfClose(); resetUI(mode, { np, level: opt.level, lv: (opt.lv || DEF.lv).slice(), seats: chefs ? chefs.slice(1) : null, kind: opt.kind, mission: opt.mission, d: opt.d, cmt: opt.cmt, deep: opt.deep, job: opt.job, timer: !!opt.timer, drone: opt.drone });
  UI.news = [];
  UI.coach = { level: mode === 'tutorial' || !UI.prefs.hints ? 'off' : 'light', seen: {}, keep: false };
  UI.said = {}; UI.dlg = null; try { drawDlg(); } catch (e) { }
  if (mode === 'vs' && !NET.on && !o.noGoal) UI.dlg = LD.noJobs(G.mission) ? { who: 'mara', title: 'Goal', lead: ruleShort(G.mission), body: ['This dive has no job cards.', 'The rule must hold until the last trick.', 'Break it once and the attempt ends.'], btn: 'Dive' } : G.mission.blind ? { who: 'mara', title: 'Goal', lead: 'Everybody wins as many tricks as their numbers say.', body: ['The jobs stay face down. Only the numbers count.', '2 and 4 on your cards: exactly 6 tricks.', 'No card, no trick.'], btn: 'Dive' } : G.mission.l1 ? { who: 'mara', title: 'Goal', lead: 'The Captain wins exactly ' + (G.mission.id === 101 ? 2 : 3) + ' tricks.', body: ['Whoever holds Lantern 1 is the Captain.', 'No 7, 8 or 9 may lie in these tricks.'], btn: 'Dive' } : { who: 'mara', title: 'Goal', lead: 'Finish every job card to win the dive together.', body: (G.mission.rule ? [G.mission.rule] : []).concat('Each job belongs to one diver.', 'A job is met by the tricks that diver wins.', 'One broken job ends the attempt.'), btn: 'Dive' }, G.unk >= 0 && UI.dlg.body.unshift(drawnLine()), drawDlg();
  placePrompt(); render(); sndMusic(); autosave(); schedule();
}
function tutorialStack(t) {   // t = D.first (the first dive) or, for the lesson, D.tutorial
  t = t || D.tutorial;
  const L = { C: 0, T: 1, K: 2, S: 3, L: 4 }, h = t => t.split(' ').map(x => D.card(L[x[0]], +x.slice(1)));
  return { tasks: t.tasks.slice(), hands: t.hands.map(h), nopass: true };
}
function nextAttempt(same) {
  if (!G || G.phase !== 'over') return;
  const fresh = !same;
  LD.nextAttempt(G, { same: !fresh });
  const keep = { mode: UI.mode, cfg: UI.cfg };
  clearTimeout(UI.tm); UI.seq++; UI.rq = [];
  Object.assign(UI, { preReady: false, holder: -1, sel: -1, job: -1, pingSel: false, giveSel: -1, pop: null, cards: [], fz: null, busy: false, over: null, overShown: false, enter: 'deal', now: null, want: null, goon: false, skip: false, hint: null, predN: -1, tip: null, evN: G.evN, clockLeft: G.clock || null, timerAt: 0 });
  const rs = $('#rs'); if (rs) { rs.hidden = true; rs.innerHTML = ''; } UI.rsOpen = false;
  closePop(); render(); sndMusic(); autosave(); if (NET.on && isHost()) netPush(true); schedule();
}
// ---------- the turn driver ----------
function aiWants() {
  if (!G || G.phase === 'over') return false;
  if (UI.mode !== 'tutorial' && LD.AI.talkDue(G)) return true;   // open briefing: the partners speak first
  for (const s of LD.pending(G)) if (G.players[s].ai) return true;
  if (UI.mode === 'tutorial' && typeof tutPingDue === 'function' && tutPingDue()) return true;
  if (G.phase === 'play' && G.trick.plays.length === 0 && UI.mode !== 'tutorial') for (const p of G.players) if (p.ai && !p.helper && LD.canPing(G, p.seat) && LD.AI.pingChoice(G, p.seat)) return true;
  return false;
}
function schedule() {
  clearTimeout(UI.tm);
  if (!G || !UI.started) return;
  if (lfTick()) return;   // the first game's stage line and cards (first.js)
  if (G.phase === 'over') { if (!UI.busy && !UI.overShown) showResult(); return; }
  if (UI.busy) return;
  if (window.GXR && GXR.isOpen() && !NET.on) return;   // the crew waits while the rules book is open
  if (isClient()) { try { coachCheck(); } catch (e) { } return; }
  if (UI.cards.length) return;
  if (ruleStepCheck()) return;   // a special rule's first-time step is up (ui12.js)
  if (UI.mode === 'tutorial' && tutAuto()) return;
  if (UI.mode === 'tutorial' && tutPaused()) { UI.tm = setTimeout(schedule, 200); return; }
  try { if (storyCheck()) return; } catch (e) { console.error(e); }
  if (G.clock && G.clockRun && UI.timerAt === 0) { UI.timerAt = Date.now(); UI.clockLeft = G.clock; startClock(); }
  if (UI.pingSel && !NET.on && UI.mode !== 'tutorial' && canSigNow(viewSeat())) return;   // the computers wait while you pick a card to signal
  if (preWait() && !(G.players.some(p => p.ai && !p.helper && LD.canPing(G, p.seat) && LD.AI.pingChoice(G, p.seat)))) { try { coachCheck(); } catch (e) { } return; }   // the computer leader waits for your Ready
  if (aiWants()) {
    const d = AIDELAY <= 0 ? 0 : Math.round(AIDELAY * (.08 + .14 * Math.random()));
    const tok = UI.seq; UI.tm = setTimeout(() => { if (tok === UI.seq) aiTurn(); }, d); return;
  }
  if (iMustAct()) UI.skip = false;
  if (hotSeat()) hotNext();
  try { coachCheck(); } catch (e) { console.error(e); }
}
function aiTurn() {
  if (!G || UI.busy || G.phase === 'over') return;
  let ok = false; try { ok = UI.mode === 'tutorial' ? tutAiStep() : LD.AI.step(G); } catch (e) { console.error(e); }
  if (!ok) { schedule(); return; }
  afterApply(G.events.slice());
}
function commit(seat, mv) {
  if (!G || G.phase === 'over') return false;
  const r = LD.apply(G, seat, mv);
  if (!r.ok) { snd('error'); toast(r.error || 'Could not do that.'); return false; }
  const evs = G.events.slice(); const v = viewSeat();
  if (seat === v) { UI.sel = -1; UI.job = -1; UI.pingSel = false; UI.giveSel = -1; UI.hint = null; UI.predN = -1; }
  if (hotSeat()) { const nx = LD.pending(G).filter(s => !G.players[s].ai); if (!nx.includes(UI.holder)) UI.holder = -1; }
  afterApply(evs); return true;
}
const ANIM_EV = new Set(['play', 'trick', 'swap', 'take', 'ping', 'deal', 'over', 'job']);
function afterApply(evs) {
  if (NET.on && isHost()) { try { netRecord(evs); netPush(); } catch (e) { console.error(e); } }
  autosave();
  if (evs.some(e => e.t === 'play' || e.t === 'trick' || e.t === 'swap' || e.t === 'take' || e.t === 'ping')) { playEvs(evs); return; }
  if (evs.some(e => e.t === 'over')) { playEvs(evs); return; }
  render(); schedule();
}
// ---------- human actions ----------
function doMove(mv) {
  const v = viewSeat(); if (v < 0) return false;
  if (tutOn()) { const was = JSON.stringify(G); if (!tutGate(mv)) return false; UI.tutWas = was; }      // the staged tutorial: only the action the step asks for goes through
  fingerDone();
  if (isClient()) { netAct(mv); UI.sel = -1; UI.pingSel = false; UI.giveSel = -1; UI.job = -1; render(); return true; }
  return commit(v, mv);
}
function pickMove(pred) { return myMoves().find(pred); }
function tapHand(id) {
  if (!canAct()) {
    if (G && UI.busy && UI.now && !UI.fz && G.phase === 'play' && iMustAct() && !G.players[G.trick.turn].helper && LD.playable(G, G.trick.turn).includes(id)) { UI.fastT = true; UI.want = id; return; }   // tapped while the last rival card still rests: it plays as soon as that is done
    if (G && !isOver() && !UI.busy) toast('Wait for your turn.'); else { const el = document.querySelector('#hand .hc[data-id="' + id + '"]'); if (el) { el.classList.add('nudge'); setTimeout(() => el.classList.remove('nudge'), 350); } } return; }
  const v = viewSeat(), ph = G.phase;
  if (UI.pingSel) { const ok = pingSpots(v).has(id); if (!ok) { snd('error'); toast('Pick your highest, lowest or only card of a colour.'); return; } if (tutOn() && !GXT.act({ type: 'tap', what: 'pingsel', c: id })) return; UI.sel = UI.sel === id ? -1 : id; snd('click'); render(); return; }
  if (ph === 'pass') { const m = myMoves().find(x => x.t === 'give' && x.c === id); if (!m) { snd('error'); toast('You cannot pass Lanterns.'); return; } UI.giveSel = id; doMove(m); return; }
  if (ph === 'play') {
    const T = G.trick, turn = T.turn;
    if (ctlSeat(turn) !== v || G.players[turn].helper) { toast(G.players[turn].helper ? 'Tap the drone\'s cards.' : 'Wait for ' + pname(turn) + '.'); return; }
    const legal = LD.playable(G, turn); if (!legal.includes(id)) { snd('error'); const ls = T.ls, msg = T.plays.length ? 'Not that one: follow ' + (ls === 4 ? 'the Lantern' : D.suits[ls].name) + '.' : 'You cannot lead that card.'; toast(msg); return; }
    UI.sel = id; UI.hint = null; playSel(); return;
  }
  toast('Not your turn yet.');
}
function tapDrone(id) {
  if (!canAct() || G.phase !== 'play') return; const T = G.trick, turn = T.turn, v = viewSeat();
  if (!G.players[turn].helper || ctlSeat(turn) !== v) { toast('Not the drone\'s turn.'); return; }
  if (!LD.playable(G, turn).includes(id)) { snd('error'); toast('The drone must follow ' + (T.ls === 4 ? 'the Lantern' : D.suits[T.ls].name) + '.'); return; }
  UI.sel = id; playSel();
}
function playSel() {
  if (!canAct() || UI.sel < 0 || G.phase !== 'play') return; const v = viewSeat(), turn = G.trick.turn;
  const m = myMoves().find(x => x.t === 'play' && x.c === UI.sel); if (!m) { snd('error'); return; }
  doMove(m);
}
// the named button of the large job view: the card flies to your seat (a tap on the card itself only opens the view)
function takeJob(i) {
  if (!canAct() || G.phase !== 'assign') return; const m = myMoves().find(x => x.t === 'take' && x.i === i);
  if (!m) { snd('error'); toast(iMustAct() ? (!TASKS[G.tasks[i].id].cap && actorSeat() === G.cap ? 'The Captain cannot take that.' : 'You cannot take that one.') : 'Wait for your turn.'); return; }
  doMove(m);
}
// confirm the card picked in Signal mode
function sigStart() {
  const v = viewSeat(); if (!canAct() || !canSigNow(v)) return;
  if (tutOn() && !GXT.act({ type: 'tap', what: 'signal' })) return;
  UI.pingSel = true; UI.sel = -1; fingerDone(); render();
}
function sigOk() { if (UI.sel < 0) { toast('Pick a glowing card first.'); return; } const id = UI.sel; tapPing(id); }
function tapPing(id) {
  if (!canAct()) return; const m = myMoves().find(x => x.t === 'ping' && x.c === id);
  if (!m) { snd('error'); toast('You cannot show that card.'); return; }
  UI.pxPing = viewSeat(); doMove(m);
}
// ---------- hot-seat ----------
function hotNext() {
  if (!hotSeat() || UI.cards.length || UI.busy) return;
  const pend = LD.pending(G).filter(s => !G.players[s].ai); if (!pend.length) return;
  // the flare decision needs no hidden information: nobody has to take the device, and the hand stays hidden meanwhile
  if (G.phase === 'distress') { if (UI.holder >= 0) { UI.holder = -1; render(); } return; }
  if (UI.holder >= 0 && pend.includes(UI.holder)) return;
  const nx = pend[0]; UI.holder = -1; UI.sel = -1; UI.job = -1; UI.pingSel = false; UI.giveSel = -1;
  pushCard({ kind: 'pass', seat: nx, title: 'Pass the device to ' + pname(nx), body: 'Hand the device to ' + pname(nx) + '. Their cards stay hidden until they press the button.', btn: pname(nx) + ' is ready' });
  render();
}
function pushCard(c) { UI.cards.push(c); drawCard(); }
function drawCard() {
  const pa = $('#pass'); if (!pa) return; const c = UI.cards[0];
  if (!c) { pa.hidden = true; pa.innerHTML = ''; return; }
  pa.hidden = false; pa.innerHTML = '';
  pa.append(h('div.pbox', { role: 'dialog', 'aria-modal': 'true', 'aria-label': c.title }, h('h2', c.title), h('p', c.body), h('button.btn.go', { type: 'button', 'data-a': 'takedev' }, c.btn || 'Continue')));
}
function takeDevice() { const c = UI.cards[0]; if (!c || c.kind !== 'pass') return; UI.cards.shift(); UI.holder = c.seat; drawCard(); render(); schedule(); }
// ---------- the event sequences: cards fly to the table, the trick is swept to its winner ----------
// ---------- "what just happened": one plain line per event that touches the team (jobs taken, tricks won, jobs done or failed, signals) ----------
function trickWhy(e, cu) {
  const lan = e.plays.filter(p => suitOf(p.c) === 4).length, ws = suitOf(e.wc);
  if (ws === 4) return lan > 1 ? ', the highest Lantern.' : ': a Lantern beats every colour.';
  if (cu === 'low') return ', the lowest ' + D.suits[ws].name + ' (Undertow curse).';
  if (cu === 'any') return ', the highest number of any colour (Riptide curse).';
  if (cu === 'sleep' && lan) return ', the highest ' + D.suits[ws].name + ': the Lanterns slept (curse).';
  return ', the highest ' + D.suits[ws].name + '.';
}
function newsFrom(evs) {
  const out = [], q = '“', qq = '”';
  for (const e of evs) {
    if (e.t === 'deal') UI.news = [];
    else if (e.t === 'take') out.push((e.seat === viewSeat() ? 'You took ' : pname(e.seat) + ' took ') + q + jobShort(e.i) + qq + '.');
    else if (e.t === 'swap') out.push('Every diver passed one card ' + (G.hn === 2 ? 'to the partner.' : e.dir > 0 ? 'to the left.' : 'to the right.'));
    else if (e.t === 'ping') out.push(pname(e.seat) + ' showed ' + cname(e.c) + (e.k ? ': ' + (e.seat === viewSeat() ? 'your' : 'their') + (e.k === 'high' ? ' highest ' : e.k === 'low' ? ' lowest ' : ' only ') : ' ') + (e.k ? D.suits[suitOf(e.c)].name + '.' : '(highest, lowest or only one?)') + (e.seat === viewSeat() ? '' : ' Their signal is now used (red cross).'));
    else if (e.t === 'trick') { const ti = G.tricks.findIndex(k => k.plays[0].c === e.plays[0].c); out.push((ti >= 0 ? 'Trick ' + (ti + 1) + ': ' : '')  + pname(e.w) + ' won with ' + cname(e.wc) + trickWhy(e, ti >= 0 ? G.tricks[ti].cu : '')); }
    else if (e.t === 'job' && e.st > 0 && isBoss()) { UI.hitAt = Date.now(); const B = bossChar(); out.push('\u2714 ' + pname(G.tasks[e.i].owner) + ' finished \u201c' + jobShort(e.i) + '\u201d. ' + B.name + ' takes a hit: \u201c' + B.hit[(G.tasks.filter((t, k) => jobSt(k) > 0).length - 1) % B.hit.length] + '\u201d'); setTimeout(() => { try { bossBar(); } catch (er) { } }, 750); }
    else if (e.t === 'job' && e.st > 0) out.push('✔ ' + pname(G.tasks[e.i].owner) + ' finished ' + q + jobShort(e.i) + qq + '.');
    else if (e.t === 'job' && e.st < 0) out.push('✖ ' + (G.tasks[e.i].owner === viewSeat() ? 'Your' : pname(G.tasks[e.i].owner) + '’s') + ' job ' + q + jobShort(e.i) + qq + ' can no longer be done.');
  }
  if (out.length) UI.news = (UI.news || []).concat([out.join(' ')]).slice(-3); // one sentence per moment
}
function drainQ() { if (UI.rq.length && !UI.busy) { const q = UI.rq.shift(); playEvs(q); } }
// a +1 (or any short word) that rises from a seat
function floatAt(seat, text, cls) {
  try {
    const bd = $('#bd'), el = document.querySelector('[data-key="seat' + seat + '"]'); if (!bd || !el) return;
    const B = bd.getBoundingClientRect(), r = el.getBoundingClientRect(), f = h('div.fl' + (cls ? '.' + cls : ''), text);
    // the job word sits higher than the "+1 trick" float so the two never overlap; both stay fully inside #bd (6px margin)
    const high = cls === 'jobok' || cls === 'jobbad';
    let x = r.left - B.left + r.width / 2, y = r.top - B.top + r.height / 2 - (high ? 56 : 0);
    f.style.left = Math.round(x) + 'px'; f.style.top = Math.round(y) + 'px'; bd.appendChild(f);
    // the .fl is centred on x and swells to 1.25 while it rises (head.html @keyframes rise): keep that whole width inside #bd
    const half = f.offsetWidth * .625 + 6; if (B.width > 2 * half) f.style.left = Math.round(Math.min(B.width - half, Math.max(half, x))) + 'px';
    setTimeout(() => f.remove(), 1500);
  } catch (e) { }
}
// a job card taken from the table flies to the seat that took it
function flyJobs(list) {
  if (!ANIM || !document.body.animate) return;
  for (const f of list) {
    try {
      const to = document.querySelector('[data-job="' + f.i + '"]'); const tr = to ? to.getBoundingClientRect() : null;
      const seatEl2 = document.querySelector('[data-key="seat' + f.seat + '"]'); const sr = seatEl2 ? seatEl2.getBoundingClientRect() : null;
      const dst = tr && tr.width > 4 ? { x: tr.left + tr.width / 2, y: tr.top + tr.height / 2, s: Math.max(.3, tr.width / f.r.width) } : sr ? { x: sr.left + sr.width / 2, y: sr.top + sr.height / 2, s: .3 } : null; if (!dst) continue;
      const el = f.node; el.className = 'jcard jfly'; el.style.cssText = 'position:fixed;z-index:40;pointer-events:none;margin:0;left:' + f.r.left + 'px;top:' + f.r.top + 'px;width:' + f.r.width + 'px;height:' + f.r.height + 'px'; document.body.appendChild(el);
      const dx = dst.x - (f.r.left + f.r.width / 2), dy = dst.y - (f.r.top + f.r.height / 2), d = 520 * Math.max(.6, AIDELAY / 650);
      const an = el.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + dst.s + ')', opacity: .85 }], { duration: d, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' });
      an.onfinish = () => el.remove(); setTimeout(() => el.remove(), d + 400);
    } catch (e) { }
  }
}
async function playEvs(evs) {
  if (UI.busy) { UI.rq.push(evs); return; }
  const tok = UI.seq; UI.busy = true; closePop();
  try {
    const tr = evs.find(e => e.t === 'trick'), pls = evs.filter(e => e.t === 'play'), sw = evs.find(e => e.t === 'swap'), take = evs.filter(e => e.t === 'take'), pg = evs.filter(e => e.t === 'ping'), jb = evs.filter(e => e.t === 'job');
    try { newsFrom(evs); } catch (e) { console.error(e); }
    // job cards still lying on the table: remember where they are, so they can fly to the seat that takes them
    const flights = []; for (const e of take) { const el = document.querySelector('[data-key="job' + e.i + '"]'); if (el) flights.push({ i: e.i, seat: e.seat, r: el.getBoundingClientRect(), node: el.cloneNode(true) }); }
    if (pls.length) snd('play');
    if (pg.length) { snd('ping'); UI.pxPing = pg[0].seat; }
    if (sw) { snd('pass'); try { animatePass(); } catch (e) { } }
    if (take.length) snd('take');
    if (pls.length) UI.now = { s: pls[pls.length - 1].seat, c: pls[pls.length - 1].c };
    if (tr) {
      UI.holdJobs = new Set(jb.map(j => j.i));      // the stamps land only once the trick has its winner
      UI.fz = { plays: tr.plays.map(p => ({ s: p.s, c: p.c })), winner: tr.w, win: false };
      render(); flyIn(pls); await wait(900); if (tok !== UI.seq) return;
      UI.now = null; UI.skip = false;
      UI.fz.win = true; render(); snd('trick');
      try { const me = viewSeat(), wn = tr.w === me ? 'You win' : pname(tr.w) + ' wins', wcs = suitOf(tr.wc); cap(wn + ' the trick with ' + cname(tr.wc), 'good', wcs === 4 ? 'The Lantern beats every colour.' : (tr.plays.some(p => suitOf(p.c) === 4) ? '' : 'Highest card of the led colour wins.')); } catch (e) { }
      if (jb.length) {   // what the trick did to the jobs, while its cards still lie there to see why
        await wait(500); if (tok !== UI.seq) return;
        UI.holdJobs = null; render(); jobBeat(jb); for (const j of jb) { if (j.st > 0) snd('done'); else if (j.st < 0) snd('fail'); }
      }
      // the finished trick stays until the player taps; Menu speed "Fast" (and watching) runs on by itself
      if (UI.mode === 'tutorial' || ANIM && AIDELAY > 150 && !watching()) await tapOn(tok, 'Trick to ' + (tr.w === viewSeat() ? 'you' : pname(tr.w)) + '.' + (jb.some(j => j.st < 0) ? ' A job broke.' : jb.some(j => j.st > 0) ? ' Job done!' : '')); else await wait(850);
      if (tok !== UI.seq) return;
      await sweepTo(tr.w); if (tok !== UI.seq) return;
      UI.pxExit = { seat: tr.w }; UI.fz = null; UI.holdJobs = null; render(); floatAt(tr.w, '+1 trick', 'plus'); await wait(200); if (tok !== UI.seq) return;
    } else {
      render(); flyIn(pls); flyJobs(flights); await wait(pls.length ? (pls.some(p => p.seat !== viewSeat()) ? 2000 : 700) : (take.length ? 460 : 220)); if (tok !== UI.seq) return;
      if (jb.length) { jobBeat(jb); for (const j of jb) { if (j.st > 0) snd('done'); else if (j.st < 0) snd('fail'); } await wait(500); if (tok !== UI.seq) return; }
    }
  } catch (e) { console.error(e); UI.fz = null; UI.now = null; }
  UI.busy = false; UI.fz = null; UI.now = null; UI.holdJobs = null; UI.fastT = false;
  try { render(); } catch (e) { console.error(e); }
  if (G && G.phase === 'over') { schedule(); drainQ(); return; }
  schedule(); drainQ(); if (NET.on && isHost()) netPush(true);
  if (UI.want != null) { const w = UI.want; UI.want = null; if (canAct() && iMustAct() && G.phase === 'play') tapHand(w); }
}
// "Tap to go on": a tap anywhere continues and does nothing else; the top bar and the lesson card keep working
function tapOn(tok, line) {
  return new Promise(res => {
    const b = h('button#tapon', { type: 'button' }, 'Tap to go on'); $('#table').appendChild(b); { const R = UI.geo && UI.geo.pockets.r; if (R) Object.assign(b.style, { left: R.x + R.w / 2 + 'px', top: R.y + R.h / 2 + 'px' }); }
    UI.hold = line; UI.goon = true; const pr = $('#prompt'); if (pr) pr.textContent = line;
    const off = e => !e.target.closest || !e.target.closest('.gx-bar, .gxst-card, .gxdev-btn, .gxt-top, .gxt-skip');
    const done = () => { UI.hold = null; UI.goon = false; UI.fastT = false; clearInterval(iv); document.removeEventListener('click', tap, true); b.remove(); res(); };
    const tap = e => { if (!off(e)) return; e.preventDefault(); e.stopPropagation(); if (tutOn()) { if (tutLost()) { UI.seq++; done(); tutTakeBack(); return; } if (!GXT.act({ type: 'tap', what: 'goon' })) return; } done(); };
    const iv = setInterval(() => { if (tok !== UI.seq) done(); }, 100);   // a new game or lesson started
    document.addEventListener('click', tap, true);
  });
}
// ---- R5 feel: DOM card motion (the Pixi table animates its own copy, so these run only on the DOM table) ----
const flyOK = () => !!(ANIM && document.body.animate && !(typeof PX !== 'undefined' && PX.on));
function seatC(s) {
  const el = s === viewSeat() ? document.querySelector('#mine .me') : document.querySelector('#opp [data-key="seat' + s + '"]') || document.querySelector('#opp .seat[data-seat="' + s + '"]');
  if (!el) return null; const r = el.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
}
// a played card travels from its diver's seat to its slot in the trick (0.5 s); your own cards come from your hand
function flyIn(pls) {
  if (!flyOK() || !pls || !pls.length) return;
  for (const p of pls) {
    const el = document.querySelector('#slots .tslot[data-seat="' + p.seat + '"] .tc'); if (!el) continue;
    let a = null; if (p.seat === viewSeat()) { const hr = $('#hand') && $('#hand').getBoundingClientRect(); if (hr) a = { x: hr.left + hr.width / 2, y: hr.top + 30 }; } else a = seatC(p.seat);
    if (!a) continue; const r = el.getBoundingClientRect(), dx = Math.round(a.x - r.left - r.width / 2), dy = Math.round(a.y - r.top - r.height / 2);
    el.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.45) rotate(' + (dx < 0 ? -10 : 10) + 'deg)', opacity: .5 }, { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
}
// the won trick's cards sweep together into the winner's seat
async function sweepTo(w) {
  if (!flyOK()) return; const a = seatC(w), els = Array.from(document.querySelectorAll('#slots .tc')); if (!a || !els.length) return;
  els.forEach((el, i) => { const r = el.getBoundingClientRect(), dx = Math.round(a.x - r.left - r.width / 2), dy = Math.round(a.y - r.top - r.height / 2);
    el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.3)', opacity: 0 }], { duration: 300, delay: i * 20, easing: 'cubic-bezier(.5,0,.7,.4)', fill: 'forwards' }); });
  await wait(300 + els.length * 20);
}
// a job done or broken gets its own beat: the chip pops with a ring
function jobBeat(jb) {
  for (const j of jb) {
    const ok = j.st > 0;   // the line says it in words, the chip shows it
    if (!ANIM || !document.body.animate) continue;   // job chips are DOM on both tables
    document.querySelectorAll('[data-job="' + j.i + '"], [data-a="job"][data-i="' + j.i + '"]').forEach(el => el.animate([{ transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(0,0,0,0)' }, { transform: 'scale(1.35)', boxShadow: '0 0 0 6px ' + (ok ? 'rgba(80,220,140,.85)' : 'rgba(240,80,80,.85)') }, { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(0,0,0,0)' }], { duration: 700, easing: 'ease-out' }));
  }
  if (ANIM && document.body.animate) { const t = $('#table'); if (t && jb.some(j => j.st < 0)) t.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 }); }
}
function animatePass() {
  if (!document.body.animate || !ANIM) return;
  const np = G.np, dir = (G.pass && G.pass.dir) || 1, rect = s => { const e = document.querySelector('[data-key="seat' + s + '"]'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2 - 15, y: r.top + r.height / 2 - 21 }; };
  const ds = LD.diverSeats(G);
  for (let k = 0; k < ds.length; k++) {
    const a = rect(ds[k]), b = rect(ds[((k + dir) % ds.length + ds.length) % ds.length]); if (!a || !b) continue;
    const el = h('div.pkt'); el.innerHTML = KIT.backSVG({ w: 30 }); el.style.left = '0'; el.style.top = '0'; document.body.appendChild(el);
    const an = el.animate([{ transform: 'translate(' + a.x + 'px,' + a.y + 'px)', opacity: 0 }, { transform: 'translate(' + a.x + 'px,' + a.y + 'px)', opacity: 1, offset: .12 }, { transform: 'translate(' + b.x + 'px,' + b.y + 'px)', opacity: 1, offset: .88 }, { transform: 'translate(' + b.x + 'px,' + b.y + 'px)', opacity: 0 }], { duration: 800 * Math.max(.5, AIDELAY / 650), easing: 'ease-in-out' });
    an.onfinish = () => el.remove(); setTimeout(() => el.remove(), 1500);
  }
}
// ---------- the clock (real-time dives) ----------
function startClock() {
  clearInterval(UI.clk); if (!G || !G.clock) return;
  UI.clk = setInterval(() => {
    if (!G || G.phase === 'over' || !UI.started) { clearInterval(UI.clk); return; }
    if (UI.busy && false) return;
    UI.clockLeft = Math.max(0, G.clock - (Date.now() - UI.timerAt) / 1000);
    const c = $('#clk'); if (c) { c.textContent = clockText(); c.classList.toggle('low', UI.clockLeft < 20); }
    if (UI.clockLeft <= 0 && !isClient()) { clearInterval(UI.clk); if (LD.expire(G)) afterApply(G.events.slice()); }
  }, 250);
}
// ---------- save / load (local games only) ----------
function hasSave() { return !!lsGet('ld_save'); }
function autosave() { if (NET.on || !G || !UI.started) return false; return save(true); }
function save(quiet) {
  if (NET.on || !G || !UI.started || UI.mode === 'tutorial') return false;
  try { const g = LD.clone(G); delete g.events; lsSet('ld_save', JSON.stringify({ G: g, mode: UI.mode, cfg: UI.cfg, chefs: UI.chefs || null, coach: UI.coach })); return true; } catch (e) { return false; }
}
function loadSave() {
  if (NET.on) return false;
  let o; try { o = JSON.parse(lsGet('ld_save')); } catch (e) { return false; }
  if (!o || !o.G || !Array.isArray(o.G.players) || o.G.v !== 1) return false;
  G = o.G; G.events = [];
  try { if (G.phase !== 'over' && LD.checkInvariants(G).length) { G = null; return false; } } catch (e) { return false; }
  UI.chefs = Array.isArray(o.chefs) && o.chefs.length === G.hn ? o.chefs : null;
  resetUI(o.mode === 'guided' || o.mode === 'tutorial' ? 'vs' : (o.mode || 'vs'), o.cfg || null); if (o.coach) UI.coach = o.coach;
  UI.timerAt = 0; placePrompt(); render(); sndMusic();
  if (G.phase === 'over') showResult(); else schedule();
  return true;
}
