/* Gloamwar page: board-first. Tap a die, pick what it does, then tap the glowing place on the map. The rival's moves play out one at a time. */
var G = null, AIDELAY = 260, ANIM = true;
var UI = { side: 'D', level: 'normal', die: null, src: null, split: 0, hold: false, timer: null, fast: /[?&]fast=1/.test(location.search), mode: 'quick', busy: false, lastEv: [] };
if (UI.fast) AIDELAY = 40;
var $ = function (s) { return document.querySelector(s); };
function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
function ico(name, fill, size) { return '<svg viewBox="0 0 512 512" width="' + (size || 22) + '" height="' + (size || 22) + '" aria-hidden="true"><path d="' + ICONS[name] + '" fill="' + (fill || 'currentColor') + '"/></svg>'; }
var FACE_ICON = { C: 'char', A: 'army', M: 'muster', X: 'helm', E: 'raven', W: 'will', Y: 'eye' };
// each die reads at a glance: a coloured icon + one word in our own words, and a one-line tip the first time that face is tapped
var FACE_WORD = NAMES.dice;   // Envoy, March, Levy, Legion, Decree, Any, Watch
var FACE_INK = { C: '#1d2f5a', A: '#1d2f5a', M: '#1d2f5a', X: '#1d2f5a', E: '#1d2f5a', W: '#1d2f5a', Y: '#1d2f5a' };   // one ink: the symbol tells the faces apart, the die's body tells the side
var FACE_TIP = { C: 'Envoy die: walk the Relic or move your heroes.', A: 'March die: move armies or attack.', M: 'Levy die: wake a nation for war or raise troops.',
  X: 'Legion die: rally OR march, your choice.', E: 'Decree die: draw or play an event card.', W: 'Any die: turn it into any face you need.', Y: 'Watch die: it goes to the Watch for the Relic.' };
