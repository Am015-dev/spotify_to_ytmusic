// Five Plots: five more zoo maps of our own (spaces, edges, bonuses and numbers are our design; no published board was looked at to draw them), each with
// its own power, and the zones and the shelter of the two maps in sea.js. Every hook asks the map for its power first: on any other map it does nothing.
var WH_PLOTS = (function () {
  var NODE = typeof module !== 'undefined' && typeof require === 'function', D = NODE ? require('./data.js') : WH_DATA, E;
  if (NODE) require('./sea.js');
  var STD = { zooBonus: ['upgrade', 'worker', 'cp1'], uniBonus: ['upgrade', 'cp1'], helperBonus: 'cp1' };
  function map(id, name, ability, rows, bonus, own, o) {
    var m = { id: id, name: name, tag: 'advanced', ability: ability, rows: rows, bonus: bonus, left: ['isnap', 'ienc2', 'im5', own, 'worker', 'm12', 'x3'] };
    [STD, o || {}].forEach(function (q) { for (var k in q) m[k] = q[k]; }); return m;
  }
  D.plotMaps = [
    map('M', 'Hollow Caves', 'caves', ['RR.....W.', '.R....WW.', '....2....', '....RR...', '.2...R...', 'W......RR', '-W-.-.-R-'],
      { '0,3': 'x', '2,0': 'm5', '1,3': 'card', '2,7': 'rep', '3,2': 'clever', '4,8': 'm5', '5,4': 'x', '0,8': 'card', '6,3': 'spon' }, 'uni'),
    map('N', 'Wind-up Works', 'gears', ['..W......', '.WW...RR.', '........R', 'R...22...', '......W..', '..R..WW..', '-.-.-.-.-'],
      { '0,0': 'gear', '3,8': 'gear', '5,4': 'gear', '0,5': 'x', '2,2': 'm5', '2,5': 'card', '4,1': 'rep', '6,7': 'm5', '1,3': 'clever' }, 'mult', { helperBonus: null }),
    map('O', 'Drawing Table', 'garden', ['.......W.', '..R...WW.', '.RR......', '.........', '......R..', '.W...RR..', '-W-.-.-.-'],
      { '1,1': 'x', '0,3': 'card', '1,5': 'm5', '2,8': 'rep', '4,2': 'm5', '5,3': 'clever', '4,7': 'card', '6,5': 'x', '3,0': 'spon' }, 'kiosk',
      { hub: '3,4', zones: ['1111-2222', '1111-2222', '1111-2222', '---------', '3333-4444', '3333-4444', '-3-3-4-4-'] }),
    map('P', 'Lantern Green', 'lantern', ['...W...R.', '..WW...R.', '.......2.', 'R......22', 'RR..W....', '....WW...', '-.-.-.-.-'],
      { '0,5': 'lantern', '3,2': 'lantern', '5,7': 'lantern', '1,1': 'm5', '1,8': 'x', '2,4': 'card', '4,6': 'rep', '5,1': 'x', '6,3': 'm5' }, 'lantern', { uniBonus: ['upgrade', null] }),
    map('Q', 'Show Ring', 'ring', ['....R....', 'W...RR..W', 'WW......W', '...2.2...', '..R...R..', '.........', '-R-W-W-R-'],
      { '0,1': 'card', '0,7': 'm5', '1,3': 'x', '2,4': 'rep', '3,7': 'clever', '4,0': 'm5', '5,4': 'card', '5,8': 'x' }, 'det')];
  D.everyMap = D.maps.concat(D.newMaps, D.plotMaps);
  var LAND = { afr: 'x', ame: 'm5', asi: 'rep', aus: 'clever', eur: 'card' }, SHELVES = 3, FULL = 4, RENT = 2;

  function is(p, a) { return E.mapInfo(p).m.ability === a; }
  var ZC = {};
  function zones(id) {   // zone name -> its spaces; the letters and digits stand in m.zones, one line per row like the spaces
    if (ZC[id]) return ZC[id];
    var I = E.M.info(id), o = {}, L = { a: 'afr', m: 'ame', s: 'asi', u: 'aus', e: 'eur' };
    if (I.m.zones) I.keys.forEach(function (k) { var c = I.cells[k], z = (I.m.zones[c.r] || '')[c.c]; if (!z || z === '-' || !I.buildable(k)) return; z = L[z] || z; (o[z] = o[z] || []).push(k); });
    return (ZC[id] = o);
  }
  // ---- caves: each rock group with a building beside it opens a shelf; a stored card stays a hand card, only the limit and thieves pass it by
  function shelves(p) { if (!is(p, 'caves')) return 0; var cov = E.covered(p), I = E.mapInfo(p); return Math.min(SHELVES, E.M.groups(p.map, 'R').filter(function (g) { return g.some(function (k) { return I.nb[k].some(function (n) { return cov[n]; }); }); }).length); }
  function stored(p) { return (p.cave || []).filter(function (c) { return p.hand.indexOf(c) >= 0; }); }
  function loose(p) { var s = p.cave ? stored(p) : []; return s.length ? p.hand.filter(function (c) { return s.indexOf(c) < 0; }) : p.hand; }
  function gears(p) { if (!is(p, 'gears')) return 0; var cov = E.covered(p), b = E.mapInfo(p).m.bonus; return Object.keys(b).filter(function (k) { return b[k] === 'gear' && cov[k]; }).length; }

  // ---- realms (Compass Park): one of five rewards, chosen each time, for each continent once
  var REALM = ['rep', 'm4', 'clever', 'a2', 'kfree'];
  function realm(G, s, z, o, why) {
    var p = G.pl[s]; p.land = p.land || {}; if (p.land[z]) return; p.land[z] = 1;
    E.log(G, s, 'clears the marker (' + z + ')', why);
    if (o === 'm4') E.gainMoney(G, s, 4, why); else if (o === 'a2') E.gainAppeal(G, s, 2, why); else if (o === 'kfree') E.push(G, { k: 'freeBuild', seat: s, types: ['kiosk', 'pavilion'], n: 1, why: 'Compass Park' }); else E.bonus(G, s, o, 'Compass Park');
    if (E.CONTS.every(function (c) { return p.land[c]; })) E.gainCons(G, s, 1, 'all five markers');
  }

  // ---- zones (Ferry Steps): the first animal of a continent in a home that touches its landing takes what lies there
  function landing(G, s, z, why) {
    var p = G.pl[s]; p.land = p.land || {}; if (p.land[z]) return; p.land[z] = 1;
    E.log(G, s, 'opens the landing (' + z + ')', why); E.bonus(G, s, LAND[z], 'landing');
    if (E.CONTS.every(function (c) { return p.land[c]; })) E.gainCons(G, s, 1, 'all five landings');
  }
  function animal(G, s, a, b) {
    var p = G.pl[s]; if (!is(p, 'ferry') && !is(p, 'realms')) return; var Z = zones(p.map);
    if (is(p, 'realms')) return E.uniq(a.cont).forEach(function (c) { if (Z[c] && !(p.land || {})[c] && b && b.cells.some(function (k) { return Z[c].indexOf(k) >= 0; })) E.push(G, { k: 'zone', seat: s, only: c, why: a.name }); });
    a.cont.forEach(function (c) { if (Z[c] && b.cells.some(function (k) { return Z[c].indexOf(k) >= 0; })) landing(G, s, c, a.name); });
  }
  function placed(G, s, before) {
    var p = G.pl[s];
    if (is(p, 'caves') && shelves(p) > before) E.push(G, { k: 'cave', seat: s, why: 'Hollow Caves' });
    if (is(p, 'garden')) { var Z = zones(p.map), cov = E.covered(p); p.gard = p.gard || []; Object.keys(Z).forEach(function (z) { if (p.gard.indexOf(z) < 0 && Z[z].every(function (k) { return cov[k]; })) { p.gard.push(z); E.gainAppeal(G, s, FULL, 'a full garden'); E.gainMoney(G, s, RENT, 'a full garden'); } }); }
  }
  function income(G, s) { var p = G.pl[s]; if (p.cave) E.gainMoney(G, s, stored(p).length, 'cave shelves'); if (p.gard) E.gainMoney(G, s, RENT * p.gard.length, 'full gardens'); }
  function lift(p, k) { return (p.pep ? 1 : 0) + (E.slotOf(p, k) <= gears(p) ? 1 : 0); }   // gear n makes slot n 1 stronger

  function bonus(G, s, code, why) {
    var p = G.pl[s];
    if (code === 'gear') return E.log(G, s, 'winds up gear ' + gears(p), why);
    if (code === 'rescue') return E.push(G, is(p, 'rehab') ? { k: 'dig', seat: s, n: 1, tuck: true, why: 'Mercy Station' } : { k: 'dig', seat: s, n: 1, rescue: true, why: 'Shelter' });
    if (code === 'zone') return E.push(G, { k: 'zone', seat: s, why: why });
    if (code !== 'lantern') return;
    var c, out = [], n = 0;   // turn deck cards over until a sponsor shows; he comes to the hand and may be played at once, free
    while ((c = E.drawOne(G)) && n++ < 300) { if (E.CARD[c].type === 'sponsor') break; out.push(c); c = null; }
    out.forEach(function (x) { E.discard(G, x); }); if (!c) return;
    p.hand.push(c); E.log(G, s, 'finds the sponsor ' + E.nameOf(c), why); E.push(G, { k: 'okapi', seat: s, only: c, gift: true, free: true, why: 'Lantern' });
  }
  function extra(G, e) {   // Show Ring: once you have supported a project, a hand card a turn makes the action 1 stronger
    var p = G.pl[e.seat];
    return e.k === 'turn' && is(p, 'ring') && p.supports > 0 && !p.pep ? E.uniq(p.hand).map(function (c) { return { t: 'pep', c: c }; }) : [];
  }
  function pep(G, s, c) { var p = G.pl[s]; p.hand.splice(p.hand.indexOf(c), 1); E.discard(G, c); p.pep = 1; E.log(G, s, 'shows a card in the ring', '+1 strength'); }
  function shelter(G, s, c, why) { var p = G.pl[s]; (p.shelter = p.shelter || []).push(c); E.log(G, s, 'gives ' + E.nameOf(c) + ' a shelter', why); }
  function worth(p) { return 2.5 * gears(p) + 1.5 * (p.gard || []).length + 1.2 * stored(p).length + (p.shelter || []).length; }   // for the computer player: what lasts

  function install(api) {
    E = api;
    E.H.cave = {   // put hand cards on the free shelves: when one opens and before the hand limit of every break
      moves: function (G, e) { var p = G.pl[e.seat]; if (stored(p).length >= shelves(p)) return []; var l = E.uniq(loose(p)).map(function (c) { return { t: 'cave', c: c }; }); return l.length ? l.concat({ t: 'skip' }) : []; },
      apply: function (G, e, mv) { if (mv.t === 'skip') return; var p = G.pl[e.seat]; p.cave = stored(p).concat(mv.c); E.log(G, e.seat, 'stores a card in a cave', ''); E.push(G, e); }
    };
    E.H.zone = {
      moves: function (G, e) {
        var p = G.pl[e.seat], l = p.land || {}, out = [];
        Object.keys(zones(p.map)).forEach(function (z) { if (!LAND[z] || l[z] || e.only && e.only !== z) return; if (!is(p, 'realms')) return out.push({ t: 'zone', z: z }); REALM.forEach(function (o) { out.push({ t: 'zone', z: z, o: o }); }); });
        return out;
      },
      apply: function (G, e, mv) { if (mv.o) realm(G, e.seat, mv.z, mv.o, e.why); else landing(G, e.seat, mv.z, e.why); }
    };
    E.H.tuck = {   // Mercy Station: the animal just thrown away may slide under the map; only its icons count
      moves: function () { return [{ t: 'slide' }, { t: 'skip' }]; },
      apply: function (G, e, mv) {
        var s = e.seat, p = G.pl[s]; if (mv.t === 'skip') return E.discard(G, e.c);
        var a = E.CARD[e.c], before = E.icons(G, s); shelter(G, s, e.c, e.why);
        var ic = a.cat.concat(a.cont); for (var i = 0; i < a.water; i++) ic.push('water'); for (i = 0; i < a.rock; i++) ic.push('rock');
        E.gainedIcons(G, s, ic, before, e.c);
      }
    };
  }
  return { install: install, animal: animal, placed: placed, income: income, lift: lift, bonus: bonus, extra: extra, pep: pep, shelter: shelter, loose: loose, stored: stored, shelves: shelves, gears: gears, zones: zones, worth: worth, LAND: LAND };
})();
if (typeof module !== 'undefined') module.exports = WH_PLOTS;
