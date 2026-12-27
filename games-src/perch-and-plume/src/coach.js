// ===================== coach.js: the first game = one whole real game from 0 points. First the aim, then a word only when a thing matters for the
// first time: beside that thing, at most 12 words, at most two in a turn, never in the way of a touch. A plan only when I ask (turn.js planNow). =====================
function coachOn() { return !!(G && UI.mode === 'first' && !UI.fast); }
// one small note beside a thing, with a point to it; it goes at the next touch and never covers what is lit
function tip(el, text, id) {
  $$('.tip').forEach(dropEl); if (!seen(el)) return false;
  var d = document.createElement('div'); d.className = 'tip'; d.dataset.tip = id || ''; d.setAttribute('role', 'status'); d.innerHTML = '<span>' + esc(text) + '</span><i></i>'; document.body.appendChild(d);
  var r = el.getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, cx = r.left + r.width / 2, cy = r.top + r.height / 2, G0 = 14, best = null;
  var keep = $$('#tb [data-legal],#line .btn,#line .lt').filter(seen).map(function (e) { return e.getBoundingClientRect(); });
  [['up', cx - w / 2, r.top - h - G0], ['down', cx - w / 2, r.bottom + G0], ['left', r.left - w - G0, cy - h / 2], ['right', r.right + G0, cy - h / 2]].forEach(function (p, i) {
    var x = Math.max(6, Math.min(innerWidth - w - 6, p[1])), y = Math.max(50, Math.min(innerHeight - h - 6, p[2])), over = function (q) { return Math.max(0, Math.min(x + w, q.right) - Math.max(x, q.left)) * Math.max(0, Math.min(y + h, q.bottom) - Math.max(y, q.top)); };
    var cost = i + over(r) * 5 + keep.reduce(function (a, q) { return a + over(q) * 3; }, 0); if (!best || cost < best.cost) best = { cost: cost, x: x, y: y, side: p[0] };
  });
  $$('.fg-lit').forEach(function (x) { x.classList.remove('fg-lit'); }); if (G && UI.mode === 'first') { el.classList.add('fg-lit'); if (id === 'price') $$('#mat .pr').forEach(function (x) { x.classList.add('fg-lit'); }); }
  d.style.left = best.x + 'px'; d.style.top = best.y + 'px'; d.classList.add(best.side);
  var a = d.querySelector('i'); if (best.side === 'up' || best.side === 'down') a.style.left = Math.max(12, Math.min(w - 24, cx - best.x - 8)) + 'px'; else a.style.top = Math.max(10, Math.min(h - 24, cy - best.y - 8)) + 'px';
  return true;
}
document.addEventListener('pointerdown', function () { $$('.tip').forEach(function (d) { d.dataset.old = 1; }); }, true);
document.addEventListener('click', function () { setTimeout(function () { $$('.tip[data-old]').forEach(dropEl); if (!$('.tip')) $$('.fg-lit').forEach(function (x) { x.classList.remove('fg-lit'); }); }, 0); });
function tell(id, el, text) {
  if (!coachOn()) return false; var T = UI.told = UI.told || {}; if (T[id] || UI.tipsT >= 2 || $('.tip')) return false;
  if (!tip(el, text, id)) return false; T[id] = 1; UI.tipsT = (UI.tipsT || 0) + 1; save(); return true;
}
// ---------------- the first game begins: the aim, and the six sources of points on the things they come from
var FIRST = { seed: 41 };   // three birds for three places, two of them playable at once
function tutStart() {
  FG.close();
  try { if (window.GXC) GXC.close(); } catch (e) { }
  try { localStorage.setItem('pp-played', '1'); } catch (e) { }
  startGame({ seats: [{ name: 'You', kind: 'human', face: 'you' }, { name: 'Pip', kind: 'ai', lvl: 'easy', face: 'pip' }], mode: 'first', seed: FIRST.seed, first: 0, hold: !UI.fast,
    prep: function (g) { PP.performMove(g, PPAI.setup(g, 0), 0); PP.performMove(g, PPAI.setup(g, 1), 1); g.fx = []; } });
  if (!UI.fast) aimShow();
  if (FG.on()) FG.open(1);
}
function aimShow() {
  clearTimeout(UI.pumpT); UI.busy = true; UI.need = 'pad'; UI.turnKey = G.turn; UI.score0 = 0; UI.cap = 'Most points after 4 rounds wins. Six ways:'; UI.capB = '<button type="button" class="btn pri" data-a="aimgo">Start</button>'; render(); aimTags();
}
function aimTags() {
  $$('.aimtag').forEach(dropEl); if (UI.cap == null || !$('[data-a="aimgo"]')) return;
  var ph = isPhone(), at = [['Birds: the yellow number', $('#hand .bird .vpb'), 1], ['Eggs in nests: 1 each', ph ? cellEl(1, 2) : $('#ebox'), 2], ['Stored food: 1 each', cellEl(0, 2), 5], ['Tucked cards: 1 each', cellEl(2, 2), 6]];
  at.push(['Round goals', ph ? $('#tabs [data-t="goals"]') : $('#goals .gr'), 3], ['Your bonus card', $(ph ? '#pad .bon' : '#mine .bon'), 4]);
  at.forEach(function (x) {
    if (!seen(x[1])) return; var d = document.createElement('div'); d.className = 'aimtag'; d.innerHTML = '<i>' + x[2] + '</i>' + esc(x[0]); document.body.appendChild(d);
    var r = x[1].getBoundingClientRect(), w = d.offsetWidth, h = d.offsetHeight, small = r.width < 60;
    d.style.left = Math.max(6, Math.min(innerWidth - w - 6, small ? r.left - 6 : r.left + r.width / 2 - w / 2)) + 'px'; d.style.top = (ph && x[2] === 3 ? r.top + r.height / 2 - h / 2 : ph && x[2] === 4 ? r.bottom - 6 : x[2] === 3 || x[2] === 4 || !ph && x[2] === 2 ? r.top - h - 2 : small ? r.top - 4 : r.top + r.height / 2 - h / 2) + 'px';   // the goals and the bonus card stay readable under their tags
  });
}
document.addEventListener('click', function (e) {
  if (!e.target.closest || !e.target.closest('[data-a="aimgo"]')) return;
  $$('.aimtag').forEach(dropEl); UI.cap = null; UI.need = null; UI.busy = false; UI.tipsT = 0; render(); coachTurn(); pump();
});
addEventListener('resize', function () { if ($('.aimtag')) aimTags(); });
// ---------------- when a thing matters for the first time
// a new thing of an add-on box, the first time it is on the table before me (once ever, also outside the first game)
var BOXTIPS = [
  ['nectar', function () { return G.box.x2; }, '#foods .fp[data-f="nectar"]', 'Nectar pays for any food. It is lost when the round ends.'],
  ['mats', function () { return PP.mat2(G); }, '#mat .mr[data-h="0"] .sp.first', 'New mats: other gains, and other trades.'],
  ['nec3', function () { return G.box.x2 && G.pl[UI.view].nec && G.pl[UI.view].nec.some(Boolean); }, '#mat .nq', 'Spent nectar lies by its row. Most there: 5 points at the end.'],
  ['teal', function () { return G.pl[UI.view].hand.some(function (id) { return PP.power(id).col === 'teal'; }); }, '#hand .bird[data-col="teal"]', 'The hourglass: this bird works when each round ends.'],
  ['yellow', function () { return G.pl[UI.view].hand.some(function (id) { return PP.power(id).col === 'yellow'; }); }, '#hand .bird[data-col="yellow"]', 'This bird works once, at the end of the game.'],
  ['map', function () { return G.pair; }, '#goals .pmap', 'Each bird you play puts a token here. Together they score.'],
  ['group', function () { return G.grp; }, '#fdr .tray5', 'A full table: this feeder and these birds belong to your group.'],
  ['open', function () { return (G.pl[UI.view].extra || []).length; }, '#mine .bon.open', 'An open bonus card: it scores for every player.'],
  ['garden', function () { return G.hb; }, '#garden .gdn', 'After you use a row, one hummingbird comes to it or goes back.'],
  ['trk', function () { return G.hb && G.pl[UI.view].trk.pos.some(Boolean); }, '#mytrk .trk', 'A returned bird lifts its token. Lifted high, it scores up to 10.'],
  ['over', function () { return G.pl[UI.view].hand.some(function (id) { return overFor(id).length; }); }, '#hand .bird.can', 'Some birds may be laid on top of one of yours.']];
