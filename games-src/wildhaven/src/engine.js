// Wildhaven rules engine (pure, DOM-free). One API for UI, AI, tests and bots:
//   WH.newGame(opts) -> G   WH.legal(G) -> [moves]   WH.apply(G, mv) -> G   WH.score(G) / WH.vp(G, seat) / WH.isOver(G)
//   WH.clone / serialize / deserialize; G.log = events {seat, what, why}. Multi-step choices = G.pend decisions + legal moves.
var WH = (function () {
  var NODE = typeof module !== 'undefined' && typeof require === 'function';
  var D = NODE ? require('./data.js') : WH_DATA;
  var SEA = NODE ? require('./sea.js') : WH_SEA;   // the Sea Wing box: cards and tiles that only a game with sets.sea uses
  var PL = NODE ? require('./plots.js') : WH_PLOTS, SX = NODE ? require('./tide.js') : WH_SEA2;
  if (NODE) require('./printed.js');   // the printed guest cards and maps   // the five plots with their powers; the second half of the Sea Wing
  var M = NODE ? require('./map.js') : WH_MAP;
  var FX = NODE ? require('./effects.js') : WH_EFFECTS;
  var KINDS = ['animals', 'build', 'cards', 'assoc', 'sponsors'];
  var WG = NODE ? require('./wing.js') : WH_WING;   // the printed Sea Wing box
  var CATS = ['bird', 'herb', 'pred', 'prim', 'rept', 'bear', 'pet', 'sea'], CONTS = ['afr', 'ame', 'asi', 'aus', 'eur'];
  var CARD = {}; D.animals.forEach(function (a) { CARD[a.id] = a; a.type = 'animal'; }); D.sponsors.forEach(function (s) { CARD[s.id] = s; s.type = 'sponsor'; });
  D.projects.forEach(function (p) { CARD[p.id] = p; p.type = 'project'; });
  D.guests.animals.concat(D.promo.animals).forEach(function (a) { CARD[a.id] = a; a.type = 'animal'; }); D.guests.sponsors.concat(D.promo.sponsors).forEach(function (s) { CARD[s.id] = s; s.type = 'sponsor'; });
  SEA.animals.forEach(function (a) { CARD[a.id] = a; a.type = 'animal'; }); SEA.sponsors.forEach(function (s) { CARD[s.id] = s; s.type = 'sponsor'; }); SEA.projects.forEach(function (p) { CARD[p.id] = p; p.type = 'project'; });
  D.wing.animals.forEach(function (a) { CARD[a.id] = a; a.type = 'animal'; }); D.wing.sponsors.forEach(function (s) { CARD[s.id] = s; s.type = 'sponsor'; }); D.wing.projects.forEach(function (p) { CARD[p.id] = p; p.type = 'project'; });
  D.wing.newCards.forEach(function (c) { CARD[c.id] = c; c.type = c.slots ? 'project' : 'sponsor'; });
  var FINAL = {}; D.finals.concat(SEA.finals, D.wing.finals, D.wing.newFinals).forEach(function (f) { FINAL[f.id] = f; });
  var HOUSE = { petting: 'pz', reptile: 'rh', aviary: 'av', tank2: 'aq', tank5: 'aq', s279: 'aq' };   // s279: a sponsor's passage that houses sea animals, but is no aquarium   // special enclosure -> the home code on the animal cards
  function sea(G) { return !!(G.sets && (G.sets.sea || G.sets.wing)); }   // tanks, schools, the tile at reputation 15
  function ours(G) { return !!(G.sets && G.sets.sea); }   // our own extra: twists, tide cards, kept tiles
  function tankCap(G, type) { return type === 's279' ? 2 : type === 'tank5' && WG.on(G) ? 5 : D.buildings[type].cap; }
  function uniOf(u) { return D.unis.concat(SEA.schools).filter(function (x) { return x.id === u; })[0]; }
  function twist(p, id) { return !!(p.twists && p.twists.indexOf(id) >= 0); }
  var BASE_PROJ = D.projects.filter(function (p) { return p.kind === 'base'; }).map(function (p) { return p.id; });
  var DECK_PROJ = D.projects.filter(function (p) { return p.kind !== 'base'; }).map(function (p) { return p.id; });
  var CARDS_TBL = { 1: [[1, 1], [1, 0], [2, 1], [2, 0], [3, 1]], 2: [[1, 0], [2, 1], [2, 0], [3, 1], [4, 1]] };
  var ANIM_TBL = { 1: [0, 1, 1, 1, 2], 2: [1, 1, 2, 2, 2] };
  var H = {};       // decision handlers: {moves(G,e), apply(G,e,mv)} or {auto(G,e)}

  // ---------------------------------------------------------------- rng / basics
  function rnd(G) { G.rng = (G.rng * 1103515245 + 12345) % 2147483648; return G.rng / 2147483648; }
  function shuffle(G, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(G) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function P(G, s) { return G.pl[s == null ? G.cur : s]; }
  function log(G, seat, what, why) { G.log.push({ seat: seat, what: what, why: why || '' }); if (G.log.length > 300) G.log.splice(0, G.log.length - 300); }
  function push(G, e) { G.pend.push(e); }
  function seq(G, list) { for (var i = list.length - 1; i >= 0; i--) G.pend.push(list[i]); }
  function upg(p, k) { return !!p.up[k]; }
  function slotOf(p, k) { return p.slots.indexOf(k) + 1; }
  function nameOf(id) { var c = CARD[id] || FINAL[id]; return c ? c.name : id; }

  // ---------------------------------------------------------------- tracks
  function gainMoney(G, s, n, why) { if (!n) return; var p = P(G, s); if (n > 0 && p.fund) { n += p.fund; delete p.fund; }   // Fund Drive: money of a Sponsors action brings more, once
    p.money = Math.max(0, p.money + n); log(G, s, (n > 0 ? '+' : '') + n + ' money', why); }
  function gainX(G, s, n, why) { var p = P(G, s), was = p.x; p.x = Math.min(D.maxX, p.x + n); if (p.x > was) log(G, s, '+' + (p.x - was) + ' X-token', why); }
  function gainAppeal(G, s, n, why) {
    if (!n) return; var p = P(G, s); p.appeal = Math.max(0, Math.min(D.maxAppeal, p.appeal + n)); log(G, s, (n > 0 ? '+' : '') + n + ' appeal', why);
  }
  function gainCons(G, s, n, why) {
    if (n <= 0) return; var p = P(G, s), was = p.cons; p.cons = Math.min(D.maxCons, p.cons + n); log(G, s, '+' + (p.cons - was) + ' conservation', why);
    [2, 5, 8, 10].forEach(function (b) {
      if (was < b && p.cons >= b) {
        if (b === 2) push(G, { k: 'choose', seat: s, opts: ['upgrade', 'worker'], why: 'Conservation 2' });
        else if (b === 10) { if (!G.tenDone) { G.tenDone = true; log(G, s, 'first to 10 conservation', 'everyone drops a final scoring card'); for (var i = G.n - 1; i >= 0; i--) if (G.pl[i].finals.length > 1) push(G, { k: 'finalDrop', seat: i }); } }
        else push(G, { k: 'tile', seat: s, at: b });
      }
    });
  }
  function repCap(p) { return upg(p, 'cards') ? D.maxRep : 9; }
  function gainRep(G, s, n, why) {
    if (n <= 0) return; var p = P(G, s);
    for (var i = 0; i < n; i++) {
      if (p.rep >= D.maxRep) { SX.rep15(G, s, 1); continue; }
      if (p.rep >= repCap(p)) continue;
      p.rep++; var b = D.repBonus[p.rep];
      if (b && !p.repDone[p.rep]) { p.repDone[p.rep] = 1; bonus(G, s, b, 'Reputation ' + p.rep); }
      if (p.rep === D.maxRep) SX.rep15(G, s, 0);
    }
    log(G, s, '+' + n + ' reputation', why);
  }
  function hire(G, s, why) { var p = P(G, s); if (p.wTotal >= 4) return false; p.wTotal++; p.wFree++; log(G, s, 'wakes a helper', why); var hb = mapInfo(p).m.helperBonus; if (typeof hb === 'string') hb = [null, null, hb];
    [].concat(hb && hb[p.wTotal - 2] || []).forEach(function (b) { bonus(G, s, b, ['second', 'third', 'last'][p.wTotal - 2] + ' helper'); }); return true; }
  function folderMax(p) { return D.repFolder[Math.min(p.rep, D.repFolder.length - 1)]; }
  function inRange(p, i) { return i + 1 <= folderMax(p); }

  // generic one-time bonus (map hexes, left-edge tokens, track spaces, tiles)
  function bonus(G, s, code, why) {
    var p = P(G, s);
    switch (code) {
      case 'm2': return gainMoney(G, s, 2, why);
      case 'm5': return gainMoney(G, s, 5, why);
      case 'm10': return gainMoney(G, s, 10, why);
      case 'm12': return gainMoney(G, s, 12, why);
      case 'x': return gainX(G, s, 1, why);
      case 'x3': return gainX(G, s, 3, why);
      case 'rep': return gainRep(G, s, 1, why);
      case 'rep2': return gainRep(G, s, 2, why);
      case 'cp1': return gainCons(G, s, 1, why);
      case 'cp2': return gainCons(G, s, 2, why);
      case 'clever': return FX.ability(G, s, 'CLEVER', null, { name: why });          // after finishing: any action card to slot 1
      case 'det': return FX.ability(G, s, 'DETERMINATION', null, { name: why });       // after finishing: another action
      case 'spon': return push(G, { k: 'okapi', seat: s, why: why, free: true });     // play a hand sponsor for money equal to its level
      case 'worker': return hire(G, s, why);
      case 'upgrade': if (KINDS.some(function (k) { return !upg(p, k); })) push(G, { k: 'upgrade', seat: s, why: why }); return;
      case 'card': return push(G, { k: 'take', seat: s, n: 1, why: why });
      case 'card3': return push(G, { k: 'take', seat: s, n: 3, why: why });
      case 'enc3': return push(G, { k: 'freeBuild', seat: s, types: ['enc3'], n: 1, why: why });
      case 'mult': return push(G, { k: 'multTok', seat: s, why: why });
      case 'uni': return push(G, { k: 'freeUni', seat: s, why: why });
      case 'zoo': return push(G, { k: 'freeZoo', seat: s, why: why });
      case 'kiosk': return push(G, { k: 'freeBuild', seat: s, types: ['kiosk'], n: 1, why: why });
      case 'house': return push(G, { k: 'freeBuild', seat: s, types: ['reptile', 'aviary'], n: 1, why: why });   // no Build II needed
      case 'patron': return findPatron(G, s, why);
      // left-edge income spaces: paid at once and again in every break (H.income)
      case 'im5': return gainMoney(G, s, 5, why);
      case 'isnap': refill(G); return push(G, { k: 'snap', seat: s, n: 1, why: why });
      case 'ienc2': return push(G, { k: 'freeBuild', seat: s, types: ['enc2'], n: 1, why: why });
      case 'ispon': return push(G, { k: 'okapi', seat: s, why: why, free: true });
      case 'iclever2': FX.ability(G, s, 'CLEVER', null, { name: why }); return FX.ability(G, s, 'CLEVER', null, { name: why });
      case 'inccp': return gainCons(G, s, 1, why);
      case 'tuck2': return push(G, { k: 'pouch', seat: s, n: 2, on: 'map', why: why });
    }
    PL.bonus(G, s, code, why); SX.bonus(G, s, code, why);
  }

  var INCOME = /^(ishark|icard|iperson|isnap|ienc2|im5|inccp|ispon|iclever2|tuck2)$/;   // left-edge spaces that pay at once and again in every break
  function printed(G, s, kind, i) { var b = (mapInfo(P(G, s)).m[kind] || [])[i]; return b || null; }   // bonus printed on the 2nd, 3rd, 4th partner zoo space or the 2nd, 3rd university space

  function pairs(G, s) {   // printed between the two tracks: 1 partner zoo and 1 university, then 2 and 2, then 3 and 3
    var p = P(G, s), b = mapInfo(p).m.pairBonus; if (!b) return;
    while ((p.pairs || 0) < Math.min(p.partners.length, p.unis.length)) { p.pairs = (p.pairs || 0) + 1; if (b[p.pairs - 1]) bonus(G, s, b[p.pairs - 1], p.pairs + ' partner zoo' + (p.pairs > 1 ? 's' : '') + ' and as many universities'); }
  }

  function findPatron(G, s, why) {   // turn deck cards over until a sponsor shows: it goes to the hand, the others are discarded
    var c, over = 0, out = [];
    while ((c = drawOne(G))) { if (CARD[c].type === 'sponsor') { P(G, s).hand.push(c); break; } out.push(c); over++; if (over > 220) break; }
    out.forEach(function (x) { discard(G, x); });
    log(G, s, c && CARD[c].type === 'sponsor' ? 'finds the sponsor ' + nameOf(c) : 'finds no sponsor', why);
  }

  // ---------------------------------------------------------------- icons
  function icons(G, s) {
    var p = P(G, s), c = {};
    var add = function (k, n) { c[k] = (c[k] || 0) + (n == null ? 1 : n); };
    p.zoo.forEach(function (id) { var a = CARD[id]; a.cat.forEach(function (k) { add(k); }); a.cont.forEach(function (k) { add(k); }); add('water', a.water); add('rock', a.rock); });
    (p.shelter || []).forEach(function (id) { CARD[id].cat.concat(CARD[id].cont).forEach(function (k) { add(k); }); if (mapInfo(p).m.ability === 'rehab') { add('water', CARD[id].water); add('rock', CARD[id].rock); } });   // sheltered under the map: only the icons on top of the card
    p.spons.forEach(function (id) { var x = CARD[id]; x.icons.forEach(function (k) { add(k); }); add('water', x.water); add('rock', x.rock); });
    p.partners.forEach(function (k) { add(k); });
    p.unis.forEach(function (u) { var U = uniOf(u); add('sci', U.sci); if (U.cat) add(U.cat); });
    p.bld.forEach(function (b) { if (/^tank/.test(b.type)) add('water'); });
    return c;
  }
  function allIcons(G, k) { var t = 0; for (var i = 0; i < G.n; i++) t += icons(G, i)[k] || 0; return t; }
  function distinct(c, list) { return list.filter(function (k) { return (c[k] || 0) > 0; }).length; }

  // ---------------------------------------------------------------- display / deck
  function drawOne(G) {
    if (!G.deck.length) { if (!G.disc.length) return null; G.deck = shuffle(G, G.disc); G.disc = []; log(G, null, 'deck reshuffled'); }
    return G.deck.pop();
  }
  function draw(G, s, n, why) { var p = P(G, s), got = 0; for (var i = 0; i < n; i++) { var c = drawOne(G); if (!c) break; p.hand.push(c); got++; } if (got) log(G, s, 'draws ' + got, why); return got; }
  function refill(G) {
    var set = !G.disp.length, l = G.disp.filter(function (x) { return x; }), t = 0;   // set: laying the first display, no tide
    while (l.length < 6) { var c = drawOne(G); if (!c) break; l.push(c); if (CARD[c].tide && !set) t++; }
    if (t) SX.refill(G, { cards: l, fresh: t });
    G.disp = l; while (G.disp.length < 6) G.disp.push(null);
  }
  function takeDisp(G, s, i) { var c = G.disp[i]; G.disp[i] = null; P(G, s).hand.push(c); return c; }
  function discard(G, id) { if (CARD[id] && CARD[id].type === 'project' && CARD[id].kind === 'base') return; G.disc.push(id); }

  // ---------------------------------------------------------------- break track
  function advanceBreak(G, n, s, why) {
    if (G.solo || n <= 0) return;
    G.brk = Math.min(G.brkMax, G.brk + n);
    log(G, s, 'break marker +' + n, why);
    if (G.brk >= G.brkMax && G.breakBy == null) { G.breakBy = s; }
  }

  // ---------------------------------------------------------------- map / buildings
  function mapInfo(p) { return M.info(p.map); }
  function cellSize(p, b) {   // standard enclosure size incl. map D outdoor areas (+2)
    var t = b.type, n = D.buildings[t] ? D.buildings[t].size : b.cells.length;
    if (t === 'enc3' && hasSp(p, 272) && b.cells.some(function (k) { return mapInfo(p).border[k]; })) n = 5;
    if (/^enc/.test(t) && mapPower(p).on && mapPower(p).ability === 'outdoor' && M.adjOf(p.map, b.cells, 'O').length) n += 2;
    return n;
  }
  // the special ability of a zoo map: {ability, on}. Tower, open areas, lake and kitchen work from the start, the others once connected / covered
  function mapPower(p) {
    var I = mapInfo(p), a = I.m.ability, on = !!a, f = { tower: 'T', outdoor: 'O', restaurant: 'K', harbour: 'H', institute: 'I' }[a], cov;
    if (!a) return { ability: null, on: false };
    if (f || a === 'kiosks' || a === 'patrons') cov = covered(p);
    if (f) {
      var ks = I.keys.filter(function (k) { return I.cells[k].t === f; });
      if (ks.every(function (k) { return cov[k]; })) on = false;   // built over: gone
      else if (f === 'H' || f === 'I') on = ks.some(function (k) { return I.nb[k].some(function (n) { return cov[n]; }); });
    }
    if (a === 'kiosks' || a === 'patrons') { var b = a === 'kiosks' ? 'kiosk' : 'patron'; on = Object.keys(I.m.bonus).every(function (k) { return I.m.bonus[k] !== b || cov[k]; }); }
    return { ability: a, on: on };
  }
  function powerOn(p, a) { return mapInfo(p).m.ability === a && mapPower(p).on; }
  function kitchenIncome(G, s) {   // 1 money per space next to the garden kitchen that has a building
    var p = P(G, s); if (!powerOn(p, 'restaurant')) return 0;
    var I = mapInfo(p), cov = covered(p), n = 0;
    I.keys.forEach(function (k) { if (I.cells[k].t === 'K') I.nb[k].forEach(function (x) { if (cov[x]) n++; }); });
    return n;
  }
  function kioskLane(G, s) { var p = P(G, s); return powerOn(p, 'kiosks') ? p.bld.filter(function (b) { return b.type === 'kiosk'; }).length : 0; }
  function adjCount(p, cells, t) { return M.adjOf(p.map, cells, t).length; }
  function covered(p) { var s = {}; p.bld.forEach(function (b) { b.cells.forEach(function (k) { s[k] = 1; }); }); return s; }
  function hasSp(p, n) { return p.spons.some(function (id) { return CARD[id].n === n; }); }
  function legalPlacements(G, s, type, o) {
    o = o || {};
    var p = P(G, s), I = mapInfo(p), feat = hasSp(p, 219), cov = covered(p), first = !p.bld.length, out = [];
    var shape = D.shapes[type] ? type : null; if (!shape) return out;
    var wet = type === 's279', pl = M.placements(p.map, type, feat || o.cover || wet), sp = o.sponsor ? CARD[o.sponsor] : null;
    var kiosks = p.bld.filter(function (b) { return b.type === 'kiosk'; });
    pl.forEach(function (pc) {
      var cs = pc.cells;
      for (var i = 0; i < cs.length; i++) { if (cov[cs[i]] || ((o.cover || wet) && !feat && /[TOKHI]/.test(I.cells[cs[i]].t))) return; if (I.cells[cs[i]].t === '2' && !upg(p, 'build')) return; }
      var side = sp && sp.n === 257;
      if (side || sp && sp.n === 254) { if (cs.filter(function (k) { return I.border[k]; }).length < 2) return; }
      if (!side) {
        if (first) { if (I.m.hub ? cs.indexOf(I.m.hub) < 0 : !cs.some(function (k) { return I.border[k]; })) return; }
        else if (!cs.some(function (k) { return I.nb[k].some(function (n) { return cov[n]; }); })) return;
      }
      if (type === 'kiosk' && kiosks.some(function (b) { return M.dist(b.cells[0], cs[0]) < 3; })) return;
      if (/^tank/.test(type) && !adjCount(p, cs, 'W')) return;
      if (type === 's279' && !cs.every(function (k) { return I.cells[k].t === 'W'; })) return;   // the passage lies on water   // a tank always lies beside water
      if (sp && !feat) { if (adjCount(p, cs, 'R') < sp.rock || adjCount(p, cs, 'W') < sp.water) return; }
      out.push(cs);
    });
    return out;
  }
  function cover(G, s, cells, why) {   // the newly covered spaces pay out, then the map may be full
    var p = P(G, s), I = mapInfo(p);
    // placement bonuses + per-space sponsor money
    cells.forEach(function (k) {
      var c = I.cells[k];
      if (/[RWTOK]/.test(c.t)) return;
      if (hasSp(p, 241) && I.nb[k].some(function (n) { return M.isT(I.cells[n].t, 'W'); })) gainMoney(G, s, 1, 'Water Engineer');
      if (hasSp(p, 242) && I.nb[k].some(function (n) { return M.isT(I.cells[n].t, 'R'); })) gainMoney(G, s, 1, 'Stone Surveyor');
      if (c.bonus && !p.got[k] && !hasSp(p, 280)) {
        p.got[k] = 1; bonus(G, s, c.bonus, 'map space bonus'); if (p.dig2) bonus(G, s, c.bonus, 'Bone Diggings'); if (why === 'Build action' && twist(p, 'tw4')) gainMoney(G, s, 2, 'Good ground');
        if (c.bonus !== 'patron' && I.border[k] && hasSp(p, 221)) {   // any one bonus still open on this map, border or not; it stays there for later
          var cv = covered(p), open = uniq(I.keys.filter(function (x) { return !cv[x] && I.cells[x].bonus && I.cells[x].bonus !== 'patron'; }).map(function (x) { return I.cells[x].bonus; }));
          if (open.length) push(G, { k: 'choose', seat: s, opts: open, why: 'Dig Site' });
        }
      }
    });
    if (!p.full && I.keys.every(function (k) { return !I.buildable(k) || covered(p)[k]; })) { p.full = true; if (I.m.full == null) gainAppeal(G, s, 7, 'map fully covered'); }
    PL.areas(G, s);
  }
  function place(G, s, type, cells, why, extra) {
    var p = P(G, s), I = mapInfo(p);
    var b = { type: type, cells: cells.slice(), occ: false, tok: 0, an: [] };
    if (extra) for (var k in extra) b[k] = extra[k];
    var shelf = PL.shelves(p); p.bld.push(b);
    log(G, s, 'builds ' + type, why);
    WG.placed(G, s, type);
    if (powerOn(p, 'ferry') && adjCount(p, cells, 'W')) gainMoney(G, s, 1, 'ferry steps');
    if (powerOn(p, 'quarry') && adjCount(p, cells, 'R') >= 2) gainAppeal(G, s, 1, 'old quarry');
    if (type === 'pavilion') gainAppeal(G, s, 1, 'pavilion');
    cover(G, s, cells, why);
    PL.placed(G, s, shelf);
    if (/^tank/.test(type)) FX.gainedIcons(API, G, s, ['water'], null, type);
    if (type === 'reptile' || type === 'aviary' || (HOUSE[type] === 'aq' && p.bld.filter(function (x) { return HOUSE[x.type] === 'aq'; }).length === 1)) push(G, { k: 'moveIn', seat: s, b: p.bld.length - 1 });
    return b;
  }

  // ---------------------------------------------------------------- animals: requirements / homes / cost
  function zoosFor(p, c) { return c.type === 'animal' ? p.partners.filter(function (z) { return c.cont.indexOf(z) >= 0; }).length : p.partners.length; }   // an animal asks for a partner zoo of its own continent, a sponsor for any
  function reqOk(G, s, a, o) {
    var p = P(G, s), c = icons(G, s), miss = 0;
    for (var k in a.req) {
      var need = a.req[k], have;
      if (k === 'a2') have = upg(p, 'animals') ? 1 : 0;
      else if (k === 's2') have = upg(p, 'sponsors') ? 1 : 0;
      else if (k === 'pz') have = zoosFor(p, a);
      else if (k === 'rep') have = p.rep;
      else if (k === 'appeal') have = p.appeal;
      else if (k === 'uni') have = p.unis.length;
      else have = c[k] || 0;
      if (have < need) miss++;
    }
    var free = 0;
    if (a.type === 'animal' && a.size >= 4 && hasSp(p, 263)) free++;
    if (a.type === 'animal' && miss && powerOn(p, 'institute')) free++;
    if (a.type === 'animal') free += (o && o.miss) || p.miss || 0;   // a kept tile
    if (a.type === 'animal' && miss && p.camo === G.turn + 1 && !(o && o.plain)) free++;   // camouflage
    if (a.type === 'animal' && p.waza) { var small = a.size <= 2, large = a.size >= 4; if ((p.waza === 'small' && large) || (p.waza === 'large' && small)) return false; }
    return miss <= free;
  }
  function splits(G, s, a) {   // Sea Wing: every way to share one sea animal among two or three tanks; each tank that takes a token must lie beside the rock and water it asks for
    var r = WG.on(G) && a.sp.filter(function (x) { return x.t === 'aq'; })[0], p = P(G, s), out = []; if (!r || r.n < 2) return out;
    var T = [], feat = hasSp(p, 219); p.bld.forEach(function (b, i) { var room = HOUSE[b.type] === 'aq' ? tankCap(G, b.type) - b.tok : 0; if (room > 0 && (feat || (adjCount(p, b.cells, 'R') >= a.rock && adjCount(p, b.cells, 'W') >= a.water))) T.push([i, room]); });
    (function go(j, left, put) {
      if (!left) { if (put.length > 1) out.push({ home: put[0][0], put: put }); return; }
      if (j < T.length) for (var k = Math.min(left, T[j][1]); k >= 0; k--) go(j + 1, left - k, k ? put.concat([[T[j][0], k]]) : put);
    })(0, r.n, []);
    return out;
  }
  function homes(G, s, a) { var f = fits(G, s, a); return f.length ? f : splits(G, s, a).slice(0, 1).map(function (x) { return x.home; }); }
  function fits(G, s, a) {   // the buildings that take it whole
    var p = P(G, s), out = [], feat = hasSp(p, 219);
    p.bld.forEach(function (b, i) {
      var okRW = feat || (adjCount(p, b.cells, 'R') >= a.rock && adjCount(p, b.cells, 'W') >= a.water);
      if (/^enc/.test(b.type) && a.std && !b.occ && okRW && cellSize(p, b) >= a.size) out.push(i);
      var spx = HOUSE[b.type];
      if (spx && okRW) { var r = a.sp.filter(function (x) { return x.t === spx; })[0]; if (r && b.tok + r.n <= tankCap(G, b.type)) out.push(i); }
    });
    var fl = a.ab.filter(function (x) { return x.k === 'FLOCK_ANIMAL'; })[0];
    if (fl) p.bld.forEach(function (b, i) { if (/^enc/.test(b.type) && b.occ && cellSize(p, b) >= fl.v && b.an.some(function (id) { return CARD[id].cat.indexOf('herb') >= 0; }) && out.indexOf(i) < 0) out.push(i); });
    return out;
  }
  function animalCost(G, s, a, folder, e) {   // e: the Animals action being paid (already off the stack then)
    var p = P(G, s), cost = a.cost;
    p.partners.forEach(function (z) { cost -= 3 * a.cont.filter(function (k) { return k === z; }).length; });
    if (hasSp(p, 229) && a.size <= 2) cost -= 3;
    if (hasSp(p, 230) && a.size >= 4) cost -= 4;
    var act = e || G.pend[G.pend.length - 1]; if (act && act.k === 'animals' && act.alt === 3 && act.side === 1 && act.seat === s && !act.n) cost -= 2;   // alternate Animals: the first is cheaper
    if (twist(p, 'tw1') && !(act && act.k === 'animals' && act.seat === s && act.n > 0)) cost -= 2;
    return Math.max(0, cost) + (folder || 0);
  }

  // ---------------------------------------------------------------- sponsors: requirement / cost
  function sponsorOk(G, s, sp) {
    var p = P(G, s);
    if (sp.req.s2 && !upg(p, 'sponsors')) return false;
    var c = icons(G, s);
    for (var k in sp.req) {
      if (k === 's2') continue;
      if (k === 'rep') { if (p.rep < sp.req.rep) return false; continue; }
      if (k === 'kiosk') { if (!p.bld.some(function (b) { return b.type === 'kiosk'; })) return false; continue; }
      if (k === 'maxAppeal') { if (p.appeal > SX.limit(G, sp.req.maxAppeal)) return false; continue; }
      if (k === 'pz') { if (p.partners.length < sp.req.pz) return false; continue; }
      if ((c[k] || 0) < sp.req[k]) return false;
    }
    if (sp.bld && !legalPlacements(G, s, sp.id, { sponsor: sp.id }).length) return false;
    if (p.spons.indexOf(sp.id) >= 0) return false;
    return true;
  }
  function sponsorLvl(p, sp) { return Math.max(0, sp.lvl - (powerOn(p, 'patrons') ? 1 : 0)); }

  // ---------------------------------------------------------------- scoring
  function vpOf(p) { return p.appeal + 2 * Math.min(p.cons, 10) + 3 * Math.max(p.cons - 10, 0) - (p.meet || 114); }   // p.meet: optional short-game finish line

  // ---------------------------------------------------------------- setup
  function mapOrder(n, first) { var o = []; for (var i = n - 1; i >= 0; i--) o.push((first + i) % n); return o; }   // players + 1 maps on the table: the last player picks first
  function newGame(o) {
    o = o || {};
    var n = o.players || (o.seats ? o.seats.length : 2), solo = n === 1;
    var G = { v: 1, n: n, solo: solo, seed: o.seed || 1, rng: ((o.seed || 1) * 7919 + 13) % 2147483647 || 1, turn: 0, cur: solo ? 0 : o.first || 0, pend: [], log: [], over: false,
      brk: 0, brkMax: solo ? 0 : D.breakLen[String(n)], breakBy: null, breaks: 0, tenDone: false, endLeft: -1, endBy: null,
      seats: [], deck: [], disc: [], disp: [], finDeck: [], base: [], played: [], slots: {}, zoosAv: CONTS.slice(), unisAv: ['u1', 'u2', 'u3'],
      pl: [], tasks: {}, don: 0, donBlocked: 0, tiles: {}, soloRound: 0, soloLeft: 0, winner: null, result: null, diff: o.solo || 'normal' };
    if (o.sets) ['sea', 'wing', 'guests', 'maps', 'redrawn', 'pack', 'plots', 'own'].forEach(function (k) { if (o.sets[k] || (k === 'sea' && o.sets.own)) { G.sets = G.sets || {}; G.sets[k] = 1; } });
    if (o.friendly) G.friendly = true;   // the group plays without attacks: the solo effects instead
    var box = o.box || { cards: D.animals.map(function (a) { return a.id; }).concat(D.sponsors.map(function (x) { return x.id; }), DECK_PROJ), finals: D.finals.map(function (f) { return f.id; }), tiles: D.bonusTiles, proj: BASE_PROJ };
    if (G.sets && G.sets.guests && !o.box) box.cards = box.cards.concat('a561', 's281', 's282');
    if (G.sets && G.sets.own && !o.box) box.cards = box.cards.concat('a651', 's651', 's652');   // our own extras
    if (ours(G) && !o.box) { var ids = function (l) { return l.map(function (x) { return x.id; }); }; box = { cards: box.cards.concat(ids(SEA.animals), ids(SEA.sponsors), 'p602'), finals: box.finals.concat(ids(SEA.finals)), tiles: box.tiles, proj: BASE_PROJ.concat('p601') }; }   // o.box: what is left after the last game of a solo challenge
    if (WG.on(G) && !o.box) { var wid = function (l) { return l.map(function (x) { return x.id; }); }; var again = {}; D.wing.newCards.concat(D.wing.newFinals).forEach(function (c) { again[c.id.slice(0, -1)] = c.id; }); var swap = function (l) { return l.map(function (id) { return again[id] || id; }); };   // the box replaces these base cards
      box = { cards: swap(box.cards).concat(wid(D.wing.animals), wid(D.wing.sponsors), wid(D.wing.projects.filter(function (p) { return p.kind === 'plan'; }))), finals: swap(box.finals).concat(wid(D.wing.finals)), tiles: SX.tiles(box.tiles, true), proj: box.proj.concat('p133') }; }
    for (var i = 0; i < n; i++) G.seats.push({ ai: o.seats && o.seats[i] ? o.seats[i].ai || null : null, name: o.seats && o.seats[i] && o.seats[i].name || ('Player ' + (i + 1)) });
    G.deck = shuffle(G, box.cards.slice());
    if (ours(G) && !o.box) box.tiles = SX.tiles(box.tiles);
    G.finDeck = shuffle(G, box.finals.filter(function (f) { return !solo || (FINAL[f].key !== 'kinds' && FINAL[f].key !== 'intl'); }));   // solo: nobody sits to the right, another card is drawn instead
    var tiles = shuffle(G, box.tiles.slice());
    if (tiles.length < 4) tiles = tiles.concat(shuffle(G, (sea(G) ? SX.tiles(D.bonusTiles, WG.on(G)) : D.bonusTiles).filter(function (t) { return tiles.indexOf(t) < 0; })));   // third game of a challenge: 3 used tiles come back
    G.tiles = { 5: tiles.slice(0, 2), 8: tiles.slice(2, 4) };
    if (sea(G)) G.tile15 = tiles[4] || null;   // one more tile lies at reputation 15
    if (solo) G.box = { tiles: box.tiles.filter(function (t) { return tiles.indexOf(t) > (sea(G) ? 4 : 3) || tiles.indexOf(t) < 0; }), proj: box.proj };
    var bp = shuffle(G, box.proj.slice());
    G.base = bp.slice(0, n === 4 ? 4 : 3);
    G.base.forEach(function (id, j) { G.slots[id] = [null, null, null]; if (n === 2) G.slots[id][j] = -1; });
    var maps = o.maps || [];
    for (i = 0; i < n; i++) {
      var p = { seat: i, map: maps[i] || o.map || 'A', bld: [], got: {}, full: false, money: 25, x: 0, appeal: solo ? ({ easy: 20, normal: 20, hard: 10, expert: 0 }[o.solo] != null ? { easy: 20, normal: 20, hard: 10, expert: 0 }[o.solo] : 20) : (i - (o.first || 0) + n) % n, cons: 0, rep: 1,
        slots: ['animals'].concat(shuffle(G, ['build', 'cards', 'assoc', 'sponsors'])), up: {}, upNext: {}, hand: [], zoo: [], spons: [], tuck: {}, partners: [], unis: [],
        wTotal: 1, wFree: 1, left: D.everyMap.filter(function (m) { return m.id === (maps[i] || o.map || 'A'); })[0].left.slice(), leftUsed: [false, false, false, false, false, false, false],
        supports: 0, supported: [], finals: [], mult: {}, venom: {}, constr: {}, repDone: {}, spTok: {}, waza: null, handLimit: 3, released: 0 };
      if (o.meet) p.meet = o.meet;
      if (o.roundLim) G.roundLim = o.roundLim;
      G.pl.push(p);
      var mi = M.info(p.map);
      if (mi.m.kiosk) { p.bld.push({ type: 'kiosk', cells: [mi.m.kiosk], occ: false, tok: 0, an: [], printed: true }); p.bld.push({ type: 'enc3', cells: mi.m.enc3.slice(), occ: false, tok: 0, an: [] }); }
      if (mi.m.enc2) p.bld.push({ type: 'enc2', cells: mi.m.enc2.slice(), occ: false, tok: 0, an: [], pre: true });
      p.finals = [G.finDeck.pop(), G.finDeck.pop()];
    }
    // starting hands: draw 8 keep 4 (decision per seat), display after
    for (i = n - 1; i >= 0; i--) { for (var j = 0; j < 8; j++) G.pl[i].hand.push(G.deck.pop()); push(G, { k: 'keep', seat: i, n: 4 }); }
    G.pl.forEach(function (p) { if (mapInfo(p).m.ability !== 'bay') return; PL.find(G, p.seat); G.pend.forEach(function (d) { if (d.k === 'keep' && d.seat === p.seat) d.n = 5; }); });   // Palm Bay: the first helper finds a person too
    if (sea(G)) {
      G.schools = shuffle(G, SEA.schools.map(function (u) { return u.id; })); G.unisAv = G.unisAv.concat(WG.on(G) ? G.schools : G.schools[0]);
      if (ours(G)) for (i = n - 1; i >= 0; i--) push(G, { k: 'twist', seat: i, n: 2, opts: shuffle(G, SEA.twists.map(function (t) { return t.id; })).slice(0, 4) });
    }
    if (WG.on(G)) WG.draft(G);   // alternate action cards, before the starting hands
    if (solo) { G.soloRound = 0; G.soloLeft = 7; }
    flow(G);
    return G;
  }

  // ---------------------------------------------------------------- flow
  function flow(G) {
    var guard = 0;
    while (!G.over && G.pend.length && guard++ < 10000) {
      var e = G.pend[G.pend.length - 1], h = H[e.k];
      if (!h) throw new Error('no handler ' + e.k);
      if (h.auto) { G.pend.pop(); h.auto(G, e); continue; }
      var ms = h.moves(G, e);
      if (!ms.length) { G.pend.pop(); if (h.empty) h.empty(G, e); continue; }   // nothing possible: skip the decision
      break;
    }
    if (!G.over && !G.pend.length) startTurn(G);
  }
  function startTurn(G) {
    if (!G.disp.length) refill(G);
    G.pend.push({ k: 'turn', seat: G.cur });
  }
  function toMove(G) { return G.pend.length ? G.pend[G.pend.length - 1].seat : G.cur; }
  function legal(G) {
    if (G.over) return [];
    var e = G.pend[G.pend.length - 1]; if (!e) return [];
    return movesOf(G, e);
  }
  // trade dock (map F): once per own turn, before, during or after an action, 1 hand card for 3 money
  function dockOpen(G, s) { var p = P(G, s); return !p.sold && p.hand.length > 0 && powerOn(p, 'harbour'); }
  function movesOf(G, e) {
    var ms = H[e.k].moves(G, e);
    if (e.k === 'turn') ms = ms.concat(PL.extra(G, e), SX.extra(G, e)); else if (e.k === 'drive') ms = ms.concat(PL.extra(G, e));
    if (!ms.length || e.seat !== G.cur || !DOCK[e.k] || mapInfo(P(G, e.seat)).m.ability !== 'harbour' || !dockOpen(G, e.seat)) return ms;
    return ms.concat(uniq(P(G, e.seat).hand).map(function (c) { return { t: 'dock', c: c }; }));
  }
  var DOCK = { turn: 1, animals: 1, build: 1, cards: 1, assoc: 1, sponsors: 1, dockLast: 1 };
  function apply(G, mv) {
    var e = G.pend[G.pend.length - 1];
    if (!e) throw new Error('no pending decision');
    var ms = movesOf(G, e), key = JSON.stringify(mv);
    if (!ms.some(function (m) { return JSON.stringify(m) === key; })) throw new Error('illegal move ' + key + ' for ' + e.k);
    if (mv.t === 'dock') {   // the decision itself stays open
      var q = P(G, e.seat); q.hand.splice(q.hand.indexOf(mv.c), 1); q.sold = true; discard(G, mv.c); gainMoney(G, e.seat, 3, 'Trade Dock');
      if (e.k === 'dockLast') G.pend.pop();
      flow(G); return G;
    }
    if (mv.t === 'pep' || mv.t === 'saved') { if (mv.t === 'pep') PL.pep(G, e.seat, mv.c); else SX.use(G, e.seat, mv.o); flow(G); WG.marks(G); return G; }   // before the action: the turn stays open
    G.pend.pop();
    H[e.k].apply(G, e, mv);
    flow(G); WG.marks(G);
    return G;
  }

  // ---------------------------------------------------------------- turn
  function strengthMods(p, k) { return (p.constr[k] ? -2 : 0) + (k === 'build' && twist(p, 'tw3') && slotOf(p, k) <= 2 ? 1 : 0) + PL.lift(p, k); }   // Squeeze: -2; Sting costs money instead (endTurn)
  function clearTok(p, k) { if (p.venom[k]) p.stung = true; delete p.venom[k]; delete p.constr[k]; }   // a used card loses its tokens
  H.turn = {
    moves: function (G, e) {
      var p = P(G, e.seat), out = [];
      KINDS.forEach(function (k) {
        var base = slotOf(p, k);
        var maxX = p.x;
        for (var x = 0; x <= maxX; x++) {
          var st = Math.max(0, base + x + strengthMods(p, k));
          if (feasible(G, e.seat, k, st)) out.push({ t: 'act', a: k, x: x });
          if ((k === 'cards' || k === 'animals') && Math.max(base + x, st) >= 5) break;
        }
        if (p.x < D.maxX) out.push({ t: 'xtok', a: k });
      });
      return out;
    },
    apply: function (G, e, mv) {
      var s = e.seat, p = P(G, s);
      G.turn++; G.afterQ = []; G.curAct = mv.a;
      if (mv.t === 'xtok') {
        var dbl = p.mult[mv.a] ? 2 : 1; if (dbl > 1) { p.mult[mv.a]--; if (!p.mult[mv.a]) delete p.mult[mv.a]; }
        gainX(G, s, dbl, 'X-token action'); clearTok(p, mv.a);
        log(G, s, 'takes the X-token action', NAMES_ACT(mv.a));
        seq(G, [{ k: 'moveCard', seat: s, a: mv.a }, { k: 'endTurn', seat: s }]);
        return;
      }
      seq(G, useCard(G, s, mv.a, mv.x).concat([{ k: 'endTurn', seat: s }]));
    }
  };
  // one use of an own action card, as the turn's action or as a bonus action of a card: strength, tokens, then the card goes to slot 1
  function useCard(G, s, a, x, why) {
    var p = P(G, s), st = Math.max(0, slotOf(p, a) + x + strengthMods(p, a));
    p.x -= x; clearTok(p, a); delete p.pep;
    var twice = !!p.mult[a]; if (twice) { p.mult[a]--; if (!p.mult[a]) delete p.mult[a]; }
    log(G, s, 'uses ' + NAMES_ACT(a) + ' at strength ' + st, why || (x ? x + (x > 1 ? ' X-tokens' : ' X-token') : ''));
    p.x276 = false; var side = upg(p, a) && !p.upNext[a] ? 2 : 1, v = altV(p, a), list = [{ k: 'action', seat: s, a: a, st: st, side: side, v: v }];
    if (twice) list.push({ k: 'again', seat: s, a: a, st: st, side: side, v: v });
    if (a === 'animals' && v === 4) (G.afterQ = G.afterQ || []).push({ k: 'mark', seat: s, why: 'Window Shopper' });
    if (a === 'cards' && v === 4) (G.afterQ = G.afterQ || []).push({ k: 'slotMove', seat: s, kinds: null, to: [1], cost: side === 2 ? 0 : 2, why: 'Quick Shuffle' });
    return list.concat([{ k: 'moveCard', seat: s, a: a }, { k: 'after', seat: s }]);
  }
  function altV(p, k) { return p.alt && p.alt[k] || undefined; }   // which alternate action card lies there (0: the standard one)
  function noAnimal(p) { return !p.hand.some(function (c) { return CARD[c].type === 'animal'; }); }
  function useOptions(G, s, a) {   // [{x, st}]: the X-tokens worth spending on that card now
    var p = P(G, s), out = [], last = null;
    for (var x = 0; x <= p.x; x++) {
      var st = Math.max(0, slotOf(p, a) + x + strengthMods(p, a));
      if (st !== last && feasible(G, s, a, st)) { out.push(x); last = st; }
      if ((a === 'cards' || a === 'animals') && st >= 5) break;
    }
    return out;
  }
  function NAMES_ACT(k) { return { animals: 'Animals', build: 'Build', cards: 'Cards', assoc: 'Association', sponsors: 'Sponsors' }[k]; }
  // can an action of kind k at strength st do anything at all? (you may not do nothing)
  function feasible(G, s, k, st) {
    if (k === 'cards') return true;
    if (k === 'sponsors') return true;   // the break/money option is always possible
    var p = P(G, s), side = upg(p, k) && !p.upNext[k] ? 2 : 1;
    var e = { k: k === 'animals' ? 'animals' : k === 'build' ? 'build' : 'assoc', seat: s, st: st, side: side, left: k === 'animals' ? ANIM_TBL[side][Math.min(st, 5) - 1] || 0 : st, done: [], n: 0, alt: altV(p, k) };
    if (st <= 0) return false;
    if (k === 'build' && e.alt === 3) e.left++;
    if (k === 'animals' && !e.left && !(e.alt === 2 && noAnimal(p))) return false;
    return H[e.k].moves(G, e).length > 0;
  }
  function moveCard(p, k, to) {   // to: 1 or 5 (slot numbers)
    var i = p.slots.indexOf(k); p.slots.splice(i, 1);
    if (to === 5) p.slots.push(k); else p.slots.unshift(k);
  }
  H.moveCard = { auto: function (G, e) { delete P(G, e.seat).fund; moveCard(P(G, e.seat), e.a, 1); } };
  H.after = { auto: function (G, e) { var q = (G.afterQ || []).slice(); G.afterQ = []; seq(G, q); } };
  H.action = { auto: function (G, e) {
    var p = P(G, e.seat), side = e.side, st = e.st, v = e.v;
    if (e.a === 'animals') {
      var list = [];
      if (side === 2 && st >= 5) list.push({ k: 'animRep', seat: e.seat });
      list.push({ k: 'animals', seat: e.seat, st: st, side: side, left: ANIM_TBL[side][Math.min(st, 5) - 1] || 0, n: 0, small: true, alt: v });
      seq(G, list);
    } else if (e.a === 'build') push(G, { k: 'build', seat: e.seat, st: st, side: side, left: v === 3 ? st + 1 : st, done: [], n: 0, alt: v });
    else if (e.a === 'cards') {
      advanceBreak(G, twist(p, 'tw5') ? 1 : 2, e.seat, 'Cards action');
      if (twist(p, 'tw6') && st > 0 && st <= 2) gainMoney(G, e.seat, 2, 'Field notes');
      var t = CARDS_TBL[side][Math.min(Math.max(st, 1), 5) - 1];
      if (st <= 0) return;
      push(G, { k: 'cards', seat: e.seat, st: st, side: side, draw: t[0], drop: v === 1 ? 0 : t[1], alt: v });
      if (v === 2) push(G, { k: 'dig', seat: e.seat, n: side, why: 'Second Look' });
    } else if (e.a === 'assoc') push(G, { k: 'assoc', seat: e.seat, st: st, side: side, left: st, done: [], n: 0, don: false, alt: v });
    else if (e.a === 'sponsors') { if (v === 2) p.fund = side === 2 ? 5 : 3; push(G, { k: 'sponsors', seat: e.seat, st: st, side: side, left: side === 2 ? st + 1 : st, n: 0, alt: v }); }
  } };
  H.again = {   // Double token: the second action is a choice; the token is spent either way
    moves: function (G, e) { return feasible(G, e.seat, e.a, e.st) ? [{ t: 'again', yes: true }, { t: 'again', yes: false }] : []; },
    apply: function (G, e, mv) { if (mv.yes) push(G, { k: 'action', seat: e.seat, a: e.a, st: e.st, side: e.side, v: e.v }); }
  };
  H.endTurn = { auto: function (G, e) { delete P(G, e.seat).pep;
    var s = e.seat, p = P(G, s);
    p.upNext = {}; delete p.pep; delete p.miss;
    if (!p.stung && Object.keys(p.venom).length) { var sting = Math.min(2, p.money); p.money -= sting; log(G, s, 'pays ' + sting + ' money', 'a Sting token is still on a card'); }
    delete p.stung;
    refill(G);
    if (G.solo) {
      G.soloLeft--;
      if (G.soloLeft <= 0) {
        if (G.soloRound >= 5) { return finish(G); }
        G.soloRound++; G.soloLeft = 7 - G.soloRound;
        seq(G, [{ k: 'break', seat: s }, { k: 'nextTurn', seat: s }]);
        return;
      }
      push(G, { k: 'nextTurn', seat: s }); return;
    }
    // game end trigger at the end of your own turn
    if (G.endLeft < 0 && vpOf(p) >= 0) { G.endLeft = G.n - 1; G.endBy = s; log(G, s, 'triggers the game end', 'appeal and conservation meet'); }
    else if (G.endLeft < 0 && G.roundLim && s === G.n - 1 && G.turn >= G.roundLim * G.n) { G.endLeft = 0; G.endBy = s; log(G, s, 'last round played', 'short game'); }   // optional round limit (short game); off by default
    else if (G.endLeft > 0) G.endLeft--;
    var list = [];
    if (G.breakBy != null) { if (dockOpen(G, s)) list.push({ k: 'dockLast', seat: s }); list.push({ k: 'break', seat: s }); }
    list.push({ k: 'nextTurn', seat: s });
    seq(G, list);
  } };
  H.dockLast = { moves: function () { return [{ t: 'skip' }]; }, apply: function () { } };   // last chance to sell before the break's hand limit
  H.nextTurn = { auto: function (G, e) {
    delete P(G, G.cur).sold;
    if (!G.solo && G.endLeft === 0) return finish(G);
    G.cur = (G.cur + 1) % G.n;
  } };

  // ---------------------------------------------------------------- the break
  H.break = { auto: function (G, e) {
    var trig = G.breakBy == null ? G.cur : G.breakBy;
    G.breaks++;
    if (!G.solo) gainX(G, trig, 1, 'triggered the break');
    log(G, trig, 'break ' + G.breaks, '');
    if (G.solo) {   // block the lowest open donation space
      if (G.don + G.donBlocked < donVals(G).length) G.donBlocked++;
    }
    var list = [];
    for (var i = 0; i < G.n; i++) { var s = (trig + i) % G.n; if (PL.shelves(G.pl[s])) list.push({ k: 'cave', seat: s, why: 'Hollow Caves' }); list.push({ k: 'handLimit', seat: s }); }
    list.push({ k: 'breakReset', seat: trig });
    for (i = 0; i < G.n; i++) list.push({ k: 'income', seat: (trig + i) % G.n });
    list.push({ k: 'breakEnd', seat: trig });
    seq(G, list);
  } };
  H.handLimit = {
    moves: function (G, e) { var p = P(G, e.seat), l = PL.loose(p); if (l.length <= p.handLimit) return []; return uniq(l).map(function (c) { return { t: 'drop', c: c }; }); },
    apply: function (G, e, mv) { var p = P(G, e.seat); p.hand.splice(p.hand.indexOf(mv.c), 1); discard(G, mv.c); push(G, e); }
  };
  H.breakReset = { auto: function (G, e) {
    G.pl.forEach(function (p) { p.mult = {}; p.venom = {}; p.constr = {}; p.wFree = p.wTotal; });
    G.tasks = {}; G.zoosAv = CONTS.slice(); G.unisAv = ['u1', 'u2', 'u3'];
    if (sea(G)) { if (!WG.on(G)) { G.schools.push(G.schools.shift()); G.unisAv.push(G.schools[0]); } else if (!G.unisAv.some(function (u) { return uniOf(u).cat; })) G.unisAv = G.unisAv.concat(G.schools); }
    G.pl.forEach(function (p) { p.x276 = false; });
    var d = G.disp; [0, 1].forEach(function (i) { if (d[i]) discard(G, d[i]); d[i] = null; });
    refill(G);
  } };
  function incomeOf(G, s) {
    var p = P(G, s), inc = 0;
    for (var i = D.income.length - 1; i >= 0; i--) if (p.appeal >= D.income[i][0]) { inc = D.income[i][1]; break; }
    return inc;
  }
  function kioskIncome(G, s) {
    var p = P(G, s), I = mapInfo(p), tot = 0, owner = {};
    p.bld.forEach(function (b, i) { b.cells.forEach(function (k) { owner[k] = i; }); });
    p.bld.forEach(function (k) {
      if (k.type !== 'kiosk') return; var seen = {};
      I.nb[k.cells[0]].forEach(function (n) {
        var j = owner[n]; if (j == null || seen[j]) return; seen[j] = 1; var b = p.bld[j];
        if (b.type === 'kiosk') return;
        if (/^enc/.test(b.type) && !b.occ) return;
        tot++;
      });
    });
    return tot;
  }
  H.income = { auto: function (G, e) {
    var s = e.seat, p = P(G, s);
    refill(G); G.afterQ = []; push(G, { k: 'after', seat: s });   // 'after finishing' bonuses gained in a break run at the end of this income
    gainMoney(G, s, incomeOf(G, s), 'appeal income');
    gainMoney(G, s, kioskIncome(G, s), 'kiosk income');
    gainMoney(G, s, kitchenIncome(G, s), 'garden kitchen');
    gainMoney(G, s, kioskLane(G, s), 'kiosk lane');
    p.left.forEach(function (c, i) { if (p.leftUsed[i] && INCOME.test(c)) bonus(G, s, c, 'uncovered income space'); });
    PL.income(G, s); FX.income(API, G, s);
  } };
  H.breakEnd = { auto: function (G, e) {
    refill(G);
    G.brk = 0; G.breakBy = null;
    if (!G.solo && G.endLeft < 0) {
      for (var i = 0; i < G.n; i++) if (vpOf(G.pl[i]) >= 0) { G.endLeft = G.n; G.endBy = i; log(G, i, 'triggers the game end during the break', ''); break; }
    }
  } };

  // ---------------------------------------------------------------- final scoring
  function finalCount(G, s, fid) {   // how many of the counted thing this zoo has now; null = the card has no count (arch, kinds)
    var p = P(G, s), c = icons(G, s), I = mapInfo(p);
    switch (FINAL[fid].key) {
      case 'large': return p.zoo.filter(function (id) { return CARD[id].size >= 4; }).length;
      case 'small': return p.zoo.filter(function (id) { return CARD[id].size <= 2; }).length;
      case 'sci': return c.sci || 0;
      case 'support': return p.supports;
      case 'empty': var cov = covered(p); return I.keys.filter(function (k) { return I.buildable(k) && !cov[k]; }).length;
      case 'rep': return p.rep;
      case 'sponsors': return p.spons.length;
      case 'rock': return c.rock || 0;
      case 'water': return c.water || 0;
      case 'sea': return c.sea || 0;
      case 'stalls': return p.bld.filter(function (b) { return b.type === 'kiosk' || b.type === 'pavilion'; }).length;
    }
    return WG.finalCount(G, s, FINAL[fid].key);
  }
  function finalPoints(G, s, fid) {
    var f = FINAL[fid], p = P(G, s), c = icons(G, s), I = mapInfo(p), v = 0, n = finalCount(G, s, fid);
    if (n != null) return f.th.filter(function (t) { return n >= t; }).length;
    switch (f.key) {
      case 'intl': return WG.intl(G, s);
      case 'arch':
        var cells = []; p.bld.forEach(function (b) { cells = cells.concat(b.cells); });
        var cv = covered(p), touched = function (t) { return M.adjOf(p.map, cells, t).length === I.keys.filter(function (k) { return M.isT(I.cells[k].t, t) && !cv[k]; }).length; };   // built-over rock or water no longer counts
        v += touched('W') ? 1 : 0; v += touched('R') ? 1 : 0;
        v += Object.keys(I.border).every(function (k) { return cv[k]; }) ? 1 : 0; v += p.full ? 1 : 0; return v;
      case 'kinds':
        var r = icons(G, (s + G.n - 1) % G.n); if (G.n === 1) r = {};
        CATS.forEach(function (k) { if ((c[k] || 0) > (r[k] || 0)) v++; }); return Math.min(4, v);
    }
    return 0;
  }
  function finish(G) {
    FX.first(G);
    G.pl.forEach(function (p, s) {
      if (!G.tenDone && p.finals.length > 1) dropWorst(G, s);   // nobody reached 10: one card goes; every other one scores
      var fp = 0, c0 = p.cons; p.finals.forEach(function (f) { fp += finalPoints(G, s, f); });
      p.finalCP = fp; if (fp) gainCons(G, s, fp, 'final scoring card');
      var c1 = p.cons, a1 = p.appeal;
      FX.endgame(API, G, s);
      p.endBk = { appeal: p.appeal, consBefore: c0, finalId: p.finals[0] || null, finalIds: p.finals.slice(), finalCP: c1 - c0, sponsorCons: p.cons - c1, sponsorAppeal: p.appeal - a1, cons: p.cons, vp: vpOf(p) };
    });
    if (WG.on(G)) WG.last(G);
    G.pend = [];
    G.over = true;
    var best = null;
    G.result = G.pl.map(function (p, s) { return { seat: s, vp: vpOf(p), appeal: p.appeal, cons: p.cons, supports: p.supports }; });
    G.result.forEach(function (r) { if (!best || r.vp > best.vp || (r.vp === best.vp && r.supports > best.supports)) best = r; });
    var ties = G.result.filter(function (r) { return r.vp === best.vp && r.supports === best.supports; });
    G.winner = G.solo ? (best.vp >= 0 ? 0 : -1) : (ties.length > 1 ? ties.map(function (r) { return r.seat; }) : best.seat);
    log(G, null, 'game over', JSON.stringify(G.result.map(function (r) { return r.vp; })));
  }
  function dropWorst(G, s) { var p = P(G, s), w = p.finals[0]; p.finals.forEach(function (f) { if (finalPoints(G, s, f) <= finalPoints(G, s, w)) w = f; }); p.finals = p.finals.filter(function (f) { return f !== w; }); }

  // ---------------------------------------------------------------- setup decisions
  function uniq(a) { var o = []; a.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  H.keep = {   // pick 4 of 8 one at a time (picked cards go to .kept)
    moves: function (G, e) { var p = P(G, e.seat); return uniq(p.hand).map(function (c) { return { t: 'keep', c: c }; }); },
    apply: function (G, e, mv) {
      var p = P(G, e.seat); e.kept = (e.kept || []).concat([mv.c]); p.hand.splice(p.hand.indexOf(mv.c), 1);
      if (e.kept.length < e.n) { push(G, e); return; }
      p.hand.forEach(function (c) { discard(G, c); }); p.hand = e.kept;
    }
  };
  H.twist = {   // Sea Wing: keep 2 of 4 dealt twists, for two different action cards
    moves: function (G, e) { var p = P(G, e.seat), has = (p.twists || []).map(function (x) { return twistOf(x).a; }); return e.opts.filter(function (x) { return has.indexOf(twistOf(x).a) < 0; }).map(function (x) { return { t: 'twist', o: x }; }); },
    apply: function (G, e, mv) { var p = P(G, e.seat); p.twists = (p.twists || []).concat(mv.o); log(G, e.seat, 'gives ' + NAMES_ACT(twistOf(mv.o).a) + ' the twist ' + twistOf(mv.o).name, ''); if (e.n > 1) push(G, { k: 'twist', seat: e.seat, n: e.n - 1, opts: e.opts.filter(function (x) { return x !== mv.o; }) }); }
  };
  function twistOf(id) { return SEA.twists.filter(function (t) { return t.id === id; })[0]; }
  H.finalDrop = {
    moves: function (G, e) { var p = P(G, e.seat); if (p.finals.length < 2) return []; return p.finals.map(function (f) { return { t: 'dropFinal', f: f }; }); },
    apply: function (G, e, mv) { var p = P(G, e.seat); p.finals.splice(p.finals.indexOf(mv.f), 1); G.finDeck.unshift(mv.f); }
  };

  // ---------------------------------------------------------------- generic bonus decisions
  H.choose = {
    moves: function (G, e) { return e.opts.map(function (o) { return { t: 'choose', o: o }; }); },
    apply: function (G, e, mv) { bonus(G, e.seat, mv.o, e.why); }
  };
  H.upgrade = {
    moves: function (G, e) { var p = P(G, e.seat); return KINDS.filter(function (k) { return !upg(p, k); }).map(function (k) { return { t: 'upgrade', a: k }; }); },
    apply: function (G, e, mv) { var p = P(G, e.seat); p.up[mv.a] = true; p.upNext[mv.a] = true; if (mv.a === 'cards') { } log(G, e.seat, 'upgrades ' + NAMES_ACT(mv.a), e.why); }
  };
  H.tile = {
    moves: function (G, e) { return [{ t: 'tile', o: 'm5' }].concat(G.tiles[e.at].map(function (t) { return { t: 'tile', o: t }; })); },
    apply: function (G, e, mv) {
      if (mv.o !== 'm5') { var l = G.tiles[e.at]; l.splice(l.indexOf(mv.o), 1); }
      bonus(G, e.seat, mv.o === 'enc3' ? 'enc3' : mv.o, 'Conservation ' + e.at + ' bonus');
    }
  };
  H.take = {   // take n cards one by one: deck or display within reputation range
    moves: function (G, e) {
      var p = P(G, e.seat), out = [{ t: 'take', from: 'deck' }];
      G.disp.forEach(function (c, i) { if (c && inRange(p, i)) out.push({ t: 'take', from: i }); });
      if (!G.deck.length && !G.disc.length) out.shift();
      return out;
    },
    apply: function (G, e, mv) {
      if (mv.from === 'deck') draw(G, e.seat, 1, e.why); else { takeDisp(G, e.seat, mv.from); log(G, e.seat, 'takes ' + nameOf(P(G, e.seat).hand[P(G, e.seat).hand.length - 1]), e.why); }
      if (e.n > 1) push(G, { k: 'take', seat: e.seat, n: e.n - 1, why: e.why });
    }
  };
  H.freeBuild = {
    moves: function (G, e) {
      var out = [];
      e.types.forEach(function (t) {
        var b = D.buildings[t]; var p = P(G, e.seat);
        if (b && b.once && p.bld.some(function (x) { return x.type === t; })) return;
        legalPlacements(G, e.seat, t).forEach(function (cs) { out.push({ t: 'build', b: t, cells: cs }); });
      });
      if (out.length) out.push({ t: 'skip' });
      return out;
    },
    apply: function (G, e, mv) {
      if (mv.t === 'skip') return;
      place(G, e.seat, mv.b, mv.cells, e.why);
      if (e.n > 1) push(G, { k: 'freeBuild', seat: e.seat, types: e.types, n: e.n - 1, why: e.why });
    }
  };
  H.multTok = {
    moves: function () { return KINDS.map(function (k) { return { t: 'mult', a: k }; }); },
    apply: function (G, e, mv) { var p = P(G, e.seat); p.mult[mv.a] = (p.mult[mv.a] || 0) + 1; log(G, e.seat, 'Double token on ' + NAMES_ACT(mv.a), e.why); }
  };
  function zooOk(p) { return p.partners.length < 2 || (p.partners.length < 4 && upg(p, 'assoc')); }
  H.freeUni = {
    moves: function (G, e) { var p = P(G, e.seat); if (p.unis.length >= 3) return []; return G.unisAv.filter(function (u) { return uniFree(p, u); }).map(function (u) { return { t: 'uni', u: u }; }); },
    apply: function (G, e, mv) { takeUni(G, e.seat, mv.u, e.why); }
  };
  H.freeZoo = {
    moves: function (G, e) { var p = P(G, e.seat); if (!zooOk(p)) return []; return G.zoosAv.filter(function (c) { return p.partners.indexOf(c) < 0; }).map(function (c) { return { t: 'zoo', c: c }; }); },
    apply: function (G, e, mv) { takeZoo(G, e.seat, mv.c, e.why); }
  };
  function takeZoo(G, s, c, why, supply) {
    var p = P(G, s), before = icons(G, s); if (G.zoosAv.indexOf(c) >= 0 && !supply) G.zoosAv.splice(G.zoosAv.indexOf(c), 1); p.partners.push(c);
    log(G, s, 'gains a partner zoo (' + c + ')', why);
    var zb = printed(G, s, 'zooBonus', p.partners.length - 2); if (zb) bonus(G, s, zb, ['second', 'third', 'fourth'][p.partners.length - 2] + ' partner zoo'); pairs(G, s);
    FX.gainedIcons(API, G, s, [c], before, null);
  }
  function uniFree(p, u) { return p.unis.indexOf(u) < 0 && !(uniOf(u).cat && p.unis.some(function (x) { return uniOf(x).cat; })); }   // one species school at most
  function takeUni(G, s, u, why, supply) {
    var p = P(G, s), U = uniOf(u);
    var had = icons(G, s); if (G.unisAv.indexOf(u) >= 0 && !supply) G.unisAv.splice(G.unisAv.indexOf(u), 1); p.unis.push(u);
    if (U.cat && WG.on(G)) { G.unisAv = G.unisAv.filter(function (x) { return !uniOf(x).cat; }); G.schools.splice(G.schools.indexOf(u), 1); }   // the generic school leaves the board until the next break
    log(G, s, 'gains ' + U.name, why);
    if (U.hand) p.handLimit = Math.max(p.handLimit, U.hand + (p.pocket || 0));
    if (U.rp) gainRep(G, s, U.rp, U.name);
    if (U.cat) { var c, out = []; while ((c = drawOne(G)) && out.length < 260) { if ((CARD[c].cat || CARD[c].icons || []).indexOf(U.cat) >= 0) { p.hand.push(c); log(G, s, 'finds ' + nameOf(c), U.name); break; } out.push(c); } out.forEach(function (x) { if (WG.on(G)) G.deck.unshift(x); else discard(G, x); }); if (WG.on(G)) FX.gainedIcons(API, G, s, [U.cat, 'sci'], had, 'uni'); }
    var ub = printed(G, s, 'uniBonus', p.unis.length - 2); if (ub) bonus(G, s, ub, p.unis.length === 2 ? 'second university' : 'third university'); pairs(G, s);
  }

  // ---------------------------------------------------------------- ANIMALS action
  H.animRep = {
    moves: function () { return [{ t: 'animRep', yes: true }, { t: 'animRep', yes: false }]; },
    apply: function (G, e, mv) { if (mv.yes) gainRep(G, e.seat, 1, 'Animals II strength 5'); }
  };
  function animalOptions(G, s, side, onlySmall, waive) {   // waive: 1 condition may be missed (alternate Animals)
    var p = P(G, s), out = [];
    var srcs = p.hand.map(function (c) { return { c: c, from: 'hand', extra: 0 }; });
    if (side === 2) G.disp.forEach(function (c, i) { if (c && inRange(p, i)) srcs.push({ c: c, from: i, extra: i + 1 }); });
    var seen = {};
    srcs.forEach(function (x) {
      var a = CARD[x.c]; if (!a || a.type !== 'animal') return;
      if (seen[x.c + ':' + x.from]) return; seen[x.c + ':' + x.from] = 1;
      if (onlySmall && a.size > 2) return;
      if (!reqOk(G, s, a, waive ? { miss: (p.miss || 0) + 1 } : undefined)) return;
      var cost = animalCost(G, s, a, x.extra); if (cost > p.money) return;
      fits(G, s, a).forEach(function (h) { out.push({ t: 'animal', c: x.c, from: x.from, home: h }); });
      splits(G, s, a).forEach(function (q) { out.push({ t: 'animal', c: x.c, from: x.from, home: q.home, put: q.put }); });
    });
    return out;
  }
  H.animals = {
    moves: function (G, e) {
      var out = e.left > 0 ? animalOptions(G, e.seat, e.side, e.onlySmall, e.alt === 1 && !e.n && e.left >= 2) : [];
      if (e.n > 0 || (e.alt === 2 && e.st > 0 && noAnimal(P(G, e.seat)))) out.push({ t: 'done' });
      return out;
    },
    apply: function (G, e, mv) {
      if (mv.t === 'done') {
        FX.animalsDone(API, G, e);
        if (e.alt === 2 && noAnimal(P(G, e.seat))) { var pool = []; for (var j = 0; j < (e.side === 2 ? 6 : 4); j++) { var d = drawOne(G); if (d) pool.push(d); } push(G, { k: 'keepOf', seat: e.seat, pool: pool, keep: 1, why: 'Field Scout' }); }
        return;
      }
      var s = e.seat, p = P(G, s), a = CARD[mv.c];
      var cost = animalCost(G, s, a, mv.from === 'hand' ? 0 : mv.from + 1, e);
      var waived = e.alt === 1 && !e.n && !reqOk(G, s, a);   // only the card let it in: then it is the only animal
      p.money -= cost; if (waived) e.left = 1; else { SX.paidMiss(G, s, a); if (p.camo && !reqOk(G, s, a, { plain: 1 })) p.camo = 0; }
      if (e.alt === 4 && e.side === 2 && mv.from !== 'hand' && G.marks && G.marks[mv.c] === s) gainRep(G, s, 1, 'Window Shopper');
      if (mv.from === 'hand') p.hand.splice(p.hand.indexOf(mv.c), 1); else G.disp[mv.from] = null;
      e.n++; e.left--; if (a.size > 2) e.small = false;
      if (e.n === 2 && twist(p, 'tw2')) gainAppeal(G, s, 2, 'Open day');
      push(G, e);     // come back for the next animal after this one's effects
      if (e.alt === 3 && e.side === 2) push(G, { k: 'altPay', seat: s, why: 'Welcome Deal' });
      playAnimal(G, s, a, mv.home, cost, mv.put);
    }
  };
  function playAnimal(G, s, a, home, cost, put) {
    var p = P(G, s), b = p.bld[home];
    var spx = HOUSE[b.type];
    if (put) { put.forEach(function (q) { var t = p.bld[q[0]]; t.tok += q[1]; (t.part = t.part || {})[a.id] = q[1]; }); b.an.push(a.id); }
    else if (spx) { var r = a.sp.filter(function (x) { return x.t === spx; })[0]; b.tok += r.n; b.an.push(a.id); }
    else if (b.occ) { b.an.push(a.id); b.flock = (b.flock || []).concat([a.id]); }
    else {
      b.occ = true; b.an.push(a.id);
      if (powerOn(p, 'tower') && M.adjOf(p.map, b.cells, 'T').length) gainAppeal(G, s, 2, 'lookout tower');
    }
    p.zoo.push(a.id);
    log(G, s, 'plays ' + a.name, 'paid ' + cost);
    var before = icons(G, s); a.cat.concat(a.cont).forEach(function (k) { before[k]--; });
    gainAppeal(G, s, a.ap, a.name); gainRep(G, s, a.rp, a.name); gainCons(G, s, a.cp, a.name);
    if (p.waza && hasSp(p, 227)) gainAppeal(G, s, p.waza === 'small' && a.size <= 2 ? 2 : p.waza === 'large' && a.size >= 4 ? 4 : 0, 'Global Pledge');
    PL.animal(G, s, a, b); FX.animal(API, G, s, a);
    FX.gainedIcons(API, G, s, a.cat.concat(a.cont).concat(rep('water', a.water)).concat(rep('rock', a.rock)), before);
  }
  function rep(k, n) { var o = []; for (var i = 0; i < n; i++) o.push(k); return o; }
  H.moveIn = {   // after building a reptile house / aviary: move matching animals out of standard enclosures (each your choice)
    moves: function (G, e) {
      var p = P(G, e.seat), b = p.bld[e.b], t = HOUSE[b.type], cap = tankCap(G, b.type), out = [];
      p.bld.forEach(function (x, i) {
        if (!/^enc/.test(x.type) || !x.occ) return;
        x.an.forEach(function (id) { var r = CARD[id].sp.filter(function (q) { return q.t === t; })[0]; if (r && b.tok + r.n <= cap && (!x.flock || x.flock.indexOf(id) < 0)) out.push({ t: 'moveIn', c: id }); });
      });
      if (out.length) out.push({ t: 'skip' });
      return out;
    },
    apply: function (G, e, mv) {
      if (mv.t === 'skip') return;
      var p = P(G, e.seat), b = p.bld[e.b], t = HOUSE[b.type], a = CARD[mv.c];
      var src = p.bld.filter(function (x) { return x.an.indexOf(mv.c) >= 0 && /^enc/.test(x.type); })[0];
      src.an.splice(src.an.indexOf(mv.c), 1);
      // flip the smallest occupied enclosure meeting the animal's needs
      flipFor(G, e.seat, a, src);
      b.tok += a.sp.filter(function (q) { return q.t === t; })[0].n; b.an.push(mv.c);
      log(G, e.seat, a.name + ' moves into the ' + b.type, '');
      push(G, e);
    }
  };
  function flipFor(G, s, a, hint) {   // empty one occupied standard enclosure for animal a (errata rule)
    var p = P(G, s), cand = p.bld.filter(function (x) { return /^enc/.test(x.type) && x.occ && x.an.length === 0 && cellSize(p, x) >= a.size; });
    if (hint && hint.an.length === 0 && hint.occ && cand.indexOf(hint) < 0) cand.push(hint);
    var full = cand.filter(function (x) { return adjCount(p, x.cells, 'R') >= a.rock && adjCount(p, x.cells, 'W') >= a.water; });
    var pool = full.length ? full : cand;
    pool.sort(function (x, y) { return cellSize(p, x) - cellSize(p, y); });
    if (pool[0]) { pool[0].occ = false; pool[0].flock = []; }
  }

  // ---------------------------------------------------------------- BUILD action
  H.build = {
    moves: function (G, e) {
      var p = P(G, e.seat), out = [];
      var types = ['kiosk', 'pavilion', 'enc1', 'enc2', 'enc3', 'enc4', 'enc5', 'petting'].concat(e.side === 2 ? ['reptile', 'aviary'] : [], sea(G) ? ['tank2', 'tank5'] : []);
      var canMore = e.side === 2 || e.n === 0;
      types.forEach(function (t) {
        var b = D.buildings[t];
        var extra = e.eng === 'avail' && e.done.indexOf(t) >= 0 && !b.cap;
        if (!extra) {
          if (!canMore) return;
          if (b.size > Math.min(e.left, 5) && !(e.side === 1 && b.size <= Math.min(e.st, 5) && e.n === 0)) return;
          if (e.side === 1 && b.size > Math.min(e.st + (e.alt === 3 ? 1 : 0), 5)) return;
          if (e.done.indexOf(t) >= 0 && !(e.alt === 3 && e.side === 2)) return;
        }
        if (b.once && p.bld.some(function (x) { return x.type === t; })) return;
        if (b.cost > p.money) return;
        legalPlacements(G, e.seat, t, e.alt === 4 ? { cover: 1 } : undefined).forEach(function (cs) {
          if (e.alt === 4) { var tp = terrainPrice(p, e, cs); if (Math.abs(tp) > (e.wet ? 0 : 2) || b.cost + tp > p.money) return; }   // 1 rock or water space an action
          out.push(extra ? { t: 'build', b: t, cells: cs, eng: true } : { t: 'build', b: t, cells: cs });
        });
      });
      var spare = e.alt === 1 ? 'pavilion' : e.alt === 2 ? 'kiosk' : null;   // alternate Build: one more, paid on top, outside the size limit
      if (spare && e.n > 0 && !e.xb && D.buildings[spare].cost + (e.side === 2 ? 0 : 1) <= p.money) legalPlacements(G, e.seat, spare).forEach(function (cs) { out.push({ t: 'build', b: spare, cells: cs, xb: true }); });
      if (e.n > 0) out.push({ t: 'done' });
      return out;
    },
    apply: function (G, e, mv) {
      if (mv.t === 'done') return;
      var p = P(G, e.seat), b = D.buildings[mv.b];
      p.money -= b.cost;
      if (e.alt === 4) { var tp = terrainPrice(p, e, mv.cells); if (tp) e.wet = true; p.money -= tp; }
      if (mv.xb) { e.xb = true; p.money -= e.side === 2 ? 0 : 1; }
      else if (mv.eng) e.eng = 'used';
      else { e.n++; e.left -= b.size; e.done.push(mv.b); if (hasSp(p, 217) && !e.eng) e.eng = 'avail'; }
      push(G, e);
      place(G, e.seat, mv.b, mv.cells, 'Build action');
    }
  };

  function terrainPrice(p, e, cells) { var I = mapInfo(p), n = cells.filter(function (k) { return /[RW]/.test(I.cells[k].t); }).length; return (e.side === 2 ? -2 : 2) * n; }

  // ---------------------------------------------------------------- CARDS action
  H.cards = {
    moves: function (G, e) {
      var p = P(G, e.seat), out = [];
      if (e.side === 1) out.push({ t: 'draw' }); else out.push({ t: 'pick' });
      var snapAt = e.alt === 3 ? (e.side === 1 ? 3 : 2) : e.side === 1 ? 5 : 3;
      if (e.st >= snapAt) G.disp.forEach(function (c, i) { if (c) out.push({ t: 'snap', i: i }); });
      return out;
    },
    apply: function (G, e, mv) {
      var s = e.seat;
      if (mv.t === 'snap') { var c = takeDisp(G, s, mv.i); log(G, s, 'snaps ' + nameOf(c), 'Cards action'); if (e.alt === 3 && e.side === 2 && e.st >= 5) { refill(G); push(G, { k: 'snap', seat: s, n: 1, may: true, why: 'Early Bird' }); } return; }
      if (mv.t === 'draw') { draw(G, s, e.draw, 'Cards action'); if (e.drop) push(G, { k: 'drop', seat: s, n: e.drop }); return; }
      if (e.drop) push(G, { k: 'drop', seat: s, n: e.drop });
      push(G, { k: 'take', seat: s, n: e.draw, why: 'Cards action' });
    }
  };
  H.drop = {
    moves: function (G, e) { var p = P(G, e.seat); return uniq(p.hand).map(function (c) { return { t: 'drop', c: c }; }); },
    apply: function (G, e, mv) { var p = P(G, e.seat); p.hand.splice(p.hand.indexOf(mv.c), 1); discard(G, mv.c); if (e.n > 1) push(G, { k: 'drop', seat: e.seat, n: e.n - 1 }); }
  };

  // ---------------------------------------------------------------- ASSOCIATION action
  function workersNeeded(G, s, task) { var have = (G.tasks[task] || {})[s] || 0; return have === 0 ? 1 : have === 1 ? 2 : 99; }
  function projCost(p) { return hasSp(p, 203) ? 4 : 5; }
  function projectsInPlay(G) { return G.base.concat(G.played); }
  function relOk(p, a, need) { var sz = a.size; return need === 4 ? sz >= 4 : need === 3 ? sz === 3 : sz <= 2; }
  function projectSlots(G, s, pid, opts) {   // legal (slot, extra) choices for seat s on project pid
    var p = P(G, s), pr = CARD[pid], sl = G.slots[pid] || [null, null, null], out = [], c = icons(G, s);
    var again = pr.kind === 'release' && hasSp(p, 224);
    if (p.supported.indexOf(pid) >= 0 && !again) return out;
    var wild = G.base.indexOf(pid) >= 0 && ((hasSp(p, 215) && (p.spTok.s215 || 0) > 0) || (hasSp(p, 218) && (p.spTok.s218 || 0) > 0) || SX.has(p, 'kicon'));
    pr.slots.forEach(function (x, i) {
      if (sl[i] != null) return;
      if (pr.kind === 'release') {
        p.zoo.forEach(function (id) { var a = CARD[id]; if ((a.cat.indexOf(pr.icon) >= 0 || a.cont.indexOf(pr.icon) >= 0) && relOk(p, a, x.need) && out.every(function (o) { return o.slot !== i || o.animal !== id; })) out.push({ slot: i, animal: id }); });
        return;
      }
      var have = projCount(G, s, pr, c);
      if (have >= x.need) out.push({ slot: i });
      else if (wild && have + 1 >= x.need) out.push({ slot: i, wild: true });
    });
    return out;
  }
  function projCount(G, s, pr, c) {
    var p = P(G, s);
    if (pr.icon === 'kinds') return distinct(c, CATS);
    if (pr.icon === 'lands') return distinct(c, CONTS);
    if (pr.icon === 'small') return p.zoo.filter(function (id) { return CARD[id].size <= 2; }).length;
    if (pr.icon === 'large') return p.zoo.filter(function (id) { return CARD[id].size >= 4; }).length;
    if (pr.kind === 'breed') return p.zoo.filter(function (id) { var a = CARD[id]; return a.cat.indexOf(pr.icon) >= 0 && a.cont.some(function (k) { return p.partners.indexOf(k) >= 0; }); }).length;
    return c[pr.icon] || 0;
  }
  H.assoc = {
    moves: function (G, e) {
      var s = e.seat, p = P(G, s), out = [];
      var canMore = e.side === 2 || e.n === 0;
      var helped = e.alt === 2 && e.side === 2, less = 0;   // alternate Association: one more helper makes a task 2 cheaper
      var ok = function (task, cost) { return canMore && e.done.indexOf(task) < 0 && cost - less <= e.left && p.wFree >= workersNeeded(G, s, task) + (less ? 1 : 0); };
      var tasks = function () {
      if (ok('rep', 2)) out.push({ t: 'task', k: 'rep' });
      if (ok('zoo', 3) && zooOk(p) && p.partners.length < 4) (e.alt === 1 ? CONTS : G.zoosAv).forEach(function (c) { if (e.alt === 1 || p.partners.indexOf(c) < 0) out.push({ t: 'task', k: 'zoo', c: c }); });
      if (ok('uni', 4) && p.unis.length < 3) (e.alt === 1 && e.side === 2 ? uniq(G.unisAv.concat('u1', 'u2', 'u3')) : G.unisAv).forEach(function (u) { if (uniFree(p, u) || (e.alt === 1 && e.side === 2 && !uniOf(u).cat)) out.push({ t: 'task', k: 'uni', u: u }); });
      if (e.alt === 2 && e.side === 1 && ok('proj', projCost(p)) && p.wTotal < 4) out.push({ t: 'task', k: 'hire' });
      if (ok('proj', projCost(p)) && (p.leftUsed.indexOf(false) >= 0)) {
        projectsInPlay(G).forEach(function (pid) { projectSlots(G, s, pid).forEach(function (o) { out.push(Object.assign({ t: 'task', k: 'proj', p: pid, from: 'board' }, o)); }); });
        var room = G.played.length < maxPlayed(G) || true;
        var srcs = uniq(p.hand).map(function (c) { return { c: c, from: 'hand', ex: 0 }; });
        if (e.side === 2) G.disp.forEach(function (c, i) { if (c && inRange(p, i)) srcs.push({ c: c, from: i, ex: i + 1 }); });
        srcs.forEach(function (x) {
          var pr = CARD[x.c]; if (!pr || pr.type !== 'project' || x.ex > p.money) return;
          if (room) projectSlots(G, s, x.c).forEach(function (o) { out.push(Object.assign({ t: 'task', k: 'proj', p: x.c, from: x.from }, o)); });
        });
      }
      };
      tasks();
      if (helped) {   // offered only where the 2 saved changes something
        var from = out.length; less = 2; tasks();
        out = out.slice(0, from).concat(out.slice(from).filter(function (m) { var c = m.k === 'proj' ? projCost(p) : D.taskCost[m.k]; return c > e.left || (e.left - c < 2 && e.left - c + 2 >= 2); }).map(function (m) { m.help = true; return m; }));
      }
      if (e.side === 2 && e.n > 0 && !e.don && donationCost(G, s, xOff(p, e)) <= p.money) out.push({ t: 'donate' });
      if (e.alt === 4 && e.side === 1 && e.n === 0 && e.st >= 5) out.push({ t: 'assocGo' });
      if (e.alt === 4 && e.side === 2 && e.n > 0 && !e.don) out.push({ t: 'assocDraw' });
      if (e.n > 0) out.push({ t: 'done' });
      return out;
    },
    apply: function (G, e, mv) {
      var s = e.seat, p = P(G, s);
      if (mv.t === 'done') return;
      if (mv.t === 'assocGo') return FX.ability(G, s, 'DETERMINATION', null, { name: 'Second Wind' });
      if (mv.t === 'assocDraw') { e.don = true; push(G, e); push(G, { k: 'take', seat: s, n: 1, why: 'Second Wind' }); return; }
      if (mv.t === 'donate') { e.don = true; donate(G, s, xOff(p, e)); push(G, e); return; }
      var key = mv.k === 'hire' ? 'proj' : mv.k, cost2 = key === 'proj' ? projCost(p) : D.taskCost[key], w = workersNeeded(G, s, key);
      if (mv.help) { cost2 -= 2; w++; }
      p.wFree -= w; G.tasks[key] = G.tasks[key] || {}; G.tasks[key][s] = (G.tasks[key][s] || 0) + w;
      e.n++; e.left -= cost2; e.done.push(key);
      push(G, e);
      if (mv.k === 'rep') gainRep(G, s, twist(p, 'tw7') ? 3 : 2, 'Association: reputation');
      else if (mv.k === 'zoo') takeZoo(G, s, mv.c, 'Association', e.alt === 1);
      else if (mv.k === 'uni') takeUni(G, s, mv.u, 'Association', e.alt === 1 && e.side === 2 && !uniOf(mv.u).cat);
      else if (mv.k === 'hire') hire(G, s, 'Extra Hands');
      else support(G, s, mv);
      if (e.alt === 3 && e.side === 1 && e.left > 0) gainX(G, s, 1, 'Spare Time');
    }
  };
  function maxPlayed(G) { return G.solo ? 2 : Math.max(2, G.n); }
  function donVals(G) { return G.n === 2 ? D.donations.filter(function (v, i) { return i % 2 === 0; }) : D.donations; }
  function xOff(p, e) { return e.alt === 3 && e.side === 2 ? p.x : 0; }
  function donate(G, s, off) { var p = P(G, s), cost = donationCost(G, s, off); p.money -= cost; if (G.don + G.donBlocked < donVals(G).length) G.don++; p.donations = (p.donations || 0) + 1; gainCons(G, s, 1, 'donation of ' + cost); }
  function donationCost(G, s, off) { var v = donVals(G), i = G.don + G.donBlocked, c = i < v.length ? v[i] : D.donationAfter; if (s != null && hasSp(P(G, s), 273)) c -= icons(G, s).sci || 0; return Math.max(0, (s != null && twist(P(G, s), 'tw8') ? c - 2 : c) - (off || 0)); }
  function support(G, s, mv) {
    var p = P(G, s), pr = CARD[mv.p];
    if (mv.from !== 'board') {
      if (mv.from === 'hand') p.hand.splice(p.hand.indexOf(mv.p), 1); else { p.money -= mv.from + 1; G.disp[mv.from] = null; }
      {   // every project from a hand lies above the board, a base project too
        G.played.unshift(mv.p); G.slots[mv.p] = [null, null, null]; G.owner = G.owner || {}; G.owner[mv.p] = s;
        if (G.played.length > maxPlayed(G)) { var gone = G.played.pop(); G.slots[gone].forEach(function (x, i) { if (x != null && x >= 0) G.pl[x].supports = G.pl[x].supports; }); delete G.slots[gone]; discard(G, gone); }
      }
      log(G, s, 'plays project ' + pr.name, '');
      if (pr.out) gainRep(G, s, pr.out, pr.name);
      if (pr.play) WG.plan(G, s, pr.play, pr);
    }
    if (mv.wild) { if ((p.spTok.s215 || 0) > 0) p.spTok.s215--; else if ((p.spTok.s218 || 0) > 0) p.spTok.s218--; else SX.drop(p, 'kicon'); }
    var slot = pr.slots[mv.slot];
    G.slots[mv.p][mv.slot] = s;
    if (pr.kind === 'release') {
      var a = CARD[mv.animal];
      gainAppeal(G, s, -a.ap, 'released ' + a.name);
      var hb = p.bld.filter(function (b) { return b.an.indexOf(a.id) >= 0; })[0];
      p.zoo.splice(p.zoo.indexOf(a.id), 1); p.released++;
      if (hb) {
        hb.an.splice(hb.an.indexOf(a.id), 1);
        if (/^enc/.test(hb.type)) { if (hb.flock && hb.flock.indexOf(a.id) >= 0) hb.flock.splice(hb.flock.indexOf(a.id), 1); else flipFor(G, s, a, hb); }
        else if (hb.part && hb.part[a.id]) p.bld.forEach(function (t) { if (t.part && t.part[a.id]) { t.tok -= t.part[a.id]; delete t.part[a.id]; } });
        else { var r = a.sp.filter(function (q) { return q.t === HOUSE[hb.type]; })[0]; hb.tok -= r ? r.n : 0; }
      }
      discard(G, a.id);
      if (hasSp(p, 224)) gainCons(G, s, 1, 'Flight Path Study');
    }
    if (p.supported.indexOf(mv.p) < 0) p.supported.push(mv.p);
    p.supports++;
    log(G, s, 'supports ' + pr.name, 'level ' + (mv.slot + 1));
    if (slot.extra) WG.plan(G, s, slot.extra, pr);
    push(G, { k: 'leftTok', seat: s, cp: slot.cp, rp: slot.rp, why: pr.name });
  }
  H.leftTok = {   // move one left-edge token onto the project: gain its bonus (before or after the reward: we take the reward first)
    moves: function (G, e) { var p = P(G, e.seat), out = []; p.leftUsed.forEach(function (u, i) { if (!u) out.push({ t: 'left', i: i }); }); return out; },
    apply: function (G, e, mv) {
      var p = P(G, e.seat); p.leftUsed[mv.i] = true;
      gainCons(G, e.seat, e.cp, e.why); gainRep(G, e.seat, e.rp, e.why);
      bonus(G, e.seat, p.left[mv.i], 'uncovered left-edge bonus');
    },
    empty: function (G, e) { gainCons(G, e.seat, e.cp, e.why); gainRep(G, e.seat, e.rp, e.why); }
  };

  // ---------------------------------------------------------------- SPONSORS action
  function sponsorOptions(G, s, side, left, opt) {
    var p = P(G, s), out = [];
    var srcs = uniq(p.hand).map(function (c) { return { c: c, from: 'hand', ex: 0 }; });
    if (side === 2 && !(opt && opt.handOnly)) G.disp.forEach(function (c, i) { if (c && inRange(p, i)) srcs.push({ c: c, from: i, ex: i + 1 }); });
    srcs.forEach(function (x) {
      var sp = CARD[x.c]; if (!sp || sp.type !== 'sponsor') return;
      var lvl = Math.max(0, sponsorLvl(p, sp) - (opt && opt.less || 0)), pay = x.ex + (opt && opt.payLevel ? lvl : 0);
      if (!(opt && opt.payLevel) && lvl > left) return;
      if (pay > p.money || !sponsorOk(G, s, sp)) return;
      if (sp.bld) legalPlacements(G, s, sp.id, { sponsor: sp.id }).forEach(function (cs) { out.push({ t: 'sponsor', c: x.c, from: x.from, cells: cs }); });
      else out.push({ t: 'sponsor', c: x.c, from: x.from });
    });
    return out;
  }
  H.sponsors = {
    moves: function (G, e) {
      var out = (e.side === 2 || e.n === 0) ? sponsorOptions(G, e.seat, e.side, e.left, e.less ? { less: e.less } : null) : [];
      var p = P(G, e.seat), mine = function (c) { return CARD[c].type === 'sponsor'; };
      if (e.alt === 3 && !e.used) {
        if (p.hand.some(e.side === 2 ? function () { return true; } : mine)) out.push({ t: 'spCard' });
        if (e.side === 2 && p.hand.length && sponsorOptions(G, e.seat, e.side, e.left, { less: 2 }).some(function (m) { return m.from !== 'hand' || p.hand.length > 1; })) out.push({ t: 'spLess' });
      }
      if (e.alt === 4 && e.side === 1 && !e.used && p.hand.some(mine) && G.disp.some(function (c) { return c && mine(c); })) out.push({ t: 'spCard' });
      if (e.alt === 1 && !e.used) {
        if (p.x > 0) out.push({ t: 'spTrade', o: 'money' });
        if (p.money >= 5 && p.x < D.maxX) out.push({ t: 'spTrade', o: 'x' });
        if (e.side === 2 && p.x > 0) out.push({ t: 'spTrade', o: 'repx' });
        if (e.side === 2 && p.money >= 5) out.push({ t: 'spTrade', o: 'repm' });
      }
      if (e.n === 0) out.push({ t: 'sbreak' });
      if ((e.n > 0 && e.side === 2) || (e.n === 0 && e.used === 'card')) out.push({ t: 'done' });
      return out;
    },
    apply: function (G, e, mv) {
      var s = e.seat;
      if (mv.t === 'done') return;
      if (mv.t === 'spCard') { e.used = 'card'; push(G, e); push(G, { k: 'spDrop', seat: s, any: e.alt === 3 && e.side === 2, take: e.alt === 4, why: e.alt === 4 ? 'Talent Swap' : 'Clear Out' }); return; }
      if (mv.t === 'spTrade') {
        var q = P(G, s), why = 'Coin Trader'; e.used = 'trade'; push(G, e);
        if (mv.o === 'money') { q.x--; gainMoney(G, s, 5, why); } else if (mv.o === 'x') { q.money -= 5; gainX(G, s, 1, why); }
        else { if (mv.o === 'repx') q.x--; else q.money -= 5; gainRep(G, s, 1, why); }
        return;
      }
      if (mv.t === 'spLess') { e.used = 'card'; e.less = 2; push(G, e); push(G, { k: 'spDrop', seat: s, any: true, less: true, why: 'Clear Out' }); return; }
      if (mv.t === 'sbreak') { var m = sbreakPay(P(G, s), e); advanceBreak(G, e.st, s, 'Sponsors break option'); gainMoney(G, s, m, 'Sponsors break option');
        if (e.alt === 4 && e.side === 2 && P(G, s).hand.length) push(G, { k: 'spDrop', seat: s, any: true, play: true, why: 'Talent Swap' }); return; }
      var sp = CARD[mv.c]; e.n++; e.left -= Math.max(0, sponsorLvl(P(G, s), sp) - (e.less || 0)); delete e.less;
      if (e.side === 2) push(G, e);
      if (e.n === 1 && twist(P(G, s), 'tw10')) gainAppeal(G, s, 1, 'Thank-you card');
      playSponsor(G, s, mv, 0);
    }
  };
  function sbreakPay(p, e) { return (e.side === 2 ? 2 * e.st : e.st) + (twist(p, 'tw9') ? 2 : 0); }
  function playSponsor(G, s, mv, pay) {
    var p = P(G, s), sp = CARD[mv.c];
    if (mv.from === 'hand') p.hand.splice(p.hand.indexOf(mv.c), 1); else { p.money -= mv.from + 1; G.disp[mv.from] = null; }
    if (pay) p.money -= pay;
    var before = icons(G, s);
    p.spons.push(sp.id);
    log(G, s, 'plays sponsor ' + sp.name, '');
    if (sp.bld) { if (sp.n === 271) p.dig2 = true; place(G, s, sp.id, mv.cells, sp.name, { unique: true }); delete p.dig2; }
    gainAppeal(G, s, sp.ap, sp.name); gainCons(G, s, sp.cp, sp.name); gainRep(G, s, sp.rp, sp.name);
    FX.sponsor(API, G, s, sp);
    var ic = sp.icons.concat(rep('water', sp.water), rep('rock', sp.rock));
    FX.gainedIcons(API, G, s, ic, before, sp.id);
  }

  // ---------------------------------------------------------------- public helpers
  // solo challenge: what is left in the box after a game (cards, final cards, base projects and tiles of that game stay out)
  function leftover(G) {
    var used = G.base.concat(G.played, G.pl[0].hand, G.pl[0].supported), b = G.box || { tiles: null, proj: BASE_PROJ };
    return { cards: G.deck.slice(), finals: G.finDeck.slice(), sets: G.sets, proj: b.proj.filter(function (x) { return used.indexOf(x) < 0; }), tiles: b.tiles };
  }
  function score(G) { return G.pl.map(function (p) { return vpOf(p); }); }
  function clone(G) { return JSON.parse(JSON.stringify(G)); }
  function serialize(G) { return JSON.stringify(G); }
  function deserialize(s) { return JSON.parse(s); }
  // view(G, s): what seat s may know. Hidden: deck order, rivals' hands, rivals' final scoring cards, the final deck, the rng.
  // The unseen cards are pooled, SORTED (so their real order and split cannot leak), re-dealt with a seat-local rng.
  // A decision made on view(G, s) cannot depend on hidden state (tests/fair-test.js proves it by re-dealing hidden cards).
  function view(G, s) {
    var V = clone(G), pool = V.deck.slice(), fpool = V.finDeck.slice(), i;
    for (i = 0; i < V.n; i++) if (i !== s) { pool = pool.concat(V.pl[i].hand); fpool = fpool.concat(V.pl[i].finals); }
    var cmp = function (a, b) { return String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0; };
    pool.sort(cmp); fpool.sort(cmp);
    var R = { rng: ((V.seed * 31 + s * 7 + V.turn * 131 + pool.length) % 2147483647) || 1 };
    shuffle(R, pool); shuffle(R, fpool);
    for (i = 0; i < V.n; i++) if (i !== s) { var h = V.pl[i].hand.length, f = V.pl[i].finals.length; V.pl[i].hand = pool.splice(0, h); V.pl[i].finals = fpool.splice(0, f); }
    V.deck = pool; V.finDeck = fpool; V.rng = R.rng; V.viewOf = s;
    return V;
  }

  var API = { cover: cover, D: D, M: M, gainedIcons: function (G, s, l, b, src) { FX.gainedIcons(API, G, s, l, b, src); }, H: H, CARD: CARD, FINAL: FINAL, KINDS: KINDS, CATS: CATS, CONTS: CONTS, BASE_PROJ: BASE_PROJ, P: P, log: log, push: push, seq: seq, rnd: rnd, shuffle: shuffle,
    gainMoney: gainMoney, gainX: gainX, gainAppeal: gainAppeal, gainCons: gainCons, gainRep: gainRep, hire: hire, bonus: bonus, icons: icons, allIcons: allIcons, distinct: distinct,
    draw: draw, drawOne: drawOne, refill: refill, takeDisp: takeDisp, discard: discard, advanceBreak: advanceBreak, legalPlacements: legalPlacements, place: place, covered: covered,
    clearTok: clearTok, hasSp: hasSp, zoosFor: zoosFor, useCard: useCard, useOptions: useOptions, upg: upg, slotOf: slotOf, moveCard: moveCard, inRange: inRange, uniq: uniq, animalOptions: animalOptions, sponsorOptions: sponsorOptions, playSponsor: playSponsor, sponsorLvl: sponsorLvl,
    adjCount: adjCount, mapInfo: mapInfo, HOUSE: HOUSE, twist: twist, twistOf: twistOf, uniOf: uniOf, sea: sea, donate: donate, ability: function (G, s, k, v, a) { FX.ability(G, s, k, v, a); }, donationCost: donationCost, vpOf: vpOf, nameOf: nameOf, NAMES_ACT: NAMES_ACT, ANIM_TBL: ANIM_TBL, CARDS_TBL: CARDS_TBL, projectsInPlay: projectsInPlay, projCount: projCount, feasible: feasible, reqOk: reqOk, PLOTS: PL };
  FX.install(API); PL.install(API); SX.install(API); WG.install(API);

  return { sbreakPay: sbreakPay, xOff: xOff, newGame: newGame, mapOrder: mapOrder, legal: legal, apply: apply, flow: flow, toMove: toMove, score: score, vp: function (G, s) { return vpOf(G.pl[s]); }, isOver: function (G) { return G.over; },
    clone: clone, view: view, serialize: serialize, deserialize: deserialize, icons: icons, incomeOf: incomeOf, kioskIncome: kioskIncome, kitchenIncome: kitchenIncome, kioskLane: kioskLane, mapPower: function (G, s) { return mapPower(P(G, s)); }, finalPoints: finalPoints, finalCount: finalCount, legalPlacements: legalPlacements,
    animalCost: animalCost, reqOk: reqOk, homes: homes, sponsorOk: sponsorOk, projectSlots: projectSlots, donationCost: donationCost, feasible: feasible,
    folderMax: folderMax, finish: finish, over: function (G, s) { return PL.loose(P(G, s)).length - P(G, s).handLimit; }, limit: function (G, n) { return SX.limit(G, n); }, strength: function (G, s, k) { return Math.max(0, slotOf(P(G, s), k) + strengthMods(P(G, s), k)); }, PLOTS: PL, zoosFor: function (G, s, id) { return zoosFor(P(G, s), CARD[id]); }, leftover: leftover, KINDS: KINDS, CARD: CARD, DATA: D, MAP: M, API: API };
})();
if (typeof module !== 'undefined') module.exports = WH;