function faceTip(f) { var k = 'gw-tip-' + f, seen = false; try { seen = !!localStorage.getItem(k); localStorage.setItem(k, '1'); } catch (e) { } if (!seen && FACE_TIP[f]) toast(FACE_TIP[f]); }
function sideName(s) { return s === 'D' ? 'Empire' : 'Night Court'; }
function rn(rid) { return REG[rid] ? REG[rid].n : rid; }
// ---------------------------------------------------------------- sound (synth, short)
var SND = { on: ls('gw-snd') !== false, ctx: null };
function sfx(k) {
  if (!SND.on || UI.fast) return; try { var C = SND.ctx || (SND.ctx = new (window.AudioContext || window.webkitAudioContext)()); var t = C.currentTime;
    var seq = { tap: [[300, .03, 'triangle']], move: [[180, .08, 'triangle'], [240, .06, 'triangle']], drum: [[90, .16, 'sine'], [70, .2, 'sine']], hit: [[140, .12, 'sawtooth']], win: [[392, .12, 'triangle'], [523, .14, 'triangle'], [659, .3, 'triangle']], lose: [[220, .3, 'sine'], [165, .45, 'sine']], hunt: [[880, .05, 'sine'], [660, .12, 'sine']], card: [[520, .05, 'triangle'], [700, .06, 'triangle']], taint: [[110, .22, 'sine'], [82, .3, 'sine']], horn: [[147, .2, 'sawtooth'], [196, .25, 'sawtooth'], [196, .55, 'sawtooth']] }[k] || [[440, .05, 'triangle']];
    seq.forEach(function (n, i) { var o = C.createOscillator(), g = C.createGain(); o.type = n[2]; o.frequency.value = n[0]; o.connect(g); g.connect(C.destination); var s = t + i * .08; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.16, s + .01); g.gain.exponentialRampToValueAtTime(.0001, s + n[1] + .06); o.start(s); o.stop(s + n[1] + .08); });
  } catch (e) { }
}
function buzz(ms) { try { if (window.GX && GX.buzz) GX.buzz(ms || 12); } catch (e) { } }
// ---------------------------------------------------------------- start
function startGame(o) {
  o = o || {}; clearTimeout(UI.timer); UI.due = 0;
  if (o.mode !== 'tut') { try { if (window.TUT) TUT.stop(); } catch (e) { } }
  UI.side = o.side || UI.side || 'D'; UI.level = o.level || UI.level || 'normal'; UI.mode = o.mode || 'quick'; UI.die = null; UI.src = null; UI.hold = false; UI.ended = false;
  AI.s = (o.seed || Date.now()) & 0xffff;
  G = newGame({ seed: o.seed || (Date.now() & 0x7fffffff), deal: o.war ? warDeal(o.war) : o.deal }); if (o.war) ls('gw-war', o.war);
  if (o.dice) G.flags.forceDice = o.dice;
  ['title', 'res'].forEach(function (id) { $('#' + id).classList.remove('on'); }); document.body.classList.remove('scr-on'); closeSheet(); battleClose();
  ls('gw-side', UI.side);
  MV.fit(); MV.focus(UI.side === 'D' ? 'lanternvale' : 'blackgate', MV.k0, false);
  render();
  if (UI.mode !== 'tut' && !UI.fast && !o.noGoal) { goalCard(function () { later(step, 200); }); return; }
  later(step, UI.fast ? 20 : 400);
}
function goalCard(done) {
  var d = UI.side === 'D', el = $('#battle');
  el.innerHTML = '<h3>' + (d ? 'You lead the Empire' : 'You command the Night Court') + '</h3><p class="bnote">' + (d ? 'Walk the relic to the Furnace, the red mountain.' : 'Chase the relic until its corruption reaches 12.') + '</p><p class="bnote">' + (d ? 'Or take 4 points of Night Court strongholds.' : 'Or take 10 points of Empire cities and strongholds.') + '</p><p class="bnote">Each turn: tap a die, then pick an action.</p><div class="row" style="justify-content:center"><button class="btn pri big" type="button" id="goalGo">Start</button></div>';
  el.classList.remove('on'); el.innerHTML = '';
  var c = document.getElementById('company'), cr = c ? c.getBoundingClientRect() : null;
  var b = bubble('<b>' + (d ? 'You lead the Empire' : 'You command the Night Court') + '</b><br>' + (d ? 'This is your Relic. Walk it to the Furnace (red mountain), or take 4 points of Night Court strongholds.' : 'Chase this relic until its corruption reaches 12, or take 10 points of Empire cities.') + '<br>Each turn: tap a die, then pick an action.<br><button class="btn pri" type="button" id="goalGo">Start</button>', cr || { left: 180, right: 220, top: 200, bottom: 240 }, { cls: 'goal' });
  $('#goalGo').onclick = function () { closeBubble(b); done(); };
}
function later(f, ms) { clearTimeout(UI.timer); UI.due = Date.now() + ms; UI.timer = setTimeout(function () { UI.due = 0; f(); }, ms); }
function human(s) { return s === UI.side; }
// ---------------------------------------------------------------- driver
function step() {
  if (!G) return;
  if (G.win) { render(); later(showResult, UI.fast ? 30 : 1100); return; }
  var s = sideToAct(G);
  if (!human(s)) { UI.hold = true; render(); later(aiStep, AIDELAY); return; }
  UI.hold = false;
  // auto-skip moves with no real choice
  var ms = validMoves(G);
  if (ms.length === 1 && G.pend && ['damage', 'battle'].indexOf(G.pend.h) < 0) { apply(ms[0], false, true); return; }
  // quick game: every step with no real decision plays itself (forced battle steps, a lone Stay hidden, a lone hunt choice)
  if (ms.length === 1 && UI.mode !== 'tut' && UI.mode !== 'lesson') { render(); later(function () { apply(ms[0], false, true); }, UI.fast ? 20 : 450); return; }
  render();
  try { if (window.GXH && UI.mode !== 'tut' && !(window.COACH && COACH.on) && !(window.GXT && GXT.active())) GXH.phase(phaseId()); } catch (e) { }
}
function aiStep() {
  if (!G || G.win) { step(); return; }
  var s = sideToAct(G); if (human(s)) { step(); return; }
  var m = AI.move(G, UI.level);
  if (!m) { console.warn('AI has no move'); return; }
  apply(m, true);
}
function apply(m, byAI, auto) {
  if (!byAI && window.ADV) ADV.asked = false;
  var before = G.pend && G.pend.h, snap = !byAI && !auto && window.COACH ? COACH.snap() : null;
  try { performMove(G, m); } catch (e) { console.error(e, m); }
  var evs = G.ev.slice(); G.ev = [];
  // a new gamer's first battle is scripted: one ringed action per step and they win it (B.luck; chapters only: in the wars every die is honest, the odds on screen are the true ones)
  if (G.scn && G.pend && G.pend.h === 'battle' && G.pend.d && !G.firstFought && UI.mode !== 'tut' && UI.mode !== 'lesson' && window.COACH && COACH.on && (G.pend.d.as === UI.side || G.pend.d.ds === UI.side)) { G.firstFought = true; G.pend.d.luck = UI.side; log(G, null, 'First battle: your troops fight with fire in their hearts', 'battle'); }
  if (byAI || evs.some(function (e) { return RANDOM_EV[e.k]; })) UI.undo = null; else if (snap) UI.undo = snap;
  UI.die = null; UI.src = null; UI.split = 0; UI.sub = null; UI.asFace = null;
  try { if (window.TUT && TUT.on) TUT.act({ type: 'event', what: 'move', m: m, evs: evs, side: byAI ? other(UI.side) : UI.side }); } catch (e) { }
  var wait = playEvents(evs, byAI); saveGame();
  render();
  later(step, UI.fast ? 20 : byAI ? Math.min(Math.max(AIDELAY, wait), 650) : Math.max(120, Math.min(wait, 900)));
}
/* score / damage floater over a region (or the Lantern): pops in under 300 ms, gone after ~1 s; skipped under the fake clock */
function floatAt(rid, text, cls) {
  if (UI.fast || document.documentElement.classList.contains('nofx') || !REG[rid]) return;
  try { var r = MV.rectOf(rid), e = mk('div', 'gwfl ' + (cls || ''), text); e.style.left = ((r.left + r.right) / 2) + 'px'; e.style.top = ((r.top + r.bottom) / 2) + 'px'; document.body.appendChild(e);
    requestAnimationFrame(function () { e.classList.add('up'); }); setTimeout(function () { e.classList.add('out'); }, 900); setTimeout(function () { e.remove(); }, 1200); } catch (x) { }
}
function cardFly(cid, side) {   // a played card shows its face, then flies to the board and fades (about 1 s; skipped under the fake clock)
  if (UI.fast || !window.cardHtml || !CARD[cid] || UI.mode === 'lesson') return; var old = document.querySelector('.cfly'); if (old) old.remove();
  var d = document.createElement('div'); d.className = 'cfly' + (side === UI.side ? '' : ' riv'); d.setAttribute('aria-hidden', 'true'); d.innerHTML = cardHtml(cid); document.body.appendChild(d);
  setTimeout(function () { d.classList.add('go'); }, 650); setTimeout(function () { d.remove(); }, 1150);
}
function playEvents(evs, byAI) {
  var wait = 0, said = null;
  evs.forEach(function (e) {
    switch (e.k) {
      case 'move': MV.flash(e.to); sfx('move'); if (byAI && !MV.seen(e.to)) MV.focus(e.to); said = said || sideName(e.s) + ' marches to ' + rn(e.to); wait = Math.max(wait, 650); break;
      case 'capture': capBanner(sideName(e.s) + ' takes ' + rn(e.rid), e.s); if (e.s === UI.side) pop(e.rid, VP[REG[e.rid].set] ? '★ +' + VP[REG[e.rid].set] + ' point' + (VP[REG[e.rid].set] > 1 ? 's' : '') : '★ region taken'); if (VP[REG[e.rid].set]) floatAt(e.rid, '+' + VP[REG[e.rid].set] + ' pt', e.s === 'G' ? 'g' : 'd'); MV.flash(e.rid); sfx('drum'); buzz(30); wait = Math.max(wait, 1100); break;
      case 'battle': sfx('drum'); if (!MV.seen(e.to)) MV.focus(e.to); break;
      case 'round': showRound(e); if (!(window.SIMPLE && SIMPLE.active())) wait = Math.max(wait, battleDice(e) + 700); if (e.B) { if (e.B.takenD) floatAt(e.to, '−' + e.B.takenD, 'hit'); if (e.B.takenA && e.from) floatAt(e.from, '−' + e.B.takenA, 'hit'); } wait = Math.max(wait, 1300); break;
      case 'hunt': if (e.rolls.length) { said = e.hits ? 'The Watch finds the Relic!' : 'The Watch misses the Relic'; sfx('hunt');
        var hd = window.SIMPLE && SIMPLE.active() ? 0 : DICE.roll([{ label: 'Watch', side: 'G', kind: 'd6', dice: e.rolls, need: e.need }], { kind: 'hunt', title: 'The Night Court hunts the Relic · ' + e.need + '+ finds it', result: e.hits ? 'Found! A watch tile is drawn' : 'Missed: the Relic slips by', hold: 1000 });
        wait = Math.max(wait, hd + 1100); } break;
      case 'tile': if (e.dmg > 0) floatAt(G.F.loc, '+' + e.dmg + ' corruption', 'g'); toast('Watch tile: ' + tileName(e.t) + (e.dmg > 0 ? ' · ' + e.dmg + ' corruption' : ''), true); wait = Math.max(wait, 1200); break;
      case 'reveal': toast('The Relic is revealed!', true); break;
      case 'card': cardFly(e.c, e.s); if (e.s !== UI.side) { toast(sideName(e.s) + ' plays ' + CARD[e.c].n, e.s === 'G'); wait = Math.max(wait, 1300); } sfx('card'); break;
      case 'recruit': MV.flash(e.rid); floatAt(e.rid, '+troops', NATIONS[e.nat].side === 'G' ? 'g' : 'd'); said = said || NATIONS[e.nat].short + ' musters at ' + rn(e.rid); wait = Math.max(wait, 500); break;
      case 'pol': said = said || NATIONS[e.n].n + ': ' + polText(G, e.n); wait = Math.max(wait, 600); break;
      case 'company': MV.flash(e.rid); break;
      case 'death': if (!(UI.mode === 'camp' && !UI.fast && window.CAMPAIGN && CAMPAIGN.cast && CAMPAIGN.cast[e.c])) toast(CHARS[e.c].short + ' falls', CHARS[e.c].side !== 'G');   // in a chapter the cast's fall bubble (story.js) tells it wait = Math.max(wait, 1000); break;
      case 'char': toast(CHARS[e.c].side === 'G' ? CHARS[e.c].short + ' joins the Night Court: +1 die' : CHARS[e.c].short + ' rises again as the Empire\'s champion: +1 die', CHARS[e.c].side === 'G'); MV.flash(e.rid); wait = Math.max(wait, 1100); break;
      case 'rider': MV.flash(e.to); said = said || 'A Lamp Wraith flies to ' + rn(e.to); wait = Math.max(wait, 450); break;
      case 'road': toast('The Relic reaches the Furnace Road', false); break;
      case 'roll': said = 'New dice rolled'; UI.rolled = true; wait = Math.max(wait, actionDice(e) + 500); break;
    }
  });
  if (said) UI.say = said;
  return UI.fast ? 20 : wait;
}
/* the dice moments (dice.js draws them): action dice at the start of the turn, battle rounds */
function actionDice(e) {
  if (!e.D) return 0; var me = UI.side, them = other(me), list = function (s) { return s === 'G' ? e.G.concat(Array(e.gz || 0).fill('Y')) : e.D; };
  var rows = [{ label: 'You', side: me, dice: list(me) }, { label: sideName(them), side: them, dice: list(them), note: them === 'G' && e.gz ? e.gz + ' eye' + (e.gz > 1 ? 's' : '') + ' join the Watch' : '' }];
  if (me === 'G' && e.gz) rows[0].note = e.gz + ' eye' + (e.gz > 1 ? 's' : '') + ' join the Watch';
  var t = DICE.roll(rows, { kind: 'act', title: 'Turn ' + G.turn + ': the dice are cast', hold: 1100 });
  if (human(me)) setTimeout(function () { DICE.explain(me, list(me)); }, t + 1300);
  return t;
}
function battleDice(e) {
  var L = e.B; if (!L || !L.ra) return 0; var as = e.as || 'D', ds = other(as);
  return DICE.roll([{ label: sideName(as) + ' attacks', side: as, kind: 'd6', dice: L.ra.r, need: L.ra.need, rr: L.ra.rr },
    { label: sideName(ds) + ' defends', side: ds, kind: 'd6', dice: L.rd.r, need: L.rd.need, rr: L.rd.rr }],
    { kind: 'battle', title: 'Battle at ' + rn(e.to) + ' · round ' + L.round, result: sideName(as) + ' ' + L.hA + (L.hA === 1 ? ' hit' : ' hits') + ' · ' + sideName(ds) + ' ' + L.hD + (L.hD === 1 ? ' hit' : ' hits'), hold: 1000 });
}
function capBanner(t, s) { if (UI.fast || UI.mode === 'lesson' || UI.mode === 'tut') { toast(t + '!', s === 'G'); return; } var e = $('#gwban'); if (!e) return; e.textContent = t; e.className = 'on cap ' + (s === 'G' ? 'g' : 'd'); clearTimeout(UI.bt); UI.bt = setTimeout(function () { e.className = ''; }, 1300); }
function pop(rid, text) { if (UI.fast || !REG[rid]) return; try { var r = MV.rectOf(rid), e = mk('div', 'gwpop', text); e.style.left = ((r.left + r.right) / 2) + 'px'; e.style.top = (r.top - 10) + 'px'; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 1200); sfx('win'); } catch (x) { } }
function banner(t) { if (UI.fast || UI.mode === 'lesson' || UI.mode === 'tut') return; var e = $('#gwban'); if (!e) return; e.textContent = t; e.className = 'on'; clearTimeout(UI.bt); UI.bt = setTimeout(function () { e.classList.remove('on'); }, 1100); }
function toast(t, red) { var e = $('#toast'); e.textContent = t; e.className = 'on' + (red ? ' g' : ''); clearTimeout(UI.tt); UI.tt = setTimeout(function () { e.className = ''; }, UI.fast ? 50 : 4500); e.onclick = function () { e.className = ''; }; }
function phaseId() { if (!G) return null; if (G.pend) return G.pend.h; return G.phase; }
// ---------------------------------------------------------------- render
function render() {
  if (!G) return;
$('#vD').textContent = vpOf(G, 'D') + '/' + VPWIN.D; $('#vG').textContent = vpOf(G, 'G') + '/' + VPWIN.G;
  $('#vT').textContent = G.F.taint + '/12'; $('#tBar').style.width = (G.F.taint / 12 * 100).toFixed(0) + '%';
  ['D', 'G'].forEach(function (sd) { var u = 0, n = 0; Object.keys(G.A).forEach(function (r) { var a = G.A[r]; if (armySide(a) === sd && units(a)) { u += units(a); n++; } }); $('#s' + sd).innerHTML = u + ' troops<br>' + n + ' regions'; $('#c' + sd).classList.toggle('me', sd === UI.side); });
  phaseBanner();
  var s = sideToAct(G), me = UI.side, ms = human(s) && !UI.hold ? validMoves(G) : [];
  var hl = { regions: [], tokens: [] };
  var acts = [], msg = '';
  if (!human(s) || UI.hold) {
    msg = '<span class="who">' + sideName(s) + '</span> is thinking…';
    if (UI.say) msg = '<span class="who">' + UI.say + '</span>';
  } else if (G.pend) { var r = pendUI(ms, hl, acts); msg = r; }
  else if (G.phase === 'company') msg = companyUI(ms, hl, acts);
  else if (G.phase === 'hunt') msg = huntUI(ms, acts);
  else if (G.phase === 'act') msg = actUI(ms, hl, acts);
  if (G.win) msg = G.win.side === me ? 'Victory!' : 'Defeat';
  $('#msg').innerHTML = '<span id="vturn">T' + G.turn + '</span>' + msg;
  if (window.COACH && COACH.canUndo() && !G.pend) acts.push({ t: 'Undo', s: 'take back your move', key: 'undo', cls: 'low', f: function () { COACH.undo(); } });
  if (window.ADV && COACH.active() && COACH.on && !ADV.on() && !G.win) acts.push({ t: 'Advise', s: 'what would a veteran do?', key: 'adv', cls: 'low', f: ADV.ask });
  renderDice(ms); renderActs(acts); renderTabs(ms);
  MV.render(G, hl, me);
  if (G.pend && G.pend.h === 'battle') battleRender(ms); else if (!UI.roundShow) battleClose();
  if (UI.sheet) refreshSheet();
  if (window.closeRCard && !UI.keepCard) closeRCard();
  if (window.COACH) { if (human(s) && !UI.hold) COACH.draw(); else COACH.hide(); }
  if (UI.banT !== G.turn && G.turn > 0 && !G.win) { UI.banT = G.turn; banner('Turn ' + G.turn); }
  markNext();
  if (window.ADV) setTimeout(ADV.turnNote, UI.fast ? 0 : 900);
  var ft = G.scn && G.scn.feat, has = function (f) { return !ft || ft.indexOf(f) >= 0; };   // campaign: parts not yet taught stay out of the dock
  $('#tCards').style.display = has('cards') ? '' : 'none'; $('#tNat').style.display = has('politics') ? '' : 'none';
  var lb = document.querySelector('#acts .act[data-key="lamp"]'); if (lb && !has('lamps')) lb.style.display = 'none';
  var me2 = UI.side, gD = me2 === 'D', bar = function (t, v, mx) { return '<div class="gl"><span>' + t + '</span><b>' + v + '/' + mx + '</b><em><u style="width:' + Math.min(100, v / mx * 100).toFixed(0) + '%"></u></em></div>'; };
  $('#recent').innerHTML = '<h4>Your goal</h4><div class="gmm">' + miniMap() + '<div class="gbars">' + (gD ? bar('Furnace road steps', Math.max(0, G.F.road), ROAD_STEPS) + bar('Night Court points taken', vpOf(G, 'D'), VPWIN.D) + bar('Corruption on the Relic', G.F.taint, TAINT_MAX) : bar('Corruption on the Relic', G.F.taint, TAINT_MAX) + bar('Empire points taken', vpOf(G, 'G'), VPWIN.G) + bar('Your points taken', vpOf(G, 'D'), VPWIN.D)) + '</div></div>'
    + '<h4>Last moves</h4>' + G.log.filter(function (l) { return l.k !== 'turn' && !/^Dice:/.test(l.x); }).slice(-6).reverse().map(function (l) { return '<p class="' + (l.s === 'G' ? 'g' : l.s === 'D' ? 'd' : '') + '">' + l.x + '</p>'; }).join('');
}
/* PC side panel mini-map: every region in its side colour, the Lantern (Dawn only, or once revealed) and the coach's target; tap = pan the big map there */
var MM_D = null;
function miniMap() {
  if (!MM_D) { MM_D = {}; REGIONS.forEach(function (r) { MM_D[r.id] = polyD(r.poly); }); }
  var tg = window.MV && MV.target, h = '<svg class="mm" viewBox="0 0 ' + MAPW + ' ' + MAPH + '" role="img" aria-label="Mini-map: blue is the Empire, red is the Night Court">';
  REGIONS.forEach(function (r) { var c = r.nat ? controller(G, r.id) : null; h += '<path data-r="' + r.id + '" d="' + MM_D[r.id] + '" fill="' + (c === 'D' ? '#2f6bd6' : c === 'G' ? '#c4241c' : '#b3aa8c') + '" stroke="#1a120a" stroke-width="3"/>'; });
  if (tg && MM_D[tg]) h += '<path class="mmt" d="' + MM_D[tg] + '"/>';
  if (G.F && (UI.side === 'D' || !G.F.hid) && REG[G.F.loc]) h += '<circle cx="' + REG[G.F.loc].x + '" cy="' + REG[G.F.loc].y + '" r="34" fill="#ffcf5a" stroke="#1a120a" stroke-width="8"/>';
  return h + '</svg>';
}
document.addEventListener('click', function (e) { var p = e.target.closest && e.target.closest('.mm path[data-r]'); if (p && window.MV) MV.focus(p.getAttribute('data-r'), Math.max(MV.k, .7), true); });
/* the ONE next action: the same AI.move the hint bulb and the computer use, mapped to the die / button / region to tap */
function nextMove() {
  if (!G || G.win || UI.hold || !human(sideToAct(G)) || UI.mode === 'tut' || UI.mode === 'lesson' || UI.fast) return null;
  var k = G.turn + '|' + G.log.length + '|' + G.phase + '|' + (G.pend ? G.pend.h : '') + '|' + G.used[UI.side].join();
  if (UI.hk !== k) { UI.hk = k; try { UI.hm = AI.move(JSON.parse(JSON.stringify(G)), 'normal'); } catch (e) { UI.hm = null; } }
  return UI.hm;
}
function nextSel(m) {
  if (!m) return null; var reg = function (r) { return r ? '#rg-' + r : null; };
  if (m.t === 'die') {
    if (UI.die == null) return '#mydice .die[data-is~="' + m.i + '"]';
    if (G.dice[UI.side][UI.die] !== G.dice[UI.side][m.i]) return null;
    if (UI.src) return reg(m.from);
    if (UI.sub) return '#acts .act[data-key="' + (m.a === 'dip' ? 'dip-' + m.n : 'draw-' + m.d) + '"]';
    return '#acts .act[data-key="' + m.a + '"]';
  }
  if (m.t === 'declare') return reg(m.to);
  if (G.phase === 'hunt' && m.n != null) return '#acts .act[data-key="hunt' + m.n + '"]';
  if (m.t === 'cdone' || m.t === 'pass' || m.t === 'road') return '#acts .act[data-key="' + (m.t === 'road' ? 'road' : m.t) + '"]';
  return null;
}
function markNext() {
  document.querySelectorAll('.next').forEach(function (e) { e.classList.remove('next'); });
  var e = null; if (UI.mode === 'lesson') { try { e = window.GWLESSONS && GWLESSONS.target(); } catch (x) { } }   // a lesson rings its own one target
  else if (!(window.COACH && COACH.on)) { var sel = nextSel(nextMove()); e = sel && document.querySelector(sel); }   // the coach (guide.js) owns the ring in a game
  if (e && e.classList) e.classList.add('next');
}
/* the dice tray: one chip per face (same faces are the same die), with how many are left, the word and what it is for.
   A face with nothing to do is dimmed and says so; used faces slide off. */
