/* Redline Rally Story mode: the shared chapter map (gx-campaign.js) wired to this game. Data: campaign.json, design: CAMPAIGN-DESIGN.md.
   A chapter is a normal race (the game's own rules) with the chapter's track, laps, rivals and skill (setup.field: the others, when the named rival is better than they are), plus an optional twist (upgrades, corner limits -1, 4 starting heat). */
UI.cmpDef = null;
function campPlace(g) { var me = g.cars.filter(function (c) { return c.human; })[0] || g.cars[0]; return rankList(g).indexOf(me.i) + 1; }
function campWon(g, def) { def = def || UI.cmpDef; return !!(g && g.over && campPlace(g) <= ((def && def.goal && def.goal.value) || 1)); }
function campMetrics(g) { var me = g.cars.filter(function (c) { return c.human; })[0] || g.cars[0]; return { won: campWon(g), place: campPlace(g), heat: me.stats.heat, spins: me.stats.spins, slips: me.stats.slips, rounds: g.round }; }
function campInit() {
  if (typeof GXC === 'undefined' || !window.CAMPAIGN) return;
  GXC.init({
    game: 'redline-rally', data: window.CAMPAIGN,
    startChapter: function (def) {
      var s = def.setup || {}, tw = def.twist && def.twist.id; UI.cmpDef = def;
      startGame({ track: s.track, laps: s.laps, opp: s.opp, hum: 1, rival: { drv: def.opponent.cast, lvl: def.opponent.aiLevel }, diff: s.field || def.opponent.aiLevel, upg: !!s.upg || tw === 'upgrades',
        climit: tw === 'tight' ? (def.twist.param || -1) : 0, lowheat: tw === 'lowheat', cmp: { id: def.id } });
    },
    isWon: function (g, def) { return campWon(g, def); },
    metrics: campMetrics,
    onExit: function () { UI.cmpDef = null; showTitle(); },
    seats: function (g) { return g.cars.map(function (c) { return { name: c.name, me: !!c.human, ai: c.human ? undefined : aiLvl(g, c) }; }); }
  });
}
function campOpen() { if (typeof GXC === 'undefined' || !window.CAMPAIGN) return; closeModal(); GXC.open(); }
function campLine() {   /* under the Journey button */
  try {
    var p = GXC.progress(), ch = window.CAMPAIGN.chapters, n = ch.filter(function (c) { return p.ch[c.id] && p.ch[c.id].beaten; }).length;
    return '<small>' + (n ? n + ' of ' + ch.length + ' races won' : ch.length + ' races, one story') + '</small>';
  } catch (e) { return ''; }
}
campInit();
