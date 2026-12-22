/* Deep Signal UI: board-first table. Tap a glowing card to play it, tap anything else to see it large, hold any card to zoom. */
var NAMES = ['You', 'Ines', 'Bram', 'Kito', 'Odile'], SEATCOL = ['#3fd0c9', '#3a8ee0', '#3fb36b', '#f0b429', '#e8577a'];
var POSTXT = { top: '▲ highest', only: '● only', bot: '▼ lowest', '?': '? unknown' };
var TOKTXT = { '1': 'must be done first', '2': 'must be done second', '3': 'must be done third', '4': 'must be done fourth', '5': 'must be done fifth', '>': 'before >> and >>>', '>>': 'after >, before >>>', '>>>': 'after > and >>', '>>>>': 'after all other arrows', 'O': 'must be the very last task' };
var G = null, AIPACE = 1500, AIDELAY = AIPACE, ANIM = true, ME = 0;   // ME = the seat whose hand the screen shows (hot-seat: whoever holds the device)
var UI = { mode: 'quick', level: 'normal', sigMode: false, flareMode: 0, hold: false, sigDone: {}, timer: null, fast: /[?&]fast=1/.test(location.search), lastTricks: 0, players: 4, mission: 1, flareFree: false, ended: false, humans: [0], hot: false, nh: 1 };
if (UI.fast) AIDELAY = 60;
var $ = function (s) { return document.querySelector(s); };
function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
function hname(p) { var n = (ls('ds-names') || [])[p]; return n && String(n).trim() ? String(n).trim().slice(0, 12) : 'Diver ' + (p + 1); }
function nm(p) { return p === G.dummy ? 'Drone' : UI.hot && isHuman(p) ? hname(p) : NAMES[p]; }
function toldOrder() { return G.pool.some(function (t) { return t.tok; }); }
function runOn() { return UI.fast || ls('ds-run') === true; }   // Menu > After each trick
function askPending() { return !!G && G.phase === 'play' && !G.tricks.length && !G.trick.length && canFlare(G) && !UI.flareAsked && !UI.tut && !UI.flareMode; }
function suitWord(l) { return SUIT_NAME[suitOf(l + '1')]; }
function isHuman(s) { return UI.humans.indexOf(s) >= 0; }
// ---------------------------------------------------------------- pictures (code-drawn placeholders; art slots fill them)
var ICON = {
  c: '<svg viewBox="0 0 24 24"><path d="M12 22V12M12 12C9 9 6 10 5 6M12 12c3-3 6-2 7-6M12 15c-2-1-4 0-6-2M12 15c2-1 4 0 6-2" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
  k: '<svg viewBox="0 0 24 24"><path d="M12 22C8 16 8 9 12 2c4 7 4 14 0 20zM12 22V6" stroke="#fff" stroke-width="2" fill="rgba(255,255,255,.35)" stroke-linejoin="round"/></svg>',
  t: '<svg viewBox="0 0 24 24"><path d="M2 9c3-3 5 3 8 0s5 3 8 0 3-2 4-1M2 15c3-3 5 3 8 0s5 3 8 0 3-2 4-1" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
  a: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#2b1a00"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4 4l3 3M17 17l3 3M4 20l3-3M17 7l3-3" stroke="#2b1a00" stroke-width="2.2" stroke-linecap="round"/></svg>',
  r: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2.5" fill="#fff"/><circle cx="12" cy="12" r="6.5" stroke="#fff" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="10.5" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/></svg>' };
var SUITART = { c: 'card-coral', k: 'card-kelp', t: 'card-tide', a: 'card-amber', r: 'card-sonar' };
function cardEl(c, cls) { var e = mk('div', 'cd s-' + c[0] + (cls ? ' ' + cls : ''), '<span class="rk">' + rankOf(c) + '</span><span class="ic">' + ICON[c[0]] + '</span>'); e.dataset.c = c; e.setAttribute('data-art', SUITART[c[0]]); e.setAttribute('role', 'img'); e.setAttribute('aria-label', cardName(c)); return e; }
function miniEl(c, extra) { var e = mk('span', 'mini s-' + c[0], String(rankOf(c))); e.dataset.c = c; if (extra) e.insertAdjacentHTML('beforeend', extra); return e; }
function tokHtml(t) { return t ? '<span class="tok">' + (t === 'O' ? 'Ω' : t) + '</span>' : ''; }
// ---------------------------------------------------------------- sound (synth, mute-able)
var SND = { on: ls('ds-snd') !== false, ctx: null };
function sfx(k) {
  if (!SND.on || UI.fast) return; try { var C = SND.ctx || (SND.ctx = new (window.AudioContext || window.webkitAudioContext)()); var t = C.currentTime;
    var seq = { play: [[520, .05]], win: [[660, .08], [880, .12]], task: [[740, .08], [988, .1], [1318, .16]], fail: [[220, .25], [160, .35]], done: [[523, .1], [659, .1], [784, .1], [1046, .3]], ping: [[1200, .06], [900, .12]], tap: [[400, .03]] }[k] || [[440, .05]];
    seq.forEach(function (n, i) { var o = C.createOscillator(), g = C.createGain(); o.type = k === 'ping' ? 'sine' : 'triangle'; o.frequency.value = n[0]; o.connect(g); g.connect(C.destination); var s = t + i * .09; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.18, s + .01); g.gain.exponentialRampToValueAtTime(.0001, s + n[1] + .05); o.start(s); o.stop(s + n[1] + .08); });
  } catch (e) { }
}
// ---------------------------------------------------------------- music slots (silent until files exist in games/deep-signal/music/)
var MUSIC_ON = ls('ds-mus') !== false;
function musicInit() {
  try { var m = {}; (window.DS_MUSIC || []).forEach(function (n) { m[n] = 'url:music/' + n + '.mp3'; }); if (window.GA) GA.init({ sfx: {}, music: m, key: 'ds' }); } catch (e) { }
  try { GXMUS.init({ key: 'ds', slots: [['menu', 'Menu'], ['dive', 'Dive'], ['tense', 'Last tricks'], ['victory', 'Mission complete'], ['defeat', 'Mission lost']], loops: ['menu', 'dive', 'tense'],
    slot: function () { if (!G || $('#title').classList.contains('on')) return ['menu', 0]; if (G.result) return [G.result.ok ? 'victory' : 'defeat', 1]; var left = G.hands[ME].length; return [left <= 2 ? 'tense' : 'dive', 0]; },
    on: function () { return MUSIC_ON && (window.DS_MUSIC || []).length > 0; } }); } catch (e) { }
}
function musicSync() { try { GXMUS.sync(); } catch (e) { } }
// ---------------------------------------------------------------- start a mission
function startGame(o) {
  o = o || {}; clearTimeout(UI.timer);
  if (o.mode === 'tut') { if (UI.fastSave == null) UI.fastSave = UI.fast; UI.fast = false; UI.aiSave = AIDELAY; AIDELAY = AIPACE; }   // the staged game keeps real timing so every step is shown
  else { tutSpeedBack(); try { if (window.GXT && GXT.active()) GXT.stop(); } catch (e) { } } UI.mode = o.mode || 'quick'; UI.level = o.level || 'normal'; UI.flareFree = !!o.flareFree; UI.sigDone = {}; UI.flareAsked = !!o.noFlareOffer; UI.sigMode = false; UI.flareMode = 0; UI.hold = false; UI.ended = false; UI.lastTricks = 0; UI.tut = o.tut || null; UI.goon = null; UI.skip = false; UI.say = ''; UI.showTrick = null;
  UI.players = o.players || UI.players; UI.mission = o.mission || UI.mission;
  var nh = Math.max(1, Math.min(o.humans || 1, UI.players)); UI.humans = []; for (var hh = 0; hh < nh; hh++) UI.humans.push(hh); UI.hot = nh > 1; ME = 0; $('#pass').classList.remove('on');
  AIX.seed((o.seed || Date.now()) & 0xffff);
  G = newGame({ players: UI.players, mission: UI.mission, seed: o.seed, deal: o.deal, taskCards: o.taskCards, missionDef: o.missionDef, names: UI.hot ? [0, 1, 2, 3, 4].map(function (i) { return isHuman(i) ? hname(i) : NAMES[i]; }) : null });
  if (o.owners) { G.pool.forEach(function (t, i) { t.owner = o.owners[i]; G.tasks.push(t); }); G.pool = []; startPlay(G); }   // jobs already dealt (the lesson)
  ['title', 'setup', 'res'].forEach(function (id) { $('#' + id).classList.remove('on'); }); closeZoom();
  var st = $('#stamp'); st.className = ''; st.innerHTML = '';
  $('#mname').textContent = 'Mission ' + G.mission.n + ': ' + (G.mission.title || '');
  render(); musicSync(); later(step, UI.fast ? 30 : 500);
}
function later(f, ms) { if (UI.skip && ms > 450) ms = 450; clearTimeout(UI.timer); UI.timer = setTimeout(f, ms); }
function tutSpeedBack() { if (UI.fastSave != null) { UI.fast = UI.fastSave; AIDELAY = UI.aiSave; UI.fastSave = null; } }
// ---------------------------------------------------------------- the driver: computer seats act, the player's seat waits for a tap
function step() {
  if (!G || UI.hold) return; UI.say = '';
  try { if (window.GXT && GXT.running() && !GXT.active()) return; } catch (e) { }   // the lesson's end card is open: the table waits
  if (G.result) return endMission();
  if (G.phase === 'play' && canFlare(G) && !UI.flareAsked && !UI.tut && !UI.flareMode) { flareOffer(); return; }   // the crew may send a flare before anyone signals
  if (G.phase === 'play' && !G.trick.length && !UI.sigDone[G.tricks.length]) {   // the crew signals one after the other
    var who = -1, sc = null, ts = UI.tut && UI.tut.sig;
    if (UI.tut) { if (ts && ts.at === G.tricks.length && !G.comm[ts.p]) { who = ts.p; sc = ts.c; } }
    else for (var p = 0; p < G.n && who < 0; p++) { if (p === G.dummy || isHuman(p)) continue; sc = AIX.commPick(G, p); if (sc) who = p; }
    if (who >= 0 && performMove(G, { t: 'comm', c: sc }, who)) {
      UI.say = nm(who) + ' signals: ' + cardName(sc) + ', ' + { top: 'the highest', only: 'the only one', bot: 'the lowest', '?': 'place unknown' }[G.comm[who].pos];
      render(); pingFx(document.querySelector('#seat' + who + ' .sgrow')); sfx('ping'); return later(step, AIDELAY);
    }
    UI.sigDone[G.tricks.length] = true;
  }
  var s = sideToAct(G);
  if (isHuman(s) && s !== ME) return showPass(s);
  if (isHuman(s)) UI.skip = false;
  render();
  if (isHuman(s)) return;
  later(aiMove, AIDELAY);
}
function showPass(s) {
  closeZoom(); var ps = $('#pass'); $('#passH').textContent = 'Pass the device to ' + nm(s); $('#passB').textContent = 'I am ' + nm(s); ps.classList.add('on');
  $('#passB').onclick = function () { ME = s; ps.classList.remove('on'); UI.lastPh = null; render(); step(); };
}
function aiMove() {
  if (!G || G.result || UI.hold) return; var s = sideToAct(G); if (isHuman(s)) return render();
  var mv = (UI.tut && UI.tut.pick && UI.tut.pick(G, s)) || AIX.act(G, s, UI.level); if (!mv) return;
  apply(mv, s);
}
function apply(mv, s) {
  if (UI.goon) { UI.goon = null; UI.hold = false; UI.showTrick = null; }   // a scripted move while the trick rests clears it first
  var before = G.tricks.length, from = null;
  if (mv.t === 'play') from = G.turn === ME || (G.turn === G.dummy && G.ctrl[G.dummy] === ME) ? handCardEl(mv.c) : document.querySelector('#seat' + G.turn + ' .av') || seatEl(G.turn);
  if (mv.t === 'take') from = poolEl(mv.i);
  var fr = from ? from.getBoundingClientRect() : null, seatP = G.turn;
  if (!performMove(G, mv, s)) { render(); return false; }
  if (mv.t === 'play') sfx('play'); else sfx('tap');
  if (mv.t === 'answer') popAt(seatEl(mv.p), mv.yes ? 'Yes' : 'No');
  if (mv.t === 'choose') popAt(seatEl(mv.p), '⭐ chosen');
  if (G.tricks.length > before) return trickDone(fr, seatP);
  render(fr && mv.t === 'play' ? { fly: mv.c, from: fr } : null);
  later(step, UI.fast ? 20 : 120);
  return true;
}
function trickDone(fr, seatP) {
  var t = G.tricks[G.tricks.length - 1]; UI.skip = false; UI.hold = true; UI.rested = false; UI.showTrick = t; render(fr ? { fly: t.cards[t.cards.length - 1].c, from: fr } : null);
  var newly = G.tasks.filter(function (x) { return x.done && x.trick === G.tricks.length; });
  later(function () {
    UI.rested = true; $('#msg').textContent = line(-1); $('#mtrick').textContent = trickLine();
    var wc = t.cards.filter(function (x) { return x.p === t.winner; })[0], we = trickEl(wc.c), se = document.getElementById('seat' + t.winner), last = G.result && G.result.ok; if (we) we.classList.add('win');
    if (se && !UI.fast) se.classList.add('bump');
    newly.forEach(function (x) { var ce = trickEl(x.card); if (x.wonBy === x.owner) { sfx('task'); var mm = document.querySelector('#seat' + x.owner + ' .tk .mini[data-c="' + x.card + '"], #mytasks > .mini[data-c="' + x.card + '"]'); if (mm && !UI.fast) mm.classList.add('done', 'popin'); if (ce) ce.classList.add(last ? 'clutch' : 'got'); } else { sfx('fail'); if (ce) ce.classList.add('lostc'); } });
    if (newly.length) $('#msg').textContent = newly.map(function (x) { return x.wonBy === x.owner ? (x.owner === ME && !UI.hot ? 'You win your task: ' : nm(x.owner) + ' wins their task: ') + cardName(x.card) : cardName(x.card) + ' went to the wrong diver'; })[0];
    if (!newly.length) sfx('win');
    var sweep = function () {   // the four cards slide to the winner's pile
      UI.goon = null; edge(); var dst = (document.querySelector(t.winner === ME ? '#mypile .pile' : '#seat' + t.winner + ' .pile') || seatEl(t.winner)).getBoundingClientRect();
      document.querySelectorAll('#trick .cd').forEach(function (e) { var r = e.getBoundingClientRect(); e.style.transform = 'translate(' + (dst.left + dst.width / 2 - r.left - r.width / 2) + 'px,' + (dst.top + dst.height / 2 - r.top - r.height / 2) + 'px) scale(.3)'; e.style.opacity = '0'; });
      later(function () { UI.hold = false; UI.showTrick = null; step(); }, UI.fast ? 30 : 600);
    };
    if (UI.tut) { try { GXT.act({ type: 'event', what: 'laid', n: G.tricks.length }); } catch (e) { } }
    if (runOn() && !UI.tut) return later(sweep, UI.fast ? 30 : newly.length ? 2200 : 1500);
    UI.goon = sweep; edge();   // the trick rests until a tap anywhere on the table
  }, UI.fast ? 30 : 600);
  return true;
}
function trickEl(c) { return document.querySelector('#trick .cd[data-c="' + c + '"]'); }
function edge() {   // the one small button at the table edge: Tap to go on / Skip to my turn
  var ph = G && G.phase === 'play' && !G.result && !UI.hold && !UI.tut && !isHuman(sideToAct(G)) && !UI.skip && !UI.say && !askPending();
  $('#goB').classList.toggle('on', !!UI.goon); $('#skipB').classList.toggle('on', !!ph && !UI.fast);
}
function goOn(e) {   // one tap = one step, and nothing under the finger is played by it
  if (!UI.goon || !G) return; e.stopPropagation(); e.preventDefault();
  if (UI.tut && !tutOk({ type: 'tap', what: 'goon' })) return;
  if (UI.tut && G.result && !G.result.ok) { tutTakeBack(); return; }
  var f = UI.goon; UI.goon = null; f();
}
// ---------------------------------------------------------------- player input
function onHandTap(c, e) {
  if (!G || UI.hold || G.result) return zoomCard(c);
  
  if (UI.sigMode) { if (commPos(G, ME, c) && tutOk({ type: 'tap', what: 'signal', id: c })) { performMove(G, { t: 'comm', c: c }, ME); UI.sigMode = false; sfx('ping'); popAt(handCardEl(c), '📡 Signal sent'); pingFx(handCardEl(c)); render(); } else zoomCard(c); return; }
  if (UI.flareMode) { if (c[0] !== 'r') passFlare(c); else zoomCard(c); return; }
  if (askPending()) { $('#msg').textContent = 'First choose: flare or dive on'; nudge(); var ap = $('#askp'); ap.classList.remove('ask-pulse'); void ap.offsetWidth; ap.classList.add('ask-pulse'); return; }
  if (G.phase === 'play' && sideToAct(G) === ME && legalCards(G, G.turn).indexOf(c) >= 0) { if (!tutOk({ type: 'tap', what: 'card', id: c })) { sfx('tap'); return; } if (UI.tut) UI.tut.snap = JSON.stringify(G); apply({ t: 'play', c: c }, ME); return; }
  zoomCard(c);
}
function tutOk(a) { try { if (window.GXT && GXT.active()) return GXT.act(a); } catch (e) { } return true; }
function onPoolTap(i) {
  if (!G) return; var t = G.pool[i];
  if (G.phase === 'draft' && sideToAct(G) === ME && !UI.hold) { if (!tutOk({ type: 'tap', what: 'task', id: t.card })) return; apply({ t: 'take', i: i }, ME); return; }
  zoomTask(t);
}
function onSeatTap(p) {
  if (!G) return;
  if (G.phase === 'ask' && askWho(G) < 0 && G.cap === ME && chooseTargets(G).indexOf(p) >= 0) { apply({ t: 'choose', p: p }, ME); return; }
  if (UI.tut) { tutOk({ type: 'tap', what: 'seat', p: p }); return; }
  zoomSeat(p);
}
function flareOffer() {
  render(); var a = $('#askp'); a.innerHTML = ''; a.appendChild(mk('p', null, 'Send one flare? Then everyone passes a card. It costs a star.'));
  var r = mk('div', 'row'), d = mk('button', 'btn pri', 'Dive on'), f = mk('button', 'btn', '🔥 Send a flare'); d.id = 'diveB';
  d.onclick = function () { UI.flareAsked = true; a.classList.remove('on'); asking(false); step(); }; f.onclick = function () { $('#flareB').onclick(); };
  r.appendChild(d); r.appendChild(f); a.appendChild(r); a.style.top = Math.max(76, Math.min(UI.cy, $('#board').clientHeight - 80)) + 'px'; a.classList.add('on'); $('#msg').textContent = 'Flare or dive on?'; asking(true);
}
function asking(on) { $('#board').classList.toggle('asking', on); }
function flareDir(d) { UI.flareMode = d; UI.flareAsked = true; asking(false); $('#askp').classList.remove('on'); render(); }
function passFlare(c) {   // not doFlare: that is the engine's, and a second one here made every flare call itself for ever
  var dir = UI.flareMode, picks = []; crew(G).forEach(function (p) { if (p === ME) picks[p] = c; else { var h = G.hands[p].filter(function (x) { return x[0] !== 'r'; }); picks[p] = h.sort(function (a, b) { return rankOf(a) - rankOf(b); })[0]; } });
  UI.flareMode = 0; if (performMove(G, { t: 'flare', dir: dir, picks: picks }, ME)) { sfx('ping'); popAt($('#hand'), '🔥 Cards passed ' + (dir > 0 ? 'left' : 'right')); } render(); step();
}
// ---------------------------------------------------------------- rendering
function seatEl(p) { return p === ME ? $('#hand') : document.getElementById('seat' + p) || $('#board'); }
function handCardEl(c) { return document.querySelector('#hand .cd[data-c="' + c + '"]'); }
function poolEl(i) { return document.querySelectorAll('#pool .tcard')[i]; }
function others() { var o = []; for (var i = 1; i < G.n; i++) o.push((ME + i) % G.n); return o; }
function render(anim) {
  draw(anim); if (G && UI.boardH !== $('#board').clientHeight) draw(anim);   // the hand's height settles the board's height: lay the table out for the real one
}
function draw(anim) {
  if (!G) return; var B = $('#board'), W = B.clientWidth, H = UI.boardH = B.clientHeight, s = sideToAct(G), sq = $('#seats'); sq.innerHTML = '';
  var os = others(), k = os.length, land = innerHeight < 500 && W > 600, tw = Math.min(W, 1100), tx = (W - tw) / 2, big = W >= 1000, wide = !land && (big || k <= 3); B.classList.toggle('land', land); B.classList.toggle('flat', !land && k !== 3); B.classList.toggle('tight', !big && k === 4); B.classList.toggle('short', !land && H < 300);
  var choosing = G.phase === 'ask' && askWho(G) < 0 && G.cap === ME, targets = choosing ? chooseTargets(G) : [], tbl = $('#tbl'), deal = G.phase !== 'play' && G.phase !== 'over';
  tbl.style.left = (tx + (land ? 0 : 6)) + 'px'; tbl.style.width = (tw - (land ? 0 : 12)) + 'px'; B.classList.toggle('dealing', deal);
  var panelBottom = 0, outer = 0, colw = tw / k;
  os.forEach(function (p, i) {
    var side = !land && k > 2 && (i === 0 || i === k - 1), mid = wide && k === 3 && i === 1, e = mk('div', 'seat' + (side ? ' side' : '') + (mid ? ' mid' : '')); e.id = 'seat' + p;
    var sw = land ? Math.min(300, colw - 8) : k === 3 && !big ? (mid ? tw - 2 * 112 : 106) : Math.min(big ? 220 : 170, colw - 4);
    e.style.left = (tx + (k === 3 && !big && !land ? (i === 0 ? 57 : i === 2 ? tw - 57 : tw / 2) : colw * (i + .5))) + 'px'; e.style.setProperty('--sw', sw + 'px');
    if ((G.phase === 'play' && G.turn === p && !UI.hold) || (G.phase === 'draft' && G.draftTurn === p) || (G.phase === 'ask' && askWho(G) === p)) e.classList.add('turn');
    if (targets.indexOf(p) >= 0) e.classList.add('pick');
    var key = p === G.dummy ? 'drone' : NAMES[p].toLowerCase(), url = UI.hot && isHuman(p) ? null : portraitUrl(key), av = mk('div', 'av', url ? '' : nm(p)[0].toUpperCase()); av.style.backgroundColor = SEATCOL[p]; if (url) av.style.backgroundImage = 'url("' + url + '")'; e.appendChild(av);
    e.appendChild(mk('div', 'nm', nm(p)));
    var st = mk('div', 'st'); if (p !== G.dummy) st.appendChild(fanEl(G.hands[p].length)); st.appendChild(pileEl(wonShown(p))); e.appendChild(st);
    if (G.cmd === p) { var cp = mk('span', 'cap', 'Captain'); e.appendChild(cp); }
    if (G.phase === 'ask' && G.answers[p] != null) e.appendChild(mk('span', 'badge' + (G.answers[p] ? '' : ' no'), G.answers[p] ? 'Yes' : 'No'));
    if (G.chosen === p && /notrick|onetrick/.test(G.mission.sp || '')) e.appendChild(mk('span', 'badge', /notrick/.test(G.mission.sp) ? '0 tricks' : '1 trick'));
    var lay = mk('div', 'lay'), tk = mk('div', 'tk'); G.tasks.forEach(function (t) { if (t.owner === p) tk.appendChild(miniEl(t.card, tokHtml(t.tok))).classList.toggle('done', doneShown(t)); });
    if (tk.firstChild) lay.appendChild(tk);
    if (G.comm[p]) lay.appendChild(sigEl(G.comm[p], !big && (land || k === 4))); e.appendChild(lay);
    e.addEventListener('click', function () { onSeatTap(p); }); sq.appendChild(e);
    var bot = e.offsetTop + e.offsetHeight; if (side) outer = Math.max(outer, bot); else panelBottom = Math.max(panelBottom, bot);
  });
  var dr = $('#drone'); dr.innerHTML = ''; dr.style.display = G.dummy >= 0 ? '' : 'none';
  if (G.dummy >= 0) {
    dr.style.top = (panelBottom + 6) + 'px'; var dturn = G.phase === 'play' && G.turn === G.dummy, dleg = dturn && G.ctrl[G.dummy] === ME && s === ME && !UI.hold ? legalCards(G, G.dummy) : [];
    dr.classList.toggle('turn', dturn); dr.appendChild(mk('div', 'dl', 'Drone\u2019s face-up stacks' + (G.ctrl[G.dummy] === ME ? ' (you play for it)' : ' (' + nm(G.ctrl[G.dummy]) + ' plays for it)')));
    var row = mk('div', 'drow');
    G.stacks.forEach(function (st) { var w = mk('div', 'stk' + (st.length > 1 ? ' deep' : '')); if (st.length) { var c = st[st.length - 1], m = miniEl(c); var tk2 = taskOfCard(c); if (tk2 && !tk2.done) m.classList.add('tsk'); if (dleg.indexOf(c) >= 0) { m.classList.add('legal'); m.addEventListener('click', function (ev) { ev.stopPropagation(); onHandTap(c, ev); }); } else m.addEventListener('click', function () { zoomCard(c); }); w.appendChild(m); } else w.classList.add('empty'); row.appendChild(w); });
    dr.appendChild(row); panelBottom = dr.offsetTop + dr.offsetHeight;
  }
  var cw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cw')) || 58, ch = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ch')) || cw * 1.48, cx = W / 2;
  UI.geo = trickGeo(W, H, k, land, panelBottom, outer, cw, big); UI.cy = UI.geo.mid; cw = UI.geo.cw; ch = UI.geo.ch; B.style.setProperty('--cw', cw + 'px'); B.style.setProperty('--ch', ch + 'px');
  var chart = $('#chart'), g0 = UI.geo; chart.style.left = (cx - g0.w / 2) + 'px'; chart.style.width = g0.w + 'px'; chart.style.top = g0.top + 'px'; chart.style.height = (g0.bot - g0.top) + 'px'; chart.innerHTML = '';
  var laid = UI.showTrick ? UI.showTrick.cards : G.trick;
  if (!deal) os.concat([ME]).forEach(function (p) { var q = slot(p), o = mk('div', 'spot', laid.some(function (x) { return x.p === p; }) ? '' : '<b>' + nm(p) + '</b>'); o.style.left = (q.x - cw / 2 - (cx - g0.w / 2)) + 'px'; o.style.top = (q.y - ch / 2 - g0.top) + 'px'; chart.appendChild(o); });
  // task pool
  var pl = $('#pool'); pl.innerHTML = ''; pl.style.top = UI.cy + 'px';
  G.pool.forEach(function (t, i) { var e = mk('div', 'tcard s-' + t.card[0], '<span class="rk">' + rankOf(t.card) + '</span><span class="ic">' + ICON[t.card[0]] + '</span>' + tokHtml(t.tok)); e.dataset.c = t.card; e.setAttribute('data-art', 'task-' + SUITART[t.card[0]].slice(5));
    e.setAttribute('role', 'button'); e.setAttribute('aria-label', 'Task ' + cardName(t.card));
    if (G.phase === 'draft' && s === ME && !UI.hold) e.classList.add('legal'); e.addEventListener('click', function () { onPoolTap(i); }); holdZoom(e, function () { zoomTask(t); }); pl.appendChild(e); });
  // trick
  var tr = $('#trick'); tr.innerHTML = ''; var cards = UI.showTrick ? UI.showTrick.cards : G.trick;
  cards.forEach(function (x) {
    var pos = slot(x.p), e = cardEl(x.c); e.style.left = (pos.x - cw / 2) + 'px'; e.style.top = (pos.y - ch / 2) + 'px';
    var tk = taskOfCard(x.c); if (tk) { e.classList.add('task'); e.appendChild(mk('span', 'own', tk.owner === ME && !UI.hot ? 'yours' : 'for ' + nm(tk.owner))); }
    var wl = mk('span', 'who', nm(x.p)); wl.style.background = SEATCOL[x.p] || '#9aa'; e.appendChild(wl);
    e.addEventListener('click', function () { zoomCard(x.c); }); tr.appendChild(e);
    if (anim && anim.fly === x.c && ANIM && !UI.fast) { var r = e.getBoundingClientRect(); e.style.transition = 'none'; e.style.transform = 'translate(' + (anim.from.left - r.left) + 'px,' + (anim.from.top - r.top) + 'px)'; void e.offsetWidth; e.style.transition = ''; e.style.transform = ''; }
  });
  askPanel(); edge();
  // dock: line, tasks, buttons, hand
  $('#msg').textContent = line(s);
  var mt = $('#mytasks'); mt.innerHTML = ''; var mine = G.tasks.filter(function (t) { return t.owner === ME; });
  if (mine.length) mt.appendChild(mk('span', 'lbl', 'My tasks')); mine.forEach(function (t) { var m = miniEl(t.card, tokHtml(t.tok)); if (doneShown(t)) m.classList.add('done'); m.addEventListener('click', function () { zoomTask(t); }); mt.appendChild(m); });
  if (G.chosen === ME && /notrick|onetrick/.test(G.mission.sp || '')) mt.appendChild(mk('span', null, /notrick/.test(G.mission.sp) ? 'Win no tricks' : 'Win one trick'));
  if (G.comm[ME]) mt.appendChild(sigEl(G.comm[ME])); $('#mypile').innerHTML = ''; $('#mypile').appendChild(pileEl(wonShown(ME)));
  if (!mine.length && !G.comm[ME] && G.cmd !== ME) mt.appendChild(mk('span', null, 'You have no task'));
  if (!mine.length && !G.comm[ME] && G.cmd === ME) mt.appendChild(mk('span', 'lbl', 'You are captain'));
  var sb = $('#sigB'); sb.disabled = !canComm(G, ME) || UI.hold || askPending() || !!UI.tut && !UI.tut.allowSig; sb.classList.toggle('pri', UI.sigMode); sb.style.display = (spHas(G, 'nocomm')) ? 'none' : '';
  var fb = $('#flareB'); fb.disabled = !canFlare(G) || UI.hold || !!UI.tut; fb.style.display = G.tricks.length ? 'none' : '';
  drawHand();
  $('#mtrick').textContent = trickLine();
  try { var ph = phaseId(); if (window.GXH && !(window.GXT && GXT.active()) && ph !== UI.lastPh && !(/lead|follow/.test(ph) && (B.clientHeight < 300 || GXT.status('deep-signal').done))) { UI.lastPh = ph; GXH.phase(ph); } } catch (e) { }
  musicSync();
}
function trickLine() {
  var tot = G.np <= 3 ? 13 : 40 / G.np;
  return (G.phase === 'play' || G.phase === 'over' ? 'Trick ' + Math.min(G.tricks.length + (G.result || UI.hold ? 0 : 1), tot) + ' of ' + tot + ' · ' : '') + (G.mission.k ? G.tasks.filter(function (t) { return doneShown(t); }).length + '/' + G.mission.k + ' tasks' : 'Special rule') + (G.mission.rule ? ' · ' + shortRule() : '');
}
function shortRule() { var s = G.mission.sp || ''; return s.split('-').map(function (x) { return { notrick: 'one diver wins nothing', onetrick: 'one diver wins one', decide: 'captain decides', dist: 'captain shares', dead: 'dead zone', nocomm: 'silence', late2: 'signals from trick 2', late3: 'signals from trick 3', sonar1: 'sonar 1 must win', sonars: 'every sonar wins' }[x] || x; }).join(', '); }
function taskOfCard(c) { for (var i = 0; i < G.tasks.length; i++) if (G.tasks[i].card === c) return G.tasks[i]; return null; }
// where each seat's card lies: mine at the bottom, the middle seat(s) above it, the outer seats beside. A name tag (20px) fits over every card.
// The cards grow or shrink with the free table; when two rows do not fit they lie in one row.
function trickGeo(W, H, k, land, panelB, outerB, base, big) {
  var g = { cx: W / 2, k: k, row: land }, room = H - 14 - (panelB + 26), side = Math.min(W, 1100) / 2 - (big ? 160 : 84), rat = 1.48;
  if (!land) {
    var fit = Math.min((room - 30) / 2 / rat, side / (k === 4 ? 1.65 : k === 3 ? 1.85 : 1.15), base * (big ? 1.7 : 1.15));
    if (fit < base * .84) g.row = true; else g.cw = Math.round(fit);
  }
  if (g.row) { g.cw = Math.round(Math.min(base, land ? base : 2 * (side + 4) / (k + 1) - (k === 2 ? 16 : 8), Math.max(room / rat, 40))); g.ch = Math.round(g.cw * rat); g.gap = land || k === 2 ? 16 : 8; g.w = (k + 1) * (g.cw + g.gap) + 20; g.top = Math.max(0, land ? panelB + 4 : H - g.ch - 44); g.bot = H - 4; g.mid = land ? (g.top + g.bot) / 2 + 8 : H - 14 - g.ch / 2; return g; }
  g.ch = Math.round(g.cw * rat); var spare = Math.max(0, room - 2 * g.ch - 30);
  g.me = H - 14 - g.ch / 2 - spare * .35; g.up = g.me - g.ch - 28;
  g.out = k === 4 ? g.me : Math.min(g.me, Math.max((g.me + g.up) / 2, outerB + 25 + g.ch / 2));
  g.dx = k === 4 ? g.cw * 1.15 : k === 2 ? g.cw * .62 : g.cw * 1.35; g.top = g.up - g.ch / 2 - 26; g.bot = g.me + g.ch / 2 + 9; g.mid = (g.top + g.bot) / 2; g.w = Math.max(2 * g.dx + g.cw + 30, 3 * g.cw); return g;
}
function slot(p) {
  var g = UI.geo, o = others(), i = o.indexOf(p), n = g.cw + g.gap;
  if (g.row) return { x: g.cx + ((i < 0 ? o.length : i) - o.length / 2) * n, y: g.mid };
  if (p === ME) return { x: g.cx, y: g.me };
  if (g.k === 2) return { x: g.cx + (i ? 1 : -1) * g.dx, y: g.up };
  if (i === 0 || i === g.k - 1) return { x: g.cx + (i ? 1 : -1) * g.dx, y: g.out };
  return { x: g.cx + (g.k === 4 ? (i === 1 ? -1 : 1) * (g.cw / 2 + 5) : 0), y: g.up };
}
// the table never tells the result before the last card has landed: the tick waits for the trick to rest, the pile for the sweep
function doneShown(t) { return !!t.done && t.wonBy === t.owner && !(UI.hold && !UI.rested && t.trick === G.tricks.length); }
function wonShown(p) { return G.won[p] - (UI.hold && UI.showTrick && UI.showTrick.winner === p ? 1 : 0); }
function fanEl(n) { var f = mk('span', 'fan'), h = ''; for (var i = 0; i < n; i++) h += '<i style="transform:rotate(' + ((i - (n - 1) / 2) * 5).toFixed(1) + 'deg)"></i>'; f.innerHTML = h + '<b>' + n + '</b>'; f.setAttribute('aria-label', n + ' cards in hand'); return f; }
function pileEl(n) { var e = mk('span', 'pile' + (n ? '' : ' none'), '<i></i><b>' + n + '</b>'); e.setAttribute('aria-label', n + ' tricks won'); return e; }
function sigEl(sg, short) { var r = mk('div', 'sgrow'); r.appendChild(miniEl(sg.c)); r.appendChild(mk('span', 'sgl', short ? POSTXT[sg.pos].split(' ')[0] : innerWidth < 1000 ? { top: '▲ high', only: '● only', bot: '▼ low', '?': '?' }[sg.pos] : POSTXT[sg.pos])); return r; }
function drawHand() {
  var hd = $('#hand'); hd.innerHTML = ''; var droneMine = G.dummy >= 0 && G.turn === G.dummy && G.ctrl[G.dummy] === ME && G.phase === 'play';
  var who = droneMine ? G.dummy : ME, h = G.hands[who], s = sideToAct(G); hd.classList.toggle('drone', droneMine);
  hd.onclick = function (ev) { if (ev.target === hd) nudge(); };
  var W = hd.clientWidth || 360, cw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cw')) || 58, n = h.length;
  var fit = function (m) { return m > 1 ? Math.min(cw + 6, (W - cw - 8) / (m - 1)) : 0; }, rows = n > 1 && fit(n) < 46 ? 2 : 1, hrows = rows > 1 || UI.twoG === G && !droneMine ? 2 : 1, per = Math.ceil(n / rows), rowOff = Math.round(cw * 0.9);
  var y0 = droneMine ? 14 : 8; hd.style.height = (y0 + 6 + parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ch')) + (hrows - 1) * rowOff) + 'px'; hd.classList.toggle('two', rows > 1); if (rows > 1 && !droneMine) UI.twoG = G;   // keeps the two-row height for the mission: the hand never jumps
  var legal = G.phase === 'play' && s === ME && !UI.hold && !UI.sigMode && !UI.flareMode && !askPending() ? legalCards(G, G.turn) : [];
  if (UI.tut && UI.tut.only) { var ok1 = UI.tut.only[G.tricks.length] || []; legal = legal.filter(function (c) { return ok1.indexOf(c) >= 0; }); }
  h.forEach(function (c, i) {
    var r = Math.floor(i / per), j = i - r * per, m = Math.min(per, n - r * per), stepX = fit(m), x0 = Math.max(4, (W - (stepX * (m - 1) + cw)) / 2);
    var e = cardEl(c); e.style.left = (x0 + j * stepX) + 'px'; e.style.top = (y0 + r * rowOff) + 'px'; e.style.zIndex = i + 1;
    if (legal.indexOf(c) >= 0) e.classList.add('legal'); else if (legal.length) e.classList.add('dim');
    if (UI.sigMode && commPos(G, ME, c)) e.classList.add('sigok');
    if (UI.flareMode && c[0] !== 'r') e.classList.add('sigok');
    var tk = taskOfCard(c); if (tk && !tk.done) { e.classList.add('task'); e.appendChild(mk('span', 'own', tk.owner === ME && !UI.hot ? 'yours' : 'for ' + nm(tk.owner))); }
    e.setAttribute('role', 'button'); e.setAttribute('aria-label', cardName(c) + (legal.indexOf(c) >= 0 ? ', can be played' : ', in your hand'));
    e.addEventListener('click', function (ev) { if (e._held) { e._held = false; return; } e.setAttribute('data-tap', '1'); onHandTap(c, ev); }); holdZoom(e, function () { zoomCard(c); });
    hd.appendChild(e);
  });
}
function holdZoom(e, f) { var t = null; e.addEventListener('pointerdown', function () { t = setTimeout(function () { e._held = true; f(); }, 480); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { e.addEventListener(ev, function () { clearTimeout(t); }); }); e.addEventListener('contextmenu', function (ev) { ev.preventDefault(); }); }
function line(s) {
  if (UI.hold && UI.showTrick && !UI.rested) return 'Who wins the trick?';
  if (UI.hold && UI.showTrick && G.result && !G.result.ok) return G.result.why;
  if (G.result) return G.result.ok ? 'Mission complete!' : 'Mission lost';
  if (UI.hold) { var tw = nm(UI.showTrick ? UI.showTrick.winner : G.lead); return 'Trick to ' + (tw === 'You' ? 'you' : tw); }
  if (UI.say) return UI.say;
  if (UI.sigMode) return 'Tap a white-glow card to signal it';
  if (UI.flareMode) return 'Tap a card to pass ' + (UI.flareMode > 0 ? 'left' : 'right');
  if (G.phase === 'draft') return s === ME ? 'Tap a task card to take it' : nm(G.draftTurn) + ' is choosing a task';
  if (G.phase === 'ask') { var q = askWho(G); if (q === ME) return 'Answer the captain: yes or no'; if (q < 0) return G.cap === ME ? 'Tap the crew mate who gets it' : 'The captain is deciding'; return nm(q) + ' is answering'; }
  if (G.phase === 'play') { if (s !== ME) return nm(G.turn) + ' is playing'; var dr = G.turn === G.dummy ? 'Drone: ' : ''; if (askPending()) return 'Dive on, or send a flare first?'; if (G.trick.length) { var led = G.trick[0].c[0], has = G.hands[G.turn].some(function (c) { return c[0] === led; }); return dr + (has ? 'Follow suit: tap a glowing card' : 'No ' + suitWord(led) + ' left: play any card'); } return dr + 'Your lead: tap a glowing card'; }
  return '';
}
function askPanel() {
  var a = $('#askp'); if (G.phase === 'play' && canFlare(G) && !UI.flareAsked && !UI.tut) return; a.innerHTML = ''; a.classList.remove('on'); if (G.phase !== 'ask' || UI.hold) return;
  var q = askWho(G), k = G.ask.kind, cards = k === 'dist' ? G.pool.slice(0, 1) : G.pool, txt;
  if (k === 'notrick') txt = 'Captain: who can stay out of every trick?'; else if (k === 'onetrick') txt = 'Captain: who can win exactly one trick?';
  else txt = k === 'dist' ? 'Captain: who takes this task?' : 'Captain: who carries all ' + cards.length + ' task' + (cards.length > 1 ? 's' : '') + '?';
  a.appendChild(mk('p', null, txt));
  if (cards.length) { var r0 = mk('div', 'row'); cards.forEach(function (t) { var m = miniEl(t.card, tokHtml(t.tok)); m.addEventListener('click', function () { zoomTask(t); }); r0.appendChild(m); }); a.appendChild(r0); }
  var r = mk('div', 'row'); r.style.marginTop = '8px';
  if (q === ME) { var y = mk('button', 'btn pri', 'Yes, me'), n = mk('button', 'btn', 'No'); y.onclick = function () { apply({ t: 'answer', p: ME, yes: true }, ME); }; n.onclick = function () { apply({ t: 'answer', p: ME, yes: false }, ME); }; r.appendChild(y); r.appendChild(n); }
  else if (q < 0 && G.cap === ME) chooseTargets(G).forEach(function (p) { var b = mk('button', 'btn' + (G.answers[p] ? ' warm' : ''), (p === ME ? 'Me' : nm(p)) + (G.answers[p] == null ? '' : G.answers[p] ? ' ✓' : ' ✗')); b.onclick = function () { apply({ t: 'choose', p: p }, ME); }; r.appendChild(b); });
  a.appendChild(r); a.style.top = Math.max(76, Math.min(UI.cy, $('#board').clientHeight - 80)) + 'px'; a.classList.add('on');
}
function popAt(el, text) { if (!el || UI.fast) return; var r = el.getBoundingClientRect(), b = $('#app').getBoundingClientRect(), p = mk('div', 'pop', text); p.style.left = (r.left + r.width / 2 - b.left) + 'px'; p.style.top = (r.top - b.top + 10) + 'px'; $('#app').appendChild(p); setTimeout(function () { p.remove(); }, 1300); }
// ---------------------------------------------------------------- zoom (tap a card to see it large with its full text)
function zoomShow(card, text, btns, task) {
  var z = $('#zoom'), b = $('#zbig'); b.innerHTML = ''; if (card) { var e = task ? mk('div', 'tcard s-' + card[0], '<span class="rk">' + rankOf(card) + '</span>' + tokHtml(task.tok)) : cardEl(card); if (task) { e.style.width = '150px'; e.style.height = '220px'; e.setAttribute('data-art', 'task-' + SUITART[card[0]].slice(5)); } else e.style.position = 'relative'; b.appendChild(e); }
  b.style.display = card ? '' : 'none'; $('#ztxt').innerHTML = text; var r = $('#zrow'); r.innerHTML = '';
  (btns || []).concat([['Close', closeZoom]]).forEach(function (x) { var bt = mk('button', 'btn' + (x[2] ? ' pri' : ''), x[0]); bt.onclick = function () { closeZoom(); if (x[1] !== closeZoom) x[1](); }; r.appendChild(bt); });
  z.classList.add('on');
}
function closeZoom() { var was = $('#zoom').classList.contains('on'); $('#zoom').classList.remove('on'); if (was && G && UI.flareAsked && !UI.flareMode && G.phase === 'play' && !G.tricks.length && !G.trick.length && !G.result) later(step, 60); }
function cardText(c) {
  var t = '<b>' + cardName(c) + '</b><br>'; t += c[0] === 'r' ? 'Sonar: beats every coloured card. Higher sonar beats lower sonar.' : 'Follow suit if you can. The highest ' + SUIT_NAME[c[0]] + ' wins unless a sonar is played.';
  var tk = taskOfCard(c); if (tk) t += '<br>Task card: ' + nm(tk.owner) + ' must win the trick holding it' + (tk.tok ? ' (' + (tk.tok === 'O' ? 'Ω' : tk.tok) + ': ' + TOKTXT[tk.tok] + ')' : '') + '.';
  return t;
}
function zoomCard(c) {
  var btns = [];
  if (G && !askPending() && !UI.tut && G.phase === 'play' && sideToAct(G) === ME && legalCards(G, G.turn).indexOf(c) >= 0 && !UI.hold) btns.push(['Play it', function () { onHandTap(c); }, true]);
  if (G && !askPending() && canComm(G, ME) && commPos(G, ME, c) && G.hands[ME].indexOf(c) >= 0 && !UI.tut) btns.push(['Signal: ' + POSTXT[isDead(G) ? '?' : commPos(G, ME, c)], function () { UI.sigMode = true; onHandTap(c); }]);
  zoomShow(c, cardText(c) + (askPending() ? '<br><b>First choose: flare or dive on.</b>' : ''), btns);
}
function zoomTask(t) {
  var who = t.owner == null ? 'Not taken yet. Whoever takes it must win the trick that holds ' + cardName(t.card) + '.' : nm(t.owner) + ' must win the trick that holds ' + cardName(t.card) + '.';
  zoomShow(t.card, '<b>Task: ' + cardName(t.card) + '</b><br>' + who + (t.tok ? '<br>' + (t.tok === 'O' ? 'Ω' : t.tok) + ': ' + TOKTXT[t.tok] + '.' : '') + (t.done ? '<br>Done ✓' : ''), [], t);
}
function zoomSeat(p) {
  var tx = '<b>' + nm(p) + '</b>' + (G.cmd === p ? ' (captain)' : '') + '<br>' + (p === G.dummy ? 'The drone plays face-up cards; ' + nm(G.ctrl[p]) + ' plays for it.' : G.hands[p].length + ' cards in hand, ' + G.won[p] + ' tricks won.');
  var ts = G.tasks.filter(function (t) { return t.owner === p; }); if (ts.length) tx += '<br>Tasks: ' + ts.map(function (t) { return cardName(t.card) + (t.done ? ' ✓' : ''); }).join(', ');
  if (G.comm[p]) tx += '<br>Signal: ' + cardName(G.comm[p].c) + ' is their ' + POSTXT[G.comm[p].pos] + (G.comm[p].pos === '?' ? '' : ' ' + SUIT_NAME[G.comm[p].c[0]]);
  zoomShow(null, tx, []);
}
// ---------------------------------------------------------------- end of a mission
function endMission() {
  if (UI.ended) return; UI.ended = true; render(); var ok = G.result.ok, st = $('#stamp');
  st.innerHTML = (ok ? 'MISSION COMPLETE' : 'MISSION LOST') + '<small>' + (ok ? 'Mission ' + G.mission.n + ' logged' : G.result.why) + '</small>'; st.className = ok ? '' : 'fail'; st.setAttribute('data-art', ok ? 'stamp-complete' : 'stamp-lost'); st.style.backgroundImage = ''; artApply(); void st.offsetWidth; st.classList.add('on');
  sfx(ok ? 'done' : 'fail'); musicSync();
  if (ok) { var lb = ls('ds-log') || {}; lb[G.mission.n] = 1; ls('ds-log', lb); }
  later(function () {
    if (UI.mode === 'tut') { try { GXT.act({ type: 'event', what: 'done' }); } catch (e) { } return; }
    if (UI.mode === 'campaign' && window.GXC && GXC.active()) { var why = !G.result.ok && G.result.why; GXC.finish(G); if (why) whyOnResult(why, 0); return; }
    showResult();
  }, UI.fast ? 80 : 1900);
}
function whyOnResult(why, n) {   // the Story result card says why the mission failed (the shared card has no reason line)
  var h = document.querySelector('.gxc-res h2'); if (h && !document.querySelector('.gxc-res .ds-why')) { var p = mk('p', 'ds-why', why + '.'); h.insertAdjacentElement('afterend', p); return; }
  if (n < 40) setTimeout(function () { whyOnResult(why, n + 1); }, 100);
}
function showResult() {
  var ok = G.result.ok; var rs = $('#res'); rs.classList.remove('hasart'); rs.style.backgroundImage = ''; rs.setAttribute('data-art', ok ? 'result-complete' : 'result-lost'); artApply();
  $('#resH').textContent = ok ? 'Mission ' + G.mission.n + ' complete' : 'Mission ' + G.mission.n + ' lost';
  $('#resP').textContent = ok ? 'Every task went to the right crew mate in ' + G.tricks.length + (G.tricks.length === 1 ? ' trick.' : ' tricks.') + (G.flare ? ' (A flare was used.)' : '') : G.result.why + '.';
  var X = $('#resX'); X.innerHTML = '';
  if (ok) { var sigs = G.commUsed.filter(function (u) { return u; }).length, st = [true, !G.flare, sigs <= 2], n = st.filter(Boolean).length;
    X.appendChild(mk('div', 'rstars', st.map(function (v) { return v ? '★' : '<i>★</i>'; }).join(''))); X.appendChild(mk('p', null, n + ' of 3 stars: complete' + (st[1] ? ', no flare' : '') + (st[2] ? ', 2 or fewer signals' : ''))); }
  else if (G.tricks.length) { var lt = G.tricks[G.tricks.length - 1], rp = mk('div', 'rreplay'); rp.appendChild(mk('b', null, 'The trick that failed (trick ' + G.tricks.length + ')')); var rt = mk('div', 'rt');
    lt.cards.forEach(function (x) { var tk = taskOfCard(x.c), f = mk('figure', tk && tk.wonBy !== tk.owner ? 'bad' : x.p === lt.winner ? 'win' : ''); f.appendChild(miniEl(x.c)); f.appendChild(mk('figcaption', null, nm(x.p) + (x.p === lt.winner ? ' won' : ''))); rt.appendChild(f); });
    rp.appendChild(rt); X.appendChild(rp); }
  var r = $('#resRow'); r.innerHTML = '';
  var b1 = mk('button', 'btn pri big', ok ? 'Next mission' : 'Try again'); b1.id = 'again'; b1.onclick = function () { startGame({ players: UI.players, mission: ok ? Math.min(50, G.mission.n + 1) : G.mission.n, humans: UI.humans.length, level: UI.level }); };
  var b2 = mk('button', 'btn', 'Change setup'); b2.onclick = showSetup; var b3 = mk('button', 'btn', 'Title'); b3.onclick = showTitle;
  r.appendChild(b1); r.appendChild(b2); r.appendChild(b3); $('#res').classList.add('on');
}
// ---------------------------------------------------------------- title, setup
function showTitle() { clearTimeout(UI.timer); UI.goon = null; try { if (window.GXT && GXT.active()) GXT.stop(); } catch (e) { } ['setup', 'res'].forEach(function (id) { $('#' + id).classList.remove('on'); }); $('#title').classList.add('on'); tutMenu(); musicSync(); }
function showSetup() {
  clearTimeout(UI.timer); UI.goon = null;
  $('#title').classList.remove('on'); $('#res').classList.remove('on'); $('#setup').classList.add('on');
  var sg = $('#segP'); sg.innerHTML = ''; [2, 3, 4, 5].forEach(function (n) { var b = mk('button', n === UI.players ? 'on' : '', String(n)); b.setAttribute('aria-label', n + ' crew'); b.onclick = function () { UI.players = n; ls('ds-pl', n); showSetup(); }; sg.appendChild(b); });
  UI.nh = Math.min(UI.nh || 1, UI.players);
  var sh = $('#segH'); sh.innerHTML = ''; for (var hn = 1; hn <= UI.players; hn++) (function (hn) { var b = mk('button', hn === UI.nh ? 'on' : '', String(hn)); b.setAttribute('aria-label', hn + ' at this device'); b.onclick = function () { UI.nh = hn; showSetup(); }; sh.appendChild(b); })(hn);
  var nr = $('#nameRow'); if (!nr) { nr = mk('div', 'setrow'); nr.id = 'nameRow'; $('#segH').parentNode.insertAdjacentElement('afterend', nr); } nr.innerHTML = ''; nr.style.display = UI.nh > 1 ? '' : 'none';
  if (UI.nh > 1) { nr.appendChild(mk('label', null, 'Names')); var nl = ls('ds-names') || []; for (var q = 0; q < UI.nh; q++) (function (q) { var inp = mk('input', 'nmin'); inp.type = 'text'; inp.maxLength = 12; inp.placeholder = 'Diver ' + (q + 1); inp.value = nl[q] || ''; inp.setAttribute('aria-label', 'Name of diver ' + (q + 1)); inp.oninput = function () { var a = ls('ds-names') || []; a[q] = inp.value; ls('ds-names', a); }; nr.appendChild(inp); })(q); }
  var sl = $('#segL'); sl.innerHTML = ''; [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard']].forEach(function (x) { var b = mk('button', x[0] === UI.qlevel ? 'on' : '', x[1]); b.onclick = function () { UI.qlevel = x[0]; ls('ds-lv', x[0]); showSetup(); }; sl.appendChild(b); });
  var m = DS_MISSIONS[UI.mission - 1]; $('#mNum').textContent = UI.mission; $('#mdesc').textContent = m.title + ': ' + m.log + (m.rule ? ' ' + m.rule : '') + (UI.players === 2 ? ' (2 crew: a drone plays face-up cards.)' : '');
  var lb = ls('ds-log') || {}, L = $('#logbook'); L.innerHTML = ''; for (var i = 1; i <= 50; i++) { var s = mk('span', lb[i] ? 'ok' : '', String(i)); L.appendChild(s); }
}
// ---------------------------------------------------------------- hint (bulb), coach bubbles, rules
function phaseId() { if (!G || G.result || UI.hold || askPending()) return null; var s = sideToAct(G); if (s !== ME) return null; if (G.phase === 'draft') return toldOrder() ? 'order' : 'draft'; if (G.phase === 'ask') return 'ask'; if (G.phase === 'play') return G.trick.length ? 'follow' : 'lead'; return null; }
function suggest() {
  if (!G || G.phase !== 'play' || sideToAct(G) !== ME || UI.hold) { if (G && G.phase === 'draft' && sideToAct(G) === ME) { var i = AIX.draftPick(G, G.draftTurn); return { target: function () { return poolEl(i); }, why: 'Your hand can win this task most easily.' }; } return null; }
  var c = AIX.choosePlay(G, G.turn, 'normal'), tk = taskOfCard(c), why = 'The crew simulation completes the mission most often with this card.';
  if (tk && tk.owner === ME) why = 'This card is your task: play it when you can win it.'; else if (tk) why = 'Pass this task card to ' + nm(tk.owner) + ' while they can win.';
  else if (!G.trick.length) why = 'A safe lead that keeps your crew on track.';
  return { target: function () { return handCardEl(c); }, why: why };
}
function rp(cards, extra) { return '<div class="rpic">' + cards.map(function (c) { return typeof c === 'string' && /^[ckta r]\d/.test(c) ? miniEl(c).outerHTML : c; }).join('') + (extra || '') + '</div>'; }
function rlab(t) { return '<span class="lab">' + t + '</span>'; }
var RULES = [
  { phase: ['lead', 'follow', 'draft'], title: 'The goal', text: 'Every task card must be won by its owner: they win the trick that holds it. Then the mission is complete.', pic: function () { return rp(['c7', rlab('task: its owner must win it')]); } },
  { phase: ['follow', 'lead'], title: 'Follow suit', text: 'The leader plays any card. Others must play the same colour if they can. Highest of that colour wins. No card of that colour? Play any card.', pic: function () { return rp(['c4', 'c9', 'c2', rlab('Coral 9 wins')]); } },
  { phase: ['follow', 'lead'], title: 'Sonar cards', text: 'Sonar 1-4 beat every colour. The captain holds Sonar 4 and leads the first trick.', pic: function () { return rp(['a9', 'r1', rlab('Sonar 1 beats Amber 9')]); } },
  { phase: 'draft', title: 'Taking tasks', text: 'Before play, starting with the captain, each diver takes one task card in turn until none are left. Take tasks your hand can win: high cards and sonars.', pic: function () { return rp([miniEl('k8').outerHTML, rlab('tap a task card to take it')]); } },
  { phase: 'draft', title: 'Order marks', text: '1-5: those tasks must be done in that exact order. Arrows (>, >>, >>>): in arrow order. Ω: the very last task. Unmarked tasks can come any time.', pic: function () { return rp(['<span class="tag">1</span>', '<span class="tag">2</span>', '<span class="tag">Ω</span>', rlab('first, second, last')]); } },
  { phase: 'lead', title: 'Signals', text: 'Once per mission, before a trick, show one colour card to the crew and say if it is your ▲ highest, ● only or ▼ lowest of that colour. Sonars cannot be signalled.', pic: function () { return rp(['<span class="tag">▲ highest</span>', '<span class="tag">● only</span>', '<span class="tag">▼ lowest</span>']); } },
  { phase: 'lead', title: 'Flare', text: 'Before the first trick the crew may send one flare: everyone passes one colour card left or right. It costs the No flare star.', pic: function () { return rp([rlab('🔥 flare'), miniEl('t2').outerHTML, rlab('→ next diver')]); } },
  { phase: 'follow', title: 'Winning the trick', text: 'The winner leads the next trick. A task card won by the wrong diver, or out of order, ends the mission.', pic: function () { return rp(['k3', 'k9', rlab('Kelp 9 wins, leads next')]); } },
  { phase: 'ask', title: 'Special missions', text: 'Some missions add a rule: the captain picks who carries tasks or who must win no tricks, silence (no signals), dead zone (signals hide the position), or sonars that must win. Answer the captain honestly.', pic: function () { return rp([rlab('Captain asks: Yes / No')]); } },
  { phase: ['draft', 'lead'], title: 'Two divers', text: 'With 2 crew a drone plays face-up cards from 7 stacks, shown on the board under the crew. The captain plays for it; when a top card is played the card under it turns face up.', pic: function () { return rp(['r2', 'c5', 'a8', rlab('drone stacks')]); } }];
function helpInit() {
  try {
    GXH.init({ game: 'deep-signal', defaultOn: true, avoid: '.legal,#askp .btn,.seat.pick,#trick .cd',
      steps: { draft: { target: function () { return $('#pool'); }, title: 'Task cards', text: 'You must win the trick that holds the task card you take.' },
        order: { target: function () { return document.querySelector('#pool .tok'); }, title: 'Order marks', text: 'Do marked jobs in this order. The last mark comes last.' },
        lead: { target: function () { return $('#hand'); }, title: 'Your lead', text: 'Any card may lead. Signal first if the crew should know a card.' },
        follow: { target: function () { return $('#hand'); }, title: 'Following', text: 'The colour that was led must be followed if you can. Highest wins.' },
        ask: { target: function () { return $('#askp'); }, title: 'Captain asks', text: 'Say yes only if your hand can do it.' } },
      rules: RULES });
    GXH.bulb({ el: '#bulbbtn', suggest: suggest, rulesFor: function () { return phaseId() || 'lead'; } });
  } catch (e) { }
}
// ---------------------------------------------------------------- menu (shared settings drawer)
function menuInit() {
  try {
    GX.init({ key: 'ds' });
    var b = function (label, f) { var x = mk('button', 'btn', label); x.type = 'button'; x.onclick = function () { GX.close(); f(); }; return x; };
    GX.settings({ id: 'setd', title: 'Menu',
      game: function (S) { S.appendChild(GX.row('This game', [b('Rules', function () { GXH.rules(); }), b('Tutorial', function () { startTutorial(false); }), b('Restart', function () { if (G) startGame({ players: UI.players, mission: G.mission.n, mode: UI.mode === 'tut' ? 'quick' : UI.mode, level: UI.level, humans: UI.humans.length }); }), b('Title', showTitle)])); S.appendChild(GX.row('After each trick', GX.seg([['tap', 'Wait for my tap'], ['run', 'Run on']], ls('ds-run') ? 'run' : 'tap', function (v) { ls('ds-run', v === 'run'); }, 'After each trick'))); },
      sound: function (S) { S.appendChild(GX.row('Sound effects', GX.onoff(SND.on, function (v) { SND.on = v; ls('ds-snd', v); }))); S.appendChild(GX.row('Music', [GX.onoff(MUSIC_ON, function (v) { MUSIC_ON = v; ls('ds-mus', v); musicSync(); }), b('Pick music', function () { try { GXMUS.open(); } catch (e) { } })], (window.DS_MUSIC || []).length ? '' : '')); },
      help: function (S) { try { S.appendChild(GXH.settingsRow()); } catch (e) { } },
      about: { name: 'Deep Signal', version: '1.0', text: 'Original names, missions and art for the Game Night Shelf. Temporary icons: game-icons.net by Lorc and Delapouite, CC BY 3.0.' } });
    GX.onPref && GX.onPref(function (k) { if (k === 'ai') AIDELAY = UI.fast ? 60 : GX.aiDelay(AIPACE); });
    if (GX.aiDelay && !UI.fast) AIDELAY = GX.aiDelay(AIPACE);
  } catch (e) { console.warn(e); }
}
// ---------------------------------------------------------------- story (the 50-mission logbook)
function campaignInit() {
  try {
    GXC.init({ game: 'deep-signal', data: window.CAMPAIGN,
      startChapter: function (def) { if (def.setup.mission === 1 && !def.easy) return startTutorial(true); startGame({ players: def.setup.players || 4, mission: def.setup.mission, mode: 'campaign', level: def.opponent.aiLevel === 'hard' ? 'hard' : 'normal', flareFree: !!def.setup.flareFree }); },
      isWon: function (G) { return !!(G.result && G.result.ok); },
      metrics: function (G) { return { won: !!(G.result && G.result.ok), noflare: !G.flare || UI.flareFree, signals: G.sig.filter(function (s) { return !isHuman(s.p); }).length, tricks: G.tricks.length }; },
      onExit: showTitle,
      portrait: function (who) { var c = (window.CAMPAIGN.cast || {})[who], f = c && c.portrait ? c.portrait.replace('.webp', '') : who; if (/^portrait-/.test(f)) return portraitUrl(f.slice(9)); return artHas(f) ? 'media/' + f + '.webp' : null; },
      scores: function (G) { return [G.result && G.result.ok ? 1 : 0]; }, seats: function (G) { return [{ name: 'You', me: true }]; } });
  } catch (e) { console.warn(e); }
}
// ---------------------------------------------------------------- boot
function boot() {
  UI.players = ls('ds-pl') || 4; UI.qlevel = ls('ds-lv') || 'normal'; menuInit(); helpInit(); campaignInit(); musicInit(); artLoad();
  $('#storyB').onclick = function () { $('#title').classList.remove('on'); GXC.open(); };
  $('#quickB').onclick = showSetup; $('#howB').onclick = function () { GXH.rules(); };
  $('#setBack').onclick = showTitle; $('#startB').onclick = function () { startGame({ players: UI.players, mission: UI.mission, humans: UI.nh, level: UI.qlevel }); };
  $('#mMinus').onclick = function () { UI.mission = UI.mission > 1 ? UI.mission - 1 : 50; showSetup(); }; $('#mPlus').onclick = function () { UI.mission = UI.mission < 50 ? UI.mission + 1 : 1; showSetup(); };
  $('#helpB').onclick = function () { GXH.rules(phaseId() || undefined); };
  $('#sigB').onclick = function () { if (!G || !canComm(G, ME)) return; if (!tutOk({ type: 'tap', what: 'sigB' })) return; UI.sigMode = !UI.sigMode; UI.flareMode = 0; render(); };
  $('#flareB').onclick = function () { if (!G || !canFlare(G)) return; zoomShow(null, '<b>Flare</b><br>Everyone passes one card (not a sonar) to the same side. You lose the "No flare" star.', [['Pass left', function () { flareDir(1); }, true], ['Pass right', function () { flareDir(-1); }]]); };
  $('#zoom').addEventListener('click', function (e) { if (e.target.id === 'zoom') closeZoom(); });
  ['#board', '#dock'].forEach(function (sel) { $(sel).addEventListener('click', function (e) { if (Date.now() - (UI.bubT || 0) < 500) { e.stopPropagation(); e.preventDefault(); return; } goOn(e); }, true); });
  document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('.gxh-bub')) UI.bubT = Date.now(); }, true);   // closing a tip must not also tap what lies under it
  $('#skipB').onclick = function (e) { e.stopPropagation(); UI.skip = true; edge(); if (!UI.hold) step(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeZoom(); });
  window.addEventListener('resize', function () { if (G) render(); });
  ['#board', '#hand', '#dock'].forEach(function (sel) { $(sel).addEventListener('click', function (e) { if (e.target === e.currentTarget || e.target.id === 'trick' || e.target.id === 'seats' || e.target.id === 'mine') nudge(); }); });
  document.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('.gx-set-nav .gx-chip'); if (c) { c.classList.toggle('ds-hit'); c.dataset.hit = (+c.dataset.hit || 0) + 1; } });
  tutMenu();
}
function pingFx(el) { if (!el || UI.fast) return; var r = el.getBoundingClientRect(), f = mk('div', 'pingfx'); f.setAttribute('data-art', 'fx-ping'); f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + r.height / 2) + 'px'; document.body.appendChild(f); artApply(); setTimeout(function () { f.remove(); }, 900); }
function nudge() { var m = $('#msg'); m.classList.remove('flash'); void m.offsetWidth; m.classList.add('flash'); setTimeout(function () { m.classList.remove('flash'); }, 700); }
function tutMenu() { try { $('#tutSlot').innerHTML = GXT.menuHTML({ game: 'deep-signal', first: !ls('ds-played'), cls: 'btn', launch: function () { startTutorial(false); } }).replace(/New here\? Learn in 5 minutes|Tutorial/, 'Learn to play'); } catch (e) { } }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
