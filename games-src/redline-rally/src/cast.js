/* The people of the journey, head to boots, in the same flat inks as the faces (art.js). Used on the map (place.js) and on the stage of the story.
   person(id, {pose, mood, hold}) = SVG text, box 120 x 210, boots on y 204. pose: '' | point | cheer | hips | shrug | hold. mood as in art.js: '' | gasp | grin | sad | cross. */
var SUIT = { you: '#d83a3a', mara: '#4f6f7c', juno: '#2f7be0', pia: '#8a52d6', dax: '#6b7280', oto: '#2ea86b', kit: '#e8a824', bex: '#3a2a5c' };
var ARMS = {   /* [left, right]: shoulder, elbow, hand; the light comes from the right */
  '': [[[33, 112], [25, 134], [28, 154]], [[87, 112], [95, 134], [92, 154]]],
  point: [[[33, 112], [25, 134], [28, 154]], [[87, 112], [104, 108], [118, 96]]],
  cheer: [[[33, 112], [15, 96], [10, 70]], [[87, 112], [105, 96], [110, 70]]],
  hips: [[[33, 112], [14, 130], [36, 144]], [[87, 112], [106, 130], [84, 144]]],
  shrug: [[[33, 112], [18, 130], [4, 118]], [[87, 112], [102, 130], [116, 118]]],
  hold: [[[33, 112], [25, 134], [28, 154]], [[87, 112], [98, 132], [110, 116]]],
  hide: [[[33, 112], [26, 96], [44, 84]], [[87, 112], [94, 96], [76, 84]]]
};
var MOOD = {   /* brows and mouth over the face; 'oh' is the gasp of art.js */
  sad: Ln('M41 50L53 45M79 50L67 45', '#4a2a1c', 3) + Ln('M52 73Q60 65 68 73', '#8a2f2a', 2.8),
  cross: Ln('M41 44L54 50M79 44L66 50', '#4a2a1c', 4) + Ln('M53 71H67', '#8a2f2a', 2.8),
  sly: Ln('M41 47H53M67 47L79 42', '#4a2a1c', 3) + Ln('M52 68Q61 74 70 65', '#8a2f2a', 2.8),
  flat: Ln('M41 47H53M67 47H79', '#4a2a1c', 3) + Ln('M53 70H67', '#8a2f2a', 2.8)
};
var THING = {   /* things to hold, box 40 x 40, held at the middle of the bottom edge */
  note: A('M5 2H35V36H5Z', '#fffaf0') + A('M27 2L35 10H27Z', '#e2d3ae') + Ln('M10 10H22M10 16H28', '#8f7fa0', 2.4) + '<path d="M26.5 22.5A6 6 0 1 0 28 27" fill="none" stroke="#a8683c" stroke-width="2.6"/>',
  cup: Ln('M29 14Q39 14 36 23Q34 28 28 27', '#c98a12', 4) + A('M7 8H31L28 36H10Z', '#f3b63f') + A('M22 8H31L28 36H22Z', '#ffd875') + '<ellipse cx="19" cy="8" rx="12" ry="3.6" fill="#6d3b22"/>' + A('M10 4L15 11L18 4Z', '#fff2d6'),
  newcup: Ln('M29 14Q39 14 36 23Q34 28 28 27', '#a22d20', 4) + A('M7 8H31L28 36H10Z', '#e2452b') + A('M22 8H31L28 36H22Z', '#ff7a4c') + '<ellipse cx="19" cy="8" rx="12" ry="3.6" fill="#7a2418"/>',
  coffee: Ln('M29 14Q38 14 35 23Q33 27 28 26', '#7e868c', 3.4) + A('M8 8H30V36H8Z', '#a9b1b6') + A('M22 8H30V36H22Z', '#d6dcde') + '<ellipse cx="19" cy="8" rx="11" ry="3.4" fill="#4a2a1c"/>',
  parcel: A('M2 10H38V37H2Z', '#c98a4a') + A('M28 10H38V37H28Z', '#e3ad6c') + Ln('M20 10V37M2 22H38', '#fff2d6', 3) + A('M12 9Q14 0 20 8Q26 0 28 9Z', '#fff2d6'),
  helmet: A('M4 32Q0 4 20 4T36 32L30 36H10Z', '#fff2d6') + A('M17 4H24V24H17Z', '#e2452b') + A('M7 20H34V30H7Z', '#4a2a1c') + A('M10 22H31V28H10Z', '#6fb7c2'),
  sandwich: A('M3 14Q20 2 37 14L35 20H5Z', '#e0a452') + A('M2 20H38L34 26H6Z', '#7fb052') + A('M5 25H35V30H5Z', '#e2452b') + A('M4 29H36L33 36H7Z', '#c98a3c'),
  book: A('M4 5H34V36H4Z', '#1f7f8c') + A('M8 5H12V36H8Z', '#125a66') + A('M16 12H30V20H16Z', '#fff2d6') + A('M34 7L37 9V37H6L4 36H34Z', '#fff2d6'),
  spanner: Ln('M8 34L26 14', '#9aa3a8', 7) + A('M22 4Q30 0 37 6L30 10L31 15L37 17Q33 24 25 20Q18 14 22 4Z', '#c9ced0'),
  ticket: A('M3 10H37V17Q33 20 37 24V31H3V24Q7 20 3 17Z', '#f3b63f') + Ln('M12 12V29', '#a86f22', 2, ' stroke-dasharray="3 4"') + Ln('M18 17H30M18 24H26', '#7a4a1c', 2.6)
};
function person(id, o) {
  o = o || {}; var f = SUIT[id] || SUIT.you, d = mix(f, INK, .28), l = mix(f, '#ffe7a6', .35), a = ARMS[o.hold ? 'hold' : o.pose || ''] || ARMS[''], sk = (FACE[id] || FACE.you).sk;
  var arm = function (q, c) { var j = 'M' + q[0].join(' ') + 'L' + q[1].join(' ') + 'L' + q[2].join(' '); return Ln(j, c, 15) + Ci(q[2][0], q[2][1], 7.6, sk); };
  var md = o.mood || (id === 'bex' ? 'flat' : ''), own = MOOD[md], head = face(id === 'you' ? '' : id, f).replace('<svg class="face', '<svg x="10" y="2" width="100" height="100" data-mood="' + (md === 'oh' ? 'gasp' : md) + '" class="face');
  if (own) head = head.replace('<g class="mo">', '<g class="mo" style="display:none">') + own;
  return '<g class="ps">' + (o.bare ? '' : arm(a[0], d)) + A('M36 150H58V194H38Z', d) + A('M62 150H84L82 194H62Z', f) + A('M30 194Q32 186 58 188V204H30Z', INK) + A('M90 194Q88 186 62 188V204H90Z', '#3f3360') +
    A('M29 108Q32 94 60 94T91 108L87 156H33Z', f) + A('M68 94Q90 96 91 108L87 156H70Q78 124 68 94Z', l) + Ln('M60 98V152', d, 2.4) + A('M33 144H87V152H33Z', INK) + A('M54 143H66V153H54Z', '#f3b63f') + Ci(77, 116, 6.4, CREAM) + head +
    (o.bare ? '' : arm(a[1], l)) + (o.hold && THING[o.hold] ? '<g transform="translate(' + (a[1][2][0] - 20) + ' ' + (a[1][2][1] - 36) + ')">' + THING[o.hold] + '</g>' : '') + '</g>';
}
function svgUrl(w, h, s) { return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w * 3 + '" height="' + h * 3 + '"><style>.mg,.mw{display:none}[data-mood=gasp] .mg,[data-mood=grin] .mw{display:block}[data-mood=gasp] .mo,[data-mood=grin] .mo{display:none}</style>' + s + '</svg>'); }
var FIGS = {};
function castFig(id) { return FIGS[id] || (FIGS[id] = { src: svgUrl(120, 210, person(id, { pose: id === 'bex' ? '' : id === 'dax' ? 'hips' : '', hold: id === 'bex' ? 'cup' : '' })), ar: 120 / 210 }); }

/* for the stage of the story (shell/gx-story.js): body with the mood, arms apart so that they can wave and point */
function actorOf(id) {
  if (!SUIT[id]) return null; var f = SUIT[id];
  return { box: [120, 206], moods: ['oh', 'sad', 'cross', 'sly', 'flat', 'glad'], svg: function (m) { return person(id, { mood: m, bare: 1 }); },
    arms: { box: [30, 66], pivot: [15, 9], hand: [15, 56], at: [[34, 113], [86, 113]], svg: Ln('M15 9V46', mix(f, INK, .16), 15) + Ln('M18 9V44', mix(f, '#ffe7a6', .3), 5) + Ci(15, 54, 7.6, (FACE[id] || FACE.you).sk) } };
}
