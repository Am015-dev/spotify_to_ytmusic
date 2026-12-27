// boxes: "Maps and options", the page behind the title button: which boxes, which map, which other rules, and the ways to play beside the number of players.
// The first visit is the base box; "All extras" turns every finished box on; the choice is remembered (key opt2). A new option = one line in OPTS (its key goes straight into VT.newGame).
// box: 1 = on by default and counted as an extra; alt = the other form of a box that is on; the rest are other rules of the base box
var OPTS = [
  { k: 'salt', box: 1, n: 'Salt', t: 'Salt cities. Salt stands for any other good.' },
  { k: 'forum', box: 1, n: 'Forum tiles', t: 'Start with a blue tile. Each Herald takes one more.' },
  { k: 'forum8', box: 1, n: 'Eight more tiles', t: 'Mixed into the forum. Alone: one blue tile each, or both green ones.' },
  { k: 'fish', box: 1, n: 'Fish market', t: 'Regions give fish. Pay fish at the harbour stalls before your card.' },
  { k: 'venus', box: 1, n: 'Partner cards', t: 'The Scholar, two-in-one cards and the seventh patron.' },
  { k: 'hill', alt: 1, n: 'Hillside market', t: 'The other side of the fish market board. Only one side can be used.' },
  { k: 'wine', alt: 1, n: 'Wine display', t: 'The other side of the card display: slots 4 to 7 also ask for wine.' },
  { k: 'auction', alt: 1, n: 'Tile auction', t: 'Bid points for your first forum tile, instead of getting one.' },
  { k: 'early', n: 'Early scoring', t: 'Your first Herald counts your points. Best gets 2 coins, second 1.' },
  { k: 'rich', n: 'Coins instead of goods', t: 'Start with an empty storehouse and 25 coins or more.' }];
// ways to play for a number of players: the first one is the normal one. Offered on the title, never forced
var WAYS = { solo: { np: [1], n: 'Against Nemo', o: 'lone' }, camp: { np: [1], n: 'Campaign', o: 'lone' }, vs: { np: [2, 3, 4, 5], n: 'Free for all' }, coop: { np: [2], n: 'Team against Nemo', o: 'lone' }, third: { np: [2], n: 'Nemo as third', o: 'third' }, team: { np: [4, 6], n: 'In teams', o: 'team' } };
function waysNow() { return Object.keys(WAYS).filter(function (w) { return WAYS[w].np.indexOf(UI.np) >= 0; }); }
// games with Nemo remember their own choice (key optnemo): the fish market and salt make him far too strong (the computer won 2 and 8 of 24 games, 10 without a box, 14 with the forum tiles)
var NEMO_OFF = { fish: 'Off here: Nemo gets much stronger with it. ', salt: 'Off here: Nemo gets stronger with it. ' };
function nemoWay(w) { return !!(WAYS[w] && (WAYS[w].o === 'lone' || WAYS[w].o === 'third')); }
function optKey() { return nemoWay(UI.way) ? 'optnemo' : 'opt2'; }
function loadSet() { UI.opt = {}; OPTS.forEach(function (o) { UI.opt[o.k] = 0; });   // a newcomer starts with the base box
  if (nemoWay(UI.way)) for (var k in NEMO_OFF) UI.opt[k] = 0; try { Object.assign(UI.opt, JSON.parse(LS.get(optKey()))); } catch (e) { } }
