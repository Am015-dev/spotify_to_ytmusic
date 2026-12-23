// The journey "Who Waters the Tree?": 14 stops on the shared map (shell/gx-journey.js) and stage (shell/gx-story.js). Words: journey-story.json, stops: data/stops.py -> campaign.json,
// how a stop begins: journey-stops.js, the map: place.js, the figures: journey-cast.js. Difficulty: JOURNEY.md, game/campsim.js.
var OHJ = (function () {
  var D = window.CAMPAIGN, LV = ['easy', 'medium', 'hard'], ready = false, KIT = null, SAVED = null;
  function lvl(l, i) { return Array.isArray(l) ? l[i] : l; }
  function grow() { GXC.load(); var c = GXC.progress().ch; OHPLACE.won = {}; OHPLACE.n = 0; D.chapters.forEach(function (x) { var s = c[x.id]; if (s && s.beaten && !s.passed) { OHPLACE.won[x.id] = 1; OHPLACE.n++; } }); }
  function line() { var c = GXC.progress().ch, l = D.chapters, k = l.findIndex(function (x) { return !(c[x.id] && c[x.id].beaten); }); return k < 0 ? 'All ' + l.length + ' stops done' : k ? 'Stop ' + (k + 1) + ' of ' + l.length : 'A story in ' + l.length + ' games'; }
  function names(def) { var o = def.opponent.name.split(' ')[0], with_ = { c7: ['Ildi'], c13: ['Ildi'] }[def.id] || []; return [o].concat(with_); }
  function who(def) { return { c7: ['vesna', 'ildi'], c13: ['marek', 'ildi'] }[def.id] || [def.opponent.cast]; }
  function start(def) {
    if (SAVED) { var s = SAVED; SAVED = null; resume(s); UI.jr = def.id; UI.jl = def.level; UI.je = !!def.easy; UI.last = { journey: def.id }; return; }
    RUN++; if (hurry) hurry(); closeWin(); var S = JSON.parse(JSON.stringify(def.setup)); UI.last = { journey: def.id };
    OHSTOP.begin(S, 0, names(def)); Object.assign(UI, { jr: def.id, lv: def.slip, jl: def.level, je: !!def.easy, on: true, fg: 0, busy: false, undo: [], steps: [], ring: {}, setup: null, buy: null, seen: {}, note: S.tree ? 'A tile beside the tree brings you 2 plants.' : '', idea: null });
    document.body.classList.remove('t'); $('title').classList.remove('on'); layout(); next();
  }
  // a face for a rival of the journey, in place of the four of a normal game
  function portrait(p) { var d = UI.jr && D.chapters.filter(function (c) { return c.id === UI.jr; })[0], w = d && who(d)[p - 1]; return w ? '<img class="por" alt="" src="' + OHCAST.head(w).src + '">' : ''; }
  function init() {
    if (ready) return; ready = true; var at = GXJ.attach; GXJ.attach = function (api) { KIT = api; at(api); };
    GXStory.init({ story: window.JSTORY, theme: 'ohs', figures: OHCAST.FIG, things: function (n) { var f = OHCAST.THING[n]; return f && { svg: f() }; }, backdrops: function (n) { var f = OHCAST.PLACE[n]; return f && { box: [200, 100], svg: f() }; }, colours: Object.keys(OHCAST.FIG).reduce(function (o, k) { o[k] = OHCAST.FIG[k].col; return o; }, {}) });
    var story = GXStory.hooks({ how: function (def, r) { var m = OHSTOP.metrics(OH.G); return !OH.G.solo && m.margin <= 5 ? 'close' : ''; } });
    GXC.init({ game: 'ochre-horizon', data: D, startChapter: start, isWon: function (G) { return OHSTOP.won(G); }, metrics: OHSTOP.metrics, onExit: function () { title(); },
      scores: function (G) { return G.final.map(function (f) { return f.total; }); }, seats: function (G) { return G.pl.map(function (P, i) { return { name: P.name, me: !i, ai: i ? 'normal' : null }; }); },
      journey: { wide: OHPLACE.wide, tall: OHPLACE.tall, markName: 'apple', done: 'Water the tree until we all come back.', figure: function (c) { return OHCAST.small(c); }, face: function (c) { return OHCAST.head(c); }, me: function () { return OHCAST.small('you'); },
        mark: function (on) { var f = on ? '#c0321f' : '#e6d6b8'; return '<path d="M12 6Q8 2.500 4.500 5.500 1 9 3.500 14q2.500 6 6 4.500 2.500-1 5 0 3.500 1.500 6-4.500 2.500-5-1-8.500Q16 2.500 12 6z" fill="' + f + '" stroke="' + (on ? '#7a1a12' : '#b9a57c') + '" stroke-width="1.200"/><path d="M12 6q0-3.500 2.500-5" fill="none" stroke="#6b4028" stroke-width="1.600"/>'; },
        levelSetup: function (d, l) { var i = LV.indexOf(l), e = d.easy ? 1 : 0; d.slip = Math.min(140, d.opponent.slip[i] + (e ? 35 : 0)); if (d.setup.gens) d.setup.gens = lvl(d.setup.gens, i) + e; if (d.setup.lead) d.setup.lead = lvl(d.setup.lead, i) - 5 * e; },
        startLine: function (d) { var n = d.setup.lead; return n ? 'Bucket starts ' + Math.abs(n) + ' points ' + (n < 0 ? 'behind' : 'ahead') + '.' : ''; },
        whoLine: function (d) { return d.setup.gens ? 'You against ' + lvl(d.setup.gens, 1) + ' generations' : d.setup.n > 2 ? 'With Ildi at the table' : d.id === 'c6' ? 'A rival made of cards' : ['Easy rival', 'Good rival', 'Tough rival'][LV.indexOf(d.level)]; },
        lostLine: function () { return 'The tree is still there tomorrow.'; }, beforeStop: story.beforeStop, afterStop: function (d, r) { return Promise.resolve(story.afterStop(d, r)).then(grow, grow); } } });
    var go = GXC.open; GXC.open = function () { grow(); return go.apply(this, arguments); };
  }
  function open() { init(); UI.on = false; UI.jr = null; $('title').classList.remove('on'); GXC.open(); }
  // the game of a stop is over: its points were shown, now the journey goes on
  function finish() { var id = UI.jr; if (!id || !GXC.active()) return false; LS.del('oh3_save'); closeWin(); UI.on = false; UI.jr = null; GXC.finish(OH.G); return true; }
  // a saved game of a stop goes on: the kit has to know which stop it is, on which level
  function again(s) { init(); GXC.load(); var c = KIT && KIT.byId(s.jr); if (!c) return false; var d = GXJ.prepare(c, s.je, s.jl); SAVED = s; KIT.start(d); return true; }
  if (/[?&]scn=story-scene/.test(location.search)) setTimeout(init, 0);   // the shared story check needs the story loaded without a tap
  return { init: init, open: open, line: line, portrait: portrait, finish: finish, again: again, start: start };
})();
