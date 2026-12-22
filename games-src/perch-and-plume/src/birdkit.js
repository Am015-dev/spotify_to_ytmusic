/* The drawing kit for birds without a painted picture: one spec per species (last word of the bird's name), drawn like a field-guide
   plate: cream paper, ink outline, facing left. birdKit(species, habitat) returns the whole square picture, or '' for an unknown species.
   b/w/l/c = body, wing, belly, head colour; k = beak, g = legs; s = [half length, half height] of the body, hr = head size, n = neck height,
   L = leg length, a = body tilt; bk = beak shape, t = tail, cr = crest, m = marks, on = twig | ground | water | swim | hover */
var BIRDKIT = {
  Cuckoo: { b: '#7f8f99', w: '#5f6f7a', l: '#e9e6dc', c: '#7f8f99', k: '#d8a43c', g: '#d8a43c', s: [23, 12], hr: 10, L: 6, a: -14, bk: 'thin', t: 'long', m: 'bars eye' },
  Stork: { b: '#f4f1e8', w: '#24242a', l: '#ffffff', c: '#f4f1e8', k: '#c9402c', g: '#c9402c', s: [22, 12], hr: 8, n: 22, L: 30, a: -8, bk: 'dagger', t: 'short', on: 'ground' },
  Blackbird: { b: '#22232b', w: '#15161c', l: '#2e303a', c: '#22232b', k: '#e59a22', g: '#4a3b30', s: [24, 13], hr: 11, L: 9, a: -10, bk: 'thin', t: 'fan', m: 'ring', on: 'ground' },
  Wagtail: { b: '#8d97a0', w: '#33383f', l: '#f2cf3e', c: '#6c7780', k: '#2c2622', g: '#4a3b30', s: [19, 9], hr: 9, L: 11, a: -4, bk: 'thin', t: 'verylong', m: 'brow bib', on: 'water' },
  Mockingbird: { b: '#a3a6a4', w: '#5a5f62', l: '#efece2', c: '#a3a6a4', k: '#2c2622', g: '#3b332c', s: [22, 11], hr: 10, L: 8, a: -20, bk: 'open', t: 'cocked', m: 'wingbar' },
  Catbird: { b: '#5d6570', w: '#454c56', l: '#7b8490', c: '#5d6570', k: '#20201f', g: '#20201f', s: [22, 12], hr: 11, L: 8, a: -10, bk: 'thin', t: 'long', m: 'cap', cap: '#1d2026' },
  Magpie: { b: '#1c1f27', w: '#2b5a86', l: '#f7f4ea', c: '#1c1f27', k: '#1c1f27', g: '#1c1f27', s: [23, 13], hr: 12, L: 10, a: -10, bk: 'stout', t: 'verylong', m: 'shoulder', on: 'ground' },
  Grackle: { b: '#2d3142', w: '#43375c', l: '#3a4a56', c: '#27526b', k: '#20201f', g: '#20201f', s: [24, 12], hr: 11, L: 11, a: -12, bk: 'stout', t: 'keel', m: 'pale', on: 'water' },
  Raven: { b: '#1f2229', w: '#12141a', l: '#2c313b', c: '#1f2229', k: '#15161a', g: '#15161a', s: [29, 16], hr: 14, L: 11, a: -10, bk: 'heavy', t: 'wedge', m: 'beard', on: 'ground' },
  Starling: { b: '#2c3a3c', w: '#4b3b52', l: '#35504a', c: '#2f4a48', k: '#e3b32e', g: '#b5663c', s: [21, 13], hr: 11, L: 9, a: -14, bk: 'thin', t: 'stub', m: 'stars', on: 'ground' },
  Hummingbird: { b: '#3f8d5c', w: '#a9b7ae', l: '#ece8da', c: '#3f8d5c', k: '#20201f', g: '#3b332c', s: [16, 9], hr: 9, L: 0, a: -48, bk: 'needle', t: 'fork', m: 'throat', bib: '#cf2f4d', on: 'hover' },
  Phoebe: { b: '#77705f', w: '#565042', l: '#ece3c4', c: '#5a5447', k: '#1d1b18', g: '#1d1b18', s: [19, 11], hr: 11, L: 7, a: -26, bk: 'thin', t: 'long', cr: 'peak', m: 'wingbar' },
  Turnstone: { b: '#b8642e', w: '#7f3f1e', l: '#ffffff', c: '#f1ede2', k: '#2c2622', g: '#e07a2a', s: [25, 13], hr: 10, L: 11, a: -2, bk: 'upshort', t: 'stub', m: 'harness', on: 'ground' },
  Grosbeak: { b: '#23232a', w: '#17171c', l: '#f3efe4', c: '#23232a', k: '#e6d7b4', g: '#6c6158', s: [23, 14], hr: 13, L: 7, a: -14, bk: 'cone', t: 'fan', m: 'bib wingbar', bib: '#c42c45' },
  Bobolink: { b: '#1f1e20', w: '#4a4035', l: '#1f1e20', c: '#1f1e20', k: '#4a4035', g: '#7c5b43', s: [20, 12], hr: 11, L: 8, a: -14, bk: 'cone', t: 'short', m: 'nape shoulder', cap: '#ecd38a', on: 'stalk' },
  Turkey: { b: '#5a3d28', w: '#7c5434', l: '#6d4a2f', c: '#8fb0c4', k: '#c9a25c', g: '#b86f62', s: [29, 22], hr: 8, n: 16, L: 16, a: 0, bk: 'stout', t: 'turkey', m: 'wattle', on: 'ground' },
  Stilt: { b: '#1d1d22', w: '#101014', l: '#ffffff', c: '#1d1d22', k: '#15151a', g: '#e0637a', s: [19, 9], hr: 7, n: 12, L: 38, a: -4, bk: 'needle', t: 'stub', m: 'brow', on: 'water' },
  Parakeet: { b: '#4da04a', w: '#2f7440', l: '#b7d65a', c: '#4da04a', k: '#d9452f', g: '#8b7e72', s: [22, 12], hr: 12, L: 5, a: -34, bk: 'parrot', t: 'verylong', m: 'collar', bib: '#c5466c' },
  Gull: { b: '#f6f4ee', w: '#9fadb9', l: '#ffffff', c: '#f6f4ee', k: '#e9b52b', g: '#e6a08c', s: [28, 13], hr: 12, L: 13, a: -4, bk: 'hooked', t: 'short', m: 'tip', on: 'ground' },
  Roadrunner: { b: '#8d7452', w: '#5b4a35', l: '#eadfc6', c: '#8d7452', k: '#4b4238', g: '#6f7f8b', s: [26, 11], hr: 10, n: 8, L: 21, a: -4, bk: 'hooked', t: 'cocklong', cr: 'shaggy', m: 'streaks', on: 'ground' },
  Goose: { b: '#8b7357', w: '#6a563f', l: '#d9cbb2', c: '#1f1f22', k: '#1f1f22', g: '#2c2a28', s: [31, 17], hr: 9, n: 24, L: 13, a: -4, bk: 'flat', t: 'short', m: 'chinstrap', neck: '#1f1f22', on: 'ground' },
  Pheasant: { b: '#b5652b', w: '#8a4a20', l: '#7b3418', c: '#1f5b52', k: '#e8dcb8', g: '#7f7265', s: [27, 14], hr: 10, n: 8, L: 14, a: -6, bk: 'cone', t: 'pheasant', m: 'cheek ring', bib: '#c5302c', on: 'ground' },
  Grouse: { b: '#6b5a48', w: '#54463a', l: '#8b7a63', c: '#5e4e40', k: '#3b332c', g: '#a08b6e', s: [27, 19], hr: 10, L: 8, a: -10, bk: 'stout', t: 'fanbig', m: 'bars redbrow', on: 'ground' },
  Puffin: { b: '#1d1f26', w: '#14151a', l: '#ffffff', c: '#e9e6df', k: '#e2572b', g: '#e2772b', s: [19, 16], hr: 13, L: 6, a: -34, bk: 'puffin', t: 'stub', m: 'cap', cap: '#1d1f26', on: 'ground' },
  Swan: { b: '#fbfaf5', w: '#e7e4da', l: '#ffffff', c: '#fbfaf5', k: '#e5832b', g: '#2c2a28', s: [33, 17], hr: 9, n: 36, L: 0, a: 0, bk: 'flat', t: 'up', m: 'knob', on: 'swim' },
  Pelican: { b: '#e9e2d3', w: '#8a8073', l: '#f7f3e9', c: '#f3e6b8', k: '#e39c3a', g: '#4d4a45', s: [31, 18], hr: 9, n: 24, L: 8, a: 0, bk: 'pouch', t: 'short', on: 'swim' },
  Pintail: { b: '#aeb2b3', w: '#7a7f84', l: '#f2efe6', c: '#5b3a26', k: '#6f8596', g: '#54585b', s: [29, 13], hr: 10, n: 13, L: 0, a: 0, bk: 'flat', t: 'pin', m: 'neckstripe', neck: '#f2efe6', on: 'swim' },
  Spoonbill: { b: '#f0a3ae', w: '#e0637a', l: '#f8d3d6', c: '#e8e4d2', k: '#9aa08e', g: '#b8404e', s: [24, 13], hr: 8, n: 18, L: 26, a: -6, bk: 'spoon', t: 'short', neck: '#f7f0ea', on: 'water' },
  Avocet: { b: '#ffffff', w: '#1f1f25', l: '#ffffff', c: '#d28c56', k: '#1f1f25', g: '#8fa3b3', s: [21, 11], hr: 8, n: 15, L: 26, a: -4, bk: 'upcurve', t: 'stub', neck: '#d99a66', on: 'water' },
  Curlew: { b: '#a5845c', w: '#7f6242', l: '#e3d3b2', c: '#a5845c', k: '#4b372a', g: '#7e8c94', s: [25, 14], hr: 9, n: 11, L: 22, a: -6, bk: 'downcurve', t: 'short', m: 'streaks', on: 'ground' },
  Merganser: { b: '#8f979b', w: '#3b4248', l: '#e9e6dc', c: '#a8512b', k: '#cf3a2b', g: '#cf3a2b', s: [30, 13], hr: 10, n: 9, L: 0, a: 0, bk: 'saw', t: 'short', cr: 'shaggy', m: 'wingbar', on: 'swim' },
  Dipper: { b: '#4c3a30', w: '#382a22', l: '#5d2f1f', c: '#4c3a30', k: '#20201f', g: '#5b5650', s: [21, 16], hr: 11, L: 8, a: -12, bk: 'thin', t: 'cocked', m: 'bib', bib: '#ffffff', on: 'stone' },
  Snipe: { b: '#8a6740', w: '#5d4329', l: '#efe5cf', c: '#8a6740', k: '#7c6243', g: '#8b9a66', s: [22, 14], hr: 10, L: 10, a: -4, bk: 'longstraight', t: 'short', m: 'crown streaks', on: 'water' },
  Cardinal: { b: '#c9302c', w: '#96201f', l: '#d94a3e', c: '#c9302c', k: '#e8793a', g: '#7a4a3c', s: [22, 13], hr: 12, L: 7, a: -18, bk: 'cone', t: 'long', cr: 'spike', m: 'mask' },
  Partridge: { b: '#9c8d7c', w: '#7d6a55', l: '#d8cfbd', c: '#c98a4e', k: '#a2473a', g: '#b1493c', s: [26, 19], hr: 10, L: 8, a: -6, bk: 'stout', t: 'stub', m: 'flank', on: 'ground' },
  Chickadee: { b: '#b8b3a4', w: '#6d7174', l: '#f2e5cb', c: '#ffffff', k: '#1f1f22', g: '#4b5157', s: [17, 13], hr: 12, L: 6, a: -20, bk: 'tiny', t: 'long', m: 'cap bib', cap: '#1f1f22', bib: '#1f1f22' },
  Cormorant: { b: '#23302f', w: '#3a3a30', l: '#2f3f3c', c: '#23302f', k: '#b9ae93', g: '#1c1f20', s: [24, 13], hr: 8, n: 22, L: 7, a: -30, bk: 'hooked', t: 'wedge', m: 'face', bib: '#e59a22', on: 'stone' },
  Robin: { b: '#6f675d', w: '#544d45', l: '#d0582a', c: '#3f3a36', k: '#e0a934', g: '#7a5c48', s: [23, 14], hr: 11, L: 9, a: -18, bk: 'thin', t: 'long', m: 'ring', on: 'ground' },
  Bluebird: { b: '#3a78c2', w: '#285a9c', l: '#d98549', c: '#3a78c2', k: '#22252b', g: '#22252b', s: [19, 13], hr: 11, L: 6, a: -30, bk: 'thin', t: 'short', m: 'post', on: 'post' },
  Titmouse: { b: '#93a0a8', w: '#717e87', l: '#f3ece0', c: '#93a0a8', k: '#22252b', g: '#5b6268', s: [18, 12], hr: 11, L: 6, a: -16, bk: 'tiny', t: 'long', cr: 'spike', m: 'flankbuff' },
  Woodcock: { b: '#a9794a', w: '#6f4c2d', l: '#dba56a', c: '#a9794a', k: '#a08468', g: '#c49a82', s: [24, 19], hr: 13, L: 5, a: -4, bk: 'longstraight', t: 'stub', m: 'crownbars leafy', on: 'ground' },
  Flycatcher: { b: '#7d8468', w: '#4d4a3c', l: '#f0dc7a', c: '#6d705c', k: '#2a2622', g: '#2a2622', s: [20, 11], hr: 11, L: 7, a: -34, bk: 'stout', t: 'rufous', cr: 'tuft', m: 'wingbar' },
  Hoopoe: { b: '#dca06a', w: '#1f1c1c', l: '#eec79a', c: '#dca06a', k: '#37302c', g: '#5d5550', s: [21, 11], hr: 9, L: 9, a: -10, bk: 'downthin', t: 'banded', cr: 'crown', m: 'zebra', on: 'ground' },
  Loon: { b: '#23272c', w: '#15181c', l: '#ffffff', c: '#143a35', k: '#1c1f22', g: '#1c1f22', s: [34, 12], hr: 11, n: 11, L: 0, a: 0, bk: 'dagger', t: 'stub', m: 'checker necklace redeye', on: 'swim' },
  Ibis: { b: '#6b2f2a', w: '#2f5a4a', l: '#7f3b33', c: '#6b2f2a', k: '#6f6257', g: '#5b4a44', s: [24, 13], hr: 8, n: 17, L: 25, a: -6, bk: 'downcurve', t: 'short', m: 'sheen', on: 'water' },
  Nightjar: { b: '#8a7a64', w: '#5c4f3f', l: '#b5a68b', c: '#8a7a64', k: '#2c2622', g: '#6c5a4a', s: [33, 10], hr: 13, L: 2, a: -4, bk: 'tiny', t: 'long', m: 'bark bigeye throatbar', on: 'log' },
  Osprey: { b: '#5a4232', w: '#3f2d22', l: '#ffffff', c: '#ffffff', k: '#23232a', g: '#c4cbd0', s: [25, 14], hr: 12, L: 9, a: -40, bk: 'hook', t: 'bandtail', cr: 'nape', m: 'mask', on: 'fish' },
  Vulture: { b: '#2f2723', w: '#1f1917', l: '#40352f', c: '#c8483f', k: '#efe6d2', g: '#d8b9a5', s: [27, 18], hr: 8, L: 9, a: -34, bk: 'hook', t: 'wedge', m: 'ruff', on: 'snag' },
  Falcon: { b: '#5d6e7d', w: '#43515e', l: '#f2e9d6', c: '#36424d', k: '#e6b83a', g: '#e6b83a', s: [24, 14], hr: 11, L: 7, a: -44, bk: 'hook', t: 'bandtail', m: 'moustache bellybars ring', on: 'stone' },
  Eagle: { b: '#5a3a22', w: '#3f2716', l: '#6d482b', c: '#d9a552', k: '#33302e', g: '#e6b83a', s: [31, 18], hr: 14, L: 10, a: -36, bk: 'hookbig', t: 'fan', cr: 'nape', m: 'brow streaks', on: 'stone' }
};
function birdKit(species, hab, bare) {   // bare: only the bird, for the scenery (a 100 x 100 group, feet near y = 88)
  var d = BIRDKIT[species]; if (!d) return '';
  var INK = '#3a2a1c', S = ' stroke="' + INK + '" stroke-width="1.1" stroke-linejoin="round"', has = function (m) { return (' ' + (d.m || '') + ' ').indexOf(' ' + m + ' ') >= 0; };
  var P = function (path, fill, st) { return '<path d="' + path + '" fill="' + fill + '"' + (st == null ? S : st) + '/>'; }, LN = function (path, col, w) { return '<path d="' + path + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
  var C = function (x, y, r, fill, st) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (st || '') + '/>'; }, f = function (n) { return Math.round(n * 10) / 10; };
  var on = d.on || 'twig', rx = d.s[0], ry = d.s[1], a = d.a || 0, floor = on === 'hover' ? 66 : on === 'swim' ? 80 : 86, th = a * -Math.PI / 180, ca = Math.cos(th), sa = Math.sin(th);
  var ext = Math.sqrt(ry * ry * ca * ca + rx * rx * sa * sa), cx = 52, cy = floor - d.L - ext + (on === 'swim' ? 6 : 1);
  // the body is drawn level around 0,0 and tilted; at() gives the page position of a body point
  var at = function (x, y) { return [f(cx + x * ca + y * sa), f(cy - x * sa + y * ca)]; };
  // negative a lifts the head: rotate so that the front (left) goes up
  at = function (x, y) { var r = -a * Math.PI / 180; return [f(cx + x * Math.cos(r) - y * Math.sin(r)), f(cy + x * Math.sin(r) + y * Math.cos(r))]; };
  var G1 = function (s) { return '<g transform="translate(' + f(cx) + ' ' + f(cy) + ') rotate(' + (-a) + ')">' + s + '</g>'; };
  var o = '', leaf = hab === 'F' ? '#6d8a4e' : hab === 'G' ? '#b9973f' : '#5d8f97';
  // ground
  if (on === 'twig') o += LN('M4 90 Q40 83 97 87', '#6b4a2c', 4) + LN('M74 86 Q84 76 92 74', '#6b4a2c', 2) + P('M92 74 q-9 -8 -2 -14 q8 6 2 14Z', leaf) + P('M12 89 q-8 -9 0 -15 q7 8 0 15Z', leaf);
  else if (on === 'ground') o += P('M0 88 Q30 82 56 86 T100 84 V100 H0Z', '#cdb98a', '') + LN('M8 88 l3 -13 M12 88 l1 -9 M88 86 l3 -14 M93 86 l-1 -9', leaf, 1.6);
  else if (on === 'water') o += P('M0 82 Q25 78 50 82 T100 81 V100 H0Z', '#a9c9cc', '') + LN('M30 87 h26 M10 92 h20 M62 91 h26', '#7ba5ab', 1.2) + LN('M90 84 q-2 -24 3 -38 M95 84 q0 -18 -2 -30', '#7f8f4e', 1.8);
  else if (on === 'swim') o += '';
  else if (on === 'stone') o += P('M22 98 Q26 84 44 85 L66 84 Q82 86 86 98Z', '#a39c90') + LN('M36 92 l12 -2 M60 91 l14 3', '#7d766b', 1.2) + P('M0 96 Q50 90 100 96 V100 H0Z', '#a9c9cc', '');
  else if (on === 'post') o += P('M42 86 h18 v14 h-18Z', '#8d7452') + LN('M47 90 v10 M54 88 v12', '#5b4a35', 1);
  else if (on === 'stalk') o += LN('M20 100 Q40 84 92 88', '#a98a3c', 2.6) + LN('M82 87 l8 -9 M88 88 l9 -5', '#a98a3c', 1.6);
  else if (on === 'log') o += P('M2 86 H98 V96 H2Z', '#7c6248') + LN('M8 90 h34 M54 92 h36', '#54412f', 1.2) + C(98, 91, 4.6, '#b79a74', S);
  else if (on === 'fish') o += P('M34 92 q14 -9 30 0 l9 -6 v12 l-9 -6 q-16 9 -30 0Z', '#9db3bd') + C(39, 91, 1.2, INK);
  else if (on === 'snag') o += P('M40 100 L44 85 H62 L66 100Z', '#8a7a68') + LN('M62 88 Q78 82 88 66 M78 80 l10 1', '#8a7a68', 3.4);
  else if (on === 'hover') o += LN('M8 96 Q14 70 9 44', '#6d8a4e', 2) + P('M9 44 q-7 -9 0 -14 q3 5 8 5 q-1 8 -8 9Z', '#d65a78') + P('M12 72 q12 -6 14 2 q-9 5 -14 -2Z', '#6d8a4e');
  var ground = o; o = '';   // the bird itself is drawn apart, so a long beak or tail can be scaled into the frame
  // legs
  if (on !== 'swim' && on !== 'hover') {
    var hy = f(cy + ext - 4), foot = on === 'water' ? floor + 1 : floor, lw = d.L > 18 ? 1.9 : 2.4;
    [47, 57].forEach(function (x, i) { var k = d.L > 18 ? 3 : 0; o += LN('M' + x + ' ' + hy + ' L' + (x + k) + ' ' + f((hy + foot) / 2) + ' L' + x + ' ' + foot + (on === 'water' ? '' : ' m-4 1 l4 -1 l4 1.500'), d.g, i ? lw : lw); });
  }
  // tail (body space: starts at the right end)
  var T = d.t, e = rx - 5, tl = '', bw = d.w;
  if (T === 'short') tl = P('M' + e + ' -5 L' + (e + 17) + ' -3 L' + (e + 16) + ' 4 L' + e + ' 5Z', bw);
  else if (T === 'stub') tl = P('M' + e + ' -5 L' + (e + 11) + ' -1 L' + (e + 9) + ' 5 L' + e + ' 6Z', bw);
  else if (T === 'long' || T === 'rufous') tl = P('M' + e + ' -5 L' + (e + 27) + ' -2 L' + (e + 26) + ' 5 L' + e + ' 5Z', T === 'rufous' ? '#b8622e' : bw) + LN('M' + e + ' 0 L' + (e + 25) + ' 2', INK, .7);
  else if (T === 'verylong') tl = P('M' + e + ' -4 L' + (e + 34) + ' 0 L' + (e + 30) + ' 5 L' + e + ' 4Z', bw) + LN('M' + e + ' 0 L' + (e + 31) + ' 2.500', INK, .7);
  else if (T === 'fan') tl = P('M' + e + ' -4 L' + (e + 21) + ' -8 Q' + (e + 26) + ' 1 ' + (e + 20) + ' 9 L' + e + ' 5Z', bw) + LN('M' + e + ' 0 L' + (e + 22) + ' -2 M' + e + ' 1 L' + (e + 21) + ' 5', INK, .7);
  else if (T === 'fork') tl = P('M' + e + ' -3 L' + (e + 18) + ' -7 L' + (e + 12) + ' 0 L' + (e + 18) + ' 6 L' + e + ' 4Z', bw === '#a9b7ae' ? d.b : bw);
  else if (T === 'wedge') tl = P('M' + e + ' -6 L' + (e + 17) + ' -5 L' + (e + 24) + ' 1 L' + (e + 16) + ' 7 L' + e + ' 6Z', bw);
  else if (T === 'keel') tl = P('M' + e + ' -5 L' + (e + 24) + ' -9 L' + (e + 27) + ' 2 L' + (e + 18) + ' 8 L' + e + ' 5Z', bw) + LN('M' + e + ' 0 L' + (e + 26) + ' -3', '#7a6aa0', 1.2);
  else if (T === 'cocked') tl = P('M' + (e - 2) + ' -5 L' + (e + 13) + ' -24 L' + (e + 20) + ' -19 L' + (e + 2) + ' 4Z', bw);
  else if (T === 'cocklong') tl = P('M' + (e - 2) + ' -5 L' + (e + 21) + ' -31 L' + (e + 27) + ' -26 L' + (e + 2) + ' 4Z', bw) + [0, 1, 2].map(function (i) { return C(e + 24 - i * 6, -27 + i * 7, 1.6, '#efe6cf'); }).join('');
  else if (T === 'up') tl = P('M' + (e - 4) + ' -7 Q' + (e + 8) + ' -18 ' + (e + 13) + ' -16 Q' + (e + 9) + ' -2 ' + (e - 2) + ' 6Z', d.l);
  else if (T === 'pin') tl = P('M' + e + ' -6 L' + (e + 28) + ' -19 L' + (e + 8) + ' 1 L' + e + ' 5Z', '#22252b');
  else if (T === 'pheasant') tl = P('M' + e + ' -5 Q' + (e + 22) + ' -12 ' + (e + 27) + ' -30 Q' + (e + 24) + ' -2 ' + e + ' 5Z', d.w) + LN('M' + (e + 8) + ' -7 l3 7 M' + (e + 15) + ' -11 l4 7 M' + (e + 20) + ' -17 l5 5', INK, 1.3);
  else if (T === 'fanbig') tl = P('M' + (e - 3) + ' -2 L' + (e + 6) + ' -27 Q' + (e + 25) + ' -20 ' + (e + 24) + ' 2 L' + e + ' 6Z', d.w) + LN('M' + (e + 6) + ' -21 Q' + (e + 20) + ' -15 ' + (e + 20) + ' 1', '#2c221a', 2.6);
  else if (T === 'turkey') tl = P('M' + (e - 14) + ' 4 L' + (e - 26) + ' -40 Q' + (e + 4) + ' -54 ' + (e + 20) + ' -26 Q' + (e + 25) + ' -6 ' + (e + 10) + ' 6Z', '#7a4b28') + LN('M' + (e - 25) + ' -35 Q' + (e + 3) + ' -48 ' + (e + 17) + ' -23 Q' + (e + 21) + ' -8 ' + (e + 9) + ' 2', '#d9b277', 2.6) + LN('M' + (e - 13) + ' 2 L' + (e - 13) + ' -44 M' + (e - 12) + ' 2 L' + (e + 4) + ' -42 M' + (e - 12) + ' 2 L' + (e + 15) + ' -28', INK, .8);
  else if (T === 'banded' || T === 'bandtail') tl = P('M' + e + ' -5 L' + (e + 23) + ' -5 L' + (e + 23) + ' 5 L' + e + ' 5Z', bw) + LN('M' + (e + 10) + ' -5 v10' + (T === 'bandtail' ? ' M' + (e + 16) + ' -5 v10' : ''), '#f1e9d8', T === 'banded' ? 4 : 2);
  // body, belly, wing
  var wl = has('checker') || on === 'swim' ? .95 : 1, wing = 'M' + f(-rx * .45) + ' ' + f(-ry * .55) + ' Q' + f(rx * .35) + ' ' + f(-ry * 1.05) + ' ' + f(rx * 1.12 * wl) + ' ' + f(ry * .12) + ' Q' + f(rx * .3) + ' ' + f(ry * .75) + ' ' + f(-rx * .3) + ' ' + f(ry * .3) + 'Z';
  var bod = tl + '<ellipse rx="' + rx + '" ry="' + ry + '" fill="' + d.b + '"' + S + '/>' + P('M' + f(-rx * .97) + ' ' + f(-ry * .1) + ' Q' + f(-rx * .8) + ' ' + f(ry * .98) + ' ' + f(rx * .1) + ' ' + f(ry * .96) + ' Q' + f(rx * .7) + ' ' + f(ry * .7) + ' ' + f(rx * .75) + ' ' + f(ry * .35) + ' Q0 ' + f(ry * .3) + ' ' + f(-rx * .97) + ' ' + f(-ry * .1) + 'Z', d.l, '');
  if (has('bellybars') || has('flank')) bod += [-.6, -.3, 0, .3].map(function (q) { return LN('M' + f(rx * q) + ' ' + f(ry * .5) + ' q3 ' + f(ry * .2) + ' 1 ' + f(ry * .38), has('flank') ? '#8a3f28' : '#5a4c3f', has('flank') ? 2.6 : 1.2); }).join('');
  if (has('flankbuff')) bod += '<ellipse cx="4" cy="' + f(ry * .55) + '" rx="8" ry="3" fill="#dc9a62"/>';
  if (on === 'hover') wing = 'M-4 -4 Q14 -34 40 -30 Q26 -6 8 4Z';
  bod += P(wing, d.w) + (on === 'hover' ? LN('M4 -4 L34 -27 M8 -1 L28 -16', INK, .7) : LN('M' + f(-rx * .1) + ' ' + f(ry * .05) + ' Q' + f(rx * .5) + ' ' + f(ry * .3) + ' ' + f(rx * .95) + ' ' + f(ry * .1) + ' M' + f(-rx * .1) + ' ' + f(-ry * .3) + ' Q' + f(rx * .5) + ' ' + f(-ry * .25) + ' ' + f(rx * .85) + ' ' + f(-ry * .08), has('sheen') ? '#8fd0a4' : 'rgba(255,250,235,.45)', 1.2));
  if (has('wingbar')) bod += LN('M' + f(-rx * .15) + ' ' + f(-ry * .55) + ' l5 ' + f(ry * .7) + ' M' + f(rx * .12) + ' ' + f(-ry * .6) + ' l5 ' + f(ry * .75), '#f7f3e6', 2.2);
  if (has('shoulder')) bod += '<ellipse cx="' + f(-rx * .1) + '" cy="' + f(-ry * .38) + '" rx="8" ry="3.600" fill="#f7f4ea"/>';
  if (has('tip')) bod += P('M' + f(rx * .8) + ' ' + f(-ry * .28) + ' L' + f(rx * 1.45) + ' ' + f(ry * .1) + ' L' + f(rx * .75) + ' ' + f(ry * .3) + 'Z', '#23252b');
  if (has('zebra')) bod += LN('M0 -7 l5 11 M8 -7 l5 11 M16 -5 l4 8', '#f4efe2', 2.4);
  if (has('harness')) bod += LN('M' + f(-rx * .7) + ' ' + f(-ry * .5) + ' Q' + f(-rx * .4) + ' ' + f(ry * .2) + ' ' + f(-rx * .8) + ' ' + f(ry * .4), '#1f1d1c', 5);
  if (has('ruff')) bod += LN('M' + f(-rx * .85) + ' -8 q-3 8 2 15', '#efe6d2', 6);
  if (has('bark') || has('bars')) bod += [-.5, -.2, .1, .4, .7].map(function (q) { return LN('M' + f(rx * q) + ' ' + f(-ry * .5) + ' q2 ' + f(ry * .4) + ' 0 ' + f(ry * .8), 'rgba(40,28,18,.55)', 1.5); }).join('');
  if (has('leafy')) bod += LN('M-8 -12 L16 -6 M-4 -6 L18 0', '#e2bd86', 2.4);
  var dots = function (n, fill, r, seedy) { var z = ''; for (var i = 0; i < n; i++) { var u = ((i * 37 + seedy) % 100) / 100 * 1.6 - .75, v = ((i * 61 + 13) % 100) / 100 * 1.3 - .65; if (u * u + v * v < .8) z += C(f(rx * u), f(ry * v), r, fill); } return z; };
  if (has('stars')) bod += dots(26, '#e8dcae', 1, 5);
  if (has('checker')) bod += dots(34, '#ffffff', 1.4, 9);
  if (has('streaks')) { for (var i = 0; i < 12; i++) bod += LN('M' + f(rx * (-.7 + i % 6 * .24)) + ' ' + f(ry * (i < 6 ? -.35 : .4)) + ' l3 ' + f(ry * .2), 'rgba(52,34,20,.6)', 1.3); }
  // head and neck
  var nb = at(-rx * .72, -ry * .25), hx = f(nb[0] - 7 - (d.n || 0) * .18), hyy = f(nb[1] - 5 - (d.n || 0)), hr = d.hr, hd = '';
  if (d.n) { var nc = d.neck || d.c, np = 'M' + f(nb[0] + 5) + ' ' + f(nb[1] + 3) + ' C' + f(nb[0] - 13) + ' ' + f(nb[1] - 3) + ' ' + f(hx + 13) + ' ' + f(hyy + d.n * .5) + ' ' + hx + ' ' + hyy, nw = Math.max(6, hr * .95); hd += LN(np, INK, nw + 2.2) + LN(np, nc, nw); }
  else hd += P('M' + f(hx - hr * .6) + ' ' + f(hyy + hr * .7) + ' Q' + nb[0] + ' ' + f(nb[1] + ry * .9) + ' ' + f(nb[0] + 9) + ' ' + f(nb[1] + 2) + ' L' + f(hx + hr * .8) + ' ' + f(hyy - hr * .5) + 'Z', d.c, '');
  if (has('neckstripe')) hd += LN('M' + f(hx + 4) + ' ' + f(hyy + 6) + ' q4 6 5 12', '#5b3a26', 3);
  if (has('necklace')) hd += LN('M' + f(hx - 1) + ' ' + f(hyy + hr + 3) + ' h11', '#ffffff', 3);
  var X = function (x, y) { return f(hx + x * hr) + ' ' + f(hyy + y * hr); };   // head space: units of the head radius
  if (d.cr === 'spike') hd += P('M' + X(-.6, -.7) + ' Q' + X(.3, -1.5) + ' ' + X(1.3, -1.9) + ' Q' + X(1.1, -.7) + ' ' + X(.9, -.1) + 'Z', d.c);
  if (d.cr === 'peak' || d.cr === 'tuft') hd += P('M' + X(-.7, -.7) + ' L' + X(d.cr === 'tuft' ? .1 : .5, -1.45) + ' L' + X(1.1, d.cr === 'tuft' ? -1.1 : -.6) + ' L' + X(.8, .1) + 'Z', d.c);
  if (d.cr === 'shaggy') hd += P('M' + X(-.4, -.8) + ' L' + X(.6, -1.6) + ' L' + X(.8, -1) + ' L' + X(1.7, -1.1) + ' L' + X(1.2, -.4) + ' L' + X(1.8, 0) + ' L' + X(.8, .4) + 'Z', d.c);
  if (d.cr === 'nape') hd += P('M' + X(.2, -.9) + ' L' + X(1.4, -.5) + ' L' + X(1.1, -.1) + ' L' + X(1.6, .4) + ' L' + X(.7, .8) + 'Z', d.c);
  if (d.cr === 'crown') hd += [[-.7, -2.2], [0, -2.7], [.8, -2.6], [1.6, -2.2], [2.1, -1.5]].map(function (q) { return LN('M' + X(.1, -.5) + ' L' + X(q[0], q[1]), INK, 4.6) + LN('M' + X(.1, -.5) + ' L' + X(q[0], q[1]), d.c, 3.2) + C.apply(null, X(q[0], q[1]).split(' ').concat([2.2, '#1f1c1c'])); }).join('');
  // beak
  var K = d.k, b = '', bk = d.bk;
  if (bk === 'thin') b = P('M' + X(-.8, -.25) + ' L' + X(-2, .15) + ' L' + X(-.85, .3) + 'Z', K);
  else if (bk === 'tiny') b = P('M' + X(-.85, -.2) + ' L' + X(-1.5, .08) + ' L' + X(-.85, .25) + 'Z', K);
  else if (bk === 'open') b = P('M' + X(-.8, -.3) + ' L' + X(-1.9, -.5) + ' L' + X(-.85, .02) + 'Z', K) + P('M' + X(-.8, .05) + ' L' + X(-1.7, .5) + ' L' + X(-.8, .4) + 'Z', K);
  else if (bk === 'cone') b = P('M' + X(-.7, -.5) + ' Q' + X(-1.5, -.3) + ' ' + X(-1.8, .25) + ' L' + X(-.7, .55) + 'Z', K) + LN('M' + X(-.8, .1) + ' L' + X(-1.7, .2), INK, .7);
  else if (bk === 'stout' || bk === 'heavy') b = P('M' + X(-.75, -.4) + ' Q' + X(-1.6, -.45) + ' ' + X(-2.1, .2) + ' L' + X(-.8, .4) + 'Z', K) + LN('M' + X(-.8, .02) + ' L' + X(-1.95, .14), '#8b7f72', .7);
  else if (bk === 'hooked') b = P('M' + X(-.8, -.3) + ' L' + X(-1.9, -.2) + ' Q' + X(-2.3, 0) + ' ' + X(-2.1, .45) + ' L' + X(-1.8, .2) + ' L' + X(-.8, .35) + 'Z', K);
  else if (bk === 'hook' || bk === 'hookbig') b = P('M' + X(-.7, -.45) + ' Q' + X(-1.7, -.6) + ' ' + X(-1.6, .65) + ' L' + X(-1.2, .2) + ' L' + X(-.75, .35) + 'Z', K) + P('M' + X(-.65, -.45) + ' L' + X(-1.05, -.46) + ' L' + X(-1, .22) + ' L' + X(-.7, .35) + 'Z', '#e6b83a', '');
  else if (bk === 'parrot') b = P('M' + X(-.6, -.6) + ' Q' + X(-1.6, -.5) + ' ' + X(-1.35, .7) + ' L' + X(-1, .35) + ' L' + X(-.6, .5) + 'Z', K);
  else if (bk === 'dagger') b = P('M' + X(-.8, -.35) + ' L' + X(-3, .35) + ' L' + X(-.8, .4) + 'Z', K);
  else if (bk === 'needle') b = P('M' + X(-.8, -.15) + ' L' + X(-3.1, .05) + ' L' + X(-.8, .15) + 'Z', K);
  else if (bk === 'longstraight') b = P('M' + X(-.8, -.2) + ' L' + X(-2.9, .55) + ' L' + X(-2.8, .75) + ' L' + X(-.8, .25) + 'Z', K);
  else if (bk === 'upshort') b = P('M' + X(-.8, -.2) + ' Q' + X(-1.5, .2) + ' ' + X(-2.1, -.1) + ' Q' + X(-1.5, .5) + ' ' + X(-.8, .3) + 'Z', K);
  else if (bk === 'upcurve') b = LN('M' + X(-.8, .05) + ' Q' + X(-2.3, .75) + ' ' + X(-3.3, -.45), K, 1.9);
  else if (bk === 'downcurve') b = LN('M' + X(-.8, 0) + ' Q' + X(-2.7, .1) + ' ' + X(-3.2, 2), K, 2.4);
  else if (bk === 'downthin') b = LN('M' + X(-.8, 0) + ' Q' + X(-2.1, .1) + ' ' + X(-2.7, 1), K, 1.8);
  else if (bk === 'flat') b = P('M' + X(-.75, -.4) + ' Q' + X(-1.4, .05) + ' ' + X(-2.2, .05) + ' Q' + X(-2.3, .5) + ' ' + X(-.8, .5) + 'Z', K);
  else if (bk === 'saw') b = P('M' + X(-.8, -.25) + ' L' + X(-2.3, .05) + ' L' + X(-2.35, .4) + ' L' + X(-.8, .3) + 'Z', K);
  else if (bk === 'spoon') b = LN('M' + X(-.8, .1) + ' L' + X(-2.4, 1.1), INK, 4.4) + LN('M' + X(-.8, .1) + ' L' + X(-2.4, 1.1), K, 3) + '<ellipse cx="' + X(-2.8, 1.35).split(' ')[0] + '" cy="' + X(-2.8, 1.35).split(' ')[1] + '" rx="5.500" ry="3.600" transform="rotate(-32 ' + X(-2.8, 1.35) + ')" fill="' + K + '"' + S + '/>';
  else if (bk === 'pouch') b = P('M' + X(-.7, .1) + ' Q' + X(-1.4, 2.3) + ' ' + X(-3.1, .9) + 'Z', '#f0c36a') + P('M' + X(-.7, -.35) + ' L' + X(-3.3, .75) + ' L' + X(-3.1, 1.05) + ' L' + X(-.7, .3) + 'Z', K);
  else if (bk === 'puffin') b = P('M' + X(-.6, -.65) + ' Q' + X(-1.7, -.5) + ' ' + X(-1.75, .3) + ' L' + X(-.6, .65) + 'Z', K) + P('M' + X(-.6, -.65) + ' L' + X(-1, -.6) + ' L' + X(-1, .52) + ' L' + X(-.6, .65) + 'Z', '#51677d', '') + LN('M' + X(-1.05, -.58) + ' L' + X(-1.05, .5), '#f0cf5a', 1.6);
  hd += b + C(hx, hyy, hr, d.c, S);
  // head marks
  if (has('cap')) hd += P('M' + X(-.98, -.2) + ' Q' + X(-.6, -1) + ' ' + X(0, -1) + ' Q' + X(1, -.95) + ' ' + X(1, .15) + ' Q' + X(.2, -.35) + ' ' + X(-.98, -.2) + 'Z', d.cap, '');
  if (has('nape')) hd += P('M' + X(.1, -.98) + ' Q' + X(1.2, -.7) + ' ' + X(.95, .5) + ' Q' + X(.3, .2) + ' ' + X(.1, -.98) + 'Z', d.cap, '');
  if (has('bib') || has('throat')) hd += P('M' + X(-.85, .35) + ' Q' + X(-.4, 1.9) + ' ' + X(.75, 1.15) + ' Q' + X(.3, .5) + ' ' + X(-.85, .35) + 'Z', d.bib || '#22252b', '');
  if (has('mask')) hd += P('M' + X(-.95, -.25) + ' L' + X(.3, -.35) + ' L' + X(d.cr === 'nape' ? 1.1 : .1, .15) + ' L' + X(-.85, .5) + 'Z', '#241a16', '');
  if (has('moustache')) hd += P('M' + X(-.75, 0) + ' L' + X(-.1, .1) + ' L' + X(-.2, .95) + ' L' + X(-.55, .8) + 'Z', '#1f262d', '') + P('M' + X(0, .2) + ' L' + X(.7, .3) + ' L' + X(.3, .9) + ' L' + X(0, .95) + 'Z', '#f2e9d6', '');
  if (has('cheek')) hd += '<ellipse cx="' + X(-.3, -.05).split(' ')[0] + '" cy="' + X(-.3, -.05).split(' ')[1] + '" rx="' + f(hr * .6) + '" ry="' + f(hr * .5) + '" fill="' + d.bib + '"/>' + LN('M' + X(-.4, 1.05) + ' L' + X(.9, .8), '#ffffff', 2.6);
  if (has('face')) hd += P('M' + X(-.9, -.1) + ' Q' + X(-.2, .1) + ' ' + X(-.2, .85) + ' L' + X(-.75, .65) + 'Z', d.bib, '');
  if (has('chinstrap')) hd += P('M' + X(-.4, .9) + ' Q' + X(-.1, 0) + ' ' + X(.5, -.2) + ' Q' + X(.6, .5) + ' ' + X(.3, .95) + 'Z', '#f7f3e9', '');
  if (has('collar')) hd += LN('M' + X(-.6, .8) + ' Q' + X(.3, 1.2) + ' ' + X(1, .2), d.bib, 2.6);
  if (has('brow')) hd += LN('M' + X(-.7, -.5) + ' Q' + X(0, -.8) + ' ' + X(.7, -.3), '#fbf8ee', 1.9);
  if (has('redbrow')) hd += LN('M' + X(-.6, -.55) + ' Q' + X(-.2, -.85) + ' ' + X(.2, -.6), '#c93a2c', 2.4);
  if (has('crown') || has('crownbars')) hd += LN(has('crown') ? 'M' + X(-.7, -.6) + ' Q' + X(0, -1) + ' ' + X(.8, -.45) + ' M' + X(-.9, .05) + ' L' + X(.8, .1) : 'M' + X(.1, -.95) + ' L' + X(.2, -.45) + ' M' + X(.5, -.8) + ' L' + X(.5, -.3) + ' M' + X(.85, -.5) + ' L' + X(.75, -.05), '#3d2a1a', 2.2);
  if (has('wattle')) hd += P('M' + X(-.8, .3) + ' Q' + X(-1.2, 1.7) + ' ' + X(-.3, 1.6) + ' L' + X(0, .8) + 'Z', '#c9342c');
  if (has('knob')) hd += C.apply(null, X(-.95, -.35).split(' ').concat([2.6, '#1f1f22']));
  if (has('beard')) hd += LN('M' + X(-.4, .9) + ' l-3 5 M' + X(-.1, 1) + ' l-2 6 M' + X(.2, 1) + ' l-1 6', '#0c0d11', 1.6);
  if (has('throatbar')) hd += LN('M' + X(-.7, .7) + ' Q' + X(0, 1.15) + ' ' + X(.6, .8), '#f4ecd8', 2.6);
  // eye
  var ex = has('mask') || has('moustache') ? -.35 : has('crownbars') ? .15 : -.3, ey = has('crownbars') ? -.3 : -.18, E = X(ex, ey).split(' '), er = has('bigeye') ? 3.6 : Math.max(1.7, hr * .19);
  if (has('ring') || has('eye')) hd += C(E[0], E[1], er + 1.4, '#e9b233');
  if (has('pale')) hd += C(E[0], E[1], er + .9, '#f5e79a');
  if (has('mask') || d.c === '#1c1f27' || d.c === '#23232a' || d.c === '#1f1e20') hd += C(E[0], E[1], er + .7, '#6d5a48');
  hd += C(E[0], E[1], er, has('redeye') ? '#d43a2a' : '#17110d') + C(f(+E[0] - .6), f(+E[1] - .6), Math.max(.6, er * .32), '#ffffff');
  o += G1(bod) + hd;
  var reach = { dagger: 3, needle: 3.1, longstraight: 2.9, upcurve: 3.4, downcurve: 3.3, downthin: 2.8, spoon: 3.6, pouch: 3.4, hooked: 2.3, saw: 2.4, flat: 2.3 }[bk] || 2.1, tailw = { verylong: 34, pheasant: 28, pin: 28, long: 27, rufous: 27, cocklong: 27, fan: 25, fanbig: 25, turkey: 25, keel: 27, wedge: 24, banded: 23, bandtail: 23, fork: 30 }[T] || 17;
  var left = hx - reach * hr, right = cx + (e + tailw) * Math.cos(a * Math.PI / 180), z = Math.min(1, 92 / (right - left)), mid = z < 1 ? 50 - z * (left + right) / 2 : Math.max(4 - left, Math.min(0, 96 - right));
  o = (bare ? '' : ground) + '<g transform="translate(' + f(mid) + ' ' + f(floor * (1 - z)) + ') scale(' + Math.round(z * 1000) / 1000 + ')">' + o + '</g>';
  if (bare) return o;
  if (on === 'swim') o += P('M0 82 Q12 77 25 81 T50 81 T75 81 T100 81 V100 H0Z', '#a9c9cc', '') + LN('M14 87 h30 M56 90 h32 M30 95 h24', '#7ba5ab', 1.2) + LN('M92 82 q-3 -22 2 -36 M97 82 q0 -16 -3 -28', '#7f8f4e', 1.8);
  // the whole bird always shows; in a narrow or wide frame the paper and the ground run on past the square
  var gc = on === 'ground' ? ['#cdb98a', 86] : on === 'water' || on === 'swim' ? ['#a9c9cc', 81.5] : on === 'stone' ? ['#a9c9cc', 95.5] : null;
  var more = gc ? '<path d="M-300 ' + gc[1] + ' H0.5 V99.5 H99.5 V' + gc[1] + ' H400 V400 H-300Z" fill="' + gc[0] + '"/>' : '';
  return '<svg class="phbg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect x="-300" y="-300" width="700" height="700" fill="#efe6d0"/>' + more + '<ellipse cx="50" cy="52" rx="46" ry="40" fill="#f8f2e2"/>' + o + '</svg>';
}
if (typeof module !== 'undefined') module.exports = { birdKit: birdKit, BIRDKIT: BIRDKIT };
