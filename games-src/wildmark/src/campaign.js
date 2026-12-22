/* Wildmark's journey (shell/gx-campaign.js + gx-journey.js): the 20 stops of campaign.json as real games. The rules never change; a stop sets the scoring
   cards, who sits at the table and how closely the rivals look (setup.noise = [easy, medium, hard], smaller = better; measured by campsim.js). JOURNEY.md */
// how somebody chooses, on top of playing well: weights for ai.js
var CAMP_STYLE = {
  barley: { ani: { bear: 1.4 } }, pocket: { ani: { fox: 1.4 } }, tine: { ani: { elk: 1.4 } }, dash: { ani: { salmon: 1.4 } }, vesper: { ani: { hawk: 1.4 } }, linnet: { ani: { hawk: 1.2 } }, sorrel: { hab: 1.3 },
  bram: { key: 2 }, quill: { hab: 1.5 }, oake: { ani: { bear: 1.4 }, hab: 1.2 }, hazel: { deny: 0.6 }
};
var CAMP_LV = ['easy', 'medium', 'hard'], CAMP_SCORE = [82, 85, 88];
function campLevel(def, l) {   // the level of the whole journey: how closely the rivals look, or the points to reach alone
  var i = Math.max(0, CAMP_LV.indexOf(l)), s = def.setup;
  if (def.goal.type === 'score') def.goal = Object.assign({}, def.goal, { value: CAMP_SCORE[i] - (s.soft ? 10 : 0) });
  else s.play = s.noise[i] + (s.soft ? 1.5 : 0);
}
function campOpts(def) {   // the table of a stop, for WM.newGame and for the simulation
  var s = def.setup, np = s.players, who = [null, def.opponent.cast].concat((s.others || []).map(function (n) { return n.toLowerCase(); })), n = s.play != null ? s.play : s.noise[1];
  return { np: np, seed: s.seed != null ? s.seed : null, turns: 20, cards: s.cards, names: ['You', def.opponent.name.replace(/( the |,| Hollowell).*/, '')].concat(s.others || []).slice(0, np),
    skills: who.slice(0, np).map(function (w) { return w ? { noise: n, tok: Math.min(0.3, n * 0.04), sharp: n < 0.3, style: CAMP_STYLE[w] || null } : null; }) };
}
function campStart(def) {
  UI.mode = 'camp'; UI.camp = def; UI.sv = 'title'; if (def.setup.play == null) campLevel(def = JSON.parse(JSON.stringify(def)), 'medium');
  UI.camp = def; var g = newGame(Object.assign({ humans: 1, ai: def.opponent.aiLevel || 'normal' }, campOpts(def)));
  UI.mode = 'camp';
  try { if (window.GXH) GXH.setEnabled(def.hints !== false); } catch (e) { }
  return g;
}
function campMetrics(g) {
  var sc = g.res || WM.final(g), me = sc[0], other = sc.slice(1).reduce(function (m, x) { return Math.max(m, x.total); }, 0), kinds = 0;
  WM.ANI.forEach(function (a) { if (me.ani[a] > 0) kinds++; });
  return { won: g.solo ? true : g.winner === 0, score: me.total, margin: me.total - other, acorns: me.acorns, habitat: me.habT, animals: me.aniT, kinds: kinds };
}
function campIsWon(g, def) { return def.goal.type === 'score' ? campMetrics(g).score >= def.goal.value : g.winner === 0; }
if (typeof module !== 'undefined') module.exports = { campLevel: campLevel, campOpts: campOpts, campIsWon: campIsWon, campMetrics: campMetrics };

