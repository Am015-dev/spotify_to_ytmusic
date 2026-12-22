/* ===== The animals of the journey, drawn like a picture book after the painted portraits (media/camp-*.webp). Box 120 x 184, feet on y 180.
   HBFOLK.svg(who, mood, o) -> the whole figure as SVG; o.noArms leaves the arms out (the stage moves them itself: HBFOLK.arm(who)). HBFOLK.thing(name) -> 60 x 60. ===== */
window.HBFOLK = (function () {
  const INK = '#3a2417', W = 2.6;
  const p = (d, f, w, x) => `<path d="${d}" fill="${f || 'none'}" stroke="${INK}" stroke-width="${w == null ? W : w}" stroke-linejoin="round" stroke-linecap="round"${x || ''}/>`,
    q = (d, f, x) => `<path d="${d}" fill="${f}"${x || ''}/>`, l = (d, c, w) => `<path d="${d}" fill="none" stroke="${c || INK}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round"/>`,
    e = (x, y, a, b, f, w, t) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${w === 0 ? '' : ` stroke="${INK}" stroke-width="${w || W}"`}${t ? ` transform="rotate(${t} ${x} ${y})"` : ''}/>`;
  /* the body: a pear in clothes; the darker side is on the right */
  const body = (c, d, t) => p('M42 88C30 100 24 136 28 162Q60 174 92 162C96 136 90 100 78 88Z', c) + q('M74 90C84 102 88 136 84 164Q89 164 91 161C94 136 89 102 78 90Z', d) + (t ? l('M29.5 158Q60 169 90.5 158', t, 4) : '');
  const feet = c => e(44, 173, 13, 7.5, c) + e(76, 173, 13, 7.5, c) + l('M38 176v-4M44 177v-4M70 176v-4M76 177v-4', INK, 1.6);
  /* a zigzag of spines round a centre: r0 inside, r1 outside, from angle a to b */
  const spikes = (x, y, r0, r1, a, b, n, sx) => { let s = ''; for (let i = 0; i <= n * 2; i++) { const t = (a + (b - a) * i / (n * 2)) * Math.PI / 180, r = i % 2 ? r1 : r0; s += (i ? 'L' : 'M') + (x + Math.cos(t) * r * (sx || 1)).toFixed(1) + ' ' + (y + Math.sin(t) * r).toFixed(1); } return s + 'Z'; };
  /* eyes, brows, nose and mouth say the mood. o: y of the eyes, g half their distance, n nose colour, m muzzle colour, b brow colour, my extra depth of the snout */
  function face(m, o) {
    o = o || {}; const y = o.y || 56, g = o.g || 13, b = o.b || INK, X = 60, L = X - g, R = X + g, z = y + 13 + (o.my || 0); let s = '';
    if (o.m) s += e(X, z + 3, o.mw || 15, o.mh || 11, o.m, 0);
    if (m === 'laugh') s += l(`M${L - 5} ${y + 2}q5 -7 10 0M${R - 5} ${y + 2}q5 -7 10 0`, o.s || INK, 2.8);
    else if (m === 'sleep') s += l(`M${L - 5.5} ${y}q5.5 6 11 0M${R - 5.5} ${y}q5.5 6 11 0`, o.s || INK, 2.8);
    else { const r = m === 'oh' ? 6 : 4.8, h = m === 'sly' || m === 'flat' ? 3.4 : r + .8;
      if (o.w || m === 'oh') s += e(L, y, r + 2.6, h + 2.6, '#fffaf0', 1.6) + e(R, y, r + 2.6, h + 2.6, '#fffaf0', 1.6);
      s += e(L, y, r, h, '#22150e', 0) + e(R, y, r, h, '#22150e', 0) + e(L + 1.7, y - 1.9, 1.7, 1.7, '#fff', 0) + e(R + 1.7, y - 1.9, 1.7, 1.7, '#fff', 0); }
    const br = { cross: `M${L - 7} ${y - 12}l13 6M${R + 7} ${y - 12}l-13 6`, sad: `M${L - 7} ${y - 8}l11 -6M${R + 7} ${y - 8}l-11 -6`, oh: `M${L - 6} ${y - 13}q6 -5 11 -1M${R + 6} ${y - 13}q-6 -5 -11 -1`, sly: `M${L - 6} ${y - 8}h11M${R - 6} ${y - 12}q6 -5 12 0`, flat: `M${L - 6} ${y - 9}h12M${R - 6} ${y - 9}h12` }[m];
    if (br) s += l(br, b, 3);
    s += p(`M${X - 5} ${z - 3}Q${X} ${z - 6} ${X + 5} ${z - 3}Q${X + 3} ${z + 2} ${X} ${z + 3}Q${X - 3} ${z + 2} ${X - 5} ${z - 3}Z`, o.n || '#5a2f28', 1.6);
    const k = z + 7;
    s += m === 'oh' ? e(X, k + 2, 4, 5, '#7a2a24', 1.8) : m === 'laugh' ? p(`M${X - 9} ${k - 2}Q${X} ${k + 11} ${X + 9} ${k - 2}Z`, '#7a2a24', 1.8) + q(`M${X - 4} ${k + 4}q4 -3 8 0q-4 4 -8 0z`, '#e8877a') : m === 'sleep' ? l(`M${X - 3} ${k + 1}q3 3 6 0`, INK, 2.2)
      : l({ cross: `M${X - 8} ${k + 3}q8 -6 16 0`, sad: `M${X - 7} ${k + 3}q7 -6 14 0`, sly: `M${X - 8} ${k}q9 6 16 -3`, flat: `M${X - 6} ${k}h12` }[m] || `M${X} ${z + 3}v2q-2 5 -9 3M${X} ${z + 5}q2 5 9 3`, INK, 2.2);
    return s;
  }
  const blush = (y, c) => e(37, y, 5.5, 3.6, c || 'rgba(224,110,90,.42)', 0) + e(83, y, 5.5, 3.6, c || 'rgba(224,110,90,.42)', 0);
  const whisk = (y, c) => l(`M42 ${y}l-15 -3M42 ${y + 4}l-14 3M78 ${y}l15 -3M78 ${y + 4}l14 3`, c || 'rgba(58,36,23,.55)', 1.3);
  const head = (c, w, h) => { w = w || 29; h = h || 25; return p(`M60 ${58 - h}C${60 + w * .9} ${58 - h} ${60 + w * 1.15} ${58 + h * .5} ${60 + w * .72} ${58 + h * .86}Q60 ${58 + h * 1.25} ${60 - w * .72} ${58 + h * .86}C${60 - w * 1.15} ${58 + h * .5} ${60 - w * .9} ${58 - h} 60 ${58 - h}Z`, c); };
  const shade = 'rgba(90,45,20,.16)';
  const F = {
    /* a dormouse in a nightshirt, with the nightcap that never comes off */
    you: { c: '#8fb6cf', d: '#6c97b5', h: '#e2a862',
      b: () => p('M86 158C112 160 122 136 110 118C104 108 92 112 98 122C104 134 96 142 84 144Z', '#d39550') + l('M100 118q8 12 0 26M108 124q2 10 -4 20', '#b87a3a', 2) + feet('#e8b87c') + body('#8fb6cf', '#6c97b5') + l('M41 100Q36 130 38 162M52 94Q48 130 50 166M68 94Q72 130 70 166M79 100Q84 130 82 162', '#e9f3f6', 3.2) + p('M46 88Q60 100 74 88L70 98Q60 104 50 98Z', '#f4efe0', 2) + e(60, 112, 2.6, 2.6, '#f4efe0', 1.4) + e(60, 128, 2.6, 2.6, '#f4efe0', 1.4),
      hd: m => e(31, 38, 14, 15, '#e2a862') + e(31, 39, 8, 9, '#f0b9a0', 0) + e(89, 38, 14, 15, '#e2a862') + e(89, 39, 8, 9, '#f0b9a0', 0) + head('#e2a862', 30, 26) + q('M44 68q-8 12 16 18q24 -6 16 -18q-8 -8 -16 -3q-8 -5 -16 3z', '#f8e6c8') + blush(68) + whisk(70) + face(m, { y: 57, g: 14, n: '#c56a5c' })
        + p('M36 40C38 18 54 10 72 10C92 8 108 20 112 40C104 34 96 32 88 33L84 40Q60 28 36 40Z', '#4f7fa6') + l('M50 32Q54 18 66 11M70 31Q76 18 88 13', '#cfe2ec', 4) + p('M33 42Q60 26 87 42L85 34Q60 18 36 33Z', '#f4efe0', 2.2) + e(112, 44, 7, 7, '#f4efe0', 2.2) },
    /* a hedgehog in a flat cap: checked shirt and pockets full of finds */
    bramble: { c: '#c98a4a', d: '#a56a32', h: '#e6c196', sleeve: 1,
      b: () => p(spikes(60, 112, 44, 60, 100, 440, 17, .92), '#7a5233') + l('M22 96l-10 -5M18 116l-10 0M20 136l-9 5M98 96l10 -5M102 116l10 0M100 136l9 5', '#d9b98c', 2.4) + feet('#d9ae7e') + body('#c98a4a', '#a56a32') + l('M34 112H86M30 134H90M46 92V166M74 92V166', 'rgba(110,50,20,.5)', 4) + p('M40 128Q60 134 80 128L88 163Q60 174 32 163Z', '#5f7a4a') + l('M44 128L46 92M76 128L74 92', '#5f7a4a', 6) + p('M50 142h20v14q-10 5 -20 0z', '#4c6439', 2) + e(60, 142, 5, 5, '#e3b94c', 1.8),
      hd: m => p(spikes(60, 56, 32, 47, 135, 405, 15), '#7a5233') + l('M22 44l-7 -4M19 62l-8 1M98 44l7 -4M101 62l8 1M34 26l-5 -7M86 26l5 -7', '#d9b98c', 2.4) + e(33, 44, 7, 7, '#d9ae7e', 2) + e(87, 44, 7, 7, '#d9ae7e', 2) + head('#eccda4', 26, 23) + blush(68) + face(m, { y: 57, g: 12, n: '#2c1c18', m: '#f7e6cb', mw: 13, mh: 10 })
        + p('M30 38C30 18 46 10 62 10C82 10 94 20 92 36Q62 26 30 38Z', '#6f8a4c') + l('M46 14Q42 24 42 33M62 10V28M78 14Q82 24 81 31', '#4f6a34', 2) + p('M28 40Q54 24 84 34Q80 44 62 41Q42 40 28 40Z', '#5c7540') + e(62, 11, 3.5, 2.6, '#4f6a34', 1.8) },
    /* a squirrel with a long red scarf and the post */
    hazel: { c: '#d9743a', d: '#b5552a', h: '#e88a4c',
      b: () => p('M40 160C8 168 -8 128 8 98C14 84 6 74 -2 70C16 58 38 72 36 98C34 116 30 124 44 134Z', '#d9743a') + p('M34 152C14 154 4 126 16 102C20 92 18 84 14 78C26 80 30 92 28 104C22 124 26 134 38 140Z', '#f3b277', 0) + feet('#c9672f') + body('#d9743a', '#b5552a') + q('M44 100Q60 92 76 100Q82 140 72 160Q60 164 48 160Q38 140 44 100Z', '#fbe7c9') + l('M40 96L84 138', '#6b4526', 5) + p('M66 132h28v24h-28z', '#a87443') + p('M66 132h28v10q-14 8 -28 0z', '#8a5b32', 2) + e(80, 145, 2.4, 2.4, '#e3b94c', 1.4),
      hd: m => p('M34 42C26 24 28 8 34 -2C44 6 50 20 50 34Z', '#d9743a') + p('M86 42C94 24 92 8 86 -2C76 6 70 20 70 34Z', '#d9743a') + q('M36 34C33 22 34 14 36 8C41 14 44 24 44 32Z', '#f3b277') + q('M84 34C87 22 86 14 84 8C79 14 76 24 76 32Z', '#f3b277') + head('#e27f42', 29, 25) + q('M38 64q8 -8 22 0q14 -8 22 0q-2 18 -22 21q-20 -3 -22 -21z', '#fbe7c9') + whisk(70) + face(m, { y: 55, g: 14, n: '#5a2f28', w: 1 })
        + p('M34 80Q60 98 86 80L90 92Q60 110 30 92Z', '#c8362f') + p('M40 92l-16 26l12 4l14 -24z', '#c8362f') + p('M34 94l2 36l12 -2l-2 -34z', '#a82a26') + l('M26 114l11 4M37 124l10 -1', '#f6d8c8', 2.2) },
    /* a rabbit with a herb hat, counting */
    fern: { c: '#5f8f55', d: '#46713e', h: '#cfa67a',
      b: () => e(92, 150, 10, 10, '#f3e6cf') + feet('#cfa67a') + body('#b98e5c', '#97703f') + q('M48 96Q60 90 72 96L76 160Q60 166 44 160Z', '#f0e0bd') + l('M50 118h20M49 132h22M48 146h24', '#d9c08f', 2) + p('M36 90Q60 82 84 90Q94 104 94 118Q76 112 60 118Q44 112 26 118Q26 104 36 90Z', '#5f8f55') + l('M32 108q14 -5 28 2q14 -7 28 -2', '#46713e', 2.4) + e(60, 100, 5, 5, '#e3b94c', 1.8),
      hd: m => p('M36 44C16 52 8 74 14 92C26 94 38 76 44 54Z', '#cfa67a') + q('M33 52C22 60 17 74 19 86C27 82 34 68 38 56Z', '#eec3ae') + p('M70 32C68 8 74 -12 86 -18C96 -6 94 18 84 38Z', '#cfa67a') + q('M76 26C75 8 79 -4 85 -10C89 0 88 16 82 30Z', '#eec3ae') + head('#d6b087', 28, 25) + q('M42 70q6 -8 18 -4q12 -4 18 4q-4 14 -18 15q-14 -1 -18 -15z', '#f8ead2') + [[40, 50], [46, 42], [78, 46], [82, 54], [38, 62]].map(a => e(a[0], a[1], 1.7, 1.7, '#f3e2c2', 0)).join('') + whisk(71) + face(m, { y: 57, g: 14, n: '#b86a62' }) + (m === 'laugh' || m === 'oh' ? '' : p('M56 79h8v6h-8z', '#fffaf0', 1.4) + l('M60 79v6', INK, 1.2))
        + p('M18 38Q60 14 104 36Q84 46 60 42Q36 46 18 38Z', '#8a7a4c') + p('M36 34C36 14 48 8 60 8C74 8 84 14 84 32Q60 40 36 34Z', '#a3925e') + l('M37 31Q60 39 83 30', '#6e2f3c', 4) + p('M40 30C34 18 26 12 20 12C22 22 30 30 40 30Z', '#5f8f55', 2) + p('M44 28C42 14 36 4 30 2C28 14 34 24 44 28Z', '#79a868', 2) + e(48, 28, 3.4, 3.4, '#c8362f', 1.4) },
    /* a porcupine with spectacles, a pen behind the ear and the book of the valley */
    quill: { c: '#6d7f4a', d: '#52633a', h: '#8b7f78',
      b: () => p(spikes(60, 108, 46, 70, 120, 420, 21, .92), '#5b504c') + l('M14 78l-9 -8M8 100l-11 -3M8 124l-10 3M106 78l9 -8M112 100l11 -3M112 124l10 3', '#f3ead8', 3.2) + feet('#75695f') + body('#6d7f4a', '#52633a') + q('M50 90L60 112L70 90Z', '#f3ead8') + p('M60 112V166', '', 2) + e(53, 126, 2.4, 2.4, '#e3b94c', 1.3) + e(53, 140, 2.4, 2.4, '#e3b94c', 1.3) + p('M48 94l12 7l12 -7v13l-12 -6l-12 6z', '#a8553a', 2),
      hd: m => p(spikes(60, 52, 34, 62, 170, 370, 14), '#5b504c') + l([190, 212, 235, 258, 282, 305, 328, 350].map(a => { const t = a * Math.PI / 180; return `M${(60 + Math.cos(t) * 44).toFixed(1)} ${(52 + Math.sin(t) * 44).toFixed(1)}L${(60 + Math.cos(t) * 57).toFixed(1)} ${(52 + Math.sin(t) * 57).toFixed(1)}`; }).join(''), '#f3ead8', 3) + e(33, 50, 7, 7.5, '#8b7f78', 2) + e(87, 50, 7, 7.5, '#8b7f78', 2) + head('#998c84', 27, 24) + face(m, { y: 57, g: 13, n: '#2c1c18', m: '#cdc2b6', mw: 15, mh: 12, w: 1 }) + `<g fill="none" stroke="#d9b24f" stroke-width="2.6"><circle cx="47" cy="57" r="10.5"/><circle cx="73" cy="57" r="10.5"/><path d="M57.5 56q2.500 -2 5 0M36.500 55l-5 -3M83.500 55l5 -3"/></g>` + p('M84 48C92 30 106 20 116 20C114 36 104 48 90 52Z', '#f3ead8', 2) + l('M84 52Q98 40 110 26', '#8a6a4a', 1.8) },
    /* a hare: the Regent, in a green cloak with a thistle at the collar */
    thistle: { c: '#2f6b4a', d: '#1f4d34', h: '#c99c68',
      b: () => feet('#c08f5a') + p('M40 84C22 98 12 140 12 168Q60 184 108 168C108 140 98 98 80 84Z', '#2f6b4a') + q('M78 86C94 100 102 140 100 170Q105 169 107 167C106 140 98 100 80 85Z', '#1f4d34') + p('M52 92L44 172Q60 176 76 172L68 92Z', '#f3e6c8', 2) + l('M52 92L44 172M68 92L76 172M13 164Q28 170 44 171M76 171Q92 170 107 164', '#d9b24f', 3.6) + l('M54 118h12M53 134h14M51 150h18', '#c9a86a', 2),
      hd: m => p('M42 40C30 14 28 -10 36 -26C50 -14 56 12 54 36Z', '#c99c68') + p('M78 40C90 14 92 -10 84 -26C70 -14 64 12 66 36Z', '#c99c68') + q('M44 32C37 12 36 -4 38 -14C46 -4 50 14 49 30Z', '#efc3a4') + q('M76 32C83 12 84 -4 82 -14C74 -4 70 14 71 30Z', '#efc3a4') + p('M34 -20q2 -6 3 -6q12 8 13 20q-9 -3 -16 -14zM86 -20q-2 -6 -3 -6q-12 8 -13 20q9 -3 16 -14z', '#4a3021', 1.6) + head('#cfa470', 25, 27) + q('M45 72q4 -10 15 -7q11 -3 15 7q-2 14 -15 16q-13 -2 -15 -16z', '#f6e6ca') + face(m, { y: 54, g: 12.5, n: '#7a3f35', my: 2 }) + whisk(71)
        + p('M34 96C28 82 32 76 38 74Q46 86 60 90Q74 86 82 74C88 76 92 82 86 96Q72 90 60 100Q48 90 34 96Z', '#3d7f5a') + l('M38 75Q46 87 60 91Q74 87 82 75', '#d9b24f', 3) + p('M52 98q8 -5 16 0q0 11 -8 13q-8 -2 -8 -13z', '#5f8f55', 2) + p('M51 98l-1 -9l5 4l5 -7l5 7l5 -4l-1 9q-9 -4 -18 0z', '#a25cab', 2) },
    /* a badger with a beard to his belt and snow on his cloak */
    grim: { c: '#4d7480', d: '#35565f', h: '#5a5550',
      b: () => feet('#4a4440') + p('M40 82C20 96 12 136 14 166Q60 184 106 166C108 136 100 96 80 82Z', '#4d7480') + q('M78 84C94 98 100 136 97 169Q103 168 105 166C106 136 99 98 80 83Z', '#35565f') + l('M58 100L54 176', '#35565f', 3) + p('M14 160Q24 172 38 168Q48 178 60 172Q72 178 84 168Q98 172 106 160Q109 170 106 176Q60 190 14 176Q11 170 14 160Z', '#f4f8f8', 2) + l('M26 124l5 5m0 -5l-5 5M90 116l5 5m0 -5l-5 5M34 146l4 4m0 -4l-4 4M84 146l4 4m0 -4l-4 4', '#dcebee', 2),
      hd: m => p('M26 74C18 82 18 98 30 104Q60 118 90 104C102 98 102 82 94 74Q60 92 26 74Z', '#4d7480') + p('M24 80Q60 100 96 80Q100 88 94 94Q60 112 26 94Q20 88 24 80Z', '#f4f8f8', 2) + e(35, 32, 9.5, 9.5, '#3b3532') + e(85, 32, 9.5, 9.5, '#3b3532') + e(35, 30, 5, 4.5, '#f4efe4', 0) + e(85, 30, 5, 4.5, '#f4efe4', 0) + head('#f6f0e4', 28, 29)
        + p('M41 34C46 31 51 34 53 44C55 56 54 66 50 75C44 78 38 74 35 68C33 54 35 42 41 34ZM79 34C74 31 69 34 67 44C65 56 66 66 70 75C76 78 82 74 85 68C87 54 85 42 79 34Z', '#3b3532', 0)
        + p('M33 70C28 98 42 122 52 134Q56 142 60 148Q64 142 68 134C78 122 92 98 87 70Q78 84 68 79Q60 75 52 79Q42 84 33 70Z', '#f8f5ec') + l('M46 92q2 20 9 34M74 92q-2 20 -9 34M60 96v38', '#cfc8b8', 2) + face(m, { y: 54, g: 15, n: "#231815", my: 3, w: 1, b: "#a59d8f", s: "#f4efe4" }) }
  };
  /* one arm hanging from its shoulder at (12, 8), paw at (12, 50); box 24 x 60 */
  function arm(who) { const f = F[who]; return p('M4 8Q12 -1 20 8L20.500 38Q12 44 3.500 38Z', f.c) + q('M14.500 4Q18.500 6 19 10L19.500 37Q16 40 13.500 40Z', f.d) + e(12, 45, 7, 7, f.h, 2.3); }
  const at = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r}) translate(-12 -8)">${s}</g>`;
  function svg(who, mood, o) { o = o || {}; const f = F[who]; if (!f) return ''; return (o.noArms ? '' : at(37, 102, 16, arm(who)) ) + f.b() + (o.noArms ? '' : at(35, 102, 20, arm(who)) + at(85, 102, -20, arm(who))) + f.hd(mood || '', o); }
  /* things people hold, 60 x 60, held at the bottom middle */
  const T = {
    knob: p('M24 36h12v16h-12z', '#8a6a3a') + e(30, 24, 17, 17, '#e3b94c') + q('M30 8a16 16 0 0 1 0 32q9 -16 0 -32z', '#3b3532') + e(24, 18, 4, 3, '#fff3c4', 0),
    pot: p('M14 24h32l-4 30h-24z', '#c4683f') + p('M10 16h40v10h-40z', '#d67d50') + p('M20 17q-10 -4 -8 -12q6 0 9 5q1 -9 9 -9q7 1 7 9q4 -5 10 -4q1 8 -9 11z', '#5f9a4c', 2),
    letter: p('M6 14h48v34H6z', '#fbf1d8') + l('M7 15L30 34L53 15', INK, 2.2) + e(30, 34, 5.500, 5.500, '#c8362f', 1.8),
    book: p('M4 14Q18 6 30 14Q42 6 56 14V50Q42 42 30 50Q18 42 4 50Z', '#a8553a') + p('M8 14Q19 8 30 15V46Q19 40 8 45ZM52 14Q41 8 30 15V46Q41 40 52 45Z', '#fbf1d8', 2) + l('M13 20q6 -2 12 1M13 27q6 -2 12 1M13 34q6 -2 12 1M35 21q6 -3 12 -1M35 28q6 -3 12 -1', '#8a7a5a', 1.8) + e(42, 37, 5, 4, '#7d2140', 0),
    key: e(30, 14, 11, 11, '#e3b94c') + e(30, 14, 5, 5, '#fff3d4', 2) + p('M27 24h6v30h-6zM33 40h9v5h-9zM33 48h7v5h-7z', '#e3b94c', 2),
    axe: p('M27 6h6v52h-6z', '#a87443') + p('M33 8Q50 4 54 22Q46 26 33 22Z', '#c4ccd0') + q('M46 8Q54 12 53 21l-4 1Q50 14 46 8z', '#eef3f4'),
    order: p('M10 6h40v44H10z', '#fbf1d8') + l('M17 16h26M17 24h26M17 32h16', '#7a5a3a', 2.4) + e(40, 40, 7, 7, '#2f6b4a', 1.8) + p('M6 2h48v7H6zM6 47h48v7H6z', '#e8d3a4', 2),
    poker: p('M27.500 6h5v50h-5z', '#5a5550') + l('M30 8q-12 2 -10 12', '#3b3532', 5) + e(30, 55, 5, 4, '#e3b94c', 1.8) + q('M18 18q-6 8 2 12q6 -5 -2 -12z', '#f08a2c')
  };
  const uri = (b, s) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b}">${s}</svg>`), memo = {};
  return { svg, arm, thing: n => T[n] || '', INK, ids: Object.keys(F), things: Object.keys(T), BOX: [-12, -30, 144, 214],
    pic: (who, mood) => memo[who + mood] || (memo[who + mood] = uri('-12 -30 144 214', svg(who, mood || ''))) };   // a cut-out for the map: room for ears and tails
})();
