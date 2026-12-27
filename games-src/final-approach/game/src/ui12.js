// ===================== part 12: the first flight: the first printed flight (seven rounds) played freely =====================
// The controls open round by round (tut-plan.js; a closed one stays on the panel and says when it opens). Any legal move is allowed. The coach says one line
// in the guide line's place, the first time a control matters, and rings that control. Undo takes back my last die; a lost round can be played again.
const TUT_GAME = 'final-approach', TUT_SETUP = TUT_PLAN.setup;
const tutGame = () => !!(UI.cfg && UI.cfg.tutorial && UI.started && G && G.sid === 'tt');
const flown = () => typeof GXT !== 'undefined' && GXT.isDone(TUT_GAME);
// the round in which a space opens, 0 when it is open now (or when this is not the first flight)
function ffLock(k) { if (!tutGame() || !k || G.keys.includes(k)) return 0; const i = TUT_PLAN.opens.findIndex(a => a.includes(k)); return i > G.round ? i + 1 : 0; }
// ---------- the coach: [id, text or '', what it rings]. The first one that fits and was not said yet; null = nothing to say
const ringSlot = k => '#pz .slot[data-slot="' + k + '"]';
function ffPick() {
  const S = UI.ff.seen, r = G.round, open = g => !G.slots[g] && G.keys.includes(g);
  if (G.result) return null;
  if (G.phase === 'brief') return r === 0 && !S.goal ? ['goal', 'You are the pilot. Land with Ravi in round 7. Tap Roll.', '#acts [data-a=ready]'] : null;
  if (G.pend || G.turn !== 0) return null;
  if (typeof UI.sel === 'number' && UI.sel >= 0) return r > 0 && G.coffee > 0 && !S.spend ? ['spend', 'Spend coffee: minus or plus changes this die by one.', '.cof'] : UI.ff.cur;
  if (FA.isFinal(G) && !S.gear3) { const i = [0, 1, 2].find(i => open('lg' + i) && !G.pl.sw.lg[i]), d = i >= 0 && FA.unusedDice(G, 0).map(d => G.dice[0][d].v).find(x => FA.SLOT['lg' + i].vals.includes(x)); if (d) return ['gear3', 'One landing gear is still up. Your ' + d + ' lowers it.', ringSlot('lg' + i), d]; }
  if (FA.isFinal(G) && !S.land) return ['land', 'Landing: the Engines total must not be higher than the brakes.', '#pz .grp[data-g=gBrakes]'];
  const mi = mandInfo(0); if (S.axis && S.engines && mi && (mi.tight || mi.lost)) return null;   // my last dice belong to Axis and Engines: no new rule now, the guide line says it
  if (open('br0') && !G.pl.sw.br[0] && !S.brakes) return ['brakes', 'Brakes go 2, then 4, then 6. They limit landing speed.', ringSlot('br0')];
  const held = f => FA.unusedDice(G, 0).some(i => f(G.dice[0][i].v));   // a line that names a number only when a die can make it
  if (open('lg1') && !S.gear && held(v => FA.SLOT.lg1.vals.some(x => Math.abs(x - v) <= G.coffee))) return ['gear', 'All landing gear must be down. A 3 or 4 fits here.', ringSlot('lg1')];
  if (r > 0 && !S.flaps && G.keys.includes('fl0')) return ['flaps', 'Flaps are Ravi’s job. All four must be out to land.', '#pz .grp[data-g=gFlaps]'];
  if (open('ax0') && !S.axis) return ['axis', 'Put a die on Axis. Equal dice keep the wings level.', ringSlot('ax0')];
  if (open('en0') && !S.engines) return ['engines', 'Both Engines dice add up: ' + (G.pl.aeroB + 1) + ' to ' + G.pl.aeroO + ' flies one space.', ringSlot('en0')];
  const at = G.planes.findIndex((n, i) => n && i >= G.pl.pos - 1) + 1, need = at - G.pl.pos + 1;
  if (at && open('ra0') && !S.radio && need <= 6 && held(v => Math.abs(v - need) <= G.coffee)) return ['radio', 'A plane blocks space ' + at + '. A ' + need + ' on Radio clears it.', ringSlot('ra0'), need];
  if (r === 1 && open('ra0') && !S.radio) return ['radio', 'Radio clears planes: a 1 our space, a 2 the next.', ringSlot('ra0')];
  if (G.rrHand > 0 && !S.reroll) return ['reroll', 'Bad dice? The reroll token rolls them again, once.', '#acts [data-a=rr]'];
  if (open('co0') && !S.coffee) return ['coffee', 'Spare die? Coffee takes any number and gives a token.', ringSlot('co0')];
  return null;
}
// called while the dock is drawn: the line to show now ('' = the normal guide line). A line stays until the player acts.
function ffLine() {
  if (!tutGame() || !UI.ff) return ''; const f = UI.ff, key = G.round + ':' + G.phase + (G.phase === 'brief' ? '' : G.evN), sel = UI.sel;
  if (f.off === key) return '';
  if (f.key !== key) { f.key = key; f.cur = null; f.help = false; clearTimeout(f.t); f.t = setTimeout(() => { if (tutGame() && UI.ff === f && f.key === key) { f.help = true; drawGhost(); } }, 8000); }   // 8 s without a move: the ghost finger shows one
  if (!f.cur || (sel >= 0 && f.sel !== sel)) { const c = ffPick(); if (c && c !== f.cur) f.seen[c[0]] = 1; f.cur = c; }
  f.sel = sel; if (f.cur) UI.aim = ffAim(f.cur); return f.cur ? f.cur[1] : '';
}
// what a coach line asks for, read from the very thing it rings
function ffAim(c) {
  const ring = c[2], one = /data-slot="(\w+)"/.exec(ring), grp = /data-g=(\w+)/.exec(ring);
  if (one) return { keys: [one[1]], val: c[3] };
  if (grp) return { keys: Object.keys(FA.SLOT).filter(k => FA.SLOT[k].grp === (grp[1] === 'gBrakes' ? 'brakes' : 'flaps') && !(FA.SLOT[k].grp === 'brakes' && G.pl.sw.br[FA.SLOT[k].ix])) };
  if (/data-a=rr/.test(ring)) return null;   // a rule to know, not a move to make: the advice stays the best move
  if (/data-a=ready/.test(ring)) return { act: 'ready' };
  return { coffee: true, d: UI.sel, keys: Object.keys(FA.SLOT) };
}
function ffRing() { $$('.ffspot').forEach(e => e.classList.remove('ffspot')); if (!tutGame() || !UI.ff || !UI.ff.cur) return; const e = document.querySelector(UI.ff.cur[2]); if (e) e.classList.add('ffspot'); }
// ---------- undo and "play this round again": copies of the state
function ffBefore(seat, m) { if (!tutGame()) return; if (seat === 0 && m.t === 'place') UI.ff.undo = JSON.stringify(G); else if (m.t === 'rr' || m.t === 'rrpick') UI.ff.undo = null; }
function ffAfter(was) { if (!tutGame()) return; if (G.round !== was.round) { UI.ff.undo = null; UI.ff.start = JSON.stringify(G); } }
function ffLoad(s) {
  clearTimeout(UI.tm); UI.seq++; G = JSON.parse(s); UI.sel = -1; UI.cof = 0; UI.warnK = null; UI.ff.undo = null; UI.overShown = false; UI.rrm = [false, false, false, false]; UI.rrAsk = false; TB.key = ''; tbHide(); UI.just = null; UI.hold = null; FT.round = G.round; FT.snap = roSnap();
  try { if (typeof pxClearEnd === 'function') pxClearEnd(); } catch (e) { } $$('#fx .endb,#fx .endgo,.fa-fin').forEach(e => e.remove()); render(); schedule();
}
function tutStart() {
  try { GX.close(); } catch (e) { } try { if (typeof GXC !== 'undefined') GXC.close(); } catch (e) { }
  closeRS(); UI.ff = { seen: {}, key: '', cur: null, undo: null, start: null, help: false };
  newGame('vs', { scenario: 'tt', role: 0, level: 'hard', abil: [], tutorial: true, tipsOff: true }); UI.ff.start = JSON.stringify(G);
}
// ---------- the end of the first flight: why, and what now
function ffEnd() {
  const win = G.result.win; if (win && typeof GXT !== 'undefined') GXT.markDone(TUT_GAME); $$('.fa-fin').forEach(e => e.remove());
  const b = (t, a, c) => h('button.tbtn' + (c || ''), { type: 'button', 'data-a': a }, h('b', t));
  document.body.appendChild(h('div.fa-fin.ffend', { role: 'dialog', 'aria-modal': 'true', 'aria-label': win ? 'You landed' : 'The flight is over' }, h('div.fc', h('h2', win ? 'You landed!' : endWords()),
    h('p', win ? 'Level wings, a clear runway, and speed ' + G.landSpeed + ' within brakes ' + G.landBrake + '.' : missStory(G.result) || G.result.msg),
    win ? h('p', 'In the full flight every control is open from the start.') : null,
    win ? b('Full flight', 'play', '.go') : b('Try this round again', 'ffretry', '.go'), win ? b('Journey', 'camp') : b('Full flight', 'play'), b('Back to the title', 'menu'))));
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-a]'); if (!t) return; const a = t.dataset.a;
  if (a === 'offeryes') { e.stopPropagation(); tutStart(); }
  else if (a === 'shut') toast(t.dataset.n + ': opens in round ' + t.dataset.r + '.');
  else if (a === 'ffundo' && UI.ff && UI.ff.undo) ffLoad(UI.ff.undo);
  else if (a === 'ffretry' && UI.ff && UI.ff.start) ffLoad(UI.ff.start);
  else if (t.closest('.fa-fin')) $$('.fa-fin').forEach(x => x.remove());
}, true);
