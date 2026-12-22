/* Vale of Banners: the journey "Who Took the Well?" on the shared map (shell/gx-journey.js) and stage (shell/gx-story.js): what a stop starts, what counts as won. (FLAG: none)
   Words: journey-story.json. Map: place.js. Stops: tools/journey/make-campaign.py. Difficulty: JOURNEY.md, journey-sim.js. Pictures: tools/journey/. */
var VBJ = (function () {
  var KEY = 'gns-campaign-vale-of-banners', D = window.CAMPAIGN, OLD = { c1: 1, c2: 2, c3: 3, c4: 4, c5: 6, c6: 7, c7: 9, c8: 11, c9: 12, c10: 14 };   /* where the ten chapters of the old story lie on the road */
  var MOODS = ['oh', 'sad', 'cross', 'sly', 'joy', 'give', 'sit', 'lie'];
  var BARN = [['boat', 'A boat', 'Every barge built brings 2 points more.', { ship: 2 }], ['sheep', 'A sheep', 'Every pasture built brings 1 point more.', { pas: 1 }], ['bench', 'A work bench', 'Every building built brings 1 point more.', { bld: 1 }]];
  var COL = { you: '#b03527', odo: '#6b4f38', wren: '#2a6d9c', tobin: '#5f7a24', cass: '#24507a', marla: '#22704a', hask: '#59606b', ivo: '#5a4684', nim: '#a5611c' };
  function pic(n) { return 'media/journey-' + n + '.webp'; }
  /* a save of the old story keeps its place and its stars: the new stops before the furthest one count as done */
  function migrate() {
    var p = null, far = 0; try { p = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } if (!p || !p.ch || p.road) return;
    Object.keys(OLD).forEach(function (k) { if (p.ch[k] && p.ch[k].beaten) far = Math.max(far, OLD[k]); });
    D.chapters.slice(0, far).forEach(function (c) { if (!p.ch[c.id] || !p.ch[c.id].beaten) p.ch[c.id] = { beaten: true, stars: 1, tries: 1, losses: 0 }; });
    p.road = 1; try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { }
  }
  function grow() { GXC.load(); var P = GXC.progress().ch, g = VB_PLACE.grown = { won: {}, n: 0 }; D.chapters.forEach(function (c) { var s = P[c.id]; if (s && s.beaten && !s.passed) { g.won[c.id] = 1; g.n++; } }); }   /* a stop that was passed builds nothing */
  function line() { var P = GXC.progress().ch, l = D.chapters, k = l.findIndex(function (c) { return !(P[c.id] && P[c.id].beaten); }); return k < 0 ? 'All ' + l.length + ' stops done' : k ? 'Stop ' + (k + 1) + ' of ' + l.length : D.title; }
  function start(def) {
    var S = def.setup, o = def.opponent, k = def.skill, rivals = [{ name: o.name, style: o.aiStyle, skill: k }].concat((S.with || []).map(function (w) { return { name: w.name, style: w.style, skill: w.skill != null ? w.skill : k }; }));
    UI.lastOpts = { n: S.players, teams: S.teams, phases: S.phases, map: S.map, sameMap: true, rule: S.rule, noBlack: !!def.twist && def.twist.id === 'no-black', rivals: rivals, mode: 'story' };
    startGame(UI.lastOpts);
  }
  function metrics(G) {
    var p = G.P[0], best = 0, won = G.teams ? G.winner % 2 === 0 : G.winner === 0; G.P.forEach(function (q, i) { if (i) best = Math.max(best, q.vp); });
    var tv = function (t) { return G.P[t].vp + G.P[t + 2].vp; };
    return { won: won, score: p.vp, margin: G.teams ? tv(0) - tv(1) : p.vp - best, regions: p.stat.regions, land: VB.estateFilled(p), sales: p.stat.sales, chain: p.stat.chain, winSales: won ? p.stat.sales : 0, winChain: won ? p.stat.chain : 0 };
  }
  function testOk(t, M) { var v = M[t.k]; return t.v == null ? !!v : v >= t.v; }
  function isWon(G, def) { var M = metrics(G); return M.won && testOk(def.stars[0].test, M); }
  /* the stop's own rule in two or three words, for the table */
  function ruleShort(G) {
    var r = G.rule || {}, out = []; for (var c in r.gift || {}) out.push('Each ' + VB.COLNAME[c].toLowerCase() + ' +' + r.gift[c]);
    if (r.mine) out.push('Mines pay ' + r.mine + ' silver'); if (r.lane) out.push('Back lane: ' + r.lane + ' silver'); if (G.noBlack) out.push('Back lane closed'); if (G.teams) out.push('With ' + G.seats[2].name); return out;
  }
  function barn(def) {   /* stop 12: what I leave behind makes the rule of this game */
    return new Promise(function (done) {
      GXJ.sheet('Something for the barn', '<h3>What do you leave in the barn?</h3><p class="gxj-line">It helps you and Odo today. Then it stays for the next steward.</p>', BARN.map(function (b) {
        var e = document.createElement('button'); e.type = 'button'; e.className = 'gxj-sec vb-barn'; e.dataset.barn = b[0]; e.innerHTML = '<img alt="" src="' + pic('thing-' + b[0]) + '"><b>' + b[1] + '</b><span>' + b[2] + '</span>';
        e.addEventListener('click', function () { def.setup.rule = Object.assign({}, def.setup.rule, { gift: b[3] }); GXJ.shut(); done(); }); return e;
      }));
    });
  }
  /* the pictures of a scene are there before the curtain opens; a slow line waits a second at most */
  function ready(def) {
    var S = JSTORY.stops[def.id], L = [S].concat([S.pre, S.post].map(function (k) { return JSTORY.scenes[k]; })).filter(Boolean), tall = innerWidth < innerHeight, want = {};
    L.forEach(function (s) { want['back-' + s.bg + (tall ? '-tall' : '')] = 1; s.cast.split(' ').forEach(function (c) { want['fig-' + c.split('@')[0]] = 1; }); (s.lines || s.before.concat(s.won)).forEach(function (l) { var m = /^(\w+)\((\w+)\)/.exec(l); if (m && MOODS.indexOf(m[2]) >= 0) want['fig-' + m[1] + '-' + m[2]] = 1; }); });
    return Promise.race([Promise.all(Object.keys(want).map(function (n) { return new Promise(function (r) { var i = new Image(); i.onload = i.onerror = r; i.src = pic(n); }); })), new Promise(function (r) { setTimeout(r, 1200); })]);
  }
  function stage() {
    GXStory.init({ story: window.JSTORY, theme: 'vb-story', colours: COL,
      figures: function (who) { if (!COL[who]) return null; var src = { '': pic('fig-' + who) }; MOODS.forEach(function (m) { src[m] = pic('fig-' + who + '-' + m); }); return { src: src, moods: MOODS, box: [138, 184], hand: [104, 108], size: 1.2 }; },
      things: function (n) { return { src: pic('thing-' + n) }; },
      backdrops: function (n) { var r = document.querySelector('.gxs-stage').getBoundingClientRect(); return { src: pic('back-' + n + (r.width < r.height * 1.2 ? '-tall' : '')) }; } });
    return GXStory.hooks({ how: function () { var m = metrics(G).margin; return m >= 40 ? 'big' : m <= 6 ? 'close' : ''; } });
  }
  function fig(c) { return { src: pic('small-' + c), ar: (VB_PLACE.pieces.figs || {})[c] || .7 }; }
  function init() {
    migrate(); var story = stage();
    GXC.init({ game: 'vale-of-banners', data: D, startChapter: start, isWon: isWon, metrics: metrics,
      journey: { wide: VB_PLACE.wide, tall: VB_PLACE.tall, markName: 'banner', done: 'The next steward is looking for the well.', figure: fig, face: function (c) { return { src: pic('face-' + c), ar: 1 }; }, me: function () { return fig('you'); },
        mark: function (on) { return '<path d="M5 19V2" stroke="' + (on ? '#6b4326' : '#a8976f') + '" stroke-width="2.400" stroke-linecap="round"/><path d="M6 2.500h15l-4 4.500 4 4.500H6z" fill="' + (on ? '#c0392b' : '#dccca4') + '" stroke="' + (on ? '#7d1f16' : '#a8976f') + '" stroke-width="1.200" stroke-linejoin="round"/>'; },
        levelSetup: function (d, l) { d.skill = d.opponent.skill[['easy', 'medium', 'hard'].indexOf(l)] - (d.easy ? 8 : 0); d.opponent.aiLevel = d.skill < -6 ? 'easy' : d.skill < 2 ? 'normal' : 'hard'; },
        startLine: function (d) { var L = d.setup.rule.lore; return L ? L.length + ' of the 26 lore tiles are in play.' : ''; },
        lostLine: function () { return 'The field is still there tomorrow.'; },
        built: function (d) { var i = VB_PLACE.ESTATE.findIndex(function (e) { return e.at === d.id; }); return '<img class="vb-built" alt="New on your estate" src="' + pic('est-' + String(i).padStart(2, '0') + '-wide') + '">'; },
        beforeStop: function (d) { return ready(d).then(function () { return story.beforeStop(d); }).then(function () { return d.id === 'c9' ? barn(d) : null; }); },
        afterStop: function (d, r) { return Promise.resolve(story.afterStop(d, r)).then(grow, grow); } },
      onExit: function () { showTitle(); },
      scores: function (G) { return G.P.map(function (p) { return p.vp; }); },
      seats: function (G) { return G.seats.map(function (s, i) { return { name: s.name, me: i === 0, ai: s.human ? null : s.ai }; }); } });
    var go = GXC.open; GXC.open = function () { grow(); return go.apply(this, arguments); };
  }
  return { init: init, line: line, metrics: metrics, testOk: testOk, ruleShort: ruleShort, open: function () { $('#start').hidden = true; try { GXC.open(); } catch (e) { console.error(e); showTitle(); } } };
})();
