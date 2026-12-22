
// Wickdeep page, part 2: card text, the dock (pick cards, play halves, answer questions), event playback, sound.
var ELC = { fire: '#ff7a2a', ice: '#8fd8ff', air: '#cfe6d0', earth: '#9bc46a', light: '#ffe27a', dark: '#a98cff' };
var ELL = { fire: 'F', ice: 'I', air: 'W', earth: 'E', light: 'L', dark: 'D' };
function bonusText(b) {
  var m;
  if ((m = /^\+(\d+)$/.exec(b))) return '+' + m[1];
  if ((m = /^\+(\d+)r$/.exec(b))) return '+' + m[1] + ' range';
  if ((m = /^\+(\d+)t$/.exec(b))) return '+' + m[1] + ' foe';
  if ((m = /^xp(\d+)$/.exec(b))) return '+' + m[1] + ' XP';
  if ((m = /^h(\d+)$/.exec(b))) return 'heal ' + m[1];
  if ((m = /^push(\d+)$/.exec(b))) return 'push ' + m[1];
  return D.COND_NAME[b] || b;
}
function condWords(list) { return (list || []).map(function (c) { return D.COND_NAME[c]; }).join(', '); }
// one action -> {txt, tag}
function actText(a, mon) {
  var v = a.v, sgn = function (x) { return mon && a.rel ? (x >= 0 ? '+' + x : '' + x) : x; }, use = a.use ? ' (' + D.EL_NAME[a.use.e] + ': ' + bonusText(a.use.b) + ')' : '';
  switch (a.t) {
    case 'move': return { txt: (a.jump ? 'Jump ' : 'Move ') + sgn(v) };
    case 'atk': {
      var s = 'Attack ' + sgn(v);
      if (a.r) s += ' · range ' + (a.rrel && a.r > 0 ? '+' : '') + a.r;
      if (a.tg > 1) s += ' · ' + a.tg + ' foes';
      if (a.all) s += ' · all next to you';
      if (a.aoe && D.AOE[a.aoe]) s += ' · area: ' + D.AOE[a.aoe].n.toLowerCase();
      if (a.pierce) s += ' · pierce ' + a.pierce;
      if (a.push) s += ' · push ' + a.push; if (a.pull) s += ' · pull ' + a.pull;
      if (a.cond) s += ' · ' + condWords(a.cond);
      return { txt: s + use };
    }
    case 'heal': return { txt: 'Heal ' + v + (a.all ? ' · all in range ' + a.r : a.r ? ' · range ' + a.r : mon ? '' : ' yourself') + use };
    case 'shield': return { txt: 'Shield ' + v + (a.r ? ' · friends in ' + a.r : '') };
    case 'retal': return { txt: 'Hit back ' + v };
    case 'loot': return { txt: 'Loot ' + (v <= 1 ? 'next to you' : 'range ' + v) };
    case 'infuse': return { tag: '+' + D.EL_NAME[a.e], el: a.e };
    case 'xp': return { tag: 'XP ' + v, xp: 1 };
    case 'lost': return { tag: 'LOST', lost: 1 };
    case 'summon': return { txt: 'Call ' + (D.SUMMON[a.id] ? D.SUMMON[a.id].n : D.MON[a.id] ? D.MON[a.id].n : a.id) };
    case 'selfc': return { txt: a.c === 'inv' ? 'Hide (foes lose you)' : a.c === 'str' ? 'Get Strong' : D.COND_NAME[a.c] };
    case 'pers': return { txt: { atk: 'Next ' + a.n + ' hits +' + v, shd: 'Shield ' + v + ' for ' + a.n + ' hits', ret: 'Hit back ' + v + ', ' + a.n + ' times', mov: 'Next ' + a.n + ' moves +' + v }[a.k] };
    case 'recover': return { txt: 'Take back ' + v + ' played card' };
    case 'blessall': return { txt: 'Bless the party' };
    case 'special': return { txt: 'Special ' + v };
  }
  return { txt: '?' };
}
function halfHTML(text, mon) {
  var lines = [], tags = '';
  E.parse(text).forEach(function (a) { var t = actText(a, mon); if (t.txt) lines.push('<span class="ln">' + esc(t.txt) + '</span>'); if (t.tag) tags += '<span class="tag ' + (t.lost ? 'lost' : t.xp ? 'xp' : 'el') + '"' + (t.el ? ' style="color:' + ELC[t.el] + '"' : '') + '>' + esc(t.tag) + '</span>'; });
  return lines.join('') + (tags ? '<span class="ln">' + tags + '</span>' : '');
}
function halfWords(text) { return E.parse(text).map(function (a) { var t = actText(a); return t.txt || t.tag; }).join(', '); }
function cardEl(id, o) {
  o = o || {};
  var c = D.CARD[id], el = document.createElement(o.play ? 'div' : 'button');
  if (!o.play) el.type = 'button';
  el.className = 'cd' + (o.sel ? ' sel' : '') + (o.play ? ' play' : '') + (o.dim ? ' dis' : '') + (o.lost ? ' lostc' : '');
  el.dataset.c = id;
  el.setAttribute('aria-label', c.n + ', initiative ' + c.i + '. Top: ' + halfWords(c.top) + '. Bottom: ' + halfWords(c.bot));
  var top = '<div class="half top' + (o.play ? ' ' + (o.play.top || 'no') : '') + '" data-h="top"' + (o.play && o.play.top === 'can' ? ' role="button" tabindex="0" aria-label="Play top: ' + esc(halfWords(c.top)) + '"' : '') + '>' + halfHTML(c.top) + '</div>';
  var bot = '<div class="half bot' + (o.play ? ' ' + (o.play.bot || 'no') : '') + '" data-h="bot"' + (o.play && o.play.bot === 'can' ? ' role="button" tabindex="0" aria-label="Play bottom: ' + esc(halfWords(c.bot)) + '"' : '') + '>' + halfHTML(c.bot) + '</div>';
  el.innerHTML = '<span class="in">' + c.i + '</span><span class="lv">' + (c.lvl === '1' ? '' : 'L' + c.lvl) + '</span><div class="nm">' + esc(c.n) + '</div>' + top + bot + (o.ord ? '<span class="ord1">' + o.ord + '</span>' : '');
  if (o.basic) { var b = document.createElement('div'); b.className = 'basic'; b.innerHTML = '<button type="button" data-b="top" class="' + (o.basic.top ? 'can' : '') + '"' + (o.basic.top ? '' : ' disabled') + '>Hit 2</button><button type="button" data-b="bot" class="' + (o.basic.bot ? 'can' : '') + '"' + (o.basic.bot ? '' : ' disabled') + '>Move 2</button>'; el.appendChild(b); }
  return el;
}

