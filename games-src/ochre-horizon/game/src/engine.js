// Ochre Horizon rules engine. One JSON-safe state G (no functions). 1 to 5 players (1 = solo against the clock). Works in the page (window.OH) and in node.
// Rules: generations of research -> actions -> production; temperature/oxygen/oceans with bonus steps; tiles with placement and
// ocean-adjacency bonuses; milestones and awards; terraform-rating scoring. See ../../rules-notes.md.
(function (root) {
  var isNode = typeof module !== 'undefined';
  var DATA = root.OH_DATA || (isNode ? require('./data.js') : null);
  var MAP = root.OH_MAP || (isNode ? require('./map.js') : null);
  var CARDS = {}, CORPS = {};
  DATA.cards.forEach(function (c) { CARDS[c.id] = c; });
  DATA.corps.forEach(function (c) { CORPS[c.id] = c; });
  // the extra boxes, each behind its own switch: G.x[box]. With all of them off nothing here is ever used
  var EXT = DATA.ext || {}, BOXES = Object.keys(EXT);
  BOXES.forEach(function (k) { EXT[k].cards.concat(EXT[k].openers).forEach(function (c) { CARDS[c.id] = c; }); EXT[k].corps.forEach(function (c) { CORPS[c.id] = c; }); });
  var EVENTS = {}; ((EXT.x6 || {}).events || []).forEach(function (e) { EVENTS[e.id] = e; });
  var MORE = {};   // engine-more.js: steps, questions and conditions of the later boxes {op, can, ask, per, req}
  function fromBoxes(what) { return BOXES.reduce(function (l, k) { return G.x[k] ? l.concat(EXT[k][what].filter(function (c) { return !c.gone && (c.need || []).every(function (b) { return G.x[b]; }); })) : l; }, []); }   // cards that need another box stay out without it
  var RES = ['mc', 'steel', 'ti', 'plant', 'energy', 'heat'];
  var TAGS = ['building', 'space', 'science', 'power', 'earth', 'jovian', 'plant', 'microbe', 'animal', 'city', 'Zohra', 'wild'];
  var TEMP_MIN = -30, TEMP_MAX = 8, OXY_MAX = 14, OCEAN_MAX = 9, SIS_MAX = 30;
  // the tracks of the map that lies there (one map of x8 has longer ones)
  function useMap() { MAP.use(G.x); var L = MAP.LIM; TEMP_MAX = L.temp; OXY_MAX = L.oxy; OCEAN_MAX = L.sea; SIS_MAX = L.sis; }
  function sisSteps(v) { return Math.max(0, 30 - v) / 2 + SIS_MAX - Math.max(30, v); }   // steps left on the sister planet: 2 % each, 1 % above 30
  var STD = { sell: 0, power: 11, asteroid: 14, aquifer: 18, greenery: 23, city: 25, rating: 16, air: 15, settle: 17 };
  var RW = { mc: 'credits', steel: 'steel', ti: 'titanium', plant: 'plants', energy: 'energy', heat: 'heat' };
  var STD_NAME = { sell: 'Sell cards', power: 'Power plant', asteroid: 'Comet strike', aquifer: 'Aquifer', greenery: 'Greenery', city: 'City', rating: 'Buffer gas', air: 'Air scrubbers', settle: 'Outpost' };
  var TRADE = { mc: 9, energy: 3, ti: 3 };   // x5: a trade is paid with one of these
  var AWARD_COST = [8, 14, 20];
  var G = null;

  // ---------- rng ----------
  function rnd() { var t = (G.rs += 0x6D2B79F5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function card(id) { return CARDS[id] || CORPS[id]; }
  function isBot(p) { return p === 1 && !!G.lone; }   // the lone rival of x11 (lone.js)
  function np() { return G.pl.length; }
  function next(p) { return (p + 1) % np(); }
  function others(p) { var o = []; for (var i = 1; i < np(); i++) o.push((p + i) % np()); return o; }
  function all(f) { return G.pl.every(f); }
  function who(p) { return p === 0 ? 'You' : G.pl[p].name; }
  function prodName(r) { return { mc: 'credit', plant: 'plant' }[r] || RW[r]; }
  function log(p, s) { G.log.push({ g: G.gen, p: p, s: s }); if (G.log.length > 400) G.log.shift(); }
  function ev(e) { G.ev.push(e); if (G.ev.length > 200) G.ev.shift(); }

  // ---------- setup ----------
  function newPlayer() { return { corp: null, tr: 20, mc: 0, steel: 0, ti: 0, plant: 0, energy: 0, heat: 0, prod: { mc: 0, steel: 0, ti: 0, plant: 0, energy: 0, heat: 0 }, hand: [], played: [], res: {}, used: {}, offer: null, research: [], passed: false, buys: 0, vpExtra: 0, next: null, raised: false, first: null }; }
  function newGame(o) {
    o = o || {};
    var N = o.x11 ? 2 : Math.max(1, Math.min(5, o.players || 2)), pls = [];
    for (var i0 = 0; i0 < N; i0++) { pls.push(newPlayer()); pls[i0].name = i0 === 0 ? 'You' : (o.names && o.names[i0 - 1]) || (N === 2 ? 'Rival' : 'Rival ' + i0); if (N === 1) pls[i0].tr = 14; }
    G = { v: 3, claims: {}, solo: N === 1, seed: o.seed >>> 0 || 1, rs: o.seed >>> 0 || 1, gen: 1, phase: 'setup', first: 0, turn: 0, acts: 0, temp: TEMP_MIN, oxy: 0, oceans: 0,
      tiles: {}, deck: [], discard: [], pl: pls, milestones: {}, awards: [], q: [], pending: null, log: [], ev: [],
      opts: { draft: !!o.draft, corpsDealt: o.corpsDealt || 2, basic: !!o.basic, goal63: N === 1 && !!o.goal63 }, x: {}, draft: null, over: false, final: null, stats: { std: 0, cards: 0 } };
    if (G.opts.basic) pls.forEach(function (P) { RES.forEach(function (r) { P.prod[r] = 1; }); });   // the simple start: no corporate block, everybody makes 1 of each
    var inPlay = function (c) { return !(G.opts.basic && c.block); };
    var MK = { x2: 'ab', x8: 'cd', x9: 'ef' }, mk = Object.keys(MK).filter(function (k) { return typeof o[k] === 'string' && o[k].length === 1 && MK[k].indexOf(o[k]) >= 0; })[0]; if (mk) G.x[mk] = o[mk];   // another map, only one at a time
    BOXES.forEach(function (k) { if (o[k]) G.x[k] = o[k]; }); if (G.x.x7) G.x.x4 = true;   // the second helping needs the first
    if (G.x.x7 === 'wide') G.opts.corpsDealt = 3;   // variant: choose from 3 companies and 6 openers
    if (o.x10) { G.x.x10 = tenAndTen(o.x10); pls.forEach(function (P) { P.seas = 0; P.warm = 0; }); }
    useMap(); if (G.x.x3) G.sister = 0;
    G.gens = openersOn() ? 12 : 14;
    var gone = G.x.x1 ? EXT.x1.replaces : [];   // three cards of the base box come in another version
    G.deck = shuffle(DATA.cards.filter(function (c) { return inPlay(c) && gone.indexOf(c.id) < 0; }).concat(fromBoxes('cards')).map(function (c) { return c.id; }));
    G.total = G.deck.length;
    var corps = shuffle(DATA.corps.filter(function (c) { return !c.beginner && inPlay(c); }).concat(fromBoxes('corps')).map(function (c) { return c.id; }));
    if (o.x11) corps = corps.filter(function (c) { return c !== 'ef6'; });   // one company and one head start only work against people
    if (fromBoxes('openers').length) G.openDeck = shuffle(fromBoxes('openers').map(function (c) { return c.id; }).filter(function (c) { return !(o.x11 && c === 'q17'); }));
    if (G.x.x5) {   // players + 2 outpost tiles, 5 for two players; alone 4, of which one goes back
      var ot = shuffle(Object.keys(MAP.OUT)), on = N === 1 ? 4 : N === 2 ? 5 : N + 2;
      G.out = ot.slice(0, on).map(function (k) { return { k: k, at: 1, own: [], ship: -1, shut: !!MAP.OUT[k].holds }; }); G.outLeft = ot.slice(on);
      pls.forEach(function (P) { P.ships = 1; }); if (N === 1) pls[0].prod.mc = G.opts.basic ? -1 : -2;
    }
    if (G.solo) neutrals();
    if (G.x.x6) council0();
    var fresh = o.fresh && fromBoxes('corps').length >= N ? shuffle(fromBoxes('corps').map(function (c) { return c.id; })).slice(0, N) : null; if (fresh) corps = corps.filter(function (c) { return fresh.indexOf(c) < 0; });   // variant: one new company for each
    for (var p = 0; p < N; p++) {
      var oc = fresh ? [fresh[p]].concat(corps.splice(0, G.opts.corpsDealt - 1)) : corps.splice(0, G.opts.corpsDealt);
      if (o.beginner) oc.push('c00');
      G.pl[p].offer = { corps: oc, cards: draw(10) };
      if (openersOn()) G.pl[p].offer.openers = G.openDeck.splice(G.x.x7 === 'wide' ? -6 : -4);
    }
    if (G.x.x1 && openersOn()) G.corpPile = corps;   // one head start brings a second company
    if (o.x11) MORE.bot.born(o);
    log(-1, 'Generation 1 begins.');
    return G;
  }
  // x10: five goals and five prizes, my choice or drawn; no two that look alike and none that needs a box that is not there
  function tenAndTen(o) {
    var M = MAP.MORE, one = function (what, L, mine) {
      if (Array.isArray(mine) && mine.length === 5 && mine.every(function (k, i) { return M.BOX[what].indexOf(k) >= 0 && mine.indexOf(k) === i && (!L[k].need_box || G.x[L[k].need_box]); })) return mine.slice();
      var out = []; shuffle(M.BOX[what].slice()).forEach(function (k) { if (out.length < 5 && (!L[k].need_box || G.x[L[k].need_box]) && !M.ALIKE[what].some(function (row) { row = row.split(' '); return row.indexOf(k) >= 0 && out.some(function (x) { return row.indexOf(x) >= 0; }); })) out.push(k); }); return out;
    };
    return { g: one('g', M.GOALS, o.g), p: one('p', M.PRIZES, o.p) };
  }
  function openersOn() { return !!G.x.x4 && G.x.x4 !== 'cards'; }   // x4 can also be played with its projects and companies only
  // the neutral towns of a solo game count for a company that earns with every city on the planet
  function neutralTowns(p) { effects(p).forEach(function (x) { if (x.e.e === 'onTile' && x.e.t === 'city' && x.e.any) queueOps(p, x.e.do.concat(x.e.do), x.src); }); }
  // solo: two neutral towns with a garden each. Four cards are turned over and dropped: the price of the first counts free land from the top left, the
  // second from the bottom right; the third and fourth count the free neighbours, clockwise from the upper left
  function neutrals() {
    var cs = draw(4), at = function (l, k) { return l[(Math.max(1, CARDS[cs[k]].cost) - 1) % l.length]; }; G.discard = G.discard.concat(cs);
    var free = function (a) { return !sp(a).ocean && !sp(a).reserved && !G.tiles[a]; }, CW = [[0, -1], [1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0]];
    [MAP.order, MAP.order.slice().reverse()].forEach(function (ord, k) {
      var c = at(ord.filter(function (s) { return free(s) && sp(s).adj.some(free) && !sp(s).adj.some(function (a) { return G.tiles[a] && G.tiles[a].t === 'city'; }); }), k); G.tiles[c] = { t: 'city', o: -2 };
      var near = CW.map(function (d) { return sp(c).adj.filter(function (a) { return sp(a).q === sp(c).q + d[0] && sp(a).r === sp(c).r + d[1]; })[0]; }).filter(function (a) { return a && free(a); });
      G.tiles[at(near, k + 2)] = { t: 'greenery', o: -2 };
    });
  }
  function draw(n) { var out = []; for (var i = 0; i < n; i++) { if (!G.deck.length) { G.deck = shuffle(G.discard); G.discard = []; } if (!G.deck.length) break; out.push(G.deck.pop()); } return out; }

  // ---------- derived values ----------
  // a wild tag counts as any tag for requirements, card effects, actions and goals (not strict); never for prizes and points (strict)
  function tagCount(p, tag, strict) { return rawTags(p, tag) + (strict || tag === 'wild' ? 0 : rawTags(p, 'wild')); }
  function corpsOf(p) { var P = G.pl[p]; return [P.corp, P.corp2].filter(Boolean); }
  function rawTags(p, tag) {
    if (isBot(p)) return MORE.bot.tag(tag);
    var P = G.pl[p], n = 0;
    P.played.forEach(function (id) { var c = CARDS[id]; if (c && c.type !== 'event') (c.tags || []).forEach(function (t) { if (t === tag) n++; }); });
    corpsOf(p).forEach(function (k) { (CORPS[k].tags || []).forEach(function (t) { if (t === tag) n++; }); });
    return n;
  }
  function effects(p) { var P = G.pl[p], out = []; if (isBot(p)) return out; var ids = P.played.slice(); ids = corpsOf(p).concat(ids); ids.forEach(function (id) { var c = card(id); if (c && c.effect && (c.type === 'active' || c.type === 'opener' || CORPS[id])) c.effect.forEach(function (e) { out.push({ e: e, src: id }); }); }); return out; }
  function effSum(p, kind) { var s = 0; effects(p).forEach(function (x) { if (x.e.e === kind) s += x.e.n || 0; }); return s; }
  function kindOf(e) { return e.e; }
  function has(p, kind) { return effects(p).some(function (x) { return x.e.e === kind; }); }
  function steelVal(p) { return 2 + effSum(p, 'steelVal'); }
  function tiVal(p) { return 3 + effSum(p, 'tiVal') + (rules('U') ? 1 : 0); }
  function greenCost(p) { var c = 8; effects(p).forEach(function (x) { if (kindOf(x.e) === 'greenCost') c = Math.min(c, x.e.n); }); return c; }
  function heatAsMc(p) { return has(p, 'heatAsMc'); }
  // what I can pay where credits are asked: heat counts for the company that may
  function cash(p) { var P = G.pl[p]; return P.mc + (heatAsMc(p) ? P.heat : 0); }
  function spend(p, n) { var P = G.pl[p], a = Math.min(P.mc, n); P.mc -= a; if (n > a) P.heat -= n - a; }
  function cardCost(p, id) {
    var c = CARDS[id], d = 0;
    effects(p).forEach(function (x) { if (kindOf(x.e) === 'disc') { var t = x.e.tag; d += x.e.n * (!t || t === 'req' && c.req || t === 'event' && c.type === 'event' ? 1 : (c.tags || []).filter(function (y) { return y === t; }).length); }   /* each tag of the kind counts */ });
    if (G.pl[p].next && G.pl[p].next.disc) d += G.pl[p].next.disc;
    if (G.pl[p].tuck && G.pl[p].tuck[id]) d += G.pl[p].tuck[id];   // cubes on a card that waits under another
    return Math.max(0, c.cost - d);
  }
  function stdCost(p, k) { var d = 0; effects(p).forEach(function (x) { if (kindOf(x.e) === 'stdDisc' && (!x.e.which || x.e.which === k)) d += x.e.n; }); return Math.max(0, STD[k] - d); }
  function cities(p, all) { var n = 0; for (var s in G.tiles) { var t = G.tiles[s]; if (t.t === 'city' && (all || t.o === p)) n++; } return n; }
  function greeneries(p, all) { var n = 0; for (var s in G.tiles) { var t = G.tiles[s]; if (t.t === 'greenery' && (all || t.o === p)) n++; } return n; }
  function tilesOnMap(p) { var n = 0; for (var s in G.tiles) { var t = G.tiles[s]; if (t.o === p && !MAP.OFFMAP[s]) n++; } return n; }
  function perCount(p, per) {
    var m = per.split(':');
    if (m[0] === 'tag') return tagCount(p, m[1]);
    if (m[0] === 'pair') { var pa = m[1].split(',').map(function (t) { return rawTags(p, t); }), pw = rawTags(p, 'wild'); return Math.min(pa[0] + pw, pa[1] + pw, Math.floor((pa[0] + pa[1] + pw) / 2)); }
    if (m[0] === 'tags') return m[1].split(',').reduce(function (n, t) { return n + rawTags(p, t); }, rawTags(p, 'wild'));
    if (m[0] === 'tagOthers') return others(p).reduce(function (n, i) { return n + rawTags(i, m[1]); }, 0);
    if (MORE.per && MORE.per[per]) return MORE.per[per](p);
    if (per === 'here') return 0;   // counted where the card is known (run)
    if (m[0] === 'tagAll') return tagCount(p, m[1]) + others(p).reduce(function (n, i) { return n + rawTags(i, m[1]); }, 0);
    if (per === 'parties') return G.co ? Object.keys(MAP.PARTY).filter(function (k) { return G.co.par[k].n[p]; }).length : 0;
    if (per === 'bare') return MAP.order.filter(function (s) { return !G.tiles[s] && adjOwn(p, s); }).length;
    if (per === 'plain') return mineAll(p).filter(function (id) { return card(id).type !== 'event' && !(card(id).tags || []).length; }).length;
    if (per === 'floaters') return floaters(p);
    if (per === 'outposts') return outposts(p);
    if (per === 'outpostsAll') return outposts(-1);
    if (per === 'citiesAll') return cities(p, true);
    if (per === 'citiesPlanet') return cities(p, true) - Object.keys(MAP.OFFMAP).filter(function (s) { return G.tiles[s]; }).length;
    if (per === 'events') return G.pl.reduce(function (n, P) { return n + P.played.filter(function (id) { return CARDS[id].type === 'event'; }).length; }, 0);
    return 0;
  }
  function reqOk(p, req) {
    if (!req) return true;
    var sl = effSum(p, 'reqSlack') + (G.pl[p].next && G.pl[p].next.slack || 0);
    var gv = { temp: [G.temp, 2], oxy: [G.oxy, 1], ocean: [G.oceans, 1], sister: [G.sister || 0, 2] };
    for (var k in req) {
      var q = req[k];
      if (gv[k]) { var v = gv[k][0], tol = gv[k][1] * (sl + (k === 'sister' ? effSum(p, 'sisterSlack') : 0)); if (q.min !== undefined && v < q.min - tol) return false; if (q.max !== undefined && v > q.max + tol) return false; }
      else if (k === 'tags') { var lack = 0; for (var t in q) lack += Math.max(0, q[t] - rawTags(p, t)); if (lack > rawTags(p, 'wild')) return false; }
      else if (k === 'prod') { for (var r in q) if (G.pl[p].prod[r] < q[r]) return false; }
      else if (k === 'floaters') { if (floaters(p) < q) return false; }
      else if (k === 'outposts') { var oc = outposts(p); if (q.min !== undefined && oc < q.min || q.max !== undefined && oc > q.max) return false; }
      else if (k === 'citiesMine') { if (cities(p) < q) return false; }
      else if (k === 'party') { if (!G.co || G.co.rule !== q && (G.co.par[q].n[p] || 0) < 2) return false; }
      else if (k === 'nopass') { if (G.pl.some(function (Q) { return Q.passed; })) return false; }
      else if (k === 'chair') { if (!G.co || G.co.chair !== p) return false; }
      else if (k === 'coup') { if (!G.co || G.co.chair !== -1 || !leads(p) || !G.pl[p].del) return false; }
      else if (k === 'leads') { if (!G.co || leads(p) < q) return false; }
      else if (k === 'tr') { if (G.pl[p].tr < q) return false; }
      else if (k === 'citiesAll') { if (cities(p, true) < q) return false; }
      else if (k === 'greeneries') { if (greeneries(p) < q) return false; }
      else if (MORE.req && MORE.req[k] && !MORE.req[k](p, q)) return false;
    }
    return true;
  }
  // ---------- the council (x6) ----------
  // G.co: chair (-1 neutral), rule (ruling party), dom (dominant party), par[k] = {n: delegates by owner, lead: owner or null}, now / coming / distant events. P.del: delegates
  // not placed, P.lobby: one of them waits in the lobby and may be sent for free
  function council0() {
    G.co = { chair: -1, rule: 'G', dom: 'G', par: {}, neutral: 13, now: null, coming: null, distant: null, deck: shuffle((EXT.x6.events || []).filter(function (e) { return (e.need || []).every(function (k) { return G.x[k]; }); }).map(function (e) { return e.id; })), drop: [] };
    Object.keys(MAP.PARTY).forEach(function (k) { G.co.par[k] = { n: {}, lead: null }; }); G.pl.forEach(function (P) { P.del = 7; P.lobby = true; });
    ['coming', 'distant'].forEach(function (w) { G.co[w] = newEvent(); send(-1, EVENTS[G.co[w]].up); });
  }
  function newEvent() { if (!G.co.deck.length) { G.co.deck = shuffle(G.co.drop); G.co.drop = []; } return G.co.deck.pop(); }
  function rules(k) { return !!G.co && G.co.rule === k && G.phase === 'action'; }   // a policy works in the action phase only
  function size(k) { var n = G.co.par[k].n, t = 0; for (var o in n) t += n[o]; return t; }
  function leads(p) { return Object.keys(MAP.PARTY).filter(function (k) { return G.co.par[k].lead === p; }).length; }
  function influence(p) { if (!G.co) return 0; var d = G.co.par[G.co.dom], n = d.n[p] || 0, l = d.lead === p; return (G.co.chair === p ? 1 : 0) + (l ? 1 : 0) + (n - (l ? 1 : 0) > 0 ? 1 : 0) + effSum(p, 'influence'); }
  // the leader stays until somebody has strictly more; then the next in turn order from the old one, neutral last
  function whoLeads(k, came) {
    var y = G.co.par[k], old = y.lead, cnt = function (o) { return y.n[o] || 0; }, top = 0; for (var o in y.n) top = Math.max(top, y.n[o]);
    if (!top) { y.lead = null; return; } if (old === null) y.lead = came !== undefined && cnt(came) ? came : null;
    if (y.lead === null || cnt(y.lead) < top) { var from = y.lead === null || y.lead < 0 ? Math.max(0, G.turn) : y.lead, l = []; for (var i = 0; i < np(); i++) l.push((from + i) % np()); y.lead = l.concat([-1]).filter(function (q) { return cnt(q) === top; })[0]; }
    if (y.lead !== old && y.lead >= 0) effects(y.lead).forEach(function (x) { if (x.e.e === 'onLead') G.q = items(y.lead, x.e.do, x.src).concat(G.q); });
  }
  function whoDominates(force) {   // changes only for strictly more; a tie goes round the table from the party that had it
    var K = Object.keys(MAP.PARTY), top = Math.max.apply(null, K.map(size)), at = K.indexOf(G.co.dom); if (!force && size(G.co.dom) === top) return;
    for (var i = 1; i <= 6; i++) { var k = K[(at + i) % 6]; if (size(k) === top && !(force && i === 6)) { G.co.dom = k; return; } }
  }
  function send(p, k) {
    if (p < 0) { if (G.co.neutral <= 0) return false; G.co.neutral--; } else { if (G.pl[p].del <= 0) return false; G.pl[p].del--; if (!G.pl[p].del) G.pl[p].lobby = false; }
    var y = G.co.par[k]; y.n[p] = (y.n[p] || 0) + 1; ev({ k: 'delegate', p: p, party: k }); log(p, (p < 0 ? 'A neutral delegate' : who(p)) + (p < 0 ? ' joined ' : ' sent a delegate to ') + MAP.PARTY[k].name + '.'); whoLeads(k, p); whoDominates(); return true;
  }
  function home(k, o) { var y = G.co.par[k]; if (--y.n[o] <= 0) delete y.n[o]; if (o < 0) G.co.neutral++; else G.pl[o].del++; }
  function plainDels(only) { var l = []; Object.keys(MAP.PARTY).forEach(function (k) { var y = G.co.par[k]; for (var o in y.n) if ((only === undefined || +o === only) && y.n[o] - (y.lead === +o ? 1 : 0) > 0) l.push({ k: k, o: +o }); }); return l; }
  function chairman(p) { if (G.co.chair < 0) G.co.neutral++; else G.pl[G.co.chair].del++; G.co.chair = p; log(p, (p < 0 ? 'A neutral delegate' : who(p)) + (p === 0 ? ' are' : ' is') + ' chairman.'); }
  function fewer(p, r, n) { var P = G.pl[p], c = Math.min(P[r], Math.max(0, n)); if (c) { P[r] -= c; ev({ k: 'gain', p: p, r: r, n: -c }); } }
  function more(p, r, n) { if (n > 0) { G.pl[p][r] += n; ev({ k: 'gain', p: p, r: r, n: n }); } }
  function lower(p, n) { G.pl[p].tr -= n; ev({ k: 'tr', p: p, n: -n }); }
  // rating by rank: most a, second b; ties are friendly. Alone: the given numbers count
  function ranked(v, a, b, solo) {
    if (G.solo || G.lone) { var s = solo(v[0]); if (s > 0) rate(0, s); else if (s) lower(0, -s); return; }
    var top = Math.max.apply(null, v), rest = v.filter(function (x) { return x < top; }), sec = rest.length ? Math.max.apply(null, rest) : -1, many = v.filter(function (x) { return x === top; }).length;
    v.forEach(function (x, p) { var n = a < 0 && x < 1 ? 0 : x === top ? a : x === sec && many === 1 ? b : 0; if (n > 0) rate(p, n); else if (n) lower(p, -n); });
  }
  function chooser() { return isBot(G.first) ? 0 : G.first; }
  function resolveEvent(id) {
    var land = function (p) { return goalMetric(p, 'seaTiles', true); }, five = function (n) { return Math.min(5, n); }, each = function (f) { for (var i = 0; i < np(); i++) { var p = (G.first + i) % np(); if (isBot(p)) continue; f(p, influence(p), G.pl[p]); } }, tags = rawTags;
    var plus = function (r, k, f) { each(function (p, i) { more(p, r, k * (five(f(p)) + i)); }); }, minus = function (r, k, f) { each(function (p, i) { fewer(p, r, k * Math.max(0, five(f(p)) - i)); }); };
    var cube = function (p, n) { for (var j = 0; j < n; j++) queueOps(p, [{ op: 'choose', opts: RES.map(function (r) { return [{ op: 'gain', r: r, n: 1 }]; }) }], 'event'); }, cards = function (p, n) { if (n) queueOps(p, [{ op: 'draw', n: n }], 'event'); };
    switch (id) {
      case 'v01': if (G.oceans < OCEAN_MAX) queueOps(chooser(), [{ op: 'govsea' }], 'event'); each(function (p, i) { more(p, 'plant', i); more(p, 'steel', i); }); break;
      case 'v02': plus('ti', 1, function (p) { return tags(p, 'jovian'); }); break;
      case 'v03': plus('mc', 2, function (p) { return goalMetric(p, 'eventCards'); }); break;
      case 'v04': each(function (p, i) { holders(p, { to: 'any', kind: 'floater' }).forEach(function (c) { give(p, c, 1); }); if (i) queueOps(p, [{ op: 'addres', to: 'any', kind: 'floater', n: i, mine: 1 }], 'event'); }); break;
      case 'v05': each(function (p, i, P) { var l = holding(p, 'floater').filter(function (c) { return P.res[c] >= 2; }); if (l.length) queueOps(p, [{ op: 'choose', opts: [[{ op: 'spend', n: 2, kind: 'floater', min: 2 }], [{ op: 'fine', n: 10 }]] }], 'event'); else fewer(p, 'mc', 10); cards(p, i); }); break;
      case 'v06': each(function (p, i) { if (goalMetric(p, 'tagKinds', true) + i >= 9) more(p, 'mc', 10); }); break;
      case 'v07': if (G.oceans < OCEAN_MAX && G.oceans > 0) queueOps(chooser(), [{ op: 'dry' }], 'event'); each(cube); break;
      case 'v08': each(function (p, i, P) { fewer(p, 'plant', P.plant - 3 - i); }); break;
      case 'v09': ranked(G.pl.map(function (P, p) { return influence(p) + tags(p, 'building') + cities(p); }), 2, 1, function (n) { return n >= 10 ? 2 : n >= 5 ? 1 : 0; }); break;
      case 'v10': plus('mc', 2, function (p) { return Math.max(0, Math.floor((G.pl[p].tr - 15) / 5)); }); break;
      case 'v11': each(function (p, i, P) { fewer(p, 'heat', P.heat); }); minus('mc', 2, function (p) { return tags(p, 'building'); }); break;
      case 'v12': plus('mc', 2, function (p) { return tags(p, 'earth'); }); break;
      case 'v13': each(function (p, i) { var n = Math.floor((tags(p, 'power') + i) / 2); if (n) addProd(p, 'energy', n); }); break;
      case 'v14': plus('mc', 2, function (p) { return tags(p, 'space'); }); break;
      case 'v15': each(function (p, i) { if (outposts(p)) addProd(p, 'mc', outposts(p)); more(p, 'ti', i); }); break;
      case 'v16': minus('mc', 3, outposts); break;
      case 'v17': minus('ti', 1, function (p) { return tags(p, 'jovian'); }); break;
      case 'v18': minus('mc', 4, land); break;
      case 'v19': minus('mc', 3, function (p) { return tags(p, 'building'); }); break;
      case 'v20': each(function (p, i, P) { if (P.hand.length) queueOps(p, [{ op: 'drop', n: Math.min(2, P.hand.length) }], 'event'); more(p, 'mc', 2 * i); }); break;
      case 'v21': plus('steel', 1, function (p) { return G.pl[p].prod.steel; }); break;
      case 'v22': each(function (p, i, P) { fewer(p, 'mc', 3 * five(Math.max(0, Math.floor((P.tr - 10) / 5)))); if (i) addProd(p, 'mc', i); }); break;
      case 'v23': ranked(G.pl.map(function (P, p) { return tags(p, 'earth') + influence(p); }), -2, -1, function (n) { return n >= 4 ? -2 : 0; }); break;
      case 'v24': minus('mc', 4, function (p) { return cities(p); }); break;
      case 'v25': each(function (p, i, P) { ['steel', 'energy'].forEach(function (r) { if (P.prod[r] > 0) addProd(p, r, -1); }); more(p, 'steel', i); }); break;
      case 'v26': each(function (p, i, P) { more(p, 'mc', P.hand.length + i); }); break;
      case 'v27': if (G.temp < TEMP_MAX) { G.temp = Math.max(TEMP_MIN, G.temp - 4); ev({ k: 'temp', p: -1, v: G.temp, down: 1 }); } each(cards); break;
      case 'v28': minus('mc', 3, function (p) { return tags(p, 'space'); }); break;
      case 'v29': minus('mc', 3, function (p) { return G.pl[p].played.filter(function (c) { return CARDS[c].type === 'active'; }).length; }); break;
      case 'v30': plus('mc', 2, function (p) { return tags(p, 'science'); }); break;
      case 'v31': each(function (p, i, P) { Object.keys(P.res).forEach(function (c) { if (P.res[c] > 0) give(p, c, 1); }); cards(p, i); }); break;
      case 'v32': plus('mc', 2, function (p) { return cities(p); }); break;
      case 'v33': plus('plant', 1, function (p) { return G.pl[p].prod.plant; }); break;
      case 'v34': plus('mc', 2, function (p) { return tags(p, 'Zohra'); }); break;
      case 'v35': if (G.temp < TEMP_MAX) { G.temp = Math.min(TEMP_MAX, G.temp + 4); ev({ k: 'temp', p: -1, v: G.temp }); } each(function (p, i) { if (i) addProd(p, 'heat', i); }); break;
      case 'v36': each(function (p, i) { if (i < 4) lower(p, 4 - i); }); break;
    }
  }
  function newGovernment() {
    var C = G.co, k = C.dom, y = C.par[k], next = y.lead === null ? -1 : y.lead; C.rule = k;
    // its bonus for everybody
    G.pl.forEach(function (P, p) { if (isBot(p)) return; var n = { S: function () { return rawTags(p, 'building'); }, R: function () { return rawTags(p, 'science'); }, U: function () { return rawTags(p, 'earth') + rawTags(p, 'jovian') + rawTags(p, 'Zohra'); }, F: function () { return P.prod.heat; }, G: function () { return rawTags(p, 'plant') + rawTags(p, 'microbe') + rawTags(p, 'animal'); }, K: function () { return 0; } }[k](); more(p, 'mc', n); });
    if (k === 'K') { var lo = Math.min.apply(null, G.pl.map(function (P) { return P.tr; })); if (!G.solo || lo <= 20) G.pl.forEach(function (P, p) { if (P.tr === lo && !isBot(p)) rate(p, 1); }); }
    // everybody of that party goes home, its leader becomes chairman
    for (var o in y.n) { if (+o < 0) C.neutral += y.n[o]; else G.pl[o].del += y.n[o]; } y.n = {}; y.lead = null; if (next < 0) C.neutral--; else G.pl[next].del--; chairman(next); if (next >= 0) rate(next, 1);
    whoDominates(true); G.pl.forEach(function (P) { P.lobby = P.del > 0; });
    log(-1, MAP.PARTY[k].name + ' rule now.'); if (C.now) C.drop.push(C.now); C.now = C.coming; send(-1, EVENTS[C.now].now); C.coming = C.distant; C.distant = newEvent(); send(-1, EVENTS[C.distant].up);
  }
  // what a play would raise my rating by, for the Keepers' toll: 3 credits a step, asked before
  function ratingSteps(ops) { return (ops || []).reduce(function (n, o) { var k = o.op; return n + (k === 'tr' && o.n > 0 ? o.n : k === 'temp' ? Math.min(o.n, (TEMP_MAX - G.temp) / 2) : k === 'oxy' ? Math.min(o.n, OXY_MAX - G.oxy) : k === 'ocean' ? Math.min(o.n, OCEAN_MAX - G.oceans) : k === 'sister' ? Math.min(o.n, sisSteps(G.sister)) : k === 'tile' && o.t === 'greenery' ? G.oxy < OXY_MAX ? 1 : 0 : 0); }, 0); }
  function toll(ops) { return rules('K') ? 3 * ratingSteps(ops) : 0; }
  // ---------- outposts (x5) ----------
  function outposts(p) { return (G.out || []).reduce(function (n, t) { return n + (p < 0 ? t.own.length : t.own.filter(function (q) { return q === p; }).length); }, 0); }
  function outTile(k) { return (G.out || []).filter(function (t) { return t.k === k; })[0]; }
  function settleable(p, any) { return (G.out || []).filter(function (t) { return !t.shut && t.own.length < 3 && (any || t.own.indexOf(p) < 0); }).map(function (t) { return t.k; }); }
  function freeShips(p) { return (G.pl[p].ships || 0) - (G.out || []).filter(function (t) { return t.ship === p; }).length; }
  function tradeable(p) { return freeShips(p) > 0 ? G.out.filter(function (t) { return !t.shut && t.ship < 0; }).map(function (t) { return t.k; }) : []; }
  function tradeCost(p, r) { return Math.max(0, TRADE[r] - effSum(p, 'tradeDisc')); }
  function tradeStep(p) { return effSum(p, 'tradeStep'); }
  function openTiles() { (G.out || []).forEach(function (t) { if (t.shut && G.pl.some(function (P, i) { return mineAll(i).some(function (id) { return card(id).res === MAP.OUT[t.k].holds; }); })) { t.shut = false; t.at = 1; log(-1, MAP.OUT[t.k].name + ' is open now.'); } }); }
  function settle(p, k) {
    var t = outTile(k); t.own.push(p); t.at = Math.max(t.at, t.own.length); ev({ k: 'settle', p: p, o: k }); log(p, who(p) + ' settled on ' + MAP.OUT[k].name + '.');
    var f = items(p, MAP.OUT[k].build, 'out:' + k); for (var q = 0; q < np(); q++) effects(q).forEach(function (x) { if (x.e.e === 'onSettle') f = f.concat(items(q, x.e.do, x.src)); }); if (G.lone) MORE.bot.settled(); G.q = f.concat(G.q);
  }
  // the trader takes what lies at the marker, then every settler the bonus, then the marker falls back behind the last cube
  function trade(p, k, up) {
    var t = outTile(k), T = MAP.OUT[k]; effects(p).forEach(function (x) { if (x.e.e === 'onTrade') queueOps(p, x.e.do, x.src); }); t.at = Math.min(6, t.at + (up || 0)); t.ship = p; ev({ k: 'trade', p: p, o: k }); log(p, who(p) + ' traded with ' + T.name + '.');
    var f = items(p, T.trade[t.at], 'out:' + k); for (var i = 0; i < np(); i++) { var q = (p + i) % np(); t.own.forEach(function (o) { if (o === q && isBot(q)) k === 'sea' ? more(q, 'mc', 1) : MORE.bot.store(k, 1); else if (o === q) f = f.concat(items(q, T.bonus, 'out:' + k)); }); }
    t.at = t.own.length; G.q = f.concat(G.q);
  }
  function buyPrice(p, corp) { var n = 3; (corp ? (CORPS[corp].effect || []).map(function (e) { return { e: e }; }) : effects(p)).forEach(function (x) { if (x.e.e === 'cardPrice') n = x.e.n; }); return n; }
  // heat I can spend: one company may also use what lies on it
  function heatLike(p) { var n = 0; effects(p).forEach(function (x) { if (x.e.e === 'heatFrom') n += x.e.n * (G.pl[p].res[x.src] || 0); }); return G.pl[p].heat + n; }
  function payHeat(p, n) {   // -> true when I have to say how
    var P = G.pl[p], x = effects(p).filter(function (y) { return y.e.e === 'heatFrom'; })[0], have = x ? P.res[x.src] || 0 : 0;
    if (!have) { P.heat -= n; return; }
    var lo = Math.max(0, Math.ceil((n - P.heat) / x.e.n)), hi = Math.min(have, Math.ceil(n / x.e.n));
    if (lo === hi) { heatBy(p, n, lo, x); return; }
    G.pending = { p: p, h: 'amount', d: { min: lo, max: hi, what: 'heat', need: n, r: card(x.src).res, src: x.src } };
  }
  function heatBy(p, n, k, x) { var P = G.pl[p]; if (k) { P.res[x.src] -= k; ev({ k: 'res', p: p, id: x.src, n: -k }); } P.heat -= Math.max(0, n - k * x.e.n); }
  function floaters(p) { var n = 0, R = G.pl[p].res; for (var id in R) if (card(id).res === 'floater') n += R[id]; return n; }
  function mineAll(p) { var P = G.pl[p]; return P.corp ? P.played.concat(corpsOf(p)) : P.played; }   // my cards and my company
  // cards of mine that can take a resource: of that kind, or ('used') that already hold something
  function holders(p, o, c, tgt) {
    var P = G.pl[p], kind = o.kind;
    if (o.to === 'self') return card(c) && card(c).res ? [c] : [];
    if (o.to === 'played') return tgt && (card(tgt).res === 'microbe' || card(tgt).res === 'animal') && P.played.indexOf(tgt) >= 0 ? [tgt] : [];
    return mineAll(p).filter(function (id) { var h = card(id); return h.res && (o.to === 'used' ? P.res[id] > 0 : !kind || h.res === kind) && (!o.tag || (h.tags || []).indexOf(o.tag) >= 0) && !(o.other && id === c); });
  }
  // cards something can be taken from: other players' (take: mine too), unless they are protected
  function lootable(p, o, c) {
    var out = [];
    (o.op === 'take' ? others(p).concat([p]) : others(p)).forEach(function (q) { mineAll(q).forEach(function (id) { if (card(id).res === o.kind && G.pl[q].res[id] > 0 && !card(id).safe && id !== c && (q === p || !has(q, 'protect'))) out.push({ p: q, id: id }); }); });
    if (G.lone && p === 0 && G.pl[1].mc > 0) out.push({ p: 1, id: G.pl[1].corp });   // credits stand for whatever lies on its cards
    return out;
  }
  // the production changes printed on a card, as they would be now (for the card that repeats them)
  function prodOps(p, id) {
    var c = card(id), out = (c.play || c.start || []).filter(function (o) { return o.op === 'prod' || o.op === 'prodper' || o.op === 'rprod'; });
    if ((c.play || []).some(function (o) { return o.mine; })) for (var s in G.tiles) if (G.tiles[s].card === id) metal(s).forEach(function (r) { out.push({ op: 'prod', r: r, n: 1 }); });
    return out;
  }
  function metal(s) { return ['steel', 'ti'].filter(function (r) { return sp(s).bonus.indexOf(r) >= 0; }); }
  function copyable(p, c, not) { var P = G.pl[p]; return P.played.concat(corpsOf(p)).filter(function (id) { if (id === c || not && not.indexOf(id) >= 0 || (card(id).tags || []).indexOf('building') < 0 || card(id).type === 'event') return false; var l = prodOps(p, id); return l.length && opsPossible(p, l, id); }); }
  // can these steps be done and paid at all? own production gained by an earlier step counts
  // a price that falls with my tags, as it is now
  function priced(p, o) { return o.less ? { op: o.op, r: o.r, n: Math.max(0, o.n - perCount(p, o.less)) } : o; }
  function opsPossible(p, ops, c, tgt) {
    var P = G.pl[p], add = {};
    for (var i = 0; i < (ops || []).length; i++) {
      var o = priced(p, ops[i]), fl = o.r === 'mc' ? -5 : 0;
      if (o.op === 'prod') { if (o.n < 0 && P.prod[o.r] + (add[o.r] || 0) + o.n + (o.slack || 0) < fl) return false; add[o.r] = (add[o.r] || 0) + o.n; }
      if (o.op === 'lose' && (o.r === 'mc' ? cash(p) + (o.pay ? P[o.pay] * worth(p, o.pay) : 0) : o.r === 'heat' ? heatLike(p) : P[o.r]) < o.n) return false;
      // decrease ANY player's production: someone (another player, else yourself) must be able to lose the full amount
      if (o.op === 'rprod' && !G.solo && !targets(p, o).length && P.prod[o.r] + (add[o.r] || 0) - o.n < fl) return false;
      if (o.op === 'useres' && (P.res[c] || 0) < o.n) return false;
      if (o.op === 'tile' && !legalSpaces(p, o.t, o.where).length) return false;   // no legal space: the card cannot be played
      if (o.op === 'claim' && !legalSpaces(p, 'claim', o.near && 'near').length) return false;
      if (o.op === 'swap' && (o.what === 'prod' ? P.prod[o.r] : P[o.r]) < 1) return false;
      if (o.op === 'spend' && holding(p, o.kind).reduce(function (n, id) { return n + P.res[id]; }, 0) < o.n) return false;
      if ((o.op === 'cashres' || o.op === 'cashany') && !(P.res[c] > 0)) return false;
      if (o.op === 'payany' && !RES.some(function (r) { return P[r] > 0; })) return false;
      if (o.op === 'board' && !(G.openDeck || []).length) return false;
      if (o.op === 'sellhand' && !P.hand.length) return false;
      if (o.op === 'govstep' && !govList().length) return false;
      if (o.op === 'drop' && P.hand.filter(function (id) { return id !== c; }).length < o.n) return false;
      if (o.op === 'again' && !usedActs(p, c).length) return false;
      if ((o.op === 'oust' || o.op === 'swapdel') && !(G.co && plainDels(o.op === 'oust' ? undefined : -1).length && (o.op === 'oust' || P.del))) return false;
      if (o.op === 'sellprod' && !RES.some(function (r) { return P.prod[r] > (r === 'mc' ? -5 : 0); })) return false;
      if (o.op === 'settle' && !settleable(p, o.any).length) return false;
      if (o.op === 'freetrade' && !(G.out && tradeable(p).length)) return false;
      if (o.op === 'copyprod' && !o.free && !copyable(p, c).length) return false;
      if (MORE.can && MORE.can[o.op] && !MORE.can[o.op](p, o, c)) return false;
      if (o.op === 'take' && !G.solo && !lootable(p, o, c).length) return false;
      if (o.op === 'addres' && o.to === 'used' && !holders(p, o, c).length) return false;
    }
    return true;
  }
  function holding(p, kind) { return mineAll(p).filter(function (id) { return card(id).res === kind && G.pl[p].res[id] > 0; }); }   // cards something of that kind lies on
  function usedActs(p, c) { var P = G.pl[p], out = []; actionSources(p).forEach(function (id) { if (id === c || !P.used[id]) return; P.used[id] = false; card(id).action.forEach(function (a, i) { if (!a.do.some(function (o) { return o.op === 'again'; }) && actOk(p, id, i)) out.push({ id: id, i: i }); }); P.used[id] = true; }); return out; }
  function worth(p, r) { return r === 'ti' ? tiVal(p) : steelVal(p); }
  // would this step do anything? (choices that do nothing are not offered)
  function useful(p, o, c, tgt) {
    if (o.op === 'addres') return holders(p, o, c, tgt).length > 0;
    if (o.per === 'here') return (G.pl[p].res[c] || 0) > 0;
    if (o.op === 'rres' || o.op === 'steal') return G.solo || targets(p, o).length > 0;
    if (o.op === 'rcard') return G.solo || lootable(p, o, c).length > 0;
    return true;
  }
  // who can be hit: a production loss must be taken in full, by anyone (me too); removing resources only hits others who hold some
  function targets(p, o) {
    if (o.op === 'rprod') { var fl = o.r === 'mc' ? -5 : 0; return others(p).concat([p]).filter(function (q) { return isBot(q) ? MORE.bot.can(o) : G.pl[q].prod[o.r] - o.n >= fl; }); }
    return (o.who || others(p)).filter(function (q) { return (!o.tag || rawTags(q, o.tag)) && (isBot(q) ? MORE.bot.can(o) : G.pl[q][o.r] > 0) && !(o.r === 'plant' && (has(q, 'protect') || has(q, 'protectPlants'))); });
  }
  function hit(p, q, o) {
    var T = G.pl[q]; if (MORE.hurt) MORE.hurt(p, q, o); if (isBot(q)) { MORE.bot.hit(p, o); return; }
    if (o.op === 'rprod') { T.prod[o.r] -= o.n; ev({ k: 'prod', p: q, r: o.r, n: -o.n, by: p }); log(p, who(q) + ' lost ' + o.n + ' ' + prodName(o.r) + ' production.'); }
    else { var c = Math.min(o.n, T[o.r]); T[o.r] -= c; ev({ k: 'gain', p: q, r: o.r, n: -c, by: p }); log(p, who(q) + ' lost ' + c + ' ' + (c === 1 && o.r === 'plant' ? 'plant' : RW[o.r]) + '.'); if (o.op === 'steal') { G.pl[p][o.r] += c; ev({ k: 'gain', p: p, r: o.r, n: c }); } }
  }
  function maxPay(p, c, cost) {
    var P = G.pl[p], pay = { steel: 0, ti: 0, heat: 0, mc: 0 }, left = cost;
    if ((c.tags || []).indexOf('space') >= 0 && P.ti) { var tv = tiVal(p); pay.ti = Math.min(P.ti, Math.floor(left / tv)); left -= pay.ti * tv; if (left > P.mc && P.ti > pay.ti) { pay.ti++; left = Math.max(0, left - tv); } }
    if ((c.tags || []).indexOf('building') >= 0 && P.steel && left > 0) { var sv = steelVal(p); pay.steel = Math.min(P.steel, Math.floor(left / sv)); left -= pay.steel * sv; if (left > P.mc && P.steel > pay.steel) { pay.steel++; left = Math.max(0, left - sv); } }
    payers(p, c).forEach(function (x) { if (left <= 0) return; var k = Math.min(x.have, Math.floor(left / x.n)); left -= k * x.n; if (left > P.mc && x.have > k) { k++; left = Math.max(0, left - x.n); } if (k) pay['on:' + x.id] = k; });
    if (left > P.mc && heatAsMc(p)) { pay.heat = Math.min(P.heat, left - P.mc); left -= pay.heat; }
    pay.mc = left;
    return pay;
  }
  // things lying on my cards that may pay for this card: {id, n: worth of each, have}
  function payers(p, c) { return effects(p).filter(function (x) { return x.e.e === 'pays' && (c.tags || []).some(function (t) { return [].concat(x.e.tag).indexOf(t) >= 0; }) && G.pl[p].res[x.src] > 0; }).map(function (x) { return { id: x.src, n: x.e.n, have: G.pl[p].res[x.src] }; }).concat(G.pl[p].plant && (c.tags || []).indexOf('building') >= 0 && has(p, 'plantPay') ? [{ id: 'plant', n: 3, have: G.pl[p].plant }] : []); }
  function canAffordCard(p, id) { var c = CARDS[id], P = G.pl[p], pay = maxPay(p, c, cardCost(p, id)); return pay.mc + toll(c.play) <= P.mc && pay.heat + heatNeed(c) <= heatLike(p); }
  function heatNeed(c) { return (c.play || []).reduce(function (n, o) { return n + (o.op === 'lose' && o.r === 'heat' ? o.n : 0); }, 0); }   // heat the card itself wants after it was paid
  function inHand(p) { var P = G.pl[p]; return P.tuck ? P.hand.concat(Object.keys(P.tuck)) : P.hand; }   // my hand, and cards that wait under another card
  function playable(p, id) {
    var c = CARDS[id]; if (!c) return false;
    return reqOk(p, c.req) && canAffordCard(p, id) && opsPossible(p, c.play, id);
  }

  // ---------- tiles ----------
  function sp(id) { return MAP.spaces[id] || MAP.OFFMAP[id]; }
  function adjOwn(p, s) { return sp(s).adj.some(function (a) { return G.tiles[a] && G.tiles[a].o === p; }); }
  function legalSpaces(p, t, where) {
    where = where || 'default';
    var m = where.split(':');
    var camp = G.camp || {};
    if (t === 'claim') return MAP.order.filter(function (s) { return !sp(s).ocean && !sp(s).reserved && !G.tiles[s] && G.claims[s] === undefined && camp[s] === undefined && (where !== 'near' || sp(s).adj.some(function (a) { return G.tiles[a] && G.tiles[a].o === p || G.claims[a] === p; })); });
    if (m[0] === 'offmap') return G.tiles[m[1]] ? [] : [m[1]];
    if ((m[0] === 'reserved' || where === 'noctis') && MAP.order.some(function (s) { return sp(s).reserved; })) { var r = MAP.order.filter(function (s) { return sp(s).reserved && !G.tiles[s]; }); return r; }
    var out = [], fire = /^volcanic/.test(where) && MAP.order.some(function (s) { return sp(s).volcanic; });   // a map without volcanoes or without the kept site: those cards may build on any land
    MAP.order.forEach(function (s) {
      var S = sp(s); if (G.tiles[s] || camp[s] !== undefined || S.reserved || cash(p) < siteCost(p, s) || G.claims[s] !== undefined && G.claims[s] !== p) return;
      if (t === 'ocean') { if (S.ocean === (where === 'land')) return; out.push(s); return; }
      if (where === 'ocean') { if (!S.ocean) return; } else if (S.ocean) return;
      if (fire && !S.volcanic) return;
      if (where === 'isolated' && S.adj.some(function (a) { return G.tiles[a]; })) return;
      var by = function (t) { return S.adj.filter(function (a) { return G.tiles[a] && G.tiles[a].t === t; }).length; };
      if (where === 'volcanicAny' ? false : where === 'twoCities' ? by('city') < 2 : t === 'city' && by('city')) return;
      if (where === 'noCity' && by('city') || where === 'nextToSea' && !by('ocean')) return;
      if (/^bonus/.test(where) && !metal(s).length || where === 'bonusOwn' && !adjOwn(p, s) || where === 'nextToCity' && !by('city') || where === 'nextToGreen' && !by('greenery')) return;
      out.push(s);
    });
    if (t === 'greenery' && where === 'default') { var near = out.filter(function (s) { return adjOwn(p, s); }); if (near.length) return near; }
    return out;
  }
  // three spaces ask for credits: 6 for a sea at the pole, 4 for a warmer step, 5 for an outpost (nothing when it is no use any more)
  function siteCost(p, s) { if (isBot(p)) return 0; var b = sp(s).bonus[0]; return b === 'pole' ? 6 : b === 'warm' ? G.temp < TEMP_MAX ? 4 : 0 : b === 'post' ? G.out && settleable(p).length ? 5 : 0 : 0; }
  function placeTile(p, t, s, src, d) {
    var S = sp(s), P = G.pl[p];
    G.tiles[s] = { t: t, o: t === 'ocean' ? -1 : p }; if (src) G.tiles[s].card = src; if (t === 'ocean' && !S.ocean) G.tiles[s].land = true; if (G.claims[s] === p) effects(p).forEach(function (x) { if (x.e.e === 'markPay') { P.mc += x.e.n; ev({ k: 'gain', p: p, r: 'mc', n: x.e.n }); } }); delete G.claims[s];
    if (d && d.gov) { G.oceans++; ev({ k: 'tile', p: -1, s: s, t: t, gains: [] }); log(-1, 'The government placed an ocean.'); watchTile(p, t, S); return; }   // no bonus and no rating, but whoever watches the seas is paid
    var gains = [], front = [], printed = S.bonus, toPay = siteCost(p, s); for (var ag = d && !/^(pole|warm|post)$/.test(S.bonus[0]) ? d.again || 0 : 0; ag > 0; ag--) printed = printed.concat(S.bonus);
    printed.forEach(function (b) { if (b === 'card') { P.hand = P.hand.concat(draw(1)); gains.push('card'); } else if (/^(pole|warm|post)$/.test(b)) { if (toPay) { spend(p, toPay); ev({ k: 'gain', p: p, r: 'mc', n: -toPay }); if (b !== 'pole') front.push({ p: p, op: b === 'warm' ? { op: 'temp', n: 1 } : { op: 'settle' }, src: 'site' }); } }
      else if (b === 'dele') { if (G.co) front.push({ p: p, op: { op: 'delegate', n: 1 }, src: 'site' }); } else if (b === 'any') front.push({ p: p, op: { op: 'anyres', n: 1 }, src: 'site' }); else { P[b]++; gains.push(b); } });
    var oc = S.adj.filter(function (a) { return G.tiles[a] && G.tiles[a].t === 'ocean'; }).length;
    var perSea = 2; effects(p).forEach(function (x) { if (x.e.e === 'seaBonus') perSea = x.e.n; });
    if (oc) { P.mc += perSea * oc; gains.push(oc * perSea + 'mc'); }
    if (rules('S') && !S.offmap) { P.steel++; gains.push('steel'); }
    if (rules('G') && t === 'greenery') { P.mc += 4; gains.push('4mc'); }
    ev({ k: 'tile', p: p, s: s, t: t, gains: gains });
    log(p, who(p) + ' placed ' + (t === 'special' ? 'a special tile' : t === 'ocean' ? 'an ocean' : 'a ' + t) + (S.name ? ' on ' + S.name : '') + (gains.length ? ' (+' + gains.join(', +') + ')' : '') + '.');
    if (S.bonus[0] === 'pole') front.push({ p: p, op: { op: 'ocean', n: 1 }, src: 'pole' });   // the pole: 6 credits, and a sea with its rating
    if (t === 'greenery' && !(G.solo && G.phase === 'final')) front.push({ p: p, op: { op: 'oxy', n: 1 }, src: 'tile' });   // alone, the last gardens come too late for the air
    if (t === 'ocean') { G.oceans++; if (P.seas !== undefined) P.seas++; rate(p, 1); }
    if (d && d.flood) { var by = []; S.adj.forEach(function (a) { var T = G.tiles[a]; if (T && T.o >= 0 && T.o !== p && by.indexOf(T.o) < 0) by.push(T.o); }); if (by.length) front.push({ p: p, op: { op: 'rres', r: 'mc', n: d.flood, who: by, may: true }, src: d.src }); }
    if (d && d.mine) metal(s).forEach(function (r) { front.push({ p: p, op: { op: 'prod', r: r, n: 1 }, src: src }); });
    if (metal(s).length) effects(p).forEach(function (x) { if (x.e.e === 'onBonus') x.e.do.forEach(function (o) { front.push({ p: p, op: o, src: x.src }); }); });
    if (MORE.placed) MORE.placed(p, s, front);
    watchTile(p, t, S, front);
  }

  function watchTile(p, t, S, first) {
    if (G.lone) { if (t === 'ocean') MORE.bot.wet(); if (t === 'city' && !isBot(p)) MORE.bot.city(); MORE.bot.borders(S.id); }
    var front = first || [];
    for (var q = 0; q < np(); q++) effects(q).forEach(function (x) {
      if (x.e.e === 'onTile' && x.e.t === t && (q === p && first || x.e.any) && !(x.e.planet && S.offmap)) x.e.do.forEach(function (o) { front.push({ p: q, op: o, src: x.src }); });
    });
    G.q = front.concat(G.q);
  }

  // ---------- globals ----------
  function rate(p, n) { var P = G.pl[p]; if (n > 0 && G.phase === 'action' && !P.skipped && has(p, 'skipTR')) { P.skipped = true; log(p, who(p) + ' skipped the first rating of this generation.'); if (!--n) return; } if (n > 0 && rules('K') && !isBot(p)) { var can = Math.min(n, Math.floor(cash(p) / 3)); if (can < n) log(p, who(p) + ' could not pay the Keepers for ' + (n - can) + ' rating.'); if (!can) return; n = can; spend(p, 3 * n); ev({ k: 'gain', p: p, r: 'mc', n: -3 * n }); } P.tr += n; if (n > 0) P.raised = true; ev({ k: 'tr', p: p, n: n }); if (n > 0) effects(p).forEach(function (x) { if (x.e.e === 'onTR') for (var i = 0; i < n; i++) queueOps(p, x.e.do, x.src); }); }
  function step(p) { if (rules('K') || has(p, 'skipTR') || has(p, 'onTR')) { var had = G.ev.length; rate(p, 1); G.ev = G.ev.filter(function (e, i) { return i < had || e.k !== 'tr'; }); } else { G.pl[p].tr++; G.pl[p].raised = true; } }   // a step's own event says +1 rating
  function raise(p, k, n) {
    var P = G.pl[p];
    for (var i = 0; i < n; i++) {
      if (k === 'temp') {
        if (G.temp >= TEMP_MAX) break;
        G.temp += 2; step(p); effects(p).forEach(function (x) { if (x.e.e === 'onWarm') queueOps(p, x.e.do, x.src); }); ev({ k: 'temp', p: p, v: G.temp }); log(p, who(p) + ' raised the temperature to ' + G.temp + '°C.');
        if (P.warm !== undefined) P.warm++;
        var gift = MAP.LIM.t[G.temp];
        if (gift === 'heat') { addProd(p, 'heat', 1); log(p, 'Bonus: +1 heat production.'); }
        if (gift === 'plant') { P.plant++; ev({ k: 'gain', p: p, r: 'plant', n: 1 }); log(p, 'Bonus: 1 plant.'); }
        if (gift === 'sea') G.q.unshift({ p: p, op: { op: 'ocean', n: 1 }, src: 'bonus' });
      } else if (k === 'oxy') {
        if (G.oxy >= OXY_MAX) break;
        G.oxy++; step(p); ev({ k: 'oxy', p: p, v: G.oxy }); log(p, who(p) + ' raised oxygen to ' + G.oxy + '%.');
        if (MAP.LIM.o[G.oxy] === 'card') { P.hand = P.hand.concat(draw(1)); ev({ k: 'draw', p: p, n: 1 }); log(p, 'Bonus: 1 card.'); }
        if (MAP.LIM.o[G.oxy] === 'temp') G.q.unshift({ p: p, op: { op: 'temp', n: 1 }, src: 'bonus' });
      }
    }
  }

  // a gain or loss of production; one company also gets the cubes at once
  function addProd(p, r, n) { var P = G.pl[p]; P.prod[r] = Math.max(r === 'mc' ? -5 : 0, P.prod[r] + n); if (n) ev({ k: 'prod', p: p, r: r, n: n }); if (n > 0 && !P.rose && p === G.turn && (G.phase === 'action' || G.phase === 'openers')) effects(p).forEach(function (x) { if (x.e.e === 'onAct') { P.rose = true; queueOps(p, x.e.do, x.src); } }); if (n > 0 && has(p, 'prodGain')) { P[r] += n; ev({ k: 'gain', p: p, r: r, n: n }); } }
  // steps of the sister planet (x3), 2 % each: a rating, and at two steps a gift (a card at 8 %, one rating more at 16 %; MAP.LIM.z). gov: for everybody, so nobody gets anything
  function raiseSister(p, n, gov) {
    for (var i = 0; i < n && G.sister < SIS_MAX; i++) {
      G.sister += G.sister < 30 ? 2 : 1; var gz = MAP.LIM.z[G.sister]; if (G.lone) MORE.bot.sisterStep(); ev({ k: 'sister', p: gov ? -1 : p, v: G.sister }); log(gov ? -1 : p, (gov ? 'The government' : who(p)) + ' raised Zohra to ' + G.sister + '%.');
      if (!gov) { rate(p, gz === 'tr' ? 2 : 1); if (gz === 'outpost') queueOps(p, [{ op: 'settle' }], 'bonus'); if (gz === 'card') { G.pl[p].hand = G.pl[p].hand.concat(draw(1)); ev({ k: 'draw', p: p, n: 1 }); } }
      for (var q = 0; q < np(); q++) effects(q).forEach(function (x) { if (x.e.e === 'onStep' && (!x.e.own || q === p && !gov)) queueOps(q, x.e.do, x.src); });
    }
  }
  // ---------- op queue ----------
  function items(p, ops, src, tgt) { return (ops || []).map(function (o) { var x = { p: p, op: o, src: src }; if (tgt) x.tgt = tgt; return x; }); }
  function queueOps(p, ops, src, tgt) { G.q = G.q.concat(items(p, ops, src, tgt)); }
  function give(p, id, n) { var P = G.pl[p]; P.res[id] = (P.res[id] || 0) + n; ev({ k: 'res', p: p, id: id, n: n }); effects(p).forEach(function (x) { if (x.e.e === 'onAdd' && x.e.kind === card(id).res) for (var a = 0; a < n; a++) queueOps(p, x.e.do, x.src); if (x.e.e === 'onGive' && x.src === id) for (var i = 0; i < n; i++) queueOps(p, x.e.do, id); }); }
  function run() {
    while (!G.pending && G.q.length) {
      var it = G.q.shift(), p = it.p, o = it.op, P = G.pl[p];
      switch (o.op) {
        case 'prod': addProd(p, o.r, o.n); break;
        case 'gain': P[o.r] += o.n; ev({ k: 'gain', p: p, r: o.r, n: o.n }); break;
        case 'lose': o = priced(p, o); if (o.r === 'mc') { if (o.pay) { var op1 = actPay(p, o); P[o.pay] -= op1[o.pay]; spend(p, op1.mc); } else spend(p, o.n); } else if (o.r === 'heat') payHeat(p, Math.min(o.n, heatLike(p))); else P[o.r] = Math.max(0, P[o.r] - o.n); break;
        case 'rprod': case 'rres': case 'steal': {
          if (G.solo) { log(p, 'The neutral company takes the loss.'); if (o.op === 'steal') { P[o.r] += o.n; ev({ k: 'gain', p: p, r: o.r, n: o.n }); } break; }
          var tg = targets(p, o);
          if (!tg.length) { log(p, 'Nobody had ' + RW[o.r] + ' to lose.'); break; }
          if (o.op === 'rprod' && tg.length === 1) { hit(p, tg[0], o); break; }   // a production loss must happen; taking cubes is up to me: all, some or none, from anybody
          if (o.op === 'rres' && !o.who && P[o.r] > 0 && (!o.tag || rawTags(p, o.tag))) tg = tg.concat([p]);
          G.pending = { p: p, h: 'target', d: { op: o.op, r: o.r, n: o.n, who: tg, may: o.op !== 'rprod', src: it.src } }; break;
        }
        case 'temp': raise(p, 'temp', o.n); break;
        case 'oxy': raise(p, 'oxy', o.n); break;
        case 'tr': rate(p, o.n); break;
        case 'trper': rate(p, o.n * perCount(p, o.per)); break;
        case 'ocean': {
          var left = o.n;
          for (var i = 0; i < left; i++) { if (G.oceans + (G.q.filter(function (x) { return x.op.op === 'oceanPlace'; }).length) >= OCEAN_MAX) break; G.q.unshift({ p: p, op: { op: 'oceanPlace', where: o.where, flood: o.flood, first: o.first }, src: it.src }); }
          break;
        }
        case 'oceanPlace': { if (G.oceans >= OCEAN_MAX) break; var ls = legalSpaces(p, 'ocean', o.where); if (!ls.length) break; G.pending = { p: o.first ? chooser() : p, h: 'place', d: { t: 'ocean', spaces: ls, src: it.src, flood: o.flood } }; if (o.first) G.pending.d.as = p; break; }
        case 'tile': { var l2 = legalSpaces(p, o.t, o.where); if (!l2.length) break; G.pending = { p: p, h: 'place', d: { t: o.t, spaces: l2, src: it.src, mine: !!o.mine, again: o.again || 0 } }; break; }
        case 'claim': { var l3 = legalSpaces(p, 'claim', o.near && 'near'); if (l3.length) G.pending = { p: p, h: 'place', d: { t: 'claim', spaces: l3, src: it.src } }; break; }
        case 'draw': { var dd = draw(o.n); P.hand = P.hand.concat(dd); ev({ k: 'draw', p: p, n: dd.length }); break; }
        case 'look': { var lk = draw(o.n); if (!lk.length) break; G.pending = { p: p, h: 'keep', d: { cards: lk, keep: Math.min(o.keep, lk.length), pay: o.pay ? buyPrice(p) : 0, src: it.src } }; break; }
        case 'reveal': { var rv = draw(1)[0]; if (!rv) break; G.discard.push(rv); var hitTag = (CARDS[rv].tags || []).indexOf(o.tag) >= 0; ev({ k: 'reveal', p: p, id: rv, ok: hitTag }); log(p, who(p) + ' turned over ' + CARDS[rv].name + (hitTag ? ': a find!' : ': nothing.')); if (hitTag) G.q = items(p, o.do, it.src).concat(G.q); break; }
        case 'sister': raiseSister(p, o.n); break;
        case 'anyres': G.q.unshift({ p: p, op: { op: 'choose', opts: RES.map(function (r) { return [{ op: 'gain', r: r, n: o.n }]; }) }, src: it.src }); break;
        case 'payany': G.q.unshift({ p: p, op: { op: 'choose', opts: RES.filter(function (r) { return P[r] > 0; }).map(function (r) { return [{ op: 'lose', r: r, n: 1 }]; }) }, src: it.src }); break;
        case 'board': { var bd = (G.openDeck || []).pop(); if (bd) G.pending = { p: p, h: 'board', d: { id: bd, src: it.src } }; break; }
        case 'allup': (G.out || []).forEach(function (t) { if (!t.shut) t.at = Math.min(6, t.at + o.n); }); break;
        case 'cashany': { var cy = P.res[it.src] || 0; if (cy) G.pending = { p: p, h: 'amount', d: { max: cy, what: 'cubes', r: card(it.src).res, src: it.src } }; break; }
        case 'floorprod': RES.forEach(function (r) { if (P.prod[r] < 1) addProd(p, r, 1 - P.prod[r]); }); break;
        case 'recess': others(p).forEach(function (q) { fewer(q, 'mc', 5); if (G.pl[q].prod.mc > -5) addProd(q, 'mc', -1); }); break;
        case 'govstep': { var gl = govList(); if (gl.length) G.pending = { p: p, h: 'gov', d: { opts: gl, src: it.src } }; break; }
        case 'sellhand': if (P.hand.length) G.pending = { p: p, h: 'sellhand', d: { each: o.n, src: it.src } }; break;
        case 'passnow': P.passed = true; log(p, who(p) + ' passed.'); break;
        case 'spread': { var sc = holders(p, { to: 'used' }, it.src).filter(function (id) { return (o.not || []).indexOf(id) < 0; }); if (sc.length <= o.n) sc.forEach(function (id) { give(p, id, 1); }); else G.pending = { p: p, h: 'pickres', d: { n: 1, cards: sc, kind: '', left: o.n - 1, not: o.not || [], src: it.src } }; break; }
        case 'survey': { var sv = draw(o.n), own = sv.filter(function (id) { return (CARDS[id].tags || []).indexOf('Zohra') >= 0; }), rest = sv.filter(function (id) { return own.indexOf(id) < 0; }); P.hand = P.hand.concat(own); if (own.length) { ev({ k: 'draw', p: p, n: own.length }); log(p, who(p) + ' took ' + own.map(function (id) { return CARDS[id].name; }).join(' and ') + '.'); } if (rest.length) G.pending = { p: p, h: 'keep', d: { cards: rest, keep: rest.length, any: true, pay: buyPrice(p), src: it.src } }; break; }
        case 'delegate': { if (o.per) { o = { n: perCount(p, o.per) }; if (!o.n) break; } if (!G.co || !P.del) break; var pk = Object.keys(MAP.PARTY); G.pending = { p: p, h: 'party', d: { list: pk, n: o.n, same: !!o.same, src: it.src } }; break; }
        case 'oust': case 'swapdel': { var pd0 = plainDels(o.op === 'oust' ? undefined : -1); if (pd0.length) G.pending = { p: p, h: 'deleg', d: { list: pd0, swap: o.op === 'swapdel', src: it.src } }; break; }
        case 'chair': if (P.del) { P.del--; chairman(p); } break;
        case 'fine': fewer(p, o.r || 'mc', o.n); break;
        case 'govsea': if (G.oceans < OCEAN_MAX) G.pending = { p: p, h: 'place', d: { t: 'ocean', spaces: legalSpaces(p, 'ocean'), src: 'gov', gov: true } }; break;
        case 'dry': { var wet = Object.keys(G.tiles).filter(function (s) { return G.tiles[s].t === 'ocean'; }); if (wet.length) G.pending = { p: p, h: 'dry', d: { spaces: wet, src: it.src } }; break; }
        case 'sellprod': G.q.unshift({ p: p, op: { op: 'choose', opts: RES.filter(function (r) { return P.prod[r] > (r === 'mc' ? -5 : 0); }).map(function (r) { return [{ op: 'prod', r: r, n: -1 }, { op: 'gain', r: r, n: o.n }]; }) }, src: it.src }); break;
        case 'settle': { var st = settleable(p, o.any); if (st.length) G.pending = { p: p, h: 'settle', d: { list: st, src: it.src } }; else log(p, 'No outpost had room.'); break; }
        case 'fleet': P.ships = (P.ships || 0) + 1; ev({ k: 'fleet', p: p }); break;
        case 'bonuses': G.q = (G.out || []).reduce(function (l, t) { t.own.forEach(function (o) { if (o === p) l = l.concat(items(p, MAP.OUT[t.k].bonus, 'out:' + t.k)); }); return l; }, []).concat(G.q); break;
        case 'newtile': if ((G.outLeft || []).length) G.pending = { p: p, h: 'newtile', d: { list: G.outLeft.slice(), src: it.src } }; break;
        case 'freetrade': { var ft = tradeable(p); if (ft.length) G.pending = { p: p, h: 'freetrade', d: { list: ft, src: it.src } }; break; }
        case 'markers': { var mk = (G.out || []).filter(function (t) { return !t.shut && (o.up === undefined ? t.at < 6 : t.k !== o.up && t.at > t.own.length); }).map(function (t) { return t.k; }); if (mk.length) G.pending = { p: p, h: 'marker', d: { list: mk, dir: o.up === undefined ? 1 : -1, src: it.src } }; else if (o.up === undefined) G.q.unshift({ p: p, op: { op: 'markers', up: '' }, src: it.src }); break; }
        case 'drawper': { var dp = Math.floor(perCount(p, o.per) / (o.div || 1)) * o.n; if (dp) G.q.unshift({ p: p, op: { op: 'draw', n: dp }, src: it.src }); break; }
        case 'addper': { var ap = perCount(p, o.per) * o.n; if (ap) G.q.unshift({ p: p, op: { op: 'addres', n: ap, to: 'any', kind: o.kind, tag: o.tag }, src: it.src }); break; }
        case 'drop': if (P.hand.length) G.pending = { p: p, h: 'hand', d: { src: it.src, must: true, left: o.n } }; break;
        case 'rdraw': others(p).forEach(function (q) { if (isBot(q)) { more(q, 'mc', 1); return; } var rd = draw(o.n); G.pl[q].hand = G.pl[q].hand.concat(rd); ev({ k: 'draw', p: q, n: rd.length }); }); break;
        case 'spend': { if (o.split && o.n > 1) { for (var si = 0; si < o.n; si++) G.q.unshift({ p: p, op: { op: 'spend', n: 1, kind: o.kind }, src: it.src }); break; } var sf = holding(p, o.kind).filter(function (id) { return P.res[id] >= (o.min || 1); }); if (sf.length === 1) { P.res[sf[0]] = Math.max(0, P.res[sf[0]] - o.n); ev({ k: 'res', p: p, id: sf[0], n: -o.n }); } else if (sf.length) G.pending = { p: p, h: 'spend', d: { cards: sf, n: o.n, kind: o.kind, src: it.src } }; break; }
        case 'cashres': { var cr = P.res[it.src] || 0; if (cr) G.pending = { p: p, h: 'amount', d: { max: cr, what: 'card', r: card(it.src).res, to: o.r, each: o.n, src: it.src } }; break; }
        case 'again': { var ua = usedActs(p, it.src); if (ua.length) G.pending = { p: p, h: 'again', d: { list: ua, src: it.src } }; break; }
        case 'find': { var got = [], miss = [], fits = function (c) { return o.icon ? JSON.stringify(c).indexOf(o.icon) >= 0 : o.tag ? (c.tags || []).indexOf(o.tag) >= 0 : !(c.tags || []).length && c.type !== 'event'; }, lim = G.deck.length + G.discard.length; while (got.length < o.n && lim-- > 0) { var one = draw(1)[0]; if (!one) break; (fits(CARDS[one]) ? got : miss).push(one); } P.hand = P.hand.concat(got); G.discard = G.discard.concat(miss); ev({ k: 'draw', p: p, n: got.length }); log(p, who(p) + ' found ' + got.length + ' ' + (o.tag || (/^"/.test(o.icon) ? 'fitting' : o.icon) || 'plain') + ' cards.'); break; }
        case 'lowprod': { var lo = Math.min.apply(null, RES.map(function (r) { return P.prod[r]; })); G.q.unshift({ p: p, op: { op: 'choose', opts: RES.filter(function (r) { return P.prod[r] === lo; }).map(function (r) { return [{ op: 'prod', r: r, n: o.n }]; }) }, src: it.src }); break; }
        case 'openers': { var od = (G.openDeck || []).splice(-o.n); if (od.length) G.pending = { p: p, h: 'opener', d: { cards: od, src: it.src } }; break; }
        case 'freeprize': { var fp = G.solo || G.awards.length >= 3 ? [] : MAP.AWARDS.filter(function (a) { return G.awards.indexOf(a.k) < 0; }).map(function (a) { return a.k; }); if (fp.length) G.pending = { p: p, h: 'prize', d: { list: fp, src: it.src } }; break; }
        case 'playhand': { P.next = o.disc ? { disc: o.disc } : { slack: o.slack }; var ph = P.hand.filter(function (id) { return playable(p, id); }); if (ph.length) G.pending = { p: p, h: 'playhand', d: { cards: ph, src: it.src } }; else { P.next = null; log(p, who(p) + ' had no card to play now.'); } break; }
        case 'cycle': if (P.hand.length) G.pending = { p: p, h: 'hand', d: { src: it.src } }; break;
        case 'addres': {
          if (o.per) { var an = perCount(p, o.per); if (an) give(p, it.src, an); break; }
          var cand = holders(p, o, it.src, it.tgt); if (!cand.length) break;
          if (cand.length === 1) { give(p, cand[0], o.n); break; }
          G.pending = { p: p, h: 'pickres', d: { n: o.n, cards: cand, kind: o.kind || '' } }; break;
        }
        case 'rcard': case 'take': {
          if (G.solo) { log(p, 'The neutral company takes the loss.'); if (o.op === 'take') give(p, it.src, o.n); break; }
          var lt = lootable(p, o, it.src); if (!lt.length) break;
          var rd = { op: o.op, kind: o.kind, n: o.n, list: lt, src: it.src, may: o.op === 'rcard' };
          if (lt.length === 1 && !rd.may) loot(p, lt[0], rd); else G.pending = { p: p, h: 'rescard', d: rd };
          break;
        }
        case 'copyprod': { var cp = copyable(p, it.src, o.not); if (o.free) { if (cp.length) G.pending = { p: p, h: 'copy', d: { cards: cp, src: it.src, twice: o.twice, may: true } }; break; } if (cp.length === 1) { G.q = items(p, prodOps(p, cp[0]), cp[0]).concat(G.q); log(p, who(p) + ' repeated ' + card(cp[0]).name + '.'); } else if (cp.length) G.pending = { p: p, h: 'copy', d: { cards: cp, src: it.src } }; break; }
        case 'swap': { var mx = o.what === 'prod' ? P.prod[o.r] : P[o.r]; if (mx === 1) swap(p, o, 1); else if (mx > 1) G.pending = { p: p, h: 'amount', d: { max: mx, what: o.what, r: o.r, to: o.to, src: it.src } }; break; }
        case 'iftags': G.q = items(p, tagCount(p, o.tag) >= o.n ? o.then : o.other, it.src).concat(G.q); break;
        case 'next': P.next = o.disc ? { disc: o.disc } : { slack: o.slack }; break;
        case 'gainper': { var g = Math.floor((o.per === 'here' ? Math.min(o.max || 999, (P.res[it.src] || 0) + (o.plus || 0)) : perCount(p, o.per)) / (o.div || 1)) * o.n; P[o.r] += g; if (g) ev({ k: 'gain', p: p, r: o.r, n: g }); break; }
        case 'prodper': { var g2 = Math.floor(perCount(p, o.per) / (o.div || 1)) * o.n; if (g2) addProd(p, o.r, g2); break; }
        case 'choose': {
          var okOpts = o.opts.map(function (l, i) { return opsPossible(p, l, it.src, it.tgt) && l.every(function (x) { return useful(p, x, it.src, it.tgt); }) ? i : -1; }).filter(function (i) { return i >= 0; });
          if (!okOpts.length) break;
          if (okOpts.length === 1) { G.q = items(p, o.opts[okOpts[0]], it.src, it.tgt).concat(G.q); break; }
          G.pending = { p: p, h: 'choose', d: { opts: o.opts, ok: okOpts, src: it.src, tgt: it.tgt } }; break;
        }
        default: if (MORE.op && MORE.op[o.op]) MORE.op[o.op](p, o, it, P); break;
        case 'useres': P.res[it.src] = Math.max(0, (P.res[it.src] || 0) - o.n); break;
      }
    }
  }

  function loot(p, x, d) { if (MORE.hurt) MORE.hurt(p, x.p, d); if (isBot(x.p)) { var had = MORE.bot.hit(p, { op: d.op, n: d.n }); if (d.op === 'take' && had) give(p, d.src, had); return; } var P = G.pl[x.p], n = Math.min(d.n, P.res[x.id]); P.res[x.id] -= n; ev({ k: 'loot', p: x.p, id: x.id, n: n, by: p }); log(p, who(x.p) + ' lost ' + n + ' ' + d.kind + (n === 1 ? '' : 's') + ' from ' + card(x.id).name + '.'); if (d.op === 'take') give(p, d.src, n); }
  function swap(p, d, n) {
    if (MORE.swap && MORE.swap[d.what]) { MORE.swap[d.what](p, d, n); return; }
    if (d.what === 'cubes') { G.pl[p].res[d.src] -= n; ev({ k: 'res', p: p, id: d.src, n: -n }); G.q.unshift({ p: p, op: { op: 'anyres', n: n }, src: d.src }); return; }
    if (d.what === 'heat') { heatBy(p, d.need, n, { src: d.src, e: { n: 2 } }); return; }
    if (d.what === 'card') { G.pl[p].res[d.src] -= n; G.pl[p][d.to] += n * d.each; ev({ k: 'gain', p: p, r: d.to, n: n * d.each }); return; }
    var P = G.pl[p], a = d.what === 'prod' ? P.prod : P, k = d.what === 'prod' ? 'prod' : 'gain'; a[d.r] -= n; ev({ k: k, p: p, r: d.r, n: -n }); if (k === 'prod') { addProd(p, d.to, n); return; }
    a[d.to] += n; ev({ k: k, p: p, r: d.to, n: n });
  }
  function subsets(a, k) { if (!k) return [[]]; var out = []; a.forEach(function (x, i) { subsets(a.slice(i + 1), k - 1).forEach(function (r) { out.push([x].concat(r)); }); }); return out; }
  // cards or projects of a high printed price, any project: what lasting effects say to it
  function onProject(p, k) { effects(p).forEach(function (x) { if (x.e.e === 'onStd' || x.e.e === 'onPay' && !x.e.cards && STD[k] >= x.e.min) queueOps(p, x.e.do, x.src); }); }

  // ---------- turn flow ----------
  function sideToAct() {
    if (!G || G.over) return -1;
    if (G.pending) return G.pending.p;
    if (G.phase === 'setup') return first(function (P) { return P.offer; });
    if (G.phase === 'draft') { var least = Math.min.apply(null, G.draft.picked.map(function (x) { return x.length; })); return first(function (P, i) { return G.draft.picked[i].length === least; }); }
    if (G.phase === 'research') return first(function (P) { return !P.bought; });
    if (G.phase === 'action' || G.phase === 'final' || G.phase === 'openers') return G.turn;
    return -1;
  }
  function first(f) { for (var i = 0; i < np(); i++) if (f(G.pl[i], i)) return i; return -1; }
  function nextTurn(p) {
    G.acts = 0;
    if (all(function (P) { return P.passed; })) { production(); return; }
    do { p = next(p); } while (G.pl[p].passed);
    G.turn = p;
  }
  function gens() { return G.gens || 14; }   // solo: 14 generations, 12 with openers
  function alive() { return tracksFull() && (!G.solo || !G.x.x3 || G.sister >= SIS_MAX); }   // alone the sister planet must be full too; with rivals it never ends the game
  function tracksFull() { return G.temp >= TEMP_MAX && G.oxy >= OXY_MAX && G.oceans >= OCEAN_MAX; }
  function production() {
    G.phase = 'production';
    for (var p = 0; p < np(); p++) {
      var P = G.pl[p];
      if (isBot(p)) { P.raised = false; P.passed = false; P.hurt = []; continue; }
      if (P.energy && has(p, 'keepWatt')) P.watt = P.energy;
      P.heat += P.energy; P.energy = 0;
      P.mc += P.prod.mc + P.tr; P.steel += P.prod.steel; P.ti += P.prod.ti; P.plant += P.prod.plant; P.energy += P.prod.energy; P.heat += P.prod.heat;
      if (!P.raised) effects(p).forEach(function (x) { if (x.e.e === 'calm') { give(p, x.src, 1); more(p, 'mc', x.e.n); } });
      P.skipped = false; P.used = {}; P.passed = false; P.raised = false; P.next = null; if (P.hurt) P.hurt = []; if (P.eaten) P.eaten = false;
    }
    ev({ k: 'production' });
    log(-1, 'Production: everyone gets income.');
    if (G.solo ? G.gen >= gens() : alive()) { G.phase = 'final'; G.turn = G.first; G.finalDone = G.pl.map(function () { return false; }); log(-1, alive() ? 'Ochre is alive! Last chance to plant greenery.' : 'Time is up. Last chance to plant greenery.'); return; }
    solar();
  }
  // the solar phase of the extra boxes: with x3 the first player raises one track for the government, nobody is paid for it
  function solar() { G.solar = 0; G.phase = 'solar'; if (MORE.dusk) MORE.dusk(); run(); solarNext(); }
  // 1 government (x3), 2 ships and markers (x5), 3 rating loss and event, 4 new government (x6), then the next generation. A step that asks something waits here
  function solarNext() {
    while (!G.pending) {
      G.solar++; G.phase = 'solar';
      if (G.solar === 1) governStep();
      else if (G.solar === 2) (G.out || []).forEach(function (t) { t.ship = -1; if (!t.shut) t.at = Math.min(6, t.at + 1); });
      else if (G.solar === 3 && G.co) { ev({ k: 'council' }); G.news = { gen: G.gen, event: G.co.now, was: G.pl.map(function (P) { return pocket(P); }) }; G.pl.forEach(function (P, p) { if (!isBot(p)) lower(p, 1); }); if (G.co.now) { log(-1, 'Event: ' + EVENTS[G.co.now].name + '.'); resolveEvent(G.co.now); } }
      else if (G.solar === 4 && G.co) { newGovernment(); G.news.rule = G.co.rule; G.news.chair = G.co.chair; }
      else if (G.solar > 4) { if (G.news) G.news.now = G.pl.map(function (P) { return pocket(P); }); delete G.solar; nextGen(); return; }
      run();
    }
  }
  function pocket(P) { return { tr: P.tr, mc: P.mc, steel: P.steel, ti: P.ti, plant: P.plant, energy: P.energy, heat: P.heat, cards: P.hand.length }; }
  function governStep() {
    if (G.x.x3 && G.x.x3 !== 'nogov' && !G.lone) {
      var go = govList();
      if (go.length) { G.phase = 'solar'; G.pending = { p: G.first, h: 'gov', d: { opts: go } }; }
    }
  }
  function govList() { return [G.temp < TEMP_MAX && 'temp', G.oxy < OXY_MAX && 'oxy', G.oceans < OCEAN_MAX && 'ocean', G.x.x3 && G.sister < SIS_MAX && 'sister'].filter(Boolean); }
  function govern(p, k) {
    if (k === 'sister') raiseSister(p, 1, true);
    if (k === 'temp') { G.temp += 2; ev({ k: 'temp', p: -1, v: G.temp }); log(-1, 'The government raised the temperature to ' + G.temp + '°C.'); }
    if (k === 'oxy') { G.oxy++; ev({ k: 'oxy', p: -1, v: G.oxy }); log(-1, 'The government raised oxygen to ' + G.oxy + '%.'); }
    if (k === 'ocean') G.pending = { p: p, h: 'place', d: { t: 'ocean', spaces: legalSpaces(p, 'ocean'), src: 'gov', gov: true } };
  }
  function nextGen() {
    G.gen++; G.first = next(G.first);
    log(-1, 'Generation ' + G.gen + ' begins.');
    if (G.lone && G.gen >= MORE.bot.limit()) { G.late = true; finish(); return; }
    if (G.gen > 40) { finish(); return; }
    startResearch();
  }
  function startResearch() {
    if (G.opts.draft && !G.solo) {
      G.phase = 'draft'; G.draft = { hands: G.pl.map(function () { return draw(4); }), picked: G.pl.map(function () { return []; }) };
    } else {
      G.phase = 'research';
      for (var p = 0; p < np(); p++) if (isBot(p)) { MORE.bot.research(); G.pl[p].bought = true; } else { G.pl[p].research = draw(4); G.pl[p].bought = false; }
    }
  }
  // everybody has a company: with openers each player in turn plays both, then the first actions begin
  function afterSetup() { if (G.lone && !G.lone.on) { G.lone.on = true; MORE.bot.found(); run(); } if (G.pl.some(function (P) { return (P.openers || []).length; })) { G.phase = 'openers'; G.turn = G.first; G.acts = 0; } else startActions(); }
  function startActions() { G.phase = 'action'; G.turn = G.first; G.acts = 0; }
  function finish() {
    G.over = true; G.phase = 'over';
    var s = G.pl.map(function (P, i) { return score(i); });
    G.final = s;
    if (G.solo) { G.won = G.opts.goal63 ? G.pl[0].tr >= 63 : alive(); G.winners = G.won ? [0] : []; G.winner = G.won ? 0 : -1; log(-1, G.won ? (G.opts.goal63 ? 'A rating of 63 in time: ' : 'You made Ochre live in time: ') + s[0].total + ' points.' : G.opts.goal63 ? 'The rating stayed under 63.' : 'The planet was not ready in time.'); return; }
    if (G.lone) { G.winner = !G.late && s[0].total > s[1].total ? 0 : 1; G.winners = [G.winner]; log(-1, 'Game over. ' + (G.winner ? 'The lone rival' : 'You') + ' won.'); return; }   // it needs no more than a tie
    var key = function (i) { return s[i].total * 10000 + G.pl[i].mc; }, best = Math.max.apply(null, s.map(function (x, i) { return key(i); }));
    G.winners = []; s.forEach(function (x, i) { if (key(i) === best) G.winners.push(i); }); G.winner = G.winners[0];   // points, then credits; a full tie is shared
    log(-1, 'Game over. ' + G.winners.map(who).join(' and ') + ' won with ' + s[G.winner].total + ' points.');
  }

  // ---------- scoring ----------
  function goalMetric(p, m, strict) {
    var P = G.pl[p];
    if (m === 'tr') return P.tr;
    if (m === 'cities') return cities(p);
    if (m === 'greens') return greeneries(p);
    if (m === 'buildTags') return tagCount(p, 'building', strict);
    if (m === 'hand') return P.hand.length;
    if (m === 'tiles') { var n = 0; for (var s in G.tiles) if (G.tiles[s].o === p) n++; return n; }
    if (m === 'mcProd') return P.prod.mc;
    if (m === 'sciTags') return tagCount(p, 'science', strict);
    if (m === 'heat') return P.heat;
    if (m === 'stStock') return P.steel + P.ti;
    var laid = function (f) { return P.played.filter(function (id) { var c = CARDS[id]; return c.type !== 'opener' && f(c); }).length; }, land = function (f) { var n = 0; for (var s in G.tiles) if (G.tiles[s].o === p && !sp(s).offmap && f(sp(s))) n++; return n; }, pr = RES.map(function (r) { return P.prod[r]; });
    switch (m) {
      case 'tagKinds': return TAGS.filter(function (t) { return t !== 'wild' && rawTags(p, t); }).length + (strict ? 0 : rawTags(p, 'wild'));
      case 'reqCards': return laid(function (c) { return c.type !== 'event' && c.req; });
      case 'southRows': return land(function (S) { return S.row >= 7; });
      case 'southTiles': return land(function (S) { return S.row > 4; });
      case 'seaTiles': return land(function (S) { return S.adj.some(function (a) { return G.tiles[a] && G.tiles[a].t === 'ocean'; }); });
      case 'energyProd': return P.prod.energy;
      case 'jovTags': return tagCount(p, 'jovian', strict);
      case 'spaceTags': return tagCount(p, 'space', strict);
      case 'bioTags': return rawTags(p, 'plant') + rawTags(p, 'microbe') + rawTags(p, 'animal') + (strict ? 0 : rawTags(p, 'wild'));
      case 'autoCards': return laid(function (c) { return c.type === 'auto'; });
      case 'laidCards': return laid(function (c) { return c.type !== 'event'; });
      case 'eventCards': return laid(function (c) { return c.type === 'event'; });
      case 'dearCards': return laid(function (c) { return c.type !== 'event' && c.cost >= 20; });
      case 'cardRes': return Object.keys(P.res).reduce(function (n, id) { return n + P.res[id]; }, 0);
      case 'steelEnergy': return P.steel + P.energy;
      case 'allProd': return pr.filter(function (n) { return n > (G.opts.basic ? 1 : 0); }).length;   // in the simple start everybody already makes 1
      case 'floaters': return floaters(p);
      case 'zohraTags': return tagCount(p, 'Zohra', strict);
      case 'topProd': return Math.max.apply(null, pr);
      case 'lifeRes': return Object.keys(P.res).reduce(function (n, id) { return n + (/^(microbe|animal)$/.test(card(id).res) ? P.res[id] : 0); }, 0);
      case 'vpCards': return laid(function (c) { return c.type !== 'event' && c.vp && !(c.vp < 0); });   // printed points, 0 or more; played events are out of sight
      case 'fireTiles': return land(function (S) { return S.volcanic || S.adj.some(function (a) { return sp(a).volcanic; }); });
      case 'cardKinds': return cardKinds(p).length;
      case 'resKinds': return cardKinds(p).length + RES.filter(function (r) { return P[r] > 0; }).length;
      case 'mySeas': return P.seas || 0; case 'mySteps': return P.warm || 0;
      case 'warmProd': return P.prod.energy + P.prod.heat; case 'metalProd': return P.prod.steel + P.prod.ti; case 'forgeProd': return P.prod.steel + P.prod.heat; case 'plantProd': return P.prod.plant;
      case 'sumProd': return pr.reduce(function (a, b) { return a + b; }, 0); case 'goodsProd': return pr.reduce(function (a, b) { return a + b; }, 0) - P.prod.mc;
      case 'earthTags': return tagCount(p, 'earth', strict); case 'plantTags': return tagCount(p, 'plant', strict); case 'cityTags': return tagCount(p, 'city', strict); case 'powerTags': return tagCount(p, 'power', strict);
      case 'farTags': return rawTags(p, 'jovian') + rawTags(p, 'earth') + (strict ? 0 : rawTags(p, 'wild')); case 'starTags': return rawTags(p, 'science') + rawTags(p, 'space') + (strict ? 0 : rawTags(p, 'wild'));
      case 'worldTags': return Math.min(6, ['earth', 'Zohra', 'jovian'].reduce(function (n, t) { return n + Math.min(2, rawTags(p, t)); }, strict ? 0 : rawTags(p, 'wild')));
      case 'floorRes': return Math.min.apply(null, RES.map(function (r) { return r === 'mc' ? Math.max(0, P.mc - goalCost(p, 'mile')) : P[r]; }));
      case 'tileKinds': { var tk = {}; for (var ts in G.tiles) if (G.tiles[ts].o === p) tk[G.tiles[ts].t] = 1; return Object.keys(tk).length; }
      case 'oddTiles': return land(function (S) { return G.tiles[S.id].t === 'special'; });
      case 'byOdd': return land(function (S) { return S.adj.some(function (a) { return G.tiles[a] && G.tiles[a].t === 'special'; }); });
      case 'dryTiles': return land(function (S) { return !S.adj.some(function (a) { return G.tiles[a] && G.tiles[a].t === 'ocean'; }); });
      case 'edgeTiles': return land(function (S) { return S.adj.length < 6; });
      case 'bigGroup': { var seen = {}, best = 0; MAP.order.forEach(function (s0) { if (seen[s0] || !G.tiles[s0] || G.tiles[s0].o !== p) return; var todo = [s0], n = 0; seen[s0] = 1; while (todo.length) { n++; sp(todo.pop()).adj.forEach(function (a) { if (!seen[a] && G.tiles[a] && G.tiles[a].o === p) { seen[a] = 1; todo.push(a); } }); } best = Math.max(best, n); }); return best; }
      case 'delsOut': return G.co ? 7 - P.del : 0; case 'voice': return leads(p) + influence(p);
      case 'outposts': return outposts(p); case 'homes': return outposts(p) + cities(p);
      case 'plainCards': return mineAll(p).filter(function (id) { return card(id).type !== 'event' && !(card(id).tags || []).length; }).length;
      case 'cheapCards': return laid(function (c) { return c.type !== 'event' && c.cost <= 10; });
      case 'allCards': return laid(function () { return true; });
      case 'free': return 1;
    }
    return 0;
  }
  function cardKinds(p) { var R = G.pl[p].res, l = []; for (var id in R) if (R[id] > 0 && l.indexOf(card(id).res) < 0) l.push(card(id).res); return l; }   // kinds of things lying on my cards
  function awardMetric(p, m) { if (isBot(p)) { var v = MORE.bot.metric(m, 'prize'); return (v === null ? goalMetric(p, m, true) : v) + MORE.bot.edge(); } return goalMetric(p, m, true); }
  function mileMetric(p, m) { var v = isBot(p) ? MORE.bot.metric(m) : null; if (v !== null) return v; return goalMetric(p, m); }
  function goalName(list, k) { var x = list.filter(function (a) { return a.k === k; })[0]; return x ? x.name : k; }
  function cardVP(p, id) {
    var c = card(id), P = G.pl[p]; if (!c || !c.vp) return 0;
    if (typeof c.vp === 'number') return c.vp;
    var v = c.vp, every = v.every || 1, n = v.n || 1, base = 0;
    if (v.per === 'res') base = P.res[id] || 0;
    else if (v.per === 'found') base = P.res[id] ? 1 : 0;
    else if (v.per === 'tag') base = tagCount(p, v.tag, true);
    else if (v.per === 'adjOcean' || v.per === 'cityAdj') {
      var at = null; for (var s in G.tiles) if (G.tiles[s].card === id) at = s;
      if (!at) return 0;
      base = sp(at).adj.filter(function (a) { return G.tiles[a] && G.tiles[a].t === (v.per === 'adjOcean' ? 'ocean' : 'city'); }).length;
    } else if (v.per === 'spires') { for (var sq in G.tiles) if (G.tiles[sq].spire) base++; } else if (v.per === 'citiesAll') base = cities(p, true);
    else if (v.per === 'outpostsAll') base = outposts(-1);
    return Math.floor(base / every) * n;
  }
  // first place 5, second place 2 (only with three or more players); ties are paid in full, a shared first place leaves no second
  function awardVP(p, k) {
    var A = MAP.AWARDS.filter(function (a) { return a.k === k; })[0], v = G.pl.map(function (P, i) { return awardMetric(i, A.m); });
    var up = v.filter(function (x) { return x > v[p]; });
    return !up.length ? 5 : np() > 2 && up.length === 1 ? 2 : 0;
  }
  function score(p) {
    var P = G.pl[p], s = { tr: P.tr, mile: 0, award: 0, green: 0, city: 0, cards: 0, total: 0 };
    if (G.co) s.council = leads(p) + (G.co.chair === p ? 1 : 0);
    for (var k in G.milestones) if (G.milestones[k] === p) s.mile += 5;
    G.awards.forEach(function (k) {
      s.award += awardVP(p, k);
    });
    for (var t in G.tiles) {
      var T = G.tiles[t]; if (T.o !== p) continue;
      if (T.t === 'greenery') s.green++;
      if (T.t === 'city') s.city += sp(t).adj.filter(function (a) { return G.tiles[a] && G.tiles[a].t === 'greenery'; }).length;
    }
    var ids = P.played.concat(corpsOf(p));
    if (isBot(p)) MORE.bot.points(s); else ids.forEach(function (id) { s.cards += cardVP(p, id); });
    if (MORE.score) MORE.score(p, s);
    s.total = s.tr + s.mile + s.award + s.green + s.city + s.cards + (s.council || 0);
    return s;
  }

  // ---------- moves ----------
  function validMoves() {
    var p = sideToAct(), out = []; if (p < 0) return out;
    var P = G.pl[p];
    if (G.pending) {
      var d = G.pending.d;
      if (G.pending.h === 'place') d.spaces.forEach(function (s) { out.push({ t: 'place', s: s }); });
      else if (G.pending.h === 'choose') d.ok.forEach(function (i) { out.push({ t: 'choose', i: i }); });
      else if (G.pending.h === 'target') { d.who.forEach(function (q) { out.push({ t: 'target', p: q }); }); if (d.may) out.push({ t: 'target', p: -1 }); }
      else if (G.pending.h === 'rescard') { d.list.forEach(function (x) { out.push({ t: 'rescard', p: x.p, id: x.id }); }); if (d.may) out.push({ t: 'rescard', p: -1, id: '' }); }
      else if (G.pending.h === 'copy') { d.cards.forEach(function (id) { out.push({ t: 'copy', id: id }); }); if (d.may) out.push({ t: 'copy', id: null }); }
      else if (MORE.ask && MORE.ask[G.pending.h]) out = MORE.ask[G.pending.h].moves(p, d, P);
      else if (G.pending.h === 'hand') { P.hand.forEach(function (id) { out.push({ t: 'hand', id: id }); }); if (!d.must) out.push({ t: 'hand', id: null }); }
      else if (G.pending.h === 'gov') d.opts.forEach(function (k) { out.push({ t: 'gov', k: k }); });
      else if (G.pending.h === 'party') d.list.forEach(function (k) { out.push({ t: 'party', k: k }); });
      else if (G.pending.h === 'deleg') d.list.forEach(function (x) { out.push({ t: 'deleg', k: x.k, o: x.o }); });
      else if (G.pending.h === 'dry') d.spaces.forEach(function (s) { out.push({ t: 'dry', s: s }); });
      else if (G.pending.h === 'spend') d.cards.forEach(function (id) { out.push({ t: 'spend', id: id }); });
      else if (G.pending.h === 'again') d.list.forEach(function (x) { out.push({ t: 'again', id: x.id, i: x.i }); });
      else if (/^(settle|newtile|freetrade|marker)$/.test(G.pending.h)) d.list.forEach(function (k) { out.push({ t: G.pending.h, k: k }); if (G.pending.h === 'freetrade' && tradeStep(p) && outTile(k).at < 6) out.push({ t: 'freetrade', k: k, up: Math.min(tradeStep(p), 6 - outTile(k).at) }); });
      else if (G.pending.h === 'amount') for (var am = d.min === undefined ? 1 : d.min; am <= d.max; am++) out.push({ t: 'amount', n: am });
      else if (G.pending.h === 'keep') { if (d.pay) out.push({ t: 'keep', ids: [] }); if (d.any) subsets(d.cards, 1).concat(d.keep > 1 ? [d.cards] : []).forEach(function (l) { if (cash(p) >= d.pay * l.length) out.push({ t: 'keep', ids: l }); }); else if (cash(p) >= d.pay * d.keep) subsets(d.cards, d.keep).forEach(function (l) { out.push({ t: 'keep', ids: l }); }); }
      else if (G.pending.h === 'opener') d.cards.forEach(function (id) { out.push({ t: 'opener', id: id }); });
      else if (G.pending.h === 'prize') d.list.forEach(function (k) { out.push({ t: 'prize', k: k }); });
      else if (G.pending.h === 'playhand') { d.cards.forEach(function (id) { if (playable(p, id)) out.push({ t: 'play', id: id }); }); out.push({ t: 'playno' }); }
      else if (G.pending.h === 'board') { out.push({ t: 'board', play: false }); if (cash(p) >= 12 && P.res[d.src] > 0) out.push({ t: 'board', play: true }); }
      else if (G.pending.h === 'sellhand') { P.hand.forEach(function (id) { out.push({ t: 'sellhand', ids: [id] }); }); if (P.hand.length > 1) out.push({ t: 'sellhand', ids: P.hand.slice() }); }
      else if (G.pending.h === 'pickres') d.cards.forEach(function (id) { out.push({ t: 'pickres', id: id }); });
      return out;
    }
    if (G.phase === 'setup') { P.offer.corps.forEach(function (c) { var m = { t: 'setup', corp: c, buy: [] }; if (P.offer.openers) m.openers = P.offer.openers.slice(0, 2); if (G.solo && G.out && G.out.length === 4) m.back = G.out[3].k; out.push(m); }); return out; }
    if (G.phase === 'openers') return P.openers.map(function (id) { return { t: 'opener', id: id }; });
    if (G.phase === 'draft') { var h = G.draft.hands[p]; h.forEach(function (id) { out.push({ t: 'draft', id: id }); }); return out; }
    if (G.phase === 'research') { out.push({ t: 'buy', ids: [] }); return out; }
    if (G.phase === 'final') {
      if (P.plant >= greenCost(p) && legalSpaces(p, 'greenery').length) out.push({ t: 'green' });
      out.push({ t: 'done' }); return out;
    }
    if (G.phase !== 'action') return out;
    if (isBot(p)) return [{ t: G.lone.act.length ? 'bot' : 'pass' }];   // one card a turn
    if (P.first) return [{ t: 'first' }];   // the company's first action comes before anything else
    inHand(p).forEach(function (id) { if (playable(p, id)) out.push({ t: 'play', id: id }); });
    ['power', 'asteroid', 'aquifer', 'greenery', 'city', 'rating', 'air', 'settle'].forEach(function (k) { if (stdOk(p, k)) out.push({ t: 'std', k: k }); });
    if (P.hand.length) out.push({ t: 'sell', ids: [P.hand[0]] });
    if (P.plant >= greenCost(p) && legalSpaces(p, 'greenery').length && cash(p) >= toll([{ op: 'tile', t: 'greenery' }])) out.push({ t: 'green' });
    if (heatLike(p) >= 8 && G.temp < TEMP_MAX && cash(p) >= toll([{ op: 'temp', n: 1 }])) out.push({ t: 'heat' });
    if (G.co) { if (P.del > 0 && (P.lobby || cash(p) >= 5)) Object.keys(MAP.PARTY).forEach(function (k) { out.push({ t: 'lobby', k: k }); }); if (policyOk(p)) out.push({ t: 'policy' }); }
    if (G.out) tradeable(p).forEach(function (k) { Object.keys(TRADE).forEach(function (r) { if (tradeOk(p, k, r)) { out.push({ t: 'trade', k: k, r: r }); var up = Math.min(tradeStep(p), 6 - outTile(k).at); if (up) out.push({ t: 'trade', k: k, r: r, up: up }); } }); });
    if (!G.solo) MAP.MILESTONES.forEach(function (m) { if (mileOk(p, m.k)) out.push({ t: 'mile', k: m.k }); });
    if (!G.solo) MAP.AWARDS.forEach(function (a) { if (awardOk(p, a.k)) out.push({ t: 'award', k: a.k }); });
    actionSources(p).forEach(function (id) { var c = card(id); c.action.forEach(function (a, i) { if (actOk(p, id, i)) out.push({ t: 'act', id: id, i: i }); }); });
    if (G.acts === 1) out.push({ t: 'end' });
    out.push({ t: 'pass' });
    return out;
  }
  function actionSources(p) { var P = G.pl[p], ids = P.played.filter(function (id) { return (CARDS[id].type === 'active' || CARDS[id].type === 'opener') && CARDS[id].action && CARDS[id].action.length; }); return corpsOf(p).filter(function (k) { return CORPS[k].action && CORPS[k].action.length; }).concat(ids); }
  function actOk(p, id, i) {
    var P = G.pl[p], c = card(id); if (P.used[id] || !c.action || !c.action[i]) return false;
    var a = c.action[i];
    if (a.need === 'raised' && !P.raised || a.need === 'dark' && P.energy > 0) return false;
    if (!opsPossible(p, a.cost || [], id)) return false;
    // an action that only raises a maxed global (and nothing else) is not useful but still legal; keep it legal
    if (toll(a.do) && cash(p) < toll(a.do) + (a.cost || []).reduce(function (n, o) { return n + (o.op === 'lose' && o.r === 'mc' && !o.pay ? priced(p, o).n : 0); }, 0)) return false;
    return opsPossible(p, a.do, id) && a.do.some(function (o) { return useful(p, o, id); });
  }
  function actPay(p, o) { var w = worth(p, o.pay), n = Math.min(G.pl[p][o.pay], Math.floor(o.n / w)), r = {}; while (n < G.pl[p][o.pay] && o.n - n * w > cash(p)) n++; r[o.pay] = n; r.mc = Math.max(0, o.n - n * w); return r; }
  function policyOk(p) { return !!G.co && (rules('F') || rules('R') && !G.pl[p].used.policy) && cash(p) >= 10; }
  function tradeOk(p, k, r) { return !!G.out && TRADE[r] !== undefined && tradeable(p).indexOf(k) >= 0 && (r === 'mc' ? cash(p) : G.pl[p][r]) >= tradeCost(p, r); }
  // things on a company that pay for projects: {id, n: worth, have}
  function stdPayer(p, k) { var x = effects(p).filter(function (y) { return y.e.e === 'paysStd' && (!y.e.only || y.e.only.indexOf(k) >= 0) && G.pl[p].res[y.src] > 0; })[0]; return x && G.pl[p].res[x.src] > 0 ? { id: x.src, n: x.e.n, have: G.pl[p].res[x.src] } : null; }
  function stdCubes(p, k) { var x = stdPayer(p, k), c = stdCost(p, k), n; if (!x) return 0; n = Math.min(x.have, Math.floor(c / x.n)); while (n < x.have && cash(p) < c - n * x.n) n++; return n; }
  function stdOk(p, k) {
    var c = Math.max(0, stdCost(p, k) - stdCubes(p, k) * (stdPayer(p, k) || { n: 0 }).n);
    if (cash(p) < c + toll({ asteroid: [{ op: 'temp', n: 1 }], aquifer: [{ op: 'ocean', n: 1 }], greenery: [{ op: 'tile', t: 'greenery' }], air: [{ op: 'sister', n: 1 }], rating: [{ op: 'tr', n: 1 }] }[k]) || k === 'rating' && !G.opts.goal63 || k === 'air' && !(G.x.x3 && G.sister < SIS_MAX)) return false;
    if (k === 'settle') return !!G.out && settleable(p).length > 0;
    if (k === 'asteroid') return G.temp < TEMP_MAX;
    if (k === 'aquifer') return G.oceans < OCEAN_MAX;
    if (k === 'greenery') return legalSpaces(p, 'greenery').length > 0;
    if (k === 'city') return legalSpaces(p, 'city').length > 0;
    return true;
  }
  function stdDo(p, k) {   // what a project from the board does
    if (k === 'rating') rate(p, 1);
    if (k === 'settle') queueOps(p, [{ op: 'settle' }], 'std');
    if (k === 'air') queueOps(p, [{ op: 'sister', n: 1 }], 'std');
    if (k === 'power') queueOps(p, [{ op: 'prod', r: 'energy', n: 1 }], 'std');
    if (k === 'asteroid') queueOps(p, [{ op: 'temp', n: 1 }], 'std');
    if (k === 'aquifer') queueOps(p, [{ op: 'ocean', n: 1 }], 'std');
    if (k === 'greenery') queueOps(p, [{ op: 'tile', t: 'greenery' }], 'std');
    if (k === 'city') queueOps(p, [{ op: 'tile', t: 'city' }, { op: 'prod', r: 'mc', n: 1 }], 'std');
  }
  function goalCost(p, w, k) { var dear = w === 'mile' && MAP.MILESTONES.filter(function (m) { return m.k === k && m.cost; })[0]; return has(p, 'freeGoals') ? dear ? dear.cost - 8 : 0 : w === 'mile' ? dear ? dear.cost : 8 : AWARD_COST[G.awards.length]; }
  function mileOk(p, k) { if (G.solo || G.milestones[k] !== undefined || Object.keys(G.milestones).length >= 3 || cash(p) < goalCost(p, 'mile', k)) return false; var m = MAP.MILESTONES.filter(function (x) { return x.k === k; })[0]; return mileMetric(p, m.m) >= m.need; }
  function awardOk(p, k) { return !G.solo && G.awards.indexOf(k) < 0 && G.awards.length < 3 && cash(p) >= goalCost(p, 'award'); }

  function payOk(p, id, pay) {   // may this mix pay for the card now?
    var P = G.pl[p], c = CARDS[id], cost = cardCost(p, id), have = {}, paid; payers(p, c).forEach(function (x) { have['on:' + x.id] = x; });
    for (var r in pay) if (pay[r] !== undefined && !(pay[r] >= 0 && pay[r] === Math.floor(pay[r]))) return false;
    paid = (pay.mc || 0) + (pay.steel || 0) * steelVal(p) + (pay.ti || 0) * tiVal(p) + (pay.heat || 0);
    for (r in pay) if (/^on:/.test(r) && pay[r]) { if (!have[r] || pay[r] > have[r].have) return false; paid += pay[r] * have[r].n; }
    if ((pay.mc || 0) > P.mc || (pay.steel || 0) > P.steel || (pay.ti || 0) > P.ti || (pay.heat || 0) > P.heat || paid < cost) return false;
    if ((pay.mc || 0) + toll(c.play) > P.mc) return false;
    return !((pay.steel && (c.tags || []).indexOf('building') < 0) || (pay.ti && (c.tags || []).indexOf('space') < 0) || (pay.heat && !heatAsMc(p)) || (pay.heat || 0) + heatNeed(c) > heatLike(p));
  }
  function playCard(p, id, pay) {
    var P = G.pl[p], c = CARDS[id];
    P.next = null; P.mc -= pay.mc || 0; P.steel -= pay.steel || 0; P.ti -= pay.ti || 0; P.heat -= pay.heat || 0; for (var r in pay) if (r === 'on:plant') P.plant -= pay[r]; else if (/^on:/.test(r)) P.res[r.slice(3)] -= pay[r];
    if (P.hand.indexOf(id) >= 0) P.hand.splice(P.hand.indexOf(id), 1); else delete P.tuck[id]; P.played.push(id); G.stats.cards++;
    ev({ k: 'play', p: p, id: id }); log(p, who(p) + ' played ' + c.name + '.');
    queueOps(p, c.play, id); watch(p, id); openTiles();
  }
  // what the lasting effects on the table say to a card just laid down
  function watch(p, id) {
    if (G.lone && p === 0) MORE.bot.humanPlayed(id);
    var c = CARDS[id];
    for (var q2 = 0; q2 < np(); q2++) effects(q2).forEach(function (x) {
      var e = x.e;
      if (e.e === 'onTag' && (x.src !== id || e.self) && (q2 === p || e.any)) {
        var l = [].concat(e.tag), n = (c.tags || []).filter(function (t) { return l.indexOf(t) >= 0; }).length + (l.indexOf('event') >= 0 && c.type === 'event' ? 1 : 0);
        if (e.event) n = n && c.type === 'event' ? 1 : 0;
        for (var j = 0; j < n; j++) { queueOps(q2, e.do, x.src, id); if (e.them) isBot(p) ? more(p, 'mc', 2) : queueOps(p, e.them, x.src, id); }
      }
      if (e.e === 'newKind' && q2 === p && c.type !== 'event') { var had = mineAll(p).filter(function (y) { return y !== id && card(y).type !== 'event'; }).reduce(function (l, y) { return l.concat(card(y).tags || []); }, ['wild']); (c.tags || []).filter(function (t, i, a) { return a.indexOf(t) === i && had.indexOf(t) < 0; }).forEach(function () { queueOps(p, e.do, x.src); }); }
      if (e.e === 'onPay' && q2 === p && x.src !== id && c.cost >= e.min) queueOps(q2, e.do, x.src);
      if ((e.e === 'onPlain' || e.e === 'onTwo') && q2 === p) { var tn = (c.tags || []).length + (c.type === 'event' ? 1 : 0); if (e.e === 'onTwo' ? tn > 1 : tn < 2) queueOps(p, e.e === 'onTwo' ? e.do : [{ op: 'gain', r: 'mc', n: tn ? 1 : 4 }], x.src); }
      if (e.e === 'onVP' && q2 === p && x.src !== id && c.vp && !(c.vp < 0)) queueOps(q2, e.do, x.src);
    });
  }
  function playOpener(p, id) {
    var P = G.pl[p], c = CARDS[id];
    if (!opsPossible(p, c.play, id)) { P.mc += 15; ev({ k: 'gain', p: p, r: 'mc', n: 15 }); log(p, who(p) + ' could not use ' + c.name + ' and took 15 credits.'); return; }
    P.played.push(id); ev({ k: 'play', p: p, id: id }); log(p, who(p) + ' opened with ' + c.name + '.'); queueOps(p, c.play, id); if (P.echo && id !== 'eo04') { P.echo = false; queueOps(p, [{ op: 'echo' }], 'eo04'); } watch(p, id); openTiles();
  }
  function keepOk(p, d, ids) { return Array.isArray(ids) && ids.every(function (id, i) { return d.cards.indexOf(id) >= 0 && ids.indexOf(id) === i; }) && (ids.length === d.keep || d.any || d.pay > 0 && !ids.length) && d.pay * ids.length <= cash(p); }
  function performMove(m) {
    var p = sideToAct(); if (p < 0) return false;
    var P = G.pl[p];
    if (G.pending) {
      var pd = G.pending, d = pd.d;
      if (m.t === 'place' && pd.h === 'place' && d.spaces.indexOf(m.s) >= 0) { G.pending = null; if (d.t === 'claim') { G.claims[m.s] = p; ev({ k: 'claim', p: p, s: m.s }); log(p, who(p) + ' marked a space.'); } else placeTile(d.as === undefined ? p : d.as, d.t, m.s, d.t === 'special' || d.src && card(d.src) && card(d.src).vp && card(d.src).vp.per === 'adjOcean' ? d.src : null, d); }
      else if (m.t === 'choose' && pd.h === 'choose' && d.ok.indexOf(m.i) >= 0) { G.pending = null; G.q = items(p, d.opts[m.i], d.src, d.tgt).concat(G.q); }
      else if (m.t === 'pickres' && pd.h === 'pickres' && d.cards.indexOf(m.id) >= 0) { G.pending = null; give(p, m.id, d.n); if (d.left) G.q.unshift({ p: p, op: { op: 'spread', n: d.left, not: d.not.concat([m.id]) }, src: d.src }); }
      else if (m.t === 'board' && pd.h === 'board' && (!m.play || cash(p) >= 12 && P.res[d.src] > 0)) { G.pending = null; if (m.play) { spend(p, 12); P.res[d.src]--; ev({ k: 'res', p: p, id: d.src, n: -1 }); playOpener(p, d.id); } else log(p, who(p) + ' dropped ' + CARDS[d.id].name + '.'); }
      else if (m.t === 'sellhand' && pd.h === 'sellhand' && Array.isArray(m.ids) && m.ids.length && m.ids.every(function (id, i) { return P.hand.indexOf(id) >= 0 && m.ids.indexOf(id) === i; })) { G.pending = null; m.ids.forEach(function (id) { P.hand.splice(P.hand.indexOf(id), 1); G.discard.push(id); }); more(p, 'mc', d.each * m.ids.length); }
      else if (m.t === 'target' && pd.h === 'target' && (d.who.indexOf(m.p) >= 0 || d.may && m.p === -1)) { if (m.n !== undefined && !(m.n >= 1 && m.n <= d.n && m.n === Math.floor(m.n) && (d.op !== 'rprod' || m.n === d.n))) return false; G.pending = null; if (m.p >= 0) hit(p, m.p, m.n ? { op: d.op, r: d.r, n: m.n } : d); }
      else if (m.t === 'rescard' && pd.h === 'rescard' && (d.may && m.p === -1 || d.list.some(function (x) { return x.p === m.p && x.id === m.id; }))) { if (m.n !== undefined && !(m.n >= 1 && m.n <= d.n && m.n === Math.floor(m.n))) return false; G.pending = null; if (m.p >= 0) loot(p, m, m.n ? { op: d.op, kind: d.kind, n: m.n, src: d.src } : d); }
      else if (m.t === 'copy' && pd.h === 'copy' && d.may && m.id === null) G.pending = null;
      else if (m.t === 'copy' && pd.h === 'copy' && d.cards.indexOf(m.id) >= 0) { G.pending = null; G.q = items(p, prodOps(p, m.id), m.id).concat(d.twice ? [{ p: p, op: { op: 'copyprod', free: 1, not: [m.id] }, src: d.src }] : [], G.q); log(p, who(p) + ' repeated ' + card(m.id).name + '.'); }
      else if (m.t === 'party' && pd.h === 'party' && d.list.indexOf(m.k) >= 0) { G.pending = null; send(p, m.k); if (d.same) for (var dn = 1; dn < d.n; dn++) send(p, m.k); else if (d.n > 1 && P.del) G.pending = { p: p, h: 'party', d: { list: d.list, n: d.n - 1, same: false, src: d.src } }; }
      else if (m.t === 'deleg' && pd.h === 'deleg' && d.list.some(function (x) { return x.k === m.k && x.o === m.o; })) { G.pending = null; home(m.k, m.o); if (d.swap) send(p, m.k); whoLeads(m.k); whoDominates(); log(p, who(p) + (d.swap ? ' replaced' : ' sent home') + ' a delegate of ' + MAP.PARTY[m.k].name + '.'); }
      else if (m.t === 'dry' && pd.h === 'dry' && d.spaces.indexOf(m.s) >= 0) { G.pending = null; delete G.tiles[m.s]; G.oceans--; ev({ k: 'dry', p: -1, s: m.s }); log(-1, 'An ocean dried up.'); }
      else if (m.t === 'settle' && pd.h === 'settle' && d.list.indexOf(m.k) >= 0) { G.pending = null; settle(p, m.k); }
      else if (m.t === 'freetrade' && pd.h === 'freetrade' && d.list.indexOf(m.k) >= 0 && (m.up || 0) >= 0 && (m.up || 0) <= tradeStep(p)) { G.pending = null; trade(p, m.k, m.up); }
      else if (m.t === 'newtile' && pd.h === 'newtile' && d.list.indexOf(m.k) >= 0) { G.pending = null; G.outLeft.splice(G.outLeft.indexOf(m.k), 1); G.out.push({ k: m.k, at: 1, own: [], ship: -1, shut: !!MAP.OUT[m.k].holds }); openTiles(); log(p, who(p) + ' added ' + MAP.OUT[m.k].name + '.'); }
      else if (m.t === 'marker' && pd.h === 'marker' && d.list.indexOf(m.k) >= 0) { G.pending = null; outTile(m.k).at += d.dir; if (d.dir > 0) G.q.unshift({ p: p, op: { op: 'markers', up: m.k }, src: d.src }); }
      else if (m.t === 'gov' && pd.h === 'gov' && d.opts.indexOf(m.k) >= 0) { G.pending = null; govern(p, m.k); }
      else if (m.t === 'spend' && pd.h === 'spend' && d.cards.indexOf(m.id) >= 0) { G.pending = null; P.res[m.id] -= d.n; ev({ k: 'res', p: p, id: m.id, n: -d.n }); }
      else if (m.t === 'again' && pd.h === 'again' && d.list.some(function (x) { return x.id === m.id && x.i === m.i; })) { var ga = card(m.id).action[m.i], gc = (ga.cost || []).map(function (o) { if (!o.pay) return o; var ap = actPay(p, o); P[o.pay] -= ap[o.pay]; return { op: 'lose', r: 'mc', n: ap.mc }; }); G.pending = null; log(p, who(p) + ' used ' + card(m.id).name + ' again.'); G.q = items(p, gc.concat(ga.do), m.id).concat(G.q); }
      else if (m.t === 'opener' && pd.h === 'opener' && d.cards.indexOf(m.id) >= 0) { G.pending = null; playOpener(p, m.id); }
      else if (m.t === 'prize' && pd.h === 'prize' && d.list.indexOf(m.k) >= 0) { G.pending = null; G.awards.push(m.k); ev({ k: 'award', p: p, a: m.k }); log(p, who(p) + ' funded the ' + goalName(MAP.AWARDS, m.k) + ' award for free.'); }
      else if (m.t === 'play' && pd.h === 'playhand' && P.hand.indexOf(m.id) >= 0 && playable(p, m.id) && payOk(p, m.id, m.pay || maxPay(p, CARDS[m.id], cardCost(p, m.id)))) { G.pending = null; playCard(p, m.id, m.pay || maxPay(p, CARDS[m.id], cardCost(p, m.id))); }
      else if (m.t === 'playno' && pd.h === 'playhand') { G.pending = null; P.next = null; }
      else if (m.t === 'amount' && pd.h === 'amount' && m.n >= (d.min === undefined ? 1 : d.min) && m.n <= d.max && m.n === Math.floor(m.n)) { G.pending = null; swap(p, d, m.n); }
      else if (m.t === 'hand' && pd.h === 'hand' && (m.id === null && !d.must || P.hand.indexOf(m.id) >= 0)) { G.pending = null; if (d.must) { P.hand.splice(P.hand.indexOf(m.id), 1); G.discard.push(m.id); if (d.left > 1 && P.hand.length) G.pending = { p: p, h: 'hand', d: { src: d.src, must: true, left: d.left - 1 } }; } else if (m.id) { P.hand.splice(P.hand.indexOf(m.id), 1); G.discard.push(m.id); var nw = draw(1); P.hand = P.hand.concat(nw); ev({ k: 'draw', p: p, n: nw.length }); } }
      else if (m.t === 'keep' && pd.h === 'keep' && keepOk(p, d, m.ids)) { G.pending = null; spend(p, d.pay * m.ids.length); d.cards.forEach(function (id) { (m.ids.indexOf(id) >= 0 ? P.hand : G.discard).push(id); }); if (m.ids.length) ev({ k: 'draw', p: p, n: m.ids.length }); }
      else if (!(MORE.ask && MORE.ask[pd.h] && m.t === pd.h && MORE.ask[pd.h].go(p, m, d, P))) return false;
      run();
      if (!G.pending && G.phase === 'solar') { solarNext(); return true; }
      if (!G.pending && G.q.length === 0 && G.resume) { var r = G.resume; G.resume = null; afterAction(r.p, r.pass); }
      if (!G.pending && G.phase === 'setup' && all(function (x) { return !x.offer; })) { G.discard = G.discard.filter(function (x) { return x.indexOf('corp:') !== 0; }); afterSetup(); }
      return true;
    }
    if (G.phase === 'setup') {
      if (m.t !== 'setup' || P.offer.corps.indexOf(m.corp) < 0) return false;
      var C = CORPS[m.corp], buy = (m.buy || []).filter(function (id) { return P.offer.cards.indexOf(id) >= 0; });
      if (C.beginner) buy = P.offer.cards.slice();
      var price = C.beginner ? 0 : buyPrice(p, m.corp) * buy.length;
      if (price > C.mc) return false;
      if (P.offer.openers) { var ho = m.openers || []; if (ho.length !== 2 || ho[0] === ho[1] || !ho.every(function (x) { return P.offer.openers.indexOf(x) >= 0; })) return false; P.openers = ho.slice(); }
      if (G.solo && G.out && G.out.length === 4) { if (!outTile(m.back)) return false; G.outLeft.push(m.back); G.out = G.out.filter(function (t) { return t.k !== m.back; }); }
      P.corp = m.corp; P.mc = C.mc - price; P.hand = buy.slice();
      P.offer.cards.forEach(function (id) { if (buy.indexOf(id) < 0) G.discard.push(id); });
      P.offer.corps.forEach(function (c) { if (c !== m.corp && c !== 'c00') G.discard.push('corp:' + c); });
      P.offer = null; if (C.first) P.first = C.first;
      queueOps(p, C.start, m.corp); openTiles(); if (G.solo) neutralTowns(p); run();
      log(p, who(p) + ' founded ' + C.name + ' and kept ' + buy.length + ' cards.');
      if (all(function (x) { return !x.offer; }) && !G.pending) { G.discard = G.discard.filter(function (x) { return x.indexOf('corp:') !== 0; }); afterSetup(); }
      return true;
    }
    if (G.phase === 'openers') {
      var oi = P.openers.indexOf(m.id); if (m.t !== 'opener' || oi < 0) return false;
      P.rose = false; P.openers.splice(oi, 1); playOpener(p, m.id); run(); if (G.pending) G.resume = { p: p }; else afterAction(p); return true;
    }
    if (G.phase === 'draft') {
      var h = G.draft.hands[p], i = h.indexOf(m.id); if (m.t !== 'draft' || i < 0) return false;
      h.splice(i, 1); G.draft.picked[p].push(m.id);
      var len = G.draft.picked[0].length;
      if (G.draft.picked.every(function (x) { return x.length === len; })) {
        var hs = G.draft.hands, d2 = G.gen % 2 ? 1 : -1;   // even generations pass to the next player, odd ones to the player before
        G.draft.hands = hs.map(function (x, i) { return hs[(i + d2 + np()) % np()]; });
        if (len === 4) { G.phase = 'research'; var got = G.draft.picked; G.draft = null; G.pl.forEach(function (Q, i) { if (isBot(i)) { MORE.bot.drafted(got[i]); Q.bought = true; } else { Q.research = got[i]; Q.bought = false; } }); }
      }
      return true;
    }
    if (G.phase === 'research') {
      if (m.t !== 'buy') return false;
      var ids = (m.ids || []).filter(function (id) { return P.research.indexOf(id) >= 0; });
      var bp = buyPrice(p); if (ids.length * bp > cash(p)) return false;
      spend(p, ids.length * bp); P.hand = P.hand.concat(ids);
      P.research.forEach(function (id) { if (ids.indexOf(id) < 0) G.discard.push(id); });
      P.research = []; P.bought = true;
      log(p, who(p) + ' bought ' + ids.length + ' card' + (ids.length === 1 ? '' : 's') + '.');
      if (all(function (x) { return x.bought; })) startActions();
      return true;
    }
    if (G.phase === 'final') {
      if (m.t === 'green' && P.plant >= greenCost(p)) { P.plant -= greenCost(p); G.q.push({ p: p, op: { op: 'tile', t: 'greenery' }, src: 'conv' }); run(); G.resume = { p: p, final: true }; if (!G.pending) G.resume = null; return true; }
      if (m.t === 'done') { if (isBot(p)) { MORE.bot.last(); run(); G.pending = null; G.q = []; } G.finalDone[p] = true; if (G.finalDone.every(Boolean)) finish(); else G.turn = next(p); return true; }
      return false;
    }
    if (G.phase !== 'action') return false;
    var pass = false; P.rose = false;
    if (P.first && m.t !== 'first') return false;
    switch (m.t) {
      case 'bot': if (!isBot(p) || !G.lone.act.length) return false; MORE.bot.turn(); break;
      case 'first': { if (!P.first) return false; var fo = P.first; P.first = null; log(p, who(p) + ' opened with ' + CORPS[P.corp].name + '.'); queueOps(p, fo, P.corp); break; }
      case 'play': {
        if (inHand(p).indexOf(m.id) < 0 || !playable(p, m.id)) return false;
        var pay = m.pay || maxPay(p, CARDS[m.id], cardCost(p, m.id)); if (!payOk(p, m.id, pay)) return false;
        playCard(p, m.id, pay); break;
      }
      case 'std': {
        if (!stdOk(p, m.k)) return false;
        var sx = stdPayer(p, m.k), sn = !sx ? 0 : m.on === undefined ? stdCubes(p, m.k) : m.on, sl = Math.max(0, stdCost(p, m.k) - sn * (sx ? sx.n : 0)); if (sn < 0 || sn !== Math.floor(sn) || sn && (sn > sx.have || (sn - 1) * sx.n >= stdCost(p, m.k)) || sl > cash(p)) return false;
        if (sn) { P.res[sx.id] -= sn; ev({ k: 'res', p: p, id: sx.id, n: -sn }); } spend(p, sl); G.stats.std++;
        log(p, who(p) + ' used ' + STD_NAME[m.k] + '.');
        stdDo(p, m.k);
        onProject(p, m.k); break;
      }
      case 'sell': {
        var ids2 = (m.ids || []).filter(function (id, i, a) { return P.hand.indexOf(id) >= 0 && a.indexOf(id) === i; });
        if (!ids2.length) return false;
        ids2.forEach(function (id) { P.hand.splice(P.hand.indexOf(id), 1); G.discard.push(id); });
        P.mc += ids2.length; log(p, who(p) + ' sold ' + ids2.length + ' card' + (ids2.length > 1 ? 's' : '') + '.');
        break;
      }
      case 'green': { var gc = greenCost(p); if (P.plant < gc || cash(p) < toll([{ op: 'tile', t: 'greenery' }]) || !legalSpaces(p, 'greenery').length) return false; P.plant -= gc; queueOps(p, [{ op: 'tile', t: 'greenery' }], 'conv'); break; }
      case 'heat': { if (heatLike(p) < 8 || G.temp >= TEMP_MAX || cash(p) < toll([{ op: 'temp', n: 1 }])) return false; queueOps(p, [{ op: 'lose', r: 'heat', n: 8 }, { op: 'temp', n: 1 }], 'conv'); break; }
      case 'lobby': { if (!G.co || !MAP.PARTY[m.k] || !P.del || !P.lobby && cash(p) < 5) return false; if (P.lobby) P.lobby = false; else spend(p, 5); send(p, m.k); break; }
      case 'policy': { if (!policyOk(p)) return false; spend(p, 10); if (rules('R')) { P.used.policy = true; queueOps(p, [{ op: 'draw', n: 3 }], 'policy'); } else queueOps(p, [{ op: 'prod', r: 'energy', n: 1 }, { op: 'prod', r: 'heat', n: 1 }], 'policy'); log(p, who(p) + ' used the policy.'); break; }
      case 'trade': { var tr = m.r || 'mc'; if (!tradeOk(p, m.k, tr) || !((m.up || 0) >= 0 && (m.up || 0) <= tradeStep(p))) return false; if (tr === 'mc') spend(p, tradeCost(p, 'mc')); else P[tr] -= tradeCost(p, tr); trade(p, m.k, m.up); break; }
      case 'mile': { if (!mileOk(p, m.k)) return false; spend(p, goalCost(p, 'mile', m.k)); G.milestones[m.k] = p; ev({ k: 'mile', p: p, m: m.k }); log(p, who(p) + ' claimed the ' + goalName(MAP.MILESTONES, m.k) + ' milestone.'); break; }
      case 'award': { if (!awardOk(p, m.k)) return false; spend(p, goalCost(p, 'award')); G.awards.push(m.k); ev({ k: 'award', p: p, a: m.k }); log(p, who(p) + ' funded the ' + goalName(MAP.AWARDS, m.k) + ' award.'); break; }
      case 'act': {
        if (!actOk(p, m.id, m.i)) return false;
        var a = card(m.id).action[m.i], cost2 = (a.cost || []).slice(), mt = cost2.filter(function (o) { return o.pay; })[0];
        if (mt) {   // that metal may pay a part: my own mix, or the sensible one
          var w = worth(p, mt.pay), ap = m.pay || actPay(p, mt), nm = ap[mt.pay] || 0;
          if (nm < 0 || nm !== Math.floor(nm) || nm > P[mt.pay] || (nm - 1) * w >= mt.n || cash(p) < Math.max(0, mt.n - nm * w)) return false;
          P[mt.pay] -= nm; cost2[cost2.indexOf(mt)] = { op: 'lose', r: 'mc', n: Math.max(0, mt.n - nm * w) };
        }
        P.used[m.id] = true; log(p, who(p) + ' used ' + card(m.id).name + '.');
        queueOps(p, cost2.concat(a.do), m.id); break;
      }
      case 'end': if (G.acts !== 1) return false; nextTurn(p); return true;
      case 'pass': pass = true; if (G.extra) break; P.passed = true; log(p, who(p) + ' passed.'); break;
      default: return false;
    }
    run();
    if (G.pending) { G.resume = { p: p, pass: pass }; return true; }
    afterAction(p, pass);
    return true;
  }
  function afterAction(p, pass) {
    if (G.extra) {   // two actions taken in the middle of the head starts
      if (G.extra.fresh) { G.extra.fresh = false; return; } if (--G.extra.left && !pass) return; delete G.extra; G.phase = 'openers'; G.turn = p; }
    if (G.phase === 'openers') { if (!G.pl[p].openers.length) { do { p = next(p); } while (p !== G.first && !(G.pl[p].openers || []).length); if (p === G.first) startActions(); else G.turn = p; } return; }
    if (G.phase !== 'action') return;
    if (pass || G.pl[p].passed) { nextTurn(p); return; }
    G.acts++;
    if (G.acts >= 2 || isBot(p)) nextTurn(p);
  }

  // ---------- invariants ----------
  function checkInvariants() {
    var errs = [];
    if (G.temp < TEMP_MIN || G.temp > TEMP_MAX || (G.temp % 2)) errs.push('temp ' + G.temp);
    if (G.oxy < 0 || G.oxy > OXY_MAX) errs.push('oxy ' + G.oxy);
    var oc = 0; for (var s in G.tiles) { if (G.tiles[s].t === 'ocean') { oc++; if (!sp(s).ocean && !G.tiles[s].land) errs.push('ocean on land ' + s); } else if (sp(s).ocean && G.tiles[s].t === 'city' && !G.tiles[s].moved) errs.push('city on ocean ' + s); }
    if (G.x.x3 && !(G.sister >= 0 && G.sister <= SIS_MAX && (G.sister > 30 || G.sister % 2 === 0))) errs.push('sister ' + G.sister);
    G.pl.forEach(function (P, i) { for (var id in P.res) if (P.res[id] < 0) errs.push('p' + i + ' ' + id + '<0'); });
    if (G.co) { var nd = G.co.neutral + (G.co.chair < 0 ? 1 : 0), K = Object.keys(MAP.PARTY); K.forEach(function (k) { nd += G.co.par[k].n[-1] || 0; if (size(k) ? G.co.par[k].lead === null || !(G.co.par[k].n[G.co.par[k].lead] > 0) : G.co.par[k].lead !== null) errs.push('leader ' + k); }); if (nd !== 14) errs.push('neutral delegates ' + nd); if (size(G.co.dom) !== Math.max.apply(null, K.map(size))) errs.push('dominant ' + G.co.dom); G.pl.forEach(function (P, i) { var n = P.del + (G.co.chair === i ? 1 : 0); K.forEach(function (k) { n += G.co.par[k].n[i] || 0; }); if (n !== 7) errs.push('delegates ' + i + ' ' + n); }); }
    (G.out || []).forEach(function (t) { if (!(t.at >= 0 && t.at <= 6) || t.own.length > 3 || t.at < t.own.length && !t.shut) errs.push('outpost ' + t.k + ' ' + t.at + '/' + t.own.length); }); if (G.out) G.pl.forEach(function (P, i) { if (freeShips(i) < 0) errs.push('ships ' + i); });
    if (oc !== G.oceans || oc > OCEAN_MAX) errs.push('oceans ' + oc + '/' + G.oceans);
    G.pl.forEach(function (P, i) {
      RES.forEach(function (r) { if (P[r] < 0) errs.push('p' + i + ' ' + r + '<0'); if (r !== 'mc' && P.prod[r] < 0) errs.push('p' + i + ' prod ' + r + '<0'); });
      if (P.prod.mc < -5) errs.push('p' + i + ' mc prod < -5');
    });
    var cnt = G.deck.length + G.discard.filter(function (x) { return x.indexOf('corp:') !== 0; }).length;
    G.pl.forEach(function (P) { cnt += P.hand.length + (P.tuck ? Object.keys(P.tuck).length : 0) + P.played.filter(function (id) { return CARDS[id].type !== 'opener'; }).length + P.research.length + (P.offer ? P.offer.cards.length : 0); });
    if (MORE.count) cnt += MORE.count();
    if (G.pending && G.pending.h === 'keep') cnt += G.pending.d.cards.length;
    if (G.draft) G.draft.hands.concat(G.draft.picked).forEach(function (x) { cnt += x.length; });
    if (cnt !== (G.total || DATA.cards.length)) errs.push('card count ' + cnt);
    if (Object.keys(G.milestones).length > 3) errs.push('milestones > 3');
    if (G.awards.length > 3) errs.push('awards > 3');
    return errs;
  }

  var OH = root.OH = {
    newGame: newGame, validMoves: validMoves, performMove: performMove, sideToAct: sideToAct, checkInvariants: checkInvariants,
    score: score, cardVP: cardVP, playable: playable, reqOk: reqOk, cardCost: cardCost, stdCost: stdCost, stdOk: stdOk, maxPay: maxPay,
    legalSpaces: legalSpaces, tagCount: tagCount, greenCost: greenCost, mileOk: mileOk, awardOk: awardOk, actOk: actOk, actionSources: actionSources,
    mileMetric: mileMetric, awardMetric: awardMetric, cities: cities, greeneries: greeneries, steelVal: steelVal, tiVal: tiVal, opsPossible: opsPossible,
    card: card, CARDS: CARDS, CORPS: CORPS, MAP: MAP, STD: STD, STD_NAME: STD_NAME, AWARD_COST: AWARD_COST, TAGS: TAGS, RES: RES,
    TEMP_MIN: TEMP_MIN, get TEMP_MAX() { return TEMP_MAX; }, get OXY_MAX() { return OXY_MAX; }, get OCEAN_MAX() { return OCEAN_MAX; }, get SIS_MAX() { return SIS_MAX; }, sisSteps: sisSteps, siteCost: siteCost, inHand: inHand, corpsOf: corpsOf, isBot: isBot,
    targets: targets, others: others, awardVP: awardVP, alive: alive, who: who, goalCost: goalCost, stdPayer: stdPayer, stdCubes: stdCubes, priced: priced, EVENTS: EVENTS, influence: influence, rules: rules, leads: leads, policyOk: policyOk, toll: toll, size: size, resolveEvent: resolveEvent, send: send, run: run, outposts: outposts, outTile: outTile, settleable: settleable, freeShips: freeShips, tradeable: tradeable, tradeCost: tradeCost, tradeStep: tradeStep, tradeOk: tradeOk, buyPrice: buyPrice, heatLike: heatLike, TRADE: TRADE, floaters: floaters, holding: holding, usedActs: usedActs, gens: gens, payers: payers, EXT: EXT, openersOn: openersOn, get G() { return G; }, set G(v) { G = v; if (G && !G.x) G.x = {}; if (G) useMap(); }, effects: effects, kindOf: kindOf, cash: cash, spend: spend, prodOps: prodOps, perCount: perCount, holders: holders, lootable: lootable, actPay: actPay, worth: worth, useful: useful, metal: metal
  };
  // what engine-more.js needs from in here
  OH.more = function (f) { Object.assign(MORE, f({ sp: sp, items: items, queueOps: queueOps, give: give, addProd: addProd, more: more, fewer: fewer, rate: rate, spend: spend, draw: draw, ev: ev, log: log, legalSpaces: legalSpaces, placeTile: placeTile, watchTile: watchTile, raise: raise, playOpener: playOpener, openTiles: openTiles, has: has, corpsOf: corpsOf, stdDo: stdDo, onProject: onProject, adjOwn: adjOwn, shuffle: shuffle, goalMetric: goalMetric, rawTags: rawTags, watch: watch, rnd: rnd, hurt: function (p, q, o) { if (MORE.hurt) MORE.hurt(p, q, o); } })); OH.bot = MORE.bot; };
  if (isNode) { module.exports = OH; require('./engine-more.js'); require('./lone.js'); }
})(typeof window !== 'undefined' ? window : globalThis);
