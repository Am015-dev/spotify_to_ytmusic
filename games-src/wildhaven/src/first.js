/* Wildhaven, the first game in four stages (global WHF): one real game on the real board, seed 365 = the deal of the tutorial film.
   Nothing is forced: every line is worked out from the state, and every legal move stays playable.
   All it remembers lies in G.fg, so save, Undo and Continue carry it. Hooks: play.js (firstGame, title, payDay, showEnd), table.js (caption, hintEl, onTap). */
var WHF = (function () {
  'use strict';
  var N = 4, LAST = 3, NAME = [0, 'Your first animal', 'Money and a break', 'Save the wild', 'The finish'], GOAL = [0, '1st animal', '2nd animal', '1 project'];
  var LATER = { cards: [2, 'Cards: new cards'], sponsors: [2, 'Sponsors: money'], assoc: [3, 'Association: helper tasks'] };
  var cur = null, snaps = [], due = false, timer = 0, cache = {};
  function el(t, c, x) { return WHR.el(t, c, x); }
  function $(s) { return document.querySelector(s); }
  function top(G) { return G.pend[G.pend.length - 1]; }
  function narrow() { return innerWidth < 720 || (innerWidth < 1000 && innerHeight > innerWidth); }
  function on(G) { G = G || WHP.game(); return !!(G && G.fg); }
  function steps(G, s) { return WH.vp(G, s) + (G.pl[s].meet || 114); }
  function snap(G) { var p = G.pl[0]; return { cons: p.cons, zoo: p.zoo.length, breaks: G.breaks || 0, supports: p.supports, steps: steps(G, 0), log: G.log.length }; }
  function fresh(G, s) { return { stage: s, open: 0, turns: 0, used: {}, told: {}, s0: snap(G) }; }
  function start(G) { G.fg = fresh(G, 1); snaps = []; var o = $('#wh-stage'); if (o) o.remove(); due = false; clearTimeout(timer); }
  function store(G) { try { localStorage.setItem('wh-save', WH.serialize(G)); } catch (e) { } }
  function to(G, s) {
    G.fg = fresh(G, s); snaps = [];
    if (s === N) { var best = Math.max.apply(null, G.pl.map(function (p, i) { return steps(G, i); })), m = Math.max(30, 5 * Math.ceil((best + 11) / 5)); G.pl.forEach(function (p) { p.meet = m; }); }   // the finish comes closer, so the end is seen in this game (the engine's own short track)
    store(G);
  }
  function rival(G) { return G.seats[1].name; }

  // ---------------------------------------------------------------- when a stage is over, and its two cards
  function over(G) {
    var f = G.fg, p = G.pl[0], a = f.s0, more = p.zoo.length > a.zoo;
    return f.stage === 1 ? more || f.turns >= 4 : f.stage === 2 ? more && G.breaks > a.breaks || f.turns >= 6 : f.stage === 3 ? p.supports > a.supports || f.turns >= 5 : false;
  }
  function news(G, s) {
    return s === 1 ? ['You build a zoo. ' + rival(G) + ' is your rival.', 'Animals bring appeal. Projects bring conservation.', 'Your two markers walk towards each other. When they meet, the game ends. Furthest past wins.'] :
      s === 2 ? ['One action each turn. Its number is its strength. Used, it drops to 1.', 'Cards gives new cards. Sponsors gives money.', 'Both fill the break track. Full track: a break, and every zoo is paid.'] :
      s === 3 ? ['Conservation counts double: 1 is worth 2 steps, after the tenth 3.', 'Association sends your helper to a task. A project needs strength 5.', 'A project counts signs on your animals, for example Africa.'] :
      ['For this first game the finish line comes closer: ' + G.pl[0].meet + ' steps, not 114.', 'When the markers of one zoo meet, the other zoo gets one last turn.', 'Your 2 secret goals pay conservation at the end. Once a zoo has 10 conservation, you keep one.'];
  }
  function goal(G, s) { return s === 1 ? 'move one animal into its pen.' : s === 2 ? 'earn money and move in a second animal.' : s === 3 ? 'support one project.' : 'get further than ' + rival(G) + '. The line gives ideas, you decide.'; }
  function moved(G) { var id = G.pl[0].zoo[G.pl[0].zoo.length - 1], c = WH.CARD[id], g = [c.ap && '+' + c.ap + ' appeal', c.cp && '+' + c.cp + ' conservation'].filter(Boolean).join(', '); return WHR.nm(id) + ' moved in' + (g ? ': ' + g : '') + '.'; }
  function pay(G) { var i = G.log.length - 1, n = 0; while (i >= 0 && !/^break \d+$/.test(G.log[i].what)) i--; if (i < G.fg.s0.log) return 0; for (; i < G.log.length && !/^uses /.test(G.log[i].what); i++) { var m = /^\+(\d+) money$/.exec(G.log[i].what); if (m && G.log[i].seat === 0) n += +m[1]; } return n; }
  function did(G) {
    var s = G.fg.stage, a = G.fg.s0, p = G.pl[0], more = p.zoo.length > a.zoo, n;
    if (s === 1) return more ? [moved(G), 'That is ' + (steps(G, 0) - a.steps) + ' steps' + (p.cons > a.cons ? ': conservation counts double.' : '.')] : ['No animal yet. You still can: every animal brings appeal.'];
    if (s === 2) { n = pay(G); return [more ? moved(G) : 'No second animal yet. You still can.'].concat(n ? ['The break paid you ' + n + ' money. More appeal, more money.'] : []); }
    n = p.cons - a.cons; return [p.supports > a.supports ? 'Your project gave conservation: +' + n + ' in this stage, ' + (steps(G, 0) - a.steps) + ' steps closer.' : 'No project yet. You still can: it needs strength 5 and the right signs.'];
  }
  function card(title, lis, more, btns) {
    var w = el('div'), c = el('div', 'wh-paycard'), u = el('ul'); w.id = 'wh-stage'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', title);
    c.appendChild(el('h2', '', title)); lis.forEach(function (t) { u.appendChild(el('li', '', t)); }); c.appendChild(u); more.forEach(function (t) { c.appendChild(el('p', 'wh-fgoal', t)); });
    btns.forEach(function (b, i) { var e = el('button', i ? 'wh-sec' : 'wh-primary', b[0]); e.type = 'button'; e.id = i ? 'wh-fgskip' : 'wh-fggo'; if (!i) e.setAttribute('data-gx-primary', ''); e.onclick = function () { w.remove(); try { WHSFX.play('select'); } catch (x) { } b[1](); WHP.render(); WHP.runAI(); }; c.appendChild(e); });
    w.appendChild(c); document.body.appendChild(w); try { c.querySelector('button').focus({ preventScroll: true }); } catch (x) { }
  }
  function openCard(G) {
    var s = G.fg.stage, b = [[s === N ? 'Play on' : 'Start', function () { G.fg.open = 1; store(G); }]];
    if (s <= LAST) b.push(['I know this: skip stage ' + s, function () { to(G, s + 1); }]);
    card('Stage ' + s + ' of ' + N + ': ' + NAME[s], news(G, s), ['Goal: ' + goal(G, s)], b);
  }
  function doneCard(G) {
    var s = G.fg.stage; card('Stage ' + s + ' done', did(G), ['You walked ' + steps(G, 0) + ' of 114 steps, ' + rival(G) + ' ' + steps(G, 1) + '.', 'Next: Stage ' + (s + 1) + ' of ' + N + ': ' + NAME[s + 1]], [['Go on', function () { to(G, s + 1); }]]);
  }
  function holds() { return due || !!$('#wh-stage'); }   // the rival waits while a card is due or open
  function settled(G) { var t = top(G); return !(t && t.seat === 0 && t.k !== 'turn'); }
  function later(ms) {
    clearTimeout(timer); timer = setTimeout(function () {
      var G = WHP.game(); if (!on(G) || G.over || document.body.classList.contains('wh-titleon')) { due = false; return; }
      if ($('#wh-brkpay') || $('.gx-drawer.on')) return later(150);
      if (!$('#wh-stage')) doneCard(G); due = false;
    }, ms);
  }

  // ---------------------------------------------------------------- the line, and the one thing it points at
  function tok(re) { return [].filter.call(document.querySelectorAll('#wht .wht-tok'), function (e) { return re.test(e.textContent); })[0] || null; }
  function act(a) { return $('#wht [data-act="' + a + '"]'); }
  function say(t, e) { return { t: t, el: e || null }; }
  function cost(G, c) { return WH.animalCost(G, 0, c); }
  function homes(G, c) { return WH.homes(G, 0, c).length; }
  function target(G) {   // the hand animal the line speaks of
    var l = G.pl[0].hand.map(function (id) { return WH.CARD[id]; }).filter(function (c) { return c && c.type === 'animal' && c.std && WH.reqOk(G, 0, c); });
    if (G.fg.stage === 1) { var q = l.filter(function (c) { return c.id === 'a495'; })[0]; if (q) return q; }
    var by = function (a, b) { return a.cost + 2 * a.size - b.cost - 2 * b.size; };
    return l.filter(function (c) { return homes(G, c); }).sort(by)[0] || l.filter(function (c) { return !c.rock && !c.water; }).sort(by)[0] || null;
  }
  function fits(G) {   // would Association support a project of mine now?
    var k = G.log.length + '|' + G.turn; if (cache.k === k) return cache.v;
    var v = false, x = Math.max(0, 5 - WH.strength(G, 0, 'assoc')), m = { t: 'act', a: 'assoc', x: x };
    if (WH.legal(G).some(function (q) { return q.t === 'act' && q.a === 'assoc' && (q.x || 0) === x; })) { var g = WH.clone(G); WH.apply(g, m); v = proj(g); }
    cache = { k: k, v: v }; return v;
  }
  function proj(G) { return WH.legal(G).some(function (m) { return m.t === 'task' && m.k === 'proj'; }); }
  function turnLine(G, P) {
    var s = G.fg.stage, p = G.pl[0], U = WHP.ui(), a = U.act;
    if (a) {
      if (a === 'animals' && s < 3) return say('Tap Play: strength ' + (WH.strength(G, 0, a) + (U.x || 0)) + ' moves one animal in.', $('#wht .wht-tok.wht-prim'));
      if (a === 'assoc' && s === 3 && WH.strength(G, 0, a) + (U.x || 0) < 5 && P.xstep && P.xstep.x < P.xstep.max) return say('A project needs 5. Tap an X-token: +1 strength.', $('#wht [data-xd]'));
      return s <= LAST && p.x ? say('Tap Play. Save your X-token for later.', $('#wht .wht-tok.wht-prim')) : null;
    }
    if (s === 3) {
      if (fits(G)) return say('Pick Association: your signs fit a project.', act('assoc'));
      if (!p.wFree) return say('Your helper is out. The break brings it back.');
      return say(WH.strength(G, 0, 'assoc') < 5 ? 'Association needs strength 5. Other cards lift it.' : 'No project fits yet. New animals bring new signs.');
    }
    var c = target(G); if (!c) return P.acts.cards && p.slots[0] !== 'cards' ? say('Pick Cards: draw new animals.', act('cards')) : null;
    if (s === 2 && !G.fg.used.cards && P.acts.cards) return say('Pick Cards: new cards, and the break comes closer.', act('cards'));
    var nm = WHR.nm(c.id), pr = cost(G, c), st = WH.strength(G, 0, 'build');
    if (pr > p.money) return G.fg.used.sponsors && s === 2 ? say('The break pays you. Cards fills its track.', act('cards')) : say(nm + ' costs ' + pr + ', you have ' + p.money + '. Sponsors brings money.', act('sponsors'));
    if (homes(G, c)) return !P.acts.animals ? say('Animals needs strength 2. Play another card: it grows.') : say(s === 1 && p.slots[0] === 'build' ? 'Build dropped to 1, the others grew. Now pick Animals.' : nm + ' has a pen and you can pay. Pick Animals.', act('animals'));
    return P.acts.build && st >= c.size ? say('Pick Build: ' + nm + ' needs a size ' + c.size + ' pen.', act('build')) : say('Build is too weak for size ' + c.size + '. Play another card: it grows.');
  }
  function keepLine(P) {
    var k = (WHP.ui().picks || []).map(function (id) { return WH.CARD[id].type; }), n = function (t) { var x = k.filter(function (q) { return q === t; }).length; return x ? x + ' ' + t + (x > 1 ? 's' : '') : ''; };
    if (!k.length) return say('Keep 4 of 8 cards. Not sure? Tap Suggest.', tok(/^Suggest/));
    return k.length === 4 ? say([n('animal'), n('sponsor')].filter(Boolean).join(', ') + ': fine. Tap Keep.', $('#wht .wht-tok.wht-prim')) : null;
  }
  function buildLine(G, P) {
    var U = WHP.ui(), c = target(G); if (!c) return null;
    if (!U.bld) return (P.chips || []).some(function (q) { return q.b === 'enc' + c.size; }) ? say('Take the size ' + c.size + ' pen: ' + 2 * c.size + ' money, 2 for each space.', $('#wht [data-chip="enc' + c.size + '"]')) : null;
    if (P.step !== 2 || !P.ghost || !P.ghost.length) return say('The new pen must touch your zoo. Tap a lit space.', $('#wh-map .wh-hex.wh-legal'));
    var I = WH.MAP.info(G.pl[0].map), b = P.ghost.map(function (k) { return I.cells[k] && I.cells[k].bonus; }).filter(Boolean)[0];
    return say(b ? 'You cover a sign: ' + WHR.BONUS[b][1] + '. Tap Build here.' : 'Turn it as you like. Then tap Build here.', $('#wht .wht-tok.wht-prim'));
  }
  function think(G, P) {
    var t = top(G), s = G.fg.stage, k = t && t.k; if (!t || t.seat !== 0 || G.over) return null;
    if (k === 'leftTok') return say('Pick one bonus. Those with "every break" pay again.');
    if (k === 'choose' && (t.opts || []).join() === 'upgrade,worker') return say('Upgrade: a stronger card. Helper: one more task before each break.');
    if (k === 'sell') return say('Sell cards you do not need, or tap Stop.');
    if (k === 'assoc' && s === N && G.pl[0].supports && !proj(G)) return say('No project now: each only once, and with enough signs.');
    if (s > LAST) return null;
    if (k === 'keep') return keepLine(P);
    if (k === 'turn') return turnLine(G, P);
    if (k === 'build' && s === 1) return buildLine(G, P);
    if (k === 'animals' && s < 3 && !WHP.ui().card) { var c = target(G); return c && P.hand[c.id] ? say('Tap ' + WHR.nm(c.id) + ': it costs ' + cost(G, c) + ' money.', $('.wht-hand [data-hand="' + c.id + '"]')) : null; }
    if (k === 'handLimit' && s === 2 && !(WHP.ui().picks || []).length) { var h = target(G), o = WH.over(G, 0); return h && homes(G, h) && o > 0 ? say('Break! Keep ' + (G.pl[0].hand.length - o) + ' cards, discard ' + o + '. ' + WHR.nm(h.id) + ' has a pen.') : null; }
    if (k === 'cards' && s === 2) return say('Tap the deck. Drawing cards moved the break marker 2.', $('#wht [data-deck]'));
    if (k === 'sponsors' && s === 2) return Object.keys(P.hand).length ? say('Play a lit sponsor, or take money for the break.') : say('Take the money. The break marker moves just as far.', tok(/money/));
    if (k === 'assoc' && s === 3 && proj(G)) return say('Tap Support: your animals carry the signs it counts.', tok(/^Support/));
    return null;
  }
  function line(G, P) { var d = on(G) ? think(G, P) : null; return d ? d.t : ''; }
  function target1(G, P) { var d = on(G) ? think(G, P) : null; return d && d.el; }
  function tapAct(k) {   // a card that is explained later says what it is; the second tap plays it
    var G = WHP.game(), f = G && G.fg, x = LATER[k]; if (!f || !x || f.stage >= x[0] || f.told[k] || WHP.state().ai || !top(G) || top(G).seat !== 0 || top(G).k !== 'turn' || WHP.ui().xpick) return false;
    if (!WHP.plan().acts[k]) return false; var e = target1(G, WHP.plan()); if (e && e.getAttribute('data-act') === k) return false;
    f.told[k] = 1; WHT.say(x[1] + '. Stage ' + x[0] + ' explains it. Tap again to use it.'); return true;
  }

  // ---------------------------------------------------------------- the stage, always in sight; Undo; the cards at their moment
  function chip(G) {
    var c = $('#wh-fg'), s = G.fg.stage, ph = narrow(), host = ph ? $('#wht .wht-mat') : $('.gx-bar'); if (!host) return;
    if (!c) { c = el('div'); c.id = 'wh-fg'; }
    c.innerHTML = ''; c.className = ph ? 'wh-fgph' : ''; c.appendChild(el('b', '', 'Stage ' + s + ' of ' + N + ': ' + NAME[s])); c.appendChild(el('span', '', (ph ? '\u25C6 ' : 'Goal: ') + (GOAL[s] || 'beat ' + rival(G))));
    if (s > 1) c.appendChild(el('span', 'wh-fgbrk', 'Break ' + G.brk + '/' + G.brkMax));
    if (!ph) { var b = el('button', 'wh-fggoals', G.pl[0].finals.length > 1 ? '2 secret goals' : 'Secret goal'); b.type = 'button'; b.onclick = function () { WHM.goalsWin(); }; c.appendChild(b); }   // laptop: the two cards fold up, the stage needs their place
    if (host.firstChild !== c) host.insertBefore(c, host.firstChild);
  }
  function undo(G, P) {
    var t = top(G), s, back; if (!t || t.seat !== 0 || G.over || holds()) return;
    if (t.k === 'turn' && (!snaps.length || snaps[snaps.length - 1].turn < G.turn)) { snaps.push({ turn: G.turn, log: G.log.length, s: WH.serialize(G) }); snaps = snaps.slice(-6); }
    if (P.undoFn || !snaps.length) return;
    s = snaps[snaps.length - 1]; back = s.log !== G.log.length ? s : snaps[snaps.length - 2]; if (!back) return;
    P.undoFn = function () { if (back !== s) snaps.pop(); WHP.load(WH.deserialize(back.s), WHP.opts()); store(WHP.game()); };
  }
  function render(G, P) {
    var c = $('#wh-fg');
    if (!on(G) || document.body.classList.contains('wh-titleon')) { if (c) c.remove(); if (WHP.hold === holds) WHP.hold = null; document.body.removeAttribute('data-fg'); cur = null; due = false; clearTimeout(timer); var old = $('#wh-stage'); if (old) old.remove(); return; }
    if (!cur) { cur = G; snaps = []; }   // begun, or taken up again after the title
    WHP.hold = holds; document.body.setAttribute('data-fg', G.over ? 0 : G.fg.stage); chip(G);
    if (G.over) return;
    if (G.fg.open && over(G) && settled(G)) { if (!holds()) { due = true; later(window.WH_TURBO ? 0 : 1800); } }
    else if (!G.fg.open && !holds()) { var t = top(G); if (t && t.seat === 0 && !WHP.state().ai && !WHP.state().aiPre && /^(keep|turn)$/.test(t.k) && !$('#wh-brkpay')) openCard(G); }
    undo(G, P);
  }
  function acted(G, mv, s) { if (!on(G) || s !== 0) return; if (mv.t === 'act' || mv.t === 'xtok') G.fg.turns++; if (mv.t === 'act') G.fg.used[mv.a] = 1; }

  // ---------------------------------------------------------------- the result, explained row by row
  var WHY = { 'Appeal': 'from animals, buildings and sponsors', 'Conservation before the end': 'from projects and some animals', 'Final scoring card': 'your secret goals', 'Sponsor end effects': 'what sponsors pay at the end', 'Conservation points': '2 each, from the eleventh 3 each', 'Finish line': 'taken off; in the full game it is 114' };
  function end(w, again, full) {
    w.querySelector('.wh-rdet').open = true;
    [].forEach.call(w.querySelectorAll('.wh-rtab th:first-child'), function (th) { var y = WHY[th.textContent]; if (y) th.appendChild(el('small', 'wh-fgwhy', y)); });
    again.textContent = 'Play the full game'; again.onclick = function () { var o = $('#wh-final'); if (o) o.remove(); full(); };
  }
  function saved() { try { var f = WH.deserialize(localStorage.getItem('wh-save')).fg; return f ? 'First game, stage ' + f.stage + ' of ' + N : ''; } catch (e) { return ''; } }
  WHP.hooks.render.push(render); WHP.hooks.act.push(acted);
  return { on: on, start: start, line: line, el: target1, tapAct: tapAct, end: end, saved: saved };
})();