// ---------- top bar, order strip, goal chip ----------
var EL_SVG = { fire: '<path d="M12 3c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-3 0-5 1-7z"/>', ice: '<path d="M12 2v20M3 7l18 10M21 7L3 17"/>', air: '<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3"/>',
  earth: '<path d="M3 20l6-10 4 6 3-4 5 8z"/>', light: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>', dark: '<path d="M15 3a9 9 0 1 0 6 13A7 7 0 0 1 15 3z"/>' };
function renderBar() {
  var sc = D.SCEN[G.sc];
  $('sctitle').textContent = 'Round';
  $('roundc').textContent = G.round;
  $('els').innerHTML = E.EL.map(function (e) { var s = G.el[e]; return '<button type="button" class="el s' + s + '" style="color:' + ELC[e] + '" data-el="' + e + '" aria-label="' + D.EL_NAME[e] + (s === 2 ? ' strong' : s === 1 ? ' fading' : ' off') + '">' + artImg('el', e) + '</button>'; }).join('');
}
function renderOrder() {
  var o = $('order'); o.innerHTML = '';
  var list = G.phase === 'turns' || G.phase === 'endround' ? G.order : E.liveHeroes(G).map(function (f) { return { id: f.id, init: G.sel[f.id] ? (f.lrest ? 99 : '✓') : '?' }; });
  list.forEach(function (x, i) {
    var d = document.createElement('div'), f = x.id ? E.fig(G, x.id) : null;
    d.className = 'ord' + (x.mt ? ' mon' : '') + (G.phase === 'turns' && i === G.ti ? ' now' : '') + (G.phase === 'turns' && i < G.ti ? ' done' : '');
    var tile = x.mt ? (D.MON[x.mt] ? D.MON[x.mt].tile : D.BOSS[x.mt].tile) : figTile(f);
    d.appendChild(tileCanvas(tile, x.mt && D.BOSS[x.mt] ? 'rgba(160,30,20,.25)' : ''));
    var b = document.createElement('b'); b.textContent = x.init; d.appendChild(b);
    o.appendChild(d);
  });
}
function goalLine() {
  var sc = D.SCEN[G.sc], g = sc.goal;
  if (g.t === 'survive') return 'Hold ' + Math.min(G.round, g.n) + '/' + g.n;
  if (g.t === 'loot') return 'Chests ' + (G.treasure || 0) + '/' + g.n;
  if (g.t === 'objs') return 'Altars ' + (G.objKilled || 0) + '/' + g.n;
  if (g.t === 'boss') return 'Kill the boss';
  if (g.t === 'escape') return 'All to EXIT';
  if (g.t === 'reach') return 'Reach EXIT';
  if (g.t === 'escort') return 'Lead the ally to EXIT';
  if (g.t === 'protect') return (G.allyLost ? 'Ally lost' : 'Guard ally ') + Math.min(G.round, g.n) + '/' + g.n;
  return 'Kill all';
}
function renderGoal() { $('goalchip').textContent = goalLine(); }

// ---------- glows for the current question ----------
// the nearest closed door, when no monster is in sight: tells a first-timer where to walk
function doorTarget() {
  if (!G || !G.ask || UI.busy || G.done) return null;
  var f = curFig() || E.liveHeroes(G)[UI.tab] || E.liveHeroes(G)[0]; if (!f || !f.pos) return null;
  if (G.figs.some(function (m) { return m.team === 'm' && m.hp > 0 && m.pos && E.seen(G, m.pos); })) return null;
  var best = null;
  Object.keys(G.hex).forEach(function (k) { var h = G.hex[k]; if (h.t === 'door' && !h.open) { var d = E.dist(f.pos, k); if (!best || d < best.d) best = { k: k, d: d }; } });
  return best;
}
function doorLine() {
  var dt = doorTarget(); if (!dt || !G.ask) return '';
  var A = G.ask, n = (UI.sel[(E.liveHeroes(G)[UI.tab] || {}).id] || []).length;
  if (A.h === 'sel') return n === 0 ? 'Room clear! Pick 2 cards, then walk to the door (gold marker).' : '';
  if (A.h === 'first' || A.h === 'second') return UI.pick ? '' : 'Play a Move half to walk to the door (gold marker).';
  if (A.h === 'move') return A.hexes.indexOf(dt.k) >= 0 ? 'Tap the door hex to open it.' : 'Walk to the door: tap the brightest lit hex.';
  return '';
}
function computeGlow() {
  UI.glow = {}; UI.tglow = {}; UI.preview = null; UI.doorK = null; UI.doorBest = null;
  if (!G || !G.ask || UI.busy) return;
  var dt0 = doorTarget(); if (dt0) UI.doorK = dt0.k;
  var A = G.ask, f = curFig();
  if (A.h === 'move' || A.h === 'summon' || A.h === 'push') A.hexes.forEach(function (k) { UI.glow[k] = 'mv'; });
  if (A.h === 'start') G.starts.forEach(function (k) { if (!E.figAt(G, k)) UI.glow[k] = 'mv'; });
  if (A.h === 'target') A.ids.forEach(function (id) { var t = E.fig(G, id); UI.glow[t.pos] = 'atk'; UI.tglow[id] = previewHit(f, t, A.a); });
  if (A.h === 'heal') A.ids.forEach(function (id) { var t = E.fig(G, id); UI.glow[t.pos] = 'heal'; });
  if (A.h === 'aoe') { if (UI.aoeA !== A) { UI.aoeA = A; UI.aoeI = 0; } var op = A.opts[UI.aoeI] || A.opts[0]; op.hexes.forEach(function (k) { UI.glow[k] = 'aoe'; }); op.ids.forEach(function (id) { var t = E.fig(G, id); UI.glow[t.pos] = 'atk'; UI.tglow[id] = previewHit(f, t, A.a); }); }
  if ((A.h === 'first' || A.h === 'second') && UI.pick) {
    var c = D.CARD[UI.pick.c], text = UI.pick.basic ? (UI.pick.h === 'top' ? 'a2' : 'm2') : c[UI.pick.h];
    var acts = E.parse(text), mv = acts.filter(function (a) { return a.t === 'move'; })[0], at = acts.filter(function (a) { return a.t === 'atk'; })[0];
    if (mv && f && !f.cond.imm) { var R = E.reach(G, f, mv.v, { jump: mv.jump, hero: 1 }); Object.keys(R).forEach(function (k) { if (k !== f.pos && !E.figAt(G, k) && G.hex[k].t !== 'o') UI.glow[k] = 'mv'; }); }
    else if (at && f) E.attackTargets(G, f, at).forEach(function (t) { UI.glow[t.pos] = 'atk'; });
  }
  if (dt0) { var bd = 1e9; Object.keys(UI.glow).forEach(function (k) { if (UI.glow[k] === 'mv') { var d = k === dt0.k ? -1 : E.dist(k, dt0.k); if (d < bd) { bd = d; UI.doorBest = k; } } }); }
}
function previewHit(f, t, a) {
  var base = a.v + (t.cond.poi ? 1 : 0), sh = Math.max(0, E.shieldOf(G, t) - (a.pierce || 0)), d = Math.max(0, base - sh);
  return { txt: d >= t.hp ? 'KO?' : '−' + d, kill: d >= t.hp };
}

// ---------- the dock ----------
function setPrompt(text, btns) {
  var tip = UI.tut ? coachLine() : doorLine();
  $('prompt').textContent = tip || text;
  var pb = $('pbtns'); pb.innerHTML = '';
  (btns || []).forEach(function (b) { var x = document.createElement('button'); x.type = 'button'; x.className = 'btn' + (b.cls ? ' ' + b.cls : ''); x.textContent = b.t; if (b.id) x.id = b.id; if (b.dis) x.disabled = true; x.addEventListener('click', b.fn); pb.appendChild(x); });
}
function renderDock() {
  // a hero/foe info card never replaces the prompt or its buttons: they stay, info goes in the tray with a Close button
  var pk = (UI.insp && !UI.insp.lesson && !UI.busy && G && !G.done) ? UI.insp : null; if (pk) UI.insp = null;
  renderDock0(); restCards();
  var lb = $('lesson');
  if (lb) { lb.innerHTML = ''; var ls = UI.insp && UI.insp.lesson && !UI.busy && G && !G.done ? UI.insp : null; lb.hidden = !ls; if (ls) { var lt = document.createElement('div'); lt.className = 'lt'; lt.innerHTML = '<span class="lh">' + esc(ls.t) + '</span>' + ls.h; lb.appendChild(lt); var lx = document.createElement('button'); lx.type = 'button'; lx.className = 'btn go'; lx.id = 'inspx'; lx.textContent = 'Got it'; lx.addEventListener('click', closeInsp); lb.appendChild(lx); } }
  if (pk && !UI.insp && !UI.busy && G && !G.done) {
    UI.insp = pk; var tr = $('tray'); tr.innerHTML = ''; tr.className = '';
    var d = document.createElement('div'); d.className = 'inspd'; d.innerHTML = '<h4 class="it">' + esc(pk.t) + '</h4>' + pk.h; tr.appendChild(d);
    var x = document.createElement('button'); x.type = 'button'; x.className = 'btn'; x.id = 'inspx'; x.textContent = 'Close'; x.addEventListener('click', closeInsp); $('pbtns').appendChild(x);
  } else if (pk) UI.insp = pk;
}
function renderDock0() {
  var tray = $('tray'); tray.innerHTML = ''; tray.className = '';
  if (!G) return;
  if (UI.tut && !UI.busy && !G.done && !UI.insp && G.ask && typeof nextLesson === 'function') { var ls = nextLesson(); if (ls) { UI.seen[ls.k] = 1; UI.insp = { t: ls.t, h: ls.h, lesson: 1 }; } }
  var lg = $('legend'); if (lg) { var showLg = !UI.legendOff && !UI.tut && G.round <= 1 && G.ask && (G.ask.h === 'sel' || G.ask.h === 'first') && !UI.insp; lg.hidden = !showLg; }
  if (UI.insp && !UI.insp.lesson && !UI.busy && !G.done) { setPrompt(UI.insp.t, [{ t: 'Close', cls: '', id: 'inspx', fn: closeInsp }]); var d = document.createElement('div'); d.className = 'inspd'; d.innerHTML = UI.insp.h; tray.appendChild(d); return; }
  if (G.done && !UI.busy) { setPrompt(G.done.won ? 'Victory!' : 'Defeat', [{ t: 'Continue', cls: 'go', fn: showResult }]); return; }
  var A = G.ask; if (A && A.h === 'sel') UI.rest = null;
  if (!A || UI.busy) { setPrompt(UI.busy ? 'Watch the action…' : 'Your turn comes next…', []); if (UI.busy && UI.foeT && !isDeskUI()) foeCard(); return; }
  var f = curFig(), H = f ? D.HERO[f.cls] : null;
  switch (A.h) {
    case 'sel': return dockSelect();
    case 'first': case 'second': return dockPlay(f);
    case 'stunned': setPrompt(H.n + ' is stunned', [{ t: 'OK', cls: 'go', fn: function () { doMove({ t: 'ok' }); } }]); return;
    case 'move': setPrompt(H.n + ': move up to ' + A.v, [{ t: 'Skip', fn: function () { doMove({ t: 'skip' }); } }]); itemsCol(f); return;
    case 'target': setPrompt(H.n + ': tap a red foe' + (A.left > 1 ? ' (' + A.left + ')' : ''), [{ t: 'Skip', fn: function () { doMove({ t: 'skip' }); } }]); itemsCol(f); return;
    case 'start': setPrompt(H.n + ': tap a glowing start hex', []); return;
    case 'push': setPrompt(H.n + ': ' + (A.dir > 0 ? 'push' : 'pull') + ' ' + figName(E.fig(G, A.t)) + ' (' + A.n + '): tap a glowing hex', []); return;
    case 'consume': setPrompt(H.n + ': use ' + D.EL_NAME[A.e] + ' for ' + bonusWord(A.b) + '?', [{ t: 'Use', cls: 'go', fn: function () { doMove({ t: 'consume' }); } }, { t: 'No', fn: function () { doMove({ t: 'noconsume' }); } }]); return;
    case 'aoe': { var op = A.opts[UI.aoeI || 0] || A.opts[0]; setPrompt(H.n + ': ' + D.AOE[A.a.aoe].n + ' hits ' + op.ids.length + '. Tap a red hex to turn it', [{ t: 'Attack', cls: 'go', fn: function () { doMove({ t: 'aoe', o: A.opts.indexOf(op) }); } }, { t: 'Turn', fn: function () { UI.aoeI = ((UI.aoeI || 0) + 1) % A.opts.length; computeGlow(); draw(); renderDock(); } }, { t: 'Skip', fn: function () { doMove({ t: 'skip' }); } }]); itemsCol(f); return; }
    case 'heal': setPrompt('Heal ' + A.a.v + ': tap a friend', [{ t: 'Skip', fn: function () { doMove({ t: 'skip' }); } }]); return;
    case 'summon': setPrompt('Place your ' + D.SUMMON[A.sid].n, [{ t: 'Skip', fn: function () { doMove({ t: 'skip' }); } }]); return;
    case 'recover': setPrompt('Take one card back', [{ t: 'Skip', fn: function () { doMove({ t: 'skip' }); } }]); A.cs.forEach(function (c) { var el = cardEl(c); el.addEventListener('click', function () { doMove({ t: 'card', c: c }); }); tray.appendChild(el); }); return;
    case 'lrest': setPrompt(H.n + ' rests: lose one card', []); f.disc.forEach(function (c) { var el = cardEl(c); el.addEventListener('click', function () { doMove({ t: 'lose', c: c }); }); tray.appendChild(el); }); return;
    case 'srest': {
      if (!A.must && UI.tut && G.round <= 1) { setTimeout(function () { if (G && G.ask === A) doMove({ t: 'nosrest' }); }, 0); setPrompt('', []); return; }
      var few = f.hand.length < 4; setPrompt(H.n + ': short rest?', [{ t: 'Rest', cls: A.must || few ? 'go' : '', fn: function () { doMove({ t: 'srest' }); } }].concat(A.must ? [] : [{ t: 'No', cls: few ? '' : 'go', fn: function () { doMove({ t: 'nosrest' }); } }]));
      tray.appendChild(infoP('Rest: lose 1 random played card, take the other ' + (f.disc.length - 1) + ' back. You have ' + f.hand.length + ' cards in hand.')); return;
    }
    case 'srest2': {
      var vm = E.validMoves(G);
      setPrompt('Lose this card?', [{ t: 'OK', cls: 'go', fn: function () { doMove({ t: 'srest' }); } }].concat(vm.some(function (m) { return m.t === 'srest-redo'; }) ? [{ t: 'Swap (−1 HP)', fn: function () { doMove({ t: 'srest-redo' }); } }] : []));
      var pc = cardEl(A.pick, { lost: true }); pc.disabled = true; pc.setAttribute('aria-label', 'Card you would lose: ' + D.CARD[A.pick].n); tray.appendChild(pc); return;   // shown, not tapped: use OK or Swap
    }
    case 'block': {
      if (UI.b2A !== A) { UI.b2A = A; UI.b2 = null; }
      if (UI.b2) {   // choosing the two played cards to lose
        setPrompt('Tap 2 played cards to lose (' + UI.b2.length + '/2)', [{ t: 'Back', fn: function () { UI.b2 = null; renderDock(); } }]);
        f.disc.forEach(function (c) { var el = cardEl(c, { lost: UI.b2.indexOf(c) >= 0 }); el.addEventListener('click', function () { var i = UI.b2.indexOf(c); if (i >= 0) UI.b2.splice(i, 1); else UI.b2.push(c); if (UI.b2.length === 2) { var cs = UI.b2.slice(); UI.b2 = null; doMove({ t: 'block2', cs: f.disc.filter(function (x) { return cs.indexOf(x) >= 0; }) }); } else renderDock(); }); tray.appendChild(el); });
        return;
      }
      setPrompt(H.n + ': ' + A.n + ' damage ' + (A.n >= f.hp ? 'knocks you out' : '(HP ' + f.hp + ' → ' + (f.hp - A.n) + ')') + ', or lose cards to ignore it', [{ t: 'Take it', cls: 'warn', fn: function () { doMove({ t: 'take' }); } }].concat(f.disc.length >= 2 ? [{ t: 'Lose 2 played', fn: function () { UI.b2 = []; renderDock(); } }] : []));
      E.validMoves(G).filter(function (m) { return m.t === 'block'; }).forEach(function (m) { var el = cardEl(m.c); el.addEventListener('click', function () { doMove(m); }); tray.appendChild(el); });
      itemsCol(f);   // armour can be used as the hit lands
      tray.insertBefore(infoP('Or tap a card: lose it for good, take no damage.'), tray.firstChild); return;
    }
  }
}
function bonusWord(b) { var m; if ((m = /^\+(\d+)$/.exec(b))) return '+' + m[1]; if ((m = /^\+(\d+)r$/.exec(b))) return '+' + m[1] + ' range'; if ((m = /^\+(\d+)t$/.exec(b))) return '+' + m[1] + ' target'; if ((m = /^xp(\d+)$/.exec(b))) return m[1] + ' XP'; if ((m = /^h(\d+)$/.exec(b))) return 'heal ' + m[1]; if ((m = /^push(\d+)$/.exec(b))) return 'push ' + m[1]; return D.COND_NAME[b] || b; }
function infoP(t) { var p = document.createElement('p'); p.className = 'info'; p.textContent = t; return p; }
function heroTabs() {
  var heroes = E.liveHeroes(G); if (heroes.length < 2) return null;
  var d = document.createElement('div'); d.className = 'htabs side';
  heroes.forEach(function (f, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'itm' + (i === UI.tab ? ' tut' : '') + (G.sel[f.id] ? ' used' : '');
    b.style.borderColor = D.HERO[f.cls].col; b.setAttribute('aria-label', D.HERO[f.cls].n + (G.sel[f.id] ? ' ready' : ''));
    var cv = tileCanvas(D.HERO[f.cls].tile); cv.style.width = cv.style.height = '28px'; b.appendChild(cv);
    if (i === UI.tab) b.setAttribute('aria-current', 'true');
    b.addEventListener('click', function () { if ((UI.tab === i || G.sel[f.id]) && f.pos) { showFig(f); return; } UI.tab = i; renderDock(); });   // tapping the hero already shown opens its sheet
    d.appendChild(b);
  });
  return d;
}
function dockSelect() {
  var heroes = E.liveHeroes(G);
  if (UI.tab >= heroes.length) UI.tab = 0;
  if (G.sel[heroes[UI.tab].id]) { var nx = heroes.findIndex(function (h) { return !G.sel[h.id]; }); if (nx >= 0) UI.tab = nx; }
  var f = heroes[UI.tab], H = D.HERO[f.cls], picked = UI.sel[f.id] || [], tray = $('tray');
  var canRest = f.disc.length >= 2, canPlay = f.hand.length >= 2;
  var btns = [];
  if (canRest) btns.push({ t: 'Rest', id: 'lrbtn', fn: function () { UI.sel[f.id] = []; doMove({ t: 'lrest', id: f.id }); } });
  if (picked.length < 2 && canPlay) btns.push({ t: 'Hint', id: 'hintbtn', fn: function () { var h = hintSel(f); if (h) { UI.sel[f.id] = h.slice(); toast('Suggested: ' + h.map(function (c) { return D.CARD[c].n; }).join(' + ')); renderDock(); } } });
  btns.push({ t: 'Ready', cls: 'go', id: 'readybtn', dis: picked.length !== 2, fn: function () { var p = UI.sel[f.id]; UI.sel[f.id] = []; doMove({ t: 'sel', id: f.id, cards: p.slice() }); } });
  setPrompt(!canPlay ? H.n + ': must rest' : picked.length === 2 ? H.n + ': ready?' : H.n + ': pick ' + (2 - picked.length) + ' card' + (picked.length ? '' : 's'), btns);
  var tabs = heroTabs();
  var phone = window.matchMedia && window.matchMedia('(max-width:700px)').matches;
  if (phone) {
    // compact hand (2 rows, no sideways scroll): tap selects and shows the card enlarged in the strip
    tray.className = 'hand2';
    var dc = UI.det && f.hand.indexOf(UI.det) >= 0 ? UI.det : (picked.length ? picked[picked.length - 1] : f.hand[0]), cc = D.CARD[dc], dv = document.createElement('div');
    dv.className = 'cdet'; if (!cc) dv.innerHTML = '<span class="cnt">No cards in hand · Played ' + f.disc.length + ' · Lost ' + f.lost.length + '</span>'; else dv.innerHTML = '<b>' + esc(cc.n) + ' · ' + cc.i + '</b><span><i>Top</i> ' + esc(halfWords(cc.top)) + '</span><span><i>Bottom</i> ' + esc(halfWords(cc.bot)) + '</span><span class="cnt">Played ' + f.disc.length + ' · Lost ' + f.lost.length + '</span>';
    var hr = document.createElement('div'); hr.className = 'hrow'; if (tabs) hr.appendChild(tabs); hr.appendChild(dv); tray.appendChild(hr);
  } else if (tabs) tray.appendChild(tabs);
  f.hand.forEach(function (c) {
    var i = picked.indexOf(c), el = cardEl(c, { sel: i >= 0, ord: i >= 0 ? i + 1 : 0 });
    el.addEventListener('click', function () {
      var p = UI.sel[f.id] = (UI.sel[f.id] || []).slice(), j = p.indexOf(c);
      if (j >= 0) { p.splice(j, 1); toast('Unpicked ' + D.CARD[c].n); } else { if (p.length >= 2) toast('Swapped out ' + D.CARD[p.shift()].n); p.push(c); }   // fixall: say when a card leaves the plan
      UI.det = c; sfx('tick'); renderDock();
    });
    tray.appendChild(el);
  });
  // hand / played / lost counts
  var st = document.createElement('div'); st.className = 'side';
  st.innerHTML = '<span class="chip">HP ' + f.hp + '/' + f.max + '</span><span class="chip">Played ' + f.disc.length + '</span><span class="chip">Lost ' + f.lost.length + '</span>';
  tray.appendChild(st);
}
// the helper's pick for one hero (same evaluation the test games use)
function hintSel(f) {
  var save = G.sel, m; G.sel = {}; Object.keys(save).forEach(function (k) { G.sel[k] = save[k]; });
  E.liveHeroes(G).forEach(function (h) { if (h.id !== f.id) G.sel[h.id] = 1; });
  try { m = AI.choose(G); } catch (e) { m = null; }
  G.sel = save;
  return m && m.t === 'sel' ? m.cards : null;
}
// a half whose attack would find nobody while another half would do something: the first tap says so, a second tap plays it
function playChecked(m) {
  var key = G.round + JSON.stringify(m), r = document.querySelector('#tray .nx-t'), rc = r && r.closest('.cd');
  var lost = function (x) { var sim = JSON.parse(JSON.stringify(G)); sim.ev = []; try { E.apply(sim, x); } catch (e) { } return sim.ev.some(function (e) { return e.e === 'noop' && /^No foe/.test(e.why); }); };
  var told = rc && !document.body.classList.contains('nx-quiet') && rc.dataset.c === m.c && (r.dataset.h || r.dataset.b) === m.h;   // the guide says "tap it": then one tap must do it
  if (UI.warned !== key && !told && lost(m) && !E.validMoves(G).filter(function (x) { return x.t === 'half'; }).every(lost)) { UI.warned = key; toast('No foe in reach: the attack would be lost. Tap again to play it anyway.'); return; }
  UI.warned = ''; UI.pick = null; doMove(m);
}
function dockPlay(f) {
  var A = G.ask, tray = $('tray'), H = D.HERO[f.cls], opts = E.validMoves(G).filter(function (m) { return m.t === 'half'; });
  var can = function (c, h, basic) { return opts.some(function (m) { return m.c === c && m.h === h && !!m.basic === !!basic; }); };
  var pk = UI.pick;
  var txt = A.h === 'first' ? H.n + ': tap a top or bottom' : H.n + ': tap the other half';
  var btns = [];
  if (!pk) btns.push({ t: 'Hint', id: 'hintbtn', fn: function () { var m = AI.choose(G); if (m && m.t === 'half') { UI.pick = { c: m.c, h: m.h, basic: m.basic }; refresh(); } } });
  if (pk) btns.push({ t: 'Play', cls: 'go', id: 'playbtn', fn: function () { var m = { t: 'half', c: pk.c, h: pk.h }; if (pk.basic) m.basic = 1; playChecked(m); } });
  setPrompt(pk ? (pk.basic ? (pk.h === 'top' ? 'Attack 2' : 'Move 2') : halfWords(D.CARD[pk.c][pk.h])) : txt, btns);
  f.sel.forEach(function (c) {
    var used = G.act.used.indexOf(c) >= 0; if (used) return;
    var st = function (h) { return can(c, h) ? 'can' + (pk && pk.c === c && pk.h === h && !pk.basic ? ' pick' : '') : 'no'; };
    var el = cardEl(c, { play: { top: st('top'), bot: st('bot') }, basic: { top: can(c, 'top', 1), bot: can(c, 'bot', 1) } });
    el.querySelectorAll('.half.can').forEach(function (hd) { hd.addEventListener('click', function () { UI.pick = null; sfx('tick'); playChecked({ t: 'half', c: c, h: hd.dataset.h }); }); });
    el.querySelectorAll('.basic button.can').forEach(function (bb) { bb.addEventListener('click', function () { UI.pick = null; playChecked({ t: 'half', c: c, h: bb.dataset.b, basic: 1 }); }); });
    tray.appendChild(el);
  });
  itemsCol(f);
}
// while a half is carried out (walking, aiming, the result) the two cards of this turn stay on the table, the half in use marked
function restCards() {
  var tr = $('tray'), R = UI.rest; if (!R || !G || (G.done && !UI.busy) || tr.querySelector('.cd,.info,.inspd,.mcardv,#mycard,.rtile')) return;
  tr.classList.add('playrow', 'rest');
  R.cs.slice().reverse().forEach(function (c) {
    var el = cardEl(c, { play: { top: 'no', bot: 'no' } }); el.classList.toggle('cur', c === R.cur);
    if (c === R.cur) el.querySelector('.half.' + R.h).classList.add('using');
    tr.insertBefore(el, tr.firstChild);
  });
}
function itemsCol(f) {
  var im = E.validMoves(G).filter(function (m) { return m.t === 'item'; }); if (!im.length) return;
  var col = document.createElement('div'); col.className = 'side';
  im.forEach(function (m) { var it = D.ITEM_BY[f.items[m.i].id], b = document.createElement('button'); b.type = 'button'; b.className = 'itm'; b.innerHTML = artImg('item', it.id) + esc(it.n.split(' ').slice(-1)[0]); b.title = it.n + ': ' + it.text; b.setAttribute('aria-label', 'Use ' + it.n + ': ' + it.text); b.addEventListener('click', function () { doMove(m); toast(it.n + ': ' + it.text); }); col.appendChild(b); });
  $('tray').appendChild(col);
}

// ---------- board taps ----------
function onBoardTap(k) {
  if (!G) return;
  if (UI.busy) { UI.quick = true; return; }
  var A = G.ask;
  if (A && (A.h === 'move' || A.h === 'summon' || A.h === 'push') && A.hexes.indexOf(k) >= 0) return doMove({ t: 'hex', k: k });
  if (A && A.h === 'start' && G.starts.indexOf(k) >= 0 && !E.figAt(G, k)) return doMove({ t: 'hex', k: k });
  var f = E.figAt(G, k);
  if (A && A.h === 'target' && f && A.ids.indexOf(f.id) >= 0) return doMove({ t: 'tgt', id: f.id });
  if (A && A.h === 'heal' && f && A.ids.indexOf(f.id) >= 0) return doMove({ t: 'tgt', id: f.id });
  if (A && A.h === 'aoe') { var n = A.opts.length, cur = UI.aoeI || 0; if (A.opts[cur] && A.opts[cur].hexes.indexOf(k) >= 0 && f && A.opts[cur].ids.indexOf(f.id) >= 0 && UI.aoeTap === k) return doMove({ t: 'aoe', o: cur }); for (var i = 1; i <= n; i++) { var j = (cur + i) % n; if (A.opts[j].hexes.indexOf(k) >= 0) { UI.aoeI = j; UI.aoeTap = k; computeGlow(); draw(); renderDock(); return; } } }
  if (f) return showFig(f);
  var h = G.hex[k]; if (h && E.seen(G, k)) showHex(k);
}
function showInsp(title, html) {
  if (G && UI.mode === 'play' && !UI.busy) { UI.insp = { t: title, h: html }; renderDock(); return; }
  var p = $('insp'); p.innerHTML = '<button class="x" type="button" aria-label="Close">×</button><h3>' + esc(title) + '</h3>' + html; p.hidden = false;
  p.querySelector('.x').addEventListener('click', closeInsp);
}
function closeInsp() { $('insp').hidden = true; if (UI.insp) { UI.insp = null; renderDock(); } }
function showFig(f) {
  var conds = Object.keys(f.cond).map(function (c) { return D.COND_NAME[c] + ': ' + D.COND_TIP[c]; });
  if (f.kind === 'hero') {
    showInsp(D.HERO[f.cls].n, '<p>HP ' + f.hp + '/' + f.max + ' · Hand ' + f.hand.length + ' · Played ' + f.disc.length + ' · Lost ' + f.lost.length + '</p>' + (conds.length ? '<p>' + conds.map(esc).join('<br>') + '</p>' : '') + (f.goal ? '<p>Secret goal: ' + esc(D.GOAL_BY[f.goal].text) + '</p>' : '') + '<p>' + esc(D.HERO[f.cls].role) + '</p>');
    return;
  }
  var st = f.kind === 'mon' ? D.monStats(f.type, G.L, f.elite) : null, info = E.monInfo(G, f), lines = [];
  lines.push('HP ' + f.hp + '/' + f.max + ' · Move ' + info.mv + ' · Attack ' + info.atk + (info.rng ? ' · Range ' + info.rng : ''));
  var sh = E.shieldOf(G, f); if (sh) lines.push('Shield ' + sh);
  if (st && st.ret) lines.push('Hits back ' + st.ret);
  if (info.fly) lines.push('Flies');
  if (st && st.poi) lines.push('Bites poison');
  if (f.kind === 'boss') { lines.push('Immune: ' + D.BOSS[f.type].imm.map(function (c) { return D.COND_NAME[c]; }).join(', ')); D.BOSS[f.type].sp.forEach(function (s, i) { lines.push('Special ' + (i + 1) + ': ' + s.text); }); }
  var md = G.md[f.type]; if (md && md.cur != null) { var mc = D.MDECK[md.fam][md.cur]; lines.push('This round (' + mc.i + '): ' + monCardText(f.type, mc)); }
  var tip = f.kind === 'mon' ? D.MON[f.type].tip : f.kind === 'boss' ? D.BOSS[f.type].tip : f.kind === 'obj' ? 'Smash it to win.' : 'Your ally.';
  showInsp(figName(f), lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + (conds.length ? '<p>' + conds.map(esc).join('<br>') + '</p>' : '') + '<p style="color:var(--dim)">' + esc(tip) + '</p>');
}
function showHex(k) {
  var h = G.hex[k], t = { trap: 'Trap: ' + D.trapDmg(G.L) + ' damage, then gone.', haz: 'Brine: ' + Math.floor(D.trapDmg(G.L) / 2) + ' damage each time you enter.', diff: 'Rubble: costs 2 moves.', o: 'Blocks movement. You can see past it.', door: h.open ? 'An open door.' : 'Step in to open it.', f: 'Stone floor.' }[h.t] || '';
  if (h.tr) t += ' A treasure chest: step on it or loot it.'; if (h.coin) t += ' ' + h.coin + ' coin here.'; if (h.ex) t += ' The exit.';
  showInsp('Hex', '<p>' + esc(t) + '</p>');
}
// monster card words with this level's real numbers
function monCardText(type, mc) {
  var isBoss = !!D.BOSS[type];
  var n = isBoss ? { mv: D.BOSS[type].mv, atk: D.bossAtk(type, G.L), rng: D.BOSS[type].rng || 0 } : D.monStats(type, G.L, false);
  var el = isBoss ? null : D.monStats(type, G.L, true);
  return E.parse(mc.a).map(function (a) {
    if (a.t === 'move') return 'Move ' + Math.max(0, n.mv + a.v);
    if (a.t === 'atk') { var r = (a.r != null && !a.rrel) ? a.r : (n.rng ? n.rng + (a.r || 0) : 0); return 'Attack ' + (n.atk + a.v) + (el ? ' (elite ' + (el.atk + a.v) + ')' : '') + (r ? ' · range ' + r : '') + (a.tg > 1 ? ' · ' + a.tg + ' foes' : '') + (a.all ? ' · all next to it' : '') + (a.push ? ' · push ' + a.push : '') + (a.cond ? ' · ' + condWords(a.cond) : '') + (a.use ? ' (' + D.EL_NAME[a.use.e] + ': ' + bonusText(a.use.b) + ')' : ''); }
    if (a.t === 'special') return D.BOSS[type].sp[a.v - 1].text;
    var t = actText(a, true); return t.txt || t.tag;
  }).join(' · ');
}

// the same card as a sentence: 'walks 4, then hits for 1'
function foeWords(type, mc) {
  var boss = !!D.BOSS[type], n = boss ? { mv: D.BOSS[type].mv, atk: D.bossAtk(type, G.L), rng: D.BOSS[type].rng || 0 } : D.monStats(type, G.L, false), el = boss ? null : D.monStats(type, G.L, true);
  var fs = (UI.view ? UI.view.list() : G.figs).filter(function (f) { return f.type === type && f.pos; }), nor = !fs.length || fs.some(function (f) { return !f.elite; }), elt = el && fs.some(function (f) { return f.elite; });
  return E.parse(mc.a).map(function (a) {
    if (a.t === 'move') return n.mv + a.v > 0 ? 'walks ' + (n.mv + a.v) : 'stays put';
    if (a.t === 'atk') { var r = a.r != null && !a.rrel ? a.r : n.rng ? n.rng + (a.r || 0) : 0, d = function (s) { return Math.max(0, s.atk + a.v); };
      return 'hits for ' + (nor || boss ? d(n) + (elt ? ' (elite ' + d(el) + ')' : '') : d(el)) + (r ? ' from ' + r + ' away' : '') + (a.tg > 1 ? ', ' + a.tg + ' heroes' : '') + (a.all ? ', all next to it' : '') + (a.push ? ', pushes ' + a.push : '') + (a.cond ? ', ' + condWords(a.cond).toLowerCase() : ''); }
    if (a.t === 'special') return D.BOSS[type].sp[a.v - 1].text;
    if (a.t === 'infuse') return 'makes ' + D.EL_NAME[a.e];
    var t = actText(a, true); return String(t.txt || t.tag || '').toLowerCase();
  }).join(', then ');
}
function isDeskUI() { return document.documentElement.classList.contains('desk'); }

// ---------- moves and playback ----------
// a modifier deck as the board shows it before the move: counts and the last card drawn (copies, never live references)
function amdSnap(d) {
  var l = d.last || d.disc[d.disc.length - 1] || null;
  return { draw: d.draw.length, disc: d.disc.length, resh: !!d.resh, last: l ? Object.assign({}, l) : null };
}
function snapView() {
  var m = {}, amd = {}; G.figs.forEach(function (f) { if (f.pos) m[f.id] = { id: f.id, kind: f.kind, team: f.team, cls: f.cls, type: f.type, elite: f.elite, num: f.num, hp: f.hp, max: f.max, pos: f.pos, cond: Object.assign({}, f.cond), rnd: Object.assign({}, f.rnd), name: f.name }; });
  G.figs.forEach(function (f) { if (f.kind === 'hero' && f.amd) amd[f.id] = amdSnap(f.amd); });
  amd.mon = amdSnap(G.mamd);
  return { m: m, amd: amd, list: function () { var self = this; return Object.keys(self.m).map(function (k) { return self.m[k]; }); } };
}
function doMove(mv, auto) {
  if (UI.busy || !G || G.done) return;
  closeInsp();
  var rev = mv.t === 'sel' && mv.cards ? { t: 'sel', id: mv.id, cards: mv.cards.slice().reverse() } : null; // the card tapped first leads: either tap order is legal
  var legal = E.validMoves(G).some(function (x) { var j = JSON.stringify(x); return j === JSON.stringify(mv) || (rev && j === JSON.stringify(rev)); });
  if (!legal) { toast('Not now'); return; }
  if (!/^(take|block|block2|srest|nosrest|srest-redo)$/.test(mv.t)) UI.foe = null; else if (UI.foe && mv.t === 'take' && !auto) UI.foe.took[G.ask.id] = G.ask.n;   // my own move clears the marks of the foes' turn
  UI.view = snapView(); UI.pick = null;
  if (mv.t === 'half') UI.rest = { cs: E.fig(G, G.ask.id).sel.slice(), cur: mv.c, h: mv.h };
  try { E.apply(G, mv); } catch (e) { console.error(e); toast('Oops: ' + e.message); UI.view = null; refresh(); return; }
  var evs = G.ev.splice(0);
  if (mv.t === 'sel' || mv.t === 'lrest') { var hs = E.liveHeroes(G), nx = hs.findIndex(function (h) { return !G.sel[h.id]; }); if (nx >= 0) UI.tab = nx; }
  save();
  play(evs);
}
async function play(evs, again) {
  UI.busy = true; UI.fast = false; UI.quick = false; UI.replay = !!again; refresh();
  // every animation step is capped: a missing animationend/transitionend (WebKit) can never keep input locked. A captioned step (say) then rests until it has been readable long enough
  var run = UI.run = (UI.run || 0) + 1, mode = rivalMode();
  var g0 = G;   // a new game started while these events play (Continue tapped fast): drop the old game's leftovers, they belong to a board that is gone
  var gone = function () { if (G === g0) return false; if (UI.run === run) { UI.busy = UI.skip = UI.replay = false; UI.view = null; UI.cap = ''; UI.hl = null; skipRow(false); refresh(); } return true; };   // Restart or a new lesson while the old turn waits: unlock
  for (var i = 0; i < evs.length; i++) {
    if (gone()) return;
    var ev = evs[i], t0 = performance.now(), F = UI.foe; UI.prevEv = evs[i - 1] || {}; UI.capMs = 0;
    if (!again) {   // the foes' turn is kept, to show it again
      if (ev.e === 'mturn') { if (!F) F = UI.foe = { v: copyView(UI.view), evs: [], marks: [] }; F.on = true; F.took = {}; }
      else if (F && /^(turn|round|endround)$/.test(ev.e)) F.on = F.skip = false;
      if (F && F.on) { F.evs.push(ev); foeMark(F, ev); }
    }
    var foes = !!(again || (F && F.on)); UI.skip = !!(foes && F && F.skip); skipRow(foes); if (foes && mode === 'run') UI.quick = true;
    try { await Promise.race([playEv(ev), new Promise(function (r) { setTimeout(r, 12000); })]); } catch (e) { console.error(e); }
    if (window.renderDesk) renderDesk(); if (window.heroBar) heroBar(); if (window.renderFoePlan) renderFoePlan();
    if (UI.capMs) {
      await hold(foes && ev.e === 'move' ? 1500 : Math.max(0, UI.capMs - (performance.now() - t0)));   // a foe's piece rests where it stopped
      if (UI.hl) { UI.hl = null; draw(); }
    }
    if (foes && mode === 'tap' && !UI.skip && !Object.keys(F.took).length && !instant() && /^(mturn|turn|round|endround)$/.test((evs[i + 1] || { e: G.ask && /^(block|place)$/.test(G.ask.h) ? '' : 'round' }).e)) await goOn();
  }
  if (gone()) return;
  UI.busy = UI.skip = UI.replay = false; UI.view = null; UI.actId = null; UI.cap = ''; UI.hl = null; UI.focus = null; UI.quick = false; $('modc').hidden = true; skipRow(false); if (!(G.ask && /^(block|place)$/.test(G.ask.h))) UI.foeT = null;
  if (again) { UI.rest = UI.foe && UI.foe.rest; refresh(); return; }
  if (autoTake()) { doMove({ t: 'take' }, true); return; }
  if (UI.foe) UI.foe.rest = UI.rest;
  if (CAM.fit) fitCam();
  refresh();
  if (G.done && UI.room) return;   // the hand panel already says how the room ended (ui5)
  if (G.done) { var bn = WDFeel.banner(G.done.won ? 'VICTORY!' : 'DEFEAT', !G.done.won); setTimeout(showResult, speed(bn ? 1700 : 700)); }
  else autoOne();
}
// the foes' turn: calm = plays through by itself, run = the same but quick, tap = one stop after each foe group (Menu > Speed)
function rivalMode() { var v = null; try { v = localStorage.getItem('wickdeep-rival'); } catch (e) { } return v === 'run' || v === 'tap' ? v : 'calm'; }
function copyView(v) { return { m: JSON.parse(JSON.stringify(v.m)), amd: JSON.parse(JSON.stringify(v.amd)), list: v.list }; }
function foeMark(F, ev) {
  if (ev.e === 'move' && ev.path && ev.path.length > 1) { F.marks = F.marks.filter(function (m) { return m.a !== ev.id; }); F.marks.push({ path: ev.path }, { a: ev.id }); }
  else if (/^(dmg|cond)$/.test(ev.e) && !F.marks.some(function (m) { return m.t === ev.id; })) F.marks.push({ t: ev.id });
}
// one stop per foe group: after 'Take it' the group's next hits on the party are taken too, unless one is bigger or would knock the hero out. The opening rooms do not teach this choice yet
function autoTake() {
  var A = G && !G.done && G.ask; if (!A || A.h !== 'block' || (window.GXST && GXST.active && GXST.active())) return false;
  var f = E.fig(G, A.id), F = UI.foe; if (!f || A.n >= f.hp) return false;
  return !!(UI.room || (F && F.on && F.took[A.id] >= A.n));
}
function showAgain() {
  var F = UI.foe; if (!F || F.on && G.ask && G.ask.h === 'block' || UI.busy || !G || G.done) return;
  F.skip = false; closeInsp(); UI.view = copyView(F.v); play(F.evs.slice(), true);
}
// the row over the cards while foes act: one tap jumps to my turn
function skipRow(on) {
  var row = $('goon'); if (!on || UI.fast) { if (row) row.remove(); return; } if (row) return;
  row = document.createElement('div'); row.id = 'goon';
  row.innerHTML = '<span>Tap the board to hurry</span><button type="button" class="btn" id="skipmine">Skip to my turn</button>';
  $('dockbody').insertBefore(row, $('tray'));
  $('skipmine').addEventListener('click', function () { if (UI.foe) UI.foe.skip = true; UI.skip = UI.quick = true; });
}
// Menu > Speed > 'Wait for my tap': a tap anywhere goes on (menu, drawers and lesson card excepted)
function goOn() {
  return new Promise(function (res) {
    var lab = document.querySelector('#goon span'); if (lab) lab.textContent = 'Tap to go on';
    var t0 = performance.now(), g0 = G, iv = setInterval(function () { if (G !== g0 || UI.skip) done(); }, 200);
    function done() { clearInterval(iv); document.removeEventListener('click', tap, true); if (lab) lab.textContent = 'Tap the board to hurry'; res(); }
    function tap(e) {
      if (performance.now() - t0 < 250 || (e.target.closest && e.target.closest('.gx-bar,.gx-drawer,.gx-scrim,.gxst-card,#skipmine'))) return;
      e.preventDefault(); e.stopPropagation(); done();
    }
    document.addEventListener('click', tap, true);
  });
}
// a step with only one possible answer plays itself (a half with nothing in reach, a stun, a short rest with a full hand); the toast says why
function autoOne() {
  if (!G || G.done || !G.ask || UI.busy || UI.tut || UI.lesson || (window.GXST && GXST.active && GXST.active())) return;
  var A = G.ask, vm = E.validMoves(G), f = E.fig(G, A.id) || curFig(), mv = null, why = '';
  if (vm.length === 1 && vm[0].t === 'skip') { mv = vm[0]; why = A.h === 'target' ? 'Nothing in reach to hit' : A.h === 'heal' ? 'Nobody to heal' : 'Nothing to do'; }
  else if (vm.length === 1 && vm[0].t === 'ok') { mv = vm[0]; why = 'Stunned: this turn is lost'; }
  else if (A.h === 'srest' && !A.must && f && f.hand.length >= (UI.room ? 2 : 4) && vm.some(function (m) { return m.t === 'nosrest'; })) { mv = { t: 'nosrest' }; why = ''; }   // plenty of cards left: nothing to decide, nothing to announce
  if (!mv) return;
  if (why) toast(why);
  setTimeout(function () { if (G && G.ask === A && !UI.busy) doMove(mv); }, why ? 1300 : 0);
}
function vf(id) { return UI.view && UI.view.m[id]; }
// one step of the action: a plain sentence in the strip, a ring on who acts and on whom, the camera on both. The step stays at least o.ms (foes and allies: never under 1.2 s)
async function say(t, a, b, o) {
  o = o || {}; var fa = a && (vf(a) || E.fig(G, a)), npc = !fa || fa.kind !== 'hero';
  UI.cap = t; UI.capMs = Math.max(o.ms || 1200, npc ? 1200 : 0); UI.hl = a || b ? { a: a, t: b, path: o.path } : null;
  UI.focus = [a, b].map(function (id) { var f = id && (vf(id) || E.fig(G, id)); return f && f.pos; }).concat(o.path || []).filter(Boolean);
  var s = $('nstrip'); if (s) { s.textContent = t; s.hidden = false; s.style.visibility = ''; document.documentElement.style.setProperty('--nsh', (s.offsetHeight || 40) + 'px'); } $('toast').classList.remove('on');
  draw(); if (UI.focus.length && window.camShow) await camShow();
}
function nm(id) { return figName(vf(id) || E.fig(G, id)); }
function float(id, text, cls) {
  var v = vf(id), f = v || E.fig(G, id), pos = (v && v.pos) || (f && f.pos); if (!pos) return;
  var s = toScreen(pos), d = document.createElement('div'); d.className = 'fl ' + (cls || 'info'); d.textContent = text; d.style.left = s.x + 'px'; d.style.top = (s.y - CAM.z * 0.6) + 'px';
  if (UI.busy && UI.cap && (!cls || cls === 'info')) return;   // the caption already says it: words never pile up on a piece
  $('floats').appendChild(d); setTimeout(function () { d.remove(); }, 1300);
}
function modHTML(v) { var cls = v === 'x2' ? 'crit' : v === 'null' ? 'miss' : v > 0 ? 'good' : v < 0 ? 'bad' : ''; var t = v === 'x2' ? '×2' : v === 'null' ? 'MISS' : (v >= 0 ? '+' + v : '' + v); return { cls: cls, t: t }; }
function logLine(t) { if (UI.replay) return; UI.log = UI.log || []; UI.log.push(t); if (UI.log.length > 300) UI.log.shift(); }
async function playEv(e) {
  var v, f;
  switch (e.e) {
    case 'mcard': UI.open = UI.open || {}; UI.open[e.type] = e.card; return;
    case 'round': UI.foeT = null; UI.open = {}; renderOrder(); renderBar(); logLine('— Round ' + e.n + ' —'); if (e.n > 1) await say('Round ' + e.n + ' begins: pick your cards'); return;
    case 'turn': UI.foeT = null; UI.actId = e.id; renderOrder(); f = E.fig(G, e.id); UI.rest = f && f.sel ? { cs: f.sel.slice() } : null; $('tray').innerHTML = ''; restCards(); logLine(figName(f) + "'s turn"); await say(figName(f) + "'s turn", e.id, null, { ms: 900 }); return;
    case 'mturn': {
      UI.actId = null; UI.foeT = e.type; renderOrder();
      var wait = isDeskUI() && E.liveHeroes(G).filter(function (h) { return h.sel && h.sel.length > 1; })[0]; UI.rest = wait ? { cs: wait.sel.slice() } : null;
      var md = G.md[e.type], mc = D.MDECK[md.fam][e.card], name = D.MON[e.type] ? D.MON[e.type].n : D.BOSS[e.type].n;
      UI.foeC = e.card; $('tray').innerHTML = ''; $('tray').className = ''; setPrompt(name + ' acts', []); if (isDeskUI()) restCards(); else foeCard();   // PC: the foe's card has its own place under the hand (ui6)
      logLine(name + ': ' + monCardText(e.type, mc)); sfx('card'); var ms0 = (UI.view ? UI.view.list() : G.figs).filter(function (x) { return x.type === e.type && x.pos; });
      await say(name + ': ' + foeWords(e.type, mc), ms0[0] && ms0[0].id, null, { ms: 1800 }); return;
    }
    case 'half': {
      f = E.fig(G, e.id); var hc = !e.basic && D.CARD[e.c], hw = e.basic ? (e.h === 'top' ? 'Attack 2' : 'Move 2') : halfWords(hc[e.h]);
      logLine(figName(f) + ' plays ' + (hc ? hc.n + ': ' : '') + hw); sfx('card');
      await say(figName(f) + ' plays ' + (hc ? hc.n + ': ' : '') + hw, e.id, null, { ms: 900 }); return;
    }
    case 'move': {
      v = vf(e.id); if (!v) return; var nst = e.path.length - 1;
      if (nst > 0) await say(figName(v) + (e.jump ? ' jumps ' : ' moves ') + nst + (nst > 1 ? ' steps' : ' step'), e.id, null, { ms: 700, path: e.path });
      if (calm()) { v.pos = e.path[nst]; draw(); return; }   // reduced motion: the dotted path shows the walk
      for (var i = 1; i < e.path.length; i++) {
        var a = toScreen(e.path[i - 1]), b = toScreen(e.path[i]), steps = instant() ? 1 : 12;
        for (var s = 1; s <= steps; s++) { var q = s / steps, qe = WDFeel.on() ? WDFeel.ease(q) : q; v.dxy = { x: a.x + (b.x - a.x) * qe, y: a.y + (b.y - a.y) * qe - (WDFeel.on() ? WDFeel.hop(q) * CAM.z * 0.16 : 0) }; draw(); await sleep(speed(22)); }
        v.pos = e.path[i]; v.dxy = null; sfx('step');
      }
      draw(); return;
    }
    case 'door': sfx('door'); logLine('A door opens.'); await say('A door opens', null, null, { path: [e.k] }); return;
    case 'reveal': draw(); return;   // the door's own step holds; each foe inside is named as it is placed
    case 'spawn': case 'summon': if (UI.view && e.f) { UI.view.m[e.id] = Object.assign({}, e.f, { cond: {}, rnd: {} }); } draw(); f = vf(e.id) || E.fig(G, e.id); if (!f || !f.pos) return; if (e.e === 'spawn' && !e.summoned && !e.reinf) await say(figName(f) + ' waits in the dark: ' + f.hp + ' HP', e.id); else await say(figName(f) + ' joins the fight', e.id); return;
    case 'atk': {
      var at = vf(e.a) || E.fig(G, e.a), tg = vf(e.t) || E.fig(G, e.t); if (!at || !tg) return;
      var own = !!$('flipc'); await say(figName(at) + ' attacks ' + figName(tg), e.a, e.t, { ms: own ? 1500 : 2300 }); if (!own) await hold(650);   // I turned this card myself: no waiting for it
      var mc = $('modc'); mc.innerHTML = ''; mc.hidden = false; UI.modSeen = 1;
      var cards = [e.mod].concat(e.other ? [e.other] : []);
      cards.forEach(function (set, si) { set.forEach(function (x) { var mm = modHTML(x), d = document.createElement('div'); d.className = 'mod ' + mm.cls + (si === 1 ? ' off' : ''); d.innerHTML = mm.t + '<small>' + (si === 0 ? (e.adv ? 'kept: better' : e.dis ? 'kept: worse' : '') : 'not used') + '</small>'; mc.appendChild(d); }); });
      var lab = document.createElement('div'); lab.className = 'modlab'; var mv0 = cards[0].map(function (x) { return modHTML(x).t; }).join(' ');
var sum = e.base + (e.x2 ? ' × 2' : cards[0].filter(function (x) { return x !== 'x2' && x !== 'null' && +x; }).map(function (x) { return (+x < 0 ? ' − ' : ' + ') + Math.abs(+x); }).join('')) + (e.sh ? ' − shield ' + e.sh : '');
      lab.textContent = e.nul ? 'Miss' : (sum === String(e.base) ? '' : sum + ' = ') + e.dmg + ' damage'; mc.appendChild(lab);
      amdShown(e);
      sfx(e.x2 ? 'crit' : e.nul ? 'miss' : 'hit');
      UI.lastCrit = !!e.x2;
      if (!e.nul && !UI.fast && !WDFeel.on()) { var bd = $('board'); bd.classList.remove('shk'); void bd.offsetWidth; bd.classList.add('shk'); }
      UI.cap = figName(at) + (e.nul ? ' misses ' + figName(tg) : ' hits ' + figName(tg) + ': ' + lab.textContent); if ($('nstrip')) $('nstrip').textContent = UI.cap;
      var ts = toScreen(tg.pos), as = toScreen(at.pos), ranged = E.dist(at.pos, tg.pos) > 1;
      FX.play(ranged ? 'impact' : 'slash', ts.x, ts.y, ranged ? { angle: Math.atan2(ts.y - as.y, ts.x - as.x) } : { facing: ts.x >= as.x ? 1 : -1 });
      WDFeel.hit(ts.x, ts.y, { crit: !!e.x2, miss: !!e.nul, img: sprite(figTile(tg), figTint(tg)), big: tg.kind === 'boss' ? 1.45 : 1 });
      logLine(figName(at) + ' hits ' + figName(tg) + ': ' + e.base + ' ' + cards[0].map(function (x) { return modHTML(x).t; }).join(' ') + ' → ' + (e.nul ? 'miss' : e.dmg));
      await hold(1500);
      mc.hidden = true;
      return;
    }
    case 'dmg': v = vf(e.id); var hp0 = v ? v.hp : e.hp + e.n; await say(nm(e.id) + ' loses ' + e.n + ' HP: ' + hp0 + ' to ' + Math.max(0, e.hp), null, e.id, { ms: 1200 }); if (v) v.hp = e.hp; float(e.id, '−' + e.n, 'dmg' + (UI.lastCrit ? ' crit' : '')); UI.lastCrit = false; if (v) { v.flash = 1; draw(); await sleep(speed(90)); v.flash = 0; } draw(); try { GX.buzz && GX.buzz(20); } catch (x) { } return sleep(speed(150));
    case 'heal': v = vf(e.id); if (e.n > 0) await say(nm(e.id) + ' heals ' + e.n + ' HP', e.id); if (v) v.hp = Math.min(v.max, v.hp + e.n); if (e.n > 0) { float(e.id, '+' + e.n, 'heal'); var hp = toScreen((v || E.fig(G, e.id) || {}).pos || '0,0'); FX.play('heal', hp.x, hp.y + CAM.z * 0.5, { count: 8 }); WDFeel.heal(hp.x, hp.y); sfx('heal'); } draw(); return sleep(speed(e.n > 0 ? 300 : 0));
    case 'cure': float(e.id, 'Cured', 'heal'); v = vf(e.id); if (v) { delete v.cond.poi; delete v.cond.wnd; } return;
    case 'die': v = vf(e.id); await say(figName(v || { kind: e.kind, type: e.type }) + ' is defeated', null, e.id); float(e.id, 'Down', 'info'); if (v && v.pos && WDFeel.on()) { var ds = toScreen(v.pos); WDFeel.dissolve(ds.x, ds.y, sprite(figTile(v), figTint(v)), v.kind === 'boss' ? 1.45 : 1); } if (v && v.team === 'm') toast(figName(v) + ' defeated!'); sfx('die'); if (UI.view) delete UI.view.m[e.id]; draw(); logLine(figName(v || { kind: e.kind, type: e.type }) + ' is defeated.'); return sleep(speed(WDFeel.on() ? 600 : 250));
    case 'exh': await say(nm(e.id) + ' is out of the fight', null, e.id, { ms: 1800 }); if (UI.view) delete UI.view.m[e.id]; f = E.fig(G, e.id); toast(figName(f) + ' is out!'); logLine(figName(f) + ' is exhausted.'); sfx('die'); draw(); return sleep(speed(600));
    case 'cond': v = vf(e.id); await say(nm(e.id) + ': ' + D.COND_NAME[e.c] + '. ' + (D.COND_TIP[e.c] || ''), null, e.id, { ms: 1500 }); if (v) v.cond[e.c] = 1; float(e.id, D.COND_NAME[e.c], 'info'); draw(); return sleep(speed(120));
    case 'immune': await say(nm(e.id) + ' is immune', null, e.id); float(e.id, 'Immune', 'info'); return;
    case 'shield': v = vf(e.id); await say(nm(e.id) + ' gains Shield ' + e.v + ' this round', e.id); if (v) v.rnd.shd = (v.rnd.shd || 0) + e.v; float(e.id, 'Shield ' + e.v, 'info'); f = v || E.fig(G, e.id); if (f && f.pos) { var sp = toScreen(f.pos); FX.play('shield', sp.x, sp.y, {}); } draw(); return sleep(speed(200));
    case 'retal': v = vf(e.id); await say(nm(e.id) + ' will hit back for ' + e.v, e.id); if (v) v.rnd.ret = (v.rnd.ret || 0) + e.v; float(e.id, 'Hit back ' + e.v, 'info'); return sleep(speed(150));
    case 'retal-hit': await say(nm(e.a) + ' hits back', e.a); float(e.a, 'Hits back!', 'info'); return sleep(speed(200));
    case 'infuse': case 'consume': renderBar(); if (e.e === 'infuse') { var af = UI.actId && E.fig(G, UI.actId), ap = af && af.pos ? toScreen(af.pos) : null; WDFeel.infuse(e.el, ap && ap.x, ap && ap.y); sfx('infuse'); } await say(D.EL_NAME[e.el] + (e.e === 'consume' ? ' is used for the bonus' : ' is charged for the next cards')); return sleep(speed(120));
    case 'coin': await say(nm(e.id) + ' picks up ' + e.n + (e.n > 1 ? ' coins' : ' coin'), e.id); float(e.id, '+' + e.n + ' coin', 'info'); sfx('loot'); lootPop(e.id); return sleep(speed(150));
    case 'treasure': await say(nm(e.id) + ' opens the chest: ' + (e.t.item ? D.ITEM_BY[e.t.item].n : (e.t.gold || 0) + ' gold'), e.id, null, { ms: 1800 }); float(e.id, e.t.item ? D.ITEM_BY[e.t.item].n : '+' + (e.t.gold || 0) + ' gold', 'info'); sfx('coin'); toast('Treasure!'); lootPop(e.id); return sleep(speed(500));
    case 'trap': case 'haz': await say(nm(e.id) + (e.e === 'trap' ? ' steps on a trap: ' : ' wades through brine: ') + e.v + ' damage', null, e.id); float(e.id, (e.e === 'trap' ? 'Trap ' : 'Brine ') + '−' + e.v, 'dmg'); sfx('hit'); return sleep(speed(200));
    case 'wound': await say(nm(e.id) + ' bleeds from a wound', null, e.id); float(e.id, 'Wound', 'dmg'); return sleep(speed(150));
    case 'block': await say(nm(e.id) + ' loses ' + e.cards.map(function (c) { return D.CARD[c].n; }).join(' and ') + ' to ignore ' + e.n + ' damage', e.id, null, { ms: 1500 }); float(e.id, 'Blocked', 'info'); logLine(figName(E.fig(G, e.id)) + ' loses ' + e.cards.map(function (c) { return D.CARD[c].n; }).join(' + ') + ' to ignore ' + e.n + '.'); return sleep(speed(300));
    case 'lrest': await say(nm(e.id) + ' rests and takes the played cards back', e.id, null, { ms: 1500 }); logLine(figName(E.fig(G, e.id)) + ' rests, loses ' + (e.lost ? D.CARD[e.lost].n : 'nothing') + '.'); return sleep(speed(300));
    case 'srest': logLine(figName(E.fig(G, e.id)) + ' short rests, loses ' + D.CARD[e.lost].n + '.'); return;
    case 'xp': await say(nm(e.id) + ' gains ' + e.n + ' XP', e.id, null, { ms: 700 }); float(e.id, '+' + e.n + ' XP', 'info'); return sleep(speed(80));
    case 'stunned': await say(nm(e.id) + ' is stunned and loses this turn', null, e.id); float(e.id, 'Stunned', 'info'); return sleep(speed(250));
    case 'special': await say(nm(e.id) + ': ' + e.text, e.id, null, { ms: 2000 }); logLine(figName(E.fig(G, e.id)) + ': ' + e.text); return sleep(speed(600));
    case 'pers': float(e.id, 'Lasting bonus', 'info'); return;
    case 'item': await say(nm(e.id) + ' uses ' + D.ITEM_BY[e.item].n, e.id, null, { ms: 900 }); float(e.id, D.ITEM_BY[e.item].n, 'info'); return sleep(speed(150));
    case 'goalmet': logLine('Goal met: you win at the end of this round.'); await say('Goal met! You win when this round ends.', null, null, { ms: 1800 }); return;
    case 'endround': renderBar(); return;
    case 'noop': await say(nm(e.id) + ': ' + e.why.charAt(0).toLowerCase() + e.why.slice(1), e.id); return;
    case 'over': return;
  }
}
// the attacker's modifier deck moves on the board: the drawn cards leave the draw pile, the last one shows face up in the side column
function amdShown(e) {
  var V = UI.view && UI.view.amd; if (!V) return;
  var ga = E.fig(G, e.a), key = 'mon';   // deckOf (engine.js): a hero its own deck, a summon its owner's, a foe the monster deck
  if (ga && ga.kind === 'hero') key = ga.id; else if (ga && ga.kind === 'sum') { var o = E.fig(G, ga.owner); if (o) key = o.id; }
  var s = V[key]; if (!s) return;
  var drawn = e.mod.length + (e.other ? e.other.length : 0);
  for (var i = 0; i < drawn; i++) { if (s.draw === 0) { if (s.disc === 0) break; s.draw = s.disc; s.disc = 0; } s.draw--; s.disc++; }
  if (e.mod.length) s.last = { v: e.mod[e.mod.length - 1] };
  if (e.mod.concat(e.other || []).some(function (v) { return v === 'x2' || v === 'null'; })) s.resh = true;
  if (window.renderDesk) renderDesk();
}
// phone: the acting foe's card lies in the hand panel for its whole turn
function foeCard() {
  var type = UI.foeT, M = D.MON[type] || D.BOSS[type], mc = M && G.md[type] && D.MDECK[G.md[type].fam][UI.foeC]; if (!mc) return;
  var box = document.createElement('div'); box.className = 'mcardv'; box.appendChild(tileCanvas(M.tile, D.BOSS[type] ? 'rgba(160,30,20,.25)' : ''));
  box.insertAdjacentHTML('beforeend', '<div><div class="t">' + esc(M.n) + ' · ' + mc.i + '</div><div class="a">' + esc(foeWords(type, mc)) + '</div></div>'); $('tray').appendChild(box);
}
function lootPop(id) { var f = vf(id) || E.fig(G, id); if (f && f.pos) { var p = toScreen(f.pos); WDFeel.loot(p.x, p.y); } }
function refresh() { computeGlow(); renderBar(); renderOrder(); renderGoal(); renderDock(); draw(); }
function toast(t) { var el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('on'); }, 1600); }

