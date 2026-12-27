// The first game in three stages (REVIEWS/first-games-27dec). Stage 1 = the staged dive (ui12.js). Stages 2 and 3 = one real dive with four divers.
// UI.lf is the stage being played (0 = not the first game). Saved: localStorage 'ld-first' = {stage, save}.
function lfNames() { return ['', 'Win tricks together', 'Jobs and the flare', 'Signal and finish']; }
function lfSaved() { try { const o = JSON.parse(lsGet('ld-first')); return o && o.stage >= 1 && o.stage <= 3 ? o : null; } catch (e) { return null; } }
function lfPut(o) { try { lsSet('ld-first', JSON.stringify(o)); } catch (e) { } }
function lfSave() {   // stages 2 and 3 keep their own copy of the table: another game may overwrite the normal save
  if (!G || UI.lf < 2 || G.phase === 'over') return;
  try { const g = LD.clone(G); delete g.events; lfPut({ stage: UI.lf, save: JSON.stringify({ G: g, mode: UI.mode, cfg: UI.cfg, chefs: UI.chefs || null, coach: UI.coach }) }); } catch (e) { }
}
function lfBtn(cls) { return '<button type="button" class="' + cls + ' gxt-menu lf-start" data-lf="start" data-help><b>First game: learn in 3 stages</b></button>'; }
function lfBar() {   // the one line in the top bar
  let e = document.getElementById('lfbar');
  if (!UI.lf) { if (e) e.remove(); return; }
  if (!e) { e = document.createElement('div'); e.id = 'lfbar'; e.setAttribute('data-help', ''); e.innerHTML = '<b></b><button type="button" data-lf="know">I know this</button>'; }
  const over = UI.mode === 'tutorial', bar = document.querySelector('.gx-bar');   // stage 1: the tutorial's own top strip covers the header, so the line lies on that strip
  if (over) { if (e.parentNode !== document.body) document.body.appendChild(e); } else if (e.parentNode !== bar) bar.insertBefore(e, bar.querySelector('.gx-sp'));
  e.classList.toggle('over', over);
  const t = 'Stage ' + UI.lf + ' of 3: ' + lfNames()[UI.lf], b = e.querySelector('b'); if (b.textContent !== t) b.textContent = t;
}
function lfCard(title, lines, btns) {   // btns: [[label, fn], ...]; the game waits while a card is up
  lfClose(); clearTimeout(UI.tm);
  const o = document.createElement('div'); o.id = 'lfcard'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', title); o.setAttribute('data-help', '');
  const box = document.createElement('div'), h = document.createElement('h2'); h.textContent = title; box.append(h);
  for (const l of lines) { const p = document.createElement('p'); p.textContent = l; box.append(p); }
  for (const [label, fn] of btns) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.addEventListener('click', ev => { ev.stopPropagation(); lfClose(); fn(); }); box.append(b); }
  o.append(box); o.addEventListener('click', ev => ev.stopPropagation()); document.body.appendChild(o);
}
function lfClose() { const e = document.getElementById('lfcard'); if (e) e.remove(); }
function lfStart() {   // the title button: a new player starts stage 1, a returning one the stage they left
  const s = lfSaved(), n = s ? s.stage : 1;
  if (n === 1) return lfOpen(1);
  if (s.save) { UI.lf = n; lsSet('ld_save', s.save); if (loadSave()) return lfBar(); }
  lfOpen(n);
}
function lfOpen(n) {   // the opening card of a stage
  lfPut(Object.assign({}, lfSaved(), { stage: n }));
  if (n === 1) return lfCard('Stage 1 of 3: ' + lfNames()[1], ['New: tricks and jobs.', 'Goal: the crew wins together when every job is done.'], [['Start', tutStart], ['I know this', () => lfOpen(2)]]);
  if (n === 2) { lfDeal(); return lfCard('Stage 2 of 3: ' + lfNames()[2], ['New: a fourth diver, picking jobs, the flare.', 'Goal: the crew shares out this dive\'s job.'], [['Start', schedule], ['I know this', () => lfSkip(3)]]); }
  lfCard('Stage 3 of 3: ' + lfNames()[3], ['New: your signal.', 'Goal: finish every job. One broken job ends the dive.'], [['Start', schedule], ['I know this', lfFull]]);
}
function lfDeal() {   // a fixed deal (159): you are Captain, so the job pick and the flare are yours to make
  tutLeave(); const was = UI.seed; UI.seed = 159; newGame('vs', { np: 4, kind: 'log', mission: 1, seats: [0, 1, 2], level: 'easy', lv: ['easy', 'easy', 'easy', 'easy'], drone: DEF.drone, noGoal: true, lf: 2 }); UI.seed = was; clearTimeout(UI.tm); UI.rstep = null; const r = document.getElementById('rstep'); if (r) r.remove(); }   // the opening card comes before any rule card
