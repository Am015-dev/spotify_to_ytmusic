// Nine Sleepers: title screen and the Journey (shell GXC, campaign.json). The first game is in first.js.
(function () {
  var U = window.EDUI, D = document; if (!U || !window.ED) return;
  var Q = new URLSearchParams(location.search), SCN = !!Q.get('scn');
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  var EDJ = window.EDJ = { mode: null };

  // ------------------------------------------------------------ journey: a painted house by night (journey-map.js), acted scenes (journey-story.json), levels (journey-levels.js)
  var CA = window.CAMPAIGN, ART = 'media/jr-', NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
  function chapterSeed() { return (Date.now() % 100000) + 1; }
  // who sits beside me at this stop; the names come back when the Journey is left
  var NAMES = U.h.NAMES, OWN = NAMES.slice(), CREW = { wren: 'Wren', bones: 'Bones', ash: 'Ashwing' };
  function crew(def) { return ((def && def.crew) || ['wren', 'bones', 'ash']).slice(0, (def.setup.mode === 'solo' ? 3 : def.setup.players || 2) - 1); }
  function names(def) { var c = def ? crew(def) : []; for (var i = 1; i < 4; i++) NAMES[i] = CREW[c[i - 1]] || OWN[i]; }
  function leave() { EDJ.mode = null; U.nosave = false; names(null); }
  function beaten(cast) { var p = GXC.progress().ch; return CA.chapters.some(function (c) { return c.opponent.cast === cast && p[c.id] && p[c.id].beaten; }); }
  var AR = 212 / 314, MOODS = { dark: { happy: 'nap' } };
  // tide2: the Ebb a second time (stop 9), cross again although stop 4 is won
  function fig(who, mood) { who = who.replace(/2$/, ''); return { src: ART + 'f-' + who + '-' + ((MOODS[who] || {})[mood] || mood) + '.webp', ar: AR }; }
  function add(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function startLine(d) {   // everything that differs from the box, in words
    var s = d.setup, o = [], pr = s.prisms == null ? 3 : s.prisms, fv = s.favors == null ? 3 : s.favors;
    if (s.gentle) o.push('Gentle: every row is one space shorter.');
    if (s.mode !== 'practice' && !s.plus && pr !== 3) o.push('The River holds ' + NUM[pr] + ' Prism' + (pr === 1 ? '' : 's') + ', not three.');
    if (s.mode !== 'practice' && fv !== 3) o.push('We have ' + NUM[fv] + ' Favor' + (fv === 1 ? '' : 's') + ', not three.');
    return o.join(' ');
  }
  function whoLine(d) {
    var s = d.setup, lv = { standard: 'Standard', expert: 'Expert', pro: 'Pro' }[s.level];
    return (s.mode === 'solo' ? 'Solo: you play all three hands' : 'At the table: ' + add(['You'].concat(crew(d).map(function (c) { return CREW[c]; })))) + '. ' + (s.mode === 'practice' ? 'Practice' : U.stage.STAGES[s.stage || 'A'].name + (s.plus ? ' at Dusk' : '')) + (lv ? ', ' + lv : '') + '.';
  }
  // Old saves (nine nights): what was won stays won; new stops before the furthest old one count as done, so nobody is sent back.
  function migrate() {
    try {
      var k = 'gns-campaign-eternal-decks', s = JSON.parse(ls.get(k) || 'null'), far = -1; if (!s || !s.ch || s.jr) return;
      CA.chapters.forEach(function (c, i) { if (s.ch[c.id] && s.ch[c.id].beaten) far = i; });
      for (var i = 0; i < far; i++) { var id = CA.chapters[i].id; if (!(s.ch[id] && s.ch[id].beaten)) s.ch[id] = Object.assign({ tries: 0, losses: 0 }, s.ch[id], { beaten: true, stars: 1 }); }
      s.jr = 1; ls.set(k, JSON.stringify(s));
    } catch (e) { }
  }
  if (window.GXC && CA) {
    migrate();
    var FIG = {}, BG = {}, THING = {}, WOKEN = true;
    ['you', 'wren', 'owl', 'dark', 'tide', 'ash', 'salt', 'crown', 'fox', 'bones', 'brew', 'count', 'mirror', 'maze', 'dust', 'ruff', 'ember', 'snow', 'lantern', 'clay'].forEach(function (w) {
      var kid = w === 'you' || w === 'wren', src = function (m) { return ART + 'f-' + w + '-' + m + '.webp'; }, f = FIG[w] = { box: [212, 314], size: kid ? .94 : w === 'dark' ? 1.12 : w === 'tide' ? 1.1 : 1, hand: [160, 210], glides: w === 'tide' || w === 'lantern' };
      if (kid) { f.moods = ['sad', 'oh', 'cross', 'flat', 'glad']; f.src = { '': src('calm'), glad: src('happy'), sad: src('sad'), oh: src('oh'), cross: src('grump'), flat: src('sad') }; }
      else if (w === 'dark') { f.moods = ['sad', 'glad', 'nap', 'cross']; f.src = { '': src('grump'), sad: src('sad'), glad: src('glad'), nap: src('nap'), cross: src('grump') }; }
      else { f.moods = /fox|crown|dust/.test(w) ? ['cross', 'sad', 'nap'] : ['cross', 'sad']; f.src = { '': src('happy'), cross: src('grump'), sad: src('grump'), nap: src('nap') }; }
      if (w !== 'lantern') f.arms = { box: [60, 100], pivot: [30, 16], hand: [30, 88], at: [[72, 190], [140, 190]], src: ART + 'a-' + w + '.webp' };
    });
    FIG.soft = Object.assign({}, FIG.dark, { src: Object.assign({}, FIG.dark.src, { '': FIG.dark.src.sad }) });   // the Long Dark once he has told the truth: sad when he says nothing
    JMAP.IDS.concat('morning').forEach(function (r) { BG[r] = { box: [420, 190], src: ART + 'r-' + r + '.webp' }; });
    ['list', 'fold', 'mug', 'candle', 'key', 'arm', 'blanket', 'horn', 'duck', 'zz', 'note', 'drop', 'star'].forEach(function (t) { THING[t] = { box: [104, 108], src: ART + 't-' + t + '.webp', size: t === 'blanket' || t === 'horn' ? 1.3 : 1.1 }; });
    if (window.GXStory && window.JSTORY) GXStory.init({ story: JSTORY, lines: function (id, phase) { WOKEN = phase === 'won'; },   // before a stop and after a loss the Sleeper is still cross, also while others speak
      figures: function (w) { var f = FIG[w]; return !f || WOKEN || /^(you|wren|bones|dark|soft)$/.test(w) ? f : Object.assign({}, f, { src: Object.assign({}, f.src, { '': f.src.cross }) }); }, things: THING, backdrops: BG, theme: 'ed-story', frame: 'none',
      colours: { you: '#a83a34', wren: '#2f6288', bones: '#5a5268', dark: '#5f568f', soft: '#5f568f', tide: '#1f5f7c', owl: '#5e4538', ash: '#a94c45', salt: '#2f7276', crown: '#7d2436', fox: '#8a2f6a', brew: '#5f7748', count: '#4a3a68', mirror: '#85507a', maze: '#6b4030', dust: '#6d5a34', ruff: '#94600f', ember: '#a8481c', snow: '#33658c', lantern: '#4a5a80', clay: '#8a4630' } });
    var story = window.GXStory && window.JSTORY ? GXStory.hooks({ how: function (d, r) { return U.G && U.G.bonus.length === 0 && !U.G.plus && d.setup.mode !== 'practice' ? 'close' : r.stars === 3 ? 'big' : ''; } }) : {};
    // the mug of cocoa: what a won stop earns
    var MUG = function (on) { return '<path d="M17 6h2.500a3.200 3.200 0 0 1 0 7.500H17" fill="none" stroke="' + (on ? '#97352c' : '#b3a390') + '" stroke-width="2.400"/><path d="M3 4h15l-1.400 13q-.3 2-2.400 2H6.800q-2.100 0-2.400-2z" fill="' + (on ? '#d9573f' : '#e4d8c4') + '" stroke="' + (on ? '#97352c' : '#b3a390') + '" stroke-width="1.400"/>' + (on ? '<ellipse cx="10.500" cy="4.600" rx="6" ry="1.700" fill="#fdf4e0"/><circle cx="8" cy="12" r="1.500" fill="#fdf4e0"/><circle cx="13" cy="9.500" r="1.300" fill="#fdf4e0"/>' : ''); };
    GXC.init({
      game: 'eternal-decks', data: CA,
      startChapter: function (def) {
        var s = def.setup; EDJ.mode = 'journey'; U.nosave = true; U.noAI = false; hideTitle(); names(def);
        U.set(ED.newGame(Object.assign({ seed: chapterSeed(), players: 2 }, s)));
        if (s.stage || s.mode || s.plus) U.stage.intro(); if (U.G.cur !== 0) U.runAI();
      },
      isWon: function (g) { return g.over === 'win'; },
      metrics: function (g) { return { won: g.over === 'win', stars: ED.nStars(g), turns: g.turn + 1, prisms: g.bonus.length, favors: g.favors }; },
      onExit: function () { leave(); showTitle(); },
      scores: function (g) { return [g.stage ? g.keys : ED.nStars(g)]; }, seats: function (g) { return g.seats.map(function (s, i) { return { name: i ? NAMES[i] : 'You', me: !i }; }); },
      journey: { wide: JMAP.wide, tall: JMAP.tall, beforeStop: story.beforeStop, afterStop: story.afterStop && function (d, r) { return story.afterStop(d, r).then(function () { return d.id === 'c9' && r.won ? new Promise(function (ok) { GXStory.play('morning', '', ok); }) : 0; }); }, levelSetup: levelSetup, startLine: startLine, whoLine: whoLine, mark: MUG, markName: 'mug',
        done: 'Good morning! The whole house is awake.', me: function () { return fig('you', 'happy'); }, figure: function (c) { return fig(c, beaten(c) ? 'happy' : 'grump'); },
        lostLine: function (c) { return c.stop.lost || 'Everybody dozed off again. Shake the pillows and try once more.'; }, showReward: function (u) { return u.type === 'table' || u.type === 'cardback'; } }
    });
  }
  EDJ.onEnd = function (g) {   // ui.js endWin: the first game has its own end; journey games report to the campaign kit
    if (U.first.stage) return U.first.end(g);
    if (EDJ.mode === 'journey' && window.GXC && GXC.active()) { var r = GXC.finish(g); leave(); if (r && r.then) r.then(function () { }); return true; }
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
    var jour = '<button type="button" class="edj-b sec" data-go="journey">Journey<small>' + jline() + '</small></button>';
    TT.innerHTML = '<div class="edj-in"><div class="edj-hero"><div class="edj-fan" aria-hidden="true">' + [['bones', 'sleep'], ['ash', 'grump'], ['brew', 'happy']].map(function (c) { return '<span>' + U.h.emblem(c[0], c[1]) + '</span>'; }).join('') + '</div>' +
      '<h1>Nine Sleepers</h1><p class="edj-tag">Together, win 4 stars before anyone is stuck without a move.</p></div><div class="edj-go">' +
      (learned ? quick + jour + first : first + quick + jour) +
      '<div class="edj-row"><button type="button" class="edj-b sec small wide" data-go="setup">Chapter and level</button><button type="button" class="edj-b sec small wide" data-go="record">My record</button></div>' +
      '<div class="edj-row"><button type="button" class="edj-b sec small wide" data-bx-open>Boxes and cards</button></div>' +
      (cont ? '<div class="edj-row"><button type="button" class="edj-b sec small wide" data-go="continue">Continue the game in progress</button></div>' : '') +
      (tables.length > 1 ? '<div class="edj-row"><span>Table</span>' + seg('felt', tables.map(function (k) { return [k, REWARD.table[k] || k]; }), D.body.dataset.felt) + '</div>' : '') +
      (backs.length > 1 ? '<div class="edj-row"><span>Card back</span>' + seg('back', backs.map(function (k) { return [k, REWARD.cardback[k] || k]; }), D.body.dataset.back) + '</div>' : '') +
      '</div></div>';
    TT.style.display = 'grid'; EDJ.title = true; D.body.classList.add('edj-on');
  }
  function jline() { var n = CA.chapters.length, p = GXC.progress().ch, k = CA.chapters.filter(function (c) { return p[c.id] && p[c.id].beaten; }).length; return k === n ? 'The night is over: all ' + n + ' stops done' : k ? 'The Long Night, stop ' + (k + 1) + ' of ' + n : 'The Long Night: who keeps the morning away?'; }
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
  EDJ.home = function () { var fg = U.first.stage || U.first.practise; U.first.close(); if (fg) { var old = null; try { old = JSON.parse(ls.get('ed2-game')); } catch (e) { } U.set(old && old.v === 2 && !old.over && old.seats ? old : ED.newGame(U.opts())); } if (window.GXC && GXC.active()) leave(); showTitle(); };
  EDJ.hideTitle = hideTitle;
  skin();
  if (!SCN) { U.noAI = true; if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', showTitle); else setTimeout(showTitle, 0); }
})();
