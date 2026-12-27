/* Expansion boxes: the switchboard, and the box "smithy" (The fallen smithy, 2021): its map and its set-up. Plain ES5, one scope with the engine.
   G.x = { box: true } holds the boxes a game has on (newGame sets it only when one is on). With no box, every function here gives the base answer. */
var XBOX = { smithy: { n: 'The fallen smithy', year: 2021, line: 'The Throne holds ' + REG.hammerdeep.n + '. Six other cards.', opts: [{ k: 'towns', n: 'Two more cities', line: REG.westdelve.n + ' and ' + REG.steppegate.n + ' count as cities' }] } }, XCARDS = [];
var XMAP = { smithy: { hammerdeep: { nat: 'pt', set: 'strong' }, brightwater: { nat: null, set: 'fort' }, ironreach: { set: 'city' } }, towns: { westdelve: { set: 'city' }, steppegate: { set: 'city' } } };
var XSETUP = { smithy: { hammerdeep: { pt: [2, 0, 0] }, brightwater: null, ferrystone: { hl: [2, 0, 1] }, westdelve: { df: [2, 0, 0] }, ironreach: { df: [2, 0, 1] } } };
var XKEY = '', XORIG = {};   // XKEY: the boxes whose map is now in REG; XORIG: region -> {field: [was it there, original value]}

