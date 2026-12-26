// "Boxes and cards" (shell/gx-boxes.js): every box of coverage.json, its cards and pieces from the game's own tables.
var BXP = (function () {
  var R3q = Math.sqrt(3), seq = 0;
  var ids = function (a) { return a.map(function (c) { return String(c.id); }); };
  var svg = function (vb, f, h) { return '<svg viewBox="' + vb + '" aria-hidden="true">' + ART.defs(f) + h + '</svg>'; };
  var box = function (fn, vb) { var f = 'bx' + (seq++); return svg(vb || '0 0 30 30', f, fn(f)); };
  function board(s) {   // one empty valley side, drawn from the engine's own hex list
    var C = E.cells(s), r = 30, a = [1e9, 1e9, -1e9, -1e9], h = '', f = 'bx' + (seq++), dry = s === 'D';
    var at = function (c, row) { var x = c * 1.5 * r, y = r * R3q * (row + (c & 1 ? .5 : 0)); a = [Math.min(a[0], x - r), Math.min(a[1], y - r), Math.max(a[2], x + r), Math.max(a[3], y + r)]; return [x, y]; };
    C.list.forEach(function (k) { var p = at(C.pos[k][0], C.pos[k][1]), d = dry && !MF.FRESH.D[k]; h += '<polygon points="' + ART.hexPts(p[0], p[1], r - 1.5) + '" fill="' + (d ? '#cbb391' : '#e9efcf') + '" stroke="#6f9143"/>' + (d ? ART.cracks(p[0], p[1], r).replace('class="crk"', 'fill="none" stroke="#7d6040" stroke-width="1.8"') : ''); });
    Object.keys((MF.HOLES || {})[s] || {}).forEach(function (k) { var q = k.split(',').map(Number), p = at(q[0], q[1]); h += ART.pit(p[0], p[1], r - 2); });
    return svg([a[0] - 4, a[1] - 4, a[2] - a[0] + 8, a[3] - a[1] + 8].join(' '), f, h);
  }
  var SIDE = { A: 'A river scores: your longest river counts.', B: 'Water splits islands: each island scores.', C: '26 hexes around a pit where nothing can lie. A building scores 8, but 4 different colours must touch it; with 3 it scores 0.', D: '25 hexes, 18 of them dry. Water next to a dry hex wakes it up. Trees score 2, 4 or 9 by height and 0 on a hex still dry at the end. Fields score 6 for a group of 2 or more with one hex not dry.' };
  var sideName = function (s) { return 'Side ' + s + ': ' + MF.SIDES[s]; };
  var DIRW = ['lower right of', 'upper right of', 'above', 'upper left of', 'lower left of', 'below'];
  var what = function (n) { return n === 'water' ? 'water' : n === 'field' ? 'field' : n === 'build' ? 'building' : n === 'trunk1' ? 'one trunk alone' : n === 'red1' ? 'one red token alone' : (n.indexOf('mount') === 0 ? 'mountain' : 'tree') + ' of height ' + n.slice(-1); };
  var habitat = function (p) { return p.map(function (h, i) { return (i ? DIRW[h.d] + ' it: ' : '') + what(h.n) + (h.cube ? ' (the home)' : ''); }).join('; then ') + '. Turn it any way.'; };
  function pat(id) { var s = cardSVG(id, null, true); return s.split('k' + id + 'b').join('bx' + (seq++)); }
  function card(id) {
    if (MF.SIDES[id]) return { n: sideName(id), ty: 'Valley board side', pic: board(id), x: SIDE[id] };
    var alt = String(id).indexOf('pic') === 0, n = +String(id).replace('pic', ''), c = E.card(n), old = c.an;
    if (n === 13 || n === 39) c.an = n === 13 ? (alt ? 'rabbit2' : 'rabbit') : (alt ? 'barn-owl2' : 'barn-owl');
    var pic = pat(n); c.an = old;
    var o = { n: c.name, pic: pic, y: [['Habitat', habitat(c.pat)]] };
    if (c.echo) { o.ty = 'Echo card'; o.x = 'Take it instead of an animal. Each of its 2 blocks scores 2 alone, or 5 on a hex with an animal or spirit block, whichever came first.'; }
    else if (c.pts) { o.ty = n > 50 ? 'Animal card, three colours' : 'Animal card'; o.x = 'The animal lives where its picture is.' + (n > 50 ? ' The habitat may also be mirrored.' : '') + ' Each animal you settle uncovers the next number; you score the highest one.'; o.y.push(['Points', c.pts.join(', ')]); }
    else { o.ty = 'Spirit card'; o.x = 'Settle the spirit once. Its bonus counts at the end.'; o.y.push(['Bonus', spiritText(c.sc)]); }
    if (n === 43) o.foot = ['The habitat of this card is our own: the printed one is on no public picture.'];
    if (n === 59) o.foot = ['The third token of this habitat is hidden on every public picture: the building is our own choice.'];
    if (alt) { o.n += ', second picture'; o.foot = ['Our own second drawing. It changes no rule.']; }
    return o;
  }
  var tile = function (col, pic, name, text) { return '<div style="--mc:' + col + '">' + pic + '<span><b>' + name + '</b><span>' + text + '</span></span></div>'; };
  var TOK = { water: 'Water', mount: 'Mountain', trunk: 'Trunk', leaf: 'Leaves', field: 'Field', build: 'Building' };
  var baseTiles = function () {
    return ['A', 'B'].map(function (s) { return tile('#6f9143', board(s), sideName(s), E.cells(s).list.length + ' hexes. ' + SIDE[s]); }).join('') +
      MF.COLS.map(function (c) { return tile('#7a4d22', box(function () { return ART.token(c, 15, 15, 14); }), TOK[c] + ' tokens', MF.BAG[c] + ' in the pouch'); }).join('');
  };
  var G1 = function (k, l, list, note) { return { k: k, l: l, ids: list, note: note }; };
  var B = [
    { b: 'base', n: 'Base box', d: '32 animals, 10 spirits, two valley sides', book: 42, tilesN: 8, tiles: baseTiles, groups: function () { return [G1('animal', 'Animal cards', ids(MF.CARDS)), G1('spirit', 'Spirit cards', ids(MF.SPIRITS), 'Spirit cards are switched on or off under Game options.')]; },
      p: 'Also printed: the pouch, the central board, 75 animal cubes, 4 spirit cubes, 4 scoring reminder cards, a score pad and the rule book. Here the cubes never run out (they are drawn as needed), the Scoring panel replaces the reminder cards, the result screen replaces the pad and the Rules pages replace the book.' },
    { b: 'x1', n: 'Launch gift', d: 'An 11th spirit card and clear pawns', k: ['gift'], book: 1, tilesN: 1, tiles: function () { return tile('#6a4496', box(function (f) { return ART.pawn('gorilla', 15, 19, 18, f); }), 'Clear spirit pawns: 4', 'They stand in for the spirit cubes. Looks only.'); }, groups: function () { return [G1('spirit', 'Spirit card', [String(MF.GIFT.id)])]; } },
    { b: 'x2', n: 'Second rabbit picture', d: 'Another picture for one card. One setting with the second owl', k: ['pics'], book: 1, groups: function () { return [G1('pic', 'Second picture', ['pic13'])]; } },
    { b: 'x3', n: 'Three-colour homes', d: '10 animals that want three colours', k: ['three'], book: 10, groups: function () { return [G1('animal', 'Animal cards', ids(MF.THREE))]; }, p: 'The printed mirror reminder card is a page of the Rules here.' },
    { b: 'x4a', n: 'Refuges', d: '10 tiles with stacks of their own', k: ['refuge'], book: 10, what: 'tiles', groups: function () { return [G1('refuge', 'Refuge tiles', MF.REFUGE.map(function (t) { return 'r' + t.id; }))]; }, p: 'The score pad line for refuges is on the result screen.' },
    { b: 'x4b', n: 'New valleys C and D', d: 'Two more board sides: city and dry land', book: 2, what: 'board sides', inL: 'choose side', inT: 'chosen under Game options, Board side', groups: function () { return [G1('side', 'Board sides', Object.keys(MF.BOARDS).filter(function (s) { return s > 'B'; }))]; }, p: 'Printed as 4 double-sided boards, one per player; here every player gets the side chosen. The Scoring panel replaces the 4 reminder cards.' },
    { b: 'x4c', n: 'Echo cards', d: '10 cards with blocks that like company', k: ['echo'], book: 10, tilesN: 1, tiles: function () { return tile('#1d6f68', box(function (f) { return ART.cube('echo', 15, 16.5, 24, '#a5e3dc', f); }), 'Echo blocks: 20', '2 for each echo card.'); }, groups: function () { return [G1('echo', 'Echo cards', ids(MF.ECHO))]; } },
    { b: 'x5', n: 'Second owl picture', d: 'Another picture for one card. One setting with the second rabbit', k: ['pics'], book: 1, groups: function () { return [G1('pic', 'Second picture', ['pic39'])]; } }];
  function refuge(id) {
    var t = E.tile(+id.slice(1));
    return { n: t.name, ty: 'Refuge tile', pic: box(function () { return ART.pileIcon(t.st, 'bx' + (seq++), true); }, '0 0 60 56'), x: 'Build it from the ground up on one hex. Finished, it scores 3 for each ' + twoCols(t) + ' next to it. The last block of a ' + twoCols(t) + ' animal card may move in, habitat or not.', y: [['Stack, from the ground', t.st.map(function (c) { return TOK[c].toLowerCase(); }).join(', ')]] };
  }
  var cfg = function () { return UI.setup || (UI.setup = Object.assign({ mode: 'quick', ai: 'easy', np: 2 }, boxesLoad())); };
  return GXBOX({ boxes: B, tilesL: 'Boards and pieces', card: function (id) { return String(id).charAt(0) === 'r' ? refuge(id) : card(id); },
    get: function (k) { return k === 'pics' ? !!UI.prefs.pics : !!cfg()[k]; },
    put: function (k, v) { if (k === 'pics') { UI.prefs.pics = v; picPref(); return; } var c = cfg(); c[k] = v ? '1' : ''; if (k === 'gift' && v) c.spirits = true; },
    save: function () { boxesSave(cfg()); try { localStorage.setItem('mf_prefs', JSON.stringify(UI.prefs)); } catch (e) { } },
    title: function () { return !$('#start').hidden; },
    render: function () { if (!$('#start').hidden) showTitle(); else if (G) render(); },
    play: function () { var b = $('#goB'); if (b) b.click(); } });
})();
