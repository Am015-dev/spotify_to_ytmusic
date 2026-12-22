// Twin Thrones add-on boxes: their pictures, drawn as cut stone and paint like the other pictures of the game. TT_BOXART.url(stem) is the fallback of TTA.url. (FLAG: none)
var TT_BOXART = (function () {
  var FC = { learn: ['#2f7d4a', '#7fce95'], trade: ['#b98416', '#ffd968'], civic: ['#2360b0', '#8cc0f5'], works: ['#6b7480', '#c9d0d8'], war: ['#b0322a', '#f29b86'], door: ['#3c3a6e', '#a7a2e8'] };
  function P(p, f) { return '<path d="M' + p + 'z" fill="' + f + '"/>'; }
  function L(d, c, w) { return '<path d="M' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function O(x, y, r, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"/>'; }
  function coin(x, y, r) { return O(x, y + 2, r, '#a87412') + O(x, y, r, '#f2b52c') + O(x, y, r * .62, '#ffdc6e'); }
  function column(x, y, h, w) { w = w || 14; return P((x - w * .75) + ' ' + y + 'h' + w * 1.5 + 'v5h-' + w * 1.5, '#fff3dc') + P((x - w / 2) + ' ' + (y + 5) + 'h' + w * .55 + 'v' + h + 'h-' + w * .55, '#efe4cc') + P((x + w * .05) + ' ' + (y + 5) + 'h' + w * .45 + 'v' + h + 'h-' + w * .45, '#c6b795') + P((x - w * .75) + ' ' + (y + 5 + h) + 'h' + w * 1.5 + 'v5h-' + w * 1.5, '#b8a884'); }
  function hammer(x, y) { return P((x - 3) + ' ' + y + 'h6v34h-6', '#8a5a2b') + P((x - 15) + ' ' + (y - 6) + 'h30v13h-30', '#8f979f') + P(x + ' ' + (y - 6) + 'h15v13h-15', '#6d757d'); }
  // each thing in a box of 100 x 100
  var T = {
    archivist: P('28 24h44v52h-44', '#fff3dc') + P('50 24h22v52h-22', '#e5d5b2') + P('22 18h56v10h-56', '#c79a4e') + P('22 72h56v10h-56', '#a87c34') + L('36 40h28M36 50h28M36 60h18', '#7a5a2c', 3.5),
    star: P('58 16C34 20 26 44 36 62s32 22 44 8C56 72 46 40 58 16', '#fff3dc') + P('72 24l4 11 11 1-9 7 3 11-9-6-9 6 3-11-9-7 11-1', '#ffd968'),
    copyist: P('22 30h34v44h-34', '#c6b795') + P('44 22h34v44h-34', '#fff3dc') + P('61 22h17v44h-17', '#e5d5b2') + O(61, 42, 9, '#2f7d4a') + O(61, 42, 4, '#fff3dc') + O(35, 58, 7, '#2f7d4a'),
    hoard: P('20 44h60v32h-60', '#9a5b26') + P('50 44h30v32h-30', '#7a4318') + P('20 44l8-18h44l8 18', '#b87436') + P('50 26h22l8 18h-30', '#9a5b26') + P('44 42h12v14h-12', '#f2c230') + coin(34, 34, 6) + coin(64, 32, 6),
    taker: P('24 48h34v30h-34', '#9a5b26') + P('42 48h16v30h-16', '#7a4318') + L('24 48l34 30M58 48l-34 30', '#d79a5c', 3) + P('48 18h16v12h14l-22 18-22-18h14', '#fff3dc') + P('56 18h8v12h14l-22 18', '#e5d5b2'),
    gold: coin(36, 70, 13) + coin(64, 70, 13) + coin(50, 66, 13) + coin(42, 50, 13) + coin(60, 48, 13) + coin(51, 32, 13),
    fair: O(50, 54, 25, '#d8352c') + P('50 29a25 25 0 0 1 0 50c10-14 10-36 0-50', '#a82018') + P('48 32c-2-8 2-14 8-18l3 4c-5 3-6 8-6 14', '#7a4318') + P('58 24c8-8 18-6 20-4-4 8-12 10-20 4', '#4f9a4a') + O(40, 46, 6, '#f7837a'),
    finder: P('36 34h28l6 38h-40', '#ffd968') + P('50 34h14l6 38h-20', '#f2a92c') + P('32 28h36v7h-36', '#6d757d') + P('28 72h44v8h-44', '#6d757d') + L('40 27c0-14 20-14 20 0', '#6d757d', 4) + P('50 42c8 9 8 20 0 24-8-4-8-15 0-24', '#fff6dc'),
    sweeper: P('58 10L26 54h20L38 92l36-48H52l14-34', '#ffd968') + P('66 10L52 44h22L38 92l12-42h-4', '#f2a92c'),
    unmaker: column(50, 48, 26, 18) + P('30 40l26-18 12 16-26 16', '#efe4cc') + P('44 30l12-8 12 16-13 8', '#c6b795') + L('20 24l8 8M80 20l-6 8M82 44l-9 0', '#ffd968', 4),
    mender: column(36, 30, 40, 18) + '<g transform="rotate(28 66 46)">' + hammer(66, 34) + '</g>',
    claimant: P('30 20h5v64h-5', '#7a4318') + P('35 22h40l-10 13 10 13h-40', '#ffd968') + P('55 22h20l-10 13 10 13h-20', '#f2a92c') + O(47, 35, 6, '#b0322a') + P('20 80h26v6h-26', '#8f979f'),
    spear: P('47 26h6v62h-6', '#8a5a2b') + P('50 6l11 22-11 8-11-8', '#dfe4e8') + P('50 6l11 22-11 8', '#a5adb5') + P('28 44l22-7 22 7c0 20-8 30-22 37-14-7-22-17-22-37', '#c0322a') + P('50 37l22 7c0 20-8 30-22 37', '#8f211b') + O(50, 56, 6, '#ffd968'),
    sentinel: P('24 84V42l26-22 26 22v42', '#c9372c') + P('50 20l26 22v42h-26', '#96241c') + O(50, 56, 17, '#ffd968') + O(50, 56, 12, '#b0322a') + O(50, 56, 5, '#fff3dc') + P('18 82h64v8h-64', '#6e1a14'),
    sapper: '<g transform="rotate(38 50 50)">' + P('47 24h6v64h-6', '#8a5a2b') + P('22 30c16-16 40-16 56 0l-6 4c-14-9-30-9-44 0', '#a5adb5') + '</g>' + P('18 74l16-8 14 10-8 12h-18', '#8f979f') + P('60 78l14-8 12 10-6 10h-16', '#6d757d'),
    door: P('20 90V44c0-40 60-40 60 0v46', '#8f979f') + P('50 14c18 0 30 12 30 30v46h-10V46c0-14-8-22-20-22', '#6d757d') + P('30 90V46c0-28 40-28 40 0v44', '#fff6dc') + P('40 90V50c0-16 20-16 20 0v40', '#ffd968') + P('16 88h68v7h-68', '#565d65'),
    temple: function (c) { return P('14 86h72v8h-72', '#b8a884') + P('20 78h60v8h-60', '#e5d5b2') + column(30, 46, 26, 9) + column(44, 46, 26, 9) + column(57, 46, 26, 9) + column(70, 46, 26, 9) + P('16 46L50 20l34 26', c[1]) + P('50 20l34 26H50', c[0]) + O(50, 37, 4.5, '#fff6dc'); },
    hill: P('8 92l14-26 28-10 30 8 14 28', '#8fae2f') + P('50 56l30 8 14 28H50', '#6f8c1f') + column(38, 34, 20, 8) + column(50, 34, 20, 8) + column(62, 34, 20, 8) + P('26 34l24-16 24 16', '#f29b4a') + P('50 18l24 16H50', '#c86f22') + P('80 92l6-20 6 20', '#2f7d4a') + P('10 90l5-16 5 16', '#2f7d4a'),
    stage: P('8 88C8 40 92 40 92 88h-14c0-30-56-30-56 0', '#e5d5b2') + P('50 52c24 0 42 10 42 36h-14c0-16-12-24-28-24', '#c6b795') + P('28 88c0-20 44-20 44 0', '#b87436') + column(38, 28, 22, 7) + column(50, 28, 22, 7) + column(62, 28, 22, 7) + P('28 22h44v7h-44', '#fff3dc'),
    rite: O(50, 60, 24, '#8f979f') + P('50 36a24 24 0 0 1 0 48', '#6d757d') + P('50 20c12 14 12 26 0 34-12-8-12-20 0-34', '#f2a92c') + P('50 30c6 8 6 15 0 20-6-5-6-12 0-20', '#fff6dc'),
    siege: P('16 70h64v8h-64', '#7a4318') + O(30, 82, 9, '#5a3010') + O(66, 82, 9, '#5a3010') + P('34 70l12-38 7 2-10 36', '#9a5b26') + L('36 66l38-42', '#b87436', 6) + O(76, 22, 9, '#6d757d'),
    shortcut: P('10 80l24-6 16-20 18-4 20-24 4 5-19 27-18 5-15 20-28 7', '#d79a5c') + P('62 14h26v26l-9-8-12 12-8-8 12-12', '#4f9a4a')
  };
  function svg(w, h, b) { return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w * 2 + '" height="' + h * 2 + '" viewBox="0 0 ' + w + ' ' + h + '">' + b + '</svg>'); }
  function hexes(c) { var h = ''; for (var y = 0; y < 5; y++) for (var x = 0; x < 6; x++) h += '<path d="M' + (x * 26 + (y % 2) * 13) + ' ' + (y * 23) + 'l13 7.500v15l-13 7.500-13-7.500v-15z" fill="none" stroke="' + c + '" stroke-width="1" opacity=".35"/>'; return h; }
  function tile(c, body) { return svg(100, 100, '<rect width="100" height="100" fill="' + c[0] + '"/>' + hexes(c[1]) + O(50, 52, 42, c[1] + '66') + body); }
  function wide(body) { return svg(140, 100, '<rect width="140" height="100" fill="#6b5a30"/>' + hexes('#c9a94a') + '<ellipse cx="70" cy="86" rx="48" ry="9" fill="#0005"/><g transform="translate(20 0)">' + body + '</g><rect x="1.500" y="1.500" width="137" height="97" fill="none" stroke="#c9962e" stroke-width="3"/>'); }
  function disc(body) { return svg(100, 100, O(50, 50, 49, '#2b1d0e') + O(50, 50, 47, '#d9a52e') + O(50, 50, 40, '#f9ecc4') + '<g transform="translate(17 17) scale(.66)">' + body + '</g>'); }
  // the sign of a god family: a seven-sided medal with its thing on it
  var SIGN = { learn: 'archivist', trade: 'gold', civic: 'fair', works: 'mender', war: 'spear' };
  function medal(c, body) { return svg(100, 100, '<path d="M50 3l37 18 9 40-25 33H29L4 61l9-40z" fill="' + c[0] + '" stroke="#fff3d2" stroke-width="5" stroke-linejoin="round"/>' + O(50, 52, 30, c[1] + '88') + '<g transform="translate(20 20) scale(.6)">' + body + '</g>'); }
  var CACHE = {};
  function make(s) {
    var k = s.slice(2), g = window.TT && TT.BYID[s], f;
    if (s === 'd-door') return tile(FC.door, T.door);
    if (s.slice(0, 2) === 'd-') return g && tile(FC[g.fam], T[k]);
    if (s.slice(0, 2) === 's-') return tile(FC[k], T.temple(FC[k]));
    if (s.slice(0, 5) === 'mark-') { f = s.slice(5); return medal(FC[f], T[SIGN[f]]); }
    if (s.slice(0, 5) === 'gift-') return medal(['#1f6f8f', '#8fd6ee'], T.gold);
    if (s === 'w-refuge') return wide(T.hill); if (s === 'w-playhouse') return wide(T.stage);
    if (s === 't-rite' || s === 't-siege' || s === 't-shortcut') return disc(T[k]);
    return null;
  }
  return { url: function (s) { if (!(s in CACHE)) CACHE[s] = make(s); return CACHE[s]; }, FC: FC };
})();