function renderDice(ms) {
  var me = UI.side, them = other(me), d = $('#mydice'); d.innerHTML = '';
  var rolled = UI.rolled; UI.rolled = false;
  var dice = G.dice[me] || [], used = G.used[me] || [], groups = [], by = {}, prev = UI.dleft || {}; UI.dleft = {};
  dice.forEach(function (f, i) { var g = by[f]; if (!g) { g = by[f] = { f: f, idx: [], left: [] }; groups.push(g); } g.idx.push(i); if (!used[i]) g.left.push(i); });
  var act = G.phase === 'act' && !G.pend && human(sideToAct(G)) && !UI.hold, selF = UI.die != null ? dice[UI.die] : null;
  groups.forEach(function (g, gi) {
    var f = g.f, n = g.left.length, can = act && n > 0, i0 = n ? g.left[0] : g.idx[0];
    var legal = can && ms.some(function (m) { return m.t === 'die' && g.left.indexOf(m.i) >= 0 && m.a !== 'skip'; });
    var useTxt = !n ? '' : can && !legal ? 'no legal move' : DICE.short(me, f);
    var b = mk('button', 'die lab' + (me === 'G' ? ' gside' : '') + (!n ? ' used' : '') + (can ? ' can' : '') + (can && !legal ? ' no' : '') + (selF === f && n ? ' sel' : ''),
      '<span class="dface">' + ico(FACE_ICON[f], FACE_INK[f] || '#1f1812', 34) + (g.idx.length > 1 && n ? '<em class="dn">×' + n + '</em>' : '') + '</span><span class="dw">' + DICE.word(f) + '</span><span class="du">' + useTxt + '</span>');
    b.title = DICE.use(me, f); UI.dleft[f] = n;
    b.type = 'button'; if (rolled && !UI.fast) { b.classList.add('roll'); b.style.animationDelay = (gi * 70) + 'ms'; }
    if (!UI.fast && prev[f] != null && prev[f] > n) { var gh = mk('i', 'ghost', ico(FACE_ICON[f], FACE_INK[f] || '#1f1812', 30)); b.appendChild(gh); }
    b.setAttribute('aria-label', DICE.word(f) + ' die' + (n > 1 ? ', ' + n + ' left' : '') + ': ' + (useTxt === 'no legal move' ? 'no legal move' : DICE.use(me, f)));
    b.dataset.i = i0; b.dataset.f = f; b.dataset.is = g.left.join(' '); b.dataset.n = n;
    b.onclick = function () {
      if (!can) { toast(!n ? 'Those dice are used' : 'Wait for your turn'); return; }
      if (!tutOk({ type: 'tap', what: 'die', f: f, i: i0 })) return; sfx('tap');
      if (!legal) toast(DICE.word(f) + ': no legal move now. You can only skip it.');
      UI.die = selF === f ? null : i0; UI.src = null; UI.sub = null; UI.asFace = null; render();
    };
    d.appendChild(b);
  });
  var r = $('#rdice'); r.innerHTML = '';
  (G.dice[them] || []).forEach(function (f, i) { var e = mk('span', 'die mini' + (them === 'G' ? ' gside' : '') + (G.used[them][i] ? ' used' : ''), ico(FACE_ICON[f], FACE_INK[f] || '#1f1812', 21)); e.title = 'Rival die: ' + (FACE_WORD[f] || FACE_NAME[f]); r.appendChild(e); });
  $('#hunt').innerHTML = ico('eye', '#9a2117', 20) + '<span>Watch ' + G.hb.g + (G.hb.d ? ' +' + G.hb.d : '') + '</span>'; $('#rlab').textContent = sideName(them) + ' dice';
}
function renderActs(acts) {
  var a = $('#acts'); a.innerHTML = '';
  acts.forEach(function (x) { var b = mk('button', 'act' + (x.cls ? ' ' + x.cls : ''), '<b>' + x.t + '</b>' + (x.s ? '<small>' + x.s + '</small>' : '')); b.type = 'button'; if (x.id) b.id = x.id; if (x.dis) b.disabled = true; b.dataset.key = x.key || ''; b.onclick = function () { if (!tutOk({ type: 'tap', what: 'act', key: x.key })) return; sfx('tap'); x.f(); }; a.appendChild(b); });
}
/* iPhone Safari: keep the visible viewport and the real safe-area insets on <html> (the shell's own values can double count the toolbar) */
var _probe;
function envPx(side) { try { if (!_probe) { _probe = document.createElement('div'); _probe.style.cssText = 'position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none'; document.body.appendChild(_probe); } _probe.style.height = 'env(safe-area-inset-' + side + ',0px)'; return _probe.getBoundingClientRect().height || 0; } catch (e) { return 0; } }
function chromeVars() {
  try {
    var vv = window.visualViewport, r = document.documentElement.style, h = vv ? vv.height : innerHeight, t = vv ? vv.offsetTop : 0;
    var hidden = Math.max(0, innerHeight - h - t);   // browser toolbar already covering the bottom of the layout viewport
    r.setProperty('--vvh', h + 'px'); r.setProperty('--vvt', t + 'px');
    var out = Math.max(0, (innerWidth > innerHeight ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height)) - innerHeight);   // screen height the host app or browser already took: an inset inside it is not ours (owner 21 Dec: a black band of 116px on top)
    r.setProperty('--sat', Math.min(62, Math.max(0, envPx('top') - t - out)) + 'px');
    r.setProperty('--sab', Math.min(40, Math.max(0, envPx('bottom') - hidden)) + 'px');
  } catch (e) { }
}
try { if (window.visualViewport) { visualViewport.addEventListener('resize', chromeVars); visualViewport.addEventListener('scroll', chromeVars); } addEventListener('orientationchange', function () { setTimeout(chromeVars, 200); }); } catch (e) { }
function phaseBanner() {
  var s = sideToAct(G), ph = G.pend ? (G.pend.h === 'battle' ? 'Battle' : 'Action') : { company: 'Relic', hunt: 'Watch', act: 'Action', over: 'Game over' }[G.phase] || 'Action';
  var who = G.win ? '' : human(s) ? 'Your turn' : sideName(s) + "'s turn", order = ['Relic', 'Watch', 'Action'], cur = ph === 'Battle' ? 2 : order.indexOf(ph);
  var me = UI.side, used = (G.used[me] || []).filter(Boolean).length, tot = (G.dice[me] || []).length;
  $('#phT').textContent = 'Turn ' + G.turn + ' · ' + ph + ' phase' + (who ? ' · ' + who : '') + (ph === 'Action' && tot ? ' · ' + (tot - used) + ' dice left' : '');
  if (G.scn && window.CAMP && CAMP.goal) $('#phT').textContent = CAMP.goal(G);   // campaign: the chapter goal and turn limit replace the phase line
  $('#phT').className = human(s) && !UI.hold ? 'mine' : '';
  $('#phS').innerHTML = order.map(function (o, i) { return '<i class="' + (i < cur ? 'done' : i === cur ? 'on' : '') + '" title="' + o + '"></i>'; }).join('');
}
function renderTabs(ms) {
  var n = G.hand[UI.side].length, canPlay = ms.some(function (m) { return m.a === 'card' && (UI.die == null || m.i === UI.die); });
  var atWar = NAT_ORDER.filter(function (k) { return NATIONS[k].side === UI.side && G.pol[k].s === 0; }).length;
  $('#tCards').innerHTML = ico('event', '#fff', 26) + '<em>' + n + '</em>'; $('#tCards').classList.toggle('can', canPlay);
  $('#tNat').innerHTML = ico('strong', '#fff', 26) + '<em>' + atWar + '</em>'; $('#tNat').title = atWar + ' of your nations at war';
  $('#tComp').innerHTML = ico('lantern', '#fff', 26) + '<em>' + G.F.taint + '</em>'; $('#tComp').title = 'Relic: corruption ' + G.F.taint;
}
function tutOk(a) { try { if (window.TUT && TUT.on) TUT.act(a); } catch (e) { } return true; } /* the tutorial never blocks a tap */
// ---------------------------------------------------------------- phase UIs (return the one-line message)
function companyUI(ms, hl, acts) {
  var decl = ms.filter(function (m) { return m.t === 'declare'; });
  decl.forEach(function (m) { hl.regions.push(m.to); });
  UI.tap = function (kind, rid) { var m = decl.filter(function (x) { return x.to === rid; })[0]; if (m) { if (!tutOk({ type: 'tap', what: 'declare', rid: rid })) return; apply(m); return true; } };
  acts.push({ t: 'Keep hidden', s: 'move it later with a die', cls: 'pri', key: 'cdone', f: function () { apply({ t: 'cdone' }); } });
  ms.filter(function (m) { return m.t === 'road'; }).forEach(function () { acts.push({ t: 'Furnace Road', s: 'start the last 5 steps', cls: 'red', key: 'road', f: function () { apply({ t: 'road' }); } }); });
  ms.filter(function (m) { return m.t === 'guide'; }).forEach(function (m) { acts.push({ t: 'New guide: ' + CHARS[m.c].short, s: CHARS[m.c].short + ' leads the Relic', key: 'guide', f: function () { apply(m); } }); });
  var gm = ms.some(function (m) { return m.t === 'guide'; });
  return decl.length ? 'Tap a glowing region to place the Relic, or keep it hidden' : gm ? 'Your Relic starts hidden. Keep it hidden, or pick a new guide?' : 'Your Relic stays hidden. Tap Keep hidden to go on';
}
function huntUI(ms, acts) {
  var many = ms.length > 4;   // up to 8 choices (0-7 dice): one compact number row instead of 8 big buttons
  var tot = diceCount(G, 'G');   // each choice shows the trade-off: chance to find the Lantern on its next move vs dice left for the war
  ms.forEach(function (m) { var rk = m.n ? ADV.huntRisk(m.n) + '%' : '0%'; acts.push({ t: many ? String(m.n) : m.n + (m.n === 1 ? ' die' : ' dice'), s: many ? rk : 'find ' + rk + ' · ' + (tot - m.n) + ' for war', cls: many ? 'num' : '', key: 'hunt' + m.n, f: function () { apply(m); } }); });
  return 'Watch dice: % = chance to find the Relic';
}
var ACT_LABEL = { cmove: ['Walk the Relic', ''], chide: ['Hide the Relic', 'the rival loses sight of it'], csep: ['Send a hero off', 'one companion leaves the relic'], charmove: ['Move heroes', 'your heroes walk the map'], nzmove: ['Fly riders', 'Lamp Wraiths fly anywhere'],
  lmove: ['March with a strategos', 'an army with a strategos moves'], lattack: ['Attack with a strategos', 'strategos re-rolls misses'], amove: ['March armies', 'up to 2 armies, 1 step each'], attack: ['Attack', 'one army fights next door'], sortie: ['Break out', 'the trapped army fights'],
  recruit: ['Raise troops', 'new units in your towns'], draw: ['Draw a card', ''], card: ['Play a card', ''], skip: ['Skip this die', 'nothing happens'] };
