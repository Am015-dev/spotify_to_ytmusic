/* Art slots: every picture is a NAMED slot (assets.json -> window.PP_ASSETS). A file games/perch-and-plume/media/<stem>.webp fills it
   (the build lists the files present in PP_HAVE, so the page never asks for a missing one); otherwise a tidy code-drawn SVG placeholder
   in the game's palette shows at the slot's aspect. artHTML(stem, cls) is the one entry point: <img> (object-fit from the slot kind, never stretched) or the placeholder. */
var ART = { items: {}, have: {} };
(window.PP_ASSETS && PP_ASSETS.items || []).forEach(function (it) { ART.items[it.stem] = it; });
(window.PP_HAVE || []).forEach(function (s) { ART.have[s] = 1; });
var PAL = { F: '#4f7a45', G: '#c9a443', W: '#3f8193', ink: '#2a2116', paper: '#f6eedb', moss: '#23412f' };
// where the bird sits in each painting [left, top, width, height] (fractions of the square picture): every frame, wide or small, shows that part
var BIRDBOX = {
  'amber-coot':[.00,.20,1.00,.70], 'amber-lark':[.00,.57,.75,.40], 'amber-pipit':[.10,.27,.60,.40], 'amber-teal':[.00,.00,.90,.45], 'ashen-bittern':[.30,.20,.65,.50], 'ashen-sandpiper':[.10,.50,.75,.45],
  'bramble-crow':[.20,.60,.55,.40], 'bramble-dove':[.30,.40,.50,.55], 'briar-woodpecker':[.05,.15,.40,.65], 'cinder-egret':[.10,.10,.90,.70], 'cinder-kinglet':[.00,.04,.40,.40], 'clover-bittern':[.20,.50,.40,.45],
  'clover-waxwing':[.20,.20,.50,.50], 'cobalt-grebe':[.00,.57,1.00,.40], 'cobalt-kestrel':[.40,.00,.40,.45], 'cobalt-tern':[.00,.00,1.00,1.00], 'copper-hawk':[.15,.00,.55,.65], 'copper-oriole':[.55,.15,.40,.45],
  'copper-thrush':[.25,.00,.45,.45], 'copper-warbler':[.25,.00,.40,.40], 'dawn-tanager':[.10,.09,.45,.40], 'dusk-dove':[.25,.00,.65,.40], 'dusk-harrier':[.35,.15,.50,.65], 'dusk-vireo':[.15,.25,.60,.40],
  'ember-lark':[.60,.20,.40,.50], 'ember-meadowlark':[.45,.40,.50,.45], 'ember-nuthatch':[.25,.12,.40,.40], 'fern-shrike':[.05,.45,.55,.45], 'fern-thrush':[.25,.17,.55,.40], 'fern-woodpecker':[.35,.00,.55,.40],
  'gilded-jay':[.20,.30,.65,.60], 'gilded-kingfisher':[.30,.12,.70,.40], 'gilded-owl':[.10,.00,.60,.60], 'gilded-shrike':[.25,.20,.55,.40], 'gilded-sparrow':[.15,.50,.65,.45], 'gilded-treecreeper':[.30,.55,.60,.40],
  'hazel-nuthatch':[.25,.45,.40,.40], 'hazel-owl':[.20,.00,.55,.80], 'hazel-quail':[.20,.00,.75,.70], 'hazel-warbler':[.10,.37,.65,.40], 'hollow-bunting':[.20,.60,.60,.40], 'hollow-hawk':[.10,.00,.70,.40],
  'hollow-tanager':[.20,.30,.60,.40], 'juniper-waxwing':[.25,.35,.60,.65], 'lantern-bittern':[.00,.50,.90,.45], 'lantern-heron':[.10,.00,.85,.70], 'lantern-kingfisher':[.00,.27,.75,.40], 'lantern-owl':[.10,.40,.60,.60],
  'lantern-plover':[.40,.57,.60,.40], 'larch-harrier':[.00,.20,.55,.80], 'larch-sandpiper':[.00,.57,.40,.40], 'larch-tanager':[.30,.00,.45,.50], 'marsh-quail':[.60,.10,.40,.70], 'marsh-vireo':[.30,.60,.40,.40],
  'marsh-woodpecker':[.30,.35,.50,.40], 'meadow-oriole':[.12,.20,.40,.40], 'mist-dove':[.42,.25,.40,.45], 'mist-rail':[.20,.00,.65,.90], 'moss-jay':[.30,.00,.50,.50], 'moss-quail':[.25,.45,.65,.50],
  'nettle-coot':[.00,.30,1.00,.65], 'nettle-grebe':[.35,.20,.65,.65], 'nettle-oriole':[.25,.15,.55,.65], 'opal-kestrel':[.10,.10,.60,.40], 'pebble-bunting':[.25,.00,.55,.40], 'pebble-crow':[.00,.20,.65,.50],
  'pebble-harrier':[.00,.15,.85,.60], 'pebble-swift':[.30,.30,.65,.45], 'pebble-treecreeper':[.48,.34,.40,.40], 'pine-finch':[.55,.15,.45,.40], 'pine-meadowlark':[.03,.50,.77,.45], 'pine-teal':[.10,.00,.75,.40],
  'pine-tern':[.25,.00,.40,.60], 'quill-sandpiper':[.45,.25,.55,.45], 'rush-pipit':[.15,.27,.60,.40], 'rush-plover':[.55,.30,.40,.45], 'russet-meadowlark':[.03,.57,.82,.40], 'russet-swift':[.25,.00,.65,.45],
  'rust-nuthatch':[.05,.12,.40,.40], 'rust-swallow':[.10,.00,.70,.45], 'saffron-coot':[.00,.15,1.00,.55], 'saffron-crane':[.00,.00,1.00,.80], 'saffron-heron':[.00,.30,.70,.60], 'saffron-kestrel':[.10,.40,.70,.60],
  'saffron-rail':[.25,.25,.65,.65], 'saffron-sparrow':[.29,.42,.40,.40], 'sedge-egret':[.05,.20,.95,.65], 'sedge-finch':[.45,.40,.40,.40], 'silver-bunting':[.40,.40,.45,.40], 'silver-treecreeper':[.25,.25,.40,.40],
  'silver-waxwing':[.20,.40,.40,.60], 'slate-crane':[.00,.00,.95,1.00], 'slate-crow':[.00,.40,.95,.55], 'slate-jay':[.25,.20,.65,.40], 'slate-pipit':[.40,.55,.55,.40], 'slate-shrike':[.23,.00,.40,.70],
  'slate-wren':[.15,.02,.40,.40], 'smoke-crane':[.03,.10,.87,.85], 'sorrel-finch':[.30,.41,.40,.40], 'storm-kingfisher':[.00,.33,.50,.42], 'storm-sparrow':[.10,.10,.60,.55], 'storm-wren':[.40,.32,.40,.40],
  'sun-kinglet':[.42,.52,.40,.40], 'sun-plover':[.20,.00,.80,.60], 'thistle-swallow':[.45,.20,.40,.40], 'tidal-swallow':[.15,.00,.60,.40], 'tidal-vireo':[.30,.23,.40,.40], 'tidal-warbler':[.35,.15,.45,.40],
  'tidal-wren':[.48,.00,.40,.40], 'umber-lark':[.00,.10,.60,.40], 'umber-swift':[.15,.10,.75,.60], 'velvet-kinglet':[.03,.05,.47,.40], 'velvet-rail':[.20,.32,.65,.40], 'velvet-teal':[.05,.00,.75,.55],
  'velvet-tern':[.00,.00,1.00,1.00], 'velvet-thrush':[.10,.55,.65,.40], 'willow-egret':[.00,.00,.70,.90], 'willow-grebe':[.00,.40,.80,.55], 'wisp-hawk':[.55,.25,.40,.60], 'wisp-heron':[.05,.00,.85,.70]
};
function artFit(stem) { var it = ART.items[stem]; return it && (it.kind === 'bg' || it.kind === 'board' || it.kind === 'card' || it.kind === 'portrait') ? 'cover' : 'contain'; }
function hashHue(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 360; }
function artHTML(stem, cls, ph) {
  var f = stem.slice(0, 5) === 'bird-' && BIRDBOX[stem.slice(5)];
  if (f && ART.have[stem]) return '<span class="art bfocus ' + (cls || '') + '" style="--x:' + f[0] + ';--y:' + f[1] + ';--w:' + f[2] + ';--h:' + f[3] + '"><img alt="" draggable="false" src="media/' + stem + '.webp"></span>';
  if (ART.have[stem]) return '<img class="art ' + (cls || '') + '" alt="" draggable="false" src="media/' + stem + '.webp" style="object-fit:' + artFit(stem) + '">';
  return '<span class="art ph ' + (cls || '') + '" data-slot="' + stem + '">' + (ph != null ? ph : placeholder(stem)) + '</span>';
}
var FAMKIND = { Woodpecker: 'trunk', Nuthatch: 'trunk', Treecreeper: 'trunk', Owl: 'owl', Kestrel: 'raptor', Harrier: 'raptor', Hawk: 'raptor', Shrike: 'raptor',
  Heron: 'wader', Egret: 'wader', Crane: 'wader', Bittern: 'wader', Plover: 'wader', Sandpiper: 'wader', Kingfisher: 'wader',
  Grebe: 'swim', Teal: 'swim', Coot: 'swim', Rail: 'swim', Tern: 'swim', Quail: 'plump', Dove: 'plump', Crow: 'big', Jay: 'big', Thrush: 'big', Oriole: 'big', Meadowlark: 'big' };
