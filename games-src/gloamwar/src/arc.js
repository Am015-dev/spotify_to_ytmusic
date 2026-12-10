/* Basileia chapter arc (DESIGN-PASS.md). Data on top of the rules, only in Story chapters (G.scn.arc, campaign.json `arc`):
   fronts: 2-3 places whose holder gets a bonus at the end of every turn (watch, supply, levy, muster), drawn as plaques;
   ev:     one mid-chapter event card with two choices (a gain, a cost and a rule twist for the rest of the chapter);
   paths:  from chapter 6, three ways to win (rush the Relic / hold the walls / raise the nations).
   Node-safe core ARC (camp-sim.js, tools/arc-sim.js); the page part is at the bottom. Core rules are untouched:
   without G.scn.arc nothing here runs (full game, rules-test, RULES-AUDIT). */
var ARC = (function () {
  'use strict';
  var A = {};
  // what holding a front does; `you` / `foe` = holder is the Empire / the Night Court
  A.FRONT = {
    watch: { n: 'Watchtower', icon: 'eye', D: 'the Watch rolls 1 die fewer', G: 'the Watch rolls 1 die more' },
    supply: { n: 'Supply road', icon: 'lantern', D: 'corruption −1 each turn', G: 'corruption +1 each turn' },
    levy: { n: 'Muster field', icon: 'crown', D: 'Empire +1 action die', G: 'Night Court +1 action die' },
    muster: { n: 'Barracks', icon: 'swords', D: '+1 Empire soldier there each turn', G: '+1 Night Court soldier there each turn' }
  };
  A.PATH = {
    relic: { n: 'Rush the Relic', icon: 'lantern' },
    walls: { n: 'Hold the walls', icon: 'castle' },
    rally: { n: 'Raise the nations', icon: 'crown' }
  };
  function sc(G) { return G && G.scn && G.scn.arc ? G.scn : null; }
  A.on = function (G) { return !!sc(G); };
  A.holder = function (G, rid) { return typeof controller === 'function' ? controller(G, rid) : null; };
  // deal: copy the chapter's arc into the game (JSON-safe), then the first front pass so turn 1 already shows the bonuses
  A.deal = function (G, c) {
    if (!c.arc || !G.scn) return;
    var a = JSON.parse(JSON.stringify(c.arc));
    G.scn.arc = a; G.scn.hm0 = 0; G.scn.xd0 = { D: 0, G: 0 }; G.scn.xt = []; G.scn.hmod = 0; G.scn.xd = { D: 0, G: 0 };
    if (a.paths && a.paths.length) G.scn.paths = a.paths;
    A.refresh(G);
  };
  // the per-turn modifiers (dice, Watch cap) from the fronts held now plus the event twists
  A.refresh = function (G, nt) {
    var s = sc(G); if (!s) return; nt = nt || G.turn;
    var hm = s.hm0 || 0, xd = { D: (s.xd0 && s.xd0.D) || 0, G: (s.xd0 && s.xd0.G) || 0 };
    (s.xt || []).forEach(function (t) { if (nt <= t.until) xd[t.side] += t.d; });
    (s.arc.fronts || []).forEach(function (f) {
      var h = A.holder(G, f.rid); if (h !== 'D' && h !== 'G') return;
      if (f.k === 'watch') hm += h === 'D' ? -1 : 1;
      if (f.k === 'levy') xd[h] += 1;
    });
    s.hmod = hm; s.xd = xd;
  };
  // end of every turn (campaign.js X.check, before the goal check): supply and muster pay out, then the modifiers for next turn
  A.endTurn = function (G) {
    var s = sc(G); if (!s) return [];
    var out = [];
    (s.arc.fronts || []).forEach(function (f) {
      var h = A.holder(G, f.rid); if (h !== 'D' && h !== 'G') return;
      if (f.k === 'supply') {
        var t0 = G.F.taint; if (G.F.road >= 99) return;
        G.F.taint = Math.max(0, Math.min(11, G.F.taint + (h === 'D' ? -1 : 1)));
        if (G.F.taint !== t0) { out.push({ f: f, h: h, d: G.F.taint - t0 }); if (typeof log === 'function') log(G, h, f.n + ': corruption ' + (G.F.taint > t0 ? '+1' : '−1'), 'taint'); }
      }
      if (f.k === 'muster') {
        var n = A.natFor(G, f.rid, h); if (!n) return;
        var a = G.A[f.rid], room = 10 - (a ? units(a) : 0);
        if (room > 0 && G.R[n][0] > 0 && (!a || armySide(a) === h || !armySide(a))) { G.R[n][0]--; addUnits(G, 'A', f.rid, n, 1, 0, 0); out.push({ f: f, h: h, n: n }); if (typeof log === 'function') log(G, h, f.n + ': +1 soldier at ' + REG[f.rid].n, 'muster'); }
      }
    });
    A.refresh(G, G.turn + 1);
    return out;
  };
  // the holder's nation that raises a muster soldier: the region's own nation when it is the holder's, else the holder's first nation at war with spare men
  A.natFor = function (G, rid, side) {
    var own = REG[rid] && REG[rid].nat; if (own && natSide(own) === side && G.R[own][0] > 0 && (side === 'G' || atWar(G, own))) return own;
    for (var i = 0; i < NAT_ORDER.length; i++) { var n = NAT_ORDER[i]; if (natSide(n) === side && G.R[n][0] > 0 && atWar(G, n)) return n; }
    return null;
  };
  // ---- the event card: fx are campaign ops (put/cut/cards/lamps) plus dt (corruption +-), steps, hm (Watch dice for the rest),
  //      xd [side, d, turns] (dice for a few turns), lim (+- turns)
  A.due = function (G) { var s = sc(G); return !!(s && s.arc.ev && !s.evd && !G.win && G.turn >= s.arc.ev.t); };
  A.choose = function (G, k) {
    var s = sc(G); if (!s || !s.arc.ev || s.evd) return false;
    var o = s.arc.ev[k]; if (!o) return false;
    s.evd = k;
    (o[2] || []).forEach(function (x) { A.fx(G, x); });
    if (typeof log === 'function') log(G, s.side, s.arc.ev.title + ': ' + o[0], 'event');
    A.refresh(G);
    return true;
  };
  A.fx = function (G, x) {
    var s = G.scn, k = x[0];
    if (k === 'dt') G.F.taint = Math.max(0, Math.min(11, G.F.taint + x[1]));
    else if (k === 'steps') s.walk = Math.max(0, (s.walk || 0) + x[1]);
    else if (k === 'hm') s.hm0 = (s.hm0 || 0) + x[1];
    else if (k === 'xd') s.xt.push({ side: x[1], d: x[2], until: G.turn + (x[3] || 99) - 1 });
    else if (k === 'lim') s.lim = Math.max(G.turn + 1, s.lim + x[1]);
    else if (typeof CAMPX !== 'undefined') CAMPX.op(G, x);
  };
  // the sim's pick: a = 0, b = 1 by seed (both branches get played)
  // ---- paths: the chapter is won by any one of them (achieve paths win at once, hold paths at the limit)
  A.check = function (G, me, met, isHold) {
    var s = sc(G); if (!s || !s.paths) return null;
    var hit = null;
    s.paths.forEach(function (p) { if (!hit && !isHold(p.goal) && met(G, p.goal, me)) hit = p; });
    if (hit) return { win: true, p: hit };
    // a hold path is a promise for every turn (like the plain hold goal): the turn a held place falls, that path is closed for the chapter
    s.paths.forEach(function (p) { if (isHold(p.goal) && !p.shut && !met(G, p.goal, me)) { p.shut = G.turn; if (typeof log === 'function') log(G, other(me), A.PATH[p.s] ? A.PATH[p.s].n + ': a held place fell, that way is closed' : 'A held place fell', 'win'); } });
    if (G.turn >= s.lim) {
      s.paths.forEach(function (p) { if (!hit && isHold(p.goal) && !p.shut && met(G, p.goal, me)) hit = p; });
      return hit ? { win: true, p: hit } : { win: false };
    }
    return { win: null };
  };
  // the chapter card's goal line when a chapter has paths (tools/arc-gen.js writes it, camp-test.js checks it)
  A.pathsText = function (c, gt) {
    var one = function (p) { return gt(p.goal, c.setup.lim, c.setup.side).replace(/ (by|until) the end of turn \d+\.$/, ''); };
    return 'Win one way by the end of turn ' + c.setup.lim + ': ' + c.arc.paths.map(function (p) { return A.PATH[p.s].n.toLowerCase() + ' (' + one(p) + ')'; }).join('; ') + '.';
  };
  // a goal you reach in the middle of a turn wins at once (no more moves asked of you after it is done)
  A.checkNow = function (G) {
    var s = G && G.scn; if (!s || G.win || typeof CAMPX === 'undefined' || s.noend) return false;
    var hit = null, me = s.side;
    (s.paths || [{ s: null, goal: s.goal }]).forEach(function (p) { if (!hit && !CAMPX.isHold(p.goal) && CAMPX.met(G, p.goal, me)) hit = p; });
    if (!hit) return false;
    if (hit.s) s.won = hit.s;
    G.win = { side: me, why: 'scn' }; G.phase = 'over'; G.pend = null; if (typeof log === 'function') log(G, me, 'Chapter goal met', 'win');
    return true;
  };
  // progress 0..1 toward one path (the UI's path cards and the sims)
  A.progress = function (G, g, me) {
    var X = typeof CAMPX !== 'undefined' ? CAMPX : null; if (!X) return 0;
    switch (g.k) {
      case 'walk': return g.t && G.F.taint > g.t ? 0 : Math.min(1, X.walked(G) / g.n);
      case 'road': return Math.min(1, (G.F.road + 1) / (g.n + 1));
      case 'taint': return Math.min(1, G.F.taint / g.n);
      case 'war': var ns = g.nats || [g.nat], t = 0; ns.forEach(function (n) { t += Math.max(0, 3 - G.pol[n].s) / 3; }); return Math.min(t / ns.length, g.env ? ((G.scn && G.scn.env) || 0) / g.env : 1);
      case 'take': return g.rids.filter(function (r) { return controller(G, r) === me; }).length / (g.n || g.rids.length);
      case 'vp': return Math.min(1, vpOf(G, me) / g.n);
      case 'hold': return g.rids.filter(function (r) { return controller(G, r) === me && (!g.gar || X.gar(G, r, me) >= g.gar); }).length / g.rids.length;
      case 'clear': return armyAt(G, g.rid, other(me)) ? 0 : g.occ && !armyAt(G, g.rid, me) ? 0.5 : 1;
      case 'safe': return G.F.taint < g.n ? 1 : 0;
      case 'kill': return Math.min(1, COMPANIONS.filter(function (c) { return G.C[c] === 'dead'; }).length / g.n);
      case 'catch': return Math.min(1, ((G.scn && G.scn.cg) || 0) / g.n);
    }
    return 0;
  };
  // ---- the dark option (Relic chapters, corruption 2+): burn the trail, the Watch loses 1 die this turn, +1 corruption
  A.darkOk = function (G, side) {
    var s = sc(G); return !!(s && side === 'D' && s.side === 'D' && G.F.road < 0 && G.F.taint >= 2 && G.F.taint <= 9 && G.hb.g > 0 && s.dark !== G.turn && G.phase === 'act' && !G.pend && sideToAct(G) === 'D');
  };
  A.dark = function (G) {
    var s = sc(G); if (!A.darkOk(G, 'D')) return false;
    s.dark = G.turn; G.hb.g--; G.F.taint++;
    if (typeof log === 'function') log(G, 'D', 'The Relic’s fire burns the trail: the Watch loses a die, corruption +1', 'taint');
    return true;
  };
  return A;
})();
if (typeof module !== 'undefined' && module.exports) module.exports = ARC;

