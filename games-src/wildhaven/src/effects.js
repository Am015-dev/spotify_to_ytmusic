// Wildhaven card effects: all animal ability keywords and every sponsor effect (immediate, passive triggers, income, end game).
// install(API) registers the extra decision handlers on the engine. Pure, DOM-free.
var WH_EFFECTS = (function () {
  var E;   // engine API (set by install)
  var H;
  function P(G, s) { return G.pl[s]; }
  function cardsOf(G, s, kind) { return G.pl[s].hand.filter(function (c) { return E.CARD[c] && E.CARD[c].type === kind; }); }
  function rivalsAhead(G, s, track) { var me = P(G, s)[track]; return G.pl.filter(function (q, i) { return i !== s && q[track] > me && hittable(G, i); }).map(function (q) { return q.seat; }); }
  function hittable(G, i) { var q = P(G, i); return q.appeal >= 5 && !E.hasSp(q, 225); }
  function leaders(G, s, track, min) {   // the rivals with the most of a track, clockwise: several when they tie (the attacker chooses)
    var best = [], bv = -1;
    for (var d = 1; d < G.n; d++) { var i = (s + d) % G.n, v = P(G, i)[track]; if (v >= (min || 0) && v >= bv && hittable(G, i)) { if (v > bv) best = []; bv = v; best.push(i); } }
    return bv >= P(G, s)[track] ? best : [];   // the zoo with the most; if that is mine: no effect
  }
  function WG() { return typeof module !== 'undefined' && typeof require === 'function' ? require('./wing.js') : WH_WING; }
  function pool(G, s, cards, keep, why, filter) { E.push(G, { k: 'keepOf', seat: s, pool: cards, keep: keep, why: why, filter: filter || null }); }

  // ---------------------------------------------------------------- animal abilities (when the animal is played)
  function animal(api, G, s, a) {
    a.ab.forEach(function (x) { ability(G, s, x.k, x.v, a); });
    if (a.reef) P(G, s).zoo.slice().reverse().forEach(function (id) { var r = E.CARD[id].reef; if (r) ability(G, s, r.k, r.v, E.CARD[id]); });   // a reef animal wakes the whole reef, the newest first
  }
  function ability(G, s, k, v, a) {
    var p = P(G, s), why = a ? a.name : '';
    if (a && WG().ability(G, s, k, v, a)) return;
    switch (k) {
      case 'WATERSIDE': if (p.bld.some(function (b) { return b.type === 'petting' && E.adjCount(p, b.cells, 'W'); })) E.gainAppeal(G, s, v, why); return;
      case 'PETTING_ZOO_ANIMAL': return E.gainAppeal(G, s, 3 * (E.icons(G, s).pet || 0), why);
      case 'TIP': return E.gainMoney(G, s, v, why);
      case 'WAVE': return E.gainAppeal(G, s, v, why);
      case 'FAME': return E.gainRep(G, s, v, why);
      case 'SPRINT': return E.draw(G, s, v, why);
      case 'PACK': return E.gainAppeal(G, s, E.icons(G, s).pred || 0, why);
      case 'ICONIC_ANIMAL': return E.gainAppeal(G, s, Math.min(8, E.allIcons(G, v)), why);
      case 'INVENTIVE': return E.gainX(G, s, v || 1, why);
      case 'INVENTIVE_BEAR': return E.gainX(G, s, Math.min(3, E.allIcons(G, 'bear')), why);
      case 'INVENTIVE_PRIMARY': var pr = E.icons(G, s).prim || 0; return E.gainX(G, s, pr >= 5 ? 3 : pr >= 3 ? 2 : pr >= 1 ? 1 : 0, why);
      case 'JUMPING': E.advanceBreak(G, v, s, why); return E.gainMoney(G, s, v, why);
      case 'FULL_THROATED': return E.hire(G, s, why);
      case 'HUNTER': return hunter(G, s, v, why);
      case 'DIGGING': return E.push(G, { k: 'dig', seat: s, n: v, why: why });
      case 'POUCH': return E.push(G, { k: 'pouch', seat: s, n: v, on: a.id, why: why });
      case 'SUN_BATHING': return E.push(G, { k: 'sell', seat: s, n: v, why: why });
      case 'PERCEPTION_4': var c4 = []; for (var i = 0; i < 4; i++) { var c = E.drawOne(G); if (c) c4.push(c); } return pool(G, s, c4, 2, why);
      case 'SCAVENGING':
        E.shuffle(G, G.disc); var sc = G.disc.splice(Math.max(0, G.disc.length - v), v); return pool(G, s, sc, 1, why);
      case 'SNAPPING_1': return E.push(G, { k: 'snap', seat: s, n: 1, why: why });
      case 'SNAPPING_2': return E.push(G, { k: 'snap', seat: s, n: 2, why: why });
      case 'SPONSOR_MAGNET':
        G.disp.forEach(function (c, i) { if (c && E.CARD[c].type === 'sponsor') { E.takeDisp(G, s, i); E.log(G, s, 'takes ' + E.nameOf(c), why); } }); return;
      case 'RESISTANCE': var f = []; for (var j = 0; j < 2 && G.finDeck.length; j++) f.push(G.finDeck.pop()); return E.push(G, { k: 'keepFinal', seat: s, pool: f, why: why });
      case 'ASSERTION': return E.push(G, { k: 'assert', seat: s, only: null, why: why });
      case 'DOMINANCE': return E.push(G, { k: 'assert', seat: s, only: 'p108', why: why });
      case 'POSTURING': return E.push(G, { k: 'freeBuild', seat: s, types: ['kiosk', 'pavilion'], n: v, why: why });
      case 'PEACOCKING': return E.push(G, { k: 'freeBuild', seat: s, types: ['aviary'], n: 1, why: why });
      case 'FLOCK_ANIMAL': return;   // a home option (engine homes())
      case 'MULTIPLIER_ASSOCIATION': return mult(G, s, 'assoc', why);
      case 'MULTIPLIER_BUILDING': return mult(G, s, 'build', why);
      case 'MULTIPLIER_CARD': return mult(G, s, 'cards', why);
      case 'MULTIPLIER_SPONSORS': return mult(G, s, 'sponsors', why);
      case 'VENOM':
        if (calm(G)) return E.gainX(G, s, v, why);
        rivalsAhead(G, s, 'appeal').forEach(function (i) { tokens(G, i, 'venom', P(G, i).slots.slice(0, v), why); }); return;
      case 'CONSTRICTION':
        if (calm(G)) return ability(G, s, 'CLEVER', null, a);
        var hit = {};
        rivalsAhead(G, s, 'appeal').forEach(function (i) { hit[i] = (hit[i] || 0) + 1; });
        rivalsAhead(G, s, 'cons').forEach(function (i) { hit[i] = (hit[i] || 0) + 1; });
        Object.keys(hit).forEach(function (i) { tokens(G, +i, 'constr', P(G, +i).slots.slice(-hit[i]), why); }); return;
      case 'PILFERING_1': return pilfer(G, s, ['appeal'], why);
      case 'PILFERING_2': return pilfer(G, s, ['appeal', 'cons'], why);
      // after-finishing abilities
      case 'CLEVER': return after(G, { k: 'slotMove', seat: s, kinds: null, to: [1], why: why });
      case 'BOOST_ANIMAL': return after(G, { k: 'slotMove', seat: s, kinds: ['animals'], to: [1, 5], why: why });
      case 'BOOST_ASSOCIATION': return after(G, { k: 'slotMove', seat: s, kinds: ['assoc'], to: [1, 5], why: why });
      case 'BOOST_BUILDING': return after(G, { k: 'slotMove', seat: s, kinds: ['build'], to: [1, 5], why: why });
      case 'BOOST_CARD': return after(G, { k: 'slotMove', seat: s, kinds: ['cards'], to: [1, 5], why: why });
      case 'BOOST_SPONSORS': return after(G, { k: 'slotMove', seat: s, kinds: ['sponsors'], to: [1, 5], why: why });
      case 'ACTION_ASSOCIATION': return after(G, { k: 'extraAct', seat: s, a: 'assoc', why: why });
      case 'ACTION_BUILDING': return after(G, { k: 'extraAct', seat: s, a: 'build', why: why });
      case 'ACTION_CARDS': return after(G, { k: 'extraAct', seat: s, a: 'cards', why: why });
      case 'ACTION_SPONSORS': return after(G, { k: 'extraAct', seat: s, a: 'sponsors', why: why });
      case 'DETERMINATION': return after(G, { k: 'drive', seat: s, why: why });
      case 'HYPNOSIS': if (calm(G)) return ability(G, s, 'DETERMINATION', null, a); return after(G, { k: 'trance', seat: s, why: why });
    }
    throw new Error('unknown ability ' + k);
  }
  function calm(G) { return G.solo || G.friendly; }   // solo, or a group that plays without attacks: the solo effect printed on the card
  function tokens(G, i, tok, cards, why) {   // Sting lies on the cards in the lowest slots, Squeeze on the highest; a second one on the same card is discarded
    var p = P(G, i); cards.forEach(function (k) { p[tok][k] = 1; });
    E.log(G, i, 'gets a ' + (tok === 'venom' ? 'Sting' : 'Squeeze') + ' token on ' + cards.map(E.NAMES_ACT).join(' and '), why);
  }
  function after(G, e) { (G.afterQ = G.afterQ || []).push(e); }
  function withX(G, s, t, a) { return E.useOptions(G, s, a).map(function (x) { return x ? { t: t, a: a, x: x } : { t: t, a: a }; }); }
  function mult(G, s, k, why) { var p = P(G, s); p.mult[k] = (p.mult[k] || 0) + 1; E.log(G, s, 'Double token on ' + E.NAMES_ACT(k), why); }
  function hunter(G, s, v, why) { var l = []; for (var i = 0; i < v; i++) { var c = E.drawOne(G); if (c) l.push(c); } pool(G, s, l, 1, why, 'animal'); }
  function pilfer(G, s, tracks, why) {
    if (calm(G)) return E.draw(G, s, tracks.length, why);
    var done = {}, tied = [];
    tracks.forEach(function (t) { var l = leaders(G, s, t, t === 'cons' ? 1 : 0); if (l.length > 1) tied.push(l); else if (l.length && !done[l[0]]) { done[l[0]] = 1; E.push(G, { k: 'pilf', seat: l[0], to: s, why: why }); } });
    tied.forEach(function (l) { E.push(G, { k: 'target', seat: s, opts: l.filter(function (i) { return !done[i]; }), why: why }); });   // nobody is hit twice by one card
  }

  // ---------------------------------------------------------------- icon triggers (an icon is added to a zoo)
  function gainedIcons(api, G, s, list, before, src) {
    var p = P(G, s), cnt = {};
    list.forEach(function (k) { cnt[k] = (cnt[k] || 0) + 1; });
    WG().icons(G, s, cnt);
    // explorer: new continent / category types
    if (E.hasSp(p, 262) && before) {
      Object.keys(cnt).forEach(function (k) { if ((E.CATS.indexOf(k) >= 0 || E.CONTS.indexOf(k) >= 0) && !(before[k] > 0)) { E.gainAppeal(G, s, 1, 'Pathfinder'); E.gainMoney(G, s, 2, 'Pathfinder'); } });
    }
    if (src === null) return;   // partner zoos: only the new-type trigger
    var own = function (n, k, fn) { if (E.hasSp(p, n) && cnt[k]) for (var i = 0; i < cnt[k]; i++) fn(); };
    own(202, 'sci', function () { E.gainRep(G, s, 1, 'Public Speaker'); });
    own(204, 'sci', function () { E.gainCons(G, s, 1, 'Natural History Hall'); });
    own(210, 'ame', function () { E.push(G, { k: 'freeBuild', seat: s, types: ['kiosk'], n: 1, why: 'Americas Scout' }); });
    own(211, 'eur', function () { E.push(G, { k: 'freeBuild', seat: s, types: ['enc1'], n: 1, why: 'Europe Scout' }); });
    own(212, 'aus', function () { E.push(G, { k: 'pouch', seat: s, n: 1, on: 's212', why: 'Oceania Scout' }); });
    own(213, 'asi', function () { E.push(G, { k: 'freeBuild', seat: s, types: ['pavilion'], n: 1, why: 'Asia Scout' }); });
    own(214, 'afr', function () { after(G, { k: 'slotMove', seat: s, kinds: null, to: [1], why: 'Africa Scout' }); });
    own(243, 'herb', function () { E.gainAppeal(G, s, 2, 'Burrow Mound'); });
    own(244, 'bird', function () { E.gainAppeal(G, s, 2, 'Ice Pool'); });
    own(245, 'water', function () { E.gainAppeal(G, s, 2, 'Glass Tank Hall'); });
    own(246, 'rock', function () { E.gainAppeal(G, s, 2, 'Sky Gondola'); });
    own(247, 'prim', function () { E.gainAppeal(G, s, 2, 'Ape Crag'); });
    own(248, 'prim', function () { E.gainX(G, s, 1, 'Monkey Grove'); });
    own(249, 'bird', function () { var l = []; for (var i = 0; i < 2; i++) { var c = E.drawOne(G); if (c) l.push(c); } pool(G, s, l, 1, 'Owl Lodge'); });
    own(250, 'rept', function () { E.push(G, { k: 'sell', seat: s, n: 2, why: 'Turtle Lagoon' }); });
    own(252, 'pred', function () { hunter(G, s, E.icons(G, s).pred || 0, 'Hyena Yard'); });
    own(253, 'herb', function () { if ((p.spTok.s253 || 0) > 0) E.push(G, { k: 'okapi', seat: s, why: 'Forest Stable' }); });
    own(601, 'sea', function () { E.gainMoney(G, s, 2, 'Tide Station'); });
    // any-zoo triggers: every owner of the sponsor
    G.pl.forEach(function (q, i) {
      var any = function (n, k, fn) { if (E.hasSp(q, n) && cnt[k]) for (var j = 0; j < cnt[k]; j++) fn(); };
      any(208, 'sci', function () { E.gainMoney(G, i, 2, 'Research Archive'); });
      any(236, 'prim', function () { E.gainMoney(G, i, 3, 'Ape Scholar'); });
      any(237, 'rept', function () { E.gainMoney(G, i, 3, 'Reptile Scholar'); });
      any(238, 'bird', function () { E.gainMoney(G, i, 3, 'Bird Scholar'); });
      any(239, 'pred', function () { E.gainMoney(G, i, 3, 'Predator Scholar'); });
      any(240, 'herb', function () { E.gainMoney(G, i, 3, 'Grazer Scholar'); });
      any(251, 'bear', function () { E.gainAppeal(G, i, 2, 'Frost Den'); });
    });
  }

  // ---------------------------------------------------------------- sponsors: immediate effects
  function cellsOf(p) { var l = []; p.bld.forEach(function (b) { l = l.concat(b.cells); }); return l; }
  function touched(p, t) { return E.M.adjOf(p.map, cellsOf(p), t); }
  function apart(p, t) { var I = E.mapInfo(p), cov = E.covered(p); return I.keys.filter(function (k) { return E.M.isT(I.cells[k].t, t) && !cov[k]; }).length - touched(p, t).length; }   // rock or water spaces no building touches (built-over ones do not count)
  function sizes(p, f) { return p.zoo.concat(E.mapInfo(p).m.ability === 'rehab' ? p.shelter || [] : []).filter(function (id) { return f(E.CARD[id].size); }).length; }
  function emptyGroups(p) {   // sizes of the groups of empty building spaces that lie together
    var I = E.mapInfo(p), cov = E.covered(p), seen = {}, out = [], open = function (k) { return I.buildable(k) && !cov[k] && !seen[k]; };
    I.keys.forEach(function (k) { if (!open(k)) return; var st = [k], n = 0; seen[k] = 1; while (st.length) { n++; I.nb[st.pop()].forEach(function (x) { if (open(x)) { seen[x] = 1; st.push(x); } }); } out.push(n); });
    return out;
  }
  var OWNICON = { 208: 'sci', 210: 'ame', 211: 'eur', 212: 'aus', 213: 'asi', 214: 'afr', 231: 'prim', 232: 'rept', 233: 'bird', 234: 'pred', 235: 'herb', 241: 'water' };   // now: 1 appeal per own icon of this kind
  function sponsor(api, G, s, sp) {
    var p = P(G, s), c = E.icons(G, s), n;
    if ((E.D.people || []).indexOf(sp.n) >= 0) G.pl.forEach(function (q, i) { if (E.hasSp(q, 282)) { E.gainMoney(G, i, 2, 'Publicity Crew'); E.gainAppeal(G, i, 1, 'Publicity Crew'); } });   // a person, played in any zoo
    if (sp.set === 'wing') return WG().sponsor(G, s, sp);
    if (sp.n === 282) return person(G, s, sp.name);
    if (OWNICON[sp.n]) return E.gainAppeal(G, s, c[OWNICON[sp.n]] || 0, sp.name);
    switch (sp.n) {
      case 203: return E.gainMoney(G, s, [0, 2, 5, 10][p.unis.length], sp.name);
      case 204: return E.gainMoney(G, s, 2 * (c.sci || 0), sp.name);
      case 206: return E.gainAppeal(G, s, 2 * p.supports, sp.name);
      case 209: case 224: case 225: return E.gainX(G, s, 1, sp.name);
      case 220: return E.gainMoney(G, s, 3, sp.name);
      case 228: return E.gainMoney(G, s, 2 * sizes(p, small), sp.name);
      case 229: return E.gainAppeal(G, s, sizes(p, small), sp.name);
      case 230: return E.gainAppeal(G, s, 2 * sizes(p, large), sp.name);
      case 242: return E.gainAppeal(G, s, 3 * Math.floor((c.rock || 0) / 2), sp.name);
      case 651: return E.gainAppeal(G, s, E.distinct(c, E.CATS), sp.name);
      case 602: return E.gainAppeal(G, s, c.sea || 0, sp.name);
      case 605: return E.gainX(G, s, Math.min(3, c.sea || 0), sp.name);
      case 201: case 254: return E.push(G, { k: 'take', seat: s, n: 1, why: sp.name });
      case 207: n = Math.floor((E.distinct(c, E.CATS) + E.distinct(c, E.CONTS)) / 2); return grant(G, s, n, sp.name);
      case 222: n = Math.min(3, c.sci || 0); return grant(G, s, n, sp.name);
      case 215: case 218: p.spTok['s' + sp.n] = 2; return;
      case 253: p.spTok.s253 = 3; return;
      case 216: return E.hire(G, s, sp.name);
      case 219: return E.gainMoney(G, s, 2 * ((c.water || 0) + (c.rock || 0)), sp.name);
      case 227: return E.push(G, { k: 'waza', seat: s, why: sp.name });
      case 258: return E.gainAppeal(G, s, touched(p, 'W').length, sp.name);
      case 259: return E.gainAppeal(G, s, touched(p, 'R').length, sp.name);
      case 260: return E.gainAppeal(G, s, emptyBorderTouched(p).length, sp.name);
      case 262: return E.gainMoney(G, s, 2 * (E.distinct(c, E.CATS) + E.distinct(c, E.CONTS)), sp.name);
      case 263: return E.push(G, { k: 'freeBuild', seat: s, types: ['enc5'], n: 1, why: sp.name });
      case 264: return E.gainAppeal(G, s, bonusTouched(p).length, sp.name);
    }
  }
  function person(G, s, why) {   // turn deck cards over until a person sponsor shows: it goes to the hand, the others are discarded
    var c, out = [];
    while ((c = E.drawOne(G)) && !(E.CARD[c].type === 'sponsor' && E.D.people.indexOf(E.CARD[c].n) >= 0) && out.length < 400) out.push(c);
    out.forEach(function (x) { E.discard(G, x); }); if (c) P(G, s).hand.push(c); E.log(G, s, c ? 'finds ' + E.nameOf(c) : 'finds no person', why);
  }
  function first(G) {   // the one end bonus that is counted before every other: the zoos' appeal is compared as it stands
    var a = G.pl.map(function (p) { return p.appeal; });
    G.pl.forEach(function (p, s) { if (E.hasSp(p, 281)) E.gainAppeal(G, s, 2 * a.filter(function (v, i) { return i !== s && v < a[s]; }).length, 'Penny Parlour (end)'); });
  }
  function small(z) { return z <= 2; }
  function large(z) { return z >= 4; }
  function grant(G, s, n, why) { if (!n) return; E.gainCons(G, s, n, why); G.pl.forEach(function (q, i) { if (i !== s) E.gainMoney(G, i, 2 * n, why); }); }
  function emptyBorderTouched(p) {
    var I = E.mapInfo(p), cov = E.covered(p), cells = cellsOf(p);
    return Object.keys(I.border).filter(function (k) { return !cov[k] && I.nb[k].some(function (x) { return cov[x]; }); });
  }
  function bonusTouched(p) { var I = E.mapInfo(p), cov = E.covered(p); return I.keys.filter(function (k) { return I.cells[k].bonus && !cov[k] && I.nb[k].some(function (x) { return cov[x]; }); }); }
  function patron(G, s, n) { var k = { 231: 'prim', 232: 'rept', 233: 'bird', 234: 'pred', 235: 'herb' }[n], v = E.icons(G, s)[k] || 0; return v >= 5 ? 9 : v >= 3 ? 6 : v >= 1 ? 3 : 0; }

  // ---------------------------------------------------------------- break income (purple)
  function income(api, G, s) {
    var p = P(G, s);
    p.spons.forEach(function (id) {
      var sp = E.CARD[id];
      if (sp.set === 'wing') return WG().income(G, s, sp);
      switch (sp.n) {
        case 201: E.push(G, { k: 'take', seat: s, n: 1, why: sp.name + ' income' }); break;
        case 281: E.gainMoney(G, s, Math.floor(p.appeal / 10), sp.name); break;
        case 206: E.gainCons(G, s, 1, sp.name); break;
        case 651: E.gainMoney(G, s, 2, sp.name); break;
        case 604: var ci = E.icons(G, s); E.gainMoney(G, s, Math.min(6, (ci.sea || 0) + (ci.water || 0)), sp.name); break;
        case 209: E.gainX(G, s, 1, sp.name); break;
        case 220: E.gainMoney(G, s, 3, sp.name); break;
        case 231: case 232: case 233: case 234: case 235: E.gainMoney(G, s, patron(G, s, sp.n), sp.name); break;
        case 257: E.gainMoney(G, s, 2 * sideEntrance(p), sp.name); break;
      }
    });
  }
  function touching(p, type) {   // how many other buildings touch this one
    var I = E.mapInfo(p), me = p.bld.filter(function (b) { return b.type === type; })[0]; if (!me) return 0;
    return p.bld.filter(function (b) { return b !== me && b.cells.some(function (k) { return I.nb[k].some(function (x) { return me.cells.indexOf(x) >= 0; }); }); }).length;
  }
  function sideEntrance(p) {
    var I = E.mapInfo(p), se = p.bld.filter(function (b) { return b.type === 's257'; })[0]; if (!se) return 0;
    var owner = {}; p.bld.forEach(function (b, i) { b.cells.forEach(function (k) { owner[k] = i; }); });
    var seen = {}, me = p.bld.indexOf(se), n = 0;
    se.cells.forEach(function (k) { I.nb[k].forEach(function (x) { var j = owner[x]; if (j == null || j === me || seen[j]) return; seen[j] = 1; var b = p.bld[j]; if (/^enc/.test(b.type) && !b.occ) return; n++; }); });
    return n;
  }

  // ---------------------------------------------------------------- end game (brown)
  function endgame(api, G, s) {
    var p = P(G, s), c = E.icons(G, s);
    p.spons.forEach(function (id) {
      var sp = E.CARD[id], n = 0;
      if (sp.set === 'wing') n = WG().endCons(G, s, sp); else switch (sp.n) {
        case 282: n = p.spons.filter(function (x) { return E.D.people.indexOf(E.CARD[x].n) >= 0; }).length >= 5 ? 1 : 0; break;
        case 201: n = (c.sci || 0) >= 6 ? 2 : (c.sci || 0) >= 3 ? 1 : 0; break;
        case 602: n = (c.sea || 0) >= 7 ? 2 : (c.sea || 0) >= 4 ? 1 : 0; break;
        case 652: n = touching(p, 's652') >= 4 ? 1 : 0; break;
        case 603: n = p.bld.filter(function (b) { return E.HOUSE[b.type] === 'aq'; }).length >= 2 ? 1 : 0; break;
        case 208: case 261: n = E.distinct(c, E.CATS) >= 5 ? 1 : 0; break;
        case 215: case 218: n = p.supports >= 5 ? 1 : 0; break;
        case 203: case 209: n = p.unis.length >= 3 ? 1 : 0; break;
        case 210: n = p.bld.filter(function (b) { return b.type === 'kiosk'; }).length >= 5 ? 1 : 0; break;
        case 211: n = p.bld.filter(function (b) { return b.type === 'enc1' && b.occ; }).length >= 5 ? 1 : 0; break;
        case 214: E.gainAppeal(G, s, p.x, sp.name); break;
        case 216: case 220: n = p.rep >= 9 ? 1 : 0; break;
        case 219: E.gainAppeal(G, s, 2 * Math.min(3, c.water || 0, c.rock || 0), sp.name); break;
        case 221: var B = E.mapInfo(p).border, cb = E.covered(p); n = Object.keys(B).every(function (k) { return cb[k]; }) ? 1 : 0; break;
        case 243: case 244: case 245: case 246: case 247: n = (c[{ 243: 'herb', 244: 'bird', 245: 'water', 246: 'rock', 247: 'prim' }[sp.n]] || 0) >= 6 ? 1 : 0; break;
        case 251: n = (c.bear || 0) >= 6 ? 2 : (c.bear || 0) >= 3 ? 1 : 0; break;
        case 225: case 226: n = E.distinct(c, E.CONTS) >= 5 ? 1 : 0; break;
        case 241: n = apart(p, 'W') ? 0 : 1; break;
        case 242: n = apart(p, 'R') ? 0 : 1; break;
        case 217: case 257: if (p.full) E.gainAppeal(G, s, 5, sp.name); break;
        case 258: n = Math.floor(apart(p, 'W') / 2); break;
        case 259: n = Math.floor(apart(p, 'R') / 2); break;
        case 260: emptyGroups(p).forEach(function (g) { n += Math.floor(g / 6); }); break;
        case 264: var J = E.mapInfo(p), cv = E.covered(p);
          var un = J.keys.filter(function (k) { return J.cells[k].bonus && !cv[k]; }).length - bonusTouched(p).length; n = Math.floor(Math.max(0, un) / 2); break;
      }
      if (n) E.gainCons(G, s, n, sp.name + ' (end)');
    });
  }

  // ---------------------------------------------------------------- after an Animals action (small-animal pledge)
  function animalsDone(api, G, e) {
    var p = P(G, e.seat);
    if (E.hasSp(p, 228) && e.small && !e.x228 && e.n >= 1) {
      E.seq(G, [{ k: 'animals', seat: e.seat, st: e.st, side: 1, left: 1, n: 1, onlySmall: true, x228: true, small: true }, { k: 'smallSnap', seat: e.seat }]);
    }
  }

  // ---------------------------------------------------------------- decision handlers
  function install(api) {
    E = api; H = api.H;
    H.keepOf = {   // keep k cards of a private pool, the rest is discarded
      moves: function (G, e) {
        var l = e.pool.filter(function (c) { return !e.filter || E.CARD[c].type === e.filter; });
        if (!l.length || e.keep <= 0) return [];
        return E.uniq(l).map(function (c) { return { t: 'keepOf', c: c }; });
      },
      apply: function (G, e, mv) {
        var p = P(G, e.seat); e.pool.splice(e.pool.indexOf(mv.c), 1); p.hand.push(mv.c); E.log(G, e.seat, 'keeps ' + E.nameOf(mv.c), e.why);
        e.keep--; E.push(G, e);
      },
      empty: function (G, e) { e.pool.forEach(function (c) { E.discard(G, c); }); e.pool = []; }
    };
    H.keepFinal = {
      moves: function (G, e) { return e.pool.map(function (f) { return { t: 'keepFinal', f: f }; }); },
      apply: function (G, e, mv) { var p = P(G, e.seat); p.finals.push(mv.f); e.pool.forEach(function (f) { if (f !== mv.f) G.finDeck.unshift(f); }); }
    };
    H.dig = {
      moves: function (G, e) {
        var p = P(G, e.seat), out = [];
        if (e.rescue) {   // the shelter of a map: an animal, never a farm friend
          var ok = function (c) { return c && E.CARD[c].type === 'animal' && E.CARD[c].cat[0] !== 'pet'; };
          G.disp.forEach(function (c, i) { if (ok(c)) out.push({ t: 'digDisp', i: i }); }); p.hand.filter(ok).forEach(function (c) { out.push({ t: 'digHand', c: c }); });
          return out.length ? out.concat({ t: 'stop' }) : [];
        }
        G.disp.forEach(function (c, i) { if (c && (G.deck.length || G.disc.length)) out.push({ t: 'digDisp', i: i }); });
        if (G.deck.length || G.disc.length) E.uniq(p.hand).forEach(function (c) { out.push({ t: 'digHand', c: c }); });
        if (out.length) out.push({ t: 'stop' });
        return out;
      },
      apply: function (G, e, mv) {
        var p = P(G, e.seat);
        if (mv.t === 'stop') return;
        if (e.rescue) { var rc = mv.c || G.disp[mv.i]; if (mv.t === 'digDisp') { G.disp[mv.i] = null; E.refill(G); } else p.hand.splice(p.hand.indexOf(rc), 1); return E.PLOTS.shelter(G, e.seat, rc, e.why); }
        var gone = mv.t === 'digDisp' ? G.disp[mv.i] : mv.c, tuck = e.tuck && E.CARD[gone].type === 'animal' && E.CARD[gone].cat[0] !== 'pet' && (p.shelter || []).length < 3;
        if (mv.t === 'digDisp') { if (!tuck) E.discard(G, gone); G.disp[mv.i] = null; E.refill(G); }
        else { p.hand.splice(p.hand.indexOf(gone), 1); if (!tuck) E.discard(G, gone); E.draw(G, e.seat, 1, e.why); }
        if (tuck) E.push(G, { k: 'tuck', seat: e.seat, c: gone, why: e.why });
        if (e.n > 1) E.push(G, { k: 'dig', seat: e.seat, n: e.n - 1, why: e.why });
      }
    };
    H.pouch = {
      moves: function (G, e) { var p = P(G, e.seat); if (!p.hand.length) return []; return E.uniq(p.hand).map(function (c) { return { t: 'tuck', c: c }; }).concat([{ t: 'stop' }]); },
      apply: function (G, e, mv) {
        if (mv.t === 'stop') return;
        var p = P(G, e.seat); p.hand.splice(p.hand.indexOf(mv.c), 1); p.tuck[e.on] = (p.tuck[e.on] || 0) + 1; E.gainAppeal(G, e.seat, 2, e.why);
        if (e.n > 1) E.push(G, { k: 'pouch', seat: e.seat, n: e.n - 1, on: e.on, why: e.why });
      }
    };
    H.sell = {
      moves: function (G, e) { var p = P(G, e.seat); if (!p.hand.length) return []; return E.uniq(p.hand).map(function (c) { return { t: 'sell', c: c }; }).concat([{ t: 'stop' }]); },
      apply: function (G, e, mv) {
        if (mv.t === 'stop') return;
        var p = P(G, e.seat); p.hand.splice(p.hand.indexOf(mv.c), 1); E.discard(G, mv.c); E.gainMoney(G, e.seat, 4, e.why);
        if (e.n > 1) E.push(G, { k: 'sell', seat: e.seat, n: e.n - 1, why: e.why });
      }
    };
    H.snap = {
      moves: function (G, e) { var out = []; G.disp.forEach(function (c, i) { if (c) out.push({ t: 'snap', i: i }); }); return e.may && out.length ? out.concat({ t: 'stop' }) : out; },
      apply: function (G, e, mv) {
        if (mv.t === 'stop') return;
        var c = E.takeDisp(G, e.seat, mv.i); E.log(G, e.seat, 'snaps ' + E.nameOf(c), e.why);
        if (e.n > 1) { E.refill(G); E.push(G, { k: 'snap', seat: e.seat, n: e.n - 1, why: e.why }); }
      }
    };
    H.assert = {
      moves: function (G, e) {
        var used = {}; G.base.concat(G.played).forEach(function (x) { used[x] = 1; }); G.pl.forEach(function (q) { q.hand.forEach(function (x) { used[x] = 1; }); });
        return E.BASE_PROJ.concat(G.sets && G.sets.sea ? 'p601' : [], G.sets && G.sets.wing ? 'p133' : []).filter(function (x) { return !used[x] && (!e.only || x === e.only); }).map(function (x) { return { t: 'assert', p: x }; });
      },
      apply: function (G, e, mv) { P(G, e.seat).hand.push(mv.p); E.log(G, e.seat, 'takes project ' + E.nameOf(mv.p), e.why); }
    };
    H.target = {   // several rivals tie for the most: the attacker chooses one
      moves: function (G, e) { return e.opts.map(function (i) { return { t: 'target', who: i }; }); },
      apply: function (G, e, mv) {
        G.pend.forEach(function (q) { if (q.k === 'target') q.opts = q.opts.filter(function (i) { return i !== mv.who; }); });
        E.push(G, { k: 'pilf', seat: mv.who, to: e.seat, why: e.why });
      }
    };
    H.pilf = {   // the victim decides: 1 random hand card or 5 money
      moves: function (G, e) {
        var p = P(G, e.seat), out = [];
        if (E.PLOTS.loose(p).length) out.push({ t: 'pilf', give: 'card' });
        if (p.money >= 5) out.push({ t: 'pilf', give: 'money' });
        return out;
      },
      apply: function (G, e, mv) {
        var p = P(G, e.seat);
        if (mv.give === 'card') { var hs = E.PLOTS.loose(p), c = hs[Math.floor(E.rnd(G) * hs.length)]; p.hand.splice(p.hand.indexOf(c), 1); P(G, e.to).hand.push(c); E.log(G, e.to, 'swipes a card', e.why); }
        else { p.money -= 5; E.gainMoney(G, e.to, 5, e.why); }
      },
      empty: function (G, e) { var p = P(G, e.seat), m = p.money; p.money = 0; E.gainMoney(G, e.to, m, e.why); }
    };
    H.slotMove = {
      moves: function (G, e) {
        var out = [];
        if (e.cost > P(G, e.seat).money) return [];
        (e.kinds || E.KINDS).forEach(function (k) { e.to.forEach(function (t) { if (e.cost == null || P(G, e.seat).slots[0] !== k) out.push({ t: 'slot', a: k, to: t }); }); });
        return out.concat([{ t: 'skip' }]);
      },
      apply: function (G, e, mv) { if (mv.t === 'skip') return; P(G, e.seat).money -= e.cost || 0; E.moveCard(P(G, e.seat), mv.a, mv.to); E.log(G, e.seat, E.NAMES_ACT(mv.a) + ' card to slot ' + mv.to, e.why); }
    };
    H.extraAct = {   // bonus action of a named kind, X-tokens allowed; then that card goes to slot 1 (no X-token action instead)
      moves: function (G, e) { return withX(G, e.seat, 'extra', e.a).concat([{ t: 'skip' }]); },
      apply: function (G, e, mv) { if (mv.t !== 'skip') E.seq(G, E.useCard(G, e.seat, e.a, mv.x || 0, e.why)); }
    };
    H.drive = {   // Determination: one other full action (card moves as usual) or the X-token action
      moves: function (G, e) {
        var p = P(G, e.seat), out = [];
        E.KINDS.forEach(function (k) { if (k !== G.curAct) out = out.concat(withX(G, e.seat, 'drive', k)); if (k !== G.curAct && p.x < E.D.maxX) out.push({ t: 'driveX', a: k }); });
        return out.concat([{ t: 'skip' }]);
      },
      apply: function (G, e, mv) {
        if (mv.t === 'skip') return;
        var p = P(G, e.seat);
        if (mv.t === 'driveX') { E.clearTok(p, mv.a); E.gainX(G, e.seat, 1, e.why); E.moveCard(p, mv.a, 1); return; }
        E.seq(G, E.useCard(G, e.seat, mv.a, mv.x || 0, e.why));
      }
    };
    H.trance = {   // Hypnosis: use a slot 1-3 card of the rival with the most appeal
      moves: function (G, e) {
        var out = [{ t: 'skip' }];
        leaders(G, e.seat, 'appeal', 5).forEach(function (t) { var q = P(G, t); q.slots.slice(0, 3).forEach(function (k, i) {   // X-tokens may be added; strengths that change nothing are left out
          var last = null;
          for (var x = 0; x <= P(G, e.seat).x; x++) {
            var st = Math.max(0, i + 1 + x - (q.constr[k] ? 2 : 0));
            if (st === last || !E.feasible(G, e.seat, k, st)) continue;
            last = st; out.push({ t: 'trance', who: t, a: k, x: x });
            if ((k === 'cards' || k === 'animals') && st >= 5) break;
          }
        }); });
        return out;
      },
      apply: function (G, e, mv) {
        if (mv.t === 'skip') return;
        var q = P(G, mv.who), st = Math.max(0, q.slots.indexOf(mv.a) + 1 + mv.x - (q.constr[mv.a] ? 2 : 0));
        P(G, e.seat).x -= mv.x; delete q.venom[mv.a]; delete q.constr[mv.a]; E.moveCard(q, mv.a, 1);   // the used card goes to its owner's slot 1
        var side = q.up[mv.a] ? 2 : 1;
        E.log(G, e.seat, 'uses the ' + E.NAMES_ACT(mv.a) + ' card of seat ' + (mv.who + 1) + ' at strength ' + st, e.why);
        E.push(G, { k: 'action', seat: e.seat, a: mv.a, st: st, side: side, v: q.alt && q.alt[mv.a] });
      }
    };
    H.waza = {
      moves: function () { return [{ t: 'waza', o: 'small' }, { t: 'waza', o: 'large' }]; },
      apply: function (G, e, mv) {
        var p = P(G, e.seat); p.waza = mv.o; var under = [];
        for (var i = 0; i < 300; i++) {
          var c = E.drawOne(G); if (!c) break;
          var a = E.CARD[c];
          if (a.type === 'animal' && (mv.o === 'small' ? a.size <= 2 : a.size >= 4)) { p.hand.push(c); E.log(G, e.seat, 'finds ' + a.name, e.why); break; }
          if (WG().on(G)) under.unshift(c); else E.discard(G, c);   // the card of the Sea Wing puts them under the deck
        }
        G.deck = under.concat(G.deck);
      }
    };
    H.smallSnap = {
      moves: function (G, e) { var out = []; G.disp.forEach(function (c, i) { if (c && E.CARD[c].type === 'animal' && E.CARD[c].size <= 2) out.push({ t: 'snap', i: i }); }); return out; },
      apply: function (G, e, mv) { E.takeDisp(G, e.seat, mv.i); }
    };
    H.okapi = {
      moves: function (G, e) { var o = E.sponsorOptions(G, e.seat, 1, 99, { handOnly: true, payLevel: !e.gift }).filter(function (m) { return (!e.only || m.c === e.only) && (!e.person || E.D.people.indexOf(E.CARD[m.c].n) >= 0); }); return o.length ? o.concat([{ t: 'skip' }]) : []; },
      apply: function (G, e, mv) { if (mv.t === 'skip') return; var p = P(G, e.seat); if (!e.free) p.spTok.s253--; E.playSponsor(G, e.seat, mv, e.gift ? 0 : E.sponsorLvl(p, E.CARD[mv.c])); }
    };
  }
  var WH_feasible = function (G, s, k, st) { return (typeof module !== 'undefined' && typeof require === 'function' ? require('./engine.js') : WH).feasible(G, s, k, st); };
  return { install: install, animal: animal, ability: ability, gainedIcons: gainedIcons, sponsor: sponsor, income: income, endgame: endgame, first: first, animalsDone: animalsDone };
})();
if (typeof module !== 'undefined') module.exports = WH_EFFECTS;
