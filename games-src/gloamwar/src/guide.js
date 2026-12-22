/* Gloamwar coach: the game always shows ONE obvious next action. The move is AI.move(G,'hard') for the player's side (the same code the
   computer plays with), turned into a target on screen (die, button, region, army, hero) with a pulsing ring and a one-line prompt.
   Turns 1-3 also show a bubble next to the target; later only the ring and the prompt stay. Menu > Coach turns the ring off.
   COACH.get() -> { m, el(), text } or null. Tested by tools/coach-test.js (the target always matches a legal move). */
var COACH = { on: true, cache: null, bub: null, ringT: null, focused: null };
try { COACH.on = JSON.parse(localStorage.getItem('gw-coach') || 'true') !== false; } catch (e) { }
COACH.active = function () { return !!(G && !G.win && (G.turn <= 2 || (window.ADV && ADV.asked)) && !document.body.classList.contains('scr-on') && UI.mode !== 'tut' && UI.mode !== 'lesson' && human(sideToAct(G)) && !UI.hold && !(window.GXT && GXT.active && GXT.active())); };
COACH.best = function () {
  var key = G.rs + '|' + G.turn + '|' + G.phase + '|' + JSON.stringify(G.used) + '|' + JSON.stringify(G.pend) + '|' + G.log.length;
  if (COACH.cache && COACH.cache.k === key) return COACH.cache.m;
  var s = AI.s, m = null; try { m = AI.move(G, G.turn <= 2 ? 'hard' : 'normal'); } catch (e) { } AI.s = s;   // after the 2-turn demo the advisor (asked only) is a fair adviser, not the best player   // never disturb the rival's own random stream
  COACH.cache = { k: key, m: m }; return m;
};
var $q = function (s) { return document.querySelector(s); };
function cAct(k) { return function () { return $q('#acts .act[data-key="' + k + '"]'); }; }
function cReg(r) { return function () { return document.getElementById(tokId(r)) || document.getElementById('ban-' + r) || document.getElementById('rg-' + r); }; }
function cTok(r) { return function () { return document.getElementById(tokId(r)) || document.getElementById('rg-' + r); }; }
var WHY = { cmove: 'walk the Relic toward the Furnace', chide: 'hide the Relic so it can walk again', csep: 'send a hero to wake a nation', dip: 'bring a nation closer to war',
  recruit: 'raise new troops', amove: 'march armies to the front', attack: 'this attack has good odds', lattack: 'a strategos makes this attack strong', lmove: 'move a led army',
  card: 'play a card', draw: 'draw a card for later', nzmove: 'fly riders to hunt the Relic', charmove: 'move your heroes', sortie: 'break the siege', skip: 'nothing better to do with it',
  minion: 'a servant joins the war', hero: 'a hero joins the war' };
