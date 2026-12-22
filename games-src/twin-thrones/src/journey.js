/* Twin Thrones: the journey "One Behind" on the shared map (shell/gx-journey.js) and stage: what a stop starts, what counts as won, both cities growing. (FLAG: none)
   Words: journey-story.json. People and things: figures.js. Map: place.js. Difficulty: JOURNEY.md, journey-sim.js. */
var TT_JOURNEY = (function () {
  var KEY = 'gns-campaign-twin-thrones', MKEY = 'tt_monuments', D = window.CAMPAIGN;
  var OLD = { c1: 1, c2: 2, c3: 5, c4: 6, c5: 9, c6: 10, c7: 11, c8: 15, c9: 16, c10: 20 };   // where the ten chapters of the old story lie on the road
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  // a save of the old story keeps its place and its crowns: the new stops before the furthest one count as passed
  function migrate() {
    var p = read(KEY); if (!p || !p.ch || p.road) return; var far = 0;
    Object.keys(OLD).forEach(function (k) { if (p.ch[k] && p.ch[k].beaten) far = Math.max(far, OLD[k]); });
    D.chapters.slice(0, far).forEach(function (c) { if (!p.ch[c.id] || !p.ch[c.id].beaten) p.ch[c.id] = { beaten: true, stars: 1, tries: 1, losses: 0 }; });
    p.road = 1; write(KEY, p);
  }
  function progress() { return GXC.progress().ch; }
  function wonStops() { var P = progress(); return D.chapters.filter(function (c) { return P[c.id] && P[c.id].beaten && !P[c.id].passed; }).length; }
  function line() { var P = progress(), l = D.chapters, k = l.findIndex(function (c) { return !(P[c.id] && P[c.id].beaten); }); return k < 0 ? 'All ' + l.length + ' stops done' : k ? 'Stop ' + (k + 1) + ' of ' + l.length : 'One Behind: ' + l.length + ' stops'; }
  function monuments() { return read(MKEY) || []; }
  function grow() { GXC.load(); TT_PLACE.grown = { n: wonStops(), mon: monuments() }; }

  function start(def) { var U = TT_UI.U; U.lvl = def.opponent.aiLevel; U.hints = !!def.hints; TT_UI.newGame('cpu', def.setup.seed == null ? undefined : def.setup.seed, def); }
  function isWon(G, def) { return G.winner === 0 && (def.id !== 'c5' || G.mil > 0); }
  function metrics(G) {
    var a = TT.E.score(G, 0).total, b = TT.E.score(G, 1).total;
    return { won: G.winner === 0, score: a, margin: a - b, wonders: TT.E.count(G, 0, 'wonder'), bonuses: G.players[0].tokens.length, pawn: G.mil > 0 ? 1 : 0 };
  }
  function how(def, r) { var G = TT_UI.U.G, m = metrics(G).margin; return G.reason === 'military' || G.reason === 'science' || m >= 20 ? 'big' : m <= 4 ? 'close' : ''; }

  // after a boss: one of two monuments for my hill, the other one goes to the river
  function choose(def) {
    var i = def.act - 1, mon = monuments(), WHAT = { obelisk: 'Obelisk', garden: 'Garden', statue: 'Statue', dome: 'Dome' };
    if (!def.boss || mon[i]) return Promise.resolve();
    return new Promise(function (done) {
      GXJ.map({ at: D.chapters.findIndex(function (c) { return c.id === def.id; }) });
      GXJ.sheet('A monument for the Blue Hill', '<h3>What shall stand on your hill?</h3><p class="gxj-line">You choose one. Queen Seren builds the other.</p>', TT_PLACE.monuments[i].map(function (m) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'gxj-sec tt-mon'; b.innerHTML = TT_FIG.wrap(TT_PLACE.monument(m), '0 0 100 100') + '<b>' + WHAT[m] + '</b>';
        b.addEventListener('click', function () { mon[i] = m; write(MKEY, mon); GXJ.shut(); done(); }); return b;
      }));
    });
  }
  function stage() {
    var T = {}; ['book', 'flag', 'redflag', 'sandflag', 'hammer', 'coin', 'drum', 'key', 'crown'].forEach(function (n) { T[n] = { svg: TT_FIG.thing(n) }; });
    GXStory.init({ story: window.JSTORY, theme: 'tt-story', things: T, figures: function (who) { return TT_FIG.WHO[who] && TT_FIG.actor(who); }, colours: function (who) { return (TT_FIG.WHO[who] || [])[3]; },
      cast: function (s) { return s.foe === 'ione' ? 'you@24 ione@78' : 'you@22 ione@48 ' + s.foe + '@78'; },
      backdrops: function (n) { var r = document.querySelector('.gxs-stage').getBoundingClientRect(); return TT_BACK(n, r.width, r.height); } });   // drawn for the stage as it is, nothing is cut off
    return GXStory.hooks({ how: how });
  }
  function fig(c) { return { src: TT_FIG.src(c), ar: 120 / 196 }; }
  function face(def) { return '<i class="tt-face" style="background-image:url(&quot;' + TT_FIG.src(def.opponent.cast) + '&quot;)"></i>'; }   // the rival's own face beside his city
  function init() {
    if (!window.GXC || !D) return;
    migrate(); var story = stage();
    GXC.init({ game: 'twin-thrones', data: D, startChapter: start, isWon: isWon, metrics: metrics,
      journey: { wide: TT_PLACE.wide, tall: TT_PLACE.tall, markName: 'crown', done: 'Both cities are one behind.', figure: fig, me: function () { return fig('you'); },
        mark: function (on) { return '<path d="M3 18 1.500 5l6 4.600L12 1.500l4.500 8.100 6-4.600L21 18z" fill="' + (on ? '#f2b52c' : '#d8c79d') + '" stroke="' + (on ? '#8a5a00' : '#97845a') + '" stroke-width="1.400" stroke-linejoin="round"/>'; },
        levelSetup: function (d, l) { var s = d.opponent.skill[['easy', 'medium', 'hard'].indexOf(l)]; if (d.easy) s = Math.max(0, s - 1.5); d.opponent.skill = s; d.opponent.aiLevel = s < 3.6 ? 'easy' : s < 5.6 ? 'normal' : 'hard'; },
        beforeStop: story.beforeStop,
        afterStop: function (d, r) { return Promise.resolve(story.afterStop(d, r)).then(function () { return r.won ? choose(d) : null; }).then(grow, grow); } },
      onExit: function () { TT_UI.U.camp = null; TT_UI.showStart(); },
      scores: function (G) { return [TT.E.score(G, 0).total, TT.E.score(G, 1).total]; },
      seats: function () { var U = TT_UI.U; return [{ name: 'You', me: true }, { name: U.camp ? U.camp.opponent.name : 'Rival', ai: U.lvl }]; } });
    var go0 = GXC.open; GXC.open = function () { grow(); return go0.apply(this, arguments); };
  }
  function open() { if (window.TT_TUTOR && TT_TUTOR.cancel) TT_TUTOR.cancel(); if (window.GXT && GXT.running && GXT.running()) GXT.stop(); if (TT_UI.U.tut) TT_UI.showStart(); GXC.open(); }
  return { init: init, face: face, open: open, line: line, isWon: isWon, metrics: metrics, how: how };
})();