function xActive(G) { var out = []; if (G && G.x) for (var k in G.x) if (G.x[k]) out.push(k); return out.sort(); }
// ------------------------------------------------ heroes of a box: CHARS entries with x exist only in a war with that box (G.C has the key)
var XHERO = {};   // who comes by a Levy die: where he may stand now, or null
XBOX.oak = { n: 'The old oak', year: 2012, line: 'A tree joins the heroes of the Empire' };
CHARS.oak = { n: 'Drys the Old Oak', short: 'Drys', lv: 0, ld: 0, nat: null, still: 1, start: 'out', x: 'oak', icon: 'oak', guide: '', out: '+1 combat die when the defender stands in ' + REG.whisperwood.n + ', ' + REG.corvel.n + ' or among the Thrakans. The wood\'s cards roll one miss again. Walks 2 after the first of them. Wakes nobody. With the hidden peoples: the peoples\' die brings him too, and the wood\'s march and call roll one miss again.' };
HEROES.push('oak');
XHERO.oak = function (G) { return isOnMap(G, 'kindled') && compOnMap(G).some(function (c) { return G.C[c] === 'whisperwood'; }) ? ['whisperwood'] : null; };
function oakHome(r) { return r === 'whisperwood' || landOf(r) === 'va'; }   // only there he counts as a hero for cards
function oakWakes(G) { if (G.oakAwake) return; G.oakAwake = 1; useMap(G); log(G, 'D', CHARS.oak.short + ' has woken: he walks now', 'hero'); }
// REG holds the map of the boxes on in G. Called first by every entry point of the engine; the map is rewritten only when the set of boxes changes.
function useMap(G) {
  var act = xActive(G), key = act.filter(function (k) { return XMAP[k]; }).join('+');
  CHARS.oak.lv = G && G.oakAwake ? 2 : 0; kpLevels(G);   // levels that change in a war
  if (key === XKEY) return;
  Object.keys(XORIG).forEach(function (r) { var o = XORIG[r]; ['nat', 'set'].forEach(function (f) { if (o[f]) { if (o[f][0]) REG[r][f] = o[f][1]; else delete REG[r][f]; } }); });
  XORIG = {}; XKEY = key;
  act.forEach(function (k) {
    if (!XMAP[k]) return;
    Object.keys(XMAP[k]).forEach(function (r) {
      var e = XMAP[k][r]; XORIG[r] = XORIG[r] || {};
      ['nat', 'set'].forEach(function (f) { if (!(f in e)) return; if (!XORIG[r][f]) XORIG[r][f] = [f in REG[r], REG[r][f]]; REG[r][f] = e[f]; });
    });
  });
}
// the armies at the start: SETUP itself, or a copy where each active box replaces its regions (null deletes a region)
function setupOf(G) {
  var bx = xActive(G).filter(function (k) { return XSETUP[k]; }); if (!bx.length) return SETUP;
  var out = {}; Object.keys(SETUP).forEach(function (r) { out[r] = {}; Object.keys(SETUP[r]).forEach(function (n) { out[r][n] = SETUP[r][n].slice(); }); });
  bx.forEach(function (k) {
    Object.keys(XSETUP[k]).forEach(function (r) {
      var v = XSETUP[k][r]; if (v === null) { delete out[r]; return; }
      out[r] = {}; Object.keys(v).forEach(function (n) { out[r][n] = v[n].slice(); });
    });
  });
  return out;
}
// the reinforcements at the start, per nation: the base total (all of SETUP plus REINF) minus what setupOf(G) places
function reinfOf(G) {
  if (!xActive(G).some(function (k) { return XSETUP[k]; })) return REINF;
  var SU = setupOf(G), out = {};
  NAT_ORDER.forEach(function (n) {
    out[n] = [0, 1, 2].map(function (i) {
      var t = REINF[n][i], p = 0;
      Object.keys(SETUP).forEach(function (r) { if (SETUP[r][n]) t += SETUP[r][n][i]; });
      Object.keys(SU).forEach(function (r) { if (SU[r][n]) p += SU[r][n][i]; });
      return t - p;
    });
  });
  return out;
}
// the ids of the event cards of deck k in G: the base cards, except those an active box replaces (c.rep of an XCARDS card), then the active box cards
function deckIds(G, k) {
  var out = [];
  CARDS.forEach(function (c) {
    if (c.deck !== k) return;
    var rep = XCARDS.some(function (x) { return x.rep === c.id && !!(G.x && G.x[x.x]) && !(x.off && G.x[x.off]); });
    if (!rep) out.push(c.id);
  });
  XCARDS.forEach(function (x) { if (x.deck === k && G.x && G.x[x.x] && !(x.off && G.x[x.off])) out.push(x.id); });
  return out;
}
// a card of a box: like K() in cards.js; rep = the base card it replaces
function XK(box, rep, no, deck, type, n, cb, art, pre, eff, text, tab) {
  var b = CB[cb], c = { id: 'x' + box + '-' + deck.toLowerCase() + (no < 10 ? '0' : '') + no, no: no, deck: deck, type: type, n: cardWords(n), pre: pre || '', eff: eff, text: cardWords(text), art: art, cb: { op: cb, t: b.t, i: b.i, text: b.text }, tab: tab || null, x: box, rep: rep };
  XCARDS.push(c); CARD[c.id] = c;
}
// ------------------------------------------------ box "smithy": the six cards that replace
(function () {
  var r3 = ['r', 'r', 'r'], one = function (at, k) { return { o: 'rec', at: [at], nat: 'pt', u: [k] }; }, wild = ['rookwold', 'ashhollow', 'cinderwold'];
  XK('smithy', 'dc17', 17, 'DC', 'C', 'News from Home', 'brave', 'dc21', 'comp', [{ o: 'sepx', extra: 1 }, { o: 'if', who: ['sylwen', 'brokk'], at: ['ferrystone', 'ironreach', 'oakthrone'], q: [{ o: 'pol', nat: 'hl', wake: 1, n: 1 }, { o: 'pol', nat: 'df', n: 1 }, { o: 'pol', nat: 'gr', n: 1 }] }],
    'Send one companion or group away from the Relic, 1 region farther. Then, with {sylwen} or {brokk} in {ferrystone}, {ironreach} or {oakthrone}: the {hl} wake; they, the {df} and the {gr} step toward war.');
  XK('smithy', 'ds04', 4, 'DS', 'M', 'The Book under the Mountain', 'ground', 'ds10', '', [{ o: 'charmove' }, { o: 'if', who: 'any', at: ['ironreach', 'westdelve'], q: [{ o: 'atwar', nat: 'df' }, { o: 'rec', at: ['ironreach', 'westdelve'], withC: 1, nat: 'df', u: ['u'] }] }],
    'Move any of your companions on the map. Then, with one in {ironreach} or {westdelve}: the {df} go to war at once. Raise 1 of their units where he stands.');
  XK('smithy', 'ds19', 19, 'DS', 'M', 'Men of the Ruins', 'wall', 'ds17', '', [{ o: 'rec', near: 'brightwater', nat: 'hl', u: ['u', 'l'] }, { o: 'draw', d: 'DS', n: 1 }],
    'Raise 1 {hl} unit and 1 strategos in one region next to {brightwater}, or in it beside your army. Then draw a strategy card.');
  XK('smithy', 'ds22', 22, 'DS', 'M', 'Smiths of {ironreach}', 'valour', 'dc16', '', [{ o: 'rec', near: 'brightwater', nat: 'df', u: ['u', 'l'] }, { o: 'draw', d: 'DS', n: 1 }],
    'Raise 1 {df} unit and 1 strategos in one region next to {brightwater}, or in it beside your army. Then draw a strategy card.');
  XK('smithy', 'gs20', 20, 'GS', 'M', 'The Pits Fill Again', 'onslaught', 'gc23', '', [{ o: 'rec', at: ['guldur'], nat: 'pt', u: r3 }, { o: 'rec', at: ['peak', 'hammerdeep'], nat: 'pt', u: r3 }], 'Raise 3 Throne skutatoi in {guldur} and 3 in {peak} or in {hammerdeep}.');
  XK('smithy', 'gs22', 22, 'GS', 'M', 'Out of the Fells', 'despair', 'gs18', '', [{ o: 'either', w: ['The western hills', 'The woods round ' + REG.oakthrone.n], q: [CARD.gs22.eff, wild.map(function (r) { return one(r, 'r'); }).concat([{ o: 'rec', at: wild, nat: 'pt', u: ['e'] }])] }],
    'Raise 1 Throne skutatos in {frost}, {moor} and {hills} and 1 cataphract in {trolls}. Or 1 skutatos in {rookwold}, {ashhollow} and {cinderwold} and 1 cataphract in one of these three.');
})();