COACH.get = function () {
  if (!COACH.active()) return null;
  var m = COACH.best(); if (!m) return null;
  var p = G.pend, me = UI.side, el = null, t = '', rid = null;
  if (p) {
    switch (p.h) {
      case 'discard': if (m.t !== 'discard') return null; el = function () { return $q('#sheet [data-d="' + m.c + '"]'); }; t = 'Discard ' + (CARD[m.c] ? CARD[m.c].n : 'a card'); break;
      case 'damage': el = cAct(m.t === 'taint' ? 'taint' : 'absorb-' + m.c); t = m.t === 'taint' ? 'Take the corruption: keep your heroes' : 'Let ' + (CHARS[m.c] ? CHARS[m.c].short : 'a hero') + ' fall to save the Relic'; break;
      case 'reveal': case 'attack': rid = m.to; el = cReg(m.to); t = (p.h === 'attack' ? 'Attack ' : 'Tap ') + rn(m.to); break;
      case 'recruit':
        if (m.t === 'recdone') { el = cAct('recdone'); t = 'Done mustering'; }
        else if (UI.src && UI.src.kind === 'rec') { if (UI.src.rid !== m.rid) return null; el = cAct('rec-' + m.k); t = 'Raise ' + ({ r: 'a skutatos', e: 'a cataphract', l: 'a strategos' }[m.k]) + ' at ' + rn(m.rid); }
        else { rid = m.rid; el = cReg(m.rid); t = 'Muster at ' + rn(m.rid); }
        break;
      case 'amove': case 'charmove': case 'nzmove':
        var done = { amove: 'mvdone', charmove: 'cmdone', nzmove: 'nzdone' }[p.h];
        if (m.t === done) { el = cAct(done); t = 'Stop moving'; break; }
        var sid = m.t === 'nz' ? 'r:' + m.from : m.c ? 'c:' + m.c : 'r:' + m.from;
        if (UI.src && UI.src.kind === 'two') { if (UI.src.id !== sid) return null; rid = m.to; el = function () { return document.getElementById('rg-' + m.to); }; t = 'Move to ' + rn(m.to); }
        else if (m.c) { el = function () { return $q('[data-tap="c:' + m.c + '"]'); }; t = 'Tap ' + CHARS[m.c].short + ' to move'; rid = G.C[m.c]; }
        else { rid = m.from; el = cTok(m.from); t = 'Tap your army at ' + rn(m.from); }
        break;
      case 'sep':
        if (UI.src && UI.src.kind === 'sep') { if (UI.src.cs !== m.cs.join()) return null; rid = m.to; el = function () { return document.getElementById('rg-' + m.to); }; t = 'Send them to ' + rn(m.to); }
        else { el = cAct('sep-' + m.cs.join()); t = 'Choose who leaves'; }
        break;
      case 'battle':
        if (p.d && p.d.luck === me && ['cease', 'retreat', 'stay'].indexOf(m.t) >= 0) { var bold = validMoves(G).filter(function (x) { return ['cont', 'field', 'stand', 'adv', 'walls'].indexOf(x.t) >= 0; })[0]; if (bold) m = bold; }   // scripted first battle: always press on
        if (m.t === 'bcard') { el = function () { return m.c ? $q('#battle .bcard[data-c="' + m.c + '"]') : $q('#bacts .btn'); }; t = m.c ? 'Play ' + CARD[m.c].cb.t : 'Fight without a card'; }
        else { el = function () { return $q('#bacts .btn[data-t="' + m.t + '"]'); }; t = { field: 'Fight in the open field', walls: 'Hold behind the walls', cont: 'Fight on: you are winning', cease: 'Stop the attack', stand: 'Stand and fight', retreat: 'Retreat to save the army', stay: 'Stay put', adv: 'Advance into the region' }[m.t] || 'Choose'; }
        break;
      case 'effect':
        var rr = m.t === 'eatk' ? m.to : m.rid || (m.r && String(m.r).replace('in:', '')) || m.to;
        if (rr && REG[rr]) { rid = rr; el = function () { return document.getElementById('rg-' + rr); }; t = 'Tap ' + rn(rr); } else return null;
        break;
      default: return null;
    }
  } else if (G.phase === 'company') {
    if (m.t === 'declare') { rid = m.to; el = function () { return document.getElementById('rg-' + m.to); }; t = 'Bank the steps at ' + rn(m.to); }
    else if (m.t === 'cdone') { el = cAct('cdone'); t = 'Tap Keep hidden: the Relic stays secret'; }
    else if (m.t === 'road') { el = cAct('road'); t = 'Step onto the Furnace Road'; }
    else return null;
  } else if (G.phase === 'hunt') { el = cAct('hunt' + m.n); t = m.n ? 'Send ' + m.n + (m.n === 1 ? ' die' : ' dice') + ' to hunt the Relic' : 'Keep every die for war'; }
  else if (G.phase === 'act') {
    if (m.t === 'pass') { el = cAct('pass'); t = 'Pass: let the rival act first'; }
    else if (m.t === 'lamp') return null;
    else if (m.t === 'die') {
      var f = G.dice[me][m.i], fn = FACE_NAME[f] || 'action';
      fn = DICE.word(f);
      if (UI.die == null) { el = function () { return $q('#mydice .die[data-is~="' + m.i + '"]'); }; t = 'Tap the ' + fn + ' die: ' + (WHY[m.a] || 'a strong move'); }
      else if (G.dice[me][UI.die] !== f) return null;
      else if (f === 'W' && !UI.asFace && m.as) { el = cAct('as-' + m.as); t = 'Use it as ' + (FACE_NAME[m.as] || m.as); }
      else if (m.a === 'dip' || m.a === 'draw') { if (UI.sub) { el = cAct(m.a === 'dip' ? 'dip-' + m.n : 'draw-' + m.d); t = m.a === 'dip' ? 'Stir ' + NATIONS[m.n].short : 'Draw from this deck'; } else { el = cAct(m.a); t = (m.a === 'dip' ? 'Stir a nation: ' : 'Draw a card: ') + (m.a === 'dip' ? NATIONS[m.n].short + ' nears war' : 'cards win battles'); } }
      else if (m.a === 'minion' || m.a === 'hero') { el = cAct(m.a + '-' + m.c); t = CHARS[m.c].short + ' enters the war'; }
      else if (m.a === 'card') { el = function () { return (UI.sheet === 'cards' && $q('#sheet [data-p="' + m.c + '"]')) || cAct('card')(); }; t = 'Play ' + (CARD[m.c] ? CARD[m.c].n : 'a card'); }
      else if ((m.a === 'attack' || m.a === 'lattack' || m.a === 'lmove' || m.a === 'sortie') && UI.src && UI.src.kind === 'attackFrom') { rid = m.from; el = cTok(m.from); t = 'Tap your army at ' + rn(m.from); }
      else { el = cAct(m.a); var lab = ACT_LABEL[m.a]; t = (lab ? lab[0] : 'Choose') + ': ' + (WHY[m.a] || 'a strong move'); }
    } else return null;
  } else return null;
  t = t.charAt(0).toUpperCase() + t.slice(1);
  // pr: the map region this step is about (pulsed on the map even when the tap target is a die or a button)
  var pr = rid || m.to || m.rid || m.from || (m.c && G.C && G.C[m.c]) || null;
  if (!pr && (m.a === 'cmove' || m.a === 'chide' || m.t === 'road' || m.t === 'cdone' || G.phase === 'hunt') && G.F && UI.side === 'D') pr = G.F.loc;   // the Gloam never learns where the hidden Lantern is
  if (pr && !REG[pr]) pr = null;
  var el0 = el;   // an open window that hides the target: ring its close button first ("Close the cards")
  if (UI.sheet && !(m.t === 'discard') && !(m.a === 'card' && UI.sheet === 'cards')) el = function () { var e = el0 && el0(); if (e && e.closest && e.closest('#sheet')) return e; return $q('#sheet.on .ib.x') || e; }, t = el0 && el0() && el0().closest && el0().closest('#sheet') ? t : 'Close this window to go on';
  return { m: m, el: el, text: t, rid: rid, pr: pr };
};
/* draw: ring + prompt (+ bubble on turns 1-3). Called at the end of render(). */
COACH.draw = function () {
  var c = null; try { c = COACH.get(); } catch (e) { console.warn(e); }
  COACH.cur = c;
  var ring = document.getElementById('cring');
  // map: the step's target region pulses, everything not relevant to the step is dimmed (rel = legal moves and the selected army)
  var rel = (MV.hl && MV.hl.regions) || [], tgt = c && c.pr && c.el && c.el() ? c.pr : null;
  if (MV.hl && MV.hl.sel) rel = rel.concat([MV.hl.sel]);
  if (c && c.m) [c.m.from, c.m.to, c.m.rid].forEach(function (x) { if (x && REG[x]) rel = rel.concat([x]); });
  var advOn = window.ADV ? ADV.on() : true; if (!advOn) tgt = null;   // the coach points only when asked (ADV): the player decides
  MV.setTarget(tgt, tgt ? rel.concat([tgt]) : rel, !(c && c.rid));
  if (!c || !COACH.on || !advOn || !c.el || !c.el()) { if (ring) ring.style.display = 'none'; COACH.bubble(null); return c; }
  if (!ring) { ring = document.createElement('div'); ring.id = 'cring'; ring.className = 'pring cring'; document.body.appendChild(ring); }
  var key = c.pr && c.pr + G.log.length;   // pan/zoom once per target: on a phone the target is brought in view at a readable zoom
  if (c.pr && COACH.focused !== key && (!MV.seen(c.pr) || innerWidth < 700)) { COACH.focused = key; MV.focus(c.pr, innerWidth < 700 ? Math.max(MV.k, 0.95) : 0); }
  var msg = document.getElementById('msg'), early = G.turn <= 3;   // turns 1-3: the bubble says what to tap, the strip says what you are playing for
  var phone = innerWidth < 900, goalTxt = UI.side === 'D' ? 'Goal: carry the relic to the Furnace' : 'Goal: hunt the relic to corruption 12';
  var setMsg = function (goal) { var m2 = document.getElementById('msg'); if (m2) m2.innerHTML = '<span class="cpr">' + (goal ? goalTxt : c.text) + '</span>'; };
  setMsg(early && !phone);   // phones: the coach line IS the one instruction line (goal lives in the goal window); PC: goal while the bubble speaks
  var upd = function () { if (document.querySelector('.gx-drawer.on,.gxh-rules,#gxr:not([hidden])')) { ring.style.display = 'none'; if (COACH.bub) COACH.bub.style.display = 'none'; return; }   // a menu or rules window is up: nothing over it, back when it closes
    if (!COACH.active()) { COACH.hide(); return; } var e = COACH.cur && COACH.cur.el && COACH.cur.el(); if (!e || !e.getBoundingClientRect || (UI.sheet && !(e.closest && e.closest('#sheet')))) { ring.style.display = 'none'; if (COACH.bub) COACH.bub.style.display = 'none'; return; } if (COACH.bub) COACH.bub.style.display = ''; var b = e.getBoundingClientRect(); if (!b.width) { ring.style.display = 'none'; return; }
    var d = Math.max(54, Math.min(150, Math.max(b.width, b.height) + 16)), sq = e.closest && e.closest('#acts,#bacts,#battle,#sheet'); ring.style.display = ''; ring.classList.toggle('sq', !!sq);
    if (sq) { ring.style.width = (b.width + 12) + 'px'; ring.style.height = (b.height + 12) + 'px'; ring.style.left = (b.left - 6) + 'px'; ring.style.top = (b.top - 6) + 'px'; }
    else { ring.style.width = ring.style.height = d + 'px'; ring.style.left = (b.left + b.width / 2 - d / 2) + 'px'; ring.style.top = (b.top + b.height / 2 - d / 2) + 'px'; }
    var inPanel = !!(e.closest && e.closest('#battle,#sheet')); if (COACH.bub) { COACH.bub.style.display = inPanel ? 'none' : ''; if (!inPanel) { COACH.place(b); if (COACH.bub && COACH.bubHit(ring)) { COACH.bub.style.display = 'none'; setMsg(false); } else if (COACH.bub) setMsg(early); } }   // inside a window the ring is enough: no bubble over its text
  };
  clearInterval(COACH.ringT); COACH.ringT = setInterval(upd, 250);
  COACH.bubble(window.ADV && ADV.asked ? '<b>Advisor:</b> ' + c.text : early && !phone ? c.text : null); upd();
  return c;
};
COACH.bubble = function (text) {
  if (!text) { if (COACH.bub) { COACH.bub.remove(); COACH.bub = null; } return; }
  if (!COACH.bub) { COACH.bub = document.createElement('div'); COACH.bub.id = 'cbub'; COACH.bub.setAttribute('role', 'status'); document.body.appendChild(COACH.bub); }
  COACH.bub.innerHTML = '<i class="ca"></i>' + text;
};
COACH.bubHit = function (ring) {   // the bubble may not cover a token, a map label or the ring
  var bb = COACH.bub.getBoundingClientRect(), hit = false;
  var ov = function (a) { return Math.min(a.right, bb.right) - Math.max(a.left, bb.left) > 0 && Math.min(a.bottom, bb.bottom) - Math.max(a.top, bb.top) > 0; };
  document.querySelectorAll('#dyn .tok, #map text.mlbl').forEach(function (n) { if (!hit && ov(n.getBoundingClientRect())) hit = true; });
  if (!hit && ring && ring.style.display !== 'none' && ov(ring.getBoundingClientRect())) hit = true;
  return hit;
};
/* bubble sits next to the target, on the side with room, never on it */
COACH.place = function (b) {
  var e = COACH.bub, W = innerWidth, H = innerHeight, w = Math.min(280, W - 24); e.style.width = w + 'px';
  var h = e.offsetHeight, above = b.top - h - 18 > 60, x = Math.max(12, Math.min(W - w - 12, b.left + b.width / 2 - w / 2));
  var y = above ? b.top - h - 16 : Math.min(H - h - 8, b.bottom + 16);
  var dk = document.getElementById('dock'), dr = dk && dk.getBoundingClientRect();   // a target in the dock: the bubble floats over the map, never over the dock strip
  if (dr && b.top >= dr.top - 2 && dr.top - h - 12 > 60 && innerWidth < 1000) { y = dr.top - h - 12; above = true; }
  var rt = false; if (dr && innerWidth >= 1000 && b.left >= dr.left - 2) { rt = true; x = dr.left - w - 18; y = Math.max(64, Math.min(H - h - 8, b.top + b.height / 2 - h / 2)); }   // PC: beside the side panel, over the map
  e.style.left = x + 'px'; e.style.top = y + 'px'; e.classList.toggle('dn', !above && !rt); e.classList.toggle('rt', rt);
  var a = e.querySelector('.ca'); if (a) a.style.left = Math.max(14, Math.min(w - 28, b.left + b.width / 2 - x - 8)) + 'px';
};
COACH.hide = function () { clearInterval(COACH.ringT); var r = document.getElementById('cring'); if (r) r.style.display = 'none'; COACH.bubble(null); COACH.cur = null; if (window.MV && document.getElementById('pulse')) MV.setTarget(null, []); };
COACH.toggle = function (v) { COACH.on = v; try { localStorage.setItem('gw-coach', JSON.stringify(v)); } catch (e) { } if (G) render(); };
/* ---- undo: the player's last move, while it is still their turn and nothing random came out of it */
var RANDOM_EV = { hunt: 1, tile: 1, round: 1, roll: 1, battle: 1, death: 1, reveal: 1 };
COACH.snap = function () { try { return { g: JSON.stringify(G), ai: AI.s }; } catch (e) { return null; } };
COACH.canUndo = function () { return !!(UI.undo && G && !G.win && UI.mode !== 'tut' && UI.mode !== 'lesson' && human(sideToAct(G)) && !UI.hold); };
COACH.undo = function () { if (!COACH.canUndo()) return; var u = UI.undo; UI.undo = null; G = JSON.parse(u.g); AI.s = u.ai; UI.die = null; UI.src = null; UI.sub = null; UI.asFace = null; UI.split = 0; COACH.cache = null; toast('Move taken back'); render(); };
/* ---- decision layer (Dec 2026): the advisor speaks only when asked (Advise button); every choice shows what it would do.
   ADV.sim(mv) plays the move on a copy of the game with the real engine and the AI for both sides until the battle is over:
   win chance and troops lost, averaged over N rolls. Used for battle cards, battle choices and attack targets. */
