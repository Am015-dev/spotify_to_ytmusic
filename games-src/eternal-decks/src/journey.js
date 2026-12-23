// Nine Sleepers: title screen and the Journey (shell GXC, campaign.json). The first game is in first.js.
(function () {
  var U = window.EDUI, D = document; if (!U || !window.ED) return;
  var Q = new URLSearchParams(location.search), SCN = !!Q.get('scn');
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  var EDJ = window.EDJ = { mode: null };
  var uid = 0, N = function (n, c, c2) { return { id: 'L' + (uid++), k: 'n', n: n, c: c2 ? [c, c2] : [c] }; };

  // ------------------------------------------------------------ journey
  var CA = window.CAMPAIGN;
  function chapterSeed() { return (Date.now() % 100000) + 1; }
  if (window.GXC && CA) GXC.init({
    game: 'eternal-decks', data: CA,
    startChapter: function (def) {
      var s = def.setup || {}; EDJ.mode = 'journey'; U.nosave = true; U.noAI = false; hideTitle();
      var g = ED.newGame({ seed: chapterSeed(), players: s.players || 2, prisms: s.prisms, favors: s.favors, level: s.level, gentle: s.gentle });
      U.set(g); if (g.cur !== 0) U.runAI();
    },
    isWon: function (g) { return g.over === 'win'; },
    metrics: function (g) { return { won: g.over === 'win', stars: ED.nStars(g), turns: g.turn + 1, prisms: g.bonus.length }; },
    onExit: function () { EDJ.mode = null; U.nosave = false; showTitle(); },
    scores: function (g) { return [ED.nStars(g)]; }, seats: function (g) { return g.seats.map(function (s, i) { return { name: i ? 'Teammate ' + i : 'You', me: !i }; }); }
  });
  // the kit's map score button opens a Rewards sheet that throws in shell/gx-campaign.js (rewards(): 'o' undefined); show the list here instead
  D.addEventListener('click', function (e) {
    var sc = e.target.closest && e.target.closest('.gxc-score'); if (!sc || !window.GXC) return;
    e.stopPropagation(); e.preventDefault();
    var u = GXC.unlocked(), w = D.createElement('div'); w.className = 'win-bg edj-rw';
    w.innerHTML = '<div class="win small" role="dialog"><h3>Rewards</h3>' + (u.length ? '<ul>' + u.map(function (x) { return '<li>' + x.text + '</li>'; }).join('') + '</ul><p>Tables and card backs are chosen on the title screen.</p>' : '<p>Win chapters to unlock titles, table felts and card backs.</p>') + '<button type="button" class="edj-b sec small" data-x>Close</button></div>';
    w.style.zIndex = 80; D.body.appendChild(w); w.addEventListener('click', function (ev) { if (ev.target === w || ev.target.closest('[data-x]')) w.remove(); });
  }, true);
  EDJ.onEnd = function (g) {   // ui.js endWin: the first game has its own end; journey games report to the campaign kit
    if (U.first.stage) return U.first.end(g);
    if (EDJ.mode === 'journey' && window.GXC && GXC.active()) { var r = GXC.finish(g); EDJ.mode = null; U.nosave = false; if (r && r.then) r.then(function () { }); return true; }
    return false;
  };

  // ------------------------------------------------------------ title screen and rewards
  var REWARD = { table: { felt: 'Felt', moss: 'Moss', ember: 'Ember', dusk: 'Dusk' }, cardback: { plain: 'Plain', tide: 'Tide', night: 'Night', gold: 'Gold' } };
  function owned(type) { var out = [type === 'table' ? 'felt' : 'plain']; if (window.GXC && CA) GXC.unlocked().forEach(function (u) { if (u.type === type && out.indexOf(u.id) < 0) out.push(u.id); }); return out; }
  function skin() { D.body.dataset.felt = ls.get('ed2-felt') || 'felt'; D.body.dataset.back = ls.get('ed2-back') || 'plain'; }
  var TT;
  function seg(name, opts, cur) { return '<span class="edj-seg" role="group" aria-label="' + name + '">' + opts.map(function (o) { return '<button type="button" data-' + name + '="' + o[0] + '" aria-pressed="' + (String(o[0]) === String(cur)) + '">' + o[1] + '</button>'; }).join('') + '</span>'; }
  function showTitle() {
    if (SCN) return; skin(); U.noAI = true;
    if (!TT) { TT = D.createElement('div'); TT.className = 'edj'; D.body.appendChild(TT); TT.addEventListener('click', onTitle); }
    var learned = ls.get('ed2-learned') === '1', g = U.G, cont = g && !g.over && g.turn > 0 && !EDJ.mode;
    var tables = owned('table'), backs = owned('cardback');
    var fs = U.first.saved();
    var first = '<button type="button" class="edj-b ' + (learned ? 'sec' : 'pri') + '" data-go="first">First game<small>' + (fs ? 'Go on at stage ' + fs + ' of 4' : 'The whole game, explained as you play') + '</small></button>';
    var quick = '<button type="button" class="edj-b ' + (learned ? 'pri' : 'sec') + '" data-go="quick">Play<small>' + chosen() + '</small></button>';
    var jour = '<button type="button" class="edj-b sec" data-go="journey">Journey<small>9 nights, each harder, with rewards</small></button>';
    TT.innerHTML = '<div class="edj-in"><div class="edj-hero"><div class="edj-fan" aria-hidden="true">' + [N(4, 'blue'), N(7, 'red'), N(9, 'yellow')].map(function (c) { return U.cardHTML(c, 0, 0, 84, 116, { cls: 'fan' }).replace('data-cid', 'data-z'); }).join('') + '</div>' +
      '<h1>Nine Sleepers</h1><p class="edj-tag">Together, win 4 stars before anyone is stuck without a move.</p></div><div class="edj-go">' +
      (learned ? quick + jour + first : first + quick + jour) +
      '<div class="edj-row"><button type="button" class="edj-b sec small wide" data-go="setup">Chapter and level</button><button type="button" class="edj-b sec small wide" data-go="record">My record</button></div>' +
      (cont ? '<div class="edj-row"><button type="button" class="edj-b sec small wide" data-go="continue">Continue the game in progress</button></div>' : '') +
      (tables.length > 1 ? '<div class="edj-row"><span>Table</span>' + seg('felt', tables.map(function (k) { return [k, REWARD.table[k] || k]; }), D.body.dataset.felt) + '</div>' : '') +
      (backs.length > 1 ? '<div class="edj-row"><span>Card back</span>' + seg('back', backs.map(function (k) { return [k, REWARD.cardback[k] || k]; }), D.body.dataset.back) + '</div>' : '') +
      '</div></div>';
    TT.style.display = 'grid'; EDJ.title = true; D.body.classList.add('edj-on');
  }
  function quick() { if (U.mode === 'story') return U.story.win(); hideTitle(); U.newGame(U.players); if (U.G.stage || U.G.mode || U.G.plus || U.G.solo) U.stage.intro(); if (U.G.cur !== 0) U.runAI(); }
  function chosen() {   // what Play starts
    var st = U.stageId || 'A', n = U.mode === 'solo' ? 'solo' : (U.players || 2) + ' players'; if (U.mode === 'story') { var y = U.story.load(); return 'Solo story' + (y && y.at < 5 ? ', ' + U.stage.STAGES['ABCDE'[y.at]].name : ''); } if (U.mode === 'practice') return 'Practice, ' + n;
    return U.stage.STAGES[st].name + (U.plus && st !== 'F' ? ' at Dusk' : '') + ', ' + n + (st === 'F' || U.plus ? '' : ', ' + { beginner: 'Beginner', standard: 'Standard', expert: 'Expert', pro: 'Pro' }[U.level]) + (U.gentle && (st === 'F' || !U.plus && /[AB]/.test(st)) ? ', gentle rows' : '');
  }
  function setup() {   // chapter (A to F, easier first), players, level, Dusk version, mode
    var X = U.stage, st = U.stageId || 'A', md = U.mode || '', prac = md === 'practice', solo = md === 'solo', lvOff = prac || st === 'F' || U.plus, h = '<h3>Chapter and level</h3>';
    h += '<p>How</p>' + seg('md', [['', 'Together'], ['solo', 'Solo'], ['story', 'Story'], ['practice', 'Practice']], md) + (prac ? '<p class="edj-how">' + X.MODES.practice.win + ' ' + X.MODES.practice.lines.join(' ') + '</p>' : solo ? '<p class="edj-how">' + X.MODES.solo.lines[0] + ' ' + X.MODES.solo.lines[2] + '</p>' : '');
    if (md === 'story') return storySetup(h);
    if (!prac) h += '<p>Chapter, easier first</p><div class="edj-ch">' + Object.keys(X.STAGES).map(function (k) { return '<button type="button" class="btn" data-st="' + k + '" aria-pressed="' + (k === st) + '"><b>' + k + '</b><span>' + X.STAGES[k].name + (ls.get('ed2-won' + k) ? ' ✓' : '') + '</span></button>'; }).join('') + '</div><p class="edj-how">' + X.STAGES[st].win + '</p>';
    if (!solo) h += '<p>Players</p>' + seg('np', [[2, '2'], [3, '3'], [4, '4']], U.players || 2);
    if (!prac && st === 'F') h += '<p>My Bright Sleeper</p><div class="edj-ch">' + ED.FAMILIES[3].map(function (id, i) { return '<button type="button" class="btn" data-br="' + i + '" aria-pressed="' + (i === U.bright) + '"><span>' + ED.ETERNALS[id].name + '</span></button>'; }).join('') + '</div><p class="edj-how">' + ED.ETERNALS[ED.FAMILIES[3][U.bright]].pow.replace('Everyone draws', 'You draw') + '. The teammates take one that goes well with it.</p>';
    if (!prac && st !== 'F') h += '<p>Version</p>' + seg('plus', [['0', 'Normal'], ['1', 'Dusk']], U.plus ? 1 : 0) + (U.plus ? '<p class="edj-how">' + X.DUSK[st] + '</p>' : '');
    if (!lvOff) h += '<p>Level</p>' + seg('lv', [['beginner', 'Beginner'], ['standard', 'Standard'], ['expert', 'Expert'], ['pro', 'Pro']], U.level) +
      '<p class="edj-how">' + { beginner: 'The rows below keep their rule.', standard: 'The bottom row changes its rule each time a Sleeper wakes there.', expert: 'The middle and the bottom row change their rules.', pro: 'As Expert, and purple 1, 5 and 9 replace the River Prisms.' }[U.level].replace(st === 'C' && U.level === 'standard' ? 'The bottom row changes its rule' : '~', 'The middle and bottom rows change their rules').replace(st === 'C' && U.level === 'beginner' ? 'The rows below keep their rule.' : '~', 'Only the bottom row changes its rule.') + '</p>';
    if (!prac && !U.plus && /[AB]/.test(st) || st === 'F' && !prac) h += '<p>Rows</p>' + seg('gentle', [['0', 'Full length'], ['1', 'Gentle: 1 shorter']], U.gentle ? 1 : 0) + (st === 'F' ? '<p class="edj-how">The hardest chapter of the box. Gentle rows are our own help: they make it fair for a first win.</p>' : '');
    if (!md) h += '<p>Title and goal</p><button type="button" class="btn" data-titles="1">' + (U.titleId ? ED.TITLES[U.titleId].name : 'No title') + (U.goalId && !U.plus && ED.GOALS[U.goalId].st === st ? ', ' + ED.GOALS[U.goalId].name : '') + ': change</button>' + (U.titleId ? '<p class="edj-how">' + ED.TITLES[U.titleId].how + '</p>' : '');
    if (ls.get('ed2-wonF') && !prac && st !== 'F') h += '<p>My starting cards</p>' + seg('dk', [['0', 'My colour'], ['1', 'Doorkeeper’s purple']], U.dkdeck ? 1 : 0);
    var w = U.h.win(h + '<button type="button" class="btn big" data-go="quick">Play</button>', 'small setup');
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset, y = w.querySelector('.win').scrollTop;
      if (d.titles) return U.titlesWin(setup);
      if (d.np) { U.players = +d.np; ls.set('ed2-np', U.players); } else if (d.lv) { U.level = d.lv; ls.set('ed2-level', d.lv); } else if (d.gentle) { U.gentle = d.gentle === '1'; ls.set('ed2-gentle', d.gentle); }
      else if (d.st) { U.stageId = d.st; ls.set('ed2-stage', d.st); } else if (d.md != null) { U.mode = d.md; ls.set('ed2-mode', d.md); } else if (d.plus) { U.plus = d.plus === '1'; ls.set('ed2-plus', d.plus); } else if (d.br) { U.bright = +d.br; ls.set('ed2-bright', d.br); } else if (d.dk) { U.dkdeck = d.dk === '1'; ls.set('ed2-dkdeck', d.dk); }
      else if (d.go) { U.closeWin(); return quick(); } else return;
      showTitle(); setup(); D.querySelector('.win.setup').scrollTop = y;
    });
  }
  function storySetup(h) {
    var w = U.h.win(h + '<p class="edj-how">Three Clay seats, chapters A to E in a row. They grow, and a sheet of 100 points tells how well it went.</p><button type="button" class="btn big" data-go="story">' + (U.story.load() ? 'Go on with the story' : 'Open the story') + '</button>', 'small setup');
    w.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.md != null) { U.mode = b.dataset.md; ls.set('ed2-mode', U.mode); showTitle(); setup(); } else if (b.dataset.go) U.story.win(); });
  }
  function hideTitle() { if (TT) TT.style.display = 'none'; EDJ.title = false; U.noAI = false; D.body.classList.remove('edj-on'); }
  function onTitle(e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.felt) { ls.set('ed2-felt', d.felt); return showTitle(); }
    if (d.back) { ls.set('ed2-back', d.back); return showTitle(); }
    if (d.go === 'first') { hideTitle(); return U.first.open(); }
    if (d.go === 'setup') return setup();
    if (d.go === 'record') return U.recordWin();
    if (d.go === 'quick') return quick();
    if (d.go === 'journey') { hideTitle(); U.noAI = true; return GXC.open(); }
    if (d.go === 'continue') { hideTitle(); if (U.G.cur !== 0) U.runAI(); }
  }
  EDJ.home = function () { var fg = U.first.stage || U.first.practise; U.first.close(); if (fg) { var old = null; try { old = JSON.parse(ls.get('ed2-game')); } catch (e) { } U.set(old && old.v === 2 && !old.over && old.seats ? old : ED.newGame(U.opts())); } if (window.GXC && GXC.active()) { EDJ.mode = null; U.nosave = false; } showTitle(); };
  EDJ.hideTitle = hideTitle;
  skin();
  if (!SCN) { U.noAI = true; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', showTitle); else setTimeout(showTitle, 0); }
})();
