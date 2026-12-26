// ===================== "Boxes and cards" (shell/gx-boxes.js) for this game: every piece, box by box =====================
// book = the published number of different pieces (coverage.json); copies are told on the card, not counted twice.
// The switches are the game's own (extras.js: button box, small ribbon, paper rival).
var BXP = (function () {
  'use strict';
  var R = function (n) { return Array.from({ length: n }, function (_, i) { return i; }); };
  var T = function (t, L) { return L.map(function (x) { return t + ':' + x; }); };
  var W = function (n, a, b) { return n + ' ' + (n === 1 ? a : b); };
  var GR = {
    base: function () { return [
      { k: 'p', l: 'Patches', ids: T('p', PATCHES.map(function (p) { return p.id; })) },
      { k: 'b', l: 'Boards and pieces', ids: ['quilt', 'track', 'leather', 'seven', 'marker', 'me', 'opp'] }]; },
    x1: function () { return [{ k: 'x', l: 'Nicer pieces', ids: ['bbutton', 'black', 'grey', 'spool'] }]; },
    x2: function () { return [{ k: 'r', l: 'Card', ids: ['ribbon'] }]; },
    x3: function () { return [['plain', 'Hidden deck', 'Its backs show nothing.'], ['plan', 'Open deck', 'Its backs show what it can pay next.']].map(function (d) { return { k: d[0], l: d[1], note: d[2], ids: T(d[0], R(SOLO_CARDS[d[0]].length)) }; }); }
  };
  var img = function (u) { return '<img alt="" src="' + u + '">'; };
  var draw = function (n, w, h) { return img(CLOTH.url(n, w, h)); };
  function shape(pid) { // the patch as the table draws it; a canvas of the cloth look travels as a picture
    var e = patchShape(pid, '', 18); e.querySelectorAll('canvas').forEach(function (c) { var i = new Image(); i.src = c.toDataURL(); i.alt = ''; i.className = c.className; i.style.cssText = c.style.cssText; c.replaceWith(i); }); return e.outerHTML;
  }
  function track() { return '<span class="swt">' + R(SW_BASE.TRACK + 1).map(function (i) { return '<i>' + (SW_BASE.BTN_SPOTS.indexOf(i) >= 0 ? btnIc(1) : SW_BASE.LEATHER_SPOTS.indexOf(i) >= 0 ? img(artUrl('icon-leather') || CLOTH.url('leather:8a5a2e', 24)) : '') + '</i>'; }).join('') + '</span>'; }
  var face = function (html) { return '<span class="swf">' + html + '</span>'; };
  // which solo cards were read from a public picture (solo.js, coverage.json); all other values are our own
  var READ = { 'plain:0': 'all', 'plain:1': 'all', 'plan:0': 'all', 'plain:2': 'part', 'plain:3': 'part' };
  function card(id) {
    var a = id.split(':'), t = a[0];
    if (t === 'p') { var p = PATCHES[+a[1]]; return { n: p.name, ty: 'Patch, ' + W(p.n, 'square', 'squares'), face: face(shape(p.id)), x: patchText(p), foot: ['You can turn and flip it when you place it.'] }; }
    if (t === 'plain' || t === 'plan') { var c = SOLO_CARDS[t][+a[1]]; return { n: 'Paper rival card ' + (+a[1] + 1), ty: (t === 'plan' ? 'Open deck' : 'Hidden deck') + (READ[id] === 'all' ? ', read from a public picture' : READ[id] ? ', partly read from a public picture' : ', our own values'), face: face(XT.card(c, '').outerHTML), x: 'It can pay ' + W(c[0], 'button', 'buttons') + '. When it has a choice it goes by: ' + c[1].split('').map(XT.ruleName).join(', then ').toLowerCase() + '. Every button spot it passes this turn pays it ' + c[2] + '.' }; }
    var one = {
      quilt: ['Quilt board', 'Board, 2 in the box, one for each player', face('<span class="swq">' + R(81).map(function () { return '<i></i>'; }).join('') + '</span>'), 'Your own ' + SW.N + ' by ' + SW.N + ' quilt. Sew patches on it. Every square still empty at the end costs ' + SW.EMPTY_PEN + ' points.'],
      track: ['Time board', 'Board', face(track()), SW_BASE.TRACK + ' spaces after the start. The token further back plays. Pass a button spot (' + SW_BASE.BTN_SPOTS.length + ' on the track) and your patches pay you. Pass a leather patch first to sew it on.'],
      leather: ['Leather patch', 'One square, ' + SW_BASE.LEATHER_SPOTS.length + ' in the box', face(img(artUrl('icon-leather') || CLOTH.url('leather:8a5a2e', 48))), 'The first player to pass its space on the time board takes it and sews it on any empty square at once.'],
      seven: ['7×7 bonus tile', 'Bonus, 1 in the box', face(artUrl('bonus-tile') ? img(artUrl('bonus-tile')) : bonusIc()), 'The first player to fill a full ' + SW_BASE.BONUS_SIZE + ' by ' + SW_BASE.BONUS_SIZE + ' area takes it: ' + SW_BASE.BONUS_PTS + ' points.'],
      marker: ['Neutral marker', 'Marker, 1 in the box', face(draw('needle', 26, 96)), 'It stands in the circle of patches. Only the ' + SW_BASE.OFFER + ' patches after it are for sale; it moves to where the taken patch lay.'],
      me: ['Your time token', 'Token', face(img(artUrl('token-me') || CLOTH.url('spool', 48))), 'Moves forward on the time board by the time a patch takes, or just past the other token when you advance.'],
      opp: ['The other time token', 'Token', face(img(artUrl('token-opp') || CLOTH.url('pincushion', 48))), 'When both stand on one space, the one on top moves first.'],
      bbutton: ['Blue button tokens', '50 in the box', face(draw('button:3f74b5', 48)), 'Blue buttons wherever a button token stands or flies. How many you have is a number beside it.'],
      black: ['Black leather patch', '3 in the box', face(draw('leather:3a3532', 48)), 'The first three leather squares sewn on are black. A look only.'],
      grey: ['Grey leather patch', '2 in the box', face(draw('leather:8d8f93', 48)), 'The last two leather squares sewn on are grey. A look only.'],
      spool: ['Spool of thread', 'Marker, 1 in the box', face(draw('spool:3f74b5', 48)), 'Your marker on the time track. A look only.'],
      ribbon: ['Small ribbon card', 'Bonus card, 1 in the box', face(XT.ribbon()), 'The first player to fill a full 5 by 5 area takes it, and from then on chooses from the first 4 patches after the marker, not 3. It gives no points.']
    }[id];
    return { n: one[0], ty: one[1], face: one[2], x: one[3] };
  }
  var box = function (b, n, d, k, book, p) { return { b: b, n: n, d: d, k: k, book: book, p: p, what: 'pieces', groups: GR[b] }; };
  var B = [
    box('base', 'Base box', 'The patches, two quilt boards, the time board and the tokens.', null, 44, 'Missing: the button tokens of value 1, 5, 10 and 20 (32, 12, 5 and 1 of them). The game counts your buttons as a number, so there are no tokens to show.'),
    box('x1', 'The button box', 'Nicer pieces. No rule changes.', ['box'], 4),
    box('x2', 'The small ribbon card', 'One more bonus, for the first full 5×5.', ['five'], 1),
    box('x3', 'The paper rival', 'Play alone against a deck of cards.', ['solo'], 24, 'Five levels, chosen with the deck on the Play screen. The printed values of all 24 cards are not public: 3 cards are read in full from public pictures, 2 in part, the rest are our own values.')];
  return GXBOX({ boxes: B, card: card, open: '[data-a="boxes"]', get: XT.has, put: XT.put, save: function () { if (G && UI.started && $('#start').hidden) render(); }, title: function () { return !$('#start').hidden; }, render: function () { if (!$('#start').hidden) showStart(); }, play: function () { var b = $('#start [data-a="start"]'); if (b) b.click(); } });
})();
