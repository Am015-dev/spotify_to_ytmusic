/* The journey: 14 races in four countries (JOURNEY.md, campaign.json) on the shared map kit (shell/gx-journey.js). The place is place.js, the people cast.js, the parts shop.js.
   Every race is the published game; here is only its set-up. How well the rivals plan is the only difficulty: setup.mix, one letter per rival, for easy, medium and hard. */
UI.cmpDef = null;
function campMe(g) { return g.cars.filter(function (c) { return c.human; })[0] || g.cars[0]; }
function campPlace(g) { return rankList(g).indexOf(campMe(g).i) + 1; }
function campWon(g, def) {
  def = def || UI.cmpDef; if (!g || !g.over || !def) return false; var goal = def.goal || {}, me = campPlace(g);
  if (goal.beat) { var foe = g.cars.findIndex(function (c) { return !c.human && c.drv === goal.beat; }); return me < rankList(g).indexOf(foe) + 1; }
  return me <= (goal.place || 1);
}
function campMetrics(g) { var s = campMe(g).stats; return { won: campWon(g), place: campPlace(g), heat: s.heat, spins: s.spins, slips: s.slips, rounds: g.round }; }
function campSetup(def) {   /* the options of newGame for one race */
  var s = def.setup;
  return { full: true, track: s.track, laps: s.laps, n: s.opp + 1, humans: 1, hum: 1, opp: s.opp, diff: 'normal', mix: s.mix[def.level || 'medium'], styles: true, rival: { drv: def.opponent.cast, lvl: 'normal', without: def.opponent.cast === 'bex' ? '' : 'bex' }, garage: s.garage, kit: s.kit ? benchLoad().fit.slice() : undefined, kitSet: s.kitSet, weather: s.weather, road: s.road, event: s.event, cmp: { id: def.id } };
}
var campHooks = {
  markName: 'flag', extra: 'rival', done: 'Ten thousand people, and nobody went home.',
  figure: castFig, me: function () { return castFig('you'); },
  mark: function (on) { var f = on ? '#e2452b' : '#ddd2bb'; return '<path d="M4 19V2" stroke="' + (on ? '#33265a' : '#a99c80') + '" stroke-width="2.4" stroke-linecap="round"/><path d="M5 2.5Q12-.5 21 3V12Q12 8.5 5 12Z" fill="' + f + '"/>'; },
  levelSetup: function (d, l) { var m = d.setup.mix[l]; d.opponent.aiLevel = { g: 'easy', e: 'easy', m: 'normal', n: 'normal', h: 'hard' }[m.charAt(0)]; },
  beforeStop: function (d) { return d.setup.kit ? new Promise(function (go) { benchSheet(go, 'To the start'); }) : null; },
  showReward: function () { return false; },
  buttons: function () { var p = GXC.progress().ch; if (!(p.c4 && p.c4.beaten)) return []; var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Parts, ' + benchLoad().coins + (benchLoad().coins === 1 ? ' coin' : ' coins'); b.onclick = function () { benchSheet(function () { GXC.open(); }); }; return [b]; }
};
function campInit() {
  if (typeof GXC === 'undefined' || !window.CAMPAIGN) return;
  GXC.init({
    game: 'redline-rally', data: window.CAMPAIGN, journey: Object.assign({}, RR_PLACE, campHooks),
    startChapter: function (def) { UI.cmpDef = def; startGame(campSetup(def)); },
    isWon: campWon, metrics: campMetrics,
    onExit: function () { UI.cmpDef = null; showTitle(); },
    seats: function (g) { return g.cars.map(function (c) { return { name: c.name, me: !!c.human, ai: c.human ? undefined : aiLvl(g, c) }; }); }
  });
}
function campOpen() { if (typeof GXC === 'undefined' || !window.CAMPAIGN) return; closeModal(); GXC.open(); }
function campLine() {   /* under the Journey button */
  try { var p = GXC.progress(), ch = window.CAMPAIGN.chapters, k = ch.findIndex(function (c) { return !(p.ch[c.id] && p.ch[c.id].beaten); }); return '<small>' + (k < 0 ? 'all ' + ch.length + ' races done' : k ? 'race ' + (k + 1) + ' of ' + ch.length : ch.length + ' races, four countries') + '</small>'; } catch (e) { return ''; }
}
campInit();
