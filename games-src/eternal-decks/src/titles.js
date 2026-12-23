// Nine Sleepers: the Solo story (STAGES.md M3) and the titles, goals and the record of what was reached (M4). The rules are in engine.js, this file only shows them.
(function () {
  var U = window.EDUI, H = U.h, N = ED.ETERNALS, X = U.stage, ST = 'ABCDE', LV = { beginner: 'Beginner', standard: 'Standard', expert: 'Expert', pro: 'Pro', dusk: 'Dusk' };
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function save(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function tick(on) { return '<i class="tk' + (on ? ' on' : '') + '">' + (on ? H.svg('<path d="M3 10l5 5 9-10" fill="none" stroke="currentColor" stroke-width="3"/>') : '') + '</i>'; }

  // ------------------------------------------------------------ the record (M4)
  function book() { var b = load('ed2-sheet') || {}; ['goals', 'decks', 'gems', 'many', 'hand', 'stages', 'titles'].forEach(function (k) { b[k] = b[k] || {}; }); return b; }
  // after a game: tick what is new and say it in the end window
  U.record = function (G) {
    if (G.mode || G.story || G.booked || !G.tally) return ''; G.booked = 1;
    var b = book(), T = G.tally, neu = [], add = function (k, id, say) { if (b[k][id]) return; b[k][id] = G.np; if (say) neu.push(say); }, me = T.decks[0] || [], S = G.seats[0];
    if (G.over === 'win') {
      ED.goalsWon(G).forEach(function (k) { add('goals', k, 'Goal: ' + ED.GOALS[k].name); });
      add('stages', (G.stage || 'A') + ':' + (G.plus ? 'dusk' : G.level), (X.STAGES[G.stage || 'A']).name + ', ' + (G.plus ? 'Dusk' : LV[G.level]));
      if (S.title) add('titles', S.title, 'Won as ' + ED.TITLES[S.title].name);
    }
    me.forEach(function (id) { add('decks', id); }); (T.gems[0] || []).forEach(function (r) { add('gems', r); });
    for (var n = 3; n <= Math.min(5, me.length); n++) add('many', n, n + ' decks in one game'); for (n = 4; n <= Math.min(9, T.hand[0] || 0); n++) add('hand', n);
    save('ed2-sheet', b); return neu.length ? '<p class="now"><b>New in your record:</b> ' + neu.join('. ') + '.</p>' : '';
  };
  U.recordWin = function () {
    var b = book(), G = ED.GOALS, cnt = function (o) { return Object.keys(o).length; }, seg = function (t, a) { return '<p><b>' + t + '</b></p><div class="tks">' + a.map(function (x) { return '<span>' + tick(x[1]) + x[0] + '</span>'; }).join('') + '</div>'; };
    var h = '<h3>My record</h3><p>Goals reached: ' + cnt(b.goals) + ' of ' + cnt(G) + '. Win a chapter in this way to tick one.</p>' + 'ABCDE'.split('').map(function (s) { return '<p><b>' + X.STAGES[s].name + '</b></p><ul class="slist">' + Object.keys(G).filter(function (k) { return G[k].st === s; }).map(function (k) { return '<li class="' + (b.goals[k] ? 'lit' : '') + '">' + tick(b.goals[k]) + '<span><b>' + G[k].name + '.</b> ' + G[k].how + (b.goals[k] ? ' (' + b.goals[k] + ' players)' : '') + '</span></li>'; }).join('') + '</ul>'; }).join('');
    h += '<p><b>Chapters won</b></p>' + 'ABCDEF'.split('').map(function (s) { return '<div class="tks"><b>' + s + '</b>' + (s === 'F' ? ['beginner'] : Object.keys(LV)).map(function (l) { return '<span>' + tick(b.stages[s + ':' + l]) + (s === 'F' ? 'Won' : LV[l]) + '</span>'; }).join('') + '</div>'; }).join('');
    h += seg('Won with a title', Object.keys(ED.TITLES).map(function (k) { return [ED.TITLES[k].name, b.titles[k]]; })) + seg('Decks I won', [].concat.apply([], ED.FAMILIES).map(function (id) { return [N[id].name, b.decks[id]]; })) + seg('Gems I made', Object.keys(ED.RECIPES).map(function (r) { return [H.REC_LABEL[r], b.gems[r]]; })) + seg('Decks in one game', [3, 4, 5].map(function (n) { return [n, b.many[n]]; })) + seg('Most cards in my hand', [4, 5, 6, 7, 8, 9].map(function (n) { return [n, b.hand[n]]; }));
    H.win(h, 'sheet');
  };
  U.titlesWin = function (back) {   // pick a title for me and a goal for all
    var st = U.stageId || 'A', T = ED.TITLES, G = ED.GOALS, row = function (k, on, name, how) { return '<button type="button" class="btn tt" data-' + k + ' aria-pressed="' + on + '"><b>' + name + '</b><span>' + how + '</span></button>'; };
    var list = function (kind) { return Object.keys(T).filter(function (k) { return T[k].kind === kind; }).map(function (k) { return row('tt="' + k + '"', U.titleId === k, T[k].name, T[k].how); }).join(''); }, gs = Object.keys(G).filter(function (k) { return G[k].o && G[k].st === st; });
    var w = H.win('<h3>Title and goal</h3>' + row('tt=""', !U.titleId, 'No title', 'Play by the normal rules.') + '<p><b>Gifts</b> make it easier for you.</p>' + list('gift') + '<p><b>Limits</b> make it harder for you.</p>' + list('limit') +
      (gs.length && !U.plus ? '<p><b>A goal for all</b> in ' + X.STAGES[st].name + '</p>' + row('gl=""', !gs.some(function (k) { return k === U.goalId; }), 'No extra goal', 'The other goals tick themselves: see My record.') + gs.map(function (k) { return row('gl="' + k + '"', U.goalId === k, G[k].name, G[k].how); }).join('') : '') + '<button type="button" class="btn big" data-ok="1">Done</button>', 'small setup');
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset, y = w.querySelector('.win').scrollTop;
      if (d.tt != null) { U.titleId = d.tt; save('ed2-title', d.tt); } else if (d.gl != null) { U.goalId = d.gl; save('ed2-goal', d.gl); } else if (d.ok) { H.closeWin(); return back && back(); } else return;
      U.titlesWin(back); document.querySelector('.win.setup').scrollTop = y;
    });
  };
  U.titleId = load('ed2-title') || ''; U.goalId = load('ed2-goal') || '';

  // ------------------------------------------------------------ the Solo story (M3)
  var SEAT = ['Clay One', 'Clay Two', 'Clay Three'], Y = U.story = { SEAT: SEAT };
  Y.load = function () { var y = load('ed2-story'); return y && y.v === 1 ? y : null; };
  function cname(c) { return H.cname(c); }
  function fromHand(id) { return cname(U.G.seats[U.me].hand.filter(function (c) { return c.id === id; })[0]); }
  // one move of the story in words, for its button
  Y.say = function (m) {
    var G = U.G;
    if (m.t === 'store') return 'Store ' + fromHand(m.card) + (m.seat === U.me ? '' : ' under ' + SEAT[m.seat]);
    if (m.t === 'extra') return (m.from === 'cat' ? 'The Cat’s Gem' : 'The stored Gem') + ' for ' + N[G.woke[m.to].id].name;
    if (m.a === 'draw') return 'Draw ' + [m.own && m.own + ' from this deck', m.drift && m.drift + ' Drift'].filter(Boolean).join(' and ');
    if (m.a === 'give') return 'Give ' + m.cards.map(fromHand).join(', ') + ' to ' + SEAT[m.to];
    if (m.a === 'free') return 'The next card passes all curses';
    if (m.a === 'river') return 'Take ' + cname(G.river.filter(function (c) { return c.id === m.take; })[0]) + ' from the River';
    if (m.a === 'pass') return 'Hand a stone to ' + SEAT[m.to] + ' (both stones)';
    if (m.a === 'fill') return 'Draw back to 4 cards in this chapter (both stones)';
    if (m.a === 'last') { var R = G.rows[m.row], x = R.cards[R.cards.length - 1].card; return 'Take ' + (x.k === 'ab' ? 'Mazehorn' : cname(x)) + ' off the ' + H.ruleName(R); }
    return 'Play ' + fromHand(m.card) + ' face down on the ' + H.ruleName(G.rows[m.row]) + (m.wake ? ', wake ' + N[m.wake].name : '') + (m.bonusRow != null ? ', Any card on the ' + H.ruleName(G.rows[m.bonusRow]) : '') + ' (both stones)';
  };
  function growList(y, s) {
    var g = ED.GROW[s]; return '<div class="askl">' + Object.keys(g).map(function (k) {
      var w = ED.growWhy(y, s, k), price = g[k].g ? 'opens with a card stored in chapter A or B' : g[k].c + (g[k].c === 1 ? ' point' : ' points');
      return w === 'have' ? '<p class="have">' + tick(1) + ' ' + g[k].how + '</p>' : '<button class="btn" data-grow="' + s + ':' + k + '"' + (w ? ' disabled' : '') + '>' + g[k].how + (g[k].x ? ', both stones' : '') + ': ' + (w === 'need' ? 'after “' + g[g[k].need].how.toLowerCase() + '”' : g[k].g && !w ? 'open it now' : price) + '</button>';
    }).join('') + '</div>';
  }
  // the stones button: everything the seat on turn can do besides playing a card
  Y.seat = function () {
    var G = U.G, y = G.story, S = G.seats[U.me], my = H.myTurn() && !G.half && !(G.asks && G.asks.length), M = my ? ED.legalMoves(G) : [], st = M.filter(function (m) { return m.t === 'st' || m.stones; }), act = M.filter(function (m) { return m.t === 'store' || m.t === 'extra'; });
    var btn = function (m) { return '<button class="btn" data-mv="' + M.indexOf(m) + '">' + Y.say(m) + '</button>'; };
    var w = H.win('<h3>' + SEAT[U.me] + '</h3><p><b>Stones: ' + S.st + '.</b> Use one before you play a card. Each works once in a chapter.</p><div class="askl">' + (st.length ? st.map(btn).join('') : '<p>Nothing to use now.</p>') + '</div><p><b>In place of a card:</b> store a number or a Prism, once in a chapter. All cards under a seat show the same number.</p><div class="askl">' + (act.length ? act.map(btn).join('') : '<p>' + (S.put ? 'Stored in this chapter.' : 'Nothing to store now.') + '</p>') + '</div>' +
      '<button class="btn big" data-gopen="1">Grow: ' + y.pts + (y.pts === 1 ? ' point' : ' points') + '</button>', 'sheet low');
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-mv],[data-gopen]'); if (!b) return;
      if (b.dataset.mv) { H.closeWin(); return U.act(M[+b.dataset.mv]); }
      Y.growWin();
    });
    return true;
  };
  Y.growWin = function () {   // at any time in a chapter
    var G = U.G, y = G.story, w = H.win('<h3>' + SEAT[U.me] + ' grows</h3><p>Growth points: ' + y.pts + '. Every Star brings one.</p>' + growList(y, U.me), 'sheet low');
    w.addEventListener('click', function (e) { var b = e.target.closest('[data-grow]'); if (!b || b.disabled) return; var q = b.dataset.grow.split(':'); ED.grow(y, +q[0], q[1], G); U.saveGame(); H.sfx('star'); U.render(); Y.growWin(); });
  };
  function table(y) {
    var q = ED.storyScore(y), z = function (n) { return n == null ? '' : n; };
    return '<table class="ysheet"><tr><th>Chapter</th><th>Stars</th><th>Favors</th><th>Prisms</th><th>Lost</th><th>Points</th></tr>' + ST.split('').map(function (s, i) { var r = y.score[s] || {}; return '<tr class="' + (i === y.at ? 'on' : '') + '"><td>' + X.STAGES[s].name + '</td><td>' + z(r.stars) + '</td><td>' + z(r.favors) + '</td><td>' + z(r.prisms) + '</td><td>' + (i === y.at && y.lost ? '-1' : r.lost ? '-' + r.lost : '') + '</td><td><b>' + z(q.chapters[s]) + '</b></td></tr>'; }).join('') +
      SEAT.map(function (n, s) { return '<tr><td>' + n + '</td><td colspan="4">' + (y.store[s].length ? y.store[s].map(function (c) { return c.k === 'p' ? 'Prism' : c.n; }).join(', ') + ' stored' : 'no card stored') + '</td><td><b>' + q.store[s] + '</b></td></tr>'; }).join('') + '<tr><td>Growth left</td><td colspan="4">' + y.pts + ' points' + (y.at < 5 ? ', counted at the end' : '') + '</td><td><b>' + q.pts + '</b></td></tr><tr class="sum"><td colspan="5">Together, 60 of 100 is a success</td><td><b>' + q.total + '</b></td></tr></table>';
  }
  function verdict(t) { return t >= 90 ? 'A legend of the table.' : t >= 80 ? 'Masterly.' : t >= 70 ? 'Very well done.' : t >= 60 ? 'The story ends well.' : 'The story ends in the dark. Try once more.'; }
  Y.win = function (say) {   // the sheet of 100 between two chapters
    var y = Y.load(), done = y && y.at >= 5, st = y && ST[y.at], leave = {}, h;
    if (!y) h = '<h3>Solo story</h3><p>You lead three Clay seats through the chapters A to E. They grow from chapter to chapter.</p><p>In every chapter all six Gems must be made and given, besides the Keys or Stars.</p><p>Each Star is a growth point. Stored cards, Favors and Prisms left over score. 60 of 100 is a success.</p><p>A lost chapter may be tried once more.</p><p><b>Level</b></p><span class="edj-seg">' + Object.keys(LV).slice(0, 4).map(function (l) { return '<button type="button" data-lvl="' + l + '" aria-pressed="' + (l === 'beginner') + '">' + LV[l] + '</button>'; }).join('') + '</span><button class="btn big" data-new="1">Begin the story</button>';
    else {
      h = '<h3>Solo story</h3>' + (say || '') + table(y) + (done ? '<p class="now"><b>' + ED.storyScore(y).total + ' of 100.</b> ' + verdict(ED.storyScore(y).total) + '</p><button class="btn big" data-new="1">Begin a new story</button>' : '');
      if (!done) {
        if (y.grown[2].indexOf('pick') >= 0) h += '<p><b>Which Sleeper stays home?</b></p>' + ED.SETUP[st][y.level].split(' ').map(function (s) { return +s.slice(-1); }).filter(function (f) { return f !== 1; }).map(function (f) { return '<div class="tks">' + ED.FAMILIES[f].map(function (id) { return '<button class="btn" data-leave="' + f + ':' + id + '" aria-pressed="false">' + N[id].name + '</button>'; }).join('') + '</div>'; }).join('');
        h += '<button class="btn big" data-play="1">' + (y.lost ? 'Try again: ' : 'Play: ') + X.STAGES[st].name + '</button>';
        if (y.pts || y.tok.some(Boolean)) h += '<p><b>Grow now or later.</b> Growth points: ' + y.pts + '.</p>' + SEAT.map(function (n, s) { return '<p><b>' + n + '</b></p>' + growList(y, s); }).join('');
      }
    }
    var w = H.win(h, 'sheet story'), lv = 'beginner';
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return; var d = b.dataset;
      if (d.lvl) { lv = d.lvl; w.querySelectorAll('[data-lvl]').forEach(function (q) { q.setAttribute('aria-pressed', q === b); }); }
      if (d.leave) { var f = d.leave.split(':'); leave[f[0]] = leave[f[0]] === f[1] ? null : f[1]; w.querySelectorAll('[data-leave^="' + f[0] + ':"]').forEach(function (q) { q.setAttribute('aria-pressed', q.dataset.leave.slice(2) === leave[f[0]]); }); }
      if (d.grow) { var q = d.grow.split(':'); ED.grow(y, +q[0], q[1]); save('ed2-story', y); H.sfx('star'); var top = w.querySelector('.win').scrollTop; Y.win(say); document.querySelector('.win.story').scrollTop = top; }
      if (d.new) { save('ed2-story', ED.newStory(y ? y.level : lv)); Y.play(); }
      if (d.play) Y.play(leave);
    });
  };
  Y.play = function (leave) {
    var y = Y.load(); H.closeWin(); if (window.EDJ) EDJ.hideTitle(); var any = leave && Object.keys(leave).some(function (k) { return leave[k]; });
    U.set(ED.newGame({ mode: 'story', story: y, level: y.level, stage: ST[y.at], leave: any ? leave : undefined, seed: Date.now() % 100000 + 1 })); U.saveGame(); X.intro();
  };
  Y.end = function (G) {
    if (!G.told) { G.told = 1; save('ed2-story', ED.storyEnd(G)); }
    H.sfx(G.over === 'win' ? 'star' : 'low'); var y = Y.load();
    Y.win('<p><b>' + (G.over === 'win' ? X.STAGES[G.stage || 'A'].name + ' is won.' : 'The table goes dark.') + '</b> ' + U.whyOver(G) + (G.over === 'win' ? '' : y.lost ? ' Try it once more: that costs one point.' : ' That was the second time: no points here, the story goes on.') + '</p>');
    document.querySelector('.win.story').classList.add('end');
  };
})();