var ACT_ICON = { cmove: 'foot', chide: 'hidden', csep: 'char', charmove: 'char', nzmove: 'wraith', lmove: 'leader', lattack: 'swords', amove: 'army', attack: 'swords', sortie: 'swords', recruit: 'muster',
  draw: 'event', card: 'event', skip: 'hourglass', dip: 'strong', pass: 'hourglass', cdone: 'hidden', road: 'volcano', undo: 'broken', back: 'boot' };
function actUI(ms, hl, acts) {
  var me = UI.side, F = G.F;
  if (UI.die == null) {
    G.dice[me].forEach(function (f, i) { if (!G.used[me][i]) hl.dice = 1; });
    ms.filter(function (m) { return m.t === 'pass'; }).forEach(function (m) { acts.push({ t: 'Pass', s: 'the rival acts first', key: 'pass', f: function () { apply(m); } }); });
    if (ms.some(function (m) { return m.t === 'lamp'; })) acts.push({ t: me === 'D' ? 'Imperial Lamp' : 'Dark Lamp', s: 'change one die', key: 'lamp', f: function () { lampPick(ms); } });
    UI.tap = function (kind, rid) { return false; };
    return 'Tap a die to see its uses';
  }
  var dms = ms.filter(function (m) { return m.t === 'die' && m.i === UI.die; }), f = G.dice[me][UI.die];
  // group by action
  var seen = {};
  if (UI.src && UI.src.kind === 'attackFrom') {   // choose which army attacks
    var am = dms.filter(function (m) { return m.a === UI.src.a; });
    am.forEach(function (m) { hl.tokens.push(tokId(m.from)); hl.regions.push(m.from); });
    UI.tap = function (kind, rid) { var m = am.filter(function (x) { return x.from === rid; })[0]; if (m) { apply(m); return true; } };
    acts.push({ t: 'Back', key: 'back', f: function () { UI.src = null; render(); } });
    return 'Tap an army with a dashed ring';
  }
  // the Will of the Dawn: first pick which face it becomes (or a hero)
  if (f === 'W' && !UI.asFace) {
    var faces = {}; dms.forEach(function (m) { if (m.as) faces[m.as] = 1; });
    [['C', NAMES.dice.C, 'walk the Relic, move heroes'], ['A', NAMES.dice.A, 'march or attack'], ['M', NAMES.dice.M, 'wake nations, raise troops'], ['E', NAMES.dice.E, 'draw or play cards']].forEach(function (x) { if (faces[x[0]]) acts.push({ t: x[1], s: x[2], ic: FACE_ICON[x[0]], key: 'as-' + x[0], cls: x[0] === 'C' ? 'pri' : '', f: function () { UI.asFace = x[0]; render(); } }); });
    dms.filter(function (m) { return m.a === 'hero'; }).forEach(function (m) { acts.push({ t: CHARS[m.c].short, s: 'rises at ' + rn(m.to), cls: 'red', key: 'hero-' + m.c, f: function () { apply(m); } }); });
    dms.filter(function (m) { return m.a === 'skip'; }).slice(0, 1).forEach(function (m) { acts.push({ t: 'Skip this die', s: 'nothing happens', key: 'skip', f: function () { apply(m); } }); });
    return 'Any die: pick the face it becomes';
  }
  if (f === 'W') { dms = dms.filter(function (m) { return m.as === UI.asFace; }); }
  if (UI.sub === 'dip' || UI.sub === 'draw') {
    dms.filter(function (m) { return m.a === UI.sub; }).forEach(function (m) {
      if (m.a === 'dip') acts.push({ t: NATIONS[m.n].short, s: polText(G, m.n) + ' → ' + (G.pol[m.n].s - 1 === 0 ? 'war' : (G.pol[m.n].s - 1) + ' away'), key: 'dip-' + m.n, f: function () { apply(m); } });
      else acts.push({ t: m.d[1] === 'C' ? 'Character deck' : 'Strategy deck', s: G.deck[m.d].length + ' cards left', key: 'draw-' + m.d, f: function () { apply(m); } });
    });
    acts.push({ t: 'Back', key: 'back', f: function () { UI.sub = null; render(); } });
    return UI.sub === 'dip' ? 'Which nation steps toward war?' : 'Draw from which deck?';
  }
  var skip = null;
  dms.forEach(function (m) {
    var a = m.a;
    if (a === 'skip') { skip = m; return; }
    if (a === 'dip' || a === 'draw') { if (seen[a]) return; seen[a] = 1; var n = dms.filter(function (x) { return x.a === a; });
      acts.push({ t: a === 'dip' ? 'Wake a nation' : 'Draw a card', s: a === 'dip' ? 'a nation moves 1 step to war' : 'cards win battles', key: a, f: function () { if (n.length === 1) apply(n[0]); else { UI.sub = a; render(); } } }); return; }
    if (a === 'minion' || a === 'hero') { acts.push({ t: CHARS[m.c].short, s: 'enters at ' + rn(m.to), cls: 'red', key: a + '-' + m.c, f: function () { apply(m); } }); return; }
    if (a === 'card') { if (seen.card) return; seen.card = 1; acts.push({ t: 'Play a card', s: dms.filter(function (x) { return x.a === 'card'; }).length + ' cards can be played', key: 'card', f: function () { openCards(); } }); return; }
    if (seen[a]) return; seen[a] = 1;
    var lab = ACT_LABEL[a] || [a, '']; var sub = lab[1];
    if (a === 'cmove') sub = F.road >= 0 ? 'step on the Furnace Road' : 'Watch risk ' + Math.round(riskOfMove(G) * 100) + '%';
    if ((a === 'attack' || a === 'lattack' || a === 'sortie') && window.ADV) { var ba = ADV.bestAttack(dms.filter(function (y) { return y.a === a; })); if (ba) sub = rn(ba.to) + ' · win ' + ba.p + '%'; }
    var x = { t: lab[0], s: sub, key: a, cls: a === 'cmove' || a === 'chide' ? 'pri' : '', f: null };
    if (a === 'attack' || a === 'lattack' || a === 'lmove' || a === 'sortie') { var cnt = dms.filter(function (y) { return y.a === a; }); x.f = function () { if (cnt.length === 1) apply(cnt[0]); else { UI.src = { kind: 'attackFrom', a: a }; render(); } }; }
    else x.f = function () { apply(m); };
    acts.push(x);
  });
  if (skip) acts.push({ t: 'Skip this die', s: 'nothing happens', key: 'skip', cls: dms.length === 1 ? 'pri' : 'low', f: function () { apply(skip); } });
  if (f === 'W') acts.push({ t: 'Back', key: 'back', f: function () { UI.asFace = null; render(); } });
  return DICE.word(f) + ' die: ' + (dms.length === 1 && skip ? 'nothing to do, skip it' : 'pick one use');
}
function tokId(rid) { var a = G.A[rid]; return 'tok-' + rid + '-' + (a ? armySide(a) : UI.side); }
function lampPick(ms) {
  var lm = ms.filter(function (m) { return m.t === 'lamp'; }); var acts = [];
  var faces = {}; lm.forEach(function (m) { (faces[m.f] = faces[m.f] || []).push(m); });
  Object.keys(faces).forEach(function (f) { var m = faces[f][0]; acts.push({ t: FACE_NAME[f], s: 'turn a die into it', key: 'lamp-' + f, f: function () { apply(m); } }); });
  acts.push({ t: 'Back', key: 'back', f: function () { render(); } });
  renderActs(acts); $('#msg').textContent = 'The Lamp turns a die into…';
}
// ---------------------------------------------------------------- pending UIs
function pendUI(ms, hl, acts) {
  var p = G.pend, d = p.d;
  UI.tap = function () { return false; };
  switch (p.h) {
    case 'discard': acts.push({ t: 'Pick a card', s: 'hand limit is 6', cls: 'pri', key: 'disc', f: function () { openCards(true); } }); if (!UI.sheet && !(window.SIMPLE && SIMPLE.active())) openCards(true); return 'Too many cards: discard one';
    case 'damage':
      ms.forEach(function (m) {
        if (m.t === 'taint') acts.push({ t: 'Take ' + d.dmg + ' corruption', s: 'now ' + G.F.taint + ' → ' + (G.F.taint + d.dmg) + ' of 12', cls: 'red', key: 'taint', f: function () { apply(m); } });
        else if (m.c === 'random' || CHARS[m.c]) acts.push({ t: m.c === 'random' ? 'A random hero' : CHARS[m.c].short + ' falls', s: m.c === 'random' ? 'cuts corruption by their level' : 'cuts ' + Math.min(d.dmg, CHARS[m.c].lv) + ' corruption', key: 'absorb-' + m.c, f: function () { apply(m); } });
      });
      return 'The Watch strikes: ' + d.dmg + ' corruption';
    case 'reveal': return regionPick(ms, 'to', hl, acts, 'Revealed: tap where the Relic is seen');
    case 'attack': var at = ms.filter(function (m) { return m.t === 'atk'; }), mine = units(atWarPart(G, G.A[d.from] || {}));   // each target: foes, win chance and expected losses (ADV.sim)
      at.forEach(function (m) { var r = ADV.sim(m, 16); acts.push({ t: rn(m.to), s: units(G.A[m.to] || {}) + ' foes' + (r ? ' · win ' + r.p + '%' + (r.lost >= 0.5 ? ' · −' + Math.round(r.lost) : '') : ''), key: 'atk-' + m.to, f: function () { apply(m); } }); });
      return regionPick(at, 'to', hl, acts, 'Attack with ' + mine + ': pick a target', ms.filter(function (m) { return m.t === 'cancel'; })[0]);
    case 'recruit': return recruitUI(ms, hl, acts);
    case 'amove': return twoStep(ms, 'mv', 'from', 'to', hl, acts, 'Tap an army to move', 'mvdone', 'Stop moving');
    case 'sep': return sepUI(ms, hl, acts);
    case 'charmove': return twoStep(ms, 'cm', 'c', 'to', hl, acts, 'Tap a hero to move', 'cmdone', 'Done');
    case 'nzmove': return twoStep(ms, null, null, 'to', hl, acts, 'Tap a rider to fly', 'nzdone', 'Done');
    case 'battle': return 'Battle at ' + rn(d.to);
    case 'effect': return effectUI(ms, hl, acts);
  }
  return '';
}
function regionPick(ms, key, hl, acts, text, cancel) {
  ms.forEach(function (m) { hl.regions.push(m[key]); var t = tokId(m[key]); hl.tokens.push(t); });
  UI.tap = function (kind, rid) { var m = ms.filter(function (x) { return x[key] === rid; })[0]; if (m) { apply(m); return true; } };
  if (cancel) acts.push({ t: 'Cancel', s: 'keep the die', key: 'cancel', f: function () { apply(cancel); } });
  return text;
}
function recruitUI(ms, hl, acts) {
  var recs = ms.filter(function (m) { return m.t === 'rec'; }), done = ms.filter(function (m) { return m.t === 'recdone'; })[0];
  var got = G.pend.d.got;
  if (UI.src && UI.src.kind === 'rec') {
    var here = recs.filter(function (m) { return m.rid === UI.src.rid; });
    here.forEach(function (m) { acts.push({ t: { r: 'Skutatos', e: 'Cataphract', l: REG[m.rid].nat === 'pt' ? 'Lamp Wraith' : 'Strategos' }[m.k], s: { r: '1 strength', e: '1 strength, takes 2 hits', l: 'adds a re-roll' }[m.k], cls: m.k === 'e' ? 'pri' : '', key: 'rec-' + m.k, f: function () { apply(m); } }); });
    acts.push({ t: 'Back', key: 'back', f: function () { UI.src = null; render(); } }); hl.sel = UI.src.rid;
    return 'Muster at ' + rn(UI.src.rid);
  }
  var rids = {}; recs.forEach(function (m) { rids[m.rid] = 1; }); Object.keys(rids).forEach(function (r) { hl.regions.push(r); });
  UI.tap = function (kind, rid) { if (!rids[rid]) return; var here = recs.filter(function (m) { return m.rid === rid; }); if (here.length === 1) apply(here[0]); else { UI.src = { kind: 'rec', rid: rid }; render(); } return true; };
  if (done) acts.push({ t: 'Done', s: 'muster no more', key: 'recdone', f: function () { apply(done); } });
  return got.length ? 'One more unit: tap a glowing town' : 'Tap a glowing town to muster';
}
function twoStep(ms, t, srcKey, dstKey, hl, acts, text, doneT, doneLabel) {
  var mv = ms.filter(function (m) { return t ? m.t === t : (m.t === 'nz' || m.t === 'cm'); }), done = ms.filter(function (m) { return m.t === doneT; })[0];
  var srcOf = function (m) { return m.t === 'nz' ? 'r:' + m.from : m.c ? 'c:' + m.c : 'r:' + m[srcKey]; };
  if (UI.src && UI.src.kind === 'two') {
    var mine = mv.filter(function (m) { return srcOf(m) === UI.src.id; });
    var dests = {}; mine.forEach(function (m) { (dests[m[dstKey]] = dests[m[dstKey]] || []).push(m); });
    Object.keys(dests).forEach(function (r) { hl.regions.push(r); });
    var hasSplit = mine.some(function (m) { return m.u && units(m.u) < units(G.A[m.from]); });
    UI.tap = function (kind, rid) { var opts = dests[rid]; if (!opts) { return false; } var m = opts.filter(function (x) { return !x.u || (UI.split ? units(x.u) < units(G.A[x.from]) : units(x.u) === units(G.A[x.from])); })[0] || opts[0]; if (!tutOk({ type: 'tap', what: 'dest', rid: rid })) return true; apply(m); return true; };
    if (hasSplit) acts.push({ t: UI.split ? 'Leave one: on' : 'Leave one: off', s: 'keep a skutatos behind', key: 'split', f: function () { UI.split = UI.split ? 0 : 1; render(); } });
    acts.push({ t: 'Back', key: 'back', f: function () { UI.src = null; render(); } });
    var sid = UI.src.id.split(':'); if (sid[0] === 'r') hl.selTok = tokId(sid[1]);
    return 'Tap where it goes';
  }
  var srcs = {}; mv.forEach(function (m) { srcs[srcOf(m)] = 1; });
  Object.keys(srcs).forEach(function (k) { var v = k.split(':'); if (v[0] === 'r') { hl.tokens.push(tokId(v[1])); hl.regions.push(v[1]); } else { var cl = G.C[v[1]]; if (REG[cl]) hl.regions.push(cl); } });
  UI.tap = function (kind, rid, extra) { var id = kind === 'c' ? 'c:' + rid : 'r:' + rid; if (kind === 'c' && !srcs[id]) { var c2 = Object.keys(srcs).filter(function (k) { return k.indexOf('c:') === 0 && G.C[k.slice(2)] === G.C[rid]; })[0]; if (c2) id = c2; } if (kind === 'r' && !srcs[id]) { var cc = Object.keys(srcs).filter(function (k) { return k.indexOf('c:') === 0 && G.C[k.slice(2)] === rid; })[0]; if (cc) id = cc; } if (!srcs[id]) return false; if (!tutOk({ type: 'tap', what: 'src', id: id })) return true; UI.src = { kind: 'two', id: id }; UI.split = 0; render(); return true; };
  if (done) acts.push({ t: doneLabel, s: 'end this action', key: doneT, f: function () { apply(done); } });
  return text;
}
function sepUI(ms, hl, acts) {
  if (UI.src && UI.src.kind === 'sep') {
    var mine = ms.filter(function (m) { return m.cs.join() === UI.src.cs; });
    return regionPick(mine, 'to', hl, acts, 'Tap where ' + (mine[0].cs.length > 1 ? 'they go' : CHARS[mine[0].cs[0]].short + ' goes'));
  }
  var groups = {}; ms.forEach(function (m) { groups[m.cs.join()] = m.cs; });
  Object.keys(groups).forEach(function (k) { var cs = groups[k]; acts.push({ t: cs.length > 1 ? 'Everyone' : CHARS[cs[0]].short, s: cs.length > 1 ? 'the whole Relic' : 'level ' + CHARS[cs[0]].lv + (cs[0] === guideOf(G) ? ' · guide' : ''), key: 'sep-' + k, f: function () { UI.src = { kind: 'sep', cs: k }; render(); } }); });
  return 'Who leaves the Relic?';
}
function effectUI(ms, hl, acts) {
  var d = G.pend.d, op = d.cur, c = CARD[d.cid];
  var reg = ms.filter(function (m) { return m.rid || m.r || m.to; });
  if (reg.length) {
    var key = function (m) { return m.t === 'eatk' ? m.to : m.rid || (m.r && m.r.replace('in:', '')) || m.to; };
    if (reg[0].t === 'eatk' && !UI.src) { var froms = {}; reg.forEach(function (m) { froms[m.from] = 1; }); if (Object.keys(froms).length > 1) { Object.keys(froms).forEach(function (r) { hl.regions.push(r); hl.tokens.push(tokId(r)); }); UI.tap = function (k, rid) { if (froms[rid]) { UI.src = { kind: 'efrom', rid: rid }; render(); return true; } }; return c.n + ': tap the attacking army'; } }
    var list = reg.filter(function (m) { return !(UI.src && UI.src.kind === 'efrom') || m.from === UI.src.rid; });
    var byR = {}; list.forEach(function (m) { (byR[key(m)] = byR[key(m)] || []).push(m); });
    Object.keys(byR).forEach(function (r) { hl.regions.push(r); });
    UI.tap = function (k, rid) { var o = byR[rid]; if (!o) return false; apply(o[0]); return true; };
  }
  ms.filter(function (m) { return !(m.rid || m.r || m.to); }).forEach(function (m) {
    if (m.t === 'eskip') acts.push({ t: 'Skip', s: 'no effect', key: 'eskip', f: function () { apply(m); } });
    else if (m.t === 'ewake' || m.t === 'epol') acts.push({ t: NATIONS[m.n].short, s: m.t === 'ewake' ? 'wakes up' : polText(G, m.n), key: m.t + m.n, f: function () { apply(m); } });
    else if (m.t === 'ekill') acts.push({ t: CHARS[m.c].short, s: 'falls', cls: 'red', key: 'ekill', f: function () { apply(m); } });
    else if (m.t === 'esortie') acts.push({ t: 'Sally at ' + rn(m.r), key: 'esortie', f: function () { apply(m); } });
  });
  return reg.length ? 'Tap a glowing region on the map' : c.n + ': choose';
}
// ---------------------------------------------------------------- map taps
function onMapTap(kind, rid, extra, ev, under) {
  if (!G) return;
  var orig = kind;
  if (kind === 'k') { infoKey(rid); return; }
  if (kind === 't' || kind === 's' || kind === 'co') kind = 'r';
  if (human(sideToAct(G)) && !UI.hold && UI.tap) { if (UI.tap(kind, rid, extra)) return;
    var alts = (MV.alts || []).filter(function (v) { return v[0] !== 'k'; }); MV.alts = null;
    for (var ai = 0; ai < alts.length; ai++) { var ak = alts[ai][0]; if (ak === 't' || ak === 's' || ak === 'co') ak = 'r'; if (UI.tap(ak, alts[ai][1], alts[ai][2])) return; }
    if (under && under !== rid && UI.tap('r', under)) return; }
  var hint = human(sideToAct(G)) && !UI.hold && MV.hl && (MV.hl.regions || []).length ? 'Not a target now: the glowing places are.' : '';
  try { if (window.TUT && TUT.on) TUT.act({ type: 'tap', what: 'info', kind: orig, rid: rid }); } catch (e) { }
  if (kind === 'c') { charInfo(rid); return; }
  regionInfo(rid, orig, extra, hint);
}
// ---------------------------------------------------------------- battle overlay
function battleRender(ms) {
  var B = G.pend.d, el = $('#battle'), me = UI.side, myTurn = human(G.pend.side) && !UI.hold;
  var ar = bArmies(G, B), h = '<h3>' + (B.siege ? 'Siege of ' : B.sortie ? 'Sally at ' : 'Battle at ') + rn(B.to) + (B.round ? ' · round ' + B.round : '') + '</h3>';
  h += '<div class="bside">' + armyBox(ar.att, B.as, 'Attacker', B.last && B.last.ra) + '<div class="bvs">vs</div>' + armyBox(ar.def, B.ds, 'Defender', B.last && B.last.rd) + '</div>';
  var note = '';
  if (B.last) note = sideName(B.as) + ' scores ' + B.last.hA + ', ' + sideName(B.ds) + ' scores ' + B.last.hD + (B.last.cards.att || B.last.cards.def ? ' · cards: ' + [B.last.cards.att, B.last.cards.def].filter(Boolean).map(function (c) { return CARD[c].cb.t; }).join(', ') : '');
  h += '<div class="bnote">' + note + '</div><div class="bnote" style="font-size:.92rem">Dice hit on 5 or 6' + (B.siege ? ' (attacker needs 6 at the walls)' : '') + '. Leaders re-roll misses.</div>';
  var acts = [];
  if (myTurn) {
    if (B.stage === 'acard' || B.stage === 'dcard') {
      h += '<div class="bnote">Play a combat card?</div><div class="bcards">';
      ms.forEach(function (m) { if (m.c) { var c = CARD[m.c]; h += '<button class="bcard" type="button" data-c="' + m.c + '">' + (window.CARDIMG && window.CARDART && CARDART[m.c] ? '<i class="bart" style="background-image:url(' + CARDIMG[CARDART[m.c]] + ')"></i>' : '') + '<b>' + c.cb.t + ' <span class="bini" title="Initiative: lower goes first">' + c.cb.i + '</span></b><small>' + c.cb.text + '</small>' + ADV.tag(ADV.sim(m)) + '</button>'; } });
      h += '</div>'; acts.push(['No card', { t: 'bcard', c: null }, 'pri']);
    } else ms.forEach(function (m) {
      var L = { field: ['Fight in the field', 0], walls: ['Behind the walls', 1], cont: ['Fight on', 1], cease: ['Stop the attack', 0], stand: ['Stand', 1], retreat: ['Retreat to ' + rn(m.to), 0], extend: ['Press on (cataphract → skutatos)', 0], stop: ['End the siege round', 1], stay: ['Stay', 0], adv: ['Advance into ' + rn(B.to), 1] }[m.t];
      if (L) acts.push([L[0], m, L[1] ? 'pri' : '']);
    });
  } else h += '<div class="bnote">' + sideName(G.pend.side) + ' decides…</div>';
  h += '<div class="row" style="justify-content:center;margin-top:6px" id="bacts"></div>';
  el.innerHTML = h; el.classList.add('on');
  var row = $('#bacts'); acts.forEach(function (a) { var od = myTurn && ['cease', 'stop', 'stay', 'adv', 'retreat'].indexOf(a[1].t) < 0 && B.stage !== 'advance' ? ADV.tag(ADV.sim(a[1])) : ''; var b = mk('button', 'btn ' + a[2], a[0] + od); b.type = 'button'; b.dataset.t = a[1].t; b.onclick = function () { apply(a[1]); }; row.appendChild(b); });
  el.querySelectorAll('.bcard').forEach(function (b) { b.onclick = function () { apply({ t: 'bcard', c: b.dataset.c }); }; });
}
function unitRow(k, n) { var o = ''; for (var i = 0; i < Math.min(n, 6); i++) o += '<i class="uic u-' + k + '">' + ico(k, '#1f1812', 22) + '</i>'; return n > 6 ? o + '<b class="umore">+' + (n - 6) + '</b>' : o; }
function armyBox(a, side, role, roll) {
  var u = units(a), r = 0, e = 0, l = 0; for (var n in a || {}) { r += a[n][0]; e += a[n][1]; l += a[n][2]; }
  var rolls = roll ? '<div class="rolls">' + roll.r.map(function (x) { return '<span class="cd6' + (x !== 1 && x >= roll.need ? ' hit' : '') + '">' + x + '</span>'; }).join('') + '</div>' : '<div class="rolls"></div>';
  return '<div class="barmy' + (side === 'G' ? ' g' : '') + '"><div class="nm">' + role + ' · ' + sideName(side) + '</div><div class="u">' + u + '</div><div class="s" aria-label="' + r + ' skutatos, ' + e + ' cataphract, ' + l + ' strategos">' + unitRow('regular', r) + unitRow('elite', e) + unitRow('leader', l) + '</div>' + rolls + '</div>';
}
function showRound(e) { if (!$('#battle').classList.contains('on')) { UI.roundShow = true; setTimeout(function () { UI.roundShow = false; if (!(G.pend && G.pend.h === 'battle')) battleClose(); }, UI.fast ? 30 : 1300); } sfx('hit'); buzz(20); }
function battleClose() { $('#battle').classList.remove('on'); }
// ---------------------------------------------------------------- result
function showResult() {
  if (UI.ended) return; UI.ended = true; var w = G.win, me = UI.side, won = w.side === me;
  try { if (!G.scn && UI.mode !== 'tut' && UI.mode !== 'lesson') localStorage.setItem('gw-games', String((+(localStorage.getItem('gw-games') || 0)) + 1)); } catch (e) { }
  try { if (window.GXT && GXT.active()) { GXT.act({ type: 'event', what: 'done' }); return; } } catch (e) { }
  sfx(won ? 'win' : 'lose');
  $('#resH').textContent = won ? 'Victory' : 'Defeat'; $('#res').className = 'scr' + (won ? ' won' : ' lost');
  $('#rWho').textContent = (w.side === 'D' ? 'The Empire' : 'The Night Court') + (won ? ' prevails' : ' prevails over you');
  $('#rEmb').className = 'rem ' + w.side.toLowerCase(); $('#rEmb').innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="' + ICONS[w.side === 'D' ? 'eagle' : 'eye'] + '" transform="translate(8,8) scale(.109)" fill="#f6e9c8"/></svg>';
  var st = warStory(G, me), say = function (l) { return '<li><b>Round ' + l.t + '</b> ' + l.x + '</li>'; }; $('#res').classList.add('tale');
  $('#resP').textContent = { taint: 'Corruption took the Relic. The Night Court rules the City.', kiln: 'The Relic was unmade in the Great Furnace. The Empire endures.', vp: w.side === 'G' ? 'The Night Court took ten points of Empire cities and strongholds.' : 'The Empire took four points of Night Court strongholds.' }[w.why];
  var reg = { D: 0, G: 0 }; Object.keys(G.A).forEach(function (r) { var a = G.A[r], sd = armySide(a); if (sd && units(a)) reg[sd]++; });
  $('#rStats').innerHTML = '<div class="rtale"><h4>The story of this war</h4><ol>' + st.lines.map(say).join('') + '</ol>' + (st.key ? '<p><b>What decided it:</b> ' + st.key.x.replace(/\.$/, '') + ' in round ' + st.key.t + '.</p>' : '') + '</div>';
  var row = $('#resRow'); row.innerHTML = '';
  var war = G.war || null; [[war ? 'Again, another start' : 'Play again', function () { startWar(war ? nextWar(war) : null); }, 'pri'], ['Same start again', function () { startWar(war); }, ''], ['Change side', function () { startWar(war, other(UI.side)); }, ''], ['Title', showTitle, '']].forEach(function (x) { var b = mk('button', 'btn big ' + x[2], x[0]); b.type = 'button'; b.onclick = x[1]; row.appendChild(b); });
  if (window.PC && PC.theEnd) PC.theEnd($('#res'), w);   // ?look=paper: the poster (paper-page.js)
  $('#res').classList.add('on'); document.body.classList.add('scr-on');
}
function showTitle() { clearTimeout(UI.timer); UI.due = 0; try { if (window.TUT) TUT.stop(); } catch (e) { } closeSheet(); battleClose(); $('#res').classList.remove('on'); $('#title').classList.add('on'); document.body.classList.add('scr-on'); tutMenu(); }
function nextWar(id) { var i = WARS.findIndex(function (w) { return w.id === id; }); return WARS[(i + 1) % WARS.length].id; }
function startWar(id, side) {   // the short war from one of its starts (id), or the full war (null), which is the published game: every nation at its first day, no turn limit
  startGame({ side: side || UI.side, level: UI.level, war: id }); var w = WARS.filter(function (x) { return x.id === id; })[0], d = UI.side === 'D'; if (!window.T2) return;
  T2.zoom('<div class="scard warin"><h3>' + (w ? w.n : 'The full war') + '</h3><p>' + (w ? w.line : 'It begins on the first day. Most nations still sleep.') + '</p><p><b>You are the ' + (d ? 'Empire' : 'Night Court') + '.</b> You win in one of two ways:</p><ul>' + (d ? '<li>Bring the relic to the Furnace, ' + (SIMPLE.track().n - SIMPLE.track().w) + ' steps away.</li><li>Take enemy strongholds worth 4 points.</li>' : '<li>Corrupt the relic to 12. It has ' + G.F.taint + '.</li><li>Take cities worth 10 points. You have ' + vpOf(G, 'G') + '.</li>') + '</ul><button type="button" class="phdo" id="warGo">Begin</button></div>', null);
  document.getElementById('warGo').onclick = function (e) { e.stopPropagation(); T2.zoomClose(); };
}
function tutMenu() { var sv = ls('gw-save'); if (sv && sv.G && sv.G.v !== 2) { ls('gw-save', null); sv = null; }   // a war saved on the old map cannot go on
  $('#contRow').style.display = sv && sv.G && !sv.G.win ? '' : 'none'; }
