// ===================== part 12: the first dive. Three staged tricks on the real table, one new rule in each. =====================
// A card is played at once; the text comes with what it did. Two real choices: a poor one is played out, shows its result, and is taken back.
// Fixed deal (data.js first), scripted crew (TUT_AI), spotlight and bubble by shell/gx-tutor.js. TUT_RULES maps each rule to its step (tutor-test.js).
// Signals, the flare, picking jobs: each has its own lesson (lessons.js), and the table's own line explains it when it first comes up.
const TUT_GAME = 'lantern-dive';
const tutOn = () => typeof GXT !== 'undefined' && GXT.active() && UI.mode === 'tutorial';
const tutCoach = () => false;
const tutBtn = cls => '<button type="button" class="' + cls + ' gxt-menu" data-lessons-open="1" data-help><b>Lessons</b></button>';   // one rule at a time (lessons.js)
const firstBtn = (cls, first) => GXT.menuHTML({ game: TUT_GAME, first, cls, sub: false, launch: tutStart });   // the first dive
const tcard = t => { const L = { C: 0, T: 1, K: 2, S: 3, L: 4 }; return D.card(L[t[0]], +t.slice(1)); };
const tutAuto = () => false;
function tutPaused() { try { const s = GXT.state(); return !!(s.active && s.shown && !s.wait); } catch (e) { return false; } }
function tutGate(mv) { return GXT.act({ type: 'tap', what: 'move', mv }); }
const tq = sel => () => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { left: r.left, top: r.top, width: r.width, height: r.height } : null; };
const tutBox = sel => () => {
  const rs = Array.from(document.querySelectorAll(sel)).map(e => e.getBoundingClientRect()).filter(r => r.width > 4 && r.height > 4); if (!rs.length) return null;
  const l = Math.min(...rs.map(r => r.left)), t = Math.min(...rs.map(r => r.top)), r2 = Math.max(...rs.map(r => r.right)), b = Math.max(...rs.map(r => r.bottom));
  return { left: l - 4, top: t - 4, width: r2 - l + 8, height: b - t + 8 };
};
// the scripted crewmates: [phase, seat, trick, move, the step that must be finished first]
const TUT_AI = [
  ['play', 1, 0, { t: 'play', c: 'C3' }, 'lead'], ['play', 2, 0, { t: 'play', c: 'C6' }, 'lead'],
  ['play', 1, 1, { t: 'ping', c: 'T4', k: 'only' }, 'win1'],
  ['play', 1, 1, { t: 'play', c: 'T4' }, 'nowin'], ['play', 2, 1, { t: 'play', c: 'T3' }, 'nowin'],
  ['play', 1, 2, { t: 'play', c: 'K6' }, 'theirs'], ['play', 2, 2, { t: 'play', c: 'K8' }, 'theirs']
];
const tutIdx = id => tutSteps().findIndex(s => s.id === id);
const tutPingRow = () => G && G.phase === 'play' && G.trick.plays.length === 0 && TUT_AI.find(r => r[3].t === 'ping' && r[2] === G.trick.n && !G.players[r[1]].pingUsed);
const tutGateOk = id => !(typeof GXT !== 'undefined' && GXT.active() && GXT.index() <= tutIdx(id));
function tutPingDue() { const r = tutPingRow(); return !!r && tutGateOk(r[4]); }
function tutAiStep() {
  if (!G || G.phase === 'over') return false;
  { const r = tutPingRow(); if (r) { if (!tutGateOk(r[4])) return false; return LD.apply(G, r[1], { t: 'ping', c: tcard(r[3].c), k: r[3].k }).ok; } }
  const s = LD.pending(G)[0]; if (s === undefined || !G.players[s].ai) return false;
  const n = G.trick ? G.trick.n : 0;
  const row = TUT_AI.find(r => r[3].t !== 'ping' && r[0] === G.phase && r[1] === s && (G.phase !== 'play' || r[2] === n) && (!r[5] || r[5]()));
  if (!row) { if (G.phase === 'signal') return LD.apply(G, s, { t: 'nosig' }).ok; return LD.AI.step(G); }
  if (typeof GXT !== 'undefined' && GXT.active() && GXT.index() <= tutIdx(row[4])) return false;   // wait until the step that sets this move up is finished
  const m = Object.assign({}, row[3]); if (typeof m.c === 'string') m.c = tcard(m.c);
  return LD.apply(G, s, m).ok;
}
const tutFree = () => !!G && !UI.busy && !UI.fz && !UI.cards.length;
const tutMy = () => tutFree() && iMustAct();
const tutHand = t => tq('#hand .hc[data-id="' + tcard(t) + '"]');
const tutTap = (id, say, target, match, ready) => ({ id, say, target, wait: { type: 'tap', match: a => !!a.mv && match(a.mv) }, ready });
// the rules of the first dive, in the order the steps teach them (tutor-test.js checks each step is reached and each text is <= 12 words)
const TUT_RULES = [
  ['lead', 'The crew wins together; a job is met by the tricks its owner wins; the leader plays any card'],
  ['win1', 'Everyone must follow the colour led; the highest of it wins the trick; a job done stays done'],
  ['readping', 'Reading a crewmate\'s signal'],
  ['nowin', 'You are never forced to win; the trick winner leads the next trick'],
  ['theirs', 'One failed job loses the dive for everyone'],
  ['trump', 'No card of the colour led: play any card; a Lantern beats every colour'],
  ['won', 'Another colour never wins; all jobs done ends the dive at once with a win']
];
// A "look" step asks for a tap on the spotlit thing; the tap is caught here before the game sees it, so it never makes a move.
const tutLook = (id, say, target, ready) => ({ id, say, target, look: true, wait: { type: 'tap', match: a => a.what === 'look' && a.id === id }, ready });
document.addEventListener('click', e => {
  if (!tutOn()) return; let st; try { st = GXT.state(); } catch (x) { return; }
  if (!st || !st.shown || st.wait !== 'tap') return;
  const step = tutSteps().find(q => q.id === st.id); if (!step || !step.look) return;
  const x = e.clientX, y = e.clientY;
  if (!(st.holes || []).some(r => x >= r.left - 2 && x <= r.left + r.width + 2 && y >= r.top - 2 && y <= r.top + r.height + 2)) return;
  e.preventDefault(); e.stopPropagation(); GXT.act({ type: 'tap', what: 'look', id: st.id });
}, true);
// the trick on the table broke a job (Tide 9 or the Lantern took a crewmate's card): it goes back into the hand and the player chooses again
const tutTrick = n => !!(UI.goon && G.tricks.length === n + 1);
const tutLost = () => !!(G.result && !G.result.ok);
function tutTakeBack() {
  const n = G.tricks.length; G = JSON.parse(UI.tutWas);
  Object.assign(UI, { busy: false, fz: null, now: null, want: null, hold: null, holdJobs: null, skip: false, fastT: false, rq: [], over: null, overShown: false, evN: G.evN, stampSeen: {} });
  render(); GXT.goto(n === 2 ? 'nowin' : 'trump'); schedule();
}
function tutSteps() {
  const mat = tq('#tpad'), lead = n => () => G.phase === 'play' && G.tricks.length === n && tutMy(), go = { type: 'tap', match: a => a.what === 'goon' }, on = 'Tap the cards to go on.';
  const pick = (a, b) => m => m.t === 'play' && (m.c === tcard(a) || m.c === tcard(b));
  return [
    Object.assign(tutTap('lead', 'Your job: win the Coral 3. Lead your highest Coral, the 9.', tutHand('C9'), pick('C9', 'C9'), lead(0)), { title: 'The crew wins together', also: tq('#mine .mjobs .jc'), wrong: 'Not that one. Tap Coral 9.' }),
    { id: 'win1', title: 'Coral 3 is yours', say: 'Everyone must follow Coral. Your 9 is highest, so you take all.', target: mat, also: tq('#mine .mjobs .jc'), ready: () => tutTrick(0), wait: go, wrong: on },
    Object.assign(tutLook('readping', 'Dag\'s one signal: Tide 4 is Dag\'s only Tide. Tap it.', tutBox('#opp .seat[data-seat="1"]'), () => lead(1)() && G.pings.length > 0), { title: 'A signal', wrong: 'Tap Dag.' }),
    Object.assign(tutTap('nowin', 'Dag must win that Tide 4. Lead your Tide 2 or 9?', tutHand('T2'), pick('T2', 'T9'), lead(1)), { title: 'Your choice', also: tutHand('T9'), wrong: 'Tap Tide 2 or Tide 9.' }),
    { id: 'theirs', title: () => tutLost() ? 'Too high' : 'Dag\'s job is done', say: () => tutLost() ? 'Your 9 won Dag\'s card: dive lost. Tap to take it back.' : 'Your 2 was lower, so Dag wins it. Well played.', target: mat, ready: () => tutTrick(1), wait: go, wrong: on },
    Object.assign(tutTap('trump', 'Sumi\'s Kelp 8 must win. Play your Sunstar 9 or Lantern 1?', tutHand('S9'), pick('S9', 'L1'), lead(2)), { title: 'You have no Kelp', also: tutHand('L1'), wrong: 'Tap Sunstar 9 or Lantern 1.' }),
    { id: 'won', title: () => tutLost() ? 'Lanterns beat every colour' : 'All jobs are done', say: () => tutLost() ? 'Your Lantern took Sumi\'s card: dive lost. Tap to take it back.' : 'Another colour never wins, so Sumi takes it. The crew wins!', target: mat, ready: () => tutTrick(2), wait: go, wrong: on }
  ];
}
// ---------------------------------------------------------------- the kit hooks
function tutStart(o) {
  if (typeof GXT === 'undefined') return;
  o = o && o.prologue ? o : null;
  const first = window.CAMPAIGN && window.CAMPAIGN.chapters && window.CAMPAIGN.chapters[0];
  GXT.start({
    game: TUT_GAME, steps: tutSteps(), story: !!(window.CAMPAIGN && typeof GXC !== 'undefined'),
    endTitle: 'Dive won! You know the rules', endText: 'Now a whole dive on your own. Hints help if you are stuck.',
    endButtons: o && first ? [{ id: 'chapter', label: 'Start chapter 1' }] : [{ id: 'play', label: 'Play a real game' }, { id: 'story', label: 'Story mode' }],
    setup: () => { try { GX.close(); } catch (e) { } try { GXC.close(); } catch (e) { } closePop(true); newGame('tutorial'); clearTimeout(UI.tm);
      [0, 1, 2].forEach(i => LD.apply(G, G.as.actor, { t: 'take', i })); if (G.phase === 'distress') LD.apply(G, G.cap, { t: 'dist', on: false });   // the jobs lie at their owners: the first tap is a card
      G.events = []; UI.evN = G.evN; UI.preReady = true; UI.tcPro = !!o; render(); schedule(); },
    onDone: r => tutFinish(r),
    onExit: () => { tutLeave(); showStart(); }
  });
}
function tutFinish(r) {
  try { GXT.markDone(TUT_GAME); } catch (e) { }
  tutLeave(); const c = r && r.choice, first = window.CAMPAIGN && window.CAMPAIGN.chapters && window.CAMPAIGN.chapters[0];
  if (c === 'chapter' && first) { showStart(); GXC.play(first.id); }
  else if (c === 'story' && typeof GXC !== 'undefined') { showStart(); GXC.open(); }
  else newGame('vs');   // straight into a real game
}
function tutLeave() {
  clearInterval(UI.tcT); UI.tc = null; UI.tcPro = false; ['tbub', 'tend', 'tskip'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
  clearTimeout(UI.tm); UI.seq++; UI.busy = false; UI.fz = null; UI.rq = []; UI.cards = []; UI.started = false;
  try { GXT.stop(); } catch (e) { } try { GXH.hide(); } catch (e) { } try { const f = $('#finger'); if (f) f.hidden = true; } catch (e) { }
}
// ---------------------------------------------------------------- special dive rules: one guided step the first time each appears (W504)
// One sentence (<= 12 words), a spotlight on the part of the table it is about, one tap on it (or OK) to go on. The game waits meanwhile.
// Seen ids are remembered per device ('ld-rulesteps'). rulestep-test.js starts one dive per rule and checks the step shows once.
const RULE_STEPS = [
  { id: 'vote', when: () => G.phase === 'assign' && G.as.mode === 'vote', say: 'Crew vote: tap the diver who should take every job.', target: '#opp .seat, #me' },
  { id: 'handover', when: () => G.phase === 'assign' && G.as.mode === 'cmd', say: 'Captain keeps every job, or hands them all to a volunteer.', target: '#pool' },
  { id: 'volunteer', when: () => G.phase === 'assign' && (G.as.mode === 'vol' || G.as.mode === 'split'), say: 'Volunteers take every job. Say yes or no when asked.', target: '#pool' },
  // no 'predict' step: the number picker's own line says the rule ("Win exactly how many tricks?"); an OK-only card taught nothing (UI-BAR 11)
  { id: 'murky', when: () => G.phase === 'play' && G.comm === 'murky', say: 'Murky water: a signal shows the card, but no token.', target: '#hand' },
  { id: 'narc', when: () => G.phase === 'play' && G.comm === 'narc', say: 'Deep narcosis: shared tokens. Anyone may grab one between tricks.', target: '#hand' },
  { id: 'clock', when: () => G.phase === 'play' && !!G.clock, say: 'The clock is running. Finish every job before time runs out.', target: '#clk' },
  { id: 'drone', when: () => !!G.two && G.phase !== 'over', say: 'The drone is a third hand. The Captain plays its top cards.', target: '.seat.drone' }
];
function ruleSeen() { try { return JSON.parse(localStorage.getItem('ld-rulesteps') || '{}') || {}; } catch (e) { return UI.rsMem || (UI.rsMem = {}); } }
function ruleMark(id) { const o = ruleSeen(); o[id] = 1; UI.rsMem = o; try { localStorage.setItem('ld-rulesteps', JSON.stringify(o)); } catch (e) { } }
function ruleStepCheck() {   // true while a rule step is up (the turn driver waits)
  if (UI.rstep) return true;
  if (!G || UI.mode === 'tutorial' || NET.on || UI.busy || UI.fz || UI.cards.length || UI.dlg || G.phase === 'over') return false;
  const seen = ruleSeen();
  for (const r of RULE_STEPS) { let on = false; try { on = !seen[r.id] && r.when(); } catch (e) { } if (on && ruleStepShow(r)) return true; }
  return false;
}
function ruleBox(sel) {
  const rs = Array.from(document.querySelectorAll(sel)).map(e => e.getBoundingClientRect()).filter(r => r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight); if (!rs.length) return null;
  const l = Math.max(2, Math.min(...rs.map(r => r.left)) - 4), t = Math.max(2, Math.min(...rs.map(r => r.top)) - 4), r2 = Math.min(innerWidth - 2, Math.max(...rs.map(r => r.right)) + 4), b = Math.min(innerHeight - 2, Math.max(...rs.map(r => r.bottom)) + 4);
  return { left: l, top: t, width: r2 - l, height: b - t };
}
function ruleStepShow(r) {
  const box = ruleBox(r.target); if (!box) return false;
  UI.rstep = r.id;
  const o = document.createElement('div'); o.id = 'rstep'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'New rule'); o.dataset.rule = r.id;
  o.innerHTML = '<div class="rsh"></div><div class="rsb gxh-bub gxt-bub on"><div class="gxh-bd"><div class="gxh-tt">New rule</div><div class="gxh-tx"></div></div><div class="gxh-row2"><button type="button" class="gxh-ok rsok">OK</button></div></div>';
  o.querySelector('.gxh-tx').textContent = r.say;
  const hole = o.querySelector('.rsh'), bub = o.querySelector('.rsb');
  Object.assign(hole.style, { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' });
  [[0, 0, innerWidth, box.top], [0, box.top + box.height, innerWidth, innerHeight - box.top - box.height], [0, box.top, box.left, box.height], [box.left + box.width, box.top, innerWidth - box.left - box.width, box.height]]
    .forEach(q => { const d = document.createElement('div'); d.className = 'rsd'; Object.assign(d.style, { left: q[0] + 'px', top: q[1] + 'px', width: Math.max(0, q[2]) + 'px', height: Math.max(0, q[3]) + 'px' }); o.insertBefore(d, hole); });
  document.body.appendChild(o);
  const bh = bub.offsetHeight || 120, below = box.top + box.height + 10, above = box.top - bh - 10;
  bub.style.top = Math.round(below + bh < innerHeight - 6 ? below : Math.max(6, above)) + 'px'; bub.style.left = Math.round((innerWidth - bub.offsetWidth) / 2) + 'px';
  const at = Date.now();
  o.addEventListener('click', e => {
    e.stopPropagation(); e.preventDefault(); if (Date.now() - at < 500) return;
    const x = e.clientX, y = e.clientY, inHole = x >= box.left && x <= box.left + box.width && y >= box.top && y <= box.top + box.height;
    if (inHole || (e.target.closest && e.target.closest('.rsok'))) ruleStepDone();
    else { bub.classList.remove('gxt-shake'); void bub.offsetWidth; bub.classList.add('gxt-shake'); }
  }, true);
  return true;
}
function ruleStepDone() { const id = UI.rstep; if (!id) return; ruleMark(id); UI.rstep = null; const e = document.getElementById('rstep'); if (e) e.remove(); try { render(); } catch (x) { } schedule(); }
