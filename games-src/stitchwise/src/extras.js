// The two extra boxes at the table: the small ribbon (x2, G.five) and the paper rival (x3, G.solo, rules in solo.js). Switches, pictures, the rival's cards and piles. Called from ui1 to ui4; draws nothing when both are off.
var XT = (function () {
  'use strict';
  var KEY = 'sw_extras', NAME = 'Paper Pat', X = {};
  // v:2 (22 Dec): the small ribbon is on by default. A memory without v:2 keeps lvl, deck and solo, but its five is ignored once, so everybody starts with the ribbon on; any later save writes v:2 and the player's choice (also off) is kept
  var P = { v: 2, five: true, solo: false, lvl: 1, deck: 'plain', told: false };
  try { var raw = localStorage.getItem(KEY), sv = JSON.parse(raw) || {}; if (sv.v === 2) P.five = sv.five === true; P.solo = sv.solo === true; if (sv.lvl >= 1 && sv.lvl <= 5) P.lvl = sv.lvl | 0; if (sv.deck === 'plan') P.deck = 'plan'; P.told = sv.told === true; if (raw !== null && sv.v !== 2) localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { }
  X.on = P;
  function set(k, v) { P[k] = v; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { } }
  X.card = card; X.ruleName = function (f) { return RULE[f][0]; };
  // the button box (x1): nicer pieces, no rule. Blue sewn buttons, leather squares in black (the first 3 won) and grey (the last 2), a spool as my marker. A look for either cloth or classic, off by default, never on the journey (its stall sells its own)
  var BOX = false, LEA = ['3a3532', '8d8f93'], won = {}; try { BOX = localStorage.getItem('sw_box') === '1'; } catch (e) { }
  X.box = function () { return BOX && !UI.camp; };
  X.setBox = function (v) { BOX = !!v; try { localStorage.setItem('sw_box', BOX ? '1' : '0'); } catch (e) { } };
  X.boxUrl = function (s) { return s === 'box-spool' ? CLOTH.url('spool:3f74b5', 48) : s === 'box-button' ? CLOTH.url('button:3f74b5', 32) : CLOTH.url('leather:' + LEA[+s.slice(-1)], 48); };
  X.leaNo = function (seat, i) { var k = seat + ':' + i; if (!(k in won)) won[k] = Object.keys(won).length > 2 ? 1 : 0; return won[k]; };   // black or grey: by the order they are sewn on
  X.leaCol = function (n) { return '#' + LEA[n]; };
  // the switches of the Boxes and cards page: the same settings, the same memory
  X.has = function (k) { return k === 'box' ? BOX : !!P[k]; }; X.put = function (k, v) { if (k === 'box') X.setBox(v); else set(k, !!v); };
  // what newGame hands to swNew: never in the tutorial or on the journey, the paper rival never with two people
  X.opts = function (mode, o) { won = {}; var free = (mode === 'vs' || mode === 'hot') && !o.camp && !o.coach && !o.rule; return { five: free && P.five, solo: free && mode === 'vs' && P.solo ? { lvl: P.lvl, deck: P.deck } : null }; };
  X.name = function () { return NAME; };
  // rule pages: those of the running game; at the title and the set-up those of the next one
  X.shown = function (k) { return G && $('#start').hidden ? !!(k === 'five' ? G.five !== undefined : G.solo) : P[k]; };
  // one wording for the title's Play button and the set-up line
  X.line = function () { var a = []; if (P.five) a.push('small ribbon'); if (P.solo) a.push('paper rival'); return a.length ? 'With ' + (a.length === 1 ? '1 extra' : '2 extras') + ': ' + a.join(', ') : 'Base box only'; };
  // painted pictures take the place of the drawings when they are there (prompts: next-wave/flow-2d/stitchwise/prompts-exp-*.json)
  function pic(stem, svg) { return (window.SW_HAVE || []).indexOf(stem) >= 0 ? '<img alt="" src="media/' + stem + '.webp">' : svg; }
  X.ribbon = function () { return '<span class="xrib">' + pic('exp-x2-ribbon', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 13l-3 9 7-4 7 4-3-9" fill="#23706b"/><rect x="4" y="2" width="16" height="16" rx="3" fill="#e9b24a" stroke="#6b431a" stroke-width="1.4"/><text x="12" y="15" text-anchor="middle" font-size="13" font-weight="800" fill="#3a2418">5</text></svg>') + '</span>'; };
  var BACK = '<svg viewBox="0 0 50 70" aria-hidden="true"><rect x="1" y="1" width="48" height="68" rx="5" fill="#8c3b46"/><rect x="4.5" y="4.5" width="41" height="61" rx="3" fill="none" stroke="#f3dcb4" stroke-width="1.4" stroke-dasharray="4 3"/><circle cx="25" cy="23" r="8" fill="#f3dcb4"/><path d="M25 31L12 53H38Z" fill="#f3dcb4"/><path d="M14 38L25 34L36 38" fill="none" stroke="#f3dcb4" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="22" r="1.4" fill="#5a2430"/><circle cx="28" cy="22" r="1.4" fill="#5a2430"/><path d="M22 26q3 2.4 6 0" fill="none" stroke="#5a2430" stroke-width="1.2"/></svg>';
  X.back = function () { return pic('exp-x3-back', BACK); };
  var RULE = { t: ['Not past you', '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="4.5" fill="#a8452f"/><path d="M12 12h5M15 9l3 3-3 3" fill="none" stroke="#4a3222" stroke-width="2"/><path d="M21.5 4v16" stroke="#23706b" stroke-width="3"/></svg>'],
    b: ['Most buttons', ''], s: ['Most squares', '<svg viewBox="0 0 24 24"><path d="M3 3h12v6h6v12H9v-6H3z" fill="#4a86b8" stroke="#24405a" stroke-width="1.4"/></svg>'], d: ['Last in line', '<svg viewBox="0 0 24 24"><path d="M2 8h5v8H2zM9 8h5v8H9z" fill="none" stroke="#8a6a40" stroke-width="1.6"/><path d="M16 8h6v8h-6z" fill="#e0a82e" stroke="#6b431a" stroke-width="1.6"/></svg>'] };
  function card(c, why) { // the open card: budget, three rules from top to bottom, income. The rules that made the choice are marked
    var e = h('div.xcard', { role: 'img', 'aria-label': 'Card: ' + c[0] + ' to spend, income ' + c[2] }); e.appendChild(h('div.xtop', { html: '<span>It can pay <b>' + c[0] + '</b>' + btnIc() + '</span><span>Income <b>+' + c[2] + '</b></span>' }));
    e.appendChild(h('small.xby', 'It picks a patch by:')); c[1].split('').forEach(function (f, i) { e.appendChild(h('div.xrule' + (why.indexOf(f) >= 0 ? '.used' : ''), { html: '<i>' + (i + 1) + '</i>' + (f === 'b' ? btnIc() : RULE[f][1]) + '<span>' + RULE[f][0] + '</span>' })); }); return e;
  }
  function piles(px) { // its two piles: patches with buttons, patches without
    var p = swSoloPiles(G), w = h('div.xpiles'), n = G.leather.filter(function (x) { return x === 1; }).length;
    [[' with buttons', p.with, p.icons ? btnIc() + p.icons : ''], [' without', p.without, n ? leaIc() + n : '']].forEach(function (a) { var row = h('div.xpile', h('b', { html: '<span>' + a[1].length + a[0] + '</span><span>' + a[2] + '</span>' })); if (px) { var g = h('div.xshapes'); a[1].forEach(function (pid) { g.appendChild(patchShape(pid, '', px)); }); row.appendChild(g); } w.appendChild(row); }); return w;
  }
  X.piles = piles;
  // the rival's place at the table: next card, open card, piles. px = square size of the patches in the piles, 0 = numbers only
  X.panel = function (width, px) {
    var S = G.solo, open = S.card != null ? SOLO_CARDS[S.deck][S.card] : null, plan = S.deck === 'plan' && !G.over;
    var e = h('div.oppwrap.xwrap' + (px ? '' : '.xsmall'), { 'data-a': 'strip', 'data-seat': 1, role: 'button', tabindex: '0', 'aria-label': NAME + ': cards and patches, tap to enlarge', style: 'width:' + width + 'px' });
    if (px) e.appendChild(h('span.xname', NAME));
    e.appendChild(h('div.xrow', h('div.xdeck', h('div.xback', { html: X.back() }), h('small', { html: plan ? 'Next: ' + swSoloTop(G)[0] + btnIc() : S.draw.length + (S.draw.length === 1 ? ' card' : ' cards') })), open ? card(open, S.why) : h('div.xcard.xwait', 'First card on its turn')));
    e.appendChild(piles(px)); return e;
  };
  X.thumb = function () { var c = document.createElement('canvas'); c.width = c.height = 90; c.className = 'thumb'; var g = c.getContext('2d'); g.fillStyle = '#8c3b46'; g.fillRect(0, 0, 90, 90); g.fillStyle = '#f3dcb4'; g.beginPath(); g.arc(45, 28, 14, 0, 7); g.fill(); g.beginPath(); g.moveTo(45, 40); g.lineTo(20, 80); g.lineTo(70, 80); g.fill(); return c; };
  X.mark = function (cell, i) { if (G.solo && i === SW.TRACK) $$('.bfin,img[alt="7x7 bonus"]', cell).forEach(function (e) { e.style.display = 'none'; }); /* one 7 on the track: the marker */
    if (G.solo && G.solo.mark === i) { cell.classList.add('xmark'); cell.appendChild(h('span.xm', { title: 'Here ' + NAME + ' takes the 7\u00D77 bonus', html: bonusIc() })); } };
  // ---------- the choice before the game
  // the set-up: one line on what is on, two buttons (both off / both on), then the two switches; the summary is redrawn with each change
  X.preset = function (on) { set('five', on); set('solo', on); };
  X.rows = function (redraw) {
    var base = h('button.btn.alt', { type: 'button' }, 'Base box only'), all = h('button.btn', { type: 'button' }, 'All extras');
    base.onclick = function () { X.preset(false); redraw(); }; all.onclick = function () { X.preset(true); redraw(); };
    return [
      h('p.xsum', X.line()),
      h('div.xpresets', base, all),
      GX.row('Small ribbon', GX.onoff(P.five, function (v) { set('five', v); redraw(); }, 'Small ribbon'), 'First full 5\u00D75: choose from 4 patches'),
      GX.row('Paper rival', GX.onoff(P.solo, function (v) { set('solo', v); redraw(); }, 'Paper rival'), 'Play alone against a deck of cards')]; };
  var SAYS = ['Only the 7\u00D77 bonus', '7\u00D77 bonus and buttons', 'Also 1 a patch with buttons', 'Also 1 a button on patches', 'Everything counts'];
  X.paper = function (redraw) { return [
    GX.row('Level', GX.seg([1, 2, 3, 4, 5].map(function (n) { return [n, String(n)]; }), P.lvl, function (v) { set('lvl', v); redraw(); }, 'Level'), 'It scores: ' + SAYS[P.lvl - 1]),
    GX.row('Cards', GX.seg([['plain', 'Hidden'], ['plan', 'Open']], P.deck, function (v) { set('deck', v); redraw(); }, 'Cards'), P.deck === 'plan' ? 'You see what it can pay next' : 'Every card is a surprise')]; };
  X.goal = function () { var a = []; if (G && G.five !== undefined) a.push('Small ribbon: first full 5\u00D75 chooses from 4.'); if (G && G.solo) a.push(NAME + ' plays from cards. You start.'); return a; };
  X.score = function () { return 'Level ' + G.solo.lvl + ': ' + SAYS[G.solo.lvl - 1]; };
  // the first time the ribbon matters for me (or two people here), the table line says what it is, once: remembered in the prefs
  X.news = function (evs, s) { var t = ''; evs.forEach(function (e) { if (e.k === 'five') { if (s === 0 || UI.mode === 'hot') { if (P.told) t = '5\u00D75 filled! Now tap one of 4 patches'; else { set('told', true); t = 'Small ribbon: first full 5\u00D75 lets you choose from 4 patches'; } } else t = ', 5\u00D75 ribbon'; } if (e.k === 'bonus' && G.solo && s === 1) t = ', 7\u00D77 bonus'; }); return t; };
  return X;
})();
