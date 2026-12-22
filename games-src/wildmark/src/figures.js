/* Wildmark figures: everybody of the journey as a whole drawn body, with the same heads the animal tokens have (faces.js).
   Box 120 x 184, feet at y 176; an arm is its own drawing (box 40 x 60, shoulder at 20,12) so that the stage can swing it.
   WMF.body(who, mood)  WMF.arm(who, side)  WMF.arms(who)  WMF.prop(name)  WMF.src(who) -> {src, ar} for the map and the cards.
   Moods: '' sad oh sly flat cross. */
var WMF = (function () {
  var INK = '#2b1a10', F = {};
  function p(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>'; }
  function l(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function e(x, y, a, b, f, x2) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (x2 || '') + '/>'; }
  function g(t, s) { return '<g transform="' + t + '">' + s + '</g>'; }
  function eye(x, y, r) { return e(x, y, r * .9, r, INK) + e(x + r * .35, y - r * .4, r * .32, r * .32, '#fff'); }

  // what a face does: brows and lids over the eyes, a mouth over the muzzle. o = {eyes: [[x, y, r]...], lid: fur colour, brow, mouth: [x, y] or null, side}
  function look(o, m) {
    var s = '', c = o.brow || INK;
    o.eyes.forEach(function (q, i) {
      var x = q[0], y = q[1], r = q[2], d = o.side ? 1 : i ? 1 : -1;   // d: which way is outside
      if (m === 'flat' || m === 'sly') s += p('M' + (x - r * 1.35) + ' ' + (y - r * 1.4) + 'H' + (x + r * 1.35) + 'V' + (y - r * .05) + 'H' + (x - r * 1.35) + 'Z', o.lid) + l('M' + (x - r * 1.2) + ' ' + y + 'H' + (x + r * 1.2), c, r * .42);
      if (m === 'oh') s += e(x, y, r * 1.5, r * 1.6, '#fff') + e(x, y, r * .72, r * .8, INK);
      if (m === 'cross') s += l('M' + (x + d * r * 1.7) + ' ' + (y - r * 2.3) + 'L' + (x - d * r * 1.5) + ' ' + (y - r * 1.1), c, r * .75);
      if (m === 'sad' || m === 'oh') s += l('M' + (x + d * r * 1.7) + ' ' + (y - r * (m === 'oh' ? 2.3 : 1.3)) + 'L' + (x - d * r * 1.3) + ' ' + (y - r * (m === 'oh' ? 2.7 : 2.4)), c, r * .65);
      if (m === 'sly' && i) s += l('M' + (x - r * 1.4) + ' ' + (y - r * 1.9) + 'Q' + x + ' ' + (y - r * 3.1) + ' ' + (x + r * 1.6) + ' ' + (y - r * 2.1), c, r * .6);
    });
    if (o.mouth) {
      var a = o.mouth[0], b = o.mouth[1], w = o.mouth[2] || 6;
      s += m === 'oh' ? e(a, b + 1, w * .55, w * .7, '#7c2f2b') : m === 'sad' || m === 'cross' ? (o.wipe || '') + l('M' + (a - w) + ' ' + (b + 3) + 'Q' + a + ' ' + (b - 3) + ' ' + (a + w) + ' ' + (b + 3), INK, 2.4) : m === 'sly' ? (o.wipe || '') + l('M' + (a - w) + ' ' + b + 'Q' + a + ' ' + (b + 5) + ' ' + (a + w * 1.2) + ' ' + (b - 3), INK, 2.4) : m === 'flat' ? (o.wipe || '') + l('M' + (a - w * .8) + ' ' + b + 'H' + (a + w * .8), INK, 2.4) : (o.smile || '');
    }
    return s;
  }

  // ---------- the animals
  F.barley = {
    body: function (m) {
      return e(38, 170, 17, 8, '#6b4226') + e(82, 170, 17, 8, '#6b4226') + e(38, 169, 9, 4, '#a9744a') + e(82, 169, 9, 4, '#a9744a') + p('M60 74C92 74 104 104 104 130C104 158 88 170 60 170C32 170 16 158 16 130C16 104 28 74 60 74Z', '#7d4f2f') + p('M60 98C80 98 86 116 86 132C86 152 76 162 60 162C44 162 34 152 34 132C34 116 40 98 60 98Z', '#c99b6d') +
        p('M26 90Q60 108 94 90L97 101Q60 121 23 101Z', '#a83a2a') + p('M76 104L92 100L98 134L82 137Z', '#a83a2a') + l('M84 128L95 126', '#f3dcae', 3) + g('translate(60 50) scale(1.12)', FACE.bear + look({ eyes: [[-16, -6, 4.8], [16, -6, 4.8]], lid: '#7d4f2f', mouth: [0, 25, 7], wipe: p('M-13 18H13V31H-13Z', '#e3bd92') + l('M0 16V21', INK, 3) }, m));
    }, arm: ['#7d4f2f', '#6b4226', 19]
  };
  F.pocket = {
    body: function (m) {
      return p('M84 150C112 158 120 128 108 106C104 98 98 104 100 112C104 128 92 138 78 138Z', '#ee7e2e') + p('M108 106C104 98 98 104 100 112C101 117 100 122 98 125L112 122C112 116 111 111 108 106Z', '#fff4e4') + e(44, 171, 12, 6, '#4a2a1a') + e(76, 171, 12, 6, '#4a2a1a') + p('M60 84C82 84 88 112 88 134C88 158 78 170 60 170C42 170 32 158 32 134C32 112 38 84 60 84Z', '#ee7e2e') + p('M60 104C72 104 74 120 74 134C74 152 70 162 60 162C50 162 46 152 46 134C46 120 48 104 60 104Z', '#fff4e4') +
        g('translate(60 56) scale(1.06)', FACE.fox + look({ eyes: [[-14, -1, 5], [14, -1, 5]], lid: '#ee7e2e', mouth: [0, 44, 0] }, m)) + p('M30 92Q60 110 90 92L93 106Q60 125 27 106Z', '#2f7f78') + p('M36 106L52 110L46 142L30 137Z', '#2f7f78') + l('M33 126L48 130M35 118L50 122', '#f3dcae', 3) + l('M30 137L29 143M36 139L35 145M42 141L41 147', '#2f7f78', 3);
    }, arm: ['#ee7e2e', '#4a2a1a', 14]
  };
  F.tine = {
    body: function (m) {
      return p('M36 128H50V170H36ZM70 128H84V170H70Z', '#a8703c') + p('M34 164H51V175H34ZM69 164H86V175H69Z', '#4a2e18') + p('M60 78C84 80 92 104 92 122C92 142 80 150 60 150C40 150 28 142 28 122C28 104 36 80 60 78Z', '#c58a4e') + p('M60 92C74 94 76 112 74 126C72 140 66 146 60 146C54 146 48 140 46 126C44 112 46 94 60 92Z', '#f0d9b5') + p('M30 100L92 130L88 140L27 110Z', '#38598f') + e(60, 121, 8, 8, '#f2c14e') + e(60, 121, 4.500, 4.500, '#d29a1f') + g('translate(60 50) scale(1.16)', FACE.elk + look({ eyes: [[-10.5, 1, 4.6], [10.5, 1, 4.6]], lid: '#c58a4e' }, m));
    }, arm: ['#c58a4e', '#4a2e18', 13]
  };
  F.dash = {   // a salmon standing up in Bram's bucket
    body: function (m) {
      return p('M60 40C88 48 90 92 82 132H40C30 92 34 48 60 40Z', '#e8717f') + p('M44 64C36 90 40 112 46 132H62C54 104 52 78 56 46C50 50 46 56 44 64Z', '#fbd5cf') + p('M82 66C100 62 106 78 102 92C96 88 90 88 84 90Z', '#c8455c') + '<g fill="#b5384f">' + [[70, 72], [76, 86], [68, 96], [77, 104], [71, 116]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="2.600"/>'; }).join('') + '</g>' +
        e(48, 66, 10, 11, '#fff') + e(72, 66, 10, 11, '#fff') + eye(m === 'sly' ? 51 : 49, 67, 6) + eye(m === 'sly' ? 75 : 71, 67, 6) + look({ eyes: [[48, 65, 7], [72, 65, 7]], lid: '#e8717f', mouth: [60, 88, 8], smile: p('M50 84Q60 100 70 84Q60 88 50 84Z', '#7c2f2b') }, m === 'oh' ? '' : m) + (m === 'oh' ? e(60, 90, 7, 9, '#7c2f2b') : '') +
        p('M20 116H100L91 174H29Z', '#a5b0ba') + p('M20 116H46L46 174H29Z', '#c3ccd4') + p('M22 128H98L97 135H23ZM27 158H93L92 165H28Z', '#7e8a95') + e(60, 116, 40, 8, '#7fb9dd') + '<path d="M20 116A40 8 0 0 0 100 116" fill="none" stroke="#dbe2e8" stroke-width="4"/>' + p('M42 113C48 119 72 119 78 113L82 104H38Z', '#e8717f') + e(34, 114, 5, 2.500, '#e4f2fb') + e(88, 114, 5, 2.500, '#e4f2fb') + l('M20 116Q8 140 26 150', '#5d6a76', 3);
    }, arm: null
  };
  F.vesper = {
    body: function (m) {
      return l('M48 160V172M48 172L38 175M48 172L50 176M48 172L58 175M72 160V172M72 172L62 175M72 172L70 176M72 172L82 175', '#f0b02e', 5) + p('M52 140L40 176L60 166L80 176L68 140Z', '#46546f') + p('M60 78C86 80 90 108 86 130C82 152 72 162 60 162C48 162 38 152 34 130C30 108 34 80 60 78Z', '#5f6f8e') + p('M60 92C76 94 78 114 75 130C72 148 66 156 60 156C54 156 48 148 45 130C42 114 44 94 60 92Z', '#f3ead8') + l('M52 112l4 5l4-5M60 112l4 5l4-5M50 126l4 5l4-5M58 126l4 5l4-5M56 140l4 5l4-5', '#8b7a5f', 2.600) + g('translate(56 52) scale(1.06)', FACE.hawk + look({ eyes: [[10, -12, 5.6]], lid: '#5f6f8e', brow: '#26324a', side: 1 }, m));
    }, arm: ['#5f6f8e', '#34405a', 16, 1]
  };

  // ---------- the people: one shape of coat, a head with their own hair and hat
  function person(o) {
    return {
      body: function (m) {
        var sk = o.skin, h = o.hair, s = '', dk = o.dark;
        s += p('M42 146H57V168H42ZM63 146H78V168H63Z', dk) + p('M36 164H57V175H33Q32 166 36 164ZM84 164H63V175H87Q88 166 84 164Z', '#4b3524');
        s += p('M60 84C78 84 86 92 88 108L94 152Q60 162 26 152L32 108C34 92 42 84 60 84Z', o.coat) + l('M60 98V154', dk, 2.500) + p('M30 128L91 128L92 137L29 137Z', dk) + '<rect x="53" y="126" width="14" height="13" rx="2.500" fill="#f2c14e"/>';
        if (o.apron) s += p('M42 104H78L82 154Q60 159 38 154Z', o.apron);
        if (o.pack) s = p('M18 96Q16 88 28 88H92Q104 88 102 96L100 138H20Z', o.pack) + s + l('M42 88L40 128M78 88L80 128', dk, 5);
        if (o.back) s = o.back(h) + s;
        s += p('M50 74H70V90Q60 97 50 90Z', sk) + e(60, 52, 27, 29, sk) + e(33, 55, 5, 7, sk) + e(87, 55, 5, 7, sk);
        s += e(44, 63, 6, 4, o.blush || '#e58f7a', ' opacity=".55"') + e(76, 63, 6, 4, o.blush || '#e58f7a', ' opacity=".55"') + eye(49, 54, 4.200) + eye(71, 54, 4.200);
        if (o.beard) s += p('M33 56Q36 66 46 66Q60 60 74 66Q84 66 87 56Q92 92 60 96Q28 92 33 56Z', o.beard);
        s += look({ eyes: [[49, 54, 4.2], [71, 54, 4.2]], lid: sk, brow: o.brow || h, mouth: [60, 71, 6], smile: l('M52 69Q60 77 68 69', INK, 2.400) }, m);
        s += e(60, 62, 3.500, 3, o.nose || '#d98a6a');
        if (o.mole) s += o.mole;
        s += o.top(h);
        if (o.glasses) s += '<g fill="none" stroke="#3a3440" stroke-width="2.400"><circle cx="49" cy="54" r="8.500"/><circle cx="71" cy="54" r="8.500"/><path d="M57.500 53h5"/></g>';
        if (o.scarf) s += p('M40 80Q60 92 80 80L84 92Q60 106 36 92Z', o.scarf) + p('M68 90L82 88L86 116L72 118Z', o.scarf);
        return s;
      }, arm: [o.coat, sk0(o), 14]
    };
  }
  function sk0(o) { return o.skin; }
  var fringe = function (h) { return p('M31 52C28 22 44 14 60 14C76 14 92 22 89 52C84 42 80 38 72 36C64 42 44 44 38 40C34 44 32 48 31 52Z', h); };
  function brim(c, band, feather) { return function (h) { return p('M31 50C31 40 36 34 42 32H78C84 34 89 40 89 50C80 40 40 40 31 50Z', h) + e(60, 33, 44, 9, c) + p('M36 32C36 8 44 4 52 8Q60 12 68 8C76 4 84 8 84 32Q60 40 36 32Z', c) + p('M36 26Q60 34 84 26V33Q60 41 36 33Z', band) + (feather ? l('M80 28Q94 16 92 0', feather, 5) + l('M81 27Q92 15 91 4', '#fff', 1.200) : ''); }; }
  var YOU = { skin: '#eebd94', hair: '#6b3f24', coat: '#4f8a5b', dark: '#2f5a3d', pack: '#b5773f', scarf: '#e0a92e', top: brim('#c89a5b', '#7a4e2d'), back: function (h) { return e(36, 74, 9, 16, h) + e(84, 74, 9, 16, h); } };
  F.you = person(YOU);
  F.rowan = person({ skin: '#d9a07a', hair: '#e9e4da', coat: '#7a5a3c', dark: '#4d3826', beard: '#e9e4da', brow: '#9c927e', scarf: '#3f7a4a', top: brim('#5d6b46', '#3d4a2e', '#c8455c') });
  F.pip = person({ skin: '#8f5b3c', hair: '#2b1c16', coat: '#7fb069', dark: '#4d7a3d', blush: '#c8604a', nose: '#7a4630', brow: '#2b1c16', scarf: '#d8576b', top: function (h) { return [[36, 34, 12], [46, 22, 13], [60, 17, 14], [74, 22, 13], [84, 34, 12]].map(function (q) { return e(q[0], q[1], q[2], q[2], h); }).join('') + p('M34 42Q60 26 86 42Q80 30 60 28Q40 30 34 42Z', h) + p('M58 6Q40 -6 36 8Q48 14 60 8Q72 14 84 8Q80 -6 62 6Z', '#6fae62'); } });
  F.bram = person({ skin: '#e2a882', hair: '#8a3f1f', coat: '#b5452f', dark: '#5b3a26', beard: '#8a3f1f', apron: '#8a6038', top: function (h) { return p('M32 46C30 18 48 10 60 12C72 10 90 18 88 46Q60 30 32 46Z', '#4a5568') + p('M30 40Q60 24 90 40V50Q60 34 30 50Z', '#384152'); } });
  F.quill = person({ skin: '#c98f63', hair: '#23202b', coat: '#4f6fa3', dark: '#2f4468', glasses: 1, brow: '#23202b', top: function (h) { return fringe(h) + p('M34 26Q60 8 86 26L90 12Q60 -6 30 12Z', '#2f4468') + l('M80 14Q100 4 102 -4', '#f3ead8', 6); }, back: function (h) { return p('M30 44Q26 90 36 96H84Q94 90 90 44Z', h); } });
  F.linnet = person({ skin: '#f0c8a6', hair: '#d08a3a', coat: '#5f9c8a', dark: '#356b5c', top: function (h) { return fringe(h) + e(60, 10, 13, 11, h) + p('M46 16Q60 22 74 16V21Q60 27 46 21Z', '#c8455c'); } });
  F.sorrel = person({ skin: '#a86f48', hair: '#4a2a1a', coat: '#d9b84a', dark: '#8a6a1e', nose: '#8f5636', apron: '#f3ead2', top: function (h) { return fringe(h) + e(60, 28, 46, 8, '#e8cf8a') + p('M38 27Q40 6 60 6Q80 6 82 27Q60 34 38 27Z', '#e8cf8a') + p('M38 22Q60 30 82 22V28Q60 35 38 28Z', '#c8455c'); }, back: function (h) { return l('M34 66V104M86 66V104', h, 10) + e(34, 108, 6, 5, '#c8455c') + e(86, 108, 6, 5, '#c8455c'); } });
  F.oake = person({ skin: '#7d5236', hair: '#cfc6b4', coat: '#3a5d3a', dark: '#223a24', beard: '#cfc6b4', brow: '#e6dfd0', nose: '#653f28', blush: '#a8583e', top: function (h) { return p('M31 48Q34 22 60 20Q86 22 89 48Q60 34 31 48Z', h) + [[36, 26, -30], [48, 16, -15], [62, 12, 0], [76, 17, 18], [86, 28, 34]].map(function (q) { return g('translate(' + q[0] + ' ' + q[1] + ') rotate(' + q[2] + ')', p('M0 10C-10 2 -8 -10 0 -16C8 -10 10 2 0 10Z', '#6fae62') + l('M0 8V-10', '#3f7a4a', 1.600)); }).join(''); } });
  F.hazel = person({ skin: '#d9a07a', hair: '#e9e4da', coat: '#8f3f38', dark: '#4a2a30', scarf: '#6a6472', brow: '#9c927e', top: function (h) { return fringe(h) + e(60, 9, 14, 11, h) + l('M46 4L76 14', '#7a4e2d', 3); }, back: function (h) { return p('M22 92Q60 74 98 92L108 158Q60 172 12 158Z', '#6a6472'); }, mole: e(74, 60, 7, 3, '#7a7480', ' opacity=".6"') });

  F.rain = {   // stop 11: nobody plays against you but the weather
    body: function (m) { return l('M34 122L28 142M58 126L52 150M84 122L78 142M46 150L42 162M72 148L67 164', '#6f9fc8', 6) + e(60, 96, 52, 26, '#7f8ea6') + e(36, 78, 24, 22, '#94a3ba') + e(70, 68, 32, 29, '#94a3ba') + e(94, 88, 20, 17, '#7f8ea6') + look({ eyes: [[48, 86, 5], [76, 86, 5]], lid: '#94a3ba', mouth: [62, 104, 9] }, 'x') + eye(48, 86, 5) + eye(76, 86, 5) + look({ eyes: [[48, 86, 5], [76, 86, 5]], lid: '#94a3ba', mouth: [62, 104, 9] }, m || 'cross'); }, arm: null
  };
  // what the traveller can wear (Pocket's bag); the first of each is what one starts with
  var HATS = {
    straw: brim('#c89a5b', '#7a4e2d'),
    bobble: function (h) { return p('M31 50Q34 38 44 36H76Q86 38 89 50Q60 40 31 50Z', h) + p('M32 42C30 14 48 6 60 6C72 6 90 14 88 42Q60 28 32 42Z', '#c8553d') + p('M30 36Q60 22 90 36V47Q60 32 30 47Z', '#f3dcae') + e(60, 4, 10, 10, '#f3dcae'); },
    flowers: function (h) { return fringe(h) + l('M32 36Q60 16 88 36', '#4f9a55', 7) + [[34, 34, '#e2762b'], [46, 26, '#fff'], [60, 23, '#d8576b'], [74, 26, '#fff'], [86, 34, '#e2a92e']].map(function (q) { return [0, 1, 2, 3, 4].map(function (i) { return e(q[0] + Math.cos(i * 1.257) * 5, q[1] + Math.sin(i * 1.257) * 5, 4, 4, q[2]); }).join('') + e(q[0], q[1], 3, 3, '#f7c948'); }).join(''); },
    antlers: function (h) { return fringe(h) + l('M46 20C38 10 34 2 33 -6M36 6C28 6 24 2 21 -4M74 20C82 10 86 2 87 -6M84 6C92 6 96 2 99 -4', '#8a6038', 6) + p('M31 34Q60 14 89 34V41Q60 22 31 41Z', '#d8b483'); },
    bucket: function (h) { return p('M31 50Q34 38 44 36H76Q86 38 89 50Q60 40 31 50Z', h) + p('M40 0H80L88 40H32Z', '#a5b0ba') + p('M40 0H54L50 40H32Z', '#c3ccd4') + p('M36 26H84L86 32H34Z', '#7e8a95') + l('M32 40H88', '#dbe2e8', 5); },
    acorn: function (h) { return p('M31 50Q34 38 44 36H76Q86 38 89 50Q60 40 31 50Z', h) + p('M28 40C28 12 46 4 60 4C74 4 92 12 92 40Q60 48 28 40Z', '#8a5a32') + l('M38 30l8 6l8-6l8 6l8-6l8 6l6-6M44 18l8 6l8-6l8 6l8-6', '#6b4222', 3) + l('M60 5Q60 -4 68 -6', '#6b4222', 6); }
  }, SCARVES = { yellow: '#e0a92e', red: '#c8455c', blue: '#4a8cc4', teal: '#2f7f78' };
  function wear(k) { YOU.top = HATS[k && k.hat] || HATS.straw; YOU.scarf = SCARVES[k && k.scarf] || SCARVES.yellow; delete memo.you; }

  // the shoulder of each side in the box, for a figure drawn with its arms at rest
  function arm(who, up) {
    var a = F[who].arm; if (!a) return ''; var w = a[2];
    if (a[3]) return p('M' + (20 - w * .8) + ' 6Q20 -2 ' + (20 + w * .8) + ' 6L' + (20 + w * .5) + ' 44L20 60L' + (20 - w * .4) + ' 46Z', a[0]) + l('M14 40L17 52M20 42V56M26 40L23 50', a[1], 3);   // a wing
    return l('M20 12V40', a[0], w) + e(20, 48, w * .56, w * .58, a[1]);
  }
  function arms(who) { return F[who].arm ? g('translate(16 86) rotate(14 20 12)', arm(who)) + g('translate(64 86) rotate(-14 20 12)', arm(who)) : ''; }

  // ---------- things to hold (box 100)
  var PAPER = '#fbf3e0', PROP = {
    cups: function () { return [[26, '#c8553d'], [72, '#3f7a4a']].map(function (q) { return l('M' + (q[0] + 14) + ' 48q14 2 4 20', q[1], 5) + p('M' + (q[0] - 18) + ' 38H' + (q[0] + 18) + 'L' + (q[0] + 14) + ' 80H' + (q[0] - 14) + 'Z', q[1]) + e(q[0], 38, 18, 5, '#f3ead8') + l('M' + (q[0] - 5) + ' 28q-6 -8 0 -16M' + (q[0] + 6) + ' 28q-6 -8 0 -16', '#fff', 3); }).join(''); },
    half: function () { return p('M12 16H88V54L76 48L66 60L54 50L42 62L30 52L20 60L12 54Z', PAPER, ' stroke="#b89a68" stroke-width="3" stroke-linejoin="round"') + l('M24 27H76M24 37H70M24 46H46', '#7a6a50', 3.500); },
    spoon: function () { return e(50, 24, 16, 20, '#c3ccd4') + e(48, 22, 9, 13, '#e6ebef') + l('M50 44V92', '#a5b0ba', 8); },
    post: function () { return p('M36 24L50 8L64 24V94H36Z', '#c08a4e') + p('M50 8L64 24V94H52Z', '#9a6a38') + l('M30 44H70M30 66H70', '#7a5230', 5); },
    sign: function () { return p('M44 30H56V96H44Z', '#9a6a38') + p('M8 12H76L94 28L76 44H8Z', '#e0b878', ' stroke="#7a5230" stroke-width="3" stroke-linejoin="round"') + l('M24 28H64M54 20L64 28L54 36', '#7a5230', 5); },
    map: function () { return p('M8 24L36 14L64 24L92 14V76L64 86L36 76L8 86Z', '#f3e4bd', ' stroke="#a08250" stroke-width="3" stroke-linejoin="round"') + l('M36 14V76M64 24V86', '#cdb47c', 2.500) + l('M18 66Q36 40 52 54T84 32', '#c8553d', 3.500) + p('M76 24L88 34M88 24L76 34', 'none', ' stroke="#c8553d" stroke-width="4"'); }
  };
  function svg(w, h, s) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '">' + s + '</svg>'; }
  var memo = {};
  function src(who) {   // a whole figure as one picture, for the map: a little air above for the antlers
    if (!F[who]) return null; if (!memo[who]) memo[who] = { src: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -8 120 188" width="240" height="376">' + F[who].body('') + arms(who) + '</svg>'), ar: 120 / 188 }; return memo[who];
  }
  return { F: F, has: function (w) { return !!F[w]; }, body: function (w, m) { return F[w].body(m || ''); }, arm: arm, arms: arms, prop: function (n) { return PROP[n] ? PROP[n]() : ''; }, props: Object.keys(PROP), src: src, svg: svg, wear: wear, hats: Object.keys(HATS), scarves: SCARVES };
})();
