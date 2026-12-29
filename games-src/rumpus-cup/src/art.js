// art.js: the clay things of the page (RCArt): pictures of figures and coaches, a card slab, the strength disc, bench places, a trophy, small signs.
window.RCArt = (function () { 'use strict';
var E = RCEngine, K = E.K, SETS = RCTeams.SETS, esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
var file = function (id) { var p = window.RC_LAMP && RC_LAMP.c[id.replace(/S$/, '')]; if (p) return 'lamp/c-' + p + '.webp?v=' + RC_LAMP.v; return 'media/f-' + id.replace(/S$/, '') + '.webp?v=@M@'; };
function fig(id, cls) { return '<img class="fi ' + (cls || '') + '" src="' + file(id) + '" alt="" draggable="false">'; }
// several copies: on the lamp-lit table they stand behind each other instead of a number (a number beside the strength was read as strength)
function pile(id, n) { return !window.RC_LAMP ? fig(id) + (n > 1 ? '<u>×' + n + '</u>' : '') : [3, 2].map(function (k) { return n >= k ? fig(id, 'tw tw' + k) : ''; }).join('') + fig(id); }
function face(id, cls) { return '<img class="fa ' + (cls || '') + '" src="media/t-' + id + '.webp?v=@M@" alt="" draggable="false">'; }
function power(id, round) { return K[id].do === 'round' ? (round || 'R') : K[id].p; }
function disc(n, cls) { return '<b class="disc ' + (cls || '') + '">' + n + '</b>'; }
function setTag(id) { var s = SETS[K[id].set]; return '<em style="color:' + s[2] + '">' + s[0] + '</em>'; }
// the inside of a slab: figure, strength, name, set, a note, the whole effect
function slab(id, note, round, deed) { return '<span class="pic" style="--set:' + SETS[K[id].set][1] + '">' + fig(id) + (window.RC_LAMP && K[id].fx ? '<b class="star" aria-label="has an effect">★</b>' : '') + '</span>' + disc(power(id, round)) + '<span class="tx"><b class="nm' + (/\S{8}/.test(K[id].name) ? ' long' : '') + '">' + esc(K[id].name) + '</b><span class="mt">' + setTag(id) + (note ? '<i>\u00b7 ' + note + '</i>' : '') + '</span><span class="fx' + (K[id].text.length > 78 ? ' lots' : '') + '">' + esc(deed || K[id].text) + '</span></span>'; }
function cup(n) { return '<span class="cup"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 9c-5 1-4 11 5 12M33 9c5 1 4 11-5 12" fill="none" stroke="#c98a18" stroke-width="4" stroke-linecap="round"/><path d="M10 5.500q10-2.500 20 .3 1 15-7 19.500l.6 5.200q5 .6 5.400 4.500-9 2-18.300 0 .6-4 5.500-4.600l.5-5Q8.500 20 10 5.500z" fill="#ffc93a"/><path d="M13 8q0 9 4 13" fill="none" stroke="#ffe9a6" stroke-width="2.600" stroke-linecap="round"/></svg>' + (n == null ? '' : '<b>' + n + '</b>') + '</span>'; }
var SIGN = { menu: '<path d="M5 7.500q7-1 14 0M5 12.300q7-.8 14 0M5 17q7-1 14 0"/>', cup: '<path d="M7 4.500h10q.4 8-5 9.500-5.400-1.500-5-9.500zM12 14v4M8 19.500h8M7 6.500H4q0 4 4 5M17 6.500h3q0 4-4 5"/>', pause: '<path d="M8.500 6v12M15.500 6v12"/>', go: '<path d="M8 5.500l10 6.500-10 6.500z" fill="currentColor"/>', ok: '<path d="M5 12.500l5 5 9-11"/>', skip: '<path d="M6 6l8 6-8 6zM18 6v12" fill="currentColor"/>' };
function sign(n) { return '<svg class="sg" viewBox="0 0 24 24" aria-hidden="true">' + SIGN[n] + '</svg>'; }
// the bench as six pressed places; list = [{n, id, x}] figures that sit there; need = how many are wanted
function places(list, need) { var h = '', n = Math.max(6, need || 0); for (var i = 0; i < n; i++) { var g = list[i]; h += '<i class="pl' + (i > 5 ? ' over' : '') + (g ? ' on' : '') + '">' + (g && g.id ? window.RC_LAMP ? pile(g.id, g.x) : fig(g.id) + (g.x > 1 ? '<u>' + g.x + '</u>' : '') : '') + '</i>'; } return '<span class="places" aria-hidden="true">' + h + '</span>'; }
return { esc: esc, fig: fig, pile: pile, face: face, disc: disc, slab: slab, setTag: setTag, cup: cup, sign: sign, places: places, power: power, file: file };
})();
