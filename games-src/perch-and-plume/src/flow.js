// ===================== part 2: input, moves, the animated power chain, computer turns, hot-seat, save =====================
var SAVE_KEY = 'pp-save';
function tutGate(a) { return typeof tutAct === 'function' ? tutAct(a) : true; }
document.addEventListener('click', function (e) { var f = e.target.closest && e.target.closest('#foodrow'); if (f && G && !e.target.closest('[data-a]')) toast('Food pays for birds: each bird card shows what it costs.', 0, 1); });   // the food readout answers a tap too
try { document.body.onclick = function () { }; } catch (e) { }   // iOS Safari sends no click to a plain div (board slot, die) when the only handler is delegated on document: a glowing slot was a dead tap on iPhone
document.addEventListener('click', function (e) {   // a tap ends the step on screen and shows the next one; "Skip to my turn" plays the rest fast
  if (!UI.wake || (e.target.closest && e.target.closest('.gx-bar,.gx-drawer,#pop'))) return;
  var rvTap = !!UI.rvWait;   // read before wake() clears it
  if (e.target.closest && e.target.closest('[data-a="skiprv"]')) UI.speed = 25;
  UI.wake();
  if (rvTap) e.stopImmediatePropagation();   // the rival recap's tap only goes on: it does nothing else
}, true);
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-a]'); if (!t) return;
  var a = t.dataset.a, s = +t.dataset.s, h = +t.dataset.h, c = +t.dataset.c, i = +t.dataset.i;
  if (a === 'popx') { $('#pop').hidden = true; return; }
  if (a === 'opp') { openOpp(s); return; }
  if (a === 'oppb') { var ob = t.dataset.id ? null : G && G.pl[s].board[h][c]; if (ob || t.dataset.id) showCard(t.dataset.id || ob.id, ob); return; }
  if (a === 'skiprv') return;
  if (a === 'fd') { toast(cap1(t.dataset.f) + ' food: ' + G.pl[matSeat()].food[t.dataset.f] + ' in supply. Food pays for birds.', 3500, 1); return; }
  if (a === 'cub') { toast('Action cubes: each turn uses one. When everyone has none left, the round ends.', 4500, 1); return; }
  if (!G) return;
  var mine = myTurn(), Q = G.q, p = G.pl[UI.view];
  // F2: a finger tap that lands within 250 ms of the prompt changing is dropped, so a double tap never falls into the next question
  // (only a REPEAT tap near the previous one is dropped; a tap on another thing always counts, so no glowing target is ever dead)
  var tx = e.clientX, ty = e.clientY, lt = UI.lastTap || { t: 0, x: -999, y: -999 }; UI.lastTap = { t: Date.now(), x: tx, y: ty };
  if (e.isTrusted && Date.now() - (UI.qT || 0) < 250 && Date.now() - lt.t < 350 && Math.abs(tx - lt.x) < 36 && Math.abs(ty - lt.y) < 36 && /^(die|tray|deck|bird|hand|slot|ract|a4|mv|playgo|eggall)$/.test(a) && !t.closest('#pop')) return;
  // your choice is pending but your birds are still animating: keep the tap and apply it the moment they finish (never a dead tap)
  if (!mine && UI.busy && (Q || /^(ract|slot|playgo|a4|hand)$/.test(a) || (a === 'bird' && t.hasAttribute('data-legal'))) && G.phase !== 'over' && !UI.passing && PP.sideToAct(G) === UI.view && isHuman(UI.view) && /^(die|tray|deck|bird|hand|mv|ract|slot|playgo|a4|eggall)$/.test(a) && !t.closest('#pop')) {
    var qkf = function () { return [G.turn, PP.sideToAct(G), G.q && G.q.h, UI.sel, !!UI.pend].join('|'); }, qk0 = qkf(), sel = '[data-a="' + a + '"]' + ['i', 'h', 'c', 'm', 'k'].map(function (k) { return t.dataset[k] != null ? '[data-' + k + '="' + String(t.dataset[k]).replace(/["\\]/g, '\\$&') + '"]' : ''; }).join(''), n = 0;
    t.classList.remove('tutpulse'); void t.offsetWidth; t.classList.add('tutpulse');
    (function later() { if (UI.busy && n++ < 60) { setTimeout(later, 80); return; } var x = myTurn() && qkf() === qk0 && document.querySelector(sel); if (x && (!/^(bird|die|tray|hand|slot)$/.test(a) || x.hasAttribute('data-legal'))) x.click(); })();
    return;
  }
  if (e.isTrusted && Date.now() - (UI.rvGone || 0) < 400 && /^(die|deck|tray|bird|hand|ract|a4)$/.test(a)) return;   // F2: the tap meant for the rival summary's button, which just closed
  // F2: while a question waits, the feeder, deck and tray never open tips or the big card: a shake says "answer the question"
  if (mine && Q && ((a === 'tray' && Q.h !== 'draw') || (a === 'deck' && Q.h !== 'draw') || (a === 'die' && Q.h !== 'die'))) { nope(t, qWhy(Q)); return; }
  sfx('tap');
  if (a === 'zoom') { showCard(p.hand[i]); return; }
  if (a === 'die' && !(mine && Q && Q.h === 'die')) { toast('Feeder: ' + (G.feeder[i] === 'gs' ? 'grub or seed' : G.feeder[i]) + ' die. Get food takes dice from here.', 0, 1); return; }
  if (a === 'deck' && !(mine && Q && Q.h === 'draw')) { toast('Deck: ' + G.deck.length + ' birds. Draw birds takes from here or the tray.', 0, 1); return; }
  if (a === 'tray' && G.tray[i] && !(mine && Q && Q.h === 'draw')) { showCard(G.tray[i]); return; }
  if (!mine) {   // not deciding: taps just show the card
    if (a === 'bird') { var ms = matPl(matSeat()).board[h][c]; if (ms) showCard(ms.id, ms); }
    else if (a === 'hand') showCard(p.hand[i]);
    else if (a === 'tray' && G.tray[i]) showCard(G.tray[i]);
    return;
  }
  if (a === 'always') { var ak = t.getAttribute('data-k'); skipKind(ak, true); toast('Okay: this kind is skipped from now on. Turn it back on in Menu: "Ask me about optional powers".', 3600, 1); var Qa = G.q; if (Qa && myTurn()) apply(Qa.h === 'bonus' ? { t: 'bonus', yes: false } : { t: 'skip' }, UI.view); return; }
  if (a === 'cancel') { if (!tutGate({ type: 'tap', what: 'cancel' })) return; UI.sel = null; UI.pend = null; UI.gsDie = null; UI.pickBird = false; render(); return; }
  if (a === 'mv') { var m = JSON.parse(t.dataset.m); if (!tutGate(Object.assign({ type: 'tap', what: 'mv' }, m))) return; UI.gsDie = null; human(m); return; }
  if (a === 'playgo') { if (!tutGate({ type: 'tap', what: 'playgo' })) return; var inf = pendInf(); if (!inf) { UI.pend = null; render(); return; } var mv = { t: 'play', i: UI.pend.i, id: p.hand[UI.pend.i], h: UI.pend.h, pay: inf.pays[UI.pend.k % inf.pays.length] }; if (inf.eggs > 0) mv.eggs = UI.pend.eggs.map(function (x) { return x.slice(); }); UI.pend = null; UI.sel = null; human(mv); return; }
  if (a === 'paymore') { if (UI.pend) { UI.pend.all = true; render(); } return; }
  if (a === 'payset') { if (UI.pend && pendInf()) { UI.pend.k = +t.dataset.k; render(); } return; }
  if (a === 'payegg') { if (UI.pend) { payEgg(t, h, c); render(); } return; }
  if (a === 'eggall') { if (!(Q && Q.h === 'egg')) return; if (!tutGate({ type: 'tap', what: 'eggall' })) return; UI.eggAll = true; var me1 = eggPick(); if (me1) human(me1); return; }
  if (UI.pend && a === 'bird' && pendInf() && pendInf().eggs > 0) { payEgg(t, h, c); render(); return; }   // while the payment is chosen, your own birds are the egg sources
  if (!Q) {
    if (a === 'ract') { if (UI.sel != null) { UI.sel = null; } if (!tutGate({ type: 'tap', what: 'ract', h: h })) return; human({ t: 'act', a: ['food', 'eggs', 'cards'][h] }); return; }
    if (a === 'hand') {
      if (!PP.playable(G, UI.view).some(function (x) { return x.i === i; })) { showCard(p.hand[i], null, ''); toast(whyCant(p.hand[i])); return; }
      if (!tutGate({ type: 'tap', what: 'hand', i: i, id: p.hand[i] })) return;
      UI.sel = UI.sel === i ? null : i; render(); return;
    }
    if (a === 'slot' && UI.sel == null) { toast(slotTip(h, c), 5000, 1); return; }
    if (a === 'slot' && UI.sel != null) { if (!PP.playInfo(G, UI.view, p.hand[UI.sel], h)) { nope(t, slotWhy(p.hand[UI.sel], h)); return; } if (!tutGate({ type: 'tap', what: 'slot', h: h })) return; openPend(UI.sel, h); render(); return; }
    if (a === 'bird') { if (UI.sel != null) nope(t, 'Tap a marked space'); else showCard(p.board[h][c].id, p.board[h][c]); return; }
    if (a === 'tray' && G.tray[i]) { if (UI.sel != null) nope(t, 'Tap a marked space'); else showCard(G.tray[i]); return; }
    return;
  }
  var legal = PP.validMoves(G, UI.view), pick = function (f) { return legal.find(f); };
  var m2 = null;
  switch (Q.h) {
    case 'die': if (a === 'die') { var d = G.feeder[i]; if (d === 'gs') { if (!tutGate({ type: 'tap', what: 'die', i: i, f: 'gs' })) return; UI.gsDie = i; render(); return; } m2 = pick(function (m) { return m.t === 'die' && m.i === i; }); } break;
    case 'egg': if (a === 'bird') m2 = pick(function (m) { return m.t === 'egg' && m.h === h && m.c === c; }); break;
    case 'draw': if (a === 'tray') m2 = pick(function (m) { return m.t === 'tray' && m.i === i; }); if (t.id === 'deckb') m2 = pick(function (m) { return m.t === 'deck'; }); break;
    case 'bonus': if (a === 'hand') m2 = pick(function (m) { return m.yes && m.i === i; }); if (a === 'bird') m2 = pick(function (m) { return m.yes && m.h === h && m.c === c; }); break;
    case 'pwTuck': if (a === 'hand') m2 = pick(function (m) { return m.t === 'tuck' && m.i === i; }); break;
    case 'toss': if (a === 'hand') m2 = pick(function (m) { return m.t === 'toss' && m.i === i; }); break;
    case 'pwTrade': if (a === 'bird') m2 = pick(function (m) { return m.t === 'trade' && m.h === h && m.c === c; }); break;
    case 'play2':
      if (a === 'hand' && legal.some(function (m) { return m.t === 'play' && m.i === i; })) { UI.sel = UI.sel === i ? null : i; render(); return; }
      if (a === 'slot' && UI.sel != null && legal.some(function (m) { return m.t === 'play' && m.i === UI.sel && m.h === h; })) { openPend(UI.sel, h); render(); return; }
      break;
  }
  if (!m2) { if (/^(bird|tray|hand|die|slot)$/.test(a)) nope(t, a === 'bird' && Q.h === 'egg' ? eggWhy(h, c) : qWhy(Q)); return; }
  if (!tutGate(Object.assign({ type: 'tap', what: a }, m2))) return;
  human(m2);
});
$('#deckb').dataset.a = 'deck';
(function () { var pp = $('#pop'); new MutationObserver(function () { if (!pp.hidden) pp._t = Date.now(); }).observe(pp, { attributes: true, attributeFilter: ['hidden'] }); })();
$('#pop').addEventListener('click', function (e) { if (Date.now() - (e.currentTarget._t || 0) < 450) return; if (!e.target.closest('.acts button')) e.currentTarget.hidden = true; });   // tap anywhere on the big card to close it (not a tap that began before it opened)   // tap anywhere on the big card to close it
function whyCant(id) {
  var b = B[id], p = G.pl[UI.view];
  var room = [0, 1, 2].filter(function (h) { return b.h.indexOf(HABC[h]) >= 0 && p.board[h].length < 5; });
  if (!room.length) return 'No room in its habitat.';
  if (!room.some(function (h) { return PP.eggsOn(p) >= PP.EGGCOST[p.board[h].length]; })) return 'Not enough eggs.';
  return 'Not enough food.';
}
// ---------------- F2: tap safety, egg shortcuts
// the question being asked right now (its kind, whose, and the chosen bird): a change starts the 250 ms tap guard (render())
function qKey() { if (!G) return ''; var Q = G.q; return [PP.sideToAct(G), myTurn() ? 1 : 0, Q ? Q.h : '-', UI.sel, UI.pend ? 1 : 0, UI.pickBird ? 1 : 0, UI.gsDie].join('|'); }
function nope(el, word) {   // a short sideways shake and one word where you tapped
  if (!el) return; sfx('tap'); el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); setTimeout(function () { el.classList.remove('nope'); }, 420);
  var r = el.getBoundingClientRect(), d = document.createElement('div'); d.className = 'nopefx'; d.textContent = word; d.setAttribute('data-volatile', ''); d.setAttribute('role', 'status');
  d.style.left = Math.min(window.innerWidth - 70, Math.max(70, r.left + r.width / 2)) + 'px'; d.style.top = Math.max(56, r.top + 4) + 'px'; document.body.appendChild(d); setTimeout(function () { dropEl(d); }, 1000);
}
// why this bird cannot go in this row: the same checks as PP.playInfo, in the same order
function slotWhy(id, h) {
  var p = G.pl[UI.view], b = B[id], n = p.board[h].length;
  if (b.h.indexOf('FGW'[h]) < 0) return 'Lives in the ' + b.h.split('').map(function (x) { return HABW[x].toLowerCase(); }).join(' or ');
  if (n >= 5) return 'That row is full';
  var ec = PP.slotCost(n); if (PP.eggsOn(p) < ec) return 'Needs ' + ec + (ec === 1 ? ' egg' : ' eggs') + ' on your birds';
  return 'Not enough food for this bird';
}
// the reason a refused tap gives, by the question that is open now
function qWhy(Q) { var w = { die: 'Take a food die first', egg: 'Lay the egg on a lit bird', draw: 'Take a bird first', pwTuck: 'Tap a hand card', toss: 'Tap a hand card', pwTrade: 'Tap a bird with an egg' }; return w[Q.h] || 'Answer the question first'; }
// one egg from your bird (h,c) for the pending play: the list keeps inf.eggs choices, the oldest one drops
function payEgg(t, h, c) {
  var inf = pendInf(); if (!inf) return; var s = G.pl[UI.view].board[h] && G.pl[UI.view].board[h][c], n = UI.pend.eggs.filter(function (x) { return x[0] === h && x[1] === c; }).length;
  if (!s || s.eggs <= n) { nope(t, 'No more eggs there'); return; }
  UI.pend.eggs.push([h, c]); while (UI.pend.eggs.length > inf.eggs) UI.pend.eggs.shift();
}
function eggWhy(h, c) { var st = G.pl[UI.view].board[h] && G.pl[UI.view].board[h][c]; if (!st) return 'Lay the egg on a lit bird'; return st.eggs >= B[st.id].e ? 'Nest full' : 'Lay the egg on a lit bird'; }
// "Lay all on best": the next egg goes where Best would put it (the hint; with hints off the same quick choice the computer makes)
function eggPick() {
  if (!G || !G.q || G.q.h !== 'egg' || PP.sideToAct(G) !== UI.view) return null;
  var legal = PP.validMoves(G, UI.view).filter(function (m) { return m.t === 'egg'; }); if (!legal.length) return null;
  var m = null; try { m = PPAI.sub(G, UI.view, 'normal'); } catch (e) { }
  return m && m.t === 'egg' && legal.some(function (x) { return x.h === m.h && x.c === m.c; }) ? m : legal[0];
}
function human(m) {
  var s = UI.view, Q = G.q;
  try { if (window.GX && GX.undo && GX.undo.snap) { } } catch (e) { }
  try { rateChoice(m); } catch (e) { }
  if (m.t !== 'egg') UI.eggAll = false;
  apply(m, s);
}
function slotTip(h, c) {   // what an empty space means, in words
  var eg = PP.EGGCOST[c], y = PP.YIELD[h][c], w = ['food', y === 1 ? 'egg' : 'eggs', y === 1 ? 'card' : 'cards'][h];
  return cap1(HABN[h]) + ' space ' + (c + 1) + '. A bird here costs ' + (eg ? eg + (eg === 1 ? ' egg' : ' eggs') : 'no eggs') + '. While it is your next space, the row gives ' + y + ' ' + w + (PP.BONUSSP[c] ? ' and one trade' : '') + '.';
}
function apply(m, s) {
  var pre = UI.fast ? null : { board: PP.clone(G.pl.map(function (p) { return p.board; })), feeder: G.feeder.slice(), tray: G.tray.slice(), food: PP.clone(G.pl.map(function (p) { return p.food; })) };
  if (!isHuman(s) && UI.rv.seat !== s) UI.rv = { seat: s, lines: [], s0: PP.scoreOf(G, s).total };   // F2: a rival's turn starts: collect its steps for the summary
  var r = PP.performMove(G, m, s);
  if (!r.ok) { toast('Not allowed: ' + r.err, 0, 1); render(); return false; }
  var fx = G.fx.slice(); G.fx = [];
  if (isHuman(s)) UI.lastHuman = s;
  UI.lastMover = s;   // who made the last step: a rival's turn that follows your own move waits a moment on your mat
  UI.pre = G.phase === 'play' || fx.length ? pre : null; UI.cap = null; if (!UI.fast && !isHuman(s) && humans().length) UI.show = s;
  save(); UI.busy = true; render();
  UI.animSeat = s; UI.animPw = fx.some(function (e) { return e.k === 'pw' && e.seat === s; }); $('#prompt').textContent = promptText(false);
  playFx(fx, s).then(function () {
    UI.animSeat = null; UI.pre = null; try { rateEnd(); } catch (e) { }
    if (!isHuman(s) && humans().length && (G.phase === 'over' || PP.sideToAct(G) !== s)) { rvSummary(s, function () { UI.show = null; UI.busy = false; render(); pump(); }); return; }
    UI.busy = false; render(); pump();
  });
  return true;
}
// ---------------- the fx queue: each brown power fires bird by bird, right to left
function wait(ms) {
  return new Promise(function (r) {
    var t = 0, fin = function () { clearTimeout(t); if (UI.wake === fin) UI.wake = null; r(); };
    t = setTimeout(fin, ms); UI.timers.push(t); UI.wake = fin;
  });
}
function slotEl(seat, h, c) { return seat === matSeat() ? $('.bc[data-a="bird"][data-h="' + h + '"][data-c="' + c + '"]') : $('.opp[data-s="' + seat + '"]'); }
function popAt(el, txt) {
  if (!el || !txt || UI.fast) return; if (txt.charAt(0) !== '+') { popMiss(el, txt); return; }   // gains only: the instruction bar says the rest
  var r = el.getBoundingClientRect(), d = document.createElement('div'); d.className = 'popfx'; d.textContent = txt; d.setAttribute('data-volatile', '');
  d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = Math.max(60, r.top + 6) + 'px'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, Math.max(300, aMs(900)));
}
// a token (food icon, egg) flies from where it came from to where it lands: the action's beat
function flyFx(from, to, html) {
  if (!from || !to || UI.fast || !document.body.animate) return;
  var a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); if (!a.width || !b.width) return;
  var d = document.createElement('div'); d.className = 'flyfx'; d.innerHTML = html; d.setAttribute('data-volatile', ''); d.setAttribute('aria-hidden', 'true');
  d.style.left = (a.left + a.width / 2 - 16) + 'px'; d.style.top = (a.top + a.height / 2 - 16) + 'px'; document.body.appendChild(d);
  var dx = b.left + Math.min(b.width / 2, 60) - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  var an = d.animate([{ transform: 'translate(0,0) scale(1.35)', opacity: 1 }, { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - 40) + 'px) scale(1.15)', opacity: 1, offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.8)', opacity: .9 }], { duration: Math.max(260, aMs(700)), easing: 'cubic-bezier(.3,.6,.4,1)' });
  an.onfinish = function () { dropEl(d); to.classList.remove('bump'); void to.offsetWidth; to.classList.add('bump'); };
}
// one step at a time: say it in the instruction bar, light up where it comes from and where it lands, move the piece, then change the table
function showStep(e) {   // the change this step made, copied from the real state onto the table being shown
  if (!UI.pre) return;
  var now = G.pl[e.seat].board, was = UI.pre.board[e.seat], s = now[e.h][e.c]; if (s) was[e.h][e.c] = PP.clone(s);
  if (e.k === 'play') was.forEach(function (r, h) { r.forEach(function (x, c) { if (x && now[h][c]) x.eggs = Math.min(x.eggs, now[h][c].eggs); }); });   // eggs paid leave the nests
  if (e.egg > 1 || e.moved) UI.pre.board[e.seat] = PP.clone(now);
  UI.pre.food[e.seat] = PP.clone(G.pl[e.seat].food); drawMat(); stepFace(e);
}
function lit(el) { if (el) { el.classList.remove('firing'); void el.offsetWidth; el.classList.add('firing'); } return el; }
function showMatOf(seat) { if (UI.fast || !UI.pre) return; UI.show = seat === UI.view ? null : seat; drawMat(); }
function playFx(list, actor) {
  var chain = Promise.resolve(), view = UI.view;
  list.forEach(function (e) {
    chain = chain.then(function () {
      try { lessonFx(e, e.seat === view); } catch (er) { }
      if (UI.fast) return;
      $$('.firing').forEach(function (x) { x.classList.remove('firing'); });   // one step, one thing lit
      var mine = e.seat === view, who = e.seat != null ? (mine ? 'You' : G.pl[e.seat].name) : '';
      try { coachFx(e, mine); } catch (er) { }
      if (e.seat != null && matSeat() !== e.seat) showMatOf(e.seat);
      switch (e.k) {
        case 'action': {
          sfx('act'); var b = lit($('.ract[data-h="' + e.h + '"]'));
          if (mine) return wait(aMs(350));
          caption(who + ' uses the ' + HABN[e.h] + ': ' + (e.h === 0 ? 'take ' + e.n + ' food' : e.h === 1 ? 'lay ' + e.n + (e.n === 1 ? ' egg' : ' eggs') : 'draw ' + e.n + (e.n === 1 ? ' bird' : ' birds')) + '.');
          return wait(aMs(STEP));
        }
        case 'chainStart': {
          if (e.n < 1) return;
          caption((mine ? 'Your' : who + "'s") + ' ' + HABN[e.h] + (e.n === 1 ? ' bird uses its power.' : ' birds use their powers, right to left.'));
          $$('#mat .row[data-h="' + e.h + '"] .bc').forEach(lit);
          return wait(aMs(STEP));
        }
        case 'pw': {
          showStep(e); var el = lit(slotEl(e.seat, e.h, e.c)); e.txt = e.txt.replace('cached', 'stored');
          sfx(e.pink ? 'pink' : 'chirp');
          popAt(el, e.txt);
          caption((mine ? 'Your ' : who + "'s ") + B[e.id].n + (e.pink ? ' (between turns)' : '') + ': ' + e.txt + '.');
          return wait(aMs(STEP));
        }
        case 'pwAsk': { lit(slotEl(e.seat, e.h, e.c)); return mine ? wait(aMs(300)) : null; }
        case 'play': {
          sfx('play'); var pts = B[e.id].p + (B[e.id].p === 1 ? ' point' : ' points'), paid = e.paid;   // eggs paid are points lost: say so
          var land = function () { showStep(e); var s2 = slotEl(e.seat, e.h, e.c); if (s2) s2.classList.add('landed'); popAt(s2, '+' + pts); return wait(aMs(mine ? 900 : STEP)); };
          caption(who + (mine ? ' play ' : ' plays ') + B[e.id].n + ' in the ' + HABN[e.h] + ': +' + pts + (paid > 0 ? ', and pay' + (mine ? ' ' : 's ') + paid + (paid === 1 ? ' egg' : ' eggs') + ' (\u2212' + paid + ')' : '') + '.');
          return mine ? land() : reveal(e.id).then(land);
        }
        case 'food': {
          var die = e.die != null ? lit($('.die[data-i="' + e.die + '"]')) : null, to = $('#foodrow');
          if (!mine && !die) return;   // food from a bird's power: the power's own step already said it
          if (!mine) caption(who + ' takes 1 ' + e.f + ' from the birdfeeder.');
          return wait(die && !mine ? aMs(500) : 0).then(function () {
            flyFx(die || $('#feeder'), to, foodIcon(e.f)); if (mine) popAt(to, '+' + (e.n || 1) + ' ' + e.f);
            if (die) die.classList.add('taken');
            return wait(aMs(mine ? 750 : 900));
          }).then(function () { if (die && UI.pre) { UI.pre.feeder.splice(e.die, 1); UI.pre.food[e.seat] = PP.clone(G.pl[e.seat].food); renderMid(); drawMat(); } });
        }
        case 'card': {
          if (e.from === 'fan') { caption(who + (mine ? ' take ' : ' takes ') + B[e.id].n + '.'); return wait(aMs(mine ? 750 : STEP)); }
          var id = e.from === 'tray' && UI.pre ? UI.pre.tray[e.i] : null, src = id ? lit($('.bc[data-a="tray"][data-i="' + e.i + '"]')) : lit($('#deckb'));
          sfx('act'); caption(who + (mine ? ' take ' : ' takes ') + (id ? B[id].n + ' from the tray.' : '1 bird from the deck.'));
          return wait(mine ? 0 : aMs(500)).then(function () {
            flyFx(src, mine ? $('#hand') : $('.opp[data-s="' + e.seat + '"]'), '<i class="cardback"></i>'); if (src && id) src.classList.add('taken');
            return wait(aMs(mine ? 750 : 900));
          }).then(function () { if (id && UI.pre) { UI.pre.tray[e.i] = null; renderMid(); } });
        }
        case 'egg': {
          var nest = slotEl(e.seat, e.h, e.c), bn = G.pl[e.seat].board[e.h][e.c]; sfx('egg');
          if (!mine) caption(who + ' lays 1 egg on ' + B[bn.id].n + ': +1 point.');
          flyFx($('.ract[data-h="1"]'), nest, eggIcon());
          return wait(aMs(mine ? 450 : 600)).then(function () { showStep(e); var n2 = lit(slotEl(e.seat, e.h, e.c)); popAt(n2, '+1 egg'); return wait(aMs(mine ? 200 : 800)); });
        }
        case 'roll': {
          sfx('dice'); if (UI.pre) UI.pre.feeder = G.feeder.slice(); renderMid();
          $$('.die').forEach(function (d) { d.classList.add('rolling'); });
          caption('The birdfeeder is rolled again.');
          return wait(aMs(800)).then(function () { $$('.die').forEach(function (d) { d.classList.remove('rolling'); }); caption('New dice: ' + G.feeder.map(function (f) { return f === 'gs' ? 'grub or seed' : f; }).join(', ') + '.'); return wait(aMs(1500)); });
        }
        case 'goal': {
          var res = e.res; sfx('goal');
          return banner('Round ' + (e.r + 1) + ' goal: ' + PP.GOL[res.gid].n, res.pts.map(function (v, i) { return (i === view && humans().length === 1 ? 'You' : G.pl[i].name) + ' +' + v; }).join(' \u00b7 '), 'me', 2800);
        }
        case 'round': return;   // the turn banner carries the round, actions and goal
        case 'auto': lit($('.opp[data-s="' + e.seat + '"]')); caption(who + ' ' + e.txt + '.'); return wait(aMs(1800));
        case 'bonusTrade': if (mine) return; caption(who + ' trades for 1 more.'); return wait(aMs(STEP));
      }
    });
  });
  return chain;
}
// one calm card in the middle of the board; a tap or its time ends it
function banner(title, text, cls, ms) {
  $$('.turnban,.popfx').forEach(dropEl);
  var d = document.createElement('div'); d.className = 'turnban ' + cls; d.setAttribute('data-volatile', ''); d.setAttribute('role', 'status');
  d.innerHTML = '<b>' + esc(title) + '</b><span>' + esc(text) + '</span>'; document.body.appendChild(d);
  return wait(aMs(ms)).then(function () { dropEl(d); });
}
// ---------------- the turn engine: computer moves, hot-seat hand-over, game over
function aiDelay() { return UI.fast ? 30 : aMs(60); }   // the pause before a step belongs to the step itself (STEP)
// one plain line saying what is happening now, always in the instruction bar; a rival's lines also make its recap
function caption(t) {
  t = t.replace(/\.\.$/, '.'); UI.cap = t; var p = $('#prompt'); if (p) p.textContent = t;
  var rs = UI.animSeat; if (rs != null && !isHuman(rs) && UI.rv.seat === rs && !/^New dice|rolled again/.test(t)) UI.rv.lines.push(t);
}
// F2: after a rival's turn, one readable card: what it did and the points it made; it stays until a tap anywhere (the tap only goes on),
// or 1.5 s when the computer speed is Fast. Skip to my turn (speed > 1) shows nothing and goes on at once.
function rvSummary(s, done) {
  var R = UI.rv; UI.rv = { seat: null, lines: [] };
  if (UI.fast || UI.speed > 1 || !R || R.seat !== s || !R.lines.length) { done(); return; }   // no step was taken: nothing to summarise (never a false "passed")
  var nm = G.pl[s].name, gain = PP.scoreOf(G, s).total - R.s0, seen = {};
  var lines = R.lines.map(function (t) { return t.indexOf(nm + "'s ") === 0 ? t.slice(nm.length + 3) : t.indexOf(nm + ' ') === 0 ? t.slice(nm.length + 1) : t; })
    .filter(function (t) { if (seen[t]) return false; seen[t] = 1; return true; });
  if (lines.length > 4) lines = lines.slice(0, 3).concat(['and ' + (lines.length - 3) + ' more steps']);
  $$('.rvsum').forEach(dropEl);
  var d = document.createElement('div'); d.className = 'rvsum'; d.setAttribute('data-volatile', ''); d.setAttribute('role', 'status');
  d.innerHTML = '<b>' + esc(nm) + ' played</b><ul>' + (lines.length ? lines : ['passed']).map(function (t) { return '<li>' + esc(cap1(t)) + '</li>'; }).join('') + '</ul>' +
    '<p class="rvpts">' + (gain > 0 ? '+' + gain : gain) + (Math.abs(gain) === 1 ? ' point' : ' points') + ' this turn · ' + esc(nm) + ' ' + PP.scoreOf(G, s).total + ', you ' + PP.scoreOf(G, UI.view).total + '</p>' +
    '<p class="rvgo">Tap to go on</p>';
  var dk = $('#dock').getBoundingClientRect(); if (dk.width > 200 && dk.height > 120) { d.classList.add('indock'); d.style.left = dk.left + 6 + 'px'; d.style.width = dk.width - 12 + 'px'; if (dk.height < 400) d.style.minHeight = dk.height - 12 + 'px'; else d.style.setProperty('--rvt', $('#prompt').getBoundingClientRect().top - 6 + 'px'); }   // the recap sits on the panel: the rival's mat stays in full view
  document.body.appendChild(d);
  var tm = 0, fin = function (auto) { if (!d.isConnected) return; dropEl(d); clearTimeout(tm); UI.wake = null; UI.rvWait = null; if (auto === true) UI.rvGone = Date.now(); done(); };
  UI.wake = function () { fin(); }; UI.rvWait = true;   // the document listener at the top sends every tap here (board, recap, panel)
  var ai = ''; try { ai = GX.pref('ai'); } catch (e) { }
  if (ai === 'fast') { tm = setTimeout(function () { fin(true); }, 1500); UI.timers.push(tm); }
}
function dropEl(x) { if (x && x.parentNode) x.parentNode.removeChild(x); }
// the turn hand-over: a rival's mat comes onto the table under its name; your own turn starts with one short banner. A tap goes on.
function turnBanner(s) {
  if (UI.fast || (isHuman(s) && UI.mode === 'tutfree')) { UI.show = null; pump(); return; }   // the guided game says it itself
  if (!isHuman(s) && isHuman(UI.lastMover) && UI.lastMover !== s && UI.speed <= 1) {   // your own move just landed: your mat stays up with the bird for a moment
    UI.lastMover = null; UI.busy = true; UI.show = null; render();
    var ht = setTimeout(function () { turnBanner(s); }, 1200); UI.timers.push(ht); return;
  }
  var me = isHuman(s), solo = humans().length <= 1, nm = me && solo ? 'Your turn' : G.pl[s].name + "'s turn", cb = G.pl[s].cubes;
  UI.busy = true; UI.show = me || !humans().length && s === UI.view ? null : s; UI.cap = me ? null : nm + ': choosing an action.'; render();
  var fresh = UI.banRound !== G.seed + ':' + G.round; if (me) UI.banRound = G.seed + ':' + G.round;   // the round's goal is said once, when the round starts
  banner(nm, me ? (fresh ? 'Round ' + (G.round + 1) + ' goal: ' + PP.GOL[G.goals[G.round]].n : cb + (cb === 1 ? ' action' : ' actions') + ' left') : 'Watch the board.', me ? 'me' : 'rv', me ? (fresh ? 1800 : 900) : STEP)
    .then(function () { UI.busy = false; pump(); });
}
// the rival's played bird is shown large for a moment, then lands on its mat
function reveal(id) {
  if (UI.fast) return Promise.resolve();
  var d = document.createElement('div'); d.className = 'reveal'; d.setAttribute('data-volatile', '');
  d.innerHTML = cardHTML(id, 'hand', null, '');
  document.body.appendChild(d);
  return wait(aMs(1700)).then(function () { d.classList.add('out'); return wait(aMs(350)); }).then(function () { dropEl(d); });
}
// steps that need no decision resolve by themselves with one readable line: an optional power you chose to skip (setting, or
// "Always skip this kind"), and a step with exactly one legal move (the only bird that can take the egg, the last die). Every rule choice stays possible.
var OPTK = { pwTuck: 'tuck a card', pwTrade: 'spend an egg', bonus: 'pay for the extra' };
function optKey(Q) { return Q.h === 'bonus' ? 'bonus-' + Q.d.kind : Q.h; }
function loadAsk() { try { UI.askOpt = localStorage.getItem('pp-askopt') !== '0'; UI.skipKinds = JSON.parse(localStorage.getItem('pp-skipk') || '{}') || {}; } catch (e) { UI.askOpt = true; UI.skipKinds = {}; } }
function setAsk(v) { UI.askOpt = v; try { localStorage.setItem('pp-askopt', v ? '1' : '0'); } catch (e) { } }
function skipKind(k, on) { UI.skipKinds = UI.skipKinds || {}; if (on) UI.skipKinds[k] = 1; else delete UI.skipKinds[k]; try { localStorage.setItem('pp-skipk', JSON.stringify(UI.skipKinds)); } catch (e) { } }
function autoStep(s) {
  var Q = G.q; if (!Q || Q.seat !== s || humans().length !== 1 || G.phase !== 'play') return null;
  if (UI.mode === 'tutorial' || UI.mode === 'tutfree' || (typeof coachOn === 'function' && coachOn())) return null;
  if (UI.skipKinds == null) loadAsk();
  if (OPTK[Q.h]) { var k = optKey(Q); if (!UI.askOpt || UI.skipKinds[k]) return { m: Q.h === 'bonus' ? { t: 'bonus', yes: false } : { t: 'skip' }, line: 'Skipped: ' + OPTK[Q.h] + (UI.askOpt ? ' (always skip is on; change it in Menu)' : ' (optional powers are off in Menu)') }; return null; }
  if (Q.h === 'egg' || Q.h === 'die') {
    var mv = PP.validMoves(G, s); if (!mv || mv.length !== 1 || mv[0].t === 'reroll') return null;
    var m = mv[0]; return { m: m, line: Q.h === 'egg' ? 'Only one bird can take the egg: placed.' : 'Only one food left: taken.' };
  }
  return null;
}
function pump() {
  clearTimeout(UI.pumpT);
  if (!G || UI.busy) return;
  if (G.phase === 'over') { gameOver(); return; }
  var s = PP.sideToAct(G);
  if (G.phase === 'setup') { if (isHuman(s)) { if (humans().length > 1 && s !== UI.view) { askPass(s, function () { showKeep(s); }); return; } UI.view = s; showKeep(s); return; } apply(PPAI.setup(G, s), s); return; }
  if (!isHuman(s) && G.phase === 'play' && typeof coachHold === 'function' && coachHold()) { UI.pumpT = setTimeout(pump, 250); return; }   // tutorial: the rival waits while a "see" step is shown
  var tk = s + ':' + G.round + ':' + G.pl[s].cubes;
  if (G.phase === 'play' && !G.q && UI.turnKey !== tk) { UI.turnKey = tk; if (isHuman(s)) UI.speed = 1; turnBanner(s); return; }   // skipping lasts for the whole wait, not into your turn
  if (isHuman(s) && UI.eggAll) { var em = s === UI.view && eggPick(); if (em) { render(); apply(em, s); return; } UI.eggAll = false; }
  if (isHuman(s)) {
    if (s !== UI.view) { if (humans().length > 1) { askPass(s, function () { UI.view = s; render(); }); return; } UI.view = s; }
    var au = autoStep(s); if (au) { caption(au.line); UI.busy = false; apply(au.m, s); return; }
    render(); try { GX.showDock(); } catch (e) { } return;
  }
  render();
  UI.pumpT = setTimeout(function () {
    if (!G || UI.busy || PP.sideToAct(G) !== s || G.phase === 'over') return;
    var m = (typeof tutAIMove === 'function' && tutAIMove(s)) || PPAI.choose(G, s, G.pl[s].lvl);
    apply(m, s);
  }, aiDelay());
}
function askPass(s, then) { hideHelp();
  UI.passing = true; var el = $('#pass');
  el.innerHTML = '<h2>Pass to ' + esc(G.pl[s].name) + '</h2><p>Hand the device over. Your cards stay hidden until you tap.</p><div class="tmenu"><button type="button" class="btn big" id="passgo">I am ' + esc(G.pl[s].name) + '</button></div>';
  el.hidden = false; render();
  $('#passgo').onclick = function () { el.hidden = true; UI.passing = false; UI.view = s; then(); render(); };
}
function save() {
  if (!G || UI.mode === 'tutorial' || UI.mode === 'tutfree' || (window.GXS && GXS.on)) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ G: G, mode: UI.mode, camp: UI.camp ? UI.camp.id : null })); } catch (e) { }
  try { if (window.GNS) GNS.saved('perch-and-plume', G.phase !== 'over'); } catch (e) { }
}
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } try { if (window.GNS) GNS.saved('perch-and-plume', false); } catch (e) { } }
function loadSave() { try { var s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); return s && s.G && s.G.phase !== 'over' && !s.camp ? s : null; } catch (e) { return null; } }
function stopTimers() { try { coachHide(); COACH.on = false; } catch (e) { } $$('.turnban,.reveal,.rvsum').forEach(dropEl); UI.rv = { seat: null, lines: [] }; UI.eggAll = false; UI.turnKey = null; UI.pre = null; UI.show = null; UI.wake = null; UI.rvWait = null; UI.lastMover = null; UI.speed = 1; clearTimeout(UI.pumpT); UI.timers.forEach(clearTimeout); UI.timers = []; UI.busy = false; }
// ---------------- start a game
// o: {seats:[{name,kind,lvl}], mode, seed, twist, camp, hands, cubes, rounds, tutorial}
function startGame(o) {
  stopTimers();
  G = PP.newGame({ seats: o.seats, seed: o.seed, twist: o.twist, hands: o.hands, cubes: o.cubes, rounds: o.rounds, tutorial: o.tutorial, goals: o.goals, goalSide: o.goalSide, first: o.first });
  if (o.prep) o.prep(G);
  G.pl.forEach(function (p, i) { p.face = o.seats[i].face || (p.kind === 'human' ? 'you' : null); });
  UI.first = firstTime(); UI.mode = o.mode || 'vs'; UI.camp = o.camp || null; UI.sel = null; UI.pend = null; UI.gsDie = null; UI.view = Math.max(0, humans()[0] || 0); UI.started = Date.now();
  ['title', 'setup', 'result', 'pass'].forEach(function (id) { $('#' + id).hidden = true; });
  $('#pop').hidden = true;
  try { GX.close(); } catch (e) { }
  render(); save(); musicSync();
  pump();
}
function resume(s) { stopTimers(); G = s.G; UI.mode = s.mode || 'vs'; UI.camp = null; UI.view = Math.max(0, humans()[0] || 0); ['title', 'setup', 'result', 'pass'].forEach(function (id) { $('#' + id).hidden = true; }); render(); pump(); }

// the shared Menu's section chips only scroll: mark the chosen one so the tap shows
document.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('.gx-set-nav .gx-chip'); if (!c) return; $$('.gx-set-nav .gx-chip').forEach(function (x) { if (x !== c) x.removeAttribute('data-on'); }); c.setAttribute('data-on', ''); }, true);