// ---------- Pocket's bag: pine cones for every game, won or lost, buy things to wear. Looks only; one walk along the road pays for all of it
var BAG = { straw: ['Straw hat', 0], bobble: ['Bobble hat', 6], flowers: ['Flower crown', 8], antlers: ['Paper antlers', 10], bucket: ['Spare bucket', 12], acorn: ['Acorn cap', 14], yellow: ['Yellow scarf', 0], red: ['Red scarf', 5], blue: ['Blue scarf', 5], teal: ['Same scarf as Pocket', 8] };
function bag() { var b = {}; try { b = JSON.parse(localStorage.getItem('wm-road') || '{}') || {}; } catch (e) { } return { cones: b.cones || 0, own: ['straw', 'yellow'].concat((b.own || []).filter(function (k) { return BAG[k] && BAG[k][1]; })), hat: b.hat || 'straw', scarf: b.scarf || 'yellow' }; }
function bagSave(b) { try { localStorage.setItem('wm-road', JSON.stringify(b)); } catch (e) { } WMF.wear(b); }
var CONE = '<svg class="wmj-cone" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C17 5 20 11 18 17Q12 24 6 17C4 11 7 5 12 2Z" fill="#8a5a32"/><path d="M7 9l5 4 5-4M6 14l6 4 6-4M9 5l3 3 3-3" fill="none" stroke="#d8b483" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function campBag() {
  var b = bag(), item = function (k) {
    var hat = WMF.hats.indexOf(k) >= 0, own = b.own.indexOf(k) >= 0, on = b.hat === k || b.scarf === k, P = BAG[k]; WMF.wear(hat ? { hat: k, scarf: b.scarf } : { hat: b.hat, scarf: k });
    return '<button type="button" data-bag="' + k + '" aria-pressed="' + on + '"' + (own || b.cones >= P[1] ? '' : ' class="far"') + '><img src="' + WMF.src('you').src + '" alt=""><b>' + P[0] + '</b><span>' + (on ? 'On' : own ? 'Wear it' : CONE + P[1]) + '</span></button>';
  };
  var h = '<h3>Pocket\u2019s bag</h3><p class="gxj-line">\u201cIt all fell in here by itself.\u201d Every game brings pine cones, also a lost one.</p><p class="wmj-have">' + CONE + '<b>' + b.cones + '</b> pine cones</p><div class="wmj-bag">' + Object.keys(BAG).map(item).join('') + '</div>'; WMF.wear(b);
  GXJ.sheet('Pocket\u2019s bag', h, [], function () { GXJ.shut(); GXC.open(); });
}
if (typeof document !== 'undefined') document.addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-bag]'); if (!t) return; var k = t.getAttribute('data-bag'), b = bag(), had = b.own.indexOf(k) >= 0;
  if (!had) { if (b.cones < BAG[k][1]) { t.lastChild.textContent = (BAG[k][1] - b.cones) + ' more'; return; } b.cones -= BAG[k][1]; b.own.push(k); }
  b[WMF.hats.indexOf(k) >= 0 ? 'hat' : 'scarf'] = k; bagSave(b); var at = document.querySelector('.gxj-cb').scrollTop; campBag(); document.querySelector('.gxj-cb').scrollTop = at; var n = document.querySelector('[data-bag="' + k + '"]'); if (n) n.focus({ preventScroll: true });
});