// ---------- sound (our own tiny synth) ----------
var AC = null, SOUND = true;
function sfx(n) {
  if (window.WDSfx) { WDSfx.play(n); return; }
  if (!SOUND) return;
  try {
    var vol = 1; try { var p = GX.pref ? GX.pref() : null; if (p) vol = (p.master == null ? 1 : p.master) * (p.sfx == null ? 1 : p.sfx); } catch (x) { }
    if (vol <= 0) return;
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination);
    var P = { tick: [660, 0.04, 'square', 0.04], step: [110, 0.05, 'triangle', 0.05], hit: [140, 0.14, 'sawtooth', 0.12], crit: [90, 0.35, 'sawtooth', 0.18], miss: [300, 0.12, 'sine', 0.06], heal: [520, 0.3, 'sine', 0.08], die: [70, 0.4, 'square', 0.1], door: [80, 0.3, 'triangle', 0.12], coin: [990, 0.12, 'square', 0.05], card: [420, 0.08, 'triangle', 0.06], win: [523, 0.8, 'triangle', 0.12] }[n] || [440, 0.1, 'sine', 0.05];
    o.type = P[2]; o.frequency.setValueAtTime(P[0], t); if (n === 'heal' || n === 'win' || n === 'coin') o.frequency.exponentialRampToValueAtTime(P[0] * 1.5, t + P[1]); else o.frequency.exponentialRampToValueAtTime(Math.max(30, P[0] * 0.6), t + P[1]);
    g.gain.setValueAtTime(P[3] * vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + P[1]); o.start(t); o.stop(t + P[1] + 0.02);
  } catch (e) { }
}
