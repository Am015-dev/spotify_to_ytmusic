// ===================== garden.js: the hummingbirds (box x6): the garden of five, the place at the left end of each of my rows, and my five tracks.
// The laptop shows all of it; the phone has a page for it and brings it up large while I choose. Drawn from the picture of the table: s.gar, pl.hm, pl.trk. =====================
var GRPC = { bee: ['#ffcf3f', '#fff0b0'], mango: ['#b06ad8', '#ecd2fa'], emerald: ['#3fae74', '#c6efd6'], topaz: ['#f0643c', '#ffd2c0'], brilliant: ['#58a8e8', '#cfe9fb'] };
var GIFT = { nectar: 'gives a nectar', card: 'gives a card', egg: 'gives an egg', row: 'gives what the row gives', advance: 'gives a step on any track' };
function groupIcon(g) {
  var c = GRPC[g][0]; return '<i class="gi">' + cSVG({
    bee: CK.p('M8 20 Q8 9 20 9 Q33 10 33 20 Q33 31 20 31 Q8 31 8 20Z', c) + CK.l('M16 10 V30 M24 10 V30', 4) + '<ellipse cx="15" cy="8" rx="8" ry="5" fill="#dff3fb" transform="rotate(-24 15 8)"/><ellipse cx="26" cy="8" rx="8" ry="5" fill="#dff3fb" transform="rotate(24 26 8)"/>',
    mango: [0, 72, 144, 216, 288].map(function (a) { return '<ellipse cx="20" cy="10" rx="6" ry="9" fill="' + c + '" transform="rotate(' + a + ' 20 20)"/>'; }).join('') + CK.c(20, 20, 4.6, '#ffcf3f'),
    emerald: CK.p('M12 4 H28 L36 13 V27 L28 36 H12 L4 27 V13Z', c) + CK.l('M14 12 H26 V28 H14Z', 2.4), topaz: CK.p('M20 3 Q35 20 32 28 Q28 37 20 37 Q12 37 8 28 Q5 20 20 3Z', c) + CK.l('M14 26 Q16 31 21 31', 2.6, '#fff'),
    brilliant: CK.p('M10 6 H30 L37 16 L20 36 L3 16Z', c) + CK.l('M3 16 H37 M14 16 L20 34 L26 16 L20 6Z', 2.2) }[g]) + '</i>';
}
function giftIcon(b) { return b === 'nectar' ? foodIcon('nectar') : b === 'card' ? '<i class="cardback"></i>' : b === 'egg' ? eggIcon() : b === 'row' ? '<i class="gi">' + cSVG(CK.p('M4 14 H22 V6 L37 20 L22 34 V26 H4Z', '#fffdf5')) + '</i>' : '<i class="gi">' + cSVG(CK.p('M20 3 L34 18 H26 V36 H14 V18 H6Z', '#ffcf3f')) + '</i>'; }
function miniHTML(id, attrs, cls, deep) {
  var b = B[id]; return '<div class="hbc ' + (cls || '') + '" role="button" tabindex="0" ' + attrs + ' style="--gc:' + GRPC[b.g][1] + '" aria-label="' + esc(b.n) + ', ' + b.g + ' group, ' + GIFT[b.ben] + '">' + artHTML('bird-' + id) + groupIcon(b.g) + '<b class="gf">' + giftIcon(b.ben) + '</b>' + (deep > 1 ? '<em class="dp">' + deep + '</em>' : '') + '</div>';
}
function humQ() { return myTurn() && G.q && G.q.h === 'hum' ? G.q.d : null; }
function humRows() { var o = {}; PP.validMoves(G, UI.view).forEach(function (m) { if (m.t === 'hum') o[m.h] = m.a; }); return o; }   // row: 'in' or 'out'
function humRow() { var d = humQ(); if (!d) return null; var o = humRows(), k = Object.keys(o); if (k.length === 1) return +k[0]; return UI.humRow != null && o[UI.humRow] ? UI.humRow : null; }
function gardenHTML(s, big) {
  return s.gar.map(function (l, i) { var id = l[l.length - 1]; return id ? miniHTML(id, 'data-a="gar" data-g="' + i + '"', '', l.length) : '<div class="hbc none" data-a="gar" data-g="' + i + '" role="button" tabindex="0" aria-label="Empty space of the garden"></div>'; }).join('') + '<button type="button" class="hbc pile" data-a="gar" data-g="-1" aria-label="Hidden hummingbirds, ' + s.garN + ' left">' + artHTML('card-back') + '<b>' + s.garN + '</b></button>';
}
var TRKW = PPX && PP.TRKPTS;
function trackHTML(p, seat, tag) {   // five lanes, one for each group; a small bird marks the steps that give one more action
  var t = p.trk; return '<div class="trk" ' + (tag || '') + '><div class="tl th"><i></i>' + PP.TRKPTS.map(function (n) { return '<span>' + String(n).replace('-', '−') + '</span>'; }).join('') + '</div>' + PP.GROUPS.map(function (g, i) {
    return '<div class="tl" data-a="lane" data-k="' + g + '" role="button" tabindex="0" style="--gc:' + GRPC[g][1] + '" aria-label="' + g + ' token at ' + PP.TRKPTS[t.pos[i]] + '">' + groupIcon(g) + PP.TRKPTS.map(function (n, k) { return '<span class="' + (k <= t.pos[i] ? 'on' : '') + '">' + (k === t.pos[i] ? '<i class="tok" style="background:' + GRPC[g][0] + '"></i>' : PP.TRKS[t.side][i].indexOf(k) >= 0 ? cSVG(CK.p('M3 22 L15 18 Q18 8 32 4 Q28 16 26 22 Q34 26 30 36 Q20 32 17 26Z', '#3f8f6a')) : '') + '</span>'; }).join('') + '</div>'; }).join('') + '</div>';
}
function drawGarden(s) {
  document.body.classList.toggle('hb', !!s.gar); if (!s.gar) { setH($('#garden'), ''); return; } var p = s.pl[UI.view];
  setH($('#garden'), '<div class="gdn">' + gardenHTML(s) + '</div>' + (isPhone() ? trackHTML(p, UI.view) : ''));
  for (var h = 0; h < 3; h++) setH($('#mat .mini[data-h="' + h + '"]'), p.hm[h] ? miniHTML(p.hm[h], 'data-a="mini" data-h="' + h + '"') : '<div class="hbc none" data-a="mini" data-h="' + h + '" role="button" tabindex="0" aria-label="Free place for a hummingbird"></div>');
}
function humLine() {   // {t, b} of the question
  var d = humQ(), h = humRow(), o = humRows(), no = d.opt ? mvBtn({ t: 'skip' }, 'No, thanks') : '';
  if (h == null) return { t: 'A hummingbird action: touch a place left of one of your rows.', b: no };
  return o[h] === 'in' ? { t: 'Attract a hummingbird to your ' + HABN[h] + ': touch one in the garden' + (d.groups ? '.' : ', or the pile.'), b: no } : { t: 'Return the ' + HABN[h] + ' hummingbird: touch a space of the garden to lay it on.', b: no };
}
function stepLine() { var o = G.q.d.opts; return { t: G.q.d.why === 'out' ? 'Step up for the bird you returned, or for the one below?' : 'One step up: which token?', b: o.map(function (g) { return mvBtn({ t: 'step', g: g }, groupIcon(g) + '<em>' + cap1(g) + '</em>', 'sm pay'); }).join('') }; }
function lightHum(add) {
  var Q = G.q; if (Q.h === 'step') { Q.d.opts.forEach(function (g) { add('.trk .tl[data-k="' + g + '"]'); }); return; }
  var h = humRow(), o = humRows(); if (h == null || Object.keys(o).length > 1) Object.keys(o).forEach(function (r) { add('.mini[data-h="' + r + '"]>*'); }); if (h == null) return;
  PP.validMoves(G, UI.view).forEach(function (m) { if (m.t === 'hum' && m.h === h) add('.gdn>[data-g="' + m.g + '"]'); });
}
function touchHum(a, t) {   // true = the touch was for the hummingbirds
  var Q = myTurn() && G.q; if (a === 'lane') { if (Q && Q.h === 'step' && Q.d.opts.indexOf(t.dataset.k) >= 0) human({ t: 'step', g: t.dataset.k }); else nope(t, 'Returned hummingbirds move this token'); return true; }
  if (a !== 'gar' && a !== 'mini') return false; var d = humQ(), h = humRow();
  if (a === 'mini') { if (d && humRows()[t.dataset.h]) { UI.humRow = +t.dataset.h; render(); } else nope(t, t.classList.contains('none') ? 'Use this row to attract one' : 'Use this row to return it'); return true; }
  if (!d) { nope(t, t.classList.contains('none') ? 'Empty: filled when the turn ends' : +t.dataset.g < 0 ? 'Hidden hummingbirds' : cap1(GIFT[B[S().gar[+t.dataset.g].slice(-1)[0]].ben])); return true; }
  if (h == null) { nope(t, 'First touch one of your rows'); return true; }
  var m = PP.validMoves(G, UI.view).filter(function (x) { return x.t === 'hum' && x.h === h && x.g === +t.dataset.g; })[0]; if (!m) { nope(t, 'Not this one now'); return true; } UI.humRow = null; human(m); return true;
}
// the phone: garden, my three places and my tracks come up over my cards while I choose
function humSheet() {
  var el = $('#humbig'), Q = myTurn() && G.q, on = G && G.hb && isPhone() && Q && (Q.h === 'hum' || Q.h === 'step'); el.hidden = !on; if (!on) return; var s = S(), l = Q.h === 'hum' ? humLine() : stepLine(), p = s.pl[UI.view];
  if (matchMedia('(orientation:landscape)').matches && UI.undo.length && (l.b || '').indexOf('data-a="undo"') < 0) l = { t: l.t, b: (l.b || '') + aBtn('undo', 'Undo') };   // on its side the picker covers the line, so Undo comes with it
  if (Q.h === 'step') { setH(el, '<div class="mt"><b>' + esc(l.t) + '</b>' + (l.b || '') + '</div>' + trackHTML(p, UI.view)); return; }
  setH(el, '<div class="mt"><b>' + esc(l.t) + '</b>' + l.b + '</div><div class="gdn">' + gardenHTML(s) + '</div><div class="hs"><div class="ht">' + [0, 1, 2].map(function (h) { return '<div class="mini" data-h="' + h + '" data-row="' + cap1(HABN[h]) + '">' + (p.hm[h] ? miniHTML(p.hm[h], 'data-a="mini" data-h="' + h + '"', humRow() === h ? 'on' : '') : '<div class="hbc none' + (humRow() === h ? ' on' : '') + '" data-a="mini" data-h="' + h + '" role="button" tabindex="0"></div>') + '</div>'; }).join('') + '</div>' + trackHTML(p, UI.view) + '</div>');
}