// ---------- the drawn journey
function campFill() {   // an old save of the ten chapters: the new stops before the last one won count as walked, so nobody loses a place
  var K = 'gns-campaign-wildmark', l = CAMPAIGN.chapters, last = -1, P; try { P = JSON.parse(localStorage.getItem(K)); } catch (e) { } if (!P || !P.ch) return;
  l.forEach(function (c, i) { if (P.ch[c.id] && P.ch[c.id].beaten) last = i; });
  var miss = l.slice(0, Math.max(0, last)).filter(function (c) { return !(P.ch[c.id] && P.ch[c.id].beaten); }); if (!miss.length) return;
  miss.forEach(function (c) { P.ch[c.id] = { beaten: true, stars: 1, tries: 0, losses: 0 }; }); try { localStorage.setItem(K, JSON.stringify(P)); } catch (e) { }
}
var campHooks = {
  markName: 'paw', extra: 'ranger', done: 'The wild road is open.',
  figure: function (who) { return WMF.src(who); }, me: function () { WMF.wear(bag()); return WMF.src('you'); },
  mark: function (on) { var f = on ? '#8a4f24' : '#d8ccb2'; return '<ellipse cx="12" cy="13.500" rx="6" ry="5" fill="' + f + '"/>' + [[4, 8.5], [9, 4], [15, 4], [20, 8.5]].map(function (q) { return '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="2.400" ry="3" fill="' + f + '"/>'; }).join(''); },
  levelSetup: campLevel, showReward: function () { return false; },
  beforeStop: function (d) { return campTell.hooks.beforeStop(d); },
  afterStop: function (d, r) { return r.won && !r.first ? null : campTell.hooks.afterStop(d, r); },   // a stop won again tells nothing new
  buttons: function () {
    var mk = function (t, f) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = t; b.addEventListener('click', f); return b; };
    return (innerWidth >= 900 ? [mk('Learn to play', function () { GXC.close(); tutStart(); })] : []).concat(mk('Pocket\u2019s bag ' + CONE + bag().cones, campBag));
  }
};
// ---------- the acted scenes: words journey-story.json, stage shell/gx-story.js, figures figures.js, backdrops place.js
function campTell() {
  var fig = {}, col = { you: '#3f7a4a', rowan: '#6b4a2c', pip: '#4d7a3d', barley: '#7d4f2f', pocket: '#b8521a', tine: '#8a5a2a', dash: '#b5384f', vesper: '#46546f', bram: '#a83a2a', linnet: '#356b5c', sorrel: '#80611a', quill: '#2f4468', oake: '#2f4f30', hazel: '#7a322c' };
  Object.keys(WMF.F).forEach(function (w) {   // 8 of air above the head for hats and antlers
    fig[w] = { box: [120, 185], hand: [98, 100], moods: ['oh', 'sad', 'sly', 'flat', 'cross'], svg: function (m) { return '<g transform="translate(0 8)">' + WMF.body(w, m) + '</g>'; } };
    if (WMF.arm(w)) fig[w].arms = { box: [40, 60], pivot: [20, 12], hand: [20, 50], at: [[36, 106], [84, 106]], svg: WMF.arm(w) };
  });
  var th = {}; WMF.props.forEach(function (n) { th[n] = { svg: WMF.prop(n), size: n === 'spoon' ? .9 : 1.25 }; });
  GXStory.init({
    story: window.JSTORY, figures: fig, things: th, colours: col, frame: 'none', theme: 'wmj-stage', cast: function (s) { return 'you@22 ' + s.foe + '@78'; },
    backdrops: function (n) { var r = GXStory.now.st.getBoundingClientRect(), w = 100 * r.width / r.height; return { box: [w, 100], svg: WM_PLACE.back(n, w) }; }
  });
  campTell.hooks = GXStory.hooks({ how: function (d) { var m = campMetrics(G), by = G.solo ? m.score - d.goal.value : m.margin; return by >= 20 ? 'big' : by <= 5 ? 'close' : ''; } });
}
function campDone(g) {   // after the result page: pine cones, then the scene, the map and what it brought
  var def = GXC.active(), rec = GXC.progress().ch[def.id] || {}, b = bag();
  b.cones += campIsWon(g, def) && !(rec.beaten && !rec.passed) ? 4 : 2; bagSave(b); return GXC.finish(g);
}
function campInit() {
  if (!window.GXC || !window.CAMPAIGN) return;
  campFill();
  GXC.init({
    game: 'wildmark', data: window.CAMPAIGN, journey: Object.assign({}, WM_PLACE, campHooks), startChapter: campStart, isWon: campIsWon, metrics: campMetrics,
    onExit: function () { UI.camp = null; UI.mode = 'quick'; UI.sv = 'title'; showTitle(); },
    scores: function (g) { return (g.res || WM.final(g)).map(function (x) { return x.total; }); },
    seats: function (g) { return g.seats.map(function (s, i) { return { name: s.name, me: i === 0, ai: s.ai || undefined }; }); }
  });
  WMF.wear(bag()); campTell();
  var open = GXC.open; GXC.open = function () { campFill(); open(); };
}
// menu section chips: show which section was picked (the shared chips only scroll)
if (typeof document !== 'undefined') document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.gx-set-nav .gx-chip'); if (!b) return; [].forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-current', x === b ? 'true' : 'false'); }); }, true);
