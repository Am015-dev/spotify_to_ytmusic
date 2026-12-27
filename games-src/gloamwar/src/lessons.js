// Gloamwar scenario lessons (GXST, shell/gx-scenario-tutor.js, docs shell/GXST.md). They REPLACE the old floating checklist: Help > Lessons and
// "Learn to play" open the lesson picker. Each lesson stages a tiny real position (a few dice, the rival has none) with ONE goal; the player
// makes real moves on the real board and learns the rule from the consequence. Test: node gloamwar/tools/lessons-test.js (402x874 and 1366x768).
//
// RULE -> LESSON
//   the hooded Envoy die walks the Lantern one step; each step may wake the hunt .......... walk
//   a revealed Lantern must hide before it can walk again ...................................... hide
//   a Levy die steps one nation toward war; only nations at war fight ........................ war
//   a March die moves up to two armies one region; armies can stand together .................. march
//   a March die attacks next door: dice hit on 5 or 6, a battle ends the fight ................. fight
//   a Levy die raises troops in a town of a nation at war; an elite takes two hits ............ muster
//   a Decree die draws a card (hand limit 6) ..................................................... draw
// NOT taught here (gaps): hunt tiles and taint damage, sieges, leaders and re-rolls, Gloam side dice, Will of the Dawn, minions, the Ashen Road, event card play, victory points.
(function () {
  if (!window.GXST) return;
  var $ = function (s) { return document.querySelector(s); };
  var L = { n: 0, base: 0, on: false };
  var ready = function () { return typeof G !== 'undefined' && typeof startGame === 'function' && typeof UI !== 'undefined' && typeof render === 'function' && typeof MV !== 'undefined' && typeof newGame === 'function' && !!window.TN && !!window.FG; };
  var usedN = function () { return G.used.D.filter(Boolean).length; };
  var elites = function (rid) { var a = G.A[rid], t = 0; if (a) for (var n in a) t += a[n][1]; return t; };
  var tokOf = function (rid, side) { return function () { return document.getElementById('tok-' + rid + '-' + side) || $('[data-tap="s:' + rid + '"]'); }; };
  var dieOf = function (f) { return function () { return [].filter.call(document.querySelectorAll('#t2tray .t2d[data-i]'), function (e) { return G.dice.D[+e.getAttribute('data-i')] === f; })[0]; }; };   // the lessons are played on the same table as the war (desk.js, turn.js): the die, the piece itself, the slip
  var slip = function () { return $('#twActs .gold'); }, pop = function (w) { return [].filter.call(document.querySelectorAll('#dkPop button'), function (b) { return b.textContent.indexOf(w) >= 0; })[0]; };
  var place = function (rid) { return $('#tok-' + rid + '-D') || $('#tok-' + rid + '-G') || $('[data-tap="s:' + rid + '"]') || document.getElementById('rg-' + rid); };
  var steps = function () { return G.log.filter(function (e) { return e.k === 'company' && /moves on/.test(e.x); }).length; };
  // build the real game, then overwrite the table: Dawn dice (the Gloam has none, so the rival never acts), nations, armies, Lantern, hand
  function stage(sp) {
    try { GX.close(); } catch (e) { } try { GXH.setEnabled(false); GXH.hide(); } catch (e) { } try { if (window.TUT) TUT.stop(); } catch (e) { }
    UI.fast = false; AIDELAY = 20; window.ANIM = false;
    startGame({ side: 'D', level: 'easy', seed: sp.seed || 11, mode: 'lesson', noGoal: true }); clearTimeout(UI.timer); UI.due = 0;
    L.on = true; L.n = 0;
    G.phase = 'act'; G.act = 'D'; G.pend = null; G.dice = { D: sp.dice.slice(), G: [] }; G.used = { D: sp.dice.map(function () { return false; }), G: [] }; G.hb = { g: sp.hunt || 0, d: 0 };
    G.hand.D = (sp.hand || []).slice(); G.hand.G = [];
    G.F.hid = sp.hid !== false; G.F.tried = false; G.F.moved = 0; G.F.declared = true;
    Object.keys(sp.pol || {}).forEach(function (k) { G.pol[k].s = sp.pol[k][0]; G.pol[k].a = sp.pol[k][1]; });
    Object.keys(sp.A || {}).forEach(function (r) { if (sp.A[r]) G.A[r] = sp.A[r]; else delete G.A[r]; });
    if (sp.focus) setTimeout(function () { try { if (L.on && !DIR.busy() && !G.pend) PH.look([sp.focus].concat(sp.near || []), .8); } catch (e) { } }, 1100);   // a phone goes to where the lesson happens
    UI.hold = false; UI.die = null; UI.src = null; UI.sub = null; UI.asFace = null;
    SIMPLE.pending = null; SIMPLE.checkT = SIMPLE.rollT = G.turn; T2.sel = -1; T2.from = null; SIMPLE.cur = SIMPLE.decide();
    render(); L.base = sp.base ? sp.base() : 0;
  }
  var lessons = [
    { id: 'walk', title: 'Carry the relic', rule: 'An Envoy die walks the relic one step. Dice in the Watch box may find it: then it takes corruption, or he sees where it is.', par: 5,
      goal: 'Walk the relic 4 steps. You have 6 Envoy dice.',
      setup: function () { stage({ dice: ['C', 'C', 'C', 'C', 'C', 'C'], hunt: 1, focus: 'lanternvale', base: steps }); },
      success: function () { return !G.pend && !SIMPLE.pending && steps() >= L.base + 4; },
      fail: function () { return usedN() === 6 && !G.pend && !SIMPLE.pending && steps() < L.base + 4 ? 'All six dice are used, and the relic is ' + (4 - steps() + L.base) + ' short. In the war you would rest and go on next round, when the Watch starts again.' : false; },
      hints: ['Touch the relic itself. The slip says how likely it is found.', { say: 'Touch the relic, read the slip, then press the gold button.', target: function () { return slip() || document.getElementById('company'); } }],
      debrief: 'Every step of one round makes the next one riskier. Next round the count starts again: that is why you rest.' },
    { id: 'hide', title: 'Hide the relic', rule: 'When the Watch has seen the relic, it cannot walk. Hiding it again costs an Envoy die.', par: 1,
      goal: 'Hide the relic again.',
      setup: function () { stage({ dice: ['C', 'M', 'E'], hid: false, focus: 'lanternvale' }); },
      success: function () { return G.F.hid; },
      fail: function () { return usedN() > 0 && !G.F.hid ? 'That die cannot hide the relic. The hooded Envoy die does.' : false; },
      hints: ['Touch the relic: which die comes up?', { say: 'Touch the relic, then the gold button.', target: function () { return slip() || document.getElementById('company'); } }],
      debrief: 'Hidden again. With the next Envoy die it can walk.' },
    { id: 'war', title: 'Wake a nation', rule: 'A Levy die steps one nation closer to war. Only nations at war can fight or muster troops.', par: 1,
      goal: 'Bring Golden City to war.',
      setup: function () { stage({ dice: ['M', 'C', 'E'], pol: { au: [1, true], gr: [3, true], df: [3, false] }, focus: 'citadel' }); },
      success: function () { return G.pol.au.s === 0; },
      fail: function () { return usedN() > 0 && G.pol.au.s > 0 ? 'That was another nation. The Golden City is one step from war: call it.' : false; },
      hints: ['The road to war stands at your edge. Which of your nations is one step away?', { say: 'Touch the Golden City sign on the road to war, or its capital Chrysopolis.', target: function () { return slip() || $('#dkObj .nt[data-n="au"]') && innerWidth > innerHeight && $('#dkObj .nt[data-n="au"]') || place('citadel'); } }],
      debrief: 'Golden City is at war: its armies can attack and its cities raise troops.' },
    { id: 'march', title: 'March an army', rule: 'A Legion die moves up to two armies, one place each. Touch an army, then a lit place next to it.', par: 1,
      goal: 'Move the Golden City army from Chrysopolis to Porthmos.',
      setup: function () { stage({ dice: ['X', 'C', 'E'], pol: { au: [0, true] }, A: { citadel: { au: [3, 1, 1] }, crossing: null }, focus: 'citadel', near: ['crossing'] }); },
      success: function () { return !!G.A.crossing && units(G.A.crossing) >= 4; },
      fail: function () { return usedN() > 0 && !(G.A.crossing && units(G.A.crossing) >= 4) && (!G.pend || G.pend.h !== 'amove') ? 'The whole army did not reach Porthmos. Touch the army, then the lit Porthmos.' : false; },
      hints: ['Touch the army itself: the right die comes up.', { say: 'Touch the army at Chrysopolis, then Porthmos, then the gold button.', target: function () { return pop('March') || slip() || place(T2.from ? 'crossing' : 'citadel'); } }],
      debrief: 'The whole army stepped to Porthmos: one die, one region.' },
    { id: 'fight', title: 'Attack next door', rule: 'A Legion die attacks an enemy army next to yours. Each troop throws a die, five at most: 5 or 6 hits.', par: 1,
      goal: 'Defeat the lone Night Court army next to Pontika.',
      setup: function () { stage({ dice: ['X', 'C', 'E'], pol: { hl: [0, true] }, A: { ferrystone: { hl: [4, 1, 0] }, drakeford: { pt: [1, 0, 0] } }, focus: 'ferrystone', near: ['drakeford'] }); },
      success: function () { return !G.pend && !armyAt(G, 'drakeford', 'G') && G.stats.battles > 0; },
      fail: function () { return usedN() > 0 && !G.pend && G.stats.battles === 0 ? 'No fight happened. Touch your army, then the red one next to it.' : (G.stats.battles > 0 && !G.pend && armyAt(G, 'drakeford', 'G') ? 'The enemy held. Gather more troops before you strike.' : false); },
      hints: ['Touch your army next to the red one.', { say: 'Touch your army at Pontika, then the red one. Then throw your dice.', target: function () { return $('#t2bt .bbt') || pop('attack') || place(T2.from ? 'drakeford' : 'ferrystone'); } }],
      debrief: 'Five troops against one: the dice decide, and numbers win.' },
    { id: 'muster', title: 'Raise a cataphract', rule: 'A Levy die raises troops in a town of a nation at war. A Cataphract takes two hits.', par: 1,
      goal: 'Raise an armoured rider (cataphract) at Chrysopolis.',
      setup: function () { stage({ dice: ['M', 'C', 'E'], pol: { au: [0, true] }, focus: 'citadel', base: function () { return elites('citadel'); } }); },
      success: function () { return elites('citadel') > L.base; },
      fail: function () { var g = G.pend && G.pend.h === 'recruit' ? G.pend.d.got : null; if (g && g.length && g[0].k !== 'e') return 'A Skutatos takes only one hit. A Cataphract takes two: pick Cataphract.'; return usedN() > 0 && !G.pend && elites('citadel') <= L.base ? 'No Cataphract was raised. Touch Chrysopolis, then the armoured rider.' : false; },
      hints: ['Touch the city itself. Which troops may join there?', { say: 'Touch Chrysopolis, then the armoured rider.', target: function () { return pop('rider') || place('citadel'); } }],
      debrief: 'A Cataphract stands at Chrysopolis and takes two hits.' },
    { id: 'draw', title: 'Draw a card', rule: 'The raven Decree die draws a card. You may hold six.', par: 1,
      goal: 'Draw one card.',
      setup: function () { stage({ dice: ['E', 'C', 'M'], hand: [], focus: 'lanternvale', base: function () { return G.hand.D.length; } }); },
      success: function () { return G.hand.D.length > L.base; },
      fail: function () { return usedN() > 0 && G.hand.D.length <= L.base && !G.pend ? 'That die drew nothing. The raven Decree die draws a card.' : false; },
      hints: ['Which die has a raven?', { say: 'Touch one of the two decks (on the phone they lie in "Your cards"), then the gold button.', target: function () { return slip() || $('#t2zoom [data-draw]') || innerWidth > innerHeight && $('#dkObj .dkb') || $('#dkObj .hand') || dieOf('E')(); } }],
      debrief: 'A card in hand: play it later with a Decree die.' }
  ];
  var go = function () {
    if (!ready() || typeof GXST.init !== 'function') { setTimeout(go, 200); return; }
    // lesson games never overwrite the player's saved game and show no result screen
    if (typeof save === 'function') { var os = save; save = function () { if (!GXST.active()) return os.apply(this, arguments); }; }
    var osr = showResult; showResult = function () { if (!GXST.active()) return osr.apply(this, arguments); };
    var oa = apply; apply = function (m, byAI) { try { if (L.on && GXST.active() && !byAI && m && m.t === 'die') L.n++; } catch (e) { } return oa.apply(this, arguments); };
    lessons.forEach(function (s) { s.moves = function () { return L.n; }; });
    var phone = innerWidth < 600;
    GXST.init({ game: 'gloamwar', scenarios: lessons, keepClear: ['#t2rim', '#phSheet'], settled: function () { return !!G && !UI.hold && !G.win && sideToAct(G) === 'D'; },
      phoneSlot: { before: '#phSheet', after: '#t2rim' } });
    window.GWLESSONS = { target: function () { var st = GXST.state(), l = st && st.phase === 'play' && lessons.filter(function (x) { return x.id === st.id; })[0], h = l && l.hints && l.hints.filter(function (x) { return x && x.target; }).pop(); try { return h ? h.target() : null; } catch (e) { return null; } }, first: function () { $('#title').classList.remove('on'); document.body.classList.remove('scr-on'); GXST.start(lessons[0].id); }, open: function () { try { TUT.stop(); } catch (e) { } if (!G) startGame({ side: UI.side, level: UI.level, noGoal: true }); $('#title').classList.remove('on'); document.body.classList.remove('scr-on'); GXST.picker(); } };
    // every old entry point opens the lesson picker
    TUT.lessons = startTutorial = function () { try { $('#title').classList.remove('on'); document.body.classList.remove('scr-on'); } catch (e) { } if (window.CAMP) CAMP.startChapter('c01'); };   // learning = chapter 1 on the real table (one game)
    /* phone portrait: the map and dock fill the screen, so a lesson starts as the one-line goal chip (tap it for Hint and Restart) */
    addEventListener('gxst', function (e) { var t = e.detail && e.detail.type; if ((t === 'start' || t === 'retry') && innerWidth <= 600 && innerHeight > innerWidth) { var shut = 0; [0, 350, 900].forEach(function (d) { setTimeout(function () { var b = $('.gxst-card .gxst-ib[aria-label="Minimise"]'); if (b && !shut && GXST.state().phase === 'play') { shut = 1; b.click(); } }, d); }); } });
    var lq = /[?&]lesson=(\w+)/.exec(location.search); if (lq) { try { $('#title').classList.remove('on'); document.body.classList.remove('scr-on'); } catch (e) { } GXST.start(lq[1]); }
    else if (/[?&]lessons=1/.test(location.search)) window.GWLESSONS.open();
  };
  setTimeout(go, 300);
})();