function famOf(id) { var b = PP.B[id]; return b ? b.n.split(' ').pop() : ''; }
// one simple drawn bird per family group (silhouette + wing + belly + beak + eye), coloured from the card's own hue; facing left, perched on a twig or standing in water
function birdSVG(body, wing, belly, kind) {
  var E = '<circle cx="@x" cy="@y" r="3" fill="#1d1510"/><circle cx="@x" cy="@y" r="1" fill="#fff" transform="translate(-1,-1)"/>', eye = function (x, y) { return E.replace(/@x/g, x).replace(/@y/g, y); };
  var tw = '<path d="M8 90 H92" stroke="#5a3d22" stroke-width="4" stroke-linecap="round"/>', o = '', k = kind || 'perch';
  if (k === 'trunk') o = '<rect x="58" y="0" width="30" height="100" rx="4" fill="#6b4a2c"/><path d="M62 10 V92 M72 4 V96 M82 12 V90" stroke="#4a321c" stroke-width="2"/>' +
    '<path d="M56 62 L40 90 L52 90 L62 70Z" fill="' + wing + '"/><ellipse cx="46" cy="52" rx="13" ry="28" fill="' + body + '" transform="rotate(14 46 52)"/><ellipse cx="42" cy="56" rx="7" ry="18" fill="' + belly + '" transform="rotate(14 42 56)"/>' +
    '<circle cx="36" cy="22" r="12" fill="' + body + '"/><path d="M26 20 L8 22 L26 27Z" fill="#3b2a1a"/><path d="M34 11 Q40 4 46 10" fill="' + wing + '"/>' + eye(33, 20);
  else if (k === 'owl') o = tw + '<ellipse cx="50" cy="56" rx="26" ry="32" fill="' + body + '"/><ellipse cx="50" cy="66" rx="16" ry="20" fill="' + belly + '"/><path d="M26 56 Q22 76 34 84 Q30 66 34 52Z M74 56 Q78 76 66 84 Q70 66 66 52Z" fill="' + wing + '"/>' +
    '<path d="M28 30 L30 12 L42 22Z M72 30 L70 12 L58 22Z" fill="' + body + '"/><circle cx="50" cy="34" r="20" fill="' + body + '"/><circle cx="41" cy="34" r="8" fill="#f6eedb"/><circle cx="59" cy="34" r="8" fill="#f6eedb"/><circle cx="41" cy="34" r="4" fill="#1d1510"/><circle cx="59" cy="34" r="4" fill="#1d1510"/><path d="M46 40 L50 48 L54 40Z" fill="#e3a43a"/>';
  else if (k === 'raptor') o = tw + '<path d="M70 52 L98 64 L92 72 L64 62Z" fill="' + wing + '"/><ellipse cx="46" cy="56" rx="26" ry="19" fill="' + body + '"/><ellipse cx="42" cy="62" rx="16" ry="10" fill="' + belly + '"/>' +
    '<path d="M40 44 Q66 28 84 52 Q62 58 40 54Z" fill="' + wing + '"/><circle cx="24" cy="38" r="13" fill="' + body + '"/><path d="M14 34 Q4 36 8 46 L16 42Z" fill="#e3a43a"/><path d="M12 33 L24 29" stroke="#1d1510" stroke-width="3"/>' + eye(22, 36) + '<path d="M34 76 L30 90 M46 76 L50 90" stroke="#e3a43a" stroke-width="3" stroke-linecap="round"/>';
  else if (k === 'wader') o = '<path d="M0 88 Q25 80 50 88 T100 88 V100 H0Z" fill="rgba(60,110,140,.55)"/><path d="M42 62 L40 92 M52 62 L56 92" stroke="#3b2a1a" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M62 54 L92 48 L64 64Z" fill="' + wing + '"/><ellipse cx="50" cy="56" rx="24" ry="13" fill="' + body + '"/><ellipse cx="48" cy="60" rx="14" ry="7" fill="' + belly + '"/>' +
    '<path d="M32 52 Q22 36 28 16" stroke="' + body + '" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="28" cy="14" r="8" fill="' + body + '"/><path d="M22 12 L2 18 L22 18Z" fill="#e3a43a"/>' + eye(27, 12);
  else if (k === 'swim') o = '<ellipse cx="48" cy="62" rx="32" ry="16" fill="' + body + '"/><path d="M66 56 L94 50 L80 66Z" fill="' + wing + '"/><ellipse cx="44" cy="66" rx="20" ry="8" fill="' + belly + '"/><path d="M34 54 Q44 42 60 52 Q46 60 34 54Z" fill="' + wing + '"/>' +
    '<circle cx="22" cy="42" r="12" fill="' + body + '"/><path d="M12 40 L1 44 L12 48Z" fill="#e3a43a"/>' + eye(19, 40) + '<path d="M0 74 Q12 68 24 74 T48 74 T72 74 T100 74 V100 H0Z" fill="rgba(60,110,140,.6)"/>';
  else if (k === 'plump') o = tw + '<ellipse cx="50" cy="56" rx="32" ry="26" fill="' + body + '"/><ellipse cx="46" cy="64" rx="20" ry="15" fill="' + belly + '"/><path d="M76 50 L98 66 L90 72 L72 62Z" fill="' + wing + '"/><path d="M44 44 Q68 38 78 60 Q58 66 44 58Z" fill="' + wing + '"/>' +
    '<circle cx="24" cy="38" r="12" fill="' + body + '"/><path d="M14 36 L5 40 L14 43Z" fill="#e3a43a"/>' + eye(21, 35) + '<path d="M38 80 L34 90 M54 80 L58 90" stroke="#3b2a1a" stroke-width="3" stroke-linecap="round"/>';
  else if (k === 'big') o = tw + '<path d="M72 54 L99 70 L93 77 L66 66Z" fill="' + wing + '"/><ellipse cx="46" cy="58" rx="29" ry="22" fill="' + body + '"/><ellipse cx="40" cy="65" rx="18" ry="12" fill="' + belly + '"/><path d="M44 50 Q66 42 78 62 Q58 68 44 60Z" fill="' + wing + '"/>' +
    '<path d="M24 28 Q28 14 36 22" fill="' + wing + '"/><circle cx="26" cy="38" r="15" fill="' + body + '"/><path d="M12 36 L0 41 L12 44Z" fill="#3b2a1a"/>' + eye(22, 35) + '<path d="M34 78 L30 90 M46 78 L50 90" stroke="#3b2a1a" stroke-width="3" stroke-linecap="round"/>';
  else o = tw + '<path d="M70 58 L96 70 L92 76 L66 66Z" fill="' + wing + '"/><ellipse cx="46" cy="58" rx="26" ry="19" fill="' + body + '"/><ellipse cx="40" cy="64" rx="16" ry="11" fill="' + belly + '"/><path d="M44 50 Q64 44 76 62 Q58 66 44 60Z" fill="' + wing + '"/>' +
    '<circle cx="26" cy="40" r="14" fill="' + body + '"/><path d="M13 38 L2 43 L13 45Z" fill="#e3a43a"/>' + eye(22, 37) + '<path d="M36 76 L32 90 M46 76 L50 90" stroke="#3b2a1a" stroke-width="3" stroke-linecap="round"/>';
  return '<svg viewBox="0 0 100 100" aria-hidden="true">' + o + '</svg>';
}
function placeholder(stem) {
  var p = stem.split('-'), kind = p[0];
  if (kind === 'bird') {
    var own = birdKit(famOf(stem.slice(5)), (PP.B[stem.slice(5)] || { h: 'F' }).h[0]); if (own) return own;   // the later 50 birds: one drawing per species
    var b = PP.B[stem.slice(5)], hue = hashHue(stem), h0 = b ? b.h[0] : 'F', hb = PAL[h0], sky = { F: '#a9c98f', G: '#ecd58a', W: '#9cc8d6' }[h0], gr = { F: '#3c6a38', G: '#a98a2c', W: '#2f6f82' }[h0];
    return '<svg class="phbg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="100" fill="' + sky + '"/><circle cx="80" cy="20" r="14" fill="rgba(255,255,255,.55)"/>' +
      (h0 === 'F' ? '<path d="M0 0 L0 60 Q12 40 22 0Z M78 0 Q90 30 100 24 L100 0Z" fill="' + gr + '" opacity=".55"/>' : h0 === 'W' ? '<path d="M4 70 q6-26 8 0 M16 70 q6-34 8 0" stroke="' + gr + '" stroke-width="2" fill="none"/>' : '<path d="M8 80 l3-14 3 14 M86 80 l3-12 3 12" stroke="' + gr + '" stroke-width="2" fill="none"/>') +
      '<path d="M0 88 Q50 76 100 86 L100 100 L0 100Z" fill="' + gr + '"/></svg>' +
      birdSVG('hsl(' + hue + ',48%,46%)', 'hsl(' + ((hue + 28) % 360) + ',42%,30%)', 'hsl(' + ((hue + 170) % 360) + ',50%,84%)', FAMKIND[famOf(stem.slice(5))]);
  }
  if (kind === 'food') return foodSVG(p[1]);
  if (kind === 'token' && p[1] === 'egg') return eggSVG();
  if (kind === 'portrait') { var hu = hashHue(stem); return '<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="hsl(' + hu + ',30%,40%)"/><circle cx="50" cy="40" r="20" fill="hsl(' + hu + ',35%,80%)"/><path d="M14 100 Q50 52 86 100Z" fill="hsl(' + hu + ',35%,80%)"/></svg>'; }
  if (kind === 'nest') return nestSVG(p[1]);
  return '<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="12" fill="' + PAL.moss + '"/></svg>';
}
// One token family everywhere (dice, supply, cards, help): a solid wooden disc in the food's own colour with its own pale silhouette.
var FOODP = {
  grub: '<path d="M9 25c0-9 5-13 10-13 6 0 6 8 1 8-3 0-3 7 3 7 5 0 8-4 8-9" fill="none" stroke="#fff6e0" stroke-width="5.5" stroke-linecap="round"/>',
  seed: '<g fill="#fff6e0"><path d="M20 7c4 4 4 9 0 12-4-3-4-8 0-12z"/><path d="M11 15c5 0 8 3 8 9-5 0-8-4-8-9zM29 15c-5 0-8 3-8 9 5 0 8-4 8-9z"/><path d="M12 25c4 0 7 2 7 7-5 0-7-3-7-7zM28 25c-4 0-7 2-7 7 5 0 7-3 7-7z"/></g>',
  fish: '<path d="M6 20c6-9 15-9 21-2l7-6v16l-7-6c-6 7-15 7-21-2z" fill="#fff6e0"/><circle cx="13" cy="18.5" r="1.8" fill="#1f5f9e"/>',
  berry: '<g fill="#fff6e0"><circle cx="13.5" cy="24" r="6"/><circle cx="26.5" cy="24" r="6"/><circle cx="20" cy="15" r="6"/></g><path d="M20 9c1-3 3-4 6-4" stroke="#fff6e0" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  rodent: '<path d="M8 26c0-8 6-12 13-12 7 0 10 5 10 9 0 4-3 6-7 6H11c-2 0-3-1-3-3z" fill="#fff6e0"/><circle cx="13" cy="14" r="4.5" fill="#fff6e0"/><circle cx="12" cy="22" r="1.6" fill="#4a423c"/><path d="M30 26c5 0 5-7 1-9" stroke="#fff6e0" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
};
var FOODC = { grub: '#c04a24', seed: '#a96c06', fish: '#1f5f9e', berry: '#7d2a78', rodent: '#4a423c' };
function foodSVG(f) {
  var s = '<svg viewBox="0 0 40 40" aria-hidden="true">', rim = '<circle cx="20" cy="20" r="18" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="2.5"/>';
  if (f === 'any') s += ['seed', 'fish', 'berry', 'rodent', 'grub'].map(function (k, i) { var a = (i * 72 - 90) * Math.PI / 180, b = a + 72 * Math.PI / 180, p = function (t) { return (20 + 19 * Math.cos(t)).toFixed(1) + ' ' + (20 + 19 * Math.sin(t)).toFixed(1); }; return '<path d="M20 20L' + p(a) + 'A19 19 0 0 1 ' + p(b) + 'Z" fill="' + FOODC[k] + '"/>'; }).join('') + '<circle cx="20" cy="20" r="8" fill="#fff6e0"/>' + rim;
  else if (f === 'gs') s += '<path d="M20 1a19 19 0 0 0 0 38z" fill="' + FOODC.grub + '"/><path d="M20 1a19 19 0 0 1 0 38z" fill="' + FOODC.seed + '"/>' + rim + '<g transform="translate(1.5 10.5) scale(.48)">' + FOODP.grub + '</g><g transform="translate(19.5 10) scale(.48)">' + FOODP.seed + '</g>';
  else s += '<circle cx="20" cy="20" r="19" fill="' + (FOODC[f] || '#666') + '"/>' + rim + (FOODP[f] || '');
  return s + '</svg>';
}
function eggSVG() { return '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1.500c4 0 7.5 6 7.5 12.500S14 22.5 10 22.5 2.5 20 2.5 14 6 1.5 10 1.500z" fill="#d5edf6" stroke="#2f5563" stroke-width="1.6"/><circle cx="7" cy="11" r="1.3" fill="#2f5563"/><circle cx="12.5" cy="15.5" r="1.3" fill="#2f5563"/><circle cx="11.5" cy="7.5" r="1" fill="#2f5563"/></svg>'; }
function cubeSVG() { return '<svg class="cubei" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2l13 7v14l-13 7-13-7V9z" fill="#c77a1c"/><path d="M16 2l13 7-13 7L3 9z" fill="#f0b355"/><path d="M16 16v14L3 23V9z" fill="#de9434"/><path d="M16 2l13 7v14l-13 7-13-7V9z" fill="none" stroke="#5f3706" stroke-width="1.5"/></svg>'; }
function nestSVG(n) {
  var s = '<svg viewBox="0 0 40 40" aria-hidden="true">';
  if (n === 'none') s += '<circle cx="20" cy="20" r="13" fill="none" stroke="#8a7a66" stroke-width="3" stroke-dasharray="5 5"/>';
  else if (n === 'bowl') s += '<path d="M6 18 Q20 40 34 18Z" fill="#a8743f" stroke="#5a3a1c" stroke-width="2"/>';
  else if (n === 'cavity') s += '<rect x="8" y="4" width="24" height="34" rx="6" fill="#8a6a44"/><circle cx="20" cy="18" r="7" fill="#2a1a0c"/>';
  else if (n === 'ground') s += '<path d="M3 28 Q20 16 37 28Z" fill="#c9a86a"/><circle cx="14" cy="28" r="3" fill="#8a7a66"/><circle cx="26" cy="29" r="3" fill="#8a7a66"/>';
  else if (n === 'platform') s += '<path d="M4 24 L36 24 M6 28 L34 20 M6 20 L34 28" stroke="#7a5a32" stroke-width="3"/>';
  else s += '<path d="M20 4 L25 15 L37 15 L27 23 L31 35 L20 28 L9 35 L13 23 L3 15 L15 15Z" fill="#d9a63a" stroke="#7a5a1c" stroke-width="1.5"/>';
  return s + '</svg>';
}
function foodIcon(f, cls) { return '<span class="fi ' + (cls || '') + '" data-food="' + f + '">' + foodSVG(f) + '</span>'; }
function eggIcon(cls) { return '<span class="egi ' + (cls || '') + '">' + eggSVG() + '</span>'; }
function nestIcon(n) { return ART.have['nest-' + n] ? artHTML('nest-' + n, 'nsi') : '<span class="nsi" title="' + n + ' nest">' + nestSVG(n) + '</span>'; }
