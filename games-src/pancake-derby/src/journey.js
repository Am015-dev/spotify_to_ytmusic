// journey.js: the journey (PDJ): 20 stops of campaign.json on the shared map (shell/gx-journey.js), told on the shared stage (shell/gx-story.js, words in journey-story.json).
// Every stop is the whole game. What differs (seats, how well the rivals judge, a boss's habit, the goal) is journey-rules.js; the pictures are journey/scene.py and real/bake.cpp.
window.PDJ = (function () { 'use strict';
  var W = PDW, $ = function (s) { return document.querySelector(s); }, ART = 'art/journey/', V = '?v=@V@', GUEST = ['you', 'dot', 'baz', 'nell', 'theo', 'mim', 'gus', 'ivy'], SEAT = W.SEAT.slice(), PICS = null, back = null;
  var pic = function (n) { return ART + n + '.webp' + V; }, list = CAMPAIGN.chapters, st = function (c) { return GXC.progress().ch[c.id] || {}; };
  // who sits where: me, the rival of the stop at my left, then the others in their usual order; Ivy only comes when the table needs all eight or it is Ivy's own stop
  function seat(stop, n) {
    var o = GUEST.map(function (_, i) { return i; }); if (stop) { var f = GUEST.indexOf(stop.opponent.cast); o = [0, f].concat(o.filter(function (i) { return i && i !== f; })); }
    o.forEach(function (k, i) { W.SEAT[i] = SEAT[k]; }); if (window.PD_SEAT) { PICS = PICS || PD_SEAT.slice(); o.forEach(function (k, i) { PD_SEAT[i] = PICS[k]; }); } TB.order = stop ? o : null; $('#goal').hidden = !stop; TB.wake && TB.wake();
  }
  // the goal, always in sight, and how far I am
  function goal(G) {
    var c = PDG.cfg() && PDG.cfg().stop, e = $('#goal'); if (!c || !G.j) return; var g = c.goal, j = G.j, p = PDJR.place(G), L = [];
    if (g.legs) L.push('leg ' + Math.min(g.legs, G.leg) + ' of ' + g.legs); if (g.nap) L.push('napkin ' + Math.min(g.nap, j.nap) + ' of ' + g.nap); if (g.cam) L.push('camera ' + Math.min(g.cam, j.cam) + ' of ' + g.cam); if (g.wrong !== undefined) L.push(j.wrong + ' wrong'); if (g.top) L.push('now ' + ['', '1st', '2nd', '3rd'][p > 3 ? 0 : p] + (p > 3 ? p + 'th' : ''));
    e.innerHTML = 'Goal: <b>' + SHORT(g) + '</b> <span>' + L.join(', ') + '</span>'; e.className = PDJR.won(G, Object.assign({}, g, { legs: 0 })) ? 'ok' : '';
  }
  function SHORT(g) { return g.nap ? 'Napkin ' + g.nap + ', and top ' + g.top : g.cam ? 'Camera ' + g.cam + ', and top ' + g.top : g.wrong !== undefined ? (g.top > 1 ? 'Top ' + g.top : 'Win') + ', at most ' + g.wrong + ' wrong' : g.foe ? 'Top 2, ahead of ' + W.P(1) : g.legs ? 'Lead after 2 legs' : g.top > 1 ? 'Top ' + g.top + ' in coins' : 'Most coins'; }
  function now() { var c = PDG.cfg().stop; return '<p><b>' + where(c) + ': ' + c.title + '.</b> ' + c.goal.text + (c.boss ? ' ' + c.opponent.name + ': ' + low(c.opponent.personality) : '') + '</p>'; }
  var low = function (s) { return s.charAt(0).toLowerCase() + s.slice(1); };
  function where(c) { return 'Stop ' + (list.findIndex(function (q) { return q.id === c.id; }) + 1); }
  function line() { var k = list.findIndex(function (c) { return !st(c).beaten; }); return k < 0 ? 'all ' + list.length + ' stops done' : k ? 'stop ' + (k + 1) + ' of ' + list.length : list.length + ' stops'; }

  // ---- the map
  var fig = function (n) { return n === 'gold' ? { src: pic('gold'), ar: 1 } : { src: pic('guest-' + GUEST.indexOf(n)), ar: .62 }; };
  var img = function (n, x, y, w, h) { return '<image href="' + pic(n) + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>'; };
  function place(k) {
    var M = JMAP[k], P = M.pad, s = k === 'tall' ? 62 : 80, end = M.stops[M.stops.length - 1];
    return { w: M.w, h: M.h, stops: M.stops, start: M.start, signs: M.signs, boss: M.boss, bleed: '#20130c', under: function () { return img('map-' + k, -P[0], -P[1], M.w + 2 * P[0], M.h + 2 * P[1]); },
      over: function () { return list.map(function (c, i) { var d = M.dish[i]; return st(c).beaten && !st(c).passed ? '<g class="pdj-dish">' + img('dish-' + i, d[0] - s / 2, d[1] - s * .74, s, s) + '</g>' : ''; }).join('') + (st(list[list.length - 1]).beaten ? img('gold', end[0] - s * 1.9, end[1] - s * 1.5, s * 1.3, s * 1.3) : ''); } };   // the long breakfast: one dish more for every race won
  }
  var hooks = {
    markName: 'pancake', done: 'Twenty dishes, one long table, and nobody under glass.', figure: fig, me: function () { return fig('you'); }, showReward: function (u) { return u.type === 'table'; },
    mark: function (on) { return [[14.5, '#a8602a', '#8b8074'], [10.5, '#e2a24a', '#c9bfae'], [7, '#a8602a', '#8b8074'], [4.8, '#f2c063', '#ddd4c4']].map(function (e) { return '<ellipse cx="12" cy="' + e[0] + '" rx="10.500" ry="4.300" fill="' + (on ? e[1] : e[2]) + '"/>'; }).join('') + (on ? '<rect x="8.500" y="2" width="7" height="4" rx="1.200" fill="#fff0a0"/>' : ''); },
    whoLine: function (d) { var n = d.setup.seats - 2; return d.opponent.personality + ' ' + { easy: 'Easy rivals', normal: 'Good rivals', hard: 'Sharp rivals' }[d.opponent.aiLevel] + ', ' + (n + 1) + ' in all.'; },
    levelSetup: function (d, l) { var n = d.setup.noise[l]; d.noise = n; d.opponent.aiLevel = n > 4.5 ? 'easy' : n > 1.6 ? 'normal' : 'hard'; },
    startLine: function (d) { var c = d.setup.coins; return c ? 'You have ' + c[0] + ' coins, everybody else ' + c[1] + '.' : ''; },
    lostLine: function (c) { return 'The road stays closed for today. ' + c.goal.text; },
    earned: function (r) { return r.def.end || ''; },
    built: function (d, r) { return r.first ? '<img class="pdj-new" alt="" src="' + pic('dish-' + list.findIndex(function (c) { return c.id === d.id; })) + '">' : ''; }
  };
  var told = GXStory && (GXStory.init({
    story: JSTORY, cast: function (s) { return 'you@24 ' + s.foe + '@76'; },
    figures: function (n) { return n === 'gold' ? { box: [100, 100], src: pic('gold'), size: .8, hand: [86, 60] } : GUEST.indexOf(n) < 0 ? null : { box: [100, 161], src: pic('guest-' + GUEST.indexOf(n)), hand: [94, 106], size: .86 }; },
    things: function (n) { var T = { bell: .9, drop: .45, cup: .6, napkin: .7, bun: .55, camera: .62 }; return T[n] ? { box: [100, 100], src: pic('thing-' + n), size: T[n] * 1.4 } : null; },
    backdrops: function (n) { return { src: pic('stage-' + n) }; }, colours: function (n) { return n === 'gold' ? '#8a5a00' : (SEAT[GUEST.indexOf(n)] || {}).c; }, frame: 'none'
  }), GXStory.hooks({ how: function (d, r) { return r.def.close ? 'close' : ''; } }));
  hooks.beforeStop = function (d) { return back || api.quiet ? null : told.beforeStop(d); }; hooks.afterStop = function (d, r) { return api.quiet ? null : told.afterStop(d, r); };   // quiet: the prepared scenes of the tests
  GXC.init({ game: 'pancake-derby', data: CAMPAIGN, journey: Object.assign({ wide: place('wide'), tall: place('tall') }, hooks),
    startChapter: function (d) {
      if (back) { Object.assign(d, back); back = null; PDG.resume(); } else PDG.begin({ seats: d.setup.seats, seed: +new URLSearchParams(location.search).get('seed') || (Date.now() ^ Math.random() * 1e9) >>> 1, level: { n: d.noise, boss: d.boss ? 1 : -1, habit: d.setup.habit || '' }, stop: d });
      PDT.layout();
    },
    isWon: function (G, d) { return PDJR.won(G, d.goal); }, metrics: function (G) { return PDJR.metrics(G); }, onExit: function () { PDT.open(); } });
  // a race of the journey is over: what came of it, on the stage and on the map
  function finished(G) { var d = GXC.active(), m = PDJR.metrics(G), best = Math.max.apply(null, G.p.slice(1).map(function (p) { return p.coins; })); if (!d) return PDT.open(); d.end = W.coin(m.coins) + ', ' + (m.place > 3 ? m.place + 'th' : ['', '1st', '2nd', '3rd'][m.place]) + ' of ' + G.seats + '.' + (d.goal.wrong !== undefined ? ' Wrong tickets: ' + m.wrong + '.' : '') + (d.goal.nap ? ' Napkin: ' + m.nap + '.' : '') + (d.goal.cam ? ' Camera: ' + m.cam + '.' : ''); d.close = m.place === 1 && G.p[0].coins - best < 2; PDS.play(PDJR.won(G, d.goal) ? 'win' : 'lose'); return GXC.finish(G); }
  function resume() { var s = PDG.saved(); back = s.cfg.stop; GXC.play(back.id, { easy: back.easy }); }
  var ON = false;   // the button on the title: on when the final pictures are in; ?journey or a test scene shows it before
  var api = { on: ON || /[?&](journey|scn|story)\b/.test(location.search), open: function () { GXC.open(); }, resume: resume, finished: finished, seat: seat, goal: goal, now: now, where: where, line: line };
  return api;
})();
