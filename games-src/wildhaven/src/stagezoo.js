/* Wildhaven, the actors, things and backdrops of the journey's stage (shell/gx-story.js): the people and animals of the cards (toyworld.js), with arms that move and faces that change.
   Juniper's hat has a hole after the croc (stop 6), and at the very end the goat has it. */
var WH_STAGE = (function () {
  var K = ZK, V = WH_PLACE.kit, S = V.S, P = V.P, R = V.R, E = V.E, L = V.L, INK = K.INK, MOODS = ['oh', 'joy', 'side', 'sad', 'cross', 'flat', 'shut', 'sneeze'];
  var F = K.F, brow = function (a, b) { return L('M-13 ' + (-86 + a) + 'L-4 ' + (-86 + b) + 'M13 ' + (-86 + a) + 'L4 ' + (-86 + b), INK, 2.4); }, mouth = function (d) { return L(d, '#a34a4a', 2.4); };
  // the face is painted over the calm one: a patch of skin, then eyes and mouth (head at 0,-80)
  function mood(m, skin) {
    var blank = F(K.E(-8, -79, 5.4, 5.2) + K.E(8, -79, 5.4, 5.2) + K.E(0, -69, 7, 5), skin), dot = function (x, y, a, b) { return F(K.E(x, y, a, b), INK); }, line = function (x, q) { return L('M' + (x - 4) + ' -79q4 ' + q + ' 8 0', INK, 2.4); };
    return blank + ({
      oh: function () { return F(K.E(-8, -80, 4.8), '#fff') + F(K.E(8, -80, 4.8), '#fff') + dot(-8, -80, 2.4, 2.6) + dot(8, -80, 2.4, 2.6) + F(K.E(0, -67, 3.4, 4.4), '#a34a4a'); }, joy: function () { return line(-8, -5) + line(8, -5) + F(K.B([[-7, -71], [7, -71], [0, -62]], .16), '#a34a4a'); },
      side: function () { return F(K.E(-8, -79, 4.4), '#fff') + F(K.E(8, -79, 4.4), '#fff') + dot(-5.8, -78.600, 2.3, 2.5) + dot(10.2, -78.600, 2.3, 2.5) + mouth('M-3 -68h7'); }, sad: function () { return dot(-8, -78, 2.8, 3.1) + dot(8, -78, 2.8, 3.1) + brow(2, -3) + mouth('M-5 -66q5 -5 10 0'); },
      cross: function () { return dot(-8, -78, 2.8, 3) + dot(8, -78, 2.8, 3) + brow(-3, 2) + mouth('M-5 -66q5 -4 10 0'); }, flat: function () { return dot(-8, -77, 2.8, 2) + dot(8, -77, 2.8, 2) + L('M-12.5 -79.500h9M3.500 -79.500h9', INK, 2.6) + L('M-11 -72.500q3 2 6 0M5 -72.500q3 2 6 0', 'rgba(75,36,80,.3)', 1.6) + mouth('M-4 -67h8'); },
      shut: function () { return line(-8, 4) + line(8, 4) + mouth('M-3 -68h6'); }, sneeze: function () { return L('M-12 -82l7 3l-7 3M12 -82l-7 3l7 3', INK, 2.4) + F(K.E(0, -70, 4.4), '#e2684c') + F(K.E(0, -63.500, 4, 3), '#a34a4a'); }
    }[m] || function () { return ''; })();
  }
  function at(id) { return CAMPAIGN.chapters.filter(function (x) { return !x.lesson; }).findIndex(function (x) { return x.id === id; }); }
  function person(who) {
    var id = who === 'you' ? 'me' : who, o = WH_WORLD.cast[id], c = {}, k; for (k in o) c[k] = o[k]; c.arms = 0; delete c.hold;
    var sk = o.s || '#f3c9a5', extra = '';
    if (who === 'rival' && (/^(end|snow|r5|r6|label)$/.test(GXStory.now.id) || at(GXStory.now.id) > 5)) {   // the croc bites only hats
      c.hat = 0; extra = F('M-15 -97V-125q0 -3 3 -3H1q-2 6 4 7q-1 7 5 7q0 6 5 6V-97z', o.hc) + F(K.R(-15, -105, 30, 7), o.band) + F(K.E(0, -97, 25, 5), K.dk(o.hc, .08)); }
    if (who === 'ferris') extra = L('M-20 -98l-7 -6M-14 -103l-4 -7M16 -101l6 -7M-22 -90l-8 -1', '#e3b84a', 2.4);   // hay in the hair
    return { box: [96, 138], moods: MOODS, size: who === 'pip' ? .84 : who === 'rival' ? 1.12 : 1, hand: [78, 108],
      svg: function (m) { var gone = who === 'rival' && GXStory.now.on.goat && GXStory.now.on.goat.prop; if (gone) c.hat = 0; return '<g transform="translate(48 132)">' + WH_WORLD.peg(c) + (m ? mood(m, sk) : '') + (gone ? '' : extra) + '</g>'; },   // at the very end the goat has the hat
      arms: { box: [16, 38], pivot: [8, 6], hand: [8, 33], at: [[31, 84], [65, 84]], svg: F(K.C(8, 6, 5.8, 8, 26, 5.6), K.dk(o.c, .1)) + F(K.E(8, 32, 5.6), sk) } };
  }
  function animal(k) { var a = WH_PLACE.animal(k), size = { goat: .74, tortoise: .5, deer: .95, owl: .6, flamingo: .95, croc: .55, zebra: .85, chameleon: .5, ape: .66, lion: .74, giraffe: 1.4, penguin: .62, bear: .8, elephant: .96 }[k] || .7; return { box: [100 * a.ar, 100], src: a.src, size: size, hand: [92 * a.ar, 36], moods: MOODS }; }
  function figure(who) { return who === 'you' || WH_WORLD.cast[who] ? person(who) : animal(who); }

  // things in a box of 100 x 100
  var T = {
    key: L('M50 44V88M50 74h14M50 86h12', '#d99a1e', 9) + F(K.E(50, 28, 19), '#f7c23c') + F(K.E(50, 28, 8), '#fff6dc'), case: F(K.R(10, 34, 80, 54, 8), '#b97a4c') + F(K.R(10, 34, 80, 12, 6), '#cf9160') + L('M36 34v-12h28v12', '#8a5636', 7) + F(K.R(44, 52, 12, 10, 3), '#f7c23c'),
    note: F(K.R(16, 10, 68, 80, 5), '#fff3cf') + L('M28 28h44M28 42h40M28 56h44M28 70h24', '#b98a5c', 4) + F(K.E(50, 11, 6), '#e2684c'), pear: F(K.E(50, 64, 26, 25) + K.E(50, 38, 15, 18), '#c4cf5a') + F(K.E(42, 60, 7, 11), 'rgba(255,255,255,.35)') + L('M50 22q0 -10 8 -14', '#8a5636', 5) + F(K.E(66, 14, 10, 5, -20), '#74b85c'),
    hat: F(K.R(28, 14, 44, 56, 4), '#5b4a6e') + F(K.R(28, 54, 44, 11), '#f7c23c') + F(K.E(50, 72, 40, 9), '#4d3e5f') + F(K.E(70, 20, 10) + K.E(77, 32, 8), '#fffaf0')
  };
  function thing(n) { return T[n] && { svg: T[n], size: n === 'case' ? .8 : 1 }; }

  // ---------- backdrops, 800 x 500, people stand at about 400; a phone sees the middle 400
  function hill(y, c, d) { return S('M-900 ' + y + 'Q-300 ' + (y - (d || 40)) + ' 300 ' + y + 'T1700 ' + (y - 10) + 'V1300H-900z', c); }
  function sky(c, sun) { return R(-900, -700, 2600, 1900, c) + (sun ? E(610, 90, 34, 34, sun) : ''); }
  function row(y, a) { return a.map(function (q) { return q[0](q[1], y + (q[3] || 0), q[2], q[4]); }).join(''); }
  function meadow() { return V.flowers(120, 440) + V.flowers(300, 456) + V.flowers(520, 446) + V.flowers(690, 452); }
  var B = {
    gate: function () { return sky('#c7e9f7', '#ffe8ab') + V.cloud(190, 70, 1) + V.cloud(520, 50, .8) + hill(300, '#b5daa3') + row(330, [[V.tree, 40, 1.6], [V.pine, 120, 1.5], [V.tree, 690, 1.7], [V.pine, 760, 1.5]]) + hill(360, '#a8d583') + V.hut(610, 388, 2.3) + V.gate(330, 392, 1.5) + hill(400, '#b8db8b', 14) + S('M250 520q50 -80 60 -122h60q10 60 70 122z', '#f5e3b5') + meadow(); },
    square: function () { return sky('#c7e9f7', '#ffe8ab') + V.cloud(260, 60, 1) + V.cloud(640, 60, .8) + hill(300, '#b5daa3') + V.hall(400, 356, 1.8) + V.hut(170, 370, 1.9) + V.hut(650, 370, 1.9, '#e3d3e6', ['#5a89b1', '#44739c']) + R(-900, 372, 2600, 900, '#f5e3b5') + V.tent(270, 396, 1.5, '#d86954') + V.kiosk(540, 396, 1.8, '#3789d2') + V.tent(60, 396, 1.6, '#3aa79a') + V.kiosk(740, 396, 1.8) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return E(40 + i * 92, 430 + i % 2 * 24, 34, 7, '#eed9a4'); }).join('') + L('M-60 150Q200 230 400 160T860 150', '#a5785a', 3) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { var x = 20 + i * 84, y = 176 + 14 * Math.sin(i * .75 + .6); return P([[x, y], [x + 26, y], [x + 13, y + 28]], ['#e2684c', '#f7c23c', '#4a90c2'][i % 3]); }).join(''); },
    river: function () { return sky('#c7e9f7') + V.cloud(300, 80, 1) + hill(270, '#b5daa3') + row(300, [[V.tree, 60, 1.4], [V.tree, 740, 1.5], [V.pine, 660, 1.3]]) + R(-900, 300, 2600, 900, '#74c0e3') + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return V.wave(60 + i * 118, 330 + i % 2 * 26); }).join('') + V.boat(420, 340, 1.4) + [70, 110, 210, 250, 560, 600, 700, 740].map(function (x, i) { return '<g transform="translate(' + x + ' ' + (396 + i % 2 * 8) + ') scale(1.9)">' + V.reed(0, 0) + '</g>'; }).join('') + hill(404, '#a8d583', 16) + meadow(); },
    forest: function () { return sky('#d8efe0') + hill(290, '#9fcf95') + row(330, [[V.pine, 20, 2.2], [V.pine, 150, 2.6], [V.tree, 270, 2.4, 0, '#60ad5a'], [V.pine, 540, 2.5], [V.tree, 660, 2.6, 0, '#60ad5a'], [V.pine, 780, 2.3]]) + hill(362, '#94c475') + V.glass(410, 386, 1.7) + V.pine(80, 410, 2.8) + V.pine(740, 410, 2.8) + hill(404, '#a3cf82', 14) + V.bush(220, 424, 1.8) + V.bush(600, 428, 1.8) + meadow(); },
    manor: function () { return sky('#f7dfb8', '#f3b45e') + V.cloud(200, 90, .9) + hill(300, '#ecda9b') + V.acacia(90, 360, 2.2) + V.acacia(720, 356, 2) + V.manor(410, 372, 2.3) + hill(384, '#f0d88d', 16) + [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return i === 4 || i === 3 ? '' : R(40 + i * 100 - 8, 352, 16, 54, '#a59a8c', 3) + R(40 + i * 100, 366, 100, 7, '#7d7468') + R(40 + i * 100, 384, 100, 7, '#7d7468'); }).join('') + V.rock(170, 440, 1.6) + V.bush(640, 440, 1.6, '#c5b365'); },
    snow: function () { return sky('#35507a') + E(600, 90, 32, 32, '#fdf3d0') + [[80, 60], [190, 120], [300, 50], [420, 110], [520, 40], [700, 150], [740, 60]].map(function (q) { return E(q[0], q[1], 2.6, 2.6, '#fff'); }).join('') + V.peak(180, 330, 220, 190) + V.peak(460, 330, 260, 230) + V.peak(730, 330, 220, 170) + R(-900, 322, 2600, 300, '#cfe0ee') + hill(326, '#cfe0ee') + row(352, [[V.pine, 60, 1.9, 0, '#59a583'], [V.pine, 700, 2, 0, '#59a583'], [V.pine, 770, 1.7, 0, '#59a583']]) + V.hut(520, 372, 1.7, '#e3d3e6', ['#5a89b1', '#44739c']) + hill(390, '#eef6fa', 18) + V.snowman(250, 410, 1.9) + [330, 372, 414, 456, 498, 540, 582].map(function (x, i) { return E(x, 446 + i % 2 * 12, 9, 4, '#c3d6e6'); }).join(''); },
    park: function () { return sky('#c7e9f7', '#ffe8ab') + V.cloud(170, 60, .9) + V.cloud(470, 40, .8) + hill(290, '#b5daa3') + V.wheel(210, 352, 2) + V.glass(590, 356, 1.6) + row(350, [[V.tree, 50, 1.7, 0, '#f4b8c8'], [V.tree, 740, 1.8, 0, '#f4b8c8'], [V.tree, 400, 1.5]]) + hill(372, '#add884') + V.hut(400, 390, 2.5, '#fff0d0', ['#e2684c', '#c9543c']) + [300, 340, 460, 500].map(function (x) { return L('M' + x + ' 398v-44', '#8a6a4a', 4) + E(x, 348, 15, 15, 'rgba(255,226,130,.5)') + E(x, 348, 8, 8, '#ffe28a'); }).join('') + hill(404, '#b8db8b', 12) + meadow(); }
  };
  function backdrop(n) { return B[n] && { box: [800, 500], svg: B[n] }; }
  var COL = { you: '#2f7a45', guide: '#6b7a3a', pip: '#b5651d', rival: '#c2432f', ferris: '#8a4a72', quill: '#6a5aa8', fenn: '#3f7a66', marrow: '#3b7a8c', lark: '#1f7a76', sorrel: '#2f5f94', goat: '#8a5f45' };
  function init(h) { GXStory.init({ story: window.JSTORY, theme: 'wh-story', figures: figure, things: thing, backdrops: backdrop, colours: COL }); return GXStory.hooks(h); }
  return { init: init };
})();