function boxTip() {
  var hum = !!(G && G.q && (G.q.h === 'hum' || G.q.h === 'step'));   // the hummingbirds can be asked on turn 1: their note comes with the question
  if (!G || !G.box || UI.fast || !myTurn() || G.q && !hum || panelUp() || $('.tip')) return; var K = 'pp-boxtips', T = {}; try { T = JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) { }
  BOXTIPS.some(function (x) { if (T[x[0]] || hum && x[0] !== 'garden' || !x[1]() || !tip($(x[2]), x[3], x[0])) return false; T[x[0]] = 1; try { localStorage.setItem(K, JSON.stringify(T)); } catch (e) { } return true; });
}
function coachTurn() {   // my turn begins
  boxTip(); if (!coachOn()) return; UI.tipsT = 0; clearTimeout(UI.idleT);
  var me = UI.view, p = G.pl[me], n = p.cubes, T = UI.told || {}, rows = [0, 1, 2], eggs = PP.eggsOn(p), row = rows.filter(function (h) { return p.board[h].length >= 1 && p.board[h].length < 5; })[0];
  var star = $('#hand .bird.star,#shop .bird.star'), pw = rows.filter(function (h) { return p.board[h].some(function (x) { return PP.power(x.id).col === 'brown'; }); })[0];
  if (!T.cubes) tell('cubes', $('#heap'), 'Each cube is one turn. You have ' + n + ' this round.');
  else if (!T.rival) tell('rival', $('#rvl .rh') && !isPhone() ? $('#rvl') : $('#tabs [data-t="rvl"]'), 'Pip plays by the same rules on this mat.');
  else if (pw != null && !T.power) tell('power', $('#mat .mhd[data-h="' + pw + '"]'), 'Brown birds work again each time you use their row.');
  else if (row != null && !eggs && !T.price) tell('price', $('#mat .pr[data-c="' + p.board[row].length + '"]'), 'Birds further right cost eggs from your nests.');
  else if (star && !T.star) tell('star', star, 'The star: this bird counts for your bonus card.');
  else if (n <= 4 && !T.goal) tell('goal', isPhone() ? $('#tabs [data-t="goals"]') : $('#goals .gr.now'), 'After your last cube: most "' + PP.GOL[G.goals[G.round]].n + '" gets ' + PP.GOALPTS[G.round][0] + ' points.');
  else if (G.round > 0 && !T.fewer) tell('fewer', $('#heap'), 'One cube less every round: rows with more birds help.');
  UI.idleT = setTimeout(function () { if (coachOn() && myTurn() && !UI.sel && !G.q && !panelUp()) tell('plan', $('[data-a="plan"]'), 'Not sure? Ask for one good plan.'); }, 9000);
}
function coachLook() {   // something is chosen or asked
  if (G && G.q && (G.q.h === 'hum' || G.q.h === 'step')) boxTip();
  if (!coachOn() || !myTurn() || panelUp()) return; var x = UI.sel, Q = G.q, p = G.pl[UI.view];
  if (x && x.k === 'row' && !Q) tell('space', $('#mat .mr[data-h="' + x.h + '"] .sp.first'), 'The first free space says what you get. Nothing is done yet.');
  else if (x && x.k === 'card' && playOf(x)) tell('pay', $('#foods'), 'The lifted food pays for the bird.');
  else if (x && x.k === 'card' && !rowsFor(x.id).length) tell('need', $('#mat .mhd[data-h="0"]'), 'The forest row brings the food you need.');
  else if (Q && Q.h === 'die') tell('die', isPhone() ? $('#fdr') : $('#fdr .tray5'), 'Take what the birds in your hand eat.');
  else if (Q && Q.h === 'egg') tell('egg', $('#mat .pc[data-legal] .pe') || $('#mat .pc[data-legal]'), 'Each free place in a nest can hold one egg.');
  else if (Q && Q.h === 'draw') tell('draw', $('#shop .deck'), 'Take a bird you can see, or a surprise from the deck.');
  else if (Q && Q.h === 'bonus') tell('trade', $('#line .lt'), 'Every second space offers a trade. You may say no.');
  else if (Q && Q.h === 'play2') tell('second', $('#hand'), 'A gift of this bird: you still pay the cost.');
}
