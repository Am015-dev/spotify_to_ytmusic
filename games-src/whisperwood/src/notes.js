// notes.js: my notebook (what I crossed out for each keeper) and the list of what happened (WWNotes). Nothing is ever crossed out by the game itself.
(function () { 'use strict';
var P = WWPuzzle, S = WWSigns, $ = function (s) { return document.querySelector(s); }, X = null, side = false, tab = 0, open = false;
var wide = function () { return innerWidth >= 1000; };
// X = { G, me: my voices, others: [voices], skin(v), cross: {v: {clue: 1}}, fit: null or Set of clues true on the touched hex, change() }
function base() { return P.CLUES.filter(function (c) { return !c.neg && (X.G.deep || c.near !== 'coal'); }).map(function (c) { return c.id; }); }
function mineOf(id) { return X.me.filter(function (v) { return X.G.voices[v].clue === id; })[0]; }
function cell(v, id, label) { var on = X.cross[v] && X.cross[v][id], k = X.skin(v), n = S.name(k === 4 && X.G.seats === 2 ? 0 : X.G.voices[v].seat); return '<button type="button" class="nc' + (on ? ' out' : '') + '" data-v="' + v + '" data-c="' + id + '" aria-pressed="' + !!on + '" aria-label="' + S.esc((on ? 'Crossed out for ' : 'Open for ') + n + ': ' + S.clueText(id)) + '" style="--k:' + S.KEEP[k][1] + '">' + (label || '') + '<i></i></button>'; }
function draw(x) { if (x) X = x; if (!X) return; X.neg = side; var b = $('#book'), G = X.G, list = base(), h = '', top = b.querySelector('.nl') ? b.querySelector('.nl').scrollTop : 0; if (tab >= X.others.length) tab = 0;
  b.classList.toggle('deep', G.deep); b.classList.toggle('many', X.others.length > 2); b.classList.toggle('most', X.others.length > 3); b.classList.toggle('open', open || wide());
  var row = function (id) { return (X.fit && X.fit.has(id) ? ' fit' : '') + (mineOf(id) != null ? ' mine' : ''); };
  if (wide()) {
    h = '<h2>My notebook</h2>' + (G.deep ? '<div class="n01"><button type="button" data-neg="0" aria-pressed="' + !X.neg + '">The clue is</button><button type="button" data-neg="1" aria-pressed="' + !!X.neg + '">The clue is not</button></div>' : '') + '<div class="nh"><span>' + (X.fit ? 'Yellow: true on this hex' : 'Tap to cross out') + '</span>' + X.others.map(function (v) { return '<span class="nk" title="' + S.name(G.voices[v].seat) + '">' + S.badge(X.skin(v)) + '</span>'; }).join('') + '</div><div class="nl">';
    list.forEach(function (id) { var cid = X.neg && G.deep ? '!' + id : id; h += '<div class="nr' + row(cid) + '"><span class="np">' + S.cluePic(cid) + '<span>' + S.clueShort(id) + '</span></span>' + (mineOf(cid) != null ? '<em>yours</em>' : X.others.map(function (v) { return cell(v, cid); }).join('')) + '</div>'; });
    h += '</div>';
  } else {
    var v = X.others[tab], neg = X.neg && G.deep;
    h = '<div class="nt" role="tablist">' + X.others.map(function (o, i) { return '<button type="button" role="tab" aria-selected="' + (i === tab) + '" data-tab="' + i + '">' + S.badge(X.skin(o)) + S.name(G.voices[o].seat) + '</button>'; }).join('') + (G.deep ? '<button type="button" class="ng" data-neg="1" aria-pressed="' + !!neg + '">' + (neg ? 'is not' : 'is') + '</button>' : '') + '<button type="button" class="x" data-shut="book" aria-label="Close the notebook">×</button></div><div class="nl">';
    list.forEach(function (id) { var cid = neg ? '!' + id : id, on = X.cross[v] && X.cross[v][cid], mine = mineOf(cid) != null; h += '<button type="button" class="chip' + (on ? ' out' : '') + row(cid) + '" ' + (mine ? 'disabled' : 'data-v="' + v + '" data-c="' + cid + '"') + ' aria-pressed="' + !!on + '">' + S.cluePic(id) + '<span>' + (mine ? 'yours' : S.clueShort(id)) + '</span></button>'; });
    h += '</div>'; }
  if (X.say) h = '<div class="nn"><p>' + X.say.text + '</p>' + (X.say.go ? '<button type="button" class="btn go" data-said="1">' + X.say.go + '</button>' : '') + '</div>' + h;
  b.innerHTML = h; if (b.querySelector('.nl')) b.querySelector('.nl').scrollTop = top; }
function tap(e) { var t = e.target.closest('[data-c],[data-tab],[data-neg],[data-shut],[data-said]'); if (!t || !X) return; if (t.dataset.said) return X.change('said'); if (t.dataset.shut) return show(false); if (t.dataset.tab) tab = +t.dataset.tab; else if (t.dataset.neg) side = wide() ? t.dataset.neg === '1' : !side; else { var v = t.dataset.v, c = t.dataset.c, m = X.cross[v] = X.cross[v] || {}; if (m[c]) delete m[c]; else m[c] = 1; X.change('cross', +v, c, !!m[c]); } draw(); }
function show(on) { open = on; document.body.classList.toggle('bookopen', on && !wide()); draw(); if (X) X.change('book'); }

// ---------- the list ----------
function lines(L) { var o = $('#lines'); o.innerHTML = L.map(function (l) { return '<li><button type="button" class="ln' + (l.big ? ' big' : '') + '" data-h="' + (l.h == null ? '' : l.h) + '"' + (l.h == null ? ' disabled' : '') + '>' + l.html + '</button></li>'; }).join('') || '<li class="none">Nothing asked yet.</li>'; o.scrollTop = 1e6; }
window.WWNotes = { init: function () { $('#book').addEventListener('click', tap); addEventListener('resize', function () { if (X) draw(); }); }, draw: draw, show: show, isOpen: function () { return open; }, wide: wide, lines: lines, tab: function (v) { tab = Math.max(0, X.others.indexOf(v)); side = false; } };
})();