function startMain() { ls('gw-played', 1); if (window.CAMP && CAMP.open) CAMP.open(); else startGame({ side: UI.side, level: UI.level }); }   // one Start, one game: the chapters on the real rules (chapter 1 teaches on the table)
function saveGame() { if (!G || UI.fast || UI.mode === 'tut' || UI.mode === 'lesson') return; if (G.win) { ls('gw-save', null); return; } ls('gw-save', { G: G, side: UI.side, level: UI.level, mode: UI.mode }); }
function resumeGame() {
  var sv = ls('gw-save'); if (!sv || !sv.G || sv.G.v !== 2) return; clearTimeout(UI.timer); UI.due = 0;
  G = sv.G; G.ev = []; UI.side = sv.side; UI.level = sv.level; UI.mode = sv.mode || 'quick'; UI.die = null; UI.src = null; UI.hold = false; UI.ended = false;
  ['title', 'res'].forEach(function (id) { $('#' + id).classList.remove('on'); }); document.body.classList.remove('scr-on'); closeSheet(); battleClose();
  MV.fit(); MV.focus(G.F.hid ? (UI.side === 'D' ? G.F.loc : 'blackgate') : G.F.loc, MV.k0, false); render(); later(step, 300);
}
// ---------------------------------------------------------------- boot
function crest() {   // gold double-headed eagle in a laurel wreath on a porphyry disc (own placeholder vectors)
  var s = '<defs><linearGradient id="crG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9e7a6"/><stop offset=".45" stop-color="#d4a937"/><stop offset=".6" stop-color="#f2d27a"/><stop offset="1" stop-color="#a87a22"/></linearGradient></defs>'
    + '<circle cx="100" cy="100" r="95" fill="#2a0d38" stroke="url(#crG)" stroke-width="5"/><circle cx="100" cy="100" r="84" fill="#4a1a5e" stroke="#d4a937" stroke-width="1.5" stroke-dasharray="3 4"/>';
  s += '<path d="' + ICONS.laurel + '" transform="translate(18,20) scale(.32)" fill="url(#crG)"/>';
  s += '<path d="' + ICONS.eagle + '" transform="translate(54,52) scale(.18)" fill="url(#crG)" stroke="#2a0d38" stroke-width="10"/>';
  $('#crest').innerHTML = s;
}
function boot() {
  if (window.__turboAdvance || /[?&]nofx=1/.test(location.search)) document.documentElement.classList.add('nofx');   // fake clock: no CSS motion
  UI.side = ls('gw-side') || 'D'; UI.level = ls('gw-lv') || 'normal';
  GWART.paint($('#title')); GWART.paint($('#res')); crest(); if ($('#title').classList.contains('on')) document.body.classList.add('scr-on'); MV.init(); MV.onTap = onMapTap; menuInit(); helpInit();
  var segBtns = function (el, vals, cur, on) { vals.forEach(function (x) { var b = mk('button', cur === x[0] ? 'on' : '', x[1]); b.type = 'button'; b.onclick = function () { on(x[0]); el.querySelectorAll('button').forEach(function (y) { y.classList.toggle('on', y === b); }); }; el.appendChild(b); }); };
  segBtns($('#segS'), [['D', 'Empire'], ['G', 'Night Court']], UI.side, function (v) { UI.side = v; ls('gw-side', v); });
  segBtns($('#segL'), [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']], UI.level, function (v) { UI.level = v; ls('gw-lv', v); });
  $('#startB').onclick = startMain; $('#contB').onclick = resumeGame;
  $('#howB').onclick = function () { GXH.rules(); };
  $('#helpB').onclick = function () { try { GXH.rules(phaseId() || undefined); } catch (e) { helpMenu(); } };   // the ? is Rules (owner's bar: Cards, Lantern, Log, Rules, Menu)
  $('#menuB').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="#1f1812" stroke-width="2.4" stroke-linecap="round"/></svg>';
  $('#tCards').onclick = function () { openCards(); }; $('#tNat').onclick = openNations; $('#tComp').onclick = openCompany;
  $('#cT').onclick = openCompany; $('#logB').onclick = openLog; $('#logB').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h10l3 3v13H6zM9 9h7M9 13h7M9 17h5" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  $('#keyB').onclick = function () { openLegend(); };
  $('#zin').onclick = function () { MV.zoomBy(1.4); }; $('#zout').onclick = function () { MV.zoomBy(1 / 1.4); }; $('#cD').onclick = function () { openVP('D'); }; $('#cG').onclick = function () { openVP('G'); };
  $('#scrim').onclick = function (e) { closeSheet(e); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeSheet(); } });
  chromeVars();
  try { GXV.watch(function () { chromeVars(); MV.fit(); if (G) render(); }); } catch (e) { addEventListener('resize', function () { MV.fit(); if (G) render(); }); }
  tutMenu();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
