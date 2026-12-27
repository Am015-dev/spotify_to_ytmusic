
// ui5: ONE NEXT ACTION. A coach strip (one sentence) at the top of the board and a pulsing ring on exactly the element to tap
// next (the helper AI's move, mapped to its button/card/tile). Everything else is dimmed but still works.
// First-time players start with three tutorial rooms (101-103): one idea each. Icon cards (sword/boot/shield/heart + number).
(function () {
  var q = function (s) { return document.querySelector(s); };
  var NX = { sel: {}, ask: null, mv: null, said: {} };
  // guide mode: 'auto' = quiet: the line says what is asked, never the answer; the Hint button rings the helper's idea for one step.
  // 'on' rings every step. Menu > Help > Guide.
  var GKEY = 'wickdeep-coach';
  function guideMode() { try { return localStorage.getItem(GKEY) || 'auto'; } catch (e) { return 'auto'; } }
  function guideOn() { var m = guideMode(); if (m === 'on') return true; return !!NX.hint && NX.hint === JSON.stringify(G && G.ask) + '|' + (G && G.round) || !!lesson(); }   // an old hint is over at once: the button is back for the next question
  window.WDGuide = { mode: guideMode, set: function (m) { try { localStorage.setItem(GKEY, m); } catch (e) { } nxUpdate(); }, on: guideOn, hint: function () { NX.hint = JSON.stringify(G.ask) + '|' + G.round; nxUpdate(); } };
  var RKEY = 'wickdeep-rooms-v1';
  window.WD_STAGES = ['', 'Move and attack', 'Act first', 'Two heroes'];
  // ---------- the first game: three small fights (D.ROOMS in scen.js), free choice, no ring unless 8 s pass without a tap ----------
  var RNOW = 'wickdeep-room-v1';   // the room to go on with after closing the page
  function startRoom(n) {
    UI.room = n; UI.tut = false; UI.goals = null; CAMP = CAMP || C.load();
    try { localStorage.setItem(RNOW, n); } catch (e) { }
    G = D.newRoom(E, n, 4240 + n + (Date.now() % 1000) * 10);
    UI.sel = {}; UI.tab = 0; UI.log = []; UI.pick = null; UI.view = null; NX.sel = {}; NX.hint = null; idleAt = Date.now();
    G.hands = 1; enterBoard();
  }
  function finishRooms() {
    try { localStorage.setItem(RKEY, '1'); localStorage.removeItem(RNOW); } catch (e) { }
    UI.room = 0; G = null;
    CAMP = C.load();
    if (!CAMP) showParty(); else showCamp();
  }
  function roomsDone() { try { return !!localStorage.getItem(RKEY); } catch (e) { return true; } }
  window.WDROOMS = { start: startRoom, done: roomsDone, first: function () { var n = 1; try { n = +localStorage.getItem(RNOW) || 1; } catch (e) { } startRoom(D.ROOMS[n] ? n : 1); } };
  var _save = save; save = function () { if (UI.room) return; _save(); };
  var idleAt = Date.now(), lockTill = 0;
  // the tap on 'Next room' (or its double) must never land on a card of the next room
  ['pointerdown', 'click'].forEach(function (t) { document.addEventListener(t, function (e) {
    if (Date.now() < lockTill) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (t === 'pointerdown') { idleAt = Date.now(); if (UI.room && NX.hint) { NX.hint = null; nxUpdate(); } }
  }, true); });
  setInterval(function () { if (UI.busy) idleAt = Date.now(); if (UI.room && G && !G.done && G.ask && !UI.busy && UI.mode === 'play' && !NX.hint && Date.now() - idleAt > 8000) { NX.hint = JSON.stringify(G.ask) + '|' + G.round; nxUpdate(); } }, 500);
  // a room ends with what happened and what the next one adds, in the hand panel; it waits for my tap
  function roomEnd() {
    var n = UI.room, won = G.done.won, foes = {}, lost = 0, tray = $('tray');
    G.figs.forEach(function (f) { if (f.kind === 'hero') lost += f.max - Math.max(0, f.hp); });
    var txt = won ? 'You did it in ' + G.round + (G.round === 1 ? ' round' : ' rounds') + (lost ? ' and lost ' + lost + ' HP.' : ' without a scratch.') : 'The foes were stronger this time.';
    setPrompt('', [{ t: !won ? 'Try again' : n < 3 ? 'Next stage' : 'Start the full game', cls: 'go', id: 'roomnext', fn: function () { lockTill = Date.now() + 700; if (!won) startRoom(n); else if (n < 3) startRoom(n + 1); else finishRooms(); } }]);
    tray.innerHTML = '<div class="roomend"><h3>' + (won ? 'Stage ' + n + ' of 3 done' : 'Knocked out') + '</h3><p>' + esc(txt) + '</p><p><b>' + esc(won ? (D.ROOMS[n + 1] && D.ROOMS[n + 1].party.indexOf('warden') >= 0 && C.newVersions(D.stageHand('warden', D.ROOMS[n].stage), D.stageHand('warden', D.ROOMS[n + 1].stage)) + ' ' || '') + D.ROOMS[n].next : 'Tip: a card with Shield softens every hit that round.') + '</b></p>' + (won && n < 3 ? '<p>Stage ' + (n + 1) + ' of 3, ' + esc(WD_STAGES[n + 1]) + ', comes now.</p>' : '') + '</div>'; tray.className = '';
  }
  var _rd0 = renderDock; renderDock = function () { _rd0(); if (UI.room && G && G.done && !UI.busy) roomEnd(); };
  var _sr = showResult; showResult = function () { if (!UI.room) return _sr(); if (G && G.done && !UI.busy) renderDock(); };
  var skipB = document.createElement('button'); skipB.id = 'roomskip'; skipB.type = 'button'; skipB.className = 'btn'; skipB.textContent = 'I know this'; skipB.hidden = true;
  skipB.addEventListener('click', function () { lockTill = Date.now() + 700; if (UI.room && UI.room < 3) startRoom(UI.room + 1); else finishRooms(); }); document.querySelector('.gx-bar').insertBefore(skipB, document.querySelector('.gx-bar .gx-sp').nextSibling);
  startTutorial = function () { startRoom(1); };
  var _eb = enterBoard; enterBoard = function () { UI.rest = UI.foe = null; UI.foeT = null; UI.open = {}; var mc = $('modc'); if (mc) { mc.hidden = true; mc.innerHTML = ''; } _eb(); if (window.WDSTAGES) WDSTAGES.enter(); };
  var _sc = showCamp; showCamp = function () { UI.room = 0; _sc(); };
  var _ss = startScenario; startScenario = function (id, o) { UI.room = 0; _ss(id, o); };
  var _gl = goalLine; goalLine = function () {
    if (G && G.goalMet && !G.done) return 'Goal met! Finish the round to win';
    var g = E.goal(G); return g.t === 'kill' ? 'Goal: beat all foes' : g.t === 'reach' ? 'Goal: reach the exit' : g.t === 'escape' ? 'Goal: all to the exit' : 'Goal: ' + _gl();
  };

  // ---------- icon cards ----------
  var ICO = {
    atk: '<path d="M14 3l7 0 0 7-9 9-3-3 9-9M5 15l4 4M3 21l3-3"/>',
    move: '<path d="M7 3h5v9l7 3v4H5zM5 19h14"/>',
    shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
    heal: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"/>',
    retal: '<path d="M4 20l3-9 3 9 2-14 2 14 3-9 3 9"/>',
    loot: '<circle cx="12" cy="12" r="7"/><path d="M12 8v8"/>',
    range: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
    summon: '<path d="M12 3v18M3 12h18"/>',
    star: '<path d="M12 3l2.6 6 6.4.6-4.8 4.3 1.4 6.4L12 17l-5.6 3.3 1.4-6.4L3 9.6 9.4 9z"/>',
    lost: '<path d="M5 5l14 14M19 5L5 19"/>',
    other: '<circle cx="12" cy="12" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>'
  };
  function ic(k, v, cls, title) { return '<span class="ic ' + (cls || k) + '" title="' + esc(title || '') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' + ICO[k] + '</svg>' + (v != null ? '<b>' + esc(v) + '</b>' : '') + '</span>'; }
  var _hh = halfHTML; halfHTML = function (text, mon) {
    if (mon) return _hh(text, mon);
    var main = '', ext = '';
    E.parse(text).forEach(function (a) {
      var t = actText(a), w = t.txt || t.tag || '';
      switch (a.t) {
        case 'move': main += ic('move', a.v, a.jump ? 'move jump' : 'move', w); break;
        case 'atk': main += ic('atk', a.v, 'atk', w); if (a.r) ext += ic('range', a.r, 'sm', 'range ' + a.r); if (a.tg > 1) ext += '<span class="xt">x' + a.tg + '</span>'; if (a.all || a.aoe) ext += '<span class="xt">area</span>'; if (a.cond) ext += a.cond.map(function (c) { return '<span class="xt">' + esc(D.COND_NAME[c] || c) + '</span>'; }).join(''); break;
        case 'heal': main += ic('heal', a.v, 'heal', w); break;
        case 'shield': main += ic('shield', a.v, 'shield', w); break;
        case 'retal': main += ic('retal', a.v, 'retal', w); break;
        case 'loot': main += ic('loot', a.v, 'loot', w); break;
        case 'summon': main += ic('summon', null, 'summon', w); break;
        case 'infuse': ext += '<span class="eld' + (a.e === 'any' ? ' any' : '') + '" style="background:' + (ELC[a.e] || '#eee') + '" title="' + esc(w) + '"></span>'; break;
        case 'xp': ext += ic('star', a.v, 'sm xp', w); break;
        case 'lost': ext += ic('lost', null, 'sm lost', 'Lost: the card is gone after use'); break;
        default: main += t.s ? '<span class="xw">' + esc(t.s) + '</span>' : ic('other', null, 'other', w);
      }
    });
    return '<span class="ln icr">' + main + '</span>' + (ext ? '<span class="ln ext">' + ext + '</span>' : '');
  };
  var _ce = cardEl; cardEl = function (id, o) {
    var el = _ce(id, o);
    el.querySelectorAll('.basic button').forEach(function (b) { var top = b.dataset.b === 'top'; b.innerHTML = top ? ic('atk', 2, 'atk', 'Hit 2') : ic('move', 2, 'move', 'Move 2'); b.setAttribute('aria-label', top ? 'Any card: Hit 2' : 'Any card: Move 2'); });
    return el;
  };
  // full words on long-press (contextmenu) of any card
  document.addEventListener('contextmenu', function (e) {
    var cd = e.target.closest && e.target.closest('#tray .cd'); if (!cd) return; e.preventDefault();
    var c = D.CARD[cd.dataset.c]; if (c) toast(c.n + ' (' + c.i + '). Top: ' + halfWords(c.top) + '. Bottom: ' + halfWords(c.bot) + '.');
  });

  // ---------- buttons: Ready -> Go, no Hint (the ring is always the hint) ----------
  var _sp = setPrompt; setPrompt = function (text, btns) {
    btns = (btns || []).filter(function (b) { return b.id !== 'hintbtn' || !guideOn(); }).map(function (b) {
      if (b.id === 'hintbtn') b = Object.assign({}, b, { fn: function () { NX.hint = JSON.stringify(G && G.ask) + '|' + (G && G.round); nxUpdate(); } });
      var o = Object.assign({}, b); if (o.t === 'Ready') o.t = 'Go'; if (!o.id) o.id = 'pb-' + String(o.t).toLowerCase().replace(/[^a-z0-9]+/g, '');
      return o;
    });
    var oldH = document.querySelector('#board > #hintbtn'); if (oldH) oldH.remove();
    _sp(text, btns);
    var hb = $('hintbtn'); if (hb && UI.room && innerWidth < 700 && G.ask && G.ask.h !== 'sel') hb.remove(); else if (hb && innerWidth < 700 && hb.parentNode !== $('board')) $('board').appendChild(hb);   // phone: Hint lives in the board corner (a prompt-row button squeezed the played cards under the hero bar)
    nxUpdate();
  };
  var _rb = renderBar; renderBar = function () { _rb(); $('roundc').textContent = UI.room ? 'Stage ' + UI.room + ' of 3: ' + WD_STAGES[UI.room] : G.round ? 'Round ' + G.round : 'Setup'; var on = E.EL.some(function (e) { return G.el[e] > 0; }); $('els').hidden = !on; skipB.hidden = !UI.room || !!G.done; if (on && !NX.said.el && !UI.room) { NX.said.el = 1; toast('An element is charged (glowing icon at the top): some cards can use it for a bonus.'); } };

  // ---------- the next action ----------
  function heroForSel() { var hs = E.liveHeroes(G), i = UI.tab < hs.length ? UI.tab : 0; if (hs[i] && G.sel[hs[i].id]) { var nx = hs.findIndex(function (h) { return !G.sel[h.id]; }); if (nx >= 0) i = nx; } return hs[i]; }
  function cardBtn(c) { return q('#tray .cd[data-c="' + c + '"]'); }
  function btnByText(t) { return [].slice.call(document.querySelectorAll('#pbtns .btn')).filter(function (b) { return b.textContent.trim().split(':')[0] === t && !b.disabled; })[0]; }
  function offBoard(k) { var s = toScreen(k), dk = $('dock').getBoundingClientRect(), br = $('board').getBoundingClientRect(); return !UI.gliding && (s.x < 10 || s.x > BW - 10 || s.y < 40 || s.y > Math.min(BH, dk.left < br.right && dk.top > br.top ? dk.top - br.top : BH) - 10); }
  function hot(k) { return q('#hot .hot[data-k="' + k + '"]'); }
  function lesson() { return window.GXST && GXST.active && GXST.active(); }
  function aiMove() {
    var think = guideOn() && !lesson(), key = think + JSON.stringify(G.ask) + '|' + G.round + '|' + (G.act && G.act.used ? G.act.used.join() : '') + '|' + G.figs.map(function (f) { return f.pos + ':' + f.hp; }).join();
    if (NX.ask !== key) { NX.ask = key; try { NX.mv = think ? AI.plan(G) : AI.choose(G); } catch (e) { NX.mv = null; } }
    var L = lesson(), vm = L && L.play ? E.validMoves(G) : [], own = null;   // a lesson points at its own goal, not at the helper's favourite move
    if (L && L.play && (G.ask.h === 'first' || G.ask.h === 'second')) L.play.some(function (c) { return own = vm.filter(function (m) { return m.t === 'half' && !m.basic && m.c === c[0] && m.h === c[1]; })[0]; });
    if (L && L.hex && G.ask.h === 'move') own = vm.filter(function (m) { return m.t === 'hex' && m.k === L.hex(); })[0];
    if (own) return own;
    return NX.mv;
  }
  function halfKind(m) { var c = D.CARD[m.c], text = m.basic ? (m.h === 'top' ? 'a2' : 'm2') : c[m.h], a = E.parse(text)[0]; return a ? a.t : ''; }
  function foeSeen() { return G.figs.some(function (m) { return m.team === 'm' && m.hp > 0 && m.pos && E.seen(G, m.pos); }); }
  function next() {
    // overlays first
    if (!$('start').hidden) return { el: q('#start .menu .go') || q('#playbtn0'), say: '' };
    if (!$('rs').hidden) return { el: q('#rsnext'), say: '' };
    if (!$('camp').hidden && q('#camp .lvlup .cd')) return { el: q('#camp .lvlup .cd'), say: 'Level up: tap a new card for your hand.' };   // a pending level-up blocks the next scenario: point at it, not at Map
    if (!$('camp').hidden) { var ce = q('#enterbtn') || q('#camp .node.open.cur') || q('#camp .node.open') || [].slice.call(document.querySelectorAll('#camp button')).filter(function (b) { return /^(Map|Back|Continue)$/.test(b.textContent.trim()); })[0], cq = ce && ce.getBoundingClientRect(), mu = q('#camp .mapup'); if (mu && cq && cq.height && (cq.bottom < 0 || cq.top > innerHeight)) return { el: mu, say: '' }; return { el: ce, say: cq && cq.height && (cq.bottom < 0 || cq.top > innerHeight) ? 'Scroll ' + (cq.bottom < 0 ? 'up' : 'down') + ': the glowing ' + (ce.classList.contains('node') ? 'scenario on the map is next.' : 'button goes on.') : '' }; }
    var gx = [].slice.call(document.querySelectorAll('.gxst-ib[aria-label="Close"]')).filter(function (b) { return b.offsetParent !== null; })[0];
    if (gx && !(window.GXST && GXST.active && GXST.active())) return { el: gx, say: 'Close the lesson to go back.' };   // during a live lesson the ring belongs on the lesson's own target, never on its Close button
    var dr = q('.gx-drawer.on .gx-x, .gx-drawer.open .gx-x, .gx-drawer.on [data-close], [role=dialog]:not([hidden]) .x');   // the shell marks an open drawer with .on if (dr && dr.getClientRects().length) return { el: dr, say: 'Close this to keep playing.' };
    if (!G || (G.done && !UI.busy)) return { el: null, say: G && G.done ? (G.done.won ? 'You win!' : 'Knocked out.') : '' };
    if (lesson() && GXST.state().phase !== 'play') return { el: null, say: '' };   // won or lost: only the lesson card speaks
    if (UI.busy || !G.ask) { var mt = G.order && G.order[G.ti] && G.order[G.ti].mt; return { el: null, say: UI.cap || (mt ? (D.MON[mt] || D.BOSS[mt]).n + ' turn' : 'Next turn'), wait: 1 }; }
    if (UI.insp && !UI.insp.lesson) return { el: $('inspx'), say: 'Tap Close to go back to your cards.' };
    var A = G.ask, hs = E.liveHeroes(G), two = hs.length > 1, who = function (f) { return two && f ? D.HERO[f.cls].n + ': ' : ''; };
    if (A.h === 'sel') {
      var f = heroForSel(); if (!f) return { el: null, say: '' };
      var p = UI.sel[f.id] || [], think = guideOn() && !lesson(), key = think + G.sc + ':' + G.rs + ':' + G.round + ':' + f.id + ':' + f.hand.join();
      if (p.length === 2) return { el: $('readybtn'), say: who(f) + 'Tap Go to play these 2 cards.' };
      var L = lesson(); if (L && L.play && G.round === 1) NX.sel[key] = L.play.map(function (c) { return c[0]; });
      if (!NX.sel[key]) NX.sel[key] = hintSel(f, !think) || 'rest';
      var s = NX.sel[key] === 'rest' ? 'rest' : NX.sel[key].filter(function (x) { return f.hand.indexOf(x) >= 0; });
      if ((s === 'rest' || f.hand.length < 2) && $('lrbtn')) return { el: $('lrbtn'), say: who(f) + (f.hand.length < 2 ? 'Out of cards: tap Rest to get them back.' : 'Low on cards: tap Rest to get your played cards back.') };
      if (s === 'rest') s = [];   // resting is not allowed yet (fewer than 2 played cards): ring a card instead
      var c = s.filter(function (x) { return p.indexOf(x) < 0; })[0] || f.hand.filter(function (x) { return p.indexOf(x) < 0; })[0];
      var say = p.length ? who(f) + (think ? 'now ' + D.CARD[c].n + ', the glowing card.' : 'Pick one more card.') : who(f) + (think && AI.toward(G, f) ? 'no foe in sight, walk to ' + AI.toward(G, f) + '. ' : think && s[0] ? (D.CARD[s[0]].i <= 30 ? 'be early. ' : D.CARD[s[0]].i >= 60 ? 'let them come. ' : '') : '') + (think && s[0] ? 'Tap ' + D.CARD[c].n + ', the glowing card.' : 'Tap the glowing card.');
      return { el: cardBtn(c), say: say };
    }
    if (UI.useK && G.hex[UI.useK] && G.hex[UI.useK].ob ) return { el: q('#usebtn'), say: PLACE.useText(UI.useK) };   // a thing on the board is picked: say what it will do
    var m = aiMove(), fig = curFig(); if (!m) return { el: q('#pbtns .btn.go') || q('#pbtns .btn'), say: 'Tap the glowing button.' };
    var pre = who(fig), way = AI.toward(G, fig);
    switch (m.t) {
      case 'el': return { el: btnByText(D.EL_NAME[m.e]), say: pre + 'choose an element.' };
      case 'card': if (A.h === 'haste') return { el: cardBtn(m.c), say: pre + 'one more bottom half.' }; break;
      case 'item': if (A.h === 'guard') return { el: btnByText('Use it'), say: pre + 'put the coat on before the card is drawn.' }; break;
      case 'half': {
        var el = m.basic ? q('#tray .cd[data-c="' + m.c + '"] .basic button[data-b="' + m.h + '"]') : q('#tray .cd[data-c="' + m.c + '"] .half[data-h="' + m.h + '"]'), k = halfKind(m);
        var noFoe = k === 'atk' && fig && !E.attackTargets(G, fig, E.parse(m.basic ? 'a2' : D.CARD[m.c][m.h])[0]).length;
        return { el: el, say: pre + (k === 'move' ? 'tap the glowing ' + (!m.basic && E.parse(D.CARD[m.c][m.h])[0].jump ? 'Jump.' : way ? 'Move to walk to ' + way + '.' : 'Move to walk.') : noFoe ? 'no foe in reach. Tap the glowing Attack to ' + (A.h === 'second' ? 'end your turn.' : 'use up this card.') : k === 'atk' ? 'tap the glowing Attack.' : k === 'heal' ? 'tap the glowing Heal.' : k === 'shield' ? 'tap the glowing Shield.' : 'tap the glowing half: ' + halfWords(m.basic ? 'a2' : D.CARD[m.c][m.h]).split(/[.;,]/)[0] + '.') };
      }
      case 'hex': {
        var h = G.hex[m.k], dt = UI.doorK === m.k || (h && (h.t === 'door' && !h.open || h.ex && !/the (door|chest)/.test(way)));
        if (offBoard(m.k) && nxHex !== m.k) { nxHex = m.k; var hw = hexWorld(m.k), fw2 = fig && fig.pos ? hexWorld(fig.pos) : hw; CAM.fit = false; CAM.x = (hw.x + fw2.x) / 2; CAM.y = (hw.y + fw2.y) / 2; clampCam(); drawNow(); }   // the helper's hex is off the screen: bring it on, never ring a different hex
        return { el: hot(m.k) || q('#hot .hot.mv') || q('#hot .hot'), say: pre + (A.h === 'start' ? 'tap a glowing start hex to place your hero.' : A.h === 'push' ? 'tap a glowing tile to shove the foe there.' : A.h === 'place' ? 'two tiles are equally near, so you choose where the foe stops.' : A.h === 'summon' ? 'tap a glowing tile to place it.' : A.h === 'cmdhex' ? askWords(A) + '.' : A.h === 'dig' ? 'tap the obstacle to break it.' : h && h.tr ? 'walk to the glowing chest and end your turn there.' : h && h.plate ? 'walk onto the floor plate: it opens the barred door.' : dt ? 'walk to the glowing ' + (h && h.ex ? 'exit.' : 'door.') : way ? 'tap the glowing tile: it is on the way to ' + way + '.' : foeSeen() ? 'tap the glowing tile to step closer.' : 'tap the glowing tile to walk.') };
      }
      case 'endturn': return { el: $('endbtn'), say: pre + 'nothing more to do: tap End turn.' };
      case 'more': return { el: hot(m.k), say: pre + 'step closer first.' };
      case 'mt': return { el: q('#pbtns .btn'), say: 'Either may go first.' };
      case 'clap': return { el: $('clapbtn'), say: pre + 'throw the Clapper: +3, then it rides on that foe.' };
      case 'finish': return { el: $('finbtn'), say: 'Goal met and no foe left: finish the round.' };
      case 'tgt': { var t = E.fig(G, m.id); if (UI.aim === m.id && $('mycard')) return { el: $('mycard'), say: pre + 'turn your card.' }; if (t && t.pos && offBoard(t.pos) && nxTgt !== t.pos) { nxTgt = t.pos; var tw = hexWorld(t.pos), fw = fig && fig.pos ? hexWorld(fig.pos) : tw; CAM.fit = false; CAM.x = (tw.x + fw.x) / 2; CAM.y = (tw.y + fw.y) / 2; clampCam(); drawNow(); }   // the foe to hit is off the board view: bring it (and the hero) in
        return { el: (t && hot(t.pos)) || q('#hot .hot.atk') || q('#hot .hot'), say: pre + (A.h === 'heal' ? 'tap the glowing hero to heal.' : A.h === 'cmd' || A.h === 'cmdtgt' ? askWords(A) : 'tap the glowing foe to hit it.') }; }
      case 'skip': return { el: btnByText('Skip'), say: pre + (A.h === 'move' ? 'you stand well here: tap Skip.' : 'nothing in reach: tap Skip.') };
      case 'ok': return { el: btnByText('OK'), say: pre + 'stunned this turn: tap OK.' };
      case 'srest': return { el: $('srb') || btnByText('Rest') || btnByText('OK'), say: pre + 'rest: lose 1 random played card, get the others back in your hand.' };
      case 'nosrest': return { el: btnByText('No'), say: pre + 'a short rest loses 1 random played card to get the others back. Not needed yet: tap No.' };
      case 'srest-redo': return { el: btnByText('Swap (−1 HP)'), say: pre + 'tap Swap.' };
      case 'take': return { el: btnByText('Take it'), say: pre + (A.n && fig ? 'take ' + A.n + ' damage (HP ' + fig.hp + ' to ' + (fig.hp - A.n) + ') and keep your cards: tap Take it.' : 'tap Take it.') };
      case 'consume': return { el: btnByText('Use'), say: pre + 'use the glowing element for the bonus: tap Use.' };
      case 'noconsume': return { el: btnByText('No'), say: pre + 'save the element: tap No.' };
      case 'aoe': return { el: btnByText('Attack'), say: pre + 'the red shape shows who gets hit: tap Attack.' };
      case 'block2': if (UI.b2) { var nx = m.cs.filter(function (c) { return UI.b2.indexOf(c) < 0; })[0]; return { el: cardBtn(nx), say: pre + 'tap the glowing played card to lose it.' }; } return { el: btnByText('Lose 2 played'), say: pre + 'lose 2 played cards to ignore the damage.' };
      case 'lrest': return { el: $('lrbtn'), say: pre + 'tap Rest.' };
      case 'use': if (!G.hex[m.k].ob) return { el: null, say: '' };   // the thing is gone already: the next look finds the next step
        return { el: $('usechip') || q('#pbtns .btn'), say: pre + 'you may use the ' + D.OB_NAME[G.hex[m.k].ob.t].toLowerCase() + ' beside you, free.' };
      case 'card': case 'lose': case 'block': return { el: cardBtn(m.c), say: pre + (m.t === 'card' ? 'take back the glowing card.' : 'lose the glowing card.') };
      case 'item': { var it = D.ITEM_BY[fig.items[m.i].id]; return { el: q('#tray .itm[aria-label^="Use ' + it.n + '"]'), say: pre + 'use your ' + it.n + '.' }; }
    }
    return { el: q('#pbtns .btn.go') || q('#pbtns .btn'), say: 'Tap the glowing button.' };
  }
  // the few lines the opening rooms say: how to win, then what to do with the two cards
  function roomLine() {
    var A = G && !G.done && !UI.busy && G.ask; if (!A) return '';
    if (A.h === 'sel') { var f = heroForSel(), p = f && UI.sel[f.id] || [], two = E.liveHeroes(G).length > 1; return p.length === 2 ? 'Tap Go to play them.' : p.length ? 'Pick one more card.' : f && f.hand.length < 2 ? 'Out of cards. Tap Rest to get them back.' : G.round === 1 && !Object.keys(G.sel).length ? D.ROOMS[UI.room].say : (two ? D.HERO[f.cls].n + ': pick' : 'Pick') + ' 2 cards.'; }
    if (A.h === 'first' && UI.room === 1 && G.round === 1) return 'Play the top of one card, the bottom of the other.';
    return '';
  }
  // strip + ring
  var strip = document.createElement('div'); strip.id = 'nstrip'; strip.setAttribute('aria-live', 'polite'); $('board').appendChild(strip);
  var ring = document.createElement('div'); ring.id = 'nring'; ring.setAttribute('aria-hidden', 'true'); document.body.appendChild(ring);
  var raf = 0; function nxUpdate() { if (raf) return; raf = requestAnimationFrame(function () { raf = requestAnimationFrame(function () { raf = 0; nxNow(); }); }); }   // fixall: two frames, so the ring reads its target's rect after layout
  var nxCam = '', nxZK = '', nxFit = '', nxTgt = '', nxHex = '';
  function nxNow() {
    var n = { el: null, say: '' }; try { n = next(); } catch (e) { console.error(e); }
    var od = q('.gx-drawer.on .gx-x'), odw = od && od.closest('.gx-drawer');
    if (odw && odw.getAnimations && odw.getAnimations().some(function (a) { return a.playState === 'running'; })) { document.querySelectorAll('.nx-t').forEach(function (x) { x.classList.remove('nx-t'); }); ring.style.display = 'none'; setTimeout(nxUpdate, 200); return; }   // still sliding in: wait until it has landed, never point at a window the player cannot see yet
    if (od && od.getClientRects().length) n = { el: od, say: 'Close this window to keep playing.' };   // an open window first, on every coach path
    // the glowing hand card scrolled out of the hand: point at the arrow on its side (or scroll there when no arrow is shown)
    var fanEl = n.el && n.el.closest && n.el.closest('.fan');
    if (fanEl) { var fr = fanEl.getBoundingClientRect(), cr = n.el.getBoundingClientRect(), cx = (cr.left + cr.right) / 2, side = cx < Math.max(fr.left, 0) ? 'l' : cx > Math.min(fr.right, innerWidth) ? 'r' : null;
      if (side) { var arr = q('#tray .harr.' + side) || q('#tray .swipe' + (side === 'l' ? '.l' : ':not(.l)') + ':not([hidden])'); if (arr && arr.getClientRects().length && getComputedStyle(arr).display !== 'none' && getComputedStyle(arr).visibility !== 'hidden') n = { el: arr, say: 'The glowing card is further ' + (side === 'l' ? 'left' : 'right') + ': tap the arrow.' }; else n.say = 'The glowing card is further ' + (side === 'l' ? 'left' : 'right') + ': swipe the hand to find it.'; } }
    var trEl = !fanEl && n.el && n.el.closest && n.el.closest('#tray'); if (trEl && trEl.scrollWidth > trEl.clientWidth + 2) { var tR = trEl.getBoundingClientRect(), eR = n.el.getBoundingClientRect(), tl = Math.max(tR.left, 0), tr2 = Math.min(tR.right, innerWidth); if (eR.left < tl - 2 || eR.right > tr2 + 2) trEl.scrollLeft += eR.left < tl ? eR.left - tl - 8 : eR.right - tr2 + 8; }   // tray rows that scroll (not the fan): bring the lit card fully on screen
    var el = n.el && n.el.getClientRects().length ? n.el : null;   // offsetParent is null for fixed elements (drawer close buttons) in every engine
    if (el) { var rr = el.getBoundingClientRect(), tp = document.elementFromPoint(rr.left + rr.width / 2, rr.top + rr.height / 2); if (tp && tp !== ring && !el.contains(tp) && !tp.contains(el) && tp.closest && tp.closest('.tev,#camp')) el = null; }
    if (el) { var kr = el.getBoundingClientRect(), kt = document.elementFromPoint(kr.left + kr.width / 2, kr.top + kr.height / 2); kt = kt && kt.closest && kt.closest('.kwtip'); if (kt) kt.style.top = (kr.top > innerHeight / 2 ? 64 : Math.round(innerHeight * 0.6)) + 'px'; }   // a keyword tip never sits on the highlighted control
    if (el && el.dataset && el.dataset.k && el.classList.contains('hot')) { var hr = el.getBoundingClientRect(), ht = document.elementFromPoint(hr.left + hr.width / 2, hr.top + hr.height / 2); if (!ht || (ht !== el && !el.contains(ht) && !(ht.closest && ht.closest('.kwtip')))) {   /* !ht: the hex centre is off the screen edge */ if (nxCam !== el.dataset.k + ':' + CAM.z) { nxCam = el.dataset.k + ':' + CAM.z; var hw = hexWorld(el.dataset.k); CAM.x = hw.x; CAM.y = hw.y; clampCam(); draw(); } else if (ht && (/^z(in|out)$/.test(ht.id || '') || (ht.closest && ht.closest('#zin,#zout')))) { document.body.classList.add('nxzh'); nxZK = el.dataset.k; } else if (!CAM.fit && nxFit !== el.dataset.k) { nxFit = el.dataset.k; CAM.fit = true; fitCam(true); draw(); } } else if (nxZK !== el.dataset.k) { document.body.classList.remove('nxzh'); nxZK = ''; } } else if (nxZK) { document.body.classList.remove('nxzh'); nxZK = ''; }   // a lit hex under a button (zoom, menu): bring it to the middle   // never ring something hidden under a window
    document.querySelectorAll('.nx-t').forEach(function (x) { if (x !== el) x.classList.remove('nx-t'); });
    if (el) el.classList.add('nx-t');
    if (NX.hint && NX.hint !== JSON.stringify(G && G.ask) + '|' + (G && G.round)) NX.hint = null;   // a hint lasts one step
    var quiet = UI.mode === 'play' && !guideOn();
    document.body.classList.toggle('nx-quiet', quiet);
    document.body.classList.toggle('nx-dim', !!el && UI.mode === 'play' && !quiet);
    if (quiet && UI.room && roomLine()) n = Object.assign({}, n, { say: roomLine() });
    else if (quiet && n.say && !n.wait) { var pt = ($('prompt') && $('prompt').textContent.trim()) || ''; n = Object.assign({}, n, { say: pt || n.say.replace(/:.*$/, ': your move') }); }
    if (n.say) n = Object.assign({}, n, { say: n.say.charAt(0).toUpperCase() + n.say.slice(1) });
    strip.textContent = n.say || ''; strip.hidden = !n.say || UI.mode !== 'play' || !!(window.GXST && GXST.active && GXST.active());
    document.documentElement.style.setProperty('--nsh', (strip.offsetHeight || 40) + 'px');   // the turn order and goal sit under the strip, however many lines it has
    if (window.WDSEAT) WDSEAT(); if (!el) { ring.style.display = 'none'; return; }
    var r = el.getBoundingClientRect(), p = el.closest && el.closest('.fan.grid') ? 2 : el.classList.contains('hot') ? 9 : 4;   // grid cards sit 5 px apart: the ring hugs the card instead of covering its neighbours
    ring.style.display = 'block'; ring.style.left = (r.left - p) + 'px'; ring.style.top = (r.top - p) + 'px'; ring.style.width = (r.width + 2 * p) + 'px'; ring.style.height = (r.height + 2 * p) + 'px';
    ring.classList.toggle('round', el.classList.contains('hot'));
  }
  addEventListener('gxst', function (e) { var t = e.detail && e.detail.type; if ((t === 'picker' || t === 'start') && UI.room) NX.back = UI.room; if (t === 'close' && NX.back) { var n = NX.back; NX.back = 0; setTimeout(function () { startRoom(n); }, 0); } });
  window.WDNEXT = function () { var n = next(); return { sel: !!(n.el && n.el.offsetParent !== null), say: n.say, wait: !!n.wait }; };
  var _rd = renderDock; renderDock = function () {
    _rd();
    var tr = $('tray'); if (tr && matchMedia('(max-width:700px)').matches && tr.querySelector('.cd') && !tr.querySelector('.cd.play')) tr.classList.add('hand2');
    nxUpdate();
  };
  var _dn = drawNow; drawNow = function () { _dn(); nxUpdate(); };
  setInterval(nxUpdate, 400); addEventListener('resize', nxUpdate);
  addEventListener('scroll', nxUpdate, true); if (window.ResizeObserver) { var ro = new ResizeObserver(nxUpdate); ['dock', 'board', 'tray'].forEach(function (id) { if ($(id)) ro.observe($(id)); }); }
  addEventListener('transitionend', nxUpdate, true);
  if (window.MutationObserver) new MutationObserver(nxUpdate).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  // a wrong board tap says why in one line instead of doing nothing
  var _bt = onBoardTap; onBoardTap = function (k) {
    if (G && G.ask && !UI.busy) {
      var A = G.ask, f = E.figAt(G, k);
      if ((A.h === 'move' || A.h === 'summon') && A.hexes.indexOf(k) < 0 && !f) { toast('Too far. Tap a glowing tile.'); return; }
      if (A.h === 'target' && f && f.team === 'm' && A.ids.indexOf(f.id) < 0) { toast('Out of reach. Tap a glowing foe.'); return; }
      if (A.h === 'sel' && !f) { toast('Pick your 2 cards first.'); return; }
    }
    _bt(k);
  };
})();