function lfSkip(n) {   // "I know this" in stage 2: the computer makes the remaining job and flare choices
  if (G) { let guard = 40; while (guard-- && (G.phase === 'assign' || G.phase === 'distress' || G.phase === 'pass')) { if (!LD.AI.step(G)) { const v = viewSeat(), m = v >= 0 && LD.moves(G, v)[0]; if (!m || !LD.apply(G, v, m).ok) break; } } G.events = []; UI.evN = G.evN; render(); }
  UI.lf = n; lfBar(); lfSave(); lfOpen(n);
}
function lfFull() { UI.lf = 0; lfBar(); lfPut(null); try { GXT.markDone(TUT_GAME); } catch (e) { } newGame('vs'); }
function lfKnow() {
  if (UI.lf === 1) { tutLeave(); lfOpen(2); }
  else if (UI.lf === 2) lfSkip(3);
  else lfFull();
}
function lfJob(t) { return pname(t.owner) + ': ' + TASKS[t.id].t; }
function lfTick() {   // called by the turn driver; true while a stage card is up
  lfBar();
  if (document.getElementById('lfcard')) return true;
  if (!UI.lf || !G || UI.mode === 'tutorial' || UI.busy || UI.fz || UI.cards.length) return false;
  if (UI.lf === 2 && G.phase !== 'assign' && G.phase !== 'distress' && G.phase !== 'pass' && G.phase !== 'over') {
    lfCard('Stage 2 done', G.tasks.map(lfJob).concat(G.distress ? 'The flare was lit: this dive counts one extra attempt.' : 'No flare. Lit, all pass one card for one extra attempt.', 'Next: stage 3, signal and finish.'), [['Next stage', () => { UI.lf = 3; lfBar(); lfSave(); lfOpen(3); }]]);
    return true;
  }
  if (UI.lf === 3 && G.phase === 'over' && G.result) {
    const ok = G.result.ok, rows = G.tasks.map((t, i) => lfJob(t) + (G.result.tasks[i] > 0 ? ' Done.' : ' Not done.'));
    lfPut(ok ? null : { stage: 3 });
    lfCard(ok ? 'Dive won!' : 'Dive lost', ['Tricks played: ' + G.tricks.length + '.'].concat(rows, ok ? 'Every job done: the whole crew wins. No points.' : 'One broken job ends the dive for everyone.'),
      ok ? [['Play the full game', lfFull]] : [['Play the full game', lfFull], ['Try stage 2 again', () => { lfPut({ stage: 2 }); lfOpen(2); }]]);
    return true;
  }
  lfSave(); return false;
}
function lfRuleSteps() {   // said once, when it first matters (ui12.js ruleStepCheck)
  const sig = () => G.pings.find(p => p.seat !== viewSeat());
  return [
    { id: 'lf-four', when: () => UI.lf === 2 && G.phase === 'assign', say: 'A fourth diver joins, so everyone holds ten cards.', target: '#opp .seat' },
    { id: 'lf-job', when: () => UI.lf === 2 && G.phase === 'assign' && myMoves().some(m => m.t === 'take'), say: 'Take or pass. A job\'s owner must win what it asks.', target: '#pool' },
    { id: 'lf-flare', when: () => UI.lf === 2 && G.phase === 'distress' && myMoves().some(m => m.t === 'dist'), say: 'Weak hands? Flare: all pass a card; counts one extra attempt.', target: '[data-a="dist"]' },
    { id: 'lf-sig', when: () => UI.lf === 3 && canSigNow(viewSeat()), say: 'Once a dive: show your highest, lowest or only of a colour.', target: '.sigst' },
    { id: 'lf-crewsig', when: () => UI.lf === 3 && !!sig(), say: 'A signal: that card is their highest, lowest or only.', get target() { const p = G && sig(); return p ? '#opp .seat[data-seat="' + p.seat + '"]' : '#opp'; } }
  ];
}
document.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('[data-lf]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  if (b.dataset.lf === 'start') lfStart(); else lfKnow();
}, true);
