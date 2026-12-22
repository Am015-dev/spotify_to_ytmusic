/* Wildhaven, the journey's place (global WH_PLACE, used by journey.js + shell/gx-journey.js): one drawn river valley with six regions along one road.
   Laptop: along the south bank to the right, over the bridge, back along the north bank. Phone: bottom to top. Scenery only, no words.
   Every piece stands on a baseline y; pieces that would hide the road, a stop, a person or a sign are left out by clear().
   FIG: the same drawn animals and people as cut-out figures (data URIs), so nothing has to be loaded. */
var WH_PLACE = (function () {
  'use strict';
  var n1 = function (v) { return Math.round(v * 10) / 10; };
  function S(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>'; }
  function P(a, f) { return S('M' + a.map(function (p) { return n1(p[0]) + ' ' + n1(p[1]); }).join('L') + 'z', f); }
  function R(x, y, w, h, f, r) { return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" fill="' + f + '"' + (r ? ' rx="' + r + '"' : '') + '/>'; }
  function E(x, y, a, b, f, t) { return '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(a) + '" ry="' + n1(b) + '" fill="' + f + '"' + (t ? ' transform="rotate(' + t + ' ' + n1(x) + ' ' + n1(y) + ')"' : '') + '/>'; }
  function L(d, c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (x || '') + '/>'; }
  function at(x, y, k, f, s) { return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') scale(' + (k * (f || 1)).toFixed(2) + ' ' + k.toFixed(2) + ')">' + s + '</g>'; }
  function rng(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
  var SH = 'rgba(40,34,20,.18)', eye = function (x, y) { return E(x, y, 1.7, 1.9, '#241a12'); };
  function legs(xs, h, c, w) { return xs.map(function (x, i) { return R(x - w / 2, -h, w, h, c[i % c.length], w * .3) + R(x - w / 2, -3, w, 3, '#3a2c20', 1); }).join(''); }

  /* ---- animals: feet on (0,0), looking right, 60 to 100 high ---- */
  var AN = {
    deer: function () { return legs([-14, -8, 9, 14], 26, ['#8c5628', '#a86c36'], 5) + E(0, -32, 21, 11, '#b97a40') + E(-3, -28, 14, 6, '#d7a36b') + P([[11, -36], [22, -60], [29, -56], [20, -28]], '#b97a40') + E(28, -60, 9, 5.5, '#b97a40', 18) + E(35, -57.5, 3, 2.5, '#4a2e16') + E(20, -64, 5, 2.6, '#a86c36', -30) + L('M24 -65q-3 -12 -10 -16M22 -73l-9 1M26 -65q3 -12 10 -15M28 -74l8 2', '#6d4a28', 2.4) + E(-21, -35, 4, 3, '#f3e6cf') + eye(28, -61.5); },
    tortoise: function () { return E(-15, -4, 7, 5, '#6f8a3e') + E(14, -4, 7, 5, '#6f8a3e') + S('M-27 -7q2 -27 27 -27t27 27z', '#8a6b35') + S('M-18 -13l8 -11h12l8 11l-6 6h-16z', '#a98645') + L('M-10 -24l-5 -6M2 -24l5 -7M10 -13h12M-18 -13h-8', '#6b5126', 2) + E(32, -16, 9, 7, '#86a24b') + L('M24 -9q5 0 6 -5', '#86a24b', 7) + eye(35, -18); },
    zebra: function () { return legs([-15, -9, 10, 16], 28, ['#e9e4da', '#f8f4ec'], 5.5) + E(0, -36, 23, 13, '#f8f4ec') + P([[10, -40], [24, -64], [34, -58], [22, -30]], '#f8f4ec') + E(34, -63, 11, 6.5, '#f8f4ec', 22) + E(43, -59.5, 4.5, 4, '#3a332c') + L('M20 -66q-7 12 -10 26', '#2b2622', 5) + L('M-13 -47v21M-6 -49v25M1 -49v26M8 -48v24M15 -51l8 6M19 -58l9 6M30 -69l-2 7M-19 -42v12', '#2b2622', 3) + E(25, -71, 2.5, 5.5, '#f8f4ec', -20) + L('M-22 -40q-7 6 -5 16', '#2b2622', 2.5) + eye(34, -65); },
    giraffe: function () { return legs([-13, -7, 9, 14], 40, ['#d79a3c', '#edb957'], 5) + E(0, -47, 20, 12, '#edb957') + P([[6, -52], [21, -98], [30, -96], [20, -42]], '#edb957') + E(31, -100, 11, 6, '#edb957', 16) + E(40, -97, 4, 3.6, '#f6dba0') + L('M22 -105v-8M27 -106v-8', '#8a5a24', 2.4) + E(18, -103, 5, 2.5, '#d79a3c', -20) + [[-11, -50, 5], [-2, -44, 4.5], [6, -53, 4.5], [13, -46, 4], [13, -62, 3.6], [19, -72, 3.5], [21, -84, 3], [-14, -42, 3.4]].map(function (q) { return E(q[0], q[1], q[2], q[2] * .85, '#a8662a'); }).join('') + L('M20 -99q-7 24 -14 46', '#8a5a24', 3) + eye(31, -102); },
    elephant: function () { return legs([-20, -11, 12, 21], 26, ['#747b8c', '#8b92a3'], 10) + E(0, -40, 31, 22, '#8b92a3') + E(31, -50, 16, 15, '#8b92a3') + L('M43 -48q9 10 4 30q-1 7 5 8', '#8b92a3', 8) + P([[39, -38], [54, -30], [41, -33]], '#fff8e8') + E(20, -50, 12, 16, '#a3aaba') + E(20, -49, 8, 11.5, '#c9a9ad') + L('M-31 -42q-7 7 -5 18', '#747b8c', 3) + eye(36, -54); },
    lion: function () { return legs([-17, -10, 10, 17], 20, ['#bd8335', '#d99f49'], 7) + E(-2, -29, 24, 13, '#d99f49') + E(22, -40, 18, 19, '#8c4f1f') + E(24, -39, 12.5, 13, '#dfa955') + E(30, -34, 7, 5, '#f4dcae') + E(33, -36.5, 2.8, 2, '#4a2712') + E(14, -52, 4, 4, '#dfa955') + E(33, -53, 4, 4, '#dfa955') + L('M-25 -33q-13 0 -11 -15', '#d99f49', 3.5) + E(-36, -50, 4.5, 5.5, '#8c4f1f') + eye(21, -42) + eye(30, -43); },
    tiger: function () { return legs([-19, -12, 10, 17], 18, ['#d97a22', '#ee9336'], 7) + E(-1, -27, 26, 12, '#ee9336') + E(0, -21, 18, 5, '#fdf0da') + E(26, -36, 13, 12, '#ee9336') + E(32, -31, 7, 5, '#fdf0da') + E(35, -33.5, 2.5, 2, '#4a2712') + E(18, -46, 4, 4, '#ee9336') + E(33, -47, 4, 4, '#ee9336') + L('M-15 -38l2 11M-7 -39l1 12M1 -39v12M9 -38l-1 11M20 -46l3 6M26 -48v6M15 -36l5 2M-27 -31l-7 -3', '#2b1c12', 3) + L('M-26 -29q-14 1 -13 -14', '#ee9336', 5) + eye(23, -38) + eye(31, -39); },
    flamingo: function () { return L('M-2 -30L0 0h6M4 -30l-1 14l9 -1', '#c9577a', 2.6) + E(0, -39, 17, 11, '#f28aa6', -8) + E(-7, -40, 12, 7.5, '#dd6a8b', -14) + L('M13 -42q14 -5 6 -20q-6 -13 6 -16', '#f28aa6', 6) + E(27, -78, 6.5, 5.5, '#f28aa6') + S('M32 -80q9 0 6 10q-4 -5 -8 -5z', '#33262a') + eye(27, -79.5); },
    penguin: function () { return E(-6, -2, 7, 3, '#e79a2e') + E(7, -2, 7, 3, '#e79a2e') + E(0, -26, 17, 25, '#26303f') + E(3, -23, 11.5, 20, '#fbfaf5') + E(3, -53, 11, 11, '#26303f') + E(6, -51, 6.5, 7, '#fbfaf5') + P([[12, -54], [23, -50], [12, -47]], '#e79a2e') + E(-14, -28, 5, 15, '#1b2431', 14) + eye(8, -54); },
    bear: function () { return legs([-20, -12, 11, 19], 17, ['#d5dee4', '#eef3f5'], 10) + E(0, -29, 29, 17, '#f4f8f9') + E(30, -36, 13, 11, '#f4f8f9') + E(40, -32, 7, 5, '#e2eaee') + E(45, -34, 2.8, 2.3, '#26303f') + E(23, -46, 4, 4, '#e2eaee') + E(34, -47, 4, 4, '#e2eaee') + eye(33, -38.5); },
    owl: function () { return R(-22, -7, 44, 7, '#7a5230', 3) + E(0, -29, 15, 22, '#8f6a42') + E(0, -24, 10, 15, '#dcc39a') + L('M-5 -30h2M3 -30h2M-6 -23h3M3 -23h3M-3 -16h2M2 -16h2', '#8f6a42', 2.2) + E(0, -50, 15, 12, '#8f6a42') + P([[-14, -55], [-13, -67], [-4, -60]], '#8f6a42') + P([[14, -55], [13, -67], [4, -60]], '#8f6a42') + E(-6, -50, 6.5, 6.5, '#fbf3df') + E(6, -50, 6.5, 6.5, '#fbf3df') + E(-6, -50, 3, 3.5, '#241a12') + E(6, -50, 3, 3.5, '#241a12') + P([[-3, -46], [3, -46], [0, -40]], '#e79a2e') + E(-14, -28, 5, 15, '#74522f', 8) + E(14, -28, 5, 15, '#74522f', -8); },
    croc: function () { return P([[-54, -5], [-24, -17], [-22, -3]], '#4f7d46') + E(-3, -11, 25, 10, '#5f9152') + legs([-16, 14], 7, ['#4f7d46'], 8) + P([[18, -18], [52, -12], [52, -7], [18, -5]], '#5f9152') + P([[24, -7], [51, -7], [44, -4], [24, -3]], '#e9e2b8') + E(22, -20, 5, 4.5, '#5f9152') + L('M-40 -12l3 -5l4 4l4 -6l4 4l4 -7l4 5l5 -6l4 5l5 -5l4 5l5 -5', '#3f6a38', 2.6) + eye(23, -21); },
    ape: function () { return E(-9, -4, 9, 5, '#2f2b30') + E(12, -4, 9, 5, '#2f2b30') + E(0, -25, 21, 20, '#3f3a40') + E(3, -23, 12, 13, '#6a6168') + E(6, -50, 14, 14, '#3f3a40') + E(9, -48, 9.5, 9, '#8b7d80') + L('M-17 -33q-12 14 -7 30M20 -33q12 13 8 29', '#3f3a40', 9) + eye(6, -51) + eye(13, -51) + L('M6 -43q4 2 8 0', '#3a2c2c', 1.8); },
    goat: function () { return legs([-12, -6, 8, 13], 18, ['#d8cfbf', '#efe8da'], 5) + E(0, -26, 19, 11, '#f5efe3') + P([[9, -30], [18, -44], [27, -40], [19, -22]], '#f5efe3') + E(26, -45, 9, 6, '#f5efe3', 18) + L('M22 -50q-3 -9 -11 -9M26 -50q0 -10 -8 -13', '#8c7a5e', 3) + E(17, -44, 5, 2.5, '#d8cfbf', 10) + L('M28 -40v6', '#d8cfbf', 3) + E(33, -43, 2, 1.7, '#6a5546') + eye(26, -47); }
  };
  /* ---- people: a whole figure with a coat, a face and something of their own ---- */
  function person(o) {
    var c = o.c, d = o.d, s = o.s || '#e9b98f', h = o.h || '#4a2f1c';
    var t = E(0, 0, 22, 5, SH) + R(-10, -22, 8, 21, '#3a3430', 2) + R(2, -22, 8, 21, '#3a3430', 2) + E(-7, -1, 7, 3, '#241d18') + E(8, -1, 7, 3, '#241d18')
      + S(o.dress ? 'M-14 -62h28l10 50h-48z' : 'M-15 -62q15 -7 30 0l4 44h-38z', c) + S('M0 -64h15l4 46h-19z', d) + L('M-14 -57q-10 10 -9 25M14 -57q11 9 10 25', c, 8) + E(-23, -31, 4, 4, s) + E(24, -31, 4, 4, s)
      + R(-4, -70, 8, 9, s) + E(0, -80, 13, 14, s) + (o.long ? S('M-15 -80q-2 -18 15 -18t15 18q2 14 1 22h-6q3 -20 -3 -26q-14 0 -19 -4q0 18 1 30h-4q-2 -12 0 -22z', h) : S('M-14 -80q-2 -17 14 -17t14 17q-3 -8 -9 -9q-11 1 -15 -1q-2 3 -4 10z', h))
      + E(-5, -79, 1.6, 2, '#241a12') + E(5, -79, 1.6, 2, '#241a12') + L('M-4 -73q4 3 8 0', '#8a4a34', 1.7);
    if (o.hat === 'ranger') t += E(0, -90, 23, 5, '#6b4a26') + S('M-12 -90q-1 -15 5 -15q7 4 14 0q6 1 5 15z', '#7f5a30') + R(-12, -94, 24, 4, '#2f6b3c');
    if (o.hat === 'top') t += E(0, -91, 19, 4.5, '#2b2230') + R(-11, -114, 22, 23, '#3a2d42', 2) + R(-11, -97, 22, 5, '#d8472c');
    if (o.hat === 'cap') t += S('M-14 -86q0 -13 14 -13t14 13z', o.hc || '#2f5a86') + E(9, -86, 12, 3, '#22415f');
    if (o.glasses) t += L('M-9 -79a4 4 0 1 0 8 0a4 4 0 1 0 -8 0M1 -79a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', '#3a3430', 1.4);
    if (o.beard) t += S('M-12 -76q1 15 12 15t12 -15q-5 5 -12 4q-7 1 -12 -4z', h);
    if (o.item === 'staff') t += L('M27 -2V-72', '#7a5230', 3.5) + E(27, -75, 5, 5, '#e0a93b');
    if (o.item === 'book') t += R(-34, -40, 18, 14, '#8a3b2c', 2) + R(-32, -38, 14, 10, '#f6efdc');
    if (o.item === 'case') t += R(17, -30, 19, 15, '#8a5a2b', 2) + L('M22 -30v-4h9v4', '#5b3b17', 2);
    if (o.item === 'plan') t += '<g transform="rotate(-24 -25 -34)">' + R(-38, -38, 26, 8, '#fbf4e2', 3) + '</g>';
    return t;
  }
  var WHO = {
    me: { c: '#3f8f4e', d: '#2f7340', hat: 'ranger', item: 'staff', h: '#5a3a20' }, guide: { c: '#8a6a3a', d: '#6e5229', hat: 'ranger', h: '#d9d3c8', long: 1 },
    rival: { c: '#c14a35', d: '#9c3524', hat: 'top', h: '#7a2f1b', long: 1, dress: 1, item: 'plan' }, pip: { c: '#e09a35', d: '#bf7b1f', hat: 'cap', h: '#3a2417' },
    marrow: { c: '#f2efe6', d: '#d8d3c4', glasses: 1, h: '#2f2a2a', s: '#b9835a', item: 'case' }, quill: { c: '#6a5aa8', d: '#503f8c', glasses: 1, h: '#cfc9c2', long: 1, item: 'book' },
    fenn: { c: '#4d5a46', d: '#38432f', hat: 'top', h: '#2f2a22', beard: 1, item: 'case' }, lark: { c: '#2d7a78', d: '#1f5d5b', glasses: 1, h: '#1f1712', s: '#8a5a3a', item: 'book' },
    sorrel: { c: '#2f5a86', d: '#22415f', hat: 'cap', h: '#a8552a', beard: 1, item: 'staff' }, ferris: { c: '#5b3a4a', d: '#432936', h: '#151010', s: '#d9a77c', item: 'case' } };
  var BOX = { deer: [-36, -86, 78, 90], tortoise: [-32, -38, 78, 42], zebra: [-32, -80, 84, 84], giraffe: [-26, -118, 74, 122], elephant: [-42, -70, 104, 74], lion: [-46, -64, 92, 68], tiger: [-46, -54, 92, 58], flamingo: [-24, -88, 68, 92], penguin: [-22, -68, 48, 72], bear: [-34, -54, 86, 58], owl: [-26, -72, 52, 76], croc: [-58, -30, 116, 34], ape: [-34, -68, 70, 72], goat: [-26, -68, 66, 72] };
  var memo = {};
  function uri(k, inner, b) { return memo[k] || (memo[k] = { src: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + b.join(' ') + '" width="' + b[2] * 3 + '" height="' + b[3] * 3 + '">' + inner + '</svg>'), ar: b[2] / b[3] }); }
  function animal(k) { return uri('a:' + k, AN[k](), BOX[k]); }
  function flag() { return uri('flag', E(0, 0, 16, 4, SH) + R(-10, -8, 20, 8, '#8a7a5a', 2) + L('M0 -6V-112', '#5b3b17', 4) + E(0, -114, 4.5, 4.5, '#e0a93b') + S('M2 -110q22 -9 44 0t30 -2v42q-16 6 -32 0t-42 2z', '#c14a35') + S('M2 -110q22 -9 44 0t30 -2v8q-16 6 -32 0t-42 2z', '#9c3524') + E(38, -80, 15, 3.5, '#2b2230') + R(29, -98, 18, 18, '#3a2d42', 1) + R(29, -86, 18, 4, '#f2b01e'), [-18, -120, 98, 125]); }
  function people(k) { return uri('p:' + k, person(WHO[k] || WHO.pip), [-40, -117, 80, 122]); }

  /* ---- things of the valley ---- */
  var tree = function (x, y, k, c) { c = c || '#6fa552'; return at(x, y, k, 1, E(4, 1, 17, 5, SH) + R(-3, -16, 6, 16, '#86603c') + E(0, -30, 17, 18, c) + E(-6, -36, 9, 9, 'rgba(255,255,255,.2)') + E(7, -22, 9, 7, 'rgba(20,50,20,.16)')); };
  var pine = function (x, y, k, c, snow) { c = c || '#3f7d55'; return at(x, y, k, 1, E(3, 1, 15, 4, SH) + R(-2.5, -10, 5, 10, '#7a5636') + P([[-16, -8], [16, -8], [0, -32]], c) + P([[-12, -23], [12, -23], [0, -45]], c) + P([[-8, -37], [8, -37], [0, -56]], c) + (snow ? P([[-8, -37], [-3, -40], [1, -36], [5, -40], [8, -37], [0, -56]], '#fff') + P([[-12, -23], [-6, -27], [0, -23], [6, -27], [12, -23], [7, -32], [-7, -32]], '#f3f9fc') + P([[-16, -8], [-8, -12], [0, -8], [8, -12], [16, -8], [10, -17], [-10, -17]], '#e6f1f6') : '')); };
  var acacia = function (x, y, k) { return at(x, y, k, 1, E(6, 1, 24, 5, SH) + L('M0 0q-2 -18 3 -30M2 -24q-8 -10 -18 -12M3 -28q9 -8 18 -9', '#7a5636', 4.5) + E(0, -46, 34, 9, '#8d9f45') + E(-10, -51, 20, 7, '#a5b556') + E(16, -41, 18, 6, '#7c8e3a')); };
  var bush = function (x, y, k, c) { return at(x, y, k, 1, E(2, 1, 18, 4, SH) + E(-8, -7, 10, 9, c || '#5f9a4a') + E(7, -8, 11, 10, c || '#5f9a4a') + E(0, -12, 10, 9, c || '#70ab58') + [[-9, -9], [3, -14], [9, -6]].map(function (q, i) { return E(q[0], q[1], 1.9, 1.9, ['#f6d04d', '#fff', '#ef7d7d'][i]); }).join('')); };
  var rock = function (x, y, k, snow) { return at(x, y, k, 1, E(3, 1, 24, 5, SH) + P([[-22, 0], [-16, -16], [-4, -23], [9, -19], [20, -7], [22, 0]], '#9a9388') + P([[-4, -23], [9, -19], [4, -8], [-8, -11]], '#b9b2a5') + (snow ? P([[-16, -16], [-4, -23], [9, -19], [12, -15], [2, -14], [-6, -17]], '#fff') : '')); };
  var flowers = function (x, y) { return [[0, 0, '#f6d04d'], [9, 4, '#fff'], [-8, 5, '#ef8fa6'], [4, 9, '#fff'], [15, 9, '#f6d04d']].map(function (q) { return L('M' + (x + q[0]) + ' ' + (y + q[1]) + 'v5', '#4f8a3e', 1.5) + E(x + q[0], y + q[1], 2.6, 2.6, q[2]); }).join(''); };
  var reed = function (x, y) { return L('M' + x + ' ' + y + 'q-2 -12 -5 -18M' + (x + 4) + ' ' + y + 'v-22M' + (x + 8) + ' ' + y + 'q3 -10 6 -16', '#5a8a45', 2.5) + E(x + 4, y - 24, 2.2, 5, '#7a5230') + E(x - 5, y - 20, 2, 4.5, '#7a5230'); };
  // a six-sided pen with a wooden fence, like the pens of the game, and somebody living in it
  function pen(x, y, r, g, who, k) {
    var b = r * .5, q = [[-r, 0], [-r / 2, -b], [r / 2, -b], [r, 0], [r / 2, b], [-r / 2, b]], line = function (a) { return a.map(function (p, i) { return (i ? 'L' : 'M') + n1(x + p[0]) + ' ' + n1(y + p[1]); }).join(''); };
    var posts = function (a) { var s = ''; for (var i = 0; i < a.length - 1; i++) for (var t = 0; t < 1; t += .34) s += R(x + a[i][0] + (a[i + 1][0] - a[i][0]) * t - 2, y + a[i][1] + (a[i + 1][1] - a[i][1]) * t - 13, 4, 15, '#7a5230', 1); return s; };
    var rail = function (a) { return L(line(a), '#8f6438', 3, ' transform="translate(0 -9)"') + L(line(a), '#8f6438', 3, ' transform="translate(0 -3)"') + posts(a); };
    return E(x + 4, y + 5, r * 1.05, b * 1.05, SH) + P(q.map(function (p) { return [x + p[0], y + p[1]]; }), g) + rail([q[0], q[1], q[2], q[3]]) + (who ? at(x - 2, y + b * .34, k, 1, E(0, 0, 26, 5, SH) + AN[who]()) : '') + rail([q[3], q[4], q[5], q[0]]);
  }
  function box(x, y, w, h, d, c, dk, roof) { var e = d * .45; return E(x + w / 2 + d * .4, y + 1, w * .7 + d * .3, 7, SH) + P([[x + w, y], [x + w + d, y - e], [x + w + d, y - e - h], [x + w, y - h]], dk) + R(x, y - h, w, h, c) + (roof ? P([[x - 4, y - h], [x + w + 3, y - h], [x + w * .5, y - h - w * .42]], roof[0]) + P([[x + w + 3, y - h], [x + w + d + 3, y - h - e], [x + w * .5 + d, y - h - e - w * .42], [x + w * .5, y - h - w * .42]], roof[1]) : ''); }
  var hut = function (x, y, k, c, r) { return at(x, y, k, 1, box(-22, 0, 40, 28, 16, c || '#efe0bd', '#cdb98c', r || ['#b8503a', '#8f3a28']) + R(-8, -19, 11, 19, '#6d4a28', 2) + R(-19, -20, 8, 8, '#8fc3dc', 1) + R(8, -20, 8, 8, '#8fc3dc', 1)); };
  var kiosk = function (x, y, k, a) { a = a || '#c8503a'; return at(x, y, k, 1, box(-17, 0, 32, 24, 10, '#f6ead0', '#d6c498') + R(-14, -17, 26, 9, '#5b4630', 1) + R(-19, -9, 37, 4, '#a5733d', 1) + [0, 1, 2, 3, 4].map(function (i) { return S('M' + (-21 + i * 8) + ' -31h8v8a4 4 0 0 1 -8 0z', i % 2 ? '#fffaf0' : a); }).join('') + P([[-21, -31], [19, -31], [14, -39], [-16, -39]], a)); };
  var tent = function (x, y, k, a) { return at(x, y, k, 1, E(2, 1, 34, 6, SH) + P([[-30, 0], [30, 0], [24, -28], [-24, -28]], '#fff6e2') + [-24, -8, 8].map(function (v) { return P([[v, -28], [v + 8, -28], [v + 9, 0], [v - 2, 0]], a); }).join('') + P([[-28, -26], [28, -26], [0, -52]], a) + P([[-9, -26], [9, -26], [0, -52]], '#fff6e2') + L('M0 -52v-10', '#5b3b17', 2) + P([[0, -62], [13, -58], [0, -54]], '#f2b01e')); };
  var glass = function (x, y, k) { return at(x, y, k, 1, E(4, 1, 48, 8, SH) + S('M-42 0v-26a42 40 0 0 1 84 0v26z', '#bfe0e6') + S('M-42 0v-26a42 40 0 0 1 30 -38v64z', '#d9eff2') + E(-20, -10, 11, 12, '#5f9a4a') + E(14, -13, 14, 15, '#4f8a3e') + E(-2, -8, 9, 9, '#76b05c') + L('M-42 0v-26a42 40 0 0 1 84 0v26M-21 0v-60M0 0v-66M21 0v-60M-42 -26h84', '#5d8f96', 2.5) + R(-46, -4, 92, 6, '#c9b48a', 2) + R(-7, -20, 14, 20, '#f6efdc', 2)); };
  var aviary = function (x, y, k) { return at(x, y, k, 1, E(4, 1, 42, 7, SH) + S('M-36 0v-34q0 -34 36 -34t36 34v34z', 'rgba(255,255,255,.35)') + at(-6, -2, .52, 1, AN.owl()) + tree(19, -1, .8, '#5f9a4a') + L('M-36 0v-34q0 -34 36 -34t36 34v34M-24 0v-58M-12 0v-66M0 0v-68M12 0v-66M24 0v-58M-36 -20h72M-34 -42h68', '#7a6a4a', 1.7) + R(-39, -4, 78, 5, '#8f6438', 1) + E(0, -70, 4, 4, '#e0a93b')); };
  var hall = function (x, y, k) { return at(x, y, k, 1, box(-40, 0, 76, 40, 20, '#f2ead6', '#cfc3a2') + P([[-46, -40], [42, -40], [-2, -66]], '#b9c9cf') + P([[-38, -42], [34, -42], [-2, -62]], '#f2ead6') + [-33, -19, -5, 9, 23].map(function (v) { return R(v, -36, 7, 34, '#fffaf0', 2); }).join('') + R(-46, -4, 90, 5, '#d6c9a6', 1) + E(-2, -50, 5, 5, '#6a93a8')); };
  var wheel = function (x, y, k) { var s = E(6, 1, 40, 7, SH) + L('M-26 0L0 -62L26 0', '#8a5a2b', 5) + '<circle cx="0" cy="-62" r="46" fill="none" stroke="#c14a35" stroke-width="4.5"/><circle cx="0" cy="-62" r="36" fill="none" stroke="#e0a93b" stroke-width="2.5"/>'; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, c = Math.cos(a), q = Math.sin(a); s += L('M0 -62L' + n1(c * 46) + ' ' + n1(-62 + q * 46), '#a08050', 2) + S('M' + n1(c * 46 - 7) + ' ' + n1(-62 + q * 46) + 'h14l-2 11h-10z', ['#3f8f4e', '#e0a93b', '#2f6fa8', '#c14a35'][i % 4]); } return at(x, y, k, 1, s + E(0, -62, 6, 6, '#5b3b17')); };
  // the great gate of Wildhaven: the end of the road
  var gate = function (x, y, k) { return at(x, y, k, 1, E(6, 3, 104, 12, SH) + [-84, 60].map(function (v) { return box(v, 0, 26, 78, 12, '#e4d2a6', '#bca573') + R(v - 4, -86, 38, 9, '#8f6438', 2) + P([[v - 4, -86], [v + 34, -86], [v + 15, -110]], '#3f8f4e') + L('M' + (v + 15) + ' -110v-16', '#5b3b17', 2.5) + P([[v + 15, -126], [v + 35, -120], [v + 15, -113]], '#e0a93b'); }).join('') + L('M-62 -70Q2 -136 66 -70', '#6d4a28', 13) + L('M-62 -70Q2 -136 66 -70', '#e2c48a', 5) + E(2, -108, 19, 17, '#3f8f4e') + E(2, -108, 14, 12.5, '#fbf4e2') + E(2, -104, 5.5, 4.5, '#3f8f4e') + E(-6, -109, 2.3, 3, '#3f8f4e') + E(-1, -113, 2.3, 3, '#3f8f4e') + E(5, -113, 2.3, 3, '#3f8f4e') + E(10, -109, 2.3, 3, '#3f8f4e')); };
  var manor = function (x, y, k) { return at(x, y, k, 1, box(-36, 0, 68, 46, 24, '#ecd2c0', '#c79f86', ['#7d3346', '#5f2434']) + box(-54, 0, 22, 66, 10, '#ecd2c0', '#c79f86', ['#7d3346', '#5f2434']) + [-26, -8, 10].map(function (v) { return R(v, -38, 10, 13, '#5d7f96', 1); }).join('') + R(-9, -18, 13, 18, '#5b3b17', 2) + R(-47, -52, 8, 11, '#5d7f96', 1) + L('M-43 -76v-14', '#5b3b17', 2) + P([[-43, -90], [-24, -84], [-43, -78]], '#c14a35')); };
  var peak = function (x, y, w, h) { return P([[x - w, y], [x - w * .2, y - h * .82], [x, y - h], [x + w * .3, y - h * .66], [x + w, y]], '#a9bccb') + P([[x, y - h], [x + w * .3, y - h * .66], [x + w, y], [x + w * .1, y]], '#8ea5b7') + P([[x - w * .36, y - h * .66], [x - w * .2, y - h * .82], [x, y - h], [x + w * .3, y - h * .66], [x + w * .16, y - h * .56], [x + w * .04, y - h * .68], [x - w * .12, y - h * .54]], '#fff'); };
  var cloud = function (x, y, k) { return E(x, y, 46 * k, 14 * k, '#fff') + E(x - 20 * k, y - 9 * k, 20 * k, 14 * k, '#fff') + E(x + 12 * k, y - 13 * k, 26 * k, 18 * k, '#fff'); };
  var wave = function (x, y, c) { return L('M' + n1(x) + ' ' + n1(y) + 'q8 -6 16 0t16 0', c || '#a9dcf0', 2.8); };
  var boat = function (x, y, k) { return at(x, y, k, 1, E(0, 3, 32, 6, '#3f88ad') + P([[-30, -10], [32, -10], [20, 4], [-20, 4]], '#b5774a') + P([[0, -52], [0, -12], [22, -12]], '#fffaf0') + P([[-3, -44], [-3, -12], [-18, -12]], '#e0a93b')); };
  var snowman = function (x, y, k) { return at(x, y, k, 1, E(3, 1, 17, 4, 'rgba(60,90,120,.2)') + E(0, -11, 14, 12, '#fff') + E(0, -30, 10, 9.5, '#fff') + P([[2, -31], [15, -29], [2, -27]], '#e79a2e') + eye(-3, -33) + eye(4, -33) + R(-9, -42, 18, 4, '#3a2d42', 1) + R(-6, -52, 12, 11, '#3a2d42', 1) + L('M-9 -23q9 5 18 0', '#c14a35', 4)); };

  /* ---- the road, and what must stay free ---- */
  function field(o) {
    var p = [o.start].concat(o.stops), pts = [];
    for (var i = 0; i < p.length - 1; i++) { var a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c, c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], c2 = [c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6];
      for (var t = 0; t < 1; t += .05) { var u = 1 - t; pts.push([0, 1].map(function (k) { return u * u * u * b[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * c[k]; })); } }
    var fr = o.free, zones = o.stops.map(function (s) { return [s[0] - fr * 1.2, s[1] - fr * 1.7, s[0] + fr * 1.2, s[1] + fr * 1.35]; });
    Object.keys(o.boss).forEach(function (k) { var b = o.boss[k]; zones.push([b[0] - b[2] * .42, b[1] - b[2] * .95, b[0] + b[2] * .42, b[1] + 8]); });
    o.signs.forEach(function (s) { zones.push([s[0] - (o.wide ? 120 : 92), s[1] - 46, s[0] + (o.wide ? 120 : 92), s[1] + 6]); });
    return { pts: pts, clear: function (x0, y0, x1, y1, m) { m = m == null ? o.pave : m; return !pts.some(function (q) { return q[0] > x0 - m && q[0] < x1 + m && q[1] > y0 - m && q[1] < y1 + m; }) && !zones.some(function (z) { return x0 < z[2] && x1 > z[0] && y0 < z[3] && y1 > z[1]; }); } };
  }
  // piece = [half width, height, svg maker]; the first of the wishes that fits at (x, y) is taken; big ones block their ground
  function Scene(o) {
    var out = [], used = [];
    var wet = o.wet || [], free = function (x, y, w, h) { return !wet.some(function (q) { return y > q[0] && y - Math.min(h, 30) < q[1]; }) && y > (o.sky || -1e9) && o.f.clear(x - w, y - h, x + w, y + 7) && !used.some(function (u) { return x - w < u[2] && x + w > u[0] && y - Math.min(h, 34) < u[3] && y + 6 > u[1]; }); };
    var api = { put: function (x, y, q, k) { k = k || 1; var w = q[0] * k, h = q[1] * k; if (!free(x, y, w, h)) return false; used.push([x - w, y - Math.min(h, 34), x + w, y + 6]); out.push([y, q[2](x, y, k)]); return true; },
      // around (x, y): try near places until it fits, so the big pieces of a region always appear
      near: function (x, y, q, k) { for (var r = 0; r < 130; r += 12) for (var a = 0; a < 10; a++) if (api.put(x + Math.cos(a * .628) * r * (o.wide ? 1.6 : 1), y + Math.sin(a * .628) * r * .8, q, k)) return true; return false; },
      fill: function (x0, y0, x1, y1, sx, sy, seed, wish) { var r = rng(seed), n = 0; for (var y = y0; y <= y1; y += sy, n++) for (var x = x0 + (n % 2) * sx * .5; x < x1; x += sx) { var X = x + (r() - .5) * sx * .55, Y = y + (r() - .5) * sy * .5, w = wish[Math.floor(r() * wish.length)], k = .78 + r() * .42; api.put(X, Y, w, k); } },
      svg: function () { return out.sort(function (a, b) { return a[0] - b[0]; }).map(function (q) { return q[1]; }).join(''); } };
    return api;
  }
  var one = function (k, w, h) { return [w, h, function (x, y, s) { return at(x, y, s, x % 2 > 1 ? -1 : 1, E(0, 0, w * .9, 5, SH) + AN[k]()); }]; };
  var Q = {
    tree: [17, 48, function (x, y, k) { return tree(x, y, k); }], tree2: [17, 48, function (x, y, k) { return tree(x, y, k, '#87b85e'); }], dark: [17, 48, function (x, y, k) { return tree(x, y, k, '#4f8a4a'); }], autumn: [17, 48, function (x, y, k) { return tree(x, y, k, '#d99a3e'); }], blossom: [17, 48, function (x, y, k) { return tree(x, y, k, '#efa9bd'); }],
    pine: [16, 56, function (x, y, k) { return pine(x, y, k); }], snowpine: [16, 56, function (x, y, k) { return pine(x, y, k, '#4a8068', 1); }], acacia: [36, 60, function (x, y, k) { return acacia(x, y, k); }],
    bush: [18, 22, function (x, y, k) { return bush(x, y, k); }], dry: [18, 22, function (x, y, k) { return bush(x, y, k, '#b3a04c'); }], rock: [22, 24, function (x, y, k) { return rock(x, y, k); }], snowrock: [22, 24, function (x, y, k) { return rock(x, y, k, 1); }],
    flowers: [14, 8, function (x, y) { return flowers(x, y - 8); }], hut: [30, 44, function (x, y, k) { return hut(x, y, k); }], hutb: [30, 44, function (x, y, k) { return hut(x, y, k, '#e3d3e6', ['#4a6f8f', '#365570']); }], huty: [30, 44, function (x, y, k) { return hut(x, y, k, '#f7e3a8', ['#3f8f4e', '#2f6b3c']); }],
    kiosk: [22, 40, function (x, y, k) { return kiosk(x, y, k); }], kioskb: [22, 40, function (x, y, k) { return kiosk(x, y, k, '#2f6fa8'); }], tentr: [32, 62, function (x, y, k) { return tent(x, y, k, '#c8503a'); }], tentb: [32, 62, function (x, y, k) { return tent(x, y, k, '#2f8f86'); }],
    glass: [50, 68, glass], aviary: [42, 74, aviary], hall: [56, 68, hall], wheel: [52, 112, wheel], manor: [66, 92, manor], snowman: [17, 52, snowman],
    deer: one('deer', 34, 82), zebra: one('zebra', 38, 72), giraffe: one('giraffe', 34, 112), elephant: one('elephant', 44, 66), lion: one('lion', 40, 58), tiger: one('tiger', 40, 48), flamingo: one('flamingo', 24, 84), penguin: one('penguin', 19, 64), bear: one('bear', 40, 48), tortoise: one('tortoise', 34, 34), croc: one('croc', 54, 26), ape: one('ape', 30, 62), goat: one('goat', 30, 62),
    penDeer: [74, 96, function (x, y, k) { return pen(x, y - 36 * k, 72 * k, '#a9cc74', 'deer', .62 * k); }], penGoat: [66, 88, function (x, y, k) { return pen(x, y - 32 * k, 64 * k, '#d8c888', 'goat', .66 * k); }], penTort: [66, 78, function (x, y, k) { return pen(x, y - 32 * k, 64 * k, '#cfd58a', 'tortoise', .8 * k); }], penZebra: [76, 96, function (x, y, k) { return pen(x, y - 37 * k, 74 * k, '#dcc67c', 'zebra', .66 * k); }], penTiger: [76, 90, function (x, y, k) { return pen(x, y - 37 * k, 74 * k, '#94bd68', 'tiger', .72 * k); }], penBear: [80, 98, function (x, y, k) { return pen(x, y - 39 * k, 78 * k, '#dcecf3', 'bear', .74 * k); }], penEmpty: [58, 62, function (x, y, k) { return pen(x, y - 28 * k, 56 * k, '#b4d27e'); }] };

  function build(o) { o.f = field(o); var m = null; o.under = function () { return m || (m = o.draw(o)); }; o.over = function () { return ''; }; return o; }
  function mottle(o, x0, y0, x1, y1, c, seed, n) { var r = rng(seed), s = ''; for (var i = 0; i < n; i++) s += E(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), 26 + r() * 60, 8 + r() * 14, c); return s; }

  /* ================= laptop: 2048 x 1000 ================= */
  var ws = []; for (var i = 0; i < 24; i++) ws.push([Math.round(128 + i * 78), Math.round(778 + 92 * Math.sin(i * Math.PI / 2 + .2) + 14 * Math.sin(i * 1.7))]);
  for (i = 0; i < 21; i++) ws.push([Math.round(1920 - i * 81), Math.round(318 + 74 * Math.sin(i * Math.PI / 2 + .25) + 12 * Math.sin(i * 1.3))]);
  var wide = build({ wide: 1, wet: [[488, 578]], sky: 176, w: 2048, h: 1000, free: 40, pave: 30, bleed: '#a9cf78', start: [30, 850], stops: ws,
    signs: [[400, 988], [1040, 988], [1640, 988], [1690, 74], [1085, 74], [470, 74]],
    boss: { 7: [ws[7][0], ws[7][1] - 52, 128], 15: [ws[15][0], ws[15][1] - 52, 128], 23: [ws[23][0] + 66, ws[23][1] - 40, 128], 30: [ws[30][0], ws[30][1] - 54, 122], 37: [ws[37][0], ws[37][1] + 176, 122], 44: [ws[44][0] - 92, ws[44][1] + 42, 136] },
    draw: function (o) {
      var B = -700, Z = 2748, s = R(B, -600, Z - B, 760, '#bfe3f2') + E(610, 42, 40, 40, '#ffe39a') + cloud(300, 40, 1) + cloud(820, 70, .7) + cloud(1420, 44, .9) + cloud(1900, 80, .8), r = rng(5);
      // far hills and the winter mountains
      s += S('M-700 160q220 -70 420 -30t420 -20t380 16V240H-700z', '#a7cf94') + S('M1340 160q160 -46 330 -22t340 -14t740 20V260H1340z', '#e3cf8c');
      [[760, 178, 150, 120], [930, 184, 190, 168], [1110, 184, 170, 134], [1270, 186, 180, 156], [1400, 180, 110, 90]].forEach(function (q) { s += peak(q[0], q[1], q[2], q[3]); });
      // the north bank: savanna, snow, garden
      s += R(B, 156, Z - B, 420, '#9ccb70') + S('M1380 156H2748V560H1300q50 -90 30 -190q30 -110 50 -214z', '#e7cd7c') + S('M700 156q240 -14 700 0q30 120 -20 210q24 110 -40 200H716q30 -120 -18 -200q-26 -110 2 -210z', '#eef6fa');
      s += mottle(o, 1400, 190, 2040, 470, '#dcbd66', 11, 26) + mottle(o, 740, 190, 1320, 470, '#dcebf3', 13, 22) + mottle(o, -40, 180, 680, 470, '#8dbf62', 17, 26);
      // the south bank: meadow, town, forest
      s += R(B, 560, Z - B, 1400, '#a9cf78') + S('M716 560H1362q-34 110 8 200q34 110 -14 210q-30 90 0 200V1900H700V1170q34 -90 -4 -190q-40 -110 6 -210q38 -100 14 -210z', '#efdcaa') + S('M1362 560H2748V1900H1356V1170q-30 -110 0 -200q48 -100 14 -210q-42 -90 -8 -200z', '#7fb35e');
      s += mottle(o, -40, 640, 660, 990, '#9bc56a', 23, 30) + mottle(o, 740, 640, 1320, 990, '#e6cf96', 29, 24) + mottle(o, 1400, 640, 2040, 990, '#70a551', 31, 30);
      // the river with its two banks; the road crosses it on a stone bridge at the right
      var bank = 'M-700 500q300 -34 620 -8q340 30 640 -6q330 -30 640 6q300 30 560 0q400 -20 990 0V566q-420 -10 -900 6q-340 24 -680 -4q-320 -26 -620 8q-340 26 -640 -2q-300 -20 -610 4z';
      s += S(bank, '#8a7a4e', ' transform="translate(0 10)"') + S(bank, '#cfb983', ' transform="translate(0 -5)"') + S(bank, '#5fb0d6') + S('M688 486q230 14 342 2q170 -14 312 0q26 20 6 36q-26 18 -4 38q-170 -16 -344 -4q-150 12 -306 6q-22 -18 -2 -38q20 -20 -4 -40z', '#cfe9f5');
      for (var i = 0; i < 46; i++) { var wx = -20 + r() * 2080, wy = 506 + r() * 50; if (wx < 690 || wx > 1330) s += wave(wx, wy); }
      s += P([[720, 520], [790, 508], [850, 524], [800, 538], [735, 536]], '#fff') + P([[980, 512], [1060, 506], [1090, 522], [1010, 532]], '#fff') + P([[1180, 526], [1250, 514], [1300, 530], [1220, 542]], '#fff');
      var a = ws[23], b = ws[24]; s += R(a[0] - 60, 470, 116, 116, '#8d8577', 6) + R(a[0] - 60, 462, 116, 108, '#cfc6b4', 6) + E(a[0] - 2, 586, 38, 16, '#3f88ad') + [0, 1, 2, 3, 4].map(function (k) { return R(a[0] - 64, 466 + k * 24, 10, 15, '#b5ab97', 2) + R(a[0] + 50, 466 + k * 24, 10, 15, '#b5ab97', 2); }).join('');
      var c = Scene(o);
      // meadow: the first small zoo
      c.near(60, 640, Q.hut, 1.25); c.near(236, 640, Q.penDeer, 1.1); c.near(500, 640, Q.penGoat, 1.1); c.near(350, 900, Q.penTort, 1); c.near(674, 890, Q.penEmpty, .95); c.near(518, 760, Q.deer, .8); c.near(90, 960, Q.huty, 1.1);
      // town: stalls, tents, the crowds' square
      c.near(790, 640, Q.tentr, 1.15); c.near(920, 650, Q.kiosk, 1.15); c.near(1130, 640, Q.tentb, 1.15); c.near(820, 960, Q.kioskb, 1.15); c.near(1210, 960, Q.tentr, 1.1); c.near(986, 860, Q.tentb, .95); c.near(1142, 740, Q.kiosk, 1); c.near(1298, 850, Q.goat, .8); c.near(830, 740, Q.kioskb, .95); c.near(1290, 660, Q.hutb, 1.2); c.near(960, 960, Q.hut, 1.15); c.near(1320, 960, Q.huty, 1.15); c.near(730, 950, Q.hutb, 1.1);
      // forest: the college, the aviary, the glass house
      c.near(1450, 660, Q.hall, 1.15); c.near(1600, 640, Q.aviary, 1.15); c.near(1770, 650, Q.glass, 1.1); c.near(1440, 960, Q.aviary, 1); c.near(1820, 960, Q.penTiger, 1.05); c.near(1980, 960, Q.ape, .95); c.near(1609, 880, Q.hut, 1); c.near(1454, 750, Q.deer, .8); c.near(1766, 740, Q.tortoise, .9);
      // savanna, and the rival's manor
      c.near(1990, 250, Q.manor, 1.15); c.near(1800, 230, Q.giraffe, 1); c.near(1620, 230, Q.elephant, 1.1); c.near(1470, 236, Q.lion, 1); c.near(1830, 470, Q.penZebra, 1); c.near(1600, 468, Q.zebra, .95); c.near(1440, 466, Q.elephant, 1); c.near(1712, 466, Q.croc, .9); c.near(1515, 290, Q.lion, .85); c.near(1677, 350, Q.zebra, .85); c.near(1838, 300, Q.acacia, 1);
      // winter
      c.near(1290, 236, Q.penguin, 1); c.near(1200, 470, Q.bear, 1.05); c.near(1010, 236, Q.hutb, 1.1); c.near(860, 232, Q.snowman, 1.05); c.near(790, 466, Q.penBear, .95); c.near(1060, 470, Q.penguin, .95); c.near(1096, 472, Q.penguin, .8); c.near(1190, 270, Q.penguin, .75); c.near(867, 280, Q.snowpine, 1.1); c.near(1352, 350, Q.bear, .75);
      // the great park and its gate
      c.near(640, 240, Q.wheel, 1.15); c.near(480, 236, Q.glass, 1.05); c.near(330, 232, Q.aviary, 1.05); c.near(620, 470, Q.flamingo, .95); c.near(510, 468, Q.penTiger, .95); c.near(380, 470, Q.giraffe, .9); c.near(190, 230, Q.kiosk, 1.1); c.near(543, 280, Q.tentr, .8); c.near(705, 340, Q.kioskb, .9); c.near(390, 330, Q.lion, .75); c.near(270, 466, Q.elephant, .95);
      c.fill(-420, 630, 700, 1130, 62, 46, 41, [Q.tree, Q.tree2, Q.bush, Q.flowers, Q.flowers, Q.tree]); c.fill(720, 640, 1350, 1130, 60, 50, 43, [Q.bush, Q.tree2, Q.flowers, Q.hut, Q.autumn]); c.fill(1380, 620, 2460, 1130, 50, 40, 47, [Q.pine, Q.dark, Q.dark, Q.pine, Q.tree, Q.bush]);
      c.fill(1390, 200, 2460, 470, 74, 46, 53, [Q.acacia, Q.dry, Q.dry, Q.rock, Q.acacia]); c.fill(716, 206, 1340, 470, 54, 42, 59, [Q.snowpine, Q.snowpine, Q.snowrock, Q.snowpine]); c.fill(-420, 200, 680, 470, 56, 42, 61, [Q.blossom, Q.tree, Q.tree2, Q.bush, Q.flowers, Q.blossom]);
      for (i = 0; i < 26; i++) { var x = 20 + i * 78 + r() * 30; if (x < 690 || x > 1350) c.put(x, i % 2 ? 612 : 486, [12, 24, function (x, y) { return reed(x, y); }]); }
      s += boat(330, 540, .95) + boat(1560, 546, .8);
      return s + c.svg() + gate(92, 260, .92);
    } });

  /* ================= phone: 402 wide, bottom to top ================= */
  var ts = [], TX = [120, 214, 300, 316, 246, 142, 86, 96, 182, 286, 322, 258], TH = 5000; for (i = 0; i < 45; i++) ts.push([TX[i % 12] + Math.round(10 * Math.sin(i * 2.1)), Math.round(TH - 190 - i * 103)]);
  function ty(i) { return ts[i][1]; }
  var REG = [0, 8, 16, 24, 31, 38], edge = REG.map(function (k) { return k ? Math.round((ty(k) + ty(k - 1)) / 2) : TH; });
  function side(i) { return ts[i][0] > 201 ? 78 : 324; }   // the free side beside a stop
  var tall = build({ wide: 0, wet: [edge[2], edge[3], edge[4]].map(function (y) { return [y - 34, y + 34]; }), w: 402, h: TH, free: 38, pave: 24, bleed: '#a9cf78', start: [40, TH - 90], stops: ts,
    signs: [[300, TH - 40]].concat([1, 2, 3, 4, 5].map(function (k) { return [side(REG[k]) < 201 ? 110 : 292, ty(REG[k]) + 14]; })),
    boss: { 7: [side(7), ty(7) + 24, 122], 15: [side(15), ty(15) + 24, 122], 23: [side(23), ty(23) + 24, 122], 30: [side(30), ty(30) + 24, 122], 37: [side(37), ty(37) + 24, 122], 44: [side(44), ty(44) + 40, 130] },
    draw: function (o) {
      var B = -300, Z = 702, r = rng(9), G = ['#a9cf78', '#efdcaa', '#7fb35e', '#e7cd7c', '#eef6fa', '#9ccb70'], M = ['#9bc56a', '#e6cf96', '#70a551', '#dcbd66', '#dcebf3', '#8dbf62'], s = R(B, -400, Z - B, TH + 900, G[5]);
      for (var k = 5; k >= 0; k--) { var y0 = k < 5 ? edge[k + 1] : -400, y1 = k ? edge[k] : TH + 500; s += S('M' + B + ' ' + y0 + 'q130 -26 250 -6t250 0t250 -4t252 6V' + (y1 + 30) + 'H' + B + 'z', G[k]) + mottle(o, -20, y0 + 30, 420, Math.min(y1 - 20, TH), M[k], 71 + k, 22); }
      // rivers between town and forest, and between forest and savanna
      [[edge[2], 0], [edge[3], 0], [edge[4], 1]].forEach(function (q) { var y = q[0], w = 'M-300 ' + (y - 24) + 'q130 -20 260 0t240 2t260 -4t242 4V' + (y + 28) + 'q-120 14 -250 0t-250 2t-250 -2t-252 0z'; s += S(w, '#8a7a4e', ' transform="translate(0 7)"') + S(w, '#cfb983', ' transform="translate(0 -4)"') + S(w, q[1] ? '#cfe9f5' : '#5fb0d6'); for (var i = 0; i < 9; i++) s += wave(-10 + r() * 400, y - 10 + r() * 26, q[1] ? '#fff' : null);
        var p = o.f.pts.filter(function (v) { return Math.abs(v[1] - y) < 34; }); if (p.length) { var x = p[Math.floor(p.length / 2)][0]; s += R(x - 44, y - 38, 88, 78, '#8d8577', 5) + R(x - 44, y - 43, 88, 74, '#cfc6b4', 5) + [0, 1, 2].map(function (j) { return R(x - 48, y - 40 + j * 25, 8, 14, '#b5ab97', 2) + R(x + 40, y - 40 + j * 25, 8, 14, '#b5ab97', 2); }).join(''); } });
      s += [[60, edge[5] - 6, 90, 74], [190, edge[5] - 2, 110, 100], [330, edge[5] - 6, 100, 84]].map(function (q) { return peak(q[0], q[1] + 26, q[2], q[3]); }).join('');
      var c = Scene(o), W = [
        [[Q.hut, 1.1], [Q.penDeer, .92], [Q.penGoat, .92], [Q.huty, 1], [Q.penTort, .9], [Q.penEmpty, .9]],
        [[Q.tentr, 1], [Q.kiosk, 1.05], [Q.hutb, 1], [Q.tentb, 1], [Q.kioskb, 1.05], [Q.huty, 1], [Q.tentr, .9]],
        [[Q.hall, .95], [Q.aviary, .95], [Q.ape, .9], [Q.glass, .9], [Q.penTiger, .86], [Q.deer, .8]],
        [[Q.giraffe, .95], [Q.elephant, .95], [Q.manor, .9], [Q.lion, .9], [Q.penZebra, .86], [Q.croc, .8]],
        [[Q.penguin, .95], [Q.hutb, 1], [Q.bear, .9], [Q.snowman, 1], [Q.penBear, .86], [Q.penguin, .8]],
        [[Q.wheel, .95], [Q.glass, .9], [Q.flamingo, .9], [Q.penTiger, .84], [Q.aviary, .9], [Q.elephant, .85], [Q.giraffe, .8]]];
      W.forEach(function (w, k) { var a = REG[k], e = k < 5 ? REG[k + 1] : 45, n = e - a; w.forEach(function (q, j) { var i = a + Math.min(n - 1, Math.round((j + .4) * n / w.length)); c.near(side(i), ty(i) + 40, q[0], q[1]); }); });
      var F = [[Q.tree, Q.tree2, Q.bush, Q.flowers, Q.flowers], [Q.bush, Q.tree2, Q.flowers, Q.autumn], [Q.pine, Q.dark, Q.pine, Q.tree, Q.bush], [Q.acacia, Q.dry, Q.rock, Q.dry], [Q.snowpine, Q.snowpine, Q.snowrock], [Q.blossom, Q.tree, Q.bush, Q.flowers, Q.tree2]];
      F.forEach(function (w, k) { c.fill(-20, (k < 5 ? edge[k + 1] : 60) + 64, 430, (k ? edge[k] : TH + 40) - 44, 48, 40, 81 + k, w); });
      return s + c.svg() + gate(201, 104, .8);
    } });
  return { wide: wide, tall: tall, animal: animal, people: people, flag: flag };
})();
