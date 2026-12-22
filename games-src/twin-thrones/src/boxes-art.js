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
    crown: P('16 70L12 32l20 16 18-28 18 28 20-16-4 38', '#f2c230') + P('50 20l18 28 20-16-4 38H50', '#c9962e') + P('16 74h68v12H16', '#a87412') + O(12, 30, 5, '#ffdc6e') + O(50, 18, 6, '#ffdc6e') + O(88, 30, 5, '#ffdc6e') + O(50, 60, 6, '#b0322a'),
    echo: O(30, 52, 13, '#463a66') + O(30, 52, 8, '#fff3dc') + L('50 34c10 10 10 26 0 36M62 24c17 16 17 40 0 56M74 14c25 22 25 54 0 76', '#ffd968', 5),
    expo: P('10 88V56l20-14v14l20-14v14l20-14v14l20-14v46', '#efe4cc') + P('50 56l20-14v14l20-14v46H50', '#c6b795') + P('10 88h80v6H10', '#a87c34') + L('24 40V16M50 40V10M76 40V16', '#7a4318', 3) + P('24 16h16l-5 6 5 6H24', '#2f74c0') + P('50 10h16l-5 6 5 6H50', '#c9372c') + P('76 16h14l-5 6 5 6H76', '#2f7d4a') + P('42 70h16v18H42', '#7a4318'),
    torch: P('30 92V74h40v18', '#c6b795') + P('50 74h20v18H50', '#a08f6c') + P('38 74l4-34h16l4 34', '#4f9a80') + P('50 40h8l4 34H50', '#357560') + P('58 44l14-22 6 4-14 24', '#4f9a80') + O(50, 32, 9, '#5fae92') + P('40 26l4-8 6 6 6-6 4 8', '#ffd968') + P('68 22l10-2 2 7-11 0', '#b98416') + P('74 4c8 8 6 16-1 18-6-3-6-10 1-18', '#f2a92c') + P('74 10c4 5 3 9 0 11-3-2-3-6 0-11', '#fff6dc'),
    tombb: P('50 14l40 74H10', '#f0d9a0') + P('50 14l40 74H50', '#c79a4e') + P('50 14l8 15H42', '#ffd23f') + P('24 88l8-14h10l-6 14', '#8a5a2b') + L('26 60h20M20 72h28M34 46h12', '#b08a4a', 2) + O(82, 22, 8, '#fff3dc'),
    archb: P('24 90V40h52v50', '#d9c7a0') + P('50 40h26v50H50', '#b39d74') + P('18 40l32-24 32 24', '#2f7d4a') + P('50 16l32 24H50', '#1e5a34') + P('30 50h8v34h-8M46 50h8v34h-8M62 50h8v34h-8', '#7a4318') + L('30 60h8M30 72h8M46 60h8M46 72h8M62 60h8M62 72h8', '#fff3dc', 3) + P('16 88h68v6H16', '#8f979f'),
    // the Assembly
    speech: P('26 88V52h48v36', '#e5d5b2') + P('50 52h24v36H50', '#c6b795') + P('20 44h60v10h-60', '#fff3dc') + P('20 88h60v6h-60', '#a87c34') + O(50, 24, 11, '#e9b48c') + P('32 44c0-14 36-14 36 0', '#7b4aa8') + P('50 34c10 0 18 3 18 10H50', '#59317f') + L('74 16l8-6M78 24h10M74 32l8 5', '#ffd968', 4),
    hood: P('18 92c0-26 12-34 32-34s32 8 32 34', '#2c2440') + P('50 58c20 0 32 8 32 34H50', '#1b1530') + P('26 60C22 24 36 12 50 12s28 12 24 48c-14 8-34 8-48 0', '#463a66') + P('50 12c14 0 28 12 24 48-7 4-15 6-24 6', '#322850') + P('36 34c0-14 28-14 28 0v14c-6 8-22 8-28 0', '#120d20') + O(44, 40, 3, '#ffd968') + O(56, 40, 3, '#ffd968'),
    deed: P('24 16h40l12 12v56H24', '#fff3dc') + P('64 16l12 12H64', '#c6b795') + L('34 40h32M34 50h32M34 60h18', '#7a5a2c', 3.5) + O(62, 70, 9, '#b0322a') + O(62, 70, 4, '#f29b86'),
    fist: coin(38, 66, 12) + coin(62, 70, 12) + P('26 30l12-10h26l12 12v18l-14 12H40L26 52', '#e9b48c') + P('50 20h14l12 12v18l-14 12H50', '#cf9468') + L('38 26v18M50 24v20M62 26v18', '#a96a45', 3),
    seal: P('18 40L50 18l32 22', '#8cc0f5') + P('50 18l32 22H50', '#2360b0') + column(32, 40, 32, 9) + column(50, 40, 32, 9) + column(68, 40, 32, 9) + P('16 84h68v8H16', '#b8a884') + L('20 22l60 66M80 22L20 88', '#c0322a', 8),
    stall: P('18 40h64v8H18', '#7a4318') + P('16 22h68l6 18H10', '#ffd968') + P('30 22h12l-2 18H26M58 22h12l4 18H60', '#b98416') + P('22 48h56v36H22', '#9a5b26') + P('50 48h28v36H50', '#7a4318') + L('26 52l48 28M74 52L26 80', '#e7dcc0', 6),
    hush: O(50, 50, 32, '#f2b52c') + O(50, 50, 24, '#ffdc6e') + P('36 48h28v24H36', '#6d757d') + P('50 48h14v24H50', '#565d65') + L('41 48v-8c0-12 18-12 18 0v8', '#8f979f', 5) + O(50, 59, 4, '#2b1d0e'),
    gate: P('16 90V34L50 12l34 22v56', '#8f979f') + P('50 12l34 22v56H50', '#6d757d') + P('58 90V54c0-12 20-12 20 0v36', '#2b1d0e') + P('58 90l-14-8V50l14 4', '#9a5b26') + O(48, 68, 2.5, '#ffd968'),
    crate: P('18 46l32-12 32 12-32 14', '#d79a5c') + P('18 46l32 14v32L18 78', '#9a5b26') + P('82 46L50 60v32l32-14', '#7a4318') + P('40 10h22v30l-11 8-11-8', '#fff3dc') + P('51 10h11v30l-11 8', '#e5d5b2'),
    chess: P('22 84h56v8H22', '#6d757d') + O(34, 48, 10, '#2f74c0') + P('24 82l6-26h8l6 26', '#2f74c0') + O(66, 48, 10, '#c9372c') + P('56 82l6-26h8l6 26', '#96241c') + L('40 24h22M56 16l8 8-8 8', '#ffd968', 5),
    eye: P('8 50c20-30 64-30 84 0-20 30-64 30-84 0', '#fff3dc') + O(50, 50, 17, '#2f7d4a') + O(50, 50, 8, '#12301c') + O(55, 45, 3, '#fff'),
    tumble: '<g transform="rotate(-18 36 44)">' + P('22 22h30v42H22', '#c9372c') + P('26 30h22v16H26', '#fff3dc') + '</g><g transform="rotate(22 64 60)">' + P('50 38h30v42H50', '#2360b0') + P('54 46h22v16H54', '#fff3dc') + '</g>' + L('16 80l8 8M84 24l-6 8', '#ffd968', 4),
    purse: P('30 40c-20 20-14 50 20 50s40-30 20-50', '#9a5b26') + P('50 40h20c20 20 14 50-20 50', '#7a4318') + P('34 22l10 6 6-8 6 8 10-6-6 18H40', '#b87436') + L('34 40h32', '#ffd968', 5) + coin(50, 66, 9),
    notice: P('22 20h56v44H22', '#e5d5b2') + P('46 64h8v28h-8', '#7a4318') + P('34 30h32v24H34', '#8f979f') + P('50 30h16v24H50', '#6d757d') + O(50, 18, 5, '#b0322a'),
    trade: P('18 34h30v40H18', '#2360b0') + P('52 28h30v40H52', '#2f7d4a') + L('30 22h38M60 14l8 8-8 8M70 82H32M40 74l-8 8 8 8', '#ffd968', 5),
    scroll: P('26 22h48v26H26', '#fff3dc') + P('20 16h60v9H20', '#c79a4e') + P('30 52h48v26H30', '#e5d5b2') + P('24 76h60v9H24', '#a87c34') + L('34 34h30M38 64h30', '#7a5a2c', 3.5),
    ball: O(36, 58, 20, '#565d65') + P('36 38a20 20 0 0 1 0 40', '#3a4046') + L('50 42L78 14', '#8f979f', 5) + P('60 70l14-10 16 8-4 18H62', '#c6b795') + P('74 60l16 8-4 18H74', '#a08f6c'),
    net: L('20 24l60 52M36 18l48 42M20 44l44 38M80 24L20 76M64 18L18 58M80 44L40 82', '#8a5a2b', 4) + O(20, 24, 5, '#6d757d') + O(80, 24, 5, '#6d757d') + O(20, 76, 5, '#6d757d') + O(80, 76, 5, '#6d757d'),
    isle: P('6 84c10-14 78-14 88 0-12 12-76 12-88 0', '#2f7fb8') + P('20 78l10-18h40l10 18c-14 8-46 8-60 0', '#8fae2f') + P('30 44h40v26H30', '#e2c08a') + P('50 44h20v26H50', '#c59a5e') + P('26 36h48v9H26', '#c9372c') + column(40, 46, 16, 6) + column(50, 46, 16, 6) + column(60, 46, 16, 6),
    house: P('22 44h56v44H22', '#4a3f66') + P('50 44h28v44H50', '#352c4c') + P('14 44l36-28 36 28', '#7b4aa8') + P('50 16l36 28H50', '#59317f') + P('42 62h16v26H42', '#120d20') + P('28 54h10v10H28M62 54h10v10H62', '#ffd968'),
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
  var PLOT = { claim: 'deed', squeeze: 'fist', civic: 'seal', market: 'stall', silence: 'hush', rising: 'siege', back: 'gate', raid: 'crate', manoeuvre: 'chess', spies: 'eye', upheaval: 'tumble', skim: 'purse', foreclose: 'notice', swap: 'trade', inside: 'scroll', wreck: 'ball', echo: 'echo' };
  var DARK = ['#37304f', '#8a7cb8'], SEN = ['#7a3f8f', '#d3a8e6'];
  var CACHE = {};
  function make(s) {
    var k = s.slice(2), g = window.TT && TT.BYID[s], f;
    if (s === 'd-door') return tile(FC.door, T.door);
    if (s.slice(0, 2) === 'p-') return tile(DARK, T[PLOT[k]]); if (s === 'plotback') return tile(DARK, T.hood); if (s === 'c-plot') return tile(DARK, T.hood); if (s.slice(0, 2) === 'c-') return tile(SEN, T.speech);
    if (s.slice(0, 2) === 'l-') return g && tile({ purple: SEN, yellow: FC.trade, blue: FC.civic, grey: FC.works, brown: ['#7a4a22', '#d79a5c'] }[g.col], T.crown);
    if (s === 'w-worldfair') return wide(T.expo); if (s === 'w-torch') return wide(T.torch); if (s === 'w-sky-tomb-b') return wide(T.tombb); if (s === 'w-archive-of-dust-b') return wide(T.archb);
    if (s === 'w-plothouse') return wide(T.house); if (s === 'w-council') return wide(T.isle); if (s === 't-purse') return disc(T.purse); if (s === 't-net') return disc(T.net);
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
