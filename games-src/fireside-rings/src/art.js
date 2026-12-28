// Fireside Rings: drawn parts that both looks share: the face of the board and the tops of the discs. mm come from engine.js.
const FRA = (() => {
  const B = FireEngine.B, cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; }, img = {};
  const load = n => img[n] || (img[n] = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'media/' + n + '.webp'; }));
  // The playing face, seen from above: maple, burnt circles, quadrant lines, what each ring is worth. Circle of radius B.R fills the canvas.
  function board(n, wood) {
    const c = cv(n), x = c.getContext('2d'), k = n / 2 / B.R, ring = (r, w, s) => { x.lineWidth = w * k; x.strokeStyle = s; x.beginPath(); x.arc(0, 0, r * k, 0, 7); x.stroke(); };
    if (wood) x.drawImage(wood, 0, 0, n, n); else { x.fillStyle = '#d9b27c'; x.fillRect(0, 0, n, n); x.globalAlpha = .1; for (let i = 0; i < 220; i++) { x.fillStyle = i % 3 ? '#a8743c' : '#f3d9a8'; x.fillRect(0, (i * 137.5) % n, n, 1 + (i * 7) % 9 * n / 1024); } x.globalAlpha = 1; }
    x.translate(n / 2, n / 2);
    const disc = (r, s) => { x.fillStyle = s; x.beginPath(); x.arc(0, 0, r * k, 0, 7); x.fill(); };
    x.globalCompositeOperation = 'multiply'; disc(B.R, '#fbeed6'); disc(B.RING10, '#f1dcba'); disc(B.RING15, '#efcca2'); x.globalCompositeOperation = 'source-over';
    const ink = '#4a2413';
    x.strokeStyle = ink; x.lineWidth = 1.7 * k; for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; x.beginPath(); x.moveTo(Math.cos(a) * B.RING10 * k, Math.sin(a) * B.RING10 * k); x.lineTo(Math.cos(a) * B.START * k, Math.sin(a) * B.START * k); x.stroke(); }
    ring(B.RING15, 2.4, ink); ring(B.RING10, 1.9, ink); ring(B.START, 1.9, ink); ring(B.R - 2, 4, 'rgba(74,36,19,.45)');
    // a burnt garland between the start line and the edge, and a small star round the hole
    x.fillStyle = 'rgba(94,46,22,.55)'; for (let i = 0; i < 48; i++) { x.save(); x.rotate(i * Math.PI / 24); x.translate(0, -(B.START + 12.5) * k); x.beginPath(); x.ellipse(0, 0, 8.5 * k, 2.6 * k, i % 2 ? .5 : -.5, 0, 7); x.fill(); x.restore(); }
    for (let i = 0; i < 16; i++) { x.save(); x.rotate(i * Math.PI / 8 + Math.PI / 16); x.beginPath(); x.moveTo(0, -(B.HOLE + 5) * k); x.lineTo(3.2 * k, -(B.HOLE + 12) * k); x.lineTo(0, -(B.HOLE + (i % 2 ? 19 : 26)) * k); x.lineTo(-3.2 * k, -(B.HOLE + 12) * k); x.fill(); x.restore(); }
    x.fillStyle = 'rgba(74,36,19,.74)'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (const [t, r] of [['15', 70], ['10', 152], ['5', 254]]) for (const s of [-1, 1]) { x.font = '700 ' + 21 * k + 'px Cinzel, serif'; x.save(); x.rotate(s * .62); x.translate(0, r * k); x.rotate(-s * .62); x.fillText(t, 0, 0); x.restore(); }
    return c;
  }
  // The top of a disc. Two woods, two carvings, so the sides differ by shape as well: red = rings, blue = a flower.
  const COL = [['#d23a20', '#8a1c0e', '#ffd08a'], ['#2f74cf', '#173f7e', '#dbe8ff']];
  function disc(side, n) {
    const c = cv(n), x = c.getContext('2d'), [a, b, l] = COL[side]; x.translate(n / 2, n / 2); x.scale(n / 2, n / 2);
    const g = x.createRadialGradient(-.25, -.3, .1, 0, 0, 1.05); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill();
    x.globalAlpha = .13; x.strokeStyle = '#000'; x.lineWidth = .02; for (let i = -9; i < 10; i++) { x.beginPath(); x.moveTo(-1, i / 9); x.bezierCurveTo(-.3, i / 9 + .07, .3, i / 9 - .07, 1, i / 9); x.stroke(); } x.globalAlpha = 1;
    x.strokeStyle = l; x.fillStyle = l; x.lineWidth = .07; x.beginPath(); x.arc(0, 0, .74, 0, 7); x.stroke();
    if (side) { for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * Math.PI / 3); x.beginPath(); x.ellipse(0, -.33, .09, .21, 0, 0, 7); x.fill(); x.restore(); } }
    else { x.lineWidth = .08; x.beginPath(); x.arc(0, 0, .4, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, .13, 0, 7); x.fill(); }
    return c;
  }
  const pip = [], pipURL = s => pip[s] || (pip[s] = disc(s, 64).toDataURL());
  return { load, board, disc, COL, pipURL, cv };
})();