function setWay(w) {   // the way decides about Nemo and teams
  var l = waysNow(), was = UI.way; UI.way = l.indexOf(w) >= 0 ? w : l[0]; if (!was || nemoWay(was) !== nemoWay(UI.way)) loadSet(); ['lone', 'third', 'team'].forEach(function (k) { UI.opt[k] = WAYS[UI.way].o === k ? 1 : 0; }); UI.opt.camp = UI.way === 'camp' ? 1 : 0;
}
function allBoxes() { OPTS.forEach(function (o) { UI.opt[o.k] = o.box ? 1 : 0; }); }
function saveOpts() { LS.set(optKey(), JSON.stringify(UI.opt)); LS.set('way', UI.way); LS.set('np', UI.np); }
function loadOpts() {
  UI.map = LS.get('map') || null; UI.np = +LS.get('np') || 2; if (seatChoices().indexOf(UI.np) < 0) UI.np = 2; setWay(LS.get('way'));
}
function shut(k) { return k === 'venus' && (UI.opt.team || UI.opt.lone || UI.opt.third) ? 'Rests here: ' + (UI.opt.team ? 'teams have their own cards.' : 'these cards are not made for games with Nemo.') : ''; }
function optsOn() { return OPTS.filter(function (o) { return UI.opt[o.k] && !shut(o.k); }); }
function seatChoices() { return [1, 2, 3, 4, 5, 6]; }
function mapList() { return D.mapsFor(UI.np).filter(function (m) { return !D.MAPS[m].SEAS || !(UI.opt.lone || UI.opt.third); }); }   // Nemo has no rules for the Open Sea
function mapNow() { var m = mapList(); return m.indexOf(UI.map) >= 0 ? UI.map : m[0]; }   // a surprise shows the first map until the game starts
function drawMap() { var m = mapList(); return UI.map === 'any' ? m[Math.floor(Math.random() * m.length)] : mapNow(); }
function boxLine() {
  var on = optsOn(), b = on.filter(function (o) { return o.box || o.alt; }), r = on.filter(function (o) { return !o.box && !o.alt; }), low = function (o) { return o.n.toLowerCase(); };
  return (b.length ? 'With ' + word(b.length, 'extra', 'extras') + ': ' + b.map(low).join(', ') + '.' : 'Base box only.') + (r.length ? ' Rules: ' + r.map(low).join(', ') + '.' : '');
}
function showBoxes() {
  var maps = mapList(), now = UI.map === 'any' ? 'any' : mapNow();
  var sw = function (o) { var no = shut(o.k); return '<button type="button" class="bx" role="switch" data-opt="' + o.k + '" aria-checked="' + (!!UI.opt[o.k] && !no) + '"' + (no ? ' disabled' : '') + '><b>' + o.n + ': ' + (UI.opt[o.k] && !no ? 'on' : 'off') + '</b><span>' + (no || (!UI.opt[o.k] && nemoWay(UI.way) && NEMO_OFF[o.k] || '') + o.t) + '</span></button>'; };
  drawer('Maps and options', '<p class="lead">' + boxLine() + '</p><div class="seg"><button type="button" id="bxnone">Base box only</button><button type="button" id="bxall">All extras</button></div>' +
    '<div class="bxs">' + OPTS.filter(function (o) { return o.box || o.alt; }).map(sw).join('') + '</div>' +
    '<h3 class="ph">Map for ' + word(UI.np, 'player', 'players') + '</h3><div class="bxs" role="radiogroup" aria-label="Map">' + maps.map(function (m) {
    return '<button type="button" class="bx" role="radio" data-map="' + m + '" aria-checked="' + (m === now) + '"><b>' + D.mapName(m) + '</b><span>' + D.MAPS[m].PROVS.length + ' regions, ' + D.MAPS[m].CITIES.filter(function (c) { return c.L; }).length + ' cities' + (D.MAPS[m].t ? '. ' + D.MAPS[m].t : '') + '</span></button>'; }).join('') +
    (maps.length > 1 ? '<button type="button" class="bx" role="radio" data-map="any" aria-checked="' + (now === 'any') + '"><b>Surprise me</b><span>One of these ' + maps.length + ' maps, drawn when you start</span></button>' : '') + '</div>' + levelHTML() +
    '<h3 class="ph">Other rules of the base box</h3><div class="bxs">' + OPTS.filter(function (o) { return !o.box && !o.alt; }).map(sw).join('') + '</div>');
  var dr = $('#drawer'), again = function (sel) { saveOpts(); var y = dr.querySelector('.panel').scrollTop; showTitle(); showBoxes(); dr.querySelector('.panel').scrollTop = y; var b = $('#drawer ' + sel); if (b) b.focus({ preventScroll: true }); };
  $('#bxnone').onclick = function () { OPTS.forEach(function (o) { UI.opt[o.k] = 0; }); UI.map = null; LS.set('map', ''); again('#bxnone'); };
  $('#bxall').onclick = function () { allBoxes(); again('#bxall'); };
  dr.querySelectorAll('[data-lv]').forEach(function (b) { b.onclick = function () { UI.opt.lvl = +b.getAttribute('data-lv'); again('[data-lv="' + UI.opt.lvl + '"]'); }; });
  dr.querySelectorAll('[data-map]').forEach(function (b) { b.onclick = function () { UI.map = b.getAttribute('data-map'); LS.set('map', UI.map); again('[data-map="' + UI.map + '"]'); }; });
  dr.querySelectorAll('[data-opt]').forEach(function (b) { b.onclick = function () {
    var k = b.getAttribute('data-opt'), on = UI.opt[k] = UI.opt[k] ? 0 : 1;
    if (on && k === 'fish') UI.opt.hill = 0; if (on && k === 'hill') UI.opt.fish = 0;   // two sides of one board
    if (on && k === 'auction' && !UI.opt.forum && !UI.opt.forum8) UI.opt.forum = 1; if (!UI.opt.forum && !UI.opt.forum8) UI.opt.auction = 0;   // no tiles, nothing to bid for
    again('[data-opt="' + k + '"]'); }; });
}
// the first time a piece of a box matters: one line under the prompt, once on this device, one per turn; its rule page is one tap away
var FIRSTS = [
  { k: 'fish', p: 'fish', t: 'New: fish. Pay it at the market stalls.', on: function (pi) { return !G.pend && G.mk && stallsNow(pi).length; } },
  { k: 'tile', p: 'forum2', t: 'New: you own a forum tile. The Forum button shows it.', on: function (pi) { return !G.pend && G.forum && !G.auc && (G.pl[pi].tiles || []).length; } },
  { k: 'again', p: 'partners', t: 'New: the Scholar. He repeats the card you played last.', on: function (pi) { return !G.pend && G.pl[pi].disc.length && G.pl[pi].hand.indexOf(D.SCHOLAR) >= 0; } },
  { k: 'salt', p: 'salt', t: 'New: salt. It stands for any good you lack.', on: function (pi) { return G.pl[pi].goods.salt > 0; } }];
function firstNote() {   // called by renderPrompt (ui3.js)
  if (!G || G.phase !== 'play' || UI.learn || UI.busy || testing() || UI.sel != null || window.GXST_LESSON()) return; var pi = VT.sideToAct(G); if (!isHuman(pi)) return;
  var at = G.seed + ':' + G.turn, f = UI._first && UI._first.at === at ? UI._first.f : null, seen = (LS.get('firsts') || '').split(',');
  if (!f) { f = FIRSTS.filter(function (x) { return seen.indexOf(x.k) < 0 && x.on(pi); })[0]; if (!f) return; UI._first = { at: at, f: f }; LS.set('firsts', seen.concat(f.k).filter(Boolean).join(',')); }
  else if (!f.on(pi)) return;
  ['#prompt small', '#ptrow'].forEach(function (q) { var e = $(q); if (e) e.remove(); });   // it takes the place of the other small line and of the points row
  $('#prompt').insertAdjacentHTML('beforeend', '<small class="first">' + f.t + ' <button type="button" class="lnk" data-gxr-open="' + f.p + '">Rule</button></small>');
}
