// ===================== part 11: the staged first game (rules side: first.js). One real game against one Easy chef, free choice from the first tap =====================
// Stages 1-3 are rounds 1-3 of one engine game with chosen dishes; stage 4 is the normal full game. One line of help above the hand: a rule once, when its
// dish first shows up, else a true reason to want something. Undo is free. Closing the page keeps the exact table.
const FG = { stage: 0, told: {}, said: [], last: '', key: '', line: '', undo: [], idle: 0 };
const fgOn = () => UI.mode === 'first' && !!G && UI.started;
const FG_KEY = 'kk_first';
function firstTime() { return !lsGet('kk_done'); }
function fgSaved() { try { const o = JSON.parse(lsGet(FG_KEY)); return o && o.stage >= 1 && o.stage <= 4 && (!o.G || !KK.checkInvariants(o.G).length) ? o : null; } catch (e) { return null; } }
function fgBtn(cls) { const s = fgSaved(); return h('button.' + cls, { type: 'button', 'data-a': 'first' }, h('b', 'First game'), h('span', s ? 'go on with stage ' + s.stage + ' of 4' : 'learn it by playing one rival')); }
function fgStart() { const s = fgSaved(); fgBegin(s ? s.stage : 1, s); }
function fgBegin(stage, s) {
  s = s || {}; Object.assign(FG, { stage, told: s.told || {}, said: s.said || [], last: s.last || '', key: s.key || '', line: s.line || '', undo: [] });
  newGame('first', stage < 4 ? { np: 2, seats: [2], lv: ['easy', 'easy', 'easy', 'easy'], G: s.G } : { np: 3, seats: [2, 3], lv: ['easy', 'easy', 'easy', 'easy'], G: s.G });
}
// the engine deals the next round the moment one ends, so the round on the table IS the stage; after round 3 only the full game is left
function fgSave() { const end = FG.stage < 4 && G.phase === 'over'; lsSet(FG_KEY, JSON.stringify({ stage: end || FG.stage === 4 ? 4 : G.round, told: FG.told, said: FG.said, last: FG.last, key: FG.key, line: FG.line, G: end ? null : G })); }
// the line for this turn, kept while I think (and across a reload); the dish of a new rule is ringed once
function fgTurn() {
  if (!fgOn() || !canPick()) return;
  const key = FG.stage + ':' + G.round + '.' + G.turn; if (FG.key === key && FG.line) return;
  if (G.turn === 1) { FG.said = []; FG.last = ''; }
  FG.key = key; UI.rec = null; clearTimeout(FG.idle); FG.idle = setTimeout(fgIdle, 8000);
  const d = KK.FIRST.due(G, FG.stage, FG.told);
  if (d) { FG.told[d.k] = 1; FG.line = d.text; const id = d.type && G.players[0].hand.find(i => tkey(i) === d.type); if (id != null) UI.rec = { ids: [id] }; }
  else { const r = KK.FIRST.reason(G, FG.last, FG.said); FG.last = r.k; FG.said.push(r.text); FG.line = r.text; }
}
// 8 seconds without a move: one good dish gets the ring; it blocks nothing and goes away with the move
function fgIdle() {
  if (!fgOn() || !canPick() || UI.sel.length || document.querySelector('.gx-drawer.on')) { if (fgOn()) FG.idle = setTimeout(fgIdle, 8000); return; }
  let mv = null; try { mv = KK.AI.choose(G, 0, 'normal'); } catch (e) { } if (!mv || mv.pick.length !== 1) return;
  UI.rec = { ids: mv.ids.slice() }; FG.line = 'Not sure? The ringed dish is a good one.'; render();
}
function fgBefore(ids) {   // called with the table as it stands before my dish is taken
  FG.undo.push({ G: KK.clone(G), f: KK.clone({ said: FG.said, last: FG.last, key: FG.key, line: FG.line, told: FG.told }) }); clearTimeout(FG.idle);
  FG.note = FG.stage < 4 ? KK.FIRST.comment(G, ids) : '';
}
const canUndo = () => fgOn() && FG.undo.length > 0 && canPick();
function fgUndo() {
  if (!canUndo()) return; const u = FG.undo.pop(); clearTimeout(UI.tm); UI.seq++; G = u.G; Object.assign(FG, u.f);
  Object.assign(UI, { sel: [], twin: false, rec: null, chg: null, again: null, news: null, enter: '' }); toast('Your last dish is back in your hand.'); render(); schedule();
}
// ---- the end of a stage: who leads and why, what comes next
function fgWindow(skipped) {
  const s = FG.stage, last = s === 3, rs = $('#rs'); UI.rsOpen = true; rs.hidden = false; FG.undo = []; clearTimeout(FG.idle);
  if (last) lsSet('kk_done', '1'); fgSave();
  const b = (a, t, alt) => h('button.btn.' + (alt ? 'alt' : 'go'), { type: 'button', 'data-a': a }, t);
  rs.replaceChildren(h('div.rsbox.bar.fgend', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Stage ' + s + ' done' },
    h('div.kkres', h('div.fgk', 'Stage ' + s + ' of 4 done'), skipped ? h('p', 'Both trays were played on for you.') : null, h('p.fgv', KK.FIRST.verdict(G)), h('p', h('b', 'Next: '), KK.FIRST.NEXT[s])),
    last ? [b('fgnext', 'Play the full game'), b('fgstop', 'Stop here', 1)] : [b('fgnext', 'Go on'), b('fgskip', 'I know this, skip it', 1)]));
  rs.classList.add('kkfin'); try { rs.querySelector('button').focus({ preventScroll: true }); } catch (e) { }
}
function fgStageEnd() {
  clearTimeout(FG.idle); FG.undo = []; if (FG.stage === 3) lsSet('kk_done', '1'); fgSave();
  say('Stage ' + FG.stage + ' scored|Look at the trays, then tap.'); rsBar([{ label: 'Stage result', a: 'fgres', cls: 'go' }]);
}
function fgClose() { const rs = $('#rs'); rs.classList.remove('kkfin'); }
function fgNext() { fgClose(); if (FG.stage === 3) { closeRS(); fgBegin(4); return; } FG.stage++; FG.key = ''; afterRound(null); }
function fgSkip(now) {   // now = the stage on the table, else the one after it
  if (!fgOn() || FG.stage > 3 || UI.busy && !UI.rsOpen) return;
  fgClose(); clearTimeout(UI.tm); UI.seq++; if (!now) FG.stage++; closeRS(); Object.assign(UI, { fz: null, busy: false, sel: [], twin: false, rec: null, chg: null, again: null });
  KK.FIRST.playOut(G, FG.stage); render(); fgWindow(true);
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-a]'), a = t && t.dataset.a;
  if (a === 'first') { try { GX.close(); } catch (x) { } fgStart(); } else if (a === 'fgres') fgWindow(); else if (a === 'fgnext') fgNext(); else if (a === 'fgskip') fgSkip(); else if (a === 'fgknow') { GX.close(); fgSkip(true); }
  else if (a === 'fgstop') { fgClose(); showStart(); } else if (a === 'undo') fgUndo(); else if (a === 'replay') replayReveal();
});
// the full game of stage 4 ends like every full game; "Play again" is then a normal quick game
{ const o = showFinal; showFinal = function () { if (UI.mode === 'first') { UI.mode = 'vs'; lsSet(FG_KEY, ''); } return o.apply(this, arguments); }; }
