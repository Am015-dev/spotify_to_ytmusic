// Nine Sleepers: everything on the screen that only the later chapters (STAGES.md: stages B to F, Dusk versions, Practice, Solo) need.
// ui.js calls EDUI.stage.* only when the game has a stage or a mode; the plain game never comes here.
(function () {
  var U = window.EDUI, H = U.h, D = document, svg = H.svg, FILL = H.FILL, C4 = ED.SEATC;
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  var KEY = '<circle cx="5.500" cy="10" r="3.700" fill="none" stroke="currentColor" stroke-width="2.600"/><path d="M9 10h10M15 10v4.500M18.500 10v3.500" fill="none" stroke="currentColor" stroke-width="2.600"/>';
  var STAGES = {
    A: { name: 'Nine Sleepers', win: 'Light 4 Stars together.', lines: ['Fill rows, wake Sleepers, cover their curses with Gems.'] },
    B: { name: 'Ghost Quarter', win: 'Wake the four Hollow Sleepers: each holds a Key.', lines: ['The top row has its own rules. They change each time a Sleeper wakes there.', 'The last woken Hollow Sleeper lies on the Stage card. Only a 4, or any two cards, make its Gem.', 'A Star now brings a purple card of your choice.'] },
    C: { name: 'Mirror Maze', win: 'Make four puzzles on the rows, one of each level.', lines: ['Two puzzles lie open. Lay their colours on the rows, in just that shape.', 'It counts when the last card of the shape lands.', 'The top row reads the same from both ends: 3 8 8 3.'] },
    D: { name: 'The Doorkeeper', win: 'Take four Keys from the Doorkeeper.', lines: ['Lay a number on a skull of its colour: that is your damage.', 'The Keys need 5, 10, 15 and 20 damage. What is left over is lost.', 'After every round the Doorkeeper turns up a card. When its deck is empty, we lose.'] },
    E: { name: 'The Hush', win: 'Everybody finishes their own tasks. That brings four Keys home.', lines: ['No signal stones until the first Star.', 'Your tasks lie at the top of the table. Only you see them.', 'Star 2 opens all tasks. Stars 3 to 5 show all hands.'] },
    F: { name: 'The Old Egg', win: 'Four Keys, each won in another way.', lines: ['Three Gems from the hand. Five cards of 5 or 7 in the River. Four stones. Four Stars.', 'Your Bright Sleeper helps only you.', 'Fill the bottom row four times and the Egg opens.'] }
  };
  var DUSK = { A: 'Gems win no Stars. The River pile is empty: a full River loses, until Mirrorveil helps.', B: 'The Doorkeeper joins in. At the Lantern Fair you must play two cards.', C: 'Both puzzles of a level at once, the left one left. No Prisms in them.', D: 'Each Key belongs to one colour. That player should hit it exactly. Then the Doorkeeper strikes back.', E: 'You do the tasks of the player after you. The 4th Star comes last.' };
  var MODES = { practice: { name: 'Practice', win: 'Wake all nine Sleepers.', lines: ['No Stars, no power cards, no Gems to make.', 'Giving a card is free.', 'A Clay Sleeper brings a Gem when it wakes.'] }, solo: { name: 'Solo', lines: ['You play three seats, all hands are open.', 'Seat 1 draws back to 3 cards, seats 2 and 3 to 2.', 'Each seat has two stones. A stone draws one card, at any time.'] } };
  var TASK = {
    start: ['1 to 5', 'Hold a 1, 2, 3, 4 or 5 of your colour when the 3rd or 4th Star is won.'], star: ['Star', 'Win a Star yourself. A crown card does not count.'], gem3: ['Gem', 'Make one of these Gems: three of one colour, three colours, or a triple.'],
    late: ['Late', 'Give a Gem to the 7th, 8th or 9th Sleeper awake.'], column: ['Line', 'Play the last of three cards of one colour, one below the other on the three rows.'], hold: ['Hold', 'Hold a Prism when the 2nd or 4th Star is won.'], twin: ['Twins', 'Play a Prism right next to a Prism.']
  };
  var KNAME = { gems: 'Three Gems from the hand', river: 'Five River cards of 5 or 7', stones: 'All four stones', stars: 'Four Stars' }, KSRC = ['gems', 'river', 'stones', 'stars'];
  var DKN = { trip: 'Gem: makes the Triple Gem', shuffle: 'Mix: all hands are mixed and dealt again', pair: 'Gem: makes the Pair Gem', idle: 'Rests: nothing happens' };
  var RVL = { rv1: 'rbgy*', rv2: 'rbgyp', rv3: 'PSrb*', rv4: 'PSgy*' }, SQ = { r: FILL.red, b: FILL.blue, g: FILL.green, y: FILL.yellow, p: FILL.purple, '*': '#fff' };
  function me() { return U.G.seats[U.me]; }
  function taskText(x) { return x.t === 'num' ? 'Play a ' + x.n + ' on a row before the 3rd Star.' : TASK[x.t][1]; }
  function taskHTML(x, open) { return '<span class="stask"' + (x.t === 'start' ? ' style="--tc:' + FILL[x.c] + '"' : '') + '>' + (open ? (x.t === 'num' ? '<b>' + x.n + '</b>' : '<i>' + TASK[x.t][0] + '</i>') : '<b>?</b>') + '</span>'; }
  function puzzleHTML(str, cls) {
    var P = str.split('/'); return '<span class="puz ' + (cls || '') + '" style="grid-template-columns:repeat(' + P[0].length + ',1fr)">' + P.map(function (l) { return l.split('').map(function (c) { return '<i' + (c === '.' ? ' class="no"' : ' style="background:' + SQ[c] + '"') + '></i>'; }).join(''); }).join('') + '</span>';
  }
  function five(p) { return '<span class="rv5">' + p.split('').map(function (c) { return c === 'P' ? svg(U.h.svgPrism, 0, 'pr') : c === 'S' ? svg(H.SKULL, 0, 'sk') : '<i style="background:' + SQ[c] + '"></i>'; }).join('') + '</span>'; }
  function keys(G) {
    return C4.map(function (c, i) {
      var on = G.stage === 'E' ? G.kstep[c] >= 2 : G.stage === 'F' ? !!G.keyfrom[KSRC[i]] : i < G.keys, st = G.stage === 'E' && !on ? '<em>' + G.kstep[c] + '/2</em>' : '';
      return '<span class="skey' + (on ? ' on' : '') + '" style="--kc:' + FILL[c] + '">' + svg(KEY) + st + '</span>';
    }).join('');
  }
  function pieces(G, T, big) {   // what this chapter lays beside the Keys
    var o = [];
    if (G.stage === 'B') o.push('<span class="sbs' + (T.bstage ? ' tgt' : '') + '" data-sx="bstage">' + (G.bStage ? H.eternalHTML(G.bStage, 0, 0, 30, 36, { noCurse: true, gem: !!G.bGem, cls: 'bst woke' + (G.bGem ? '' : ' cursed') }).replace('data-eid', 'data-be').replace(/style="[^"]*"/, 'style="--w:30px"') : '<i class="empty"></i>') + '<b>' + (G.bGem ? 'Gem on it' : '4 or any 2') + '</b></span>');
    if (G.stage === 'C') o.push('<span class="spz" data-sx="puzzle">' + (big ? '<b>Level ' + Math.min(4, G.puz.level + 1) + '</b>' : '') + ED.faceUp(G).map(function (p) { return puzzleHTML(p); }).join('') + '</span>');
    if (G.gk) o.push('<span class="sgk" data-sx="gk">' + (G.gk.hp != null ? '<b class="hp">' + G.gk.hp + '</b><span>Key at ' + (G.gk.keys.length ? G.gk.keys[0] : 0) + '</span>' : svg(H.SKULL, 0, 'sk')) + '<b class="left">' + G.gk.deck.length + '</b></span>');
    if (G.stage === 'E') o.push('<span class="stk" data-sx="tasks">' + me().tasks.map(function (x) { return taskHTML(x, true); }).join('') + (me().tasks.length ? '' : '<b>All done</b>') + '</span>');
    if (G.stage === 'F') {
      o.push('<span class="sst" data-sx="stones">' + C4.map(function (c) { return '<i class="' + (G.stones[c] ? 'on' : '') + '" style="--kc:' + FILL[c] + '"></i>'; }).join('') + '</span><span class="sns" data-sx="stars">' + H.starIcon(1, 'mini') + '<b>' + ED.nStars(G) + '</b></span>');
      var own = me().own; o.push('<span class="sown" data-sx="own">' + (own.length ? own.map(function (w, oi) { return H.eternalHTML(w.id, 0, 0, 30, 36, { noCurse: true, gem: !!w.gem, cls: 'bst woke' + (w.gem ? '' : ' cursed'), attr: ' data-own="o' + oi + '"' }).replace('data-eid', 'data-be').replace(/style="[^"]*"/, 'style="--w:30px"'); }).join('') : '<i class="empty"></i>') + '</span>');
    }
    return o.join('');
  }
  var X = U.stage = { taskText: function (x) { return taskText(x); }, taskHTML: taskHTML, puzzleHTML: puzzleHTML, five: five, DKN: DKN, KEY: KEY, STAGES: STAGES, DUSK: DUSK, MODES: MODES };
  X.title = function (G) { return G.mode === 'practice' ? 'Practice' : (G.story ? 'Story: ' : '') + STAGES[G.stage || 'A'].name + (G.plus ? ' at Dusk' : ''); };
  X.strip = function (G, L, T, pos) {
    var g = L.goal, left = G.stage ? (L.port ? '' : '<b>Keys ' + G.keys + ' of 4</b>') + keys(G) : '<b>' + (G.mode === 'practice' ? 'Awake ' + G.woke.length + ' of 9' : 'Stars ' + ED.nStars(G) + ' of 4') + '</b>' + (G.mode === 'practice' ? '' : [0, 1, 2, 3].map(function (k) { return H.starIcon(k < ED.nStars(G), 'goal'); }).join(''));
    var P = pieces(G, T, !L.port), o = '<div class="starboard sstrip" style="' + pos(g.x, g.y, g.w, g.h) + '"><span class="skeys" data-sx="' + (G.stage ? 'keys' : 'stars') + '">' + left + '</span>' + (L.port ? P : '') + '</div>';
    if (!L.port && G.stage) o += '<div class="spanel" style="' + pos(1000, 396, 268, 168) + '"><h4>' + X.title(G) + '</h4>' + P + '</div>';
    return o;
  };
  X.pile = function (G, x, y, pz, pos, lbl) {   // the Crown stand is not used from stage B on: the Star Bonus pile lies there
    var n = G.purple ? G.purple.length : G.white ? G.white.length : G.dk ? G.dk.length : 0; if (!G.purple && !G.white && !G.dk) return '';
    var top = G.purple ? { id: 'bp', k: 'n', n: (G.purple[0] || {}).n || '', c: ['purple'] } : G.white ? { id: 'bp', k: 'w' } : (G.dk[0] || { k: 'w' }); lbl(2, 'Star');
    return '<div class="slot cs" style="' + pos(x, y, pz.w, pz.h) + '" data-sx="bonus"></div>' + (n ? H.cardHTML(top, x, y, pz.w, pz.h, { nocap: 1, cls: 'mini', attr: ' data-sx="bonus"' }).replace(/data-cid="[^"]*"/, '') : '') + '<em class="cnt" style="left:' + (x + pz.w - 13) + 'px;top:' + (y - 4) + 'px">' + n + '</em>';
  };
  X.recipes = function (G, L, T, pos, h) {
    if (G.mode === 'practice') return true; if (G.stage !== 'F') return false;
    var g = Object.assign({}, L.gems, { x: L.gems.fx, y: L.gems.fy }), port = L.port, per = port ? 5 : 2, st = port ? 79 : g.step, w = port ? 77 : g.w, hh = port ? g.h : 42, rs = port ? g.rowStep : 46;
    ['any3', 'trip', 'r159', 'rv1', 'rv2', 'rv3', 'rv4', 'rkey', 'rstar', 'rdisc'].forEach(function (id, i) {
      var rv = !!ED.RIVER[id], used = rv ? G.usedr[id] : G.used[id];
      h.push('<div class="rec f' + (used ? ' used' : '') + (T.recs[id] ? ' tgt' : '') + '" style="' + pos(g.x + (i % per) * st, g.y + Math.floor(i / per) * rs, w, hh) + '" ' + (rv ? 'data-sx="rv" data-rv="' + id + '" data-rec="' + id + '"' : 'data-rec="' + id + '"') + '>' + (RVL[id] ? five(RVL[id]) : '<span>' + (H.REC_LABEL[id] || { rkey: '5 / 7', rstar: '33 888', rdisc: 'Stone' }[id]) + '</span>') + (used ? svg('<path d="M3 10l5 5 9-10" fill="none" stroke="currentColor" stroke-width="3"/>', 0, 'done') : '') + '</div>');
    });
    return true;
  };
  X.mine = function (G, L, pos) {   // Solo: the stones are free draws
    if (!G.solo) return ''; var q = L.stones, n = G.story ? me().st : me().draws;
    return '<button class="sdraw' + (me().hand.length ? '' : ' tgt') + '" data-sx="draw" style="' + pos(q.x - 4, q.y + (L.port ? 8 : -8), 48, 76) + '"><b>' + n + '</b><span>' + (G.story ? 'Stones' : 'Draw') + '</span></button>';
  };

  // ------------------------------------------------------------ choices and the two-card turn
  var ASK = { star: 'A Star! Choose a purple card', dk: 'A Star! Choose a Doorkeeper card', keybonus: 'A Key! Choose what comes with it', river: 'The River is full: make something of it?', colour: 'Which stone does the Doorkeeper stand for?', clay: 'Which Sleeper gets the Gem?', free: 'Put the Any card on a row', task: 'Choose a new task' };
  X.button = function (G) { return G.asks && G.asks.length ? 'Choose' : G.half && !G.half.must ? 'Stop here' : null; };
  X.line = function (G) {
    if (G.asks && G.asks.length) return ASK[G.asks[0].k];
    if (G.half) return G.half.must ? 'The Fair: now a second card' : 'A second card, or stop here';
    if (G.solo) return H.NAMES[U.me] + (me().hand.length ? (G.free ? ': tap a card, it passes all curses' : ': tap a card') : ' has no card: draw with a stone');
    return null;
  };
  X.press = function () { var G = U.G; if (G.asks && G.asks.length) return X.askWin(); if (G.half) U.act({ t: 'stop' }); };
  X.open = function () { if (H.myTurn() && U.G.asks && U.G.asks.length) X.askWin(); };
  function gemName(to) { return ED.ETERNALS[ED.gemAt(U.G, to).id].name; }
  function pickLabel(G, m) {
    if (m.k === 'star') return { card: G.purple.filter(function (c) { return c.n === m.v; })[0] };
    if (m.k === 'dk') { var c = G.dk.filter(function (x) { return x.id === m.v; })[0]; return { card: c, txt: c.k === 's' ? '' : DKN[c.dk] }; }
    if (m.k === 'keybonus') return { txt: ED.KEYBONUS[m.v] };
    if (m.k === 'river') return m.v === 'none' ? { txt: 'Nothing. Keep the recipes.' } : { txt: ED.RIVER[m.v].name + (m.to != null ? '. Gem for ' + gemName(m.to) : '') };
    if (m.k === 'colour') return { txt: 'The ' + m.v + ' stone' };
    if (m.k === 'clay') return { txt: gemName(m.v) + ': ' + H.curseText(G.woke[m.v].id) };
    if (m.k === 'task') return { txt: taskText(G.tpile.filter(function (x) { return x.id === m.v; })[0]) };
    return { txt: 'The ' + H.ruleName(G.rows[m.v]) + (m.wake ? ': wakes ' + ED.ETERNALS[m.wake].name + (m.own ? ' at your own place' : '') : '') };
  }
  X.askWin = function () {
    var G = U.G, M = ED.legalMoves(G), a = G.asks[0]; if (!M.length || M[0].t !== 'pick') return;
    var L = M.map(function (m) { return pickLabel(G, m); }), cards = L.every(function (x) { return x.card; });
    var w = H.win('<h3>' + ASK[a.k] + '</h3>' + (a.egg ? '<p>This card goes into the deck of the Old Wyrm.</p>' : '') + (cards ? '<p>Your hand:</p><div class="hrow">' + me().hand.map(function (c) { return H.cardHTML(c, 0, 0, 44, 62, { cls: 'seen', nocap: 1 }).replace('data-cid', 'data-z'); }).join('') + '</div>' : '') +
      '<div class="' + (cards ? 'hrow asks' : 'askl') + '">' + L.map(function (x, i) { return '<button class="' + (x.card ? 'askc' : 'btn') + '" data-ak="' + i + '">' + (x.card ? H.cardHTML(x.card, 0, 0, 60, 84, { cls: 'seen', nocap: 1 }).replace('data-cid', 'data-z') : '') + (x.txt ? '<span>' + x.txt + '</span>' : '') + '</button>'; }).join('') + '</div>', 'sheet');
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-ak]'); if (b) { H.closeWin(); U.act(M[+b.dataset.ak]); } });
  };

  // ------------------------------------------------------------ the story of a move
  function sync(v, B, ks) { ks.forEach(function (k) { if (B[k] !== undefined) v[k] = ED.clone(B[k] === null ? null : B[k]); }); }
  X.frame = function (m, A, B, h) {
    var c = h.c0;
    if (m.t === 'cover') { var sk = A.rows[m.row].cards[m.idx].card; h.step(h.vb('lays ') + h.cname(c) + ' on ' + h.cname(sk) + '.', h.cid.concat(h.seat), function (v) { h.drop(v); var x = v.rows[m.row].cards[m.idx]; x.under = (x.under || []).concat([x.card]); x.card = c; x.flip = !!m.flip; x.by = h.s; }, 'card'); return true; }
    if (m.t === 'stop') return true;
    if (m.t === 'st' || m.t === 'store' || m.t === 'extra') {   // M3
      var full = function (v) { ['seats', 'river', 'drift', 'rows', 'discard', 'story'].forEach(function (k) { if (B[k]) v[k] = ED.clone(B[k]); }); };
      if (m.t !== 'extra') h.step(m.t === 'store' ? h.who + ' stores ' + h.cname(c) + (m.seat === h.s ? '.' : ' under ' + H.NAMES[m.seat] + '.') + (A.stage === 'E' ? ' It brings a Gem.' : '') : { draw: 'draws ' + (m.own + m.drift) + (m.own + m.drift === 1 ? ' card.' : ' cards.'), give: 'gives ' + H.NAMES[m.to] + ' ' + ((m.cards || []).length > 1 ? m.cards.length + ' cards.' : 'a card.'), free: 'may play past all curses now.', river: 'takes a card from the River.', pass: 'hands over a stone.', fill: 'draws back to 4 cards from now on.', last: 'takes a card off the row.' }[m.a].replace(/^/, h.who + ' '), ['.sdraw', '.pile.mine'], full, 'card');
      return true;
    }
    if (m.t === 'draw') { h.step('Seat ' + (m.seat + 1) + ' draws with a stone.', ['[data-seat="' + m.seat + '"]'], function (v) { v.seats = ED.clone(B.seats); }, 'card'); return true; }
    if (m.t === 'pick') { if (m.k === 'colour' || m.k === 'task' || (m.k === 'river' && m.v !== 'none')) h.step(m.k === 'colour' ? 'The Doorkeeper stone stands for ' + m.v + '.' : m.k === 'task' ? 'A new task.' : 'The River makes: ' + ED.RIVER[m.v].name + '.', [h.seat], function (v) { sync(v, B, ['stones', 'usedr']); }, 'gem'); return true; }
    if (m.t !== 'ab' || !(c.k === 'dk' || c.ab === 'heart' || (c.ab === 'crown' && A.stage))) return false;
    h.step(c.k === 'dk' ? h.vb('uses ') + 'a Doorkeeper card. ' + DKN[c.dk] + '.' : c.ab === 'heart' ? h.vb('brings ') + 'all Favors back.' : h.vb('plays ') + 'a crown. ' + (A.stage === 'E' ? (A.plus ? 'One Favor comes back.' : 'All hands are shown.') : 'It counts like a Star Bonus.'), h.cid.concat(h.seat), function (v) { h.drop(v); v.discard.push(c); v.favors = B.favors; v.reveal = B.reveal; if (c.dk === 'shuffle') v.seats = ED.clone(B.seats); }, 'card');
    return true;
  };
  X.event = function (e, m, A, B, h) {
    var N = ED.ETERNALS, st = h.step, all = ['keys', 'bStage', 'bGem', 'woke', 'discard', 'gone', 'gk', 'puz', 'kstep', 'stones', 'keyfrom', 'usedr', 'white', 'purple', 'dk', 'kb', 'bonus', 'favors', 'wyrm'];
    var full = function (v) { sync(v, B, all.concat(['seats', 'rows', 'river', 'stars', 'used', 'tpile', 'crown'])); };
    switch (e.ev) {
      case 'move': case 'give': return true;
      case 'key': st('A Key! ' + N[e.id].name + ' lies on the Stage card now.', ['.skeys', '.sbs'], function (v) { sync(v, B, ['keys', 'bStage', 'bGem', 'woke']); }, 'star'); return true;
      case 'wake': if (e.own) { st(N[e.id].name + ' wakes at ' + (h.me ? 'your' : h.who + '’s') + ' own place. Its curse binds only ' + (h.me ? 'you' : h.who) + '.', ['.sown', h.seat], full, 'wake'); return true; }
        if (A.stage === 'B' && ED.FAMILIES[1].indexOf(e.id) >= 0) { st((h.me ? 'You get' : h.who + ' gets') + ' its 8 cards. Its curse: ' + H.curseText(e.id), [h.seat, '.sbs'], full, 'wake'); return true; } return false;
      case 'gem': var w = e.to === 'B' ? B.bStage : typeof e.to === 'string' ? (B.seats[h.s].own[+e.to[1]] || {}).id : (B.woke[e.to] || {}).id; if (!w) return true;
        st('The Gem covers ' + N[w].name + (N[w].help ? ': its help stops.' : N[w].once || /^c\d/.test(w) ? '.' : ': its curse stops.'), ['[data-woke="' + e.to + '"]', e.to === 'B' ? '.sbs' : '.sown'], function (v) { sync(v, B, ['bGem', 'used', 'usedr']); if (typeof e.to === 'number' && v.woke[e.to]) v.woke[e.to].gem = e.rec; }, 'gem'); return true;
      case 'starcard': case 'dkcard': st(e.egg ? 'That card goes to the Old Wyrm.' : h.vb('takes ') + 'a card for the Star.', [h.seat], function (v) { sync(v, B, ['purple', 'dk', 'seats']); }, 'card'); return true;
      case 'white': st(h.vb('takes ') + 'a Blank Skull for the Star.', [h.seat], function (v) { sync(v, B, ['white', 'seats']); }, 'card'); return true;
      case 'hit': st(e.key ? e.n + ' damage: a Key! The Doorkeeper stands at 20 again.' + (e.lost ? ' Too much: ' + e.lost + ' cards lost.' : '') : e.n + ' damage. The Doorkeeper is at ' + e.hp + '.', ['.sgk', '.skeys'], function (v) { sync(v, B, ['keys']); v.gk = ED.clone(v.gk); v.gk.hp = e.hp; if (e.key) v.gk.keys = v.gk.keys.slice(1); }, e.key ? 'star' : 'gem'); return true;
      case 'puzzle': st('Puzzle ' + e.level + ' is made: a Key!', e.cells.map(function (c) { return '[data-fc="' + c[0] + ':' + c[1] + '"]'; }).concat(['.skeys']), function (v) { sync(v, B, ['keys', 'puz']); }, 'star'); return true;
      case 'gk': var c = e.card; st('The Doorkeeper ' + (c.k === 's' ? (e.row == null ? 'finds no place for ' + h.cname(c) + '.' : 'lays ' + h.cname(c) + ' on the ' + h.rowName(B.rows[e.row]) + '.') : c.dk === 'idle' ? 'rests.' : c.dk === 'shuffle' ? 'mixes all hands.' : e.to == null ? 'wants to make a Gem, but cannot.' : 'makes a Gem.'), ['.sgk', '[data-cid="' + c.id + '"]'], full, 'low'); return true;
      case 'roll': st('The Doorkeeper strikes back: ' + ['every deck loses a card', 'two cards leave the rows', 'a River Prism is gone', 'a Gem is gone'][e.n - 1] + '.', ['.sgk'], full, 'low'); return true;
      case 'drift': if (e.id === 'clay' && e.from < 0) return true; st({ snow: 'Snowmaul: every deck loses its top card.', eye: 'Lone Eye: ' + (e.cards.length ? 'cards leave the rows.' : 'nothing lies on the other rows.'), pond: 'Pondshell: ' + (e.cards.length ? 'a River Prism is gone.' : 'no Prism left to take.'), clay: 'Claybound takes a Gem: ' + (e.from >= 0 && B.woke[e.from] ? N[B.woke[e.from].id].name + ' is open again.' : '') }[e.id], ['.cnt'], full, 'low'); return true;
      case 'task': st((e.seat === U.me ? 'You' : H.NAMES[e.seat]) + ' did a task: ' + taskText(e.task) + (e.key ? ' The ' + e.key + ' Key moves.' : ''), ['.skeys', '[data-seat="' + e.seat + '"]'], function (v) { sync(v, B, ['kstep', 'keys', 'seats', 'tpile']); }, 'star'); return true;
      case 'fkey': st('A Key! ' + KNAME[e.why] + '.', ['.skeys'], function (v) { sync(v, B, ['keys', 'keyfrom', 'stones']); }, 'star'); return true;
      case 'keybonus': st(ED.KEYBONUS[e.v] + '.', [h.seat], function (v) { sync(v, B, ['kb', 'bonus', 'river', 'seats', 'favors']); }, 'gem'); return true;
      case 'egg': st('The Egg opens! The Old Wyrm lies on the Last Light: the River cannot run dry any more.', ['[data-plaque="2"]'], full, 'star'); return true;
      case 'dry': st('The River pile is empty. The Old Wyrm keeps us safe.', ['.riverbed'], full, 'gem'); return true;
      case 'riverjob': return true;
      case 'closed': if (A.stage === 'B' && e.row === 0) return true; return false;
      case 'camp': if (e.id === 'kfree') { st('The Any card frees the ' + h.rowName(A.rows[e.row]) + '.', ['[data-plaque="' + e.row + '"]'], full, 'card'); return true; } return false;
      case 'wake2': return true;
    }
    return false;
  };

  // ------------------------------------------------------------ sheets
  function sheet(name, rows, html, now) { H.win('<h3>' + name + '</h3>' + rows.map(function (r) { return '<p>' + (r[0] ? '<b>' + r[0] + '</b> ' : '') + r[1] + '</p>'; }).join('') + (html || '') + (now ? '<p class="now"><b>Now:</b> ' + now + '</p>' : ''), 'sheet'); return true; }
  X.sheet = function (k) {
    if (k === 'draw' && U.G.story) return U.story.seat();
    var G = U.view || U.G, S = STAGES[G.stage || 'A'], li = function (a) { return '<ul class="slist">' + a.map(function (x) { return '<li class="' + (x[1] ? 'lit' : '') + '">' + (x[2] || H.starIcon(x[1])) + '<span>' + x[0] + '</span></li>'; }).join('') + '</ul>'; };
    if (k === 'own' && U.pend && U.pend.k === 'gemTo') { var gm = U.pend.opts.filter(function (m) { return typeof m.to === 'string'; })[0]; if (gm) { U.act(gm); return true; } }
    if (k === 'keys') {
      var how = G.stage === 'E' ? C4.map(function (c, i) { return ['The ' + c + ' Key: ' + G.kstep[c] + ' of 2 steps' + (G.seats[i] && G.seats[i].color === c ? ' (' + (i === U.me ? 'yours' : H.NAMES[i]) + ')' : ' (nobody’s: extra tasks move it)'), G.kstep[c] >= 2, ' ']; }) : G.stage === 'F' ? KSRC.map(function (s) { return [KNAME[s], G.keyfrom[s], ' ']; }) : null;
      return sheet('Keys: ' + G.keys + ' of 4', [['Goal:', S.win]].concat(G.plus ? [['At Dusk:', DUSK[G.stage]]] : []), how ? li(how) : '', { B: 'the Keys lie on the Sleepers of the top row.', C: 'puzzle level ' + Math.min(4, G.puz ? G.puz.level + 1 : 1) + ' is open.', D: G.gk ? 'the next Key needs ' + (G.gk.hp - G.gk.keys[0]) + ' more damage.' : '', E: '', F: 'every Key but the last brings a bonus.' }[G.stage]);
    }
    if (k === 'stars') return G.mode === 'practice' ? sheet('Practice', [['Goal:', MODES.practice.win]].concat(MODES.practice.lines.map(function (l) { return ['', l]; }))) : U.sheet.stars();
    if (k === 'bstage') return sheet('Stage card', [['', 'The Hollow Sleeper that woke last lies here with its curse.'], ['Its Gem:', 'one 4, or any two cards. The other recipes do not work here.'], ['The next one', 'pushes it to the Waking line, and its curse is on again.']], '', G.bStage ? ED.ETERNALS[G.bStage].name + '. ' + (G.bGem ? 'A Gem covers it.' : H.curseText(G.bStage)) : 'nobody lies here yet.');
    if (k === 'puzzle') return sheet('Puzzles, level ' + Math.min(4, G.puz.level + 1), [['', 'Lay these colours on the rows in this shape, not turned. A lower shape may lie on the top two or the bottom two rows.'], ['Any colour:', G.plus ? 'only number cards count, and both puzzles must lie there, the left one left.' : 'a Prism, Mazehorn and the Any card. A two-colour card is either colour.'], ['One is enough:', G.plus ? 'not at Dusk.' : 'then both of this level leave and the next two turn up.']], '<div class="pzbig">' + ED.faceUp(G).map(function (p) { return puzzleHTML(p, 'big'); }).join('') + '</div>');
    if (k === 'gk') return sheet('The Doorkeeper', [G.gk.hp != null ? ['Damage:', 'lay a number card on a skull of its colour. A Prism does none.'] : ['', 'It cannot be hurt here. It only lays its cards.'], ['Its turn:', 'after ' + (G.np === 2 ? 'four turns' : 'every round') + ' it turns up one card. A skull goes on the first row where it fits.'], ['Its other cards:', 'make a Gem for the first open Sleeper, or mix all hands.'], ['Danger:', 'when its deck is empty and it must play, we lose.']].concat(G.plus && G.gk.hp != null && G.keys < 4 ? [['The next Key', 'is ' + C4[G.keys] + '. Only that player can take it, best with exact damage.']] : []), '', G.gk.deck.length + ' cards left.' + (G.gk.hp != null ? ' Strength ' + G.gk.hp + ', next Key at ' + G.gk.keys[0] + '.' : ''));
    if (k === 'tasks') { var op = ED.tasksOpen(G); return sheet('Tasks', [['', G.plus ? 'The player BEFORE you does your number and extra tasks. You do those of ' + H.NAMES[(U.me + 1) % G.np] + '.' : 'Each task you finish moves your Key one step. Two steps bring it home.']], G.seats.map(function (T, s) { return '<p><b>' + (s === U.me ? 'You' : H.NAMES[s]) + '</b></p>' + (T.tasks.length ? '<ul class="slist">' + T.tasks.map(function (x) { var see = s === U.me || op || (G.plus && x.t === 'start'); return '<li>' + taskHTML(x, see) + '<span>' + (see ? taskText(x) : 'Hidden until the 2nd Star.') + '</span></li>'; }).join('') + '</ul>' : '<p>Nothing left to do.</p>'); }).join(''), G.tpile.length ? G.tpile.length + ' more in the task pile.' : ''); }
    if (k === 'bonus') return sheet('Star Bonus', [['', G.purple ? 'Each Star, and each crown card, brings one purple card of your choice.' : G.white ? 'Each Star, and each crown card, brings a Blank Skull. Lay it on a coloured skull: then a number of any colour may cover it.' : 'Each Star, and each crown card, brings one of these cards.']], '<div class="hrow">' + (G.purple || G.white || G.dk).map(function (c) { return H.cardHTML(c, 0, 0, 50, 70, { cls: 'seen', nocap: 1 }).replace('data-cid', 'data-z'); }).join('') + '</div>');
    if (k === 'rv') return sheet('Made from the River', [['', 'When five cards lie in the River you may make one of these, before the River is cleared. Each works once.'], ['Prisms', 'stand in for any card but a skull.'], ['Skulls', G.kprism ? 'may go into the River now.' : 'may go into the River once the Prism of a Key lies there.']], li(Object.keys(ED.RIVER).map(function (id) { return [ED.RIVER[id].name + (/^rv/.test(id) ? ': a Gem' : ''), G.usedr[id], RVL[id] ? five(RVL[id]) : ' ']; })));
    if (k === 'stones') return sheet('Four stones', [['', 'Wake a Sleeper at your own place and your stone lies here. The Doorkeeper stone stands for any colour.'], ['All four:', 'a Key.' + (G.np === 3 ? ' With three players you need the Doorkeeper stone.' : '')]], li(C4.map(function (c) { return [c.charAt(0).toUpperCase() + c.slice(1), G.stones[c], ' ']; })));
    if (k === 'own') { var o = G.seats[U.me].own; return sheet('Your own place', [['', (G.np === 2 ? 'Twice' : 'Once') + ' in the game you may wake a Sleeper here. Its curse then binds only you.'], ['Your Bright Sleeper:', ED.ETERNALS[G.seats[U.me].bright].name + '. ' + ED.ETERNALS[G.seats[U.me].bright].pow + '. Only you have this help.']], '', o.length ? o.map(function (w) { return ED.ETERNALS[w.id].name + (w.gem ? ', covered by a Gem' : ': ' + H.curseText(w.id)); }).join(' ') : 'empty.'); }
    if (k === 'draw') {
      var M = ED.legalMoves(U.G).filter(function (m) { return m.t === 'draw'; }), w = H.win('<h3>Draw with a stone</h3><p>Free, at any time. Each stone works once.</p><div class="askl">' + U.G.seats.map(function (T, s) { var ok = M.some(function (m) { return m.seat === s; }); return '<button class="btn" data-dr="' + s + '"' + (ok ? '' : ' disabled') + '>' + H.NAMES[s] + ': ' + T.draws + ' left, ' + T.hand.length + ' in hand</button>'; }).join('') + '</div>', 'sheet');
      w.addEventListener('click', function (e) { var b = e.target.closest('[data-dr]'); if (b && !b.disabled) { H.closeWin(); U.act({ t: 'draw', seat: +b.dataset.dr }); } }); return true;
    }
    return false;
  };

  // ------------------------------------------------------------ start and end of a chapter
  X.intro = function (force) {
    var G = U.G, id = (G.mode || '') + (G.story ? 'story' : G.solo ? 'solo' : '') + (G.stage || 'A') + (G.plus ? '+' : ''), S = G.mode === 'practice' ? MODES.practice : STAGES[G.stage || 'A']; if (!force && ls('ed2-intro-' + id)) return;
    ls('ed2-intro-' + id, '1');
    var w = H.win('<h3>' + X.title(G) + '</h3><p><b>Goal:</b> ' + S.win + '</p>' + S.lines.concat(G.plus ? [DUSK[G.stage || 'A']] : []).concat(G.story ? ['All six Gems must be made and given too.', 'Tap Stones to draw, give, store a card or grow.'].concat(G.stage === 'B' ? ['The Cat wakes last. It brings the 4th Key and no cards.'] : /[CDE]/.test(G.stage || '') ? ['The Cat keeps one Gem for you. It works once in chapters C to E.'] : []) : G.solo ? MODES.solo.lines : []).map(function (l) { return '<p>' + l + '</p>'; }).join('') + '<p>Tap any piece to read what it does.</p><button class="btn big" data-ok="1">Play</button>', 'small');
    w.querySelector('[data-ok]').addEventListener('click', H.closeWin);
  };
  X.end = function (G) {
    if (G.story) return U.story.end(G);
    var win = G.over === 'win', st = G.stage || 'A', next = 'ABCDEF'['ABCDEF'.indexOf(st) + 1], plain = !G.plus && !G.mode && !G.solo; if (win && plain) ls('ed2-won' + st, '1');
    var w = H.win(H.endPic(G) + '<h3>' + (win ? 'You won together' : 'The table goes dark') + '</h3><p>' + U.whyOver(G) + '</p>' + U.record(G) + '<p>' + X.title(G) + (G.stage ? '. Keys: ' + G.keys + ' of 4' : G.mode ? '. Awake: ' + G.woke.length + ' of 9' : '. Stars: ' + ED.nStars(G) + ' of 4') + '.</p>' + (win && st === 'F' ? '<p>New: the Doorkeeper’s own starting cards, purple 1 to 5. Choose them under “Chapter and level”.</p>' : '') + '<button class="btn big" data-again="1">Play again</button>' + (win && plain && next ? '<button class="btn big" data-next="' + next + '">Next: ' + STAGES[next].name + '</button>' : '') + (window.EDJ ? '<button class="btn big sec" data-ttl="1">Title screen</button>' : ''), 'small end');
    H.sfx(win ? 'star' : 'low');
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-again],[data-next],[data-ttl]'); if (!b) return; H.closeWin(); if (b.dataset.ttl) return EDJ.home(); if (b.dataset.next) { U.stageId = b.dataset.next; ls('ed2-stage', U.stageId); } U.newGame(U.players); U.stage.intro(); });
  };
  // the rules book (rules.js) makes two pages of each list
  X.BOOK = {
      B: [['Set-up', 'The top row has the four Hollow Sleepers, each with a Key, and four rules in a random order. The other rows depend on the level.'], ['Keep', 'Each card higher, all one colour. Purple stands in for the colour.'], ['Mist', 'All the same number, never the same colour side by side.'], ['Thorn', 'All one colour, neighbours at least 3 apart.'], ['Fair', 'Any order. While it lies open, everybody may play one or two cards a turn, on rows or into the River. What they set off comes after both.'], ['Keys', 'Wake a Hollow Sleeper for its Key. It goes to the Stage card. The one before moves to the Waking line, with its curse on again.'], ['Stage card Gem', 'One 4, or any two cards. It comes back for the next one.'], ['Stars', 'Five Stars, no crown Star. Each brings a purple card 1 to 9 of your choice. So does each crown card.']],
      C: [['Set-up', 'The top row is a Mirror row on all laps. Two piles of puzzles, level 1 on top.'], ['Mirror', 'The numbers read the same from both ends. The two cards in the middle may be equal. Never the same colour side by side.'], ['Puzzles', 'Make one of the two open shapes with cards on the rows, not turned. It counts when its last card lands, before a full row is cleared.'], ['Stand-ins', 'A Prism, Mazehorn and the Any card are any colour. A two-colour card is either.'], ['Keys', 'A puzzle brings a Key, both cards of its level leave, the next level turns up.'], ['Stars', 'As in the Ghost Quarter: a purple card.']],
      D: [['Set-up', 'The top row is an Up row with three Bright Sleepers. Red begins. The Doorkeeper has 14 cards, 16 with three players.'], ['Skulls', 'They go on a row like a number card, but never beside their own colour. No River, no Gems. They may be given away.'], ['Covering', 'Lay a number of the same colour, a Prism or the Any card on a skull, from left to right. The row’s rule still counts. Nothing goes to the right of an open skull but another skull.'], ['Damage', 'The number is the damage. Keys come at 5, 10, 15 and 20 damage. Then the strength is 20 again, the rest is lost.'], ['Full rows', 'A skull never wakes a Sleeper. Cover the last open skull to do that.'], ['Its turn', 'After every round, with two players after two rounds, it turns up a card: a skull on the first row where it fits, a Gem for the first open Sleeper, or all hands mixed.'], ['Bright Sleepers', 'They help until a Gem covers them: two cards a turn, two of one colour side by side, four cards in hand, or two equal numbers side by side.'], ['Stars', 'A Blank Skull. Lay it on any open skull, then any colour may cover it.'], ['Lose', 'also when its deck is empty, or you can play none of your cards.']],
      E: [['Set-up', 'The top row is an Up row with three Drift Sleepers. Their 8 cards are unknown. Red begins.'], ['Drift Sleepers', 'They act once when they wake: every deck loses a card, two cards leave the rows, a River Prism goes, or a Gem moves to Claybound.'], ['Quiet', 'No signal stones before the 1st Star. The 2nd opens all tasks. The 3rd, 4th and 5th, and every crown card, show all hands for a turn.'], ['Tasks', 'Three each: hold a 1 to 5 of your colour when the 3rd or 4th Star comes; play your number before the 3rd Star; and one more.'], ['Keys', 'Two done tasks bring your Key home. With two or three players you draw new tasks and also bring home the Keys nobody plays.']],
      F: [['Set-up', 'One Sleeper of each of the first three families in every row. You start with the 8 cards of your Bright Sleeper, and only you have its help.'], ['Key 1', 'Make all three Gems from the hand: any three, a triple, 1·5·9.'], ['Key 2', 'Five cards of 5 or 7 in the River.'], ['Key 3', 'All four stones. Wake a Sleeper at your own place to lay your stone; the Doorkeeper stone stands for any colour.'], ['Key 4', 'Four of five Stars: Gem on Sleeper 1-3, on 4-6, the 9th awake, two green 3 and three 8 in the River, and the Egg.'], ['River', 'When five cards lie there you may make one thing of them first.'], ['Key Bonus', 'The first three Keys each bring one: a Prism that stays in the River (then skulls may go in), all Favors, the Any card, or a River Prism.'], ['The Egg', 'Fill the bottom row four times. Its 7 cards and one Doorkeeper card go under your deck, the River can no longer lose the game, and four Drift Sleepers come with the Ghost rules.']]
    };
})();
