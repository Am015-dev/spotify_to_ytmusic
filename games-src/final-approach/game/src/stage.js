// ===================== the journey's scenes: figures, things and backdrops for the shared stage (shell/gx-story.js); words: journey-story.json =====================
window.FA_STAGE = (function () {
  const F = window.FAS, M = window.FA_PLACE.MARK, { p, l, e, r, at, INK } = F, MOODS = ['oh', 'sad', 'cross', 'sly', 'flat'];
  const figures = {}, things = {};
  Object.keys(F.WHO).forEach(w => { figures[w] = { box: [120, 184], moods: MOODS, svg: m => F.person(w, m), arms: { box: [40, 60], pivot: [20, 12], hand: [20, 50], at: [[38, 92], [82, 92]], svg: F.arm(w) } }; });
  figures.tape = { box: [120, 184], svg: F.radio(), glides: true };
  Object.keys(F.THING).forEach(t => { things[t] = { box: [100, 100], svg: `<g transform="${t === 'broom' ? 'translate(16 32) scale(.68)' : 'translate(6 6) scale(.88)'}">${F.THING[t]()}</g>` }; });
  // a backdrop is 100 high and as wide as the stage, so nothing is cut off on a phone
  const wide = () => Math.max(62, Math.min(260, 100 * innerWidth / Math.max(260, innerHeight - 228)));
  const sky = (W, a, b, id) => `<defs><linearGradient id="fs${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".8" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="100" fill="url(#fs${id})"/>`;
  const stars = W => { let s = '', q = 7; for (let i = 0; i < W / 5; i++) { q = q * 16807 % 2147483647; const x = q % 1000 / 1000 * W; q = q * 16807 % 2147483647; s += e(x, q % 1000 / 1000 * 46, .45, .45, '#fff4cf'); } return s; };
  const hills = (W, y, c, k) => p(`M-2 ${y + 3}Q${W * (.18 + k)} ${y - 9} ${W * .42} ${y}T${W * .8} ${y - 2}T${W + 2} ${y}V101H-2Z`, c, .7);
  // the apron: concrete, a yellow line, lamps along the edge
  const apron = (W, c, lamp) => { let s = p(`M-2 75H${W + 2}V101H-2Z`, c || '#8b939c', .9) + l(`M-2 88Q${W * .5} 84 ${W + 2} 90`, '#f2c14b', 1.1); for (let x = 6; x < W; x += 15) s += e(x, 76.4, 1.1, .8, lamp || '#ffe08a', .5); return s; };
  const OUT = { // sky top, sky low, far hills, near ground, landmark, its size, things in the air
    river: ['#9fb7dc', '#ffd9c4', '#a9bfc4', '#dfe8ec', 'river', .5, 'dawn'], city: ['#22315a', '#5a5f93', '#2f3d63', '#6f7887', 'city', .52, 'stars'], volcano: ['#8c82b8', '#ffc59a', '#a58aa0', '#8b939c', 'volcano', .5, 'sun'], lake: ['#1f2f55', '#4f6c95', '#2d4766', '#6f7887', 'lake', .52, 'stars'],
    hub: ['#27325c', '#7b6d9e', '#3a4570', '#717a89', 'hub', .54, 'stars'], spires: ['#8d86ba', '#ffcf9f', '#a98f8a', '#8b939c', 'spires', .5, 'sun'], fog: ['#a9b7bd', '#d9e1e2', '#b9c5c8', '#9aa3a9', 'fog', .5, 'fog'], bowl: ['#8fc3d9', '#dcefef', '#a89a86', '#a39c8d', 'bowl', .62, 'cloud'],
    beach: ['#6d7fa8', '#f0b99a', '#5f9db0', '#e2cb98', 'beach', .56, 'rain'], snow: ['#33466f', '#8fa9c6', '#b9cbdb', '#e6eef4', 'snow', .55, 'snow'], storm: ['#2b3050', '#5f6388', '#3a4163', '#666e80', 'storm', .5, 'rain'], peak: ['#7fb2d2', '#e3eff3', '#a9bccb', '#dbe5ec', 'top', .33, 'cloud'],
    kites: ['#8fcbe0', '#e9f3e4', '#a4c38a', '#8b939c', 'kites', .56, 'cloud']
  };
  function outside(n) {
    const o = OUT[n], W = wide(), a = o[6]; let s = sky(W, o[0], o[1], n);
    if (a === 'stars') s += stars(W) + e(W * .2, 17, 5, 5, '#fff0c4', .7); if (a === 'sun' || a === 'dawn') s += e(W * .24, 48, 8, 8, '#ffe9b0', .7);
    if (a !== 'stars') s += at(W * .16, 24, .22, F.cloud(a === 'rain' ? '#7c86a3' : '#fff', .95)) + at(W * .8, 16, .28, F.cloud(a === 'rain' ? '#6b7390' : '#fff', .95));
    s += hills(W, 62, o[2], .05) + at(W * .5, 75.5, o[5], M[o[4]]()) + apron(W, o[3], a === 'stars' || a === 'rain' ? '#ffd873' : '#fff3c4');
    if (a === 'rain') { let d = ''; for (let i = 0; i < W / 3; i++) d += `M${(i * 37) % W} ${(i * 23) % 70}l-1.4 4.6`; s += l(d, 'rgba(240,248,255,.5)', .5); }
    if (a === 'snow') for (let i = 0; i < W / 3; i++) s += e((i * 41) % W, (i * 29) % 96, .7, .7, '#fff');
    if (a === 'fog') s += at(W * .3, 70, .5, F.cloud('#e6ecec', .9)) + at(W * .74, 66, .56, F.cloud('#eef2f2', .88));
    return s;
  }
  const pane = (x, y, w, h, c) => r(x, y, w, h, '#7d5a43', 1, .9) + r(x + 1.6, y + 1.6, w - 3.2, h - 3.2, c, 0, .7) + l(`M${x + w / 2} ${y + 1.6}V${y + h - 1.6}`, '#7d5a43', 1.4);
  function office(dark) { // the Chief's office: the route on the wall, a window to the tower, the desk with two mugs
    const W = wide(), m = W * .5, dx = W > 95 ? m - W * .13 : m; let s = `<rect width="${W}" height="100" fill="${dark ? '#3d5573' : '#d5e2d8'}"/>` + p(`M-2 72H${W + 2}V101H-2Z`, dark ? '#4b3b38' : '#b07f57', .9) + `<rect y="69" width="${W}" height="3.4" fill="${dark ? '#2f435e' : '#8fa9a4'}"/>`;
    s += r(m - 21, 9, 42, 30, dark ? '#c4b58f' : '#f6ead0', 1, .9) + p(`M${m - 16} 32Q${m - 14} 18 ${m - 7} 21T${m + 2} 30T${m + 9} 17T${m + 16} 14`, 'none', 0, ' stroke="#d8563f" stroke-width="1.1" stroke-dasharray="2.2 1.6"') + [[-16, 32], [-7, 21], [2, 30], [9, 17], [16, 14]].map(q => e(m + q[0], q[1], 1.5, 1.5, '#f2c14b', .6)).join('');
    const sideW = Math.min(30, W * .2); if (W > 95) s += pane(m - W * .33 - sideW / 2, 12, sideW, 30, dark ? '#16233f' : '#a9d3de') + at(m - W * .33 + 5, 40, .28, F.tower('#f1ece0', 0, dark)) + (dark ? e(m - W * .33 - 6, 20, 2.6, 2.6, '#fff0c4', .5) : at(m - W * .33 - 5, 22, .09, F.cloud())) + r(m + W * .33 - 12, 20, 24, 3, '#7d5a43', 0, .8) + ['#d8563f', '#2f5fae', '#f2c14b', '#2f8f86', '#6b3f8c'].map((c, i) => r(m + W * .33 - 10 + i * 4, 9 + i % 2 * 2, 3.4, 11 - i % 2 * 2, c, .4, .7)).join('');
    s += p(`M${dx - 24} 62H${dx + 24}V66H${dx - 24}Z`, dark ? '#6a4a3a' : '#8d6147', .9) + r(dx - 21, 66, 13, 14, dark ? '#5d4134' : '#7d5540', 0, .8) + r(dx + 8, 66, 13, 14, dark ? '#5d4134' : '#7d5540', 0, .8) + at(dx - 13, 54, .09, F.THING.mug()) + at(dx - 3, 54, .09, `<g opacity=".75">${F.THING.mug().replace(/#e07a1f/g, '#9fb0bd')}</g>`);
    if (dark) s += p(`M${dx + 13} 62V54`, 'none', 1.2) + p(`M${dx + 8} 55L${dx + 11} 48H${dx + 15}L${dx + 18} 55Z`, '#f2c14b', .8) + p(`M${dx + 8} 55L${dx - 4} 62H${dx + 30}L${dx + 18} 55Z`, 'rgba(255,226,130,.35)', 0);
    return s;
  }
  function hangar() { const W = wide(), m = W * .5; let s = `<rect width="${W}" height="100" fill="#73848f"/>`; for (let x = -4; x < W; x += 7) s += `<rect x="${x}" width=".7" height="76" fill="#5f707c"/>`; s += p(`M${m - W * .36} 76V34Q${m} -4 ${m + W * .36} 34V76Z`, '#a9d3de', 1.2) + `<g>${at(m - W * .2, 40, .2, F.cloud())}${at(m, 73, Math.min(1.05, W / 110), F.jet('#2f6fd0'))}</g>`; for (let i = 0; i < 5; i++) s += e(W * (.1 + i * .2), 7, 2.6, 1.6, '#ffe39a', .7); return s + p(`M-2 75H${W + 2}V101H-2Z`, '#9a9f9f', .9) + l(`M-2 88H${W + 2}`, '#f2c14b', 1.1, ' stroke-dasharray="6 3"'); }
  function cloudspire() { const W = wide(), m = W * .5; let s = sky(W, '#1c2b50', '#6d7fae', 'top') + stars(W) + e(W * .74, 18, 6, 6, '#fff0c4', .7) + at(W * .2, 74, .36, F.peak(120, '#6d82a0')) + at(W * .52, 76, .3, F.peak(130, '#7c90ac')) + at(W * .84, 74, .38, F.peak(120, '#6d82a0')); for (let x = W * .2; x < W; x += W * .2) s += r(x - .9, 0, 1.8, 66, '#33496b', 0, .7); return s + r(-2, 62, W + 4, 12, '#4a6280', 0, .9) + [.1, .3, .5, .7, .9].map((q, i) => e(W * q, 68, 2.6, 2.6, ['#ffd873', '#8fd0c4', '#ff9a7a'][i % 3], .7) + r(W * q + 5, 66, 6, 4, '#dff0f5', .6, .6)).join('') + p(`M-2 74H${W + 2}V101H-2Z`, '#8a6a52', .9) + e(m, 90, W * .38, 6, '#b9481a', .8) + e(m, 90, W * .33, 4.6, '#d86f3a', .5); }
  const backdrops = n => ({ box: [wide(), 100], svg: n === 'office' ? office(0) : n === 'night' ? office(1) : n === 'hangar' ? hangar() : n === 'tower' ? cloudspire() : outside(n) });
  const colours = { tape: '#8a5230', her: '#22355a' }; Object.keys(F.WHO).forEach(w => { colours[w] = w === 'finn' ? '#a8412f' : w === 'sol' ? '#23766f' : F.WHO[w][4]; });
  // the frame of the stage: a plain metal rim with rivets, like a cabin window
  const frame = () => { const w = wide(); let s = `<path fill-rule="evenodd" d="M0 0H${w}V100H0ZM2 5Q2 2 5 2H${w - 5}Q${w - 2} 2 ${w - 2} 5V95Q${w - 2} 98 ${w - 5} 98H5Q2 98 2 95Z" fill="#2f4562"/>`; for (let x = 8; x < w - 4; x += 10) s += e(x, 1, .4, .4, '#8fa3bb') + e(x, 99, .4, .4, '#8fa3bb'); return { box: [w, 100], svg: s }; };
  const cast = s => 'ines@16 ravi@39 ' + s.foe + '@82';
  return { cast, figures, things, backdrops, colours, get frame() { return frame(); } };
})();
