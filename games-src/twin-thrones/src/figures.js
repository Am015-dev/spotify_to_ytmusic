/* Twin Thrones: the people of the journey as cut stone-and-paint pieces, in the faceted style of the card pictures. Box 120 x 190, feet at y 184. (FLAG: none)
   TT_FIG.body(who, mood)  svg text without arms   .arm(who)  one arm hanging down, shoulder at 14,10 of a box 28 x 62   .full(who, mood)  body and arms   .src(who, mood)  data address
   .thing(name)  something to hold or drop, box 100 x 100 */
var TT_FIG = (function () {
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function mix(a, b, t) { var p = hex(a), q = hex(b); return '#' + p.map(function (v, i) { return Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0'); }).join(''); }
  function dk(c, t) { return mix(c, '#1d1a33', t); } function lt(c, t) { return mix(c, '#fff6dc', t); }
  function P(pts, f) { return '<path d="M' + pts + 'z" fill="' + f + '"/>'; }
  function L(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  var INK = '#2a1c1a', GOLD = '#f2b52c';
  // skin, hair, hair style, robe, trim, hat, extra
  var WHO = {
    you: ['#e9b48c', '#5a3420', 'bob', '#2f74c0', '#f7ead0', 'crown', 'cape'],
    seren: ['#a96a45', '#2a1a1c', 'long', '#c9372c', '#f5c451', 'tiara', 'cape'],
    ione: ['#efc7a4', '#c9c4bd', 'bun', '#3d8f63', '#efe6cf', '', 'glasses'],
    pell: ['#f2c39b', '#d9722e', 'mop', '#a7a13a', '#7a4f2c', '', 'patch'],
    vael: ['#d9a47c', '#f4efe4', 'elder', '#c79a4e', '#7b4aa8', 'oldcrown', 'cape'],
    orrin: ['#c98a60', '#8b8f99', 'beard', '#6f7f95', '#8a5a2b', 'cap', 'apron'],
    maro: ['#b77a4c', '#33241f', 'mustache', '#e0912a', '#6d3f93', 'brim', ''],
    brannoc: ['#e6b18a', '#7a4a2a', 'mustache', '#7d8794', '#2f74c0', 'helmet', 'plate'],
    kest: ['#8a5638', '#2a1f1f', 'short', '#8f2230', '#e8c25a', 'plume', 'plate'],
    sevra: ['#7b4a34', '#ece6da', 'braid', '#1f7f86', '#f0d68a', 'hood', 'stars']
  };
  function hairBack(s, c) {
    if (s === 'long') return P('34 40L30 78L36 100L50 94H70L84 100L90 78L86 40', dk(c, .1)) + P('70 94L84 100L90 78L86 40H74', dk(c, .35));
    if (s === 'bob') return P('33 38L30 68L38 78H82L90 68L87 38', dk(c, .12)) + P('72 78H82L90 68L87 38H76', dk(c, .32));
    if (s === 'bun') return P('48 10L60 4L72 10L74 20L60 27L46 20', c) + P('60 4L72 10L74 20L60 27', dk(c, .16));
    if (s === 'braid') return P('32 40L28 70L36 78H84L92 70L88 40', '#1a6a70') + P('80 74L90 82L88 108L82 116L78 104', c);
    if (s === 'elder') return P('34 40L29 66L36 76H84L91 66L86 40', c) + P('76 76H84L91 66L86 40H78', dk(c, .14));
    return '';
  }
  function hair(s, c) {
    var d = dk(c, .22), l = lt(c, .22), band = P('35 46L36 28L48 18H72L84 28L85 46L78 36L62 31L46 36', c) + P('72 18L84 28L85 46L78 36L66 32', d) + P('36 28L48 18H62L46 27', l);
    if (s === 'mop') return P('32 44L28 32L38 28L36 16L49 18L56 8L66 16L78 11L80 23L92 27L88 44L79 35L69 41L60 33L50 41L43 34', c) + P('66 16L78 11L80 23L92 27L88 44L79 35L70 28', d) + P('36 16L49 18L56 8L58 22L42 27', l);
    if (s === 'elder') return P('36 44L37 30L46 24L42 36', c) + P('84 44L83 30L74 24L78 36', d);
    if (s === 'short') return P('35 44L36 28L48 19H72L84 28L85 44L80 32H40', c) + P('72 19L84 28L85 44L80 32H70', d);
    if (s === 'braid') return '';
    return band;
  }
  function beard(s, c) {
    if (s === 'beard' || s === 'elder') { var n = s === 'elder' ? 20 : 8; return P('36 56L43 64H77L84 56L82 78L70 ' + (90 + n) + 'L60 ' + (97 + n) + 'L50 ' + (90 + n) + 'L38 78', c) + P('66 64H77L84 56L82 78L70 ' + (90 + n) + 'L60 ' + (97 + n), dk(c, .16)); }
    if (s === 'mustache') return P('60 60L50 60L38 66L46 70L60 66', c) + P('60 60L70 60L82 66L74 70L60 66', dk(c, .2));
    return '';
  }
  function hat(h, r, t) {
    if (h === 'crown' || h === 'oldcrown') { var g = h === 'crown' ? GOLD : '#e6c875', y = h === 'crown' ? 0 : -4;
      return '<g transform="translate(0 ' + y + ')">' + P('38 28L34 4L48 15L60 -2L72 15L86 4L82 28L60 33', g) + P('60 -2L72 15L86 4L82 28L60 33', dk(g, .2)) + P('38 28L60 33L82 28L81 21L60 26L39 21', lt(g, .35)) + P('60 14L65 20L60 27L55 20', h === 'crown' ? '#2f74c0' : '#7b4aa8') + '</g>'; }
    if (h === 'tiara') return P('38 30L40 17L50 21L60 4L70 21L80 17L82 30L60 34', GOLD) + P('60 4L70 21L80 17L82 30L60 34', dk(GOLD, .2)) + P('60 13L65 20L60 28L55 20', '#c9372c');
    if (h === 'cap') return P('32 34L38 17L52 9H72L83 17L88 34L60 28', '#8a5a2b') + P('72 9L83 17L88 34L60 28', dk('#8a5a2b', .25)) + P('28 37L32 31H88L92 37L60 41', dk('#8a5a2b', .1));
    if (h === 'brim') return P('78 22L92 -2L104 -6L100 12L86 30', '#c9372c') + P('38 30L42 10L52 5H70L78 11L82 30L60 35', t) + P('70 5L78 11L82 30L60 35L66 6', dk(t, .25)) + P('22 32L38 25L60 30L82 25L98 32L82 41L60 44L38 41', lt(t, .1)) + P('60 30L82 25L98 32L82 41L60 44', dk(t, .15)) + P('38 25L60 30L82 25L81 20L60 25L39 20', GOLD);
    if (h === 'helmet') return P('31 46L32 24L44 10L60 5L76 10L88 24L89 46L79 48V34H41V48', '#aab3bf') + P('60 5L76 10L88 24L89 46L79 48V34H60', '#7f8997') + P('57 1H63L66 34H54', t);
    if (h === 'plume') return P('60 7L74 -8L94 -6L104 10L98 26L86 10L70 9', '#c9372c') + P('74 -8L94 -6L104 10L98 26L88 4', '#9c2430') + P('32 42L33 22L45 9L60 5L75 9L87 22L88 42L60 31', '#e8c25a') + P('60 5L75 9L87 22L88 42L60 31', '#b98f34');
    if (h === 'hood') return P('30 60L27 34L40 12L60 4L80 12L93 34L90 60L82 40L70 27H50L38 40', r) + P('60 4L80 12L93 34L90 60L82 40L70 27H60', dk(r, .25)) + P('60 9L64 16L60 23L56 16', GOLD);
    return '';
  }
  function face(who, m, w) {
    var h = '', c = '#8e2f2c', by = 41, l = 0, r = 0;
    if (m === 'cross') { l = 3.5; r = 3.5; } if (m === 'sad') { l = -3; r = -3; } if (m === 'oh') { by = 37.5; l = -1; r = -1; } if (m === 'sly') { l = 2.5; r = -3; }
    var bc = w[2] === 'elder' || w[2] === 'bun' || w[2] === 'braid' ? '#8d8780' : dk(w[1], .25);
    if (m === 'flat') h += L('M46 51H54M66 51H74', INK, 3.4); else { var q = m === 'oh' ? 5.4 : m === 'sly' ? 3.4 : 4.6; h += '<ellipse cx="50" cy="51" rx="3.5" ry="' + q + '" fill="' + INK + '"/><ellipse cx="70" cy="51" rx="3.5" ry="' + q + '" fill="' + INK + '"/><circle cx="51.300" cy="49.400" r="1.200" fill="#fff"/><circle cx="71.300" cy="49.400" r="1.200" fill="#fff"/>'; }
    h += L('M44 ' + (by - l * .4) + 'L55 ' + (by + l * .6), bc, 3) + L('M65 ' + (by + r * .6) + 'L76 ' + (by - r * .4), bc, 3) + P('60 50L64 59L58 59', dk(w[0], .2));
    if (w[6] === 'glasses') h += '<g fill="none" stroke="#5a4a3a" stroke-width="2"><path d="M42 47L46 43H54L58 47V54L54 58H46L42 54zM62 47L66 43H74L78 47V54L74 58H66L62 54zM58 50H62"/></g>';
    if (w[2] !== 'mustache') h += m === 'sad' ? L('M54 69L60 65L66 69', c, 2.8) : m === 'cross' ? L('M53 68L67 67', c, 2.8) : m === 'oh' ? P('56 64H64L66 68L63 73H57L54 68', c) : m === 'sly' ? L('M54 67L62 69L68 64', c, 2.8) : m === 'flat' ? L('M54 67H66', c, 2.8) : L('M53 65L57 69H63L67 65', c, 2.8);
    else if (m === 'oh') h += P('56 70H64L65 73L62 77H58L55 73', c);
    return h;
  }
  function body(who, mood) {
    var w = WHO[who] || WHO.you, sk = w[0], rb = w[3], t = w[4], x = w[6], h = '';
    if (x === 'cape') { var cp = who === 'you' ? '#1b4a86' : who === 'seren' ? '#7f1d26' : '#5b3580'; h += P('36 84L16 172L30 179H90L104 172L84 84', cp) + P('72 84L82 179H90L104 172L84 84', dk(cp, .25)); }
    h += hairBack(w[2], w[1]);
    h += P('40 172L38 184H57L56 172', '#4a3023') + P('64 172L63 184H82L80 172', '#38241c');
    h += P('42 82H78L84 92L93 170L84 176H36L27 170L36 92', rb) + P('42 82L36 92L27 170L36 176L46 130', lt(rb, .22)) + P('78 82L84 92L93 170L84 176H72L70 130', dk(rb, .24)) + P('46 130H70L72 176H52', dk(rb, .07));
    if (x === 'apron') h += P('46 98H74L79 168H41', '#a8713c') + P('66 98H74L79 168H68', dk('#a8713c', .2));
    if (x === 'plate') h += P('42 84H78L80 108L60 120L40 108', '#b9c1cc') + P('60 84H78L80 108L60 120', '#8b95a3');
    if (x === 'patch') h += P('68 146L82 143L84 156L70 159', t) + L('M66 149L71 147M69 161L73 159M80 141L82 146', '#f7ead0', 1.6);
    if (x === 'stars') h += [[44, 150], [60, 160], [76, 148], [54, 108], [70, 114]].map(function (q) { return P(q[0] + ' ' + (q[1] - 5) + 'l1.800 3.200l3.400 1.800l-3.400 1.800l-1.800 3.200l-1.800 -3.200l-3.400 -1.800l3.400 -1.800', GOLD); }).join('');
    else if (x !== 'apron') h += P('27 170L36 176H84L93 170L92 160L83 166H37L28 160', t) + P('70 176H84L93 170L92 160L83 166H70', dk(t, .2));
    h += P('35 122H85L86 131H34', x === 'cape' ? GOLD : dk(rb, .45)) + P('55 120H65L67 126L65 133H55L53 126', x === 'cape' ? lt(GOLD, .4) : GOLD);
    h += P('48 78H72L76 88L60 95L44 88', x === 'plate' ? '#6d7683' : t);   // collar
    h += P('38 34L48 24H72L82 34L84 56L74 74L60 80L46 74L36 56', sk) + P('72 24L82 34L84 56L74 74L60 80L70 60L74 40', dk(sk, .13)) + P('38 34L48 24H60L44 40L40 58L36 56', lt(sk, .2));
    h += P('36 46L31 50L33 59L38 60', sk) + P('84 46L89 50L87 59L82 60', dk(sk, .16)) + P('42 58L48 57L49 62L44 63', mix(sk, '#e0523c', .32)) + P('72 57L78 58L76 63L71 62', mix(sk, '#d9483a', .34));
    if (w[2] !== 'mustache') h += beard(w[2], w[1]);
    h += face(who, mood, w) + (w[2] === 'mustache' ? beard(w[2], w[1]) : '') + (w[5] === 'brim' || w[5] === 'hood' || w[5] === 'helmet' || w[5] === 'cap' ? '' : hair(w[2], w[1])) + hat(w[5], rb, t);
    return h;
  }
  function arm(who) { var w = WHO[who] || WHO.you, c = w[6] === 'plate' ? '#aab3bf' : lt(w[3], .1); return P('8 46L14 43L20 46L21 54L14 60L7 54', w[0]) + P('14 43L20 46L21 54L14 60', dk(w[0], .14)) + P('5 10L14 3L23 10L22 44L14 48L6 44', c) + P('14 3L23 10L22 44L14 48', dk(c, .2)) + P('6 40L14 44L22 40L22 45L14 49L6 45', w[4]); }
  function full(who, mood) { return '<g transform="translate(24 82) rotate(12 14 10)">' + arm(who) + '</g>' + body(who, mood) + '<g transform="translate(68 82) rotate(-12 14 10)">' + arm(who) + '</g>'; }
  function wrap(s, vb) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '">' + s + '</svg>'; }
  // for the shared stage (shell/gx-story.js): the same person with loose arms
  function actor(who) { return { box: [120, 194], moods: ['oh', 'sad', 'cross', 'sly', 'flat'], svg: function (m) { return '<g transform="translate(0 10)">' + body(who, m) + '</g>'; }, arms: { box: [28, 62], pivot: [14, 10], hand: [14, 55], at: [[39, 102], [81, 102]], svg: arm(who) } }; }
  var memo = {};
  function src(who, mood) { var k = who + (mood || ''); return memo[k] || (memo[k] = 'data:image/svg+xml,' + encodeURIComponent(wrap(full(who, mood), '0 -10 120 196'))); }

  function flag(c) { return L('M20 6V96', '#7a4f2c', 6) + P('23 10L58 16L94 9L86 32L94 54L58 60L23 54', c) + P('58 16L94 9L86 32L94 54L58 60', dk(c, .18)) + P('40 46L44 26L52 35L58 22L64 35L72 26L76 46', '#f7ead0'); }
  function book(open) { return P('10 18L50 26L90 18V80L50 90L10 80', '#7a2f2a') + P('16 14L50 24V84L16 74', '#fbf2dc') + P('84 14L50 24V84L84 74', '#e6d8b6') + P('50 24L54 22V83L50 84', '#c9b78c'); }
  var THING = {
    book: book, flag: function () { return flag('#2f74c0'); }, redflag: function () { return flag('#c9372c'); }, sandflag: function () { return flag('#e0b04a'); },
    hammer: function () { return P('45 34L55 34L58 94H42', '#8a5a2b') + P('50 34H55L58 94H50', '#6b4320') + P('16 14L70 12L82 24L70 38H16', '#8f98a5') + P('16 28L78 28L70 38H16', '#69727f'); },
    coin: function () { return P('30 14H70L90 34V68L70 88H30L10 68V34', '#c98a12') + P('32 10H68L86 28V62L68 80H32L14 62V28', GOLD) + P('38 22H62L74 34V56L62 68H38L26 56V34', lt(GOLD, .35)) + P('36 56L40 34L50 45L60 34L64 56', '#c98a12'); },
    drum: function () { return P('12 34L28 24H72L88 34V74L72 86H28L12 74', '#c9372c') + P('66 40L88 34V74L72 86H64', '#9c2430') + P('12 34L28 24H72L88 34L72 44H28', '#fbf2dc') + L('M14 42L32 80L50 46L68 80L86 42', GOLD, 4) + L('M34 32L6 6M66 32L94 6', '#8a5a2b', 5); },
    key: function () { return '<path d="M28 20L46 20L56 32V46L46 58H28L18 46V32zM32 30L26 36V42L32 48H42L48 42V36L42 30z" fill="' + GOLD + '" fill-rule="evenodd"/>' + P('52 34H94V56H84V46H76V54H67V45H54', dk(GOLD, .14)); },
    crown: function () { return P('14 78L8 24L32 48L50 12L68 48L92 24L86 78L50 88', GOLD) + P('50 12L68 48L92 24L86 78L50 88', dk(GOLD, .2)) + P('50 48L60 60L50 74L40 60', '#2f74c0'); }
  };
  return { WHO: WHO, body: body, arm: arm, full: full, src: src, actor: actor, thing: function (n) { return THING[n] ? THING[n]() : ''; }, wrap: wrap, mix: mix, dk: dk, lt: lt };
})();
if (typeof module !== 'undefined') module.exports = TT_FIG;