// ================================================================== page (loaded last: after table.js)
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof SIMPLE === 'undefined') return;
  var on = function () { return !!(window.G && G.scn && G.scn.arc && SIMPLE.active()); };
  var me = function () { return G.scn.side; };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var SHORT = { watch: { D: 'Watch −1 die', G: 'Watch +1 die' }, supply: { D: 'corruption −1 a turn', G: 'corruption +1 a turn' },
    levy: { D: 'Empire +1 die', G: 'Night Court +1 die' }, muster: { D: '+1 Empire soldier a turn', G: '+1 Night Court soldier a turn' } };
  var SIDEW = { D: 'Empire', G: 'Night Court' };
  function front(rid) { return ((G.scn && G.scn.arc && G.scn.arc.fronts) || []).filter(function (f) { return f.rid === rid; })[0] || null; }
  // what a front means to the player, in one line: keep it / take it, and what it does
  ARC.stake = function (f) {
    var h = ARC.holder(G, f.rid), mine = h === me(), take = SHORT[f.k][me()], lose = SHORT[f.k][other(me())];
    return (mine ? 'hold it: ' : 'take it: ') + take;
  };
  // ---- fronts on the board: a plaque over each front region (screen space, readable at every zoom), coloured by its holder
  var css = '#arcfr{position:absolute;inset:0;pointer-events:none;z-index:3}.arcf{position:absolute;transform:translate(-50%,-100%);display:flex;align-items:center;gap:5px;' +
    'white-space:nowrap;padding:3px 10px 4px 6px;font:700 13px/1.2 "Alegreya Sans",Arial,sans-serif;color:#fff8e8;border:2px solid #f2c879;border-radius:8px;box-shadow:0 3px 8px rgba(0,0,0,.55)}' +
    '.arcf.d{background:#1f3f7a}.arcf.g{background:#7a1c1c}.arcf.n{background:#4a3a2a}.arcf svg{width:18px;height:18px;flex:0 0 auto}.arcf small{font-weight:400;font-size:13px;opacity:.95}' +
    '.arcf:after{content:"";position:absolute;left:50%;bottom:-7px;margin-left:-5px;border:5px solid transparent;border-top-color:#f2c879;border-bottom:0}' +
    '#sdock.arcwar .sql{flex-wrap:wrap}#sdock.arcwar .sbtns{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}#sdock.arcwar .ssec{display:contents}' +
    '#sdock.arcwar .sbtn{text-align:left;min-height:88px;border-radius:12px}#sdock.arcwar .sbtn .arcst{display:block;margin-top:4px;padding:2px 6px;border-radius:6px;background:rgba(242,200,121,.22);font-weight:700;font-size:13px;line-height:1.25;white-space:normal}' +
    '.arcwt{flex:1 0 100%;display:flex;align-items:center;gap:6px;margin:0 0 4px;font:700 15px/1.2 Cinzel,serif;letter-spacing:.04em;color:#f6e6b8}.arcwt svg{width:20px;height:20px}' +
    '.arcpaths{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 0}.arcp{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:rgba(20,12,30,.55);border:1.5px solid #c9a24a;font:700 13px/1.25 "Alegreya Sans",Arial,sans-serif;color:#fff4dc}' +
    '.arcp svg{width:15px;height:15px}.arcp.ok{border-color:#9be27a;background:rgba(40,90,30,.6)}.arcp i{display:inline-block;width:34px;height:6px;border-radius:3px;background:rgba(255,255,255,.25);overflow:hidden;font-style:normal}.arcp i b{display:block;height:100%;background:#ffd95a}' +
    '.scd{white-space:nowrap}.scd.hot{color:#ffb35a}' +
    '#arcev{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));background:rgba(12,6,18,.72)}' +
    '#arcev .arcc{max-width:560px;width:100%;max-height:100%;overflow:auto;background:#f4ead2;color:#2a1a10;border:3px solid #c9a24a;border-radius:16px;padding:16px;box-shadow:0 10px 40px rgba(0,0,0,.6);animation:arcin .35s ease-out}' +
    '@keyframes arcin{from{transform:translateY(24px) scale(.96);opacity:0}to{transform:none;opacity:1}}' +
    '#arcev .arck{font:700 13px/1.2 "Alegreya Sans",Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#7a1c1c;margin:0}#arcev h3{font:700 22px/1.2 Cinzel,serif;margin:4px 0 8px;color:#3a1450}' +
    '#arcev .arcw{display:flex;gap:10px;align-items:flex-start}#arcev .arcpt{flex:0 0 56px;height:56px;border-radius:50%;display:grid;place-items:center;border:2px solid #c9a24a}#arcev .arcpt svg{width:34px;height:34px}' +
    '#arcev p.arct{font-size:16px;line-height:1.4;margin:0}#arcev .arcb{display:flex;flex-direction:column;gap:10px;margin-top:14px}#arcev .sbtn{text-align:left;width:100%}' +
    '#arcev .arcn{font-size:14px;color:#5a4030;margin:10px 0 0}' +
    '.gxc-slist li{flex-wrap:wrap}.gxc-slist li>span{flex:1 1 0;min-width:0}.arcwhy{display:block;flex:1 0 100%;padding-left:26px;font-size:14px;font-weight:400;opacity:.9}.arcrem{margin:8px 0 0;font-size:15px}' +
    '@media (min-width:900px){#sdock.arcwar .sbtns{grid-template-columns:1fr}#sdock.arcwar .sbtn{min-height:0}.arcf,.arcf small{font-size:16px}.arcp{font-size:16px}#arcev p.arct{font-size:18px}#sdock.arcwar .sbtn .arcst{font-size:15px}.arcwt{font-size:17px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function svgI(n, c) { return '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="' + ((window.ICONS && (ICONS[n] || ICONS.lantern)) || '') + '" fill="' + (c || '#f6e9c8') + '"/></svg>'; }
  function drawFronts() {
    var b = document.getElementById('board'); if (!b) return;
    var box = document.getElementById('arcfr'); if (!on()) { if (box) box.innerHTML = ''; return; }
    if (!box) { box = document.createElement('div'); box.id = 'arcfr'; box.setAttribute('aria-hidden', 'true'); b.appendChild(box); }
    var B = b.getBoundingClientRect(), h = '', placed = [];
    [].forEach.call(document.querySelectorAll('#gwmarks .gw-mark'), function (m) { var r = m.getBoundingClientRect(); placed.push([(r.left + r.right) / 2 - B.left, r.bottom - B.top]); });
    G.scn.arc.fronts.forEach(function (f) {
      var e = document.getElementById('rg-' + f.rid); if (!e) return; var q = e.getBoundingClientRect(); if (!q.width) return;
      var x = (q.left + q.right) / 2 - B.left, y = q.top + q.height * 0.85 - B.top; if (x < 60 || y < 34 || x > B.width - 60 || y > B.height - 10) return;
      if (placed.some(function (p) { return Math.abs(p[0] - x) < 170 && Math.abs(p[1] - y) < 34; })) y += 36; placed.push([x, y]);
      var hd = ARC.holder(G, f.rid), cl = hd === 'D' ? 'd' : hd === 'G' ? 'g' : 'n';
      h += '<span class="arcf ' + cl + '" data-rid="' + f.rid + '" style="left:' + x.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px">' + svgI(ARC.FRONT[f.k].icon, '#f2c879') + ARC.FRONT[f.k].n + (innerWidth < 700 ? '' : ' <small>' + SHORT[f.k][hd === 'D' || hd === 'G' ? hd : me()] + '</small>') + '</span>';   // phone: name only (the war table spells out the stake)
    });
    if (box._h !== h) { box._h = h; box.innerHTML = h; }
  }
  if (window.MV && MV.apply) { var ap0 = MV.apply, fq = 0; MV.apply = function () { var r = ap0.apply(this, arguments); if (!fq) fq = requestAnimationFrame(function () { fq = 0; try { drawFronts(); } catch (e) { } }); return r; }; }
  // ---- options: front stakes in the label, the war table, press on / camp, the dark option
  var gb0 = SIMPLE.goalBonus;
  SIMPLE.goalBonus = function (s, m) {
    var v = gb0(s, m); if (!on() || s !== me()) return v;
    var a = m.a;
    if (a === 'attack' || a === 'lattack' || a === 'sortie') { var t = sAtk(s, m); if (t && front(t.to) && ARC.holder(G, t.to) !== s) v += 2; }
    (G.scn.paths || []).forEach(function (p) {
      if (p.goal.k === 'walk' && (a === 'cmove' || a === 'chide')) v += 1;
      if (p.goal.k === 'war' && a === 'dip' && (p.goal.nats || [p.goal.nat]).indexOf(m.n) >= 0) v += 2.5;
    });
    return v;
  };
  var lb0 = SIMPLE.label;
  SIMPLE.label = function (o) {
    var L = lb0(o); if (!on()) return L;
    var m = o.m, k = m.t === 'die' ? m.a : m.t;
    if (k === 'dark') return ['Burn the trail', 'the Watch loses 1 die this turn, but +1 corruption (the Relic’s fire)', G.F.loc];
    if (k === 'cmove' && G.F.road < 0 && G.F.moved >= 1) { L = L.slice(); L[0] = 'Press on'; L[1] = 'step ' + (G.F.moved + 1) + ' this turn: the Watch finds it ' + Math.round(riskOfMove(G) * 100) + '% (found: corruption)'; }
    if (o.camp) { L = L.slice(); L[0] = 'Camp'; L[1] = 'end the walk this turn: the ' + G.F.moved + ' step' + (G.F.moved > 1 ? 's' : '') + ' walked stay counted, no more risk' + (k === 'pass' ? ', your die stays' : ''); }
    if (o.front) {
      var F0 = ARC.FRONT[o.front.k].n, R0 = REG[o.front.rid].n;
      if (o.fk === 'strike') return ['Strike ' + R0, o.odds + ': your ' + o.atk.ua + ' vs ' + o.atk.ud, o.front.rid, F0 + ': ' + ARC.stake(o.front)];
      if (o.fk === 'guard') return ['Reinforce ' + R0, 'march from ' + REG[o.mv.from].n + ' so it holds', o.front.rid, F0 + ': ' + ARC.stake(o.front)];
      if (o.fk === 'seize') return ['Seize ' + R0, 'march in from ' + REG[o.mv.from].n + ', no one defends it', o.front.rid, F0 + ': ' + ARC.stake(o.front)];
      return ['March on ' + R0, 'to ' + REG[o.mv.to].n + ', ready to strike next', o.mv.to, F0 + ': ' + ARC.stake(o.front)];
    }
    var to = (o.atk && o.atk.to) || (o.mv && o.mv.to) || null;
    if (to && front(to)) { L = L.slice(); L[3] = ARC.FRONT[front(to).k].n + ': ' + ARC.stake(front(to)); }
    else if (o.mv && o.mv.from && front(o.mv.from) && ARC.holder(G, o.mv.from) === me()) { L = L.slice(); L[3] = 'leaves the ' + ARC.FRONT[front(o.mv.from).k].n + ' open'; }
    return L;
  };
  var ao0 = SIMPLE.actOpts;
  SIMPLE.actOpts = function (ms) {
    var out = ao0(ms); if (!on() || !out.length) return out;
    if (G.scn.camped === G.turn) { var nc = out.filter(function (o) { return !(o.m.t === 'die' && o.m.a === 'cmove') && !o.camp; }); if (nc.length) out = nc; }   // camped: the walk is over for this turn
    out.forEach(function (o) { if ((o.c === 'skip' || o.c === 'pass') && G.F.moved >= 1 && G.scn.side === 'D' && G.scn.camped !== G.turn && G.F.road < 0) o.camp = true; });
    // the dark option: Relic chapters, corruption 2+, a walk on offer and a real Watch to fear
    if (ARC.darkOk(G, sideToAct(G)) && out.some(function (o) { return o.m.t === 'die' && o.m.a === 'cmove'; }) && riskOfMove(G) >= 0.25) {
      var dk = { m: { t: 'dark' }, v: 0, c: 'dark', dark: 1 };
      if (out.length >= 2) out[out.length - 1] = dk; else out.push(dk);
    }
    // push your luck, but not blindly: a second step this turn at more than 35% lights Camp, the walk stays a choice
    if (out[0].m.t === 'die' && out[0].m.a === 'cmove' && G.F.road < 0 && G.F.moved >= 1 && riskOfMove(G) > 0.35) {
      var cp = out.filter(function (o) { return o.c === 'skip' || o.c === 'pass'; })[0] || (function () { var m = ms.filter(function (x) { return x.a === 'skip' && x.i === out[0].m.i; })[0] || ms.filter(function (x) { return x.t === 'pass'; })[0]; return m ? { m: m, v: -1, c: m.t === 'pass' ? 'pass' : 'skip' } : null; })();
      if (cp) out = [cp].concat(out.filter(function (o) { return o !== cp; })).slice(0, 3);
    }
    // the war table: the best move toward each front (strike it, reinforce it, march on it) joins the choices
    if (!SIMPLE.dieF && !SIMPLE.lampSel && G.phase === 'act' && !G.pend && !G.scn.calm) {
      var fo = ARC.frontOpts(ms, sideToAct(G)).filter(function (f) { return !out.some(function (o) { var t = (o.atk && o.atk.to) || (o.mv && o.mv.to); return t === f.front.rid || (o.front && o.front.rid === f.front.rid); }); });
      if (fo.length) {
        var keep = out.filter(function (o, i) { return i === 0 || o.c === 'lantern' || o.dark; }).slice(0, 2);
        var room = 3 - keep.length; out = keep.concat(fo.slice(0, room)).concat(out.filter(function (o) { return keep.indexOf(o) < 0; })).slice(0, 3);
      }
    }
    if (SIMPLE.lampsOn(true, ms)) out = out.slice(0, 2);   // the lamp chip is a control too: at most 6 on screen
    return out;
  };
  // no tap that decides nothing: a lone walk gets its real alternative (camp), any other lone move plays itself with a toast
  var dc0 = SIMPLE.decide;
  SIMPLE.decide = function () {
    var r = dc0.apply(this, arguments); if (!on() || !r || !r.opts || r.opts.length !== 1 || r.die || r.lamp || G.pend || G.phase !== 'act') return r;
    var o = r.opts[0], ms = validMoves(G);
    if (o.m.t === 'die' && o.m.a === 'cmove') { var cp = ms.filter(function (m) { return m.t === 'pass'; })[0] || ms.filter(function (m) { return m.a === 'skip' && m.i === o.m.i; })[0]; if (cp) r.opts.push({ m: cp, v: -1, c: cp.t === 'pass' ? 'pass' : 'skip', camp: G.F.moved >= 1 }); return r; }
    var rs = ms.filter(function (m) { return m.a === 'skip' && (o.m.i == null || m.i === o.m.i); })[0] || ms.filter(function (m) { return m.t === 'pass'; })[0];
    if (rs && !sEq(rs, o.m)) r.opts.push({ m: rs, v: -1, c: rs.t === 'pass' ? 'pass' : 'skip' });   // never spend your die without your tap: a lone move gets 'rest' beside it
    return r;
  };
  function oddsWord(r) { return r >= 1.5 ? 'Likely win' : r >= 1.05 ? 'Even fight' : r >= 0.7 ? 'Long shot' : 'Hopeless'; }
  ARC.frontOpts = function (ms, s) {
    var out = [];
    (G.scn.arc.fronts || []).forEach(function (f) {
      var h = ARC.holder(G, f.rid), best = null;
      ms.forEach(function (m) {
        if (m.t !== 'die') return;
        if ((m.a === 'attack' || m.a === 'lattack') && h !== s) {
          if (attackTargets(G, s, m.from, m.a === 'lattack').indexOf(f.rid) < 0) return;
          var o = battleOdds(G, s, m.from, f.rid); if (o.r < 0.7) return;
          var v = 10 + o.r; if (!best || v > best.v) best = { m: m, v: v, c: 'attack', front: f, atk: { to: f.rid, ua: o.ua, ud: o.ud }, odds: oddsWord(o.r), fk: 'strike' };
        }
        if (m.a === 'amove' || m.a === 'lmove') {
          (m.a === 'lmove' ? [m.from] : armiesOf(G, s)).forEach(function (r) {
            if (r === f.rid) return;
            var ts = moveArmyTargets(G, s, r, m.a === 'lmove');
            if (ts.indexOf(f.rid) >= 0 && (h === s || !armyAt(G, f.rid, other(s)))) { var v1 = (h === s ? 6 : 8) + units(G.A[r]) * 0.1; if (!best || v1 > best.v) best = { m: m, v: v1, c: 'march', front: f, mv: { from: r, to: f.rid }, fk: h === s ? 'guard' : 'seize' }; return; }
            var nx = ts.filter(function (t) { return adj(t).indexOf(f.rid) >= 0 && !armyAt(G, t, other(s)); })[0];
            if (nx && h !== s) { var v2 = 4 + units(G.A[r]) * 0.1; if (!best || v2 > best.v) best = { m: m, v: v2, c: 'march', front: f, mv: { from: r, to: nx }, fk: 'near' }; }
          });
        }
      });
      if (best) out.push(best);
    });
    return out.sort(function (a, b) { return b.v - a.v; });
  };
  var ch0 = SIMPLE.choose;
  SIMPLE.choose = function (o) {
    if (o && o.camp) G.scn.camped = G.turn;
    if (o && o.dark) { try { sfx('hunt'); } catch (e) { } ARC.dark(G); toast('The Relic’s fire burns the trail: the Watch rolls 1 die fewer this turn. Corruption ' + G.F.taint + '/12'); SIMPLE.cur = SIMPLE.decide(); render(); return; }
    return ch0(o);
  };
  // a battle is a decision plus a payoff: once you chose the fight, a round whose next call is clear (65%+ or under 15%) plays on by itself
  var bd0 = SIMPLE.battleDec;
  SIMPLE.battleDec = function (ms) {
    var r = bd0(ms); if (!on() || !r || !r.opts || !G.pend || G.pend.h !== 'battle') return r;
    var st = G.pend.d.stage; if (st !== 'cont' && st !== 'retreat') return r;
    var p = SIMPLE.bp(r.opts[0].m), mx = Math.max.apply(null, r.opts.map(function (o) { return o.m.t === 'retreat' ? -1 : SIMPLE.bp(o.m); }));
    if (p >= 65 || (mx >= 0 && mx < 15)) return { auto: r.opts[0].m };
    return r;
  };
  var WAR = { attack: 1, march: 1, rally: 1 };
  var dk0 = SIMPLE.dock;
  SIMPLE.dock = function () {
    var r = dk0.apply(this, arguments), el = document.getElementById('sdock'); if (!el) return r;
    var cur = SIMPLE.cur, war = on() && cur && cur.opts && !G.pend && G.phase === 'act' && !SIMPLE.pending && cur.opts.filter(function (o) { return WAR[o.c]; }).length >= 2;
    el.classList.toggle('arcwar', !!war);
    if (on() && cur && cur.opts) el.querySelectorAll('[data-o]').forEach(function (b) {   // the front stake under the option it belongs to
      var o = cur.opts[+b.getAttribute('data-o')], L = o && SIMPLE.label(o); if (!L || !L[3] || b.querySelector('.arcst')) return;
      var s = document.createElement('span'); s.className = 'arcst'; s.textContent = L[3]; b.appendChild(s);
    });
    var gc = on() && G.scn.paths && el.querySelector('.sgoalc');   // PC goal card: the three ways with live progress
    if (gc && !gc.querySelector('.arcpaths')) { var p1 = gc.querySelector('p'); if (p1) p1.textContent = 'Win one way by the end of turn ' + G.scn.lim + ':'; var gp = gc.querySelector('.gp'); if (gp) gp.remove(); if (p1) p1.insertAdjacentHTML('afterend', ARC.pathsHtml()); }
    if (war && !el.querySelector('.arcwt')) { var q = el.querySelector('.sq'); if (q) q.insertAdjacentHTML('beforebegin', '<p class="arcwt">' + svgI('swords', '#f2c879') + 'War table: pick your front</p>'); }
    return r;
  };
  // ---- the top line: turns left (the countdown) and the three paths with their progress
  var hero0 = SIMPLE.hero;
  SIMPLE.hero = function () {
    var h = hero0(); if (!on()) return h;
    var left = G.scn.lim - G.turn, cd = '<b class="scd' + (left <= 1 ? ' hot' : '') + '">Turn ' + G.turn + ' of ' + G.scn.lim + (left > 0 ? ' · ' + left + ' left' : ' · last turn') + '</b>';
    h = h.replace(/<b>Turn \d+( of \d+)?<\/b>/, cd);
    if (G.scn.paths) h = h.replace(/<p class="sgoal">([\s\S]*?)<\/p>/, function (_, a) { return '<p class="sgoal">' + cd + ' · Win one way:</p>' + ARC.pathsHtml(); });
    return h;
  };
  ARC.pathWord = function (p) {
    var g = p.goal, s = me();
    switch (g.k) {
      case 'walk': return Math.min(g.n, CAMPX.walked(G)) + '/' + g.n + ' steps' + (g.t ? ' · corruption ' + G.F.taint + '/' + g.t : '');
      case 'road': return G.F.road < 0 ? 'reach the road' : 'road ' + G.F.road + '/' + g.n;
      case 'taint': return 'corruption ' + G.F.taint + '/' + g.n;
      case 'war': var ns = g.nats || [g.nat]; if (ns.length === 1) return NATIONS[ns[0]].short + (G.pol[ns[0]].s === 0 ? ' at war' : ' ' + G.pol[ns[0]].s + ' to war') + (g.env ? ' · envoys ' + Math.min(g.env, G.scn.env || 0) + '/' + g.env : ''); return ns.filter(function (n) { return G.pol[n].s === 0; }).length + '/' + ns.length + ' nations at war' + (g.env ? ' · envoys ' + Math.min(g.env, G.scn.env || 0) + '/' + g.env : '');
      case 'hold': return 'hold ' + g.rids.filter(function (r) { return controller(G, r) === s; }).length + '/' + g.rids.length + ' to turn ' + G.scn.lim + (g.gar ? ', ' + g.gar + ' soldiers each' : '');
      case 'take': return 'taken ' + g.rids.filter(function (r) { return controller(G, r) === s; }).length + '/' + (g.n || g.rids.length);
      case 'vp': return vpOf(G, s) + '/' + g.n + ' points';
      case 'clear': return armyAt(G, g.rid, other(s)) ? 'army at ' + REG[g.rid].n : 'cleared';
      case 'safe': return 'corruption under ' + g.n;
      case 'kill': return 'struck ' + COMPANIONS.filter(function (c) { return G.C[c] === 'dead'; }).length + '/' + g.n;
      case 'catch': return 'caught ' + Math.min(g.n, G.scn.cg || 0) + '/' + g.n + ' turns';
    }
    return '';
  };
  ARC.pathsHtml = function () {
    return '<span class="arcpaths">' + G.scn.paths.map(function (p) {
      var pr = ARC.progress(G, p.goal, me()), ok = pr >= 1 && !CAMPX.isHold(p.goal);
      return '<span class="arcp' + (ok ? ' ok' : '') + '" title="' + esc(ARC.PATH[p.s].n + ': ' + CAMPX.goalText(p.goal, G.scn.lim, me())) + '">' + svgI(ARC.PATH[p.s].icon, '#ffd95a') + esc(ARC.pathWord(p)) + '<i><b style="width:' + Math.round(pr * 100) + '%"></b></i></span>';
    }).join('') + '</span>';
  };
  // the chapter goal text names every way to win
  var gt0 = CAMPX.goalText;
  ARC.goalLine = function (G0) {
    if (!G0.scn || !G0.scn.paths) return null;
    return 'Win one way by turn ' + G0.scn.lim + ': ' + G0.scn.paths.map(function (p) { return ARC.PATH[p.s].n.toLowerCase() + ' (' + gt0(p.goal, G0.scn.lim, G0.scn.side).replace(/ (by|until) the end of turn \d+\.$/, '') + ')'; }).join('; ') + '.';
  };
  var sg0 = SIMPLE.goal;
  SIMPLE.goal = function () { if (on() && G.scn.paths) return ARC.goalLine(G); return sg0(); };
  // ---- the mid-chapter event card: a story beat with two choices (gain, cost, rule twist), told once
  ARC.showing = false;
  ARC.evCard = function () {
    if (ARC.showing || !on() || !ARC.due(G) || G.pend || !human(me()) || SIMPLE.round || SIMPLE.qb || document.querySelector('#sscene.on')) return false;
    var e = G.scn.arc.ev, who = (window.CAMPAIGN && CAMPAIGN.cast[e.who]) || { name: '', icon: 'lantern', color: '#5a3a20' };
    ARC.showing = true; try { if (window.DICE) DICE.hide(); } catch (er) { }
    var x = document.createElement('div'); x.id = 'arcev'; x.setAttribute('role', 'dialog'); x.setAttribute('aria-label', e.title);
    var btn = function (k, pri) { var o = e[k]; return '<button type="button" class="sbtn ' + (pri ? 'pri' : 'sec') + '" data-k="' + k + '"' + (pri ? ' data-primary="1"' : ' data-secondary="1"') + '><b>' + esc(o[0]) + '</b><span class="sml">' + esc(o[1]) + '</span></button>'; };
    x.innerHTML = '<div class="arcc"><p class="arck">Turn ' + G.turn + ' · a turn of fate</p><h3>' + esc(e.title) + '</h3><div class="arcw"><div class="arcpt" style="background:' + (who.color || '#5a3a20') + '">' + svgI(who.icon || 'lantern') + '</div><p class="arct">' + esc(e.text) + (who.name ? ' <b>(' + esc(who.name) + ')</b>' : '') + '</p></div>'
      + '<div class="arcb">' + btn('a', true) + btn('b', false) + '</div><p class="arcn">Your choice changes the rest of this chapter, and the story remembers it.</p></div>';
    document.body.appendChild(x);
    x.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () {
      if (Date.now() - x._t0 < 150) return;
      var k = b.getAttribute('data-k'), o = e[k]; try { sfx('tap'); } catch (er) { }
      ARC.choose(G, k); ARC.remember(G.scn.id, e.title, o[0]);
      x.remove(); ARC.showing = false; toast(e.title + ': ' + o[1]); try { saveGame(); } catch (er) { }
      SIMPLE.cur = null; render(); if (SIMPLE.pending !== 'roll') step();
    }; });
    x._t0 = Date.now();
    return true;
  };
  ARC.remember = function (id, title, choice) { try { var k = 'gw-arc-ev', m = JSON.parse(localStorage.getItem(k) || '{}'); m[id] = title + ': ' + choice; localStorage.setItem(k, JSON.stringify(m)); } catch (e) { } };
  ARC.memory = function (id) { try { return JSON.parse(localStorage.getItem('gw-arc-ev') || '{}')[id] || null; } catch (e) { return null; } };
  var step0 = step;
  step = function () {
    if (on() && ARC.checkNow(G)) { try { toast('Goal met!'); } catch (e) { } return step0.apply(this, arguments); }
    if (on() && ARC.due(G) && human(me()) && !G.pend && !UI.hold && !SIMPLE.pending && (G.phase === 'act' || G.phase === 'company') && sideToAct(G) === me()) { if (ARC.evCard()) return; }
    if (ARC.showing) return;
    return step0.apply(this, arguments);
  };
  // ---- fronts that paid out this turn: one toast (the board plaque shows the rest)
  var lastPaid = -1;
  var rd0 = render;
  render = function () {
    var r = rd0.apply(this, arguments);
    try {
      if (on() && G.scn.paid && G.scn.paid.length && lastPaid !== G.turn && G.scn.wt === G.turn - 1) {
        lastPaid = G.turn;
        var p = G.scn.paid[0], t = p.f.n + (p.d != null ? ': corruption ' + (p.d > 0 ? '+1' : '−1') : ': +1 ' + SIDEW[p.h] + ' soldier');
        if (G.scn.paid.length > 1) t += ' (and ' + (G.scn.paid.length - 1) + ' more)';
        toast(t, p.h !== me());
      }
      drawFronts();
      if (on() && !G.scn.echoed && G.turn === 1) {   // last chapter's choice comes back once, as the new chapter opens
        G.scn.echoed = 1; var ch = CAMPAIGN.chapters, ix = ch.findIndex(function (c) { return c.id === G.scn.id; }), pm = ix > 0 ? ARC.memory(ch[ix - 1].id) : null;
        if (pm) setTimeout(function () { toast('Last chapter you chose: ' + pm.split(': ').slice(1).join(': ') + '. Word of it has spread.'); }, 1200);
      }
      if (on() && SIMPLE.pending === 'roll' && !ARC.due(G) && !ARC.showing && !ARC.rollT) ARC.rollT = setTimeout(function () { ARC.rollT = 0; if (SIMPLE.pending === 'roll' && !ARC.showing && !UI.hold) SIMPLE.act('roll'); }, UI.fast ? 30 : 900);   // the dice roll themselves at turn start
      if (on() && SIMPLE.pending === 'roll' && ARC.due(G) && !G.pend && !ARC.showing) setTimeout(function () { if (SIMPLE.pending === 'roll' && ARC.due(G)) ARC.evCard(); }, UI.fast ? 0 : 500);   // the turn opens with the event, before the roll
    } catch (e) { }
    return r;
  };
  // ---- a scene whose only button is Continue moves on by itself after a short beat (no tap that decides nothing)
  var acT = 0;
  setInterval(function () {
    if (!window.G || !SIMPLE.active() || UI.fast) return;
    var sc = document.getElementById('sscene'); if (!sc || !sc.classList.contains('on')) { acT = 0; return; }
    var bs = [].filter.call(sc.querySelectorAll('.sbtns button'), function (x) { return x.offsetParent; }), b = bs.length === 1 && bs[0].getAttribute('data-act') === 'cont' && !sc.querySelector('.rskip') ? bs[0] : null;
    if (!b || (window.PACE && PACE.mode && PACE.mode() === 'hold')) { acT = 0; return; }
    if (!acT) { acT = Date.now(); return; }
    if (Date.now() - acT > 1300) { acT = 0; b.click(); }
  }, 250);
  // ---- the payoff: each star with the reason it was or was not earned, the way you won, what the story remembers
  if (window.GXC && GXC.result) {
    var res0 = GXC.result;
    GXC.result = function (r) {
      var out = res0.apply(this, arguments);
      setTimeout(function () { try {
        if (!window.G || !G.scn || !r || !r.def) return;
        var m = CAMPX.metrics(G), uls = document.querySelectorAll('ul.gxc-slist'), lis = uls.length ? uls[uls.length - 1].querySelectorAll('li') : [];
        var why = function (t) {
          if (!t || !t.test) return '';
          var k = t.test.k, v = m[k];
          if (k === 'won') return r.won ? 'goal met' + (G.scn.won ? ': ' + ARC.PATH[G.scn.won].n.toLowerCase() : '') : 'goal not met';
          var name = { spare: 'turns to spare', walk1: 'most steps in one turn', taint: 'corruption', keep: 'troops kept (%)', wins: 'battles won', vp: 'points', comps: 'companions left', caps: 'places taken', cards: 'cards played', road: 'road step' }[k] || k;
          if (k === 'keep') return 'you kept ' + (v == null ? 0 : v) + '% of your troops (needed ' + t.test.v + '%)';
          return 'you: ' + (v == null ? 0 : v) + ' ' + name + ' (needed ' + (t.test.op === '<=' ? 'at most ' : '') + t.test.v + ')';
        };
        var pass = function (t, i) { if (!r.won) return false; if (i === 0) return true; var v = m[t.test.k] || 0, w = t.test.v; return t.test.op === '<=' ? v <= w : t.test.op === '<' ? v < w : t.test.op === '>' ? v > w : v >= w; };
        var stars = r.def.stars || [], used = 0;
        [].forEach.call(lis, function (li) {
          if (used >= stars.length || li.querySelector('.arcwhy')) return;
          var tx = li.textContent; if (tx.indexOf(stars[used].text) < 0) return;
          var s = document.createElement('small'); s.className = 'arcwhy'; s.textContent = why(stars[used]); li.appendChild(s); li.classList.toggle('on', pass(stars[used], used)); used++;   // light the stars you earned, not the first N rows
        });
        var mem = ARC.memory(G.scn.id), box = lis.length ? lis[lis.length - 1].parentNode : null;
        if (mem && box && !document.querySelector('.arcrem')) { var p = document.createElement('p'); p.className = 'arcrem'; p.textContent = 'The story remembers: ' + mem + '.'; box.insertAdjacentElement('afterend', p); }
      } catch (e) { } }, 0);
      return out;
    };
  }
})();