var ADV = { asked: false, cache: {} };
try { ADV.games = +(localStorage.getItem('gw-games') || 0); } catch (e) { ADV.games = 0; }
ADV.on = function () { return ADV.asked || (ADV.games < 1 && G && G.turn <= 1 && !G.scn); };   // first turn of a first quick game: the coach still points
ADV.ask = function () { ADV.asked = true; COACH.cache = null; try { sfx('tap'); } catch (e) { } render(); };
ADV.foe = function (c, rid, side) { var a = c.A[rid], b = c.IN && c.IN[rid]; return (a && armySide(a) === side ? units(a) : 0) + (b && armySide(b) === side ? units(b) : 0); };
ADV.mine = function (c, side) { var n = 0; [c.A, c.IN || {}].forEach(function (A) { for (var r in A) if (A[r] && armySide(A[r]) === side) n += units(A[r]); }); return n; };
ADV.sim = function (mv, N, base) {
  var G = base || window.G; N = N || 24; var key = JSON.stringify(mv) + '|' + G.rs + '|' + G.log.length + '|' + JSON.stringify(G.pend && G.pend.d && [G.pend.d.stage, G.pend.d.round]) + (base ? '|b' + JSON.stringify(G.used) : '');
  if (ADV.cache[key]) return ADV.cache[key];
  var me = UI.side, s0 = AI.s, B0 = G.pend && G.pend.h === 'battle' ? G.pend.d : null, to = mv.to && !B0 ? mv.to : B0 && B0.to, att = B0 ? B0.as : G.pend && G.pend.h === 'attack' && G.pend.side ? G.pend.side : me;   // a rival's attack target: win = you still hold it
  if (!to) return null;
  var m0 = ADV.mine(G, me), win = 0, lost = 0, n = 0;
  for (var i = 0; i < N; i++) {
    var c = aiClone(G); c.rs = (G.rs ^ Math.imul(i + 1, 2654435761)) | 0; AI.s = 7771 + i * 131;
    try { performMove(c, mv); var g = 0; while (c.pend && c.pend.h === 'battle' && !c.win && g++ < 90) { var m = AI.move(c, 'normal'); if (!m) break; performMove(c, m); } } catch (e) { continue; }
    n++; var ok = me === att ? !ADV.foe(c, to, other(me)) : ADV.foe(c, to, me) > 0; if (ok) win++; lost += m0 - ADV.mine(c, me);
  }
  AI.s = s0; if (!n) return null;
  var r = { p: Math.round(win / n * 100), lost: Math.round(lost / n * 10) / 10 };
  ADV.cache[key] = r; return r;
};
ADV.tag = function (r, short) { if (!r) return ''; return '<em class="odds' + (r.p >= 60 ? ' up' : r.p < 35 ? ' dn' : '') + '">' + (short ? '' : 'win ') + r.p + '%' + (r.lost >= 0.5 ? ' · −' + Math.round(r.lost) : '') + '</em>'; };
ADV.bestAttack = function (dms) {   // die attack choices: the best target's win chance (the die move is played on a copy first)
  var best = null; dms.forEach(function (dm) { var c = aiClone(G); try { performMove(c, dm); } catch (e) { return; }
    validMoves(c).filter(function (m) { return m.t === 'atk'; }).forEach(function (m) { var r = ADV.sim(m, 10, c); if (r && (!best || r.p > best.p)) best = { p: r.p, lost: r.lost, to: m.to }; }); });
  return best;
};
ADV.huntRisk = function (n) { var c = aiClone(G); c.hb.g = n; c.hb.d = 0; return Math.round(riskOfMove(c) * 100); };
/* threats: rival armies next to your cities/strongholds that outnumber what you have there (told once per turn) */
ADV.threats = function () {
  var me = UI.side, o = other(me), out = [];
  REGIONS.forEach(function (r) { if (!isSettle(r.id) || controller(G, r.id) !== me) return; var mine = ADV.foe(G, r.id, me), foe = 0;
    r.adj.forEach(function (x) { var a = G.A[x]; if (a && armySide(a) === o) foe = Math.max(foe, units(a)); });
    if (foe > mine && foe >= 2) out.push({ rid: r.id, foe: foe, mine: mine, v: settleVal(r.id) }); });
  return out.sort(function (a, b) { return b.v - a.v || (b.foe - b.mine) - (a.foe - a.mine); });
};
ADV.turnNote = function () {
  if (!G || G.win || UI.mode === 'tut' || UI.mode === 'lesson' || ADV.noteT === G.turn || G.phase !== 'act' || G.pend || !human(sideToAct(G))) return;
  ADV.noteT = G.turn; var t = ADV.threats()[0]; if (t) toast('Threat: ' + sideName(other(UI.side)) + ' ' + t.foe + ' next to ' + rn(t.rid) + ' (you ' + t.mine + ')', true);
};
