/* Gloamwar long campaign (Story mode): 48 scenario chapters on the full map, 3 acts, bosses, unlocks, renown, choices, awards.
   Chapter data: window.CAMPAIGN (campaign.json, inlined by build.py). Screens: the shared kit gx-campaign.js (GXC).
   Node-safe core (CAMPX): deal ops, goal check (campCheck, called from engine.js endActions), goal text, metrics, profile.
   Page part: window.CAMP = { open, startChapter, unlocked, profile } and the showResult wrapper for UI.mode === 'camp'. */
var CAMPX = (function () {
  'use strict';
  var X = {};
  var HOLD = { hold: 1, safe: 1 };
  // ---- features taught one by one (chapter.feat lists the new ones; G.scn.feat is the running list)
  X.FEAT = {
    dice: { n: 'Action dice', t: 'Each die is one move. Pick the lit one.' },
    armies: { n: 'Armies', t: 'March soldiers into a town to hold it.' },
    battles: { n: 'Battles', t: 'Attack with more soldiers than they have; both sides roll each round.' },
    company: { n: 'The Relic', t: 'Each die is one move: spend them to walk the Relic east.' },
    cards: { n: 'Cards', t: 'A card bends one rule, once.' },
    politics: { n: 'Nations', t: 'Send envoys to bring a nation to war, one nation at a time.' },
    muster: { n: 'Mustering', t: 'Raise new troops at home.' },
    sieges: { n: 'Sieges', t: 'Strongholds hold out. Attack again to break them.' },
    hunt: { n: 'The hunt', t: 'Night Court dice in the watch box can find the Relic.' },
    lamps: { n: 'Lamps', t: 'A lamp turns one die to any face, once a turn.' },
    heroes: { n: 'Heroes on the map', t: 'Companions can leave the Relic to lead armies.' },
    minions: { n: 'Night Court strategoi', t: 'The Night Court can send its dread strategoi to war.' },
    road: { n: 'The Furnace Road', t: 'At the gate, the Relic climbs the road to the Furnace.' }
  };
  X.featsUpTo = function (data, id) {
    var out = [], ch = data.chapters;
    for (var i = 0; i < ch.length; i++) { (ch[i].feat || []).forEach(function (f) { if (out.indexOf(f) < 0) out.push(f); }); if (ch[i].id === id) break; }
    return out;
  };
  function rn(r) { return typeof REG !== 'undefined' && REG[r] ? REG[r].n : r; }
  function list(a) { a = a.map(rn); return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  // ---- goal text (also used by the tuner when it changes a turn limit)
  X.goalText = function (g, lim, side) {
    var by = ' by the end of turn ' + lim + '.', until = ' until the end of turn ' + lim + '.';
    switch (g.k) {
      case 'road': return g.n <= 0 ? 'Bring the Relic onto the Furnace Road' + by : 'Climb the Furnace Road to step ' + g.n + by;
      case 'taint': return g.own ? 'Corrupt the Relic by ' + g.n + ' with your own hunts' + by + ' Only hunts with your dice in the Watch and riders you sent to where the Relic was last seen count.' : 'Push the Relic\'s corruption to ' + g.n + by;
      case 'vp': return 'Win ' + g.n + ' points of enemy cities and strongholds' + by;
      case 'take': return (g.n && g.n < g.rids.length ? 'Take ' + g.n + ' of ' + list(g.rids) : 'Take ' + list(g.rids)) + by;
      case 'clear': return 'Destroy the army at ' + rn(g.rid) + (g.occ ? ' and stand there' : '') + by;
      case 'war': var nn = (g.nats || [g.nat]).map(function (n) { return typeof NATIONS !== 'undefined' ? NATIONS[n].n : n; });
        if (g.env) return 'Bring ' + nn.join(', then ') + ' to war with ' + g.env + ' envoy steps of your own' + by;   // envoy rule: in that order
        return 'Bring ' + list(nn) + ' to war' + by;
      case 'walk': return 'Walk the Relic ' + g.n + ' steps' + (g.t ? ' with corruption at most ' + g.t : '') + by;
      case 'kill': return 'Strike down ' + g.n + ' companion' + (g.n > 1 ? 's' : '') + (g.own ? ' with your own hunts' : '') + by + (g.own ? ' Only hunts with your dice in the Watch and riders you sent to where the Relic was last seen count.' : '');
      case 'catch': return 'End ' + g.n + ' turns with a Rider on the Relic\'s region' + by;
      case 'hold': return 'Hold ' + list(g.rids) + (g.gar ? ' and keep ' + g.gar + ' soldier' + (g.gar > 1 ? 's' : '') + (g.rids.length > 1 ? ' in each' : ' there') : '') + until;
      case 'safe': return 'Keep the corruption below ' + g.n + (g.w ? ' and walk the Relic ' + g.w + ' steps' : '') + until;
    }
    return 'Win' + by;
  };
  X.isHold = function (g) { return !!HOLD[g.k]; };
  // hunting goals (g.own, optional chapter rule): only corruption / kills from the player's own hunts count (engine: G.F.oc, G.F.ok)
  X.tv = function (G, g) { return g.own ? (G.F.oc || 0) : G.F.taint; };
  X.kv = function (G, g) { return g.own ? (G.F.ok || 0) : COMPANIONS.filter(function (c) { return G.C[c] === 'dead'; }).length; };
  function deadComps(G) { return COMPANIONS.filter(function (c) { return G.C[c] === 'dead'; }).length; }
  X.met = function (G, g, side) {
    switch (g.k) {
      case 'road': return G.F.road >= g.n;
      case 'taint': return X.tv(G, g) >= g.n;
      case 'vp': return vpOf(G, side) >= g.n;
      case 'take': return g.rids.filter(function (r) { return controller(G, r) === side; }).length >= (g.n || g.rids.length);
      case 'clear': return !armyAt(G, g.rid, other(side)) && (!g.occ || !!armyAt(G, g.rid, side));   // g.occ (optional chapter rule): your army must stand there
      case 'war': return (g.nats || [g.nat]).every(function (n) { return G.pol[n].s === 0; }) && (!g.env || ((G.scn && G.scn.env) || 0) >= g.env);   // g.env (optional chapter rule): that many steps must be your own envoys / cards
      case 'kill': return X.kv(G, g) >= g.n;
      case 'catch': return ((G.scn && G.scn.cg) || 0) >= g.n;   // hunting chapters: turns that ended with a Rider on the Relic's region
      case 'walk': return X.walked(G) >= g.n && (!g.t || G.F.taint <= g.t);   // g.t (optional chapter rule): a safe walk, corruption at most t
      case 'hold': return g.rids.every(function (r) { return controller(G, r) === side && (!g.gar || !G.scn || G.turn < G.scn.lim || X.gar(G, r, side) >= g.gar); });   // g.gar (optional chapter rule): that many of your soldiers in each place at the limit
      case 'safe': return G.F.taint < g.n && (!g.w || !G.scn || G.turn < G.scn.lim || X.walked(G) >= g.w);   // g.w (optional): the Relic must also walk w steps by the limit
    }
    return false;
  };
  // steps walked this chapter: the banked turns plus this turn's steps (so the goal chip moves the moment a walk succeeds)
  X.gar = function (G, r, side) { return armyAt(G, r, side) ? units(G.A[r]) : 0; };
  X.walked = function (G) { var s = G.scn || {}; return (s.walk || 0) + (s.wt === G.turn ? 0 : (G.F.moved || 0)) + Math.max(0, G.F.road); };   // road steps count too
  X.limText = function (t, lim) { return String(t || '').replace(/turn \d+/g, 'turn ' + lim); };   // goal text always shows the chapter's real turn limit
  function end(G, side, why) { G.win = { side: side, why: why }; G.phase = 'over'; log(G, side, why === 'scn' ? 'Chapter goal met' : 'Chapter lost', 'win'); return true; }
  // called at the end of every turn (engine.js endActions) when G.scn is set
  X.check = function (G) {
    var s = G.scn; if (!s || G.win) return false;
    if (s.goal.k === 'catch' && s.ct !== G.turn) { s.ct = G.turn; if (G.F.road < 0 && riderRegions(G).indexOf(G.F.loc) >= 0) s.cg = (s.cg || 0) + 1; }
    if (s.wt !== G.turn) { s.walk = (s.walk || 0) + (G.F.moved || 0); s.wmax = Math.max(s.wmax || 0, G.F.moved || 0); s.wt = G.turn; if (typeof ARC !== 'undefined') s.paid = ARC.endTurn(G); }
    if (s.surge && G.turn % s.surge === 0) X.surge(G);   // optional chapter rule (off in the base game): the rival's reinforcements keep coming
    if (s.noend) return false;   // the arc sim records trajectories past the goal
    if (s.paths && typeof ARC !== 'undefined') { var r = ARC.check(G, s.side, X.met, X.isHold); if (r.win === true) { s.won = r.p.s; return end(G, s.side, 'scn'); } if (r.win === false) return end(G, other(s.side), 'scnlost'); return false; }
    var me = s.side, ok = X.met(G, s.goal, me);
    if (X.isHold(s.goal)) { if (!ok) return end(G, other(me), 'scnlost'); if (G.turn >= s.lim) return end(G, me, 'scn'); return false; }
    if (ok) return end(G, me, 'scn');
    if (G.turn >= s.lim) return end(G, other(me), 'scnlost');
    return false;
  };
  // ---- surge (optional chapter rule, campaign.json setup.surge = k): at the end of every k-th turn the rival raises one regular, from its own
  // reserves, in its city or stronghold nearest the chapter's goal (or the Relic); a nation at war only. The log says where.
  X.surge = function (G) {
    var s = G.scn, o = other(s.side), g = s.goal, aim = g.rids ? g.rids[0] : g.rid || G.F.loc, best = null, bd = 1e9;
    REGIONS.forEach(function (r) {
      if ((r.set !== 'strong' && r.set !== 'city') || controller(G, r.id) !== o || armyAt(G, r.id, s.side) || !REG[aim]) return;
      var d = dist(r.id, 99)[aim]; if (d == null) return; if (d < bd) { bd = d; best = r.id; }
    });
    if (!best) return;
    var n = NAT_ORDER.filter(function (k) { return natSide(k) === o && atWar(G, k) && G.R[k][0] > 0 && (REG[best].nat === k || !REG[best].nat || natSide(REG[best].nat) !== o); })[0] || NAT_ORDER.filter(function (k) { return natSide(k) === o && atWar(G, k) && G.R[k][0] > 0; })[0];
    if (!n || room(G, best) < 1) return;
    put(G, best, n, 1, 0, 0); log(G, o, 'Reinforcements reach ' + rn(best), 'muster');
  };
  // ---- deal: ops are JSON arrays applied to a fresh game (units move between the board and the reserves, so counts stay true)
  function take(G, n, i, k) { var m = Math.min(k, G.R[n][i]); G.R[n][i] -= m; return m; }
  function room(G, rid) { var a = G.A[rid]; return 10 - (a ? units(a) : 0); }
  function put(G, rid, n, r, e, l) {
    r = take(G, n, 0, Math.min(r || 0, room(G, rid))); e = take(G, n, 1, Math.min(e || 0, room(G, rid) - r)); l = take(G, n, 2, l || 0);
    if (r + e + l) addUnits(G, 'A', rid, n, r, e, l);
  }
  function cut(G, rid, n, r, e, l) {
    var a = G.A[rid]; if (!a) return;
    Object.keys(a).forEach(function (k) {
      if (n && k !== n) return; var x = a[k];
      var dr = r == null ? x[0] : Math.min(r, x[0]), de = e == null ? x[1] : Math.min(e, x[1]), dl = l == null ? x[2] : Math.min(l, x[2]);
      x[0] -= dr; x[1] -= de; x[2] -= dl; G.R[k][0] += dr; G.R[k][1] += de; G.R[k][2] += dl;
    });
    clean(G, rid);
  }
  X.op = function (G, o) {
    var k = o[0];
    if (k === 'put') put(G, o[1], o[2], o[3], o[4], o[5]);
    else if (k === 'cut') cut(G, o[1], o[2] || null, o[3], o[4], o[5]);
    else if (k === 'cap') { cut(G, o[1]); var own = ownerSide(o[1]); if (own === o[2]) delete G.ctl[o[1]]; else G.ctl[o[1]] = o[2]; if (o[3]) put(G, o[1], o[3], o[4], o[5], o[6]); }
    else if (k === 'pol') { G.pol[o[1]].s = o[2]; if (o[3] != null) G.pol[o[1]].a = !!o[3]; }
    else if (k === 'taint') G.F.taint = Math.max(0, Math.min(11, o[1]));
    else if (k === 'comp') { G.F.loc = o[1]; G.F.prog = o[2] || 0; G.F.road = o[3] == null ? -1 : o[3]; G.F.hid = true; }
    else if (k === 'dead') { G.C[o[1]] = 'dead'; fixGuide(G); }
    else if (k === 'out') { G.C[o[1]] = o[2]; fixGuide(G); }
    else if (k === 'minion') { G.C[o[1]] = o[2]; G.minionSeen = 1; }
    else if (k === 'cards') { for (var i = 0; i < o[2]; i++) if (!drawCard(G, o[1], o[1] + (i % 2 ? 'S' : 'C'))) drawCard(G, o[1], o[1] + (i % 2 ? 'C' : 'S')); }
    else if (k === 'lamps') { G.lamps[o[1]] = Math.max(0, G.lamps[o[1]] + o[2]); G.lampCap = Math.max(G.lampCap || 3, G.lamps.D + G.lamps.G); }   // a chapter or the Spare lamp upgrade can start with more than the 3 lamps of the full game
  };
  function sideUnits(G, side) { var u = 0; Object.keys(G.A).forEach(function (r) { var a = G.A[r]; for (var n in a) if (natSide(n) === side) u += a[n][0] + a[n][1]; }); return u; }
  X.sideUnits = sideUnits;
  // up = upgrades {vet, cards, lamp, rank}; flags = choice flags {id: 'a'|'b'}
  X.deal = function (G, c, flags, up, feats) {
    var side = c.setup.side;
    (c.ops || []).forEach(function (o) { X.op(G, o); });
    (c.ifs || []).forEach(function (f) { var v = (flags && flags[f.f]) || f.def || 'a'; (f[v] || []).forEach(function (o) { X.op(G, o); }); });
    // the chapter's own start (campaign.json stage): where the Lantern sets out and the rival band its story names
    var sg = c.stage || {};
    if (sg.lan) X.op(G, ['comp', sg.lan, 0]);
    if (sg.cut) X.op(G, sg.cut);   // the band comes from that garrison (the story moved those men)
    if (sg.foe) X.op(G, sg.foe);
    up = up || {};
    var home = side === 'D' ? ['citadel', 'au'] : ['blackgate', 'pt'];
    if (up.vet) X.op(G, ['put', home[0], home[1], 0, up.vet, 0]);
    if (up.cards) X.op(G, ['cards', side, up.cards]);
    if (up.lamp && side === 'D') X.op(G, ['lamps', 'D', up.lamp]);
    if (up.rank) { if (side === 'D') { if (G.F.road < 0) G.F.prog += 1; if (up.rank > 1) G.F.taint = Math.max(0, G.F.taint - 1); } else X.op(G, ['put', 'blackgate', 'pt', 0, 0, up.rank]); }
    G.scn = { id: c.id, side: side, goal: c.goal, lim: c.setup.lim, huntMax: c.setup.huntMax || 0, surge: c.setup.surge || 0, calm: !!c.setup.calm, feat: feats || [], u0: sideUnits(G, side),
      cam: sg.cam || (sg.lan || null), marks: sg.mark ? [{ region: sg.mark.region, kind: sg.mark.kind, label: sg.mark.label }] : [] };
    if (typeof ARC !== 'undefined') ARC.deal(G, c);   // fronts, the event card and the three paths (arc.js)
    // a nation's step count may sit at 1 only if it is awake, or the track would stall; wake those
    NAT_ORDER.forEach(function (n) { if (G.pol[n].s < 3 && natSide(n) === 'G') G.pol[n].a = true; });
  };
  X.metrics = function (G) {
    var s = G.scn || {}, me = s.side || 'D', won = !!(G.win && G.win.side === me);
    return { won: won, spare: won ? Math.max(0, (s.lim || 0) - G.turn) : 0, taint: G.F.taint, comps: COMPANIONS.filter(function (c) { return G.C[c] === 'F' || REG[G.C[c]]; }).length,
      vp: vpOf(G, me), wins: G.stats['w' + me] || 0, cards: G.stats['c' + me] || 0, caps: G.stats['k' + me] || 0, keep: s.u0 ? Math.round(100 * sideUnits(G, me) / s.u0) : 100, road: G.F.road, turn: G.turn, walk1: s.wmax || 0 };
  };
  // ---- profile: renown, upgrades, choice flags, awards, features (one localStorage key)
  X.KEY = 'gw-camp-v1';
  X.blank = function () { return { v: 1, renown: 0, spent: 0, up: { vet: 0, cards: 0, lamp: 0, rank: 0 }, flags: {}, ach: {}, feats: [], fails: {}, stars: {} }; };
  X.load = function (store) { var p = null; try { p = JSON.parse(store.getItem(X.KEY)); } catch (e) { } if (!p || p.v !== 1) p = X.blank(); var b = X.blank(); for (var k in b) if (p[k] == null) p[k] = b[k]; return p; };
  X.save = function (store, p) { try { store.setItem(X.KEY, JSON.stringify(p)); return true; } catch (e) { return false; } };
  X.UPS = {
    vet: { n: 'Veteran guard', t: '+1 cataphract at your home stronghold each chapter.', cost: [40, 80, 140], max: 3 },
    cards: { n: 'War chest', t: '+1 card in hand at the start.', cost: [50, 110], max: 2 },
    lamp: { n: 'Spare lamp', t: '+1 lamp in Empire chapters.', cost: [60], max: 1 },
    rank: { n: 'Hero rank', t: 'Empire: the Relic starts 1 step ahead, then 1 less corruption. Night Court: +1 Lamp Wraith.', cost: [70, 150], max: 2 }
  };
  X.buy = function (p, k) { var u = X.UPS[k], lv = p.up[k] || 0; if (!u || lv >= u.max) return false; var c = u.cost[lv]; if (p.renown - p.spent < c) return false; p.spent += c; p.up[k] = lv + 1; return true; };
  X.ACH = [
    ['first', 'First light', 'Win your first chapter.'], ['gloam', 'Other side', 'Win a chapter as the Night Court.'],
    ['boss1', 'Marshal broken', 'Beat the Act 1 boss.'], ['boss2', 'Lamp snuffed', 'Beat the Act 2 boss.'], ['boss3', 'Night lifts', 'Beat the final boss.'],
    ['clean', 'Flawless act', 'Win every chapter of an act without a loss.'], ['three', 'Full marks', 'Get 3 stars on a chapter.'],
    ['hoard', 'Star hoard', 'Collect 60 stars.'], ['road', 'On the road', 'Win with the Relic on the Furnace Road.'], ['kiln', 'Unmade', 'Unmake the Relic in the Furnace.'],
    ['pure', 'Clean hands', 'Win an Empire chapter with no corruption.'], ['walls', 'Walls breached', 'Take a stronghold.'], ['swift', 'Swift', 'Win with 4 turns to spare.'],
    ['fellows', 'All together', 'Win an Empire chapter with all seven companions.'], ['hunter', 'Hunter', 'Push the corruption to 8 or more as the Night Court.'],
    ['veteran', 'Outfitted', 'Buy your first upgrade.'], ['decider', 'Hard choices', 'Make every campaign choice.'], ['renown', 'Legend', 'Earn 600 renown.']
  ];
  // awards earned by a finished game (pure: returns the new ids)
  X.awards = function (p, G, c, won, data) {
    var got = [], add = function (k) { if (!p.ach[k]) { p.ach[k] = 1; got.push(k); } }, me = c.setup.side;
    if (won) {
      add('first'); if (me === 'G') add('gloam'); if (c.boss) add('boss' + c.act);
      if (G.F.road >= 0 && me === 'D') add('road'); if (G.win && G.win.why === 'kiln') add('kiln');
      if (me === 'D' && G.F.taint === 0) add('pure'); if (me === 'D' && COMPANIONS.every(function (k) { return G.C[k] === 'F'; })) add('fellows');
      if ((c.setup.lim - G.turn) >= 4) add('swift');
      var inAct = data.chapters.filter(function (x) { return x.act === c.act; });
      if (inAct.every(function (x) { return p.stars[x.id] && !p.fails[x.id]; })) add('clean');
    }
    if (me === 'G' && G.F.taint >= 8) add('hunter');
    if ((G.log || []).some(function (l) { return l.k === 'capture' && l.s === me && /Night Court takes|Empire takes/.test(l.x) && REGIONS.some(function (r) { return r.set === 'strong' && l.x.indexOf(r.n + ' (') >= 0; }); })) add('walls');
    var tot = 0; for (var k in p.stars) tot += p.stars[k]; if (Object.keys(p.stars).some(function (k) { return p.stars[k] >= 3; })) add('three'); if (tot >= 60) add('hoard');
    if (p.renown >= 600) add('renown');
    var chs = data.chapters.filter(function (x) { return x.choice; }); if (chs.length && chs.every(function (x) { return p.flags[x.choice.f]; })) add('decider');
    return got;
  };
  return X;
})();
// chapter-only envoy count (goal.env): political steps the chapter's side made with its own dice or cards; steps forced by the rival's attacks do
// not count. Base game untouched (no G.scn).
// Ordered: only a step on the first listed nation not yet at war counts (raise them one after another, in the goal's order).
CAMPX.envGoal = function (s) { var g = s.paths ? (s.paths.filter(function (p) { return p.goal.k === 'war' && p.goal.env; })[0] || {}).goal : s.goal; return g && g.k === 'war' && g.env ? g : null; };
CAMPX.envNext = function (G, g) { return (g.nats || [g.nat]).filter(function (n) { return G.pol[n].s > 0; })[0] || null; };
if (typeof polStep === 'function') (function () { var ps0 = polStep; polStep = function (G, n, k, why) { var b = G.pol[n].s, s = G.scn, g = s && CAMPX.envGoal(s), nx = g && CAMPX.envNext(G, g); ps0(G, n, k, why); if (g && n === nx && b > G.pol[n].s && (why === 'dip' || why === 'card')) s.env = (s.env || 0) + b - G.pol[n].s; }; })();
function campCheck(G) { return CAMPX.check(G); }
if (typeof module !== 'undefined' && module.exports) module.exports = CAMPX;

// ================================================================== page
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  var DATA = window.CAMPAIGN; if (!DATA) return;
  var X = CAMPX, store = window.localStorage, PROF = null, PEND = [];
  function prof() { if (!PROF) { try { PROF = X.load(store); } catch (e) { PROF = X.blank(); } } return PROF; }
  function keep() { try { X.save(store, PROF); } catch (e) { } }
  function byId(id) { for (var i = 0; i < DATA.chapters.length; i++) if (DATA.chapters[i].id === id) return DATA.chapters[i]; return null; }
  // new features join the chapter intro as its first line
  DATA.chapters.forEach(function (c) {
    if (!(c.feat || []).length || c._featLine) return; c._featLine = 1;
    var t = 'New: ' + c.feat.map(function (f) { return X.FEAT[f].n; }).join(', ') + '. ' + X.FEAT[c.feat[0]].t;
    if (c.intro.length >= 4) c.intro.pop(); c.intro.unshift({ who: 'narrator', text: t });
  });
  var css = '.gwc-x{position:absolute;inset:0;z-index:7;background:rgba(20,12,6,.55);display:flex;align-items:flex-end;justify-content:center}' +
    '.gwc-x .gxc-sheet{position:relative;max-height:90%;font-size:15px}.gwc-up{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--gxc-line)}' +
    '.gwc-up div{flex:1 1 auto;min-width:0}.gwc-up b{display:block;font-size:16px}.gwc-up small{display:block;font-size:14px;color:var(--gxc-dim);line-height:1.3}' +
    '.gwc-up .gxc-btn{min-width:96px;flex:0 0 auto}.gwc-up .gxc-btn:disabled{opacity:.45;box-shadow:none;cursor:default}.gwc-ach{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:8px 0}' +
    '.gwc-ach div{border:2px solid var(--gxc-line);border-radius:10px;padding:6px 8px;font-size:14px;line-height:1.25;opacity:.55}.gwc-ach div.on{opacity:1;border-color:#b98a52;background:rgba(242,185,59,.18)}' +
    '.gwc-ach b{display:block;font-size:14px}.gwc-tabs{display:flex;gap:8px;margin:6px 0}.gwc-tabs .gxc-btn{flex:1 1 0;min-width:0}.gwc-tabs .gxc-btn.on{background:#c9662a;color:#fff8ec}' +
    '.gwc-ch{display:flex;flex-direction:column;gap:10px;margin-top:10px}.gwc-ch .gxc-btn{text-align:left;white-space:normal;line-height:1.3;padding:10px 14px}.gwc-ch small{display:block;font-weight:400;font-size:14px}' +
    '.gwc-ren{font-weight:700;color:#7a4a12}.gxc-lock svg{width:16px;height:16px;display:block}.gwc-pt{width:100%;height:100%;display:grid;place-items:center}.gwc-pt svg{width:62%;height:62%}' +
    '#gwmarks{position:absolute;inset:0;pointer-events:none;z-index:2}.gw-mark{position:absolute;transform:translate(-50%,-100%);display:flex;align-items:center;gap:4px;white-space:nowrap;padding:2px 9px 3px 5px;' +
    'font:700 13px/1.2 "Alegreya Sans",Arial,sans-serif;color:#fff4dc;background:#6e2a12;border:1.5px solid #f2c879;border-radius:999px;box-shadow:0 3px 8px rgba(0,0,0,.5)}' +
    '.gw-mark svg{width:18px;height:18px;flex:0 0 auto}.gw-mark:after{content:"";position:absolute;left:50%;bottom:-7px;margin-left:-5px;border:5px solid transparent;border-top-color:#f2c879;border-bottom:0}' +
    '.gxh-rx{white-space:pre-line}' +
    '@media (min-width:900px){.gwc-x .gxc-sheet{font-size:16px}.gw-mark{font-size:16px}.gw-mark svg{width:22px;height:22px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function svgIcon(name, fill) { return '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="' + (ICONS[name] || ICONS.lantern) + '" fill="' + (fill || '#f6e9c8') + '"/></svg>'; }
  function portrait(who, size, c) {
    var cs = (DATA.cast || {})[who] || (c && c.icon ? c : null) || DATA.cast.narrator;
    var d = document.createElement('div'); d.className = 'gwc-pt'; d.style.background = cs.color || '#5a3a20'; d.innerHTML = svgIcon(cs.icon); return d;
  }
  var LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1v11H6V10zm2 0h6V7a3 3 0 0 0-6 0z" fill="#2a1d10"/></svg>';
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function bt(cls, txt, on) { var b = el('button', 'gxc-btn ' + (cls || ''), txt); b.type = 'button'; b.addEventListener('click', on); return b; }
  // a sheet over the kit's overlay (camp panel, choices)
  function panel(fill) {
    var host = document.querySelector('.gxc') || document.body, x = el('div', 'gwc-x'), sh = el('div', 'gxc-sheet');
    x.appendChild(sh); host.appendChild(x);
    var close = function () { if (x.parentNode) x.parentNode.removeChild(x); };
    x.addEventListener('click', function (e) { if (e.target === x && !x.dataset.lock) close(); });
    fill(sh, close, x); return close;
  }
  function campPanel(tab) {
    panel(function (sh, close) {
      var p = prof();
      sh.appendChild(el('h3', null, 'War camp'));
      sh.appendChild(el('p', 'gwc-ren', 'Renown to spend: ' + (p.renown - p.spent) + ' (earned ' + p.renown + ')'));
      var tabs = el('div', 'gwc-tabs'), body = el('div');
      var show = function (t) {
        tabs.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === t); }); body.innerHTML = '';
        if (t === 'up') Object.keys(X.UPS).forEach(function (k) {
          var u = X.UPS[k], lv = p.up[k] || 0, row = el('div', 'gwc-up'), d = el('div');
          d.appendChild(el('b', null, u.n + ' ' + lv + '/' + u.max)); d.appendChild(el('small', null, u.t)); row.appendChild(d);
          var cost = u.cost[lv], b = bt(lv >= u.max ? 'ghost' : 'go', lv >= u.max ? 'Full' : cost + ' renown', function () { if (X.buy(p, k)) { if (!p.ach.veteran) p.ach.veteran = 1; keep(); close(); campPanel('up'); } });
          b.disabled = lv >= u.max || p.renown - p.spent < cost; row.appendChild(b); body.appendChild(row);
        });
        else {
          var g = el('div', 'gwc-ach'), n = 0;
          X.ACH.forEach(function (a) { var on = !!p.ach[a[0]]; if (on) n++; var d = el('div', on ? 'on' : ''); d.appendChild(el('b', null, a[1])); d.appendChild(document.createTextNode(a[2])); g.appendChild(d); });
          body.appendChild(el('p', 'gxc-dim', n + ' of ' + X.ACH.length + ' awards')); body.appendChild(g);
        }
      };
      [['up', 'Upgrades'], ['ach', 'Awards']].forEach(function (t) { var b = bt('ghost', t[1], function () { show(t[0]); }); b.dataset.t = t[0]; tabs.appendChild(b); });
      sh.appendChild(tabs); sh.appendChild(body); show(tab || 'up');
      var c = bt('ghost', 'Close', close); c.setAttribute('data-gxc-esc', ''); c.style.marginTop = '10px'; sh.appendChild(c);
    });
  }
  function choose(c) {
    return new Promise(function (done) {
      var q = c.choice, p = prof(); if (!q || p.flags[q.f]) return done();
      panel(function (sh, close, x) {
        x.dataset.lock = '1';
        sh.appendChild(el('h3', null, 'A choice')); sh.appendChild(el('p', null, q.q));
        var box = el('div', 'gwc-ch');
        ['a', 'b'].forEach(function (k) { var b = bt(k === 'a' ? 'go' : 'ghost', '', function () { p.flags[q.f] = k; keep(); close(); done(); }); b.appendChild(el('b', null, q[k][0])); b.appendChild(el('small', null, q[k][1])); box.appendChild(b); });
        sh.appendChild(box);
      });
    });
  }
  function headButtons() { var b = el('button', 'gxc-ib', 'Camp'); b.type = 'button'; b.setAttribute('aria-label', 'War camp: upgrades and awards'); b.addEventListener('click', function () { campPanel('up'); }); return [b]; }
  function startCh(def) {
    var p = prof(), feats = X.featsUpTo(DATA, def.id);
    feats.forEach(function (f) { if (p.feats.indexOf(f) < 0) p.feats.push(f); }); keep();
    var c = JSON.parse(JSON.stringify(byId(def.id))); c.setup = def.setup; c.easy = def.easy;
    c.goal.text = X.limText(c.goal.text, c.setup.lim);   // the easier mode's limit came in def.setup (GXC.play below)
    startGame({ side: c.setup.side, level: def.opponent.aiLevel, seed: (Date.now() & 0x7fffffff), mode: 'camp', noGoal: true, deal: function (G) { X.deal(G, c, p.flags, p.up, feats); } });
    try { if (G.scn && G.scn.cam) MV.focus(G.scn.cam, MV.k0, false); } catch (e) { }   // open on this chapter's part of the map
  }
  GXC.init({
    game: 'gloamwar', data: DATA, startChapter: startCh, portrait: portrait, headButtons: headButtons,
    isWon: function (G) { return !!(G.win && G.scn && G.win.side === G.scn.side); },
    metrics: function (G) { return X.metrics(G); },
    onExit: function () { try { showTitle(); } catch (e) { } },
    scores: function (G) { return [vpOf(G, G.scn ? G.scn.side : 'D'), vpOf(G, G.scn ? other(G.scn.side) : 'G')]; },
    seats: function (G) { var d = GXC.active(); return [{ name: 'You', me: true }, { name: d ? d.opponent.name : 'Rival', ai: d ? d.opponent.aiLevel : 'normal' }]; }
  });
  // easier mode: the kit's goal card and the game read the same turn limit (2 more turns, or 1 fewer to hold)
  var play0 = GXC.play;
  GXC.play = function (id, opt) {
    var c = byId(id); if (!c || !(opt && opt.easy)) return play0.apply(this, arguments);
    var t = c.goal.text, e = c.easier = c.easier || {}, s0 = e.setup, lim = c.setup.lim + (X.isHold(c.goal) ? -1 : 2);
    e.setup = Object.assign({}, s0 || {}, { lim: lim }); c.goal.text = X.limText(t, lim);
    try { return play0.apply(this, arguments); } finally { c.goal.text = t; if (s0) e.setup = s0; else delete e.setup; }
  };
  var open0 = GXC.open;
  GXC.open = function () {
    var r = open0.apply(this, arguments);
    try { document.querySelectorAll('.gxc-lock').forEach(function (l) { l.innerHTML = LOCK; }); } catch (e) { }
    return r;
  };
  var res0 = GXC.result;
  GXC.result = function (r) { if (PEND.length) { r.unlocks = (r.unlocks || []).concat(PEND); PEND = []; } return res0.call(GXC, r); };
  var show0 = showResult;
  showResult = function () {
    if (UI.mode !== 'camp' || !GXC.active()) return show0.apply(this, arguments);
    if (UI.ended) return; UI.ended = true;
    var def = GXC.active(), c = byId(def.id), p = prof(), won = !!(G.win && G.scn && G.win.side === G.scn.side);
    try { sfx(won ? 'win' : 'lose'); } catch (e) { }
    try { if (window.GXH) GXH.hide(); } catch (e) { }
    // stars as the kit will count them, for renown
    var m = X.metrics(G), stars = 0;
    if (won) { stars = 1; for (var i = 1; i < def.stars.length; i++) if (GXC.testStar(def.stars[i].test, m)) stars++; stars = Math.min(stars, def.maxStars || 3); }
    var best = p.stars[c.id] || 0;
    if (won) {
      var gain = 10 * Math.max(0, stars - best) + (best ? 2 : 10) + (c.boss && !best ? 25 : 0);
      p.renown += gain; p.stars[c.id] = Math.max(best, stars);
      PEND.push({ type: 'renown', text: '+' + gain + ' renown (spend it in the Camp)' });
    } else p.fails[c.id] = (p.fails[c.id] || 0) + 1;
    X.awards(p, G, c, won, DATA).forEach(function (k) { var a = X.ACH.filter(function (x) { return x[0] === k; })[0]; PEND.push({ type: 'award', text: a[1] + ': ' + a[2] }); });
    var nx = DATA.chapters[DATA.chapters.indexOf(c) + 1];
    if (won && !best && nx) X.featsUpTo(DATA, nx.id).filter(function (f) { return p.feats.indexOf(f) < 0; }).forEach(function (f) { PEND.push({ type: 'feature', text: 'Next: ' + X.FEAT[f].n }); });
    keep();
    setTimeout(function () {
      GXC.finish(G, { won: won, turns: G.turn }).then(function () {
        if (won && c.choice && !p.flags[c.choice.f] && document.querySelector('.gxc.gxc-map-on')) choose(c).then(function () { X.awards(p, G, c, won, DATA); keep(); });
      });
    }, 300);
  };
  // ---- the chapter's own corner of the map: the camera opens there; its board object (G.scn.marks) is pinned over the region
  // until the board draws marks itself (set window.GW_BOARD_MARKS = true there to switch this fallback off)
  var MKI = { bell: 'tower', lamp: 'candle', cart: 'bindle', forge: 'hammer', granary: 'wheat', bridge: 'fort', boat: 'ship', banner: 'shield', grave: 'tomb', ice: 'crystal',
    gate: 'fort', tower: 'tower', wood: 'pine', chest: 'key', candle: 'candle', ash: 'fire', crown: 'crown', fern: 'forest', mitten: 'foot' };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function drawMarks() {
    var b = document.getElementById('board'); if (!b) return;
    var box = document.getElementById('gwmarks'), ms = (window.G && G.scn && G.scn.marks) || [];
    if (!ms.length || window.GW_BOARD_MARKS) { if (box) box.innerHTML = ''; return; }
    if (!box) { box = el('div'); box.id = 'gwmarks'; box.setAttribute('aria-hidden', 'true'); b.appendChild(box); }
    var B = b.getBoundingClientRect(), h = '';
    ms.forEach(function (m) {
      var e = document.getElementById('rg-' + m.region); if (!e) return; var q = e.getBoundingClientRect(); if (!q.width) return;
      var x = (q.left + q.right) / 2 - B.left, y = q.top + q.height * 0.4 - B.top; if (x < 20 || y < 30 || x > B.width - 20 || y > B.height - 10) return;
      h += '<span class="gw-mark" data-rid="' + esc(m.region) + '" data-kind="' + esc(m.kind) + '" style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px">' + svgIcon(MKI[m.kind] || 'lantern', '#f2c879') + esc(m.label) + '</span>';
    });
    box.innerHTML = h;
  }
  if (window.MV && MV.apply) { var apply0 = MV.apply, mq = 0; MV.apply = function () { var r = apply0.apply(this, arguments); if (!mq) mq = requestAnimationFrame(function () { mq = 0; try { drawMarks(); } catch (e) { } }); return r; }; }
  // ---- Help's first page in a chapter: 'This chapter' (goal, how, how to lose) before the full-game rules
  var HOW = {
    walk: 'Use an Envoy die to walk the Relic one step at a time. Walk when the hunt is weak; hide it again after it is found.',
    road: 'Walk the Relic to Mavropyle or Phasma Pass, then climb the Furnace Road one step per Envoy die.',
    taint: 'Send dice to the hunt. Every time the hunt finds the Relic, its corruption goes up.',
    vp: 'March armies into the Empire\'s cities (1 point) and strongholds (2 points) and win the battles there.',
    take: 'Gather a strong army next to the place, then attack with a March or Legion die until it falls.',
    clear: 'Attack that army with bigger armies until none of it is left.',
    war: 'Use Levy dice on those nations until they reach At War.',
    kill: 'Chase the Relic. Each time the hunt finds it, a companion may fall.',
    own: 'Use a Character die to send riders where the Relic was last seen (next to it counts; on the Furnace Road, its gate), and keep at least one of your dice in the Watch. Only those hunts count, at most 2 each.',
    hold: 'Keep an army in each of those places and strike enemy armies that march next to them.',
    safe: 'Walk the Relic only when the hunt is weak. Banking the steps in an Empire city heals 1 corruption.'
  };
  function chapterHelp(g) {
    var s = g.scn, k = s.goal.k, lim = s.lim, lose = k === 'hold' ? 'You lose at once if the rival takes one of those places.' : k === 'safe' ? 'You lose at once if the corruption reaches ' + s.goal.n + '.' :
      'You lose if turn ' + lim + ' ends first' + (s.side === 'D' ? ', or if the Relic\'s corruption reaches 12.' : '.');
    if (s.paths) lose = 'You lose if turn ' + lim + ' ends before any way is done, or if the Relic\'s corruption reaches 12.';
    var ex = '';
    if (s.paths) ex += '\nThree plans: rush the Relic (Envoy dice walk it), hold the walls (armies guard the places), raise the nations (Levy dice bring nations to war). Any one wins.';
    if (s.arc && s.arc.fronts && s.arc.fronts.length) ex += '\nFronts: ' + s.arc.fronts.map(function (f) { return f.n + ' (Empire holds it: ' + ARC.FRONT[f.k].D + '; Night Court holds it: ' + ARC.FRONT[f.k].G + ')'; }).join('; ') + '. The war table offers to strike, seize or reinforce them.';
    if (s.arc && s.arc.ev) ex += '\nTurn ' + s.arc.ev.t + ': an event card asks you to choose. Each choice changes the rest of the chapter.';
    if (s.side === 'D') ex += '\nPower at a price: at corruption 2 or more you may burn the trail once a turn (the Watch rolls 1 die fewer, corruption +1).';
    return 'Goal: ' + s.goal.text + '\nHow: ' + (s.goal.own ? HOW.own : HOW[k] || '') + '\nHow to lose: ' + lose + ex + '\nDanger: the hunt adds corruption each time it finds the Relic. At 12 the Relic is lost.';
  }
  if (typeof RULES !== 'undefined' && RULES.unshift) {
    var CH = {}; RULES.unshift(CH);
    Object.defineProperty(CH, 'phase', { get: function () { var on = window.G && G.scn && UI.mode === 'camp'; return on ? [typeof phaseId === 'function' ? phaseId() : null, 'act', 'company', 'hunt', 'battle', 'damage'] : '__off'; } });
    var camp = function () { return !!(window.G && G.scn && UI.mode === 'camp'); };
    Object.defineProperty(CH, 'title', { get: function () { if (!camp()) return 'This game'; var d = GXC.active(); return 'This chapter' + (d ? ': ' + d.title : ''); } });
    Object.defineProperty(CH, 'text', { get: function () { if (camp()) return chapterHelp(G); var me = window.UI && UI.side === 'G' ? 'G' : 'D';   // a quick game: your side's goal and the one habit that matters
      return me === 'D' ? 'You lead the Empire.\nGoal: carry the Relic to the Furnace and unmake it, or take 4 points of Night Court cities.\nHow: walk when the Watch is weak (the % on each walk), and keep armies in your cities.\nThe lit move is a safe pick; every option says what it costs.'
        : 'You lead the Night Court.\nGoal: raise the Relic\'s corruption to 12 with the Watch, or take 10 points of Empire cities.\nHow: each die you send to the Watch raises the chance to find it, but is one die less for your armies.\nThe lit move is a safe pick; every option says what it costs.'; } });
    CH.pic = function () { return '<div class="rpic" style="display:flex;gap:6px;align-items:center;justify-content:center">' + svgIcon('lantern', '#9a2117').replace('<svg', '<svg width="40" height="40"') + '</div>'; };
  }
  // ---- end screen: the win's peak. Unlocks stand open as 2-3 big icons that pop in, a companion speaks one line, a light burst behind
  // them (skipped under ?fast / nofx / reduced motion); the rest of the unlocks follow as plain lines.
  var UICO = { 'new': 'lantern', feature: 'key', award: 'crown', renown: 'laurel', title: 'eagle' };
  var WINL = { walk: 'Steps behind us, lad. Trim the wick and keep walking.', road: 'One more stair climbed. The Furnace is listening.', war: 'They heard us. Their banners are up.',
    take: 'It is ours. Hold it, and the road stays open.', hold: 'We held. Tonight they count their dead, not ours.', clear: 'That army is gone. The way is clear.',
    vp: 'The map is turning our colour.', taint: 'The Relic is heavy with it now.', kill: 'One less companion at the Relic.', safe: 'Still clean. Keep it that way.' };
  var calmFx = function () { try { return (window.UI && UI.fast) || document.documentElement.classList.contains('nofx') || matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } };
  var css2 = '.gwu-row{display:flex;gap:10px;justify-content:center;margin:8px 0 6px;position:relative}.gwu-i{flex:1 1 0;max-width:150px;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;font-size:14px;line-height:1.25;font-weight:700}' +
    '.gwu-ic{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 40% 35%,#fff1c4,#e2a83c 60%,#a8641c);box-shadow:0 0 0 3px #f6dc9a,0 6px 16px rgba(120,60,10,.45)}' +
    '.gwu-ic svg{width:60%;height:60%}.gwu-rest{font-size:14px;margin-top:4px}.gwu-rest div{padding:2px 0}.gwu-say{display:flex;gap:10px;align-items:center;text-align:left;margin:8px 0 2px}.gwu-say .gwc-pt{width:48px;height:48px;border-radius:50%;flex:0 0 auto}' +
    '.gwu-say b{display:block;font-size:14px}.gwu-say p{margin:0;font-size:15px;font-style:italic}.gwu-burst{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff6d0 0,rgba(255,214,110,.75) 35%,rgba(255,214,110,0) 70%)}' +
    '@media (min-width:900px){.gwu-i,.gwu-rest,.gwu-say b{font-size:16px}.gwu-say p{font-size:17px}.gwu-ic{width:76px;height:76px}}';
  var st2 = document.createElement('style'); st2.textContent = css2; document.head.appendChild(st2);
  function winSpeaker(c) { var w = ((c && c.intro) || []).concat((c && c.outro) || []).map(function (b) { return b.who; }).filter(function (k) { return k && k !== 'narrator' && COMPANIONS.indexOf(k) >= 0 && (!window.G || !G.C || G.C[k] !== 'dead'); }); return w[0] || 'orrin'; }
  var res1 = GXC.result;
  GXC.result = function (r) {
    (r.unlocks || []).forEach(function (u) { if (u.type === 'title' && /^Feature:\s*/.test(u.text)) { u.type = 'new'; u.text = u.text.replace(/^Feature:\s*/, ''); } });
    var p = res1.apply(GXC, arguments);
    try {
      var ul = document.querySelector('.gxc-unl'), box = document.querySelector('.gxc-res'), def = r.def || GXC.active(), c = def && byId(def.id), us = r.unlocks || [];
      if (ul && us.length && !ul.querySelector('.gwu-row')) {
        var order = ['new', 'feature', 'award', 'renown'], rk = function (t) { var i = order.indexOf(t); return i < 0 ? 9 : i; }, big = us.slice().sort(function (a, b) { return rk(a.type) - rk(b.type); }).slice(0, 3);
        var row = el('div', 'gwu-row'), rest = el('div', 'gwu-rest'), fx = !calmFx();
        big.forEach(function (u, i) { var it = el('div', 'gwu-i'), ic = el('div', 'gwu-ic'); ic.innerHTML = svgIcon(UICO[u.type] || 'key', '#5a2e0c'); it.appendChild(ic); it.appendChild(el('span', null, u.text)); row.appendChild(it);
          if (fx && it.animate) it.animate([{ transform: 'translateY(26px) scale(.4)', opacity: 0 }, { transform: 'translateY(-6px) scale(1.1)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 650, delay: 350 + i * 220, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }); });
        us.filter(function (u) { return big.indexOf(u) < 0; }).forEach(function (u) { rest.appendChild(el('div', null, u.text)); });
        ul.innerHTML = ''; ul.appendChild(el('b', null, 'Unlocked')); ul.appendChild(row); if (rest.childNodes.length) ul.appendChild(rest);
        if (fx && row.animate) { var bu = el('div', 'gwu-burst'); row.insertBefore(bu, row.firstChild); var an = bu.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(46)', opacity: 0 }], { duration: 1200, delay: 200, easing: 'ease-out', fill: 'both' }); an.onfinish = function () { bu.remove(); }; }
      }
      if (!r.won && box && window.G && G.scn && !box.querySelector('.gwu-why')) {   // INDICATOR-DIET / review 11: a loss always says why
        var why = '', me = G.scn.side, lost = window.T2 ? T2.goals().filter(function (o) { return !o.ok; }) : [], gn = window.T2 ? T2.goalNum() : null;
        if (X.isHold(G.scn.goal) && lost.length) why = rn(lost[0].rid) + ' was lost: every goal town must stay yours until turn ' + (G.scn.lim || '?') + '.';
        else if (G.win && G.win.why === 'taint') why = 'The relic took too much corruption.';
        else if (gn) why = 'Out of turns: ' + gn.w.toLowerCase() + ' ' + gn.have + ' of ' + gn.need + ' by turn ' + (G.scn.lim || G.turn) + '.';
        if (why) { var wy = el('p', 'gwu-why', why); wy.style.cssText = 'margin:6px 0 10px;font:600 16px/1.35 "Alegreya Sans",sans-serif;color:#7a1d14;text-align:center'; var h2 = box.querySelector('h2'); if (h2 && h2.nextSibling) box.insertBefore(wy, h2.nextSibling); else box.appendChild(wy); }
      }
      if (r.won && box && c && !box.querySelector('.gwu-say')) {
        var who = winSpeaker(c), cs = DATA.cast[who] || {}, say = el('div', 'gwu-say'), tx = el('div');
        say.appendChild(portrait(who)); tx.appendChild(el('b', null, cs.name || '')); tx.appendChild(el('p', null, '“' + (WINL[c.goal && c.goal.k] || cs.line || '') + '”')); say.appendChild(tx);
        var at = box.querySelector('.gxc-slist'); if (at && at.nextSibling) box.insertBefore(say, at.nextSibling); else box.appendChild(say);
      }
    } catch (e) { }
    return p;
  };
  window.CAMP = {
    open: function () { try { closeSheet(); battleClose(); } catch (e) { } GXC.open(); },
    startChapter: function (id) { GXC.play(id); },
    direct: function (id) { var d = DATA.chapters.filter(function (c) { return c.id === id; })[0]; if (d) startCh(JSON.parse(JSON.stringify(d))); },   // tests: start a chapter without its intro or lock
    unlocked: function () { return prof().feats.slice(); },
    // the running chapter's goal line for the HUD: 'Turn 3 of 7: Take Cragmaw by the end of turn 7.'
    goal: function (g) { g = g || window.G; return g && g.scn ? 'Turn ' + g.turn + ' of ' + g.scn.lim + ': ' + g.scn.goal.text : ''; },
    profile: function () { return JSON.parse(JSON.stringify(prof())); },
    panel: campPanel, reset: function () { PROF = X.blank(); keep(); GXC.reset(); }
  };
})();
