// ===================== render.js: state, helpers, rendering (board, dock, hand, opponents, feeder, tray) =====================
var G = null;
var UI = { rv: { seat: null, lines: [] }, mode: 'vs', view: 0, sel: null, pend: null, gsDie: null, busy: false, fxOn: false, camp: null, hints: true, fast: false, keep: null, timers: [], started: 0, lastHuman: 0 };
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var B = PP.B, HABN = ['forest', 'grassland', 'wetland'], HABC = ['F', 'G', 'W'];
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function isHuman(s) { return G && G.pl[s] && G.pl[s].kind === 'human'; }
function humans() { return G ? G.pl.map(function (p, i) { return p.kind === 'human' ? i : -1; }).filter(function (i) { return i >= 0; }) : []; }
function myTurn() { if (!G || G.phase === 'over') return false; var s = PP.sideToAct(G); return isHuman(s) && s === UI.view && !UI.busy && !UI.passing; }
// replace a part only when its HTML really changed: a tap that lands during a re-render keeps its button (never a dead tap)
function setH(el, h) { if (!el || el._h === h) return; el._h = h; el.innerHTML = h; }
function q() { return G && G.q; }
// one toast at a time: new ones wait in a queue (max 3 waiting, same text never twice), never stacked
var TQ = { q: [], on: false };
function toast(t, ms, tap) {
  if (!tap && !hintsOn()) return;
  if (TQ.q.some(function (x) { return x.t === t; }) || (TQ.cur === t)) return;
  TQ.q.push({ t: t, ms: ms || 2600 }); while (TQ.q.length > 3) TQ.q.shift(); toastNext();
}
function toastNext() {
  if (TQ.on || !TQ.q.length) return;
  var x = TQ.q.shift(), w = $('#toast'); if (!w) return;
  TQ.on = true; TQ.cur = x.t; w.innerHTML = '';
  var d = document.createElement('div'); d.className = 't'; d.textContent = x.t; d.style.animationDuration = x.ms + 'ms'; w.appendChild(d);
  setTimeout(function () { d.remove(); TQ.on = false; TQ.cur = null; toastNext(); }, x.ms);
}
// Pacing: every step is shown for its full time; a tap ends the step on screen (UI.wake), "Skip to my turn" plays the rest fast (UI.speed).
// Reduced motion keeps the reading time and only drops the movement.
var STEP = 1250;   // ms one non-player step stays on screen
function aMs(ms) {
  if (UI.fast) return 0;
  try { if (!GX.reduced() && GX.animMs) ms = GX.animMs(ms); if (G && UI.show != null) ms *= { slow: 1.6, fast: .6 }[GX.pref('ai')] || 1; } catch (e) { }   // the menu's computer speed scales the rival's steps
  return Math.round(ms / (UI.speed || 1));
}
// whose mat is on the table: yours, or the rival's while it plays (UI.show). UI.pre = boards, feeder and tray as they were before the move
// now being shown; playFx copies each change over as its step plays, so nothing appears before you are told about it.
function matSeat() { return UI.show != null && G.pl[UI.show] ? UI.show : UI.view; }
function matPl(s) { return UI.pre ? Object.assign({}, G.pl[s], { board: UI.pre.board[s] }) : G.pl[s]; }
// laptop: the whole hand lies on the table under your mat; elsewhere it stays in the panel (same query as head.html "laptop hand")
function handPlace() {
  var h = $('#hand'), wide = matchMedia('(min-width:1100px) and (min-height:600px)').matches;
  if (wide && h.parentNode !== $('#bd')) $('#bd').appendChild(h);
  else if (!wide && h.parentNode !== $('#dockbody')) $('#dockbody').insertBefore(h, $('#hpg'));
}
function drawMat() { var s = matSeat(); renderMat(matPl(s), s); renderSupply(s); document.body.classList.toggle('rivalmat', s !== UI.view); }
function costHTML(b) { return b.c.map(function (s) { if (s === '*') return foodIcon('any'); var p = s.split('|'); return p.length > 1 ? p.map(function (f) { return foodIcon(f); }).join('<i>/</i>') : foodIcon(s); }).join(b.c.some(function (s) { return s.indexOf('|') >= 0; }) ? '' : '<i>+</i>'); }
// a bird card: size 'slot' (on the board: picture, points, eggs) | 'tray' (picture + points) | 'hand' / 'big' (the readable card:
// big picture, name, points in large type, habitat band with words, food cost as at most 3 icons with words, power in one sentence)
function costItems(b) {
  return b.c.slice(0, 3).map(function (s) {
    if (s === '*') return '<span class="ci">' + foodIcon('any') + '<small>any</small></span>';
    var p = s.split('|');
    return p.length > 1 ? '<span class="ci or">' + p.map(function (f) { return foodIcon(f); }).join('<em>or</em>') + '<small>' + p.map(function (f) { return FOODW[f] || f; }).join(' or ') + '</small></span>' : '<span class="ci">' + foodIcon(s) + '<small>' + (FOODW[s] || s) + '</small></span>';
  }).join('') + (b.c.length > 3 ? '<span class="ci more">+' + (b.c.length - 3) + '</span>' : '');
}
function bigCardHTML(id, attrs, extra, cls) {
  var b = B[id], sp = shortPower(id), habs = b.h.split('');
  var h = '<div class="bc big ' + (cls || '') + '" ' + (attrs || '') + ' aria-label="' + esc(b.n + ', ' + b.p + ' points, ' + sp.when + ': ' + sp.txt) + '">';
  h += '<div class="bk-pic">' + artHTML('bird-' + id) + '</div>';
  h += '<div class="bk-body"><div class="bk-hab">' + (habs.length === 3 ? '<span class="hb hA">Any habitat</span>' : habs.map(function (x) { return '<span class="hb h' + x + '">' + HABW[x] + '</span>'; }).join('')) + '</div>';
  h += '<div class="bk-hd"><span class="bk-nm">' + esc(b.n) + '</span><span class="vpb"><b>' + b.p + '</b><small>' + (b.p === 1 ? 'point' : 'points') + '</small></span></div>';
  h += '<div class="bk-cost">' + (b.c.length ? costItems(b) : '<span class="ci free">Free</span>') + '</div>';
  h += '<div class="bk-pw ' + (sp.col || 'none') + '">' + (sp.when ? '<b>' + sp.when + ':</b> ' : '') + esc(sp.txt) + '</div>';
  return h + (extra || '') + '</div></div>';
}
function cardHTML(id, size, st, attrs) {
  if (size === 'hand' || size === 'big') return bigCardHTML(id, attrs);
  var b = B[id], pw = PP.power(id), col = pw.col || 'none';
  var h = '<div class="bc ' + (size === 'slot' ? 'on-board' : 'mini') + '" ' + (attrs || '') + ' aria-label="' + esc(b.n + ', ' + b.p + ' points') + '">';
  h += '<div class="pic">' + artHTML('bird-' + id) + '<span class="hband">' + b.h.split('').map(function (x) { return '<i class="h' + x + '"></i>'; }).join('') + '</span><span class="vp">' + b.p + '</span></div>';
  if (size === 'tray') { var sp = shortPower(id); h += '<div class="nm">' + esc(b.n) + '</div><div class="tcx"><div class="bk-cost">' + (b.c.length ? costHTML(b) : 'Free') + '</div><p class="' + (sp.col || 'none') + '">' + esc(cap1(sp.txt)) + '</p></div>'; }   // cost and power are read on the laptop's desk; phones show them at a tap
  if (size === 'slot') h += '<div class="bnm' + (st && (st.cache || st.tuck) ? ' one' : '') + '">' + esc(b.n.split(' ').pop()).replace(/(wood|tree|meadow|king|nut|sand|moon|black|humming|spoon|road|chicka|turn|fly|night|cormo|mergan|partr|bobo|gros|tit|pheas)(?=[a-z]{3,})/gi, '$1&shy;') + '</div>';   // R5: a played bird says its name on the board   // R19: a tray bird shows its name before you take it
  if (size === 'slot' && st && (st.eggs || st.cache || st.tuck)) {
    h += '<div class="meta">';
    if (st.eggs) h += '<span class="mt e" title="' + st.eggs + (st.eggs === 1 ? ' egg' : ' eggs') + '">' + eggIcon() + '<b>' + st.eggs + '</b></span>';   // a stack is one token with its number on it
    if (st.cache) h += '<span class="mt f" title="stored food">' + foodIcon('any') + '<b>' + st.cache + '</b></span>';
    if (st.tuck) h += '<span class="mt t" title="tucked cards"><i class="cardback"></i><b>' + st.tuck + '</b></span>';
    h += '</div>';
  }
  return h + '</div>';
}
// ---------------- render
function render() {
  if (!G) return;
  var vs = UI.view, p = G.pl[vs], cur = PP.sideToAct(G);
  $('#barstat').textContent = '';
  $$('#bd .firing,#bd .landed,#bd .pulse').forEach(function (e) { e.classList.remove('firing', 'landed', 'pulse'); });   // parts are kept when unchanged (setH): clear one-shot effects
  renderOpps(cur); renderMid(); try { renderSide(); } catch (e) { } drawMat(); renderDock(p, vs, cur); renderGoalbar(); fitMat();
  glow(); try { markBest(); } catch (e) { } try { glowOne(); } catch (e) { } try { glowNeed(); } catch (e) { } try { dockToActs(); } catch (e) { } try { bestInView(); } catch (e) { }
  if (UI.pend) [40, 160, 420].forEach(function (ms) { setTimeout(function () { try { if (UI.pend) dockToActs(); } catch (e) { } }, ms); });   // late layout (card art, the chosen card's scroll) must not push Play/Cancel out of the panel
  try { rateStart(); showRate(); } catch (e) { }
  try { if (window.GXH && GXH.phase) GXH.phase(helpPhase()); } catch (e) { }
  try { coachState(); } catch (e) { }
  // F2: the 250 ms tap guard starts when a question (or a chosen bird) appears, changes or ends; the plain start of your turn is not guarded (its banner is the buffer)
  try { var qk = qKey(); if (qk !== UI.qk) { var was = UI.qk && UI.qk.split('|')[2] !== '-', now = !!(G.q || UI.sel != null || UI.pend || UI.gsDie != null); UI.qk = qk; if (was || now) UI.qT = Date.now(); } } catch (e) { }
  document.body.classList.toggle('p2', G.pl.length <= 2 && UI.mode !== 'tutfree');
  document.body.classList.toggle('q-many', !!(G.q && /^pw(Gain|Give|Pick|Copy|Move|Start)$/.test(G.q.h) && myTurn()));   // many answers: they get their own full line
  document.body.classList.toggle('q-egg', !!(G.q && G.q.h === 'egg' && myTurn()));
}
// live chapter goal: always visible during a story chapter, with the count and a tick once met
var GOAL_LABEL = { forest: 'Forest birds', eggs: 'Eggs', birds: 'Birds played', goals: 'Round-goal points', bonus: 'Bonus points', score: 'Score', margin: 'Lead over the best rival' };
function campGoalLive(g, def) {
  var gl = def.goal || {}, m = campMetrics(g), k = gl.type === 'score' ? 'score' : gl.type === 'margin' ? 'margin' : gl.type === 'custom' ? gl.k : null;
  if (!k) return { label: 'Win the year', cur: m.margin > 0 ? 'ahead by ' + m.margin : m.margin === 0 ? 'level' : 'behind by ' + (-m.margin), met: m.won && g.phase === 'over', pending: g.phase !== 'over', lead: m.margin > 0 };
  var v = Math.max(0, m[k]); if (k === 'margin') v = m.margin;
  var met = campIsWon(g, def);
  return { label: GOAL_LABEL[k] || k, cur: v + ' of ' + gl.value, met: k === 'margin' ? m.won && m.margin >= gl.value : (v >= gl.value && (gl.winNotNeeded || m.won)), pending: g.phase !== 'over', num: v, need: gl.value, winNeeded: !gl.winNotNeeded };
}
function renderGoalbar() {
  var el = $('#goalbar'); if (!el) return;
  if (G && UI.mode === 'tutfree') { el.hidden = false; el.className = ''; el.innerHTML = '<span class="gk">Goal</span><span class="gt">Finish with more points than Pip.</span>'; el.setAttribute('aria-label', 'Goal: finish with more points than Pip'); return; }
  var def = UI.camp && G && UI.mode === 'campaign' ? UI.camp : null;
  if (!def || !def.goal) { el.hidden = true; return; }
  var r = campGoalLive(G, def); el.hidden = false; el.className = r.met ? 'met' : '';
  el.innerHTML = '<span class="gk">Goal</span><span class="gt">' + esc(r.label) + ': <b>' + esc(r.cur) + '</b></span><span class="gm">' + (r.met ? '\u2713 met' : '') + '</span>';
  el.setAttribute('aria-label', 'Chapter goal. ' + r.label + ': ' + r.cur + (r.met ? ', met' : ''));
}
function renderOpps(cur) {   // the always-visible score breakdown: every player, leader marked
  setH($('#opps'), hintsOn() ? scoreHTML() : scoreLineHTML());
}
function portraitHTML(face) { return '<span class="art pbird">' + PP_PLACE.face(face) + '</span>'; }   // every player is a bird of the game: the same one walks the journey map
// laptop, right side of the desk: each rival's mat in small with its real cards, and the four round goals as plaques; hidden on phones by CSS
function rivalMatHTML(q, i) {
  var food = PP.FOODS.filter(function (f) { return q.food[f]; });
  var h = '<div class="fm"><button type="button" class="fmh" data-a="opp" data-s="' + i + '" aria-label="' + esc(q.name) + ': see the whole mat"><span class="fmp">' + portraitHTML(q.face) + '</span><b>' + esc(q.name) + '</b>';
  if (q.auto) return h + '<span class="fmx">' + q.auto.eggs + ' eggs</span></button><div class="fmf">' + q.auto.birds.map(function (id) { return '<span class="fms on" data-a="oppb" data-id="' + id + '" role="button" tabindex="0" aria-label="' + esc(B[id].n) + '">' + artHTML('bird-' + id) + '<b>' + B[id].p + '</b></span>'; }).join('') +
    q.auto.down.map(function () { return '<span class="fms back">' + artHTML('card-back') + '</span>'; }).join('') + '</div></div>';
  h += '<span class="fmx">' + (food.length ? food.map(function (f) { return foodIcon(f) + q.food[f]; }).join(' ') : 'no food') + '</span><span class="fmx"><i class="cardback"></i>' + q.hand.length + '</span></button>';
  for (var r = 0; r < 3; r++) {
    h += '<div class="fmr h' + r + '"><i class="fmi" aria-hidden="true">' + actIcon(['food', 'eggs', 'cards'][r]) + '</i>';
    for (var c = 0; c < 5; c++) { var s = q.board[r][c];
      h += s ? '<span class="fms on" data-a="oppb" data-s="' + i + '" data-h="' + r + '" data-c="' + c + '" role="button" tabindex="0" aria-label="' + esc(B[s.id].n + ', ' + B[s.id].p + ' points, ' + s.eggs + ' eggs') + '">' + artHTML('bird-' + s.id) + '<b>' + B[s.id].p + '</b>' + (s.eggs ? '<em>' + eggIcon() + '<u>' + s.eggs + '</u></em>' : '') + '</span>' : '<span class="fms"></span>'; }
    h += '</div>';
  }
  return h + '</div>';
}
function renderSide() {
  var f = $('#fernbd'), g = $('#sidegoals'); if (!f || !g || !G) return;
  var riv = G.pl.map(function (q, i) { return i; }).filter(function (i) { return i !== UI.view; }), me = UI.view;
  f.className = 'n' + riv.length;
  setH(f, riv.map(function (i) { return rivalMatHTML(matPl(i), i); }).join(''));
  setH(g, G.goals.map(function (gid, r) {
    var res = G.gres[r], cur = r === G.round && G.phase !== 'over', best = G.pl.map(function (q, i) { return i === me ? -1 : res ? res.pts[i] : PP.goalCount(G, i, gid); });
    var mine = res ? res.pts[me] : PP.goalCount(G, me, gid), top = Math.max.apply(null, best), who = G.pl.length === 2 ? G.pl[1 - me].name : 'best rival';
    return '<div class="sg' + (cur ? ' now' : '') + (res ? ' done' : '') + '"><i>' + (r + 1) + '</i><b>' + esc(PP.GOL[gid].n) + '</b><span>' + (res ? '+' + mine + ' you, +' + top + ' ' : mine + ' you, ' + top + ' ') + esc(who) + '</span></div>';
  }).join(''));   // the bonus card is in the strip above your mat: said once
}
function renderMid() {
  var f = '', T = UI.pre || G;
  for (var i = 0; i < 5; i++) { var d = T.feeder[i]; f += d ? '<button type="button" class="die" data-a="die" data-i="' + i + '" aria-label="' + (d === 'gs' ? 'grub or seed' : d) + ' die">' + foodIcon(d) + '<small>' + (d === 'gs' ? 'either' : d) + '</small></button>' : '<span class="die gone"></span>'; }
  setH($('#feeder'), f);
  setH($('#tray'), T.tray.map(function (id, i) { return id ? '<div class="tcard' + (bonusAdv(G.pl[UI.view], id) ? ' bonadv' : '') + '">' + cardHTML(id, 'tray', null, 'data-a="tray" data-i="' + i + '" role="button" tabindex="0"') + '</div>' : '<div class="tcard"></div>'; }).join(''));
  setH($('#deckb'), (ART.have['card-back'] ? artHTML('card-back') : '') + '<span>Deck</span><span>' + G.deck.length + '</span>');
}
function rowLabel(p, h) {   // the printed action at the start of each row
  var y = PP.rowYield(p, h), word = h === 0 ? 'food' : h === 1 ? (y.n === 1 ? 'egg' : 'eggs') : (y.n === 1 ? 'card' : 'cards');
  return '<b class="rn">' + ['Forest', 'Grassland', 'Wetland'][h] + '</b><i class="ri" aria-hidden="true">' + actIcon(['food', 'eggs', 'cards'][h]) + '</i><b class="ry">+' + y.n + ' ' + word + '</b>' + (y.bonus ? '<span class="bon">+1 trade</span>' : '');
}
function rowArtInit() { HABN.forEach(function (n, r) { document.documentElement.style.setProperty('--row' + r, 'url("data:image/svg+xml,' + encodeURIComponent(SCN.rowScene(r)) + '")'); }); }   // the drawn landscapes (scenery.js), painted once and shared by every mat
function renderMat(p, vs) {
  var h = '';
  for (var r = 0; r < 3; r++) {
    h += '<div class="row" data-h="' + r + '">' + '<div class="rowart"></div>' +
      '<button type="button" class="ract" data-a="ract" data-h="' + r + '" aria-label="' + HABN[r] + ': ' + (r === 0 ? 'gain food' : r === 1 ? 'lay eggs' : 'draw cards') + '">' + rowLabel(p, r) + '</button>';
    for (var c = 0; c < 5; c++) {
      var s = p.board[r][c];
      if (s) h += '<div class="slot">' + cardHTML(s.id, 'slot', s, 'data-a="bird" data-h="' + r + '" data-c="' + c + '" role="button" tabindex="0"') + '</div>';
      else h += '<div class="slot' + (c === p.board[r].length ? ' next' + (UI.pend && UI.pend.h === r ? ' pend' : '') : '') + '" data-a="slot" data-h="' + r + '" data-c="' + c + '" aria-label="' + esc(slotTip(r, c)) + '">' +   // like a printed mat: the egg cost of the space, and a mark where the row offers a trade; a tap says it in words
        '<span class="ec">' + (PP.EGGCOST[c] ? '<b>' + PP.EGGCOST[c] + '</b>' + eggIcon() : 'free') + '</span>' +
        (PP.BONUSSP[c] ? '<span class="yl"><i>&#8644;</i></span>' : '') + '</div>';
    }
    h += '</div>';
  }
  setH($('#mat'), h);
}
// the strip above the mat: whose mat this is, its food supply, its action cubes (and your own bonus card)
function renderSupply(s) {
  var p = G.pl[s], food = UI.pre ? UI.pre.food[s] : p.food, have = PP.FOODS.filter(function (f) { return food[f]; }), mineS = s === UI.view;
  $('#foodrow').className = 'n' + have.length + (mineS ? ' me' : '');
  setH($('#foodrow'), '<span class="fl">' + (mineS && humans().length === 1 ? 'Your mat' : esc(p.name) + "'s mat") + '</span>' +
    (have.length ? have.map(function (f) { return '<button type="button" class="fd" data-a="fd" data-f="' + f + '" aria-label="' + food[f] + ' ' + f + '">' + foodIcon(f) + '<b data-engine="G.pl[' + s + '].food.' + f + '">' + food[f] + '</b><small>' + f + '</small></button>'; }).join('') : '<span class="fd none">no food yet</span>') +
    (mineS && p.bonus.length ? '<button type="button" class="fd bon" data-gx="goalsd" aria-label="Your secret bonus card: ' + esc(p.bonus.map(function (id) { return PP.BON[id].n + ', ' + bonusLine(p, id); }).join('; ')) + '">' + bonusChip(p) + '</button>' : '') +
    (p.auto ? '' : '<button type="button" class="fd cub" data-a="cub" aria-label="' + p.cubes + ' actions left this round">' + cubeSVG() + '<b>' + p.cubes + '</b><small>left</small></button>'));
}
function renderDock(p, vs, cur) {
  var Q = G.q, mine = myTurn();
  var who = G.phase === 'over' ? 'Game over' : isHuman(cur) ? (humans().length > 1 ? G.pl[cur].name + "'s turn" : 'Your turn') : G.pl[cur].name + "'s turn";
  // while the last move still animates, the header names whose move it is and who plays next (never "your birds" without a bird power firing)
  if (G.phase !== 'over' && UI.busy && UI.animSeat != null && UI.animSeat !== cur) who = (UI.animSeat === UI.view && humans().length === 1 ? 'Your move' : G.pl[UI.animSeat].name + "'s move") + ' \u00b7 ' + (isHuman(cur) && humans().length === 1 ? 'you' : G.pl[cur].name) + ' next';
  if (UI.show != null) who = G.pl[UI.show].name + "'s turn";
  $('#dt').textContent = who;
  setH($('#trk'), trackerHTML());
  var wb = $('#whatbtn'); if (wb) wb.hidden = !(hintsOn() && UI.mode !== 'tutfree' && mine && !Q);
  hintsBtn();
  if (!mine || Q) UI.pickBird = false;
  if (UI.pickBird && UI.sel == null && !UI.pend && !PP.playable(G, vs).length) UI.pickBird = false;   // nothing affordable: never strand the player on 'Pick a bird below' with nothing to tap
  var idle = mine && !Q && UI.sel == null && !UI.pend && UI.gsDie == null && !UI.pickBird;
  document.body.classList.toggle('idle4', !!idle);
  document.body.classList.toggle('deciding', !!(mine && Q));
  var picking = document.body.classList.contains('picking');
  document.body.classList.toggle('picking', !!(mine && !Q && (UI.pickBird || UI.sel != null)));
  var lt = lessonText(), pr = $('#prompt'); if (lt) { if (!pr.firstElementChild) pr._h = null; setH(pr, lessonHTML(lt)); } else pr.textContent = promptText(mine);
  document.body.classList.toggle('lsnon', !!lt);
  document.body.classList.toggle('confirming', !!(mine && UI.pend));   // the confirm's hint rides inside #acts (in flow, above Play/Cancel), never as the sticky line over them
  setH($('#acts'), mine ? (idle ? act4HTML() : actsHTML()) : Q && UI.busy && UI.show == null && cur === UI.view && isHuman(cur) ? actsHTML() : UI.show != null && UI.mode !== 'tutfree' ? '<button type="button" class="btn" data-a="skiprv">Skip to my turn</button>' : '');
  var ok = {}; if (mine && (!Q || Q.h === 'play2')) PP.playable(G, vs, Q && Q.h === 'play2' ? Q.d.hab : null).forEach(function (x) { ok[x.i] = 1; });
  var hm = mine && !Q && bestOn() && UI.pickBird && UI.sel == null ? hintMove() : null, bp = hm && hm.t === 'play' ? { i: hm.i } : null;   // Best on a hand card only once you chose Play a bird
  var tuckQ = mine && Q && (Q.h === 'pwTuck' || Q.h === 'bonus' || Q.h === 'toss');
  var order = p.hand.map(function (id, i) { return i; }).sort(function (x, y) { return (ok[y] ? 1 : 0) - (ok[x] ? 1 : 0) || (ok[x] ? B[p.hand[y]].p - B[p.hand[x]].p : 0) || x - y; });   // birds you can play first, best first
  handPlace();
  setH($('#hand'), p.hand.length ? order.map(function (i, k) {
    var id = p.hand[i], b = B[id], st;
    if (tuckQ) st = '<div class="bk-st go">Tap to use this card</div>';
    else if (!mine) st = '';
    else if (ok[i]) st = '<div class="bk-st go">' + (UI.sel === i ? (UI.pend ? 'Chosen: tap Play to confirm' : 'Now tap a marked space on your board') : hintsOn() ? 'Tap to play: +' + b.p + (b.p === 1 ? ' point' : ' points') : 'Tap to play this bird') + '</div>';
    else if (!Q) st = '<div class="bk-st no">' + esc(whyCant(id)).replace(/ for [^.]*/, '') + '</div>';   // the card itself says which bird
    else st = '';
    var cls = (UI.sel === i ? 'sel' : '') + (mine && !Q && !ok[i] ? ' cant' : '') + (bp && bp.i === i ? ' bestc' : '');
    var adv = mine ? bonusAdv(p, id) : null; if (adv) { cls += ' bonadv'; st = st ? st.replace(/<\/div>$/, '<span class="adv"> \u00b7 &#9733; ' + esc(adv) + '</span></div>') : '<div class="bk-st go">&#9733; Counts for ' + esc(adv) + '</div>'; }
    return bigCardHTML(id, 'data-a="hand" data-i="' + i + '" style="--k:' + ((k - (p.hand.length - 1) / 2) / p.hand.length).toFixed(3) + ';--n:' + p.hand.length + '" role="button" tabindex="0"', (bp && bp.i === i ? '<em class="bestb">Best</em>' : '') + st, cls);
  }).join('') : '<span class="empty">' + (G.phase === 'setup' ? 'Your starting birds are being chosen in the window above.' : !mine ? 'Your hand is empty right now.' : 'No birds in hand. Use Draw birds to get some.') + '</span>');
  if (UI.hix == null || UI.hix >= p.hand.length) UI.hix = 0;
  handScrollSync(); handPager();
  var hc = $('#hand').querySelectorAll('.bc')[UI.hix]; if (hc && !(picking && UI.sel != null)) $('#hand').scrollLeft = hc.offsetLeft - $('#hand').offsetLeft - 6;
  var sc = $('#hand .bc.sel'); if (sc) { if (!picking) $('#hand').scrollLeft = sc.offsetLeft - $('#hand').offsetLeft - 4; }   // already picking: the cards lie still
  else { var bc = $('#hand .bc.bestc'); if (bc && (bc.offsetLeft - $('#hand').offsetLeft + bc.offsetWidth > $('#hand').scrollLeft + $('#hand').clientWidth || bc.offsetLeft - $('#hand').offsetLeft < $('#hand').scrollLeft)) $('#hand').scrollLeft = bc.offsetLeft - $('#hand').offsetLeft - 4; }   // the Best bird is never hidden off the strip
}
// keep the step's buttons (Play / Cancel, the payment and egg rows, Skip, No thanks) just under the sticky prompt, never scrolled out of sight
function dockToActs() {   // the step's buttons and what glows in the panel sit just under the sticky prompt, so you never scroll to find them
  var db = $('#dockbody'), pr = $('#prompt'), ac = $('#acts'); if (!db || !ac || !myTurn() || db.scrollHeight <= db.clientHeight) return;
  var r = db.getBoundingClientRect(), lim = pr && pr.offsetHeight ? Math.max(r.top + pr.offsetHeight, pr.getBoundingClientRect().bottom) + 6 : r.top, els = [];
  if (ac.children.length) els.push(ac);
  if (document.body.classList.contains('idle4')) { var a4 = $('#act4') || ac; els = [a4]; }   // choosing an action: only the 4 buttons matter, not a Best hand card below
  var g = els.length && document.body.classList.contains('idle4') ? null : db.querySelector('#hand .glow, #hand .sel, #acts .glow, #hand [data-legal]') || db.querySelector('#hand .bestc'); if (g) els.push(g); else if (!els.length) return;
  var top = Math.min.apply(null, els.map(function (e) { return e.getBoundingClientRect().top; })), bot = Math.max.apply(null, els.map(function (e) { return e.getBoundingClientRect().bottom; }));
  var d = top < lim ? top - lim : bot > r.bottom ? Math.min(bot - r.bottom + 4, top - lim) : 0;
  if (Math.abs(d) > 2) db.scrollTop += d;
}
function promptText(mine) {
  if (!G) return '';
  if (G.phase === 'over') return 'The year is over.';
  if (!mine && UI.cap) return UI.cap;
  var nx = PP.sideToAct(G), nxn = isHuman(nx) && humans().length <= 1 ? 'you' : G.pl[nx].name;
  if (!mine && UI.busy && UI.animSeat === UI.view) return (UI.animPw ? 'Your birds\u2019 powers fire, one by one.' : 'Your move is finishing.') + (nx !== UI.view ? ' Then ' + nxn + ' plays.' : '');
  if (!mine && isHuman(UI.animSeat == null ? nx : UI.animSeat) && humans().length <= 1) return 'Your turn is starting.';
  if (!mine) return UI.busy ? G.pl[UI.animSeat == null ? nx : UI.animSeat].name + ' is playing.' : 'Watch ' + G.pl[nx].name + '.';
  var Q = G.q;
  if (UI.pend) return 'Tap Play to place ' + B[G.pl[UI.view].hand[UI.pend.i]].n + '.';
  if (UI.gsDie != null) return 'Grub or seed?';
  if (!Q) return UI.sel != null ? 'Tap the marked space on your board.' : UI.pickBird ? 'Pick a bird below.' : 'Your turn: choose one action.';
  var n = Q.d && Q.d.n, bn = Q.d && B[Q.d.id] ? B[Q.d.id].n + ': ' : '', pk = bn && PP.power(Q.d.as || Q.d.id);
  switch (Q.h) {
    case 'die': return Q.d.src === 'share' ? 'Everyone takes 1 die: tap yours.' : 'Tap a food die in the feeder to take it (' + n + ' left).';
    case 'egg': return Q.d.nest ? bn + 'lay 1 egg on a ' + Q.d.nest + ' nest.' : 'Tap a bird to lay an egg (' + n + ' left).';
    case 'draw': return 'Tap a bird in the tray, or the deck, to take a card (' + n + ' left).';
    case 'bonus': return Q.d.kind === 'card' ? 'Trade: tap a hand card to discard it for 1 more food.' : Q.d.kind === 'food' ? 'Trade: pay 1 food for 1 more egg?' : 'Trade: tap a bird with an egg to pay it for 1 more card.';
    case 'pwTuck': return B[G.pl[UI.view].board[Q.d.h][Q.d.c].id].n + ': tuck a card?';
    case 'pwTrade': return B[G.pl[UI.view].board[Q.d.h][Q.d.c].id].n + (Q.d.k === 'eggFood' ? ': pay an egg for ' + Q.d.n + ' food?' : ': spend an egg?');
    case 'pwMay': return bn + (Q.d.k === 'payTuck' ? 'pay 1 ' + pk.x[0] + ' to tuck 2 cards?' : Q.d.k === 'fewest' ? 'use it? A rival has the fewest birds there too.' : Q.d.k === 'layAll' ? 'use it? Everyone lays 1 egg, you lay 2.' : 'use it? Everyone gets one too.');
    case 'pwStore': return bn + 'store the ' + Q.d.f + ' here for 1 point, or keep it?';
    case 'pwGive': return bn + 'swap which food?';
    case 'pwGain': return bn + 'take which food?' + (n > 1 ? ' (' + n + ' left)' : '');
    case 'pwStart': return bn + 'who takes a die first?';
    case 'pwPick': return bn + 'keep one card.';
    case 'pwMove': return bn + 'move to another habitat?';
    case 'pwCopy': return bn + 'use which power?';
    case 'toss': return 'Tap a hand card to discard it.';
    case 'play2': return 'Play a second bird in your ' + HABN[Q.d.hab] + '?';
    case 'bonusPick': return 'Keep one bonus card.';
  }
  return '';
}
function alwaysBtn(k) { return UI.mode === 'tutorial' || UI.mode === 'tutfree' ? '' : '<button type="button" class="btn alw" data-a="always" data-k="' + k + '">Always skip this kind</button>'; }
function mvBtn(m, label, cls) { return '<button type="button" class="btn ' + (cls || '') + '" data-a="mv" data-m="' + esc(JSON.stringify(m)) + '">' + label + '</button>'; }
function birdPick(m, id, more) { return '<button type="button" class="bonc" data-a="mv" data-m="' + esc(JSON.stringify(m)) + '"><b>' + esc(B[id].n) + '</b>' + (more ? more + '<br>' : '') + esc(cap1(shortPower(id).txt)) + '</button>'; }
// the confirm step: the bird's playInfo for the pending choice (in the 'play2' question only its habitat is open)
function pendInf() { var Q = G && G.q; return UI.pend && G ? PP.playInfo(G, UI.view, G.pl[UI.view].hand[UI.pend.i], UI.pend.h, Q && Q.h === 'play2' ? Q.d.hab : null) : null; }
// a new pending play: the first payment is preselected, the eggs start as the engine's default sources
function openPend(i, h) { var p = G.pl[UI.view], inf = PP.playInfo(G, UI.view, p.hand[i], h, G.q && G.q.h === 'play2' ? G.q.d.hab : null); UI.pend = { i: i, h: h, k: 0, eggs: inf && inf.eggs ? PP.eggSources(p, inf.eggs) || [] : [] }; }
// own birds that hold eggs, with how many of their eggs the choice takes
function eggBirds(p) {
  var list = UI.pend && UI.pend.eggs || [], out = [];
  p.board.forEach(function (row, h) { row.forEach(function (s, c) { if (s && s.eggs > 0) out.push({ h: h, c: c, s: s, name: B[s.id].n, taken: list.filter(function (x) { return x[0] === h && x[1] === c; }).length }); }); });
  return out.sort(function (a, b) { return b.s.eggs - a.s.eggs; });   // the fullest nests first: the preselected ones are in sight
}
function payBtn(pay, j, on) {
  var foods = PP.FOODS.filter(function (f) { return pay[f]; }), names = foods.map(function (f) { return pay[f] + ' ' + f; }).join(', ') || 'no food';
  return '<button type="button" class="pb" data-a="payset" data-k="' + j + '" aria-pressed="' + on + '" aria-label="Pay with ' + esc(names) + '">' + (foods.length ? foods.map(function (f) { return new Array(pay[f] + 1).join(foodIcon(f)); }).join('') : '<small>free</small>') + (on ? '<i class="ck" aria-hidden="true">&#10003;</i>' : '') + '</button>';
}
function eggBtn(b) {
  return '<button type="button" class="pb" data-a="payegg" data-h="' + b.h + '" data-c="' + b.c + '" aria-pressed="' + (b.taken > 0) + '" aria-label="' + esc(b.name + ', ' + b.s.eggs + (b.s.eggs === 1 ? ' egg' : ' eggs') + ', ' + b.taken + ' taken') + '">' +
    '<b>' + esc(b.name) + '</b>' + eggIcon() + '<b>' + (b.taken ? b.taken + ' of ' : '') + b.s.eggs + '</b>' + (b.taken ? '<i class="ck" aria-hidden="true">&#10003;</i>' : '') + '</button>';
}
function actsHTML() {
  var Q = G.q, p = G.pl[UI.view];
  if (UI.pend) {
    var inf = pendInf(); if (!inf) { UI.pend = null; return ''; }
    var k = UI.pend.k % inf.pays.length, pay = inf.pays[k], paid = PP.FOODS.filter(function (f) { return pay[f]; }).map(function (f) { return new Array(pay[f] + 1).join(foodIcon(f)); }).join('');
    var rows = '', paySum = function (x) { return PP.FOODS.reduce(function (n, f) { return n + (x[f] || 0); }, 0); }, least = paySum(inf.pays[0]), payAll = UI.pend.all;   // the cheapest ways first; paying more food to save a kind is one tap away
    if (inf.pays.length > 1) rows += '<div class="payrow"><span class="pl">Pay with</span><div class="pbs pscroll">' + inf.pays.map(function (x, j) { return payAll || paySum(x) === least || j === k ? payBtn(x, j, j === k) : ''; }).join('') + (payAll || inf.pays.every(function (x) { return paySum(x) === least; }) ? '' : '<button type="button" class="pb more" data-a="paymore">Pay with more food</button>') + '</div></div>';
    var eb = eggBirds(p);
    if (inf.eggs > 0 && eb.length > 1) rows += '<div class="payrow"><span class="pl">' + (inf.eggs === 1 ? 'Egg from' : inf.eggs + ' eggs from') + '</span><div class="pbs pscroll">' + eb.map(eggBtn).join('') + '</div></div>';
    return '<div class="cfhint">' + esc(promptText(true)) + '</div><button type="button" class="btn pri" data-a="playgo">Play: ' + (paid || 'free') + (inf.eggs ? ' + ' + inf.eggs + eggIcon() : '') + '</button>' +
      '<button type="button" class="btn" data-a="cancel">Cancel</button>' + rows;   // Play stays in sight, the choice of payment under it
  }
  if (UI.gsDie != null) return mvBtn({ t: 'die', i: UI.gsDie, f: 'grub' }, foodIcon('grub') + 'Grub') + mvBtn({ t: 'die', i: UI.gsDie, f: 'seed' }, foodIcon('seed') + 'Seed') + '<button type="button" class="btn" data-a="cancel">Back</button>';
  if (!Q) return '<button type="button" class="btn" data-a="cancel">Back</button>' + (UI.sel != null ? '<button type="button" class="btn" data-a="zoom" data-i="' + UI.sel + '">Read card</button>' : '');
  switch (Q.h) {
    case 'die': return PP.allSame(G) ? mvBtn({ t: 'reroll' }, 'Reroll the feeder') : '';
    case 'egg': return Q.d.n >= 2 ? '<button type="button" class="btn eggall" data-a="eggall">' + eggIcon() + 'Lay all ' + Q.d.n + ' on the best birds</button>' : '';
    case 'bonus': return (Q.d.kind === 'food' ? PP.FOODS.filter(function (f) { return p.food[f]; }).map(function (f) { return mvBtn({ t: 'bonus', yes: true, f: f }, 'Pay ' + foodIcon(f)); }).join('') : '') + mvBtn({ t: 'bonus', yes: false }, 'No thanks') + alwaysBtn('bonus-' + Q.d.kind);
    case 'pwMay': return mvBtn({ t: 'use' }, 'Use it', 'pri') + mvBtn({ t: 'skip' }, 'Skip');
    case 'pwTuck': case 'pwTrade': return mvBtn({ t: 'skip' }, 'Skip') + alwaysBtn(Q.h);
    case 'play2': return mvBtn({ t: 'skip' }, 'Skip');
    case 'pwStore': return mvBtn({ t: 'store' }, 'Store it: 1 point', 'pri') + mvBtn({ t: 'keepf' }, 'Keep ' + foodIcon(Q.d.f) + ' to spend');
    case 'pwGive': return PP.FOODS.filter(function (f) { return p.food[f]; }).map(function (f) { return mvBtn({ t: 'give', f: f }, 'Give ' + foodIcon(f) + f); }).join('') + mvBtn({ t: 'skip' }, 'Skip');
    case 'pwGain': return Q.d.opts.map(function (f) { return mvBtn({ t: 'gain', f: f }, foodIcon(f) + cap1(f)); }).join('');
    case 'pwStart': return PP.validMoves(G, UI.view).filter(function (m) { return m.t === 'start'; }).map(function (m) { return mvBtn(m, m.s === UI.view ? 'Me first' : esc(G.pl[m.s].name) + ' first'); }).join('') + mvBtn({ t: 'skip' }, 'Skip');
    case 'pwMove': return Q.d.opts.map(function (h) { return mvBtn({ t: 'move', h: h }, 'Move to ' + HABN[h]); }).join('') + mvBtn({ t: 'skip' }, 'Stay');
    case 'pwPick': return Q.d.opts.map(function (id, i) { return birdPick({ t: 'pick', i: i }, id, B[id].p + (B[id].p === 1 ? ' point' : ' points') + ' \u00b7 ' + B[id].h.split('').map(function (x) { return HABW[x]; }).join(', ') + '<br>' + (B[id].c.length ? costItems(B[id]) : 'Free')); }).join('');
    case 'pwCopy': return Q.d.opts.map(function (o, i) { return birdPick({ t: 'copy', i: i }, o.id, ''); }).join('') + mvBtn({ t: 'skip' }, 'Skip');
    case 'bonusPick': return Q.d.opts.map(function (id, i) { var bc = PP.BON[id]; return '<button type="button" class="bonc" data-a="mv" data-m="' + esc(JSON.stringify({ t: 'pickb', i: i })) + '"><b>' + esc(bc.n) + '</b>' + esc(bc.txt) + '<br>' + bonusTiers(bc) + '</button>'; }).join('');
  }
  return '';
}
// bonus-card progress in plain words: "3 of 4 small birds: 3 pts now, 7 pts at 6"
function bonusLine(p, id) {
  var bc = PP.BON[id], sc = PP.bonusScore(p, id), what = bc.txt.charAt(0).toLowerCase() + bc.txt.slice(1);
  if (typeof bc.sc === 'string') return sc.n + ' counted \u00b7 ' + sc.pts + ' pts now (' + bc.sc + ' each)';
  var nx = null; bc.sc.forEach(function (t) { if (!nx && sc.n < t[0]) nx = t; });
  return sc.n + (nx ? ' of ' + nx[0] : '') + ' counted \u00b7 ' + sc.pts + ' pts now' + (nx ? ', ' + nx[1] + ' pts at ' + nx[0] : ', top tier');
}
function bonusChip(p) { return '&#9733; <span class="bcs">Bonus </span>' + p.bonus.map(function (id) { var bc = PP.BON[id], sc = PP.bonusScore(p, id); return '<span class="bcn">' + esc(bc.n) + ' </span>' + sc.n + (typeof bc.sc === 'string' ? '' : '/' + (bc.sc.filter(function (t) { return sc.n < t[0]; })[0] || bc.sc[bc.sc.length - 1])[0]) + '<span class="bcp"> \u00b7 ' + sc.pts + ' pts</span>'; }).join(' \u00b7 '); }
// would this bird (card id, in hand or tray) move one of my bonus cards forward?
function bonusAdv(p, bid) { var out = null; p.bonus.forEach(function (id) { if (!out && PP.bonusHit(id, B[bid], null)) out = PP.BON[id].n; }); return out; }
function bonusTiers(bc) { return typeof bc.sc === 'string' ? bc.sc + ' point' + (bc.sc === '1' ? '' : 's') + ' each' : bc.sc.map(function (t) { return t[0] + '+: ' + t[1] + ' pts'; }).join(', '); }
// glowing legal targets (only while the shown seat decides)
// legal targets carry data-legal (no glow: they stay bright while the rest dims); the single suggested one glows (glowOne)
function glow() {
  $$('.glow').forEach(function (e) { e.classList.remove('glow'); }); $$('[data-legal]').forEach(function (e) { e.removeAttribute('data-legal'); });
  document.body.classList.toggle('focus', !!(UI.mode !== 'tutfree' && myTurn() && G && (G.q || UI.sel != null) && !UI.pend && UI.gsDie == null));
  if (!myTurn()) return;
  var Q = G.q, p = G.pl[UI.view], add = function (sel) { $$(sel).forEach(function (e) { e.setAttribute('data-legal', ''); }); };
  if (UI.pend || UI.gsDie != null) return;
  if (!Q) {
    if (UI.sel != null) { var id = p.hand[UI.sel]; [0, 1, 2].forEach(function (h) { if (PP.playInfo(G, UI.view, id, h)) add('.row[data-h="' + h + '"] .slot.next'); }); return; }
    if (!UI.pickBird) { add('.ract'); add('.a4:not([aria-disabled])'); return; }   // choosing an action: the four actions (and the rows) glow; the hand glows once you pick Play a bird
    PP.playable(G, UI.view).forEach(function (x) { add('#hand .bc[data-i="' + x.i + '"]'); });
    return;
  }
  var mv = PP.validMoves(G, UI.view);
  mv.forEach(function (m) {
    if (m.t === 'die') add('.die[data-i="' + m.i + '"]');
    if (m.t === 'egg' || m.t === 'trade' || (m.t === 'bonus' && m.h != null)) add('.bc[data-a="bird"][data-h="' + m.h + '"][data-c="' + m.c + '"]');
    if (m.t === 'tray') add('.bc[data-a="tray"][data-i="' + m.i + '"]');
    if (m.t === 'deck') add('#deckb');
    if (m.t === 'tuck' || m.t === 'toss' || (m.t === 'bonus' && m.i != null)) add('#hand .bc[data-i="' + m.i + '"]');
    if (m.t === 'play') { if (UI.sel === m.i) add('.row[data-h="' + m.h + '"] .slot.next'); else if (UI.sel == null) add('#hand .bc[data-i="' + m.i + '"]'); }
  });
}
// one helper at a time: with hints on (never in the guided game, where Ottilie points), only the Best target glows
function glowOne() {
  if (!G || !myTurn() || !bestOn() || UI.pend) return;
  var el = document.body.classList.contains('idle4') && !UI.pickBird ? $('.a4.best') : ($('.bestt') || $('#hand .bc.bestc'));
  if (el) el.classList.add('glow');
}
// F6: with Best off, the one tap the game is waiting for glows like the tutorial target (Play button / playable birds / the marked space)
function glowNeed() {
  $$('.need').forEach(function (e) { e.classList.remove('need'); });
  if (!G || !myTurn() || bestOn() || UI.mode === 'tutorial' || UI.mode === 'tutfree' || G.q) return;
  var els = UI.pend ? [$('[data-a="playgo"]')] : UI.sel != null ? $$('.slot.next[data-legal]') : UI.pickBird ? $$('#hand .bc[data-legal]') : [];
  els = els.filter(Boolean); els.forEach(function (e) { e.classList.add('need'); });
  if (els[0] && (UI.pickBird || UI.pend)) { try { els[0].scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { } }
}
function rowMin() { return window.innerHeight <= 600 ? 44 : 52; }   // a habitat row never gets shorter than this on a phone (birds, egg chips and 44 px taps stay readable)
function fitDock() {   // phones: the panel gets only the height the board leaves after 3 full rows; the panel scrolls instead of the rows shrinking
  var m = $('#mat'), de = document.documentElement; if (!m) return;
  if (window.innerWidth >= 1000 || window.innerWidth > window.innerHeight) { de.style.removeProperty('--gx-sheet-h'); return; }
  var top = m.getBoundingClientRect().top + (window.scrollY || 0), room = Math.floor(window.innerHeight - top - 3 * rowMin() - 14);
  var H = window.innerHeight, guided = UI.mode === 'tutfree' || UI.mode === 'tutorial', def = guided ? (H > 700 ? .57 * H - 144 : H > 600 ? .45 * H : 200) : H > 600 ? Math.max(202, .28 * H) : 190;   // one height for the whole game: the board never jumps between steps
  de.style.setProperty('--gx-sheet-h', Math.floor(Math.max(144, Math.min(room, def))) + 'px');
}
window.addEventListener('resize', function () { try { handPlace(); fitMat(); } catch (e) { } });
function fitMat() {   // slots keep a card-like shape: width from the row height, never wider than the screen allows
  var m = $('#mat'); if (!m) return;
  var fr = $('#foodrow'), land = window.innerWidth < 1000 && window.innerWidth > window.innerHeight, hostF = land ? $('#dockbody') : $('#bd'); if (fr && fr.parentNode !== hostF) hostF.insertBefore(fr, land ? $('#rate') : m);   // landscape phones have no height for the strip above the mat
  fitDock(); if (!m.clientHeight) return;
  var rh = parseFloat(getComputedStyle(m).getPropertyValue('--rh')) || 64, rowH = (m.clientHeight - 16) / 3, w = (m.clientWidth - rh - 30) / 5;
  m.classList.toggle('low', rowH < 72);   // short rows drop the picture mark and keep the words
  m.style.setProperty('--sw', Math.max(44, Math.floor(Math.min(w, Math.max(64, rowH * .95)))) + 'px');
}
// big card view (tap to inspect): the same readable card, larger, plus nest and egg facts
function showCard(id, st, extra) { hideHelp();
  var b = B[id], el = $('#pop');
  var facts = '<div class="facts"><span>' + nestIcon(b.nest) + (b.nest === 'none' ? ' No nest of its own: holds no eggs' : ' Nest holds ' + b.e + (b.e === 1 ? ' egg' : ' eggs')) + '</span>' + (st ? '<span>' + (st.eggs || 0) + ' egg' + (st.eggs === 1 ? '' : 's') + ' on it' + (st.cache ? ' · ' + st.cache + ' stored food' : '') + (st.tuck ? ' · ' + st.tuck + ' tucked' : '') + '</span>' : '') + '</div>';
  el.innerHTML = '<div class="card" role="dialog" aria-label="' + esc(b.n) + '">' + bigCardHTML(id, '', facts, 'insp') +
    '<div class="acts">' + (extra || '') + '<button type="button" class="btn pri" data-a="popx">Close</button></div></div>';
  el.hidden = false;
}
